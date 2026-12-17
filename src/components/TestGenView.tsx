/** Test generator and stress tester for competitive programming problems. */
import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, FlaskRound, Loader2, Play, Shuffle } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { PracticeApiError, testgenApi } from '../practice/api';
import { LANGUAGE_SPECS, type CompilerLanguage } from '../utils/compilerTypes';
import { makeZip } from '../utils/zip';

type Template = 'array' | 'two' | 'queries' | 'string' | 'perm' | 'tree' | 'graph' | 'grid' | 'custom';
const LANGS: CompilerLanguage[] = ['cpp', 'python', 'c', 'javascript'];
const MAX_TESTS = 30;

/* --------------------------- seeded random --------------------------- */

function rng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1));
  const shuffle = <T,>(arr: T[]) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = int(0, i);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };
  return { next, int, shuffle };
}

interface Params {
  nMin: number;
  nMax: number;
  lo: number;
  hi: number;
  m: number;
  alphabet: string;
  weighted: boolean;
  wall: number;
}

export function generateInput(tpl: Template, p: Params, n: number, seed: number): string {
  const r = rng(seed);
  const arr = (k: number) => Array.from({ length: k }, () => r.int(p.lo, p.hi));
  switch (tpl) {
    case 'two':
      return `${r.int(p.lo, p.hi)} ${r.int(p.lo, p.hi)}\n`;
    case 'array':
      return `${n}\n${arr(n).join(' ')}\n`;
    case 'queries': {
      const q = Math.max(1, p.m);
      const lines = Array.from({ length: q }, () => {
        const a = r.int(1, n);
        const b = r.int(1, n);
        return `${Math.min(a, b)} ${Math.max(a, b)}`;
      });
      return `${n} ${q}\n${arr(n).join(' ')}\n${lines.join('\n')}\n`;
    }
    case 'string': {
      const al = p.alphabet || 'abc';
      return `${Array.from({ length: n }, () => al[r.int(0, al.length - 1)]).join('')}\n`;
    }
    case 'perm':
      return `${n}\n${r.shuffle(Array.from({ length: n }, (_, i) => i + 1)).join(' ')}\n`;
    case 'tree': {
      const label = r.shuffle(Array.from({ length: n }, (_, i) => i + 1));
      const edges: string[] = [];
      for (let i = 1; i < n; i++) {
        const par = r.int(0, i - 1);
        edges.push(`${label[i]} ${label[par]}${p.weighted ? ` ${r.int(p.lo, p.hi)}` : ''}`);
      }
      return `${n}\n${r.shuffle(edges).join('\n')}${edges.length ? '\n' : ''}`;
    }
    case 'graph': {
      const maxEdges = (n * (n - 1)) / 2;
      const m = Math.min(Math.max(n - 1, p.m), maxEdges);
      const seen = new Set<string>();
      const edges: string[] = [];
      const add = (u: number, v: number) => {
        const key = u < v ? `${u} ${v}` : `${v} ${u}`;
        if (u === v || seen.has(key)) return false;
        seen.add(key);
        edges.push(`${u} ${v}${p.weighted ? ` ${r.int(p.lo, p.hi)}` : ''}`);
        return true;
      };
      const label = r.shuffle(Array.from({ length: n }, (_, i) => i + 1));
      for (let i = 1; i < n; i++) add(label[i], label[r.int(0, i - 1)]); // connected
      let guard = 0;
      while (edges.length < m && guard++ < m * 20) add(r.int(1, n), r.int(1, n));
      return `${n} ${edges.length}\n${r.shuffle(edges).join('\n')}${edges.length ? '\n' : ''}`;
    }
    case 'grid': {
      const rows = n;
      const cols = Math.max(1, p.m);
      const g: string[][] = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (r.int(1, 100) <= p.wall ? '#' : '.')));
      g[0][0] = 'S';
      g[rows - 1][cols - 1] = 'T';
      return `${rows} ${cols}\n${g.map((row) => row.join('')).join('\n')}\n`;
    }
    default:
      return '';
  }
}

