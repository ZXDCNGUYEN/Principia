// Symbolic + numeric engine behind the LaTeX calculus tool.
import {
  derivative,
  simplify,
  parse,
  rationalize,
  type MathNode,
  ConstantNode,
  OperatorNode,
  FunctionNode,
  SymbolNode,
  ParenthesisNode,
} from 'mathjs';
import { detectLatexOp, latexToMathjs, type LatexOp } from './latexMath';
import { durandKerner } from './numeric';

export type SolveMode = 'auto' | 'simplify' | 'derivative' | 'integral' | 'limit' | 'solve' | 'taylor';

export interface SolveStep {
  label: string; // key of a label in the UI dictionary
  tex: string;
  note?: string;
}

export interface SolveResult {
  op: LatexOp['kind'] | 'taylor';
  steps: SolveStep[];
  warning?: string; // key of a warning in the UI dictionary
}

export interface SolveOptions {
  mode: SolveMode;
  derivOrder?: number;
  lower?: string;
  upper?: string;
  limitTo?: string;
  taylorAt?: string;
  taylorOrder?: number;
}

const toTex = (n: MathNode) =>
  n.toTex({ parenthesis: 'auto', implicit: 'hide' }).replace(/\\mathrm\{e\}|\{e\}/g, 'e').replace(/~/g, ' ');

function texNum(v: number): string {
  if (!Number.isFinite(v)) return v > 0 ? '\\infty' : v < 0 ? '-\\infty' : '\\text{undefined}';
  const r = recognize(v);
  return r ?? String(Number(v.toPrecision(10)));
}

/** Try to express a float as a short exact form: integer, p/q, multiple of pi, or sqrt. */
export function recognize(v: number): string | null {
  if (!Number.isFinite(v)) return null;
  if (Math.abs(v) < 1e-10) return '0';
  const frac = (x: number): [number, number] | null => {
    for (let q = 1; q <= 400; q++) {
      const p = Math.round(x * q);
      if (Math.abs(p / q - x) < 1e-9 * Math.max(1, Math.abs(x))) return [p, q];
    }
    return null;
  };
  const fmt = ([p, q]: [number, number], suffix = '') => {
    const sign = p < 0 ? '-' : '';
    const a = Math.abs(p);
    if (q === 1) return `${sign}${a === 1 && suffix ? '' : a}${suffix}`;
    return `${sign}\\frac{${a === 1 && suffix ? '' : a}${suffix}}{${q}}`;
  };
  const f = frac(v);
  if (f && f[1] <= 400) return fmt(f);
  const inv = 1 / v;
  if (Math.abs(inv) < 1e8 && Math.abs(inv - Math.round(inv)) < 1e-6) return `${v < 0 ? '-' : ''}\\frac{1}{${Math.abs(Math.round(inv))}}`;
  const fp = frac(v / Math.PI);
  if (fp && fp[1] <= 24) return fmt(fp, '\\pi');
  const sq = v * v;
  const fs = frac(sq);
  if (fs && fs[1] <= 50 && fs[0] <= 5000) {
    const [p, q] = fs;
    const s = v < 0 ? '-' : '';
    return q === 1 ? `${s}\\sqrt{${Math.abs(p)}}` : `${s}\\sqrt{\\frac{${Math.abs(p)}}{${q}}}`;
  }
  const fe = frac(v / Math.E);
  if (fe && fe[1] <= 12) return fmt(fe, 'e');
  return null;
}

function compileFn(node: MathNode, variable: string) {
  const c = node.compile();
  return (x: number): number => {
    try {
      const v = c.evaluate({ [variable]: x });
      return typeof v === 'number' ? v : Number.NaN;
    } catch {
      return Number.NaN;
    }
  };
}

function evalConst(src: string): number {
  const v = parse(latexToMathjs(src)).evaluate({});
  if (typeof v !== 'number') throw new Error('bad bound');
  return v;
}

function freeSymbols(node: MathNode): string[] {
  const set = new Set<string>();
  node.traverse((n, _p, parent) => {
    if ((n as SymbolNode).isSymbolNode && !((parent as FunctionNode)?.isFunctionNode && (parent as FunctionNode).fn === n)) {
      const name = (n as SymbolNode).name;
      if (!['pi', 'e', 'Infinity', 'i'].includes(name)) set.add(name);
    }
  });
  return [...set];
}

