import React, { useEffect, useMemo, useState } from 'react';
import { Btn, Note, Seg, Slider, StepperBar, useStepper, useSvgDrag, type FigProps } from './common';

type P = [number, number];
const cross = (o: P, a: P, b: P) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const rnd = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ============================== convex hull ============================== */
export const ConvexHullFig: React.FC<FigProps> = ({ vi }) => {
  const [seed, setSeed] = useState(7);
  const [pts, setPts] = useState<P[]>(() => { const r = rnd(7); return Array.from({ length: 14 }, () => [40 + r() * 480, 30 + r() * 240] as P); });
  const drag = useSvgDrag((i, x, y) => setPts((p) => p.map((q, k) => (k === i ? [Math.max(5, Math.min(555, x)), Math.max(5, Math.min(295, y))] : q))));
  // Andrew's monotone chain with a trace of every push/pop.
  const trace = useMemo(() => {
    const s = pts.map((p, i) => ({ p, i })).sort((a, b) => a.p[0] - b.p[0] || a.p[1] - b.p[1]);
    const frames: Array<{ stack: number[]; cur: number; pop: boolean; phase: string }> = [];
    const build = (order: typeof s, phase: string, base: number[]) => {
      const st = [...base];
      for (const { p, i } of order) {
        while (st.length >= base.length + 2 && cross(pts[st[st.length - 2]], pts[st[st.length - 1]], p) <= 0) { frames.push({ stack: [...st], cur: i, pop: true, phase }); st.pop(); }
        st.push(i); frames.push({ stack: [...st], cur: i, pop: false, phase });
      }
      return st;
    };
    const lower = build(s, 'lower', []);
    const upper = build([...s].reverse(), 'upper', [lower[lower.length - 1]]);
    frames.push({ stack: [...lower, ...upper.slice(1)], cur: -1, pop: false, phase: 'done' });
    return frames;
  }, [pts]);
  const st = useStepper(trace.length, 350);
  // Show the finished hull first; Reset/Play replays the construction.
  useEffect(() => { st.setStep(trace.length - 1); }, [trace.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const f = trace[Math.min(st.step, trace.length - 1)];
  const lowerDone = f.phase !== 'lower' ? trace.filter((x) => x.phase === 'lower').slice(-1)[0]?.stack ?? [] : [];
  const poly = (ids: number[]) => ids.map((i) => pts[i].join(',')).join(' ');
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Btn onClick={() => { const r = rnd(seed + 1); setSeed(seed + 1); setPts(Array.from({ length: 14 }, () => [40 + r() * 480, 30 + r() * 240] as P)); st.setStep(0); }}>{vi ? 'Điểm ngẫu nhiên' : 'Random points'}</Btn>
        <Btn onClick={() => setPts((p) => [...p, [300, 150]])}>+ {vi ? 'Thêm điểm' : 'Add point'}</Btn>
      </div>
      <svg ref={drag.ref} viewBox="0 0 560 300" className="w-full touch-none rounded-xl border border-slate-200 bg-white" onPointerMove={drag.move} onPointerUp={drag.end} onPointerLeave={drag.end}>
        {f.phase === 'done' && <polygon points={poly(f.stack)} className="fill-blue-100/70 stroke-blue-600" strokeWidth={2} />}
        {f.phase === 'upper' && <polyline points={poly(lowerDone)} className="fill-none stroke-blue-300" strokeWidth={2} />}
        {f.phase !== 'done' && <polyline points={poly(f.stack)} className={f.pop ? 'fill-none stroke-rose-500' : 'fill-none stroke-blue-600'} strokeWidth={2} />}
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={i === f.cur ? 8 : 6} className={`cursor-grab ${i === f.cur ? 'fill-amber-500' : f.stack.includes(i) ? 'fill-blue-600' : 'fill-slate-400'}`} onPointerDown={drag.start(i)} />)}
      </svg>
      <StepperBar s={st} vi={vi} caption={f.phase === 'done' ? (vi ? `Bao lồi có ${f.stack.length - 1} đỉnh.` : 'Hull complete.') : f.pop ? (vi ? 'Rẽ phải (tích có hướng ≤ 0) → bỏ đỉnh cuối khỏi ngăn xếp.' : 'Right turn → pop.') : vi ? `Đang dựng ${f.phase === 'lower' ? 'nửa dưới' : 'nửa trên'}: thêm điểm vào ngăn xếp.` : `Building ${f.phase} hull: push.`} />
      <Note>{vi ? 'Thuật toán Andrew: sắp xếp các điểm theo x, dựng nửa dưới rồi nửa trên. Mỗi khi ba điểm cuối tạo thành một khúc rẽ phải (tích có hướng ≤ 0), điểm giữa không thể nằm trên bao lồi nên bị loại. Độ phức tạp O(n log n). Kéo các điểm để thử.' : "Andrew's monotone chain, O(n log n). Drag points to experiment."}</Note>
    </div>
  );
};

