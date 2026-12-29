import React, { useEffect, useState } from 'react';
import { Check, Share2, TrendingUp } from 'lucide-react';
import { useApi, ratingColor, ratingTitle } from '../community/shared';

interface KnowledgeData {
  subjects: Array<{ subject: 'math' | 'physics' | 'chemistry' | 'cs'; rating: number; contests: number; last: { title: string; delta: number; rank: number } }>;
  pending: Array<{ id: string; title: string; endsAt: string }>;
}
const SUBJECT_NAME = { math: ['Toán học', 'Maths'], physics: ['Vật lý', 'Physics'], chemistry: ['Hóa học', 'Chemistry'], cs: ['Tin học', 'Informatics'] } as const;

interface RatingData { rating: number | null; contests: number; history: Array<{ contestId: string; title: string; rating: number; delta: number; rank: number; at: string }> }

/** Share button for a public profile link. */
export const ShareProfileButton: React.FC<{ username: string; vi: boolean }> = ({ username, vi }) => {
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}/#profile/${encodeURIComponent(username)}`;
  const share = async () => {
    const nav = navigator as Navigator & { share?: (d: { title: string; url: string }) => Promise<void> };
    if (nav.share) {
      try { await nav.share({ title: `${username} · Principia`, url }); return; } catch { /* fall back to copy */ }
    }
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button type="button" onClick={() => void share()} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
      {copied ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
      {copied ? (vi ? 'Đã chép link' : 'Link copied') : vi ? 'Chia sẻ hồ sơ' : 'Share profile'}
    </button>
  );
};

/** Contest rating line chart (Codeforces-style colour bands). */
export const RatingChart: React.FC<{ username: string; vi: boolean }> = ({ username, vi }) => {
  const api = useApi();
  const [d, setD] = useState<RatingData | null>(null);
  const [k, setK] = useState<KnowledgeData | null>(null);
  useEffect(() => { api<KnowledgeData>(`/api/knowledge-rating/${encodeURIComponent(username)}`).then(setK).catch(() => setK(null)); }, [username]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { api<RatingData>(`/api/rating/${encodeURIComponent(username)}`).then(setD).catch(() => setD(null)); }, [username]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!d) return null;
  const pts = [{ rating: 1500, title: vi ? 'Bắt đầu' : 'Start', at: '', delta: 0, rank: 0 }, ...d.history];
  const W = 640, H = 200, P = 28;
  const lo = Math.min(1100, ...pts.map((p) => p.rating)) - 50;
  const hi = Math.max(1900, ...pts.map((p) => p.rating)) + 50;
  const x = (i: number) => P + (pts.length === 1 ? (W - 2 * P) / 2 : (i * (W - 2 * P)) / (pts.length - 1));
  const y = (r: number) => H - P - ((r - lo) / (hi - lo)) * (H - 2 * P);
  const bands: Array<[number, number, string]> = [[0, 1200, '#f1f5f9'], [1200, 1400, '#ecfdf5'], [1400, 1600, '#ecfeff'], [1600, 1900, '#eff6ff'], [1900, 2100, '#f5f3ff'], [2100, 4000, '#fff1f2']];
  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-semibold text-slate-950"><TrendingUp className="h-4 w-4 text-blue-600" aria-hidden="true" />{vi ? 'Rating kỳ thi' : 'Contest rating'}</h2>
        {d.rating !== null ? (
          <p className="text-sm"><span className={`text-2xl font-bold ${ratingColor(d.rating)}`}>{d.rating}</span> <span className="text-slate-500">· {ratingTitle(d.rating, vi)} · {d.contests} {vi ? 'kỳ thi' : 'contests'}</span></p>
        ) : !k?.subjects.length && !k?.pending.length ? <p className="text-sm text-slate-500">{vi ? 'Chưa thi kỳ thi có tính rating nào.' : 'No rated contests yet.'}</p> : null}
      </div>
      {!!k?.subjects.length && (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {k.subjects.map((s) => (
            <li key={s.subject} className="rounded-xl border border-slate-200 p-3 text-sm">
              <p className="flex flex-wrap items-baseline justify-between gap-2"><span className="font-semibold text-slate-800">{SUBJECT_NAME[s.subject][vi ? 0 : 1]}</span><span className={`text-xl font-bold ${ratingColor(s.rating)}`}>{s.rating}</span></p>
              <p className="mt-0.5 text-slate-500">{ratingTitle(s.rating, vi)} · {s.contests} {vi ? 'kỳ thi' : 'contests'}</p>
              <p className="mt-0.5 text-slate-500">{s.last.title}: #{s.last.rank}, {s.last.delta >= 0 ? '+' : ''}{s.last.delta}</p>
            </li>
          ))}
        </ul>
      )}
      {k?.pending.map((c) => (
        <p key={c.id} className="mt-3 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">
          {vi ? `${c.title}: rating được tính khi kỳ thi kết thúc, lúc ${new Date(c.endsAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}.` : `${c.title}: rating is updated when the round ends, at ${new Date(c.endsAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}.`}
        </p>
      ))}
      {d.history.length > 0 && (
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label={vi ? 'Biểu đồ rating theo thời gian' : 'Rating over time'}>
          {bands.map(([a, b, c]) => {
            const top = y(Math.min(b, hi)), bot = y(Math.max(a, lo));
            return bot > top ? <rect key={a} x={P} y={top} width={W - 2 * P} height={bot - top} fill={c} /> : null;
          })}
          {[1200, 1400, 1600, 1900, 2100].filter((r) => r > lo && r < hi).map((r) => (
            <g key={r}><line x1={P} x2={W - P} y1={y(r)} y2={y(r)} stroke="#e2e8f0" /><text x={4} y={y(r) + 4} fontSize="10" fill="#64748b">{r}</text></g>
          ))}
          <polyline fill="none" stroke="#2563eb" strokeWidth="2" points={pts.map((p, i) => `${x(i)},${y(p.rating)}`).join(' ')} />
          {pts.map((p, i) => (
            <circle key={i} cx={x(i)} cy={y(p.rating)} r="4" fill="#fff" stroke="#2563eb" strokeWidth="2">
              <title>{`${p.title}: ${p.rating}${p.delta ? ` (${p.delta > 0 ? '+' : ''}${p.delta})` : ''}${p.rank ? ` · #${p.rank}` : ''}`}</title>
            </circle>
          ))}
        </svg>
      )}
    </section>
  );
};
