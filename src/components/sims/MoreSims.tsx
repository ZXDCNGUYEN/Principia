import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Shuffle, StepForward } from 'lucide-react';

const Btn: React.FC<{ onClick: () => void; children: React.ReactNode; primary?: boolean }> = ({ onClick, children, primary }) => (
  <button type="button" onClick={onClick} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold ${primary ? 'bg-blue-700 text-white hover:bg-blue-800' : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'}`}>{children}</button>
);
const Slider: React.FC<{ label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }> = ({ label, value, min, max, step = 1, onChange }) => (
  <label className="block text-sm">
    <span className="flex justify-between text-slate-700"><span>{label}</span><span className="font-mono text-slate-950">{value}</span></span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-blue-600" />
  </label>
);

/* --------------------------- Monte Carlo estimate of pi --------------------------- */
export const MonteCarloPi: React.FC<{ vi: boolean }> = ({ vi }) => {
  const [pts, setPts] = useState<Array<[number, number, boolean]>>([]);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(20);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setPts((p) => {
        if (p.length >= 5000) { setRunning(false); return p; }
        const add: Array<[number, number, boolean]> = [];
        for (let i = 0; i < speed; i++) { const x = Math.random(), y = Math.random(); add.push([x, y, x * x + y * y <= 1]); }
        return [...p, ...add];
      });
    }, 60);
    return () => clearInterval(id);
  }, [running, speed]);
  const inside = pts.filter((p) => p[2]).length;
  const est = pts.length ? (4 * inside) / pts.length : 0;
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
      <svg viewBox="-4 -4 308 308" className="w-full max-w-md rounded-xl border border-slate-200 bg-white" role="img" aria-label={vi ? 'Gieo điểm ngẫu nhiên vào hình vuông' : 'Random points in a square'}>
        <rect x="0" y="0" width="300" height="300" fill="#f8fafc" stroke="#94a3b8" />
        <path d="M0 300 L0 0 A300 300 0 0 1 300 300 Z" fill="#dbeafe" opacity="0.7" />
        {pts.slice(-3000).map(([x, y, ok], i) => <circle key={i} cx={x * 300} cy={300 - y * 300} r="1.6" fill={ok ? '#2563eb' : '#f97316'} />)}
      </svg>
      <div className="space-y-3 text-sm">
        <p className="text-slate-700">{vi ? 'Gieo ngẫu nhiên điểm vào hình vuông cạnh 1. Tỉ lệ điểm rơi vào phần tư hình tròn xấp xỉ π/4.' : 'Drop random points in the unit square. The share inside the quarter circle tends to π/4.'}</p>
        <Slider label={vi ? 'Số điểm mỗi nhịp' : 'Points per tick'} value={speed} min={1} max={100} onChange={setSpeed} />
        <div className="flex flex-wrap gap-2">
          <Btn primary onClick={() => setRunning((r) => !r)}>{running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}{running ? (vi ? 'Dừng' : 'Pause') : vi ? 'Chạy' : 'Run'}</Btn>
          <Btn onClick={() => { setRunning(false); setPts([]); }}><RotateCcw className="h-4 w-4" />{vi ? 'Làm lại' : 'Reset'}</Btn>
        </div>
        <dl className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 font-mono text-xs">
          <dt className="text-slate-500">{vi ? 'Tổng điểm' : 'Points'}</dt><dd>{pts.length}</dd>
          <dt className="text-slate-500">{vi ? 'Trong hình tròn' : 'Inside'}</dt><dd>{inside}</dd>
          <dt className="text-slate-500">{vi ? 'Ước lượng π' : 'π estimate'}</dt><dd className="font-bold text-blue-700">{est.toFixed(4)}</dd>
          <dt className="text-slate-500">{vi ? 'Sai số' : 'Error'}</dt><dd>{pts.length ? Math.abs(est - Math.PI).toFixed(4) : '—'}</dd>
        </dl>
      </div>
    </div>
  );
};

