import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Atom, CalendarClock, Cpu, FlaskConical, Pi, Sparkles, Swords } from 'lucide-react';
import { useApi, ratingColor, ratingTitle } from '../community/shared';
import { useI18n } from '../i18n/core';

type Subject = 'math' | 'physics' | 'chemistry' | 'cs';
type Div = 'div4' | 'div3' | 'div2' | 'div1' | 'gm';
interface Row { id: string; title: string; subject: Subject; div: Div; start: string; durationMin: number; count: number; format?: 'mcq' | 'problems'; participants: number; status: 'upcoming' | 'running' | 'ended'; mine: { correct: number } | null }
interface Payload { now: string; contests: Row[]; ratings: Record<Subject, number | null>; suggested: Record<Subject, Div>; signedIn: boolean }

export const DIV_LABEL: Record<Div, string> = { div4: 'Div 4', div3: 'Div 3', div2: 'Div 2', div1: 'Div 1', gm: 'Div Grandmaster' };
export const DIV_TONE: Record<Div, string> = {
  div4: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  div3: 'bg-cyan-50 text-cyan-800 ring-cyan-200',
  div2: 'bg-blue-50 text-blue-800 ring-blue-200',
  div1: 'bg-violet-50 text-violet-800 ring-violet-200',
  gm: 'bg-rose-50 text-rose-800 ring-rose-200',
};
const SUBJ: Record<Subject, { vi: string; en: string; icon: React.ComponentType<{ className?: string }>; cls: string }> = {
  math: { vi: 'Toán học', en: 'Math', icon: Pi, cls: 'text-blue-700 bg-blue-50' },
  physics: { vi: 'Vật lý', en: 'Physics', icon: Atom, cls: 'text-violet-700 bg-violet-50' },
  chemistry: { vi: 'Hóa học', en: 'Chemistry', icon: FlaskConical, cls: 'text-amber-700 bg-amber-50' },
  cs: { vi: 'Tin học', en: 'CS', icon: Cpu, cls: 'text-emerald-700 bg-emerald-50' },
};

function countdown(ms: number, vi: boolean) {
  if (ms <= 0) return vi ? 'đang diễn ra' : 'live now';
  const m = Math.floor(ms / 60000), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
  const parts = d ? [`${d}${vi ? ' ngày' : 'd'}`, `${h}${vi ? ' giờ' : 'h'}`] : h ? [`${h}${vi ? ' giờ' : 'h'}`, `${mm}${vi ? ' phút' : 'm'}`] : [`${mm}${vi ? ' phút' : 'm'}`];
  return `${vi ? 'còn' : 'in'} ${parts.join(' ')}`;
}

