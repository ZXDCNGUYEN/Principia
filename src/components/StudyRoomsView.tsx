import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Copy, DoorOpen, Eye, FileCode2, Globe2, Lock, LogOut, NotebookPen, Pencil, Pin, Plus, Send, Trash2, Users } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { useAuth } from '../auth/AuthContext';
import { MathText } from './MathText';
import { Avatar } from './Avatar';
import { CODE_PROBLEMS } from '../data/codeProblems';
import { SignInPrompt, errText, timeAgo, useApi, type PubUser } from '../community/shared';

interface RoomSummary { id: string; name: string; topic: string; isPublic: boolean; members: number; online: number; owner: string; joined: boolean; lastActive: string; code?: string }
interface RoomDetail extends RoomSummary { problemId: string; notes: string; notesAt: string; notesBy: string; isOwner: boolean; canModerate: boolean }
interface Member extends PubUser { userId: string; online: boolean; owner: boolean }
interface Msg { id: string; userId: string; text: string; at: string; user: PubUser }

const RoomList: React.FC<{ vi: boolean; onOpen: (id: string) => void }> = ({ vi, onOpen }) => {
  const api = useApi();
  const auth = useAuth();
  const [data, setData] = useState<{ mine: RoomSummary[]; public: RoomSummary[] }>({ mine: [], public: [] });
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const load = useCallback(() => {
    api<typeof data>('/api/rooms').then(setData).catch(() => undefined);
  }, [auth.token]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    load();
    const t = window.setInterval(load, 15_000);
    return () => window.clearInterval(t);
  }, [load]);

  const create = async () => {
    setErr('');
    try {
      const r = await api<{ id: string }>('/api/rooms', { method: 'POST', body: { name, topic, isPublic } });
      onOpen(r.id);
    } catch (e) { setErr(errText(e, vi)); }
  };
  const join = async () => {
    setErr('');
    try {
      const r = await api<{ id: string }>('/api/rooms/join', { method: 'POST', body: { code } });
      onOpen(r.id);
    } catch (e) { setErr(errText(e, vi)); }
  };

  const Card: React.FC<{ r: RoomSummary }> = ({ r }) => (
    <li>
      <button type="button" onClick={() => onOpen(r.id)} className="flex w-full items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-blue-300">
        <span className="min-w-0">
          <span className="flex items-center gap-1.5 font-semibold text-slate-950">
            {r.isPublic ? <Globe2 className="h-4 w-4 text-slate-400" aria-hidden="true" /> : <Lock className="h-4 w-4 text-slate-400" aria-hidden="true" />}{r.name}
          </span>
          {r.topic && <span className="mt-0.5 block truncate text-sm text-slate-600">{r.topic}</span>}
          <span className="mt-1 block text-xs text-slate-500">{vi ? `Chủ phòng: ${r.owner} · ${r.members} thành viên · hoạt động ${timeAgo(r.lastActive, true)}` : `Host: ${r.owner} · ${r.members} members · active ${timeAgo(r.lastActive, false)}`}</span>
        </span>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${r.online ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>{r.online} online</span>
      </button>
    </li>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        {auth.user && (
          <section>
            <h2 className="mb-2 font-semibold text-slate-950">{vi ? 'Phòng của bạn' : 'Your rooms'}</h2>
            {data.mine.length ? <ul className="space-y-2">{data.mine.map((r) => <Card key={r.id} r={r} />)}</ul> : <p className="text-sm text-slate-500">{vi ? 'Bạn chưa vào phòng nào.' : 'No rooms yet.'}</p>}
          </section>
        )}
        <section>
          <h2 className="mb-2 font-semibold text-slate-950">{vi ? 'Phòng công khai' : 'Public rooms'}</h2>
          {data.public.length ? <ul className="space-y-2">{data.public.map((r) => <Card key={r.id} r={r} />)}</ul> : <p className="text-sm text-slate-500">{vi ? 'Chưa có phòng công khai. Hãy tạo phòng đầu tiên!' : 'No public rooms yet.'}</p>}
        </section>
      </div>
      <aside className="space-y-4">
        {!auth.user ? <SignInPrompt vi={vi} text={vi ? 'Đăng nhập để tạo hoặc vào phòng học nhóm.' : 'Sign in to create or join a room.'} /> : (
          <>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="flex items-center gap-2 font-semibold text-slate-950"><Plus className="h-4 w-4" aria-hidden="true" />{vi ? 'Tạo phòng' : 'New room'}</h3>
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder={vi ? 'Tên phòng, ví dụ: Ôn VOI 2027' : 'Room name'} className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              <input value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={200} placeholder={vi ? 'Chủ đề (không bắt buộc)' : 'Topic (optional)'} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              <label className="mt-2 flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />{vi ? 'Công khai (ai cũng vào được)' : 'Public'}</label>
              <button type="button" disabled={name.trim().length < 2} onClick={() => void create()} className="mt-3 w-full rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{vi ? 'Tạo phòng' : 'Create'}</button>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="flex items-center gap-2 font-semibold text-slate-950"><DoorOpen className="h-4 w-4" aria-hidden="true" />{vi ? 'Vào phòng bằng mã' : 'Join with a code'}</h3>
              <div className="mt-3 flex gap-2">
                <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={8} placeholder="ABC123" className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm uppercase" />
                <button type="button" disabled={code.length < 6} onClick={() => void join()} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">{vi ? 'Vào' : 'Join'}</button>
              </div>
            </div>
            {err && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{err}</p>}
          </>
        )}
      </aside>
    </div>
  );
};

