import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Orbit, Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { FormulaBlock } from './MathText';

type SimId = 'projectile' | 'pendulum' | 'sorting' | 'pathfinding';

const Slider: React.FC<{ label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void }> = ({ label, value, min, max, step = 1, unit = '', onChange }) => (
  <label className="block text-sm">
    <span className="flex justify-between text-slate-700"><span>{label}</span><span className="font-mono text-slate-950">{value}{unit}</span></span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-blue-600" />
  </label>
);

function useAnimation(running: boolean, tick: (dt: number) => void) {
  const ref = useRef(tick);
  ref.current = tick;
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let id = 0;
    const loop = (t: number) => {
      ref.current(Math.max(0, Math.min(0.05, (t - last) / 1000)));
      last = t;
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [running]);
}

/* ------------------------------ projectile ------------------------------ */
export const Projectile: React.FC<{ vi: boolean }> = ({ vi }) => {
  const [v0, setV0] = useState(20);
  const [angle, setAngle] = useState(45);
  const [g, setG] = useState(9.8);
  const [drag, setDrag] = useState(0);
  const [running, setRunning] = useState(false);
  const [trail, setTrail] = useState<Array<[number, number]>>([]);
  const st = useRef({ x: 0, y: 0, vx: 0, vy: 0, t: 0 });
  const canvas = useRef<HTMLCanvasElement>(null);

  const reset = () => {
    const a = (angle * Math.PI) / 180;
    st.current = { x: 0, y: 0, vx: v0 * Math.cos(a), vy: v0 * Math.sin(a), t: 0 };
    setTrail([[0, 0]]);
  };
  useEffect(reset, [v0, angle, g, drag]); // eslint-disable-line react-hooks/exhaustive-deps

  const range = (v0 * v0 * Math.sin((2 * angle * Math.PI) / 180)) / g;
  const hmax = (v0 * Math.sin((angle * Math.PI) / 180)) ** 2 / (2 * g);
  const tFlight = (2 * v0 * Math.sin((angle * Math.PI) / 180)) / g;
  const scale = Math.max(range, hmax * 2, 10) * 1.15;

  useAnimation(running, (dt) => {
    const s = st.current;
    for (let i = 0; i < 4; i++) {
      const h = dt / 4;
      const speed = Math.hypot(s.vx, s.vy);
      s.vx -= drag * speed * s.vx * h;
      s.vy -= (g + drag * speed * s.vy) * h;
      s.x += s.vx * h;
      s.y += s.vy * h;
      s.t += h;
    }
    if (s.y < 0) { s.y = 0; setRunning(false); }
    setTrail((tr) => [...tr, [s.x, s.y]]);
  });

  useEffect(() => {
    const c = canvas.current; const ctx = c?.getContext('2d'); if (!c || !ctx) return;
    const W = c.width, H = c.height, pad = 30;
    const px = (x: number) => pad + (x / scale) * (W - 2 * pad);
    const py = (y: number) => H - pad - (y / scale) * (W - 2 * pad);
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = '#cbd5e1'; ctx.beginPath(); ctx.moveTo(pad, H - pad); ctx.lineTo(W - pad, H - pad); ctx.stroke();
    // ideal parabola
    ctx.setLineDash([4, 4]); ctx.strokeStyle = '#94a3b8'; ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const t = (tFlight * i) / 100; const a = (angle * Math.PI) / 180;
      const x = v0 * Math.cos(a) * t, y = v0 * Math.sin(a) * t - 0.5 * g * t * t;
      i ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y));
    }
    ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2; ctx.beginPath();
    trail.forEach(([x, y], i) => (i ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y)))); ctx.stroke(); ctx.lineWidth = 1;
    const s = st.current;
    ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(px(s.x), py(s.y), 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#334155'; ctx.font = '12px sans-serif';
    ctx.fillText(`t = ${s.t.toFixed(2)} s   x = ${s.x.toFixed(1)} m   y = ${s.y.toFixed(1)} m`, pad, 18);
  }, [trail, scale, tFlight, angle, v0, g]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
      <canvas ref={canvas} width={720} height={400} className="w-full rounded-2xl border border-slate-200 bg-white" />
      <div className="space-y-3">
        <Slider label={vi ? 'Vận tốc đầu v₀' : 'Initial speed v₀'} value={v0} min={5} max={50} unit=" m/s" onChange={setV0} />
        <Slider label={vi ? 'Góc ném α' : 'Angle α'} value={angle} min={5} max={85} unit="°" onChange={setAngle} />
        <Slider label="g" value={g} min={1.6} max={25} step={0.1} unit=" m/s²" onChange={setG} />
        <Slider label={vi ? 'Lực cản không khí k' : 'Air drag k'} value={drag} min={0} max={0.05} step={0.005} onChange={setDrag} />
        <div className="flex gap-2">
          <button type="button" onClick={() => { if (!running && st.current.t > 0) reset(); setRunning((r) => !r); }} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">{running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}{running ? (vi ? 'Dừng' : 'Pause') : vi ? 'Ném' : 'Launch'}</button>
          <button type="button" onClick={() => { setRunning(false); reset(); }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm"><RotateCcw className="h-4 w-4" /></button>
        </div>
        <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
          <p className="mb-1 font-semibold">{vi ? 'Lý thuyết (không cản)' : 'Theory (no drag)'}</p>
          <FormulaBlock latex={`L = \\frac{v_0^2 \\sin 2\\alpha}{g} \\approx ${range.toFixed(1)}\\,\\text{m}`} />
          <FormulaBlock latex={`H = \\frac{v_0^2 \\sin^2\\alpha}{2g} \\approx ${hmax.toFixed(1)}\\,\\text{m}`} />
          <p className="mt-1 text-xs text-slate-500">{vi ? 'Đường nét đứt là quỹ đạo lý tưởng. Bật lực cản để thấy tầm xa giảm và góc tối ưu nhỏ hơn 45°.' : 'Dashed: ideal trajectory. Add drag to see the range shrink.'}</p>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------- pendulum ------------------------------- */
export const Pendulum: React.FC<{ vi: boolean }> = ({ vi }) => {
  const [L, setL] = useState(2);
  const [theta0, setTheta0] = useState(30);
  const [damp, setDamp] = useState(0);
  const [running, setRunning] = useState(true);
  const st = useRef({ th: (30 * Math.PI) / 180, w: 0, t: 0 });
  const hist = useRef<number[]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [, force] = useState(0);
  useEffect(() => { st.current = { th: (theta0 * Math.PI) / 180, w: 0, t: 0 }; hist.current = []; }, [theta0, L, damp]);
  useAnimation(running, (dt) => {
    const s = st.current;
    for (let i = 0; i < 8; i++) {
      const h = dt / 8;
      s.w += (-(9.8 / L) * Math.sin(s.th) - damp * s.w) * h;
      s.th += s.w * h;
      s.t += h;
    }
    hist.current.push(s.th);
    if (hist.current.length > 360) hist.current.shift();
    force((n) => n + 1);
  });
  useEffect(() => {
    const c = canvas.current; const ctx = c?.getContext('2d'); if (!c || !ctx) return;
    const W = c.width, H = c.height; ctx.clearRect(0, 0, W, H);
    const ox = 220, oy = 30, len = 120 * Math.min(L, 2.6);
    const x = ox + len * Math.sin(st.current.th), y = oy + len * Math.cos(st.current.th);
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(x, y); ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = '#2563eb'; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.fillRect(ox - 30, oy - 4, 60, 4);
    // θ(t) graph
    const gx = 460, gw = 240, gy = H / 2;
    ctx.strokeStyle = '#e2e8f0'; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.stroke();
    ctx.strokeStyle = '#dc2626'; ctx.beginPath();
    hist.current.forEach((th, i) => { const px = gx + (i / 360) * gw, py = gy - th * 120; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
    ctx.stroke();
    ctx.fillStyle = '#334155'; ctx.font = '12px sans-serif'; ctx.fillText('θ(t)', gx, 20);
    ctx.fillText(`t = ${st.current.t.toFixed(1)} s`, 10, H - 10);
  });
  const T = 2 * Math.PI * Math.sqrt(L / 9.8);
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
      <canvas ref={canvas} width={720} height={400} className="w-full rounded-2xl border border-slate-200 bg-white" />
      <div className="space-y-3">
        <Slider label={vi ? 'Chiều dài dây l' : 'Length l'} value={L} min={0.3} max={4} step={0.1} unit=" m" onChange={setL} />
        <Slider label={vi ? 'Góc lệch ban đầu θ₀' : 'Initial angle θ₀'} value={theta0} min={5} max={170} unit="°" onChange={setTheta0} />
        <Slider label={vi ? 'Hệ số cản' : 'Damping'} value={damp} min={0} max={1} step={0.05} onChange={setDamp} />
        <button type="button" onClick={() => setRunning((r) => !r)} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">{running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}{running ? (vi ? 'Dừng' : 'Pause') : vi ? 'Chạy' : 'Run'}</button>
        <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
          <FormulaBlock latex={`T \\approx 2\\pi\\sqrt{\\frac{l}{g}} = ${T.toFixed(2)}\\,\\text{s}`} />
          <p className="mt-1 text-xs text-slate-500">{vi ? 'Công thức chỉ đúng với góc nhỏ. Kéo θ₀ lên 120° sẽ thấy chu kỳ thật dài hơn rõ rệt, vì mô phỏng giải đúng phương trình θ″ = −(g/l)·sin θ.' : 'Valid for small angles only; the simulation solves θ″ = −(g/l) sin θ exactly.'}</p>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------- sorting ------------------------------- */
type Frame = { a: number[]; hi: number[]; sorted?: number };
function sortFrames(algo: string, input: number[]): Frame[] {
  const a = [...input]; const f: Frame[] = [{ a: [...a], hi: [] }];
  const push = (hi: number[]) => f.push({ a: [...a], hi });
  if (algo === 'bubble') {
    for (let i = 0; i < a.length; i++) for (let j = 0; j + 1 < a.length - i; j++) { push([j, j + 1]); if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; push([j, j + 1]); } }
  } else if (algo === 'insertion') {
    for (let i = 1; i < a.length; i++) { let j = i; while (j > 0 && a[j - 1] > a[j]) { [a[j - 1], a[j]] = [a[j], a[j - 1]]; push([j - 1, j]); j--; } }
  } else if (algo === 'merge') {
    const rec = (l: number, r: number) => {
      if (r - l < 2) return; const m = (l + r) >> 1; rec(l, m); rec(m, r);
      const merged: number[] = []; let i = l, j = m;
      while (i < m || j < r) { if (j >= r || (i < m && a[i] <= a[j])) merged.push(a[i++]); else merged.push(a[j++]); }
      for (let k = 0; k < merged.length; k++) { a[l + k] = merged[k]; push([l + k]); }
    };
    rec(0, a.length);
  } else {
    const rec = (l: number, r: number) => {
      if (l >= r) return; const p = a[r]; let i = l;
      for (let j = l; j < r; j++) { push([j, r]); if (a[j] < p) { [a[i], a[j]] = [a[j], a[i]]; i++; push([i - 1, j]); } }
      [a[i], a[r]] = [a[r], a[i]]; push([i]); rec(l, i - 1); rec(i + 1, r);
    };
    rec(0, a.length - 1);
  }
  f.push({ a: [...a], hi: [] });
  return f;
}
export const Sorting: React.FC<{ vi: boolean }> = ({ vi }) => {
  const [algo, setAlgo] = useState('quick');
  const [n, setN] = useState(40);
  const [seed, setSeed] = useState(1);
  const [speed, setSpeed] = useState(30);
  const [i, setI] = useState(0);
  const [running, setRunning] = useState(false);
  const input = useMemo(() => { let x = seed * 9301 + 49297; return Array.from({ length: n }, () => { x = (x * 9301 + 49297) % 233280; return 5 + Math.floor((x / 233280) * 95); }); }, [n, seed]);
  const frames = useMemo(() => sortFrames(algo, input), [algo, input]);
  useEffect(() => { setI(0); setRunning(false); }, [frames]);
  const acc = useRef(0);
  useAnimation(running, (dt) => {
    acc.current += dt * speed;
    const k = Math.floor(acc.current); acc.current -= k;
    setI((x) => { const nx = Math.min(frames.length - 1, x + k); if (nx === frames.length - 1) setRunning(false); return nx; });
  });
  const fr = frames[i];
  const names: Record<string, [string, string]> = { bubble: ['Nổi bọt', 'O(n²)'], insertion: ['Chèn', 'O(n²)'], merge: ['Trộn', 'O(n log n)'], quick: ['Nhanh', 'O(n log n) TB'] };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {Object.entries(names).map(([k, [vn, c]]) => (
          <button key={k} type="button" onClick={() => setAlgo(k)} className={`rounded-full px-3 py-1 text-sm ${algo === k ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>{vi ? vn : k} · {c}</button>
        ))}
      </div>
      <div className="flex h-72 items-end gap-[2px] rounded-2xl border border-slate-200 bg-white p-3">
        {fr.a.map((v, k) => (
          <div key={k} className={`flex-1 rounded-t ${fr.hi.includes(k) ? 'bg-rose-500' : i === frames.length - 1 ? 'bg-emerald-500' : 'bg-blue-500'}`} style={{ height: `${v}%` }} />
        ))}
      </div>
      <div className="grid items-end gap-4 sm:grid-cols-[auto_auto_1fr_1fr_auto]">
        <button type="button" onClick={() => { if (i === frames.length - 1) setI(0); setRunning((r) => !r); }} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">{running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}{running ? (vi ? 'Dừng' : 'Pause') : vi ? 'Chạy' : 'Run'}</button>
        <button type="button" onClick={() => setI((x) => Math.min(frames.length - 1, x + 1))} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm"><StepForward className="h-4 w-4" />{vi ? 'Từng bước' : 'Step'}</button>
        <Slider label={vi ? 'Số phần tử' : 'Elements'} value={n} min={8} max={100} onChange={setN} />
        <Slider label={vi ? 'Tốc độ (bước/giây)' : 'Speed (steps/s)'} value={speed} min={2} max={400} onChange={setSpeed} />
        <button type="button" onClick={() => setSeed((s) => s + 1)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">{vi ? 'Mảng mới' : 'Shuffle'}</button>
      </div>
      <p className="text-sm text-slate-600">{vi ? `Bước ${i}/${frames.length - 1}. Hai cột đỏ là cặp đang so sánh hoặc đổi chỗ. Số bước càng nhỏ thì thuật toán càng nhanh.` : `Step ${i}/${frames.length - 1}.`}</p>
    </div>
  );
};

/* ------------------------------ pathfinding ----------------------------- */
const R = 18, C = 36;
export const Pathfinding: React.FC<{ vi: boolean }> = ({ vi }) => {
  const [walls, setWalls] = useState<Set<number>>(() => new Set([...Array(12)].map((_, k) => (3 + k) * C + 17)));
  const [algo, setAlgo] = useState<'bfs' | 'dfs' | 'astar'>('bfs');
  const [order, setOrder] = useState<number[]>([]);
  const [path, setPath] = useState<number[]>([]);
  const [shown, setShown] = useState(0);
  const [running, setRunning] = useState(false);
  const drawing = useRef<boolean | null>(null);
  const S = 9 * C + 4, T = 9 * C + 31;

  const solve = () => {
    const prev = new Map<number, number>(); const seen = new Set([S]); const ord: number[] = [];
    const nb = (u: number) => { const r = Math.floor(u / C), c = u % C; return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([y, x]) => y >= 0 && y < R && x >= 0 && x < C).map(([y, x]) => y * C + x).filter((v) => !walls.has(v)); };
    const h = (u: number) => Math.abs(Math.floor(u / C) - Math.floor(T / C)) + Math.abs((u % C) - (T % C));
    const frontier: Array<[number, number, number]> = [[S, 0, h(S)]]; const g = new Map([[S, 0]]); const closed = new Set<number>();
    while (frontier.length) {
      let u: number;
      if (algo === 'bfs') u = frontier.shift()![0];
      else if (algo === 'dfs') u = frontier.pop()![0];
      else { frontier.sort((a, b) => a[1] - b[1] || a[2] - b[2]); u = frontier.shift()![0]; }
      if (closed.has(u)) continue;
      closed.add(u);
      ord.push(u);
      if (u === T) break;
      for (const v of nb(u)) {
        const ng = (g.get(u) ?? 0) + 1;
        if (algo === 'astar' ? ng < (g.get(v) ?? Infinity) : !seen.has(v)) { seen.add(v); g.set(v, ng); prev.set(v, u); frontier.push([v, ng + h(v), h(v)]); }
      }
    }
    const p: number[] = []; if (prev.has(T)) { for (let u = T; u !== S; u = prev.get(u)!) p.push(u); }
    setOrder(ord); setPath(p.reverse()); setShown(0); setRunning(true);
  };
  useAnimation(running, () => setShown((s) => { if (s >= order.length + path.length) { setRunning(false); return s; } return s + 3; }));

  const visited = new Set(order.slice(0, shown));
  const pathShown = new Set(shown > order.length ? path.slice(0, shown - order.length) : []);
  const names = { bfs: ['BFS', vi ? 'đường ngắn nhất' : 'shortest'], dfs: ['DFS', vi ? 'không ngắn nhất' : 'not shortest'], astar: ['A*', vi ? 'có định hướng' : 'guided'] } as const;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {(Object.keys(names) as Array<keyof typeof names>).map((k) => (
          <button key={k} type="button" onClick={() => setAlgo(k)} className={`rounded-full px-3 py-1 text-sm ${algo === k ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>{names[k][0]} · {names[k][1]}</button>
        ))}
        <button type="button" onClick={solve} className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"><Play className="h-4 w-4" />{vi ? 'Tìm đường' : 'Search'}</button>
        <button type="button" onClick={() => { setWalls(new Set()); setOrder([]); setPath([]); }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">{vi ? 'Xoá tường' : 'Clear walls'}</button>
      </div>
      <div className="grid select-none overflow-hidden rounded-2xl border border-slate-200 bg-white" style={{ gridTemplateColumns: `repeat(${C}, 1fr)` }} onMouseLeave={() => (drawing.current = null)} onMouseUp={() => (drawing.current = null)}>
        {Array.from({ length: R * C }, (_, k) => {
          const cls = k === S ? 'bg-emerald-500' : k === T ? 'bg-rose-500' : walls.has(k) ? 'bg-slate-800' : pathShown.has(k) ? 'bg-amber-400' : visited.has(k) ? 'bg-sky-200' : 'bg-white';
          const toggle = (add: boolean) => { if (k === S || k === T) return; setWalls((w) => { const n = new Set(w); add ? n.add(k) : n.delete(k); return n; }); };
          return <div key={k} className={`aspect-square border-[0.5px] border-slate-100 ${cls}`} onMouseDown={() => { drawing.current = !walls.has(k); toggle(drawing.current); }} onMouseEnter={() => drawing.current !== null && toggle(drawing.current)} />;
        })}
      </div>
      <p className="text-sm text-slate-600">{vi ? `Kéo chuột để vẽ tường. Xanh nhạt: ô đã thăm (${Math.min(shown, order.length)}), vàng: đường đi tìm được (${path.length} bước). So sánh số ô phải thăm giữa BFS và A*.` : 'Drag to draw walls.'}</p>
    </div>
  );
};

export const SimulationsView: React.FC = () => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const [sim, setSim] = useState<SimId>('projectile');
  const tabs: Array<[SimId, string, string]> = [
    ['projectile', vi ? 'Ném xiên' : 'Projectile', vi ? 'Vật lý 10' : 'Physics'],
    ['pendulum', vi ? 'Con lắc đơn' : 'Pendulum', vi ? 'Vật lý 11' : 'Physics'],
    ['sorting', vi ? 'Thuật toán sắp xếp' : 'Sorting', vi ? 'Tin học' : 'CS'],
    ['pathfinding', vi ? 'Tìm đường BFS / DFS / A*' : 'Pathfinding', vi ? 'Tin học' : 'CS'],
  ];
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="flex items-center gap-3 font-display text-3xl font-semibold tracking-tight text-slate-950"><Orbit className="h-7 w-7 text-blue-600" aria-hidden="true" />{vi ? 'Mô phỏng tương tác' : 'Interactive simulations'}</h1>
      <p className="mb-5 mt-1 text-sm text-slate-600">{vi ? 'Kéo thanh trượt để đổi thông số và quan sát kết quả ngay lập tức.' : 'Drag the sliders and watch what changes.'}</p>
      <div className="mb-5 flex flex-wrap gap-2" role="tablist">
        {tabs.map(([id, label, tag]) => (
          <button key={id} role="tab" aria-selected={sim === id} type="button" onClick={() => setSim(id)} className={`rounded-xl border px-4 py-2 text-left text-sm ${sim === id ? 'border-blue-500 bg-blue-50 text-blue-800' : 'border-slate-200 bg-white text-slate-700'}`}>
            <span className="block font-semibold">{label}</span><span className="text-xs text-slate-500">{tag}</span>
          </button>
        ))}
      </div>
      {sim === 'projectile' && <Projectile vi={vi} />}
      {sim === 'pendulum' && <Pendulum vi={vi} />}
      {sim === 'sorting' && <Sorting vi={vi} />}
      {sim === 'pathfinding' && <Pathfinding vi={vi} />}
    </div>
  );
};

export default SimulationsView;
