import React, { useMemo, useState } from 'react';
import { evaluateExpression, numericalDerivative } from '../../utils/mathGraph';
import { Btn, Note, Seg, Slider, TextInput, num, str, useSvgDrag, type FigProps } from './common';

/* ============================== function plots ============================== */
const W = 560, H = 320;

function Axes({ x0, x1, y0, y1 }: { x0: number; x1: number; y0: number; y1: number }) {
  const X = (x: number) => ((x - x0) / (x1 - x0)) * W;
  const Y = (y: number) => H - ((y - y0) / (y1 - y0)) * H;
  const step = (span: number) => { const raw = span / 8; const p = Math.pow(10, Math.floor(Math.log10(raw))); return [1, 2, 5, 10].map((m) => m * p).find((s) => s >= raw) ?? raw; };
  const sx = step(x1 - x0), sy = step(y1 - y0);
  const xs: number[] = []; for (let v = Math.ceil(x0 / sx) * sx; v <= x1; v += sx) xs.push(+v.toFixed(6));
  const ys: number[] = []; for (let v = Math.ceil(y0 / sy) * sy; v <= y1; v += sy) ys.push(+v.toFixed(6));
  return (
    <g>
      {xs.map((v) => <line key={`x${v}`} x1={X(v)} x2={X(v)} y1={0} y2={H} className="stroke-slate-100" />)}
      {ys.map((v) => <line key={`y${v}`} y1={Y(v)} y2={Y(v)} x1={0} x2={W} className="stroke-slate-100" />)}
      <line x1={0} x2={W} y1={Y(0)} y2={Y(0)} className="stroke-slate-400" />
      <line y1={0} y2={H} x1={X(0)} x2={X(0)} className="stroke-slate-400" />
      {xs.filter((v) => v !== 0).map((v) => <text key={`tx${v}`} x={X(v)} y={Math.min(H - 3, Math.max(12, Y(0) + 13))} textAnchor="middle" className="fill-slate-400 text-[10px]">{v}</text>)}
      {ys.filter((v) => v !== 0).map((v) => <text key={`ty${v}`} x={Math.min(W - 20, Math.max(3, X(0) + 4))} y={Y(v) + 3} className="fill-slate-400 text-[10px]">{v}</text>)}
    </g>
  );
}

function pathOf(f: (x: number) => number | null, x0: number, x1: number, y0: number, y1: number, samples = 400) {
  let d = '', pen = false;
  for (let i = 0; i <= samples; i++) {
    const x = x0 + ((x1 - x0) * i) / samples;
    const y = f(x);
    if (y === null || !Number.isFinite(y) || Math.abs(y) > 1e6) { pen = false; continue; }
    const px = ((x - x0) / (x1 - x0)) * W, py = H - ((y - y0) / (y1 - y0)) * H;
    if (py < -H || py > 2 * H) { pen = false; continue; }
    d += `${pen ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)} `;
    pen = true;
  }
  return d;
}

const fact = (n: number) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };

