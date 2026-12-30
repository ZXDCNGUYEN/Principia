import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Circle, Copy, GraduationCap, LogIn, Plus, Trash2, Users } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { useAuth } from '../auth/AuthContext';
import { CODE_PROBLEMS } from '../data/codeProblems';
import { LECTURES } from '../data/lectures';
import { errText, SignInPrompt, useApi, UserChip, type PubUser } from '../community/shared';
import { ClassGaps } from './gaps/ClassGaps';

interface Assignment { id: string; title: string; kind: 'problem' | 'lecture' | 'exercise'; refId: string; due?: string }
interface ClassDetail {
  id: string; name: string; description: string; teacher: PubUser; isTeacher: boolean; code?: string; studentCount: number;
  assignments: Assignment[]; myDone: boolean[]; students?: Array<PubUser & { done: boolean[]; points: number; streak: number }>;
}
const LECTURE_VIEW: Record<string, string> = { cs: 'lectures-cs', math: 'lectures-math', physics: 'lectures-physics', chemistry: 'lectures-chem', ai: 'lectures-ai' };

export const ClassesView: React.FC<{ classId?: string; onOpen: (id?: string) => void; onGo: (view: string, sub?: string) => void; onOpenProfile: (u: string) => void }> = ({ classId, onOpen, onGo, onOpenProfile }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const auth = useAuth();
  const api = useApi();
  const [classes, setClasses] = useState<Array<{ id: string; name: string; teacher: PubUser; isTeacher: boolean; studentCount: number; assignments: number }>>([]);
  const [detail, setDetail] = useState<ClassDetail | null>(null);
  const [error, setError] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [kind, setKind] = useState<Assignment['kind']>('problem');
  const [refId, setRefId] = useState('');
  const [due, setDue] = useState('');
  const [exercises, setExercises] = useState<Array<{ id: string; title: string; subject: string; grade?: number }>>([]);
  const [copied, setCopied] = useState(false);

  const loadList = useCallback(() => { if (auth.user) api<{ classes: typeof classes }>('/api/classes').then((r) => setClasses(r.classes)).catch(() => undefined); }, [auth.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const loadDetail = useCallback(() => { if (classId && auth.user) api<{ class: ClassDetail }>(`/api/classes/${classId}`).then((r) => setDetail(r.class)).catch((e) => setError(errText(e, vi))); }, [classId, auth.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!classId) loadList(); }, [classId, loadList]);
  useEffect(() => { setDetail(null); setError(''); loadDetail(); }, [loadDetail]);
  useEffect(() => { if (detail?.isTeacher && kind === 'exercise' && !exercises.length) api<{ items: typeof exercises }>('/api/exercise/bank').then((r) => setExercises(r.items)).catch(() => undefined); }, [detail?.isTeacher, kind]); // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (fn: () => Promise<unknown>, after?: () => void) => { setError(''); try { await fn(); after?.(); } catch (e) { setError(errText(e, vi)); } };

  const options = useMemo(() => kind === 'problem'
    ? CODE_PROBLEMS.map((p) => ({ id: p.id, label: `${vi ? p.title.vi : p.title.en} (${p.difficulty})` }))
    : kind === 'lecture' ? LECTURES.map((l) => ({ id: l.id, label: `[${l.subject}] ${vi ? l.title.vi : l.title.en}` }))
    : exercises.map((e) => ({ id: e.id, label: `[${e.subject}${e.grade ? ' ' + e.grade : ''}] ${e.title}` })), [kind, vi, exercises]);

  const openAssignment = (a: Assignment) => {
    if (a.kind === 'problem') onGo('practice', a.refId);
    else if (a.kind === 'lecture') { const l = LECTURES.find((x) => x.id === a.refId); onGo(LECTURE_VIEW[l?.subject ?? 'cs'], a.refId); }
    else onGo('exercises');
  };
  const kindLabel = (k: Assignment['kind']) => ({ problem: vi ? 'Bài code' : 'Code', lecture: vi ? 'Bài giảng' : 'Lecture', exercise: vi ? 'Bài tập AI chấm' : 'Exercise' })[k];

  if (!auth.user) return <div className="mx-auto max-w-3xl px-4 py-10"><SignInPrompt vi={vi} text={vi ? 'Đăng nhập để tạo lớp (giáo viên) hoặc vào lớp bằng mã (học sinh).' : 'Sign in to create or join a class.'} /></div>;

  if (classId) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <button type="button" onClick={() => onOpen()} className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-blue-700"><ArrowLeft className="h-4 w-4" />{vi ? 'Lớp của tôi' : 'My classes'}</button>
        {error && <p className="mb-3 text-sm text-rose-600" role="alert">{error}</p>}
        {detail && (
          <>
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div>
                <h1 className="font-display text-2xl font-semibold text-slate-950">{detail.name}</h1>
                {detail.description && <p className="mt-1 text-sm text-slate-600">{detail.description}</p>}
                <div className="mt-2 flex items-center gap-3 text-sm text-slate-600"><span>{vi ? 'Giáo viên:' : 'Teacher:'}</span><UserChip u={detail.teacher} onOpen={onOpenProfile} /><span>· {detail.studentCount} {vi ? 'học sinh' : 'students'}</span></div>
              </div>
              {detail.isTeacher && detail.code && (
                <div className="rounded-xl bg-blue-50 p-3 text-center">
                  <p className="text-xs text-blue-800">{vi ? 'Mã vào lớp' : 'Join code'}</p>
                  <p className="font-mono text-2xl font-bold tracking-widest text-blue-900">{detail.code}</p>
                  <button type="button" onClick={() => { void navigator.clipboard?.writeText(detail.code!); setCopied(true); window.setTimeout(() => setCopied(false), 1500); }} className="mt-1 inline-flex items-center gap-1 text-xs text-blue-700"><Copy className="h-3 w-3" />{copied ? (vi ? 'Đã chép' : 'Copied') : vi ? 'Chép mã' : 'Copy'}</button>
                </div>
              )}
            </div>

            {detail.isTeacher && (
              <form onSubmit={(e) => { e.preventDefault(); const label = options.find((o) => o.id === refId)?.label ?? refId; void act(() => api(`/api/classes/${detail.id}/assignments`, { body: { kind, refId, title: label.replace(/^\[[^\]]+\]\s*/, ''), due: due ? new Date(due).toISOString() : undefined } }), () => { setRefId(''); loadDetail(); }); }}
                className="mb-6 grid gap-3 rounded-2xl border border-blue-200 bg-white p-4 sm:grid-cols-[auto_1fr_auto_auto]">
                <select value={kind} onChange={(e) => { setKind(e.target.value as Assignment['kind']); setRefId(''); }} className="rounded-xl border border-slate-300 px-3 py-2 text-sm"><option value="problem">{kindLabel('problem')}</option><option value="lecture">{kindLabel('lecture')}</option><option value="exercise">{kindLabel('exercise')}</option></select>
                <select value={refId} onChange={(e) => setRefId(e.target.value)} required className="min-w-0 rounded-xl border border-slate-300 px-3 py-2 text-sm"><option value="">{vi ? '— Chọn bài để giao —' : '— Pick an item —'}</option>{options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>
                <input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} title={vi ? 'Hạn nộp (không bắt buộc)' : 'Due (optional)'} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"><Plus className="h-4 w-4" />{vi ? 'Giao bài' : 'Assign'}</button>
              </form>
            )}

            {detail.isTeacher ? (
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr><th className="sticky left-0 bg-slate-50 px-3 py-2 text-left">{vi ? 'Học sinh' : 'Student'}</th><th className="px-3 py-2">{vi ? 'Hoàn thành' : 'Done'}</th><th className="px-3 py-2">{vi ? 'Điểm' : 'Points'}</th>
                      {detail.assignments.map((a, i) => (
                        <th key={a.id} className="max-w-[140px] px-2 py-2 font-medium" title={a.title}>
                          <button type="button" onClick={() => openAssignment(a)} className="block truncate hover:text-blue-700">{i + 1}. {a.title}</button>
                          <button type="button" onClick={() => void act(() => api(`/api/classes/${detail.id}?assignment=${a.id}`, { method: 'DELETE' }), loadDetail)} className="text-rose-500 hover:text-rose-700" aria-label={vi ? 'Xoá bài' : 'Remove'}><Trash2 className="mx-auto h-3 w-3" /></button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {detail.students!.length === 0 && <tr><td colSpan={3 + detail.assignments.length} className="px-3 py-6 text-center text-slate-500">{vi ? `Chưa có học sinh. Gửi mã ${detail.code} để học sinh vào lớp.` : `No students yet. Share code ${detail.code}.`}</td></tr>}
                    {detail.students!.map((s) => (
                      <tr key={s.username} className="border-t border-slate-100">
                        <td className="sticky left-0 bg-white px-3 py-2"><UserChip u={s} onOpen={onOpenProfile} size={20} /></td>
                        <td className="px-3 py-2 text-center font-semibold">{s.done.filter(Boolean).length}/{detail.assignments.length}</td>
                        <td className="px-3 py-2 text-center text-slate-600">{s.points}</td>
                        {s.done.map((d, i) => <td key={i} className="px-2 py-2 text-center">{d ? <CheckCircle2 className="mx-auto h-4 w-4 text-emerald-600" /> : <Circle className="mx-auto h-4 w-4 text-slate-300" />}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <ul className="space-y-2">
                {detail.assignments.length === 0 && <li className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">{vi ? 'Giáo viên chưa giao bài nào.' : 'No assignments yet.'}</li>}
                {detail.assignments.map((a, i) => (
                  <li key={a.id}>
                    <button type="button" onClick={() => openAssignment(a)} className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-blue-400">
                      {detail.myDone[i] ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" /> : <Circle className="h-5 w-5 shrink-0 text-slate-300" />}
                      <span className="min-w-0 flex-1"><span className="block font-medium text-slate-950">{a.title}</span><span className="text-xs text-slate-500">{kindLabel(a.kind)}{a.due ? ` · ${vi ? 'hạn' : 'due'} ${new Date(a.due).toLocaleString(vi ? 'vi-VN' : 'en-GB')}` : ''}</span></span>
                    </button>
                  </li>
                ))}
                <li><button type="button" onClick={() => void act(() => api(`/api/classes/${detail.id}`, { method: 'DELETE' }), () => onOpen())} className="text-xs text-slate-500 hover:text-rose-600">{vi ? 'Rời lớp' : 'Leave class'}</button></li>
              </ul>
            )}
            <ClassGaps classId={detail.id} isTeacher={detail.isTeacher} onOpenTest={(id) => onGo('gaps', `test-${id}`)} />
            {detail.isTeacher && <button type="button" onClick={() => { if (window.confirm(vi ? 'Xoá lớp này?' : 'Delete this class?')) void act(() => api(`/api/classes/${detail.id}`, { method: 'DELETE' }), () => onOpen()); }} className="mt-6 text-xs text-slate-500 hover:text-rose-600">{vi ? 'Xoá lớp' : 'Delete class'}</button>}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="flex items-center gap-3 font-display text-3xl font-semibold tracking-tight text-slate-950"><GraduationCap className="h-7 w-7 text-blue-600" aria-hidden="true" />{vi ? 'Lớp học' : 'Classes'}</h1>
      <p className="mb-6 mt-1 text-sm text-slate-600">{vi ? 'Giáo viên tạo lớp, giao bài code, bài giảng hoặc bài tập AI chấm, rồi theo dõi tiến độ từng học sinh. Học sinh vào lớp bằng mã 6 ký tự.' : 'Teachers create a class, assign work and follow each student. Students join with a 6-character code.'}</p>
      {error && <p className="mb-3 text-sm text-rose-600" role="alert">{error}</p>}
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <form onSubmit={(e) => { e.preventDefault(); void act(() => api<{ id: string }>('/api/classes/join', { body: { code } }).then((r) => onOpen(r.id))); }} className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-950"><LogIn className="h-4 w-4" />{vi ? 'Vào lớp (học sinh)' : 'Join (student)'}</h2>
          <div className="flex gap-2"><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={8} placeholder={vi ? 'Mã lớp, ví dụ K7Q2XA' : 'Code'} className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 font-mono uppercase tracking-widest" /><button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">{vi ? 'Vào' : 'Join'}</button></div>
        </form>
        <form onSubmit={(e) => { e.preventDefault(); void act(() => api<{ id: string }>('/api/classes', { body: { name, description: desc } }).then((r) => onOpen(r.id))); }} className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-950"><Plus className="h-4 w-4" />{vi ? 'Tạo lớp (giáo viên)' : 'Create (teacher)'}</h2>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder={vi ? 'Tên lớp, ví dụ 11 Tin – Đội tuyển' : 'Class name'} className="mb-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <div className="flex gap-2"><input value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={500} placeholder={vi ? 'Mô tả (không bắt buộc)' : 'Description'} className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm" /><button type="submit" disabled={name.trim().length < 2} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{vi ? 'Tạo' : 'Create'}</button></div>
        </form>
      </div>
      <h2 className="mb-2 text-sm font-semibold text-slate-950">{vi ? 'Lớp của tôi' : 'My classes'}</h2>
      {classes.length === 0 ? <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">{vi ? 'Bạn chưa ở lớp nào.' : 'No classes yet.'}</p> : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {classes.map((c) => (
            <li key={c.id}><button type="button" onClick={() => onOpen(c.id)} className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-blue-400">
              <p className="flex items-center justify-between font-semibold text-slate-950">{c.name}{c.isTeacher && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-800">{vi ? 'Giáo viên' : 'Teacher'}</span>}</p>
              <p className="mt-1 flex items-center gap-3 text-xs text-slate-500"><Users className="h-3.5 w-3.5" />{c.studentCount} · {c.assignments} {vi ? 'bài được giao' : 'assignments'} · {c.teacher.displayName}</p>
            </button></li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ClassesView;
