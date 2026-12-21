import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CalendarClock, Plus, Swords, Timer, Trophy, Users } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { useAuth } from '../auth/AuthContext';
import { ArchiveDetail, ArchiveList } from './ArchiveContests';
import { errText, ratingColor, ratingTitle, SignInPrompt, useApi, UserChip, type PubUser } from '../community/shared';

interface CView {
  id: string; title: string; kind: 'weekly' | 'official' | 'duel'; start: string; durationMin: number; status: 'pending' | 'upcoming' | 'running' | 'ended'; rated: boolean;
  problems: Array<{ id: string; title?: { vi: string; en: string }; difficulty?: string }>; problemCount: number; participants: number; registered: boolean;
  createdBy?: PubUser; invited?: PubUser; canAccept: boolean;
}
interface Row extends PubUser { rank: number; solved: number; penalty: number; cells: Record<string, { ok: boolean; tries: number; min?: number }> }

function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), ms); return () => window.clearInterval(t); }, [ms]);
  return now;
}
const fmtDur = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return d ? `${d}d ${h}h ${m}m` : `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`;
};

const StatusPill: React.FC<{ s: CView['status']; vi: boolean }> = ({ s, vi }) => {
  const m = { pending: ['bg-amber-100 text-amber-800', vi ? 'Chờ nhận lời' : 'Pending'], upcoming: ['bg-blue-100 text-blue-800', vi ? 'Sắp diễn ra' : 'Upcoming'], running: ['bg-emerald-600 text-white animate-pulse', vi ? 'Đang thi' : 'Live'], ended: ['bg-slate-100 text-slate-600', vi ? 'Đã kết thúc' : 'Ended'] }[s];
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${m[0]}`}>{m[1]}</span>;
};

export const ContestsView: React.FC<{ contestId?: string; onOpen: (id?: string) => void; onOpenProblem: (id: string) => void; onOpenProfile: (u: string) => void }> = ({ contestId, onOpen, onOpenProblem, onOpenProfile }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const auth = useAuth();
  const api = useApi();
  const now = useNow();
  const [list, setList] = useState<{ contests: CView[]; ratings: Array<PubUser & { rating: number; contests: number }>; myRating: { rating: number; contests: number; history: Array<{ contestId: string; rating: number; delta: number; rank: number }> } | null; problems: Array<{ id: string; title: { vi: string; en: string }; difficulty: string }> } | null>(null);
  const [detail, setDetail] = useState<{ contest: CView; standings: Row[]; now: string } | null>(null);
  const [error, setError] = useState('');
  const [duelOpen, setDuelOpen] = useState(false);
  const [opp, setOpp] = useState('');
  const [count, setCount] = useState(3);
  const [dur, setDur] = useState(30);
  const [diff, setDiff] = useState('any');
  const [adminOpen, setAdminOpen] = useState(false);
  const [cTitle, setCTitle] = useState('');
  const [cStart, setCStart] = useState('');
  const [cDur, setCDur] = useState(120);
  const [cProbs, setCProbs] = useState<string[]>([]);

  const loadList = useCallback(() => { api<NonNullable<typeof list>>('/api/contests').then(setList).catch(() => undefined); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const loadDetail = useCallback(() => { if (contestId) api<NonNullable<typeof detail>>(`/api/contests/${contestId}`).then(setDetail).catch(() => setDetail(null)); }, [contestId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { loadList(); }, [loadList, auth.user?.id]);
  useEffect(() => {
    setDetail(null); loadDetail();
    if (!contestId) return;
    const t = window.setInterval(loadDetail, 15_000);
    return () => window.clearInterval(t);
  }, [loadDetail, contestId]);

  const act = async (fn: () => Promise<unknown>, after?: () => void) => { setError(''); try { await fn(); after?.(); } catch (e) { setError(errText(e, vi)); } };
  const isAdmin = !!auth.user?.isAdmin;

  if (contestId?.startsWith('arch-')) return <ArchiveDetail id={contestId} vi={vi} onBack={() => onOpen()} onOpenProblem={onOpenProblem} onOpenProfile={onOpenProfile} />;
  if (contestId) {
    const c = detail?.contest;
    const start = c ? Date.parse(c.start) : 0, end = start + (c?.durationMin ?? 0) * 60_000;
    // Reload once when the contest starts or ends, so problems and standings appear.
    if (c && ((c.status === 'upcoming' && now >= start) || (c.status === 'running' && now >= end))) window.setTimeout(loadDetail, 1500);
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <button type="button" onClick={() => onOpen()} className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-blue-700"><ArrowLeft className="h-4 w-4" />{vi ? 'Tất cả kỳ thi' : 'All contests'}</button>
        {!c ? <p className="text-sm text-slate-500">{vi ? 'Đang tải…' : 'Loading…'}</p> : (
          <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div>
                <div className="flex items-center gap-2"><StatusPill s={c.status} vi={vi} />{c.rated && <span className="text-xs text-violet-700">{vi ? 'Tính rating' : 'Rated'}</span>}</div>
                <h1 className="mt-1 font-display text-2xl font-semibold text-slate-950">{c.title}</h1>
                <p className="text-sm text-slate-600">{new Date(c.start).toLocaleString(vi ? 'vi-VN' : 'en-GB')} · {c.durationMin} {vi ? 'phút' : 'min'} · {c.problemCount} {vi ? 'bài' : 'problems'}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">{c.status === 'running' ? (vi ? 'Còn lại' : 'Time left') : c.status === 'upcoming' ? (vi ? 'Bắt đầu sau' : 'Starts in') : ''}</p>
                <p className="font-mono text-3xl font-semibold text-slate-950">{c.status === 'running' ? fmtDur(end - now) : c.status === 'upcoming' ? fmtDur(start - now) : ''}</p>
                {c.canAccept && <button type="button" onClick={() => void act(() => api(`/api/contests/${c.id}/accept`, { method: 'POST' }), loadDetail)} className="mt-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">{vi ? 'Nhận lời thách đấu' : 'Accept duel'}</button>}
                {c.kind !== 'duel' && c.status !== 'ended' && !c.registered && auth.user && <button type="button" onClick={() => void act(() => api(`/api/contests/${c.id}/register`, { method: 'POST' }), loadDetail)} className="mt-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">{vi ? 'Đăng ký thi' : 'Register'}</button>}
                {c.registered && c.status !== 'ended' && <p className="mt-2 text-xs text-emerald-700">✓ {vi ? 'Đã đăng ký' : 'Registered'}</p>}
              </div>
            </div>
            {error && <p className="mb-3 text-sm text-rose-600" role="alert">{error}</p>}
            {c.problems.length > 0 && (
              <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {c.problems.map((p, i) => (
                  <button key={p.id} type="button" onClick={() => onOpenProblem(p.id)} className="rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-blue-400">
                    <p className="text-xs font-semibold text-slate-500">{String.fromCharCode(65 + i)} · {p.difficulty}</p>
                    <p className="mt-1 font-semibold text-slate-950">{p.title ? (vi ? p.title.vi : p.title.en) : p.id}</p>
                    <p className="mt-2 text-xs text-blue-700">{vi ? 'Mở bài và nộp code →' : 'Open and submit →'}</p>
                  </button>
                ))}
              </div>
            )}
            {c.status === 'upcoming' && <p className="mb-6 rounded-2xl bg-blue-50 p-4 text-sm text-blue-900">{vi ? 'Đề bài sẽ hiện khi kỳ thi bắt đầu. Bài nộp trong giờ thi ở trang Luyện code sẽ tự được tính vào bảng điểm.' : 'Problems appear at the start. Submissions on the practice page during the contest count automatically.'}</p>}
            {(c.status === 'running' || c.status === 'ended') && (
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="px-3 py-2 text-left">#</th><th className="px-3 py-2 text-left">{vi ? 'Thí sinh' : 'Contestant'}</th><th className="px-3 py-2">{vi ? 'Giải được' : 'Solved'}</th><th className="px-3 py-2">{vi ? 'Phạt' : 'Penalty'}</th>{c.problems.map((p, i) => <th key={p.id} className="px-3 py-2">{String.fromCharCode(65 + i)}</th>)}</tr></thead>
                  <tbody>
                    {detail!.standings.length === 0 && <tr><td colSpan={4 + c.problems.length} className="px-3 py-6 text-center text-slate-500">{vi ? 'Chưa có bài nộp.' : 'No submissions yet.'}</td></tr>}
                    {detail!.standings.map((r) => (
                      <tr key={r.username} className="border-t border-slate-100">
                        <td className="px-3 py-2 font-semibold">{r.rank}</td>
                        <td className="px-3 py-2"><UserChip u={r} onOpen={onOpenProfile} size={20} /></td>
                        <td className="px-3 py-2 text-center font-semibold">{r.solved}</td>
                        <td className="px-3 py-2 text-center text-slate-600">{r.penalty}</td>
                        {c.problems.map((p) => { const cell = r.cells[p.id]; return (
                          <td key={p.id} className={`px-3 py-2 text-center text-xs ${cell?.ok ? 'bg-emerald-50 font-semibold text-emerald-700' : cell?.tries ? 'bg-rose-50 text-rose-700' : 'text-slate-300'}`}>
                            {cell?.ok ? `+${cell.tries || ''}` : cell?.tries ? `−${cell.tries}` : '·'}{cell?.ok && <span className="block font-normal text-slate-500">{cell.min}′</span>}
                          </td>); })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  const groups: Array<[string, CView[]]> = list ? [
    [vi ? 'Đang diễn ra' : 'Live', list.contests.filter((c) => c.status === 'running')],
    [vi ? 'Sắp tới và lời mời' : 'Upcoming & invites', list.contests.filter((c) => c.status === 'upcoming' || c.status === 'pending').reverse()],
    [vi ? 'Đã kết thúc' : 'Past', list.contests.filter((c) => c.status === 'ended')],
  ] : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-3 font-display text-3xl font-semibold tracking-tight text-slate-950"><Swords className="h-7 w-7 text-blue-600" aria-hidden="true" />{vi ? 'Kỳ thi' : 'Contests'}</h1>
          <p className="mt-1 text-sm text-slate-600">{vi ? 'Principia Weekly diễn ra tối Chủ nhật 20:00–21:30 (giờ Việt Nam), tính rating kiểu Codeforces. Bạn cũng có thể thách đấu 1–1 với bạn bè.' : 'Principia Weekly runs every Sunday 20:00–21:30 (Vietnam time), rated. You can also duel a friend.'}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => (auth.user ? setDuelOpen((o) => !o) : auth.openAuth('login'))} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"><Swords className="h-4 w-4" />{vi ? 'Thách đấu 1–1' : '1v1 duel'}</button>
          {isAdmin && <button type="button" onClick={() => setAdminOpen((o) => !o)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm"><Plus className="h-4 w-4" />{vi ? 'Tạo kỳ thi' : 'New contest'}</button>}
        </div>
      </div>
      {error && <p className="mb-3 text-sm text-rose-600" role="alert">{error}</p>}

      {duelOpen && (
        <form onSubmit={(e) => { e.preventDefault(); void act(() => api<{ id: string }>('/api/contests', { body: { kind: 'duel', opponent: opp, count, durationMin: dur, difficulty: diff } }).then((r) => onOpen(r.id))); }} className="mb-6 grid gap-3 rounded-2xl border border-blue-200 bg-white p-5 sm:grid-cols-5">
          <label className="text-sm sm:col-span-2">{vi ? 'Tên đăng nhập của đối thủ' : 'Opponent username'}<input value={opp} onChange={(e) => setOpp(e.target.value)} required className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" /></label>
          <label className="text-sm">{vi ? 'Số bài' : 'Problems'}<select value={count} onChange={(e) => setCount(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2">{[1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</select></label>
          <label className="text-sm">{vi ? 'Thời gian (phút)' : 'Minutes'}<select value={dur} onChange={(e) => setDur(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2">{[15, 30, 45, 60, 90].map((n) => <option key={n}>{n}</option>)}</select></label>
          <label className="text-sm">{vi ? 'Độ khó' : 'Difficulty'}<select value={diff} onChange={(e) => setDiff(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"><option value="any">{vi ? 'Trộn' : 'Mixed'}</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
          <p className="text-xs text-slate-500 sm:col-span-4">{vi ? 'Đối thủ nhận được thông báo. Khi họ nhận lời, trận đấu bắt đầu sau 1 phút. Ai giải nhiều bài hơn (và nhanh hơn) thắng.' : 'Your opponent gets a notification; the duel starts 1 minute after they accept.'}</p>
          <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">{vi ? 'Gửi lời thách đấu' : 'Send challenge'}</button>
        </form>
      )}

      {adminOpen && list && (
        <form onSubmit={(e) => { e.preventDefault(); void act(() => api<{ id: string }>('/api/contests', { body: { title: cTitle, start: new Date(cStart).toISOString(), durationMin: cDur, problems: cProbs } }).then((r) => onOpen(r.id))); }} className="mb-6 space-y-3 rounded-2xl border border-amber-200 bg-white p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <input value={cTitle} onChange={(e) => setCTitle(e.target.value)} placeholder={vi ? 'Tên kỳ thi' : 'Title'} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input type="datetime-local" value={cStart} onChange={(e) => setCStart(e.target.value)} required className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input type="number" value={cDur} min={15} max={600} onChange={(e) => setCDur(Number(e.target.value))} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div className="flex flex-wrap gap-2">{list.problems.map((p) => <button key={p.id} type="button" onClick={() => setCProbs((x) => (x.includes(p.id) ? x.filter((y) => y !== p.id) : [...x, p.id]))} className={`rounded-full px-3 py-1 text-xs ${cProbs.includes(p.id) ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>{vi ? p.title.vi : p.title.en}</button>)}</div>
          <button type="submit" disabled={!cProbs.length} className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{vi ? 'Tạo kỳ thi' : 'Create'}</button>
        </form>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          <ArchiveList vi={vi} onOpen={(id) => onOpen(id)} />
          {groups.map(([label, cs]) => cs.length > 0 && (
            <section key={label}>
              <h2 className="mb-2 text-sm font-semibold text-slate-950">{label}</h2>
              <ul className="space-y-2">
                {cs.map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => onOpen(c.id)} className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-blue-400">
                      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${c.kind === 'duel' ? 'bg-rose-100 text-rose-600' : 'bg-blue-100 text-blue-600'}`}>{c.kind === 'duel' ? <Swords className="h-5 w-5" /> : <Trophy className="h-5 w-5" />}</span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2"><span className="font-semibold text-slate-950">{c.title}</span><StatusPill s={c.status} vi={vi} /></span>
                        <span className="mt-0.5 flex flex-wrap gap-3 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" />{c.status === 'pending' ? (vi ? 'Chờ đối thủ' : 'Waiting') : new Date(c.start).toLocaleString(vi ? 'vi-VN' : 'en-GB', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                          <span className="inline-flex items-center gap-1"><Timer className="h-3.5 w-3.5" />{c.durationMin}′</span>
                          {c.kind !== 'duel' && <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />{c.participants}</span>}
                          {c.status === 'upcoming' && <span className="font-mono text-blue-700">{fmtDur(Date.parse(c.start) - now)}</span>}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <aside className="space-y-4">
          {auth.user ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">{vi ? 'Rating của bạn' : 'Your rating'}</p>
              {list?.myRating ? (
                <>
                  <p className={`text-3xl font-semibold ${ratingColor(list.myRating.rating)}`}>{list.myRating.rating}</p>
                  <p className="text-xs text-slate-600">{ratingTitle(list.myRating.rating, vi)} · {list.myRating.contests} {vi ? 'kỳ thi' : 'contests'}</p>
                  <svg viewBox="0 0 200 60" className="mt-2 w-full">
                    {(() => { const h = list.myRating.history; if (h.length < 2) return null; const lo = Math.min(...h.map((x) => x.rating)) - 20, hi = Math.max(...h.map((x) => x.rating)) + 20; return <polyline fill="none" stroke="#2563eb" strokeWidth="2" points={h.map((x, i) => `${(i / (h.length - 1)) * 200},${60 - ((x.rating - lo) / (hi - lo)) * 60}`).join(' ')} />; })()}
                  </svg>
                </>
              ) : <p className="mt-1 text-sm text-slate-600">{vi ? 'Thi một kỳ tính rating để có điểm (bắt đầu từ 1500).' : 'Take part in a rated contest to get a rating (starts at 1500).'}</p>}
            </div>
          ) : <SignInPrompt vi={vi} text={vi ? 'Đăng nhập để thi và có rating.' : 'Sign in to compete.'} />}
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <h2 className="mb-2 text-sm font-semibold text-slate-950">{vi ? 'Bảng rating' : 'Top ratings'}</h2>
            {list?.ratings.length ? (
              <ol className="space-y-1.5">{list.ratings.map((r, i) => <li key={r.username} className="flex items-center gap-2 text-sm"><span className="w-5 text-xs text-slate-400">{i + 1}</span><UserChip u={r} onOpen={onOpenProfile} size={20} /></li>)}</ol>
            ) : <p className="text-xs text-slate-500">{vi ? 'Chưa có ai có rating.' : 'No ratings yet.'}</p>}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ContestsView;
