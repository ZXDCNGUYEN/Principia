import React, { useEffect, useState } from 'react';
import { Plus, Users } from 'lucide-react';
import { errText, useApi } from '../community/shared';
import { useAuth } from '../auth/AuthContext';

const ERR_VI: Record<string, string> = {
  not_teacher: 'Chỉ giáo viên của lớp mới tạo được kỳ thi cho lớp.', too_many: 'Bạn đang có 3 kỳ thi chưa kết thúc.', bad_start: 'Giờ bắt đầu không hợp lệ.',
  no_problems: 'Không tìm thấy bài nào hợp điều kiện, thử nới rộng rating hoặc bỏ chủ đề.', already_in_team: 'Bạn đã ở trong một đội.', bad_name: 'Cần tên đội.',
  unknown_user: 'Không tìm thấy tên người dùng', member_taken: 'Người này đã ở đội khác:', not_in_class: 'Người này không thuộc lớp:', closed: 'Kỳ thi đã kết thúc.',
};
const errVi = (e: unknown, vi: boolean) => {
  const o = e as { code?: string; body?: { username?: string } };
  return vi && o.code && ERR_VI[o.code] ? `${ERR_VI[o.code]}${o.body?.username ? ` ${o.body.username}` : ''}` : errText(e, vi);
};

/** Form: teacher contest for a class, or an open (team) contest. */
export const CustomContestForm: React.FC<{ vi: boolean; onCreated: (id: string) => void }> = ({ vi, onCreated }) => {
  const api = useApi();
  const auth = useAuth();
  const [classes, setClasses] = useState<Array<{ id: string; name: string }>>([]);
  const soon = new Date(Date.now() + 15 * 60_000);
  soon.setSeconds(0, 0);
  const local = new Date(soon.getTime() - soon.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
  const [f, setF] = useState({ title: '', subject: 'cs', start: local, durationMin: 120, count: 5, minRating: 800, maxRating: 2000, tag: '', classId: '', team: false });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!auth.user) return;
    api<{ classes: Array<{ id: string; name: string; isTeacher: boolean }> }>('/api/classes').then((r) => setClasses(r.classes.filter((c) => c.isTeacher))).catch(() => undefined);
  }, [api, auth.user]);
  if (!auth.user) return null;
  const create = async () => {
    setBusy(true); setMsg('');
    try {
      const r = await api<{ id: string; count: number }>('/api/quiz-contests/custom', { method: 'POST', body: { ...f, start: new Date(f.start).toISOString() } });
      onCreated(r.id);
    } catch (e) { setMsg(errVi(e, vi)); }
    setBusy(false);
  };
  const inp = 'w-full rounded-lg border border-slate-200 px-3 py-2 text-sm';
  return (
    <details className="mb-4 rounded-2xl border border-blue-200 bg-blue-50/40 p-4">
      <summary className="flex cursor-pointer items-center gap-2 font-semibold text-slate-900"><Plus className="h-4 w-4" />{vi ? 'Tự tổ chức kỳ thi (cho lớp của bạn, hoặc thi đồng đội kiểu ICPC)' : 'Host a contest (class or ICPC-style team)'}</summary>
      <p className="mt-2 text-xs text-slate-600">{vi ? 'Kỳ thi tự tổ chức không tính rating. Giáo viên chọn lớp thì chỉ học sinh trong lớp thấy và vào thi được.' : 'Unrated. A class contest is visible to that class only.'}</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <input className={inp} placeholder={vi ? 'Tên kỳ thi' : 'Title'} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <select className={inp} value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })}>
          <option value="cs">{vi ? 'Tin học (nộp code)' : 'CS (code)'}</option><option value="math">{vi ? 'Toán (đáp số)' : 'Math'}</option>
          <option value="physics">{vi ? 'Vật lý (đáp số)' : 'Physics'}</option><option value="chemistry">{vi ? 'Hóa học (đáp số)' : 'Chemistry'}</option>
        </select>
        <label className="text-xs text-slate-600">{vi ? 'Bắt đầu' : 'Start'}<input type="datetime-local" className={inp} value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} /></label>
        <label className="text-xs text-slate-600">{vi ? 'Thời gian (phút)' : 'Minutes'}<input type="number" min={15} max={300} className={inp} value={f.durationMin} onChange={(e) => setF({ ...f, durationMin: Number(e.target.value) })} /></label>
        <label className="text-xs text-slate-600">{vi ? 'Số bài' : 'Problems'}<input type="number" min={1} max={12} className={inp} value={f.count} onChange={(e) => setF({ ...f, count: Number(e.target.value) })} /></label>
        <label className="text-xs text-slate-600">{vi ? 'Rating từ' : 'Rating from'}<input type="number" step={100} className={inp} value={f.minRating} onChange={(e) => setF({ ...f, minRating: Number(e.target.value) })} /></label>
        <label className="text-xs text-slate-600">{vi ? 'đến' : 'to'}<input type="number" step={100} className={inp} value={f.maxRating} onChange={(e) => setF({ ...f, maxRating: Number(e.target.value) })} /></label>
        <label className="text-xs text-slate-600">{vi ? 'Chủ đề (tuỳ chọn), vd: dp, graph' : 'Topic (optional)'}<input className={inp} value={f.tag} onChange={(e) => setF({ ...f, tag: e.target.value })} /></label>
        {classes.length > 0 && (
          <label className="text-xs text-slate-600">{vi ? 'Dành cho lớp' : 'Class'}
            <select className={inp} value={f.classId} onChange={(e) => setF({ ...f, classId: e.target.value })}>
              <option value="">{vi ? 'Mở cho mọi người' : 'Open to everyone'}</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
        )}
        <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={f.team} onChange={(e) => setF({ ...f, team: e.target.checked })} />{vi ? 'Thi đồng đội (tối đa 3 người/đội)' : 'Team contest (≤3)'}</label>
      </div>
      {msg && <p className="mt-2 text-sm text-rose-700">{msg}</p>}
      <button type="button" disabled={busy} onClick={() => void create()} className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{vi ? 'Tạo kỳ thi' : 'Create'}</button>
    </details>
  );
};

