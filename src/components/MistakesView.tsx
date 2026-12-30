import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Code2, Loader2, NotebookPen, Sparkles, Trash2, XCircle } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { errText, SignInPrompt, timeAgo, useApi } from '../community/shared';
import { useI18n } from '../i18n/core';
import { field, primary, secondary, smallBtn } from './chat/ui';
import { answerHint } from './gaps/shared';
import { MathText } from './MathText';

interface Mistake {
  key: string; kind: 'mcq' | 'exercise' | 'code'; subject: string; title: string; q: string; o: string[] | null; mine: number | null; ref: string | null; numeric: number;
  at: string; times: number; box: number; due: string; done: string | null;
}
interface Analysis { at: string; count: number; patterns: Array<{ title: string; why: string; advice: string; keys: string[] }> }
interface Reply { ok: boolean | null; answer: number | null; explanation: string; solution: { answer: string; solution: string } | null; mistake: Mistake }
const SUBJECT: Record<string, [string, string]> = { math: ['Toán', 'Maths'], physics: ['Vật lý', 'Physics'], chemistry: ['Hóa học', 'Chemistry'], cs: ['Tin học', 'Computing'], ai: ['AI', 'AI'], mixed: ['Tổng hợp', 'Mixed'], other: ['Khác', 'Other'] };
type Show = 'due' | 'open' | 'done';