const Room: React.FC<{ vi: boolean; id: string; onLeave: () => void; onOpenProblem: (id: string) => void }> = ({ vi, id, onLeave, onOpenProblem }) => {
  const api = useApi();
  const auth = useAuth();
  const L = vi ? 'vi' : 'en';
  const [room, setRoom] = useState<RoomDetail | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const [notes, setNotes] = useState('');
  const [notesBase, setNotesBase] = useState('');
  const [editing, setEditing] = useState(false);
  const [notesSaved, setNotesSaved] = useState(true);
  const [pick, setPick] = useState('');
  const since = useRef('');
  const chatEnd = useRef<HTMLDivElement>(null);
  const editingRef = useRef(false);
  editingRef.current = editing;

  const poll = useCallback(async (full = false) => {
    try {
      const r = await api<{ room: RoomDetail; members: Member[]; messages: Msg[]; now: string }>(`/api/rooms/${id}${!full && since.current ? `?since=${encodeURIComponent(since.current)}` : ''}`);
      setRoom(r.room);
      setMembers(r.members);
      setMessages((prev) => (full || !since.current ? r.messages : [...prev, ...r.messages.filter((m) => !prev.some((p) => p.id === m.id))]).slice(-200));
      if (r.messages.length) since.current = r.messages[r.messages.length - 1].at;
      else if (!since.current) since.current = r.now;
      if (!editingRef.current) { setNotes(r.room.notes); setNotesBase(r.room.notesAt); }
    } catch (e) { setErr(errText(e, vi)); }
  }, [id, auth.token]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    since.current = '';
    void poll(true);
    const t = window.setInterval(() => void poll(), 3000);
    return () => window.clearInterval(t);
  }, [poll]);
  useEffect(() => { chatEnd.current?.scrollIntoView({ block: 'end' }); }, [messages.length]);

  const send = async () => {
    const v = text.trim();
    if (!v) return;
    setText('');
    try { await api(`/api/rooms/${id}/messages`, { method: 'POST', body: { text: v } }); void poll(); } catch (e) { setErr(errText(e, vi)); setText(v); }
  };
  const saveNotes = async () => {
    try {
      const r = await api<{ notesAt: string }>(`/api/rooms/${id}/notes`, { method: 'PUT', body: { notes, baseAt: notesBase } });
      setNotesBase(r.notesAt); setNotesSaved(true); setEditing(false);
    } catch (e) {
      setErr(vi ? 'Ghi chú vừa được người khác sửa. Mình đã tải bản mới; hãy chép phần của bạn vào lại.' : 'Someone else changed the note; reloaded the latest version.');
      setEditing(false); void poll(true);
    }
  };
  const pin = async (problemId: string) => {
    try { await api(`/api/rooms/${id}/problem`, { method: 'PUT', body: { problemId } }); setPick(''); void poll(); } catch (e) { setErr(errText(e, vi)); }
  };
  const leave = async () => {
    const owner = room?.isOwner;
    if (!window.confirm(owner ? (vi ? 'Bạn là chủ phòng. Rời đi sẽ xoá phòng. Tiếp tục?' : 'You host this room; leaving deletes it. Continue?') : vi ? 'Rời phòng?' : 'Leave room?')) return;
    await api(`/api/rooms/${id}`, { method: 'DELETE' }).catch(() => undefined);
    onLeave();
  };
  const delMsg = async (mid: string) => {
    await api(`/api/rooms/${id}?message=${mid}`, { method: 'DELETE' }).catch(() => undefined);
    void poll(true);
  };

  const problem = useMemo(() => CODE_PROBLEMS.find((p) => p.id === room?.problemId), [room?.problemId]);
  if (!room) return <p className="text-sm text-slate-500">{err || '…'}</p>;
  const online = members.filter((m) => m.online);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <button type="button" onClick={onLeave} className="text-sm text-blue-700 hover:underline">← {vi ? 'Tất cả phòng' : 'All rooms'}</button>
          <h2 className="mt-1 text-2xl font-semibold text-slate-950">{room.name}</h2>
          {room.topic && <p className="text-sm text-slate-600">{room.topic}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {room.code && (
            <button type="button" onClick={() => void navigator.clipboard?.writeText(room.code!)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm">
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />{vi ? 'Mã phòng' : 'Code'}: <span className="font-mono font-semibold">{room.code}</span>
            </button>
          )}
          <button type="button" onClick={() => void leave()} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-sm text-rose-700 hover:bg-rose-50">
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />{room.isOwner ? (vi ? 'Đóng phòng' : 'Close room') : vi ? 'Rời phòng' : 'Leave'}
          </button>
        </div>
      </div>
      {err && <p role="alert" className="mb-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700" onClick={() => setErr('')}>{err}</p>}

      <div className="grid gap-5 pb-20 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="flex items-center gap-2 font-semibold text-slate-950"><Pin className="h-4 w-4" aria-hidden="true" />{vi ? 'Bài đang cùng giải' : 'Shared problem'}</h3>
            {problem ? (
              <div className="mt-3">
                <p className="font-semibold text-slate-900">{problem.title[L]} <span className="text-xs font-normal text-slate-500">({problem.difficulty})</span></p>
                <MathText text={problem.statement[L]} className="mt-1 text-sm text-slate-700" />
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => onOpenProblem(problem.id)} className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"><FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />{vi ? 'Mở để nộp code' : 'Open to submit'}</button>
                  <button type="button" onClick={() => void pin('')} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600">{vi ? 'Bỏ ghim' : 'Unpin'}</button>
                </div>
              </div>
            ) : <p className="mt-2 text-sm text-slate-500">{vi ? 'Chưa ghim bài nào. Chọn một bài code để cả nhóm cùng giải.' : 'No problem pinned yet.'}</p>}
            <div className="mt-3 flex gap-2">
              <select value={pick} onChange={(e) => setPick(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-slate-200 px-2 py-1.5 text-sm">
                <option value="">{vi ? '— Chọn bài code —' : '— Pick a problem —'}</option>
                {CODE_PROBLEMS.map((p) => <option key={p.id} value={p.id}>{p.title[L]} · {p.difficulty}</option>)}
              </select>
              <button type="button" disabled={!pick} onClick={() => void pin(pick)} className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50">{vi ? 'Ghim' : 'Pin'}</button>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-semibold text-slate-950"><NotebookPen className="h-4 w-4" aria-hidden="true" />{vi ? 'Ghi chú chung' : 'Shared notes'}</h3>
              {!editing ? (
                <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs"><Pencil className="h-3.5 w-3.5" aria-hidden="true" />{vi ? 'Sửa' : 'Edit'}</button>
              ) : (
                <div className="flex gap-2">
                  <button type="button" onClick={() => { setEditing(false); void poll(true); }} className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs">{vi ? 'Huỷ' : 'Cancel'}</button>
                  <button type="button" onClick={() => void saveNotes()} className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white">{vi ? 'Lưu' : 'Save'}</button>
                </div>
              )}
            </div>
            {editing ? (
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <textarea value={notes} onChange={(e) => { setNotes(e.target.value); setNotesSaved(false); }} rows={12} placeholder={vi ? 'Viết ý tưởng, công thức $a^2+b^2$, code…' : 'Ideas, $math$, code…'} className="w-full rounded-xl border border-slate-200 p-3 font-mono text-sm" />
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3"><p className="mb-1 flex items-center gap-1 text-xs text-slate-500"><Eye className="h-3.5 w-3.5" aria-hidden="true" />{vi ? 'Xem trước' : 'Preview'}</p><MathText text={notes || '…'} className="text-sm text-slate-800" /></div>
              </div>
            ) : (
              <div className="mt-3 min-h-[80px] rounded-xl bg-slate-50 p-3">
                {room.notes ? <MathText text={room.notes} className="text-sm text-slate-800" /> : <p className="text-sm text-slate-400">{vi ? 'Chưa có ghi chú.' : 'Empty.'}</p>}
                {room.notesBy && <p className="mt-2 text-[11px] text-slate-400">{vi ? `Sửa lần cuối bởi ${room.notesBy}, ${timeAgo(room.notesAt, true)}` : `Last edited by ${room.notesBy}, ${timeAgo(room.notesAt, false)}`}{!notesSaved ? ' ·' : ''}</p>}
              </div>
            )}
          </section>
        </div>

        <aside className="flex h-[640px] flex-col rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500"><Users className="h-3.5 w-3.5" aria-hidden="true" />{vi ? `${online.length} đang online / ${members.length} thành viên` : `${online.length} online / ${members.length}`}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {members.slice(0, 18).map((m) => (
                <span key={m.userId} title={m.displayName} className={`relative ${m.online ? '' : 'opacity-40'}`}>
                  <Avatar name={m.displayName} imageUrl={m.avatarDataUrl || undefined} color={m.avatarColor || undefined} size={26} />
                  {m.online && <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />}
                </span>
              ))}
            </div>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-3">
            {messages.map((m) => (
              <div key={m.id} className="group flex gap-2">
                <Avatar name={m.user.displayName} imageUrl={m.user.avatarDataUrl || undefined} color={m.user.avatarColor || undefined} size={26} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-500"><span className="font-semibold text-slate-800">{m.user.displayName}</span> · {timeAgo(m.at, vi)}
                    {(m.userId === auth.user?.id || room.canModerate) && (
                      <button type="button" onClick={() => void delMsg(m.id)} aria-label={vi ? 'Xoá tin' : 'Delete'} className="ml-1 hidden align-middle text-slate-400 hover:text-rose-600 group-hover:inline"><Trash2 className="h-3 w-3" /></button>
                    )}
                  </p>
                  <MathText text={m.text} className="text-sm text-slate-800" />
                </div>
              </div>
            ))}
            {!messages.length && <p className="text-center text-sm text-slate-400">{vi ? 'Hãy chào cả nhóm!' : 'Say hi!'}</p>}
            <div ref={chatEnd} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); void send(); }} className="flex gap-2 border-t border-slate-100 p-3">
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder={vi ? 'Nhắn cho nhóm… (hỗ trợ $math$)' : 'Message… ($math$ ok)'} className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <button type="submit" aria-label={vi ? 'Gửi' : 'Send'} className="rounded-lg bg-blue-600 px-3 text-white hover:bg-blue-700"><Send className="h-4 w-4" /></button>
          </form>
        </aside>
      </div>
    </div>
  );
};

export const StudyRoomsView: React.FC<{ roomId: string | null; onOpen: (id: string | null) => void; onOpenProblem: (id: string) => void }> = ({ roomId, onOpen, onOpenProblem }) => {
  const { lang } = useI18n();
  const auth = useAuth();
  const vi = lang === 'vi';
  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6">
      {!roomId && (
        <div className="mb-6">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950">{vi ? 'Phòng học nhóm' : 'Study rooms'}</h1>
          <p className="mt-1 text-sm text-slate-600">{vi ? 'Rủ bạn bè vào cùng một phòng: ghim một bài để cùng giải, trò chuyện, và viết ghi chú chung có công thức toán.' : 'Study together: pin a problem, chat, and share notes with math.'}</p>
        </div>
      )}
      {roomId ? (auth.user ? <Room vi={vi} id={roomId} onLeave={() => onOpen(null)} onOpenProblem={onOpenProblem} /> : <SignInPrompt vi={vi} />) : <RoomList vi={vi} onOpen={(id) => onOpen(id)} />}
    </div>
  );
};

export default StudyRoomsView;
