import React, { useCallback, useEffect, useState } from 'react';
import { CalendarCheck, Check, ChevronDown, Loader2, RefreshCw } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { errText, SignInPrompt, useApi } from '../community/shared';
import { useI18n } from '../i18n/core';
import { addDays, buildPlan, dateKey, daysUntil, MAX_DAYS, replan, type PlanDay, type PlanInput, type PlanSubject, type PlanTask, type StudyPlan } from '../utils/studyPlan';
import { field, primary, secondary } from './chat/ui';

const SUBJECT: Record<PlanSubject, [string, string]> = { math: ['Toán', 'Maths'], physics: ['Vật lý', 'Physics'], chemistry: ['Hóa học', 'Chemistry'], cs: ['Tin học', 'Computing'] };
const PRESETS = ['HSG tỉnh', 'HSG quốc gia (VOI, VMO…)', 'Tốt nghiệp THPT', 'Tuyển sinh lớp 10', 'Kiểm tra cuối kỳ'];
const WEEK: Array<[string, string]> = [['CN', 'Sun'], ['T2', 'Mon'], ['T3', 'Tue'], ['T4', 'Wed'], ['T5', 'Thu'], ['T6', 'Fri'], ['T7', 'Sat']];

export const PlanView: React.FC<{ onGo: (task: PlanTask, grade: number) => void }> = ({ onGo }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const auth = useAuth();
  const api = useApi();
  const [ready, setReady] = useState(false);
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [gaps, setGaps] = useState<string[]>([]);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [more, setMore] = useState(false);
  const today = dateKey(new Date());
  const [form, setForm] = useState<PlanInput>({ exam: '', examDate: '', subjects: ['math'], grade: 12, minutes: 90, off: [0] });

  const load = useCallback(() => {
    if (auth.user) api<{ plan: StudyPlan | null; gaps: string[] }>('/api/learning/plan').then((r) => { setPlan(r.plan); setGaps(r.gaps); setReady(true); }).catch((e) => setError(errText(e, vi)));
  }, [auth.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(load, [load]);
  const store = async (next: StudyPlan | null) => {
    const before = plan;
    setPlan(next); setSaving(true); setError('');
    try { await api('/api/learning/plan', { method: 'PUT', body: { plan: next } }); } catch (e) { setPlan(before); setError(errText(e, vi)); } finally { setSaving(false); }
  };

  const title = (t: PlanTask) => {
    const s = t.subject ? SUBJECT[t.subject][vi ? 0 : 1] : '';
    if (t.kind === 'gap') return `${vi ? 'Lấp chỗ hổng' : 'Close the gap'}: ${t.title}`;
    if (t.kind === 'learn') return `${s}: ${vi ? 'học' : 'learn'} ${t.title}`;
    if (t.kind === 'practice') return `${s}: ${vi ? 'luyện' : 'practise'} ${t.title}`;
    if (t.kind === 'mock') return `${vi ? 'Làm đề thi thử' : 'Mock exam'} ${s}`;
    return vi ? 'Ôn sổ lỗi sai' : 'Go over the mistake notebook';
  };
  const toggle = (day: PlanDay, t: PlanTask) => void store({ ...plan!, days: plan!.days.map((d) => (d.date !== day.date ? d : { ...d, tasks: d.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)) })) });
  const label = (date: string) => { const [y, m, d] = date.split('-').map(Number); const w = WEEK[new Date(y, m - 1, d).getDay()][vi ? 0 : 1]; return date === today ? (vi ? 'Hôm nay' : 'Today') : date === addDays(today, 1) ? (vi ? 'Ngày mai' : 'Tomorrow') : `${w} ${d}/${m}`; };
  const taskRow = (day: PlanDay, t: PlanTask) => (
    <li key={t.id} className="flex items-center gap-3 py-2">
      <button type="button" role="checkbox" aria-checked={!!t.done} aria-label={title(t)} onClick={() => toggle(day, t)} disabled={saving || day.date > today} className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border ${t.done ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-400 bg-white'} disabled:opacity-50`}>{t.done && <Check className="h-4 w-4" aria-hidden="true" />}</button>
      <span className={`min-w-0 flex-1 text-sm ${t.done ? 'text-slate-500 line-through' : 'text-slate-900'}`}>{title(t)}</span>
      <span className="shrink-0 text-xs tabular-nums text-slate-500">{t.minutes} {vi ? 'phút' : 'min'}</span>
      {!t.done && <button type="button" onClick={() => onGo(t, plan!.grade)} className="shrink-0 text-sm font-semibold text-blue-700 hover:underline">{vi ? 'Học' : 'Go'}</button>}
    </li>
  );

  const heading = <><h1 className="flex items-center gap-3 font-display text-3xl font-semibold tracking-tight text-slate-950"><CalendarCheck className="h-7 w-7 text-blue-600" aria-hidden="true" />{vi ? 'Kế hoạch ôn thi' : 'Exam plan'}</h1><p className="mb-6 mt-1 text-sm text-slate-600">{vi ? 'Nhập ngày thi, web chia kiến thức thành việc cho từng ngày: học mới trước, luyện tập, rồi thi thử và chữa lỗi vào cuối.' : 'Enter the exam date and get tasks for every day: new topics first, then practice, then mock exams.'}</p></>;
  if (!auth.user) return <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">{heading}<SignInPrompt vi={vi} text={vi ? 'Đăng nhập để lưu kế hoạch của bạn.' : 'Sign in to keep your plan.'} /></div>;

  if (ready && (!plan || editing)) {
    const span = form.examDate ? daysUntil(today, form.examDate) : 0;
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">{heading}
        {error && <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800" role="alert">{error}</p>}
        <form onSubmit={(e) => { e.preventDefault(); const next = buildPlan(form, gaps, today); if (!next.days.length) { setError(vi ? 'Từ giờ tới ngày thi không còn ngày học nào. Bạn chọn ngày thi xa hơn hoặc bớt ngày nghỉ nhé.' : 'There are no study days before the exam.'); return; } setEditing(false); void store(next); }} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-900">{vi ? 'Kỳ thi' : 'Exam'}<input list="plan-exams" value={form.exam} onChange={(e) => setForm({ ...form, exam: e.target.value })} required maxLength={80} placeholder={PRESETS[0]} className={`${field} mt-1`} /><datalist id="plan-exams">{PRESETS.map((x) => <option key={x} value={x} />)}</datalist></label>
            <label className="text-sm font-medium text-slate-900">{vi ? 'Ngày thi' : 'Exam date'}<input type="date" value={form.examDate} min={addDays(today, 1)} max={addDays(today, MAX_DAYS)} onChange={(e) => setForm({ ...form, examDate: e.target.value })} required className={`${field} mt-1`} />{span > 0 && <span className="mt-1 block text-xs font-normal text-slate-600">{vi ? `Còn ${span} ngày` : `${span} days left`}</span>}</label>
            <label className="text-sm font-medium text-slate-900">{vi ? 'Lớp' : 'Grade'}<select value={form.grade} onChange={(e) => setForm({ ...form, grade: Number(e.target.value) })} className={`${field} mt-1`}>{[6, 7, 8, 9, 10, 11, 12].map((g) => <option key={g} value={g}>{vi ? `Lớp ${g}` : `Grade ${g}`}</option>)}</select></label>
            <label className="text-sm font-medium text-slate-900">{vi ? 'Thời gian học mỗi ngày' : 'Study time per day'}<select value={form.minutes} onChange={(e) => setForm({ ...form, minutes: Number(e.target.value) })} className={`${field} mt-1`}>{[30, 45, 60, 90, 120, 180, 240].map((m) => <option key={m} value={m}>{m} {vi ? 'phút' : 'minutes'}</option>)}</select></label>
          </div>
          <fieldset><legend className="text-sm font-medium text-slate-900">{vi ? 'Môn thi' : 'Subjects'}</legend><div className="mt-2 flex flex-wrap gap-2">{(Object.keys(SUBJECT) as PlanSubject[]).map((s) => { const on = form.subjects.includes(s); return <button key={s} type="button" aria-pressed={on} onClick={() => setForm({ ...form, subjects: on ? form.subjects.filter((x) => x !== s) : [...form.subjects, s] })} className={`rounded-full border px-4 py-1.5 text-sm font-medium ${on ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-300 bg-white text-slate-700'}`}>{SUBJECT[s][vi ? 0 : 1]}</button>; })}</div></fieldset>
          <fieldset><legend className="text-sm font-medium text-slate-900">{vi ? 'Ngày nghỉ trong tuần' : 'Days off'}</legend><div className="mt-2 flex flex-wrap gap-2">{[1, 2, 3, 4, 5, 6, 0].map((d) => { const on = form.off.includes(d); return <button key={d} type="button" aria-pressed={on} onClick={() => setForm({ ...form, off: on ? form.off.filter((x) => x !== d) : [...form.off, d] })} className={`h-9 w-11 rounded-lg border text-sm font-medium ${on ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white text-slate-700'}`}>{WEEK[d][vi ? 0 : 1]}</button>; })}</div></fieldset>
          {form.subjects.includes('math') && <p className="text-xs text-slate-600">{gaps.length ? (vi ? `${gaps.length} lỗ hổng Toán của bạn sẽ được xếp lên đầu kế hoạch.` : `Your ${gaps.length} maths gaps go first.`) : vi ? 'Mẹo: làm "Tìm lỗ hổng" trước, web sẽ xếp chỗ hổng lên đầu kế hoạch.' : 'Tip: run "Find gaps" first and the gaps go to the front.'}</p>}
          <div className="flex gap-2"><button type="submit" disabled={!form.subjects.length || saving} className={primary}>{vi ? 'Lập kế hoạch' : 'Make the plan'}</button>{plan && <button type="button" onClick={() => setEditing(false)} className={secondary}>{vi ? 'Huỷ' : 'Cancel'}</button>}</div>
        </form>
      </div>
    );
  }
  if (!plan) return <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">{heading}{error ? <p className="text-sm text-rose-800" role="alert">{error}</p> : <Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-400" aria-label={vi ? 'Đang tải' : 'Loading'} />}</div>;

  const left = daysUntil(today, plan.examDate);
  const tasks = plan.days.flatMap((d) => d.tasks);
  const done = tasks.filter((t) => t.done).length;
  const late = plan.days.filter((d) => d.date < today).flatMap((d) => d.tasks.filter((t) => !t.done));
  const now = plan.days.find((d) => d.date === today);
  const next = plan.days.filter((d) => d.date > today);
  const pct = tasks.length ? Math.round((100 * done) / tasks.length) : 0;
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">{heading}
      {error && <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800" role="alert">{error}</p>}
      <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-sm text-slate-600">{plan.exam} · {plan.examDate.split('-').reverse().join('/')}</p><p className="font-display text-4xl font-semibold text-slate-950">{left > 0 ? (vi ? `Còn ${left} ngày` : `${left} days left`) : left === 0 ? (vi ? 'Hôm nay thi, chúc bạn may mắn' : 'Exam day, good luck') : vi ? 'Kỳ thi đã qua' : 'The exam is over'}</p></div>
          <button type="button" onClick={() => { const { exam, examDate, subjects, grade, minutes, off } = plan; setForm({ exam, examDate, subjects, grade, minutes, off }); setEditing(true); }} className={secondary}>{vi ? 'Lập kế hoạch khác' : 'New plan'}</button>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={vi ? 'Tiến độ' : 'Progress'}><div className="h-full rounded-full bg-blue-600" style={{ width: `${pct}%` }} /></div>
        <p className="mt-1.5 text-xs text-slate-600">{vi ? `Xong ${done}/${tasks.length} việc (${pct}%)` : `${done}/${tasks.length} tasks done (${pct}%)`}</p>
      </section>
      {late.length > 0 && left > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"><p>{vi ? `Có ${late.length} việc của những ngày trước chưa xong.` : `${late.length} earlier tasks are not done.`}</p><button type="button" disabled={saving} onClick={() => void store(replan(plan, gaps, today))} className={primary}><RefreshCw className="h-4 w-4" aria-hidden="true" />{vi ? 'Chia lại từ hôm nay' : 'Plan again from today'}</button></div>
      )}
      {left > 0 && <section className="mb-5 rounded-2xl border border-blue-300 bg-white p-5"><h2 className="font-display text-xl font-semibold text-slate-950">{vi ? 'Hôm nay' : 'Today'}</h2>{now ? <ul className="mt-1 divide-y divide-slate-100">{now.tasks.map((t) => taskRow(now, t))}</ul> : <p className="mt-2 text-sm text-slate-600">{vi ? 'Hôm nay là ngày nghỉ. Nghỉ ngơi nhé.' : 'Day off. Rest well.'}</p>}</section>}
      {next.length > 0 && (
        <section><h2 className="mb-2 font-display text-xl font-semibold text-slate-950">{vi ? 'Sắp tới' : 'Coming up'}</h2>
          <ul className="space-y-2">{next.slice(0, more ? undefined : 7).map((d) => <li key={d.date} className="grid gap-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm sm:grid-cols-[110px_1fr]"><span className="font-semibold text-slate-950">{label(d.date)}</span><ul className="space-y-0.5 text-slate-700">{d.tasks.map((t) => <li key={t.id} className="flex justify-between gap-3"><span>{title(t)}</span><span className="shrink-0 text-xs tabular-nums text-slate-500">{t.minutes} {vi ? 'phút' : 'min'}</span></li>)}</ul></li>)}</ul>
          {next.length > 7 && <button type="button" onClick={() => setMore((x) => !x)} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-700"><ChevronDown className={`h-4 w-4 ${more ? 'rotate-180' : ''}`} aria-hidden="true" />{more ? (vi ? 'Thu gọn' : 'Less') : vi ? `Xem cả ${next.length} ngày` : `All ${next.length} days`}</button>}
        </section>
      )}
    </div>
  );
};
export default PlanView;
