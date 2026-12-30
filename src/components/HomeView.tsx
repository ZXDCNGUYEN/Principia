import React, { useState } from 'react';
import { UpcomingDivContests } from './UpcomingDivContests';
import { ArrowRight, CalendarDays, Flame, Lightbulb, Megaphone, PenLine, Rocket, Sparkles, Target, Trophy } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { friendlyName } from '../auth/api';
import { NEWS_POSTS, type NewsPost, type NewsTag } from '../data/news';
import { FORMULA_REFERENCES, STEM_SAMPLES, type StemSampleProblem } from '../data/stemSamples';
import { localizeSample } from '../i18n/content';
import { useI18n } from '../i18n/core';
import { GROUP_LABEL_KEY, NAV_GROUPS, PAGE_LABEL_KEY, type PageKey } from '../navigation';
import { LANGUAGE_SPECS } from '../utils/compilerTypes';
import type { ProblemSession, Subject } from '../utils/socraticEngine';
import { Mascot } from './Mascot';
import { FormulaBlock } from './MathText';

import { HomeLeaderboard } from './HomeLeaderboard';
import { DailyChallenge } from './DailyChallenge';
import type { LectureSubject } from '../data/lectures/types';
interface HomeViewProps {
  onOpenPage: (page: PageKey) => void;
  onAskAi: (text: string) => void;
  onSelectSample: (sample: StemSampleProblem) => void;
  onResumeSession: (session: ProblemSession) => void;
  recentSessions: ProblemSession[];
  streak: number;
  todaySteps: number;
  dailyGoal: number;
  onOpenPractice?: (id: string) => void;
  onOpenLecture?: (subject: LectureSubject, id: string) => void;
  onOpenQuizContest?: (id: string | null) => void;
}

const SUBJECT_ORDER: Subject[] = ['calculus', 'physics', 'chemistry', 'it'];

const TAG_STYLE: Record<NewsTag, { icon: React.ComponentType<{ className?: string }>; cls: string; key: 'home.tagFeature' | 'home.tagUpdate' | 'home.tagTip' }> = {
  feature: { icon: Rocket, cls: 'bg-blue-50 text-blue-800 ring-blue-200', key: 'home.tagFeature' },
  update: { icon: Megaphone, cls: 'bg-emerald-50 text-emerald-800 ring-emerald-200', key: 'home.tagUpdate' },
  tip: { icon: Lightbulb, cls: 'bg-amber-50 text-amber-800 ring-amber-200', key: 'home.tagTip' },
};

const GROUP_DESC = { learn: 'home.learnDesc', lectures: 'home.lecturesDesc', community: 'home.communityDesc', library: 'home.libraryDesc', tools: 'home.toolsDesc' } as const;

const SectionHeading: React.FC<{ title: string; subtitle?: string; aside?: React.ReactNode }> = ({ title, subtitle, aside }) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-[28px]">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
    </div>
    {aside}
  </div>
);

