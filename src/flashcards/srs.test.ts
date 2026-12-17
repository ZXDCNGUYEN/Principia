import test from 'node:test';
import assert from 'node:assert/strict';
import { schedule } from './srs.ts';

test('good answers grow the interval', () => {
  let s = schedule(undefined, 2, 0);
  assert.equal(s.interval, 1);
  s = schedule(s, 2, 0);
  assert.equal(s.interval, 4);
  s = schedule(s, 2, 0);
  assert.equal(s.interval, 10);
});

test('again resets and lowers ease', () => {
  const s = schedule(schedule(schedule(undefined, 2, 0), 2, 0), 0, 0);
  assert.equal(s.reps, 0);
  assert.equal(s.interval, 0);
  assert.ok(s.ease < 2.5);
  assert.equal(s.due, 10 * 60_000);
});
