import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, Code2, ExternalLink, Loader2, NotebookPen, Sparkles, Trophy } from 'lucide-react';
import { markLectureExercise, useLectureExercises } from '../data/lectures/progress';
import type { Lecture } from '../data/lectures';
import { CODE_PROBLEMS } from '../data/codeProblems';
import { externalProblemsFor, PLATFORM_STYLE } from '../data/externalProblems';
import { useI18n } from '../i18n/core';
import { exerciseApi, lectureApi, PracticeApiError, type ExerciseGrade, type LectureAiExercise, type LectureCfProblem } from '../practice/api';
import { MathText } from './MathText';
import { useToast } from './Toasts';

const S = {
  vi: {
    title: 'Bài tập luyện tập',
    intro: '{n} bài cho chuyên đề này: bài tự luận được gia sư AI chấm theo thang 10, bài code chấm tự động và bài Codeforces theo đúng chủ đề.',
    ai: 'Bài tự luận (AI chấm)',
    code: 'Bài code chấm tự động',
    cf: 'Bài Codeforces theo chủ đề',
    ext: 'Bài chọn lọc trên CSES, AtCoder, LeetCode, Luogu, AOJ, SPOJ, VNOJ',
    more: 'Tìm thêm bài cùng chủ đề trên:',
    level: ['', 'Cơ bản', 'Vận dụng', 'Nâng cao'],
    placeholder: 'Trình bày lời giải của bạn. Công thức viết trong $...$, ví dụ $x^2+1$.',
    submit: 'Nộp để AI chấm',
    grading: 'Đang chấm…',
    score: 'Điểm: {s}/10',
    gained: 'Bài tập: +{n} điểm',
    showSolution: 'Xem đáp án và lời giải',
    answer: 'Đáp số',
    solution: 'Lời giải',
    generating: 'Gia sư AI đang soạn bài tập cho chuyên đề này. Mở lại bài sau ít phút để thấy đủ bộ.',
    noAi: 'Máy chủ chưa có khoá Gemini nên chưa soạn được bài tự luận.',
    marked: 'Đã làm',
    mark: 'Đánh dấu đã làm',
    searchMore: 'Tìm thêm trên Codeforces',
    open: 'Mở bài',
    solved: 'Đã giải {d}/{t}',
    empty: 'Hãy nhập bài làm trước khi nộp.',
    rate: 'Bạn nộp hơi nhanh, đợi vài giây rồi thử lại.',
    failed: 'Chưa chấm được, thử lại sau.',
    loading: 'Đang tải bài tập…',
  },
  en: {
    title: 'Practice exercises',
    intro: '{n} exercises for this topic: written problems graded out of 10 by the AI tutor, auto-judged code problems and matching Codeforces problems.',
    ai: 'Written problems (AI graded)',
    code: 'Auto-judged code problems',
    cf: 'Codeforces problems on this topic',
    ext: 'Hand-picked problems on CSES, AtCoder, LeetCode, Luogu, AOJ, SPOJ, VNOJ',
    more: 'Find more on:',
    level: ['', 'Basic', 'Applied', 'Advanced'],
    placeholder: 'Write your solution. Put math in $...$, e.g. $x^2+1$.',
    submit: 'Submit for AI grading',
    grading: 'Grading…',
    score: 'Score: {s}/10',
    gained: 'Exercise: +{n} points',
    showSolution: 'Show answer and solution',
    answer: 'Answer',
    solution: 'Solution',
    generating: 'The AI tutor is writing exercises for this topic. Reopen the lecture in a few minutes for the full set.',
    noAi: 'The server has no Gemini key yet, so written problems are not available.',
    marked: 'Done',
    mark: 'Mark as done',
    searchMore: 'Find more on Codeforces',
    open: 'Open',
    solved: 'Solved {d}/{t}',
    empty: 'Write your answer first.',
    rate: 'Too fast, wait a few seconds and try again.',
    failed: 'Could not grade right now, try again later.',
    loading: 'Loading exercises…',
  },
};

type Graded = { grade: ExerciseGrade; answer: string; solution: string };

