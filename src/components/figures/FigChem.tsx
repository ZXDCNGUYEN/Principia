import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Note, Seg, Slider, TextInput, str, type FigProps } from './common';

/* ============================== element data (Z = 1..36) ============================== */
const SYM = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr'];
const NAME_VI = ['Hiđro', 'Heli', 'Liti', 'Beri', 'Bo', 'Cacbon', 'Nitơ', 'Oxi', 'Flo', 'Neon', 'Natri', 'Magie', 'Nhôm', 'Silic', 'Photpho', 'Lưu huỳnh', 'Clo', 'Agon', 'Kali', 'Canxi', 'Scanđi', 'Titan', 'Vanađi', 'Crom', 'Mangan', 'Sắt', 'Coban', 'Niken', 'Đồng', 'Kẽm', 'Gali', 'Gemani', 'Asen', 'Selen', 'Brom', 'Kripton'];
const NAME_EN = ['Hydrogen', 'Helium', 'Lithium', 'Beryllium', 'Boron', 'Carbon', 'Nitrogen', 'Oxygen', 'Fluorine', 'Neon', 'Sodium', 'Magnesium', 'Aluminium', 'Silicon', 'Phosphorus', 'Sulfur', 'Chlorine', 'Argon', 'Potassium', 'Calcium', 'Scandium', 'Titanium', 'Vanadium', 'Chromium', 'Manganese', 'Iron', 'Cobalt', 'Nickel', 'Copper', 'Zinc', 'Gallium', 'Germanium', 'Arsenic', 'Selenium', 'Bromine', 'Krypton'];
const EN: Array<number | null> = [2.2, null, 0.98, 1.57, 2.04, 2.55, 3.04, 3.44, 3.98, null, 0.93, 1.31, 1.61, 1.9, 2.19, 2.58, 3.16, null, 0.82, 1.0, 1.36, 1.54, 1.63, 1.66, 1.55, 1.83, 1.88, 1.91, 1.9, 1.65, 1.81, 2.01, 2.18, 2.55, 2.96, 3.0];
const IE1 = [1312, 2372, 520, 900, 801, 1086, 1402, 1314, 1681, 2081, 496, 738, 578, 787, 1012, 1000, 1251, 1521, 419, 590, 633, 659, 651, 653, 717, 763, 760, 737, 746, 906, 579, 762, 947, 941, 1140, 1351];
const RADIUS = [25, 31, 145, 105, 85, 70, 65, 60, 50, 38, 180, 150, 125, 110, 100, 100, 100, 71, 220, 180, 160, 140, 135, 140, 140, 140, 135, 135, 135, 135, 130, 125, 115, 115, 115, 88];

const ORDER: Array<[number, string, number]> = [[1, 's', 2], [2, 's', 2], [2, 'p', 6], [3, 's', 2], [3, 'p', 6], [4, 's', 2], [3, 'd', 10], [4, 'p', 6]];
function configOf(Z: number) {
  const sub: Array<[number, string, number]> = [];
  let left = Z;
  for (const [n, l, cap] of ORDER) { if (left <= 0) break; const k = Math.min(cap, left); sub.push([n, l, k]); left -= k; }
  if (Z === 24 || Z === 29) { const s4 = sub.find((x) => x[0] === 4 && x[1] === 's')!; const d3 = sub.find((x) => x[0] === 3 && x[1] === 'd')!; s4[2] = 1; d3[2] += 1; }
  const sorted = [...sub].sort((a, b) => a[0] - b[0] || 'spd'.indexOf(a[1]) - 'spd'.indexOf(b[1]));
  const shells = [0, 0, 0, 0]; for (const [n, , k] of sub) shells[n - 1] += k;
  return { sub: sorted, shells: shells.filter((x, i) => x > 0 || i === 0) };
}
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n: number) => String(n).split('').map((d) => SUP[+d]).join('');
function positionOf(Z: number) {
  const period = Z <= 2 ? 1 : Z <= 10 ? 2 : Z <= 18 ? 3 : 4;
  const start = [0, 1, 3, 11, 19][period];
  const k = Z - start; // 0-based index in period
  let group: number;
  if (period === 1) group = Z === 1 ? 1 : 18;
  else if (period <= 3) group = k < 2 ? k + 1 : k + 11;
  else group = k + 1;
  return { period, group };
}

