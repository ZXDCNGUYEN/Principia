import React, { useMemo, useState } from 'react';
import { Calculator, Plus, Minus } from 'lucide-react';
import { useI18n } from '../i18n/core';
import {
  evaluateAst,
  findRootsInRange,
  numericalIntegral,
  parseMathExpression,
} from '../utils/mathGraph';
import { fmtNum } from '../geometry/model';
import { durandKerner, gaussSolve } from '../utils/numeric';

type Tab = 'roots' | 'system' | 'integral' | 'derivative' | 'poly';

const S = {
  vi: {
    title: 'Giải số',
    subtitle: 'Tính gần đúng bằng phương pháp số: nghiệm phương trình, hệ tuyến tính, tích phân, đạo hàm và nghiệm đa thức.',
    tabs: { roots: 'Nghiệm f(x) = 0', system: 'Hệ phương trình', integral: 'Tích phân', derivative: 'Đạo hàm', poly: 'Nghiệm đa thức' },
    fx: 'Hàm f(x)', from: 'Từ', to: 'Đến', at: 'Tại x =', solve: 'Tính',
    noRoot: 'Không tìm thấy nghiệm trong khoảng này. Hãy mở rộng khoảng.',
    bad: 'Biểu thức chưa hợp lệ. Ví dụ: x^3 - 2*x - 5, sin(x) - x/2, e^x - 3.',
    method: 'Phương pháp',
    rootsNote: 'Chia khoảng thành 240 đoạn, tìm đổi dấu rồi chia đôi, sau đó tinh chỉnh bằng Newton.',
    size: 'Số ẩn', det: 'Định thức', singular: 'Hệ suy biến (định thức bằng 0): vô nghiệm hoặc vô số nghiệm.',
    sysNote: 'Khử Gauss có chọn phần tử trội theo cột.',
    simpson: 'Simpson (n = 1000)', trap: 'Hình thang (n = 1000)', midpoint: 'Trung điểm (n = 1000)',
    d1: "f'(x)", d2: "f''(x)", value: 'f(x)', tangent: 'Tiếp tuyến',
    derivNote: 'Sai phân trung tâm với bước h = 1e-4 (đạo hàm cấp 2: h = 1e-3).',
    coeffs: 'Hệ số (từ bậc cao đến bậc thấp, cách nhau bởi dấu phẩy)',
    polyNote: 'Phương pháp Durand–Kerner, tìm cả nghiệm phức.',
    real: 'thực', complex: 'phức',
  },
  en: {
    title: 'Numeric solver',
    subtitle: 'Approximate answers with numerical methods: equation roots, linear systems, integrals, derivatives and polynomial roots.',
    tabs: { roots: 'Roots of f(x) = 0', system: 'Linear system', integral: 'Integral', derivative: 'Derivative', poly: 'Polynomial roots' },
    fx: 'Function f(x)', from: 'From', to: 'To', at: 'At x =', solve: 'Solve',
    noRoot: 'No root found in this interval. Try a wider range.',
    bad: 'Invalid expression. Examples: x^3 - 2*x - 5, sin(x) - x/2, e^x - 3.',
    method: 'Method',
    rootsNote: 'Scans 240 sub-intervals for sign changes, bisects, then polishes with Newton.',
    size: 'Unknowns', det: 'Determinant', singular: 'Singular system (determinant 0): no solution or infinitely many.',
    sysNote: 'Gaussian elimination with partial pivoting.',
    simpson: 'Simpson (n = 1000)', trap: 'Trapezoid (n = 1000)', midpoint: 'Midpoint (n = 1000)',
    d1: "f'(x)", d2: "f''(x)", value: 'f(x)', tangent: 'Tangent line',
    derivNote: 'Central differences with h = 1e-4 (second derivative: h = 1e-3).',
    coeffs: 'Coefficients (highest degree first, comma separated)',
    polyNote: 'Durand–Kerner method, finds complex roots too.',
    real: 'real', complex: 'complex',
  },
  zh: {
    title: '数值求解',
    subtitle: '用数值方法求近似解：方程的根、线性方程组、积分、导数和多项式的根。',
    tabs: { roots: '求 f(x) = 0 的根', system: '线性方程组', integral: '积分', derivative: '导数', poly: '多项式的根' },
    fx: '函数 f(x)', from: '从', to: '到', at: 'x =', solve: '计算',
    noRoot: '在该区间内没有找到根，请扩大区间。',
    bad: '表达式无效。例如：x^3 - 2*x - 5、sin(x) - x/2、e^x - 3。',
    method: '方法',
    rootsNote: '将区间分成 240 段寻找变号，二分后用牛顿法精化。',
    size: '未知数个数', det: '行列式', singular: '方程组奇异（行列式为 0）：无解或有无穷多解。',
    sysNote: '列主元高斯消元法。',
    simpson: '辛普森法 (n = 1000)', trap: '梯形法 (n = 1000)', midpoint: '中点法 (n = 1000)',
    d1: "f'(x)", d2: "f''(x)", value: 'f(x)', tangent: '切线',
    derivNote: '中心差分，h = 1e-4（二阶导数 h = 1e-3）。',
    coeffs: '系数（从高次到低次，用逗号分隔）',
    polyNote: 'Durand–Kerner 方法，也能求复数根。',
    real: '实', complex: '复',
  },
};