const S = {
  vi: {
    title: 'Sinh test',
    sub: 'Tạo bộ test cho bài lập trình: sinh dữ liệu vào, chạy lời giải để có dữ liệu ra, đối chiếu với lời giải trâu (stress test) và tải về dạng .zip theo chuẩn Themis hoặc Codeforces.',
    step1: '1. Dữ liệu vào',
    step2: '2. Lời giải chuẩn (tạo file .OUT)',
    step3: '3. Lời giải trâu để đối chiếu (không bắt buộc)',
    template: 'Kiểu dữ liệu',
    tpl: {
      array: 'Mảng số nguyên (n, rồi n số)',
      two: 'Hai số nguyên',
      queries: 'Mảng + q truy vấn [l, r]',
      string: 'Xâu kí tự',
      perm: 'Hoán vị 1..n',
      tree: 'Cây n đỉnh',
      graph: 'Đồ thị liên thông n đỉnh, m cạnh',
      grid: 'Lưới n × m (., #, S, T)',
      custom: 'Tự viết chương trình sinh test',
    } as Record<Template, string>,
    nRange: 'n nhỏ nhất → lớn nhất (tăng dần theo test)',
    valRange: 'Giá trị nhỏ nhất → lớn nhất',
    mLabel: { queries: 'Số truy vấn q', graph: 'Số cạnh m', grid: 'Số cột m' } as Record<string, string>,
    alphabet: 'Bảng chữ cái',
    weighted: 'Có trọng số',
    wall: 'Tỉ lệ ô tường (%)',
    customHint: 'Chương trình đọc từ đầu vào hai số: seed và số thứ tự test (1, 2, …), rồi in ra một test. Dùng seed để test lặp lại được.',
    tests: 'Số test',
    seed: 'Seed',
    name: 'Tên bài (tên file)',
    format: 'Định dạng',
    themis: 'Themis: TestXX/TEN.INP, TEN.OUT',
    cf: 'Codeforces: 01.in, 01.out',
    language: 'Ngôn ngữ',
    codePh: 'Dán mã nguồn vào đây (để trống nếu chỉ cần file .INP).',
    run: 'Sinh test',
    running: 'Đang chạy…',
    download: 'Tải bộ test (.zip)',
    preview: 'Xem trước',
    input: 'Vào',
    output: 'Ra',
    brute: 'Trâu',
    match: 'Lời giải chuẩn và lời giải trâu cho kết quả giống nhau ở cả {n} test.',
    mismatch: 'Khác nhau ở test {i}! Xem dữ liệu bên dưới để tìm lỗi.',
    compileError: 'Lỗi biên dịch ({who})',
    gen: 'chương trình sinh test',
    sol: 'lời giải chuẩn',
    bru: 'lời giải trâu',
    runtime: 'Test {i}: lỗi khi chạy {who} ({why})',
    tle: 'quá thời gian 4 giây',
    exit: 'mã thoát {c}',
    noInput: 'Chưa có dữ liệu vào. Hãy chọn kiểu dữ liệu hoặc viết chương trình sinh test.',
    errors: { rate_limited: 'Bạn bấm hơi nhanh, đợi vài giây nhé.', judge_busy: 'Máy chủ đang bận, thử lại sau ít giây.', too_large: 'Bộ test quá lớn (tối đa khoảng 6 MB). Hãy giảm n hoặc số test.' } as Record<string, string>,
    size: '{n} byte',
  },
  en: {
    title: 'Test generator',
    sub: 'Build test data for programming problems: generate inputs, run a reference solution for outputs, stress-test against a brute force and download a .zip in Themis or Codeforces layout.',
    step1: '1. Input',
    step2: '2. Reference solution (makes the .OUT files)',
    step3: '3. Brute force to compare (optional)',
    template: 'Data shape',
    tpl: {
      array: 'Integer array (n, then n numbers)',
      two: 'Two integers',
      queries: 'Array + q range queries',
      string: 'String',
      perm: 'Permutation of 1..n',
      tree: 'Tree with n vertices',
      graph: 'Connected graph, n vertices, m edges',
      grid: 'n × m grid (., #, S, T)',
      custom: 'My own generator program',
    } as Record<Template, string>,
    nRange: 'smallest → largest n (grows with the test number)',
    valRange: 'Smallest → largest value',
    mLabel: { queries: 'Queries q', graph: 'Edges m', grid: 'Columns m' } as Record<string, string>,
    alphabet: 'Alphabet',
    weighted: 'Weighted',
    wall: 'Wall cells (%)',
    customHint: 'The program reads two numbers, the seed and the test number (1, 2, …), and prints one test. Use the seed so tests are reproducible.',
    tests: 'Tests',
    seed: 'Seed',
    name: 'Problem name (file name)',
    format: 'Layout',
    themis: 'Themis: TestXX/NAME.INP, NAME.OUT',
    cf: 'Codeforces: 01.in, 01.out',
    language: 'Language',
    codePh: 'Paste source code here (leave empty if you only need inputs).',
    run: 'Generate',
    running: 'Running…',
    download: 'Download tests (.zip)',
    preview: 'Preview',
    input: 'In',
    output: 'Out',
    brute: 'Brute',
    match: 'Reference and brute force agree on all {n} tests.',
    mismatch: 'Mismatch on test {i}! See the data below.',
    compileError: 'Compile error ({who})',
    gen: 'generator',
    sol: 'reference solution',
    bru: 'brute force',
    runtime: 'Test {i}: {who} failed ({why})',
    tle: 'time limit 4 s',
    exit: 'exit code {c}',
    noInput: 'No input yet. Pick a data shape or write a generator.',
    errors: { rate_limited: 'Too fast, wait a few seconds.', judge_busy: 'The server is busy, try again shortly.', too_large: 'Tests too large (about 6 MB max). Lower n or the number of tests.' } as Record<string, string>,
    size: '{n} bytes',
  },
};

