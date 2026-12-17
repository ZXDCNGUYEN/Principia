import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Camera, Code2, Compass, Flame, ImagePlus, RefreshCw, Target, Upload, X } from 'lucide-react';
import { MATH_SYMBOLS, MATH_TOPICS, STEM_SAMPLES, type MathTopic, type StemSampleProblem } from '../data/stemSamples';
import { localizeSample, localizeSymbolTitle } from '../i18n/content';
import { useI18n } from '../i18n/core';
import {
  hasMathNotation,
  type DifficultyLevel,
  type HintStyle,
  type ProblemSession,
  type ReasoningMode,
  type Subject,
} from '../utils/socraticEngine';
import { FormulaBlock, MathText } from './MathText';

interface ProblemIntakeProps {
  subject: Subject;
  onSubjectChange: (subject: Subject) => void;
  problemText: string;
  onProblemTextChange: (text: string) => void;
  imageDataUrl?: string;
  onImageChange: (dataUrl: string | undefined) => void;
  hintStyle: HintStyle;
  onHintStyleChange: (style: HintStyle) => void;
  reasoningMode: ReasoningMode;
  onReasoningModeChange: (mode: ReasoningMode) => void;
  onStartTutoring: () => void;
  onSelectSample: (sample: StemSampleProblem) => void;
  onGeneratePractice: (opts: {
    subject: Subject;
    difficulty: DifficultyLevel;
    topic?: string;
  }) => void;
  isLoading: boolean;
  isGeneratingProblem: boolean;
  errorMessage: string | null;
  recentSessions?: ProblemSession[];
  onResumeRecentSession?: (session: ProblemSession) => void;
  /** Shown when signed in. */
  greetingName?: string;
  savedToAccount?: boolean;
  todaySteps?: number;
  dailyGoal?: number;
  streak?: number;
  /** Incremented by the New Problem button to focus the problem box. */
  focusSignal?: number;
  /** Opens the code practice area (shown when the IT subject is selected). */
  onOpenPractice?: () => void;
}

const SUBJECTS: Subject[] = ['calculus', 'physics', 'chemistry', 'it'];

