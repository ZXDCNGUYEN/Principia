import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Btn, Note, Seg, Slider, str, useSvgDrag, type FigProps } from './common';

/** Runs `tick(dt)` every animation frame while `on` is true. */
function useFrame(on: boolean, tick: (dt: number) => void) {
  const cb = useRef(tick);
  cb.current = tick;
  useEffect(() => {
    if (!on) return;
    let raf = 0, last = performance.now();
    const loop = (now: number) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; cb.current(dt); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [on]);
}

const Frame: React.FC<{ w: number; h: number; children: React.ReactNode; onPointerMove?: React.PointerEventHandler<SVGSVGElement>; onPointerUp?: () => void; svgRef?: React.Ref<SVGSVGElement> }> = ({ w, h, children, onPointerMove, onPointerUp, svgRef }) => (
  <svg ref={svgRef} viewBox={`0 0 ${w} ${h}`} className="w-full touch-none rounded-xl border border-slate-200 bg-white" onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerLeave={onPointerUp}>{children}</svg>
);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; cls: string; label?: string }> = ({ x1, y1, x2, y2, cls, label }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
  if (L < 2) return null;
  const h = Math.min(9, L / 2);
  return (
    <g className={cls}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth={2.5} />
      <polygon fill="currentColor" points={`${x2},${y2} ${x2 - h * Math.cos(a - 0.4)},${y2 - h * Math.sin(a - 0.4)} ${x2 - h * Math.cos(a + 0.4)},${y2 - h * Math.sin(a + 0.4)}`} />
      {label && <text x={x2 + 6 * Math.cos(a)} y={y2 + 6 * Math.sin(a) + 4} fill="currentColor" className="text-[11px] font-semibold">{label}</text>}
    </g>
  );
};

/* ============================== spring / SHM ============================== */
export const SpringFig: React.FC<FigProps> = ({ vi }) => {
  const [m, setM] = useState(1);
  const [k, setK] = useState(20);
  const [A, setA] = useState(0.8);
  const [b, setB] = useState(0);
  const [run, setRun] = useState(true);
  const st = useRef({ x: 0.8, v: 0, t: 0, hist: [] as number[] });
  const [, force] = useState(0);
  useEffect(() => { st.current = { x: A, v: 0, t: 0, hist: [] }; force((n) => n + 1); }, [A, m, k, b]);
  useFrame(run, (dt) => {
    const s = st.current;
    for (let i = 0; i < 8; i++) { const h = dt / 8; const a = (-k * s.x - b * s.v) / m; s.v += a * h; s.x += s.v * h; s.t += h; }
    s.hist.push(s.x); if (s.hist.length > 300) s.hist.shift();
    force((n) => n + 1);
  });
  const s = st.current;
  const w = Math.sqrt(k / m), T = (2 * Math.PI) / w;
  const X0 = 200, S = 120, mx = X0 + s.x * S;
  const coils = 14, pts = Array.from({ length: coils * 2 + 1 }, (_, i) => `${20 + ((mx - 30 - 20) * i) / (coils * 2)},${70 + (i % 2 ? (i % 4 === 1 ? -12 : 12) : 0)}`).join(' ');
  const E = 0.5 * k * s.x * s.x + 0.5 * m * s.v * s.v;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4">
        <Slider label={vi ? 'Khối lượng m' : 'Mass m'} value={m} min={0.2} max={5} step={0.1} unit=" kg" onChange={setM} />
        <Slider label={vi ? 'Độ cứng k' : 'Stiffness k'} value={k} min={2} max={100} unit=" N/m" onChange={setK} />
        <Slider label={vi ? 'Biên độ A' : 'Amplitude A'} value={A} min={0.1} max={1.2} step={0.05} unit=" m" onChange={setA} />
        <Slider label={vi ? 'Ma sát b' : 'Damping b'} value={b} min={0} max={5} step={0.1} onChange={setB} />
      </div>
      <Frame w={420} h={230}>
        <rect x={10} y={30} width={10} height={80} className="fill-slate-400" />
        <line x1={10} x2={410} y1={100} y2={100} className="stroke-slate-300" />
        <line x1={X0} x2={X0} y1={20} y2={110} className="stroke-slate-300" strokeDasharray="4 3" />
        <polyline points={pts} className="fill-none stroke-slate-600" strokeWidth={2} />
        <rect x={mx - 30} y={45} width={60} height={50} rx={6} className="fill-blue-600" />
        <text x={mx} y={75} textAnchor="middle" className="fill-white text-[12px] font-semibold">m</text>
        <Arrow x1={mx} y1={30} x2={mx - Math.max(-60, Math.min(60, (k * s.x) * 3))} y2={30} cls="text-rose-500" label="F" />
        <polyline className="fill-none stroke-blue-600" strokeWidth={1.5} points={s.hist.map((x, i) => `${10 + i * (400 / 300)},${170 - x * 45}`).join(' ')} />
        <line x1={10} x2={410} y1={170} y2={170} className="stroke-slate-200" />
        <text x={14} y={130} className="fill-slate-400 text-[10px]">x(t)</text>
      </Frame>
      <div className="flex flex-wrap items-center gap-3 text-sm text-slate-800">
        <Btn onClick={() => setRun(!run)} active={run}>{run ? (vi ? 'Dừng' : 'Pause') : vi ? 'Chạy' : 'Play'}</Btn>
        <span>ω = √(k/m) = {w.toFixed(2)} rad/s</span><span>T = {T.toFixed(2)} s</span><span>E = {E.toFixed(2)} J</span>
      </div>
      <Note>{vi ? 'Lực đàn hồi F = −kx luôn kéo vật về vị trí cân bằng, nên vật dao động điều hòa x = A·cos(ωt). Chu kỳ không phụ thuộc biên độ. Khi có ma sát (b > 0) biên độ giảm dần và cơ năng mất đi.' : 'Restoring force F = −kx gives simple harmonic motion with period 2π√(m/k).'}</Note>
    </div>
  );
};

