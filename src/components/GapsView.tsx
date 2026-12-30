import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpenCheck, CheckCircle2, ChevronDown, Loader2, Search, TriangleAlert, XCircle } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { errText, SignInPrompt, timeAgo, useApi } from '../community/shared';
import { SKILL_BY_ID, SKILLS, usedBy } from '../data/skillGraph';
import { useI18n } from '../i18n/core';
import type { SkillStatus } from '../utils/gapEngine';
import { ClassTestRun } from './gaps/ClassTestRun';
import { KnowledgeMap } from './gaps/KnowledgeMap';
import { PhotoForm, PhotoResult } from './gaps/PhotoCheck';
import { NumberQuestion, skillName, STATUS, StatusTag } from './gaps/shared';
import type { AnswerResult, GapDone, GapQuestion, MapData, PhotoReport } from './gaps/types';
import { Mascot } from './Mascot';
import { MathText } from './MathText';
import { field, primary, secondary } from './chat/ui';

const card = 'rounded-2xl border border-slate-200 bg-white p-5';

export const GapsView: React.FC<{ sub?: string; onOpen: (sub?: string) => void; onAskTutor: (prompt: string) => void }> = ({ sub, onOpen, onAskTutor }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const auth = useAuth();
  const api = useApi();
  const [map, setMap] = useState<MapData | null>(null);
  const [aiReady, setAiReady] = useState(true);
  const [question, setQuestion] = useState<GapQuestion | null>(null);
  const [last, setLast] = useState<AnswerResult | null>(null);
  const [done, setDone] = useState<GapDone | null>(null);
  const [photo, setPhoto] = useState<PhotoReport | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [target, setTarget] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const top = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLDivElement>(null);

  const load = useCallback(() => {
    if (auth.user) api<MapData & { question: GapQuestion | null; ai: boolean }>('/api/gap/me').then(({ question: q, ai, ...m }) => { setMap(m); setQuestion(q); setAiReady(ai); }).catch((e) => setError(errText(e, vi)));
  }, [auth.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(load, [load]);

  const run = async (fn: () => Promise<void>) => { setBusy(true); setError(''); try { await fn(); } catch (e) { setError(errText(e, vi)); } finally { setBusy(false); } };
  const start = (mode: GapQuestion['mode'], skill?: string) => run(async () => {
    const r = await api<{ question: GapQuestion }>('/api/gap/start', { body: { mode, skill } });
    setQuestion(r.question); setLast(null); setDone(null); setPhoto(null);
    top.current?.scrollIntoView({ block: 'start' });
  });
  const answer = (typed: string | null) => run(async () => {
    const r = await api<AnswerResult>('/api/gap/answer', { body: { qid: question!.qid, ...(typed === null ? { skip: true } : { answer: typed }) } });
    setLast(r);
  });
  const goOn = () => { setQuestion(last!.next); setDone(last!.done); setLast(null); if (last!.done) load(); };
  const stop = () => run(async () => { await api('/api/gap/stop', { method: 'POST' }); setQuestion(null); setLast(null); load(); });
  const agree = (agreed: boolean) => run(async () => { setMap(await api<MapData>(`/api/gap/photo/${photo!.id}`, { body: { agreed } })); setPhoto({ ...photo!, agreed }); });
  const askSkill = (id: string) => { const s = SKILL_BY_ID.get(id)!; onAskTutor(vi ? `Mình bị hổng phần "${s.vi}" (lớp ${s.grade}). Giảng lại cho mình từ đầu thật dễ hiểu, có ví dụ, rồi cho mình 2 bài tự luyện.` : `I have a gap in "${s.en}" (grade ${s.grade}). Teach it to me from the start with examples, then give me two exercises.`); };

  if (sub?.startsWith('test-')) return <ClassTestRun testId={sub.slice(5)} onBack={() => onOpen()} />;

  const status: Record<string, SkillStatus> = Object.fromEntries(Object.entries(map?.skills ?? {}).map(([k, v]) => [k, v.status]));
  const count = (s: SkillStatus) => Object.values(status).filter((x) => x === s).length;
  const pick = (id: string) => { setPicked(id); window.setTimeout(() => detail.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 0); };
  const sel = picked ? SKILL_BY_ID.get(picked) : undefined;

  const header = (
    <header className="mb-6">
      <h1 className="flex items-center gap-3 font-display text-3xl font-semibold tracking-tight text-slate-950"><Search className="h-7 w-7 text-blue-600" aria-hidden="true" />{vi ? 'Tìm lỗ hổng kiến thức' : 'Knowledge gaps'}</h1>
      <p className="mt-1 max-w-3xl text-sm text-slate-600">{vi ? 'Sai một bài lớp 12 nhiều khi là do hổng từ lớp 9. Chụp bài làm hoặc trả lời vài câu ngắn, bạn sẽ biết cần học lại từ đâu.' : 'A grade 12 mistake often starts with something from grade 9. Send your working or answer a few short questions to see where to start again.'}</p>
    </header>
  );
  if (!auth.user) return <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{header}<div className="mb-6"><SignInPrompt vi={vi} text={vi ? 'Đăng nhập để lưu bản đồ kiến thức của riêng bạn.' : 'Sign in to keep your own knowledge map.'} /></div><KnowledgeMap status={{}} picked={picked} onPick={setPicked} vi={vi} /></div>;

  return (
    <div ref={top} className="mx-auto max-w-6xl scroll-mt-40 px-4 md:scroll-mt-20 py-8 sm:px-6">
      {header}
      {error && <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800" role="alert">{error}</p>}

      {question ? (
        <section className={`${card} mx-auto max-w-2xl`} aria-live="polite">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
            <p className="font-semibold text-slate-950">{question.mode === 'probe' ? (vi ? `Tìm gốc của lỗi: ${skillName(question.probe!.target, vi)}` : `Root search: ${skillName(question.probe!.target, vi)}`) : question.mode === 'practice' ? (vi ? 'Luyện chỗ hổng' : 'Practice') : vi ? 'Kiểm tra lại' : 'Check again'}</p>
            <button type="button" onClick={() => void stop()} disabled={busy} className="text-xs text-slate-500 hover:text-rose-700">{vi ? 'Dừng lại' : 'Stop'}</button>
          </div>
          {question.probe && Object.keys(question.probe.result).length > 0 && (
            <ul className="mb-4 flex flex-wrap gap-1.5">
              {Object.entries(question.probe.result).map(([id, ok]) => <li key={id} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${ok ? STATUS.ok.box : STATUS.gap.box}`}>{ok ? <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> : <TriangleAlert className="h-3 w-3" aria-hidden="true" />}{skillName(id, vi)}: {ok ? (vi ? 'ổn' : 'fine') : vi ? 'hổng' : 'gap'}</li>)}
            </ul>
          )}
          <p className="mb-2 text-xs text-slate-500">{vi ? `Câu ${question.asked + 1}` : `Question ${question.asked + 1}`} · {skillName(question.skill, vi)} ({vi ? 'lớp' : 'grade'} {SKILL_BY_ID.get(question.skill)?.grade}){question.mode === 'practice' && ` · ${vi ? `đúng liên tiếp ${question.streak}/${question.goal}` : `streak ${question.streak}/${question.goal}`}`}</p>
          {last ? (
            <div>
              <MathText text={question.q} className="text-base text-slate-950" />
              <div className={`mt-4 rounded-xl p-4 text-sm ${last.ok ? 'bg-emerald-50 text-emerald-950' : 'bg-rose-50 text-rose-950'}`}>
                <p className="flex items-center gap-2 font-semibold">{last.ok ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <XCircle className="h-4 w-4" aria-hidden="true" />}{last.ok ? (vi ? 'Đúng rồi' : 'Right') : vi ? 'Chưa đúng' : 'Not right'}</p>
                {last.why && <MathText text={last.why} className="mt-1" />}
                {!last.ok && <><MathText text={`${vi ? 'Đáp án: ' : 'Answer: '}${last.show}`} className="mt-2" /><MathText text={last.solution} className="mt-1" /></>}
              </div>
              <button type="button" autoFocus onClick={goOn} className={`${primary} mt-4`}>{last.done ? (vi ? 'Xem kết quả' : 'See the result') : vi ? 'Câu tiếp theo' : 'Next question'}<ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
            </div>
          ) : <NumberQuestion q={question.q} count={question.count} vi={vi} busy={busy} onAnswer={(x) => void answer(x)} />}
        </section>
      ) : (
        <>
          {done && (
            <section className={`${card} mb-6`} role="status">
              <div className="flex items-start gap-4">
                <Mascot className="hidden w-16 shrink-0 sm:block" />
                <div className="min-w-0 flex-1">
                  {done.mode === 'probe' ? (
                    done.roots?.length ? (
                      <>
                        <h2 className="font-display text-xl font-semibold text-slate-950">{vi ? 'Gốc của lỗi: ' : 'The root: '}{done.roots.map((r) => `${skillName(r, vi)} (${vi ? 'lớp' : 'grade'} ${SKILL_BY_ID.get(r)?.grade})`).join(', ')}</h2>
                        <ol className="mt-3 flex flex-wrap items-center gap-1.5 text-sm">
                          {done.path!.map((id, i) => <li key={id} className="flex items-center gap-1.5">{i > 0 && <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />}<span className={`rounded-lg border px-2 py-1 ${STATUS.gap.box}`}>{skillName(id, vi)}</span></li>)}
                        </ol>
                        <MathText text={`${vi ? '**Cần nhớ:** ' : '**Remember:** '}${SKILL_BY_ID.get(done.roots[0])?.tip}`} className="mt-3 text-sm text-slate-800" />
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button type="button" onClick={() => void start('practice', done.roots![0])} disabled={busy} className={primary}>{vi ? 'Luyện ngay chỗ này' : 'Practise this'}</button>
                          <button type="button" onClick={() => askSkill(done.roots![0])} className={secondary}>{vi ? 'Nhờ AI giảng lại' : 'Have the AI teach it'}</button>
                        </div>
                      </>
                    ) : <h2 className="font-display text-xl font-semibold text-slate-950">{vi ? 'Không thấy lỗ hổng nào ở phần này' : 'No gap found here'}</h2>
                  ) : done.mode === 'practice' ? (
                    <>
                      <h2 className="font-display text-xl font-semibold text-slate-950">{done.mastered ? (vi ? 'Đúng 3 câu liên tiếp, tốt lắm' : 'Three in a row, well done') : vi ? 'Phần này cần thêm thời gian' : 'This one needs more time'}</h2>
                      <p className="mt-1 text-sm text-slate-700">{done.mastered ? (vi ? 'Web sẽ hỏi lại sau 3 ngày, 7 ngày và 21 ngày để chắc chắn bạn không quên.' : 'It comes back after 3, 7 and 21 days.') : vi ? 'Bạn nhờ AI giảng lại rồi quay lại luyện tiếp nhé.' : 'Ask the AI to explain it, then come back.'}</p>
                    </>
                  ) : <h2 className="font-display text-xl font-semibold text-slate-950">{vi ? 'Đã kiểm tra lại xong' : 'All checks done'}</h2>}
                  <p className="mt-3 text-xs text-slate-500">{vi ? `Đúng ${done.right}/${done.asked} câu.` : `${done.right}/${done.asked} right.`}</p>
                </div>
              </div>
            </section>
          )}

          {photo && <section className={`${card} mb-6`}><h2 className="mb-3 font-display text-xl font-semibold text-slate-950">{photo.title || (vi ? 'Nhận xét bài làm' : 'Your working')}</h2><PhotoResult photo={photo} busy={busy} onAgree={(x) => void agree(x)} onProbe={(s) => void start('probe', s)} onAsk={onAskTutor} /></section>}

          {!!map?.due.length && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <p><strong>{vi ? `${map.due.length} kiến thức đến hạn kiểm tra lại` : `${map.due.length} skills to check again`}</strong>: {map.due.slice(0, 3).map((x) => skillName(x, vi)).join(', ')}{map.due.length > 3 && '…'}</p>
              <button type="button" onClick={() => void start('review')} disabled={busy} className={primary}>{vi ? 'Kiểm tra ngay' : 'Check now'}</button>
            </div>
          )}

          <div className="mb-8 grid gap-4 lg:grid-cols-2">
            <section className={card}>
              <h2 className="mb-3 font-display text-lg font-semibold text-slate-950">{vi ? 'Gửi bài làm của bạn' : 'Send your working'}</h2>
              {aiReady ? <PhotoForm onDone={(p, m) => { setPhoto(p); setMap(m); setDone(null); top.current?.scrollIntoView({ block: 'start' }); }} /> : <p className="text-sm text-slate-600">{vi ? 'Máy chủ chưa bật AI nên chưa đọc được ảnh. Bạn vẫn kiểm tra theo chủ đề được.' : 'AI is off on this server. Topic checks still work.'}</p>}
            </section>
            <section className={card}>
              <h2 className="mb-1 font-display text-lg font-semibold text-slate-950">{vi ? 'Hoặc kiểm tra theo chủ đề' : 'Or test a topic'}</h2>
              <p className="mb-3 text-sm text-slate-600">{vi ? 'Chọn phần bạn hay sai. Mỗi khi bạn trả lời sai, web hỏi lùi về kiến thức bên dưới cho đến khi gặp gốc, thường khoảng 10 câu.' : 'Pick what you often get wrong. The test walks down to what it rests on, about 10 questions.'}</p>
              <form onSubmit={(e) => { e.preventDefault(); if (target) void start('probe', target); }} className="flex flex-col gap-2 sm:flex-row">
                <select value={target} onChange={(e) => setTarget(e.target.value)} aria-label={vi ? 'Chủ đề' : 'Topic'} className={field}>
                  <option value="">{vi ? 'Chọn chủ đề' : 'Pick a topic'}</option>
                  {[12, 11, 10, 9, 8, 7, 6].map((g) => <optgroup key={g} label={vi ? `Lớp ${g}` : `Grade ${g}`}>{SKILLS.filter((s) => s.grade === g).map((s) => <option key={s.id} value={s.id}>{vi ? s.vi : s.en}</option>)}</optgroup>)}
                </select>
                <button type="submit" disabled={busy || !target} className={`${primary} shrink-0`}>{vi ? 'Bắt đầu' : 'Start'}</button>
              </form>
              {!!map?.roots.length && (
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <h3 className="text-sm font-semibold text-slate-950">{vi ? 'Bạn nên học lại từ đây' : 'Start again from here'}</h3>
                  <ul className="mt-2 space-y-2">
                    {map.roots.slice(0, 4).map((id) => (
                      <li key={id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <button type="button" onClick={() => pick(id)} className="inline-flex items-center gap-2 text-left font-medium text-slate-900 hover:text-blue-700"><TriangleAlert className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />{skillName(id, vi)} <span className="font-normal text-slate-500">{vi ? 'lớp' : 'grade'} {SKILL_BY_ID.get(id)?.grade}</span></button>
                        <button type="button" onClick={() => void start('practice', id)} disabled={busy} className="text-sm font-semibold text-blue-700 hover:underline">{vi ? 'Luyện' : 'Practise'}</button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>

          <section>
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-950">{vi ? 'Bản đồ kiến thức Toán' : 'Maths knowledge map'}</h2>
                <p className="text-sm text-slate-600">{vi ? 'Đường nối chỉ kiến thức cần có trước. Bấm một ô để xem chi tiết.' : 'Lines show what each skill rests on. Pick one for details.'}</p>
              </div>
              <ul className="flex flex-wrap gap-x-4 gap-y-1">{(['gap', 'learning', 'ok', 'new'] as SkillStatus[]).map((s) => <li key={s} className="flex items-center gap-1"><StatusTag status={s} vi={vi} /><span className="text-xs text-slate-600">{s === 'new' ? SKILLS.length - Object.keys(status).length : count(s)}</span></li>)}</ul>
            </div>
            {map ? <KnowledgeMap status={status} picked={picked} onPick={pick} vi={vi} /> : <Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-400" aria-label={vi ? 'Đang tải' : 'Loading'} />}
            {sel && (
              <div ref={detail} className={`${card} mt-4 scroll-mb-6`}>
                <div className="flex flex-wrap items-center gap-3"><h3 className="font-display text-lg font-semibold text-slate-950">{vi ? sel.vi : sel.en}</h3><span className="text-sm text-slate-500">{vi ? 'Lớp' : 'Grade'} {sel.grade}</span><StatusTag status={status[sel.id] ?? 'new'} vi={vi} /></div>
                {map?.skills[sel.id] && <p className="mt-1 text-xs text-slate-600">{vi ? `Đúng ${map.skills[sel.id].ok}/${map.skills[sel.id].n} lần. Khả năng đã nắm được: ${Math.round(map.skills[sel.id].p * 100)}%.` : `${map.skills[sel.id].ok}/${map.skills[sel.id].n} right. Chance it is known: ${Math.round(map.skills[sel.id].p * 100)}%.`}{map.skills[sel.id].due && ` ${vi ? 'Kiểm tra lại:' : 'Next check:'} ${new Date(map.skills[sel.id].due!).toLocaleDateString(vi ? 'vi-VN' : 'en-GB')}.`}</p>}
                <MathText text={sel.tip} className="mt-2 text-sm text-slate-800" />
                {([[vi ? 'Cần có trước' : 'Rests on', sel.needs], [vi ? 'Dùng cho' : 'Used by', usedBy(sel.id).map((x) => x.id)]] as Array<[string, string[]]>).map(([label, ids]) => ids.length > 0 && (
                  <p key={label} className="mt-2 text-sm text-slate-600">{label}: {ids.map((id, i) => <React.Fragment key={id}>{i > 0 && ', '}<button type="button" onClick={() => setPicked(id)} className="text-blue-700 hover:underline">{skillName(id, vi)}</button></React.Fragment>)}</p>
                ))}
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" onClick={() => void start('practice', sel.id)} disabled={busy} className={primary}>{vi ? 'Luyện phần này' : 'Practise'}</button>
                  <button type="button" onClick={() => void start('probe', sel.id)} disabled={busy} className={secondary}>{vi ? 'Tìm gốc từ đây' : 'Find the root'}</button>
                  <button type="button" onClick={() => askSkill(sel.id)} className={secondary}>{vi ? 'Nhờ AI giảng lại' : 'Teach me'}</button>
                </div>
              </div>
            )}
          </section>

          {!!(map?.photos.length || map?.found.length) && (
            <section className="mt-8 grid gap-4 lg:grid-cols-2">
              {!!map.found.length && (
                <div className={card}><h2 className="mb-2 font-display text-lg font-semibold text-slate-950">{vi ? 'Các lần tìm gốc' : 'Past searches'}</h2>
                  <ul className="divide-y divide-slate-100 text-sm">{map.found.slice(0, 6).map((f) => <li key={f.at} className="py-2"><span className="text-slate-900">{skillName(f.target, vi)}</span> <span className="text-slate-500">{f.roots.length ? `${vi ? 'do hổng' : 'because of'} ${f.roots.map((r) => skillName(r, vi)).join(', ')}` : vi ? 'không thấy lỗ hổng' : 'no gap'} · {f.asked} {vi ? 'câu' : 'questions'} · {timeAgo(f.at, vi)}</span></li>)}</ul></div>
              )}
              {!!map.photos.length && (
                <div className={card}><h2 className="mb-2 flex items-center gap-2 font-display text-lg font-semibold text-slate-950"><BookOpenCheck className="h-5 w-5 text-blue-600" aria-hidden="true" />{vi ? 'Bài làm đã gửi' : 'Checked work'}</h2>
                  <ul className="divide-y divide-slate-100 text-sm">{map.photos.slice(0, 8).map((p) => <li key={p.id}><button type="button" onClick={() => { setPhoto(p); setDone(null); top.current?.scrollIntoView({ block: 'start' }); }} className="flex w-full items-center justify-between gap-3 py-2 text-left hover:text-blue-700"><span className="min-w-0 truncate text-slate-900">{p.title || p.problem.slice(0, 60)}</span><span className="shrink-0 text-xs text-slate-500">{p.firstWrong < 0 ? (vi ? 'đúng hết' : 'all right') : `${vi ? 'sai dòng' : 'line'} ${p.firstWrong + 1}`} · {timeAgo(p.at, vi)}</span></button></li>)}</ul></div>
              )}
            </section>
          )}

          <details className="group mt-8 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-700">
            <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-slate-950">{vi ? 'Web tìm lỗ hổng như thế nào?' : 'How does this work?'}<ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" /></summary>
            {vi ? (
              <div className="mt-3 space-y-2">
                <p><strong>Đọc bài làm.</strong> AI chép lại từng dòng, tự kiểm tra dòng nào đúng, rồi chỉ ra dòng sai đầu tiên. Bạn có thể báo AI đọc sai để bỏ kết quả đó.</p>
                <p><strong>Truy về gốc.</strong> Web có 51 kiến thức Toán lớp 6 đến 12, nối với nhau theo thứ tự cần học. Khi bạn sai một phần, web hỏi tiếp các phần nằm ngay bên dưới, rồi lùi dần cho đến phần thấp nhất còn hổng. Câu hỏi và đáp án do máy tự sinh và tự tính, không nhờ AI.</p>
                <p><strong>Ước lượng.</strong> Mỗi câu trả lời làm thay đổi xác suất bạn đã nắm được kiến thức đó, có tính cả khi bạn bất cẩn hoặc đoán trúng. Dưới 40% là hổng, từ 80% là đã vững.</p>
                <p><strong>Kiểm tra lại.</strong> Chỗ hổng đã lấp sẽ được hỏi lại sau 3, 7 và 21 ngày.</p>
              </div>
            ) : <p className="mt-3">The AI only reads your working and points at the first wrong line. The search walks down a map of 51 linked skills with questions the server writes and checks itself. Each answer updates the chance that you know the skill, allowing for slips and lucky guesses: below 40% is a gap, 80% and up is solid. Closed gaps are checked again after 3, 7 and 21 days.</p>}
          </details>
        </>
      )}
    </div>
  );
};
export default GapsView;
