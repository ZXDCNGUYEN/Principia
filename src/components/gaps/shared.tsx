import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, CircleDashed, CircleDot, TriangleAlert, type LucideIcon } from 'lucide-react';
import { SKILL_BY_ID } from '../../data/skillGraph';
import type { SkillStatus } from '../../utils/gapEngine';
import { MathText } from '../MathText';
import { field, primary, secondary } from '../chat/ui';

/** Colour always comes with an icon and a word. */
export const STATUS: Record<SkillStatus, { vi: string; en: string; Icon: LucideIcon; box: string; text: string }> = {
  gap: { vi: 'Hổng', en: 'Gap', Icon: TriangleAlert, box: 'border-rose-400 bg-rose-50 text-rose-900', text: 'text-rose-700' },
  learning: { vi: 'Chưa chắc', en: 'Unsure', Icon: CircleDot, box: 'border-amber-400 bg-amber-50 text-amber-900', text: 'text-amber-700' },
  ok: { vi: 'Đã vững', en: 'Solid', Icon: CheckCircle2, box: 'border-emerald-400 bg-emerald-50 text-emerald-900', text: 'text-emerald-700' },
  new: { vi: 'Chưa kiểm tra', en: 'Not tested', Icon: CircleDashed, box: 'border-slate-300 bg-white text-slate-700', text: 'text-slate-500' },
};
export const skillName = (id: string, vi: boolean) => { const s = SKILL_BY_ID.get(id); return s ? (vi ? s.vi : s.en) : id; };
export const StatusTag: React.FC<{ status: SkillStatus; vi: boolean }> = ({ status, vi }) => {
  const s = STATUS[status];
  return <span className={`inline-flex items-center gap-1 text-xs font-medium ${s.text}`}><s.Icon className="h-3.5 w-3.5" aria-hidden="true" />{vi ? s.vi : s.en}</span>;
};

export const answerHint = (count: number, vi: boolean) =>
  count > 1 ? (vi ? `Nhập ${count} số theo đúng thứ tự đề hỏi, cách nhau bằng dấu ;` : `Type ${count} numbers in the order asked, separated by ;`)
    : vi ? 'Nhập một số. Phân số ghi dạng 3/4, số thập phân ghi 2,5.' : 'Type one number. Fractions as 3/4, decimals as 2.5.';

/** One typed-number question. `onAnswer(null)` means "I do not know". */
export const NumberQuestion: React.FC<{ q: string; count: number; vi: boolean; busy: boolean; onAnswer: (typed: string | null) => void }> = ({ q, count, vi, busy, onAnswer }) => {
  const [typed, setTyped] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { setTyped(''); ref.current?.focus(); }, [q]);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (typed.trim()) onAnswer(typed); }}>
      <MathText text={q} className="text-base text-slate-950" />
      <label className="mt-4 block text-xs text-slate-600">{answerHint(count, vi)}
        <input ref={ref} value={typed} onChange={(e) => setTyped(e.target.value)} disabled={busy} autoComplete="off" placeholder={count > 1 ? Array.from({ length: count }, () => '…').join(' ; ') : '…'} className={`${field} mt-1.5 !text-base`} />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="submit" disabled={busy || !typed.trim()} className={primary}>{vi ? 'Trả lời' : 'Answer'}</button>
        <button type="button" disabled={busy} onClick={() => onAnswer(null)} className={secondary}>{vi ? 'Mình chưa biết làm' : 'I do not know'}</button>
      </div>
    </form>
  );
};
