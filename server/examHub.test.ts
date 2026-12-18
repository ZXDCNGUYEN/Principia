import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreAnswers, weeklyQuizSlot } from './examHub.ts';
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
