import React, { useState } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { STEM_SAMPLES, type StemSampleProblem } from '../data/stemSamples';
import { localizeSample } from '../i18n/content';
import { useI18n } from '../i18n/core';
import {
  type DifficultyLevel,
  type Subject,
} from '../utils/socraticEngine';
import { FormulaBlock, MathText } from './MathText';

interface SampleLibraryViewProps {
  onSelectSample: (sample: StemSampleProblem) => void;
  onGeneratePractice: (opts: {
    subject: Subject;
    difficulty: DifficultyLevel;
    topic?: string;
  }) => void;
  isLoading: boolean;
  isGeneratingProblem: boolean;
  errorMessage: string | null;
}

type FilterOption = 'all' | Subject;

export const SampleLibraryView: React.FC<SampleLibraryViewProps> = ({
  onSelectSample,
  onGeneratePractice,
  isLoading,
  isGeneratingProblem,
  errorMessage,
}) => {
  const { t, lang } = useI18n();
  const [filter, setFilter] = useState<FilterOption>('all');
  const [genSubject, setGenSubject] = useState<Subject>('calculus');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('standard');
  const [topic, setTopic] = useState('');

  const items = (
    filter === 'all' ? STEM_SAMPLES : STEM_SAMPLES.filter((item) => item.subject === filter)
  ).map((item) => localizeSample(item, lang));

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || isGeneratingProblem) return;
    onGeneratePractice({
      subject: genSubject,
      difficulty,
      topic: topic.trim() || undefined,
    });
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-1">
            <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-950">
              {t('library.builderTitle')}
            </h2>
            <p className="text-sm text-slate-600">
              {t('library.builderDesc')}
            </p>
          </div>
        </div>

        <form
          onSubmit={handleGenerate}
          className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <div className="md:col-span-4 space-y-1.5">
            <span className="block text-xs font-medium text-slate-600">{t('library.subject')}</span>
            <div className="inline-flex w-full rounded-lg bg-slate-100 p-1">
              {(['calculus', 'physics', 'chemistry', 'it'] as Subject[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setGenSubject(s)}
                  className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    genSubject === s
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {t(`subjects.${s}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <span className="block text-xs font-medium text-slate-600">{t('library.difficulty')}</span>
            <div className="inline-flex w-full rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'introductory', label: t('library.intro') },
                  { id: 'standard', label: t('library.standard') },
                  { id: 'challenge', label: t('library.challenge') },
                ] as Array<{ id: DifficultyLevel; label: string }>
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDifficulty(d.id)}
                  className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    difficulty === d.id
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <label
              htmlFor="custom-practice-topic"
              className="block text-xs font-medium text-slate-600"
            >
              {t('library.topicLabel')}
            </label>
            <input
              id="custom-practice-topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={t('library.topicPlaceholder')}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={isLoading || isGeneratingProblem}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <RefreshCw
                className={`h-4 w-4 ${isGeneratingProblem ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>
                {isGeneratingProblem ? t('library.generating') : t('library.generate')}
              </span>
            </button>
          </div>
        </form>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
          >
            {errorMessage}
          </div>
        )}
      </section>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950">
            {t('library.libraryTitle')}
          </h1>
          <p className="text-sm text-slate-600">
            {t('library.libraryDesc')}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={t('library.filterAria')}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start"
        >
          {(
            [
              { id: 'all', label: t('common.all') },
              { id: 'calculus', label: t('subjects.calculus') },
              { id: 'physics', label: t('subjects.physics') },
              { id: 'chemistry', label: t('subjects.chemistry') },
              { id: 'it', label: t('subjects.it') },
            ] as Array<{ id: FilterOption; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((sample) => (
          <article
            key={sample.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-slate-800">
                  {t(`subjects.${sample.subject}`)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{sample.level}</span>
              </div>

              <h2 className="font-display text-lg font-semibold text-slate-950">
                {sample.title}
              </h2>

              <div className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-950 overflow-x-auto">
                <FormulaBlock latex={sample.previewFormula} displayMode={false} />
              </div>

              <MathText
                text={sample.problemText}
                className="text-sm text-slate-600"
              />
            </div>

            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => onSelectSample(sample)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800 disabled:opacity-50 whitespace-nowrap"
              >
                <span>{t('library.startSession')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
