import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Circle, Copy, Lightbulb, Loader2, Send, Trash2, X, XCircle } from 'lucide-react';
import { CODE_PROBLEMS, type CodeDifficulty, type CodeProblem } from '../data/codeProblems';
import { CODE_TESTS } from '../data/codeTests';
import { useI18n } from '../i18n/core';
import { LANGUAGE_SPECS, type CompilerLanguage, type CompilerRunResult, type CompilerTestCase } from '../utils/compilerTypes';
import { runJavaScriptInSandbox } from '../utils/jsWorkerRunner';
import { MathText } from './MathText';

const CODE_KEY = (id: string) => `principia_practice_code_${id}_v1`;
const SOLVED_KEY = 'principia_practice_solved_v1';
const LANG_KEY = 'principia_practice_lang_v1';

type Verdict = 'AC' | 'WA' | 'TLE' | 'RE' | 'CE';

interface JudgeOutcome {
  verdict: Verdict;
  language: CompilerLanguage;
  passed: number;
  total: number;
  compileLog: string;
  rows: Array<{ verdict: Verdict; durationMs: number; isSample: boolean; expected: string; got: string; stderr: string }>;
}

const DIFF_CLS: Record<CodeDifficulty, string> = {
  easy: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  medium: 'bg-amber-50 text-amber-800 ring-amber-200',
  hard: 'bg-red-50 text-red-800 ring-red-200',
};

const VERDICT_CLS: Record<Verdict, string> = {
  AC: 'text-emerald-700',
  WA: 'text-red-700',
  TLE: 'text-amber-700',
  RE: 'text-orange-700',
  CE: 'text-red-700',
};

function readSolved(): Record<string, true> {
  try {
    return JSON.parse(localStorage.getItem(SOLVED_KEY) || '{}');
  } catch {
    return {};
  }
}

async function judge(problem: CodeProblem, language: CompilerLanguage, code: string): Promise<JudgeOutcome> {
  const tests: CompilerTestCase[] = (CODE_TESTS[problem.id] ?? []).map((tc, i) => ({
    id: `t${i + 1}`,
    name: `Test ${i + 1}`,
    stdin: tc.stdin,
    expectedOutput: tc.expectedOutput,
  }));
  let result: CompilerRunResult;
  if (language === 'javascript') {
    result = await runJavaScriptInSandbox({ code, testCases: tests });
  } else {
    const response = await fetch('/api/compiler/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language, code, stdin: '', testCases: tests }),
    });
    const json = (await response.json()) as { data?: CompilerRunResult; error?: string };
    if (!response.ok || !json.data) throw new Error(json.error || `HTTP ${response.status}`);
    result = json.data;
  }
  if (result.phase === 'compile' && !result.ok) {
    return { verdict: 'CE', language, passed: 0, total: tests.length, compileLog: result.compileOutput || result.stderr, rows: [] };
  }
  const rows = (result.testResults ?? []).map((r, i) => {
    const verdict: Verdict = r.passed ? 'AC' : r.timedOut ? 'TLE' : r.exitCode !== 0 ? 'RE' : 'WA';
    return { verdict, durationMs: r.durationMs, isSample: i === 0, expected: r.expectedOutput, got: r.actualOutput, stderr: r.stderr };
  });
  const firstBad = rows.find((r) => r.verdict !== 'AC');
  return {
    verdict: firstBad ? firstBad.verdict : 'AC',
    language,
    passed: rows.filter((r) => r.verdict === 'AC').length,
    total: tests.length,
    compileLog: result.compileOutput,
    rows,
  };
}

const CopyButton: React.FC<{ text: string }> = ({ text }) => {
  const { t } = useI18n();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          window.setTimeout(() => setDone(false), 1200);
        });
      }}
      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
    >
      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      {done ? t('common.copied') : t('common.copy')}
    </button>
  );
};

