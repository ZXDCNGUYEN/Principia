import React, { useEffect, useRef, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { CF_TIERS, ratingColor, ratingTitle, useApi } from '../community/shared';

interface Round { contestId: string; title: string; rating: number; delta: number; rank: number; at: string; open?: boolean; solved?: string | null }
interface KnowledgeData {
  subjects: Array<{ subject: 'math' | 'physics' | 'chemistry' | 'cs'; rating: number; contests: number; history: Round[] }>;
  pending: Array<{ id: string; title: string; endsAt: string }>;
}
interface CodeData { rating: number | null; contests: number; history: Round[] }
interface Track { id: string; name: string; start: number; rating: number; contests: number; history: Round[]; href: (r: Round) => string }

const SUBJECT_NAME = { math: ['Toán học', 'Maths'], physics: ['Vật lý', 'Physics'], chemistry: ['Hóa học', 'Chemistry'], cs: ['Tin học', 'Informatics'] } as const;

/** Rank bands of the chart, bottom to top, in the colours Codeforces uses. */
const BAND_FILL: Record<number, string> = { 1200: '#4ade4a', 1400: '#22c1ae', 1600: '#6f7dff', 1900: '#d060e0', 2100: '#ffb13d', 2300: '#ff9100', 2400: '#ff7a7a', 2500: '#ff4545', 3000: '#c81414' };
const BANDS = CF_TIERS.filter((t) => !t.special).map((t) => ({ min: Math.max(0, t.min), vi: t.vi, en: t.en, fill: BAND_FILL[t.min] ?? '#9ca3af' })).reverse();

const signed = (d: number) => (d > 0 ? `+${d}` : d < 0 ? `−${-d}` : '0');
const deltaTone = (d: number) => (d > 0 ? 'text-emerald-600' : d < 0 ? 'text-rose-600' : 'text-slate-500');

/** Rating line over coloured rank bands, one evenly spaced point per round. */
const RatingLine: React.FC<{ track: Track; vi: boolean }> = ({ track, vi }) => {
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(720);
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(260, el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const first = track.history[0];
  // The oldest rounds may have been dropped, so the line starts from the rating before the first one kept.
  const pts = [{ rating: first ? first.rating - first.delta : track.start, round: null as Round | null }, ...track.history.map((r) => ({ rating: r.rating, round: r as Round | null }))];
  const named = W >= 560; // rank names need a margin of their own, so they never sit under the line
  const H = 300, L = 44, R = named ? 152 : 10, T = 14, B = 28;
  const all = pts.map((p) => p.rating);
  let lo = Math.min(...all) - 120, hi = Math.max(...all) + 160;
  if (hi - lo < 500) { const mid = (hi + lo) / 2; lo = mid - 250; hi = mid + 250; }
  lo = Math.max(0, lo);
  const x = (i: number) => L + 16 + (pts.length === 1 ? 0 : (i * (W - L - R - 32)) / (pts.length - 1));
  const y = (r: number) => H - B - ((r - lo) / (hi - lo)) * (H - T - B);
  const best = all.lastIndexOf(Math.max(...all));
  const date = (iso: string, long = false) => { const t = new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }); return long ? t : t.slice(0, 5); };
  // Date labels: one per day, at least 52px apart.
  const labels: Array<{ i: number; text: string }> = [];
  pts.forEach((p, i) => {
    if (!p.round) return;
    const text = date(p.round.at), prev = labels.at(-1);
    if (!prev || (prev.text !== text && x(i) - x(prev.i) >= 52)) labels.push({ i, text });
  });
  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    let k = 0;
    pts.forEach((_, i) => { if (Math.abs(x(i) - px) < Math.abs(x(k) - px)) k = i; });
    setHover(k);
  };
  const step = (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    setHover((k) => Math.min(pts.length - 1, Math.max(0, (k ?? pts.length - 1 - Math.max(0, d)) + d)));
  };
  const h = hover !== null ? pts[hover] : null;
  const dot = pts.length > 60 ? 3 : 4.5;

  return (
    <div ref={box} className="relative mt-4">
      <svg width={W} height={H} role="img" onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setHover(null)}
        tabIndex={0} onKeyDown={step} onBlur={() => setHover(null)} className="block touch-pan-y select-none rounded-lg focus-visible:outline-2 focus-visible:outline-blue-500"
        aria-label={vi ? `Biểu đồ rating ${track.name}: ${track.history.length} kỳ thi, hiện tại ${track.rating}` : `${track.name} rating chart: ${track.history.length} rounds, now ${track.rating}`}>
        {BANDS.map((b, k) => {
          const top = y(Math.min(hi, BANDS[k + 1]?.min ?? Infinity)), bottom = y(Math.max(lo, b.min));
          if (bottom - top < 0.5) return null;
          return (
            <g key={b.min}>
              <rect x={L} y={top} width={W - L - R} height={bottom - top} fill={b.fill} fillOpacity={0.38} />
              {named && bottom - top >= 14 && <text x={W - R + 8} y={(top + bottom) / 2 + 4} fontSize="11" fill="var(--color-slate-700)">{vi ? b.vi : b.en}</text>}
              {b.min > lo && <><line x1={L} x2={W - R} y1={bottom} y2={bottom} stroke="var(--color-white)" strokeWidth="1" /><text x={L - 8} y={bottom + 4} textAnchor="end" fontSize="11" fill="var(--color-slate-500)">{b.min}</text></>}
            </g>
          );
        })}
        {labels.map((l) => <text key={l.i} x={x(l.i)} y={H - 9} textAnchor="middle" fontSize="11" fill="var(--color-slate-500)">{l.text}</text>)}
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} stroke="var(--color-slate-500)" strokeWidth="1" />}
        <polyline fill="none" stroke="var(--color-slate-900)" strokeWidth="2" strokeLinejoin="round" points={pts.map((p, i) => `${x(i)},${y(p.rating)}`).join(' ')} />
        {pts.map((p, i) => <circle key={i} cx={x(i)} cy={y(p.rating)} r={i === hover ? dot + 2 : dot} fill={p.round ? 'var(--color-slate-900)' : 'var(--color-white)'} stroke={p.round ? 'var(--color-white)' : 'var(--color-slate-900)'} strokeWidth="2" />)}
        {best > 0 && hover === null && <text x={Math.min(Math.max(x(best), L + 20), W - R - 20)} y={y(all[best]) - 12} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--color-slate-900)">{all[best]}</text>}
      </svg>
      {h && hover !== null && (
        <div role="status" className="pointer-events-none absolute z-10 w-56 rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-lg"
          style={{ left: Math.min(Math.max(0, x(hover) - 112), W - 224), ...(y(h.rating) > 130 ? { bottom: H - y(h.rating) + 14 } : { top: y(h.rating) + 14 }) }}>
          <p className="text-lg font-bold text-slate-950">{h.rating}{h.round && <span className={`ml-1.5 text-sm font-semibold ${deltaTone(h.round.delta)}`}>{signed(h.round.delta)}</span>}</p>
          <p className="text-slate-500">{ratingTitle(h.rating, vi)}</p>
          <p className="mt-1 font-semibold text-slate-800">{h.round ? h.round.title : vi ? 'Trước kỳ thi đầu tiên' : 'Before the first round'}</p>
          {h.round && <p className="text-slate-500">{[`${vi ? 'Hạng' : 'Rank'} ${h.round.rank}`, h.round.solved ? `${vi ? 'giải' : 'solved'} ${h.round.solved}` : '', date(h.round.at, true)].filter(Boolean).join(' · ')}</p>}
        </div>
      )}
    </div>
  );
};

