import { CodeEditor, RunBox } from './CodeEditor';
import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, Loader2, Send, XCircle } from 'lucide-react';
import katex from 'katex';
import { CODE_PROBLEMS } from '../data/codeProblems';
import samplesJson from '../data/codeProblemSamples.json';
import { MathText } from './MathText';
import { UserChip, errText, rankOf, rankTitle, useApi, type PubUser } from '../community/shared';
import { LANGUAGE_SPECS, type CompilerLanguage } from '../utils/compilerTypes';

/** One task of a Codeforces-style division round (Div 2, Div 1, Grandmaster). */
export interface RoundTask {
  label: string;
  kind: 'answer' | 'code';
  ref: string;
  rating: number | null;
  exercise?: { title: string; statement: string; topic?: string; quick?: number; exam?: string } | null;
  key?: { answer: string; solution: string };
}
export interface TaskState { ok: boolean; tries: number; solvedMs?: number | null }
export interface RoundStanding extends PubUser { rank: number; correct: number; ms: number; tasks?: Array<TaskState | null>; upsolved?: number }

/** A one-line title with inline $…$ maths. */
const Title: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(\$[^$]+\$)/g).map((part, i) =>
      part.startsWith('$') && part.endsWith('$') && part.length > 2 ? (
        <span key={i} dangerouslySetInnerHTML={{ __html: katex.renderToString(part.slice(1, -1), { throwOnError: false, strict: false }) }} />
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    )}
  </>
);

const SAMPLES = samplesJson as Record<string, { stdin: string; expectedOutput: string }>;
const LANGS: CompilerLanguage[] = ['cpp', 'c', 'python', 'javascript'];
const PENALTY_MIN = 20;
const mins = (ms: number) => Math.floor(ms / 60_000);

const VERDICT_VI: Record<string, string> = {
  AC: 'Đúng (AC)', WA: 'Sai (WA)', TLE: 'Quá thời gian (TLE)', RE: 'Lỗi khi chạy (RE)', MLE: 'Quá bộ nhớ (MLE)', CE: 'Lỗi biên dịch (CE), không bị tính lượt sai', OLE: 'In quá nhiều (OLE)',
};
const TASK_ERR_VI: Record<string, string> = {
  bad_code: 'Bạn chưa viết code, hoặc code quá dài.', bad_language: 'Ngôn ngữ chưa hỗ trợ.', judge_busy: 'Máy chấm đang bận, thử lại sau vài giây.',
  rate_limited: 'Bạn nộp hơi nhanh, đợi 3 giây rồi nộp lại.', already_solved: 'Bạn đã giải xong bài này.', closed: 'Kỳ thi chưa mở hoặc đã kết thúc.', bad_input: 'Bạn chưa nhập đáp số.',
};

const Cell: React.FC<{ s: TaskState | null | undefined }> = ({ s }) => {
  if (!s || !s.tries) return <span className="text-slate-300">·</span>;
  if (s.ok) return <span className="font-semibold text-emerald-700">+{s.tries > 1 ? s.tries - 1 : ''}<span className="block text-[10px] font-normal text-slate-500">{mins(s.solvedMs ?? 0)}′</span></span>;
  return <span className="font-semibold text-rose-600">−{s.tries}</span>;
};