const norm = (x: string) => x.replace(/\r/g, '').split('\n').map((l) => l.trimEnd()).join('\n').trimEnd();

const CodeBox: React.FC<{ lang: CompilerLanguage; setLang: (l: CompilerLanguage) => void; code: string; setCode: (c: string) => void; placeholder: string; label: string }> = ({
  lang,
  setLang,
  code,
  setCode,
  placeholder,
  label,
}) => (
  <div className="overflow-hidden rounded-xl border border-slate-200">
    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-1.5">
      <span className="text-xs font-semibold text-slate-600">{label}</span>
      <select value={lang} onChange={(e) => setLang(e.target.value as CompilerLanguage)} className="h-7 rounded-md border border-slate-200 bg-white px-1.5 text-xs">
        {LANGS.map((l) => (
          <option key={l} value={l}>
            {LANGUAGE_SPECS[l].label}
          </option>
        ))}
      </select>
    </div>
    <div className="keep-dark bg-slate-950">
      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        spellCheck={false}
        placeholder={placeholder}
        className="block h-48 w-full resize-y bg-transparent p-3 font-mono text-[12.5px] leading-5 text-slate-100 placeholder:text-slate-500 focus:outline-none"
      />
    </div>
  </div>
);

export const TestGenView: React.FC = () => {
  const { lang } = useI18n();
  const s = lang === 'vi' ? S.vi : S.en;
  const [tpl, setTpl] = useState<Template>('array');
  const [p, setP] = useState<Params>({ nMin: 1, nMax: 1000, lo: 1, hi: 1_000_000_000, m: 1000, alphabet: 'abc', weighted: false, wall: 25 });
  const [count, setCount] = useState(10);
  const [seed, setSeed] = useState(2026);
  const [name, setName] = useState('BAI');
  const [format, setFormat] = useState<'themis' | 'cf'>('themis');
  const [genLang, setGenLang] = useState<CompilerLanguage>('python');
  const [genCode, setGenCode] = useState('import sys, random\nseed, test = map(int, sys.stdin.read().split())\nrandom.seed(seed * 1000 + test)\nn = random.randint(1, 10 * test)\nprint(n)\nprint(*[random.randint(1, 10**9) for _ in range(n)])\n');
  const [solLang, setSolLang] = useState<CompilerLanguage>('cpp');
  const [solCode, setSolCode] = useState('');
  const [bruLang, setBruLang] = useState<CompilerLanguage>('python');
  const [bruCode, setBruCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [tests, setTests] = useState<Array<{ input: string; output?: string; brute?: string }>>([]);
  const [verdict, setVerdict] = useState<{ ok: boolean; index: number } | null>(null);
  const [open, setOpen] = useState(0);

  const set = <K extends keyof Params>(k: K, v: Params[K]) => setP((prev) => ({ ...prev, [k]: v }));
  const nFor = (i: number) => (count <= 1 ? p.nMax : Math.round(p.nMin + ((p.nMax - p.nMin) * i) / (count - 1)));

  const errText = (err: unknown) => (err instanceof PracticeApiError ? s.errors[err.code] ?? err.code : err instanceof Error ? err.message : String(err));

  const runProgram = async (who: string, language: CompilerLanguage, code: string, inputs: string[]) => {
    const r = await testgenApi.run(language, code, inputs);
    if (r.compileError) throw new Error(`${s.compileError.replace('{who}', who)}:\n${r.compileError}`);
    r.outputs.forEach((o, i) => {
      if (o.timedOut || o.exitCode !== 0) {
        throw new Error(s.runtime.replace('{i}', String(i + 1)).replace('{who}', who).replace('{why}', o.timedOut ? s.tle : s.exit.replace('{c}', String(o.exitCode))) + (o.stderr ? `\n${o.stderr}` : ''));
      }
    });
    return r.outputs.map((o) => o.stdout);
  };

  const run = async () => {
    setBusy(true);
    setError('');
    setVerdict(null);
    setTests([]);
    try {
      const n = Math.min(MAX_TESTS, Math.max(1, count));
      let inputs: string[];
      if (tpl === 'custom') {
        inputs = await runProgram(s.gen, genLang, genCode, Array.from({ length: n }, (_, i) => `${seed} ${i + 1}\n`));
      } else {
        inputs = Array.from({ length: n }, (_, i) => generateInput(tpl, p, Math.max(1, nFor(i)), seed * 1009 + i));
      }
      let outputs: string[] | undefined;
      let brute: string[] | undefined;
      if (solCode.trim()) outputs = await runProgram(s.sol, solLang, solCode, inputs);
      if (bruCode.trim()) brute = await runProgram(s.bru, bruLang, bruCode, inputs);
      const result = inputs.map((input, i) => ({ input, output: outputs?.[i], brute: brute?.[i] }));
      setTests(result);
      if (outputs && brute) {
        const bad = result.findIndex((t) => norm(t.output ?? '') !== norm(t.brute ?? ''));
        setVerdict({ ok: bad < 0, index: bad });
        setOpen(bad < 0 ? 0 : bad);
      } else setOpen(0);
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  };

  const download = () => {
    const base = (name.trim() || 'BAI').replace(/[^A-Za-z0-9_-]/g, '').toUpperCase() || 'BAI';
    const pad = (i: number) => String(i + 1).padStart(2, '0');
    const files = tests.flatMap((t, i) => {
      const list =
        format === 'themis'
          ? [{ name: `Test${pad(i)}/${base}.INP`, content: t.input }]
          : [{ name: `${pad(i)}.in`, content: t.input }];
      if (t.output !== undefined) list.push(format === 'themis' ? { name: `Test${pad(i)}/${base}.OUT`, content: t.output } : { name: `${pad(i)}.out`, content: t.output });
      return list;
    });
    const blob = new Blob([makeZip(files) as Uint8Array<ArrayBuffer>], { type: 'application/zip' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${base}-tests.zip`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  const sample = useMemo(() => (tpl === 'custom' ? '' : generateInput(tpl, p, Math.min(p.nMin + 4, Math.max(1, p.nMax)), seed)), [tpl, p, seed]);
  const num = 'h-9 w-full rounded-lg border border-slate-200 px-2 text-sm';
  const label = 'block text-xs font-semibold text-slate-600';

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 font-display text-3xl font-semibold tracking-tight text-slate-950">
          <FlaskRound className="h-7 w-7 text-blue-600" aria-hidden="true" />
          {s.title}
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">{s.sub}</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-950">{s.step1}</h2>
          <label className={label}>
            {s.template}
            <select value={tpl} onChange={(e) => setTpl(e.target.value as Template)} className={`${num} mt-1 bg-white`}>
              {(Object.keys(s.tpl) as Template[]).map((k) => (
                <option key={k} value={k}>
                  {s.tpl[k]}
                </option>
              ))}
            </select>
          </label>

          {tpl === 'custom' ? (
            <>
              <p className="text-xs text-slate-500">{s.customHint}</p>
              <CodeBox lang={genLang} setLang={setGenLang} code={genCode} setCode={setGenCode} placeholder="" label={s.gen} />
            </>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {tpl !== 'two' && (
                <div className={label}>
                  {s.nRange}
                  <div className="mt-1 flex gap-2">
                    <input type="number" min={1} value={p.nMin} onChange={(e) => set('nMin', Math.max(1, Number(e.target.value)))} className={num} aria-label="n min" />
                    <input type="number" min={1} value={p.nMax} onChange={(e) => set('nMax', Math.max(1, Number(e.target.value)))} className={num} aria-label="n max" />
                  </div>
                </div>
              )}
              {['array', 'two', 'queries', 'tree', 'graph'].includes(tpl) && (
                <div className={label}>
                  {s.valRange}
                  <div className="mt-1 flex gap-2">
                    <input type="number" value={p.lo} onChange={(e) => set('lo', Number(e.target.value))} className={num} aria-label="min" />
                    <input type="number" value={p.hi} onChange={(e) => set('hi', Number(e.target.value))} className={num} aria-label="max" />
                  </div>
                </div>
              )}
              {s.mLabel[tpl] && (
                <label className={label}>
                  {s.mLabel[tpl]}
                  <input type="number" min={1} value={p.m} onChange={(e) => set('m', Math.max(1, Number(e.target.value)))} className={`${num} mt-1`} />
                </label>
              )}
              {tpl === 'string' && (
                <label className={label}>
                  {s.alphabet}
                  <input value={p.alphabet} onChange={(e) => set('alphabet', e.target.value)} className={`${num} mt-1 font-mono`} />
                </label>
              )}
              {(tpl === 'tree' || tpl === 'graph') && (
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input type="checkbox" checked={p.weighted} onChange={(e) => set('weighted', e.target.checked)} className="h-4 w-4 accent-blue-700" />
                  {s.weighted}
                </label>
              )}
              {tpl === 'grid' && (
                <label className={label}>
                  {s.wall}
                  <input type="number" min={0} max={90} value={p.wall} onChange={(e) => set('wall', Number(e.target.value))} className={`${num} mt-1`} />
                </label>
              )}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-4">
            <label className={label}>
              {s.tests}
              <input type="number" min={1} max={MAX_TESTS} value={count} onChange={(e) => setCount(Math.min(MAX_TESTS, Math.max(1, Number(e.target.value))))} className={`${num} mt-1`} />
            </label>
            <label className={label}>
              {s.seed}
              <div className="mt-1 flex gap-1">
                <input type="number" value={seed} onChange={(e) => setSeed(Number(e.target.value))} className={num} />
                <button type="button" onClick={() => setSeed(Math.floor(Math.random() * 1e6))} aria-label="random seed" className="rounded-lg border border-slate-200 px-2 text-slate-600 hover:bg-slate-50">
                  <Shuffle className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </label>
            <label className={label}>
              {s.name}
              <input value={name} onChange={(e) => setName(e.target.value)} className={`${num} mt-1 font-mono uppercase`} />
            </label>
            <label className={label}>
              {s.format}
              <select value={format} onChange={(e) => setFormat(e.target.value as 'themis' | 'cf')} className={`${num} mt-1 bg-white`}>
                <option value="themis">{s.themis}</option>
                <option value="cf">{s.cf}</option>
              </select>
            </label>
          </div>
          {sample && (
            <div>
              <p className="mb-1 text-xs font-semibold text-slate-600">{s.preview}</p>
              <pre className="max-h-32 overflow-auto rounded-lg bg-slate-50 p-2 font-mono text-xs text-slate-700">{sample.length > 1500 ? `${sample.slice(0, 1500)}…` : sample}</pre>
            </div>
          )}
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-950">{s.step2}</h2>
          <CodeBox lang={solLang} setLang={setSolLang} code={solCode} setCode={setSolCode} placeholder={s.codePh} label={s.sol} />
          <h2 className="font-semibold text-slate-950">{s.step3}</h2>
          <CodeBox lang={bruLang} setLang={setBruLang} code={bruCode} setCode={setBruCode} placeholder={s.codePh} label={s.bru} />
        </section>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" onClick={run} disabled={busy} className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-700 px-6 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
          {busy ? s.running : s.run}
        </button>
        {tests.length > 0 && (
          <button type="button" onClick={download} className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50">
            <Download className="h-4 w-4" aria-hidden="true" />
            {s.download}
          </button>
        )}
        {verdict && (
          <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${verdict.ok ? 'text-emerald-700' : 'text-red-700'}`}>
            {verdict.ok ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <AlertTriangle className="h-4 w-4" aria-hidden="true" />}
            {verdict.ok ? s.match.replace('{n}', String(tests.length)) : s.mismatch.replace('{i}', String(verdict.index + 1))}
          </span>
        )}
      </div>
      {error && <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</pre>}

      {tests.length > 0 && (
        <div className="mt-5 grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
          <ul className="max-h-[420px] overflow-auto rounded-2xl border border-slate-200 bg-white">
            {tests.map((t, i) => {
              const bad = t.brute !== undefined && t.output !== undefined && norm(t.output) !== norm(t.brute);
              return (
                <li key={i} className={i ? 'border-t border-slate-100' : ''}>
                  <button type="button" onClick={() => setOpen(i)} className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm ${open === i ? 'bg-blue-50' : 'hover:bg-slate-50'}`}>
                    <span className={`font-semibold ${bad ? 'text-red-700' : 'text-slate-800'}`}>Test {String(i + 1).padStart(2, '0')}</span>
                    <span className="font-mono text-[11px] text-slate-500">{s.size.replace('{n}', String(t.input.length))}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="grid min-w-0 gap-3 md:grid-cols-3">
            {(
              [
                [s.input, tests[open]?.input],
                [s.output, tests[open]?.output],
                [s.brute, tests[open]?.brute],
              ] as const
            )
              .filter(([, v]) => v !== undefined)
              .map(([lbl, v]) => (
                <div key={lbl} className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <p className="border-b border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">{lbl}</p>
                  <pre className="max-h-[380px] overflow-auto p-3 font-mono text-xs text-slate-800">{v!.length > 20000 ? `${v!.slice(0, 20000)}\n…` : v}</pre>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TestGenView;
