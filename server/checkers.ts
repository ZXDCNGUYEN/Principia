/**
 * Output checkers for the judge.
 *  - exact     : default, trailing whitespace ignored
 *  - float:EPS : numbers compared with absolute/relative error EPS, other tokens exactly
 *  - tokens    : same tokens in any whitespace layout
 *  - unordered : same multiset of tokens, any order (problems with several valid orders)
 *  - lines-unordered : same lines, any order
 *  - yesno     : like tokens, but YES/Yes/yes are equal
 *  - camp      : VOI 2026 "Cắm trại": any wiring that connects all camps and is no longer than A
 *  - abs:EPS   : numbers compared with absolute error EPS
 *  - grader:ID : tasks graded by a header in server/graders, which prints "OK value"; the value decides the share of the points
 *  - powers    : list of operations that builds i^i (TST 2025)
 *  - festival  : IOI 2025 "Festival": any affordable order that buys the largest number of coupons
 *  - quake     : VOI 2020 "Động đất": the smallest total length and any valid list of transports that reaches it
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

/** Input: n, c, p_i, n-1 roads (i, j, d). Output: total length, s, then s transports (from, to, people). */
export function checkQuake(stdin: string, expected: string, got: string): boolean {
  const v = toks(stdin).map(Number), out = toks(got);
  if (out.length < 2 || !out.every((x) => /^\d+$/.test(x))) return false;
  const n = v[0], c = v[1], staff = [0, ...v.slice(2, 2 + n)], s = Number(out[1]);
  const best = BigInt(toks(expected)[0]);
  if (BigInt(out[0]) !== best || out.length !== 2 + 3 * s) return false;
  const road = new Map<number, number>();
  for (let i = 2 + n; i < v.length; i += 3) { road.set(v[i] * (n + 1) + v[i + 1], v[i + 2]); road.set(v[i + 1] * (n + 1) + v[i], v[i + 2]); }
  let total = 0n;
  for (let i = 2; i < out.length; i += 3) {
    const a = Number(out[i]), b = Number(out[i + 1]), q = Number(out[i + 2]), d = road.get(a * (n + 1) + b);
    if (d === undefined || a > n || b > n || q < 1 || q > staff[a]) return false;
    staff[a] -= q; staff[b] += q;
    total += BigInt(Math.ceil(q / c)) * BigInt(d);
  }
  if (total !== best) return false;
  let lo = Infinity, hi = 0;
  for (let i = 1; i <= n; i++) { lo = Math.min(lo, staff[i]); hi = Math.max(hi, staff[i]); }
  return hi - lo <= 1; // the total never changes, so a spread of 0 or 1 is the smallest possible one
}

/** Official scoring of function tasks: the grader's value (and the reference value) -> share of the points. */
const GRADER_SCORE: Record<string, (value: number, reference: number, stdin: string) => number> = {
  valid: () => 1,
  triples: (t, r, stdin) => { const v = toks(stdin); return v[0] === '2' ? Math.min(1, t / Number(v[2])) : t === r ? 1 : 0; },
  worldmap: (c, _r, stdin) => (toks(stdin)[1] === '1' ? [56, 49, 42, 28, 14][c - 1] / 56 || 0 : 1),
  message: (q) => (q <= 66 ? 1 : q <= 100 ? 0.95 ** (q - 66) : 0),
  color: (p) => (p <= 1400 ? 1 : p <= 14000 ? 1400 / p : 0),
  magic: (m) => (m <= 56 ? 1 : m === 57 ? 0.8 : m <= 88 ? (176 - 2 * m) / 100 : 0),
  treasure: (q) => (q <= 17 ? 1 : q <= 24 ? 0.7 + 0.2 * 0.7 ** (q - 18) : q <= 32 ? 0.5 + 0.2 * 0.6 ** (q - 25) : q <= 48 ? 0.25 + 0.25 * 0.7 ** (q - 33) : 0.25 * 0.9 ** (q - 49)),
  cpoint: (q) => (q <= 66 ? 1 : q < 76 ? 0.9 + 0.1 * 0.8 ** (q - 66) : q < 94 ? 0.4 + 0.5 * 0.8 ** (q - 76) : q < 174 ? 0.2 + 0.2 * 0.95 ** (q - 94) : q <= 276 ? 0.2 * 0.95 ** (q - 174) : 0),
  hack: (q, _r, stdin) => (q <= 110000 || toks(stdin).slice(1).every((n) => Number(n) <= 1e6) ? 1 : Math.log(1e6 / (q - 90000)) / Math.log(50)),
  ballmachine: (c, _r, stdin) => {
    const kind = toks(stdin)[2];
    if (kind === '3') return c <= 45 ? 1 : 13 / 25;
    if (kind === '4') return c <= 44 ? 1 : c <= 71 ? (104 - c) / 60 : c <= 200 ? (47 - c / 5) / 60 : 7 / 60;
    return 1;
  },
  classroom: (c) => (c <= 2 ? 1 : c === 3 ? 0.75 : c === 4 ? 0.55 : c <= 13 ? 0.5 - 0.03 * (c - 5) : (0.19 * (64 - c)) / 50 + 0.04),
  magiccity: (n, _r, stdin) => {
    const k = Number(toks(stdin)[0]), p = [0, 2, 12, 24, 40, 50][k] ?? 12 * k;
    return n <= p ? 1 : n <= 2 * p ? 0.4 + (0.3 * (2 * p - n)) / p : 0.1 + (0.6 * p) / n;
  },
  fest: (p, j, stdin) => {
    const d = p - j;
    return d <= 0 ? 1 : d === 1 ? 0.8 : d === 2 ? 0.6 : d <= Number(toks(stdin)[0]) ? 1 / (d - 1) : 0;
  },
};

