import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bot, Check, Copy, Loader2, Lock, Swords, Users } from 'lucide-react';
import { ApiError } from '../auth/api';
import { useAuth } from '../auth/AuthContext';
import { errText, SignInPrompt, timeAgo, useApi } from '../community/shared';
import { useI18n } from '../i18n/core';
import { Avatar } from './Avatar';
import { field, primary, secondary } from './chat/ui';
import { answerHint } from './gaps/shared';
import { MathText } from './MathText';

interface Who { username: string; displayName: string; avatarColor?: string; avatarDataUrl?: string; bot?: boolean }
type Subject = 'math' | 'physics' | 'chemistry';
interface Duel {
  id: string; code: string; open: boolean; subject: Subject; grade: number; minutes: number; now: number; start: number | null; endsAt: number | null; total: number;
  status: 'waiting' | 'countdown' | 'running' | 'ended';
  players: Array<Who & { me: boolean; solved: number[] }>; questions: Array<{ q: string; count: number }>; lockUntil: number;
  result: { won: boolean; draw: boolean; winner: string | null; ms: number; key: Array<{ answer: string; solution: string }> } | null;
}
interface Lobby {
  wins: number; losses: number; draws: number; current: string | null;
  recent: Array<{ id: string; subject: Subject; grade: number; at: string; won: boolean; draw: boolean; solved: number; theirs: number; total: number; rival: Who }>;
  waiting: Array<{ id: string; subject: Subject; grade: number; minutes: number; by: Who }>;
}
const SUBJECT: Record<Subject, [string, string]> = { math: ['Toán', 'Maths'], physics: ['Vật lý', 'Physics'], chemistry: ['Hóa học', 'Chemistry'] };
const card = 'rounded-2xl border border-slate-200 bg-white p-5';
const clock = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export const DuelView: React.FC<{ duelId?: string; onOpen: (id?: string) => void; onOpenCodeDuels: () => void }> = ({ duelId, onOpen, onOpenCodeDuels }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const auth = useAuth();
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {!auth.user ? <><Heading vi={vi} /><SignInPrompt vi={vi} text={vi ? 'Đăng nhập để đấu với bạn bè.' : 'Sign in to duel.'} /></>
        : duelId ? <Match key={duelId} id={duelId} vi={vi} onLeave={() => onOpen()} /> : <LobbyPage vi={vi} onOpen={onOpen} onOpenCodeDuels={onOpenCodeDuels} />}
    </div>
  );
};
const Heading: React.FC<{ vi: boolean }> = ({ vi }) => <><h1 className="flex items-center gap-3 font-display text-3xl font-semibold tracking-tight text-slate-950"><Swords className="h-7 w-7 text-blue-600" aria-hidden="true" />{vi ? 'Đấu 1v1' : '1v1 duel'}</h1><p className="mb-6 mt-1 text-sm text-slate-600">{vi ? 'Hai người nhận cùng 5 câu trong 8 phút. Ai giải xong trước thì thắng, trả lời sai bị khoá 6 giây.' : 'Both players get the same 5 questions for 8 minutes. First to finish wins; a wrong answer locks you for 6 seconds.'}</p></>;