const AiCard: React.FC<{ lectureId: string; ex: LectureAiExercise; index: number; done: boolean; s: typeof S.vi; lang: string }> = ({ lectureId, ex, index, done, s, lang }) => {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [res, setRes] = useState<Graded | null>(null);
  const [showSol, setShowSol] = useState(false);

  const submit = async () => {
    if (!text.trim()) return setErr(s.empty);
    setErr('');
    setBusy(true);
    try {
      const r = await exerciseApi.grade({ id: ex.id, answer: text, lang });
      setRes(r);
      if (r.grade.verdict === 'correct' || (r.grade.finalAnswerCorrect && r.grade.score >= 5)) markLectureExercise(lectureId, ex.id);
      if (r.gained > 0) toast.push(s.gained.replace('{n}', String(r.gained)), 'points');
    } catch (e) {
      setErr(e instanceof PracticeApiError && e.status === 429 ? s.rate : s.failed);
    } finally {
      setBusy(false);
    }
  };

  const tone = ['', 'bg-emerald-50 text-emerald-700', 'bg-blue-50 text-blue-700', 'bg-rose-50 text-rose-700'][ex.level] ?? '';
  return (
    <li className="rounded-xl border border-slate-200 bg-white">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3 text-left">
        <span className="font-mono text-xs text-slate-500">{index + 1}</span>
        <span className="min-w-0 flex-1 text-sm font-semibold text-slate-900">{ex.title}</span>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${tone}`}>{s.level[ex.level]}</span>
        {done && <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-label={s.marked} />}
        <ChevronDown className={`h-4 w-4 text-slate-400 transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div className="border-t border-slate-100 px-4 pb-4 pt-3">
          <MathText text={ex.statement} className="text-[15px] leading-relaxed text-slate-800" />
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            placeholder={s.placeholder}
            className="mt-3 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button type="button" onClick={submit} disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
              {busy ? s.grading : s.submit}
            </button>
            {err && <span className="text-sm text-amber-700">{err}</span>}
          </div>
          {res && (
            <div className={`mt-3 rounded-lg p-3 text-sm ${res.grade.score >= 8 ? 'bg-emerald-50 text-emerald-900' : res.grade.score >= 5 ? 'bg-blue-50 text-blue-900' : 'bg-amber-50 text-amber-900'}`}>
              <p className="font-semibold">{s.score.replace('{s}', String(res.grade.score))}</p>
              <MathText text={res.grade.summary} className="mt-1" />
              {res.grade.steps.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {res.grade.steps.map((st, i) => (
                    <li key={i} className="flex gap-2">
                      <span aria-hidden="true">{st.ok ? '✓' : '✗'}</span>
                      <MathText text={st.comment} className="min-w-0 flex-1" />
                    </li>
                  ))}
                </ul>
              )}
              {res.grade.advice && <MathText text={res.grade.advice} className="mt-2 italic" />}
              <button type="button" onClick={() => setShowSol((v) => !v)} className="mt-2 text-sm font-semibold text-blue-700 hover:underline">{s.showSolution}</button>
              {showSol && (
                <div className="mt-2 space-y-2 rounded-lg bg-white/70 p-3 text-slate-800">
                  <p><span className="font-semibold">{s.answer}: </span><MathText text={res.answer} /></p>
                  <div><p className="font-semibold">{s.solution}</p><MathText text={res.solution} /></div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </li>
  );
};

export const LectureExercises: React.FC<{ lecture: Lecture; onOpenPractice: (id: string) => void }> = ({ lecture, onOpenPractice }) => {
  const { lang } = useI18n();
  const s = lang === 'vi' ? S.vi : S.en;
  const doneMap = useLectureExercises();
  const done = new Set(doneMap[lecture.id] ?? []);
  const [data, setData] = useState<{ id: string; ai: LectureAiExercise[]; cf: LectureCfProblem[]; cfSearch?: string; generating: boolean; aiAvailable: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  const external = externalProblemsFor(lecture);
  const code = (lecture.practice ?? []).map((id) => CODE_PROBLEMS.find((p) => p.id === id)).filter(Boolean) as typeof CODE_PROBLEMS;

  useEffect(() => {
    let alive = true;
    setLoading(true);
    lectureApi
      .exercises(lecture.id)
      .then((r) => alive && setData({ id: lecture.id, ...r }))
      .catch(() => alive && setData(null))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [lecture.id]);

  const d = data?.id === lecture.id ? data : null;
  const ai = d?.ai ?? [];
  const cf = d?.cf ?? [];
  const total = ai.length + cf.length + code.length + external.problems.length;
  const solvedCount = ai.filter((e) => done.has(e.id)).length + cf.filter((p) => done.has(`cf:${p.contestId}${p.index}`)).length + external.problems.filter((p) => done.has(`${p.platform}:${p.code}`)).length;
  const markable = ai.length + cf.length + external.problems.length;

  return (
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5" aria-labelledby={`ex-${lecture.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id={`ex-${lecture.id}`} className="flex items-center gap-2 text-lg font-semibold text-slate-950">
            <NotebookPen className="h-5 w-5 text-blue-600" aria-hidden="true" />
            {s.title}
          </h2>
          {total > 0 && <p className="mt-1 text-sm text-slate-600">{s.intro.replace('{n}', String(total))}</p>}
        </div>
        {markable > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            {s.solved.replace('{d}', String(solvedCount)).replace('{t}', String(markable))}
          </span>
        )}
      </div>

      {loading && !d && <p className="mt-4 flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />{s.loading}</p>}
      {d?.generating && <p className="mt-3 flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-800"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />{s.generating}</p>}
      {d && !d.aiAvailable && ai.length === 0 && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{s.noAi}</p>}

      {code.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800"><Code2 className="h-4 w-4 text-blue-600" aria-hidden="true" />{s.code} ({code.length})</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {code.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => onOpenPractice(p.id)} className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2 text-left text-sm text-slate-800 hover:border-blue-300 hover:bg-blue-50">
                  <span>{lang === 'vi' ? p.title.vi : p.title.en}</span>
                  <span className="text-xs text-slate-500">{p.difficulty}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {ai.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800"><Sparkles className="h-4 w-4 text-violet-600" aria-hidden="true" />{s.ai} ({ai.length})</h3>
          <ol className="space-y-2">
            {ai.map((ex, i) => <AiCard key={ex.id} lectureId={lecture.id} ex={ex} index={i} done={done.has(ex.id)} s={s} lang={lang} />)}
          </ol>
        </div>
      )}

      {external.problems.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800"><ExternalLink className="h-4 w-4 text-blue-600" aria-hidden="true" />{s.ext} ({external.problems.length})</h3>
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {external.problems.map((p) => {
              const key = `${p.platform}:${p.code}`;
              const isDone = done.has(key);
              return (
                <li key={key} className="flex flex-wrap items-center gap-2 px-3 py-2 text-sm">
                  <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${PLATFORM_STYLE[p.platform].cls}`}>{PLATFORM_STYLE[p.platform].label}</span>
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 font-medium text-blue-700 hover:underline">{p.name}</a>
                  <button type="button" aria-pressed={isDone} onClick={() => !isDone && markLectureExercise(lecture.id, key)}
                    className={`rounded-lg px-2 py-1 text-xs font-semibold ${isDone ? 'bg-emerald-50 text-emerald-700' : 'border border-slate-300 text-slate-700 hover:bg-slate-50'}`}>
                    {isDone ? `✓ ${s.marked}` : s.mark}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {cf.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800"><ExternalLink className="h-4 w-4 text-blue-600" aria-hidden="true" />{s.cf} ({cf.length})</h3>
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {cf.map((p) => {
              const key = `cf:${p.contestId}${p.index}`;
              const isDone = done.has(key);
              return (
                <li key={key} className="flex flex-wrap items-center gap-2 px-3 py-2 text-sm">
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 font-medium text-blue-700 hover:underline">
                    {p.contestId}{p.index}. {p.name}
                  </a>
                  {p.rating && <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">{p.rating}</span>}
                  <span className="hidden text-xs text-slate-500 sm:inline">{p.tags.join(', ')}</span>
                  <button
                    type="button"
                    aria-pressed={isDone}
                    onClick={() => !isDone && markLectureExercise(lecture.id, key)}
                    className={`rounded-lg px-2 py-1 text-xs font-semibold ${isDone ? 'bg-emerald-50 text-emerald-700' : 'border border-slate-300 text-slate-700 hover:bg-slate-50'}`}
                  >
                    {isDone ? `✓ ${s.marked}` : s.mark}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {(external.searches.length > 0 || d?.cfSearch) && (
        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-600">{s.more}</span>
          {d?.cfSearch && <a href={d.cfSearch} target="_blank" rel="noopener noreferrer" className={`rounded-full px-2.5 py-1 text-xs font-semibold hover:opacity-80 ${PLATFORM_STYLE.codeforces.cls}`}>Codeforces ↗</a>}
          {external.searches.filter((x) => x.platform !== 'wiki').map((x) => (
            <a key={x.label} href={x.url} target="_blank" rel="noopener noreferrer" className={`rounded-full px-2.5 py-1 text-xs font-semibold hover:opacity-80 ${PLATFORM_STYLE[x.platform].cls}`}>{x.label} ↗</a>
          ))}
        </div>
      )}
      {external.searches.some((x) => x.platform === 'wiki') && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-600">{lang === 'vi' ? 'Đọc thêm lý thuyết:' : 'Read more theory:'}</span>
          {external.searches.filter((x) => x.platform === 'wiki').map((x) => (
            <a key={x.label} href={x.url} target="_blank" rel="noopener noreferrer" className={`rounded-full px-2.5 py-1 text-xs font-semibold hover:opacity-80 ${PLATFORM_STYLE.wiki.cls}`}>{x.label} ↗</a>
          ))}
        </div>
      )}
    </section>
  );
};

export default LectureExercises;
