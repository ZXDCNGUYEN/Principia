/**
 * Output checkers for the judge.
 *  - exact     : default, trailing whitespace ignored
 *  - float:EPS : numbers compared with absolute/relative error EPS, other tokens exactly
 *  - tokens    : same tokens in any whitespace layout
 *  - unordered : same multiset of tokens, any order (problems with several valid orders)
 *  - lines-unordered : same lines, any order
 *  - yesno     : like tokens, but YES/Yes/yes are equal
 *  - camp      : VOI 2026 "Cắm trại": any wiring that connects all camps and is no longer than A
 */
export type CheckerSpec = string;

const toks = (s: string) => s.split(/\s+/).filter(Boolean);
const NUM = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;

/** Input: K, the K angles in degrees on a circle of radius 100, and the length A. Output: M, M points, K+M-1 edges. */
export function checkCamp(stdin: string, got: string): boolean {
  const input = toks(stdin).map(Number), out = toks(got);
  if (!out.length || !out.every((x) => NUM.test(x))) return false;
  const v = out.map(Number), k = input[0], m = v[0], limit = input[k + 1];
  if (!Number.isInteger(m) || m < 0 || m > 25 || v.length !== 1 + 2 * m + 2 * (k + m - 1)) return false;
  const pts = input.slice(1, k + 1).map((a) => [100 * Math.cos((a * Math.PI) / 180), 100 * Math.sin((a * Math.PI) / 180)]);
  for (let i = 0; i < m; i++) {
    const p = [v[1 + 2 * i], v[2 + 2 * i]];
    if (Math.hypot(p[0], p[1]) > 100 + 1e-3) return false;
    pts.push(p);
  }
  const root = pts.map((_, i) => i);
  const find = (x: number): number => (root[x] === x ? x : (root[x] = find(root[x])));
  let total = 0;
  for (let i = 1 + 2 * m; i < v.length; i += 2) {
    const a = v[i] - 1, b = v[i + 1] - 1;
    if (!(a in pts) || !(b in pts) || find(a) === find(b)) return false;
    root[find(a)] = find(b);
    total += Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]);
  }
  return total <= limit + 1e-4;
}

export function makeChecker(spec: CheckerSpec | undefined): ((expected: string, got: string, stdin: string) => boolean) | null {
  if (!spec || spec === 'exact') return null;
  if (spec.startsWith('float')) {
    const eps = Number(spec.split(':')[1]) || 1e-6;
    return (e, g) => {
      const a = toks(e), b = toks(g);
      if (a.length !== b.length) return false;
      return a.every((x, i) => {
        const y = b[i];
        if (NUM.test(x) && NUM.test(y)) {
          const p = Number(x), q = Number(y);
          return Math.abs(p - q) <= eps * Math.max(1, Math.abs(p));
        }
        return x === y;
      });
    };
  }
  if (spec === 'camp') return (_e, g, stdin) => checkCamp(stdin, g);
  if (spec === 'tokens') return (e, g) => toks(e).join(' ') === toks(g).join(' ');
  if (spec === 'yesno') return (e, g) => toks(e).map((t) => t.toLowerCase()).join(' ') === toks(g).map((t) => t.toLowerCase()).join(' ');
  if (spec === 'unordered') return (e, g) => toks(e).sort().join(' ') === toks(g).sort().join(' ');
  if (spec === 'lines-unordered') {
    const lines = (s: string) => s.split('\n').map((l) => toks(l).join(' ')).filter(Boolean).sort().join('\n');
    return (e, g) => lines(e) === lines(g);
  }
  return null;
}

export const CHECKERS = ['exact', 'tokens', 'yesno', 'float:1e-6', 'float:1e-4', 'unordered', 'lines-unordered'] as const;

/** Picks a float checker automatically when the expected outputs contain decimals. */
export function autoChecker(tests: Array<{ expectedOutput: string }>): CheckerSpec | undefined {
  let decimals = false;
  for (const t of tests.slice(0, 40)) {
    for (const x of toks(t.expectedOutput).slice(0, 200)) {
      if (!NUM.test(x)) return undefined;
      if (/[.eE]/.test(x)) decimals = true;
    }
  }
  return decimals ? 'float:1e-6' : undefined;
}

export interface Subtask { points: number; tests: number[] }

/** Score 0–100: a subtask's points count only when all of its tests pass. */
export function scoreOf(subtasks: Subtask[] | undefined, passed: boolean[]): number {
  if (!subtasks?.length) return passed.length && passed.every(Boolean) ? 100 : 0;
  let s = 0;
  for (const st of subtasks) if (st.tests.length && st.tests.every((i) => passed[i])) s += st.points;
  return Math.min(100, s);
}

/** Default subtasks for an olympiad task: test 0 is the sample, the rest split into 3 groups by size (30/30/40). */
export function defaultSubtasks(count: number): Subtask[] | undefined {
  if (count < 4) return undefined;
  const rest = Array.from({ length: count - 1 }, (_, i) => i + 1);
  const a = Math.ceil(rest.length / 3), b = Math.ceil((rest.length * 2) / 3);
  return [
    { points: 30, tests: [0, ...rest.slice(0, a)] },
    { points: 30, tests: rest.slice(a, b) },
    { points: 40, tests: rest.slice(b) },
  ].filter((x) => x.tests.length);
}
