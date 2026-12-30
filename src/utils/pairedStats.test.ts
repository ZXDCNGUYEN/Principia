import assert from 'node:assert/strict';
import test from 'node:test';
import { pairedStats, tTestP } from './pairedStats.ts';

test('p-values match the t table', () => {
  for (const [t, df, p] of [[2.228, 10, 0.05], [3.169, 10, 0.01], [2.045, 29, 0.05], [12.706, 1, 0.05], [0, 5, 1]]) assert.ok(Math.abs(tTestP(t, df) - p) < 5e-4, `${t} ${df} ${tTestP(t, df)}`);
});
test('paired comparison', () => {
  const s = pairedStats([[4, 6], [5, 6], [3, 6], [6, 6], [2, 5]]);
  assert.equal(s.n, 5); assert.equal(s.before, 4); assert.equal(s.improved, 4);
  assert.ok(Math.abs(s.gain - 1.8) < 1e-9 && Math.abs(s.sdGain - 1.3038) < 1e-3 && Math.abs(s.t! - 3.087) < 1e-2 && Math.abs(s.p! - 0.0367) < 1e-3, JSON.stringify(s));
  assert.equal(pairedStats([[1, 2], [1, 2], [3, 4]]).p, undefined);
});