export const PlotFig: React.FC<FigProps> = ({ vi, args }) => {
  const mode = str(args.mode, 'tangent');
  const [expr, setExpr] = useState(str(args.expr, mode === 'taylor' ? 'sin(x)' : mode === 'cobweb' ? 'sqrt(2+x)' : 'x^3 - 3*x'));
  const [a, setA] = useState(num(args.a, mode === 'cobweb' ? 0.5 : 1));
  const [n, setN] = useState(num(args.n, mode === 'riemann' ? 8 : 3));
  const [b, setB] = useState(num(args.b, 2));
  const range = (args.range as number[] | undefined) ?? (mode === 'fourier' ? [-4, 4, -2, 2] : mode === 'cobweb' ? [-0.5, 3.5, -0.5, 3.5] : mode === 'taylor' ? [-7, 7, -3, 3] : [-4, 4, -5, 5]);
  const [x0, x1, y0, y1] = range;
  const f = (x: number) => evaluateExpression(expr, x);
  const X = (x: number) => ((x - x0) / (x1 - x0)) * W;
  const Y = (y: number) => H - ((y - y0) / (y1 - y0)) * H;
  let extra: React.ReactNode = null, caption = '';
  if (mode === 'tangent') {
    const fa = f(a) ?? 0, k = numericalDerivative(expr, a) ?? 0;
    extra = <><path d={pathOf((x) => fa + k * (x - a), x0, x1, y0, y1)} className="fill-none stroke-orange-500" strokeWidth={2} /><circle cx={X(a)} cy={Y(fa)} r={5} className="fill-orange-500" /></>;
    caption = vi ? `Tại x₀ = ${a.toFixed(2)}: f(x₀) = ${fa.toFixed(3)}, f'(x₀) = ${k.toFixed(3)}. Tiếp tuyến: y = ${k.toFixed(2)}(x − ${a.toFixed(2)}) + ${fa.toFixed(2)}. Đạo hàm bằng 0 là điểm cực trị khả dĩ.` : `f'(x₀) = ${k.toFixed(3)}`;
  } else if (mode === 'riemann') {
    const lo = Math.min(a, b), hi = Math.max(a, b), h = (hi - lo) / n;
    let sum = 0; const rects: React.ReactNode[] = [];
    for (let i = 0; i < n; i++) { const xm = lo + (i + 0.5) * h, y = f(xm) ?? 0; sum += y * h; rects.push(<rect key={i} x={X(lo + i * h)} width={X(lo + (i + 1) * h) - X(lo + i * h)} y={Math.min(Y(y), Y(0))} height={Math.abs(Y(y) - Y(0))} className={y >= 0 ? 'fill-blue-200/70 stroke-blue-500' : 'fill-rose-200/70 stroke-rose-500'} strokeWidth={1} />); }
    let exact = 0; const m = 2000; for (let i = 0; i < m; i++) exact += (f(lo + ((i + 0.5) * (hi - lo)) / m) ?? 0) * ((hi - lo) / m);
    extra = <g>{rects}</g>;
    caption = vi ? `Tổng Riemann với ${n} hình chữ nhật ≈ ${sum.toFixed(4)}. Tích phân ∫ từ ${lo.toFixed(1)} đến ${hi.toFixed(1)} ≈ ${exact.toFixed(4)}. Tăng n thì tổng tiến về tích phân.` : `Riemann ${sum.toFixed(4)} vs ${exact.toFixed(4)}`;
  } else if (mode === 'taylor') {
    const d: number[] = []; const h = 1e-2;
    // derivatives at 0 via finite differences of increasing order
    for (let k = 0; k <= n; k++) { let s = 0; for (let j = 0; j <= k; j++) s += ((-1) ** (k - j)) * (fact(k) / (fact(j) * fact(k - j))) * (f((j - k / 2) * h) ?? 0); d.push(s / Math.pow(h, k)); }
    const T = (x: number) => d.reduce((acc, dk, k) => acc + (dk / fact(k)) * Math.pow(x, k), 0);
    extra = <path d={pathOf(T, x0, x1, y0, y1)} className="fill-none stroke-orange-500" strokeWidth={2.5} strokeDasharray="6 4" />;
    caption = vi ? `Đường cam là đa thức Taylor bậc ${n} tại 0. Bậc càng cao, đa thức càng khớp với hàm trên khoảng rộng hơn.` : `Taylor polynomial of degree ${n}.`;
  } else if (mode === 'fourier') {
    const kind = str(args.wave, 'square');
    const S = (x: number) => { let s = 0; for (let k = 1; k <= n; k++) { if (kind === 'square') { const m = 2 * k - 1; s += (4 / Math.PI) * Math.sin(m * x) / m; } else s += (2 * (-1) ** (k + 1) * Math.sin(k * x)) / k; } return s; };
    const target = (x: number) => (kind === 'square' ? (Math.sin(x) >= 0 ? 1 : -1) : ((((x + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI);
    extra = <><path d={pathOf(target, x0, x1, y0, y1, 800)} className="fill-none stroke-slate-300" strokeWidth={2} /><path d={pathOf(S, x0, x1, y0, y1, 800)} className="fill-none stroke-orange-500" strokeWidth={2.5} /></>;
    caption = vi ? `Tổng ${n} số hạng sin của chuỗi Fourier xấp xỉ ${kind === 'square' ? 'sóng vuông' : 'sóng răng cưa'}. Chú ý vọt lố gần điểm nhảy (hiện tượng Gibbs).` : `${n} terms.`;
  } else if (mode === 'cobweb') {
    let u = a; let d = `M${X(u)},${Y(0)} `; const seq = [u];
    for (let i = 0; i < n * 4; i++) { const v = f(u); if (v === null) break; d += `L${X(u)},${Y(v)} L${X(v)},${Y(v)} `; u = v; seq.push(u); }
    extra = <><path d={pathOf((x) => x, x0, x1, y0, y1)} className="fill-none stroke-slate-400" strokeDasharray="4 4" /><path d={d} className="fill-none stroke-orange-500" strokeWidth={1.8} /></>;
    caption = vi ? `u₀ = ${a}, các số hạng: ${seq.slice(0, 8).map((x) => x.toFixed(3)).join(', ')}… Dãy hội tụ về giao điểm của y = f(x) với y = x (điểm bất động).` : `Iterates converge to the fixed point.`;
  } else if (mode === 'convex') {
    const fa = f(a) ?? 0, fb = f(b) ?? 0;
    extra = <><line x1={X(a)} y1={Y(fa)} x2={X(b)} y2={Y(fb)} className="stroke-orange-500" strokeWidth={2.5} /><circle cx={X(a)} cy={Y(fa)} r={5} className="fill-orange-500" /><circle cx={X(b)} cy={Y(fb)} r={5} className="fill-orange-500" /><circle cx={X((a + b) / 2)} cy={Y(f((a + b) / 2) ?? 0)} r={5} className="fill-blue-600" /><circle cx={X((a + b) / 2)} cy={Y((fa + fb) / 2)} r={5} className="fill-orange-300" /></>;
    caption = vi ? `f((a+b)/2) = ${(f((a + b) / 2) ?? 0).toFixed(3)} và (f(a)+f(b))/2 = ${((fa + fb) / 2).toFixed(3)}. Với hàm lồi, dây cung luôn nằm trên đồ thị: đó là bất đẳng thức Jensen.` : 'Chord above the graph for convex f.';
  } else caption = vi ? 'Nhập biểu thức theo x để vẽ đồ thị.' : 'Type an expression in x.';
  return (
    <div className="space-y-3">
      <TextInput label="f(x) =" value={expr} onChange={setExpr} />
      <div className="flex flex-wrap gap-4">
        {(mode === 'tangent' || mode === 'convex' || mode === 'riemann' || mode === 'cobweb') && <Slider label={mode === 'cobweb' ? 'u₀' : mode === 'tangent' ? 'x₀' : 'a'} value={a} min={x0} max={x1} step={0.05} onChange={setA} />}
        {(mode === 'convex' || mode === 'riemann') && <Slider label="b" value={b} min={x0} max={x1} step={0.05} onChange={setB} />}
        {(mode === 'riemann' || mode === 'taylor' || mode === 'fourier' || mode === 'cobweb') && <Slider label="n" value={n} min={1} max={mode === 'riemann' ? 60 : mode === 'taylor' ? 12 : mode === 'cobweb' ? 6 : 40} onChange={setN} />}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl border border-slate-200 bg-white">
        <Axes x0={x0} x1={x1} y0={y0} y1={y1} />
        {mode !== 'fourier' && <path d={pathOf(f, x0, x1, y0, y1)} className="fill-none stroke-blue-600" strokeWidth={2.5} />}
        {extra}
      </svg>
      <Note>{caption}</Note>
    </div>
  );
};

/* ============================== modular clock ============================== */
export const ModClockFig: React.FC<FigProps> = ({ vi, args }) => {
  const [m, setM] = useState(num(args.m, 13));
  const [a, setA] = useState(num(args.a, 2));
  const mode = str(args.mode, 'power');
  const R = 120, cx = 160, cy = 150;
  const P = (k: number) => [cx + R * Math.sin((2 * Math.PI * k) / m), cy - R * Math.cos((2 * Math.PI * k) / m)] as const;
  const seq: number[] = [];
  if (mode === 'power') { let x = 1 % m; for (let i = 0; i < m + 1; i++) { seq.push(x); x = (x * a) % m; if (x === 1 % m) { seq.push(x); break; } } }
  const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : x);
  const ord = mode === 'power' && gcd(a, m) === 1 ? seq.length - 1 : null;
  const phi = Array.from({ length: m }, (_, i) => i).filter((i) => i > 0 && gcd(i, m) === 1).length;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4"><Slider label={vi ? 'modulo m' : 'modulus m'} value={m} min={3} max={40} onChange={setM} /><Slider label="a" value={a} min={1} max={m - 1} onChange={(v) => setA(Math.min(v, m - 1))} /></div>
      <div className="grid gap-3 sm:grid-cols-[320px_1fr]">
        <svg viewBox="0 0 320 300" className="w-full rounded-xl border border-slate-200 bg-white">
          <circle cx={cx} cy={cy} r={R} className="fill-none stroke-slate-200" />
          {mode === 'mult'
            ? Array.from({ length: m }, (_, k) => { const [x1, y1] = P(k), [x2, y2] = P((k * a) % m); return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-blue-400" strokeWidth={1.2} />; })
            : seq.slice(1).map((v, i) => { const [x1, y1] = P(seq[i]), [x2, y2] = P(v); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-orange-500" strokeWidth={2} />; })}
          {Array.from({ length: m }, (_, k) => { const [x, y] = P(k); const on = mode === 'power' && seq.includes(k); return <g key={k}><circle cx={x} cy={y} r={m > 24 ? 7 : 10} className={on ? 'fill-orange-500' : gcd(k, m) === 1 ? 'fill-white stroke-blue-400' : 'fill-slate-100 stroke-slate-300'} /><text x={x} y={y + 3.5} textAnchor="middle" className={`text-[9px] font-semibold ${on ? 'fill-white' : 'fill-slate-700'}`}>{k}</text></g>; })}
        </svg>
        <div className="space-y-2 text-sm text-slate-800">
          {mode === 'power' ? (
            <>
              <p>{vi ? 'Lũy thừa' : 'Powers'} {a}^k mod {m}: <span className="font-mono">{seq.join(' → ')}</span></p>
              {ord ? <p>{vi ? 'Cấp' : 'Order'} ord<sub>{m}</sub>({a}) = <b>{ord}</b>, φ({m}) = {phi}. {ord === phi ? (vi ? `${a} là căn nguyên thủy modulo ${m}!` : 'Primitive root!') : vi ? `Cấp luôn chia hết φ(m).` : 'The order divides φ(m).'}</p> : <p>{vi ? `gcd(${a}, ${m}) ≠ 1 nên lũy thừa không quay về 1.` : 'Not coprime.'}</p>}
            </>
          ) : (
            <p>{vi ? `Mỗi điểm k nối tới k·${a} mod ${m}. Khi gcd(a, m) = 1 phép nhân là một hoán vị: mọi điểm đều có đúng một mũi tên vào.` : 'k → a·k mod m.'}</p>
          )}
          <Note>{vi ? 'Ô trắng viền xanh là các số nguyên tố cùng nhau với m (nhóm nhân modulo m).' : 'Blue-rimmed numbers are coprime to m.'}</Note>
        </div>
      </div>
    </div>
  );
};

/* ============================== Pascal triangle ============================== */
export const PascalFig: React.FC<FigProps> = ({ vi, args }) => {
  const [rows, setRows] = useState(num(args.rows, 12));
  const [mod, setMod] = useState(num(args.mod, 2));
  const C: number[][] = [];
  for (let n = 0; n < rows; n++) { C.push([]); for (let k = 0; k <= n; k++) C[n].push(k === 0 || k === n ? 1 : C[n - 1][k - 1] + C[n - 1][k]); }
  const colors = ['bg-white text-slate-500', 'bg-blue-500 text-white', 'bg-orange-400 text-white', 'bg-emerald-500 text-white', 'bg-violet-500 text-white', 'bg-rose-500 text-white', 'bg-amber-400 text-white'];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4"><Slider label={vi ? 'Số hàng' : 'Rows'} value={rows} min={4} max={32} onChange={setRows} /><Slider label={vi ? 'Tô màu theo số dư mod' : 'Color mod'} value={mod} min={2} max={7} onChange={setMod} /></div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-2">
        {C.map((row, n) => (
          <div key={n} className="flex justify-center gap-px">
            {row.map((v, k) => <span key={k} title={`C(${n},${k}) = ${v}`} className={`flex h-5 min-w-[20px] items-center justify-center rounded-sm px-0.5 font-mono ${rows > 16 ? 'text-[0px]' : 'text-[9px]'} ${colors[(v % mod) % colors.length] ?? colors[1]}`}>{v > 99999 ? '…' : v}</span>)}
          </div>
        ))}
      </div>
      <Note>{vi ? `C(n, k) = C(n−1, k−1) + C(n−1, k). Ô trắng là các hệ số chia hết cho ${mod}. Với mod 2 hiện ra tam giác Sierpiński: C(n, k) lẻ khi và chỉ khi k & n = k (định lý Lucas / Kummer).` : 'White cells are divisible by the modulus.'}</Note>
    </div>
  );
};

/* ============================== lattice paths (Catalan) ============================== */
export const LatticeFig: React.FC<FigProps> = ({ vi }) => {
  const [n, setN] = useState(4);
  const [seed, setSeed] = useState(1);
  const path = useMemo(() => {
    let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    // random valid Dyck path by rejection
    for (let t = 0; t < 500; t++) { const steps = [...Array(n).fill('R'), ...Array(n).fill('U')].sort(() => rnd() - 0.5); let x = 0, y = 0, ok = true; for (const c of steps) { if (c === 'R') x++; else y++; if (y > x) { ok = false; break; } } if (ok) return steps; }
    return [...Array(n).fill('R'), ...Array(n).fill('U')];
  }, [n, seed]);
  const cat = (k: number) => { let c = 1; for (let i = 0; i < k; i++) c = (c * 2 * (2 * i + 1)) / (i + 2); return Math.round(c); };
  const S = 260 / n;
  let x = 0, y = 0; const pts = [[0, 0]]; for (const c of path) { if (c === 'R') x++; else y++; pts.push([x, y]); }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4"><Slider label="n" value={n} min={1} max={8} onChange={setN} /><Btn onClick={() => setSeed(seed + 1)}>{vi ? 'Đường khác' : 'Another path'}</Btn></div>
      <div className="grid gap-3 sm:grid-cols-[300px_1fr]">
        <svg viewBox="-20 -20 300 300" className="w-full rounded-xl border border-slate-200 bg-white">
          {Array.from({ length: n + 1 }, (_, i) => <g key={i}><line x1={i * S} y1={0} x2={i * S} y2={n * S} className="stroke-slate-200" /><line y1={i * S} x1={0} y2={i * S} x2={n * S} className="stroke-slate-200" /></g>)}
          <line x1={0} y1={n * S} x2={n * S} y2={0} className="stroke-rose-400" strokeDasharray="5 4" />
          <polyline points={pts.map(([px, py]) => `${px * S},${n * S - py * S}`).join(' ')} className="fill-none stroke-blue-600" strokeWidth={3} />
        </svg>
        <div className="space-y-2 text-sm text-slate-800">
          <p>{vi ? 'Đường đi từ (0,0) tới' : 'Paths from (0,0) to'} ({n},{n}) {vi ? 'không vượt lên trên đường chéo' : 'never above the diagonal'}: <b>C<sub>{n}</sub> = {cat(n)}</b></p>
          <p className="font-mono text-xs">{path.map((c) => (c === 'R' ? '(' : ')')).join('')}</p>
          <Note>{vi ? 'Mỗi bước phải là "(", mỗi bước lên là ")". Đường hợp lệ ứng với một dãy ngoặc đúng. Tổng số đường là C(2n, n), số đường xấu là C(2n, n+1) theo nguyên lý phản xạ, nên Cₙ = C(2n, n)/(n+1).' : 'Valid paths ↔ balanced brackets.'}</Note>
        </div>
      </div>
    </div>
  );
};

/* ============================== triangle geometry ============================== */
type P2 = [number, number];
const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
const dist = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function circumcenter(A: P2, B: P2, C: P2): P2 {
  const d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
  const s = (p: P2) => p[0] * p[0] + p[1] * p[1];
  return [(s(A) * (B[1] - C[1]) + s(B) * (C[1] - A[1]) + s(C) * (A[1] - B[1])) / d, (s(A) * (C[0] - B[0]) + s(B) * (A[0] - C[0]) + s(C) * (B[0] - A[0])) / d];
}

export const TriangleFig: React.FC<FigProps> = ({ vi, args }) => {
  const mode = str(args.mode, 'centers');
  const [pts, setPts] = useState<P2[]>([[120, 300], [460, 300], [220, 70], [270, 220]]);
  const drag = useSvgDrag((i, x, y) => setPts((p) => p.map((q, k) => (k === i ? [Math.max(10, Math.min(550, x)), Math.max(10, Math.min(370, y))] : q))));
  const [A, B, C, P] = pts;
  const a = dist(B, C), b = dist(C, A), c = dist(A, B);
  const O = circumcenter(A, B, C);
  const G: P2 = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  const Hh: P2 = [A[0] + B[0] + C[0] - 2 * O[0], A[1] + B[1] + C[1] - 2 * O[1]];
  const I: P2 = [(a * A[0] + b * B[0] + c * C[0]) / (a + b + c), (a * A[1] + b * B[1] + c * C[1]) / (a + b + c)];
  const R = dist(O, A);
  const s = (a + b + c) / 2, area = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c))), r = area / s;
  const N: P2 = [(O[0] + Hh[0]) / 2, (O[1] + Hh[1]) / 2];
  const [show, setShow] = useState({ O: true, G: true, H: true, I: false, euler: true, nine: true });
  // Ceva: lines through P
  const inter = (p1: P2, p2: P2, p3: P2, p4: P2): P2 => { const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]); const t = ((p1[0] - p3[0]) * (p3[1] - p4[1]) - (p1[1] - p3[1]) * (p3[0] - p4[0])) / d; return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])]; };
  const D = inter(A, P, B, C), E = inter(B, P, C, A), F = inter(C, P, A, B);
  const ratio = (dist(B, D) / dist(D, C)) * (dist(C, E) / dist(E, A)) * (dist(A, F) / dist(F, B));
  const lbl = (p: P2, t: string, cls: string) => <text x={p[0] + 7} y={p[1] - 7} className={`text-[13px] font-bold ${cls}`}>{t}</text>;
  const dot = (p: P2, cls: string) => <circle cx={p[0]} cy={p[1]} r={4.5} className={cls} />;
  return (
    <div className="space-y-3">
      {mode === 'centers' && (
        <div className="flex flex-wrap gap-1">{(Object.keys(show) as Array<keyof typeof show>).map((k) => <Btn key={k} active={show[k]} onClick={() => setShow({ ...show, [k]: !show[k] })}>{k === 'euler' ? (vi ? 'Đường Euler' : 'Euler line') : k === 'nine' ? (vi ? 'Đường tròn 9 điểm' : 'Nine-point circle') : k}</Btn>)}</div>
      )}
      <svg ref={drag.ref} viewBox="0 0 560 380" className="w-full touch-none select-none rounded-xl border border-slate-200 bg-white" onPointerMove={drag.move} onPointerUp={drag.end} onPointerLeave={drag.end}>
        <polygon points={[A, B, C].map((p) => p.join(',')).join(' ')} className="fill-blue-50 stroke-slate-800" strokeWidth={2} />
        {mode === 'centers' && <>
          {show.O && <circle cx={O[0]} cy={O[1]} r={R} className="fill-none stroke-blue-300" />}
          {show.I && <circle cx={I[0]} cy={I[1]} r={r} className="fill-none stroke-emerald-400" />}
          {show.nine && <circle cx={N[0]} cy={N[1]} r={R / 2} className="fill-none stroke-violet-400" strokeDasharray="5 4" />}
          {show.euler && <line x1={O[0] + (O[0] - Hh[0]) * 3} y1={O[1] + (O[1] - Hh[1]) * 3} x2={Hh[0] + (Hh[0] - O[0]) * 3} y2={Hh[1] + (Hh[1] - O[1]) * 3} className="stroke-rose-400" strokeWidth={1.5} />}
          {show.H && [[A, B, C], [B, C, A], [C, A, B]].map(([X, Y, Z], i) => { const foot = inter(X, [X[0] + (Z[1] - Y[1]), X[1] - (Z[0] - Y[0])], Y, Z); return <line key={i} x1={X[0]} y1={X[1]} x2={foot[0]} y2={foot[1]} className="stroke-orange-300" strokeDasharray="4 3" />; })}
          {show.O && <>{dot(O, 'fill-blue-600')}{lbl(O, 'O', 'fill-blue-700')}</>}
          {show.G && <>{dot(G, 'fill-slate-800')}{lbl(G, 'G', 'fill-slate-800')}</>}
          {show.H && <>{dot(Hh, 'fill-orange-500')}{lbl(Hh, 'H', 'fill-orange-600')}</>}
          {show.I && <>{dot(I, 'fill-emerald-600')}{lbl(I, 'I', 'fill-emerald-700')}</>}
          {show.nine && <>{dot(N, 'fill-violet-500')}{lbl(N, 'N', 'fill-violet-600')}</>}
        </>}
        {mode === 'ceva' && <>
          {[[A, D], [B, E], [C, F]].map(([X, Y], i) => <line key={i} x1={X[0]} y1={X[1]} x2={Y[0]} y2={Y[1]} className="stroke-orange-500" strokeWidth={1.8} />)}
          {[[D, 'D'], [E, 'E'], [F, 'F']].map(([p, t]) => <g key={t as string}>{dot(p as P2, 'fill-orange-500')}{lbl(p as P2, t as string, 'fill-orange-600')}</g>)}
          <circle cx={P[0]} cy={P[1]} r={9} className="cursor-grab fill-rose-500/80" onPointerDown={drag.start(3)} />{lbl(P, 'P', 'fill-rose-600')}
        </>}
        {[[A, 'A'], [B, 'B'], [C, 'C']].map(([p, t], i) => <g key={i}><circle cx={(p as P2)[0]} cy={(p as P2)[1]} r={9} className="cursor-grab fill-slate-900/80" onPointerDown={drag.start(i)} />{lbl(p as P2, t as string, 'fill-slate-900')}</g>)}
      </svg>
      {mode === 'centers' ? (
        <Note>{vi ? `Kéo các đỉnh A, B, C. O (tâm ngoại tiếp), G (trọng tâm), H (trực tâm) luôn thẳng hàng trên đường Euler với OG : GH = 1 : 2. Đường tròn 9 điểm tâm N (trung điểm OH) bán kính R/2 = ${(R / 2).toFixed(0)}. Hiện tại R = ${R.toFixed(0)}, r = ${r.toFixed(0)}, R ≥ 2r.` : 'Drag the vertices.'}</Note>
      ) : (
        <Note>{vi ? `Kéo điểm P. Ba đường AD, BE, CF đồng quy tại P nên (BD/DC)·(CE/EA)·(AF/FB) = ${ratio.toFixed(4)} ≈ 1 (định lý Ceva).` : `Ceva product = ${ratio.toFixed(4)}`}</Note>
      )}
      {sub([0, 0], [0, 0]) && null}
    </div>
  );
};

