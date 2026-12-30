import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { errText, useApi, type PubUser } from '../../community/shared';
import { SKILL_BY_ID, SKILLS } from '../../data/skillGraph';
import { useI18n } from '../../i18n/core';
import type { SkillStatus } from '../../utils/gapEngine';
import { pairedStats } from '../../utils/pairedStats';
import { field, primary, secondary } from '../chat/ui';
import { skillName, STATUS, StatusTag } from './shared';
import type { TestView } from './types';

interface Row extends PubUser { userId: string; status: Record<string, SkillStatus>; roots: string[]; answers: number; photos: number }
const box = 'rounded-2xl border border-slate-200 bg-white p-5';
const num = (x: number, vi: boolean, d = 2) => x.toLocaleString(vi ? 'vi-VN' : 'en-GB', { maximumFractionDigits: d, minimumFractionDigits: d });

/** Excel opens a UTF-8 file correctly only with this mark in front; a leading = + - @ would run as a formula. */
export function toCsv(rows: Array<Array<string | number | null>>): string {
  const cell = (v: string | number | null) => { if (v === null) return ''; if (typeof v === 'number') return String(v); const s = /^[=+\-@\t]/.test(v) ? `'${v}` : v; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return '\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n');
}
function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const ClassGaps: React.FC<{ classId: string; isTeacher: boolean; onOpenTest: (id: string) => void }> = ({ classId, isTeacher, onOpenTest }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const api = useApi();
  const [rows, setRows] = useState<Row[]>([]);
  const [review, setReview] = useState({ checked: 0, agreed: 0 });
  const [tests, setTests] = useState<TestView[]>([]);
  const [hide, setHide] = useState(false);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [perSkill, setPerSkill] = useState(2);
  const [minutes, setMinutes] = useState(30);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    if (isTeacher) api<{ students: Row[]; photoReview: typeof review }>(`/api/gap/class/${classId}`).then((r) => { setRows(r.students); setReview(r.photoReview); }).catch((e) => setError(errText(e, vi)));
    api<{ tests: TestView[] }>(`/api/gap/class/${classId}/tests`).then((r) => setTests(r.tests)).catch((e) => setError(errText(e, vi)));
  }, [classId, isTeacher]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(load, [load]);
  const act = async (fn: () => Promise<unknown>) => { setBusy(true); setError(''); try { await fn(); load(); } catch (e) { setError(errText(e, vi)); } finally { setBusy(false); } };

  const code = useMemo(() => new Map([...rows].sort((a, b) => a.userId.localeCompare(b.userId)).map((r, i) => [r.userId, `HS${String(i + 1).padStart(2, '0')}`])), [rows]);
  const label = (r: { userId: string; displayName: string }) => (hide ? code.get(r.userId) ?? 'HS' : r.displayName);
  const common = useMemo(() => SKILLS.map((s) => ({ id: s.id, gap: rows.filter((r) => r.status[s.id] === 'gap').length, seen: rows.filter((r) => r.status[s.id] && r.status[s.id] !== 'new').length })).filter((x) => x.seen), [rows]);
  const top = [...common].filter((x) => x.gap).sort((a, b) => b.gap - a.gap || SKILL_BY_ID.get(a.id)!.grade - SKILL_BY_ID.get(b.id)!.grade);

  if (!isTeacher) {
    if (!tests.length) return <p className="mt-6 text-xs text-slate-500">{vi ? 'Giáo viên của lớp xem được bản đồ kiến thức Toán của bạn để biết cả lớp cần học lại phần nào.' : 'The teacher of this class can see your maths knowledge map.'}</p>;
    return (
      <section className="mt-6"><h2 className="mb-2 font-display text-lg font-semibold text-slate-950">{vi ? 'Bài kiểm tra của lớp' : 'Class tests'}</h2>
        <ul className="space-y-2">{tests.map((t) => { const r = t.rounds[t.rounds.length - 1]; const state = r.mine?.submittedAt ? `${r.mine.score}/10` : r.closedAt ? (vi ? 'đã đóng' : 'closed') : vi ? 'làm bài' : 'open'; return <li key={t.id}><button type="button" onClick={() => onOpenTest(t.id)} className={`${box} flex w-full items-center justify-between gap-3 !p-4 text-left hover:border-blue-400`}><span className="font-medium text-slate-950">{t.title} <span className="font-normal text-slate-500">· {vi ? 'lần' : 'round'} {t.rounds.length}</span></span><span className="text-sm font-semibold text-blue-700">{state}</span></button></li>; })}</ul>
        <p className="mt-3 text-xs text-slate-500">{vi ? 'Giáo viên của lớp xem được điểm và bản đồ kiến thức Toán của bạn.' : 'The teacher can see your scores and your maths knowledge map.'}</p>
      </section>
    );
  }

  return (
    <section className="mt-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold text-slate-950">{vi ? 'Lỗ hổng kiến thức của lớp' : 'Knowledge gaps of the class'}</h2>
        <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} />{vi ? 'Ẩn tên học sinh (HS01, HS02…)' : 'Hide names'}</label>
      </div>
      {error && <p className="text-sm text-rose-700" role="alert">{error}</p>}
      {common.length === 0 ? <p className={`${box} text-sm text-slate-600`}>{vi ? 'Chưa có dữ liệu. Nhờ học sinh vào mục "Tìm lỗ hổng", hoặc tạo bài kiểm tra bên dưới.' : 'No data yet. Ask students to open "Find gaps", or create a test below.'}</p> : (
        <>
          <div className={box}>
            <h3 className="mb-3 text-sm font-semibold text-slate-950">{vi ? 'Cả lớp đang hổng nhiều nhất' : 'Most common gaps'}</h3>
            {top.length === 0 ? <p className="text-sm text-slate-600">{vi ? 'Chưa thấy lỗ hổng nào.' : 'None found.'}</p> : (
              <ul className="space-y-2.5">{top.slice(0, 6).map((x) => (
                <li key={x.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 text-sm sm:grid-cols-[260px_1fr_110px]">
                  <span className="text-slate-900">{skillName(x.id, vi)} <span className="text-slate-500">({vi ? 'lớp' : 'grade'} {SKILL_BY_ID.get(x.id)!.grade})</span></span>
                  <span className="order-last col-span-2 h-2.5 overflow-hidden rounded-r bg-slate-100 sm:order-none sm:col-span-1"><span className="block h-full rounded-r bg-blue-600" style={{ width: `${(100 * x.gap) / x.seen}%` }} /></span>
                  <span className="text-right text-xs tabular-nums text-slate-700">{x.gap}/{x.seen} {vi ? 'học sinh' : 'students'}</span>
                </li>))}</ul>
            )}
          </div>
          <div className={`${box} !p-0`}>
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3"><h3 className="text-sm font-semibold text-slate-950">{vi ? 'Từng học sinh' : 'By student'}</h3><span className="flex flex-wrap gap-3">{(['gap', 'learning', 'ok', 'new'] as SkillStatus[]).map((s) => <StatusTag key={s} status={s} vi={vi} />)}</span></div>
            <div className="relative overflow-x-auto border-t border-slate-100">
              <table className="text-xs">
                <thead><tr><th className="sticky left-0 z-10 min-w-36 bg-white px-3 py-2 text-left font-medium text-slate-600">{vi ? 'Học sinh' : 'Student'}</th>{common.map((x) => <th key={x.id} className="h-32 min-w-9 px-1 align-bottom font-medium text-slate-700"><span className="inline-block max-h-32 overflow-hidden text-ellipsis whitespace-nowrap [writing-mode:vertical-rl] rotate-180">{skillName(x.id, vi)}</span></th>)}</tr></thead>
                <tbody>{rows.map((r) => (
                  <tr key={r.userId} className="border-t border-slate-100"><td className="sticky left-0 z-10 bg-white px-3 py-1.5 text-sm text-slate-900">{label(r)}</td>
                    {common.map((x) => { const s = STATUS[r.status[x.id] ?? 'new']; return <td key={x.id} className="p-0.5"><span title={`${label(r)}: ${skillName(x.id, vi)}, ${vi ? s.vi : s.en}`} className={`flex h-8 w-8 items-center justify-center rounded border ${s.box}`}><s.Icon className="h-3.5 w-3.5" aria-hidden="true" /><span className="sr-only">{vi ? s.vi : s.en}</span></span></td>; })}</tr>
                ))}</tbody>
              </table>
            </div>
          </div>
        </>
      )}
      {review.checked > 0 && <p className="text-xs text-slate-600">{vi ? `Học sinh đã kiểm lại ${review.checked} lần AI đọc bài làm và xác nhận đúng ${review.agreed} lần (${Math.round((100 * review.agreed) / review.checked)}%).` : `Students reviewed ${review.checked} AI readings and confirmed ${review.agreed} (${Math.round((100 * review.agreed) / review.checked)}%).`}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
        <div><h2 className="font-display text-xl font-semibold text-slate-950">{vi ? 'Kiểm tra trước và sau' : 'Before and after tests'}</h2><p className="text-sm text-slate-600">{vi ? 'Lần 1 trước khi học, lần 2 sau vài tuần. Hai lần cùng dạng câu hỏi nhưng khác số, nên so được sự tiến bộ.' : 'Round 1 before, round 2 some weeks later: same question types, other numbers.'}</p></div>
        {!creating && <button type="button" onClick={() => { setCreating(true); setPicked(top.slice(0, 5).map((x) => x.id)); }} className={primary}><Plus className="h-4 w-4" aria-hidden="true" />{vi ? 'Tạo bài kiểm tra' : 'New test'}</button>}
      </div>
      {creating && (
        <form onSubmit={(e) => { e.preventDefault(); void act(async () => { await api(`/api/gap/class/${classId}/tests`, { body: { title, skills: picked, perSkill, minutes } }); setCreating(false); setTitle(''); }); }} className={`${box} space-y-4`}>
          <label className="block text-sm font-medium text-slate-900">{vi ? 'Tên bài' : 'Title'}<input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={100} placeholder={vi ? 'Khảo sát đầu tháng 1' : 'January survey'} className={`${field} mt-1`} /></label>
          <fieldset><legend className="text-sm font-medium text-slate-900">{vi ? `Kiến thức cần đo (chọn 1 đến 12, đang chọn ${picked.length})` : `Skills (1 to 12, ${picked.length} chosen)`}</legend>
            <div className="mt-2 max-h-64 space-y-3 overflow-y-auto rounded-lg border border-slate-200 p-3">{[6, 7, 8, 9, 10, 11, 12].map((g) => <div key={g}><p className="text-xs font-semibold text-slate-600">{vi ? 'Lớp' : 'Grade'} {g}</p><div className="mt-1 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">{SKILLS.filter((s) => s.grade === g).map((s) => <label key={s.id} className="flex items-center gap-2 text-sm text-slate-800"><input type="checkbox" checked={picked.includes(s.id)} disabled={!picked.includes(s.id) && picked.length >= 12} onChange={(e) => setPicked((x) => (e.target.checked ? [...x, s.id] : x.filter((y) => y !== s.id)))} />{vi ? s.vi : s.en}</label>)}</div></div>)}</div>
          </fieldset>
          <div className="flex flex-wrap items-end gap-4 text-sm text-slate-900">
            <label className="font-medium">{vi ? 'Số câu mỗi kiến thức' : 'Questions per skill'}<select value={perSkill} onChange={(e) => setPerSkill(Number(e.target.value))} className={`${field} mt-1`}>{[1, 2, 3].map((n) => <option key={n}>{n}</option>)}</select></label>
            <label className="font-medium">{vi ? 'Thời gian (phút)' : 'Minutes'}<input type="number" min={5} max={120} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className={`${field} mt-1`} /></label>
            <p className="pb-2 text-slate-600">{vi ? 'Tổng' : 'Total'}: {picked.length * perSkill} {vi ? 'câu' : 'questions'}</p>
          </div>
          <div className="flex gap-2"><button type="submit" disabled={busy || !picked.length} className={primary}>{vi ? 'Mở lần 1 cho cả lớp' : 'Open round 1'}</button><button type="button" onClick={() => setCreating(false)} className={secondary}>{vi ? 'Huỷ' : 'Cancel'}</button></div>
        </form>
      )}
      {tests.map((t) => <TestResult key={t.id} t={t} vi={vi} busy={busy} code={code} label={label} onRound={(action) => void act(() => api(`/api/gap/tests/${t.id}/round`, { body: { action } }))} onDelete={() => { if (window.confirm(vi ? 'Xoá bài kiểm tra này cùng mọi kết quả?' : 'Delete this test and all results?')) void act(() => api(`/api/gap/tests/${t.id}`, { method: 'DELETE' })); }} />)}
    </section>
  );
};

