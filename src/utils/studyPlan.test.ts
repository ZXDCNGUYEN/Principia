import assert from 'node:assert/strict';
import test from 'node:test';
import { addDays, buildPlan, daysUntil, replan, unitsFor, type PlanInput } from './studyPlan.ts';

const base: PlanInput = { exam: 'HSG', examDate: '2027-03-31', subjects: ['math', 'physics'], grade: 12, minutes: 90, off: [0] };

test('date helpers cross months and years', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(daysUntil('2026-12-30', '2027-03-01'), 61);
});

test('every topic is learned once, gaps first, never on a day off or on the exam day', () => {
  for (const minutes of [30, 60, 90, 180]) for (const examDate of ['2027-01-03', '2027-01-20', '2027-03-31', '2028-06-01']) for (const subjects of [['math'], ['math', 'physics'], ['cs', 'chemistry', 'physics', 'math']] as Array<PlanInput['subjects']>) {
    const input = { ...base, minutes, examDate, subjects };
    const p = buildPlan(input, ['fraction', 'quad-eq'], '2026-12-30');
    const label = JSON.stringify([minutes, examDate, subjects]);
    assert.ok(p.days.every((d) => d.date >= '2026-12-30' && d.date < examDate && new Date(`${d.date}T12:00`).getDay() !== 0 && d.tasks.length > 0), label);
    const learned = p.days.flatMap((d) => d.tasks).filter((t) => t.kind === 'learn' || t.kind === 'gap').flatMap((t) => t.refs!);
    const wanted = [...(subjects.includes('math') ? ['gap:fraction', 'gap:quad-eq'] : []), ...unitsFor(input).flatMap((u) => u.lessons.map((l) => l.id))];
    if (p.days.length >= 2) { assert.deepEqual([...learned].sort(), [...wanted].sort(), label); assert.ok(learned[0].startsWith('gap:'), label); }
    // Practice follows the lesson it belongs to.
    if (p.days.length > 60) { const seen = new Set<string>(); for (const t of p.days.flatMap((d) => d.tasks)) { if (t.kind === 'practice' && t.refs) assert.ok(t.refs.every((r) => seen.has(r)), label); t.refs?.forEach((r) => seen.add(r)); } }
    assert.ok(p.days.every((d) => d.tasks.every((t) => t.minutes > 0)), label);
    if (p.days.length > 60) assert.ok(p.days.every((d) => d.tasks.reduce((n, t) => n + t.minutes, 0) <= minutes + 10), label);
    if (p.days.length >= 7) assert.ok(p.days.slice(-Math.ceil(p.days.length * 0.2)).some((d) => d.tasks.some((t) => t.kind === 'mock')), label);
  }
  assert.equal(buildPlan({ ...base, examDate: '2026-12-30' }, [], '2026-12-30').days.length, 0);
});

test('planning again keeps history and drops what is done', () => {
  const p = buildPlan(base, ['fraction'], '2026-12-30');
  p.days[0].tasks.forEach((t) => (t.done = true));
  const again = replan(p, ['fraction'], '2027-01-05');
  assert.deepEqual(again.days.filter((d) => d.date < '2027-01-05'), p.days.filter((d) => d.date < '2027-01-05'));
  const done = new Set(p.days[0].tasks.flatMap((t) => t.refs ?? []));
  const later = again.days.filter((d) => d.date >= '2027-01-05').flatMap((d) => d.tasks);
  assert.ok(done.size > 0 && later.every((t) => (t.kind !== 'learn' && t.kind !== 'gap') || !t.refs!.some((r) => done.has(r))));
  assert.equal(new Set(again.days.flatMap((d) => d.tasks.map((t) => t.id))).size, again.days.flatMap((d) => d.tasks).length);
  assert.equal(new Set(again.days.map((d) => d.date)).size, again.days.length);
});