/* ============================== unit circle ============================== */
export const UnitCircleFig: React.FC<FigProps> = ({ vi }) => {
  const [deg, setDeg] = useState(35);
  const t = (deg * Math.PI) / 180;
  const R = 120, cx = 150, cy = 150;
  const px = cx + R * Math.cos(t), py = cy - R * Math.sin(t);
  return (
    <div className="space-y-3">
      <Slider label={vi ? 'Góc' : 'Angle'} value={deg} min={0} max={360} unit="°" onChange={setDeg} />
      <div className="grid gap-3 sm:grid-cols-[300px_1fr]">
        <svg viewBox="0 0 300 300" className="w-full rounded-xl border border-slate-200 bg-white">
          <line x1={10} x2={290} y1={cy} y2={cy} className="stroke-slate-300" /><line y1={10} y2={290} x1={cx} x2={cx} className="stroke-slate-300" />
          <circle cx={cx} cy={cy} r={R} className="fill-none stroke-slate-400" />
          <path d={`M${cx + 25},${cy} A25,25 0 ${deg > 180 ? 1 : 0},0 ${cx + 25 * Math.cos(t)},${cy - 25 * Math.sin(t)}`} className="fill-none stroke-amber-500" strokeWidth={2} />
          <line x1={cx} y1={cy} x2={px} y2={py} className="stroke-slate-800" strokeWidth={2} />
          <line x1={px} y1={py} x2={px} y2={cy} className="stroke-rose-500" strokeWidth={3} />
          <line x1={cx} y1={cy} x2={px} y2={cy} className="stroke-blue-600" strokeWidth={3} />
          <circle cx={px} cy={py} r={5} className="fill-slate-900" />
        </svg>
        <div className="space-y-1 font-mono text-sm text-slate-800">
          <p><span className="text-blue-700">cos</span> {deg}° = {Math.cos(t).toFixed(4)}</p>
          <p><span className="text-rose-600">sin</span> {deg}° = {Math.sin(t).toFixed(4)}</p>
          <p>tan {deg}° = {Math.abs(Math.cos(t)) < 1e-9 ? '∞' : Math.tan(t).toFixed(4)}</p>
          <p>sin² + cos² = {(Math.sin(t) ** 2 + Math.cos(t) ** 2).toFixed(4)}</p>
          <Note>{vi ? 'Điểm trên đường tròn đơn vị có tọa độ (cos α, sin α). Đoạn xanh là cos, đoạn đỏ là sin.' : 'The point is (cos α, sin α).'}</Note>
        </div>
      </div>
    </div>
  );
};

