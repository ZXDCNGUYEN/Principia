import { UpcomingDivContests } from './UpcomingDivContests';
import { DivRound, type RoundStanding, type RoundTask, type TaskState } from './DivRound';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Atom, CheckCircle2, Clock, Cpu, ExternalLink, FlaskConical, History, Library, Pi, Play, Plus, ScrollText, Sparkles, Swords, Trash2, Trophy, XCircle } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { useAuth } from '../auth/AuthContext';
import { useToast } from './Toasts';
import { MathText } from './MathText';
import { EXAM_LIBRARY, type ExamEntry, type ExamScope, type ExamSubject } from '../data/examLibrary';
import { OLYMPIAD_SETS } from '../data/olympiadProblems';
import { EXAM_YEARS } from '../data/examYears';
import { ContestCollections, type RealPaper } from './ContestCollections';
import { CONTEST_COLLECTIONS } from '../data/contestCollections';
import { exerciseApi } from '../practice/api';
import { CustomContestForm, TeamPanel } from './CustomContests';
import { SignInPrompt, UserChip, errText, useApi, type PubUser } from '../community/shared';

type Tab = 'library' | 'mock' | 'contests';
type Subject = 'math' | 'physics' | 'chemistry' | 'cs' | 'ai' | 'mixed';
interface PubQ { q: string; o: string[] }
interface KeyRow { a: number; e: string }

const SUBJECT_ICON: Record<ExamSubject, React.ComponentType<{ className?: string }>> = { math: Pi, physics: Atom, chemistry: FlaskConical, cs: Cpu };
const SUBJECT_LABEL: Record<Subject, [string, string]> = {
  math: ['Toán học', 'Math'], physics: ['Vật lý', 'Physics'], chemistry: ['Hóa học', 'Chemistry'], cs: ['Tin học', 'Informatics'], ai: ['AI', 'AI'], mixed: ['Tổng hợp', 'Mixed'],
};
const SCOPE_LABEL: Record<ExamEntry['scope'], [string, string]> = {
  school: ['Phổ thông', 'School'], national: ['Quốc gia', 'National'], regional: ['Khu vực', 'Regional'], international: ['Quốc tế', 'International'], online: ['Online judge', 'Online judge'],
};
const SCOPE_CLS: Record<ExamEntry['scope'], string> = {
  school: 'bg-emerald-50 text-emerald-800 ring-emerald-200', national: 'bg-rose-50 text-rose-800 ring-rose-200', regional: 'bg-amber-50 text-amber-800 ring-amber-200',
  international: 'bg-violet-50 text-violet-800 ring-violet-200', online: 'bg-sky-50 text-sky-800 ring-sky-200',
};

function fmtClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  return `${h ? `${h}:` : ''}${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}
function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(t);
  }, [ms]);
  return now;
}

/* ------------------------------------------------------------------ */
/* Question runner and review, shared by mock exams and contests       */
/* ------------------------------------------------------------------ */
const Runner: React.FC<{
  vi: boolean; questions: PubQ[]; deadline: number; storageKey: string; busy: boolean;
  onSubmit: (answers: number[]) => void;
}> = ({ vi, questions, deadline, storageKey, busy, onSubmit }) => {
  const now = useNow();
  const [answers, setAnswers] = useState<number[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(saved) && saved.length === questions.length) return saved;
    } catch { /* ignore */ }
    return questions.map(() => -1);
  });
  const left = deadline - now;
  const [sent, setSent] = useState(false);
  const choose = (i: number, k: number) => {
    const next = answers.map((a, j) => (j === i ? k : a));
    setAnswers(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* ignore */ }
  };
  const send = useCallback(() => {
    if (sent) return;
    setSent(true);
    onSubmit(answers);
  }, [answers, onSubmit, sent]);
  useEffect(() => {
    if (left <= 0 && !sent) send();
  }, [left, sent, send]);
  const done = answers.filter((a) => a >= 0).length;
  return (
    <div>
      <div className="sticky top-2 z-10 mb-4 flex flex-wrap items-center justify-between gap-3 sm:top-16 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur">
        <span className={`inline-flex items-center gap-2 font-mono text-lg font-semibold ${left < 60_000 ? 'text-rose-600' : 'text-slate-900'}`}>
          <Clock className="h-5 w-5" aria-hidden="true" />{fmtClock(left)}
        </span>
        <span className="text-sm text-slate-600">{vi ? `Đã làm ${done}/${questions.length} câu` : `${done}/${questions.length} answered`}</span>
        <div className="hidden flex-wrap gap-1 sm:flex">
          {questions.map((_, i) => (
            <a key={i} href={`#q-${i}`} onClick={(e) => { e.preventDefault(); document.getElementById(`q-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}
              className={`grid h-6 w-6 place-items-center rounded text-[11px] font-semibold ${answers[i] >= 0 ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{i + 1}</a>
          ))}
        </div>
        <button type="button" disabled={busy || sent} onClick={() => { if (done < questions.length && !window.confirm(vi ? 'Còn câu chưa làm. Nộp bài luôn?' : 'Some questions are blank. Submit anyway?')) return; send(); }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
          {vi ? 'Nộp bài' : 'Submit'}
        </button>
      </div>
      <ol className="space-y-4">
        {questions.map((q, i) => (
          <li key={i} id={`q-${i}`} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex gap-2 text-[15px] text-slate-900"><span className="font-semibold">{i + 1}.</span><MathText text={q.q} /></div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {q.o.map((o, k) => (
                <label key={k} className={`flex cursor-pointer items-start gap-2 rounded-xl border px-3 py-2 text-sm ${answers[i] === k ? 'border-blue-400 bg-blue-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                  <input type="radio" name={`q${i}`} checked={answers[i] === k} onChange={() => choose(i, k)} className="mt-1" />
                  <span className="font-semibold text-slate-500">{String.fromCharCode(65 + k)}.</span>
                  <MathText text={o} className="min-w-0 flex-1 text-slate-800" />
                </label>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
};

const Review: React.FC<{ vi: boolean; questions: PubQ[]; answers: number[] | null; keyRows: KeyRow[] }> = ({ vi, questions, answers, keyRows }) => (
  <ol className="space-y-3">
    {questions.map((q, i) => {
      const mine = answers?.[i] ?? -1;
      const ok = mine === keyRows[i]?.a;
      return (
        <li key={i} className={`rounded-2xl border bg-white p-4 ${ok ? 'border-emerald-200' : 'border-rose-200'}`}>
          <div className="flex gap-2 text-[15px] text-slate-900">
            {ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-label={vi ? 'Đúng' : 'Correct'} /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-label={vi ? 'Sai' : 'Wrong'} />}
            <span className="font-semibold">{i + 1}.</span><MathText text={q.q} />
          </div>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {q.o.map((o, k) => (
              <li key={k} className={`flex gap-2 rounded-lg px-3 py-1.5 text-sm ${k === keyRows[i]?.a ? 'bg-emerald-50 font-semibold text-emerald-900' : k === mine ? 'bg-rose-50 text-rose-900 line-through' : 'text-slate-600'}`}>
                <span>{String.fromCharCode(65 + k)}.</span><MathText text={o} />
              </li>
            ))}
          </ul>
          {keyRows[i]?.e && <MathText text={`💡 ${keyRows[i].e}`} className="mt-2 text-sm text-slate-600" />}
        </li>
      );
    })}
  </ol>
);

/* ------------------------------------------------------------------ */
/* Library                                                             */
/* ------------------------------------------------------------------ */

const LibraryTab: React.FC<{ vi: boolean; onPractice: (e: ExamEntry) => void; onOpenContest: (id: string) => void; onOpenPaper: (subject: ExamSubject, paper: string) => void }> = ({ vi, onPractice, onOpenContest, onOpenPaper }) => {
  const [subject, setSubject] = useState<ExamSubject>('cs');
  const [scope, setScope] = useState<ExamScope | 'all'>('all');
  const [q, setQ] = useState('');
  const [mode, setMode] = useState<'collections' | 'details'>('collections');
  const L = vi ? 'vi' : 'en';
  const ORDER: ExamScope[] = ['school', 'national', 'regional', 'international', 'online'];
  const [paperItems, setPaperItems] = useState<Array<{ paper?: string; paperTitle?: string; examId?: string }>>([]);
  useEffect(() => {
    if (subject === 'cs') return setPaperItems([]);
    let alive = true;
    exerciseApi.bank({ subject, track: 'chuyen' }).then((r) => alive && setPaperItems(r.items.filter((x) => x.paper))).catch(() => alive && setPaperItems([]));
    return () => { alive = false; };
  }, [subject]);
  /** Papers that can be taken on Principia, per exam-library id. */
  const realPapers = useMemo(() => {
    const m = new Map<string, RealPaper[]>();
    if (subject === 'cs') {
      for (const st of OLYMPIAD_SETS) m.set(st.exam, [...(m.get(st.exam) ?? []), { id: st.id, title: vi ? st.title.vi : st.title.en, n: st.problems.length, open: () => onOpenContest(st.id) }]);
    } else {
      const seen = new Map<string, RealPaper>();
      for (const x of paperItems) {
        const cur = seen.get(x.paper!);
        if (cur) { cur.n++; continue; }
        const rp: RealPaper = { id: x.paper!, title: x.paperTitle ?? x.paper!, n: 1, open: () => onOpenPaper(subject, x.paper!) };
        seen.set(x.paper!, rp); m.set(x.examId ?? '', [...(m.get(x.examId ?? '') ?? []), rp]);
      }
    }
    return m;
  }, [subject, paperItems, vi]); // eslint-disable-line react-hooks/exhaustive-deps
  const inSubject = EXAM_LIBRARY.filter((e) => e.subject === subject).sort((a, b) => (realPapers.has(b.id) ? 1 : 0) - (realPapers.has(a.id) ? 1 : 0));
  const needle = q.trim().toLowerCase();
  const list = inSubject
    .filter((e) => (scope === 'all' || e.scope === scope) && (!needle || `${e.name.vi} ${e.name.en} ${e.desc[L]}`.toLowerCase().includes(needle)))
    .sort((a, b) => (realPapers.has(b.id) ? 1 : 0) - (realPapers.has(a.id) ? 1 : 0) || ORDER.indexOf(a.scope) - ORDER.indexOf(b.scope));
  return (
    <div>
      <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(['math', 'physics', 'chemistry', 'cs'] as ExamSubject[]).map((s) => {
          const Icon = SUBJECT_ICON[s];
          const n = CONTEST_COLLECTIONS.filter((c) => c.subject === s).reduce((k, c) => k + c.contests.length, 0);
          return (
            <button key={s} type="button" onClick={() => setSubject(s)} aria-pressed={subject === s}
              className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${subject === s ? 'border-blue-400 bg-blue-50 ring-2 ring-blue-200' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>
              <Icon className="h-6 w-6 text-blue-700" />
              <span><span className="block font-semibold text-slate-900">{SUBJECT_LABEL[s][vi ? 0 : 1]}</span><span className="text-xs text-slate-500">{vi ? `${n.toLocaleString('vi-VN')} kỳ thi` : `${n} contests`}</span></span>
            </button>
          );
        })}
      </div>
      <div className="mb-4 inline-flex rounded-xl bg-slate-100 p-1 text-sm font-semibold">
        {([['collections', 'Bộ sưu tập đề', 'Collections'], ['details', 'Giới thiệu kỳ thi', 'About the exams']] as const).map(([m, a, b]) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={`rounded-lg px-3 py-1.5 ${mode === m ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'}`}>{vi ? a : b}</button>
        ))}
      </div>
      {mode === 'collections' ? <ContestCollections key={subject} vi={vi} subject={subject} realPapers={realPapers} /> : (<>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(['all', ...ORDER] as const).filter((sc) => sc === 'all' || inSubject.some((e) => e.scope === sc)).map((sc) => (
          <button key={sc} type="button" aria-pressed={scope === sc} onClick={() => setScope(sc)}
            className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${scope === sc ? 'bg-blue-600 text-white ring-blue-600' : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50'}`}>
            {sc === 'all' ? (vi ? `Tất cả (${inSubject.length})` : `All (${inSubject.length})`) : `${SCOPE_LABEL[sc][vi ? 0 : 1]} (${inSubject.filter((e) => e.scope === sc).length})`}
          </button>
        ))}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={vi ? 'Tìm kỳ thi: VOI, ICPC, JOI…' : 'Search: VOI, ICPC, JOI…'} aria-label={vi ? 'Tìm kỳ thi' : 'Search exams'}
          className="ml-auto w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm sm:w-64" />
      </div>
      {list.length === 0 && <p className="text-sm text-slate-500">{vi ? 'Không có kỳ thi phù hợp.' : 'No matching exams.'}</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 items-start">
        {list.map((e) => (
          <article key={e.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${SCOPE_CLS[e.scope]}`}>{SCOPE_LABEL[e.scope][vi ? 0 : 1]}</span>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${e.level === 'advanced' ? 'bg-slate-900 text-white ring-slate-900' : 'bg-white text-slate-700 ring-slate-200'}`}>
                {e.level === 'advanced' ? (vi ? 'Chuyên / nâng cao' : 'Advanced') : vi ? 'Cơ bản' : 'Basic'}
              </span>
              {e.since && <span className="text-[11px] text-slate-500">{vi ? `từ ${e.since}` : `since ${e.since}`}</span>}
            </div>
            <h3 className="mt-2 font-semibold text-slate-950">{e.name[L]}</h3>
            <p className="mt-1 flex-1 text-sm text-slate-600">{e.desc[L]}</p>
            <p className="mt-2 text-xs text-slate-500"><Clock className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />{e.format[L]}</p>
            {realPapers.has(e.id) && (
              <div className="mt-3 rounded-xl bg-amber-50 p-3 ring-1 ring-amber-200">
                <p className="mb-2 text-xs font-semibold text-amber-900">
                  {e.subject === 'cs' ? (vi ? '🏅 Đề thật, làm và chấm ngay (có thi ảo):' : '🏅 Real papers, judged here (virtual contest):') : vi ? '🏅 Đề thật, làm và chấm ngay:' : '🏅 Real papers, graded here:'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {realPapers.get(e.id)!.map((rp) => (
                    <button key={rp.id} type="button" onClick={rp.open} className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-300 hover:bg-amber-100">
                      {rp.title} <span className="font-normal text-amber-600">· {rp.n} {vi ? 'bài' : rp.n > 1 ? 'tasks' : 'task'}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {EXAM_YEARS[e.id] && (
              <details className="mt-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
                <summary className="cursor-pointer text-xs font-semibold text-slate-800">
                  📚 {vi ? 'Kho đề theo năm' : 'Papers by year'} ({EXAM_YEARS[e.id].reduce((n, g) => n + g.links.length, 0)})
                </summary>
                <div className="mt-2 space-y-2">
                  {EXAM_YEARS[e.id].map((g) => (
                    <div key={g.name.en}>
                      <p className="mb-1 text-[11px] font-semibold text-slate-600">{g.name[L]}</p>
                      <div className="flex flex-wrap gap-1">
                        {g.links.map((l) => (
                          <a key={l.label} href={l.url} target="_blank" rel="noreferrer" className="rounded-md bg-white px-2 py-0.5 text-[11px] text-slate-700 ring-1 ring-slate-200 hover:bg-blue-50 hover:text-blue-800">{l.label}</a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </details>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {e.url && (
                <a href={e.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />{vi ? 'Mở kho đề' : 'Open archive'}
                </a>
              )}
              <button type="button" onClick={() => onPractice(e)} className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">
                <Play className="h-3.5 w-3.5" aria-hidden="true" />{e.subject === 'cs' ? (vi ? 'Làm bài tập' : 'Practise code') : vi ? 'Thi thử kiểu này' : 'Mock test like this'}
              </button>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-6 text-xs text-slate-500">
        {vi
          ? 'Các đề có nhãn 🏅 được Principia dịch và viết lại bằng tiếng Việt để làm và chấm ngay trên web. Với các kỳ thi khác, bấm “Mở kho đề” để xem đề chính thức, hoặc “Thi thử kiểu này” để làm một đề mới cùng phong cách.'
          : 'Principia does not copy original papers. Open the archive for the official papers, or take a new mock test in the same style.'}
      </p>
      </>)}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Mock exams                                                          */
/* ------------------------------------------------------------------ */
interface Attempt { id: string; subject: Subject; level: string; source: string; grade?: number; startedAt: string; durationMin: number; questions: PubQ[] }
interface HistoryRow { id: string; subject: Subject; level: string; source: string; grade?: number; startedAt: string; submittedAt: string | null; correct: number | null; total: number }

const MockTab: React.FC<{ vi: boolean; preset: { subject: Subject; level: 'basic' | 'advanced'; topic: string } | null }> = ({ vi, preset }) => {
  const api = useApi();
  const auth = useAuth();
  const toast = useToast();
  const [subject, setSubject] = useState<Subject>(preset?.subject ?? 'math');
  const [level, setLevel] = useState<'basic' | 'advanced'>(preset?.level ?? 'basic');
  const [grade, setGrade] = useState(12);
  const [count, setCount] = useState(20);
  const [minutes, setMinutes] = useState(30);
  const [source, setSource] = useState<'bank' | 'ai'>('bank');
  const [topic, setTopic] = useState(preset?.topic ?? '');
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [result, setResult] = useState<{ correct: number; total: number; answers: number[]; key: KeyRow[]; gained: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [aiOn, setAiOn] = useState(true);

  useEffect(() => {
    if (preset) { setSubject(preset.subject); setLevel(preset.level); setTopic(preset.topic); setAttempt(null); setResult(null); }
  }, [preset]);
  useEffect(() => {
    api<{ ai: boolean }>('/api/exams/bank').then((r) => setAiOn(r.ai)).catch(() => undefined);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const loadHistory = useCallback(() => {
    if (auth.token) api<{ attempts: HistoryRow[] }>('/api/exams/history').then((r) => setHistory(r.attempts)).catch(() => undefined);
  }, [auth.token]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(loadHistory, [loadHistory]);

  if (!auth.user) return <SignInPrompt vi={vi} text={vi ? 'Đăng nhập để làm đề thi thử và lưu điểm.' : 'Sign in to take mock exams and keep your score.'} />;

  const start = async () => {
    setBusy(true); setErr(''); setResult(null);
    try {
      const r = await api<{ attempt: Attempt }>('/api/exams/mock', { method: 'POST', body: { subject, level, grade: level === 'basic' ? grade : undefined, count, minutes, source, topic } });
      setAttempt(r.attempt);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { setErr(errText(e, vi)); } finally { setBusy(false); }
  };
  const submit = async (answers: number[]) => {
    if (!attempt) return;
    setBusy(true);
    try {
      const r = await api<{ correct: number; total: number; answers: number[]; key: KeyRow[]; gained: number }>(`/api/exams/mock/${attempt.id}/submit`, { method: 'POST', body: { answers } });
      setResult(r);
      localStorage.removeItem(`principia_mock_${attempt.id}`);
      if (r.gained > 0) toast.push(vi ? `+${r.gained} điểm vào bảng xếp hạng` : `+${r.gained} leaderboard points`, 'points');
      loadHistory();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { setErr(errText(e, vi)); } finally { setBusy(false); }
  };
  const openOld = async (id: string) => {
    try {
      const r = await api<{ attempt: Attempt & { submittedAt: string | null }; result: { correct: number; total: number; answers: number[]; key: KeyRow[] } | null }>(`/api/exams/mock/${id}`);
      setAttempt(r.attempt);
      setResult(r.result ? { ...r.result, gained: 0 } : null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { setErr(errText(e, vi)); }
  };

  if (attempt && result) {
    const pct = Math.round((100 * result.correct) / result.total);
    return (
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <p className="text-sm text-slate-500">{SUBJECT_LABEL[attempt.subject][vi ? 0 : 1]} · {attempt.source === 'ai' ? 'AI' : vi ? 'Ngân hàng câu hỏi' : 'Question bank'}</p>
            <p className="font-display text-4xl font-semibold text-slate-950">{result.correct}/{result.total} <span className="text-lg text-slate-500">({pct}%)</span></p>
            <p className="text-sm text-slate-600">{vi ? `Điểm thang 10: ${((10 * result.correct) / result.total).toFixed(1)}` : `Score out of 10: ${((10 * result.correct) / result.total).toFixed(1)}`}</p>
          </div>
          <button type="button" onClick={() => { setAttempt(null); setResult(null); }} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">{vi ? 'Làm đề khác' : 'New exam'}</button>
        </div>
        <Review vi={vi} questions={attempt.questions} answers={result.answers} keyRows={result.key} />
      </div>
    );
  }
  if (attempt) {
    return <Runner vi={vi} questions={attempt.questions} deadline={Date.parse(attempt.startedAt) + attempt.durationMin * 60_000} storageKey={`principia_mock_${attempt.id}`} busy={busy} onSubmit={(a) => void submit(a)} />;
  }

  const chip = (on: boolean) => `rounded-full border px-3 py-1.5 text-sm font-medium ${on ? 'border-blue-400 bg-blue-50 text-blue-800' : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'}`;
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-950">{vi ? 'Tạo đề thi thử có giờ' : 'Create a timed mock exam'}</h2>
        <p className="mt-1 text-sm text-slate-600">{vi ? 'Làm xong được chấm ngay, có đáp án và giải thích. Điểm thi thử được cộng vào bảng xếp hạng (tối đa 10 đề mỗi ngày).' : 'Graded instantly with answers and explanations; counts toward the leaderboard (10 a day).'}</p>
        <div className="mt-5 space-y-4">
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">{vi ? 'Môn' : 'Subject'}</p>
            <div className="flex flex-wrap gap-1.5">
              {(['math', 'physics', 'chemistry', 'cs', 'ai', 'mixed'] as Subject[]).map((s) => (
                <button key={s} type="button" className={chip(subject === s)} onClick={() => { setSubject(s); if (s === 'mixed') setSource('bank'); }}>{SUBJECT_LABEL[s][vi ? 0 : 1]}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">{vi ? 'Mức độ' : 'Level'}</p>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" className={chip(level === 'basic')} onClick={() => setLevel('basic')}>{vi ? 'Phổ thông (theo lớp)' : 'School (by grade)'}</button>
              <button type="button" className={chip(level === 'advanced')} onClick={() => setLevel('advanced')}>{vi ? 'Chuyên, HSG, olympic' : 'Gifted / olympiad'}</button>
            </div>
          </div>
          {level === 'basic' && source === 'ai' && (
            <label className="block text-sm text-slate-700">{vi ? 'Lớp' : 'Grade'}
              <select value={grade} onChange={(e) => setGrade(Number(e.target.value))} className="ml-2 rounded-lg border border-slate-200 px-2 py-1">
                {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </label>
          )}
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">{vi ? 'Nguồn câu hỏi' : 'Questions from'}</p>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" className={chip(source === 'bank')} onClick={() => setSource('bank')}>{vi ? 'Ngân hàng câu hỏi (có sẵn)' : 'Question bank'}</button>
              <button type="button" className={chip(source === 'ai')} disabled={!aiOn || subject === 'mixed'} onClick={() => setSource('ai')}>
                <Sparkles className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />{vi ? 'AI soạn đề mới' : 'AI writes a new exam'}
              </button>
            </div>
          </div>
          {source === 'ai' && (
            <input value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={120} placeholder={vi ? 'Chủ đề (không bắt buộc), ví dụ: tích phân, dao động điều hòa, este…' : 'Topic (optional)'}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          )}
          <div className="flex flex-wrap gap-4 text-sm text-slate-700">
            <label>{vi ? 'Số câu' : 'Questions'}
              <select value={count} onChange={(e) => { const n = Number(e.target.value); setCount(n); setMinutes(Math.round(n * 1.5)); }} className="ml-2 rounded-lg border border-slate-200 px-2 py-1">
                {[10, 15, 20, 25, 30, 40].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label>{vi ? 'Thời gian (phút)' : 'Minutes'}
              <input type="number" min={5} max={180} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className="ml-2 w-20 rounded-lg border border-slate-200 px-2 py-1" />
            </label>
          </div>
          {err && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{err}</p>}
          <button type="button" disabled={busy} onClick={() => void start()} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
            <Play className="h-4 w-4" aria-hidden="true" />{busy ? (source === 'ai' ? (vi ? 'AI đang soạn đề…' : 'AI is writing…') : '…') : vi ? 'Bắt đầu làm bài' : 'Start'}
          </button>
        </div>
      </section>
      <aside className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="flex items-center gap-2 font-semibold text-slate-950"><History className="h-4 w-4" aria-hidden="true" />{vi ? 'Đề đã làm' : 'Your attempts'}</h3>
        {!history.length && <p className="mt-2 text-sm text-slate-500">{vi ? 'Chưa có đề nào.' : 'None yet.'}</p>}
        <ul className="mt-2 divide-y divide-slate-100">
          {history.map((h) => (
            <li key={h.id}>
              <button type="button" onClick={() => void openOld(h.id)} className="flex w-full items-center justify-between gap-2 py-2 text-left text-sm hover:text-blue-700">
                <span>{SUBJECT_LABEL[h.subject][vi ? 0 : 1]}{h.source === 'ai' ? ' · AI' : ''}<span className="block text-xs text-slate-500">{new Date(h.startedAt).toLocaleString(vi ? 'vi-VN' : 'en-US')}</span></span>
                <span className="font-mono font-semibold">{h.correct === null ? (vi ? 'Đang làm' : 'Open') : `${h.correct}/${h.total}`}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Knowledge contests                                                  */
/* ------------------------------------------------------------------ */
type Div = 'div4' | 'div3' | 'div2' | 'div1' | 'gm';
const DIV_META: Record<Div, { name: string; cls: string; vi: string; en: string }> = {
  div4: { name: 'Div 4', cls: 'bg-slate-100 text-slate-700', vi: 'Trắc nghiệm 15 câu, 20 phút · nhập môn', en: '15 quick questions, 20 min' },
  div3: { name: 'Div 3', cls: 'bg-emerald-100 text-emerald-800', vi: 'Trắc nghiệm 15 câu, 25 phút · phổ thông', en: '15 questions, 25 min' },
  div2: { name: 'Div 2', cls: 'bg-blue-100 text-blue-800', vi: '7 bài, 90 phút · rating 800–2100', en: '7 problems, 90 min · 800–2100' },
  div1: { name: 'Div 1', cls: 'bg-violet-100 text-violet-800', vi: '6 bài, 120 phút · rating 1400–2600', en: '6 problems, 120 min · 1400–2600' },
  gm: { name: 'Div Grandmaster', cls: 'bg-rose-600 text-white', vi: '5 bài, 120 phút · rating 1900–3200', en: '5 problems, 120 min · 1900–3200' },
};
const DIV_ORDER: Div[] = ['div4', 'div3', 'div2', 'div1', 'gm'];
const DivBadge: React.FC<{ div?: Div | null }> = ({ div }) => div ? <span className={`mr-2 rounded-full px-2 py-0.5 text-xs font-semibold ${DIV_META[div].cls}`}>{DIV_META[div].name}</span> : null;

interface QContest { div?: Div | null; format?: 'mcq' | 'problems'; id: string; title: string; kind: 'weekly' | 'official'; subject: Subject; start: string; durationMin: number; count: number; participants: number; status: 'upcoming' | 'running' | 'ended'; mine: { correct: number; at: string } | null; classId?: string | null; className?: string | null; team?: boolean; myTeam?: { id: string; name: string; members: string[] } | null; canManage?: boolean; reminded?: boolean }
interface QStanding extends PubUser { rank: number; correct: number; ms: number }

const ContestsTab: React.FC<{ vi: boolean; openId: string | null; onOpen: (id: string | null) => void; onOpenProfile: (u: string) => void }> = ({ vi, openId, onOpen, onOpenProfile }) => {
  const api = useApi();
  const auth = useAuth();
  const now = useNow();
  const [list, setList] = useState<QContest[]>([]);
  const [canCreate, setCanCreate] = useState(false);
  const [detail, setDetail] = useState<{ contest: QContest; questions: PubQ[]; key: KeyRow[] | null; myAnswers: number[] | null; standings: QStanding[]; tasks?: RoundTask[]; myTasks?: Array<TaskState | null> | null; myUpsolve?: Array<TaskState | null> | null; upsolvers?: Array<{ username: string; displayName: string; solved: number; inContest: boolean }> } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [form, setForm] = useState({ title: '', subject: 'mixed' as Subject, start: '', durationMin: 30, count: 20, level: 'any', source: 'bank', div: '' });
  const [fSubject, setFSubject] = useState<Subject | 'all'>('all');
  const [fDiv, setFDiv] = useState<Div | 'all'>('all');

  const load = useCallback(() => {
    api<{ contests: QContest[]; canCreate: boolean }>('/api/quiz-contests').then((r) => { setList(r.contests); setCanCreate(r.canCreate); }).catch(() => undefined);
  }, [auth.token]); // eslint-disable-line react-hooks/exhaustive-deps
  const loadDetail = useCallback(() => {
    if (!openId) { setDetail(null); return; }
    api<NonNullable<typeof detail>>(`/api/quiz-contests/${openId}`).then(setDetail).catch((e) => setErr(errText(e, vi)));
  }, [openId, auth.token]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(load, [load]);
  useEffect(loadDetail, [loadDetail]);
  // Refresh when an upcoming contest starts.
  const startsAt = detail ? Date.parse(detail.contest.start) : 0;
  useEffect(() => {
    if (detail?.contest.status === 'upcoming' && now >= startsAt) loadDetail();
  }, [now, startsAt, detail?.contest.status, loadDetail]);

  const submit = async (answers: number[]) => {
    if (!detail) return;
    setBusy(true);
    try {
      await api(`/api/quiz-contests/${detail.contest.id}/submit`, { method: 'POST', body: { answers } });
      localStorage.removeItem(`principia_qc_${detail.contest.id}`);
      loadDetail(); load();
    } catch (e) { setErr(errText(e, vi)); } finally { setBusy(false); }
  };
  const create = async () => {
    setBusy(true); setErr('');
    try {
      await api('/api/quiz-contests', { method: 'POST', body: { ...form, div: form.div || undefined, start: new Date(form.start).toISOString() } });
      setForm({ ...form, title: '' }); load();
    } catch (e) { setErr(errText(e, vi)); } finally { setBusy(false); }
  };
  const remove = async (id: string) => {
    if (!window.confirm(vi ? 'Xoá kỳ thi này?' : 'Delete this contest?')) return;
    await api(`/api/quiz-contests/${id}`, { method: 'DELETE' }).catch(() => undefined);
    onOpen(null); load();
  };

  const statusLabel = (c: QContest) => c.status === 'running' ? (vi ? 'Đang diễn ra' : 'Running') : c.status === 'upcoming' ? (vi ? 'Sắp diễn ra' : 'Upcoming') : vi ? 'Đã kết thúc' : 'Ended';
  const statusCls = (c: QContest) => c.status === 'running' ? 'bg-emerald-600 text-white' : c.status === 'upcoming' ? 'bg-amber-100 text-amber-900' : 'bg-slate-100 text-slate-600';

  if (openId && detail) {
    const c = detail.contest;
    const start = Date.parse(c.start);
    const end = start + c.durationMin * 60_000;
    return (
      <div>
        <button type="button" onClick={() => onOpen(null)} className="mb-3 text-sm text-blue-700 hover:underline">← {vi ? 'Tất cả kỳ thi kiến thức' : 'All knowledge contests'}</button>
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <DivBadge div={c.div} /><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusCls(c)}`}>{statusLabel(c)}</span>
            <h2 className="mt-2 text-xl font-semibold text-slate-950">{c.title}</h2>
            <p className="text-sm text-slate-600">{SUBJECT_LABEL[c.subject][vi ? 0 : 1]} · {c.count} {c.format === 'problems' ? (vi ? 'bài' : 'problems') : vi ? 'câu' : 'questions'} · {c.durationMin} {vi ? 'phút' : 'min'} · {new Date(c.start).toLocaleString(vi ? 'vi-VN' : 'en-US')}</p>
          </div>
          <div className="text-right">
            {c.status === 'upcoming' && <p className="font-mono text-2xl font-semibold text-slate-900">{fmtClock(start - now)}</p>}
            {c.status === 'upcoming' && auth.user && (
              <button type="button" onClick={() => { void api(`/api/quiz-contests/${c.id}/remind`, { method: 'POST', body: { on: !c.reminded } }).then(() => { loadDetail(); if (!c.reminded && 'Notification' in window && Notification.permission === 'default') void Notification.requestPermission(); }); }}
                className={`mt-1 block rounded-full px-3 py-1 text-xs font-semibold ${c.reminded ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                {c.reminded ? (vi ? '🔔 Sẽ nhắc trước 30 phút' : '🔔 Reminder on') : (vi ? '🔔 Nhắc tôi trước 30 phút' : '🔔 Remind me')}
              </button>
            )}
            {c.status === 'running' && <p className="font-mono text-2xl font-semibold text-emerald-700">{fmtClock(end - now)}</p>}
            {(canCreate || c.canManage) && <button type="button" onClick={() => void remove(c.id)} className="mt-2 inline-flex items-center gap-1 text-xs text-rose-700 hover:underline"><Trash2 className="h-3.5 w-3.5" aria-hidden="true" />{vi ? 'Xoá' : 'Delete'}</button>}
          </div>
        </div>
        {err && <p role="alert" className="mb-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{err}</p>}
        {c.team && <TeamPanel vi={vi} contestId={c.id} myTeam={c.myTeam ?? null} ended={c.status === 'ended'} onChanged={() => { loadDetail(); load(); }} />}
        {c.format === 'problems' ? (
          c.status === 'upcoming' ? (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">{vi ? `Đề gồm ${c.count} bài, độ khó tăng dần, làm trong ${c.durationMin} phút như một vòng Codeforces/AtCoder. Mỗi bài nộp được nhiều lần; xếp hạng theo số bài giải được, bằng nhau thì so thời gian phạt.` : `${c.count} problems in ${c.durationMin} minutes, like a Codeforces round.`}</p>
          ) : (
            <DivRound vi={vi} contestId={c.id} status={c.status} signedIn={!!auth.user} tasks={detail.tasks ?? []} myTasks={detail.myTasks ?? null} myUpsolve={detail.myUpsolve ?? null} upsolvers={detail.upsolvers ?? []} standings={detail.standings as unknown as RoundStanding[]} onChanged={() => { loadDetail(); load(); }} onOpenProfile={onOpenProfile} />
          )
        ) : (<>
        {c.status === 'upcoming' && <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">{vi ? 'Đề sẽ hiện khi kỳ thi bắt đầu. Mỗi người được nộp một lần; xếp hạng theo số câu đúng, bằng nhau thì ai nộp sớm hơn đứng trên.' : 'Questions appear at the start. One submission each; ranked by correct answers, then by time.'}</p>}
        {c.status === 'running' && !auth.user && <SignInPrompt vi={vi} />}
        {c.status === 'running' && auth.user && !c.mine && detail.questions.length > 0 && (
          <Runner vi={vi} questions={detail.questions} deadline={end} storageKey={`principia_qc_${c.id}`} busy={busy} onSubmit={(a) => void submit(a)} />
        )}
        {c.mine && c.status === 'running' && (
          <p className="mb-4 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900">{vi ? `Bạn đã nộp bài: đúng ${c.mine.correct}/${c.count}. Đáp án hiện khi kỳ thi kết thúc.` : `Submitted: ${c.mine.correct}/${c.count}. Answers appear when the contest ends.`}</p>
        )}
        {detail.standings.length > 0 && (
          <section className="mt-6">
            <h3 className="mb-2 flex items-center gap-2 font-semibold text-slate-950"><Trophy className="h-4 w-4 text-amber-500" aria-hidden="true" />{vi ? 'Bảng xếp hạng' : 'Standings'}</h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs text-slate-500"><tr><th className="px-4 py-2">#</th><th className="px-4 py-2">{vi ? 'Thí sinh' : 'Name'}</th><th className="px-4 py-2">{vi ? 'Đúng' : 'Correct'}</th><th className="px-4 py-2">{vi ? 'Thời gian' : 'Time'}</th></tr></thead>
                <tbody>
                  {detail.standings.map((r) => (
                    <tr key={r.username} className="border-t border-slate-100"><td className="px-4 py-2 font-semibold">{r.rank}</td><td className="px-4 py-2"><UserChip u={r} onOpen={onOpenProfile} /></td><td className="px-4 py-2 font-mono">{r.correct}/{c.count}</td><td className="px-4 py-2 font-mono text-slate-500">{fmtClock(r.ms)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {c.status === 'ended' && detail.key && (
          <section className="mt-6">
            <h3 className="mb-2 font-semibold text-slate-950">{vi ? 'Đáp án và giải thích' : 'Answers and explanations'}</h3>
            <Review vi={vi} questions={detail.questions} answers={detail.myAnswers} keyRows={detail.key} />
          </section>
        )}
        </>)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
    <UpcomingDivContests onOpenContest={(id) => onOpen(id)} />
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <section>
        <p className="mb-3 text-sm text-slate-600">{vi ? 'Mỗi môn có kỳ thi riêng hằng tuần lúc 20:00: Toán thứ Ba, Vật lý thứ Tư, Hóa học thứ Năm, Tin học thứ Sáu. Mỗi kỳ chia 5 hạng. Div 4 và Div 3 là trắc nghiệm nhanh. Div 2, Div 1 và Div Grandmaster thi như một vòng Codeforces/AtCoder: 5–7 bài khó dần trong 90–120 phút, Tin học nộp code cho máy chấm, Toán/Lý/Hóa nộp đáp số, xếp hạng theo số bài giải được rồi đến thời gian phạt.' : 'Each subject has its own weekly contest at 20:00 (Vietnam time): Math Tue, Physics Wed, Chemistry Thu, CS Fri, in 5 divisions from Div 4 to Div Grandmaster.'}</p>
        <div className="mb-3 grid gap-2 sm:grid-cols-5">
          {DIV_ORDER.map((d) => (
            <button key={d} type="button" onClick={() => setFDiv(fDiv === d ? 'all' : d)} className={`rounded-xl border p-2 text-left text-xs ${fDiv === d ? 'border-blue-500 ring-2 ring-blue-200' : 'border-slate-200'} bg-white`}>
              <DivBadge div={d} /><span className="mt-1 block text-slate-600">{vi ? DIV_META[d].vi : DIV_META[d].en}</span>
            </button>
          ))}
        </div>
        <div className="mb-4 flex flex-wrap gap-2">
          {(['all', 'math', 'physics', 'chemistry', 'cs'] as const).map((sj) => (
            <button key={sj} type="button" onClick={() => setFSubject(sj)} className={`rounded-full px-3 py-1 text-sm ${fSubject === sj ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
              {sj === 'all' ? (vi ? 'Tất cả môn' : 'All subjects') : SUBJECT_LABEL[sj][vi ? 0 : 1]}
            </button>
          ))}
        </div>
        <CustomContestForm vi={vi} onCreated={(id) => { load(); onOpen(id); }} />
        <ul className="space-y-3">
          {list.filter((c) => (fSubject === 'all' || c.subject === fSubject) && (fDiv === 'all' || c.div === fDiv)).map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => onOpen(c.id)} className="flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-blue-300">
                <span>
                  <DivBadge div={c.div} />
                  <span className={`mr-2 rounded-full px-2 py-0.5 text-xs font-semibold ${statusCls(c)}`}>{statusLabel(c)}</span>
                  <span className="font-semibold text-slate-950">{c.title}</span>
                  <span className="mt-1 block text-xs text-slate-500">{SUBJECT_LABEL[c.subject][vi ? 0 : 1]} · {c.count} {c.format === 'problems' ? (vi ? 'bài' : 'problems') : vi ? 'câu' : 'q'} · {c.durationMin} {vi ? 'phút' : 'min'} · {new Date(c.start).toLocaleString(vi ? 'vi-VN' : 'en-US')} · {c.participants} {vi ? 'người thi' : 'entrants'}</span>
                </span>
                {c.mine && <span className="font-mono text-sm font-semibold text-emerald-700">{c.mine.correct}/{c.count}</span>}
              </button>
            </li>
          ))}
        </ul>
      </section>
      {canCreate && (
        <aside className="h-fit rounded-2xl border border-amber-200 bg-amber-50/50 p-5">
          <h3 className="flex items-center gap-2 font-semibold text-slate-950"><Plus className="h-4 w-4" aria-hidden="true" />{vi ? 'Tạo kỳ thi kiến thức (admin)' : 'New knowledge contest (admin)'}</h3>
          <div className="mt-3 space-y-2 text-sm">
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={vi ? 'Tên kỳ thi' : 'Title'} className="w-full rounded-lg border border-slate-200 px-3 py-2" />
            <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value as Subject })} className="w-full rounded-lg border border-slate-200 px-3 py-2">
              {(['mixed', 'math', 'physics', 'chemistry', 'cs', 'ai'] as Subject[]).map((s) => <option key={s} value={s}>{SUBJECT_LABEL[s][vi ? 0 : 1]}</option>)}
            </select>
            <select value={form.div} onChange={(e) => setForm({ ...form, div: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2">
              <option value="">{vi ? 'Không chia Div' : 'No division'}</option>
              {DIV_ORDER.map((d) => <option key={d} value={d}>{DIV_META[d].name}</option>)}
            </select>
            <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2">
              <option value="any">{vi ? 'Mọi mức độ' : 'Any level'}</option><option value="basic">{vi ? 'Phổ thông' : 'Basic'}</option><option value="advanced">{vi ? 'Chuyên' : 'Advanced'}</option>
            </select>
            <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2">
              <option value="bank">{vi ? 'Lấy từ ngân hàng câu hỏi' : 'From the bank'}</option><option value="ai">{vi ? 'AI soạn đề mới (một môn)' : 'AI writes new questions'}</option>
            </select>
            <label className="block">{vi ? 'Bắt đầu' : 'Start'}<input type="datetime-local" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
            <div className="flex gap-2">
              <label className="flex-1">{vi ? 'Phút' : 'Minutes'}<input type="number" min={5} max={240} value={form.durationMin} onChange={(e) => setForm({ ...form, durationMin: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
              <label className="flex-1">{vi ? 'Số câu' : 'Questions'}<input type="number" min={5} max={50} value={form.count} onChange={(e) => setForm({ ...form, count: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
            </div>
            {err && <p role="alert" className="text-rose-700">{err}</p>}
            <button type="button" disabled={busy || !form.start} onClick={() => void create()} className="w-full rounded-lg bg-blue-600 px-3 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{vi ? 'Tạo kỳ thi' : 'Create'}</button>
          </div>
        </aside>
      )}
    </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
export const ExamsView: React.FC<{ sub: string | null; onNavigate: (sub: string | null) => void; onOpenPractice: () => void; onOpenProfile: (u: string) => void; onOpenContest: (id: string) => void; onOpenPaper: (subject: ExamSubject, paper: string) => void }> = ({ sub, onNavigate, onOpenPractice, onOpenProfile, onOpenContest, onOpenPaper }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const tab: Tab = sub?.startsWith('contests') ? 'contests' : sub === 'mock' ? 'mock' : 'library';
  const contestId = sub?.startsWith('contests/') ? sub.slice('contests/'.length) : null;
  const [preset, setPreset] = useState<{ subject: Subject; level: 'basic' | 'advanced'; topic: string } | null>(null);
  const tabs: Array<[Tab, React.ComponentType<{ className?: string }>, string, string]> = useMemo(() => [
    ['library', Library, 'Thư viện đề thi', 'Exam library'],
    ['mock', ScrollText, 'Thi thử có giờ', 'Timed mock exams'],
    ['contests', Swords, 'Kỳ thi kiến thức', 'Knowledge contests'],
  ], []);
  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6">
      <div className="mb-5">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950">{vi ? 'Đề thi' : 'Exams'}</h1>
        <p className="mt-1 text-sm text-slate-600">{vi ? 'Kho đề Toán, Lý, Hóa, Tin từ HSG tỉnh đến olympic quốc tế, đề thi thử chấm tự động và kỳ thi kiến thức hằng tuần.' : 'Exam archive from school to international olympiads, auto-graded mock exams and weekly knowledge contests.'}</p>
      </div>
      <div role="tablist" className="mb-6 flex flex-wrap gap-1.5">
        {tabs.map(([id, Icon, v, e]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => onNavigate(id === 'library' ? null : id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${tab === id ? 'bg-blue-700 text-white' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>
            <Icon className="h-4 w-4" aria-hidden="true" />{vi ? v : e}
          </button>
        ))}
      </div>
      {tab === 'library' && (
        <LibraryTab vi={vi} onOpenContest={onOpenContest} onOpenPaper={onOpenPaper} onPractice={(e) => {
          if (e.subject === 'cs') return onOpenPractice();
          setPreset({ subject: e.subject, level: e.level, topic: e.name.vi });
          onNavigate('mock');
        }} />
      )}
      {tab === 'mock' && <MockTab vi={vi} preset={preset} />}
      {tab === 'contests' && <ContestsTab vi={vi} openId={contestId} onOpen={(id) => onNavigate(id ? `contests/${id}` : 'contests')} onOpenProfile={onOpenProfile} />}
    </div>
  );
};

export default ExamsView;