/* ------------------------------ Conway's Game of Life ------------------------------ */
const N = 32;
const PRESETS: Record<string, Array<[number, number]>> = {
  glider: [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]],
  blinker: [[15, 14], [15, 15], [15, 16]],
  pulsar: (() => { const c: Array<[number, number]> = []; const o = 9; const a = [2, 3, 4, 8, 9, 10]; for (const x of a) for (const y of [0, 5, 7, 12]) { c.push([o + x, o + y]); c.push([o + y, o + x]); } return c; })(),
  gun: [[1, 5], [1, 6], [2, 5], [2, 6], [11, 5], [11, 6], [11, 7], [12, 4], [12, 8], [13, 3], [13, 9], [14, 3], [14, 9], [15, 6], [16, 4], [16, 8], [17, 5], [17, 6], [17, 7], [18, 6], [21, 3], [21, 4], [21, 5], [22, 3], [22, 4], [22, 5], [23, 2], [23, 6], [25, 1], [25, 2], [25, 6], [25, 7]],
};
const empty = () => Array.from({ length: N }, () => new Array<boolean>(N).fill(false));
function stepLife(g: boolean[][]) {
  const out = empty();
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let k = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) { const yy = (y + dy + N) % N, xx = (x + dx + N) % N; if (g[yy][xx]) k++; }
    out[y][x] = g[y][x] ? k === 2 || k === 3 : k === 3;
  }
  return out;
}
export const GameOfLife: React.FC<{ vi: boolean }> = ({ vi }) => {
  const load = (name: string) => { const g = empty(); for (const [x, y] of PRESETS[name]) if (x < N && y < N) g[y][x] = true; return g; };
  const [grid, setGrid] = useState(() => load('glider'));
  const [gen, setGen] = useState(0);
  const [running, setRunning] = useState(false);
  const [fps, setFps] = useState(8);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => { setGrid(stepLife); setGen((g) => g + 1); }, 1000 / fps);
    return () => clearInterval(id);
  }, [running, fps]);
  const alive = useMemo(() => grid.reduce((n, r) => n + r.filter(Boolean).length, 0), [grid]);
  const cell = 300 / N;
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
      <svg viewBox="0 0 300 300" className="w-full max-w-md cursor-pointer rounded-xl border border-slate-200 bg-white" role="img" aria-label={vi ? 'Lưới trò chơi cuộc sống' : 'Game of Life grid'}
        onClick={(e) => { const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect(); const x = Math.floor(((e.clientX - r.left) / r.width) * N), y = Math.floor(((e.clientY - r.top) / r.height) * N); setGrid((g) => g.map((row, yy) => row.map((v, xx) => (xx === x && yy === y ? !v : v)))); }}>
        {grid.map((row, y) => row.map((v, x) => v ? <rect key={`${x}-${y}`} x={x * cell + 0.5} y={y * cell + 0.5} width={cell - 1} height={cell - 1} rx="1.5" fill="#059669" /> : null))}
        {Array.from({ length: N + 1 }, (_, i) => <g key={i}><line x1={i * cell} y1="0" x2={i * cell} y2="300" stroke="#f1f5f9" /><line x1="0" y1={i * cell} x2="300" y2={i * cell} stroke="#f1f5f9" /></g>)}
      </svg>
      <div className="space-y-3 text-sm">
        <p className="text-slate-700">{vi ? 'Ô sống có 2 hoặc 3 hàng xóm thì sống tiếp; ô chết có đúng 3 hàng xóm thì sinh ra. Bấm vào lưới để bật/tắt ô.' : 'A live cell with 2 or 3 neighbours survives; a dead cell with exactly 3 is born. Click to toggle cells.'}</p>
        <div className="flex flex-wrap gap-1.5">
          {Object.keys(PRESETS).map((p) => <Btn key={p} onClick={() => { setGrid(load(p)); setGen(0); }}>{p === 'gun' ? 'Glider gun' : p[0].toUpperCase() + p.slice(1)}</Btn>)}
          <Btn onClick={() => { setGrid(empty().map((r) => r.map(() => Math.random() < 0.25))); setGen(0); }}><Shuffle className="h-4 w-4" />{vi ? 'Ngẫu nhiên' : 'Random'}</Btn>
        </div>
        <Slider label={vi ? 'Tốc độ (thế hệ/giây)' : 'Speed (gen/s)'} value={fps} min={1} max={30} onChange={setFps} />
        <div className="flex flex-wrap gap-2">
          <Btn primary onClick={() => setRunning((r) => !r)}>{running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}{running ? (vi ? 'Dừng' : 'Pause') : vi ? 'Chạy' : 'Run'}</Btn>
          <Btn onClick={() => { setGrid(stepLife); setGen((g) => g + 1); }}><StepForward className="h-4 w-4" />{vi ? 'Một bước' : 'Step'}</Btn>
          <Btn onClick={() => { setRunning(false); setGrid(empty()); setGen(0); }}><RotateCcw className="h-4 w-4" />{vi ? 'Xoá' : 'Clear'}</Btn>
        </div>
        <p className="font-mono text-xs text-slate-600">{vi ? 'Thế hệ' : 'Generation'} {gen} · {vi ? 'ô sống' : 'alive'} {alive}</p>
      </div>
    </div>
  );
};