/* ============================== atom / Bohr model ============================== */
export const AtomFig: React.FC<FigProps> = ({ vi, args }) => {
  const [Z, setZ] = useState(Math.round(typeof args.z === 'number' ? args.z : 11));
  const [t, setT] = useState(0);
  useEffect(() => { let raf = 0; const loop = () => { setT((x) => x + 0.01); raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf); }, []);
  const { sub, shells } = configOf(Z);
  const pos = positionOf(Z);
  const valence = shells[shells.length - 1];
  return (
    <div className="space-y-3">
      <Slider label={vi ? 'Số hiệu nguyên tử Z' : 'Atomic number Z'} value={Z} min={1} max={36} onChange={setZ} />
      <div className="grid gap-3 sm:grid-cols-[300px_1fr]">
        <svg viewBox="0 0 300 300" className="w-full rounded-xl border border-slate-200 bg-white">
          {shells.map((cnt, s) => {
            const R = 40 + s * 28;
            return (
              <g key={s}>
                <circle cx={150} cy={150} r={R} className="fill-none stroke-slate-300" />
                {Array.from({ length: cnt }, (_, j) => { const a = (2 * Math.PI * j) / cnt + t * (1.2 / (s + 1)); return <circle key={j} cx={150 + R * Math.cos(a)} cy={150 + R * Math.sin(a)} r={4.5} className={s === shells.length - 1 ? 'fill-amber-500' : 'fill-blue-600'} />; })}
              </g>
            );
          })}
          <circle cx={150} cy={150} r={22} className="fill-rose-500" />
          <text x={150} y={155} textAnchor="middle" className="fill-white text-[14px] font-bold">{SYM[Z - 1]}</text>
        </svg>
        <div className="space-y-2 text-sm text-slate-800">
          <p className="text-lg font-semibold">{SYM[Z - 1]} · {vi ? NAME_VI[Z - 1] : NAME_EN[Z - 1]}</p>
          <p>{vi ? 'Cấu hình electron' : 'Configuration'}: <span className="font-mono">{sub.map(([n, l, k]) => `${n}${l}${sup(k)}`).join(' ')}</span></p>
          <p>{vi ? 'Số electron mỗi lớp' : 'Electrons per shell'}: <span className="font-mono">{shells.join(', ')}</span></p>
          <p>{vi ? 'Chu kỳ' : 'Period'} {pos.period} · {vi ? 'Nhóm' : 'Group'} {pos.group}{pos.group <= 2 || pos.group >= 13 ? ` (${vi ? 'nhóm' : 'group'} ${['IA', 'IIA'][pos.group - 1] ?? ['IIIA', 'IVA', 'VA', 'VIA', 'VIIA', 'VIIIA'][pos.group - 13]})` : vi ? ' (kim loại chuyển tiếp)' : ' (transition metal)'}</p>
          <p>{vi ? 'Electron lớp ngoài cùng' : 'Valence electrons'}: {valence}</p>
          {(Z === 24 || Z === 29) && <p className="text-amber-700">{vi ? 'Ngoại lệ: phân lớp d bán bão hòa hoặc bão hòa bền hơn, nên một electron 4s chuyển sang 3d.' : 'Exception: half/fully filled d is more stable.'}</p>}
          <Note>{vi ? 'Electron điền theo thứ tự năng lượng 1s 2s 2p 3s 3p 4s 3d 4p. Electron lớp ngoài cùng (màu cam) quyết định tính chất hóa học và vị trí trong bảng tuần hoàn.' : 'Electrons fill in order of energy; valence electrons (orange) set chemistry.'}</Note>
        </div>
      </div>
    </div>
  );
};

/* ============================== periodic trends ============================== */
export const TrendFig: React.FC<FigProps> = ({ vi, args }) => {
  const [prop, setProp] = useState(str(args.prop, 'en'));
  const [hover, setHover] = useState<number | null>(null);
  const data = prop === 'en' ? EN : prop === 'ie' ? IE1 : RADIUS;
  const max = Math.max(...data.map((v) => v ?? 0));
  const unit = prop === 'en' ? '' : prop === 'ie' ? ' kJ/mol' : ' pm';
  const W = 560, H = 230, bw = (W - 20) / 36;
  const periodColor = (Z: number) => (Z <= 2 ? 'fill-slate-400' : Z <= 10 ? 'fill-blue-500' : Z <= 18 ? 'fill-emerald-500' : 'fill-amber-500');
  const h = hover ?? 9;
  return (
    <div className="space-y-3">
      <Seg value={prop} onChange={setProp} options={[['en', vi ? 'Độ âm điện' : 'Electronegativity'], ['ie', vi ? 'Năng lượng ion hóa I₁' : 'First ionization energy'], ['r', vi ? 'Bán kính nguyên tử' : 'Atomic radius']]} />
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl border border-slate-200 bg-white" onPointerLeave={() => setHover(null)}>
        {data.map((v, i) => {
          const hh = v === null ? 0 : (v / max) * (H - 50);
          return (
            <g key={i} onPointerEnter={() => setHover(i + 1)}>
              <rect x={10 + i * bw} y={0} width={bw} height={H} fill="transparent" />
              <rect x={11 + i * bw} y={H - 25 - hh} width={bw - 2} height={hh} rx={2} className={`${periodColor(i + 1)} ${hover === i + 1 ? 'opacity-100' : 'opacity-80'}`} />
              <text x={10 + i * bw + bw / 2} y={H - 12} textAnchor="middle" className="fill-slate-500 text-[8px]">{SYM[i]}</text>
            </g>
          );
        })}
      </svg>
      <p className="text-sm text-slate-800"><span className="font-semibold">{SYM[h - 1]} ({vi ? NAME_VI[h - 1] : NAME_EN[h - 1]})</span>: {data[h - 1] ?? (vi ? 'không xác định (khí hiếm)' : 'n/a')}{data[h - 1] !== null ? unit : ''}</p>
      <Note>{prop === 'en'
        ? vi ? 'Trong một chu kỳ (cùng màu), độ âm điện tăng từ trái sang phải; trong một nhóm giảm dần từ trên xuống. Flo có độ âm điện lớn nhất.' : 'Electronegativity rises across a period and falls down a group.'
        : prop === 'ie' ? vi ? 'Năng lượng ion hóa thứ nhất tăng dần trong chu kỳ và đạt đỉnh ở khí hiếm. Chú ý chỗ giảm nhẹ ở Be→B và N→O do cấu hình phân lớp.' : 'IE₁ rises across a period, peaking at noble gases; note dips at B and O.'
          : vi ? 'Bán kính nguyên tử giảm dần trong một chu kỳ (điện tích hạt nhân tăng, kéo electron mạnh hơn) và tăng mạnh khi sang chu kỳ mới (thêm một lớp electron).' : 'Radius shrinks across a period and jumps at each new period.'}</Note>
    </div>
  );
};