export const CodePracticeView: React.FC<{
  onOpenLecture: (lectureId: string) => void;
  onAskTutor: (prompt: string) => void;
  initialProblemId?: string | null;
}> = ({ onOpenLecture, onAskTutor, initialProblemId }) => {
  const { t, lang } = useI18n();
  const L = lang === 'vi' ? 'vi' : 'en';
  const [filter, setFilter] = useState<CodeDifficulty | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>(initialProblemId || CODE_PROBLEMS[0].id);
  const [solved, setSolved] = useState<Record<string, true>>(readSolved);
  const [code, setCode] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [language, setLanguage] = useState<CompilerLanguage>(() => (localStorage.getItem(LANG_KEY) as CompilerLanguage) || 'cpp');
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<JudgeOutcome | null>(null);
  const [error, setError] = useState<string | null>(null);

  const problem = CODE_PROBLEMS.find((p) => p.id === selectedId) ?? CODE_PROBLEMS[0];
  const sample = CODE_TESTS[problem.id]?.[0];
  const list = useMemo(() => CODE_PROBLEMS.filter((p) => filter === 'all' || p.difficulty === filter), [filter]);

  useEffect(() => {
    if (initialProblemId) setSelectedId(initialProblemId);
  }, [initialProblemId]);

  useEffect(() => {
    setCode(localStorage.getItem(CODE_KEY(problem.id)) ?? '');
    setOutcome(null);
    setError(null);
  }, [problem.id]);

  const updateCode = (value: string) => {
    setCode(value);
    try {
      localStorage.setItem(CODE_KEY(problem.id), value);
    } catch {
      /* ignore */
    }
  };

  const submit = async () => {
    setDialogOpen(false);
    setBusy(true);
    setError(null);
    setOutcome(null);
    localStorage.setItem(LANG_KEY, language);
    try {
      const res = await judge(problem, language, code);
      setOutcome(res);
      if (res.verdict === 'AC') {
        const next = { ...readSolved(), [problem.id]: true as const };
        localStorage.setItem(SOLVED_KEY, JSON.stringify(next));
        setSolved(next);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = code.slice(0, start) + '    ' + code.slice(end);
      updateCode(next);
      requestAnimationFrame(() => el.setSelectionRange(start + 4, start + 4));
    }
  };

  const tutorPrompt = `${t('practice.tutorPrompt')}\n\n**${problem.title[L]}**\n\n${problem.statement[L]}\n\n${t('practice.input')}: ${problem.input[L]}\n${t('practice.output')}: ${problem.output[L]}${
    code.trim() ? `\n\n\`\`\`\n${code.trim()}\n\`\`\`` : ''
  }`;

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950">{t('practice.title')}</h1>
        <p className="mt-1 text-sm text-slate-600">{t('practice.subtitle')}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        {/* Problem list */}
        <aside className="space-y-3">
          <div role="radiogroup" aria-label={t('practice.filterAria')} className="flex flex-wrap gap-1.5">
            {(['all', 'easy', 'medium', 'hard'] as const).map((d) => (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={filter === d}
                onClick={() => setFilter(d)}
                className={`rounded-full border px-3 py-1 text-xs font-medium ${
                  filter === d ? 'border-blue-300 bg-blue-50 text-blue-800' : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                }`}
              >
                {t(`practice.${d}`)}
              </button>
            ))}
          </div>
          <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {list.map((p, i) => {
              const active = p.id === problem.id;
              return (
                <li key={p.id} className={i ? 'border-t border-slate-100' : ''}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    aria-current={active ? 'true' : undefined}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left ${active ? 'bg-blue-50' : 'hover:bg-slate-50'}`}
                  >
                    {solved[p.id] ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-label={t('practice.solved')} />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-900">{p.title[L]}</span>
                      <span className="block truncate font-mono text-[11px] text-slate-500">{p.tags.join(' · ')}</span>
                    </span>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${DIFF_CLS[p.difficulty]}`}>
                      {t(`practice.${p.difficulty}`)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Problem + editor */}
        <section className="min-w-0 space-y-5">
          <article className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">{problem.title[L]}</h2>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className={`rounded-full px-2 py-0.5 font-semibold ring-1 ${DIFF_CLS[problem.difficulty]}`}>{t(`practice.${problem.difficulty}`)}</span>
                  <span>
                    {t('practice.limits')}: <span className="font-mono">{problem.limits}</span>
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {problem.lecture && (
                  <button
                    type="button"
                    onClick={() => onOpenLecture(problem.lecture!)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    {t('practice.readLecture')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onAskTutor(tutorPrompt)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  {t('practice.askTutor')}
                </button>
              </div>
            </div>
            <MathText text={problem.statement[L]} className="mt-4 text-[15px] text-slate-800" />
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-950">{t('practice.input')}</h3>
                <MathText text={problem.input[L]} className="mt-1 text-sm text-slate-700" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-950">{t('practice.output')}</h3>
                <MathText text={problem.output[L]} className="mt-1 text-sm text-slate-700" />
              </div>
            </div>
            {sample && (
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {[
                  { label: t('practice.sampleInput'), text: sample.stdin },
                  { label: t('practice.sampleOutput'), text: sample.expectedOutput },
                ].map((b) => (
                  <div key={b.label} className="overflow-hidden rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-1.5">
                      <span className="text-xs font-semibold text-slate-600">{b.label}</span>
                      <CopyButton text={b.text} />
                    </div>
                    <pre className="max-h-48 overflow-auto px-3 py-2 font-mono text-xs leading-relaxed text-slate-800">{b.text}</pre>
                  </div>
                ))}
              </div>
            )}
          </article>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
              <span className="text-sm font-semibold text-slate-900">{t('practice.yourCode')}</span>
              <button
                type="button"
                onClick={() => updateCode('')}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t('practice.reset')}
              </button>
            </div>
            <div className="keep-dark bg-slate-950">
              <textarea
                value={code}
                onChange={(e) => updateCode(e.target.value)}
                onKeyDown={onKeyDown}
                spellCheck={false}
                placeholder={t('practice.codePlaceholder')}
                aria-label={t('practice.yourCode')}
                className="block h-[380px] w-full resize-y bg-transparent p-4 font-mono text-[13px] leading-6 text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-4 py-3">
              {outcome && <span className="text-xs text-slate-500">{t('practice.lastLang', { lang: LANGUAGE_SPECS[outcome.language].label })}</span>}
              <button
                type="button"
                disabled={!code.trim() || busy}
                onClick={() => setDialogOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
                {busy ? t('practice.judging') : t('practice.submit')}
              </button>
            </div>
          </div>

          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>}

          {outcome && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5" aria-live="polite">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className={`flex items-center gap-2 text-lg font-semibold ${VERDICT_CLS[outcome.verdict]}`}>
                  {outcome.verdict === 'AC' ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> : <XCircle className="h-5 w-5" aria-hidden="true" />}
                  {t(`practice.${outcome.verdict}`)}
                </div>
                <span className="text-sm text-slate-600">{t('practice.passed', { p: outcome.passed, t: outcome.total })}</span>
              </div>
              {outcome.verdict === 'CE' && outcome.compileLog && (
                <pre className="keep-dark mt-4 max-h-64 overflow-auto rounded-xl bg-slate-950 p-3 font-mono text-xs text-red-300">{outcome.compileLog}</pre>
              )}
              {outcome.rows.length > 0 && (
                <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {outcome.rows.map((r, i) => (
                    <li key={i} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs">
                      <span className="text-slate-600">{r.isSample ? t('practice.sampleTest', { n: i + 1 }) : t('practice.test', { n: i + 1 })}</span>
                      <span className={`font-mono font-semibold ${VERDICT_CLS[r.verdict]}`}>
                        {r.verdict} · {Math.round(r.durationMs)}ms
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {outcome.rows[0] && outcome.rows[0].verdict !== 'AC' && (
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <div>
                    <div className="mb-1 text-xs font-semibold text-slate-600">{t('practice.expected')}</div>
                    <pre className="max-h-40 overflow-auto rounded-lg bg-slate-50 p-2 font-mono text-xs text-slate-800">{outcome.rows[0].expected}</pre>
                  </div>
                  <div>
                    <div className="mb-1 text-xs font-semibold text-slate-600">{t('practice.got')}</div>
                    <pre className="max-h-40 overflow-auto rounded-lg bg-slate-50 p-2 font-mono text-xs text-slate-800">
                      {outcome.rows[0].got || outcome.rows[0].stderr}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {dialogOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4"
          onMouseDown={(e) => e.target === e.currentTarget && setDialogOpen(false)}
        >
          <div role="dialog" aria-modal="true" aria-label={t('practice.submitTitle')} className="auth-pop w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">{t('practice.submitTitle')}</h2>
                <p className="mt-0.5 text-sm text-slate-600">{problem.title[L]}</p>
              </div>
              <button type="button" onClick={() => setDialogOpen(false)} aria-label={t('common.close')} className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-5 text-sm font-semibold text-slate-900">{t('practice.chooseLang')}</p>
            <div role="radiogroup" className="mt-2 grid grid-cols-2 gap-2">
              {(Object.keys(LANGUAGE_SPECS) as CompilerLanguage[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  aria-checked={language === l}
                  onClick={() => setLanguage(l)}
                  className={`rounded-xl border px-3 py-2.5 text-left text-sm font-semibold ${
                    language === l ? 'border-blue-400 bg-blue-50 text-blue-900' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {LANGUAGE_SPECS[l].label}
                  <span className="block text-[11px] font-normal text-slate-500">{LANGUAGE_SPECS[l].runtimeLabel}</span>
                </button>
              ))}
            </div>
            {language === 'javascript' && <p className="mt-3 text-xs text-slate-500">{t('practice.jsNote')}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setDialogOpen(false)} className="h-10 rounded-xl px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100">
                {t('practice.cancel')}
              </button>
              <button type="button" onClick={() => void submit()} className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800">
                <Send className="h-4 w-4" aria-hidden="true" />
                {t('practice.confirmSubmit')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
