import React, { useState } from 'react';
import { ArrowRight, BookOpen, Search, Trash2 } from 'lucide-react';
import { useI18n } from '../i18n/core';
import {
  computeStudyStats,
  filterSessions,
  type ProblemSession,
  type Subject,
} from '../utils/socraticEngine';
import { MathText } from './MathText';

interface SessionHistoryViewProps {
  sessions: ProblemSession[];
  onResumeSession: (session: ProblemSession) => void;
  onDeleteSession: (id: string) => void;
  onGoToStudio: () => void;
}

type SubjectFilter = 'all' | Subject;

export const SessionHistoryView: React.FC<SessionHistoryViewProps> = ({
  sessions,
  onResumeSession,
  onDeleteSession,
  onGoToStudio,
}) => {
  const { t, formatDate } = useI18n();
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('all');

  const stats = computeStudyStats(sessions);
  const filtered = filterSessions(sessions, query, subjectFilter);

  return (
    <div className="mx-auto max-w-[1000px] px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950">
          {t('history.title')}
        </h1>
        <p className="text-sm text-slate-600">
          {t('history.subtitle')}
        </p>
      </div>

      {sessions.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5">
            <div className="text-xs text-slate-500 whitespace-nowrap">{t('history.sessions')}</div>
            <div className="font-mono text-2xl font-semibold text-slate-950 tabular-nums mt-0.5">
              {stats.totalSessions}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5">
            <div className="text-xs text-slate-500 whitespace-nowrap">{t('history.solved')}</div>
            <div className="font-mono text-2xl font-semibold text-slate-950 tabular-nums mt-0.5">
              {stats.solvedSessions}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5">
            <div className="text-xs text-slate-500 whitespace-nowrap">{t('history.stepsDone')}</div>
            <div className="font-mono text-2xl font-semibold text-slate-950 tabular-nums mt-0.5">
              {stats.completedSteps}
            </div>
          </div>
        </div>
      )}

      {sessions.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="history-search" className="sr-only">
              {t('history.searchLabel')}
            </label>
            <input
              id="history-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('history.searchPlaceholder')}
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div
            role="tablist"
            aria-label={t('history.filterAria')}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start"
          >
            {(
              [
                { id: 'all', label: t('common.all') },
                { id: 'calculus', label: t('subjects.calculus') },
                { id: 'physics', label: t('subjects.physics') },
                { id: 'chemistry', label: t('subjects.chemistry') },
                { id: 'it', label: t('subjects.it') },
              ] as Array<{ id: SubjectFilter; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={subjectFilter === tab.id}
                onClick={() => setSubjectFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  subjectFilter === tab.id
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {sessions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-4">
          <BookOpen className="h-8 w-8 text-slate-400 mx-auto" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {t('history.emptyTitle')}
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {t('history.emptyDesc')}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToStudio}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 transition-colors"
          >
            <span>{t('history.openStudio')}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-3">
          <p className="text-sm text-slate-600">
            {t('history.noMatch')}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSubjectFilter('all');
            }}
            className="text-xs font-medium text-blue-700 hover:text-blue-800"
          >
            {t('history.clearFilters')}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const completed = item.steps.filter((s) => s.status === 'completed').length;
            const dateStr = formatDate(item.updatedAt, {
              month: 'short',
              day: 'numeric',
            });

            return (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-800">
                      {t(`subjects.${item.subject}`)}
                    </span>
                    <span aria-hidden="true">·</span>
                    {item.steps.length > 0 && (
                      <>
                        <span className="font-mono tabular-nums">
                          {t('history.stepsCount', { done: completed, total: item.steps.length })}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.isFinalSolved ? t('history.solved') : t('history.inProgress')}</span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <span>{dateStr}</span>
                  </div>
                  <h2 className="font-display text-lg font-semibold text-slate-950 truncate">
                    {item.title}
                  </h2>
                  <MathText
                    text={item.problemText || t('history.uploadedImage')}
                    className="text-sm text-slate-600 line-clamp-2"
                  />
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onResumeSession(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
                  >
                    <span>{t('common.resume')}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSession(item.id)}
                    aria-label={t('history.deleteAria', { title: item.title })}
                    className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-red-700 hover:border-red-200 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