/* ============================== complexity growth ============================== */
const FUNCS: Array<{ id: string; label: string; f: (n: number) => number; cls: string }> = [
  { id: 'log', label: 'log n', f: (n) => Math.log2(Math.max(1, n)), cls: 'stroke-emerald-500' },
  { id: 'n', label: 'n', f: (n) => n, cls: 'stroke-blue-500' },
  { id: 'nlog', label: 'n log n', f: (n) => n * Math.log2(Math.max(1, n)), cls: 'stroke-violet-500' },
  { id: 'n2', label: 'n²', f: (n) => n * n, cls: 'stroke-amber-500' },
  { id: 'n3', label: 'n³', f: (n) => n ** 3, cls: 'stroke-orange-600' },
  { id: '2n', label: '2ⁿ', f: (n) => 2 ** n, cls: 'stroke-rose-600' },
];
export const ComplexityFig: React.FC<FigProps> = ({ vi }) => {
  const [maxN, setMaxN] = useState(30);
  const [exp, setExp] = useState(5);
  const N = 10 ** exp;
  const W = 520, H = 240, ymax = maxN * maxN;
  const fmt = (x: number) => (x > 1e15 ? '∞' : x >= 1e6 ? x.toExponential(1) : Math.round(x).toLocaleString());
  return (
    <div className="space-y-3">
      <Slider label={vi ? 'Trục n đến' : 'n up to'} value={maxN} min={8} max={60} onChange={setMaxN} />
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl border border-slate-200 bg-white">
        <line x1={30} x2={W - 10} y1={H - 20} y2={H - 20} className="stroke-slate-400" /><line x1={30} x2={30} y1={10} y2={H - 20} className="stroke-slate-400" />
        {FUNCS.map((fn) => <polyline key={fn.id} className={`fill-none ${fn.cls}`} strokeWidth={2} points={Array.from({ length: 121 }, (_, i) => { const n = 1 + (i / 120) * (maxN - 1); return `${30 + (n / maxN) * (W - 40)},${Math.max(5, H - 20 - (fn.f(n) / ymax) * (H - 30))}`; }).join(' ')} />)}
        {FUNCS.map((fn, i) => <g key={fn.id}><line x1={40 + i * 80} x2={58 + i * 80} y1={16} y2={16} className={fn.cls} strokeWidth={3} /><text x={62 + i * 80} y={20} className="fill-slate-700 text-[11px]">{fn.label}</text></g>)}
      </svg>
      <div className="flex flex-wrap items-center gap-3"><span className="text-sm text-slate-700">n = 10^</span><Seg value={String(exp)} onChange={(v) => setExp(Number(v))} options={[1, 3, 5, 6, 9].map((e) => [String(e), String(e)] as [string, string])} /></div>
      <table className="w-full text-left text-xs">
        <thead><tr className="text-slate-500"><th>{vi ? 'Độ phức tạp' : 'Complexity'}</th><th>{vi ? 'Số phép tính' : 'Operations'}</th><th>{vi ? 'Thời gian (10⁸ phép/giây)' : 'Time at 10⁸ ops/s'}</th></tr></thead>
        <tbody className="font-mono">{FUNCS.map((fn) => { const ops = fn.id === '2n' && N > 100 ? Infinity : fn.f(N); const t = ops / 1e8; return <tr key={fn.id} className={t > 1 ? 'text-rose-600' : 'text-slate-800'}><td>O({fn.label})</td><td>{fmt(ops)}</td><td>{!Number.isFinite(t) || t > 1e9 ? (vi ? 'lâu hơn tuổi vũ trụ' : 'forever') : t < 1e-3 ? '< 1 ms' : t < 1 ? `${(t * 1000).toFixed(0)} ms` : t < 3600 ? `${t.toFixed(1)} s` : `${(t / 3600).toFixed(1)} h`}</td></tr>; })}</tbody>
      </table>
      <Note>{vi ? 'Máy chấm thường chạy khoảng 10⁸ phép tính mỗi giây. Nhìn n tối đa trong đề để đoán độ phức tạp cần đạt: n ≤ 20 → 2ⁿ, n ≤ 500 → n³, n ≤ 5000 → n², n ≤ 10⁶ → n log n.' : 'Judges run ~10⁸ ops/s; use n to infer the required complexity.'}</Note>
    </div>
  );
};