/* ============================== complex numbers ============================== */
export const ComplexFig: React.FC<FigProps> = ({ vi }) => {
  const [n, setN] = useState(6);
  const [k, setK] = useState(1);
  const R = 120, c = 150;
  const roots = Array.from({ length: n }, (_, j) => [Math.cos((2 * Math.PI * j) / n), Math.sin((2 * Math.PI * j) / n)]);
  const sumRe = roots.reduce((s, z, j) => s + Math.cos((2 * Math.PI * j * k) / n), 0), sumIm = roots.reduce((s, z, j) => s + Math.sin((2 * Math.PI * j * k) / n), 0);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4"><Slider label="n" value={n} min={2} max={16} onChange={setN} /><Slider label={vi ? 'lũy thừa j' : 'power j'} value={k} min={0} max={16} onChange={setK} /></div>
      <div className="grid gap-3 sm:grid-cols-[300px_1fr]">
        <svg viewBox="0 0 300 300" className="w-full rounded-xl border border-slate-200 bg-white">
          <line x1={10} x2={290} y1={c} y2={c} className="stroke-slate-300" /><line y1={10} y2={290} x1={c} x2={c} className="stroke-slate-300" />
          <circle cx={c} cy={c} r={R} className="fill-none stroke-slate-300" />
          <polygon points={roots.map(([x, y]) => `${c + R * x},${c - R * y}`).join(' ')} className="fill-blue-50 stroke-blue-300" />
          {roots.map(([x, y], j) => <g key={j}><circle cx={c + R * x} cy={c - R * y} r={6} className="fill-blue-600" /><text x={c + (R + 16) * x} y={c - (R + 16) * y + 4} textAnchor="middle" className="fill-slate-600 text-[10px]">ω{j > 0 ? <tspan baselineShift="super" fontSize="8">{j}</tspan> : null}</text></g>)}
        </svg>
        <div className="space-y-2 text-sm text-slate-800">
          <p>ω = e<sup>2πi/{n}</sup> = cos(2π/{n}) + i·sin(2π/{n})</p>
          <p>{vi ? 'Tổng' : 'Sum'} Σ ω<sup>{k}·j</sup> = {Math.abs(sumRe) < 1e-9 ? 0 : sumRe.toFixed(3)} {Math.abs(sumIm) > 1e-9 ? `+ ${sumIm.toFixed(3)}i` : ''} {k % n === 0 ? (vi ? `(= n vì n | ${k})` : '') : vi ? '(= 0 vì n ∤ j)' : ''}</p>
          <Note>{vi ? 'Các căn bậc n của đơn vị là đỉnh của đa giác đều n cạnh nội tiếp đường tròn đơn vị. Nhân với ω là quay 360°/n. Đây là nền tảng của bộ lọc căn đơn vị và FFT.' : 'Roots of unity form a regular polygon.'}</Note>
        </div>
      </div>
    </div>
  );
};

