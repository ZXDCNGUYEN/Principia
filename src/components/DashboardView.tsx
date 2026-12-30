import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SearchCheck, NotebookPen, CalendarCheck,
  BookOpen, Brain, CalendarClock, CheckCircle2, Circle, Flame, LayoutGrid, ListTodo, Pause, Play, Plus, RotateCcw, ScrollText, Settings2,
  Sparkles, StickyNote, Swords, Target, Timer, Trash2, Trophy, Users, Zap, Rows3, FileCode2, PenLine,
} from 'lucide-react';
import { useI18n } from '../i18n/core';
import { useAuth } from '../auth/AuthContext';
import { practiceApi, type ProfileData } from '../practice/api';
import { load as loadCards } from '../flashcards/srs';
import { LECTURES } from '../data/lectures';
import type { LectureSubject } from '../data/lectures/types';
import { CODE_PROBLEMS } from '../data/codeProblems';
import { UpcomingDivContests } from './UpcomingDivContests';
import { levelFromPoints } from '../utils/progress';
import { useApi } from '../community/shared';
import type { PageKey } from '../navigation';

type WidgetId = 'goal' | 'continue' | 'upcoming' | 'activity' | 'review' | 'plan' | 'recent' | 'pomodoro' | 'todo' | 'notes' | 'quick' | 'divs';
const ALL: WidgetId[] = ['goal', 'continue', 'upcoming', 'divs', 'quick', 'activity', 'review', 'plan', 'pomodoro', 'todo', 'recent', 'notes'];
const SPAN: Record<WidgetId, string> = {
  goal: 'xl:col-span-4', continue: 'xl:col-span-4', upcoming: 'xl:col-span-4', quick: 'xl:col-span-12', divs: 'xl:col-span-12',
  activity: 'xl:col-span-8', review: 'xl:col-span-4', plan: 'xl:col-span-6', pomodoro: 'xl:col-span-3', todo: 'xl:col-span-3',
  recent: 'xl:col-span-6', notes: 'xl:col-span-6',
};
const LABEL: Record<WidgetId, [string, string]> = {
  goal: ['Mục tiêu hôm nay', 'Today’s goal'], continue: ['Học tiếp', 'Continue'], upcoming: ['Sắp diễn ra', 'Coming up'], quick: ['Lối tắt', 'Shortcuts'], divs: ['Kỳ thi Div sắp tới', 'Upcoming division contests'],
  activity: ['Hoạt động 16 tuần', 'Activity, 16 weeks'], review: ['Ôn tập', 'Review'], plan: ['Lộ trình AI', 'AI plan'], pomodoro: ['Pomodoro', 'Pomodoro'],
  todo: ['Việc cần làm', 'To-do'], recent: ['Bài nộp gần đây', 'Recent submissions'], notes: ['Ghi chú nhanh', 'Quick notes'],
};
const PREF_KEY = 'principia_dash_v1';
const TODO_KEY = 'principia_dash_todo_v1';
const NOTE_KEY = 'principia_dash_note_v1';
const POMO_KEY = 'principia_pomodoro_v1';

interface Prefs { hidden: WidgetId[]; view: 'grid' | 'column'; goal: number }
function readPrefs(): Prefs {
  try { const p = JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); return { hidden: p.hidden ?? [], view: p.view === 'column' ? 'column' : 'grid', goal: p.goal ?? 5 }; } catch { return { hidden: [], view: 'grid', goal: 5 }; }
}
const vnDay = (t: number) => new Date(t + 7 * 3600_000).toISOString().slice(0, 10);

const Card: React.FC<{ id: WidgetId; vi: boolean; icon: React.ComponentType<{ className?: string }>; children: React.ReactNode; action?: React.ReactNode; cls: string }> = ({ id, vi, icon: Icon, children, action, cls }) => (
  <section className={`flex flex-col rounded-2xl border border-slate-200 bg-white p-5 ${cls}`} aria-label={LABEL[id][vi ? 0 : 1]}>
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-950"><Icon className="h-4 w-4 text-blue-600" />{LABEL[id][vi ? 0 : 1]}</h2>
      {action}
    </div>
    <div className="flex-1">{children}</div>
  </section>
);

