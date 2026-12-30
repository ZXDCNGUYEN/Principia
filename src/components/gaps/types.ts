import type { SkillStatus } from '../../utils/gapEngine';

export interface PhotoReport {
  id: string; at: string; title: string; problem: string;
  lines: Array<{ text: string; ok: boolean; comment: string }>;
  firstWrong: number;
  kind: 'concept' | 'procedure' | 'calculation' | 'reading' | 'none';
  reason: string; fix: string;
  used: Array<{ skill: string; ok: boolean }>;
  suspect: string | null;
  agreed?: boolean;
}
export interface GapQuestion {
  qid: string; mode: 'probe' | 'practice' | 'review'; skill: string; q: string; count: number; asked: number; right: number; streak: number; goal: number;
  probe: { target: string; result: Record<string, boolean>; queue: string[]; asked: number } | null;
}
export interface GapDone { mode: 'probe' | 'practice' | 'review'; roots?: string[]; path?: string[]; asked: number; right: number; mastered?: boolean }
export interface MapData {
  skills: Record<string, { p: number; n: number; ok: number; status: SkillStatus; due: string | null }>;
  roots: string[]; due: string[]; answers: number;
  found: Array<{ at: string; target: string; roots: string[]; path: string[]; asked: number }>;
  photos: PhotoReport[];
}
export interface AnswerResult { ok: boolean; why: string | null; skill: string; show: string; solution: string; status: SkillStatus; next: GapQuestion | null; done: GapDone | null }
export interface TestView {
  id: string; title: string; skills: string[]; perSkill: number; minutes: number; at: string; total: number;
  rounds: Array<{ openedAt: string; closedAt: string | null; submitted: number; mine: { startedAt: string; submittedAt: string | null; score: number | null } | null }>;
  rows: Array<{ userId: string; username: string; displayName: string; avatarColor: string; avatarDataUrl: string; scores: Array<number | null>; late: boolean[]; bySkill: Array<number[] | null> }> | null;
}