/* ============================== 2x2 matrix transform ============================== */
export const MatrixFig: React.FC<FigProps> = ({ vi }) => {
  const [m, setM] = useState([1.2, 0.6, 0.3, 1]);
  const det = m[0] * m[3] - m[1] * m[2], tr = m[0] + m[3];
  const disc = tr * tr - 4 * det;
  const T = (x: number, y: number): P2 => [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
  const S = 40, c = 150;
  const toS = ([x, y]: P2) => `${c + S * x},${c - S * y}`;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">{['a', 'b', 'c', 'd'].map((k, i) => <Slider key={k} label={k} value={m[i]} min={-2} max={2} step={0.1} onChange={(v) => setM(m.map((x, j) => (j === i ? v : x)))} />)}</div>
      <div className="grid gap-3 sm:grid-cols-[300px_1fr]">
        <svg viewBox="0 0 300 300" className="w-full rounded-xl border border-slate-200 bg-white">
          {Array.from({ length: 9 }, (_, i) => i - 4).map((i) => <g key={i}><polyline points={[T(i, -4), T(i, 4)].map(toS).join(' ')} className="stroke-blue-200" fill="none" /><polyline points={[T(-4, i), T(4, i)].map(toS).join(' ')} className="stroke-blue-200" fill="none" /></g>)}
          <polygon points={[T(0, 0), T(1, 0), T(1, 1), T(0, 1)].map(toS).join(' ')} className="fill-orange-200/70 stroke-orange-500" />
          <line x1={c} y1={c} x2={c + S * m[0]} y2={c - S * m[2]} className="stroke-rose-500" strokeWidth={3} />
          <line x1={c} y1={c} x2={c + S * m[1]} y2={c - S * m[3]} className="stroke-emerald-600" strokeWidth={3} />
        </svg>
        <div className="space-y-1 text-sm text-slate-800">
          <p className="font-mono">A = [[{m[0].toFixed(1)}, {m[1].toFixed(1)}], [{m[2].toFixed(1)}, {m[3].toFixed(1)}]]</p>
          <p>det A = {det.toFixed(2)} {vi ? '(diện tích hình vuông đơn vị cam sau biến đổi, dấu cho biết có lật hay không)' : '(signed area)'}</p>
          <p>tr A = {tr.toFixed(2)}; {vi ? 'trị riêng' : 'eigenvalues'}: {disc >= 0 ? `${((tr + Math.sqrt(disc)) / 2).toFixed(2)}, ${((tr - Math.sqrt(disc)) / 2).toFixed(2)}` : vi ? 'phức (A quay mặt phẳng)' : 'complex'}</p>
          <Note>{vi ? 'Cột 1 (đỏ) là ảnh của (1,0), cột 2 (xanh lá) là ảnh của (0,1). Cayley–Hamilton: A² − (tr A)A + (det A)I = 0.' : 'Columns are images of the basis vectors.'}</Note>
        </div>
      </div>
    </div>
  );
};