function guessVariable(node: MathNode): string {
  const syms = freeSymbols(node);
  return syms.includes('x') ? 'x' : syms[0] ?? 'x';
}

/* ---------------- symbolic antiderivative (small table + linearity) ---------------- */

const C = (v: number) => new ConstantNode(v);
const op = (o: string, fn: string, a: MathNode[]) => new OperatorNode(o as never, fn as never, a);
const call = (name: string, a: MathNode[]) => new FunctionNode(new SymbolNode(name), a);

function strip(n: MathNode): MathNode {
  return (n as ParenthesisNode).isParenthesisNode ? strip((n as ParenthesisNode).content) : n;
}

function isConstIn(n: MathNode, v: string) {
  return !freeSymbols(n).includes(v);
}

/** If n is a*v + b (linear in v), return [a, b] as nodes. */
function linear(n: MathNode, v: string): [MathNode, MathNode] | null {
  try {
    const a = simplify(derivative(n, v));
    if (!isConstIn(a, v)) return null;
    const b = simplify(op('-', 'subtract', [n, op('*', 'multiply', [a, new SymbolNode(v)])]));
    if (!isConstIn(b, v)) return null;
    return [a, b];
  } catch {
    return null;
  }
}

function integrateNode(raw: MathNode, v: string): MathNode | null {
  const n = strip(raw);
  const X = new SymbolNode(v);
  if (isConstIn(n, v)) return op('*', 'multiply', [n, X]);
  if ((n as OperatorNode).isOperatorNode) {
    const o = n as OperatorNode;
    const [a, b] = o.args;
    if ((o.fn === 'add' || o.fn === 'subtract') && o.args.length === 2) {
      const ia = integrateNode(a, v), ib = integrateNode(b, v);
      return ia && ib ? op(o.op, o.fn, [ia, ib]) : null;
    }
    if (o.fn === 'unaryMinus') {
      const ia = integrateNode(a, v);
      return ia ? op('-', 'unaryMinus', [ia]) : null;
    }
    if (o.fn === 'multiply' && o.args.length === 2) {
      if (isConstIn(a, v)) { const ib = integrateNode(b, v); return ib ? op('*', 'multiply', [a, ib]) : null; }
      if (isConstIn(b, v)) { const ia = integrateNode(a, v); return ia ? op('*', 'multiply', [b, ia]) : null; }
      // integration by parts (tabular): polynomial × (sin | cos | exp | e^(ax+b))
      for (const [P, G] of [[a, b], [b, a]] as const) {
        const pc = polyCoefficients(P, v);
        if (!pc || pc.length < 2 || pc.length > 6) continue;
        const terms: MathNode[] = [];
        let d: MathNode = P;
        let g: MathNode | null = G;
        let ok = true;
        for (let k = 0; k < pc.length; k++) {
          g = g ? integrateNode(g, v) : null;
          if (!g) { ok = false; break; }
          const t = op('*', 'multiply', [d, g]);
          terms.push(k % 2 === 0 ? t : op('-', 'unaryMinus', [t]));
          d = simplify(derivative(d, v));
        }
        if (ok) return terms.reduce((acc, t) => op('+', 'add', [acc, t]));
      }
    }
    if (o.fn === 'divide' && isConstIn(b, v)) {
      const ia = integrateNode(a, v);
      return ia ? op('/', 'divide', [ia, b]) : null;
    }
    if (o.fn === 'divide' && isConstIn(a, v)) {
      const den = strip(b);
      const lin = linear(den, v);
      if (lin) return op('*', 'multiply', [op('/', 'divide', [a, lin[0]]), call('log', [call('abs', [den])])]);
      // a / (1 + x^2)
      try {
        const sd = simplify(op('-', 'subtract', [den, op('^', 'pow', [X, C(2)])]));
        if (isConstIn(sd, v)) {
          const k = sd.evaluate({});
          if (typeof k === 'number' && k > 0) {
            const r = Math.sqrt(k);
            return op('*', 'multiply', [op('/', 'divide', [a, C(r)]), call('atan', [op('/', 'divide', [X, C(r)])])]);
          }
        }
      } catch { /* not this form */ }
      // a / x^n
      if ((den as OperatorNode).isOperatorNode && (den as OperatorNode).fn === 'pow' && strip((den as OperatorNode).args[0]).toString() === v && isConstIn((den as OperatorNode).args[1], v)) {
        const p = (den as OperatorNode).args[1];
        return integrateNode(op('*', 'multiply', [a, op('^', 'pow', [X, op('-', 'unaryMinus', [p])])]), v);
      }
    }
    if (o.fn === 'pow') {
      const base = strip(a);
      // (ax+b)^p
      const lin = linear(base, v);
      if (lin && isConstIn(b, v)) {
        const p = b.evaluate({});
        if (typeof p === 'number' && p === -1) return op('/', 'divide', [call('log', [call('abs', [base])]), lin[0]]);
        const p1 = op('+', 'add', [b, C(1)]);
        return op('/', 'divide', [op('^', 'pow', [base, p1]), op('*', 'multiply', [lin[0], p1])]);
      }
      // c^(ax+b)
      if (isConstIn(base, v)) {
        const le = linear(b, v);
        if (le) {
          const lnBase = base.toString() === 'e' ? C(1) : call('log', [base]);
          return op('/', 'divide', [n, op('*', 'multiply', [le[0], lnBase])]);
        }
      }
    }
  }
  if ((n as FunctionNode).isFunctionNode) {
    const f = n as FunctionNode;
    const name = (f.fn as SymbolNode).name;
    const arg = f.args[0];
    const lin = linear(arg, v);
    if (!lin) return null;
    const k = lin[0];
    const div = (m: MathNode) => op('/', 'divide', [m, k]);
    switch (name) {
      case 'sin': return div(op('-', 'unaryMinus', [call('cos', [arg])]));
      case 'cos': return div(call('sin', [arg]));
      case 'exp': return div(call('exp', [arg]));
      case 'tan': return div(op('-', 'unaryMinus', [call('log', [call('abs', [call('cos', [arg])])])]));
      case 'sinh': return div(call('cosh', [arg]));
      case 'cosh': return div(call('sinh', [arg]));
      case 'sqrt': return div(op('*', 'multiply', [op('/', 'divide', [C(2), C(3)]), op('^', 'pow', [arg, op('/', 'divide', [C(3), C(2)])])]));
      case 'log': // ∫ ln(ax+b) = ((ax+b) ln(ax+b) - (ax+b)) / a
        return div(op('-', 'subtract', [op('*', 'multiply', [arg, call('log', [arg])]), arg]));
      default: return null;
    }
  }
  if ((n as SymbolNode).isSymbolNode && (n as SymbolNode).name === v) {
    return op('/', 'divide', [op('^', 'pow', [X, C(2)]), C(2)]);
  }
  return null;
}