/* ============================== waves ============================== */
export const WaveFig: React.FC<FigProps> = ({ vi, args }) => {
  const [mode, setMode] = useState(str(args.mode, 'superpose'));
  const [f1, setF1] = useState(1);
  const [f2, setF2] = useState(1.2);
  const [A2, setA2] = useState(1);
  const [ph, setPh] = useState(0);
  const [harm, setHarm] = useState(3);
  const [t, setT] = useState(0);
  useFrame(true, (dt) => setT((x) => x + dt));
  const Wd = 520, Hd = 240, N = 260;
  const y1 = (x: number) => mode === 'standing' ? Math.sin(harm * Math.PI * x) * Math.cos(2 * Math.PI * 0.5 * t) : Math.sin(2 * Math.PI * (f1 * x * 2 - 0.5 * t));
  const y2 = (x: number) => A2 * Math.sin(2 * Math.PI * (f2 * x * 2 - 0.5 * t) + ph);
  const line = (f: (x: number) => number, yc: number, s: number) => Array.from({ length: N + 1 }, (_, i) => { const x = i / N; return `${10 + x * (Wd - 20)},${yc - f(x) * s}`; }).join(' ');
  return (
    <div className="space-y-3">
      <Seg value={mode} onChange={setMode} options={[['superpose', vi ? 'Giao thoa / phách' : 'Superposition'], ['standing', vi ? 'Sóng dừng' : 'Standing wave']]} />
      {mode === 'superpose' ? (
        <div className="flex flex-wrap gap-4">
          <Slider label={vi ? 'Tần số sóng 1' : 'f₁'} value={f1} min={0.5} max={3} step={0.05} onChange={setF1} />
          <Slider label={vi ? 'Tần số sóng 2' : 'f₂'} value={f2} min={0.5} max={3} step={0.05} onChange={setF2} />
          <Slider label={vi ? 'Biên độ sóng 2' : 'A₂'} value={A2} min={0} max={1.5} step={0.05} onChange={setA2} />
          <Slider label={vi ? 'Lệch pha' : 'Phase'} value={ph} min={0} max={6.28} step={0.05} onChange={setPh} />
        </div>
      ) : <Slider label={vi ? 'Số bụng sóng n' : 'Harmonic n'} value={harm} min={1} max={8} onChange={setHarm} />}
      <Frame w={Wd} h={Hd}>
        {mode === 'superpose' ? (
          <>
            <polyline points={line(y1, 40, 22)} className="fill-none stroke-blue-500" strokeWidth={1.5} />
            <polyline points={line(y2, 100, 22)} className="fill-none stroke-emerald-500" strokeWidth={1.5} />
            <polyline points={line((x) => y1(x) + y2(x), 180, 22)} className="fill-none stroke-rose-600" strokeWidth={2.2} />
            <text x={12} y={16} className="fill-blue-600 text-[10px]">y₁</text><text x={12} y={76} className="fill-emerald-600 text-[10px]">y₂</text><text x={12} y={140} className="fill-rose-600 text-[10px]">y₁ + y₂</text>
          </>
        ) : (
          <>
            <line x1={10} x2={Wd - 10} y1={120} y2={120} className="stroke-slate-200" />
            <polyline points={line((x) => Math.sin(harm * Math.PI * x), 120, 80)} className="fill-none stroke-slate-200" strokeDasharray="4 3" />
            <polyline points={line((x) => -Math.sin(harm * Math.PI * x), 120, 80)} className="fill-none stroke-slate-200" strokeDasharray="4 3" />
            <polyline points={line(y1, 120, 80)} className="fill-none stroke-blue-600" strokeWidth={2.5} />
            {Array.from({ length: harm + 1 }, (_, i) => <circle key={i} cx={10 + (i / harm) * (Wd - 20)} cy={120} r={4} className="fill-rose-600" />)}
          </>
        )}
      </Frame>
      <Note>{mode === 'superpose'
        ? vi ? 'Hai sóng gặp nhau thì li độ cộng lại (nguyên lý chồng chất). Cùng tần số, cùng pha → tăng cường; lệch pha π → triệt tiêu. Hai tần số gần nhau tạo hiện tượng phách với tần số |f₁ − f₂|.' : 'Displacements add. Close frequencies produce beats at |f₁ − f₂|.'
        : vi ? `Sóng dừng trên dây hai đầu cố định: chiều dài L = n·λ/2. Với n = ${harm} có ${harm + 1} nút (chấm đỏ) và ${harm} bụng.` : `Standing wave: L = nλ/2, ${harm + 1} nodes.`}</Note>
    </div>
  );
};