/* ------------------------------- Pomodoro ------------------------------- */
const Pomodoro: React.FC<{ vi: boolean }> = ({ vi }) => {
  const [st, setSt] = useState<{ mode: 'focus' | 'break'; endsAt: number | null; left: number; done: Record<string, number> }>(() => {
    try { const v = JSON.parse(localStorage.getItem(POMO_KEY) || 'null'); if (v) return v; } catch { /* ignore */ }
    return { mode: 'focus', endsAt: null, left: 25 * 60_000, done: {} };
  });
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(t); }, []);
  useEffect(() => { try { localStorage.setItem(POMO_KEY, JSON.stringify(st)); } catch { /* ignore */ } }, [st]);
  const left = st.endsAt ? st.endsAt - now : st.left;
  useEffect(() => {
    if (st.endsAt && left <= 0) {
      const day = vnDay(Date.now());
      const nextMode = st.mode === 'focus' ? 'break' : 'focus';
      const done = st.mode === 'focus' ? { ...st.done, [day]: (st.done[day] ?? 0) + 1 } : st.done;
      setSt({ mode: nextMode, endsAt: null, left: (nextMode === 'focus' ? 25 : 5) * 60_000, done });
      try {
        if ('Notification' in window && Notification.permission === 'granted') new Notification('Principia', { body: st.mode === 'focus' ? (vi ? 'Hết 25 phút! Nghỉ 5 phút nhé.' : 'Focus done. Take a 5-minute break.') : vi ? 'Hết giờ nghỉ, học tiếp thôi!' : 'Break over.' });
      } catch { /* ignore */ }
    }
  }, [left, st, vi]);
  const run = () => {
    if ('Notification' in window && Notification.permission === 'default') void Notification.requestPermission();
    setSt({ ...st, endsAt: Date.now() + st.left });
  };
  const pause = () => setSt({ ...st, endsAt: null, left: Math.max(0, left) });
  const reset = () => setSt({ ...st, endsAt: null, left: (st.mode === 'focus' ? 25 : 5) * 60_000 });
  const total = (st.mode === 'focus' ? 25 : 5) * 60_000;
  const pct = 1 - Math.max(0, left) / total;
  const m = Math.floor(Math.max(0, left) / 60000), s = Math.floor((Math.max(0, left) % 60000) / 1000);
  const today = st.done[vnDay(now)] ?? 0;
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 100 100" className="h-28 w-28" aria-hidden="true">
        <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" className="text-slate-100" strokeWidth="8" />
        <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" className={st.mode === 'focus' ? 'text-rose-500' : 'text-emerald-500'} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={`${pct * 276.5} 276.5`} transform="rotate(-90 50 50)" />
        <text x="50" y="55" textAnchor="middle" fontSize="18" fontWeight="600" fill="currentColor" className="font-mono text-slate-900">{`${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`}</text>
      </svg>
      <p className="mt-1 text-xs text-slate-500">{st.mode === 'focus' ? (vi ? 'Tập trung' : 'Focus') : vi ? 'Nghỉ' : 'Break'} · {vi ? `${today} phiên hôm nay` : `${today} today`}</p>
      <div className="mt-2 flex gap-2">
        {st.endsAt ? (
          <button type="button" onClick={pause} className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"><Pause className="h-3.5 w-3.5" />{vi ? 'Dừng' : 'Pause'}</button>
        ) : (
          <button type="button" onClick={run} className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"><Play className="h-3.5 w-3.5" />{vi ? 'Bắt đầu' : 'Start'}</button>
        )}
        <button type="button" onClick={reset} aria-label={vi ? 'Đặt lại' : 'Reset'} className="rounded-lg border border-slate-200 px-2 py-1.5 text-slate-600"><RotateCcw className="h-3.5 w-3.5" /></button>
      </div>
    </div>
  );
};