/* ============================== titration curve ============================== */
function pHof(Ca: number, Va: number, Ka: number, Cb: number, Vb: number) {
  const V = (Va + Vb) / 1000, nA = (Ca * Va) / 1000, nB = (Cb * Vb) / 1000;
  const A = nA / V, Na = nB / V, Kw = 1e-14;
  let lo = -1, hi = 15;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2, H = Math.pow(10, -mid);
    const f = H + Na - Kw / H - (A * Ka) / (Ka + H);
    if (f > 0) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}
export const TitrationFig: React.FC<FigProps> = ({ vi }) => {
  const [pKa, setPKa] = useState(4.76);
  const [strong, setStrong] = useState(false);
  const [Ca, setCa] = useState(0.1);
  const [Vb, setVb] = useState(12.5);
  const Va = 25, Cb = 0.1, Vmax = 50;
  const Ka = strong ? 1e8 : Math.pow(10, -pKa);
  const Veq = (Ca * Va) / Cb;
  const W = 520, H = 260;
  const X = (v: number) => 40 + (v / Vmax) * (W - 60), Y = (p: number) => H - 25 - (p / 14) * (H - 40);
  const curve = useMemo(() => Array.from({ length: 251 }, (_, k) => { const v = (k / 250) * Vmax; return `${X(v)},${Y(pHof(Ca, Va, Ka, Cb, v))}`; }).join(' '), [Ca, Ka]);
  const pH = pHof(Ca, Va, Ka, Cb, Vb);
  const color = pH < 8.2 ? '#e0f2fe' : pH > 10 ? '#db2777' : '#f9a8d4';
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4">
        <Seg value={strong ? 'strong' : 'weak'} onChange={(v) => setStrong(v === 'strong')} options={[['weak', vi ? 'Axit yếu (CH₃COOH)' : 'Weak acid'], ['strong', vi ? 'Axit mạnh (HCl)' : 'Strong acid']]} />
        {!strong && <Slider label="pKa" value={pKa} min={2} max={10} step={0.01} onChange={setPKa} />}
        <Slider label={vi ? 'Nồng độ axit' : 'Acid conc.'} value={Ca} min={0.02} max={0.2} step={0.01} unit=" M" onChange={setCa} />
        <Slider label={vi ? 'V NaOH 0,1M đã thêm' : 'NaOH added'} value={Vb} min={0} max={Vmax} step={0.1} unit=" mL" onChange={setVb} />
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_90px]">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl border border-slate-200 bg-white">
          <rect x={40} y={Y(10)} width={W - 60} height={Y(8.2) - Y(10)} className="fill-pink-100/70" />
          <text x={W - 24} y={Y(9.1) + 3} textAnchor="end" className="fill-pink-600 text-[9px]">phenolphtalein</text>
          {[0, 2, 4, 6, 7, 8, 10, 12, 14].map((p) => <g key={p}><line x1={40} x2={W - 20} y1={Y(p)} y2={Y(p)} className={p === 7 ? 'stroke-slate-300' : 'stroke-slate-100'} /><text x={34} y={Y(p) + 3} textAnchor="end" className="fill-slate-400 text-[9px]">{p}</text></g>)}
          {[0, 10, 20, 30, 40, 50].map((v) => <text key={v} x={X(v)} y={H - 10} textAnchor="middle" className="fill-slate-400 text-[9px]">{v}</text>)}
          <line x1={X(Veq)} x2={X(Veq)} y1={10} y2={H - 25} className="stroke-rose-300" strokeDasharray="4 3" />
          {!strong && <circle cx={X(Veq / 2)} cy={Y(pHof(Ca, Va, Ka, Cb, Veq / 2))} r={4} className="fill-emerald-600" />}
          <polyline points={curve} className="fill-none stroke-blue-600" strokeWidth={2} />
          <circle cx={X(Vb)} cy={Y(pH)} r={6} className="fill-rose-600" />
        </svg>
        <svg viewBox="0 0 90 200" className="w-full">
          <path d="M15,40 L15,185 Q15,195 25,195 L65,195 Q75,195 75,185 L75,40" className="fill-none stroke-slate-500" strokeWidth={2} />
          <rect x={17} y={195 - Math.min(150, 60 + Vb * 1.6)} width={56} height={Math.min(150, 60 + Vb * 1.6) - 2} fill={color} className="stroke-none" />
          <text x={45} y={25} textAnchor="middle" className="fill-slate-700 text-[12px] font-semibold">pH {pH.toFixed(2)}</text>
        </svg>
      </div>
      <p className="font-mono text-sm text-slate-800">V<sub>tđ</sub> = {Veq.toFixed(1)} mL · pH {vi ? 'tại điểm tương đương' : 'at equivalence'} = {pHof(Ca, Va, Ka, Cb, Veq).toFixed(2)}{!strong ? ` · pH ${vi ? 'tại nửa tương đương' : 'at half-equivalence'} = pKa = ${pKa.toFixed(2)}` : ''}</p>
      <Note>{vi ? 'Chuẩn độ 25 mL axit bằng NaOH 0,1 M. Gần điểm tương đương pH tăng vọt. Với axit yếu, điểm tương đương có pH > 7 (muối bị thủy phân) và tại nửa điểm tương đương pH = pKa (dung dịch đệm). Dung dịch chuyển hồng khi pH vượt 8,2.' : 'pH jumps near equivalence; for a weak acid pH = pKa at half-equivalence.'}</Note>
    </div>
  );
};