/* ============================== thin lens ============================== */
export const LensFig: React.FC<FigProps> = ({ vi, args }) => {
  const [kind, setKind] = useState(str(args.kind, 'converging'));
  const [f, setF] = useState(80);
  const [d, setD] = useState(200);
  const [h, setH] = useState(50);
  const Wd = 600, Hd = 280, cx = 300, cy = 150;
  const F = kind === 'converging' ? f : -f;
  const dp = Math.abs(d - F) < 1e-6 ? Infinity : (d * F) / (d - F);
  const mag = Number.isFinite(dp) ? -dp / d : Infinity;
  const hi = h * mag;
  const ox = cx - d, ix = cx + dp;
  const real = dp > 0;
  const drag = useSvgDrag((_, x, y) => { setD(Math.max(20, Math.min(290, Math.round(cx - x)))); setH(Math.max(15, Math.min(110, Math.round(cy - y)))); });
  const clip = (x1: number, y1: number, x2: number, y2: number) => { const t = (Wd - x1) / (x2 - x1 || 1e-9); return [Wd, y1 + (y2 - y1) * t] as const; };
  // Ray 1: parallel then through F' ; Ray 2: through center.
  const r1End = clip(cx, cy - h, cx + F, cy);
  const r2End = clip(ox, cy - h, cx, cy);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4">
        <Seg value={kind} onChange={setKind} options={[['converging', vi ? 'Thấu kính hội tụ' : 'Converging'], ['diverging', vi ? 'Thấu kính phân kỳ' : 'Diverging']]} />
        <Slider label={vi ? 'Tiêu cự f' : 'Focal f'} value={f} min={30} max={150} onChange={setF} />
        <Slider label={vi ? 'Khoảng cách vật d' : 'Object d'} value={d} min={20} max={290} onChange={setD} />
      </div>
      <Frame w={Wd} h={Hd} svgRef={drag.ref} onPointerMove={drag.move} onPointerUp={drag.end}>
        <line x1={0} x2={Wd} y1={cy} y2={cy} className="stroke-slate-300" />
        <line x1={cx} x2={cx} y1={30} y2={270} className="stroke-sky-500" strokeWidth={3} />
        {kind === 'converging'
          ? <><polygon points={`${cx},24 ${cx - 7},36 ${cx + 7},36`} className="fill-sky-500" /><polygon points={`${cx},276 ${cx - 7},264 ${cx + 7},264`} className="fill-sky-500" /></>
          : <><polygon points={`${cx},36 ${cx - 7},24 ${cx + 7},24`} className="fill-sky-500" /><polygon points={`${cx},264 ${cx - 7},276 ${cx + 7},276`} className="fill-sky-500" /></>}
        {[-1, 1].map((s) => <g key={s}><circle cx={cx + s * f} cy={cy} r={3.5} className="fill-slate-700" /><text x={cx + s * f} y={cy + 16} textAnchor="middle" className="fill-slate-500 text-[10px]">{s < 0 ? 'F' : "F'"}</text></g>)}
        <Arrow x1={ox} y1={cy} x2={ox} y2={cy - h} cls="text-blue-600" label={vi ? 'Vật' : 'Obj'} />
        <circle cx={ox} cy={cy - h} r={9} className="cursor-grab fill-blue-600/20" onPointerDown={drag.start(0)} />
        <polyline points={`${ox},${cy - h} ${cx},${cy - h} ${r1End[0]},${r1End[1]}`} className="fill-none stroke-amber-500" strokeWidth={1.5} />
        <polyline points={`${ox},${cy - h} ${r2End[0]},${r2End[1]}`} className="fill-none stroke-violet-500" strokeWidth={1.5} />
        {!real && Number.isFinite(dp) && <>
          <line x1={cx} y1={cy - h} x2={ix} y2={cy - hi} className="stroke-amber-400" strokeDasharray="4 4" />
          <line x1={ox} y1={cy - h} x2={ix} y2={cy - hi} className="stroke-violet-400" strokeDasharray="4 4" />
        </>}
        {Number.isFinite(dp) && Math.abs(hi) < 400 && ix > -50 && ix < Wd + 50 && (
          <g opacity={real ? 1 : 0.55}><Arrow x1={ix} y1={cy} x2={ix} y2={cy - hi} cls={real ? 'text-rose-600' : 'text-rose-400'} label={vi ? 'Ảnh' : 'Img'} /></g>
        )}
      </Frame>
      <div className="flex flex-wrap gap-4 font-mono text-sm text-slate-800">
        <span>1/f = 1/d + 1/d'</span>
        <span>d' = {Number.isFinite(dp) ? dp.toFixed(1) : '∞'}</span>
        <span>k = −d'/d = {Number.isFinite(mag) ? mag.toFixed(2) : '∞'}</span>
        <span className={real ? 'text-rose-600' : 'text-slate-500'}>{!Number.isFinite(dp) ? (vi ? 'Ảnh ở vô cực' : 'Image at infinity') : real ? (vi ? 'Ảnh thật, ngược chiều' : 'Real, inverted') : vi ? 'Ảnh ảo, cùng chiều' : 'Virtual, upright'}</span>
      </div>
      <Note>{vi ? 'Kéo đầu mũi tên vật để đổi vị trí. Tia vàng: song song trục chính rồi đi qua tiêu điểm ảnh F\'. Tia tím: qua quang tâm truyền thẳng. Giao điểm của hai tia (hoặc đường kéo dài) là ảnh.' : 'Drag the object. Two principal rays locate the image.'}</Note>
    </div>
  );
};

/* ============================== DC circuit ============================== */
export const CircuitFig: React.FC<FigProps> = ({ vi }) => {
  const [U, setU] = useState(12);
  const [r1, setR1] = useState(4);
  const [r2, setR2] = useState(6);
  const [r3, setR3] = useState(3);
  const [mode, setMode] = useState('mixed');
  const R23 = (r2 * r3) / (r2 + r3);
  const Req = mode === 'series' ? r1 + r2 + r3 : mode === 'parallel' ? 1 / (1 / r1 + 1 / r2 + 1 / r3) : r1 + R23;
  const I = U / Req;
  const rows: Array<[string, number, number]> = mode === 'series'
    ? [['R₁', r1, I], ['R₂', r2, I], ['R₃', r3, I]]
    : mode === 'parallel' ? [['R₁', r1, U / r1], ['R₂', r2, U / r2], ['R₃', r3, U / r3]]
      : [['R₁', r1, I], ['R₂', r2, (I * R23) / r2], ['R₃', r3, (I * R23) / r3]];
  const maxI = Math.max(...rows.map((r) => r[2]));
  const Res: React.FC<{ x: number; y: number; label: string; i: number; vertical?: boolean }> = ({ x, y, label, i, vertical }) => (
    <g>
      <rect x={vertical ? x - 9 : x - 26} y={vertical ? y - 26 : y - 9} width={vertical ? 18 : 52} height={vertical ? 52 : 18} rx={3} className="fill-amber-100 stroke-amber-600" strokeWidth={1.5} />
      <text x={vertical ? x + 16 : x} y={vertical ? y + 4 : y - 14} textAnchor={vertical ? 'start' : 'middle'} className="fill-slate-700 text-[11px] font-semibold">{label}</text>
      <circle r={4} className="fill-blue-500" opacity={0.35 + 0.65 * (i / maxI)}><animateMotion dur={`${Math.max(0.4, 2.4 / (i / maxI + 0.05))}s`} repeatCount="indefinite" path={vertical ? 'M0,-26 L0,26' : 'M-26,0 L26,0'} />
      </circle>
    </g>
  );
  return (
    <div className="space-y-3">
      <Seg value={mode} onChange={setMode} options={[['series', vi ? 'Nối tiếp' : 'Series'], ['parallel', vi ? 'Song song' : 'Parallel'], ['mixed', vi ? 'R₁ nt (R₂ // R₃)' : 'R₁ + (R₂‖R₃)']]} />
      <div className="flex flex-wrap gap-4">
        <Slider label={vi ? 'Hiệu điện thế U' : 'Voltage U'} value={U} min={1} max={24} unit=" V" onChange={setU} />
        <Slider label="R₁" value={r1} min={1} max={20} unit=" Ω" onChange={setR1} />
        <Slider label="R₂" value={r2} min={1} max={20} unit=" Ω" onChange={setR2} />
        <Slider label="R₃" value={r3} min={1} max={20} unit=" Ω" onChange={setR3} />
      </div>
      <div className="grid gap-3 sm:grid-cols-[360px_1fr]">
        <Frame w={360} h={220}>
          <rect x={30} y={30} width={300} height={160} rx={6} className="fill-none stroke-slate-700" strokeWidth={2} />
          <rect x={20} y={95} width={20} height={30} className="fill-white" />
          <line x1={22} x2={38} y1={100} y2={100} className="stroke-slate-900" strokeWidth={3} /><line x1={26} x2={34} y1={112} y2={112} className="stroke-slate-900" strokeWidth={3} />
          <text x={46} y={112} className="fill-slate-700 text-[11px]">{U} V</text>
          {mode === 'series' && <><rect x={60} y={20} width={240} height={20} className="fill-white" /><g transform="translate(90,30)"><Res x={0} y={0} label="R₁" i={I} /></g><g transform="translate(180,30)"><Res x={0} y={0} label="R₂" i={I} /></g><g transform="translate(270,30)"><Res x={0} y={0} label="R₃" i={I} /></g>
            <line x1={64} x2={296} y1={30} y2={30} className="stroke-slate-700" strokeWidth={2} /></>}
          {mode === 'parallel' && <>{[120, 200, 280].map((x, k) => <g key={x}><line x1={x} x2={x} y1={30} y2={190} className="stroke-slate-700" strokeWidth={2} /><rect x={x - 10} y={84} width={20} height={52} className="fill-white" /><g transform={`translate(${x},110)`}><Res x={0} y={0} label={rows[k][0]} i={rows[k][2]} vertical /></g></g>)}</>}
          {mode === 'mixed' && <><rect x={100} y={20} width={60} height={20} className="fill-white" /><g transform="translate(130,30)"><Res x={0} y={0} label="R₁" i={I} /></g>
            {[220, 300].map((x, k) => <g key={x}><line x1={x} x2={x} y1={30} y2={190} className="stroke-slate-700" strokeWidth={2} /><rect x={x - 10} y={84} width={20} height={52} className="fill-white" /><g transform={`translate(${x},110)`}><Res x={0} y={0} label={rows[k + 1][0]} i={rows[k + 1][2]} vertical /></g></g>)}</>}
        </Frame>
        <div className="space-y-1 text-sm text-slate-800">
          <p className="font-semibold">R<sub>tđ</sub> = {Req.toFixed(2)} Ω · I = U/R = {I.toFixed(2)} A</p>
          <table className="w-full text-left font-mono text-xs"><thead><tr className="text-slate-500"><th>R</th><th>Ω</th><th>I (A)</th><th>U (V)</th><th>P (W)</th></tr></thead>
            <tbody>{rows.map(([n, r, i]) => <tr key={n}><td>{n}</td><td>{r}</td><td>{i.toFixed(2)}</td><td>{(i * r).toFixed(2)}</td><td>{(i * i * r).toFixed(2)}</td></tr>)}</tbody></table>
          <Note>{vi ? 'Nối tiếp: cùng dòng điện, điện trở cộng lại. Song song: cùng hiệu điện thế, nghịch đảo điện trở cộng lại. Chấm xanh chạy nhanh hơn ở nhánh có dòng lớn hơn.' : 'Series: same current. Parallel: same voltage.'}</Note>
        </div>
      </div>
    </div>
  );
};