const LobbyPage: React.FC<{ vi: boolean; onOpen: (id?: string) => void; onOpenCodeDuels: () => void }> = ({ vi, onOpen, onOpenCodeDuels }) => {
  const api = useApi();
  const [lobby, setLobby] = useState<Lobby | null>(null);
  const [subject, setSubject] = useState<Subject>('math');
  const [grade, setGrade] = useState(10);
  const [friend, setFriend] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let stop = false;
    const load = () => { if (!document.hidden) api<Lobby>('/api/duels').then((r) => { if (!stop) setLobby(r); }).catch((e) => { if (!stop) setError(errText(e, vi)); }); };
    load();
    const t = window.setInterval(load, 5000);
    return () => { stop = true; window.clearInterval(t); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const go = async (path: string, body: object) => { setBusy(true); setError(''); try { onOpen((await api<{ id: string }>(path, { body })).id); } catch (e) { setError(errText(e, vi)); } finally { setBusy(false); } };
  const make = (mode: string, extra: object = {}) => void go('/api/duels', { subject, grade, mode, ...extra });
  const grades = subject === 'math' ? [6, 7, 8, 9, 10, 11, 12] : [8, 9, 10, 11, 12];
  return (
    <>
      <Heading vi={vi} />
      {error && <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800" role="alert">{error}</p>}
      {lobby?.current && <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"><p>{vi ? 'Bạn đang có một trận chưa xong.' : 'You have a duel in progress.'}</p><button type="button" onClick={() => onOpen(lobby.current!)} className={primary}>{vi ? 'Vào lại' : 'Return'}</button></div>}
      <section className={`${card} mb-5`}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-900">{vi ? 'Môn' : 'Subject'}<select value={subject} onChange={(e) => { const s = e.target.value as Subject; setSubject(s); if (s !== 'math') setGrade((g) => Math.max(8, g)); }} className={`${field} mt-1`}>{(Object.keys(SUBJECT) as Subject[]).map((s) => <option key={s} value={s}>{SUBJECT[s][vi ? 0 : 1]}</option>)}</select></label>
          <label className="text-sm font-medium text-slate-900">{vi ? 'Lớp' : 'Grade'}<select value={grade} onChange={(e) => setGrade(Number(e.target.value))} className={`${field} mt-1`}>{grades.map((g) => <option key={g} value={g}>{vi ? `Lớp ${g}` : `Grade ${g}`}</option>)}</select></label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" disabled={busy} onClick={() => make('open')} className={primary}><Users className="h-4 w-4" aria-hidden="true" />{vi ? 'Tìm đối thủ' : 'Find an opponent'}</button>
          <button type="button" disabled={busy} onClick={() => make('friend')} className={secondary}>{vi ? 'Tạo phòng lấy mã' : 'Room with a code'}</button>
          <button type="button" disabled={busy} onClick={() => make('bot')} className={secondary}><Bot className="h-4 w-4" aria-hidden="true" />{vi ? 'Đấu với máy' : 'Play the computer'}</button>
        </div>
        <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
          <form onSubmit={(e) => { e.preventDefault(); make('friend', { opponent: friend }); }} className="text-sm font-medium text-slate-900"><label htmlFor="duel-friend">{vi ? 'Mời một bạn (tên đăng nhập)' : 'Invite by username'}</label><div className="mt-1 flex gap-2"><input id="duel-friend" value={friend} onChange={(e) => setFriend(e.target.value)} className={field} /><button type="submit" disabled={busy || !friend.trim()} className={secondary}>{vi ? 'Mời' : 'Invite'}</button></div></form>
          <form onSubmit={(e) => { e.preventDefault(); void go('/api/duels/join', { code }); }} className="text-sm font-medium text-slate-900"><label htmlFor="duel-code">{vi ? 'Vào phòng bằng mã' : 'Join with a code'}</label><div className="mt-1 flex gap-2"><input id="duel-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={5} className={`${field} font-mono tracking-widest`} /><button type="submit" disabled={busy || code.length < 5} className={secondary}>{vi ? 'Vào' : 'Join'}</button></div></form>
        </div>
      </section>
      {!!lobby?.waiting.length && <section className="mb-5"><h2 className="mb-2 font-display text-lg font-semibold text-slate-950">{vi ? 'Đang chờ đối thủ' : 'Waiting for an opponent'}</h2><ul className="space-y-2">{lobby.waiting.map((w) => <li key={w.id} className={`${card} flex items-center justify-between gap-3 !p-3 text-sm`}><span className="text-slate-900"><strong>{w.by.displayName}</strong> · {SUBJECT[w.subject][vi ? 0 : 1]} {w.grade}</span><button type="button" disabled={busy} onClick={() => void go('/api/duels/join', { id: w.id })} className={primary}>{vi ? 'Đấu' : 'Play'}</button></li>)}</ul></section>}
      {lobby && (
        <section className={card}>
          <h2 className="font-display text-lg font-semibold text-slate-950">{vi ? 'Thành tích' : 'Record'}</h2>
          <p className="mt-1 text-sm text-slate-700">{vi ? `Với người thật: thắng ${lobby.wins}, thua ${lobby.losses}, hoà ${lobby.draws}` : `Against people: ${lobby.wins} won, ${lobby.losses} lost, ${lobby.draws} drawn`}</p>
          <ul className="mt-3 divide-y divide-slate-100 text-sm">{lobby.recent.map((r) => <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span className="text-slate-900"><strong className={r.draw ? 'text-slate-600' : r.won ? 'text-emerald-700' : 'text-rose-700'}>{r.draw ? (vi ? 'Hoà' : 'Draw') : r.won ? (vi ? 'Thắng' : 'Won') : vi ? 'Thua' : 'Lost'}</strong> {r.rival.displayName}{r.rival.bot && ` (${vi ? 'máy' : 'computer'})`} · {SUBJECT[r.subject][vi ? 0 : 1]} {r.grade}</span><span className="tabular-nums text-slate-500">{r.solved}:{r.theirs} · {timeAgo(r.at, vi)}</span></li>)}</ul>
        </section>
      )}
      <p className="mt-4 text-sm text-slate-600">{vi ? 'Muốn đấu lập trình?' : 'Want to duel in code?'} <button type="button" onClick={onOpenCodeDuels} className="font-semibold text-blue-700 hover:underline">{vi ? 'Sang trang Thi code' : 'Open code contests'}</button></p>
    </>
  );
};

const Match: React.FC<{ id: string; vi: boolean; onLeave: () => void }> = ({ id, vi, onLeave }) => {
  const api = useApi();
  const [d, setD] = useState<Duel | null>(null);
  const [gone, setGone] = useState(false);
  const [offset, setOffset] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [typed, setTyped] = useState<Record<number, string>>({});
  const [at, setAt] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const joined = useRef(false);
  const take = useCallback((x: Duel) => { setD(x); setOffset(x.now - Date.now()); }, []);
  const ended = d?.status === 'ended';
  useEffect(() => {
    if (ended) return;
    let stop = false;
    const load = async () => {
      try {
        // Opening an invitation link joins the duel.
        if (!joined.current) { joined.current = true; await api('/api/duels/join', { body: { id } }); }
        const r = await api<{ duel: Duel }>(`/api/duels/${id}`);
        if (!stop) { take(r.duel); setError(''); }
      } catch (e) {
        if (stop) return;
        if (e instanceof ApiError && (e.status === 404 || e.code === 'duel_full')) setGone(true);
        else { joined.current = false; setError(errText(e, vi)); }
      }
    };
    void load();
    const t = window.setInterval(() => void load(), 1500);
    return () => { stop = true; window.clearInterval(t); };
  }, [id, ended]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 200); return () => window.clearInterval(t); }, []);

  const leave = async () => {
    if (d && (d.status === 'running' || d.status === 'countdown') && !window.confirm(vi ? 'Rời trận bây giờ là thua. Vẫn rời?' : 'Leaving now loses the duel. Leave?')) return;
    if (d && !ended) await api(`/api/duels/${id}/leave`, { method: 'POST' }).catch(() => undefined);
    onLeave();
  };
  if (gone) return <div className={`${card} text-center text-sm text-slate-700`}><p>{vi ? 'Phòng này đã đóng hoặc đã đủ hai người.' : 'This room is closed or full.'}</p><button type="button" onClick={onLeave} className={`${primary} mt-4`}>{vi ? 'Về sảnh' : 'Back to the lobby'}</button></div>;
  if (!d) return error ? <p className="text-sm text-rose-800" role="alert">{error}</p> : <Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-400" aria-label={vi ? 'Đang tải' : 'Loading'} />;

  const server = now + offset;
  const me = d.players.find((p) => p.me)!;
  const lock = Math.min(6000, Math.max(0, d.lockUntil - server));
  const answer = async (i: number) => {
    setBusy(true); setError(''); setWrong(null);
    try {
      const r = await api<{ ok: boolean; duel: Duel }>(`/api/duels/${id}/answer`, { body: { index: i, answer: typed[i] ?? '' } });
      take(r.duel);
      if (r.ok) { const mine = r.duel.players.find((p) => p.me)!.solved; const next = r.duel.questions.findIndex((_, k) => !mine.includes(k)); if (next >= 0) setAt(next); }
      else setWrong(i);
    } catch (e) { setError(errText(e, vi)); } finally { setBusy(false); }
  };
  const link = `${window.location.origin}${window.location.pathname}#duel/${d.id}`;
  return (
    <>
      <button type="button" onClick={() => void leave()} className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-blue-700"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{ended || d.status === 'waiting' ? (vi ? 'Về sảnh' : 'Lobby') : vi ? 'Rời trận' : 'Leave'}</button>
      <section className={`${card} mb-5`}>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          {[d.players.find((p) => p.me), d.players.find((p) => !p.me)].map((p, k) => p ? (
            <div key={k} className={`flex min-w-0 flex-col items-center gap-1 text-center ${k ? 'order-3' : ''}`}>
              {p.bot ? <span className="grid h-11 w-11 place-items-center rounded-full bg-slate-200 text-slate-700"><Bot className="h-6 w-6" aria-hidden="true" /></span> : <Avatar name={p.displayName} imageUrl={p.avatarDataUrl || undefined} color={p.avatarColor || undefined} size={44} />}
              <p className="w-full truncate text-sm font-semibold text-slate-950">{p.me ? (vi ? 'Bạn' : 'You') : p.displayName}{p.bot && <span className="font-normal text-slate-500"> ({vi ? 'máy' : 'computer'})</span>}</p>
              <p className="flex gap-1" aria-label={`${p.solved.length}/${d.total}`}>{Array.from({ length: d.total }, (_, i) => <span key={i} className={`h-2.5 w-2.5 rounded-full border sm:w-6 ${i < p.solved.length ? 'border-emerald-600 bg-emerald-600' : 'border-slate-300 bg-white'}`} />)}</p>
            </div>
          ) : <p key={k} className="order-3 text-center text-sm text-slate-500">{vi ? 'Đang chờ…' : 'Waiting…'}</p>)}
          <p className="order-2 font-display text-2xl font-semibold tabular-nums text-slate-950" role="timer">{d.status === 'running' ? clock(d.endsAt! - server) : 'VS'}</p>
        </div>
        <p className="mt-3 text-center text-xs text-slate-500">{SUBJECT[d.subject][vi ? 0 : 1]} · {vi ? 'lớp' : 'grade'} {d.grade} · {d.total} {vi ? 'câu' : 'questions'}</p>
      </section>
      {error && <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800" role="alert">{error}</p>}

      {d.status === 'waiting' && (
        <section className={`${card} text-center`}>
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-blue-600" aria-hidden="true" />
          <p className="mt-3 font-semibold text-slate-950">{d.open ? (vi ? 'Đang tìm người cùng môn, cùng lớp' : 'Looking for someone with the same subject and grade') : vi ? 'Gửi mã hoặc link này cho bạn của bạn' : 'Send this code or link to a friend'}</p>
          <p className="my-2 font-mono text-3xl font-bold tracking-[0.3em] text-blue-800">{d.code}</p>
          <button type="button" onClick={() => { void navigator.clipboard?.writeText(link); setCopied(true); window.setTimeout(() => setCopied(false), 1500); }} className={secondary}>{copied ? <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}{copied ? (vi ? 'Đã chép' : 'Copied') : vi ? 'Chép link mời' : 'Copy invite link'}</button>
          <p className="mt-3 text-xs text-slate-500">{vi ? 'Phòng tự đóng sau 10 phút.' : 'The room closes after 10 minutes.'}</p>
        </section>
      )}
      {d.status === 'countdown' && <section className={`${card} text-center`}><p className="text-sm text-slate-600">{vi ? 'Chuẩn bị, bắt đầu sau' : 'Get ready'}</p><p className="font-display text-6xl font-semibold text-slate-950">{Math.max(1, Math.ceil((d.start! - server) / 1000))}</p></section>}
      {d.status === 'running' && (
        <section className={card}>
          <div className="mb-4 flex flex-wrap gap-2">{d.questions.map((_, i) => { const ok = me.solved.includes(i); return <button key={i} type="button" onClick={() => setAt(i)} aria-pressed={at === i} className={`inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-lg border px-2 text-sm font-semibold ${ok ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-slate-300 bg-white text-slate-800'} ${at === i ? 'ring-2 ring-blue-600' : ''}`}>{i + 1}{ok && <Check className="h-3.5 w-3.5" aria-label={vi ? 'đã giải' : 'solved'} />}</button>; })}</div>
          <MathText text={d.questions[at].q} className="text-base text-slate-950" />
          {me.solved.includes(at) ? <p className="mt-4 text-sm font-semibold text-emerald-700">{vi ? 'Bạn đã giải câu này.' : 'Solved.'}</p> : (
            <form key={at} onSubmit={(e) => { e.preventDefault(); void answer(at); }} className="mt-4">
              <label className="block text-xs text-slate-600">{answerHint(d.questions[at].count, vi)}<input autoFocus value={typed[at] ?? ''} onChange={(e) => setTyped({ ...typed, [at]: e.target.value })} autoComplete="off" className={`${field} mt-1 !text-base`} /></label>
              <div className="mt-3 flex items-center gap-3"><button type="submit" disabled={busy || lock > 0 || !(typed[at] ?? '').trim()} className={primary}>{lock > 0 ? <><Lock className="h-4 w-4" aria-hidden="true" />{Math.ceil(lock / 1000)}s</> : vi ? 'Trả lời' : 'Answer'}</button>{wrong === at && <span className="text-sm font-medium text-rose-700" role="status">{vi ? 'Chưa đúng' : 'Not right'}</span>}</div>
            </form>
          )}
        </section>
      )}
      {d.result && (
        <>
          <section className={`${card} mb-5 text-center`} role="status">
            <p className={`font-display text-3xl font-semibold ${d.result.draw ? 'text-slate-950' : d.result.won ? 'text-emerald-700' : 'text-rose-700'}`}>{d.result.draw ? (vi ? 'Hoà nhau' : 'A draw') : d.result.won ? (vi ? 'Bạn thắng' : 'You won') : `${d.result.winner} ${vi ? 'thắng' : 'won'}`}</p>
            <p className="mt-1 text-sm text-slate-600">{vi ? 'Thời gian trận' : 'Match time'} {clock(d.result.ms)}</p>
            <button type="button" onClick={onLeave} className={`${primary} mt-4`}>{vi ? 'Đấu trận khác' : 'Play again'}</button>
          </section>
          <section className={card}><h2 className="mb-3 font-display text-lg font-semibold text-slate-950">{vi ? 'Lời giải' : 'Solutions'}</h2><ol className="space-y-4">{d.questions.map((q, i) => <li key={i} className="border-t border-slate-100 pt-3 text-sm first:border-0 first:pt-0"><div className="flex gap-2 text-slate-950"><span className="font-semibold">{i + 1}.</span><MathText text={q.q} className="min-w-0 flex-1" /></div><MathText text={`${vi ? 'Đáp án: ' : 'Answer: '}${d.result!.key[i].answer}`} className="mt-1 font-medium text-emerald-800" /><MathText text={d.result!.key[i].solution} className="mt-1 text-slate-700" /></li>)}</ol></section>
        </>
      )}
    </>
  );
};
export default DuelView;