/* ============================== reaction kinetics ============================== */
export const KineticsFig: React.FC<FigProps> = ({ vi }) => {
  const [order, setOrder] = useState('1');
  const [k, setK] = useState(0.3);
  const [A0, setA0] = useState(1);
  const tmax = 10, W = 270, H = 200;
  const A = (t: number) => order === '0' ? Math.max(0, A0 - k * 0.1 * t) : order === '1' ? A0 * Math.exp(-k * t) : 1 / (1 / A0 + k * t);
  const lin = (t: number) => order === '0' ? A(t) : order === '1' ? Math.log(Math.max(1e-6, A(t))) : 1 / A(t);
  const half = order === '0' ? A0 / (2 * k * 0.1) : order === '1' ? Math.LN2 / k : 1 / (k * A0);
  const pts = (f: (t: number) => number, lo: number, hi: number) => Array.from({ length: 101 }, (_, i) => { const t = (i / 100) * tmax; return `${30 + (t / tmax) * (W - 40)},${H - 20 - ((f(t) - lo) / (hi - lo || 1)) * (H - 40)}`; }).join(' ');
  const linVals = Array.from({ length: 101 }, (_, i) => lin((i / 100) * tmax));
  const lo = Math.min(...linVals), hi = Math.max(...linVals);
  const linLabel = order === '0' ? '[A]' : order === '1' ? 'ln[A]' : '1/[A]';
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4">
        <Seg value={order} onChange={setOrder} options={[['0', vi ? 'Bậc 0' : 'Zero order'], ['1', vi ? 'Bậc 1' : 'First order'], ['2', vi ? 'Bậc 2' : 'Second order']]} />
        <Slider label={vi ? 'Hằng số tốc độ k' : 'Rate constant k'} value={k} min={0.05} max={1.5} step={0.05} onChange={setK} />
        <Slider label="[A]₀" value={A0} min={0.2} max={2} step={0.1} unit=" M" onChange={setA0} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl border border-slate-200 bg-white">
          <line x1={30} x2={W - 10} y1={H - 20} y2={H - 20} className="stroke-slate-400" /><line x1={30} x2={30} y1={10} y2={H - 20} className="stroke-slate-400" />
          <polyline points={pts(A, 0, 2)} className="fill-none stroke-blue-600" strokeWidth={2} />
          {half < tmax && <line x1={30 + (half / tmax) * (W - 40)} x2={30 + (half / tmax) * (W - 40)} y1={10} y2={H - 20} className="stroke-rose-400" strokeDasharray="4 3" />}
          <text x={34} y={18} className="fill-slate-500 text-[10px]">[A] (M)</text><text x={W - 14} y={H - 24} textAnchor="end" className="fill-slate-500 text-[10px]">t</text>
        </svg>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl border border-slate-200 bg-white">
          <line x1={30} x2={W - 10} y1={H - 20} y2={H - 20} className="stroke-slate-400" /><line x1={30} x2={30} y1={10} y2={H - 20} className="stroke-slate-400" />
          <polyline points={pts(lin, lo, hi)} className="fill-none stroke-emerald-600" strokeWidth={2} />
          <text x={34} y={18} className="fill-slate-500 text-[10px]">{linLabel}</text>
        </svg>
      </div>
      <p className="font-mono text-sm text-slate-800">t<sub>½</sub> = {half.toFixed(2)} · {order === '0' ? 'v = k' : order === '1' ? 'v = k[A]' : 'v = k[A]²'}</p>
      <Note>{vi ? `Đồ thị bên phải là đường thẳng khi vẽ ${linLabel} theo t, đó là cách xác định bậc phản ứng từ số liệu thực nghiệm. Với bậc 1, chu kỳ bán hủy không phụ thuộc nồng độ đầu.` : `Plotting ${linLabel} vs t gives a straight line for this order.`}</Note>
    </div>
  );
};

/* ============================== chemical equilibrium ============================== */
export const EquilibriumFig: React.FC<FigProps> = ({ vi }) => {
  const [K, setK] = useState(4);
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [c, setC] = useState(0);
  let lo = -c, hi = Math.min(a, b);
  const f = (x: number) => K * (a - x) * (b - x) - (c + x);
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
  const x = (lo + hi) / 2;
  const eq = [a - x, b - x, c + x];
  const Q = a * b > 0 ? c / (a * b) : Infinity;
  const bars: Array<[string, number, number, string]> = [['A', a, eq[0], 'fill-blue-500'], ['B', b, eq[1], 'fill-emerald-500'], ['C', c, eq[2], 'fill-amber-500']];
  const max = Math.max(2, ...bars.map((r) => Math.max(r[1], r[2])));
  return (
    <div className="space-y-3">
      <p className="font-mono text-sm text-slate-800">A + B ⇌ C · K<sub>c</sub> = [C] / ([A][B])</p>
      <div className="flex flex-wrap gap-4">
        <Slider label="Kc" value={K} min={0.1} max={50} step={0.1} onChange={setK} />
        <Slider label={vi ? '[A] ban đầu' : '[A]₀'} value={a} min={0} max={2} step={0.05} onChange={setA} />
        <Slider label={vi ? '[B] ban đầu' : '[B]₀'} value={b} min={0} max={2} step={0.05} onChange={setB} />
        <Slider label={vi ? '[C] ban đầu' : '[C]₀'} value={c} min={0} max={2} step={0.05} onChange={setC} />
      </div>
      <svg viewBox="0 0 420 200" className="w-full rounded-xl border border-slate-200 bg-white">
        {bars.map(([n, v0, v1, cls], i) => (
          <g key={n}>
            <rect x={40 + i * 130} y={170 - (v0 / max) * 150} width={40} height={(v0 / max) * 150} className={`${cls} opacity-35`} />
            <rect x={84 + i * 130} y={170 - (v1 / max) * 150} width={40} height={(v1 / max) * 150} className={cls} />
            <text x={82 + i * 130} y={188} textAnchor="middle" className="fill-slate-700 text-[12px] font-semibold">{n}</text>
            <text x={104 + i * 130} y={165 - (v1 / max) * 150} textAnchor="middle" className="fill-slate-700 text-[10px]">{v1.toFixed(2)}</text>
          </g>
        ))}
      </svg>
      <p className="text-sm text-slate-800">Q = {Number.isFinite(Q) ? Q.toFixed(2) : '∞'} {Q < K ? `< K → ${vi ? 'phản ứng chuyển dịch theo chiều thuận (tạo thêm C)' : 'shifts forward'}` : Q > K ? `> K → ${vi ? 'chuyển dịch theo chiều nghịch' : 'shifts backward'}` : `= K → ${vi ? 'đã cân bằng' : 'at equilibrium'}`}</p>
      <Note>{vi ? 'Cột nhạt là nồng độ ban đầu, cột đậm là nồng độ khi cân bằng. Thêm A hoặc B thì cân bằng chuyển sang phải, thêm C thì chuyển sang trái, đúng nguyên lý Le Chatelier.' : "Faded = initial, solid = equilibrium. Le Chatelier's principle in action."}</Note>
    </div>
  );
};

