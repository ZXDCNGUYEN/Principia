import React, { useMemo, useRef, useState } from 'react';
import katex from 'katex';
import { MessageCircleQuestion, Sigma, AlertTriangle } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { solveLatex, type SolveMode, type SolveResult } from '../utils/latexSolver';

const S = {
  vi: {
    title: 'Giải tích LaTeX',
    subtitle: 'Gõ biểu thức bằng LaTeX. Principia tự nhận ra bạn muốn tính đạo hàm, tích phân, giới hạn, giải phương trình hay rút gọn.',
    input: 'Biểu thức LaTeX', preview: 'Xem trước', examples: 'Ví dụ', mode: 'Phép tính',
    modes: { auto: 'Tự nhận dạng', simplify: 'Rút gọn / tính giá trị', derivative: 'Đạo hàm', integral: 'Tích phân', limit: 'Giới hạn', solve: 'Giải phương trình', taylor: 'Khai triển Taylor' },
    order: 'Cấp', lower: 'Cận dưới', upper: 'Cận trên', limitTo: 'x tiến tới', at: 'Tại x =',
    solve: 'Giải', result: 'Lời giải', ask: 'Hỏi gia sư từng bước', parseError: 'Không đọc được biểu thức. Kiểm tra lại dấu ngoặc { } và tên lệnh.',
    labels: {
      input: 'Đề bài', simplified: 'Rút gọn', value: 'Giá trị', derivative1: 'Đạo hàm cấp 1', derivativeN: 'Đạo hàm cấp {n}', antiderivative: 'Nguyên hàm',
      newtonLeibniz: 'Công thức Newton–Leibniz', numeric: 'Tính số (Simpson thích nghi)', substitute: 'Thay trực tiếp', indeterminate: 'Dạng vô định, xét gần điểm',
      oneSided: 'Giới hạn một phía', limitValue: 'Giới hạn', moveAll: 'Chuyển vế', discriminant: 'Biệt thức', roots: 'Nghiệm', complexRoots: 'Nghiệm phức',
      polyRoots: 'Nghiệm thực của đa thức bậc {n}', numericRoots: 'Nghiệm (tìm số trên [-100, 100])', taylor: 'Taylor bậc {n} tại x = {a}',
    } as Record<string, string>,
    warnings: {
      noAntiderivative: 'Chưa tìm được nguyên hàm dạng sơ cấp bằng bảng công thức của công cụ. Hãy thêm cận để tính số, hoặc hỏi gia sư.',
      numericOnly: 'Chỉ có kết quả số vì công cụ chưa tìm được nguyên hàm sơ cấp.',
      numericLimit: 'Giới hạn được ước lượng bằng số (ngoại suy Richardson), hãy tự chứng minh bằng L’Hôpital hoặc khai triển.',
      noLimit: 'Hai giới hạn một phía khác nhau nên giới hạn không tồn tại.',
      numericRootsNote: 'Nghiệm được tìm bằng phương pháp số trên đoạn [-100, 100].',
      manyRoots: 'Có rất nhiều nghiệm, chỉ hiện 12 nghiệm đầu.',
      taylorFail: 'Hàm hoặc đạo hàm không xác định tại điểm khai triển.',
    } as Record<string, string>,
    keys: 'Chèn nhanh',
  },
  en: {
    title: 'LaTeX calculus',
    subtitle: 'Type math in LaTeX. Principia detects whether you want a derivative, integral, limit, equation solution or simplification.',
    input: 'LaTeX expression', preview: 'Preview', examples: 'Examples', mode: 'Operation',
    modes: { auto: 'Auto detect', simplify: 'Simplify / evaluate', derivative: 'Derivative', integral: 'Integral', limit: 'Limit', solve: 'Solve equation', taylor: 'Taylor series' },
    order: 'Order', lower: 'Lower bound', upper: 'Upper bound', limitTo: 'x approaches', at: 'At x =',
    solve: 'Solve', result: 'Solution', ask: 'Ask the tutor step by step', parseError: 'Could not read the expression. Check the { } braces and command names.',
    labels: {
      input: 'Problem', simplified: 'Simplified', value: 'Value', derivative1: 'First derivative', derivativeN: 'Derivative of order {n}', antiderivative: 'Antiderivative',
      newtonLeibniz: 'Newton–Leibniz formula', numeric: 'Numeric (adaptive Simpson)', substitute: 'Direct substitution', indeterminate: 'Indeterminate form, approach the point',
      oneSided: 'One-sided limits', limitValue: 'Limit', moveAll: 'Move everything to one side', discriminant: 'Discriminant', roots: 'Roots', complexRoots: 'Complex roots',
      polyRoots: 'Real roots of the degree {n} polynomial', numericRoots: 'Roots (numeric search on [-100, 100])', taylor: 'Taylor polynomial of order {n} at x = {a}',
    } as Record<string, string>,
    warnings: {
      noAntiderivative: 'No elementary antiderivative found with the built-in table. Add bounds for a numeric value, or ask the tutor.',
      numericOnly: 'Numeric result only, because no elementary antiderivative was found.',
      numericLimit: 'The limit is estimated numerically (Richardson extrapolation); prove it with L’Hôpital or a series.',
      noLimit: 'The one-sided limits differ, so the limit does not exist.',
      numericRootsNote: 'Roots were found numerically on [-100, 100].',
      manyRoots: 'Many roots; only the first 12 are shown.',
      taylorFail: 'The function or a derivative is undefined at the expansion point.',
    } as Record<string, string>,
    keys: 'Insert',
  },
  zh: {
    title: 'LaTeX 微积分',
    subtitle: '用 LaTeX 输入数学式。Principia 会自动识别求导、积分、极限、解方程或化简。',
    input: 'LaTeX 表达式', preview: '预览', examples: '示例', mode: '运算',
    modes: { auto: '自动识别', simplify: '化简 / 求值', derivative: '求导', integral: '积分', limit: '极限', solve: '解方程', taylor: '泰勒展开' },
    order: '阶数', lower: '下限', upper: '上限', limitTo: 'x 趋于', at: 'x =',
    solve: '求解', result: '解答', ask: '请导师逐步讲解', parseError: '无法读取表达式，请检查 { } 括号和命令名。',
    labels: {
      input: '题目', simplified: '化简', value: '值', derivative1: '一阶导数', derivativeN: '{n} 阶导数', antiderivative: '原函数',
      newtonLeibniz: '牛顿–莱布尼茨公式', numeric: '数值（自适应辛普森）', substitute: '直接代入', indeterminate: '未定式，逼近该点',
      oneSided: '单侧极限', limitValue: '极限', moveAll: '移项', discriminant: '判别式', roots: '根', complexRoots: '复数根',
      polyRoots: '{n} 次多项式的实根', numericRoots: '根（在 [-100, 100] 上数值搜索）', taylor: '在 x = {a} 处的 {n} 阶泰勒多项式',
    } as Record<string, string>,
    warnings: {
      noAntiderivative: '内置积分表未找到初等原函数。可加上下限求数值，或请教导师。',
      numericOnly: '仅有数值结果，因为未找到初等原函数。',
      numericLimit: '极限由数值估计（理查森外推），请用洛必达法则或级数证明。',
      noLimit: '左右极限不同，因此极限不存在。',
      numericRootsNote: '在 [-100, 100] 上用数值方法求根。',
      manyRoots: '根很多，只显示前 12 个。',
      taylorFail: '函数或其导数在展开点无定义。',
    } as Record<string, string>,
    keys: '插入',
  },
};