/* --------------------------------- To-do --------------------------------- */
const Todo: React.FC<{ vi: boolean }> = ({ vi }) => {
  const [items, setItems] = useState<Array<{ id: string; text: string; done: boolean }>>(() => { try { return JSON.parse(localStorage.getItem(TODO_KEY) || '[]'); } catch { return []; } });
  const [text, setText] = useState('');
  const save = (next: typeof items) => { setItems(next); try { localStorage.setItem(TODO_KEY, JSON.stringify(next)); } catch { /* ignore */ } };
  return (
    <div>
      <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) { save([...items, { id: Date.now().toString(36), text: text.trim().slice(0, 140), done: false }]); setText(''); } }} className="flex gap-1.5">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={vi ? 'Thêm việc…' : 'Add a task…'} className="min-w-0 flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm" />
        <button type="submit" aria-label={vi ? 'Thêm' : 'Add'} className="rounded-lg bg-blue-600 px-2 text-white"><Plus className="h-4 w-4" /></button>
      </form>
      <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto">
        {items.map((it) => (
          <li key={it.id} className="group flex items-center gap-2 text-sm">
            <button type="button" onClick={() => save(items.map((x) => (x.id === it.id ? { ...x, done: !x.done } : x)))} aria-label={it.done ? (vi ? 'Bỏ đánh dấu' : 'Undo') : vi ? 'Xong' : 'Done'}>
              {it.done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Circle className="h-4 w-4 text-slate-300" />}
            </button>
            <span className={`flex-1 ${it.done ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{it.text}</span>
            <button type="button" onClick={() => save(items.filter((x) => x.id !== it.id))} aria-label={vi ? 'Xoá' : 'Delete'} className="hidden text-slate-400 hover:text-rose-600 group-hover:block"><Trash2 className="h-3.5 w-3.5" /></button>
          </li>
        ))}
        {!items.length && <li className="text-xs text-slate-400">{vi ? 'Chưa có việc nào.' : 'Nothing yet.'}</li>}
      </ul>
    </div>
  );
};

/* ------------------------------- Main view ------------------------------- */
interface Upcoming { id: string; title: string; start: string; kind: 'code' | 'quiz'; status: string }

export const DashboardView: React.FC<{
  onOpenPage: (p: PageKey) => void;
  onOpenPractice: (id: string) => void;
  onOpenLecture: (subject: LectureSubject, id: string) => void;
  onOpenContest: (kind: 'code' | 'quiz', id: string) => void;
  onNewProblem: () => void;
}> = ({ onOpenPage, onOpenPractice, onOpenLecture, onOpenContest, onNewProblem }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const auth = useAuth();
  const api = useApi();
  const [prefs, setPrefs] = useState<Prefs>(readPrefs);
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [lectureIds, setLectureIds] = useState<string[]>([]);
  const [upcoming, setUpcoming] = useState<Upcoming[]>([]);
  const [note, setNote] = useState(() => localStorage.getItem(NOTE_KEY) ?? '');
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 30_000); return () => window.clearInterval(t); }, []);

  const savePrefs = (p: Prefs) => { setPrefs(p); try { localStorage.setItem(PREF_KEY, JSON.stringify(p)); } catch { /* ignore */ } };

  useEffect(() => {
    if (!auth.user) return;
    practiceApi.profile(auth.user.username).then(setProfile).catch(() => undefined);
    api<{ lectureIds: string[] }>('/api/progress/summary').then((r) => setLectureIds(r.lectureIds)).catch(() => undefined);
    Promise.all([
      api<{ contests: Array<{ id: string; title: string; start: string; status: string }> }>('/api/contests').catch(() => ({ contests: [] })),
      api<{ contests: Array<{ id: string; title: string; start: string; status: string }> }>('/api/quiz-contests').catch(() => ({ contests: [] })),
    ]).then(([a, b]) => {
      const list: Upcoming[] = [
        ...a.contests.filter((c) => c.status !== 'ended').map((c) => ({ ...c, kind: 'code' as const })),
        ...b.contests.filter((c) => c.status !== 'ended').map((c) => ({ ...c, kind: 'quiz' as const })),
      ].sort((x, y) => Date.parse(x.start) - Date.parse(y.start)).slice(0, 4);
      setUpcoming(list);
    });
  }, [auth.user?.username]); // eslint-disable-line react-hooks/exhaustive-deps

  const due = useMemo(() => Object.values(loadCards().states).filter((c) => c.due <= now).length, [now]);
  const plan = useMemo(() => {
    try {
      const p = JSON.parse(localStorage.getItem('principia_ai_roadmap_v1') || 'null');
      const d = JSON.parse(localStorage.getItem('principia_ai_roadmap_done_v1') || '{}');
      if (!p) return null;
      const total = p.weeks.reduce((n: number, w: { lectures: string[]; problems: string[]; tasks: string[] }) => n + w.lectures.length + w.problems.length + w.tasks.length, 0);
      return { summary: p.summary as string, weeks: p.weeks.length as number, total, done: Object.keys(d).length };
    } catch { return null; }
  }, []);
  const nextLecture = useMemo(() => {
    const done = new Set(lectureIds);
    return LECTURES.filter((l) => !done.has(l.id)).sort((a, b) => a.level - b.level)[0];
  }, [lectureIds]);
  const nextProblem = useMemo(() => {
    const solved = new Set(profile?.stats.solvedIds ?? []);
    const order = { easy: 0, medium: 1, hard: 2 } as const;
    return [...CODE_PROBLEMS].sort((a, b) => order[a.difficulty] - order[b.difficulty]).find((p) => !solved.has(p.id));
  }, [profile]);

  const days = useMemo(() => {
    const out: Array<{ day: string; n: number }> = [];
    for (let i = 16 * 7 - 1; i >= 0; i--) {
      const d = vnDay(Date.now() - i * 86400_000);
      out.push({ day: d, n: profile?.activity[d] ?? 0 });
    }
    return out;
  }, [profile]);
  const today = days[days.length - 1]?.n ?? 0;

  const show = (id: WidgetId) => !prefs.hidden.includes(id);
  const cls = (id: WidgetId) => (prefs.view === 'grid' ? `md:col-span-6 ${SPAN[id]}` : 'col-span-12');

  if (!auth.user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-sm text-slate-600">{vi ? 'Đăng nhập để xem bảng điều khiển của bạn.' : 'Sign in to see your dashboard.'}</p>
        <button type="button" onClick={() => auth.openAuth('login')} className="mt-4 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white">{vi ? 'Đăng nhập' : 'Sign in'}</button>
      </div>
    );
  }
  const st = profile?.stats;
  const lv = levelFromPoints(st?.points ?? 0);
  const hour = new Date().getHours();
  const hello = vi ? (hour < 11 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối') : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const fmtWhen = (iso: string) => {
    const ms = Date.parse(iso) - now;
    if (ms <= 0) return vi ? 'Đang diễn ra' : 'Live now';
    const h = Math.floor(ms / 3600_000), m = Math.floor((ms % 3600_000) / 60_000);
    return h >= 48 ? new Date(iso).toLocaleString(vi ? 'vi-VN' : 'en-US', { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : vi ? `còn ${h} giờ ${m} phút` : `in ${h}h ${m}m`;
  };
  const quick: Array<[React.ComponentType<{ className?: string }>, string, string, () => void]> = [
    [PenLine, 'Hỏi bài với Chat AI', 'Ask the AI chat', onNewProblem],
    [SearchCheck, 'Tìm lỗ hổng', 'Find gaps', () => onOpenPage('gaps')],
    [NotebookPen, 'Sổ lỗi sai', 'Mistakes', () => onOpenPage('mistakes')],
    [CalendarCheck, 'Kế hoạch ôn thi', 'Exam plan', () => onOpenPage('plan')],
    [Zap, 'Đấu 1v1', '1v1 duel', () => onOpenPage('duel')],
    [FileCode2, 'Bài tập', 'Code practice', () => onOpenPage('practice')],
    [ScrollText, 'Thi thử', 'Mock exam', () => onOpenPage('exams')],
    [Swords, 'Kỳ thi', 'Contests', () => onOpenPage('contests')],
    [Users, 'Học nhóm', 'Study rooms', () => onOpenPage('rooms')],
    [Brain, 'Flashcard', 'Flashcards', () => onOpenPage('flashcards')],
    [Trophy, 'Xếp hạng', 'Leaderboard', () => onOpenPage('leaderboard')],
    [Sparkles, 'Lộ trình', 'Roadmap', () => onOpenPage('roadmap')],
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">{new Date().toLocaleDateString(vi ? 'vi-VN' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950">{hello}, {auth.user.profile.displayName || auth.user.username}!</h1>
        </div>
        <div className="flex items-center gap-2">
          <div role="radiogroup" aria-label={vi ? 'Bố cục' : 'Layout'} className="flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button type="button" role="radio" aria-checked={prefs.view === 'grid'} onClick={() => savePrefs({ ...prefs, view: 'grid' })} title={vi ? 'Lưới (ngang)' : 'Grid'} className={`rounded-md p-1.5 ${prefs.view === 'grid' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}><LayoutGrid className="h-4 w-4" /></button>
            <button type="button" role="radio" aria-checked={prefs.view === 'column'} onClick={() => savePrefs({ ...prefs, view: 'column' })} title={vi ? 'Một cột (dọc)' : 'Single column'} className={`rounded-md p-1.5 ${prefs.view === 'column' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}><Rows3 className="h-4 w-4" /></button>
          </div>
          <button type="button" onClick={() => setEditing(!editing)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><Settings2 className="h-4 w-4" />{vi ? 'Tuỳ chỉnh' : 'Customize'}</button>
        </div>
      </div>

      {editing && (
        <div className="mb-5 rounded-2xl border border-blue-200 bg-blue-50/50 p-4">
          <p className="mb-2 text-sm font-semibold text-slate-900">{vi ? 'Chọn ô muốn hiện' : 'Choose widgets'}</p>
          <div className="flex flex-wrap gap-1.5">
            {ALL.map((id) => (
              <button key={id} type="button" aria-pressed={show(id)} onClick={() => savePrefs({ ...prefs, hidden: show(id) ? [...prefs.hidden, id] : prefs.hidden.filter((x) => x !== id) })}
                className={`rounded-full border px-3 py-1 text-xs font-medium ${show(id) ? 'border-blue-400 bg-white text-blue-800' : 'border-slate-200 bg-white/60 text-slate-400 line-through'}`}>{LABEL[id][vi ? 0 : 1]}</button>
            ))}
          </div>
          <label className="mt-3 block text-sm text-slate-700">{vi ? 'Mục tiêu mỗi ngày (số hoạt động)' : 'Daily goal (activities)'}
            <input type="number" min={1} max={30} value={prefs.goal} onChange={(e) => savePrefs({ ...prefs, goal: Math.min(30, Math.max(1, Number(e.target.value) || 1)) })} className="ml-2 w-16 rounded-lg border border-slate-200 px-2 py-1" />
          </label>
        </div>
      )}

      {/* KPI strip */}
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          [Zap, vi ? 'Điểm' : 'Points', st?.points ?? '—', 'text-violet-600'],
          [Target, vi ? 'Cấp độ' : 'Level', `Lv ${lv.level}`, 'text-blue-600'],
          [Flame, vi ? 'Chuỗi ngày' : 'Streak', st ? `${st.streak} ${vi ? 'ngày' : 'd'}` : '—', 'text-orange-600'],
          [CheckCircle2, vi ? 'Bài code đã giải' : 'Problems solved', st?.solved ?? '—', 'text-emerald-600'],
          [Trophy, vi ? 'Hạng' : 'Rank', st?.rank ? `#${st.rank}` : '—', 'text-amber-600'],
        ].map(([Icon, label, value, c], i) => {
          const I = Icon as React.ComponentType<{ className?: string }>;
          return (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="flex items-center gap-1.5 text-xs text-slate-500"><I className={`h-4 w-4 ${c as string}`} />{label as string}</p>
              <p className="mt-1 text-2xl font-semibold text-slate-950">{value as React.ReactNode}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-12 gap-4">
        {show('goal') && (
          <Card id="goal" vi={vi} icon={Target} cls={`col-span-12 ${cls('goal')}`}>
            <div className="flex items-center gap-4">
              <svg viewBox="0 0 100 100" className="h-24 w-24 shrink-0" aria-hidden="true">
                <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" className="text-slate-100" strokeWidth="10" />
                <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" className="text-emerald-500" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${Math.min(1, today / prefs.goal) * 263.9} 263.9`} transform="rotate(-90 50 50)" />
                <text x="50" y="56" textAnchor="middle" fontSize="20" fontWeight="700" fill="currentColor" className="text-slate-900">{today}/{prefs.goal}</text>
              </svg>
              <div className="text-sm text-slate-600">
                {today >= prefs.goal ? <p className="font-semibold text-emerald-700">{vi ? 'Đã đạt mục tiêu hôm nay! 🎉' : 'Goal reached! 🎉'}</p> : <p>{vi ? `Còn ${prefs.goal - today} hoạt động nữa để giữ chuỗi.` : `${prefs.goal - today} more to go.`}</p>}
                <p className="mt-1 text-xs text-slate-500">{vi ? 'Mỗi bài nộp, bài giảng, bài tập hay đề thi đều tính.' : 'Submissions, lectures, exercises and exams all count.'}</p>
              </div>
            </div>
          </Card>
        )}

        {show('continue') && (
          <Card id="continue" vi={vi} icon={BookOpen} cls={`col-span-12 ${cls('continue')}`}>
            <div className="space-y-2">
              {nextLecture && (
                <button type="button" onClick={() => onOpenLecture(nextLecture.subject, nextLecture.id)} className="flex w-full items-start gap-2 rounded-xl border border-slate-200 p-3 text-left hover:border-blue-300">
                  <BookOpen className="mt-0.5 h-4 w-4 text-blue-600" />
                  <span><span className="block text-xs text-slate-500">{vi ? 'Bài giảng tiếp theo' : 'Next lecture'}</span><span className="text-sm font-semibold text-slate-900">{vi ? nextLecture.title.vi : nextLecture.title.en}</span></span>
                </button>
              )}
              {nextProblem && (
                <button type="button" onClick={() => onOpenPractice(nextProblem.id)} className="flex w-full items-start gap-2 rounded-xl border border-slate-200 p-3 text-left hover:border-blue-300">
                  <FileCode2 className="mt-0.5 h-4 w-4 text-emerald-600" />
                  <span><span className="block text-xs text-slate-500">{vi ? 'Bài code nên làm' : 'Suggested problem'}</span><span className="text-sm font-semibold text-slate-900">{vi ? nextProblem.title.vi : nextProblem.title.en}</span></span>
                </button>
              )}
            </div>
          </Card>
        )}

        {show('upcoming') && (
          <Card id="upcoming" vi={vi} icon={CalendarClock} cls={`col-span-12 ${cls('upcoming')}`}>
            <ul className="space-y-2">
              {upcoming.map((c) => (
                <li key={c.kind + c.id}>
                  <button type="button" onClick={() => onOpenContest(c.kind, c.id)} className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-left hover:border-blue-300">
                    <span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-900">{c.title}</span><span className="text-xs text-slate-500">{c.kind === 'quiz' ? (vi ? 'Trắc nghiệm' : 'Quiz') : vi ? 'Lập trình' : 'Coding'}</span></span>
                    <span className={`shrink-0 text-xs font-semibold ${c.status === 'running' ? 'text-emerald-600' : 'text-amber-700'}`}>{fmtWhen(c.start)}</span>
                  </button>
                </li>
              ))}
              {!upcoming.length && <li className="text-sm text-slate-500">{vi ? 'Chưa có kỳ thi nào sắp tới.' : 'Nothing scheduled.'}</li>}
            </ul>
          </Card>
        )}

        {show('divs') && (
          <Card id="divs" vi={vi} icon={Swords} cls={`col-span-12 ${cls('divs')}`}>
            <UpcomingDivContests compact onOpenContest={(id) => onOpenContest('quiz', id)} />
          </Card>
        )}

        {show('quick') && (
          <Card id="quick" vi={vi} icon={Zap} cls={`col-span-12 ${prefs.view === 'grid' ? SPAN.quick : ''}`}>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
              {quick.map(([Icon, v, e, go]) => (
                <button key={v} type="button" onClick={go} className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 p-3 text-center text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50/40">
                  <Icon className="h-5 w-5 text-blue-600" />{vi ? v : e}
                </button>
              ))}
            </div>
          </Card>
        )}

        {show('activity') && (
          <Card id="activity" vi={vi} icon={Flame} cls={`col-span-12 ${cls('activity')}`}>
            <div className="overflow-x-auto">
              <div className="grid w-max grid-flow-col grid-rows-7 gap-1" role="img" aria-label={vi ? 'Lịch hoạt động 16 tuần' : 'Activity heatmap'}>
                {days.map((d) => (
                  <span key={d.day} title={`${d.day}: ${d.n}`} className={`h-3.5 w-3.5 rounded-sm ${d.n === 0 ? 'bg-slate-100' : d.n < 3 ? 'bg-emerald-200' : d.n < 6 ? 'bg-emerald-400' : 'bg-emerald-600'}`} />
                ))}
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">{vi ? `Tổng ${days.reduce((n, d) => n + d.n, 0)} hoạt động · chuỗi dài nhất ${st?.bestStreak ?? 0} ngày` : `${days.reduce((n, d) => n + d.n, 0)} activities · best streak ${st?.bestStreak ?? 0} days`}</p>
          </Card>
        )}

        {show('review') && (
          <Card id="review" vi={vi} icon={Brain} cls={`col-span-12 ${cls('review')}`}>
            <p className="text-4xl font-semibold text-slate-950">{due}</p>
            <p className="text-sm text-slate-600">{vi ? 'flashcard đến hạn ôn' : 'flashcards due'}</p>
            <button type="button" onClick={() => onOpenPage('flashcards')} className="mt-3 rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-violet-700">{due ? (vi ? 'Ôn ngay' : 'Review now') : vi ? 'Mở flashcard' : 'Open'}</button>
          </Card>
        )}

        {show('plan') && (
          <Card id="plan" vi={vi} icon={Sparkles} cls={`col-span-12 ${cls('plan')}`}>
            {plan ? (
              <>
                <p className="line-clamp-3 text-sm text-slate-700">{plan.summary}</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-violet-100"><div className="h-full bg-violet-500" style={{ width: `${plan.total ? (100 * plan.done) / plan.total : 0}%` }} /></div>
                <p className="mt-1 text-xs text-slate-500">{vi ? `${plan.done}/${plan.total} việc · ${plan.weeks} tuần` : `${plan.done}/${plan.total} tasks · ${plan.weeks} weeks`}</p>
              </>
            ) : <p className="text-sm text-slate-600">{vi ? 'Bạn chưa có lộ trình AI.' : 'No AI plan yet.'}</p>}
            <button type="button" onClick={() => onOpenPage('roadmap')} className="mt-3 rounded-lg border border-violet-200 px-3 py-1.5 text-sm font-semibold text-violet-800">{plan ? (vi ? 'Xem lộ trình' : 'Open plan') : vi ? 'Để AI lập lộ trình' : 'Make a plan'}</button>
          </Card>
        )}

        {show('pomodoro') && <Card id="pomodoro" vi={vi} icon={Timer} cls={`col-span-12 ${cls('pomodoro')}`}><Pomodoro vi={vi} /></Card>}
        {show('todo') && <Card id="todo" vi={vi} icon={ListTodo} cls={`col-span-12 ${cls('todo')}`}><Todo vi={vi} /></Card>}

        {show('recent') && (
          <Card id="recent" vi={vi} icon={FileCode2} cls={`col-span-12 ${cls('recent')}`} action={<button type="button" onClick={() => onOpenPage('submissions')} className="text-xs text-blue-700 hover:underline">{vi ? 'Xem tất cả' : 'All'}</button>}>
            <ul className="divide-y divide-slate-100 text-sm">
              {(profile?.recent ?? []).slice(0, 6).map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2 py-1.5">
                  <button type="button" onClick={() => onOpenPractice(r.problemId)} className="truncate text-left text-slate-800 hover:text-blue-700">{CODE_PROBLEMS.find((p) => p.id === r.problemId)?.title[vi ? 'vi' : 'en'] ?? r.problemId}</button>
                  <span className={`shrink-0 font-mono text-xs font-semibold ${r.verdict === 'AC' ? 'text-emerald-600' : 'text-rose-600'}`}>{r.verdict}</span>
                </li>
              ))}
              {!profile?.recent.length && <li className="py-1.5 text-slate-500">{vi ? 'Chưa nộp bài nào.' : 'No submissions yet.'}</li>}
            </ul>
          </Card>
        )}

        {show('notes') && (
          <Card id="notes" vi={vi} icon={StickyNote} cls={`col-span-12 ${cls('notes')}`}>
            <textarea value={note} onChange={(e) => { setNote(e.target.value); try { localStorage.setItem(NOTE_KEY, e.target.value); } catch { /* ignore */ } }} rows={6}
              placeholder={vi ? 'Ghi nhanh công thức, ý tưởng, lịch học… (tự lưu trên máy này)' : 'Jot down anything (saved on this device)'}
              className="h-full w-full rounded-xl border border-amber-200 bg-amber-50/50 p-3 text-sm text-slate-800" />
          </Card>
        )}
      </div>
    </div>
  );
};

export default DashboardView;
