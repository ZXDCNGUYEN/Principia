import test from 'node:test';
import assert from 'node:assert/strict';
import {
  backfillProgress,
  computeBadges,
  computeCourseMastery,
  computeStreak,
  detectSkills,
  levelFromPoints,
  localDayKey,
  recommendSkills,
  summarizeProgress,
  updateProgressRecord,
  type ProgressMap,
} from './progress';
import type { ProblemSession } from './socraticEngine';

function makeSession(overrides: Partial<ProblemSession> = {}): ProblemSession {
  return {
    id: 's1',
    title: 'Conical Tank Related Rates',
    subject: 'calculus',
    problemText: 'How fast is the water level rising? Use the derivative of V.',
    hintStyle: 'socratic',
    reasoningMode: 'standard',
    steps: [
      { id: 'step-1', title: 'Relate r and h', concept: 'Similar triangles', status: 'completed' },
      { id: 'step-2', title: 'Differentiate V', concept: 'Chain rule', status: 'active' },
      { id: 'step-3', title: 'Solve for dh/dt', concept: 'Substitute', status: 'locked' },
    ],
    activeStepIndex: 1,
    corePrinciple: 'Related rates',
    formulaLatex: '',
    messages: [
      { id: 'm1', role: 'tutor', content: 'Step 1', timestamp: '2026-12-10T10:00:00.000Z' },
      { id: 'm2', role: 'student', content: 'r = h/3', actionIntent: 'check_step', timestamp: '2026-12-10T10:02:00.000Z' },
      { id: 'm3', role: 'tutor', content: 'Good', assessment: 'on_track', timestamp: '2026-12-10T10:02:10.000Z' },
    ],
    scratchpad: '',
    isFinalSolved: false,
    updatedAt: '2026-12-10T10:02:10.000Z',
    ...overrides,
  };
}

test('detectSkills maps problems to the best matching skill of their subject', () => {
  assert.deepEqual(detectSkills(makeSession()).includes('calc-applications'), true);
  const it = detectSkills({
    subject: 'it',
    title: 'Recurrence',
    problemText: 'Solve T(n) = 2T(n/2) + n with the Master Theorem using a recursion tree; give \\Theta bound',
    corePrinciple: 'Asymptotic analysis',
    steps: [],
  });
  assert.equal(it[0], 'it-complexity');
  assert.ok(!it.includes('it-datastruct'));
  const vi = detectSkills({ subject: 'chemistry', title: 'Tính pH', problemText: 'axit axetic', corePrinciple: '', steps: [] });
  assert.equal(vi[0], 'chem-acidbase');
  const none = detectSkills({ subject: 'physics', title: 'Hello', problemText: '?', corePrinciple: '', steps: [] });
  assert.deepEqual(none, ['phys-mixed']);
});

test('updateProgressRecord counts student steps, time and day stats; reveal freezes steps', () => {
  const now = new Date('2026-12-10T10:03:00');
  const r1 = updateProgressRecord(undefined, makeSession(), now);
  assert.equal(r1.studentSteps, 1);
  assert.equal(r1.points, 10);
  assert.equal(r1.timeSpentSec, 130);
  assert.equal(r1.days[localDayKey(now)].steps, 1);

  const revealSession = makeSession({
    steps: makeSession().steps.map((s) => ({ ...s, status: 'completed' as const })),
    isFinalSolved: true,
    messages: [
      ...makeSession().messages,
      { id: 'm4', role: 'student', content: 'show', actionIntent: 'reveal_solution', timestamp: '2026-12-10T10:04:00.000Z' },
      { id: 'm5', role: 'tutor', content: 'full', assessment: 'solved', timestamp: '2026-12-10T10:04:20.000Z' },
    ],
  });
  const r2 = updateProgressRecord(r1, revealSession, new Date('2026-12-10T10:05:00'));
  assert.equal(r2.revealed, true);
  assert.equal(r2.solved, false);
  assert.equal(r2.studentSteps, 1);
  assert.equal(r2.points, 10);
});

test('solving without hints earns bonus points and very-hard multiplier', () => {
  const solved = makeSession({
    reasoningMode: 'very_hard',
    isFinalSolved: true,
    steps: makeSession().steps.map((s) => ({ ...s, status: 'completed' as const })),
  });
  const r = updateProgressRecord(undefined, solved, new Date('2026-12-10T11:00:00'));
  assert.equal(r.solved, true);
  assert.equal(r.points, Math.round((30 + 50 + 25) * 1.5));
});

test('computeStreak counts consecutive days ending today or yesterday', () => {
  const now = new Date('2026-12-14T09:00:00');
  assert.deepEqual(computeStreak(new Set(['2026-12-12', '2026-12-13', '2026-12-14']), now), { current: 3, longest: 3 });
  assert.equal(computeStreak(new Set(['2026-12-12', '2026-12-13']), now).current, 2);
  assert.equal(computeStreak(new Set(['2026-12-11']), now).current, 0);
  assert.equal(computeStreak(new Set(['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04']), now).longest, 4);
});

test('levels grow quadratically with points', () => {
  assert.deepEqual(levelFromPoints(0), { level: 1, floor: 0, next: 50 });
  assert.equal(levelFromPoints(200).level, 3);
});

test('mastery, badges and recommendations derive from records', () => {
  const now = new Date('2026-12-10T12:00:00');
  const solvedSteps = makeSession().steps.map((s) => ({ ...s, status: 'completed' as const }));
  const progress: ProgressMap = {};
  for (const id of ['a', 'b']) {
    progress[id] = updateProgressRecord(
      undefined,
      makeSession({ id, isFinalSolved: true, steps: solvedSteps }),
      now
    );
  }
  const course = computeCourseMastery('calculus', progress);
  const rr = course.skills.find((s) => s.skill.id === 'calc-applications')!;
  assert.equal(rr.level, 'mastered');
  assert.ok(course.percent > 0 && course.percent < 100);

  const badges = computeBadges(progress, now);
  assert.ok(badges.find((b) => b.id === 'first_solve')!.earned);
  assert.ok(badges.find((b) => b.id === 'master')!.earned);
  assert.ok(!badges.find((b) => b.id === 'explorer')!.earned);

  const summary = summarizeProgress(progress, now);
  assert.equal(summary.solved, 2);
  assert.equal(summary.streak, 1);

  const recs = recommendSkills(progress);
  assert.ok(recs.length > 0);
  assert.ok(recs.every((r) => r.skill.subject === 'calculus'));
});

test('backfillProgress creates records only for sessions that lack one', () => {
  const history = [makeSession({ id: 'old-1' }), makeSession({ id: 'old-2', messages: [] })];
  const existing = { kept: updateProgressRecord(undefined, makeSession({ id: 'kept' })) };
  const filled = backfillProgress(history, existing);
  assert.ok(filled['old-1']);
  assert.equal(filled['old-1'].studentSteps, 1);
  assert.ok(!filled['old-2']);
  assert.equal(filled.kept, existing.kept);
  assert.equal(backfillProgress([], existing), existing);
});
