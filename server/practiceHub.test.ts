import assert from 'node:assert/strict';
import test from 'node:test';
import { dayKey, streaks } from './practiceHub.ts';

test('dayKey uses Vietnam time (UTC+7)', () => {
  assert.equal(dayKey('2026-12-16T16:59:00Z'), '2026-12-16');
  assert.equal(dayKey('2026-12-16T17:00:00Z'), '2026-12-17');
});

test('streaks count consecutive days ending today or yesterday', () => {
  const today = '2026-12-17';
  assert.deepEqual(streaks(['2026-12-15', '2026-12-16', '2026-12-17'], today), { current: 3, best: 3 });
  assert.deepEqual(streaks(['2026-12-15', '2026-12-16'], today), { current: 2, best: 2 });
  assert.deepEqual(streaks(['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-16'], today), { current: 1, best: 4 });
  assert.deepEqual(streaks(['2026-12-01'], today), { current: 0, best: 1 });
  assert.deepEqual(streaks([], today), { current: 0, best: 0 });
  assert.deepEqual(streaks(['2026-02-28', '2026-03-01'], '2026-03-01'), { current: 2, best: 2 });
});