function tryAntiderivative(node: MathNode, v: string): MathNode | null {
  let F: MathNode | null = null;
  try { F = integrateNode(node, v); } catch { F = null; }
  if (!F) {
    // expand products of polynomials, e.g. (x+1)(x-2)
    try {
      const r = rationalize(node, {}, true) as unknown as { coefficients: number[]; variables: string[] };
      if (r.variables.length === 1 && r.variables[0] === v && r.coefficients.length) {
        const terms = r.coefficients.map((c, i) => `${c}*${v}^${i}`).join(' + ');
        F = integrateNode(parse(terms), v);
      }
    } catch { /* not a polynomial */ }
  }
  if (!F) return null;
  try { F = simplify(F); } catch { /* keep raw */ }
  // verify numerically: F' ≈ f
  const f = compileFn(node, v), dF = compileFn(derivative(F, v), v);
  let checked = 0;
  for (const x of [0.37, 1.21, 2.53, -0.71, 3.9]) {
    const a = f(x), b = dF(x);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    if (Math.abs(a - b) > 1e-6 * Math.max(1, Math.abs(a))) return null;
    checked++;
  }
  return checked >= 2 ? F : null;
}

/* ---------------- numeric helpers ---------------- */

function adaptiveSimpson(f: (x: number) => number, a: number, b: number): number {
  const simpson = (a: number, b: number, fa: number, fm: number, fb: number) => ((b - a) / 6) * (fa + 4 * fm + fb);
  const rec = (a: number, b: number, fa: number, fm: number, fb: number, whole: number, eps: number, depth: number): number => {
    const m = (a + b) / 2, lm = (a + m) / 2, rm = (m + b) / 2;
    const flm = f(lm), frm = f(rm);
    const left = simpson(a, m, fa, flm, fm), right = simpson(m, b, fm, frm, fb);
    if (depth <= 0 || Math.abs(left + right - whole) <= 15 * eps) return left + right + (left + right - whole) / 15;
    return rec(a, m, fa, flm, fm, left, eps / 2, depth - 1) + rec(m, b, fm, frm, fb, right, eps / 2, depth - 1);
  };
  // nudge endpoints off singular points such as sin(x)/x at 0
  const safe = (x: number, dir: number) => (Number.isFinite(f(x)) ? x : x + dir * 1e-9);
  const A = safe(a, 1), B = safe(b, -1);
  const fa = f(A), fb = f(B), fm = f((A + B) / 2);
  return rec(A, B, fa, fm, fb, simpson(A, B, fa, fm, fb), 1e-10, 40);
}