/* ============================== VSEPR ============================== */
type V3 = [number, number, number];
const GEOM: Record<number, V3[]> = {
  2: [[1, 0, 0], [-1, 0, 0]],
  3: [[1, 0, 0], [-0.5, 0.866, 0], [-0.5, -0.866, 0]],
  4: [[0, 1, 0], [0.943, -0.333, 0], [-0.471, -0.333, 0.816], [-0.471, -0.333, -0.816]],
  5: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-0.5, 0, 0.866], [-0.5, 0, -0.866]],
  6: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]],
};
const SHAPES: Array<{ b: number; l: number; vi: string; en: string; angle: string; ex: string }> = [
  { b: 2, l: 0, vi: 'Thẳng', en: 'Linear', angle: '180°', ex: 'CO₂, BeCl₂' },
  { b: 3, l: 0, vi: 'Tam giác phẳng', en: 'Trigonal planar', angle: '120°', ex: 'BF₃, SO₃' },
  { b: 2, l: 1, vi: 'Chữ V (gấp khúc)', en: 'Bent', angle: '≈117°', ex: 'SO₂, O₃' },
  { b: 4, l: 0, vi: 'Tứ diện', en: 'Tetrahedral', angle: '109,5°', ex: 'CH₄, NH₄⁺' },
  { b: 3, l: 1, vi: 'Chóp tam giác', en: 'Trigonal pyramidal', angle: '≈107°', ex: 'NH₃, PCl₃' },
  { b: 2, l: 2, vi: 'Chữ V', en: 'Bent', angle: '≈104,5°', ex: 'H₂O, H₂S' },
  { b: 5, l: 0, vi: 'Lưỡng chóp tam giác', en: 'Trigonal bipyramidal', angle: '90°, 120°', ex: 'PCl₅' },
  { b: 4, l: 1, vi: 'Cái bập bênh', en: 'Seesaw', angle: '<90°, <120°', ex: 'SF₄' },
  { b: 3, l: 2, vi: 'Chữ T', en: 'T-shaped', angle: '<90°', ex: 'ClF₃' },
  { b: 2, l: 3, vi: 'Thẳng', en: 'Linear', angle: '180°', ex: 'XeF₂, I₃⁻' },
  { b: 6, l: 0, vi: 'Bát diện', en: 'Octahedral', angle: '90°', ex: 'SF₆' },
  { b: 5, l: 1, vi: 'Chóp vuông', en: 'Square pyramidal', angle: '<90°', ex: 'BrF₅' },
  { b: 4, l: 2, vi: 'Vuông phẳng', en: 'Square planar', angle: '90°', ex: 'XeF₄' },
];
function lonePositions(total: number, l: number): number[] {
  if (total === 5) return [2, 3, 4].slice(0, l); // equatorial first
  if (total === 6) return [0, 1].slice(0, l); // trans pair
  return Array.from({ length: l }, (_, i) => i);
}
export const VseprFig: React.FC<FigProps> = ({ vi }) => {
  const [idx, setIdx] = useState(3);
  const [rot, setRot] = useState(0.6);
  const raf = useRef(0);
  useEffect(() => { const loop = () => { setRot((r) => r + 0.01); raf.current = requestAnimationFrame(loop); }; raf.current = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf.current); }, []);
  const s = SHAPES[idx];
  const total = s.b + s.l;
  const dirs = GEOM[total];
  const lone = new Set(lonePositions(total, s.l));
  const proj = ([x, y, z]: V3) => { const c = Math.cos(rot), sn = Math.sin(rot); const X = x * c + z * sn, Z = -x * sn + z * c; const ct = Math.cos(0.35), st = Math.sin(0.35); const Y = y * ct - Z * st, Z2 = y * st + Z * ct; return [150 + X * 95, 140 - Y * 95, Z2] as const; };
  const items = dirs.map((d, i) => ({ i, p: proj(d), lone: lone.has(i) })).sort((a, b) => a.p[2] - b.p[2]);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {SHAPES.map((sh, i) => <button key={i} type="button" onClick={() => setIdx(i)} className={`rounded-lg border px-2 py-1 text-xs ${i === idx ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-700'}`}>AX{sh.b > 1 ? <sub>{sh.b}</sub> : null}{sh.l ? <>E{sh.l > 1 ? <sub>{sh.l}</sub> : null}</> : null}</button>)}
      </div>
      <div className="grid gap-3 sm:grid-cols-[300px_1fr]">
        <svg viewBox="0 0 300 280" className="w-full rounded-xl border border-slate-200 bg-white">
          {items.filter((it) => it.p[2] < 0).map((it) => <Domain key={it.i} it={it} />)}
          <circle cx={150} cy={140} r={20} className="fill-slate-700" /><text x={150} y={145} textAnchor="middle" className="fill-white text-[13px] font-bold">A</text>
          {items.filter((it) => it.p[2] >= 0).map((it) => <Domain key={it.i} it={it} />)}
        </svg>
        <div className="space-y-2 text-sm text-slate-800">
          <p className="text-lg font-semibold">{vi ? s.vi : s.en}</p>
          <p>{vi ? 'Cặp liên kết' : 'Bonding pairs'}: {s.b} · {vi ? 'Cặp không liên kết' : 'Lone pairs'}: {s.l}</p>
          <p>{vi ? 'Góc liên kết' : 'Bond angle'}: {s.angle}</p>
          <p>{vi ? 'Ví dụ' : 'Examples'}: {s.ex}</p>
          <Note>{vi ? 'Thuyết VSEPR: các cặp electron quanh nguyên tử trung tâm đẩy nhau ra xa nhất có thể. Cặp không liên kết (bóng tím) chiếm nhiều chỗ hơn nên ép góc liên kết nhỏ lại.' : 'Electron domains repel; lone pairs (purple) squeeze bond angles.'}</Note>
        </div>
      </div>
    </div>
  );
};
const Domain: React.FC<{ it: { p: readonly [number, number, number]; lone: boolean } }> = ({ it }) => {
  const [x, y, z] = it.p;
  const sc = 1 + z * 0.15;
  if (it.lone) {
    const mx = 150 + (x - 150) * 0.55, my = 140 + (y - 140) * 0.55;
    return <ellipse cx={mx} cy={my} rx={22 * sc} ry={14 * sc} transform={`rotate(${(Math.atan2(y - 140, x - 150) * 180) / Math.PI} ${mx} ${my})`} className="fill-violet-400/40 stroke-violet-500" />;
  }
  return <g><line x1={150} y1={140} x2={x} y2={y} className="stroke-slate-500" strokeWidth={5} /><circle cx={x} cy={y} r={15 * sc} className="fill-emerald-500 stroke-emerald-700" /><text x={x} y={y + 4} textAnchor="middle" className="fill-white text-[11px] font-bold">X</text></g>;
};