/** Contest ratings of one user: a Codeforces-style chart per subject and the list of rated rounds. */
export const RatingPanel: React.FC<{ username: string; vi: boolean }> = ({ username, vi }) => {
  const api = useApi();
  const [code, setCode] = useState<CodeData | null>(null);
  const [know, setKnow] = useState<KnowledgeData | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [rows, setRows] = useState(10);
  useEffect(() => {
    let alive = true;
    setCode(null); setKnow(null); setPicked(null); setRows(10);
    api<KnowledgeData>(`/api/knowledge-rating/${encodeURIComponent(username)}`).then((r) => alive && setKnow(r)).catch(() => alive && setKnow({ subjects: [], pending: [] }));
    api<CodeData>(`/api/rating/${encodeURIComponent(username)}`).then((r) => alive && setCode(r)).catch(() => alive && setCode({ rating: null, contests: 0, history: [] }));
    return () => { alive = false; };
  }, [username]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!code || !know) return null;

  const tracks: Track[] = know.subjects.map((s) => ({ id: s.subject, name: SUBJECT_NAME[s.subject][vi ? 0 : 1], start: 1200, rating: s.rating, contests: s.contests, history: s.history, href: (r) => `#exams/${encodeURIComponent(`contests/${r.contestId}`)}` }));
  if (code.rating !== null && code.history.length) tracks.push({ id: 'code', name: 'Principia Weekly', start: 1500, rating: code.rating, contests: code.contests, history: code.history, href: (r) => `#contests/${encodeURIComponent(r.contestId)}` });
  // The most recent track first in line when nothing is picked yet.
  const latest = [...tracks].sort((a, b) => Date.parse(b.history.at(-1)!.at) - Date.parse(a.history.at(-1)!.at))[0];
  const track = tracks.find((t) => t.id === picked) ?? latest;
  const max = track ? Math.max(...track.history.map((r) => r.rating)) : 0;

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold text-slate-950"><TrendingUp className="h-4 w-4 text-blue-600" aria-hidden="true" />{vi ? 'Rating kỳ thi' : 'Contest rating'}</h2>
        {tracks.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tracks.map((t) => (
              <button key={t.id} type="button" aria-pressed={t.id === track.id} onClick={() => { setPicked(t.id); setRows(10); }}
                className={`rounded-full px-3 py-1 text-sm font-semibold ${t.id === track.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{t.name} · {t.rating}</button>
            ))}
          </div>
        )}
      </div>
      {know.pending.map((c) => {
        const at = new Date(c.endsAt).toLocaleTimeString(vi ? 'vi-VN' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
        return <p key={c.id} className="mt-3 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">{vi ? `${c.title}: rating được tính khi kỳ thi kết thúc, lúc ${at}.` : `${c.title}: rating is updated when the round ends, at ${at}.`}</p>;
      })}
      {!track ? (
        !know.pending.length && <p className="mt-2 text-sm text-slate-500">{vi ? 'Chưa thi kỳ thi có tính rating nào.' : 'No rated contests yet.'}</p>
      ) : (
        <>
          <p className="mt-3 text-sm text-slate-600">
            <span className={`text-3xl font-bold ${ratingColor(track.rating)}`}>{track.rating}</span>{' '}
            <span className={`font-semibold ${ratingColor(track.rating)}`}>{ratingTitle(track.rating, vi)}</span>
            {' · '}{vi ? 'cao nhất' : 'max'} <span className={`font-semibold ${ratingColor(max)}`}>{max}</span>{' · '}{track.contests} {vi ? 'kỳ thi' : 'contests'}
          </p>
          <RatingLine key={track.id} track={track} vi={vi} />
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 font-semibold">{vi ? 'Kỳ thi' : 'Contest'}</th>
                  <th className="hidden px-3 py-2 font-semibold sm:table-cell">{vi ? 'Ngày' : 'Date'}</th>
                  <th className="px-3 py-2 text-right font-semibold">{vi ? 'Hạng' : 'Rank'}</th>
                  <th className="hidden px-3 py-2 text-right font-semibold sm:table-cell">{vi ? 'Giải' : 'Solved'}</th>
                  <th className="px-3 py-2 text-right font-semibold">{vi ? 'Thay đổi' : 'Change'}</th>
                  <th className="px-3 py-2 text-right font-semibold">Rating</th>
                </tr>
              </thead>
              <tbody>
                {[...track.history].reverse().slice(0, rows).map((r) => (
                  <tr key={r.contestId} className="border-t border-slate-100">
                    <td className="px-3 py-2 font-semibold text-slate-900">{r.open === false ? r.title : <a href={track.href(r)} className="hover:text-blue-700 hover:underline">{r.title}</a>}</td>
                    <td className="hidden whitespace-nowrap px-3 py-2 text-slate-500 sm:table-cell">{new Date(r.at).toLocaleDateString(vi ? 'vi-VN' : 'en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-slate-700">{r.rank}</td>
                    <td className="hidden px-3 py-2 text-right tabular-nums text-slate-700 sm:table-cell">{r.solved ?? '–'}</td>
                    <td className={`px-3 py-2 text-right font-semibold tabular-nums ${deltaTone(r.delta)}`}>{signed(r.delta)}</td>
                    <td className={`px-3 py-2 text-right font-bold tabular-nums ${ratingColor(r.rating)}`}>{r.rating}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {track.history.length > rows && <button type="button" onClick={() => setRows((n) => n + 20)} className="w-full border-t border-slate-100 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-slate-50">{vi ? `Xem thêm (còn ${track.history.length - rows})` : `Show more (${track.history.length - rows} left)`}</button>}
          </div>
        </>
      )}
    </section>
  );
};
