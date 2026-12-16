import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Download,
  FlaskConical,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  Terminal,
  Trash2,
} from 'lucide-react';
import {
  COMPILER_TEMPLATES,
  LANGUAGE_SPECS,
  type CompilerLanguage,
  type CompilerRunResult,
  type CompilerTestCase,
} from '../utils/compilerTypes';
import { localizeTemplateTitle } from '../i18n/content';
import { useI18n } from '../i18n/core';
import { runJavaScriptInSandbox } from '../utils/jsWorkerRunner';
import {
  DARK_EDITOR_TOKEN_CLASSES,
  tokenizeCode,
} from '../utils/syntaxHighlight';

const COMPILER_STORAGE_KEY = 'principia_compiler_drafts_v1';

export interface CompilerSeedRequest {
  id: number;
  language: CompilerLanguage;
  code: string;
  stdin?: string;
}

interface CompilerViewProps {
  seedRequest?: CompilerSeedRequest | null;
  onAskTutorAboutCode: (opts: {
    language: CompilerLanguage;
    code: string;
    stdin: string;
    diagnostics: string;
  }) => void;
}

interface SavedLanguageState {
  code: string;
  stdin: string;
  testCases: CompilerTestCase[];
}

function getDefaultForLanguage(lang: CompilerLanguage): SavedLanguageState {
  const tpl = COMPILER_TEMPLATES.find((t) => t.language === lang) ?? COMPILER_TEMPLATES[0];
  return {
    code: tpl.code,
    stdin: tpl.stdin,
    testCases: tpl.testCases.map((tc) => ({ ...tc })),
  };
}

