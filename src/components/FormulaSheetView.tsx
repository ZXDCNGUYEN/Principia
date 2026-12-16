import React, { useState } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { FORMULA_REFERENCES } from '../data/stemSamples';
import { localizeFormula } from '../i18n/content';
import { useI18n } from '../i18n/core';
import type { Subject } from '../utils/socraticEngine';
import { FormulaBlock } from './MathText';

interface FormulaSheetViewProps {
  onPracticeFormula: (subject: Subject, formulaName: string) => void;
  isBusy: boolean;
}

type FilterOption = 'all' | Subject;

export const FormulaSheetView: React.FC<FormulaSheetViewProps> = ({
  onPracticeFormula,
  isBusy,
}) => {
  const { t, lang } = useI18n();
  const [filter, setFilter] = useState<FilterOption>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const items = (
    filter === 'all' ? FORMULA_REFERENCES : FORMULA_REFERENCES.filter((item) => item.subject === filter)
  ).map((item) => localizeFormula(item, lang));

  const handleCopyLatex = async (id: string, latex: string) => {
    try {
      await navigator.clipboard.writeText(latex);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // Clipboard may be restricted in some contexts
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950">
            {t('library.formulasTitle')}
          </h1>
          <p className="text-sm text-slate-600">
            {t('library.formulasDesc')}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={t('library.formulasFilterAria')}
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
        {items.map((item) => {
          const isCopied = copiedId === item.id;
          return (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 space-y-4"
            >
              <div className="space-y-3">
                <div className="text-xs font-medium text-slate-500">
                  {t(`subjects.${item.subject}`)}
                </div>
                <h2 className="font-display text-lg font-semibold text-slate-950">
                  {item.name}
                </h2>
                <div className="rounded-lg bg-slate-50 px-3 py-3 text-slate-950 overflow-x-auto">
                  <FormulaBlock latex={item.latex} displayMode={true} />
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.whenToUse}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onPracticeFormula(item.subject, item.name)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  <span>{t('library.practiceConcept')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyLatex(item.id, item.latex)}
                  aria-label={t('library.copyLatexAria', { name: item.name })}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-950 transition-colors whitespace-nowrap"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                      <span className="text-emerald-700">{t('library.copiedLatex')}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('library.copyLatex')}</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