/* ============================== Venn (inclusion–exclusion) ============================== */
export const VennFig: React.FC<FigProps> = ({ vi }) => {
  const [N, setN] = useState(100);
  const [ps, setPs] = useState([2, 3, 5]);
  const cnt = (d: number) => Math.floor(N / d);
  const lcm = (a: number, b: number) => { const g = (x: number, y: number): number => (y ? g(y, x % y) : x); return (a / g(a, b)) * b; };
  const [a, b, c] = ps;
  const union = cnt(a) + cnt(b) + cnt(c) - cnt(lcm(a, b)) - cnt(lcm(b, c)) - cnt(lcm(a, c)) + cnt(lcm(lcm(a, b), c));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4"><Slider label="N" value={N} min={10} max={1000} step={10} onChange={setN} />{ps.map((p, i) => <Slider key={i} label={`d${i + 1}`} value={p} min={2} max={15} onChange={(v) => setPs(ps.map((x, j) => (j === i ? v : x)))} />)}</div>
      <div className="grid gap-3 sm:grid-cols-[320px_1fr]">
        <svg viewBox="0 0 320 260" className="w-full rounded-xl border border-slate-200 bg-white">
          <circle cx={120} cy={100} r={75} className="fill-blue-400/25 stroke-blue-500" />
          <circle cx={200} cy={100} r={75} className="fill-orange-400/25 stroke-orange-500" />
          <circle cx={160} cy={170} r={75} className="fill-emerald-400/25 stroke-emerald-600" />
          <text x={80} y={80} className="fill-blue-700 text-[12px] font-bold">÷{a}: {cnt(a)}</text>
          <text x={200} y={80} className="fill-orange-700 text-[12px] font-bold">÷{b}: {cnt(b)}</text>
          <text x={135} y={225} className="fill-emerald-700 text-[12px] font-bold">÷{c}: {cnt(c)}</text>
          <text x={160} y={125} textAnchor="middle" className="fill-slate-800 text-[11px] font-bold">{cnt(lcm(lcm(a, b), c))}</text>
        </svg>
        <div className="space-y-1 text-sm text-slate-800">
          <p>|A ∪ B ∪ C| = {cnt(a)} + {cnt(b)} + {cnt(c)} − {cnt(lcm(a, b))} − {cnt(lcm(b, c))} − {cnt(lcm(a, c))} + {cnt(lcm(lcm(a, b), c))} = <b>{union}</b></p>
          <p>{vi ? `Số từ 1 đến ${N} không chia hết cho ${a}, ${b}, ${c}` : 'Divisible by none'}: <b>{N - union}</b></p>
          <Note>{vi ? 'Cộng các tập, trừ các giao đôi một (bị đếm 2 lần), cộng lại giao ba (bị trừ quá tay). Số trong ô giữa là số chia hết cho cả ba.' : 'Add singles, subtract pairs, add the triple.'}</Note>
        </div>
      </div>
    </div>
  );
};

