/** Before/after comparison of one group of students (scores on the same scale). */
export interface PairedStats {
  n: number;
  before: number;
  after: number;
  sdBefore: number;
  sdAfter: number;
  gain: number;
  sdGain: number;
  improved: number;
  /** Paired t-test, two-sided. Missing when there are fewer than 3 pairs or every gain is equal. */
  t?: number;
  p?: number;
  /** Mean gain divided by its standard deviation (Cohen's d for paired data). */
  d?: number;
}

const mean = (x: number[]) => x.reduce((a, b) => a + b, 0) / (x.length || 1);
const sd = (x: number[]) => { const m = mean(x); return x.length > 1 ? Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / (x.length - 1)) : 0; };

/** Two-sided p-value of Student's t with `df` degrees of freedom (integrates the density after x = √df·tan θ). */
export function tTestP(t: number, df: number): number {
  const top = Math.atan(Math.abs(t) / Math.sqrt(df));
  const g = (a: number) => Math.cos(a) ** (df - 1);
  const area = (a: number, b: number) => { const n = 2000, h = (b - a) / n; let s = g(a) + g(b); for (let i = 1; i < n; i++) s += g(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
  return Math.min(1, Math.max(0, area(top, Math.PI / 2) / area(0, Math.PI / 2)));
}

export function pairedStats(pairs: Array<[number, number]>): PairedStats {
  const a = pairs.map((x) => x[0]), b = pairs.map((x) => x[1]), g = pairs.map((x) => x[1] - x[0]);
  const out: PairedStats = { n: pairs.length, before: mean(a), after: mean(b), sdBefore: sd(a), sdAfter: sd(b), gain: mean(g), sdGain: sd(g), improved: g.filter((x) => x > 0).length };
  if (pairs.length >= 3 && out.sdGain > 1e-9) {
    out.t = out.gain / (out.sdGain / Math.sqrt(pairs.length));
    out.p = tTestP(out.t, pairs.length - 1);
    out.d = out.gain / out.sdGain;
  }
  return out;
}
