import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Clock } from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';
import { errText, SignInPrompt, useApi } from '../../community/shared';
import { useI18n } from '../../i18n/core';
import { MathText } from '../MathText';
import { field, primary } from '../chat/ui';
import { answerHint } from './shared';
import type { TestView } from './types';

interface Sitting { round: number; endsAt: string; now: string; questions: Array<{ q: string; count: number }> }

/** A student sits one round of a class test. */
export const ClassTestRun: React.FC<{ testId: string; onBack: () => void }> = ({ testId, onBack }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const auth = useAuth();
  const api = useApi();
  const [info, setInfo] = useState<{ test: TestView; className: string; isTeacher: boolean } | null>(null);
  const [run, setRun] = useState<(Sitting & { end: number }) | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [score, setScore] = useState<{ correct: number; total: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now());
  const key = `principia_test_${testId}`;

  const load = useCallback(() => { if (auth.user) api<NonNullable<typeof info>>(`/api/gap/tests/${testId}`).then(setInfo).catch((e) => setError(errText(e, vi))); }, [testId, auth.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(load, [load]);
  useEffect(() => { if (!run) return; const t = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(t); }, [run]);

  const act = async (fn: () => Promise<void>) => { setBusy(true); setError(''); try { await fn(); } catch (e) { setError(errText(e, vi)); } finally { setBusy(false); } };
  const begin = () => act(async () => {
    const r = await api<Sitting>(`/api/gap/tests/${testId}/start`, { method: 'POST' });
    let saved: { round: number; answers: string[] } | null = null;
    try { saved = JSON.parse(localStorage.getItem(key) || 'null'); } catch { /* ignore */ }
    setAnswers(saved?.round === r.round && saved.answers.length === r.questions.length ? saved.answers : r.questions.map(() => ''));
    // The device clock may be off, so count down from the server's.
    setNow(Date.now());
    setRun({ ...r, end: Date.now() + Date.parse(r.endsAt) - Date.parse(r.now) });
  });
  const submit = () => act(async () => {
    setScore(await api(`/api/gap/tests/${testId}/submit`, { body: { answers } }));
    try { localStorage.removeItem(key); } catch { /* ignore */ }
    setRun(null); load();
  });
  const change = (i: number, v: string) => { const next = answers.map((x, j) => (j === i ? v : x)); setAnswers(next); try { localStorage.setItem(key, JSON.stringify({ round: run!.round, answers: next })); } catch { /* ignore */ } };
  const left = run ? Math.max(0, Math.floor((run.end - now) / 1000)) : 0;
  useEffect(() => { if (run && now >= run.end && !busy && !error) void submit(); }, [run, now]); // eslint-disable-line react-hooks/exhaustive-deps

  const t = info?.test;
  const round = t?.rounds[t.rounds.length - 1];
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-blue-700"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{vi ? 'Bản đồ kiến thức' : 'Knowledge map'}</button>
      {!auth.user && <SignInPrompt vi={vi} />}
      {error && <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800" role="alert">{error}</p>}
      {t && round && (
        <>
          <h1 className="font-display text-2xl font-semibold text-slate-950">{t.title}</h1>
          <p className="mb-5 text-sm text-slate-600">{info!.className} · {vi ? `lần ${t.rounds.length}` : `round ${t.rounds.length}`} · {t.total} {vi ? 'câu' : 'questions'} · {t.minutes} {vi ? 'phút' : 'min'}</p>
          {score && <div className="mb-5 rounded-2xl bg-blue-50 p-5 text-blue-950" role="status"><p className="font-display text-2xl font-semibold">{vi ? 'Bạn đúng' : 'You got'} {score.correct}/{score.total}</p><p className="mt-1 text-sm">{vi ? 'Kết quả đã được cộng vào bản đồ kiến thức của bạn.' : 'Your knowledge map has been updated.'}</p></div>}
          {run ? (
            <form onSubmit={(e) => { e.preventDefault(); const blank = answers.filter((x) => !x.trim()).length; if (!blank || window.confirm(vi ? `Còn ${blank} câu chưa làm. Nộp luôn?` : `${blank} questions are blank. Submit?`)) void submit(); }}>
              <p className={`sticky top-16 z-10 mb-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold tabular-nums ${left < 60 ? 'text-rose-700' : 'text-slate-900'}`} role="timer"><Clock className="h-4 w-4" aria-hidden="true" />{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
              <ol className="space-y-4">
                {run.questions.map((q, i) => (
                  <li key={i} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex gap-2 text-slate-950"><span className="font-semibold">{i + 1}.</span><MathText text={q.q} className="min-w-0 flex-1" /></div>
                    <label className="mt-3 block text-xs text-slate-600">{answerHint(q.count, vi)}<input value={answers[i]} onChange={(e) => change(i, e.target.value)} autoComplete="off" className={`${field} mt-1`} /></label>
                  </li>
                ))}
              </ol>
              <button type="submit" disabled={busy} className={`${primary} mt-5`}>{vi ? 'Nộp bài' : 'Submit'}</button>
            </form>
          ) : info!.isTeacher ? <p className="text-sm text-slate-600">{vi ? 'Bạn là giáo viên của lớp. Xem kết quả ở trang Lớp học.' : 'You teach this class. See the results on the class page.'}</p>
            : round.mine?.submittedAt ? !score && <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-700">{vi ? `Bạn đã nộp lần này, được ${round.mine.score} điểm trên thang 10.` : `Submitted, ${round.mine.score} out of 10.`}</p>
            : round.closedAt ? <p className="text-sm text-slate-600">{vi ? 'Lần kiểm tra này đã đóng.' : 'This round is closed.'}</p>
            : (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-700">
                <p>{vi ? 'Tự làm, không hỏi AI và không dùng máy tính để kết quả đúng với sức của bạn. Đồng hồ chạy ngay khi bấm bắt đầu và không dừng lại.' : 'Work alone and without AI so the result is really yours. The clock starts at once and does not stop.'}</p>
                <button type="button" onClick={() => void begin()} disabled={busy} className={`${primary} mt-4`}>{round.mine ? (vi ? 'Làm tiếp' : 'Continue') : vi ? 'Bắt đầu làm bài' : 'Start'}</button>
              </div>
            )}
        </>
      )}
    </div>
  );
};