/** APIO 2025 "permgame": "OK value turns n". The value must be the optimal score, at most 3n turns give all points. */
function permScore(expected: string, got: string): number {
  const e = /^OK (\d+) /.exec(expected), g = /^OK (\d+) (\d+) (\d+)\s*$/.exec(got);
  if (!e || !g || e[1] !== g[1]) return 0;
  const r = Number(g[2]) / Number(g[3]);
  return r <= 3 ? 1 : r < 12 ? Math.max(0, 1 - Math.log10(r - 2)) : 0;
}

/** APIO 2026 "bike": "OK hash valid". Right lengths with an invalid route give half of the points. */
function bikeScore(expected: string, got: string): number {
  const e = /^OK (\d+) 1\s*$/.exec(expected), g = /^OK (\d+) ([01])\s*$/.exec(got);
  return e && g && e[1] === g[1] ? (g[2] === '1' ? 1 : 0.5) : 0;
}

/** IOI 2025 "Festival": the number of coupons must be the largest possible, and the order must be affordable. */
export function checkFestival(stdin: string, expected: string, got: string): boolean {
  const v = toks(stdin).map(Number), out = toks(got), n = v[0], s = Number(toks(expected)[0]);
  if (out.length !== s + 1 || !out.every((x) => /^\d+$/.test(x)) || Number(out[0]) !== s) return false;
  let coins = v[1];
  const used = new Set<number>();
  for (const w of out.slice(1)) {
    const i = Number(w);
    if (i >= n || used.has(i) || coins < v[2 + 2 * i]) return false;
    used.add(i);
    coins = Math.min(1e15, (coins - v[2 + 2 * i]) * v[3 + 2 * i]);
  }
  return true;
}

/** IOI 2025 "migrations": "OK Z M subtask", official table of points for the largest number Z and the number of messages M. */
function migrationsScore(expected: string, got: string): number {
  const e = /^OK \d+ \d+ ([12])\s*$/.exec(expected), g = /^OK (\d+) (\d+) ([12])\s*$/.exec(got);
  if (!e || !g || e[1] !== g[3]) return 0;
  const z = Number(g[1]), m = Number(g[2]);
  if (z > 20000 || m > 50) return 0;
  if (e[1] === '1') return (z <= 4 ? 30 : z <= 101 ? 23 : z <= 9997 ? 16 : 10) / 30;
  if (z >= 5) return (35 - (25 * Math.log(z / 5)) / Math.log(4000)) / 70;
  return m <= 8 ? 1 : m <= 31 ? (70 - 30 * (Math.log(m / 8) / Math.log(4))) / 70 : 40 / 70;
}

/** IOI 2024 "sphinx": "OK 1 v"; v = 0 (only equalities along edges are right) earns half. */
function sphinxScore(_expected: string, got: string): number {
  const g = /^OK 1 ([01])\s*$/.exec(got);
  return g ? (g[1] === '1' ? 1 : 0.5) : 0;
}

/** APIO 2026 "navigation": "OK S subtask", official table of points for S cable types. */
function navScore(expected: string, got: string): number {
  const e = /^OK \d+ ([1-5])\s*$/.exec(expected), g = /^OK (\d+) ([1-5])\s*$/.exec(got);
  if (!e || !g || e[1] !== g[2]) return 0;
  const s = Number(g[1]), t = Number(g[2]);
  if (t === 1) return s <= 5 ? 1 : 2 / 6;
  if (t === 2) return (s <= 5 ? 14 : s === 6 ? 10 : s <= 9 ? 6 : s <= 15 ? 4 : 2) / 14;
  if (t === 5) return (s <= 5 ? 40 : s === 6 ? 30 : s <= 9 ? 42 - 2 * s : s <= 15 ? 32 - s : 24 - 2 * Math.log2(s)) / 40;
  return (s <= 4 ? 20 : s === 5 ? 17.5 : s === 6 ? 15 : s <= 9 ? 21 - s : s <= 15 ? 16 - 0.5 * s : 12 - Math.log2(s)) / 20;
}