/* ============================== probability simulation ============================== */
export const DiceFig: React.FC<FigProps> = ({ vi, args }) => {
  const dice = num(args.dice, 2);
  const [counts, setCounts] = useState<number[]>(() => Array(dice * 6 + 1).fill(0));
  const total = counts.reduce((s, x) => s + x, 0);
  const roll = (k: number) => { const c = [...counts]; for (let i = 0; i < k; i++) { let s = 0; for (let d = 0; d < dice; d++) s += 1 + Math.floor(Math.random() * 6); c[s]++; } setCounts(c); };
  const exact = (s: number) => { let ways = 0; const go = (d: number, acc: number) => { if (d === dice) { if (acc === s) ways++; return; } for (let f = 1; f <= 6; f++) go(d + 1, acc + f); }; go(0, 0); return ways / Math.pow(6, dice); };
  const mean = total ? counts.reduce((s, x, i) => s + x * i, 0) / total : 0;
  const mx = Math.max(...counts.map((x) => (total ? x / total : 0)), ...Array.from({ length: dice * 6 + 1 }, (_, s) => exact(s)));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2"><Btn onClick={() => roll(1)}>{vi ? 'Gieo 1 lần' : 'Roll 1'}</Btn><Btn onClick={() => roll(100)}>{vi ? 'Gieo 100 lần' : 'Roll 100'}</Btn><Btn onClick={() => roll(10000)}>{vi ? 'Gieo 10 000 lần' : 'Roll 10,000'}</Btn><Btn onClick={() => setCounts(Array(dice * 6 + 1).fill(0))}>{vi ? 'Xóa' : 'Clear'}</Btn></div>
      <div className="flex h-44 items-end gap-1 rounded-xl border border-slate-200 bg-white p-2">
        {counts.map((x, s) => s < dice ? null : (
          <div key={s} className="relative flex flex-1 flex-col items-center justify-end">
            <div className="w-full rounded-t bg-blue-500" style={{ height: `${total ? ((x / total) / mx) * 130 : 0}px` }} />
            <div className="absolute w-full border-t-2 border-dashed border-orange-500" style={{ bottom: `${(exact(s) / mx) * 130 + 14}px` }} />
            <span className="font-mono text-[10px] text-slate-500">{s}</span>
          </div>
        ))}
      </div>
      <p className="text-sm text-slate-800">{vi ? `Tổng ${dice} xúc xắc, ${total} lần gieo. Trung bình thực nghiệm` : 'Average'} = {mean.toFixed(3)}; {vi ? 'kỳ vọng lý thuyết' : 'expected'} E = {(3.5 * dice).toFixed(1)}</p>
      <Note>{vi ? 'Cột xanh là tần suất thực nghiệm, vạch cam là xác suất lý thuyết. Gieo càng nhiều, cột càng sát vạch (luật số lớn). E[X₁ + X₂] = E[X₁] + E[X₂] = 3,5 + 3,5.' : 'Bars approach the dashed theoretical probabilities.'}</Note>
    </div>
  );
};