function richardson(g: (h: number) => number, h0: number, levels = 5): number {
  // g(h) ≈ L + c1 h + c2 h^2 + ... ; halve h and eliminate error terms
  const T: number[][] = [];
  for (let i = 0; i < levels; i++) {
    T[i] = [g(h0 / 2 ** i)];
    for (let j = 1; j <= i; j++) T[i][j] = (2 ** j * T[i][j - 1] - T[i - 1][j - 1]) / (2 ** j - 1);
  }
  return T[levels - 1][levels - 1];
}

function diverges(g: (h: number) => number): number {
  const a = g(1e-6), b = g(1e-7);
  if (Number.isFinite(b) && Math.abs(b) > 1e5 && Math.abs(b) > 5 * Math.abs(a) && Math.sign(a) === Math.sign(b)) return Math.sign(b) * Infinity;
  if (!Number.isFinite(b) && !Number.isNaN(b)) return b;
  return 0;
}

function numericLimit(f: (x: number) => number, to: number): { value: number; left?: number; right?: number } {
  if (!Number.isFinite(to)) {
    const s = Math.sign(to);
    const g = (h: number) => f(s / h);
    const inf = diverges((h) => g(h * 1e-3));
    if (inf) return { value: inf };
    const v = richardson(g, 1e-3, 4);
    return { value: Math.abs(v) > 1e12 ? Math.sign(v) * Infinity : v };
  }
  const side = (dir: number) => {
    const g = (h: number) => f(to + dir * h);
    const inf = diverges(g);
    if (inf) return inf;
    return richardson(g, 1e-2, 6);
  };
  const left = side(-1), right = side(1);
  const same = left === right || Math.abs(left - right) < 1e-6 * Math.max(1, Math.abs(left));
  return same ? { value: Number.isFinite(left) ? (left + right) / 2 : left, left, right } : { value: Number.NaN, left, right };
}

function realRoots(f: (x: number) => number, lo = -100, hi = 100): number[] {
  const roots: number[] = [];
  const N = 4000;
  let px = lo, py = f(lo);
  const push = (r: number) => {
    if (!roots.some((q) => Math.abs(q - r) < 1e-7)) roots.push(r);
  };
  for (let i = 1; i <= N; i++) {
    const x = lo + ((hi - lo) * i) / N, y = f(x);
    if (Number.isFinite(py) && Number.isFinite(y)) {
      if (py === 0) push(px);
      else if (py * y < 0) {
        let a = px, b = x, fa = py;
        for (let k = 0; k < 80; k++) {
          const m = (a + b) / 2, fm = f(m);
          if (fa * fm <= 0) b = m; else { a = m; fa = fm; }
        }
        const r = (a + b) / 2;
        if (Math.abs(f(r)) < 1e-6) push(r);
      }
    }
    px = x; py = y;
  }
  return roots.sort((a, b) => a - b);
}

/* ---------------- main ---------------- */

/** Ascending coefficients -> LaTeX polynomial in v. */
export function polyTex(asc: number[], v: string): string {
  const parts: string[] = [];
  for (let k = asc.length - 1; k >= 0; k--) {
    const c = asc[k];
    if (Math.abs(c) < 1e-12) continue;
    const mag = Math.abs(c);
    const cTex = recognize(mag) ?? String(Number(mag.toPrecision(10)));
    const body = k === 0 ? cTex : `${cTex === '1' ? '' : cTex}${k === 1 ? v : `${v}^{${k}}`}`;
    parts.push(`${c < 0 ? (parts.length ? ' - ' : '-') : parts.length ? ' + ' : ''}${body}`);
  }
  return parts.join('') || '0';
}

