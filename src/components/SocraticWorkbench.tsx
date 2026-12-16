import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Download,
  Eye,
  HelpCircle,
  ImagePlus,
  Lightbulb,
  LineChart,
  Loader2,
  Lock,
  RefreshCw,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { MATH_SYMBOLS } from '../data/stemSamples';
import { localizeSymbolTitle } from '../i18n/content';
import { useI18n, type TKey } from '../i18n/core';
import { parseMathExpression } from '../utils/mathGraph';
import {
  formatSessionMarkdown,
  hasMathNotation,
  type ActionIntent,
  type AssessmentState,
  type HintStyle,
  type ProblemSession,
  type ReasoningMode,
} from '../utils/socraticEngine';
import type { CompilerLanguage } from '../utils/compilerTypes';
import { MathGraphCanvas, type GraphViewport } from './MathGraphCanvas';
import { FormulaBlock, MathText } from './MathText';

interface SocraticWorkbenchProps {
  session: ProblemSession;
  isLoading: boolean;
  isGeneratingProblem: boolean;
  errorMessage: string | null;
  onRetryLastAction: () => void;
  onSendStudentTurn: (
    intent: ActionIntent,
    studentMessage?: string,
    studentImageDataUrl?: string
  ) => void;
  onPracticeSimilar: () => void;
  onChangeHintStyle: (style: HintStyle) => void;
  onChangeReasoningMode: (mode: ReasoningMode) => void;
  onOpenInGraphLab: (expression: string) => void;
  onOpenInCompiler?: (code: string, language: CompilerLanguage) => void;
  onUpdateScratchpad: (text: string) => void;
  onResetToNewProblem: () => void;
}

function getAssessmentLabel(assessment?: AssessmentState): {
  text: TKey;
  toneClass: string;
  Icon: React.ComponentType<{ className?: string }>;
} | null {
  switch (assessment) {
    case 'on_track':
      return {
        text: 'workbench.verified',
        toneClass: 'text-emerald-700',
        Icon: CheckCircle2,
      };
    case 'needs_correction':
      return {
        text: 'workbench.checkReasoning',
        toneClass: 'text-amber-700',
        Icon: AlertCircle,
      };
    case 'solved':
      return {
        text: 'workbench.solutionComplete',
        toneClass: 'text-emerald-700',
        Icon: CheckCircle2,
      };
    default:
      return null;
  }
}

