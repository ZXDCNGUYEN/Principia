import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Atom,
  Award,
  BookOpenCheck,
  Brain,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Compass,
  Crown,
  Flame,
  FlaskConical,
  Footprints,
  Globe2,
  Lock,
  Moon,
  Rocket,
  Sigma,
  Sparkles,
  Target,
  Terminal,
  Trophy,
  Zap,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { friendlyName } from '../auth/api';
import { useI18n, type TKey } from '../i18n/core';
import {
  computeBadges,
  computeCourseMastery,
  levelFromPoints,
  localDayKey,
  recommendSkills,
  summarizeProgress,
  type BadgeId,
  type MasteryLevel,
  type ProgressMap,
  type ProgressRecord,
} from '../utils/progress';
import type { ProblemSession, Subject } from '../utils/socraticEngine';
import { Avatar } from './Avatar';

interface ProgressViewProps {
  progress: ProgressMap;
  history: ProblemSession[];
  dailyGoal: number;
  onChangeDailyGoal: (goal: number) => void;
  onResumeSession: (session: ProblemSession) => void;
  onPracticeSkill: (subject: Subject, topic: string) => void;
  onGoToStudio: () => void;
  isBusy: boolean;
}

type Tab = 'overview' | 'mastery' | 'activity' | 'badges';
const SUBJECTS: Subject[] = ['calculus', 'physics', 'chemistry', 'it'];
export const DAILY_GOAL_OPTIONS = [3, 5, 10, 15, 20, 30];

/* Sequential blue ramp (light → dark) used for magnitude and ordinal mastery. */
const HEAT_COLORS = ['#EDF1F7', '#B6D5F8', '#6AABF1', '#257DE0', '#0F4A96'];
const LEVEL_STYLE: Record<MasteryLevel, { fill: string; border: string; labelKey: TKey }> = {
  mastered: { fill: '#0F4A96', border: '#0F4A96', labelKey: 'progress.lvlMastered' },
  proficient: { fill: '#257DE0', border: '#257DE0', labelKey: 'progress.lvlProficient' },
  familiar: { fill: '#84B9F3', border: '#84B9F3', labelKey: 'progress.lvlFamiliar' },
  attempted: { fill: '#FFFFFF', border: '#84B9F3', labelKey: 'progress.lvlAttempted' },
  not_started: { fill: '#FFFFFF', border: '#CBD5E1', labelKey: 'progress.lvlNotStarted' },
};
const LEVEL_ORDER: MasteryLevel[] = ['mastered', 'proficient', 'familiar', 'attempted', 'not_started'];
const SEGMENT_FILL: Record<MasteryLevel, string> = {
  mastered: '#0F4A96',
  proficient: '#257DE0',
  familiar: '#84B9F3',
  attempted: '#CCE3FD',
  not_started: '#E2E8F0',
};

const SUBJECT_ICON: Record<Subject, React.ComponentType<{ className?: string }>> = {
  calculus: Sigma,
  physics: Atom,
  chemistry: FlaskConical,
  it: Terminal,
};

const BADGE_ICON: Record<BadgeId, React.ComponentType<{ className?: string }>> = {
  first_step: Footprints,
  first_solve: CheckCircle2,
  solver_10: Trophy,
  no_hint: Brain,
  streak_3: Flame,
  streak_7: CalendarCheck,
  explorer: Globe2,
  deep_thinker: Rocket,
  master: Crown,
  century: Award,
  night_owl: Moon,
  energized: Zap,
};

function heatIndex(steps: number): number {
  if (steps <= 0) return 0;
  if (steps <= 2) return 1;
  if (steps <= 5) return 2;
  if (steps <= 9) return 3;
  return 4;
}

function useDuration() {
  const { t } = useI18n();
  return (seconds: number) => {
    const mins = Math.round(seconds / 60);
    if (mins < 60) return t('common.minutesShort', { n: mins });
    return t('common.hoursShort', { h: Math.floor(mins / 60), m: mins % 60 });
  };
}

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