/* ============================== Kepler orbit ============================== */
export const OrbitFig: React.FC<FigProps> = ({ vi }) => {
  const [e, setE] = useState(0.5);
  const [run, setRun] = useState(true);
  const [M, setM] = useState(0);
  useFrame(run, (dt) => setM((x) => (x + dt * 1.1) % (2 * Math.PI)));
  const a = 150, b = a * Math.sqrt(1 - e * e), c = a * e, cx = 250, cy = 140;
  // Solve Kepler's equation M = E - e sin E.
  let E = M; for (let i = 0; i < 20; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const px = cx + a * Math.cos(E), py = cy - b * Math.sin(E);
  const sx = cx + c, sy = cy;
  const r = Math.hypot(px - sx, py - sy);
  const sectors = Array.from({ length: 8 }, (_, k) => {
    const pts: string[] = [`${sx},${sy}`];
    for (let j = 0; j <= 12; j++) {
      const Mk = ((k + j / 12) * 2 * Math.PI) / 8;
      let Ek = Mk; for (let i = 0; i < 15; i++) Ek -= (Ek - e * Math.sin(Ek) - Mk) / (1 - e * Math.cos(Ek));
      pts.push(`${cx + a * Math.cos(Ek)},${cy - b * Math.sin(Ek)}`);
    }
    return pts.join(' ');
  });
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4"><Slider label={vi ? 'Tâm sai e' : 'Eccentricity e'} value={e} min={0} max={0.9} step={0.01} onChange={setE} /><Btn onClick={() => setRun(!run)} active={run}>{run ? (vi ? 'Dừng' : 'Pause') : vi ? 'Chạy' : 'Play'}</Btn></div>
      <Frame w={500} h={280}>
        {sectors.map((p, k) => <polygon key={k} points={p} className={k % 2 ? 'fill-sky-100' : 'fill-amber-100'} />)}
        <ellipse cx={cx} cy={cy} rx={a} ry={b} className="fill-none stroke-slate-500" />
        <circle cx={sx} cy={sy} r={12} className="fill-amber-400" />
        <circle cx={cx - c} cy={cy} r={2.5} className="fill-slate-400" />
        <line x1={sx} y1={sy} x2={px} y2={py} className="stroke-slate-400" strokeDasharray="3 3" />
        <circle cx={px} cy={py} r={7} className="fill-blue-600" />
      </Frame>
      <p className="font-mono text-sm text-slate-800">r = {(r / a).toFixed(2)}·a · v ∝ √(2/r − 1/a) = {Math.sqrt(2 / (r / a) - 1).toFixed(2)}</p>
      <Note>{vi ? 'Định luật Kepler: quỹ đạo là elip với Mặt Trời ở một tiêu điểm (I); các hình quạt tô màu có diện tích bằng nhau và hành tinh đi qua mỗi quạt trong cùng thời gian (II), nên nó đi nhanh ở gần Mặt Trời; T² ∝ a³ (III).' : "Kepler's laws: equal areas in equal times."}</Note>
    </div>
  );
};

