// Small numerical routines shared by the numeric and LaTeX solvers.

export function gaussSolve(A: number[][], b: number[]): { x: number[] | null; det: number } {
  const n = A.length;
  const M = A.map((row, i) => [...row, b[i]]);
  let det = 1;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-12) return { x: null, det: 0 };
    if (p !== c) {
      [M[p], M[c]] = [M[c], M[p]];
      det = -det;
    }
    det *= M[c][c];
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k];
    x[r] = s / M[r][r];
  }
  return { x, det };
}

export type C = { re: number; im: number };
const cmul = (a: C, b: C): C => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
const csub = (a: C, b: C): C => ({ re: a.re - b.re, im: a.im - b.im });
const cdiv = (a: C, b: C): C => {
  const d = b.re * b.re + b.im * b.im;
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d };
};

export function durandKerner(coeffs: number[]): C[] {
  let cs = [...coeffs];
  while (cs.length && Math.abs(cs[0]) < 1e-14) cs.shift();
  const n = cs.length - 1;
  if (n < 1) return [];
  cs = cs.map((c) => c / cs[0]);
  const evalP = (z: C): C => cs.reduce<C>((acc, c) => ({ re: cmul(acc, z).re + c, im: cmul(acc, z).im }), { re: 0, im: 0 });
  let roots: C[] = Array.from({ length: n }, (_, k) => {
    const base: C = { re: 0.4, im: 0.9 };
    let z: C = { re: 1, im: 0 };
    for (let i = 0; i < k; i++) z = cmul(z, base);
    return z;
  });
  for (let it = 0; it < 800; it++) {
    let delta = 0;
    roots = roots.map((zi, i) => {
      let den: C = { re: 1, im: 0 };
      roots.forEach((zj, j) => {
        if (j !== i) den = cmul(den, csub(zi, zj));
      });
      const step = cdiv(evalP(zi), den);
      delta = Math.max(delta, Math.hypot(step.re, step.im));
      return csub(zi, step);
    });
    if (delta < 1e-14) break;
  }
  return roots
    .map((z) => ({ re: Math.abs(z.re) < 1e-10 ? 0 : z.re, im: Math.abs(z.im) < 1e-9 ? 0 : z.im }))
    .sort((a, b) => a.re - b.re || a.im - b.im);
}