const EXAMPLES = [
  '\\int_0^{\\pi} x\\sin x \\, dx',
  '\\int x^2 e^{x} \\, dx',
  '\\lim_{x \\to 0} \\frac{1-\\cos x}{x^2}',
  '\\lim_{x \\to \\infty} \\left(1+\\frac{1}{x}\\right)^x',
  '\\frac{d}{dx} \\left( x^3 \\ln x \\right)',
  'x^3 - 6x^2 + 11x - 6 = 0',
  '\\cos x = x',
  '\\frac{x^2-1}{x-1}',
];

const KEYS: Array<[string, string]> = [
  ['\\frac{a}{b}', '\\frac{}{}'],
  ['\\sqrt{x}', '\\sqrt{}'],
  ['x^{n}', '^{}'],
  ['\\int_a^b', '\\int_{}^{} \\, dx'],
  ['\\lim', '\\lim_{x \\to } '],
  ['\\frac{d}{dx}', '\\frac{d}{dx} '],
  ['\\sin', '\\sin '],
  ['\\cos', '\\cos '],
  ['\\ln', '\\ln '],
  ['e^{x}', 'e^{}'],
  ['\\pi', '\\pi '],
  ['\\infty', '\\infty '],
  ['|x|', '\\left| \\right|'],
];