/** Upcoming division contests of the four subjects, with the division that fits the viewer's rating. */
export const UpcomingDivContests: React.FC<{ onOpenContest: (id: string) => void; onOpenAll?: () => void; compact?: boolean; ratingsOnly?: boolean }> = ({ onOpenContest, onOpenAll, compact, ratingsOnly }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const api = useApi();
  const [data, setData] = useState<Payload | null>(null);
  const [subject, setSubject] = useState<Subject | 'all'>('all');
  const [mineOnly, setMineOnly] = useState(true);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    api<Payload>('/api/quiz-contests/upcoming').then(setData).catch(() => setData(null));
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rows = useMemo(() => {
    if (!data) return [];
    return data.contests.filter((c) => (subject === 'all' || c.subject === subject) && (!mineOnly || c.div === data.suggested[c.subject]));
  }, [data, subject, mineOnly]);

  if (!data) return null;
  const shown = rows.slice(0, compact ? 4 : 8);

  return (
    <section className={compact ? '' : 'rounded-3xl border border-slate-200 bg-white p-5 sm:p-6'} aria-labelledby="upcoming-divs">
      {!compact && (
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="upcoming-divs" className="flex items-center gap-2 font-display text-2xl font-semibold tracking-tight text-slate-950">
              <Swords className="h-6 w-6 text-blue-700" aria-hidden="true" />
              {ratingsOnly ? (vi ? 'Rating và Div hợp với bạn' : 'Your ratings and divisions') : vi ? 'Kỳ thi Div sắp tới' : 'Upcoming division contests'}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {vi
                ? 'Mỗi môn thi một tối trong tuần lúc 20:00, chia Div 4 đến Div Grandmaster. Giải bài càng khó so với rating thì cộng càng nhiều, kể cả khi thi một mình.'
                : 'Each subject runs one evening a week at 20:00, from Div 4 to Div Grandmaster. Results update your knowledge rating.'}
            </p>
          </div>
          {onOpenAll && (
            <button type="button" onClick={onOpenAll} className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900">
              {vi ? 'Tất cả kỳ thi' : 'All contests'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {!ratingsOnly && <div className="mb-3 flex flex-wrap items-center gap-2">
        {(['all', 'math', 'physics', 'chemistry', 'cs'] as const).map((s) => (
          <button key={s} type="button" aria-pressed={subject === s} onClick={() => setSubject(s)}
            className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 transition ${subject === s ? 'bg-slate-900 text-white ring-slate-900' : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50'}`}>
            {s === 'all' ? (vi ? 'Tất cả' : 'All') : vi ? SUBJ[s].vi : SUBJ[s].en}
          </button>
        ))}
        <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600">
          <input type="checkbox" checked={mineOnly} onChange={(e) => setMineOnly(e.target.checked)} className="h-3.5 w-3.5 accent-blue-600" />
          {vi ? 'Chỉ Div hợp với mình' : 'Only my division'}
        </label>
      </div>}

      {!compact && (
        <div className={`${ratingsOnly ? '' : 'mb-4 '}grid gap-2 sm:grid-cols-4`}>
          {(['math', 'physics', 'chemistry', 'cs'] as const).map((s) => {
            const r = data.ratings[s];
            const Icon = SUBJ[s].icon;
            return (
              <div key={s} className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2">
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${SUBJ[s].cls}`}><Icon className="h-4 w-4" /></span>
                <div className="min-w-0 text-xs">
                  <p className="font-semibold text-slate-900">{vi ? SUBJ[s].vi : SUBJ[s].en}</p>
                  <p className="text-slate-500">
                    {r != null ? <span className={`font-semibold ${ratingColor(r)}`}>{r} · {ratingTitle(r, vi)}</span> : vi ? 'Chưa có rating' : 'Unrated'}
                    {' · '}<span className="font-semibold text-slate-700">{DIV_LABEL[data.suggested[s]]}</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {ratingsOnly ? null : shown.length ? (
        <ul className="grid gap-2 md:grid-cols-2">
          {shown.map((c) => {
            const left = Date.parse(c.start) - now;
            const Icon = SUBJ[c.subject].icon;
            const fits = data.suggested[c.subject] === c.div;
            return (
              <li key={c.id}>
                <button type="button" onClick={() => onOpenContest(c.id)} className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-blue-300 hover:bg-blue-50/40">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${SUBJ[c.subject].cls}`}><Icon className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${DIV_TONE[c.div]}`}>{DIV_LABEL[c.div]}</span>
                      {fits && <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200"><Sparkles className="h-3 w-3" />{vi ? 'Hợp với bạn' : 'For you'}</span>}
                      {c.status === 'running' && <span className="rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white">LIVE</span>}
                    </span>
                    <span className="mt-1 block truncate text-sm font-semibold text-slate-900">{c.title}</span>
                    <span className="block text-xs text-slate-500">
                      {new Date(c.start).toLocaleString(vi ? 'vi-VN' : 'en-GB', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                      {' · '}{c.count} {c.format === 'problems' ? (vi ? 'bài' : 'problems') : vi ? 'câu' : 'questions'} · {c.durationMin} {vi ? 'phút' : 'min'}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-700"><CalendarClock className="h-3.5 w-3.5" />{countdown(left, vi)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">{vi ? 'Chưa có kỳ thi nào trong tuần tới cho lựa chọn này.' : 'No contest in the next week for this filter.'}</p>
      )}
      {!data.signedIn && !compact && (
        <p className="mt-3 text-xs text-slate-500">{vi ? 'Đăng nhập để có rating và gợi ý Div phù hợp. Người mới bắt đầu từ Div 4.' : 'Sign in to get a rating and a division suggestion. Newcomers start at Div 4.'}</p>
      )}
    </section>
  );
};

export default UpcomingDivContests;