/* ============================== equation balancer ============================== */
function parseFormula(f: string): Record<string, number> {
  const s = f.replace(/[₀-₉]/g, (d) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(d))).replace(/\s+/g, '');
  let i = 0;
  const group = (): Record<string, number> => {
    const out: Record<string, number> = {};
    while (i < s.length && s[i] !== ')') {
      let part: Record<string, number>;
      if (s[i] === '(') { i++; part = group(); i++; }
      else { const m = /^[A-Z][a-z]?/.exec(s.slice(i)); if (!m) throw new Error(f); i += m[0].length; part = { [m[0]]: 1 }; }
      const n = /^\d+/.exec(s.slice(i)); const k = n ? Number(n[0]) : 1; if (n) i += n[0].length;
      for (const [e, c] of Object.entries(part)) out[e] = (out[e] ?? 0) + c * k;
    }
    return out;
  };
  return group();
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
function balance(eqn: string): { lhs: string[]; rhs: string[]; coef: number[] } | null {
  const [L, R] = eqn.split(/=|→|->|⟶/);
  if (!L || !R) return null;
  const lhs = L.split('+').map((x) => x.trim()).filter(Boolean), rhs = R.split('+').map((x) => x.trim()).filter(Boolean);
  const species = [...lhs, ...rhs].map(parseFormula);
  const elems = [...new Set(species.flatMap((s) => Object.keys(s)))];
  const n = species.length;
  // Fractions as [num, den].
  const M = elems.map((e) => species.map((s, j) => [(s[e] ?? 0) * (j < lhs.length ? 1 : -1), 1] as [number, number]));
  const red = (x: [number, number]): [number, number] => { const g = gcd(x[0], x[1]) || 1; const sgn = x[1] < 0 ? -1 : 1; return [(sgn * x[0]) / g, (sgn * x[1]) / g]; };
  const sub = (a: [number, number], b: [number, number]) => red([a[0] * b[1] - b[0] * a[1], a[1] * b[1]]);
  const mul = (a: [number, number], b: [number, number]) => red([a[0] * b[0], a[1] * b[1]]);
  const div = (a: [number, number], b: [number, number]) => red([a[0] * b[1], a[1] * b[0]]);
  const pivots: number[] = [];
  let r = 0;
  for (let c = 0; c < n && r < M.length; c++) {
    const p = M.findIndex((row, i) => i >= r && row[c][0] !== 0);
    if (p < 0) continue;
    [M[r], M[p]] = [M[p], M[r]];
    const pv = M[r][c];
    M[r] = M[r].map((x) => div(x, pv));
    for (let i = 0; i < M.length; i++) if (i !== r && M[i][c][0] !== 0) { const f = M[i][c]; M[i] = M[i].map((x, j) => sub(x, mul(f, M[r][j]))); }
    pivots.push(c); r++;
  }
  const free = Array.from({ length: n }, (_, i) => i).filter((c) => !pivots.includes(c));
  if (free.length !== 1) return null;
  const fc = free[0];
  const sol: Array<[number, number]> = Array.from({ length: n }, () => [0, 1]);
  sol[fc] = [1, 1];
  pivots.forEach((c, i) => { sol[c] = red([-M[i][fc][0], M[i][fc][1]]); });
  const lcm = sol.reduce((acc, [, d]) => (acc * d) / gcd(acc, d), 1);
  let coef = sol.map(([a, d]) => (a * lcm) / d);
  if (coef.some((x) => x <= 0)) { coef = coef.map((x) => -x); if (coef.some((x) => x <= 0)) return null; }
  const g = coef.reduce((a, b) => gcd(a, b));
  return { lhs, rhs, coef: coef.map((x) => x / g) };
}
export const BalanceFig: React.FC<FigProps> = ({ vi, args }) => {
  const [eq, setEq] = useState(str(args.eq, 'Fe + O2 -> Fe2O3'));
  const res = useMemo(() => { try { return balance(eq); } catch { return null; } }, [eq]);
  const examples = ['C3H8 + O2 -> CO2 + H2O', 'KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O', 'Al + H2SO4 -> Al2(SO4)3 + H2', 'Cu + HNO3 -> Cu(NO3)2 + NO + H2O', 'C6H12O6 + O2 -> CO2 + H2O'];
  const fmt = (s: string) => s.replace(/(\d+)/g, (d) => d.split('').map((x) => '₀₁₂₃₄₅₆₇₈₉'[+x]).join(''));
  const show = (c: number, s: string) => `${c === 1 ? '' : c}${fmt(s)}`;
  return (
    <div className="space-y-3">
      <TextInput label={vi ? 'Phương trình' : 'Equation'} value={eq} onChange={setEq} />
      <div className="flex flex-wrap gap-1.5">{examples.map((e) => <button key={e} type="button" onClick={() => setEq(e)} className="rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-[11px] text-slate-700 hover:bg-slate-50">{fmt(e)}</button>)}</div>
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-center font-mono text-lg text-slate-950">
        {res ? <>{res.lhs.map((s, i) => show(res.coef[i], s)).join(' + ')} → {res.rhs.map((s, i) => show(res.coef[res.lhs.length + i], s)).join(' + ')}</> : <span className="text-sm text-rose-600">{vi ? 'Không cân bằng được. Kiểm tra lại công thức (viết hoa đúng chữ cái đầu, dùng -> giữa hai vế).' : 'Cannot balance. Check formulas.'}</span>}
      </div>
      <Note>{vi ? 'Cân bằng nghĩa là số nguyên tử mỗi nguyên tố ở hai vế bằng nhau. Máy lập một hệ phương trình tuyến tính (mỗi nguyên tố một phương trình) và giải bằng khử Gauss để tìm bộ hệ số nguyên nhỏ nhất.' : 'Each element gives one linear equation; Gaussian elimination finds the smallest integer coefficients.'}</Note>
    </div>
  );
};