/* ============================== radioactive decay ============================== */
export const DecayFig: React.FC<FigProps> = ({ vi }) => {
  const N0 = 400;
  const [half, setHalf] = useState(3);
  const [t, setT] = useState(0);
  const [run, setRun] = useState(false);
  const life = useMemo(() => Array.from({ length: N0 }, () => -Math.log(Math.random())), []);
  useFrame(run, (dt) => setT((x) => (x > half * 6 ? x : x + dt * 1.5)));
  const lam = Math.LN2 / half;
  const alive = life.filter((l) => l / lam > t).length;
  const curve = Array.from({ length: 101 }, (_, i) => { const tt = (i / 100) * half * 6; return `${40 + (tt / (half * 6)) * 300},${190 - (Math.exp(-lam * tt)) * 170}`; }).join(' ');
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4">
        <Slider label={vi ? 'Chu kỳ bán rã T' : 'Half-life T'} value={half} min={1} max={8} step={0.5} unit=" s" onChange={(v) => { setHalf(v); setT(0); }} />
        <Btn onClick={() => setRun(!run)} active={run}>{run ? (vi ? 'Dừng' : 'Pause') : vi ? 'Chạy' : 'Play'}</Btn>
        <Btn onClick={() => { setT(0); setRun(false); }}>{vi ? 'Làm lại' : 'Reset'}</Btn>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Frame w={360} h={210}>
          {life.map((l, i) => <circle key={i} cx={14 + (i % 25) * 13.5} cy={12 + Math.floor(i / 25) * 12.3} r={4.5} className={l / lam > t ? 'fill-emerald-500' : 'fill-slate-200'} />)}
        </Frame>
        <Frame w={360} h={210}>
          <line x1={40} x2={350} y1={190} y2={190} className="stroke-slate-400" /><line x1={40} x2={40} y1={10} y2={190} className="stroke-slate-400" />
          {[1, 2, 3, 4, 5].map((k) => <g key={k}><line x1={40 + (k / 6) * 300} x2={40 + (k / 6) * 300} y1={20} y2={190} className="stroke-slate-100" /><text x={40 + (k / 6) * 300} y={203} textAnchor="middle" className="fill-slate-400 text-[9px]">{k}T</text></g>)}
          <polyline points={curve} className="fill-none stroke-blue-600" strokeWidth={2} />
          <circle cx={40 + (Math.min(t, half * 6) / (half * 6)) * 300} cy={190 - (alive / N0) * 170} r={5} className="fill-rose-600" />
        </Frame>
      </div>
      <p className="font-mono text-sm text-slate-800">t = {t.toFixed(1)} s · N = {alive}/{N0} · {vi ? 'lý thuyết' : 'theory'} N₀·2^(−t/T) = {(N0 * Math.pow(2, -t / half)).toFixed(0)}</p>
      <Note>{vi ? 'Mỗi hạt nhân phân rã ngẫu nhiên, nhưng số hạt còn lại giảm theo hàm mũ N = N₀·e^(−λt), với λ = ln2/T. Sau mỗi chu kỳ bán rã còn lại một nửa.' : 'Random individual decays give exponential decay overall.'}</Note>
    </div>
  );
};

/* ============================== ideal gas ============================== */
export const GasFig: React.FC<FigProps> = ({ vi }) => {
  const [T, setT] = useState(300);
  const [V, setV] = useState(1);
  const [n, setN] = useState(40);
  const parts = useRef<Array<{ x: number; y: number; vx: number; vy: number }>>([]);
  const hits = useRef({ sum: 0, time: 0, p: 0 });
  const [, force] = useState(0);
  useEffect(() => {
    const arr = parts.current;
    while (arr.length < n) { const a = Math.random() * 2 * Math.PI; arr.push({ x: Math.random(), y: Math.random(), vx: Math.cos(a), vy: Math.sin(a) }); }
    arr.length = n;
  }, [n]);
  const boxW = 120 + V * 120;
  useFrame(true, (dt) => {
    const sp = Math.sqrt(T / 300) * 160;
    let imp = 0;
    for (const p of parts.current) {
      p.x += (p.vx * sp * dt) / boxW; p.y += (p.vy * sp * dt) / 200;
      if (p.x < 0) { p.x = -p.x; p.vx = -p.vx; imp += Math.abs(p.vx); } if (p.x > 1) { p.x = 2 - p.x; p.vx = -p.vx; imp += Math.abs(p.vx); }
      if (p.y < 0) { p.y = -p.y; p.vy = -p.vy; imp += Math.abs(p.vy); } if (p.y > 1) { p.y = 2 - p.y; p.vy = -p.vy; imp += Math.abs(p.vy); }
    }
    const h = hits.current; h.sum += imp * sp / (2 * (boxW + 200)); h.time += dt;
    if (h.time > 0.6) { h.p = h.sum / h.time; h.sum = 0; h.time = 0; }
    force((x) => x + 1);
  });
  const Pth = (n * T) / (V * 300);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4">
        <Slider label={vi ? 'Nhiệt độ T' : 'Temperature T'} value={T} min={50} max={900} step={10} unit=" K" onChange={setT} />
        <Slider label={vi ? 'Thể tích V' : 'Volume V'} value={V} min={0.3} max={2.5} step={0.1} onChange={setV} />
        <Slider label={vi ? 'Số phân tử' : 'Molecules'} value={n} min={5} max={120} onChange={setN} />
      </div>
      <Frame w={460} h={230}>
        <rect x={10} y={15} width={boxW} height={200} className="fill-sky-50 stroke-slate-700" strokeWidth={2} />
        <rect x={10 + boxW} y={10} width={8} height={210} className="fill-slate-500" />
        {parts.current.map((p, i) => <circle key={i} cx={10 + p.x * boxW} cy={15 + p.y * 200} r={3.5} className={T > 500 ? 'fill-rose-500' : T > 200 ? 'fill-amber-500' : 'fill-blue-500'} />)}
      </Frame>
      <p className="font-mono text-sm text-slate-800">pV = nRT → p ∝ N·T/V = {Pth.toFixed(1)} · {vi ? 'áp suất đo từ va chạm' : 'measured'} ≈ {hits.current.p.toFixed(1)}</p>
      <Note>{vi ? 'Áp suất sinh ra do các phân tử va chạm vào thành bình. Tăng nhiệt độ thì phân tử chạy nhanh hơn (vận tốc ∝ √T), va chạm mạnh và nhiều hơn. Giảm thể tích (kéo pít-tông vào) thì va chạm dày hơn, áp suất tăng (định luật Boyle).' : 'Pressure comes from molecular collisions with the walls.'}</Note>
    </div>
  );
};

