import React, { useEffect, useState } from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import { errText, rankOf, useApi } from '../community/shared';
import { useAuth } from '../auth/AuthContext';

interface Ins {
  level: number; solved: number; total: number; weak: string[];
  byTag: Record<string, { solved: number; total: number; tried: number }>; byRating: Record<string, number>;
  next: Array<{ id: string; title: { vi: string; en: string }; rating: number | null; tags: string[]; retry: boolean; weakTag: string | null }>;
}

const Bars: React.FC<{ rows: Array<[string, number, number?]>; color?: string }> = ({ rows, color = 'bg-blue-500' }) => {
  const max = Math.max(1, ...rows.map((r) => r[2] ?? r[1]));
  return (
    <div className="space-y-1">
      {rows.map(([k, v, t]) => (
        <div key={k} className="flex items-center gap-2 text-xs">
          <span className="w-28 shrink-0 truncate text-slate-600" title={k}>{k}</span>
          <span className="relative h-3 flex-1 rounded bg-slate-100">
            {t != null && <span className="absolute inset-y-0 left-0 rounded bg-slate-200" style={{ width: `${(t / max) * 100}%` }} />}
            <span className={`absolute inset-y-0 left-0 rounded ${color}`} style={{ width: `${(v / max) * 100}%` }} />
          </span>
          <span className="w-12 shrink-0 text-right font-mono text-slate-700">{t != null ? `${v}/${t}` : v}</span>
        </div>
      ))}
    </div>
  );
};

/** "Gợi ý cho bạn": next problems by level and weak topics, plus solved charts. */
export const PracticeInsights: React.FC<{ vi: boolean; onOpen: (id: string) => void }> = ({ vi, onOpen }) => {
  const api = useApi();
  const auth = useAuth();
  const [d, setD] = useState<Ins | null>(null);
  useEffect(() => {
    if (!auth.user) return;
    api<Ins>('/api/practice/insights').then(setD).catch(() => undefined);
  }, [api, auth.user]);
  if (!auth.user || !d) return null;
  const tags = Object.entries(d.byTag).filter(([, r]) => r.total >= 5).sort((a, b) => b[1].total - a[1].total).slice(0, 12);
  const ratings = Object.entries(d.byRating).sort((a, b) => Number(a[0]) - Number(b[0]));
  return (
    <details className="mb-6 rounded-2xl border border-blue-200 bg-white p-4" open>
      <summary className="flex cursor-pointer items-center gap-2 font-semibold text-slate-900">
        <Sparkles className="h-4 w-4 text-blue-600" />{vi ? 'Gợi ý cho bạn' : 'For you'}
        <span className="text-xs font-normal text-slate-500">{vi ? `· trình độ ước tính ` : '· estimated level '}<b className={rankOf(d.level).text}>{d.level}</b> · {d.solved}/{d.total} {vi ? 'bài đã giải' : 'solved'}</span>
      </summary>
      <div className="mt-3 grid gap-4 lg:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase text-slate-500">{vi ? 'Nên làm tiếp' : 'Next up'}</p>
          <ul className="space-y-1.5">
            {d.next.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => onOpen(p.id)} className="flex w-full items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-left text-sm hover:border-blue-300">
                  <span className="min-w-0 flex-1 truncate font-medium text-slate-800">{p.title[vi ? 'vi' : 'en'].replace(/\$/g, '')}</span>
                  {p.retry && <span className="rounded bg-amber-100 px-1.5 text-[10px] font-semibold text-amber-800">{vi ? 'làm lại' : 'retry'}</span>}
                  {p.weakTag && <span className="rounded bg-rose-50 px-1.5 text-[10px] text-rose-700">{p.weakTag}</span>}
                  {p.rating && <span className={`font-mono text-xs font-bold ${rankOf(p.rating).text}`}>{p.rating}</span>}
                </button>
              </li>
            ))}
          </ul>
          {d.weak.length > 0 && d.solved >= 5 && <p className="mt-2 text-xs text-slate-500">{vi ? 'Chủ đề bạn còn yếu: ' : 'Weak topics: '}<b>{d.weak.join(', ')}</b></p>}
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase text-slate-500">{vi ? 'Đã giải theo chủ đề' : 'Solved by topic'}</p>
          <Bars rows={tags.map(([t, r]) => [t, r.solved, r.total])} />
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase text-slate-500">{vi ? 'Đã giải theo rating' : 'Solved by rating'}</p>
          {ratings.length ? <Bars rows={ratings.map(([r, n]) => [r, n])} color="bg-emerald-500" /> : <p className="text-xs text-slate-500">{vi ? 'Chưa giải bài nào.' : 'Nothing yet.'}</p>}
        </div>
      </div>
    </details>
  );
};