/* ============================== galvanic cell ============================== */
const HALF: Array<{ ion: string; metal: string; n: number; E: number }> = [
  { ion: 'Li⁺', metal: 'Li', n: 1, E: -3.04 }, { ion: 'K⁺', metal: 'K', n: 1, E: -2.93 }, { ion: 'Na⁺', metal: 'Na', n: 1, E: -2.71 },
  { ion: 'Mg²⁺', metal: 'Mg', n: 2, E: -2.37 }, { ion: 'Al³⁺', metal: 'Al', n: 3, E: -1.66 }, { ion: 'Zn²⁺', metal: 'Zn', n: 2, E: -0.76 },
  { ion: 'Fe²⁺', metal: 'Fe', n: 2, E: -0.44 }, { ion: 'Ni²⁺', metal: 'Ni', n: 2, E: -0.26 }, { ion: 'Pb²⁺', metal: 'Pb', n: 2, E: -0.13 },
  { ion: '2H⁺', metal: 'H₂', n: 2, E: 0 }, { ion: 'Cu²⁺', metal: 'Cu', n: 2, E: 0.34 }, { ion: 'Ag⁺', metal: 'Ag', n: 1, E: 0.8 }, { ion: 'Au³⁺', metal: 'Au', n: 3, E: 1.5 },
];
export const CellFig: React.FC<FigProps> = ({ vi }) => {
  const [l, setL] = useState(5);
  const [r, setR] = useState(10);
  const A = HALF[l], B = HALF[r];
  const [an, ca] = A.E <= B.E ? [A, B] : [B, A];
  const E = ca.E - an.E;
  const n = (an.n * ca.n) / gcd(an.n, ca.n);
  const dG = (-n * 96485 * E) / 1000;
  const Sel: React.FC<{ v: number; on: (v: number) => void }> = ({ v, on }) => (
    <select value={v} onChange={(e) => on(Number(e.target.value))} className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm">
      {HALF.map((h, i) => <option key={i} value={i}>{h.ion}/{h.metal} ({h.E > 0 ? '+' : ''}{h.E.toFixed(2)} V)</option>)}
    </select>
  );
  const leftIsAnode = an === A;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-sm"><Sel v={l} on={setL} /><span>‖</span><Sel v={r} on={setR} /></div>
      <svg viewBox="0 0 460 220" className="w-full rounded-xl border border-slate-200 bg-white">
        {[0, 1].map((k) => { const h = k === 0 ? A : B; const x = k === 0 ? 40 : 280; const isAn = (k === 0) === leftIsAnode; return (
          <g key={k}>
            <path d={`M${x},90 L${x},200 L${x + 140},200 L${x + 140},90`} className="fill-none stroke-slate-500" strokeWidth={2} />
            <rect x={x + 2} y={120} width={136} height={78} className={k === 0 ? 'fill-sky-100' : 'fill-cyan-100'} />
            <rect x={x + 55} y={60} width={30} height={120} className={isAn ? 'fill-slate-400' : 'fill-amber-600'} />
            <text x={x + 70} y={52} textAnchor="middle" className="fill-slate-800 text-[12px] font-semibold">{h.metal}</text>
            <text x={x + 70} y={194} textAnchor="middle" className="fill-slate-600 text-[11px]">{h.ion}</text>
            <text x={x + 70} y={215} textAnchor="middle" className={`text-[11px] font-semibold ${isAn ? 'fill-rose-600' : 'fill-blue-700'}`}>{isAn ? (vi ? 'Anot (−), bị oxi hóa' : 'Anode (−), oxidized') : vi ? 'Catot (+), khử' : 'Cathode (+), reduced'}</text>
          </g>
        ); })}
        <path d="M150,130 L150,100 L310,100 L310,130" className="fill-none stroke-slate-300" strokeWidth={14} />
        <text x={230} y={95} textAnchor="middle" className="fill-slate-500 text-[10px]">{vi ? 'cầu muối' : 'salt bridge'}</text>
        <path d="M110,60 L110,20 L350,20 L350,60" className="fill-none stroke-slate-700" strokeWidth={2} />
        <circle cx={230} cy={20} r={14} className="fill-white stroke-slate-700" strokeWidth={2} /><text x={230} y={24} textAnchor="middle" className="fill-slate-900 text-[10px] font-bold">V</text>
        {E > 0 && <circle r={4} className="fill-amber-500"><animateMotion dur="2s" repeatCount="indefinite" path={leftIsAnode ? 'M110,60 L110,20 L350,20 L350,60' : 'M350,60 L350,20 L110,20 L110,60'} /></circle>}
      </svg>
      <p className="font-mono text-sm text-slate-800">E°<sub>pin</sub> = E°<sub>catot</sub> − E°<sub>anot</sub> = {ca.E.toFixed(2)} − ({an.E.toFixed(2)}) = {E.toFixed(2)} V · ΔG° = −nFE° = {dG.toFixed(0)} kJ (n = {n})</p>
      <Note>{vi ? 'Kim loại có thế điện cực chuẩn nhỏ hơn là anot (bị oxi hóa, tan ra), kim loại có thế lớn hơn là catot (ion bị khử, bám vào điện cực). Electron (chấm vàng) chạy qua dây dẫn từ anot sang catot. E° > 0 nên phản ứng tự xảy ra (ΔG° < 0).' : 'Electrons flow from the lower-E° anode to the higher-E° cathode.'}</Note>
    </div>
  );
};