const StatTile: React.FC<{
  icon: React.ComponentType<{ className?: string }>;
  iconClass: string;
  label: string;
  value: string;
  sub?: string;
  mono?: boolean;
}> = ({ icon: Icon, iconClass, label, value, sub, mono = true }) => (
  <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5">
    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
      <Icon className={`h-4 w-4 ${iconClass}`} aria-hidden="true" />
      <span className="truncate">{label}</span>
    </div>
    <div
      className={`mt-1 font-semibold tabular-nums text-slate-950 ${mono ? 'font-mono text-2xl' : 'text-xl leading-8'}`}
    >
      {value}
    </div>
    {sub && <div className="mt-0.5 truncate text-xs text-slate-500">{sub}</div>}
  </div>
);

const Card: React.FC<{ title: string; sub?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }> = ({
  title,
  sub,
  action,
  children,
  className = '',
}) => (
  <section className={`rounded-xl border border-slate-200 bg-white p-5 ${className}`}>
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h2 className="font-display text-base font-semibold text-slate-950">{title}</h2>
        {sub && <p className="mt-0.5 text-xs text-slate-500">{sub}</p>}
      </div>
      {action}
    </div>
    {children}
  </section>
);

const LevelSquare: React.FC<{ level: MasteryLevel; size?: number }> = ({ level, size = 18 }) => (
  <span
    aria-hidden="true"
    className="inline-block shrink-0 rounded-[4px]"
    style={{
      width: size,
      height: size,
      backgroundColor: LEVEL_STYLE[level].fill,
      border: `2px solid ${LEVEL_STYLE[level].border}`,
    }}
  />
);

/* ------------------------------------------------------------------ */
/* Heatmap (20 weeks)                                                  */
/* ------------------------------------------------------------------ */

const ActivityHeatmap: React.FC<{ days: Map<string, { steps: number; seconds: number }> }> = ({ days }) => {
  const { t, locale, formatDate } = useI18n();
  const [hover, setHover] = useState<{ key: string; x: number; y: number } | null>(null);
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const WEEKS = 26;
  const CELL = 13;
  const GAP = 3;

  const grid = useMemo(() => {
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const dow = (today.getDay() + 6) % 7; // Monday = 0
    const start = new Date(today);
    start.setDate(today.getDate() - dow - (WEEKS - 1) * 7);
    const weeks: Array<Array<{ key: string; date: Date; future: boolean }>> = [];
    for (let w = 0; w < WEEKS; w++) {
      const col = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(start);
        date.setDate(start.getDate() + w * 7 + d);
        col.push({ key: localDayKey(date), date, future: date > today });
      }
      weeks.push(col);
    }
    return weeks;
  }, []);

  const monthFmt = new Intl.DateTimeFormat(locale, { month: 'short' });
  // One label per month start, skipping any that would collide with the previous one.
  const monthLabels: Array<{ w: number; label: string }> = [];
  grid.forEach((col, w) => {
    const monthStart = col.find((c) => c.date.getDate() === 1);
    const isFirstCol = w === 0 && col[0].date.getDate() <= 21;
    if (!monthStart && !isFirstCol) return;
    const prev = monthLabels[monthLabels.length - 1];
    if (prev && w - prev.w < 4) {
      if (prev.w === 0) monthLabels.pop();
      else return;
    }
    monthLabels.push({ w, label: monthFmt.format((monthStart ?? col[0]).date) });
  });
  const weekdayFmt = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  const labelW = 34;
  const width = labelW + WEEKS * (CELL + GAP) + 26;
  const height = 18 + 7 * (CELL + GAP);
  const hoveredStat = hover ? days.get(hover.key) : undefined;

  return (
    <div className="relative" ref={wrapRef}>
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={t('progress.heatmapTitle')}
          className="block h-auto w-full min-w-[480px]"
          style={{ maxWidth: width * 1.6 }}
        >
          {monthLabels.map(({ w, label }) => (
            <text key={`m${w}`} x={labelW + w * (CELL + GAP)} y={11} className="fill-slate-500 text-[10px]">
              {label}
            </text>
          ))}
          {[0, 2, 4].map((d) => (
            <text key={`d${d}`} x={0} y={18 + d * (CELL + GAP) + CELL - 2} className="fill-slate-500 text-[10px]">
              {weekdayFmt.format(grid[0][d].date)}
            </text>
          ))}
          {grid.map((col, w) =>
            col.map((cell, d) => {
              if (cell.future) return null;
              const stat = days.get(cell.key);
              const idx = heatIndex(stat?.steps ?? 0);
              const x = labelW + w * (CELL + GAP);
              const y = 18 + d * (CELL + GAP);
              return (
                <rect
                  key={cell.key}
                  x={x}
                  y={y}
                  width={CELL}
                  height={CELL}
                  rx={3}
                  fill={HEAT_COLORS[idx]}
                  stroke={hover?.key === cell.key ? '#1B2A4A' : 'none'}
                  strokeWidth={1.5}
                  onMouseEnter={(e) => {
                    const box = wrapRef.current?.getBoundingClientRect();
                    const r = e.currentTarget.getBoundingClientRect();
                    if (box) setHover({ key: cell.key, x: r.left - box.left + r.width / 2, y: r.top - box.top });
                  }}
                  onMouseLeave={() => setHover(null)}
                >
                  <title>
                    {t('progress.heatTip', {
                      date: formatDate(cell.date),
                      steps: stat?.steps ?? 0,
                      min: Math.round((stat?.seconds ?? 0) / 60),
                    })}
                  </title>
                </rect>
              );
            })
          )}
        </svg>
      </div>
      {hover && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs text-white shadow-lg"
          style={{ left: hover.x, top: hover.y - 6 }}
        >
          {t('progress.heatTip', {
            date: formatDate(new Date(`${hover.key}T12:00:00`)),
            steps: hoveredStat?.steps ?? 0,
            min: Math.round((hoveredStat?.seconds ?? 0) / 60),
          })}
        </div>
      )}
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[11px] text-slate-500">
        <span>{t('progress.less')}</span>
        {HEAT_COLORS.map((c) => (
          <span key={c} className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: c }} aria-hidden="true" />
        ))}
        <span>{t('progress.more')}</span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Weekly minutes bar chart                                            */