function tex(s: string, display = false) {
  try {
    return katex.renderToString(s, { throwOnError: false, displayMode: display });
  } catch {
    return s;
  }
}

interface Props {
  onAskTutor?: (prompt: string) => void;
}

export const LatexSolverView: React.FC<Props> = ({ onAskTutor }) => {
  const { lang } = useI18n();
  const s = (S as Record<string, (typeof S)['vi']>)[lang] ?? S.en;
  const [src, setSrc] = useState(EXAMPLES[0]);
  const [mode, setMode] = useState<SolveMode>('auto');
  const [order, setOrder] = useState('1');
  const [lower, setLower] = useState('');
  const [upper, setUpper] = useState('');
  const [limitTo, setLimitTo] = useState('0');
  const [taylorAt, setTaylorAt] = useState('0');
  const [result, setResult] = useState<SolveResult | null>(() => {
    try { return solveLatex(EXAMPLES[0], { mode: 'auto' }); } catch { return null; }
  });
  const [error, setError] = useState('');
  const ta = useRef<HTMLTextAreaElement>(null);

  const previewHtml = useMemo(() => tex(src || '\\;', true), [src]);

  const run = (input = src, m = mode) => {
    setError('');
    try {
      const r = solveLatex(input, {
        mode: m,
        derivOrder: Math.max(1, Math.min(6, Number(order) || 1)),
        lower, upper, limitTo, taylorAt,
        taylorOrder: Math.max(1, Math.min(10, Number(order) || 5)),
      });
      setResult(r);
    } catch {
      setResult(null);
      setError(s.parseError);
    }
  };

  const insert = (snippet: string) => {
    const el = ta.current;
    if (!el) return setSrc((v) => v + snippet);
    const a = el.selectionStart, b = el.selectionEnd;
    const next = src.slice(0, a) + snippet + src.slice(b);
    setSrc(next);
    const brace = snippet.indexOf('{}');
    const caret = a + (brace >= 0 ? brace + 1 : snippet.length);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(caret, caret); });
  };

  const label = (key: string, note?: string) => {
    let t = s.labels[key] ?? key;
    if (note) {
      const [n, a] = note.split('|');
      t = t.replace('{n}', n).replace('{a}', a ?? '');
    }
    return t;
  };

  const inputCls = 'h-9 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 outline-none focus:border-blue-500';
  const modes: SolveMode[] = ['auto', 'simplify', 'derivative', 'integral', 'limit', 'solve', 'taylor'];

  return (
    <div className="mx-auto max-w-[1080px] px-4 py-8 sm:px-6">
      <div className="mb-5 flex items-start gap-3">
        <span className="mt-1 rounded-xl bg-blue-50 p-2 text-blue-600"><Sigma className="h-5 w-5" aria-hidden="true" /></span>
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950">{s.title}</h1>
          <p className="mt-1 text-sm text-slate-600">{s.subtitle}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <label htmlFor="latex-src" className="mb-1 block text-xs font-semibold text-slate-600">{s.input}</label>
            <textarea
              id="latex-src"
              ref={ta}
              value={src}
              onChange={(e) => setSrc(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } }}
              rows={3}
              spellCheck={false}
              className="w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
            <div className="mt-2">
              <span className="mb-1 block text-xs font-semibold text-slate-600">{s.keys}</span>
              <div className="flex flex-wrap gap-1">
                {KEYS.map(([show, ins]) => (
                  <button key={show} type="button" onClick={() => insert(ins)} className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-800 hover:bg-slate-100" dangerouslySetInnerHTML={{ __html: tex(show) }} aria-label={ins} />
                ))}
              </div>
            </div>
          </div>
          <div>
            <span className="mb-1 block text-xs font-semibold text-slate-600">{s.preview}</span>
            <div className="min-h-[64px] overflow-x-auto rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-2 text-slate-900" dangerouslySetInnerHTML={{ __html: previewHtml }} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="latex-mode" className="mb-1 block text-xs font-semibold text-slate-600">{s.mode}</label>
              <select id="latex-mode" value={mode} onChange={(e) => setMode(e.target.value as SolveMode)} className={inputCls.replace('font-mono ', '')}>
                {modes.map((m) => <option key={m} value={m}>{s.modes[m]}</option>)}
              </select>
            </div>
            {(mode === 'derivative' || mode === 'taylor') && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">{s.order}</label>
                <input className={inputCls} value={order} onChange={(e) => setOrder(e.target.value)} inputMode="numeric" />
              </div>
            )}
            {mode === 'integral' && (
              <div className="grid grid-cols-2 gap-2">
                <div><label className="mb-1 block text-xs font-semibold text-slate-600">{s.lower}</label><input className={inputCls} value={lower} onChange={(e) => setLower(e.target.value)} /></div>
                <div><label className="mb-1 block text-xs font-semibold text-slate-600">{s.upper}</label><input className={inputCls} value={upper} onChange={(e) => setUpper(e.target.value)} /></div>
              </div>
            )}
            {mode === 'limit' && (
              <div><label className="mb-1 block text-xs font-semibold text-slate-600">{s.limitTo}</label><input className={inputCls} value={limitTo} onChange={(e) => setLimitTo(e.target.value)} /></div>
            )}
            {mode === 'taylor' && (
              <div><label className="mb-1 block text-xs font-semibold text-slate-600">{s.at}</label><input className={inputCls} value={taylorAt} onChange={(e) => setTaylorAt(e.target.value)} /></div>
            )}
          </div>
          <button type="button" onClick={() => run()} className="h-10 w-full rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700">{s.solve}</button>
          <div>
            <span className="mb-1 block text-xs font-semibold text-slate-600">{s.examples}</span>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLES.map((ex) => (
                <button key={ex} type="button" onClick={() => { setSrc(ex); setMode('auto'); run(ex, 'auto'); }} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800 hover:border-blue-300 hover:bg-blue-50" dangerouslySetInnerHTML={{ __html: tex(ex) }} />
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5" aria-live="polite">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">{s.result}</h2>
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
          {!error && !result && <p className="text-sm text-slate-500">{s.subtitle}</p>}
          {result && (
            <ol className="space-y-3">
              {result.steps.map((st, i) => (
                <li key={i} className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                  <div className="mb-1 text-xs font-semibold text-slate-500">{i + 1}. {label(st.label, st.note)}</div>
                  <div className="overflow-x-auto text-slate-900" dangerouslySetInnerHTML={{ __html: tex(st.tex, true) }} />
                </li>
              ))}
            </ol>
          )}
          {result?.warning && (
            <p className="mt-3 flex gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{s.warnings[result.warning]}</p>
          )}
          {onAskTutor && (result || error) && (
            <button type="button" onClick={() => onAskTutor(`$$${src}$$`)} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100">
              <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />{s.ask}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LatexSolverView;
