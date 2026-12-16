import React from 'react';
import { BookOpen, Sparkles } from 'lucide-react';
import type { StemSampleProblem } from '../data/stemSamples';
import { useI18n } from '../i18n/core';
import type { DifficultyLevel, Subject } from '../utils/socraticEngine';
import { FormulaSheetView } from './FormulaSheetView';
import { SampleLibraryView } from './SampleLibraryView';

export type LibraryTab = 'samples' | 'formulas';

interface LibraryViewProps {
  activeTab: LibraryTab;
  onTabChange: (tab: LibraryTab) => void;
  onSelectSample: (sample: StemSampleProblem) => void;
  onGeneratePractice: (opts: {
    subject: Subject;
    difficulty: DifficultyLevel;
    topic?: string;
  }) => void;
  onPracticeFormula: (subject: Subject, formulaName: string) => void;
  isLoading: boolean;
  isGeneratingProblem: boolean;
  errorMessage: string | null;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  activeTab,
  onTabChange,
  onSelectSample,
  onGeneratePractice,
  onPracticeFormula,
  isLoading,
  isGeneratingProblem,
  errorMessage,
}) => {
  const { t } = useI18n();
  return (
    <div>
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label={t('library.tabsAria')}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'samples'}
              onClick={() => onTabChange('samples')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'samples'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
              <span>{t('library.samplesTab')}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'formulas'}
              onClick={() => onTabChange('formulas')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'formulas'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
              <span>{t('library.formulasTab')}</span>
            </button>
          </div>

          <p className="text-xs text-slate-500">
            {t('library.blurb')}
          </p>
        </div>
      </div>

      {activeTab === 'samples' ? (
        <SampleLibraryView
          onSelectSample={onSelectSample}
          onGeneratePractice={onGeneratePractice}
          isLoading={isLoading}
          isGeneratingProblem={isGeneratingProblem}
          errorMessage={errorMessage}
        />
      ) : (
        <FormulaSheetView
          onPracticeFormula={onPracticeFormula}
          isBusy={isLoading || isGeneratingProblem}
        />
      )}
    </div>
  );
};