/** Team registration panel of a team contest. */
export const TeamPanel: React.FC<{ vi: boolean; contestId: string; myTeam: { id: string; name: string; members: string[] } | null; ended: boolean; onChanged: () => void }> = ({ vi, contestId, myTeam, ended, onChanged }) => {
  const api = useApi();
  const auth = useAuth();
  const [name, setName] = useState('');
  const [m1, setM1] = useState('');
  const [m2, setM2] = useState('');
  const [msg, setMsg] = useState('');
  const go = async (body: Record<string, unknown>) => {
    setMsg('');
    try { await api(`/api/quiz-contests/${contestId}/team`, { method: 'POST', body }); onChanged(); } catch (e) { setMsg(errVi(e, vi)); }
  };
  return (
    <div className="mb-4 rounded-2xl border border-violet-200 bg-violet-50/50 p-4 text-sm">
      <p className="flex items-center gap-2 font-semibold text-violet-900"><Users className="h-4 w-4" />{vi ? 'Thi đồng đội kiểu ICPC: cả đội chung một bảng điểm, ai trong đội nộp cũng được tính.' : 'ICPC-style team contest.'}</p>
      {myTeam ? (
        <p className="mt-2">{vi ? 'Đội của bạn' : 'Your team'}: <b>{myTeam.name}</b> ({myTeam.members.join(', ')})
          {!ended && <button type="button" className="ml-3 text-xs text-rose-700 hover:underline" onClick={() => void go({ leave: true })}>{vi ? 'Rời đội (khi đội chưa nộp bài)' : 'Leave'}</button>}</p>
      ) : !auth.user ? <p className="mt-2">{vi ? 'Đăng nhập để lập đội.' : 'Sign in to register a team.'}</p> : ended ? null : (
        <div className="mt-2 grid gap-2 sm:grid-cols-4">
          <input className="rounded-lg border border-slate-200 px-3 py-2" placeholder={vi ? 'Tên đội' : 'Team name'} value={name} onChange={(e) => setName(e.target.value)} />
          <input className="rounded-lg border border-slate-200 px-3 py-2" placeholder={vi ? 'Tên đăng nhập bạn 2' : 'Teammate 2'} value={m1} onChange={(e) => setM1(e.target.value)} />
          <input className="rounded-lg border border-slate-200 px-3 py-2" placeholder={vi ? 'Tên đăng nhập bạn 3' : 'Teammate 3'} value={m2} onChange={(e) => setM2(e.target.value)} />
          <button type="button" className="rounded-lg bg-violet-600 px-3 py-2 font-semibold text-white" onClick={() => void go({ name, members: [m1, m2] })}>{vi ? 'Lập đội' : 'Register'}</button>
        </div>
      )}
      {msg && <p className="mt-2 text-rose-700">{msg}</p>}
    </div>
  );
};
