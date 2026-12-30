import React, { useEffect, useRef, useState } from 'react';
import { CalendarClock, History, Radio } from 'lucide-react';

/** One contest row, whatever hub it comes from. */
export interface ContestRow {
  id: string; title: string; start: string; durationMin: number;
  /** Waiting for something other than the clock (a duel that is not accepted yet). */
  pending?: boolean;
  badge?: React.ReactNode; note: string; participants?: number;
  /** The viewer's own result. */
  result?: string;
  onOpen: () => void;
}
type Phase = 'running' | 'upcoming' | 'ended';
const PAGE = 10;

const phaseOf = (c: ContestRow, now: number): Phase => {
  const s = Date.parse(c.start);
  return c.pending || now < s ? 'upcoming' : now < s + c.durationMin * 60_000 ? 'running' : 'ended';
};
function clock(ms: number, vi: boolean): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400), p = (n: number) => String(n).padStart(2, '0');
  const hms = `${p(Math.floor((s % 86400) / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
  return d ? `${d} ${vi ? 'ngày' : d > 1 ? 'days' : 'day'} ${hms}` : hms;
}
const length = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

const META: Record<Phase, { title: string; vi: string; en: string; emptyVi: string; emptyEn: string; icon: React.ComponentType<{ className?: string }>; tone: string }> = {
  running: { title: 'Continuous Contest', vi: 'Đang diễn ra', en: 'Running now', emptyVi: 'Hiện không có kỳ thi nào đang diễn ra.', emptyEn: 'No contest is running right now.', icon: Radio, tone: 'text-emerald-600' },
  upcoming: { title: 'Upcoming Contest', vi: 'Sắp diễn ra', en: 'Starting soon', emptyVi: 'Chưa có kỳ thi nào sắp diễn ra.', emptyEn: 'No upcoming contest.', icon: CalendarClock, tone: 'text-blue-600' },
  ended: { title: 'Past Contest', vi: 'Đã diễn ra', en: 'Finished', emptyVi: 'Chưa có kỳ thi nào đã kết thúc.', emptyEn: 'No finished contest yet.', icon: History, tone: 'text-slate-500' },
};

/** Running, upcoming and past contests in three tables, like the contest page of Codeforces. */
export const ContestSections: React.FC<{ vi: boolean; rows: ContestRow[]; loading?: boolean; onPhaseChange?: () => void }> = ({ vi, rows, loading, onPhaseChange }) => {
  const [now, setNow] = useState(Date.now());
  const [shown, setShown] = useState<Record<Phase, number>>({ running: PAGE, upcoming: PAGE, ended: PAGE });
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(t); }, []);

  const at = (c: ContestRow) => Date.parse(c.start);
  const groups: Record<Phase, ContestRow[]> = { running: [], upcoming: [], ended: [] };
  for (const c of rows) groups[phaseOf(c, now)].push(c);
  groups.running.sort((a, b) => at(a) + a.durationMin * 60_000 - at(b) - b.durationMin * 60_000);
  groups.upcoming.sort((a, b) => Number(!!b.pending) - Number(!!a.pending) || at(a) - at(b));
  groups.ended.sort((a, b) => at(b) - at(a));

  // A contest just started or ended: ask the parent for fresh data (new results, next week's rounds).
  const signature = `${groups.running.map((c) => c.id).sort().join()}|${groups.ended.length}`;
  const last = useRef({ signature, rows });
  useEffect(() => {
    if (last.current.rows === rows && last.current.signature !== signature) onPhaseChange?.();
    last.current = { signature, rows };
  }, [signature, rows, onPhaseChange]);

  return (
    <div className="space-y-8">
      {(['running', 'upcoming', 'ended'] as const).map((phase) => {
        const m = META[phase], list = groups[phase], Icon = m.icon;
        return (
          <section key={phase} aria-labelledby={`contests-${phase}`}>
            <h2 id={`contests-${phase}`} className="mb-2 flex flex-wrap items-baseline gap-2 text-lg font-semibold text-slate-950">
              <Icon className={`h-5 w-5 self-center ${m.tone}`} aria-hidden="true" />{m.title}
              <span className="text-sm font-normal text-slate-500">{vi ? m.vi : m.en}{list.length ? ` · ${list.length}` : ''}</span>
            </h2>
            {!list.length ? (
              <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-5 text-center text-sm text-slate-500">{loading ? (vi ? 'Đang tải…' : 'Loading…') : vi ? m.emptyVi : m.emptyEn}</p>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <table className="w-full text-sm">
                  <thead className="hidden bg-slate-50 text-left text-xs text-slate-500 md:table-header-group">
                    <tr>
                      <th className="whitespace-nowrap px-4 py-2 font-semibold">{vi ? 'Kỳ thi' : 'Name'}</th>
                      <th className="whitespace-nowrap px-4 py-2 font-semibold">{vi ? 'Bắt đầu' : 'Start'}</th>
                      <th className="whitespace-nowrap px-4 py-2 font-semibold">{vi ? 'Thời lượng' : 'Length'}</th>
                      <th className="whitespace-nowrap px-4 py-2 font-semibold">{phase === 'running' ? (vi ? 'Kết thúc sau' : 'Ends in') : phase === 'upcoming' ? (vi ? 'Bắt đầu sau' : 'Starts in') : vi ? 'Người thi' : 'Entrants'}</th>
                      {phase !== 'upcoming' && <th className="whitespace-nowrap px-4 py-2 text-right font-semibold">{vi ? 'Bạn giải' : 'You'}</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {list.slice(0, shown[phase]).map((c) => (
                      <tr key={c.id} onClick={c.onOpen} className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 px-4 py-3 first:border-t-0 hover:bg-slate-50 md:table-row md:p-0">
                        <td className="w-full md:w-auto md:px-4 md:py-3">
                          <button type="button" onClick={(e) => { e.stopPropagation(); c.onOpen(); }} className="text-left font-semibold text-slate-950 hover:text-blue-700">{c.badge}{c.title}</button>
                          <span className="mt-0.5 block text-xs text-slate-500">{c.note}</span>
                        </td>
                        <td className="whitespace-nowrap text-xs text-slate-600 md:px-4 md:py-3 md:text-sm">{c.pending ? '–' : new Date(c.start).toLocaleString(vi ? 'vi-VN' : 'en-GB', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                        <td className="font-mono text-xs text-slate-600 md:px-4 md:py-3 md:text-sm">{length(c.durationMin)}</td>
                        <td className={`whitespace-nowrap text-xs md:px-4 md:py-3 md:text-sm ${phase === 'ended' ? 'text-slate-600' : `font-mono font-semibold ${m.tone}`}`}>
                          {phase === 'running' ? clock(at(c) + c.durationMin * 60_000 - now, vi) : phase === 'upcoming' ? (c.pending ? (vi ? 'Chờ nhận lời' : 'Pending') : clock(at(c) - now, vi)) : c.participants === undefined ? '–' : <>{c.participants}<span className="md:hidden"> {vi ? 'người thi' : 'entrants'}</span></>}
                        </td>
                        {phase !== 'upcoming' && <td className="ml-auto text-right font-mono font-semibold text-emerald-700 md:px-4 md:py-3">{c.result ?? <span className="font-normal text-slate-400">–</span>}</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {list.length > shown[phase] && (
                  <button type="button" onClick={() => setShown((s) => ({ ...s, [phase]: s[phase] + 2 * PAGE }))} className="w-full border-t border-slate-100 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-slate-50">
                    {vi ? `Xem thêm (còn ${list.length - shown[phase]})` : `Show more (${list.length - shown[phase]} left)`}
                  </button>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