/* ============================== linear regression with gradient descent ============================== */
export const RegressionFig: React.FC<FigProps> = ({ vi }) => {
  const [pts, setPts] = useState<P[]>(() => { const r = rnd(3); return Array.from({ length: 12 }, (_, i) => { const x = 0.5 + i * 0.75; return [x, 1 + 0.8 * x + (r() - 0.5) * 2.5] as P; }); });
  const [lr, setLr] = useState(0.02);
  const [w, setW] = useState<[number, number]>([0, 0]);
  const [hist, setHist] = useState<number[]>([]);
  const W = 300, H = 240, X = (x: number) => 20 + (x / 10) * (W - 30), Y = (y: number) => H - 20 - (y / 10) * (H - 30);
  const drag = useSvgDrag((i, x, y) => setPts((p) => p.map((q, k) => (k === i ? [Math.max(0, Math.min(10, ((x - 20) / (W - 30)) * 10)), Math.max(0, Math.min(10, ((H - 20 - y) / (H - 30)) * 10))] : q))));
  const loss = (a: number, b: number) => pts.reduce((s, [x, y]) => s + (a * x + b - y) ** 2, 0) / pts.length;
  const step = (k: number) => {
    let [a, b] = w; const h = [...hist];
    for (let t = 0; t < k; t++) {
      let ga = 0, gb = 0; for (const [x, y] of pts) { const e = a * x + b - y; ga += (2 * e * x) / pts.length; gb += (2 * e) / pts.length; }
      a -= lr * ga; b -= lr * gb; h.push(loss(a, b));
    }
    setW([a, b]); setHist(h.slice(-200));
  };
  const n = pts.length, sx = pts.reduce((s, p) => s + p[0], 0), sy = pts.reduce((s, p) => s + p[1], 0), sxx = pts.reduce((s, p) => s + p[0] * p[0], 0), sxy = pts.reduce((s, p) => s + p[0] * p[1], 0);
  const aOpt = (n * sxy - sx * sy) / (n * sxx - sx * sx), bOpt = (sy - aOpt * sx) / n;
  const maxL = Math.max(1e-9, ...hist);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Slider label={vi ? 'Tốc độ học (learning rate)' : 'Learning rate'} value={lr} min={0.001} max={0.06} step={0.001} onChange={setLr} />
        <Btn onClick={() => step(1)}>{vi ? '1 bước' : '1 step'}</Btn><Btn onClick={() => step(20)}>{vi ? '20 bước' : '20 steps'}</Btn>
        <Btn onClick={() => { setW([0, 0]); setHist([]); }}>{vi ? 'Làm lại' : 'Reset'}</Btn>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <svg ref={drag.ref} viewBox={`0 0 ${W} ${H}`} className="w-full touch-none rounded-xl border border-slate-200 bg-white" onPointerMove={drag.move} onPointerUp={drag.end} onPointerLeave={drag.end}>
          <line x1={20} x2={W - 10} y1={H - 20} y2={H - 20} className="stroke-slate-300" /><line x1={20} x2={20} y1={10} y2={H - 20} className="stroke-slate-300" />
          <line x1={X(0)} y1={Y(bOpt)} x2={X(10)} y2={Y(aOpt * 10 + bOpt)} className="stroke-emerald-400" strokeDasharray="5 4" />
          <line x1={X(0)} y1={Y(w[1])} x2={X(10)} y2={Y(w[0] * 10 + w[1])} className="stroke-blue-600" strokeWidth={2.5} />
          {pts.map(([x, y], i) => <g key={i}><line x1={X(x)} x2={X(x)} y1={Y(y)} y2={Y(w[0] * x + w[1])} className="stroke-rose-300" /><circle cx={X(x)} cy={Y(y)} r={5.5} className="cursor-grab fill-slate-800" onPointerDown={drag.start(i)} /></g>)}
        </svg>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl border border-slate-200 bg-white">
          <text x={24} y={18} className="fill-slate-500 text-[10px]">{vi ? 'Hàm mất mát (MSE) theo số bước' : 'Loss (MSE) per step'}</text>
          <line x1={20} x2={W - 10} y1={H - 20} y2={H - 20} className="stroke-slate-300" />
          <polyline className="fill-none stroke-rose-600" strokeWidth={2} points={hist.map((l, i) => `${20 + (i / Math.max(1, hist.length - 1)) * (W - 30)},${H - 20 - (Math.min(l, maxL) / maxL) * (H - 45)}`).join(' ')} />
        </svg>
      </div>
      <p className="font-mono text-sm text-slate-800">ŷ = {w[0].toFixed(3)}x + {w[1].toFixed(3)} · MSE = {loss(w[0], w[1]).toFixed(3)} · {vi ? 'nghiệm tối ưu' : 'optimum'}: {aOpt.toFixed(3)}x + {bOpt.toFixed(3)} (MSE {loss(aOpt, bOpt).toFixed(3)})</p>
      <Note>{vi ? 'Gradient descent dịch đường thẳng xanh từng bước theo hướng làm giảm sai số bình phương trung bình (các đoạn đỏ). Đường đứt nét là nghiệm bình phương tối thiểu chính xác. Tốc độ học quá lớn làm mất mát dao động và tăng vọt, quá nhỏ thì hội tụ chậm. Kéo các điểm dữ liệu để thử.' : 'Gradient descent moves the line to reduce mean squared error. Too large a learning rate diverges.'}</Note>
    </div>
  );
};

