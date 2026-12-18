import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Code2, ListTodo, Sparkles } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { findLecture, type LectureSubject } from '../data/lectures';
import { CODE_PROBLEMS } from '../data/codeProblems';
import { errText, useApi } from '../community/shared';

interface Plan { summary: string; subject: string; createdAt: string; weeks: Array<{ title: string; goal: string; lectures: string[]; problems: string[]; tasks: string[] }> }
const KEY = 'principia_ai_roadmap_v1';
const DONE_KEY = 'principia_ai_roadmap_done_v1';

export const AiRoadmapPanel: React.FC<{ vi: boolean; onOpenLecture: (s: LectureSubject, id: string) => void; onOpenPractice: (id: string) => void }> = ({ vi, onOpenLecture, onOpenPractice }) => {
  const auth = useAuth();
  const api = useApi();
  const [plan, setPlan] = useState<Plan | null>(() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } });
  const [done, setDone] = useState<Record<string, true>>(() => { try { return JSON.parse(localStorage.getItem(DONE_KEY) || '{}'); } catch { return {}; } });
  const [open, setOpen] = useState(!plan);
  const [goal, setGoal] = useState('');
  const [subject, setSubject] = useState('cs');
  const [level, setLevel] = useState('beginner');
  const [hours, setHours] = useState(6);
  const [weeks, setWeeks] = useState(6);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const make = async () => {
    setBusy(true); setErr('');
    try {
      const r = await api<Plan>('/api/ai/roadmap', { method: 'POST', body: { goal, subject, level, hoursPerWeek: hours, weeks } });
      setPlan(r); setOpen(false); setDone({});
      localStorage.setItem(KEY, JSON.stringify(r)); localStorage.setItem(DONE_KEY, '{}');
    } catch (e) { setErr(errText(e, vi)); } finally { setBusy(false); }
  };
  const toggle = (k: string) => {
    const next = { ...done };
    if (next[k]) delete next[k]; else next[k] = true;
    setDone(next); localStorage.setItem(DONE_KEY, JSON.stringify(next));
  };
  const total = plan ? plan.weeks.reduce((n, w) => n + w.lectures.length + w.problems.length + w.tasks.length, 0) : 0;
  const finished = Object.keys(done).length;
  const chip = (on: boolean) => `rounded-full border px-3 py-1 text-xs font-medium ${on ? 'border-violet-400 bg-violet-50 text-violet-800' : 'border-slate-200 bg-white text-slate-600'}`;

  return (
    <section className="mb-8 rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-blue-50 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-950"><Sparkles className="h-5 w-5 text-violet-600" aria-hidden="true" />{vi ? 'Lộ trình cá nhân do AI gợi ý' : 'Your AI study plan'}</h2>
          <p className="text-sm text-slate-600">{vi ? 'AI đọc tiến độ của bạn rồi chia việc theo từng tuần, chỉ chọn bài giảng và bài code có trên Principia.' : 'AI reads your progress and plans each week using Principia lectures and problems.'}</p>
        </div>
        {plan && <button type="button" onClick={() => setOpen(!open)} className="inline-flex items-center gap-1 rounded-lg border border-violet-200 bg-white px-3 py-1.5 text-sm text-violet-800">{open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}{vi ? 'Tạo lộ trình mới' : 'New plan'}</button>}
      </div>

      {open && (
        !auth.user ? <p className="mt-4 text-sm text-slate-600">{vi ? 'Đăng nhập để AI lập lộ trình theo tiến độ của bạn.' : 'Sign in to get a plan.'}</p> : (
          <div className="mt-4 space-y-3">
            <textarea value={goal} onChange={(e) => setGoal(e.target.value)} rows={2} maxLength={400} placeholder={vi ? 'Mục tiêu của bạn, ví dụ: đạt giải HSG tỉnh Tin lớp 11 vào tháng 3; hoặc nắm chắc hàm số lớp 12…' : 'Your goal…'} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm" />
            <div className="flex flex-wrap gap-1.5">
              {([['cs', 'Tin học', 'Informatics'], ['math', 'Toán', 'Math'], ['physics', 'Vật lý', 'Physics'], ['chemistry', 'Hóa học', 'Chemistry'], ['ai', 'AI', 'AI']] as const).map(([v, a, b]) => <button key={v} type="button" className={chip(subject === v)} onClick={() => setSubject(v)}>{vi ? a : b}</button>)}
              <span className="mx-1 w-px bg-slate-200" />
              {([['beginner', 'Mới bắt đầu', 'Beginner'], ['intermediate', 'Trung bình', 'Intermediate'], ['advanced', 'Nâng cao', 'Advanced']] as const).map(([v, a, b]) => <button key={v} type="button" className={chip(level === v)} onClick={() => setLevel(v)}>{vi ? a : b}</button>)}
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-700">
              <label>{vi ? 'Giờ/tuần' : 'Hours/week'} <input type="number" min={1} max={40} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="ml-1 w-16 rounded-lg border border-slate-200 px-2 py-1" /></label>
              <label>{vi ? 'Số tuần' : 'Weeks'} <input type="number" min={2} max={12} value={weeks} onChange={(e) => setWeeks(Number(e.target.value))} className="ml-1 w-16 rounded-lg border border-slate-200 px-2 py-1" /></label>
              <button type="button" disabled={busy} onClick={() => void make()} className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 font-semibold text-white hover:bg-violet-700 disabled:opacity-50">
                <Sparkles className="h-4 w-4" aria-hidden="true" />{busy ? (vi ? 'AI đang lập lộ trình…' : 'Planning…') : vi ? 'Lập lộ trình' : 'Make plan'}
              </button>
            </div>
            {err && <p role="alert" className="text-sm text-rose-700">{err}</p>}
          </div>
        )
      )}

      {plan && !open && (
        <div className="mt-4">
          {plan.summary && <p className="rounded-xl bg-white/70 p-3 text-sm text-slate-700">{plan.summary}</p>}
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-violet-100"><div className="h-full bg-violet-500" style={{ width: `${total ? (100 * finished) / total : 0}%` }} /></div>
          <p className="mt-1 text-xs text-slate-500">{vi ? `Đã xong ${finished}/${total} việc` : `${finished}/${total} done`}</p>
          <ol className="mt-4 grid gap-3 md:grid-cols-2">
            {plan.weeks.map((w, i) => (
              <li key={i} className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-violet-700">{vi ? `Tuần ${i + 1}` : `Week ${i + 1}`}</p>
                <p className="font-semibold text-slate-950">{w.title}</p>
                {w.goal && <p className="mt-0.5 text-sm text-slate-600">{w.goal}</p>}
                <ul className="mt-2 space-y-1 text-sm">
                  {w.lectures.map((id) => {
                    const l = findLecture(id); if (!l) return null;
                    const k = `${i}:l:${id}`;
                    return <li key={k} className="flex items-center gap-2"><input type="checkbox" checked={!!done[k]} onChange={() => toggle(k)} aria-label={vi ? 'Đã xong' : 'Done'} /><BookOpen className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" /><button type="button" onClick={() => onOpenLecture(l.subject, l.id)} className={`text-left hover:text-blue-700 ${done[k] ? 'text-slate-400 line-through' : ''}`}>{vi ? l.title.vi : l.title.en}</button></li>;
                  })}
                  {w.problems.map((id) => {
                    const p = CODE_PROBLEMS.find((x) => x.id === id); if (!p) return null;
                    const k = `${i}:p:${id}`;
                    return <li key={k} className="flex items-center gap-2"><input type="checkbox" checked={!!done[k]} onChange={() => toggle(k)} aria-label={vi ? 'Đã xong' : 'Done'} /><Code2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /><button type="button" onClick={() => onOpenPractice(p.id)} className={`text-left hover:text-blue-700 ${done[k] ? 'text-slate-400 line-through' : ''}`}>{vi ? p.title.vi : p.title.en}</button></li>;
                  })}
                  {w.tasks.map((t, j) => {
                    const k = `${i}:t:${j}`;
                    return <li key={k} className="flex items-center gap-2"><input type="checkbox" checked={!!done[k]} onChange={() => toggle(k)} aria-label={vi ? 'Đã xong' : 'Done'} /><ListTodo className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" /><span className={done[k] ? 'text-slate-400 line-through' : 'text-slate-700'}>{t}</span></li>;
                  })}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
};
