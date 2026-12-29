import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Medal, Play, Timer, Users } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { errText, useApi, UserChip, type PubUser } from '../community/shared';

/** Olympiad archive contests ("Thi ảo"): each user starts their own timer, submissions go to the normal judge. */
interface SetView {
  id: string; exam: string; year: number; title: { vi: string; en: string }; durationMin: number; participants: number;
  problems: Array<{ id: string; title?: { vi: string; en: string }; difficulty?: string; source?: string }>;
  my: { start: string; status: 'running' | 'ended' } | null;
}
interface Row extends PubUser { rank: number; solved: number; penalty: number; finished: boolean; start: string; cells: Record<string, { ok: boolean; tries: number; min?: number }> }

const fmt = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
function useNow() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(t); }, []);
  return now;
}

export const ArchiveList: React.FC<{ vi: boolean; onOpen: (id: string) => void }> = ({ vi, onOpen }) => {
  const api = useApi();
  const auth = useAuth();
  const [sets, setSets] = useState<SetView[] | null>(null);
  useEffect(() => { api<{ sets: SetView[] }>('/api/archive').then((r) => setSets(r.sets)).catch(() => setSets([])); }, [auth.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!sets?.length) return null;
  return (
    <section>
      <h2 className="mb-1 text-sm font-semibold text-slate-950">{vi ? 'Kho đề olympic · Thi ảo' : 'Olympiad archive · Virtual contests'}</h2>
      <p className="mb-2 text-xs text-slate-500">{vi ? 'Đề thật từ VOI, TST, IOI, APIO, JOI, USACO. Bấm "Bắt đầu" để chạy đồng hồ riêng của bạn, nộp bài cho máy chấm và so điểm với những người đã thi.' : 'Real VOI, TST, IOI, APIO, JOI and USACO tasks. Start your own timer, submit to the judge, compare with others.'}</p>
      {['voi', 'vnoi-tst', 'ioi', 'apio', 'joi', 'usaco'].map((ex) => {
        const group = sets.filter((x) => x.exam === ex);
        if (!group.length) return null;
        return (
          <div key={ex} className="mb-3">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-amber-800">{({ voi: 'VOI (Việt Nam)', 'vnoi-tst': 'Chọn đội tuyển (TST)', ioi: 'IOI', apio: 'APIO', joi: 'JOI Final', usaco: 'USACO Silver' } as Record<string, string>)[ex]}</p>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {group.map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => onOpen(s.id)} className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left hover:border-amber-400">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700"><Medal className="h-4 w-4" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-slate-950">{vi ? s.title.vi : s.title.en}</span>
                      <span className="mt-0.5 flex flex-wrap gap-2 text-xs text-slate-500">
                        <span>{s.problems.length} {vi ? 'bài' : 'tasks'}</span>
                        <span className="inline-flex items-center gap-1"><Timer className="h-3.5 w-3.5" />{s.durationMin}′</span>
                        <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />{s.participants}</span>
                        {s.my?.status === 'running' && <span className="font-semibold text-emerald-700">{vi ? 'Đang thi' : 'Live'}</span>}
                        {s.my?.status === 'ended' && <span className="text-slate-600">{vi ? 'Đã thi' : 'Done'}</span>}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-slate-500">{s.problems.map((p) => (p.title ? (vi ? p.title.vi : p.title.en) : p.id)).join(' · ')}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
};

export const ArchiveDetail: React.FC<{ id: string; vi: boolean; onBack: () => void; onOpenProblem: (id: string) => void; onOpenProfile: (u: string) => void }> = ({ id, vi, onBack, onOpenProblem, onOpenProfile }) => {
  const api = useApi();
  const auth = useAuth();
  const now = useNow();
  const [d, setD] = useState<{ set: SetView; standings: Row[] } | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(() => { api<{ set: SetView; standings: Row[] }>(`/api/archive/${id}`).then(setD).catch(() => setD(null)); }, [id, auth.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); const t = window.setInterval(load, 15_000); return () => window.clearInterval(t); }, [load]);
  const start = async () => {
    if (!auth.user) return auth.openAuth('login');
    setError('');
    try { await api(`/api/archive/${id}/start`, { method: 'POST' }); load(); } catch (e) { setError(errText(e, vi)); }
  };
  const s = d?.set;
  const end = s?.my ? Date.parse(s.my.start) + s.durationMin * 60_000 : 0;
  const running = !!s?.my && now < end;
  if (s?.my?.status === 'running' && now >= end) window.setTimeout(load, 1500);
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-blue-700"><ArrowLeft className="h-4 w-4" />{vi ? 'Tất cả kỳ thi' : 'All contests'}</button>
      {!s ? <p className="text-sm text-slate-500">{vi ? 'Đang tải…' : 'Loading…'}</p> : (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-white p-5">
            <div>
              <p className="text-xs font-semibold text-amber-700">{vi ? 'Thi ảo · Kho đề olympic' : 'Virtual contest · Olympiad archive'}</p>
              <h1 className="mt-1 font-display text-2xl font-semibold text-slate-950">{vi ? s.title.vi : s.title.en}</h1>
              <p className="text-sm text-slate-600">{s.problems.length} {vi ? 'bài' : 'tasks'} · {s.durationMin} {vi ? 'phút' : 'min'} · {vi ? 'luật ICPC (số bài, rồi thời gian + 20 phút mỗi lần sai)' : 'ICPC rules'}</p>
            </div>
            <div className="text-right">
              {running ? (
                <>
                  <p className="text-xs text-slate-500">{vi ? 'Còn lại' : 'Time left'}</p>
                  <p className="font-mono text-3xl font-semibold text-slate-950">{fmt(end - now)}</p>
                </>
              ) : (
                <button type="button" onClick={() => void start()} className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700">
                  <Play className="h-4 w-4" />{s.my ? (vi ? 'Thi lại' : 'Start again') : vi ? 'Bắt đầu thi ảo' : 'Start virtual contest'}
                </button>
              )}
            </div>
          </div>
          {error && <p className="mb-3 text-sm text-rose-600" role="alert">{error}</p>}
          {!running && <p className="mb-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">{vi ? 'Khi bấm Bắt đầu, đồng hồ của riêng bạn chạy. Mở từng bài, nộp code như ở Bài tập; chỉ bài nộp trong giờ thi của bạn được tính vào bảng điểm. Bạn vẫn có thể đọc đề trước, nhưng làm vậy thì kết quả kém công bằng hơn.' : 'Starting runs your personal timer. Only submissions made during your window count.'}</p>}
          <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {s.problems.map((p, i) => (
              <button key={p.id} type="button" onClick={() => onOpenProblem(p.id)} className="rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-amber-400">
                <p className="text-xs font-semibold text-slate-500">{String.fromCharCode(65 + i)} · {p.difficulty}</p>
                <p className="mt-1 font-semibold text-slate-950">{p.title ? (vi ? p.title.vi : p.title.en) : p.id}</p>
                {p.source && <p className="mt-0.5 text-xs text-amber-700">{p.source}</p>}
                <p className="mt-2 text-xs text-blue-700">{vi ? 'Mở bài và nộp code →' : 'Open and submit →'}</p>
              </button>
            ))}
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="px-3 py-2 text-left">#</th><th className="px-3 py-2 text-left">{vi ? 'Thí sinh' : 'Contestant'}</th><th className="px-3 py-2">{vi ? 'Giải được' : 'Solved'}</th><th className="px-3 py-2">{vi ? 'Phạt' : 'Penalty'}</th>{s.problems.map((p, i) => <th key={p.id} className="px-3 py-2">{String.fromCharCode(65 + i)}</th>)}</tr></thead>
              <tbody>
                {d!.standings.length === 0 && <tr><td colSpan={4 + s.problems.length} className="px-3 py-6 text-center text-slate-500">{vi ? 'Chưa ai thi đề này. Hãy là người đầu tiên!' : 'Nobody has taken this set yet.'}</td></tr>}
                {d!.standings.map((r) => (
                  <tr key={r.username} className="border-t border-slate-100">
                    <td className="px-3 py-2 font-semibold">{r.rank}</td>
                    <td className="px-3 py-2"><span className="inline-flex items-center gap-2"><UserChip u={r} onOpen={onOpenProfile} size={20} />{!r.finished && <span className="rounded-full bg-emerald-100 px-1.5 text-[10px] font-semibold text-emerald-700">{vi ? 'đang thi' : 'live'}</span>}</span></td>
                    <td className="px-3 py-2 text-center font-semibold">{r.solved}</td>
                    <td className="px-3 py-2 text-center text-slate-600">{r.penalty}</td>
                    {s.problems.map((p) => { const c = r.cells[p.id]; return (
                      <td key={p.id} className={`px-3 py-2 text-center text-xs ${c?.ok ? 'bg-emerald-50 font-semibold text-emerald-700' : c?.tries ? 'bg-rose-50 text-rose-700' : 'text-slate-300'}`}>
                        {c?.ok ? `+${c.tries || ''}` : c?.tries ? `−${c.tries}` : '·'}{c?.ok && <span className="block font-normal text-slate-500">{c.min}′</span>}
                      </td>); })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};