interface Cf { handle: string | null; rating?: number | null; maxRating?: number | null; rank?: string | null; maxRank?: string | null; solved?: number; byTag?: Record<string, number>; recent?: Array<{ name: string; contestId: number; index: string; rating: number | null }>; error?: string }

/** Codeforces account card on a profile; the owner can link or unlink a handle. */
export const CfPanel: React.FC<{ username: string; vi: boolean }> = ({ username, vi }) => {
  const api = useApi();
  const auth = useAuth();
  const isMe = auth.user?.username === username;
  const [d, setD] = useState<Cf | null>(null);
  const [h, setH] = useState('');
  const [msg, setMsg] = useState('');
  const load = () => { api<Cf>(`/api/cf/profile/${encodeURIComponent(username)}`).then(setD).catch(() => setD({ handle: null, error: 'cf_error' })); };
  useEffect(load, [username]); // eslint-disable-line react-hooks/exhaustive-deps
  const link = async (handle: string) => {
    setMsg('');
    try { await api('/api/cf/link', { method: 'POST', body: { handle } }); load(); }
    catch (e) { const c = (e as { code?: string }).code; setMsg(vi ? (c === 'cf_not_found' ? 'Không có handle này trên Codeforces.' : c === 'bad_handle' ? 'Handle không hợp lệ.' : 'Không kết nối được Codeforces, thử lại sau.') : errText(e, vi)); }
  };
  if (!d) return null;
  if (!d.handle) {
    if (!isMe) return null;
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="font-semibold text-slate-950">{vi ? 'Liên kết tài khoản Codeforces' : 'Link Codeforces'}</h3>
        <p className="mt-1 text-xs text-slate-500">{vi ? 'Nhập handle để hiện rating và số bài đã giải trên Codeforces trong hồ sơ của bạn.' : 'Show your Codeforces rating here.'}</p>
        <div className="mt-2 flex gap-2">
          <input value={h} onChange={(e) => setH(e.target.value)} placeholder="tourist" className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <button type="button" onClick={() => void link(h)} className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white">{vi ? 'Liên kết' : 'Link'}</button>
        </div>
        {msg && <p className="mt-2 text-sm text-rose-700">{msg}</p>}
      </section>
    );
  }
  const tags = Object.entries(d.byTag ?? {}).sort((a, b) => b[1] - a[1]).slice(0, 8);
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-slate-950">Codeforces · <a className="text-blue-700 hover:underline" href={`https://codeforces.com/profile/${d.handle}`} target="_blank" rel="noreferrer">{d.handle} <ExternalLink className="inline h-3.5 w-3.5" /></a></h3>
        {isMe && <button type="button" onClick={() => void link('')} className="text-xs text-rose-700 hover:underline">{vi ? 'Huỷ liên kết' : 'Unlink'}</button>}
      </div>
      {d.error ? <p className="mt-2 text-sm text-slate-500">{vi ? 'Chưa tải được dữ liệu từ Codeforces, thử lại sau.' : 'Codeforces is unreachable.'}</p> : (
        <>
          <div className="mt-2 flex flex-wrap gap-4 text-sm">
            <span>{vi ? 'Rating' : 'Rating'}: <b className={`font-mono ${rankOf(d.rating ?? 0).text}`}>{d.rating ?? '—'}</b> <span className="text-xs text-slate-500">{d.rank}</span></span>
            <span>{vi ? 'Cao nhất' : 'Max'}: <b className={`font-mono ${rankOf(d.maxRating ?? 0).text}`}>{d.maxRating ?? '—'}</b></span>
            <span>{vi ? 'Đã giải' : 'Solved'}: <b>{d.solved}</b></span>
          </div>
          {tags.length > 0 && <div className="mt-3"><Bars rows={tags.map(([t, n]) => [t, n])} color="bg-violet-500" /></div>}
          {!!d.recent?.length && (
            <p className="mt-3 text-xs text-slate-600">{vi ? 'Mới giải: ' : 'Recent: '}{d.recent.slice(0, 6).map((r, i) => (
              <React.Fragment key={i}>{i > 0 && ', '}<a className="text-blue-700 hover:underline" target="_blank" rel="noreferrer" href={`https://codeforces.com/contest/${r.contestId}/problem/${r.index}`}>{r.contestId}{r.index}</a></React.Fragment>
            ))}</p>
          )}
        </>
      )}
    </section>
  );
};
