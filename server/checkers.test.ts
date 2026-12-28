import assert from 'node:assert/strict';
import test from 'node:test';
import { checkCamp } from './checkers.ts';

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
