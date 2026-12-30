import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ExamHub, scoreAnswers, weeklyQuizSlot, type Div } from './examHub.ts';
import type { AccountStore } from './accountStore.ts';
import type { Exercise } from './exerciseHub.ts';
import { problemDelta } from './communityHub.ts';
import { parseCustomProblem } from './practiceHub.ts';

test('scoreAnswers counts matches and ignores junk', () => {
  const qs = [{ q: 'a', o: ['x', 'y'], a: 1, e: '' }, { q: 'b', o: ['x', 'y'], a: 0, e: '' }];
  assert.deepEqual(scoreAnswers(qs, [1, 1]), { answers: [1, 1], correct: 1 });
  assert.deepEqual(scoreAnswers(qs, 'nope'), { answers: [-1, -1], correct: 0 });
});

test('weekly quiz is Saturday 20:00 Vietnam time', () => {
  const start = weeklyQuizSlot(Date.parse('2026-12-17T00:00:00Z'));
  assert.equal(new Date(start).toISOString(), '2026-12-19T13:00:00.000Z');
  // while running, the same slot is returned; after it ends, the next week
  assert.equal(weeklyQuizSlot(Date.parse('2026-12-19T13:10:00Z')), start);
  assert.equal(new Date(weeklyQuizSlot(Date.parse('2026-12-19T13:31:00Z'))).toISOString(), '2026-12-26T13:00:00.000Z');
});

test('parseCustomProblem validates input', () => {
  const ok = parseCustomProblem({ id: 'Sum-Two', difficulty: 'easy', title: { vi: 'Tổng' }, statement: { vi: 'In a+b' }, tests: [{ stdin: '1 2\n', expectedOutput: '3\n' }] }, new Set());
  assert.ok('problem' in ok && ok.problem.id === 'sum-two' && ok.problem.title.en === 'Tổng');
  assert.deepEqual(parseCustomProblem({ id: 'x', difficulty: 'easy' }, new Set()), { error: 'bad_id' });
  assert.deepEqual(parseCustomProblem({ id: 'max-min', difficulty: 'easy' }, new Set(['max-min'])), { error: 'id_taken' });
  assert.deepEqual(parseCustomProblem({ id: 'abc', difficulty: 'easy', title: { vi: 't' }, statement: { vi: 's' }, tests: [] }, new Set()), { error: 'no_tests' });
});

const bank = ['exercise-bank-2.json', 'exercise-bank-3.json'].flatMap((f) => JSON.parse(fs.readFileSync(path.join(import.meta.dirname, f), 'utf-8')) as Exercise[]);
function hub(contests: unknown[] = [], more: object = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-'));
  fs.writeFileSync(path.join(dir, 'exams.json'), JSON.stringify({ contests, ...more }));
  return new ExamHub(dir, {} as AccountStore, { ai: null, schema: {}, isAdmin: () => false, record: () => ({ gained: 0 }), exercises: { find: (id) => bank.find((e) => e.id === id), bank: () => bank } });
}

test('a division round never repeats an exercise title', () => {
  const h = hub();
  for (const subject of ['math', 'physics', 'chemistry'] as const) for (const div of ['div2', 'div1', 'gm'] as Div[]) for (let seed = 1; seed <= 200; seed++) {
    const titles = h.pickTasks(subject, div, seed * 7919).map((t) => bank.find((e) => e.id === t.ref)!.title);
    assert.ok(titles.length >= 5);
    assert.equal(new Set(titles).size, titles.length, `${subject} ${div} ${seed}: ${titles}`);
  }
});

test('profile ratings show a running round as pending and a finished one as rated', () => {
  const round = (id: string, agoMin: number) => ({ id, title: id, kind: 'weekly', subject: 'math', div: 'gm', start: new Date(Date.now() - agoMin * 60_000).toISOString(), durationMin: 120, questions: [], format: 'problems', tasks: [], entries: { u1: { answers: [], correct: 5, at: '', ms: 1 }, u2: { answers: [], correct: 1, at: '', ms: 1 } } });
  const running = hub([round('now', 25)]).profileRatings('u1');
  assert.deepEqual([running.subjects.length, running.pending.map((c) => c.id)], [0, ['now']]);
  const ended = hub([round('old', 200)]).profileRatings('u1');
  assert.equal(ended.pending.length, 0);
  assert.deepEqual(ended.subjects.map((s) => [s.subject, s.rating, s.contests, s.history.at(-1)!.rank]), [['math', 1224, 1, 1]]);
});

test('a round counts for a single contestant, and rounds rated +0 by the old rules are upgraded once', () => {
  const start = new Date(Date.now() - 200 * 60_000).toISOString();
  assert.ok(problemDelta(1200, [{ rating: 1200, got: 1 }, { rating: 2200, got: 1 }]) > 60);
  assert.ok(problemDelta(1200, [{ rating: 1200, got: 0 }, { rating: 2200, got: 0 }]) < 0);
  assert.equal(problemDelta(3500, [{ rating: 800, got: 1 }]), 1);
  assert.equal(problemDelta(1200, []), 0);
  const solved = (n: number) => Array.from({ length: n }, () => ({ ok: true, tries: 1, solvedMs: 1000 }));
  const round = (id: string, div: Div, ratings: number[], applied: boolean) => ({ id, title: id, kind: 'weekly', subject: 'math', div, start, durationMin: 120, questions: [], format: 'problems', ratingApplied: applied, tasks: ratings.map((rating, i) => ({ ref: `x${i}`, kind: 'answer', rating })), entries: { u1: { answers: [], correct: ratings.length, at: '', ms: 1000, tasks: solved(ratings.length) } } });
  const rounds = (applied: boolean) => [round('d2', 'div2', [1200, 1200, 1200, 1700, 1700, 2200, 2200], applied), round('d1', 'div1', [1700, 1700, 2200, 2200, 2200, 2700], applied), round('gm', 'gm', [2200, 2200, 2200, 2700, 2700], applied)];
  const fresh = hub(rounds(false)).profileRatings('u1').subjects[0];
  assert.ok(fresh.rating > 1450 && fresh.rating < 1600 && fresh.history.at(-1)!.delta > 90 && fresh.history.every((h, i) => h.rating === (fresh.history[i - 1]?.rating ?? 1200) + h.delta), JSON.stringify(fresh));
  // The same three rounds as the old version stored them: contests rated, every delta 0.
  const history = ['d2', 'd1', 'gm'].map((contestId) => ({ contestId, rating: 1200, delta: 0, rank: 1, at: fresh.history[0].at }));
  const old = hub(rounds(true), { ratings: { u1: { math: { rating: 1200, contests: 3, history } } } });
  assert.deepEqual(old.profileRatings('u1').subjects[0], fresh);
  old.flush();
  const again = new ExamHub(path.dirname((old as unknown as { file: string }).file), {} as AccountStore, { ai: null, schema: {}, isAdmin: () => false, record: () => ({ gained: 0 }) });
  assert.deepEqual(again.profileRatings('u1').subjects[0], fresh);
});