export const ProblemIntake: React.FC<ProblemIntakeProps> = ({
  subject,
  onSubjectChange,
  problemText,
  onProblemTextChange,
  imageDataUrl,
  onImageChange,
  hintStyle,
  onHintStyleChange,
  reasoningMode,
  onReasoningModeChange,
  onStartTutoring,
  onSelectSample,
  onGeneratePractice,
  isLoading,
  isGeneratingProblem,
  errorMessage,
  recentSessions = [],
  onResumeRecentSession,
  greetingName,
  savedToAccount = false,
  todaySteps = 0,
  dailyGoal = 10,
  streak = 0,
  focusSignal = 0,
  onOpenPractice,
}) => {
  const { t, lang } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!focusSignal) return;
    const id = window.setTimeout(() => textareaRef.current?.focus({ preventScroll: true }), 80);
    return () => window.clearTimeout(id);
  }, [focusSignal]);

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    // Phone photos can be 5–10 MB: scale down to 1600 px and re-encode as JPEG.
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        onImageChange(canvas.toDataURL('image/jpeg', 0.88));
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      const reader = new FileReader();
      reader.onload = () => typeof reader.result === 'string' && onImageChange(reader.result);
      reader.readAsDataURL(file);
    };
    img.src = url;
  };

  // Paste a screenshot of the problem with Ctrl+V anywhere on the page.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = [...(e.clipboardData?.items ?? [])].find((i) => i.type.startsWith('image/'));
      const file = item?.getAsFile();
      if (file) {
        e.preventDefault();
        handleFileSelected(file);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  });

  const handleInsertSymbol = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      onProblemTextChange(problemText + snippet);
      return;
    }
    const start = el.selectionStart ?? problemText.length;
    const end = el.selectionEnd ?? problemText.length;
    const next = problemText.slice(0, start) + snippet + problemText.slice(end);
    onProblemTextChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + snippet.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const [mathTopic, setMathTopic] = useState<MathTopic | 'all'>('all');
  const filteredSamples = STEM_SAMPLES.filter(
    (s) => s.subject === subject && (subject !== 'calculus' || mathTopic === 'all' || (s.mathTopic ?? 'analysis') === mathTopic)
  ).map((s) => localizeSample(s, lang));
  const showPreview = hasMathNotation(problemText);

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            {greetingName && (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium text-slate-800">{t('intake.greeting', { name: greetingName })}</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-800 ring-1 ring-blue-100">
                  <Target className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="tabular-nums">{t('intake.goalCard', { done: todaySteps, goal: dailyGoal })}</span>
                </span>
                {streak > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-700 ring-1 ring-orange-100">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('nav.streak', { n: streak })}
                  </span>
                )}
              </div>
            )}
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 text-balance max-w-2xl">
              {t('intake.title')}
            </h1>
            <p className="text-base text-slate-600 max-w-xl leading-relaxed">
              {t('intake.subtitle')}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label={t('intake.subjectAria')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
              >
                {SUBJECTS.map((subj) => {
                  const active = subject === subj;
                  return (
                    <button
                      key={subj}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onSubjectChange(subj)}
                      className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        active
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {t(`subjects.${subj}`)}
                    </button>
                  );
                })}
              </div>

              <span className="text-xs text-slate-500">
                {t('intake.oneStep')}
              </span>
            </div>

            {subject === 'calculus' && (
              <div role="radiogroup" aria-label={t('mathTopics.aria')} className="-mt-2 flex flex-wrap gap-1.5">
                {(['all', ...MATH_TOPICS] as const).map((topic) => {
                  const active = mathTopic === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setMathTopic(topic)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        active ? 'border-blue-300 bg-blue-50 text-blue-800' : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t(`mathTopics.${topic}`)}
                    </button>
                  );
                })}
              </div>
            )}

            {subject === 'it' && onOpenPractice && (
              <div className="-mt-2 flex flex-wrap items-center gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3">
                <Code2 className="h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-950">{t('practice.inStudioTitle')}</p>
                  <p className="text-xs text-slate-600">{t('practice.inStudioDesc')}</p>
                </div>
                <button type="button" onClick={onOpenPractice} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">
                  {t('practice.openPractice')}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            <div className="space-y-2">
              <label
                htmlFor="problem-statement-input"
                className="block text-sm font-medium text-slate-800"
              >
                {t('intake.problemLabel')}
              </label>
              <textarea
                ref={textareaRef}
                id="problem-statement-input"
                rows={4}
                value={problemText}
                onChange={(e) => onProblemTextChange(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    e.preventDefault();
                    if (!isLoading && !isGeneratingProblem && (problemText.trim() || imageDataUrl)) {
                      onStartTutoring();
                    }
                  }
                }}
                placeholder={t('intake.placeholder')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />

              {showPreview && (
                <div
                  data-testid="intake-math-preview"
                  className="rounded-lg bg-slate-50 px-3.5 py-2.5 space-y-1"
                >
                  <div className="text-[11px] font-medium text-slate-500">
                    {t('intake.preview')}
                  </div>
                  <MathText text={problemText} className="text-sm text-slate-900" />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs text-slate-500 mr-1">{t('intake.insertSymbol')}</span>
                {MATH_SYMBOLS.map((sym) => (
                  <button
                    key={sym.label}
                    type="button"
                    title={localizeSymbolTitle(sym.title, lang)}
                    onClick={() => handleInsertSymbol(sym.insert)}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs text-slate-700 hover:bg-slate-100 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0"
                  >
                    {sym.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-800">
                  {t('intake.attachLabel')}
                </span>
                {imageDataUrl && (
                  <button
                    type="button"
                    onClick={() => onImageChange(undefined)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-950"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('intake.removeImage')}
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                id="problem-image-upload"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => handleFileSelected(e.target.files?.[0])}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                onChange={(e) => handleFileSelected(e.target.files?.[0])}
              />

              {imageDataUrl ? (
                <div className="relative overflow-hidden rounded-lg bg-slate-50 p-3">
                  <img
                    src={imageDataUrl}
                    alt={t('intake.uploadedAlt')}
                    referrerPolicy="no-referrer"
                    className="max-h-56 w-auto rounded object-contain mx-auto"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleFileSelected(e.dataTransfer.files?.[0]);
                  }}
                  className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-dashed border-slate-300 bg-slate-50/60 px-4 py-4 text-sm text-slate-600 hover:border-blue-500 hover:bg-blue-50/30 hover:text-slate-900 transition-colors"
                >
                  <Upload className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  <span>{t('intake.uploadPrompt')}</span>
                </button>
              )}
              {!imageDataUrl && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:border-blue-500 hover:text-blue-700"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('intake.camera')}
                  </button>
                  <span>{t('intake.pasteHint')}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full sm:w-auto sm:flex-1">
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
                        onClick={() => onHintStyleChange(opt.id)}
                        className={`flex-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          hintStyle === opt.id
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
                        onClick={() => onReasoningModeChange(opt.id)}
                        className={`flex-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          reasoningMode === opt.id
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

              <div className="text-xs text-slate-500 sm:text-right sm:max-w-[200px]">
                {reasoningMode === 'very_hard'
                  ? t('intake.deepHint')
                  : t('intake.supportsHint')}
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
              >
                {errorMessage}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ImagePlus className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                <span>{t('intake.lockedHint')}</span>
              </div>

              <button
                type="button"
                disabled={isLoading || isGeneratingProblem || (!problemText.trim() && !imageDataUrl)}
                onClick={onStartTutoring}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>{isLoading ? t('intake.preparing') : t('intake.start')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {recentSessions.length > 0 && onResumeRecentSession && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-slate-950">
                  {t('intake.continueRecent')}
                </h2>
                <span className="text-xs text-slate-500">
                  {savedToAccount ? t('intake.savedToAccount') : t('intake.savedLocally')}
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {recentSessions.slice(0, 2).map((item) => {
                  const done = item.steps.filter((s) => s.status === 'completed').length;
                  const total = Math.max(1, item.steps.length);
                  return (
                    <div
                      key={item.id}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-slate-500 font-mono tabular-nums">
                          {t(`subjects.${item.subject}`)} · {t('intake.stepsCount', { done, total })}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onResumeRecentSession(item)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
                      >
                        <span>{t('common.resume')}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <aside className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-slate-950">
              {t('intake.trySample', { subject: t(`subjects.${subject}`) })}
            </h2>
            <button
              type="button"
              disabled={isLoading || isGeneratingProblem}
              onClick={() =>
                onGeneratePractice({ subject, difficulty: 'standard', topic: subject === 'calculus' && mathTopic !== 'all' ? mathTopic : undefined })
              }
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isGeneratingProblem ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>
                {isGeneratingProblem ? t('intake.generating') : t('intake.generateCustom')}
              </span>
            </button>
          </div>

          <div className="space-y-3">
            {filteredSamples.map((sample) => (
              <div
                key={sample.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-3 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-1">
                  <div className="text-xs text-slate-500">{sample.level}</div>
                  <h3 className="text-base font-semibold text-slate-950">
                    {sample.title}
                  </h3>
                </div>

                <div className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-900 overflow-x-auto">
                  <FormulaBlock latex={sample.previewFormula} displayMode={false} />
                </div>

                <MathText
                  text={sample.problemText}
                  className="text-sm text-slate-600"
                />

                <div className="pt-1">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => onSelectSample(sample)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800 disabled:opacity-50 whitespace-nowrap"
                  >
                    <span>{t('intake.workThrough')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">
              {t('intake.howTitle')}
            </h3>
            <ol className="space-y-1.5 text-sm text-slate-600 list-decimal list-inside">
              <li>{t('intake.how1')}</li>
              <li>{t('intake.how2')}</li>
              <li>{t('intake.how3')}</li>
              <li>{t('intake.how4')}</li>
            </ol>
          </div>
        </aside>
      </section>
    </div>
  );
};