/* ============================== k-means ============================== */
export const KMeansFig: React.FC<FigProps> = ({ vi }) => {
  const [k, setK] = useState(3);
  const [seed, setSeed] = useState(5);
  const pts = useMemo(() => {
    const r = rnd(seed * 31 + 1); const centers: P[] = Array.from({ length: 4 }, () => [60 + r() * 400, 40 + r() * 200]);
    return Array.from({ length: 90 }, (_, i) => { const c = centers[i % 4]; const a = r() * 2 * Math.PI, d = Math.sqrt(r()) * 55; return [c[0] + d * Math.cos(a), c[1] + d * Math.sin(a)] as P; });
  }, [seed]);
  const frames = useMemo(() => {
    const r = rnd(seed + 99); let C: P[] = Array.from({ length: k }, () => pts[Math.floor(r() * pts.length)]);
    const out: Array<{ C: P[]; lab: number[] }> = [];
    for (let it = 0; it < 10; it++) {
      const lab = pts.map((p) => { let b = 0, bd = Infinity; C.forEach((c, j) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; if (d < bd) { bd = d; b = j; } }); return b; });
      out.push({ C, lab });
      const N = C.map((_, j) => { const m = pts.filter((_, i) => lab[i] === j); return m.length ? [m.reduce((s, p) => s + p[0], 0) / m.length, m.reduce((s, p) => s + p[1], 0) / m.length] as P : C[j]; });
      if (N.every((c, j) => Math.hypot(c[0] - C[j][0], c[1] - C[j][1]) < 0.01)) break;
      C = N;
    }
    return out;
  }, [pts, k, seed]);
  const st = useStepper(frames.length, 800);
  const f = frames[Math.min(st.step, frames.length - 1)];
  const COLS = ['fill-blue-500', 'fill-rose-500', 'fill-emerald-500', 'fill-amber-500', 'fill-violet-500', 'fill-cyan-500'];
  const inertia = pts.reduce((s, p, i) => s + (p[0] - f.C[f.lab[i]][0]) ** 2 + (p[1] - f.C[f.lab[i]][1]) ** 2, 0);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3"><Slider label="k" value={k} min={2} max={6} onChange={(v) => { setK(v); st.setStep(0); }} /><Btn onClick={() => { setSeed(seed + 1); st.setStep(0); }}>{vi ? 'Dữ liệu mới' : 'New data'}</Btn></div>
      <svg viewBox="0 0 520 280" className="w-full rounded-xl border border-slate-200 bg-white">
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={4} className={COLS[f.lab[i]]} opacity={0.75} />)}
        {f.C.map((c, j) => <g key={j}><circle cx={c[0]} cy={c[1]} r={10} className={`${COLS[j]} stroke-slate-900`} strokeWidth={2.5} /><text x={c[0]} y={c[1] + 4} textAnchor="middle" className="fill-white text-[10px] font-bold">{j + 1}</text></g>)}
      </svg>
      <StepperBar s={st} vi={vi} caption={vi ? `Vòng ${st.step + 1}: gán mỗi điểm vào tâm gần nhất, rồi dời tâm về trung bình cụm. Tổng bình phương khoảng cách = ${inertia.toFixed(0)}` : `Iteration ${st.step + 1}, inertia ${inertia.toFixed(0)}`} />
      <Note>{vi ? 'K-means lặp lại hai bước cho đến khi các tâm không đổi. Kết quả phụ thuộc vào cách chọn tâm ban đầu; thử đổi k để thấy chọn sai số cụm cho kết quả kém hơn.' : 'K-means alternates assignment and update until centers stop moving.'}</Note>
    </div>
  );
};
