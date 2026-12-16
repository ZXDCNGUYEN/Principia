import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateExpression,
  findIntersectionsInRange,
  findNiceGridStep,
  findRootsInRange,
  numericalDerivative,
  numericalIntegral,
  parseMathExpression,
  sampleFunctionPoints,
} from './mathGraph';

test('parseMathExpression handles implicit multiplication, powers, and functions', () => {
  const val1 = evaluateExpression('2x^2 + 3x - 5', 2);
  assert.equal(val1, 2 * 4 + 6 - 5);

  const val2 = evaluateExpression('sin(pi / 2) + exp(0)', 0);
  assert.ok(val2 !== null && Math.abs(val2 - 2) < 1e-10);

  const val3 = evaluateExpression('-x^2', 3);
  assert.equal(val3, -9);

  const valLog2 = evaluateExpression('x * log2(x)', 8);
  assert.equal(valLog2, 24);

  const valLog10 = evaluateExpression('log10(x)', 100);
  assert.equal(valLog10, 2);

  const bad = parseMathExpression('2 + unknownFn(x)');
  assert.equal(bad.ok, false);
});

test('numericalDerivative computes accurate instantaneous slope', () => {
  const slope = numericalDerivative('x^3 - 3x', 2);
  assert.ok(slope !== null && Math.abs(slope - 9) < 1e-5);
});

test('numericalIntegral computes accurate definite integral via Simpson rule', () => {
  const area = numericalIntegral('x^2', 0, 3);
  assert.ok(area !== null && Math.abs(area - 9) < 1e-5);
});

test('sampleFunctionPoints breaks polyline across vertical asymptotes', () => {
  const segments = sampleFunctionPoints('1 / x', -4, 4, -5, 5, 200);
  assert.ok(segments.length >= 2);
});

test('findNiceGridStep selects clean 1-2-5 intervals', () => {
  assert.equal(findNiceGridStep(10, 5), 2);
  assert.equal(findNiceGridStep(20, 4), 5);
});

test('findRootsInRange and findIntersectionsInRange locate accurate zeros and crossings', () => {
  const roots = findRootsInRange('x^2 - 4', -5, 5);
  assert.equal(roots.length, 2);
  assert.ok(Math.abs(roots[0].x + 2) < 1e-4);
  assert.ok(Math.abs(roots[1].x - 2) < 1e-4);

  const crossings = findIntersectionsInRange('x^2', '2*x + 3', -5, 5);
  assert.equal(crossings.length, 2);
  assert.ok(Math.abs(crossings[0].x + 1) < 1e-4 && Math.abs(crossings[0].y - 1) < 1e-3);
  assert.ok(Math.abs(crossings[1].x - 3) < 1e-4 && Math.abs(crossings[1].y - 9) < 1e-3);
});