/* ============================== inclined plane ============================== */
export const InclineFig: React.FC<FigProps> = ({ vi }) => {
  const [deg, setDeg] = useState(30);
  const [mu, setMu] = useState(0.2);
  const [m, setM] = useState(2);
  const g = 9.8, t = (deg * Math.PI) / 180;
  const Fpar = m * g * Math.sin(t), N = m * g * Math.cos(t), fmax = mu * N;
  const slides = Fpar > fmax;
  const a = slides ? g * (Math.sin(t) - mu * Math.cos(t)) : 0;
  const x0 = 40, y0 = 230, L = 380;
  const x1 = x0 + L * Math.cos(t), y1 = y0 - L * Math.sin(t);
  const bx = x0 + L * 0.55 * Math.cos(t), by = y0 - L * 0.55 * Math.sin(t);
  const nx = -Math.sin(t), ny = -Math.cos(t);
  const cxB = bx + nx * 20, cyB = by + ny * 20;
  const S = 4.5;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4">
        <Slider label={vi ? 'Góc nghiêng α' : 'Angle α'} value={deg} min={0} max={70} unit="°" onChange={setDeg} />
        <Slider label={vi ? 'Hệ số ma sát μ' : 'Friction μ'} value={mu} min={0} max={1} step={0.01} onChange={setMu} />
        <Slider label={vi ? 'Khối lượng m' : 'Mass m'} value={m} min={0.5} max={5} step={0.1} unit=" kg" onChange={setM} />
      </div>
      <Frame w={460} h={250}>
        <polygon points={`${x0},${y0} ${x1},${y0} ${x1},${y1}`} className="fill-slate-100 stroke-slate-500" />
        <g transform={`rotate(${-deg} ${bx} ${by})`}><rect x={bx - 22} y={by - 40} width={44} height={40} rx={4} className="fill-blue-600" /></g>
        <Arrow x1={cxB} y1={cyB} x2={cxB} y2={cyB + m * g * S} cls="text-slate-800" label="P" />
        <Arrow x1={cxB} y1={cyB} x2={cxB + nx * N * S} y2={cyB + ny * N * S} cls="text-emerald-600" label="N" />
        <Arrow x1={cxB} y1={cyB} x2={cxB - Math.cos(t) * Fpar * S} y2={cyB + Math.sin(t) * Fpar * S} cls="text-amber-500" label="P∥" />
        <Arrow x1={cxB} y1={cyB} x2={cxB + Math.cos(t) * Math.min(Fpar, fmax) * S} y2={cyB - Math.sin(t) * Math.min(Fpar, fmax) * S} cls="text-rose-500" label="f" />
        <path d={`M${x0 + 40},${y0} A40,40 0 0,0 ${x0 + 40 * Math.cos(t)},${y0 - 40 * Math.sin(t)}`} className="fill-none stroke-slate-500" />
        <text x={x0 + 46} y={y0 - 8} className="fill-slate-600 text-[11px]">α</text>
      </Frame>
      <div className="flex flex-wrap gap-4 font-mono text-sm text-slate-800">
        <span>P∥ = mg·sinα = {Fpar.toFixed(2)} N</span><span>N = mg·cosα = {N.toFixed(2)} N</span><span>f<sub>max</sub> = μN = {fmax.toFixed(2)} N</span>
        <span className={slides ? 'text-rose-600' : 'text-emerald-700'}>{slides ? `${vi ? 'Trượt' : 'Slides'}: a = ${a.toFixed(2)} m/s²` : vi ? 'Đứng yên (ma sát nghỉ giữ vật)' : 'At rest'}</span>
      </div>
      <Note>{vi ? `Phân tích trọng lực thành hai thành phần song song và vuông góc mặt nghiêng. Vật bắt đầu trượt khi tanα > μ, tức α > ${(Math.atan(mu) * 180 / Math.PI).toFixed(1)}°.` : 'The block slides when tan α > μ.'}</Note>
    </div>
  );
};

/* ============================== 1D collision ============================== */
export const CollisionFig: React.FC<FigProps> = ({ vi }) => {
  const [m1, setM1] = useState(2);
  const [m2, setM2] = useState(1);
  const [u1, setU1] = useState(3);
  const [u2, setU2] = useState(-1);
  const [e, setE] = useState(1);
  const [t, setT] = useState(0);
  const [run, setRun] = useState(false);
  useFrame(run, (dt) => setT((x) => (x > 6 ? x : x + dt)));
  const v1 = (m1 * u1 + m2 * u2 - m2 * e * (u1 - u2)) / (m1 + m2);
  const v2 = (m1 * u1 + m2 * u2 + m1 * e * (u1 - u2)) / (m1 + m2);
  const s1 = 18 + m1 * 6, s2 = 18 + m2 * 6;
  const x1s = 120, x2s = 340, gap = x2s - x1s - (s1 + s2) / 2;
  const rel = u1 - u2;
  const tc = rel > 0 ? gap / (rel * 30) : Infinity;
  const pos = (tt: number) => tt < tc ? [x1s + u1 * 30 * tt, x2s + u2 * 30 * tt] : [x1s + u1 * 30 * tc + v1 * 30 * (tt - tc), x2s + u2 * 30 * tc + v2 * 30 * (tt - tc)];
  const [p1, p2] = pos(t);
  const KE0 = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2, KE1 = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4">
        <Slider label="m₁" value={m1} min={0.5} max={5} step={0.5} unit=" kg" onChange={setM1} />
        <Slider label="m₂" value={m2} min={0.5} max={5} step={0.5} unit=" kg" onChange={setM2} />
        <Slider label="v₁" value={u1} min={-3} max={5} step={0.5} unit=" m/s" onChange={setU1} />
        <Slider label="v₂" value={u2} min={-5} max={3} step={0.5} unit=" m/s" onChange={setU2} />
        <Slider label={vi ? 'Hệ số hồi phục e' : 'Restitution e'} value={e} min={0} max={1} step={0.05} onChange={setE} />
      </div>
      <div className="flex gap-2"><Btn onClick={() => { setT(0); setRun(true); }} active={run}>{vi ? 'Va chạm' : 'Collide'}</Btn><Btn onClick={() => { setT(0); setRun(false); }}>{vi ? 'Làm lại' : 'Reset'}</Btn></div>
      <Frame w={520} h={130}>
        <line x1={0} x2={520} y1={100} y2={100} className="stroke-slate-400" />
        <rect x={p1 - s1 / 2} y={100 - s1} width={s1} height={s1} rx={4} className="fill-blue-600" /><text x={p1} y={100 - s1 / 2 + 4} textAnchor="middle" className="fill-white text-[11px]">m₁</text>
        <rect x={p2 - s2 / 2} y={100 - s2} width={s2} height={s2} rx={4} className="fill-rose-500" /><text x={p2} y={100 - s2 / 2 + 4} textAnchor="middle" className="fill-white text-[11px]">m₂</text>
      </Frame>
      <div className="flex flex-wrap gap-4 font-mono text-sm text-slate-800">
        <span>{vi ? 'Sau va chạm' : 'After'}: v₁' = {v1.toFixed(2)}, v₂' = {v2.toFixed(2)} m/s</span>
        <span>p = {(m1 * u1 + m2 * u2).toFixed(2)} → {(m1 * v1 + m2 * v2).toFixed(2)}</span>
        <span>W<sub>đ</sub> = {KE0.toFixed(2)} → {KE1.toFixed(2)} J</span>
      </div>
      <Note>{vi ? 'Động lượng luôn bảo toàn. Va chạm đàn hồi (e = 1) bảo toàn cả động năng; va chạm mềm (e = 0) hai vật dính vào nhau và mất động năng nhiều nhất. Nếu hai vật không lại gần nhau thì không có va chạm.' : 'Momentum is always conserved; kinetic energy only if e = 1.'}</Note>
    </div>
  );
};

