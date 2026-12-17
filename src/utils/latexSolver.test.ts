import { test } from 'node:test';
import assert from 'node:assert/strict';
import { latexToMathjs, detectLatexOp } from './latexMath';
import { solveLatex } from './latexSolver';
import { durandKerner, gaussSolve } from './numeric';

const last = (input: string) => {
  const r = solveLatex(input, { mode: 'auto' });
  return r.steps[r.steps.length - 1].tex;
};

test('latexToMathjs converts common commands', () => {
  assert.equal(latexToMathjs('\\frac{1}{x}'), '((1)/(x))');
  assert.equal(latexToMathjs('\\sqrt[3]{x}'), 'nthRoot(x, 3)');
  assert.equal(latexToMathjs('\\left|x-2\\right|'), 'abs(x-2)');
});

test('detectLatexOp recognises integrals, limits, derivatives and equations', () => {
  assert.equal(detectLatexOp('\\int_0^1 x dx').kind, 'integral');
  assert.equal(detectLatexOp('\\lim_{x \\to 0} \\frac{\\sin x}{x}').kind, 'limit');
  assert.equal(detectLatexOp('\\frac{d}{dx} x^2').kind, 'derivative');
  assert.equal(detectLatexOp('x^2 = 4').kind, 'equation');
});

test('solveLatex gives exact answers for standard problems', () => {
  assert.match(last('\\int_0^1 \\frac{1}{1+x^2} dx'), /0\.785398/);
  assert.equal(last('\\lim_{x \\to 0} \\frac{\\sin x}{x}'), '1');
  assert.equal(last('\\lim_{x\\to 0} \\frac{1-\\cos x}{x^2}'), '\\frac{1}{2}');
  assert.match(last('x^2 - 5x + 6 = 0'), /x_1 = 2,\\; x_2 = 3/);
  assert.equal(last('\\frac{x^2-1}{x-1}'), 'x + 1');
});

test('numeric helpers', () => {
  const { x } = gaussSolve([[2, 1, -1], [-3, -1, 2], [-2, 1, 2]], [8, -11, -3]);
  assert.deepEqual(x!.map((v) => Math.round(v)), [2, 3, -1]);
  const roots = durandKerner([1, 0, -7, 6]).map((z) => Math.round(z.re));
  assert.deepEqual(roots, [-3, 1, 2]);
});