/* ============================== sequences ============================== */
export const SequenceFig: React.FC<FigProps> = ({ vi }) => {
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [u0, setU0] = useState(0);
  const [u1, setU1] = useState(1);
  const seq = [u0, u1]; for (let i = 2; i < 16; i++) seq.push(a * seq[i - 1] + b * seq[i - 2]);
  const disc = a * a + 4 * b;
  const mx = Math.max(1, ...seq.map(Math.abs));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4"><Slider label="a" value={a} min={-3} max={3} onChange={setA} /><Slider label="b" value={b} min={-3} max={3} onChange={setB} /><Slider label="u₀" value={u0} min={-3} max={3} onChange={setU0} /><Slider label="u₁" value={u1} min={-3} max={3} onChange={setU1} /></div>
      <div className="flex h-40 items-center gap-1 rounded-xl border border-slate-200 bg-white p-2">
        {seq.map((v, i) => <div key={i} className="flex h-full flex-1 flex-col justify-center"><div className={`mx-auto w-full rounded ${v >= 0 ? 'bg-blue-500' : 'bg-rose-500'}`} style={{ height: `${(Math.abs(v) / mx) * 45}%`, transform: v >= 0 ? 'translateY(-50%)' : 'translateY(50%)' }} /></div>)}
      </div>
      <p className="font-mono text-xs text-slate-700">{seq.join(', ')}</p>
      <Note>{vi ? `uₙ = ${a}·uₙ₋₁ + ${b}·uₙ₋₂. Phương trình đặc trưng x² = ${a}x + ${b} có Δ = ${disc}: ${disc > 0 ? 'hai nghiệm thực phân biệt, uₙ = α·x₁ⁿ + β·x₂ⁿ' : disc === 0 ? 'nghiệm kép, uₙ = (α + βn)·x₀ⁿ' : 'nghiệm phức, dãy dao động'}.` : 'Characteristic equation decides the shape.'}</Note>
    </div>
  );
};