/* ------------------------------------------------------------------ */

const WeeklyBars: React.FC<{ days: Map<string, { seconds: number; steps: number }> }> = ({ days }) => {
  const { t, locale, formatDate } = useI18n();
  const [hover, setHover] = useState<number | null>(null);
  const data = useMemo(() => {
    const out: Array<{ key: string; date: Date; minutes: number; steps: number }> = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const stat = days.get(localDayKey(d));
      out.push({ key: localDayKey(d), date: d, minutes: Math.round((stat?.seconds ?? 0) / 60), steps: stat?.steps ?? 0 });
    }
    return out;
  }, [days]);
  const max = Math.max(10, ...data.map((d) => d.minutes));
  const niceMax = Math.ceil(max / 10) * 10;
  const total = data.reduce((a, d) => a + d.minutes, 0);
  const weekdayFmt = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  const peak = data.reduce((best, d, i) => (d.minutes > data[best].minutes ? i : best), 0);

  return (
    <div>
      <div className="mb-3 text-sm font-semibold tabular-nums text-slate-900">{t('progress.weekTotal', { n: total })}</div>
      <div className="relative flex h-40 items-end gap-3 border-b border-slate-200 pl-8">
        {[0, 0.5, 1].map((f) => (
          <div key={f} className="pointer-events-none absolute left-8 right-0 border-t border-dashed border-slate-100" style={{ bottom: `${f * 100}%` }}>
            <span className="absolute -left-8 -translate-y-1/2 font-mono text-[10px] tabular-nums text-slate-400">{Math.round(niceMax * f)}</span>
          </div>
        ))}
        {data.map((d, i) => {
          const isToday = i === 6;
          const h = (d.minutes / niceMax) * 100;
          return (
            <div
              key={d.key}
              className="relative flex h-full flex-1 cursor-default items-end justify-center"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              {(hover === i || (hover === null && i === peak && d.minutes > 0)) && (
                <div className="absolute z-10 -translate-y-1 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[11px] text-white" style={{ bottom: `${h}%` }}>
                  {formatDate(d.date, { weekday: 'short', day: 'numeric', month: 'short' })} · {t('common.minutesShort', { n: d.minutes })} ·{' '}
                  {d.steps} ✓
                </div>
              )}
              <div
                className="w-full max-w-[28px] rounded-t-[4px] transition-colors"
                style={{
                  height: `${Math.max(d.minutes > 0 ? 3 : 0, h)}%`,
                  backgroundColor: isToday ? '#1B64BE' : hover === i ? '#338CED' : '#6AABF1',
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex gap-3 pl-8">
        {data.map((d, i) => (
          <div key={d.key} className={`flex-1 text-center text-[11px] ${i === 6 ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>
            {weekdayFmt.format(d.date)}
          </div>
        ))}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Daily goal ring                                                     */
/* ------------------------------------------------------------------ */

const GoalRing: React.FC<{ done: number; goal: number }> = ({ done, goal }) => {
  const r = 46;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, goal > 0 ? done / goal : 0);
  const reached = done >= goal;
  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0" aria-hidden="true">
      <circle cx="60" cy="60" r={r} fill="none" stroke="#EDF1F7" strokeWidth="12" />
      {pct > 0 && <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke={reached ? '#0AAC23' : '#257DE0'}
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={`${c * pct} ${c}`}
        transform="rotate(-90 60 60)"
        style={{ transition: 'stroke-dasharray 400ms ease' }}
      />}
      <text x="60" y="58" textAnchor="middle" className="fill-slate-950 font-mono text-[26px] font-semibold">
        {done}
      </text>
      <text x="60" y="78" textAnchor="middle" className="fill-slate-500 text-[12px]">
        / {goal}
      </text>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Main view                                                           */
/* ------------------------------------------------------------------ */

export const ProgressView: React.FC<ProgressViewProps> = ({
  progress,
  history,
  dailyGoal,
  onChangeDailyGoal,
  onResumeSession,
  onPracticeSkill,
  onGoToStudio,
  isBusy,
}) => {
  const { t, formatDate, formatNumber } = useI18n();
  const auth = useAuth();
  const duration = useDuration();
  const [tab, setTab] = useState<Tab>('overview');
  const [range, setRange] = useState<'7' | '30' | 'all'>('30');
  const [subjectFilter, setSubjectFilter] = useState<'all' | Subject>('all');

  const summary = useMemo(() => summarizeProgress(progress), [progress]);
  const level = levelFromPoints(summary.points);
  const courses = useMemo(() => SUBJECTS.map((s) => computeCourseMastery(s, progress)), [progress]);
  const badges = useMemo(() => computeBadges(progress), [progress]);
  const recs = useMemo(() => recommendSkills(progress, 4), [progress]);
  const records = useMemo(
    () => Object.values(progress).sort((a, b) => Date.parse(b.lastActiveAt) - Date.parse(a.lastActiveAt)),
    [progress]
  );
  const historyById = useMemo(() => new Map(history.map((s) => [s.id, s])), [history]);

  const user = auth.user;
  const displayName = user ? friendlyName(user) : t('progress.guestName');
  const isEmpty = records.length === 0;

  const subjectSteps = SUBJECTS.map((s) => ({
    subject: s,
    steps: records.filter((r) => r.subject === s).reduce((a, r) => a + r.studentSteps, 0),
  }));
  const maxSubjectSteps = Math.max(1, ...subjectSteps.map((s) => s.steps));

  const filteredActivity = records.filter((r) => {
    if (subjectFilter !== 'all' && r.subject !== subjectFilter) return false;
    if (range === 'all') return true;
    const days = range === '7' ? 7 : 30;
    return Date.now() - Date.parse(r.lastActiveAt) <= days * 86_400_000;
  });

  const resultLabel = (r: ProgressRecord) =>
    r.solved ? (
      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        {t('progress.resultSolved')}
      </span>
    ) : r.revealed ? (
      <span className="font-medium text-amber-700">{t('progress.resultRevealed')}</span>
    ) : (
      <span className="font-medium text-blue-700">{t('progress.resultInProgress')}</span>
    );

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'overview', label: t('progress.tabOverview') },
    { id: 'mastery', label: t('progress.tabMastery') },
    { id: 'activity', label: t('progress.tabActivity') },
    { id: 'badges', label: t('progress.tabBadges') },
  ];
  const earnedCount = badges.filter((b) => b.earned).length;

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      {auth.status === 'guest' && (
        <div className="flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-sm text-blue-950 sm:flex-row sm:items-center sm:justify-between">
          <span>{t('progress.guestBanner')}</span>
          <button
            type="button"
            onClick={() => auth.openAuth('register')}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 sm:self-auto"
          >
            {t('progress.loginToSync')}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold text-slate-950 sm:text-3xl">{t('progress.title')}</h1>
        <p className="text-sm text-slate-600">{t('progress.subtitle')}</p>
      </div>

      {/* Profile header */}
      <section className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <Avatar
            name={user?.profile.displayName || displayName}
            imageUrl={user?.profile.avatarDataUrl}
            color={user?.profile.avatarColor ?? '#64748B'}
            size={64}
          />
          <div className="min-w-0">
            <h2 className="truncate font-display text-xl font-semibold text-slate-950 sm:text-2xl">{displayName}</h2>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-slate-500">
              {user && <span>@{user.username}</span>}
              {user && <span aria-hidden="true">·</span>}
              {user ? <span>{t('progress.memberSince', { date: formatDate(user.createdAt) })}</span> : <span>{t('progress.guestBanner')}</span>}
            </div>
          </div>
        </div>
        <div className="w-full sm:w-64">
          <div className="flex items-center justify-between text-sm">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
              <Sparkles className="h-4 w-4 text-violet-600" aria-hidden="true" />
              {t('progress.level', { n: level.level })}
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {formatNumber(summary.points)} / {formatNumber(level.next)}
            </span>
          </div>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuemin={level.floor}
            aria-valuemax={level.next}
            aria-valuenow={summary.points}
          >
            <div
              className="h-full rounded-full bg-violet-600"
              style={{ width: `${((summary.points - level.floor) / (level.next - level.floor)) * 100}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {t('progress.nextLevel', { pts: formatNumber(level.next - summary.points), n: level.level + 1 })}
          </p>
        </div>
      </section>

      {/* Stat tiles */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <StatTile icon={Zap} iconClass="text-amber-500" label={t('progress.energyPoints')} value={formatNumber(summary.points)} />
        <StatTile
          icon={Flame}
          iconClass="text-orange-500"
          label={t('progress.streak')}
          value={String(summary.streak)}
          sub={t('progress.longestStreak', { n: summary.longestStreak })}
        />
        <StatTile icon={CheckCircle2} iconClass="text-emerald-600" label={t('progress.solved')} value={formatNumber(summary.solved)} />
        <StatTile icon={Compass} iconClass="text-blue-700" label={t('progress.steps')} value={formatNumber(summary.steps)} />
        <StatTile icon={Clock} iconClass="text-slate-500" label={t('progress.time')} value={duration(summary.seconds)} mono={false} />
      </div>

      {/* Tabs */}
      <div role="tablist" aria-label={t('progress.tabsAria')} className="flex gap-6 overflow-x-auto border-b border-slate-200">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`-mb-px shrink-0 whitespace-nowrap border-b-2 pb-3 text-sm font-medium transition-colors ${
              tab === item.id ? 'border-blue-700 text-slate-950' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            {item.label}
            {item.id === 'badges' && (
              <span className="ml-1.5 rounded-full bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-slate-600">
                {earnedCount}/{badges.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ---------------- Overview ---------------- */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <Card title={t('progress.heatmapTitle')} sub={t('progress.heatmapSub')}>
              <ActivityHeatmap days={summary.days} />
            </Card>
            <Card title={t('progress.thisWeek')}>
              <WeeklyBars days={summary.days} />
            </Card>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <Card
              title={t('progress.dailyGoal')}
              action={
                <label className="text-xs text-slate-500">
                  <span className="sr-only">{t('progress.changeGoal')}</span>
                  <select
                    value={dailyGoal}
                    onChange={(e) => onChangeDailyGoal(Number(e.target.value))}
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
                  >
                    {DAILY_GOAL_OPTIONS.map((n) => (
                      <option key={n} value={n}>
                        {t('settings.stepsPerDay', { n })}
                      </option>
                    ))}
                  </select>
                </label>
              }
            >
              <div className="flex items-center gap-4">
                <GoalRing done={summary.todaySteps} goal={dailyGoal} />
                <div className="space-y-1.5 text-sm">
                  <p className="font-medium text-slate-900">
                    {t('progress.dailyGoalProgress', { done: summary.todaySteps, goal: dailyGoal })}
                  </p>
                  {summary.todaySteps >= dailyGoal ? (
                    <p className="inline-flex items-center gap-1 text-emerald-700">
                      <Target className="h-4 w-4" aria-hidden="true" />
                      {t('progress.goalReached')}
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={onGoToStudio}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800"
                    >
                      {t('progress.startFirst')}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </Card>

            <Card title={t('progress.upNext')} sub={t('progress.upNextDesc')}>
              {recs.length === 0 ? (
                <div className="space-y-3 text-sm text-slate-600">
                  <p>{t('progress.upNextEmpty')}</p>
                  <button
                    type="button"
                    onClick={onGoToStudio}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                  >
                    {t('progress.startFirst')}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {recs.map((rec) => {
                    const Icon = SUBJECT_ICON[rec.skill.subject];
                    return (
                      <li key={rec.skill.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium text-slate-900">
                              {t(`skills.${rec.skill.id}` as TKey)}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                              <LevelSquare level={rec.level} size={10} />
                              {rec.reason === 'new' ? t('progress.recNew') : t(LEVEL_STYLE[rec.level].labelKey)}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onPracticeSkill(rec.skill.subject, rec.skill.topic)}
                          className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:border-blue-300 hover:bg-blue-50 disabled:opacity-50"
                        >
                          {t('progress.practice')}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>

            <Card title={t('progress.subjectsTitle')}>
              <ul className="space-y-3">
                {subjectSteps.map(({ subject, steps }) => (
                  <li key={subject} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{t(`subjects.${subject}`)}</span>
                      <span className="font-mono tabular-nums text-slate-600">{steps}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-[#257DE0]" style={{ width: `${(steps / maxSubjectSteps) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      )}

      {/* ---------------- Course mastery ---------------- */}
      {tab === 'mastery' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
            {LEVEL_ORDER.map((lvl) => (
              <span key={lvl} className="inline-flex items-center gap-1.5">
                <LevelSquare level={lvl} size={14} />
                {t(LEVEL_STYLE[lvl].labelKey)}
              </span>
            ))}
            <span className="w-full text-[11px] text-slate-400 sm:ml-auto sm:w-auto">{t('progress.masteryPoints')}</span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {courses.map((course) => {
              const Icon = SUBJECT_ICON[course.subject];
              const total = course.skills.length;
              return (
                <section key={course.subject} className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h2 className="font-display text-lg font-semibold text-slate-950">
                          {t('progress.courseMastery', { subject: t(`subjects.${course.subject}`) })}
                        </h2>
                        <p className="text-xs text-slate-500">{t('progress.skillCount', { n: total })}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-2xl font-semibold tabular-nums text-slate-950">{course.percent}%</div>
                    </div>
                  </div>

                  {/* segmented mastery bar */}
                  <div className="mt-4 flex h-3 w-full gap-[2px] overflow-hidden rounded-full" aria-label={t('progress.masteryPct', { pct: course.percent })}>
                    {LEVEL_ORDER.filter((l) => course.counts[l] > 0).map((lvl) => (
                      <div
                        key={lvl}
                        title={`${t(LEVEL_STYLE[lvl].labelKey)}: ${course.counts[lvl]}`}
                        style={{ width: `${(course.counts[lvl] / total) * 100}%`, backgroundColor: SEGMENT_FILL[lvl] }}
                      />
                    ))}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500">
                    {LEVEL_ORDER.filter((l) => course.counts[l] > 0).map((lvl) => (
                      <span key={lvl}>
                        {t(LEVEL_STYLE[lvl].labelKey)} <span className="font-mono tabular-nums text-slate-700">{course.counts[lvl]}</span>
                      </span>
                    ))}
                  </div>

                  <ul className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
                    {course.skills.map((m) => (
                      <li key={m.skill.id} className="flex items-center justify-between gap-3 py-2.5">
                        <div className="flex min-w-0 items-center gap-3">
                          <LevelSquare level={m.level} />
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium text-slate-900">{t(`skills.${m.skill.id}` as TKey)}</div>
                            <div className="truncate text-xs text-slate-500">
                              {t(LEVEL_STYLE[m.level].labelKey)}
                              {m.sessions > 0 && (
                                <>
                                  {' · '}
                                  {t('progress.sessionsCount', { n: m.sessions })}
                                  {m.lastPracticed && <> · {t('progress.lastPracticed', { date: formatDate(m.lastPracticed, { day: 'numeric', month: 'short' }) })}</>}
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onPracticeSkill(m.skill.subject, m.skill.topic)}
                          className="shrink-0 text-xs font-medium text-blue-700 hover:text-blue-800 disabled:opacity-50"
                        >
                          {t('progress.practice')}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------------- Activity ---------------- */}
      {tab === 'activity' && (
        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              {(['7', '30', 'all'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium ${range === r ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'}`}
                >
                  {r === '7' ? t('progress.range7') : r === '30' ? t('progress.range30') : t('progress.rangeAll')}
                </button>
              ))}
            </div>
            <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
              {(['all', ...SUBJECTS] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSubjectFilter(s)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium ${subjectFilter === s ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'}`}
                >
                  {s === 'all' ? t('common.all') : t(`subjects.${s}`)}
                </button>
              ))}
            </div>
          </div>

          {filteredActivity.length === 0 ? (
            <div className="px-4 py-12 text-center text-sm text-slate-500">
              {isEmpty ? t('progress.upNextEmpty') : t('progress.activityEmpty')}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">{t('progress.colActivity')}</th>
                    <th className="px-4 py-2.5 font-medium">{t('progress.colDate')}</th>
                    <th className="px-4 py-2.5 font-medium">{t('progress.colResult')}</th>
                    <th className="px-4 py-2.5 text-right font-medium">{t('progress.colSteps')}</th>
                    <th className="px-4 py-2.5 text-right font-medium">{t('progress.colHints')}</th>
                    <th className="px-4 py-2.5 text-right font-medium">{t('progress.colTime')}</th>
                    <th className="px-4 py-2.5 text-right font-medium">{t('progress.colPoints')}</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredActivity.map((r) => {
                    const session = historyById.get(r.sessionId);
                    return (
                      <tr key={r.sessionId} className="hover:bg-slate-50/70">
                        <td className="max-w-[280px] px-4 py-3">
                          <div className="truncate font-medium text-slate-900">{r.title}</div>
                          <div className="text-xs text-slate-500">
                            {t(`subjects.${r.subject}`)} · {r.skills.map((s) => t(`skills.${s}` as TKey)).join(', ')}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                          {formatDate(r.lastActiveAt, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs">{resultLabel(r)}</td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                          {r.studentSteps}/{r.stepsTotal}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">{r.hints}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums text-slate-700">{duration(r.timeSpentSec)}</td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-amber-700">+{r.points}</td>
                        <td className="px-4 py-3 text-right">
                          {session ? (
                            <button
                              type="button"
                              onClick={() => onResumeSession(session)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800"
                            >
                              {t('progress.openSession')}
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">{t('progress.archived')}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* ---------------- Badges ---------------- */}
      {tab === 'badges' && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600">{t('progress.badgesEarned', { n: earnedCount, total: badges.length })}</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {badges.map((b) => {
              const Icon = BADGE_ICON[b.id];
              return (
                <article
                  key={b.id}
                  className={`flex items-start gap-4 rounded-xl border p-4 ${b.earned ? 'border-violet-200 bg-gradient-to-br from-violet-50 to-white' : 'border-slate-200 bg-white'}`}
                >
                  <span
                    className={`relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                      b.earned ? 'bg-violet-600 text-white shadow-md shadow-violet-600/30' : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                    {!b.earned && (
                      <span className="absolute -bottom-1 -right-1 rounded-full bg-white p-0.5 ring-1 ring-slate-200">
                        <Lock className="h-3 w-3 text-slate-400" aria-hidden="true" />
                      </span>
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-950">{t(`badges.${b.id}` as TKey)}</h3>
                      <span className={`text-[11px] font-medium ${b.earned ? 'text-violet-700' : 'text-slate-400'}`}>
                        {b.earned ? t('progress.badgeEarned') : t('progress.badgeLocked')}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">{t(`badges.${b.id}_desc` as TKey)}</p>
                    {!b.earned && b.target > 1 && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-violet-500" style={{ width: `${(b.current / b.target) * 100}%` }} />
                        </div>
                        <span className="font-mono text-[10px] tabular-nums text-slate-500">
                          {t('progress.badgeProgress', { cur: formatNumber(b.current), target: formatNumber(b.target) })}
                        </span>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {isEmpty && tab === 'overview' && (
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-4 text-sm text-slate-600">
          <BookOpenCheck className="h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
          <span className="flex-1">{t('progress.upNextEmpty')}</span>
          <button
            type="button"
            onClick={onGoToStudio}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
          >
            {t('progress.startFirst')}
          </button>
        </div>
      )}
    </div>
  );
};
