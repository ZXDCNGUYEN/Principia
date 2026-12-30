import React from 'react';
import type { ContestRow } from './ContestSections';

/** Knowledge contests (Math, Physics, Chemistry, CS), shared by the exam page and the contest page. */
export type Subject = 'math' | 'physics' | 'chemistry' | 'cs' | 'ai' | 'mixed';
export const SUBJECT_LABEL: Record<Subject, [string, string]> = {
  math: ['Toán học', 'Math'], physics: ['Vật lý', 'Physics'], chemistry: ['Hóa học', 'Chemistry'], cs: ['Tin học', 'Informatics'], ai: ['AI', 'AI'], mixed: ['Tổng hợp', 'Mixed'],
};
export type Div = 'div4' | 'div3' | 'div2' | 'div1' | 'gm';
export const DIV_META: Record<Div, { name: string; cls: string; vi: string; en: string }> = {
  div4: { name: 'Div 4', cls: 'bg-slate-100 text-slate-700', vi: 'Trắc nghiệm 15 câu, 20 phút · nhập môn', en: '15 quick questions, 20 min' },
  div3: { name: 'Div 3', cls: 'bg-emerald-100 text-emerald-800', vi: 'Trắc nghiệm 15 câu, 25 phút · phổ thông', en: '15 questions, 25 min' },
  div2: { name: 'Div 2', cls: 'bg-blue-100 text-blue-800', vi: '7 bài, 90 phút · rating 800–2100', en: '7 problems, 90 min · 800–2100' },
  div1: { name: 'Div 1', cls: 'bg-violet-100 text-violet-800', vi: '6 bài, 120 phút · rating 1400–2600', en: '6 problems, 120 min · 1400–2600' },
  gm: { name: 'Div Grandmaster', cls: 'bg-rose-600 text-white', vi: '5 bài, 120 phút · rating 1900–3200', en: '5 problems, 120 min · 1900–3200' },
};
export const DIV_ORDER: Div[] = ['div4', 'div3', 'div2', 'div1', 'gm'];
export const DivBadge: React.FC<{ div?: Div | null }> = ({ div }) => div ? <span className={`mr-2 rounded-full px-2 py-0.5 text-xs font-semibold ${DIV_META[div].cls}`}>{DIV_META[div].name}</span> : null;

export interface QContest { div?: Div | null; format?: 'mcq' | 'problems'; id: string; title: string; kind: 'weekly' | 'official'; subject: Subject; start: string; durationMin: number; count: number; participants: number; status: 'upcoming' | 'running' | 'ended'; mine: { correct: number; at: string } | null; classId?: string | null; className?: string | null; team?: boolean; myTeam?: { id: string; name: string; members: string[] } | null; canManage?: boolean; reminded?: boolean }
/** Row of a knowledge contest in the running / upcoming / past tables. */
export function quizRow(c: QContest, vi: boolean, open: (id: string) => void): ContestRow {
  const unit = c.format === 'problems' ? (vi ? 'bài' : 'problems') : vi ? 'câu' : 'questions';
  return {
    id: c.id, title: c.title, start: c.start, durationMin: c.durationMin, participants: c.participants, badge: <DivBadge div={c.div} />,
    note: [SUBJECT_LABEL[c.subject][vi ? 0 : 1], `${c.count} ${unit}`, c.className, c.team ? (vi ? 'thi đồng đội' : 'teams') : ''].filter(Boolean).join(' · '),
    result: c.mine ? `${c.mine.correct}/${c.count}` : undefined, onOpen: () => open(c.id),
  };
}