/* ------------------------------ Fourier series ------------------------------ */
type Wave = 'square' | 'saw' | 'triangle';
function term(w: Wave, k: number, x: number) {
  if (w === 'square') { const n = 2 * k - 1; return (4 / Math.PI) * Math.sin(n * x) / n; }
  if (w === 'saw') return (2 / Math.PI) * ((k % 2 ? 1 : -1) * Math.sin(k * x)) / k;
  const n = 2 * k - 1; return (8 / Math.PI ** 2) * ((k % 2 ? 1 : -1) * Math.sin(n * x)) / (n * n);
}
function target(w: Wave, x: number) {
  const t = ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  if (w === 'square') return t < Math.PI ? 1 : -1;
  if (w === 'saw') return t < Math.PI ? t / Math.PI : t / Math.PI - 2;
  return t < Math.PI / 2 ? (2 * t) / Math.PI : t < (3 * Math.PI) / 2 ? 2 - (2 * t) / Math.PI : (2 * t) / Math.PI - 4;
}
export const FourierSeries: React.FC<{ vi: boolean }> = ({ vi }) => {
  const [w, setW] = useState<Wave>('square');
  const [n, setN] = useState(5);
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(true);
  const raf = useRef(0);
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const loop = (now: number) => { setT((v) => (v + (now - last) / 1000) % (2 * Math.PI)); last = now; raf.current = requestAnimationFrame(loop); };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [running]);
  const X0 = 20, W = 520, H = 220, mid = H / 2, sy = 70;
  const sx = (x: number) => X0 + (x / (4 * Math.PI)) * W;
  const sum = (x: number) => { let s = 0; for (let k = 1; k <= n; k++) s += term(w, k, x); return s; };
  const path = (f: (x: number) => number) => Array.from({ length: 401 }, (_, i) => { const x = (i / 400) * 4 * Math.PI; return `${i ? 'L' : 'M'}${sx(x).toFixed(1)} ${(mid - f(x) * sy).toFixed(1)}`; }).join(' ');
  return (
    <div className="space-y-4">
      <svg viewBox={`0 0 ${W + 40} ${H}`} className="max-h-[320px] w-full rounded-xl border border-slate-200 bg-white" role="img" aria-label={vi ? 'Chuỗi Fourier xấp xỉ sóng' : 'Fourier approximation'}>
        <line x1={X0} y1={mid} x2={X0 + W} y2={mid} stroke="#cbd5e1" />
        <path d={path((x) => target(w, x))} fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" />
        <path d={path(sum)} fill="none" stroke="#2563eb" strokeWidth="2.5" />
        <line x1={sx(t * 2)} y1="10" x2={sx(t * 2)} y2={H - 10} stroke="#f97316" strokeWidth="1" />
        <circle cx={sx(t * 2)} cy={mid - sum(t * 2) * sy} r="5" fill="#f97316" />
      </svg>
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Slider label={vi ? 'Số số hạng N' : 'Terms N'} value={n} min={1} max={50} onChange={setN} />
        <div className="flex flex-wrap gap-1.5">
          {(['square', 'saw', 'triangle'] as Wave[]).map((x) => (
            <button key={x} type="button" aria-pressed={w === x} onClick={() => setW(x)} className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${w === x ? 'bg-slate-900 text-white ring-slate-900' : 'bg-white text-slate-700 ring-slate-200'}`}>
              {x === 'square' ? (vi ? 'Sóng vuông' : 'Square') : x === 'saw' ? (vi ? 'Răng cưa' : 'Sawtooth') : vi ? 'Tam giác' : 'Triangle'}
            </button>
          ))}
        </div>
        <Btn onClick={() => setRunning((r) => !r)}>{running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}</Btn>
      </div>
      <p className="text-sm text-slate-700">{vi ? 'Đường xanh là tổng N số hạng đầu của chuỗi Fourier, đường xám là sóng gốc. Tăng N để thấy tổng tiến dần tới sóng gốc; với sóng vuông luôn còn vọt lố khoảng 9% ở chỗ nhảy (hiện tượng Gibbs).' : 'Blue: the first N terms of the Fourier series; grey: the target wave. Raise N to see convergence; the square wave keeps a ~9% overshoot at jumps (Gibbs phenomenon).'}</p>
    </div>
  );
};