/* ============================== hydrogen energy levels ============================== */
function wavelengthColor(nm: number) {
  if (nm < 380) return '#7c3aed'; if (nm > 750) return '#7f1d1d';
  const stops: Array<[number, string]> = [[380, '#8b5cf6'], [440, '#3b82f6'], [490, '#06b6d4'], [510, '#22c55e'], [580, '#eab308'], [645, '#ef4444'], [750, '#b91c1c']];
  for (let i = 1; i < stops.length; i++) if (nm <= stops[i][0]) return stops[i - 1][1];
  return '#ef4444';
}
export const EnergyLevelFig: React.FC<FigProps> = ({ vi }) => {
  const [from, setFrom] = useState(3);
  const [to, setTo] = useState(2);
  const En = (n: number) => -13.6 / (n * n);
  // Not to scale: upper levels are spread out so they can be read.
  const Y = (n: number) => (n === 1 ? 30 : n === 2 ? 120 : 160 + (n - 3) * 24);
  const dE = En(from) - En(to);
  const lam = dE !== 0 ? 1239.84 / Math.abs(dE) : 0;
  const series = to === 1 ? 'Lyman (UV)' : to === 2 ? 'Balmer' : to === 3 ? 'Paschen (IR)' : to === 4 ? 'Brackett (IR)' : 'Pfund (IR)';
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4"><Slider label={vi ? 'Từ mức n' : 'From n'} value={from} min={1} max={6} onChange={setFrom} /><Slider label={vi ? 'Về mức n' : 'To n'} value={to} min={1} max={6} onChange={setTo} /></div>
      <div className="grid gap-3 sm:grid-cols-[360px_1fr]">
        <Frame w={360} h={260}>
          {[1, 2, 3, 4, 5, 6].map((n) => <g key={n}><line x1={60} x2={300} y1={260 - Y(n)} y2={260 - Y(n)} className={n === from || n === to ? 'stroke-slate-900' : 'stroke-slate-300'} strokeWidth={n === from || n === to ? 2 : 1} /><text x={20} y={264 - Y(n)} className="fill-slate-600 text-[10px]">n={n}</text><text x={306} y={264 - Y(n)} className="fill-slate-400 text-[9px]">{En(n).toFixed(2)} eV</text></g>)}
          {from !== to && <Arrow x1={180} y1={260 - Y(from)} x2={180} y2={260 - Y(to)} cls={from > to ? 'text-rose-600' : 'text-blue-600'} />}
          {from > to && <path d={`M190,${(520 - Y(from) - Y(to)) / 2} q8,-8 16,0 t16,0 t16,0 t16,0`} fill="none" stroke={wavelengthColor(lam)} strokeWidth={2.5} />}
        </Frame>
        <div className="space-y-2 text-sm text-slate-800">
          <p className="font-mono">E<sub>n</sub> = −13,6/n² eV</p>
          <p className="font-mono">ΔE = {Math.abs(dE).toFixed(3)} eV · λ = hc/ΔE = {lam ? lam.toFixed(1) : '—'} nm</p>
          {from > to && <p className="flex items-center gap-2">{vi ? 'Phát xạ, dãy' : 'Emission,'} {series} <span className="inline-block h-4 w-10 rounded" style={{ background: wavelengthColor(lam) }} /></p>}
          {from < to && <p>{vi ? 'Hấp thụ photon để nhảy lên mức cao hơn.' : 'Absorption.'}</p>}
          <Note>{vi ? '(Hình không theo tỉ lệ.) Electron trong nguyên tử hiđrô chỉ có các mức năng lượng rời rạc. Khi nhảy từ mức cao về mức thấp nó phát ra photon có năng lượng đúng bằng hiệu hai mức. Dãy Balmer (về n = 2) cho các vạch nhìn thấy được.' : 'Discrete levels give discrete spectral lines.'}</Note>
        </div>
      </div>
    </div>
  );
};

/* ============================== double slit ============================== */
export const DoubleSlitFig: React.FC<FigProps> = ({ vi }) => {
  const [lam, setLam] = useState(550);
  const [d, setD] = useState(0.2);
  const [L, setL] = useState(1.5);
  const [single, setSingle] = useState(false);
  const a = 0.04;
  const i = (lam * 1e-9 * L) / (d * 1e-3) * 1000; // fringe spacing in mm
  const W = 520, H = 200;
  const I = (ymm: number) => {
    const th = (ymm / 1000) / L;
    const beta = (Math.PI * a * 1e-3 * th) / (lam * 1e-9);
    const env = beta === 0 ? 1 : (Math.sin(beta) / beta) ** 2;
    return single ? env : env * Math.cos((Math.PI * d * 1e-3 * th) / (lam * 1e-9)) ** 2;
  };
  const span = 30;
  const col = wavelengthColor(lam);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4">
        <Slider label={vi ? 'Bước sóng λ' : 'Wavelength λ'} value={lam} min={400} max={700} unit=" nm" onChange={setLam} />
        <Slider label={vi ? 'Khoảng cách 2 khe a' : 'Slit gap d'} value={d} min={0.1} max={1} step={0.05} unit=" mm" onChange={setD} />
        <Slider label={vi ? 'Khoảng cách tới màn D' : 'Screen D'} value={L} min={0.5} max={3} step={0.1} unit=" m" onChange={setL} />
        <Btn onClick={() => setSingle(!single)} active={single}>{vi ? 'Che 1 khe' : 'Single slit'}</Btn>
      </div>
      <Frame w={W} h={H}>
        {Array.from({ length: 260 }, (_, k) => { const y = -span + (2 * span * k) / 259; return <rect key={k} x={10 + k * 2} y={10} width={2.2} height={60} fill={col} opacity={I(y)} />; })}
        <rect x={10} y={10} width={520} height={60} className="fill-none stroke-slate-300" />
        <polyline className="fill-none stroke-slate-800" strokeWidth={1.5} points={Array.from({ length: 400 }, (_, k) => { const y = -span + (2 * span * k) / 399; return `${10 + k * 1.3},${190 - I(y) * 100}`; }).join(' ')} />
        <text x={14} y={86} className="fill-slate-400 text-[10px]">{vi ? 'Màn quan sát' : 'Screen'} (±{span} mm)</text>
      </Frame>
      <p className="font-mono text-sm text-slate-800">{vi ? 'Khoảng vân' : 'Fringe spacing'} i = λD/a = {i.toFixed(2)} mm</p>
      <Note>{vi ? 'Ánh sáng qua hai khe hẹp giao thoa với nhau, tạo các vân sáng tối xen kẽ cách đều. Đây là bằng chứng ánh sáng có tính chất sóng. Bước sóng dài (đỏ) cho vân rộng hơn bước sóng ngắn (tím).' : "Young's double slit: fringe spacing λD/d."}</Note>
    </div>
  );
};