function polyTrim(p: number[]): number[] {
  const q = [...p];
  while (q.length > 1 && Math.abs(q[q.length - 1]) < 1e-9) q.pop();
  return q;
}

/** Ascending-coefficient polynomial division. */
function polyDiv(n: number[], d: number[]): { q: number[]; r: number[] } {
  const r = [...n];
  const q = new Array(Math.max(1, n.length - d.length + 1)).fill(0);
  for (let i = n.length - d.length; i >= 0; i--) {
    const c = r[i + d.length - 1] / d[d.length - 1];
    q[i] = c;
    for (let j = 0; j < d.length; j++) r[i + j] -= c * d[j];
  }
  return { q: polyTrim(q), r: polyTrim(r.slice(0, d.length - 1).length ? r.slice(0, d.length - 1) : [0]) };
}

function polyGcd(a: number[], b: number[]): number[] {
  let x = polyTrim(a), y = polyTrim(b);
  for (let it = 0; it < 30 && !(y.length === 1 && Math.abs(y[0]) < 1e-9); it++) {
    const { r } = polyDiv(x, y);
    x = y;
    y = r;
  }
  const lead = x[x.length - 1];
  return x.map((c) => c / lead);
}

function tryCancelFraction(node: MathNode, v: string): string | null {
  try {
    const r = rationalize(node, {}, true) as unknown as { numerator: MathNode; denominator: MathNode | null; variables: string[] };
    if (!r.denominator || r.variables.length !== 1 || r.variables[0] !== v) return null;
    const nc = polyCoefficients(r.numerator, v), dc = polyCoefficients(r.denominator, v);
    if (!nc || !dc) return null;
    const g = polyGcd(nc, dc);
    if (g.length < 2) return null;
    const N = polyDiv(nc, g).q, D = polyDiv(dc, g).q;
    if (D.length === 1) return polyTex(N.map((c) => c / D[0]), v);
    return `\\frac{${polyTex(N, v)}}{${polyTex(D, v)}}`;
  } catch {
    return null;
  }
}

function polyCoefficients(node: MathNode, v: string): number[] | null {
  try {
    const r = rationalize(node, {}, true) as unknown as { coefficients: number[]; variables: string[]; denominator: MathNode | null };
    if (r.denominator || r.variables.length !== 1 || r.variables[0] !== v) return null;
    return r.coefficients;
  } catch {
    return null;
  }
}

