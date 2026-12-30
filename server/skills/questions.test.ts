import assert from 'node:assert/strict';
import test from 'node:test';
import { SKILLS } from '../../src/data/skillGraph.ts';
import { extractNumbers } from '../exerciseHub.ts';
import { checkAnswer, makeQuestion, TEMPLATES } from './questions.ts';

const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919 + 13);
const each = (skill: string, variant: number, fn: (q: ReturnType<typeof makeQuestion>, seed: number) => void) => SEEDS.forEach((seed) => fn(makeQuestion(skill, variant, seed), seed));

/** Turns the LaTeX of a question into a function of x, to check answers without using the template's own formula. */
function fn(tex: string): (x: number) => number {
  let s = tex.replace(/\\cdot/g, '*').replace(/\\sqrt\{([^{}]*)\}/g, 'Math.sqrt($1)');
  for (let k = 0; k < 3; k++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))');
  s = s.replace(/\^\{?(\d+)\}?/g, '**$1').replace(/(\d)\s*(x|\()/g, '$1*$2').replace(/\)\s*(\(|x)/g, ')*$1').replace(/x\s*\(/g, 'x*(');
  return new Function('x', `return ${s.replace(/(^|[-+(*\s])-(\d*\*?x)/g, '$1(-1)*$2')}`) as (x: number) => number;
}
const part = (q: string, re: RegExp) => { const m = re.exec(q); assert.ok(m, q); return m!; };
const near = (a: number, b: number, msg: string, eps = 1e-4) => assert.ok(Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), `${msg}: ${a} vs ${b}`);
const simpson = (g: (x: number) => number, a: number, b: number) => { const n = 400, h = (b - a) / n; let t = g(a) + g(b); for (let i = 1; i < n; i++) t += g(a + i * h) * (i % 2 ? 4 : 2); return (t * h) / 3; };
const slope = (g: (x: number) => number, x: number) => (g(x + 1e-5) - g(x - 1e-5)) / 2e-5;

test('every skill has questions that are well formed and accept their own answer as typed', () => {
  assert.deepEqual(Object.keys(TEMPLATES).sort(), SKILLS.map((s) => s.id).sort());
  for (const s of SKILLS) {
    assert.ok(TEMPLATES[s.id].length >= 2, s.id);
    TEMPLATES[s.id].forEach((_, v) => each(s.id, v, (q, seed) => {
      const at = `${s.id}/${v}/${seed}: ${q.q}`;
      assert.ok(q.a.length && q.a.every(Number.isFinite), at);
      assert.equal((q.q.match(/\$/g) ?? []).length % 2, 0, at);
      assert.equal((q.s.match(/\$/g) ?? []).length % 2, 0, at);
      assert.ok(!/NaN|undefined|Infinity|\+ -|- -/.test(q.q + q.s + q.show), at + q.s);
      assert.ok(checkAnswer(q, extractNumbers(q.a.map((x) => String(Math.round(x * 1000) / 1000)).join('; '))).ok, at);
      for (const t of q.traps ?? []) assert.ok(t.why.length > 10 && t.v.every(Number.isFinite), at);
      assert.ok(!checkAnswer(q, q.a.map((x) => x + 1)).ok, at);
      assert.ok(!checkAnswer(q, [...q.a, 99]).ok, at);
    }));
    assert.ok(new Set(SEEDS.map((seed) => makeQuestion(s.id, 0, seed).q)).size >= 5, `${s.id}: too few different questions`);
  }
});