export const SocraticWorkbench: React.FC<SocraticWorkbenchProps> = ({
  session,
  isLoading,
  isGeneratingProblem,
  errorMessage,
  onRetryLastAction,
  onSendStudentTurn,
  onPracticeSimilar,
  onChangeHintStyle,
  onChangeReasoningMode,
  onOpenInGraphLab,
  onOpenInCompiler,
  onUpdateScratchpad,
  onResetToNewProblem,
}) => {
  const { t, lang } = useI18n();
  const [draft, setDraft] = useState('');
  const [stepImageDataUrl, setStepImageDataUrl] = useState<string | undefined>(undefined);
  const [showMathBar, setShowMathBar] = useState(false);
  const [confirmReveal, setConfirmReveal] = useState(false);
  const [modalImageSrc, setModalImageSrc] = useState<string | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  const [graphExpr, setGraphExpr] = useState(session.graphExpression || '');
  const [showGraphCard, setShowGraphCard] = useState(Boolean(session.graphExpression));
  const [graphShowDeriv, setGraphShowDeriv] = useState(false);
  const [graphViewport, setGraphViewport] = useState<GraphViewport>({
    xMin: -5,
    xMax: 5,
    yMin: -5,
    yMax: 5,
  });

  const threadEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const stepFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setGraphExpr(session.graphExpression || '');
    setShowGraphCard(Boolean(session.graphExpression));
  }, [session.id, session.graphExpression]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [session.messages.length, isLoading]);

  const parsedGraphExpr = graphExpr.trim() ? parseMathExpression(graphExpr) : null;
  const activeReasoningMode: ReasoningMode = session.reasoningMode ?? 'standard';

  const completedCount = session.steps.filter((s) => s.status === 'completed').length;
  const totalSteps = Math.max(1, session.steps.length);
  const progressPercent = Math.round((completedCount / totalSteps) * 100);
  const showDraftPreview = hasMathNotation(draft);

  const handleStepImageSelected = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setStepImageDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitStep = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isLoading || (!draft.trim() && !stepImageDataUrl)) return;
    const text = draft.trim() || t('workbench.msgInspectImage');
    const attachedImg = stepImageDataUrl;
    setDraft('');
    setStepImageDataUrl(undefined);
    setConfirmReveal(false);
    onSendStudentTurn('check_step', text, attachedImg);
  };

  const handleInsertSymbol = (snippet: string) => {
    const el = inputRef.current;
    if (!el) {
      setDraft((prev) => prev + snippet);
      return;
    }
    const start = el.selectionStart ?? draft.length;
    const end = el.selectionEnd ?? draft.length;
    const next = draft.slice(0, start) + snippet + draft.slice(end);
    setDraft(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + snippet.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleExportNotes = () => {
    const markdown = formatSessionMarkdown(session, {
      subject: t('export.subject'),
      corePrinciple: t('export.corePrinciple'),
      status: t('export.status'),
      solved: t('workbench.solved'),
      inProgress: t('history.inProgress'),
      problemStatement: t('export.problemStatement'),
      uploadedImage: t('history.uploadedImage'),
      keyFormula: t('export.keyFormula'),
      roadmap: t('workbench.roadmap'),
      dialogue: t('export.dialogue'),
      student: t('export.student'),
      tutor: t('workbench.tutorName'),
      guidingQuestion: t('export.guidingQuestion'),
      scratchpad: t('workbench.scratchpad'),
      subjectName: (subj) => t(`subjects.${subj}`),
    });
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const slug =
      session.title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'study-notes';
    const link = document.createElement('a');
    link.href = url;
    link.download = `principia-${slug}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleTransferScratchpad = () => {
    if (!session.scratchpad.trim()) return;
    setDraft((prev) =>
      prev.trim() ? `${prev.trim()}\n${session.scratchpad.trim()}` : session.scratchpad.trim()
    );
    inputRef.current?.focus();
  };

  const handleCopyMessage = async (msgId: string, content: string, guidingQuestion?: string) => {
    const full = guidingQuestion ? `${content}\n\n${guidingQuestion}` : content;
    try {
      await navigator.clipboard.writeText(full);
      setCopiedMsgId(msgId);
      setTimeout(() => setCopiedMsgId((curr) => (curr === msgId ? null : curr)), 1800);
    } catch {
      // Clipboard may be restricted
    }
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Dialogue Stage */}
        <section
          aria-label={t('workbench.dialogueAria')}
          className="lg:col-span-8 flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden"
        >
          {/* Problem Brief Bar */}
          <div className="border-b border-slate-200 bg-slate-50/70 px-5 py-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="font-medium text-slate-900">
                  {t(`subjects.${session.subject}`)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {t('workbench.stepsCompleted', { done: completedCount, total: totalSteps })}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {session.isFinalSolved
                    ? t('workbench.solved')
                    : t('workbench.activeStep', { n: session.activeStepIndex + 1 })}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={handleExportNotes}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-950 transition-colors whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('workbench.exportNotes')}</span>
                </button>

                <button
                  type="button"
                  onClick={onResetToNewProblem}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-950 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('workbench.changeProblem')}</span>
                </button>
              </div>
            </div>

            <h1 className="font-display text-xl sm:text-2xl font-semibold text-slate-950 text-balance">
              {session.title}
            </h1>

            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
              {session.problemText && (
                <div className="flex-1 text-sm text-slate-700">
                  <MathText
                    text={session.problemText}
                    onOpenCodeInCompiler={onOpenInCompiler}
                  />
                </div>
              )}

              {session.imageDataUrl && (
                <button
                  type="button"
                  onClick={() => setModalImageSrc(session.imageDataUrl ?? null)}
                  className="shrink-0 rounded-lg border border-slate-200 bg-white p-1.5 hover:border-blue-500 transition-colors"
                  aria-label={t('workbench.inspectImage')}
                >
                  <img
                    src={session.imageDataUrl}
                    alt={t('workbench.thumbAlt')}
                    referrerPolicy="no-referrer"
                    className="h-16 w-24 object-cover rounded"
                  />
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Dialogue Thread */}
          <div
            data-testid="dialogue-thread"
            className="flex-1 min-h-[380px] max-h-[560px] overflow-y-auto px-5 py-6 space-y-6 bg-white"
          >
            {session.messages.map((msg) => {
              if (msg.role === 'student') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 space-y-2.5">
                      <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                        <span className="font-medium text-slate-700">{t('workbench.yourAttempt')}</span>
                        {msg.actionIntent === 'smaller_hint' && <span>{t('workbench.reqHint')}</span>}
                        {msg.actionIntent === 'ask_concept' && <span>{t('workbench.reqConcept')}</span>}
                        {msg.actionIntent === 'reveal_solution' && <span>{t('workbench.reqSolution')}</span>}
                      </div>
                      {msg.content && <MathText text={msg.content} />}
                      {msg.imageDataUrl && (
                        <button
                          type="button"
                          onClick={() => setModalImageSrc(msg.imageDataUrl ?? null)}
                          className="block rounded-lg overflow-hidden bg-white p-1"
                          aria-label={t('workbench.inspectStepImg')}
                        >
                          <img
                            src={msg.imageDataUrl}
                            alt={t('workbench.stepWorkAlt')}
                            referrerPolicy="no-referrer"
                            className="max-h-40 w-auto rounded object-contain"
                          />
                        </button>
                      )}
                    </div>
                  </div>
                );
              }

              const badge = getAssessmentLabel(msg.assessment);
              return (
                <div key={msg.id} className="flex justify-start">
                  <div className="max-w-[92%] space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-900">{t('workbench.tutorName')}</span>
                      {typeof msg.stepIndex === 'number' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {t('workbench.stepN', { n: msg.stepIndex + 1 })}
                          </span>
                        </>
                      )}
                      {badge && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className={`inline-flex items-center gap-1 font-medium ${badge.toneClass}`}>
                            <badge.Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t(badge.text)}</span>
                          </span>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleCopyMessage(msg.id, msg.content, msg.guidingQuestion)}
                        aria-label={t('workbench.copyMsg')}
                        className="ml-1 inline-flex items-center gap-1 text-slate-400 hover:text-slate-800 transition-colors"
                      >
                        {copiedMsgId === msg.id ? (
                          <Check className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3 w-3" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    <div className="text-sm sm:text-[15px] text-slate-800 leading-relaxed">
                      <MathText
                        text={msg.content}
                        onOpenCodeInCompiler={onOpenInCompiler}
                      />
                    </div>

                    {msg.guidingQuestion && !session.isFinalSolved && (
                      <div className="rounded-xl border border-blue-200 bg-blue-50/60 px-4 py-3 text-sm text-slate-900">
                        <div className="text-xs font-semibold text-blue-800 mb-1">
                          {t('workbench.nextQuestion')}
                        </div>
                        <MathText text={msg.guidingQuestion} />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {session.isFinalSolved && !isLoading && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-sm font-semibold text-emerald-950">
                    {t('workbench.sessionComplete')}
                  </div>
                  <p className="text-xs text-emerald-900/80">
                    {t('workbench.sessionCompleteDesc')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleExportNotes}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-medium text-emerald-950 hover:bg-emerald-50 transition-colors whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('workbench.exportStudyNotes')}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isGeneratingProblem}
                    onClick={onPracticeSimilar}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${isGeneratingProblem ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>
                      {isGeneratingProblem ? t('workbench.creatingProblem') : t('workbench.practiceSimilar')}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex items-center gap-2.5 text-sm text-slate-600 py-2">
                <Loader2 className="h-4 w-4 animate-spin text-blue-700" aria-hidden="true" />
                <span>{t('workbench.evaluating')}</span>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-amber-300 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 text-sm text-amber-950">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={onRetryLastAction}
                  className="rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-medium text-amber-950 hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0"
                >
                  {t('common.retry')}
                </button>
              </div>
            )}

            <div ref={threadEndRef} />
          </div>

          {/* Student Step Composer */}
          <form
            onSubmit={handleSubmitStep}
            className="border-t border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3"
          >
            <input
              ref={stepFileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => handleStepImageSelected(e.target.files?.[0])}
            />

            {showMathBar && (
              <div className="flex flex-wrap items-center gap-1.5 pb-1">
                {MATH_SYMBOLS.map((sym) => (
                  <button
                    key={sym.label}
                    type="button"
                    title={localizeSymbolTitle(sym.title, lang)}
                    onClick={() => handleInsertSymbol(sym.insert)}
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                  >
                    {sym.label}
                  </button>
                ))}
              </div>
            )}

            {stepImageDataUrl && (
              <div className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-2">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={stepImageDataUrl}
                    alt={t('workbench.previewAlt')}
                    referrerPolicy="no-referrer"
                    className="h-12 w-16 rounded object-cover shrink-0"
                  />
                  <span className="text-xs text-slate-600 truncate">
                    {t('workbench.stepAttached')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setStepImageDataUrl(undefined)}
                  aria-label={t('workbench.removeStepImg')}
                  className="rounded-md p-1 text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <div>
              <label htmlFor="student-step-input" className="sr-only">
                {t('workbench.inputLabel')}
              </label>
              <textarea
                ref={inputRef}
                id="student-step-input"
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmitStep();
                  }
                }}
                placeholder={
                  session.isFinalSolved
                    ? t('workbench.placeholderSolved')
                    : t('workbench.placeholderActive')
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            {showDraftPreview && (
              <div className="rounded-lg bg-white px-3.5 py-2 space-y-0.5">
                <div className="text-[11px] font-medium text-slate-500">
                  {t('workbench.formattedPreview')}
                </div>
                <MathText text={draft} className="text-sm text-slate-900" />
              </div>
            )}

            {confirmReveal && (
              <div className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700">
                <span>
                  {t('workbench.confirmRevealQ')}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmReveal(false)}
                    className="rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {t('workbench.keepSolving')}
                  </button>
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      setConfirmReveal(false);
                      onSendStudentTurn('reveal_solution');
                    }}
                    className="rounded-md bg-slate-900 px-2.5 py-1 font-medium text-white hover:bg-slate-800"
                  >
                    {t('workbench.confirmReveal')}
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isLoading || session.isFinalSolved}
                  onClick={() => onSendStudentTurn('smaller_hint')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Lightbulb className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                  <span>{t('workbench.smallerHint')}</span>
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => onSendStudentTurn('ask_concept')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                  <span>{t('workbench.explainConcept')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowMathBar((v) => !v)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                >
                  {showMathBar ? t('workbench.hideSymbols') : t('workbench.mathSymbols')}
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => stepFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <ImagePlus className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                  <span>{t('workbench.stepPhoto')}</span>
                </button>

                {!session.isFinalSolved && (
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => setConfirmReveal(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-transparent px-2.5 py-2 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('workbench.revealSolution')}</span>
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || (!draft.trim() && !stepImageDataUrl)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('workbench.checkStep')}</span>
              </button>
            </div>
          </form>
        </section>

        {/* Right Rail: Roadmap, Concept Card, Mode Controls & Scratchpad */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Guided Step Roadmap */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-slate-950">
                  {t('workbench.roadmap')}
                </h2>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {completedCount}/{totalSteps}
                </span>
              </div>

              <div
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t('workbench.progressAria')}
                className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden"
              >
                <div
                  className="h-full bg-blue-700 transition-transform duration-200 origin-left"
                  style={{ transform: `scaleX(${progressPercent / 100})` }}
                />
              </div>
            </div>

            <ol className="space-y-2.5" data-testid="step-roadmap">
              {session.steps.map((step, idx) => {
                const isActive = step.status === 'active';
                const isCompleted = step.status === 'completed';

                return (
                  <li
                    key={step.id}
                    className={`rounded-lg border px-3.5 py-2.5 transition-colors ${
                      isActive
                        ? 'border-blue-300 bg-blue-50/50'
                        : isCompleted
                        ? 'border-emerald-200 bg-emerald-50/40'
                        : 'border-slate-200 bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono font-medium tabular-nums text-slate-500">
                            0{idx + 1}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            /
                          </span>
                          <span
                            className={`font-medium ${
                              isCompleted
                                ? 'text-emerald-800'
                                : isActive
                                ? 'text-blue-800'
                                : 'text-slate-500'
                            }`}
                          >
                            {isCompleted
                              ? t('workbench.completed')
                              : isActive
                              ? t('workbench.current')
                              : t('workbench.locked')}
                          </span>
                        </div>
                        <div className="text-sm font-medium text-slate-900">
                          {step.title}
                        </div>
                        <div className="text-xs text-slate-500">{step.concept}</div>
                      </div>

                      <div className="mt-0.5 shrink-0">
                        {isCompleted ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                        ) : isActive ? (
                          <Compass className="h-4 w-4 text-blue-700" aria-hidden="true" />
                        ) : (
                          <Lock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Core Principle & Formula */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-slate-900">
              <BookOpen className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold">{t('workbench.corePrinciple')}</h2>
            </div>
            <div className="text-sm font-medium text-slate-800">
              {session.corePrinciple}
            </div>
            {session.formulaLatex && (
              <div className="rounded-lg bg-slate-50 px-3 py-2.5 text-slate-950 overflow-x-auto">
                <FormulaBlock latex={session.formulaLatex} displayMode={true} />
              </div>
            )}
          </div>

          {/* Interactive Function Graph */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-slate-900">
                <LineChart className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold">
                  {t('workbench.interactiveGraph')}
                </h2>
              </div>

              {showGraphCard ? (
                <button
                  type="button"
                  onClick={() => onOpenInGraphLab(graphExpr.trim() || 'x^3 - 3x')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
                >
                  <span>{t('workbench.openGraphLab')}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (!graphExpr.trim()) setGraphExpr('x^2');
                    setShowGraphCard(true);
                  }}
                  className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
                >
                  {t('workbench.plotExpression')}
                </button>
              )}
            </div>

            {showGraphCard ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="workbench-graph-expr"
                    className="font-mono text-xs font-medium text-blue-700 shrink-0"
                  >
                    f(x) =
                  </label>
                  <input
                    id="workbench-graph-expr"
                    type="text"
                    value={graphExpr}
                    onChange={(e) => setGraphExpr(e.target.value)}
                    placeholder={t('workbench.graphPlaceholder')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                {parsedGraphExpr && !parsedGraphExpr.ok && (
                  <p className="text-xs text-amber-700">{parsedGraphExpr.error}</p>
                )}

                <MathGraphCanvas
                  curves={[
                    {
                      id: 'f',
                      label: 'f(x)',
                      expression: graphExpr,
                      color: '#1D4ED8',
                      visible: Boolean(parsedGraphExpr?.ok),
                    },
                  ]}
                  viewport={graphViewport}
                  onViewportChange={setGraphViewport}
                  showDerivative={graphShowDeriv}
                  tangentX={1}
                  height={220}
                />

                <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={graphShowDeriv}
                      onChange={(e) => setGraphShowDeriv(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-blue-700"
                    />
                    <span>{t('workbench.showDeriv')}</span>
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      setGraphViewport({ xMin: -5, xMax: 5, yMin: -5, yMax: 5 })
                    }
                    className="text-xs font-medium text-slate-500 hover:text-slate-900"
                  >
                    {t('workbench.resetView')}
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                {t('workbench.graphHint')}
              </p>
            )}
          </div>

          {/* Tutor Guidance Settings */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-950">
              {t('workbench.tutorSettings')}
            </h2>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-600">
                {t('intake.guidanceStyle')}
              </span>
              <div className="inline-flex w-full rounded-lg bg-slate-100 p-1">
                {(
                  [
                    { id: 'socratic', label: t('intake.socratic') },
                    { id: 'scaffolding', label: t('intake.scaffolding') },
                  ] as Array<{ id: HintStyle; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeHintStyle(opt.id)}
                    className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      session.hintStyle === opt.id
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-600">
                {t('intake.questionDepth')}
              </span>
              <div className="inline-flex w-full rounded-lg bg-slate-100 p-1">
                {(
                  [
                    { id: 'standard', label: t('intake.standard') },
                    { id: 'very_hard', label: t('intake.veryHard') },
                  ] as Array<{ id: ReasoningMode; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeReasoningMode(opt.id)}
                    className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      activeReasoningMode === opt.id
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Student Scratchpad */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="student-scratchpad"
                className="block font-display text-base font-semibold text-slate-950"
              >
                {t('workbench.scratchpad')}
              </label>

              {session.scratchpad.trim() && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleTransferScratchpad}
                    className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
                  >
                    {t('workbench.sendToStep')}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateScratchpad('')}
                    className="text-xs font-medium text-slate-500 hover:text-slate-900 whitespace-nowrap"
                  >
                    {t('common.clear')}
                  </button>
                </div>
              )}
            </div>
            <textarea
              id="student-scratchpad"
              rows={4}
              value={session.scratchpad}
              onChange={(e) => onUpdateScratchpad(e.target.value)}
              placeholder={t('workbench.scratchPlaceholder')}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
        </aside>
      </div>

      {/* Modal for inspecting uploaded image */}
      {modalImageSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('workbench.uploadedImage')}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setModalImageSrc(null)}
        >
          <div
            className="max-w-3xl w-full rounded-xl border border-slate-200 bg-white p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">
                {t('workbench.uploadedImage')}
              </span>
              <button
                type="button"
                onClick={() => setModalImageSrc(null)}
                className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {t('common.close')}
              </button>
            </div>
            <img
              src={modalImageSrc}
              alt={t('workbench.fullImageAlt')}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] w-auto mx-auto rounded object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};