export function solveLatex(input: string, opts: SolveOptions): SolveResult {
  const detected = detectLatexOp(input);
  let opn: LatexOp | { kind: 'taylor'; body: string } = detected;
  const bodyOf = (o: LatexOp) => (o.kind === 'equation' ? `${o.lhs}-(${o.rhs})` : o.body);

  if (opts.mode !== 'auto') {
    const body = detected.kind === 'expression' ? detected.body : bodyOf(detected);
    const v = detected.kind === 'expression' || detected.kind === 'equation' ? undefined : detected.variable;
    switch (opts.mode) {
      case 'simplify': opn = { kind: 'expression', body }; break;
      case 'derivative': opn = { kind: 'derivative', body, variable: v ?? 'x', order: opts.derivOrder ?? 1 }; break;
      case 'integral': opn = { kind: 'integral', body, variable: v ?? 'x', lower: opts.lower || undefined, upper: opts.upper || undefined }; break;
      case 'limit': opn = { kind: 'limit', body, variable: v ?? 'x', to: opts.limitTo || '0' }; break;
      case 'solve': opn = detected.kind === 'equation' ? detected : { kind: 'equation', lhs: body, rhs: '0' }; break;
      case 'taylor': opn = { kind: 'taylor', body }; break;
    }
  }

  const steps: SolveStep[] = [];

  if (opn.kind === 'expression') {
    const node = parse(latexToMathjs(opn.body));
    steps.push({ label: 'input', tex: toTex(node) });
    if (!freeSymbols(node).length) {
      const val = node.evaluate({});
      if (typeof val === 'number') {
        const r = recognize(val);
        steps.push({ label: 'value', tex: `${r ? `${r} \\approx ` : '\\approx '}${Number(val.toPrecision(12))}` });
      }
      return { op: 'expression', steps };
    }
    const v = guessVariable(node);
    const cancelled = tryCancelFraction(node, v);
    const poly = cancelled ? null : polyCoefficients(node, v);
    const s = simplify(node);
    steps.push({ label: 'simplified', tex: cancelled ?? (poly ? polyTex(poly, v) : toTex(s)) });
    return { op: 'expression', steps };
  }

  if (opn.kind === 'derivative') {
    const node = parse(latexToMathjs(opn.body));
    const v = opn.variable || guessVariable(node);
    steps.push({ label: 'input', tex: `\\frac{d${opn.order > 1 ? `^{${opn.order}}` : ''}}{d${v}${opn.order > 1 ? `^{${opn.order}}` : ''}}\\left(${toTex(node)}\\right)` });
    let d: MathNode = node;
    for (let k = 1; k <= Math.min(opn.order, 6); k++) {
      d = simplify(derivative(d, v));
      steps.push({ label: k === 1 ? 'derivative1' : 'derivativeN', tex: `${v === 'x' ? 'f' : 'g'}${"'".repeat(Math.min(k, 3))}${k > 3 ? `^{(${k})}` : ''}(${v}) = ${toTex(d)}`, note: String(k) });
    }
    return { op: 'derivative', steps };
  }

  if (opn.kind === 'integral') {
    const node = parse(latexToMathjs(opn.body));
    const v = opn.variable || guessVariable(node);
    const pc = polyCoefficients(node, v);
    const Fpoly = pc ? [0, ...pc.map((c, k) => c / (k + 1))] : null;
    const F = Fpoly ? parse(Fpoly.map((c, k) => `(${c})*${v}^${k}`).join(' + ')) : tryAntiderivative(node, v);
    const hasBounds = opn.lower !== undefined && opn.upper !== undefined;
    steps.push({ label: 'input', tex: `\\int${hasBounds ? `_{${opn.lower}}^{${opn.upper}}` : ''} ${toTex(node)}\\, d${v}` });
    if (F) steps.push({ label: 'antiderivative', tex: `F(${v}) = ${Fpoly ? polyTex(Fpoly, v) : toTex(F)} + C` });
    let warning: string | undefined;
    if (!F) warning = 'noAntiderivative';
    if (hasBounds) {
      const a = evalConst(opn.lower!), b = evalConst(opn.upper!);
      if (F && Number.isFinite(a) && Number.isFinite(b)) {
        const fF = compileFn(F, v);
        const exact = fF(b) - fF(a);
        if (Number.isFinite(exact)) steps.push({ label: 'newtonLeibniz', tex: `F(${opn.upper}) - F(${opn.lower}) = ${texNum(exact)}` });
      }
      if (Number.isFinite(a) && Number.isFinite(b)) {
        const num = adaptiveSimpson(compileFn(node, v), a, b);
        steps.push({ label: 'numeric', tex: `\\approx ${Number(num.toPrecision(12))}` });
        if (!F) warning = 'numericOnly';
      }
    }
    return { op: 'integral', steps, warning };
  }

  if (opn.kind === 'limit') {
    const node = parse(latexToMathjs(opn.body));
    const v = opn.variable || guessVariable(node);
    const to = evalConst(opn.to);
    steps.push({ label: 'input', tex: `\\lim_{${v} \\to ${opn.to.replace(/Infinity/g, '\\infty')}} ${toTex(node)}` });
    const f = compileFn(node, v);
    if (Number.isFinite(to)) {
      const direct = f(to);
      if (Number.isFinite(direct)) {
        steps.push({ label: 'substitute', tex: `${texNum(direct)}` });
        return { op: 'limit', steps };
      }
      steps.push({ label: 'indeterminate', tex: `${v} = ${opn.to} \\Rightarrow \\text{?}` });
    }
    const r = numericLimit(f, to);
    if (Number.isNaN(r.value)) {
      steps.push({ label: 'oneSided', tex: `\\lim_{${v}\\to ${opn.to}^-} \\approx ${texNum(r.left!)},\\quad \\lim_{${v}\\to ${opn.to}^+} \\approx ${texNum(r.right!)}` });
      return { op: 'limit', steps, warning: 'noLimit' };
    }
    steps.push({ label: 'limitValue', tex: `${texNum(r.value)}` });
    return { op: 'limit', steps, warning: 'numericLimit' };
  }

  if (opn.kind === 'taylor') {
    const node = parse(latexToMathjs(opn.body));
    const v = guessVariable(node);
    const a = evalConst(opts.taylorAt || '0');
    const order = Math.max(1, Math.min(opts.taylorOrder ?? 5, 10));
    steps.push({ label: 'input', tex: toTex(node) });
    let d: MathNode = node;
    let fact = 1;
    const terms: string[] = [];
    for (let k = 0; k <= order; k++) {
      if (k > 0) { d = simplify(derivative(d, v)); fact *= k; }
      const val = compileFn(d, v)(a);
      if (!Number.isFinite(val)) return { op: 'taylor', steps, warning: 'taylorFail' };
      const c = val / fact;
      if (Math.abs(c) < 1e-12) continue;
      const cTex = recognize(c) ?? String(Number(c.toPrecision(8)));
      const xa = a === 0 ? v : `(${v} ${a < 0 ? '+' : '-'} ${texNum(Math.abs(a))})`;
      const pw = k === 0 ? '' : k === 1 ? xa : `${xa}^{${k}}`;
      const coef = k === 0 ? cTex : cTex === '1' ? '' : cTex === '-1' ? '-' : cTex;
      terms.push(`${coef}${pw}`);
    }
    const series = terms.join(' + ').replace(/\+ -/g, '- ') || '0';
    steps.push({ label: 'taylor', tex: `${series} + O\\left(${a === 0 ? v : `(${v}-${texNum(a)})`}^{${order + 1}}\\right)`, note: `${order}|${texNum(a)}` });
    return { op: 'taylor', steps };
  }

  // equation
  const lhs = parse(latexToMathjs(opn.lhs)), rhs = parse(latexToMathjs(opn.rhs));
  const g = op('-', 'subtract', [lhs, rhs]);
  const v = guessVariable(g);
  steps.push({ label: 'input', tex: `${toTex(lhs)} = ${toTex(rhs)}` });
  let gs: MathNode = g;
  try { gs = simplify(g); } catch { /* keep */ }
  const coeffs = polyCoefficients(g, v);
  steps.push({ label: 'moveAll', tex: `${coeffs ? polyTex(coeffs, v) : toTex(gs)} = 0` });
  if (coeffs && coeffs.length >= 2 && coeffs.length <= 9) {
    const desc = [...coeffs].reverse();
    if (desc.length === 3) {
      const [A, B, Cc] = desc;
      const D = B * B - 4 * A * Cc;
      steps.push({ label: 'discriminant', tex: `\\Delta = b^2 - 4ac = ${texNum(D)}` });
      if (D >= 0) {
        const r1 = (-B - Math.sqrt(D)) / (2 * A), r2 = (-B + Math.sqrt(D)) / (2 * A);
        const sq = recognize(Math.sqrt(D));
        const exact = sq && !/^\d+$/.test(sq) ? `${v} = \\frac{${texNum(-B)} \\pm ${sq}}{${texNum(2 * A)}}` : '';
        steps.push({ label: 'roots', tex: `${exact ? `${exact} \\;\\Rightarrow\\; ` : ''}${D === 0 ? `${v} = ${texNum(r1)}` : `${v}_1 = ${texNum(r1)},\\; ${v}_2 = ${texNum(r2)}`}` });
      } else {
        const re = -B / (2 * A), im = Math.sqrt(-D) / (2 * Math.abs(A));
        steps.push({ label: 'complexRoots', tex: `${v} = ${texNum(re)} \\pm ${texNum(im)}\\,i` });
      }
      return { op: 'equation', steps };
    }
    const zs = durandKerner(desc);
    const reals = zs.filter((z) => z.im === 0).map((z) => z.re);
    const cplx = zs.filter((z) => z.im > 0);
    steps.push({ label: 'polyRoots', tex: reals.length ? reals.map((r, i) => `${v}_{${i + 1}} = ${texNum(r)}`).join(',\\; ') : '\\varnothing', note: String(desc.length - 1) });
    if (cplx.length) steps.push({ label: 'complexRoots', tex: cplx.map((z) => `${texNum(z.re)} \\pm ${texNum(z.im)}\\,i`).join(',\\; ') });
    return { op: 'equation', steps };
  }
  const roots = realRoots(compileFn(g, v));
  steps.push({ label: 'numericRoots', tex: roots.length ? roots.slice(0, 12).map((r, i) => `${v}_{${i + 1}} \\approx ${recognize(r) ?? Number(r.toPrecision(10))}`).join(',\\; ') : '\\varnothing' });
  return { op: 'equation', steps, warning: roots.length > 12 ? 'manyRoots' : 'numericRootsNote' };
}