export const HomeView: React.FC<HomeViewProps> = ({
  onOpenPage,
  onAskAi,
  onSelectSample,
  onResumeSession,
  recentSessions,
  streak,
  todaySteps,
  dailyGoal,
  onOpenPractice,
  onOpenLecture,
  onOpenQuizContest,
}) => {
  const { t, lang, formatNumber } = useI18n();
  const auth = useAuth();
  const [question, setQuestion] = useState('');

  const featured = SUBJECT_ORDER.map((s) => STEM_SAMPLES.find((x) => x.subject === s))
    .filter((x): x is StemSampleProblem => Boolean(x))
    .map((s) => ({ original: s, local: localizeSample(s, lang) }));

  const stats = [
    { value: STEM_SAMPLES.length, label: t('home.statSamples') },
    { value: SUBJECT_ORDER.length, label: t('home.statSubjects') },
    { value: FORMULA_REFERENCES.length, label: t('home.statFormulas') },
    { value: Object.keys(LANGUAGE_SPECS).length, label: t('home.statLanguages') },
  ];

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : lang, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${iso}T00:00:00`));

  const runNewsAction = (post: NewsPost) => {
    if (!post.action) return;
    if (post.action === 'account') {
      if (auth.status === 'authed') onOpenPage('settings');
      else auth.openAuth('login');
      return;
    }
    onOpenPage(post.action);
  };

  const [lead, ...rest] = NEWS_POSTS;
  const latest = recentSessions[0];
  const goalPct = Math.min(100, Math.round((todaySteps / Math.max(1, dailyGoal)) * 100));

  return (
    <div>
      {/* ------------------------------ Hero ------------------------------ */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="auth-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800 ring-1 ring-blue-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t('home.eyebrow')}
            </span>
            <h1 className="mt-5 max-w-[640px] font-display text-4xl font-semibold leading-[1.1] tracking-tight text-slate-950 sm:text-5xl">
              {t('home.title')}
            </h1>
            <p className="mt-4 max-w-[600px] text-base leading-relaxed text-slate-600 sm:text-lg">{t('home.subtitle')}</p>
            <form
              className="mt-7 flex max-w-[600px] items-center gap-2 rounded-2xl border border-slate-300 bg-white p-2 pl-4 shadow-sm focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/20"
              onSubmit={(e) => {
                e.preventDefault();
                if (question.trim()) onAskAi(question.trim());
              }}
            >
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                maxLength={20000}
                placeholder={t('home.askPlaceholder')}
                aria-label={t('home.askPlaceholder')}
                className="min-w-0 flex-1 bg-transparent py-2 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!question.trim()}
                aria-label={t('home.askSend')}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-40"
              >
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenPage('studio')}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                {t('home.ctaStart')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenPage('samples')}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                {t('home.ctaExplore')}
              </button>
            </div>
            <dl className="mt-9 grid max-w-[560px] grid-cols-2 gap-4 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-display text-3xl font-semibold text-slate-950">{formatNumber(s.value)}</dd>
                  <dd className="text-xs text-slate-500">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative mx-auto hidden w-full max-w-[380px] lg:block">
            <div className="relative rounded-2xl border-2 border-blue-500 bg-white px-5 py-4 text-[15px] font-semibold leading-snug text-slate-900 shadow-sm">
              {t('home.owlBubble')}
              <span className="absolute -bottom-[9px] left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-blue-500 bg-white" aria-hidden="true" />
            </div>
            <Mascot className="mascot-float mx-auto mt-4 h-[300px] w-auto" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1240px] space-y-14 px-4 py-12 sm:px-6">
        {/* ------------------------- Personal strip ------------------------- */}
        {auth.status === 'authed' && auth.user ? (
          <section className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-semibold text-slate-950">{t('home.welcomeBack', { name: friendlyName(auth.user) })}</h2>
              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 px-2.5 py-1.5 font-semibold text-orange-700 ring-1 ring-orange-200">
                  <Flame className="h-4 w-4" aria-hidden="true" />
                  {t('home.streakDays', { n: streak })}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1.5 font-semibold text-blue-800 ring-1 ring-blue-200">
                  <Target className="h-4 w-4" aria-hidden="true" />
                  {t('home.todaySteps', { n: todaySteps, goal: dailyGoal })}
                </span>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                <div className="h-full rounded-full bg-blue-600" style={{ width: `${goalPct}%` }} />
              </div>
              <button type="button" onClick={() => onOpenPage('progress')} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900">
                <Trophy className="h-4 w-4" aria-hidden="true" />
                {t('home.viewProgress')}
              </button>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">{t('home.continueTitle')}</h2>
              {latest ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-xs text-slate-500">{t(`subjects.${latest.subject}`)}</div>
                    <div className="truncate text-base font-semibold text-slate-950">{latest.title}</div>
                    {latest.steps.length > 0 && (
                      <div className="mt-1 text-xs text-slate-500">
                        {latest.steps.filter((s) => s.status === 'completed').length}/{latest.steps.length}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onResumeSession(latest)}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    {t('home.continueBtn')}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-600">{t('home.noRecent')}</p>
              )}
            </div>
          </section>
        ) : auth.status === 'guest' ? (
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-200 bg-blue-50 px-6 py-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">{t('home.guestTitle')}</h2>
              <p className="mt-1 text-sm text-slate-600">{t('home.guestDesc')}</p>
            </div>
            <button
              type="button"
              onClick={() => auth.openAuth('register')}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800"
            >
              {t('home.guestCta')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </section>
        ) : null}

        {onOpenPractice && onOpenLecture && (
          <DailyChallenge onOpenPractice={onOpenPractice} onOpenLecture={onOpenLecture} onSelectSample={onSelectSample} />
        )}

        {onOpenQuizContest && <UpcomingDivContests onOpenContest={(id) => onOpenQuizContest(id)} onOpenAll={() => onOpenQuizContest(null)} />}

        <HomeLeaderboard onOpenLeaderboard={() => onOpenPage('leaderboard')} onOpenPractice={() => onOpenPage('practice')} />

        {/* ------------------------------ Areas ------------------------------ */}
        <section>
          <SectionHeading title={t('home.areasTitle')} subtitle={t('home.areasSubtitle')} />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {NAV_GROUPS.filter((g) => g.inMenu).map((g) => {
              const Icon = g.icon;
              return (
                <article key={g.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-lg hover:shadow-slate-900/5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-lg font-semibold text-slate-950">{t(GROUP_LABEL_KEY[g.id])}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{t(GROUP_DESC[g.id as keyof typeof GROUP_DESC])}</p>
                  <ul className="mt-4 flex-1 space-y-1.5">
                    {g.pages.map(({ key, icon: PageIcon }) => (
                      <li key={key}>
                        <button
                          type="button"
                          onClick={() => onOpenPage(key)}
                          className="group flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-slate-50"
                        >
                          <PageIcon className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-blue-700" aria-hidden="true" />
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-slate-900">{t(PAGE_LABEL_KEY[key])}</span>
                            <span className="block truncate text-xs text-slate-500">{t(`navDesc.${key}`)}</span>
                          </span>
                          <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-700" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        {/* ------------------------------- News ------------------------------- */}
        <section>
          <SectionHeading title={t('home.newsTitle')} subtitle={t('home.newsSubtitle')} />
          <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
            {lead && (
              <NewsCard post={lead} lang={lang} formatDate={formatDate} onAction={runNewsAction} openLabel={t('home.open')} tagLabel={(k) => t(k)} big />
            )}
            <div className="grid gap-4">
              {rest.slice(0, 2).map((post) => (
                <NewsCard key={post.id} post={post} lang={lang} formatDate={formatDate} onAction={runNewsAction} openLabel={t('home.open')} tagLabel={(k) => t(k)} />
              ))}
            </div>
          </div>
          {rest.length > 2 && (
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {rest.slice(2).map((post) => (
                <NewsCard key={post.id} post={post} lang={lang} formatDate={formatDate} onAction={runNewsAction} openLabel={t('home.open')} tagLabel={(k) => t(k)} />
              ))}
            </div>
          )}
        </section>

        {/* ----------------------------- Featured ----------------------------- */}
        <section>
          <SectionHeading
            title={t('home.featuredTitle')}
            subtitle={t('home.featuredSubtitle')}
            aside={
              <button type="button" onClick={() => onOpenPage('samples')} className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900">
                {t('nav.samples')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            }
          />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {featured.map(({ original, local }) => (
              <article key={original.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5">
                <span className="self-start rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">{t(`subjects.${original.subject}`)}</span>
                <h3 className="mt-3 text-base font-semibold leading-snug text-slate-950">{local.title}</h3>
                <p className="mt-1 text-xs text-slate-500">{local.level}</p>
                <div className="mt-3 flex-1 overflow-x-auto rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-800">
                  <FormulaBlock latex={original.previewFormula} displayMode={false} />
                </div>
                <button
                  type="button"
                  onClick={() => onSelectSample(local)}
                  className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-blue-700 hover:text-blue-900"
                >
                  {t('home.tryIt')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* ---------------------------- How it works ---------------------------- */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <SectionHeading title={t('home.howTitle')} />
          <ol className="grid gap-6 md:grid-cols-3">
            {[
              { icon: PenLine, title: t('home.how1Title'), body: t('home.how1') },
              { icon: Lightbulb, title: t('home.how2Title'), body: t('home.how2') },
              { icon: Trophy, title: t('home.how3Title'), body: t('home.how3') },
            ].map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 font-mono text-sm font-semibold text-blue-800 ring-1 ring-blue-200">
                  {i + 1}
                </span>
                <div>
                  <h3 className="flex items-center gap-2 font-semibold text-slate-950">
                    <step.icon className="h-4 w-4 text-blue-700" aria-hidden="true" />
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
};

const NewsCard: React.FC<{
  post: NewsPost;
  lang: 'en' | 'vi' | 'zh';
  formatDate: (iso: string) => string;
  onAction: (post: NewsPost) => void;
  openLabel: string;
  tagLabel: (key: 'home.tagFeature' | 'home.tagUpdate' | 'home.tagTip') => string;
  big?: boolean;
}> = ({ post, lang, formatDate, onAction, openLabel, tagLabel, big }) => {
  const tag = TAG_STYLE[post.tag];
  const TagIcon = tag.icon;
  return (
    <article className={`flex flex-col rounded-2xl border border-slate-200 bg-white ${big ? 'p-6 sm:p-7' : 'p-5'}`}>
      {big && (
        <div className="auth-grid relative mb-5 flex min-h-[150px] flex-1 items-center justify-center overflow-hidden rounded-xl bg-blue-50 ring-1 ring-blue-100" aria-hidden="true">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-700 text-white shadow-lg shadow-blue-900/20">
            <TagIcon className="h-8 w-8" />
          </span>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ring-1 ${tag.cls}`}>
          <TagIcon className="h-3.5 w-3.5" aria-hidden="true" />
          {tagLabel(tag.key)}
        </span>
        <span className="inline-flex items-center gap-1 text-slate-500">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          <time dateTime={post.date}>{formatDate(post.date)}</time>
        </span>
      </div>
      <h3 className={`mt-3 font-semibold leading-snug text-slate-950 ${big ? 'font-display text-2xl' : 'text-base'}`}>{post.title[lang]}</h3>
      <p className={`mt-2 leading-relaxed text-slate-600 ${big ? 'text-[15px]' : 'flex-1 text-sm'}`}>{post.summary[lang]}</p>
      {post.action && (
        <button
          type="button"
          onClick={() => onAction(post)}
          className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-blue-700 hover:text-blue-900"
        >
          {openLabel}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </article>
  );
};