function loadSavedDrafts(): Partial<Record<CompilerLanguage, SavedLanguageState>> {
  try {
    const raw = localStorage.getItem(COMPILER_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export const CompilerView: React.FC<CompilerViewProps> = ({
  seedRequest,
  onAskTutorAboutCode,
}) => {
  const { t, lang } = useI18n();
  const [drafts, setDrafts] = useState<Record<CompilerLanguage, SavedLanguageState>>(() => {
    const saved = loadSavedDrafts();
    return {
      python: saved.python ?? getDefaultForLanguage('python'),
      cpp: saved.cpp ?? getDefaultForLanguage('cpp'),
      c: saved.c ?? getDefaultForLanguage('c'),
      javascript: saved.javascript ?? getDefaultForLanguage('javascript'),
    };
  });

  const [language, setLanguage] = useState<CompilerLanguage>('python');
  const [rightTab, setRightTab] = useState<'console' | 'tests'>('console');
  const [isRunning, setIsRunning] = useState(false);
  const [runResult, setRunResult] = useState<CompilerRunResult | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const editorRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(COMPILER_STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      // Ignore quota errors
    }
  }, [drafts]);

  useEffect(() => {
    if (!seedRequest) return;
    setLanguage(seedRequest.language);
    setDrafts((prev) => ({
      ...prev,
      [seedRequest.language]: {
        ...prev[seedRequest.language],
        code: seedRequest.code,
        stdin: seedRequest.stdin ?? prev[seedRequest.language].stdin,
      },
    }));
    setRunResult(null);
    setRequestError(null);
  }, [seedRequest]);

  const current = drafts[language];
  const spec = LANGUAGE_SPECS[language];
  const lineCount = useMemo(
    () => Math.max(1, current.code.split('\n').length),
    [current.code]
  );
  const highlightedTokens = useMemo(
    () => tokenizeCode(current.code, language),
    [current.code, language]
  );

  const updateCurrent = (patch: Partial<SavedLanguageState>) => {
    setDrafts((prev) => ({
      ...prev,
      [language]: {
        ...prev[language],
        ...patch,
      },
    }));
  };

  const executeRun = async (mode: 'single' | 'tests') => {
    if (isRunning) return;
    if (!current.code.trim()) {
      setRequestError(t('compiler.needCode'));
      return;
    }

    setIsRunning(true);
    setRequestError(null);
    if (mode === 'tests') {
      setRightTab('tests');
    } else {
      setRightTab('console');
    }

    try {
      const testCasesToRun = mode === 'tests' ? current.testCases : undefined;
      if (language === 'javascript') {
        const res = await runJavaScriptInSandbox({
          code: current.code,
          stdin: current.stdin,
          testCases: testCasesToRun,
        });
        setRunResult(res);
        return;
      }

      const response = await fetch('/api/compiler/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          code: current.code,
          stdin: current.stdin,
          testCases: testCasesToRun,
        }),
      });

      const json = (await response.json()) as {
        data?: CompilerRunResult;
        error?: string;
      };

      if (!response.ok || !json.data) {
        throw new Error(json.error || `Compiler execution failed (${response.status}).`);
      }

      setRunResult(json.data);
    } catch (err) {
      setRequestError(
        err instanceof Error ? err.message : t('compiler.execFailed')
      );
    } finally {
      setIsRunning(false);
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      void executeRun('single');
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = `${current.code.slice(0, start)}  ${current.code.slice(end)}`;
      updateCurrent({ code: next });
      requestAnimationFrame(() => {
        el.selectionStart = start + 2;
        el.selectionEnd = start + 2;
      });
    }
  };

  const handleSyncGutterScroll = () => {
    if (editorRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = editorRef.current.scrollTop;
    }
    if (editorRef.current && highlightRef.current) {
      highlightRef.current.scrollTop = editorRef.current.scrollTop;
      highlightRef.current.scrollLeft = editorRef.current.scrollLeft;
    }
  };

  const handleLoadTemplate = (templateId: string) => {
    const tpl = COMPILER_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setLanguage(tpl.language);
    setDrafts((prev) => ({
      ...prev,
      [tpl.language]: {
        code: tpl.code,
        stdin: tpl.stdin,
        testCases: tpl.testCases.map((tc) => ({ ...tc })),
      },
    }));
    setRunResult(null);
    setRequestError(null);
  };

  const handleResetLanguage = () => {
    const fresh = getDefaultForLanguage(language);
    updateCurrent(fresh);
    setRunResult(null);
    setRequestError(null);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard may be restricted
    }
  };

  const handleDownloadSource = () => {
    const blob = new Blob([current.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = spec.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAddTestCase = () => {
    if (current.testCases.length >= 8) return;
    updateCurrent({
      testCases: [
        ...current.testCases,
        {
          id: `tc-${Date.now()}`,
          name: t('compiler.caseN', { n: current.testCases.length + 1 }),
          stdin: '',
          expectedOutput: '',
        },
      ],
    });
  };

  const handleUpdateTestCase = (id: string, patch: Partial<CompilerTestCase>) => {
    updateCurrent({
      testCases: current.testCases.map((tc) => (tc.id === id ? { ...tc, ...patch } : tc)),
    });
  };

  const handleDeleteTestCase = (id: string) => {
    updateCurrent({
      testCases: current.testCases.filter((tc) => tc.id !== id),
    });
  };

  const passedCount = runResult?.testResults
    ? runResult.testResults.filter((r) => r.passed).length
    : 0;
  const totalTestResults = runResult?.testResults?.length ?? 0;

  const diagnosticSummary = runResult
    ? [
        runResult.compileOutput && `Compiler output:\n${runResult.compileOutput}`,
        runResult.stderr && `Runtime stderr:\n${runResult.stderr}`,
        runResult.stdout && `Stdout:\n${runResult.stdout}`,
      ]
        .filter(Boolean)
        .join('\n\n')
    : '';

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header & Starter Templates Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 text-balance">
            {t('compiler.title')}
          </h1>
          <p className="text-sm text-slate-600">
            {t('compiler.desc')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="compiler-template-select" className="text-xs font-medium text-slate-600">
            {t('compiler.starter')}
          </label>
          <select
            id="compiler-template-select"
            value=""
            onChange={(e) => {
              if (e.target.value) handleLoadTemplate(e.target.value);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
          >
            <option value="">{t('compiler.loadTemplate')}</option>
            {COMPILER_TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {localizeTemplateTitle(tpl.id, tpl.title, lang)} ({LANGUAGE_SPECS[tpl.language].label})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main 12-Column Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Code Editor & Execution Controls */}
        <section
          aria-label={t('compiler.editorAria')}
          className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col"
        >
          {/* Editor Toolbar */}
          <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label={t('compiler.langAria')}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-1"
            >
              {(['python', 'cpp', 'c', 'javascript'] as CompilerLanguage[]).map((langId) => {
                const active = language === langId;
                return (
                  <button
                    key={langId}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setLanguage(langId);
                      setRequestError(null);
                    }}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {LANGUAGE_SPECS[langId].label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCode}
                aria-label={t('compiler.copySource')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                {copiedCode ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    <span>{t('common.copied')}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('common.copy')}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadSource}
                aria-label={t('compiler.downloadAria', { file: spec.fileName })}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{spec.fileName}</span>
              </button>

              <button
                type="button"
                onClick={handleResetLanguage}
                aria-label={t('compiler.resetAria')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-950 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('common.reset')}</span>
              </button>
            </div>
          </div>

          {/* Line-Numbered Syntax-Colored Code Surface */}
          <div className="keep-dark relative flex bg-slate-950 text-slate-100 font-mono text-[13px] leading-6 h-[440px]">
            <div
              ref={gutterRef}
              aria-hidden="true"
              className="select-none overflow-hidden border-r border-slate-800 bg-slate-900/70 px-3 py-3 text-right text-xs text-slate-500 tabular-nums leading-6 w-12 shrink-0"
            >
              {Array.from({ length: lineCount }, (_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>

            <div className="relative flex-1 min-w-0 h-full overflow-hidden">
              <pre
                ref={highlightRef}
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-0 overflow-hidden m-0 px-4 py-3 font-mono text-[13px] leading-6 whitespace-pre"
              >
                {highlightedTokens.map((tok, idx) => (
                  <span key={idx} className={DARK_EDITOR_TOKEN_CLASSES[tok.type]}>
                    {tok.value}
                  </span>
                ))}
                {current.code.endsWith('\n') ? ' ' : ''}
              </pre>

              <label htmlFor="compiler-code-editor" className="sr-only">
                {t('compiler.editorLabel', { lang: spec.label })}
              </label>
              <textarea
                ref={editorRef}
                id="compiler-code-editor"
                wrap="off"
                value={current.code}
                onChange={(e) => updateCurrent({ code: e.target.value })}
                onKeyDown={handleEditorKeyDown}
                onScroll={handleSyncGutterScroll}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                className="relative z-10 w-full h-full resize-none bg-transparent px-4 py-3 font-mono text-[13px] leading-6 text-transparent caret-slate-100 selection:bg-blue-500/35 placeholder:text-slate-500 focus:outline-none overflow-auto whitespace-pre"
                placeholder={t('compiler.placeholder', { lang: spec.label })}
              />
            </div>
          </div>

          {/* Editor Footer Action Bar */}
          <div className="border-t border-slate-200 bg-slate-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-xs text-slate-500 whitespace-nowrap">
              <span className="font-mono">{spec.runtimeLabel}</span>
              <span aria-hidden="true">·</span>
              <span>Cmd/Ctrl + Enter</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onAskTutorAboutCode({
                    language,
                    code: current.code,
                    stdin: current.stdin,
                    diagnostics: diagnosticSummary,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                <Compass className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                <span>{t('compiler.tutorDebug')}</span>
              </button>

              <button
                type="button"
                disabled={isRunning || current.testCases.length === 0}
                onClick={() => void executeRun('tests')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                <FlaskConical className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                <span>{t('compiler.runTests', { n: current.testCases.length })}</span>
              </button>

              <button
                type="button"
                disabled={isRunning}
                onClick={() => void executeRun('single')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                {isRunning ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>{t('compiler.running')}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('compiler.compileRun')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Right Zone: Input, Console Output, & Test Case Runner */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Standard Input */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="compiler-stdin-input"
                className="text-xs font-semibold text-slate-800"
              >
                {t('compiler.stdin')}
              </label>
              {current.stdin && (
                <button
                  type="button"
                  onClick={() => updateCurrent({ stdin: '' })}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900"
                >
                  {t('compiler.clearInput')}
                </button>
              )}
            </div>
            <textarea
              id="compiler-stdin-input"
              rows={3}
              value={current.stdin}
              onChange={(e) => updateCurrent({ stdin: e.target.value })}
              placeholder={t('compiler.stdinPlaceholder')}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Output / Test Cases Tabs */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-2.5 flex items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label={t('compiler.resultsAria')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'console'}
                  onClick={() => setRightTab('console')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    rightTab === 'console'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('compiler.outputTab')}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'tests'}
                  onClick={() => setRightTab('tests')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    rightTab === 'tests'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('compiler.testsTab', { n: current.testCases.length })}</span>
                </button>
              </div>

              {runResult && (
                <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                  <span className="text-slate-500">{runResult.durationMs} ms</span>
                </div>
              )}
            </div>

            <div className="p-4 space-y-4">
              {requestError && (
                <div
                  role="alert"
                  className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950 flex items-start gap-2"
                >
                  <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{requestError}</span>
                </div>
              )}

              {rightTab === 'console' && (
                <div className="space-y-3" data-testid="compiler-console-output">
                  {runResult ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                        {runResult.ok ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>
                              {t('compiler.succeeded', { code: runResult.exitCode ?? 0 })}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
                            <AlertCircle className="h-4 w-4" aria-hidden="true" />
                            <span>
                              {runResult.phase === 'compile'
                                ? t('compiler.compileFailed')
                                : runResult.timedOut
                                ? t('compiler.timedOut')
                                : t('compiler.runtimeError', { code: runResult.exitCode ?? 1 })}
                            </span>
                          </span>
                        )}

                        {!runResult.ok && (
                          <button
                            type="button"
                            onClick={() =>
                              onAskTutorAboutCode({
                                language,
                                code: current.code,
                                stdin: current.stdin,
                                diagnostics: diagnosticSummary,
                              })
                            }
                            className="text-xs font-medium text-blue-700 hover:text-blue-800"
                          >
                            {t('compiler.askTutorError')}
                          </button>
                        )}
                      </div>

                      {runResult.compileOutput && (
                        <div className="space-y-1">
                          <div className="text-xs font-medium text-slate-600">
                            {t('compiler.diagnostics')}
                          </div>
                          <pre className="max-h-44 overflow-auto rounded-lg border border-amber-200 bg-amber-50/60 p-3 font-mono text-xs text-amber-950 whitespace-pre-wrap">
                            {runResult.compileOutput}
                          </pre>
                        </div>
                      )}

                      <div className="space-y-1">
                        <div className="text-xs font-medium text-slate-600">
                          {t('compiler.stdout')}
                        </div>
                        <pre className="min-h-[96px] max-h-60 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 whitespace-pre-wrap">
                          {runResult.stdout || t('compiler.noStdout')}
                        </pre>
                      </div>

                      {runResult.stderr && runResult.phase !== 'compile' && (
                        <div className="space-y-1">
                          <div className="text-xs font-medium text-red-700">
                            {t('compiler.stderr')}
                          </div>
                          <pre className="max-h-44 overflow-auto rounded-lg border border-red-200 bg-red-50/70 p-3 font-mono text-xs text-red-900 whitespace-pre-wrap">
                            {runResult.stderr}
                          </pre>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-4 py-8 text-center space-y-1.5">
                      <p className="text-sm font-medium text-slate-700">
                        {t('compiler.readyTitle')}
                      </p>
                      <p className="text-xs text-slate-500">
                        {t('compiler.readyDesc')}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {rightTab === 'tests' && (
                <div className="space-y-3" data-testid="compiler-test-suite">
                  {runResult?.testResults && totalTestResults > 0 && (
                    <div
                      className={`rounded-lg border px-3.5 py-2.5 flex items-center justify-between text-xs font-medium ${
                        passedCount === totalTestResults
                          ? 'border-emerald-200 bg-emerald-50/60 text-emerald-900'
                          : 'border-amber-200 bg-amber-50/70 text-amber-950'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {passedCount === totalTestResults ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-amber-700" aria-hidden="true" />
                        )}
                        <span className="font-mono tabular-nums">
                          {t('compiler.passedSummary', { passed: passedCount, total: totalTestResults })}
                        </span>
                      </span>
                      <span className="font-mono tabular-nums text-slate-600">
                        {t('compiler.msTotal', { ms: runResult.durationMs })}
                      </span>
                    </div>
                  )}

                  {runResult && runResult.phase === 'compile' && (
                    <pre className="max-h-40 overflow-auto rounded-lg border border-red-200 bg-red-50/70 p-3 font-mono text-xs text-red-900 whitespace-pre-wrap">
                      {runResult.compileOutput || runResult.stderr}
                    </pre>
                  )}

                  <div className="space-y-3 max-h-[340px] overflow-y-auto pr-0.5">
                    {current.testCases.map((tc, idx) => {
                      const result = runResult?.testResults?.find((r) => r.id === tc.id);
                      return (
                        <div
                          key={tc.id}
                          className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono text-xs text-slate-500 tabular-nums">
                                #{idx + 1}
                              </span>
                              <input
                                type="text"
                                value={tc.name}
                                aria-label={t('compiler.tcNameAria', { n: idx + 1 })}
                                onChange={(e) =>
                                  handleUpdateTestCase(tc.id, { name: e.target.value })
                                }
                                className="min-w-0 bg-transparent text-xs font-semibold text-slate-900 focus:outline-none focus:underline"
                              />
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {result && (
                                <span
                                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                                    result.passed ? 'text-emerald-700' : 'text-red-700'
                                  }`}
                                >
                                  {result.passed ? (
                                    <>
                                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>{t('compiler.pass')}</span>
                                    </>
                                  ) : (
                                    <>
                                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>{t('compiler.fail')}</span>
                                    </>
                                  )}
                                </span>
                              )}

                              {current.testCases.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTestCase(tc.id)}
                                  aria-label={t('compiler.removeAria', { name: tc.name })}
                                  className="text-slate-400 hover:text-red-600 transition-colors"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <span className="block text-[11px] font-medium text-slate-500">
                                {t('compiler.inputStdin')}
                              </span>
                              <textarea
                                rows={2}
                                value={tc.stdin}
                                aria-label={t('compiler.inputAria', { name: tc.name })}
                                onChange={(e) =>
                                  handleUpdateTestCase(tc.id, { stdin: e.target.value })
                                }
                                className="w-full rounded border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
                              />
                            </div>

                            <div className="space-y-1">
                              <span className="block text-[11px] font-medium text-slate-500">
                                {t('compiler.expectedStdout')}
                              </span>
                              <textarea
                                rows={2}
                                value={tc.expectedOutput}
                                aria-label={t('compiler.expectedAria', { name: tc.name })}
                                onChange={(e) =>
                                  handleUpdateTestCase(tc.id, {
                                    expectedOutput: e.target.value,
                                  })
                                }
                                className="w-full rounded border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
                              />
                            </div>
                          </div>

                          {result && !result.passed && (
                            <div className="rounded border border-red-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-red-900 space-y-0.5">
                              <div>
                                {t('compiler.actual', { v: result.actualOutput.trim() || t('compiler.empty') })}
                              </div>
                              {result.stderr && (
                                <div className="text-red-700">Err: {result.stderr.trim()}</div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {current.testCases.length < 8 && (
                    <button
                      type="button"
                      onClick={handleAddTestCase}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 py-2 text-xs font-medium text-slate-600 hover:border-blue-500 hover:text-blue-700 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('compiler.addCase')}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