export const MistakesView: React.FC<{ onOpenProblem: (id: string) => void; onOpenExams: () => void; onAskTutor: (prompt: string) => void }> = ({ onOpenProblem, onOpenExams, onAskTutor }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const auth = useAuth();
  const api = useApi();
  const [list, setList] = useState<Mistake[] | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [ai, setAi] = useState(false);
  const [show, setShow] = useState<Show>('due');
  const [subject, setSubject] = useState('all');
  const [open, setOpen] = useState<string | null>(null);
  const [replies, setReplies] = useState<Record<string, Reply>>({});
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    if (auth.user) api<{ mistakes: Mistake[]; analysis: Analysis | null; ai: boolean }>('/api/mistakes').then((r) => {
      setList(r.mistakes); setAnalysis(r.analysis); setAi(r.ai);
      if (!r.mistakes.some((m) => !m.done && Date.parse(m.due) <= Date.now())) setShow('open');
    }).catch((e) => setError(errText(e, vi)));
  }, [auth.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(load, [load]);

  const name = (s: string) => (SUBJECT[s] ?? SUBJECT.other)[vi ? 0 : 1];
  const isDue = (m: Mistake) => !m.done && Date.parse(m.due) <= Date.now();
  const all = list ?? [];
  const subjects = useMemo(() => [...new Set(all.map((m) => m.subject))].map((s) => ({ s, n: all.filter((m) => m.subject === s && !m.done).length })).sort((a, b) => b.n - a.n), [list]); // eslint-disable-line react-hooks/exhaustive-deps
  // Something just retried stays in view until the filter changes.
  const rows = all.filter((m) => (subject === 'all' || m.subject === subject) && ((show === 'due' ? isDue(m) : show === 'done' ? !!m.done : !m.done) || !!replies[m.key]));
  const act = async (fn: () => Promise<void>) => { setBusy(true); setError(''); try { await fn(); } catch (e) { setError(errText(e, vi)); } finally { setBusy(false); } };
  const retry = (m: Mistake, body: object) => act(async () => {
    const r = await api<Reply>('/api/mistakes/retry', { body: { key: m.key, ...body } });
    setReplies((x) => ({ ...x, [m.key]: r }));
    setList((x) => x!.map((y) => (y.key === m.key ? r.mistake : y)));
  });
  const remove = (m: Mistake) => act(async () => { await api('/api/mistakes/remove', { body: { key: m.key } }); setList((x) => x!.filter((y) => y.key !== m.key)); });
  const analyse = () => act(async () => { setAnalysis((await api<{ analysis: Analysis }>('/api/mistakes/analyse', { body: { lang } })).analysis); });
  const change = (fn: () => void) => { setReplies({}); setOpen(null); fn(); };
  const day = (iso: string) => new Date(iso).toLocaleDateString(vi ? 'vi-VN' : 'en-GB');

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="flex items-center gap-3 font-display text-3xl font-semibold tracking-tight text-slate-950"><NotebookPen className="h-7 w-7 text-blue-600" aria-hidden="true" />{vi ? 'Sổ lỗi sai' : 'Mistake notebook'}</h1>
      <p className="mb-6 mt-1 text-sm text-slate-600">{vi ? 'Bài bạn làm sai ở đề thi thử, kỳ thi, bài tập, quiz và bài code tự gom về đây. Làm lại đúng ở cả bốn lần hẹn (sau 1, 3, 7 và 16 ngày) thì bài đó được coi là đã nhớ.' : 'Wrong answers from exams, contests, exercises, quizzes and code collect here. Get one right at all four checks (after 1, 3, 7 and 16 days) and it counts as learned.'}</p>
      {!auth.user && <SignInPrompt vi={vi} text={vi ? 'Đăng nhập để web ghi lại các lỗi sai của bạn.' : 'Sign in to keep your mistakes.'} />}
      {error && <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800" role="alert">{error}</p>}
      {auth.user && !list && !error && <Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-400" aria-label={vi ? 'Đang tải' : 'Loading'} />}
      {list && all.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600"><p>{vi ? 'Chưa có lỗi sai nào. Làm một đề thi thử, câu nào sai sẽ tự vào đây.' : 'Nothing here yet. Take a mock exam and wrong answers will show up.'}</p><button type="button" onClick={onOpenExams} className={`${primary} mt-4`}>{vi ? 'Làm đề thi thử' : 'Take a mock exam'}</button></div>
      )}
      {all.length > 0 && (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {([['due', vi ? 'Đến hạn làm lại' : 'Due', all.filter(isDue).length], ['open', vi ? 'Tất cả chưa nhớ' : 'All open', all.filter((m) => !m.done).length], ['done', vi ? 'Đã nhớ' : 'Learned', all.filter((m) => m.done).length]] as Array<[Show, string, number]>).map(([k, label, n]) => (
              <button key={k} type="button" aria-pressed={show === k} onClick={() => change(() => setShow(k))} className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${show === k ? 'bg-blue-700 text-white' : 'border border-slate-300 bg-white text-slate-700 hover:border-blue-400'}`}>{label} <span className="tabular-nums">{n}</span></button>
            ))}
            <select value={subject} onChange={(e) => change(() => setSubject(e.target.value))} aria-label={vi ? 'Môn' : 'Subject'} className={`${field} !w-auto sm:ml-auto`}><option value="all">{vi ? 'Mọi môn' : 'All subjects'}</option>{subjects.map(({ s, n }) => <option key={s} value={s}>{name(s)} ({n})</option>)}</select>
          </div>

          {ai && all.filter((m) => !m.done).length >= 3 && (
            <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h2 className="font-sans text-sm font-semibold text-slate-950">{vi ? 'Bạn hay sai kiểu gì?' : 'What do you often get wrong?'}</h2><p className="text-xs text-slate-600">{analysis ? `${vi ? 'AI xem' : 'From'} ${analysis.count} ${vi ? 'lỗi' : 'mistakes'} · ${timeAgo(analysis.at, vi)}` : vi ? 'AI đọc các lỗi gần đây và tìm điểm chung.' : 'The AI reads your recent mistakes and looks for what they share.'}</p></div>
                <button type="button" onClick={() => void analyse()} disabled={busy} className={secondary}><Sparkles className="h-4 w-4 text-blue-700" aria-hidden="true" />{analysis ? (vi ? 'Xem lại' : 'Again') : vi ? 'Phân tích' : 'Analyse'}</button>
              </div>
              {analysis && <ul className="mt-3 space-y-3">{analysis.patterns.map((p) => <li key={p.title} className="border-t border-slate-100 pt-3 text-sm text-slate-800"><MathText text={p.title} rich className="font-semibold text-slate-950" /><MathText text={p.why} rich className="mt-1" /><MathText text={`${vi ? '**Nên làm:** ' : '**Do this:** '}${p.advice}`} rich className="mt-1" />{p.keys.length > 0 && <p className="mt-1 text-xs text-slate-500">{p.keys.length} {vi ? 'bài' : 'items'}</p>}</li>)}</ul>}
            </section>
          )}

          {rows.length === 0 && <p className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">{show === 'due' ? (vi ? 'Hôm nay không có bài nào đến hạn.' : 'Nothing is due today.') : vi ? 'Không có bài nào ở mục này.' : 'Nothing here.'}</p>}
          <ul className="space-y-3">
            {rows.map((m) => {
              const r = replies[m.key], isOpen = open === m.key;
              return (
                <li key={m.key} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-slate-500">{name(m.subject)} · {m.title} · {vi ? `sai ${m.times} lần` : `${m.times}×`} · {m.done ? (vi ? 'đã nhớ' : 'learned') : isDue(m) ? <strong className="font-semibold text-amber-700">{vi ? 'đến hạn' : 'due'}</strong> : `${vi ? 'làm lại' : 'next'} ${day(m.due)}`} · <span title={vi ? 'Số lần hẹn đã qua' : 'Checks passed'}>{m.done ? 4 : m.box}/4</span></p>
                    <button type="button" onClick={() => void remove(m)} disabled={busy} title={vi ? 'Bỏ khỏi sổ' : 'Remove'} aria-label={vi ? 'Bỏ khỏi sổ' : 'Remove'} className={`${smallBtn} -mr-1 -mt-1 shrink-0`}><Trash2 className="h-4 w-4" /></button>
                  </div>
                  {m.q && <MathText text={m.q} className="mt-1 text-[15px] text-slate-950" />}
                  {m.kind === 'code' && <button type="button" onClick={() => onOpenProblem(m.ref!)} className={`${secondary} mt-3`}><Code2 className="h-4 w-4" aria-hidden="true" />{vi ? 'Mở bài để nộp lại' : 'Open the problem'}</button>}
                  {m.kind !== 'code' && !r && !isOpen && <button type="button" onClick={() => { setOpen(m.key); setTyped(''); }} className={`${secondary} mt-3`}>{vi ? 'Làm lại' : 'Try again'}</button>}
                  {m.kind === 'mcq' && (isOpen || r) && (
                    <ul className="mt-3 space-y-2">{m.o!.map((o, k) => {
                      const right = r?.answer === k;
                      return <li key={k}><button type="button" disabled={busy || !!r} onClick={() => void retry(m, { choice: k })} className={`flex w-full gap-2 rounded-lg border px-3 py-2 text-left text-sm ${right ? 'border-emerald-500 bg-emerald-50 text-emerald-950' : 'border-slate-200 text-slate-900 enabled:hover:border-blue-500'}`}><span className="font-semibold">{String.fromCharCode(65 + k)}.</span><MathText text={o} className="min-w-0 flex-1" />{r && k === m.mine && !right && <span className="text-xs text-slate-500">{vi ? 'lần trước bạn chọn' : 'your first answer'}</span>}</button></li>;
                    })}</ul>
                  )}
                  {m.kind === 'exercise' && isOpen && !r && (m.numeric > 0 ? (
                    <form onSubmit={(e) => { e.preventDefault(); void retry(m, { answer: typed }); }} className="mt-3"><label className="block text-xs text-slate-600">{answerHint(m.numeric, vi)}<input autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" className={`${field} mt-1`} /></label><button type="submit" disabled={busy || !typed.trim()} className={`${primary} mt-2`}>{vi ? 'Kiểm tra' : 'Check'}</button></form>
                  ) : <div className="mt-3 text-sm text-slate-700"><p>{vi ? 'Làm bài ra giấy, xong thì xem lời giải rồi tự chấm.' : 'Work it out on paper, then compare with the solution.'}</p><button type="button" onClick={() => void retry(m, {})} disabled={busy} className={`${secondary} mt-2`}>{vi ? 'Xem lời giải' : 'Show the solution'}</button></div>)}
                  {r && (
                    <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-800" role="status">
                      {r.ok !== null && <p className={`mb-1 flex items-center gap-1.5 font-semibold ${r.ok ? 'text-emerald-700' : 'text-rose-700'}`}>{r.ok ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <XCircle className="h-4 w-4" aria-hidden="true" />}{r.ok ? (r.mistake.done ? (vi ? 'Đúng. Bài này coi như đã nhớ.' : 'Right. Learned.') : `${vi ? 'Đúng. Làm lại vào' : 'Right. Next check'} ${day(r.mistake.due)}`) : vi ? 'Chưa đúng. Mai làm lại nhé.' : 'Not yet. Try again tomorrow.'}</p>}
                      {r.explanation && <MathText text={r.explanation} />}
                      {r.solution && <><MathText text={`${vi ? 'Đáp số: ' : 'Answer: '}${r.solution.answer}`} className="font-medium" /><MathText text={r.solution.solution} className="mt-1" /></>}
                      {r.ok === null && <div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => void retry(m, { self: true })} disabled={busy} className={primary}>{vi ? 'Mình làm đúng' : 'I had it right'}</button><button type="button" onClick={() => void retry(m, { self: false })} disabled={busy} className={secondary}>{vi ? 'Mình vẫn sai' : 'Still wrong'}</button></div>}
                      {r.ok === false && <button type="button" onClick={() => onAskTutor(`${vi ? 'Giải thích giúp mình bài này, mình đã sai:' : 'Explain this one, I got it wrong:'}\n${m.q}${m.o ? `\n${m.o.map((o, k) => `${String.fromCharCode(65 + k)}. ${o}`).join('\n')}` : ''}`)} className="mt-2 text-sm font-semibold text-blue-700 hover:underline">{vi ? 'Hỏi AI về bài này' : 'Ask the AI'}</button>}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
};
export default MistakesView;