/* ============================== homologous series ============================== */
const STEM = ['met', 'et', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'];
const ISOMERS = [1, 1, 1, 2, 3, 5, 9, 18, 35, 75];
const BP = [-162, -89, -42, -1, 36, 69, 98, 126, 151, 174];
export const AlkaneFig: React.FC<FigProps> = ({ vi }) => {
  const [n, setN] = useState(4);
  const [kind, setKind] = useState('an');
  const nn = kind === 'an' ? n : Math.max(2, n);
  const H = kind === 'an' ? 2 * nn + 2 : kind === 'en' ? 2 * nn : 2 * nn - 2;
  const name = kind === 'an' ? `${STEM[nn - 1]}an` : `${STEM[nn - 1]}${nn >= 4 ? '-1-' : ''}${kind === 'en' ? 'en' : 'in'}`;
  const xs = Array.from({ length: nn }, (_, i) => [40 + i * 48, i % 2 ? 70 : 110] as const);
  const sub = (k: number) => String(k).split('').map((d) => '₀₁₂₃₄₅₆₇₈₉'[+d]).join('');
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4">
        <Seg value={kind} onChange={setKind} options={[['an', vi ? 'Ankan' : 'Alkane'], ['en', vi ? 'Anken' : 'Alkene'], ['in', vi ? 'Ankin' : 'Alkyne']]} />
        <Slider label={vi ? 'Số nguyên tử C' : 'Carbon atoms'} value={n} min={kind === 'an' ? 1 : 2} max={10} onChange={setN} />
      </div>
      <svg viewBox="0 0 520 170" className="w-full rounded-xl border border-slate-200 bg-white">
        {xs.slice(1).map(([x, y], i) => {
          const [px, py] = xs[i];
          const multi = i === 0 && kind !== 'an' ? (kind === 'en' ? 2 : 3) : 1;
          const dx = x - px, dy = y - py, L = Math.hypot(dx, dy), ox = (-dy / L) * 5, oy = (dx / L) * 5;
          return <g key={i}>{Array.from({ length: multi }, (_, k) => { const o = k - (multi - 1) / 2; return <line key={k} x1={px + ox * o} y1={py + oy * o} x2={x + ox * o} y2={y + oy * o} className="stroke-slate-800" strokeWidth={2.5} />; })}</g>;
        })}
        {xs.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={11} className="fill-slate-800" /><text x={x} y={y + 4} textAnchor="middle" className="fill-white text-[10px] font-bold">C</text></g>)}
        <text x={20} y={155} className="fill-slate-500 text-[11px]">{vi ? 'Mạch cacbon (H được lược bỏ)' : 'Carbon skeleton (H omitted)'}</text>
      </svg>
      <div className="flex flex-wrap gap-4 text-sm text-slate-800">
        <span className="font-semibold">{name}</span>
        <span className="font-mono">C{nn > 1 ? sub(nn) : ''}H{sub(H)}</span>
        <span className="font-mono">{kind === 'an' ? 'CₙH₂ₙ₊₂' : kind === 'en' ? 'CₙH₂ₙ' : 'CₙH₂ₙ₋₂'}</span>
        {kind === 'an' && <><span>{vi ? 'Số đồng phân cấu tạo' : 'Structural isomers'}: {ISOMERS[nn - 1]}</span><span>t°<sub>sôi</sub> ≈ {BP[nn - 1]} °C</span></>}
      </div>
      <Note>{vi ? 'Các chất trong cùng dãy đồng đẳng hơn kém nhau một nhóm CH₂. Mạch càng dài thì lực tương tác giữa các phân tử càng mạnh, nhiệt độ sôi càng cao: từ C₅ trở đi ankan là chất lỏng ở nhiệt độ phòng. Số đồng phân tăng rất nhanh theo số cacbon.' : 'Each member adds CH₂; boiling point rises with chain length.'}</Note>
    </div>
  );
};