/** TST 2025 "smatch": one value per call; the worst call decides. More than 10 questions are reported as 99999. */
function matchScore(expected: string, got: string, stdin: string): number {
  const e = expected.trim().split(' '), g = got.trim().split(' '), n = toks(stdin);
  if (g[0] !== 'OK' || g.length !== e.length || !g.slice(1).every((x) => /^\d+$/.test(x))) return 0;
  return Math.min(...g.slice(1).map((x, i) => {
    const d = Number(x) - Number(e[i + 1]), size = Number(n[1 + 3 * i]);
    return Number(x) >= 99999 ? 0 : d <= 0 ? 1 : d < 4 ? 0.8 + 0.2 * 0.8 ** d : d <= size ? 0.4 + 0.4 * 0.8 ** (d - 4) : 0.4 * 0.9 ** (d - size - 1);
  }));
}

/** TST 2025 "powers": replay the operations modulo two primes and check that cell i holds i^i; fewer operations score more. */
export function checkPowers(stdin: string, got: string): number {
  const n = Number(toks(stdin)[0]), t = toks(got), m = Number(t[0]);
  if (!Number.isInteger(m) || m < 0 || m > 400000 || t.length !== 1 + 4 * m) return 0;
  for (const p of [67108859, 33554393]) {
    const a = new Float64Array(n + 1).fill(1);
    for (let k = 1; k < t.length; k += 4) {
      const i = Number(t[k + 1]), j = Number(t[k + 2]), to = Number(t[k + 3]);
      for (const x of [i, j, to]) if (!Number.isInteger(x) || x < 1 || x > n) return 0;
      if (t[k] !== '+' && t[k] !== '*') return 0;
      a[to] = (t[k] === '+' ? a[i] + a[j] : a[i] * a[j]) % p;
    }
    for (let i = 1; i <= n; i++) {
      let r = 1, b = i;
      for (let e = i; e; e >>= 1) { if (e & 1) r = (r * b) % p; b = (b * b) % p; }
      if (a[i] !== r) return 0;
    }
  }
  const q = m / n;
  return q <= 5 ? 1 : q <= 20 ? 0.9 ** (q - 4) : 0;
}

/** Output limit in bytes for tasks whose correct outputs can be much longer than the stored one. */
export const OUTPUT_CAP: Record<string, number> = { festival: 1024 * 1024, powers: 12 * 1024 * 1024 };

export function makeChecker(spec: CheckerSpec | undefined): ((expected: string, got: string, stdin: string) => boolean | number) | null {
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
  if (spec.startsWith('abs:')) {
    const eps = Number(spec.slice(4));
    return (e, g) => {
      const a = toks(e), b = toks(g);
      return a.length === b.length && a.every((x, i) => (NUM.test(x) && NUM.test(b[i]) ? Math.abs(Number(x) - Number(b[i])) <= eps : x === b[i]));
    };
  }
  if (spec === 'festival') return (e, g, stdin) => checkFestival(stdin, e, g);
  if (spec === 'powers') return (_e, g, stdin) => checkPowers(stdin, g);
  if (spec === 'grader:match') return matchScore;
  if (spec === 'grader:permgame') return permScore;
  if (spec === 'grader:bike') return bikeScore;
  if (spec === 'grader:navigation') return navScore;
  if (spec === 'grader:sphinx') return sphinxScore;
  if (spec === 'grader:migrations') return migrationsScore;
  if (spec.startsWith('grader:')) {
    const score = GRADER_SCORE[spec.slice(7)];
    return (e, g, stdin) => {
      const m = /^OK (\d+)\s*$/.exec(g), r = /^OK (\d+)/.exec(e);
      return m && r && score ? score(Number(m[1]), Number(r[1]), stdin) : 0;
    };
  }
  if (spec === 'quake') return (e, g, stdin) => checkQuake(stdin, e, g);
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

/** Points of one subtask: its worst test decides (a test earns 0, 1 or a share in between). */
export function subtaskPoints(st: Subtask, passed: Array<boolean | number>): number {
  return st.tests.length ? st.points * Math.min(...st.tests.map((i) => Number(passed[i] ?? 0))) : 0;
}

/** Score 0–100: the sum over the subtasks. */
export function scoreOf(subtasks: Subtask[] | undefined, passed: Array<boolean | number>): number {
  if (!subtasks?.length) return passed.length && passed.every(Boolean) ? 100 : 0;
  let s = 0;
  for (const st of subtasks) s += subtaskPoints(st, passed);
  return Math.min(100, Math.round(s * 100) / 100);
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
