import React from 'react';
import type { StemSampleProblem } from '../data/stemSamples';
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
  return (
    <div>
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