const inputCls =
  'h-10 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20';
const labelCls = 'mb-1 block text-xs font-semibold text-slate-600';

function useFn(expr: string) {
  return useMemo(() => {
    const p = parseMathExpression(expr);
    if (!p.ok) return null;
    return (x: number) => evaluateAst(p.ast, x);
  }, [expr]);
}

function num(s: string): number {
  const v = Number(s.replace(',', '.').replace(/pi/gi, String(Math.PI)));
  return v;
}

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-slate-100 py-2 last:border-0">
      <span className="text-sm text-slate-600">{label}</span>
      <span className="font-mono text-sm font-semibold text-slate-900">{value}</span>
    </div>
  );
}

function fmt(v: number | null | undefined, digits = 10): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  if (Math.abs(v) < 1e-12) return '0';
  const r = Number(v.toPrecision(digits));
  return String(r);
}

/* ---------- algorithms ---------- */

function newtonPolish(f: (x: number) => number | null, x0: number): number {
  let x = x0;
  for (let i = 0; i < 30; i++) {
    const y = f(x);
    const h = 1e-7 * Math.max(1, Math.abs(x));
    const y1 = f(x + h), y2 = f(x - h);
    if (y === null || y1 === null || y2 === null) return x0;
    const d = (y1 - y2) / (2 * h);
    if (!Number.isFinite(d) || Math.abs(d) < 1e-14) break;
    const nx = x - y / d;
    if (!Number.isFinite(nx) || Math.abs(nx - x0) > 1) return x0;
    if (Math.abs(nx - x) < 1e-15) return nx;
    x = nx;
  }
  return x;
}

function integrate(f: (x: number) => number | null, a: number, b: number, rule: 'trap' | 'mid'): number | null {
  const n = 1000, h = (b - a) / n;
  let s = 0;
  for (let i = 0; i <= n; i++) {
    if (rule === 'mid' && i === n) break;
    const x = rule === 'mid' ? a + (i + 0.5) * h : a + i * h;
    const y = f(x);
    if (y === null) return null;
    s += rule === 'trap' && (i === 0 || i === n) ? y / 2 : y;
  }
  return s * h;
}

/* ---------- panels ---------- */

type Str = (typeof S)['vi'];

function FnInput({ s, value, onChange }: { s: Str; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className={labelCls}>{s.fx}</label>
      <input className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} spellCheck={false} />
    </div>
  );
}

function RootsPanel({ s }: { s: Str }) {
  const [expr, setExpr] = useState('x^3 - 2*x - 5');
  const [a, setA] = useState('-10');
  const [b, setB] = useState('10');
  const f = useFn(expr);
  const roots = useMemo(() => {
    if (!f) return null;
    const lo = num(a), hi = num(b);
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo >= hi) return [];
    return findRootsInRange(expr, lo, hi, 12).map((p) => newtonPolish(f, p.x));
  }, [f, expr, a, b]);
  return (
    <div className="space-y-4">
      <FnInput s={s} value={expr} onChange={setExpr} />
      <div className="grid grid-cols-2 gap-3">
        <div><label className={labelCls}>{s.from}</label><input className={inputCls} value={a} onChange={(e) => setA(e.target.value)} /></div>
        <div><label className={labelCls}>{s.to}</label><input className={inputCls} value={b} onChange={(e) => setB(e.target.value)} /></div>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        {!f ? <p className="text-sm text-rose-600">{s.bad}</p> : roots && roots.length ? (
          roots.map((r, i) => <ResultRow key={i} label={`x${roots.length > 1 ? `₍${i + 1}₎` : ''}`} value={`${fmt(r, 12)}   (f = ${fmt(f(r), 3)})`} />)
        ) : <p className="text-sm text-slate-600">{s.noRoot}</p>}
      </div>
      <p className="text-xs text-slate-500">{s.method}: {s.rootsNote}</p>
    </div>
  );
}

