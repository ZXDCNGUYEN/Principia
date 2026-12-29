import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ExamHub, scoreAnswers, weeklyQuizSlot, type Div } from './examHub.ts';
import type { AccountStore } from './accountStore.ts';
import type { Exercise } from './exerciseHub.ts';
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
function hub(contests: unknown[] = []) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-'));
  fs.writeFileSync(path.join(dir, 'exams.json'), JSON.stringify({ contests }));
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
  assert.deepEqual(ended.subjects.map((s) => [s.subject, s.rating, s.contests, s.last.rank]), [['math', 1224, 1, 1]]);
});