test('answers agree with an independent calculation', () => {
  for (const [skill, v] of [['quad-eq', 0], ['quad-eq', 1]] as const) each(skill, v, (q) => { const g = fn(part(q.q, /: \$(.*) = 0\$/)[1]); q.a.forEach((x) => near(g(x), 0, q.q)); assert.notEqual(q.a[0], q.a[1], q.q); });
  for (const v of [0, 1]) each('linear-eq', v, (q) => { const m = part(q.q, /: \$(.*) = (.*)\$/); near(fn(m[1])(q.a[0]), fn(m[2])(q.a[0]), q.q); });
  for (const v of [0, 1]) each('derivative', v, (q) => { const m = part(q.q, /f\(x\) = (.*?)\$\. Tính \$f'\((-?\d+)\)/); near(slope(fn(m[1]), Number(m[2])), q.a[0], q.q); });
  each('tangent', 0, (q) => { const m = part(q.q, /y = (.*?)\$ tại .*? \$(-?\d+)\$/); const g = fn(m[1]), x = Number(m[2]); near(slope(g, x), q.a[0], q.q); near(q.a[0] * x + q.a[1], g(x), q.q); });
  each('limit', 0, (q) => { const m = part(q.q, /to (-?\d+)\} (.*)\$/); near(fn(m[2])(Number(m[1]) + 1e-6), q.a[0], q.q); });
  each('limit', 1, (q) => { const m = part(q.q, /infty\} (.*?)\$/); near(fn(m[1])(1e7), q.a[0], q.q); });
  each('integral', 0, (q) => { const m = part(q.q, /_\{(\d+)\}\^\{(\d+)\} \((.*)\)\\/); near(simpson(fn(m[3]), Number(m[1]), Number(m[2])), q.a[0], q.q); });
  each('antiderivative', 0, (q) => { const m = part(q.q, /f\(x\) = (.*?)\$ và \$F\(0\) = (-?\d+)\$\. Tính \$F\((\d+)/); near(Number(m[2]) + simpson(fn(m[1]), 0, Number(m[3])), q.a[0], q.q); });
  each('minmax', 0, (q) => { const m = part(q.q, /y = (.*?)\$ trên đoạn \$\[0; (\d+)\]/); const g = fn(m[1]), b = Number(m[2]); let best = -Infinity; for (let i = 0; i <= 2000; i++) best = Math.max(best, g((b * i) / 2000)); near(best, q.a[0], q.q, 1e-3); });
  each('extrema', 0, (q) => { const g = fn(part(q.q, /y = (.*?)\$/)[1]); let peak: number | null = null; for (let x = -6; x <= 8; x += 0.01) if (g(x) > g(x - 0.01) && g(x) >= g(x + 0.01)) { peak = g(x); break; } near(peak!, q.a[0], q.q, 1e-2); });
  each('extrema', 1, (q) => { const g = fn(part(q.q, /f'\(x\) = (.*?)\$/)[1]); let turns = 0, last = Math.sign(g(-9.5)); for (let x = -9.5; x < 10; x += 0.5) { const s = Math.sign(g(x + 0.25)); if (s && s !== last) { turns++; last = s; } } assert.equal(turns, q.a[0], q.q); });
  each('monotone', 0, (q) => { const g = fn(part(q.q, /y = (.*?)\$/)[1]); near(slope(g, q.a[0]), 0, q.q, 1e-2); near(slope(g, q.a[1]), 0, q.q, 1e-2); assert.ok(slope(g, (q.a[0] + q.a[1]) / 2) < 0, q.q); });
  each('area-volume', 0, (q) => { const m = part(q.q, /thẳng \$y = (.*?)\$/); const h = fn(m[1]); const d = (x: number) => h(x) - x * x; let a = NaN, b = NaN; for (let x = -5; x <= 9; x++) if (Math.abs(d(x)) < 1e-9) { if (Number.isNaN(a)) a = x; b = x; } near(Math.abs(simpson(d, a, b)), q.a[0], q.q); });
  each('sign-table', 1, (q) => { const g = fn(part(q.q, /mãn \$(.*?) \\ge/)[1]); let n = 0; for (let x = -30; x <= 30; x++) if (g(x) >= 0) n++; assert.equal(n, q.a[0], q.q); });
  each('quad-fn', 0, (q) => { const g = fn(part(q.q, /y = (.*?)\$/)[1]); near(slope(g, q.a[0]), 0, q.q, 1e-3); near(g(q.a[0]), q.a[1], q.q); });
  each('alg-fraction', 0, (q) => { const m = part(q.q, /Rút gọn \$(.*?)\$ .*x = (\d+)/); near(fn(m[1])(Number(m[2])), q.a[0], q.q); });
});

test('a typical mistake is named, and named answers must keep their order', () => {
  const q = makeQuestion('identities', 0, 7);
  assert.match(checkAnswer(q, [-q.a[0]]).why ?? '', /Sai dấu/);
  const line = makeQuestion('linear-fn', 0, 7);
  assert.equal(checkAnswer(line, [line.a[1], line.a[0]]).ok, false);
  assert.equal(checkAnswer(line, line.a).ok, true);
});