function SystemPanel({ s }: { s: Str }) {
  const [n, setN] = useState(3);
  const [A, setA] = useState<string[][]>([['2', '1', '-1'], ['-3', '-1', '2'], ['-2', '1', '2']]);
  const [b, setB] = useState<string[]>(['8', '-11', '-3']);
  const resize = (m: number) => {
    m = Math.max(2, Math.min(6, m));
    setN(m);
    setA((old) => Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => old[i]?.[j] ?? (i === j ? '1' : '0'))));
    setB((old) => Array.from({ length: m }, (_, i) => old[i] ?? '0'));
  };
  const res = useMemo(() => {
    const An = A.map((r) => r.map(num)), bn = b.map(num);
    if (An.flat().some((v) => !Number.isFinite(v)) || bn.some((v) => !Number.isFinite(v))) return null;
    return gaussSolve(An, bn);
  }, [A, b]);
  const vars = ['x', 'y', 'z', 't', 'u', 'v'];
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span className={labelCls + ' mb-0'}>{s.size}</span>
        <button type="button" onClick={() => resize(n - 1)} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50" aria-label="-"><Minus className="h-3.5 w-3.5" /></button>
        <span className="w-6 text-center font-mono text-sm font-semibold text-slate-900">{n}</span>
        <button type="button" onClick={() => resize(n + 1)} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50" aria-label="+"><Plus className="h-3.5 w-3.5" /></button>
      </div>
      <div className="space-y-2 overflow-x-auto">
        {A.map((row, i) => (
          <div key={i} className="flex items-center gap-1.5 whitespace-nowrap">
            {row.map((v, j) => (
              <React.Fragment key={j}>
                <input className={inputCls + ' w-16 px-2 text-center'} value={v} onChange={(e) => setA((M) => M.map((r, ri) => (ri === i ? r.map((c, cj) => (cj === j ? e.target.value : c)) : r)))} aria-label={`a${i + 1}${j + 1}`} />
                <span className="font-mono text-sm text-slate-600">{vars[j]}{j < n - 1 ? ' +' : ' ='}</span>
              </React.Fragment>
            ))}
            <input className={inputCls + ' w-16 px-2 text-center'} value={b[i]} onChange={(e) => setB((B) => B.map((c, bi) => (bi === i ? e.target.value : c)))} aria-label={`b${i + 1}`} />
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        {!res ? <p className="text-sm text-rose-600">{s.bad}</p> : (
          <>
            {res.x ? res.x.map((v, i) => <ResultRow key={i} label={vars[i]} value={fmt(v, 12)} />) : <p className="pb-2 text-sm text-amber-700">{s.singular}</p>}
            <ResultRow label={s.det} value={fmt(res.det, 10)} />
          </>
        )}
      </div>
      <p className="text-xs text-slate-500">{s.method}: {s.sysNote}</p>
    </div>
  );
}

function IntegralPanel({ s }: { s: Str }) {
  const [expr, setExpr] = useState('sin(x)^2');
  const [a, setA] = useState('0');
  const [b, setB] = useState('pi');
  const f = useFn(expr);
  const lo = num(a), hi = num(b);
  const ok = f && Number.isFinite(lo) && Number.isFinite(hi);
  return (
    <div className="space-y-4">
      <FnInput s={s} value={expr} onChange={setExpr} />
      <div className="grid grid-cols-2 gap-3">
        <div><label className={labelCls}>a</label><input className={inputCls} value={a} onChange={(e) => setA(e.target.value)} /></div>
        <div><label className={labelCls}>b</label><input className={inputCls} value={b} onChange={(e) => setB(e.target.value)} /></div>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        {!ok ? <p className="text-sm text-rose-600">{s.bad}</p> : (
          <>
            <ResultRow label={s.simpson} value={fmt(numericalIntegral(expr, lo, hi, 1000), 12)} />
            <ResultRow label={s.trap} value={fmt(integrate(f!, lo, hi, 'trap'), 12)} />
            <ResultRow label={s.midpoint} value={fmt(integrate(f!, lo, hi, 'mid'), 12)} />
          </>
        )}
      </div>
    </div>
  );
}

function DerivativePanel({ s }: { s: Str }) {
  const [expr, setExpr] = useState('x^3 - 3*x');
  const [x0s, setX0] = useState('2');
  const f = useFn(expr);
  const x0 = num(x0s);
  const vals = useMemo(() => {
    if (!f || !Number.isFinite(x0)) return null;
    const h = 1e-4, H = 1e-3;
    const y = f(x0), yp = f(x0 + h), ym = f(x0 - h), yP = f(x0 + H), yM = f(x0 - H);
    if (y === null || yp === null || ym === null || yP === null || yM === null) return null;
    return { y, d1: (yp - ym) / (2 * h), d2: (yP - 2 * y + yM) / (H * H) };
  }, [f, x0]);
  return (
    <div className="space-y-4">
      <FnInput s={s} value={expr} onChange={setExpr} />
      <div><label className={labelCls}>{s.at}</label><input className={inputCls} value={x0s} onChange={(e) => setX0(e.target.value)} /></div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        {!vals ? <p className="text-sm text-rose-600">{s.bad}</p> : (
          <>
            <ResultRow label={s.value} value={fmt(vals.y, 10)} />
            <ResultRow label={s.d1} value={fmt(vals.d1, 8)} />
            <ResultRow label={s.d2} value={fmt(vals.d2, 6)} />
            <ResultRow label={s.tangent} value={`y = ${fmt(vals.d1, 6)}·(x − ${fmtNum(x0)}) + ${fmt(vals.y, 6)}`} />
          </>
        )}
      </div>
      <p className="text-xs text-slate-500">{s.method}: {s.derivNote}</p>
    </div>
  );
}

function PolyPanel({ s }: { s: Str }) {
  const [txt, setTxt] = useState('1, 0, -7, 6');
  const coeffs = txt.split(/[,;\s]+/).filter(Boolean).map(num);
  const ok = coeffs.length >= 2 && coeffs.every(Number.isFinite) && coeffs.some((c) => c !== 0);
  const roots = useMemo(() => (ok ? durandKerner(coeffs) : []), [txt]); // eslint-disable-line react-hooks/exhaustive-deps
  const deg = coeffs.length - 1;
  const poly = ok
    ? coeffs.map((c, i) => ({ c, p: deg - i })).filter((t) => t.c !== 0).map((t, i) => `${t.c < 0 ? (i ? ' − ' : '−') : i ? ' + ' : ''}${Math.abs(t.c) === 1 && t.p ? '' : fmtNum(Math.abs(t.c))}${t.p ? (t.p === 1 ? 'x' : `x^${t.p}`) : ''}`).join('')
    : '';
  return (
    <div className="space-y-4">
      <div><label className={labelCls}>{s.coeffs}</label><input className={inputCls} value={txt} onChange={(e) => setTxt(e.target.value)} /></div>
      {ok && <p className="font-mono text-sm text-slate-700">P(x) = {poly}</p>}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        {!ok ? <p className="text-sm text-rose-600">{s.bad}</p> : roots.map((z, i) => (
          <ResultRow key={i} label={`x${i + 1} (${z.im === 0 ? s.real : s.complex})`} value={z.im === 0 ? fmt(z.re, 12) : `${fmt(z.re, 8)} ${z.im < 0 ? '−' : '+'} ${fmt(Math.abs(z.im), 8)}i`} />
        ))}
      </div>
      <p className="text-xs text-slate-500">{s.method}: {s.polyNote}</p>
    </div>
  );
}

export const NumericSolverView: React.FC = () => {
  const { lang } = useI18n();
  const s = (S as Record<string, Str>)[lang] ?? S.en;
  const [tab, setTab] = useState<Tab>('roots');
  const tabs: Tab[] = ['roots', 'system', 'integral', 'derivative', 'poly'];
  return (
    <div className="mx-auto max-w-[960px] px-4 py-8 sm:px-6">
      <div className="mb-5 flex items-start gap-3">
        <span className="mt-1 rounded-xl bg-blue-50 p-2 text-blue-600"><Calculator className="h-5 w-5" aria-hidden="true" /></span>
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950">{s.title}</h1>
          <p className="mt-1 text-sm text-slate-600">{s.subtitle}</p>
        </div>
      </div>
      <div className="mb-4 flex flex-wrap gap-1.5" role="tablist">
        {tabs.map((id) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${tab === id ? 'bg-blue-600 text-white' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>
            {s.tabs[id]}
          </button>
        ))}
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        {tab === 'roots' && <RootsPanel s={s} />}
        {tab === 'system' && <SystemPanel s={s} />}
        {tab === 'integral' && <IntegralPanel s={s} />}
        {tab === 'derivative' && <DerivativePanel s={s} />}
        {tab === 'poly' && <PolyPanel s={s} />}
      </div>
    </div>
  );
};

export default NumericSolverView;
