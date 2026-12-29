import assert from 'node:assert/strict';
import test from 'node:test';
import { checkCamp, checkQuake, makeChecker } from './checkers.ts';

const IN = '3\n0 120 240\n300.0000\n';

test('camp checker accepts any tree within the length limit', () => {
  assert.equal(checkCamp(IN, '1\n0.0000 0.0000\n1 4\n2 4\n3 4\n'), true);
  assert.equal(checkCamp('3\n0 90 180\n282.8428\n', '0\n1 2\n3 2\n'), true);
});

test('camp checker rejects long, broken or malformed wirings', () => {
  assert.equal(checkCamp(IN, '0\n1 2\n2 3\n'), false); // 346.4 > 300
  assert.equal(checkCamp(IN, '1\n0 0\n1 4\n2 4\n2 4\n'), false); // camp 3 not connected
  assert.equal(checkCamp(IN, '1\n0 0\n1 4\n2 4\n3 5\n'), false); // no point 5
  assert.equal(checkCamp(IN, '1\n0 0\n1 4\n2 4\n'), false); // edge missing
  assert.equal(checkCamp('3\n0 1 2\n500\n', '1\n101 0\n1 4\n2 4\n3 4\n'), false); // outside the field
  assert.equal(checkCamp(IN, ''), false);
  assert.equal(checkCamp(IN, 'abc'), false);
});

const Q = '4 10\n12 9 49 51\n1 2 1\n1 3 1\n2 4 2\n', BEST = '7\n0\n';
test('quake checker accepts any order of transports that works', () => {
  assert.equal(checkQuake(Q, BEST, '7\n3\n3 1 19\n4 2 20\n1 2 1\n'), true);
  assert.equal(checkQuake(Q, BEST, '7\n3\n1 2 1\n4 2 20\n3 1 19\n'), true);
});
test('quake checker rejects wrong totals, missing plans and impossible transports', () => {
  for (const out of ['8\n3\n3 1 19\n4 2 20\n1 2 1', '7', '7\n0', '7\n3\n3 1 19\n4 2 20\n1 4 1', '7\n3\n3 1 60\n4 2 20\n1 2 1', '7\n2\n3 1 19\n4 2 20', '7\n4\n3 1 19\n4 2 20\n1 2 1\n2 1 1'])
    assert.equal(checkQuake(Q, BEST, out), false, out);
});
test('abs checker allows a small absolute error only', () => {
  const c = makeChecker('abs:0.011')!;
  assert.equal(c('104426778.75', '104426778.76', ''), true);
  assert.equal(c('104426778.75', '104426779.75', ''), false);
});