/* ============================== electric field ============================== */
export const FieldFig: React.FC<FigProps> = ({ vi }) => {
  const [q, setQ] = useState<Array<{ x: number; y: number; c: number }>>([{ x: 170, y: 140, c: 1 }, { x: 330, y: 140, c: -1 }]);
  const drag = useSvgDrag((i, x, y) => setQ((arr) => arr.map((p, k) => (k === i ? { ...p, x: Math.max(10, Math.min(490, x)), y: Math.max(10, Math.min(270, y)) } : p))));
  const field = (x: number, y: number) => {
    let ex = 0, ey = 0;
    for (const p of q) { const dx = x - p.x, dy = y - p.y; const r2 = dx * dx + dy * dy + 30; const r3 = r2 * Math.sqrt(r2); ex += (p.c * dx) / r3; ey += (p.c * dy) / r3; }
    return [ex, ey];
  };
  const arrows: React.ReactNode[] = [];
  for (let x = 20; x < 500; x += 28) for (let y = 18; y < 280; y += 28) {
    const [ex, ey] = field(x, y); const m = Math.hypot(ex, ey); if (!m) continue;
    const L = 11, op = Math.min(1, 0.15 + Math.log10(1 + m * 3e4) / 2.5);
    arrows.push(<line key={`${x},${y}`} x1={x - (ex / m) * L / 2} y1={y - (ey / m) * L / 2} x2={x + (ex / m) * L / 2} y2={y + (ey / m) * L / 2} className="stroke-slate-600" strokeWidth={1.4} opacity={op} markerEnd="url(#fa)" />);
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Btn onClick={() => setQ((a) => [...a, { x: 250, y: 60, c: 1 }])}>+ {vi ? 'Điện tích dương' : 'Positive'}</Btn>
        <Btn onClick={() => setQ((a) => [...a, { x: 250, y: 220, c: -1 }])}>+ {vi ? 'Điện tích âm' : 'Negative'}</Btn>
        <Btn onClick={() => setQ([{ x: 170, y: 140, c: 1 }, { x: 330, y: 140, c: -1 }])}>{vi ? 'Lưỡng cực' : 'Dipole'}</Btn>
        <Btn onClick={() => setQ([{ x: 170, y: 140, c: 1 }, { x: 330, y: 140, c: 1 }])}>{vi ? 'Hai điện tích cùng dấu' : 'Like charges'}</Btn>
      </div>
      <Frame w={500} h={280} svgRef={drag.ref} onPointerMove={drag.move} onPointerUp={drag.end}>
        <defs><marker id="fa" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 z" className="fill-slate-600" /></marker></defs>
        {arrows}
        {q.map((p, i) => <g key={i} className="cursor-grab" onPointerDown={drag.start(i)}><circle cx={p.x} cy={p.y} r={13} className={p.c > 0 ? 'fill-rose-500' : 'fill-blue-600'} /><text x={p.x} y={p.y + 5} textAnchor="middle" className="pointer-events-none fill-white text-[15px] font-bold">{p.c > 0 ? '+' : '−'}</text></g>)}
      </Frame>
      <Note>{vi ? 'Kéo các điện tích để xem điện trường thay đổi. Đường sức đi ra từ điện tích dương và đi vào điện tích âm; độ đậm của mũi tên cho biết cường độ E = kq/r².' : 'Field lines leave + and enter − charges.'}</Note>
    </div>
  );
};

/* ============================== velocity-time graph ============================== */
export const MotionGraphFig: React.FC<FigProps> = ({ vi }) => {
  const [v0, setV0] = useState(2);
  const [a, setA] = useState(1.5);
  const [t, setT] = useState(4);
  const W = 260, H = 200, tmax = 8;
  const vmax = 16;
  const X = (tt: number) => 30 + (tt / tmax) * (W - 40), Yv = (v: number) => H / 2 - (v / vmax) * (H / 2 - 10);
  const s = v0 * t + 0.5 * a * t * t;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4">
        <Slider label="v₀" value={v0} min={-5} max={8} step={0.5} unit=" m/s" onChange={setV0} />
        <Slider label="a" value={a} min={-3} max={3} step={0.25} unit=" m/s²" onChange={setA} />
        <Slider label="t" value={t} min={0} max={tmax} step={0.1} unit=" s" onChange={setT} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Frame w={W} h={H}>
          <line x1={30} x2={W} y1={H / 2} y2={H / 2} className="stroke-slate-400" /><line x1={30} x2={30} y1={0} y2={H} className="stroke-slate-400" />
          <polygon points={`${X(0)},${Yv(0)} ${X(0)},${Yv(v0)} ${X(t)},${Yv(v0 + a * t)} ${X(t)},${Yv(0)}`} className="fill-blue-200/70" />
          <line x1={X(0)} y1={Yv(v0)} x2={X(tmax)} y2={Yv(v0 + a * tmax)} className="stroke-blue-600" strokeWidth={2} />
          <text x={34} y={12} className="fill-slate-500 text-[10px]">v (m/s)</text><text x={W - 22} y={H / 2 - 4} className="fill-slate-500 text-[10px]">t</text>
        </Frame>
        <Frame w={W} h={H}>
          <line x1={30} x2={W} y1={H / 2} y2={H / 2} className="stroke-slate-400" /><line x1={30} x2={30} y1={0} y2={H} className="stroke-slate-400" />
          <polyline className="fill-none stroke-emerald-600" strokeWidth={2} points={Array.from({ length: 81 }, (_, k) => { const tt = (k / 80) * tmax; const x = v0 * tt + 0.5 * a * tt * tt; return `${X(tt)},${H / 2 - (x / 80) * (H / 2 - 10)}`; }).join(' ')} />
          <circle cx={X(t)} cy={H / 2 - (s / 80) * (H / 2 - 10)} r={5} className="fill-rose-600" />
          <text x={34} y={12} className="fill-slate-500 text-[10px]">x (m)</text>
        </Frame>
      </div>
      <p className="font-mono text-sm text-slate-800">v = v₀ + at = {(v0 + a * t).toFixed(2)} m/s · x = v₀t + ½at² = {s.toFixed(2)} m</p>
      <Note>{vi ? 'Quãng đường (độ dịch chuyển) bằng diện tích phần tô xanh dưới đồ thị vận tốc. Độ dốc của đồ thị v–t là gia tốc, độ dốc của đồ thị x–t là vận tốc.' : 'Displacement equals the area under the v–t graph.'}</Note>
    </div>
  );
};

