import React, { useEffect, useState } from 'react';
import { CheckCircle2, ClipboardCheck, Loader2, RotateCcw, XCircle } from 'lucide-react';
import quizzesJson from '../data/quizzes.json';
import { markLectureDone, saveQuizScore } from '../data/lectures/progress';
import { useI18n } from '../i18n/core';
import { practiceApi } from '../practice/api';
import { MathText } from './MathText';
import { useToast } from './Toasts';

interface Question {
  q: string;
  o: string[];
  a: number;
  e: string;
}

const QUIZZES = quizzesJson as Record<string, Question[]>;

const S = {
  vi: {
    title: 'Kiểm tra nhanh',
    intro: 'Trả lời {n} câu để kiểm tra bạn đã nắm bài. Đúng từ 2/3 trở lên sẽ tự đánh dấu “đã học”.',
    submit: 'Nộp bài',
    retry: 'Làm lại',
    score: 'Bạn đúng {c}/{t} câu',
    best: 'Điểm cao nhất: {b}/{t}',
    gained: 'Quiz: +{n} điểm',
    answerAll: 'Hãy trả lời hết các câu.',
    pass: 'Đạt! Bài giảng đã được đánh dấu là đã học.',
  },
  en: {
    title: 'Quick check',
    intro: 'Answer {n} questions to check your understanding. 2/3 or better marks the lecture as studied.',
    submit: 'Submit',
    retry: 'Try again',
    score: 'You got {c}/{t}',
    best: 'Best score: {b}/{t}',
    gained: 'Quiz: +{n} points',
    answerAll: 'Please answer every question.',
    pass: 'Passed! The lecture is now marked as studied.',
  },
  zh: {
    title: '快速测验',
    intro: '回答 {n} 道题检验掌握程度。答对 2/3 及以上会自动标记为已学。',
    submit: '提交',
    retry: '重做',
    score: '答对 {c}/{t} 题',
    best: '最高分：{b}/{t}',
    gained: '测验：+{n} 分',
    answerAll: '请回答所有问题。',
    pass: '通过！本课已标记为已学。',
  },
};

export const LectureQuiz: React.FC<{ lectureId: string; best?: { best: number; total: number } }> = ({ lectureId, best }) => {
  const { lang } = useI18n();
  const s = lang === 'vi' ? S.vi : lang === 'zh' ? S.zh : S.en;
  const toast = useToast();
  const questions = QUIZZES[lectureId];
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<{ correct: number; total: number; results: Array<{ ok: boolean; answer: number }> } | null>(null);
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState(false);

  useEffect(() => {
    setAnswers([]);
    setResult(null);
    setWarn(false);
  }, [lectureId]);

  if (!questions?.length) return null;

  const submit = async () => {
    if (answers.filter((a) => a !== undefined).length < questions.length) {
      setWarn(true);
      return;
    }
    setWarn(false);
    setBusy(true);
    let res: { correct: number; total: number; results: Array<{ ok: boolean; answer: number }>; gained: number };
    try {
      res = await practiceApi.quiz(lectureId, answers);
    } catch {
      // Offline: grade on this device.
      const results = questions.map((q, i) => ({ ok: answers[i] === q.a, answer: q.a }));
      res = { correct: results.filter((r) => r.ok).length, total: questions.length, results, gained: 0 };
    }
    setBusy(false);
    setResult(res);
    saveQuizScore(lectureId, res.correct, res.total);
    if (res.correct * 3 >= res.total * 2) markLectureDone(lectureId);
    if (res.gained > 0) toast.push(s.gained.replace('{n}', String(res.gained)), 'points');
  };

  return (
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5" aria-labelledby={`quiz-${lectureId}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id={`quiz-${lectureId}`} className="flex items-center gap-2 text-lg font-semibold text-slate-950">
            <ClipboardCheck className="h-5 w-5 text-blue-600" aria-hidden="true" />
            {s.title}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{s.intro.replace('{n}', String(questions.length))}</p>
        </div>
        {best && (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {s.best.replace('{b}', String(best.best)).replace('{t}', String(best.total))}
          </span>
        )}
      </div>

      <ol className="mt-4 space-y-5">
        {questions.map((q, i) => {
          const r = result?.results[i];
          return (
            <li key={i}>
              <div className="flex gap-2 text-[15px] font-medium text-slate-900">
                <span className="shrink-0">{i + 1}.</span>
                <MathText text={q.q} className="min-w-0 flex-1" />
              </div>
              <div role="radiogroup" aria-label={`${s.title} ${i + 1}`} className="mt-2 grid gap-2 sm:grid-cols-2">
                {q.o.map((opt, k) => {
                  const chosen = answers[i] === k;
                  const isRight = r && r.answer === k;
                  const isWrongPick = r && chosen && !r.ok;
                  return (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={chosen}
                      disabled={!!result}
                      onClick={() => setAnswers((prev) => {
                        const next = [...prev];
                        next[i] = k;
                        return next;
                      })}
                      className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-left text-sm transition ${
                        isRight
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                          : isWrongPick
                            ? 'border-red-300 bg-red-50 text-red-900'
                            : chosen
                              ? 'border-blue-400 bg-blue-50 text-blue-900'
                              : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="mt-0.5 font-mono text-xs text-slate-500">{String.fromCharCode(65 + k)}</span>
                      <MathText text={opt} className="min-w-0 flex-1" />
                    </button>
                  );
                })}
              </div>
              {r && (
                <div className={`mt-2 flex gap-2 rounded-lg px-3 py-2 text-sm ${r.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'}`}>
                  {r.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
                  <MathText text={q.e} className="min-w-0 flex-1" />
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {result ? (
          <>
            <span className={`text-sm font-semibold ${result.correct * 3 >= result.total * 2 ? 'text-emerald-700' : 'text-amber-700'}`}>
              {s.score.replace('{c}', String(result.correct)).replace('{t}', String(result.total))}
              {result.correct * 3 >= result.total * 2 ? ` · ${s.pass}` : ''}
            </span>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setAnswers([]);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {s.retry}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={submit}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {s.submit}
            </button>
            {warn && <span className="text-sm text-amber-700">{s.answerAll}</span>}
          </>
        )}
      </div>
    </section>
  );
};

export default LectureQuiz;