const TestResult: React.FC<{ t: TestView; vi: boolean; busy: boolean; code: Map<string, string>; label: (r: { userId: string; displayName: string }) => string; onRound: (action: 'open' | 'close') => void; onDelete: () => void }> = ({ t, vi, busy, code, label, onRound, onDelete }) => {
  const rows = t.rows ?? [];
  const pairs = rows.filter((r) => r.scores[0] !== null && r.scores[1] !== null);
  const s = pairedStats(pairs.map((r) => [r.scores[0]!, r.scores[1]!]));
  const r = t.rounds[t.rounds.length - 1];
  const bySkill = t.skills.map((id, i) => ({ id, rate: [0, 1].map((k) => (pairs.length ? (100 * pairs.reduce((n, p) => n + (p.bySkill[k]?.[i] ?? 0), 0)) / (pairs.length * t.perSkill) : 0)) }));
  const exportCsv = () => download(`ket-qua-${t.id}.csv`, toCsv([
    [vi ? 'Mã' : 'Code', vi ? 'Lần 1' : 'Round 1', vi ? 'Lần 2' : 'Round 2', vi ? 'Chênh lệch' : 'Gain', ...t.skills.flatMap((id) => [1, 2].map((k) => `${skillName(id, vi)} (${vi ? 'lần' : 'round'} ${k})`))],
    ...rows.map((x) => [code.get(x.userId) ?? 'HS', x.scores[0], x.scores[1], x.scores[0] !== null && x.scores[1] !== null ? Math.round((x.scores[1] - x.scores[0]) * 100) / 100 : null, ...t.skills.flatMap((_, i) => [0, 1].map((k) => x.bySkill[k]?.[i] ?? null))]),
  ]));
  return (
    <article className={box}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h3 className="font-display text-lg font-semibold text-slate-950">{t.title}</h3><p className="text-sm text-slate-600">{t.total} {vi ? 'câu' : 'questions'} · {t.minutes} {vi ? 'phút' : 'min'} · {t.rounds.map((x, i) => `${vi ? 'lần' : 'round'} ${i + 1}: ${x.submitted} ${vi ? 'bài nộp' : 'submitted'}${x.closedAt ? (vi ? ' (đã đóng)' : ' (closed)') : ''}`).join(' · ')}</p></div>
        <div className="flex flex-wrap gap-2">
          {!r.closedAt && <button type="button" disabled={busy} onClick={() => onRound('close')} className={secondary}>{vi ? `Đóng lần ${t.rounds.length}` : `Close round ${t.rounds.length}`}</button>}
          {r.closedAt && t.rounds.length < 2 && <button type="button" disabled={busy} onClick={() => onRound('open')} className={primary}>{vi ? 'Mở lần 2' : 'Open round 2'}</button>}
          <button type="button" onClick={exportCsv} className={secondary}><Download className="h-4 w-4" aria-hidden="true" />{vi ? 'Tải bảng số liệu' : 'Download data'}</button>
          <button type="button" onClick={onDelete} disabled={busy} aria-label={vi ? 'Xoá bài kiểm tra' : 'Delete test'} className="p-2 text-slate-500 hover:text-rose-700"><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>
      {t.rounds.length === 2 && (pairs.length === 0 ? <p className="mt-3 text-sm text-slate-600">{vi ? 'Chưa có học sinh nào nộp cả hai lần.' : 'Nobody has taken both rounds yet.'}</p> : (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {([[vi ? 'Trung bình lần 1' : 'Mean, round 1', num(s.before, vi), `${vi ? 'độ lệch chuẩn' : 'SD'} ${num(s.sdBefore, vi)}`], [vi ? 'Trung bình lần 2' : 'Mean, round 2', num(s.after, vi), `${vi ? 'độ lệch chuẩn' : 'SD'} ${num(s.sdAfter, vi)}`], [vi ? 'Tăng trung bình' : 'Mean gain', `${s.gain > 0 ? '+' : ''}${num(s.gain, vi)}`, vi ? 'trên thang 10' : 'out of 10'], [vi ? 'Số bạn tiến bộ' : 'Improved', `${s.improved}/${s.n}`, vi ? 'nộp cả hai lần' : 'took both rounds']] as Array<[string, string, string]>).map(([k, v, note]) => (
              <div key={k} className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-600">{k}</dt><dd className="font-display text-2xl font-semibold tabular-nums text-slate-950">{v}</dd><dd className="text-xs text-slate-500">{note}</dd></div>))}
          </dl>
          <p className="mt-3 text-sm text-slate-700">{s.p === undefined ? (vi ? 'Cần ít nhất 3 học sinh nộp cả hai lần để kiểm định thống kê.' : 'At least 3 students with both rounds are needed for a statistical test.')
            : vi ? `Kiểm định t ghép cặp: t(${s.n - 1}) = ${num(s.t!, vi)}, p ${s.p < 0.001 ? '< 0,001' : `= ${num(s.p, vi, 3)}`}, cỡ ảnh hưởng d = ${num(s.d!, vi)}. ${s.p < 0.05 ? `Mức ${s.gain > 0 ? 'tăng' : 'giảm'} này khó có thể chỉ do ngẫu nhiên.` : 'Chưa đủ căn cứ để nói thay đổi này không phải do ngẫu nhiên.'}`
            : `Paired t-test: t(${s.n - 1}) = ${num(s.t!, vi)}, p ${s.p < 0.001 ? '< 0.001' : `= ${num(s.p, vi, 3)}`}, d = ${num(s.d!, vi)}. ${s.p < 0.05 ? 'Unlikely to be chance alone.' : 'Not enough evidence against chance.'}`}{s.n < 30 && ` ${vi ? 'Nhóm còn nhỏ nên kết luận cần thận trọng.' : 'The group is small, so read this with care.'}`}</p>
          <p className="mt-1 text-xs text-slate-500">{vi ? 'Muốn khẳng định tiến bộ là nhờ web, bạn cần thêm một lớp đối chứng không dùng web và làm cùng bài kiểm tra.' : 'To credit the site for the gain, also test a comparison class that does not use it.'}</p>
          <table className="mt-4 w-full text-sm"><thead className="text-left text-xs text-slate-600"><tr><th className="py-1 font-medium">{vi ? 'Tỉ lệ đúng theo kiến thức' : 'Right answers by skill'}</th><th className="px-2 text-right font-medium">{vi ? 'Lần 1' : 'Round 1'}</th><th className="px-2 text-right font-medium">{vi ? 'Lần 2' : 'Round 2'}</th></tr></thead>
            <tbody>{bySkill.map((x) => <tr key={x.id} className="border-t border-slate-100"><td className="py-1.5 text-slate-900">{skillName(x.id, vi)}</td>{x.rate.map((v, k) => <td key={k} className="px-2 text-right tabular-nums text-slate-900">{Math.round(v)}%</td>)}</tr>)}</tbody></table>
        </>
      ))}
      {rows.some((x) => x.scores.some((y) => y !== null)) && (
        <details className="mt-4 text-sm"><summary className="cursor-pointer font-medium text-blue-700">{vi ? 'Điểm từng học sinh' : 'Scores by student'}</summary>
          <table className="mt-2 w-full"><tbody>{rows.map((x) => <tr key={x.userId} className="border-t border-slate-100"><td className="py-1.5 text-slate-900">{label(x)}</td>{[0, 1].map((k) => <td key={k} className="px-2 text-right tabular-nums text-slate-800">{x.scores[k] === null ? '–' : num(x.scores[k]!, vi, 1)}{x.late[k] && <span className="ml-1 text-xs text-amber-700">{vi ? 'trễ' : 'late'}</span>}</td>)}</tr>)}</tbody></table></details>
      )}
    </article>
  );
};