/** Problems, submission boxes and Codeforces-style standings of one division round. */
export const DivRound: React.FC<{
  vi: boolean;
  contestId: string;
  status: 'upcoming' | 'running' | 'ended';
  signedIn: boolean;
  tasks: RoundTask[];
  myTasks: Array<TaskState | null> | null;
  myUpsolve?: Array<TaskState | null> | null;
  upsolvers?: Array<{ username: string; displayName: string; solved: number; inContest: boolean }>;
  standings: RoundStanding[];
  onChanged: () => void;
  onOpenProfile: (u: string) => void;
}> = ({ vi, contestId, status, signedIn, tasks, myTasks, myUpsolve, upsolvers = [], standings, onChanged, onOpenProfile }) => {
  const api = useApi();
  const [active, setActive] = useState(0);
  const [answer, setAnswer] = useState('');
  const [language, setLanguage] = useState<CompilerLanguage>(() => (localStorage.getItem('principia_practice_lang_v1') as CompilerLanguage) || 'cpp');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string; detail?: string } | null>(null);
  const task = tasks[active];
  const problem = useMemo(() => (task?.kind === 'code' ? CODE_PROBLEMS.find((p) => p.id === task.ref) : undefined), [task]);
  const lang: CompilerLanguage = problem?.grader ? 'cpp' : language;
  const codeKey = `principia_round_${contestId}_${active}`;
  useEffect(() => {
    setMsg(null);
    setAnswer('');
    setCode(localStorage.getItem(codeKey) ?? problem?.grader?.starter ?? '');
  }, [codeKey, problem?.id]);
  const L = vi ? 'vi' : 'en';
  const upsolve = status === 'ended';
  const mine = myTasks?.[active];
  const mineUp = myUpsolve?.[active];
  const canSubmit = (status === 'running' || upsolve) && signedIn && !mine?.ok && !(upsolve && mineUp?.ok);

  const submit = async () => {
    if (!task) return;
    setBusy(true);
    setMsg(null);
    try {
      const body = task.kind === 'answer' ? { answer } : { language: lang, code };
      const r = await api<{ ok: boolean; verdict: string; detail: string }>(`/api/quiz-contests/${contestId}/task/${active}`, { method: 'POST', body });
      const label = vi ? VERDICT_VI[r.verdict] ?? r.verdict : r.verdict;
      setMsg({ ok: r.ok, text: r.ok ? (upsolve ? (vi ? 'Chính xác! (giải sau giờ, không tính rating)' : 'Accepted (upsolve, unrated)') : (vi ? 'Chính xác! Bài này đã được tính.' : 'Accepted!')) : label, detail: r.verdict === 'CE' ? r.detail : task.kind === 'code' && r.detail ? `${vi ? 'Qua' : 'Passed'} ${r.detail} test` : undefined });
      onChanged();
    } catch (e) {
      const code = (e as { code?: string }).code ?? '';
      setMsg({ ok: false, text: vi ? TASK_ERR_VI[code] ?? errText(e, vi) : errText(e, vi) });
    } finally {
      setBusy(false);
    }
  };

  if (!tasks.length) return null;
  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        <nav aria-label={vi ? 'Danh sách bài' : 'Problems'} className="space-y-2">
          {tasks.map((t, i) => {
            const s = myTasks?.[i]?.tries ? myTasks?.[i] : myUpsolve?.[i];
            const title = t.kind === 'code' ? CODE_PROBLEMS.find((p) => p.id === t.ref)?.title[L] : t.exercise?.title;
            return (
              <button key={t.label} type="button" onClick={() => setActive(i)} aria-current={i === active ? 'true' : undefined}
                className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm ${i === active ? 'border-blue-400 bg-blue-50' : 'border-slate-200 bg-white hover:border-blue-300'}`}>
                <span className="font-mono text-base font-bold text-slate-900">{t.label}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-slate-800"><Title text={title ?? '…'} /></span>
                  {t.rating ? <span className={`font-mono text-[11px] font-bold ${rankOf(t.rating).text}`}>★ {t.rating}</span> : null}
                </span>
                {s?.ok ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-label={vi ? 'Đã giải' : 'Solved'} /> : s?.tries ? <XCircle className="h-4 w-4 shrink-0 text-rose-500" aria-label={vi ? 'Chưa đúng' : 'Not yet'} /> : null}
              </button>
            );
          })}
          <p className="px-1 text-xs text-slate-500">
            {vi
              ? `Xếp hạng theo số bài giải được, bằng nhau thì so tổng thời gian phạt: thời điểm giải mỗi bài + ${PENALTY_MIN} phút cho mỗi lần nộp sai trước đó (giống ICPC, Codeforces).`
              : `Ranked by problems solved, then penalty: solve time + ${PENALTY_MIN} min per wrong try (ICPC rules).`}
          </p>
        </nav>

        <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl font-semibold text-slate-950">
              {task.label}. <Title text={(problem ? problem.title[L] : task.exercise?.title) ?? ''} />
            </h3>
            {task.rating ? (
              <span className="rounded-full bg-slate-50 px-2 py-0.5 text-xs ring-1 ring-slate-200">
                ★ <b className={`font-mono ${rankOf(task.rating).text}`}>{task.rating}</b> · {vi ? 'hợp với' : 'suits'} <b className={rankOf(task.rating).text}>{rankTitle(task.rating, vi)}</b>
              </span>
            ) : null}
            {task.exercise?.exam && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">🏅 {task.exercise.exam}</span>}
            {problem?.source && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">🏅 {problem.source}</span>}
          </div>
          {problem && (
            <>
              <p className="mt-1 text-xs text-slate-500">{problem.limits}</p>
              <MathText text={problem.statement[L]} className="mt-4 text-[15px] text-slate-800" />
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div><p className="text-xs font-semibold uppercase text-slate-500">{vi ? 'Dữ liệu vào' : 'Input'}</p><MathText text={problem.input[L]} className="mt-1 text-sm text-slate-700" /></div>
                <div><p className="text-xs font-semibold uppercase text-slate-500">{vi ? 'Kết quả' : 'Output'}</p><MathText text={problem.output[L]} className="mt-1 text-sm text-slate-700" /></div>
              </div>
              {SAMPLES[problem.id] && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[[vi ? 'Ví dụ vào' : 'Sample input', SAMPLES[problem.id].stdin], [vi ? 'Ví dụ ra' : 'Sample output', SAMPLES[problem.id].expectedOutput]].map(([label, text]) => (
                    <div key={label}><p className="text-xs font-semibold text-slate-500">{label}</p><pre className="mt-1 max-h-48 overflow-auto rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-800">{text.length > 3000 ? `${text.slice(0, 3000)}…` : text}</pre></div>
                  ))}
                </div>
              )}
            </>
          )}
          {task.kind === 'answer' && task.exercise && <MathText text={task.exercise.statement} className="mt-4 text-[15px] text-slate-800" />}

          {status === 'running' && !signedIn && <p className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{vi ? 'Đăng nhập để nộp bài.' : 'Sign in to submit.'}</p>}
          {mine?.ok && <p className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800"><CheckCircle2 className="h-4 w-4" aria-hidden="true" />{vi ? `Bạn đã giải bài này ở phút ${mins(mine.solvedMs ?? 0)}.` : `Solved at minute ${mins(mine.solvedMs ?? 0)}.`}</p>}
          {upsolve && mineUp?.ok && !mine?.ok && <p className="mt-5 rounded-xl bg-sky-50 p-3 text-sm font-semibold text-sky-800">{vi ? 'Bạn đã giải bài này sau giờ (upsolve).' : 'Upsolved.'}</p>}
          {canSubmit && upsolve && <p className="mt-5 rounded-xl bg-sky-50 p-3 text-xs text-sky-900">{vi ? 'Kỳ thi đã kết thúc. Bạn vẫn nộp được để luyện tiếp (upsolve): không tính rating và không đổi bảng xếp hạng.' : 'Round over: upsolve submissions are unrated.'}</p>}
          {canSubmit && (
            <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
              {task.kind === 'answer' ? (
                <label className="block text-sm font-medium text-slate-700">
                  {vi ? `Đáp số${task.exercise?.quick && task.exercise.quick > 1 ? ` (${task.exercise.quick} số, cách nhau bằng dấu chấm phẩy)` : ''}` : 'Answer'}
                  <input value={answer} onChange={(e) => setAnswer(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && answer.trim() && !busy) void submit(); }} placeholder={vi ? 'Ví dụ: 12; -3,5' : 'e.g. 12; -3.5'} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm focus:border-blue-400 focus:outline-none" />
                </label>
              ) : (
                <>
                  <select value={lang} onChange={(e) => { setLanguage(e.target.value as CompilerLanguage); localStorage.setItem('principia_practice_lang_v1', e.target.value); }} aria-label={vi ? 'Ngôn ngữ' : 'Language'} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm">
                    {(problem?.grader ? LANGS.slice(0, 1) : LANGS).map((l) => <option key={l} value={l}>{LANGUAGE_SPECS[l].label}</option>)}
                  </select>
                  <div className="overflow-hidden rounded-xl border border-slate-200"><CodeEditor height={340} value={code} onChange={(v) => { setCode(v); try { localStorage.setItem(codeKey, v); } catch { /* storage full */ } }} language={lang} ariaLabel={vi ? 'Mã nguồn' : 'Source code'} placeholder={vi ? 'Dán hoặc viết code ở đây…' : 'Write your code here…'} /><RunBox code={code} language={lang} vi={vi} grader={problem?.grader?.header} /></div>
                </>
              )}
              <button type="button" disabled={busy || (task.kind === 'answer' ? !answer.trim() : !code.trim())} onClick={() => void submit()} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
                {busy ? (vi ? 'Đang chấm…' : 'Judging…') : vi ? 'Nộp bài' : 'Submit'}
              </button>
              {mine && mine.tries > 0 && !mine.ok && <span className="ml-3 text-xs text-slate-500">{vi ? `Đã nộp sai ${mine.tries} lần (+${mine.tries * PENALTY_MIN} phút phạt nếu giải được).` : `${mine.tries} wrong tries.`}</span>}
            </div>
          )}
          {msg && (
            <div role="status" className={`mt-3 rounded-xl p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
              <p className="font-semibold">{msg.text}</p>
              {msg.detail && <pre className="mt-1 max-h-40 overflow-auto whitespace-pre-wrap font-mono text-xs">{msg.detail}</pre>}
            </div>
          )}
          {status === 'ended' && task.key && (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
              <p className="text-sm font-semibold text-emerald-900">{vi ? 'Đáp án' : 'Answer'}: <MathText text={task.key.answer} className="inline" /></p>
              {task.key.solution && <MathText text={task.key.solution} className="mt-2 text-sm text-slate-700" />}
            </div>
          )}
          {status === 'ended' && problem?.editorial && (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
              <p className="text-sm font-semibold text-emerald-900">{vi ? 'Lời giải tham khảo' : 'Editorial'}</p>
              <MathText text={problem.editorial[L]} className="mt-1 text-sm text-slate-700" />
            </div>
          )}
        </article>
      </div>

      {standings.length > 0 && (
        <section>
          <h3 className="mb-2 flex items-center gap-2 font-semibold text-slate-950"><Clock className="h-4 w-4 text-blue-600" aria-hidden="true" />{vi ? 'Bảng xếp hạng' : 'Standings'}</h3>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-left">#</th><th className="px-3 py-2 text-left">{vi ? 'Thí sinh' : 'Name'}</th>
                  <th className="px-3 py-2">{vi ? 'Giải' : 'Solved'}</th><th className="px-3 py-2">{vi ? 'Phạt' : 'Penalty'}</th>
                  {tasks.map((t) => <th key={t.label} className="px-3 py-2 font-mono">{t.label}</th>)}
                  {status === 'ended' && <th className="px-3 py-2" title={vi ? 'Số bài giải thêm sau giờ' : 'Upsolved'}>{vi ? 'Sau giờ' : 'Upsolve'}</th>}
                </tr>
              </thead>
              <tbody>
                {standings.map((r) => (
                  <tr key={r.username} className="border-t border-slate-100 text-center">
                    <td className="px-3 py-2 text-left font-semibold">{r.rank}</td>
                    <td className="px-3 py-2 text-left"><UserChip u={r} onOpen={onOpenProfile} /></td>
                    <td className="px-3 py-2 font-mono font-semibold">{r.correct}</td>
                    <td className="px-3 py-2 font-mono text-slate-500">{mins(r.ms)}</td>
                    {tasks.map((t, i) => <td key={t.label} className="px-3 py-2 font-mono text-xs"><Cell s={r.tasks?.[i]} /></td>)}
                    {status === 'ended' && <td className="px-3 py-2 font-mono text-xs text-sky-700">{r.upsolved ? `+${r.upsolved}` : '·'}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {upsolvers.some((u) => !u.inContest) && (
            <p className="mt-3 text-xs text-slate-600">
              <b>{vi ? 'Giải sau giờ (không thi chính thức): ' : 'Upsolvers: '}</b>
              {upsolvers.filter((u) => !u.inContest).map((u) => `${u.displayName} (+${u.solved})`).join(', ')}
            </p>
          )}
        </section>
      )}
    </div>
  );
};
