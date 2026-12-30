/**
 * Timed multiple-choice exams, stored in DATA_DIR/exams.json.
 *  - Mock exams ("đề thi thử"): a student picks a subject, level and length; questions come from the
 *    question bank (examBank.json + lecture quizzes) or are written by Gemini. Answers stay on the
 *    server until the student submits; the score counts toward the leaderboard (10 attempts a day).
 *  - Knowledge contests ("kỳ thi kiến thức"): everyone gets the same questions in a fixed window,
 *    ranked by score then by time. A weekly one is created automatically (Saturday 20:00, Vietnam time),
 *    admins can create more.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Express, type Request, type Response } from 'express';
import { readJson, writeJsonAtomic, type AccountStore, type StoredUser } from './accountStore.ts';
import { LECTURES } from '../src/data/lectures/index.ts';
import { problemDelta, RATING_VERSION, ratingDeltas, upgradeHistory, type RatedTask } from './communityHub.ts';
import { CODE_PROBLEMS } from '../src/data/codeProblems.ts';
import { gradeNumeric, publicExercise, type Exercise } from './exerciseHub.ts';

export type ExamSubject = 'math' | 'physics' | 'chemistry' | 'cs' | 'ai' | 'mixed';
export interface Mcq { q: string; o: string[]; a: number; e: string }
type AiJson = (args: { system: string; prompt: string; schema: unknown; deep?: boolean }) => Promise<string>;

interface Attempt {
  id: string; userId: string; subject: ExamSubject; level: 'basic' | 'advanced'; source: 'bank' | 'ai'; grade?: number;
  questions: Mcq[]; startedAt: string; durationMin: number;
  submittedAt?: string; answers?: number[]; correct?: number;
}
export type Div = 'div4' | 'div3' | 'div2' | 'div1' | 'gm';
export const DIVS: Div[] = ['div4', 'div3', 'div2', 'div1', 'gm'];
const DIV_NAME: Record<Div, string> = { div4: 'Div 4', div3: 'Div 3', div2: 'Div 2', div1: 'Div 1', gm: 'Div Grandmaster' };
/** Question tiers (1 = basic … 3 = olympiad), length and duration for each division. */
export const DIV_RULES: Record<Div, { tiers: number[]; count: number; minutes: number }> = {
  div4: { tiers: [1], count: 15, minutes: 20 },
  div3: { tiers: [1, 2], count: 15, minutes: 25 },
  div2: { tiers: [2], count: 20, minutes: 30 },
  div1: { tiers: [2, 3], count: 20, minutes: 40 },
  gm: { tiers: [3], count: 25, minutes: 50 },
};
/**
 * Div 2, Div 1 and Grandmaster run like Codeforces/AtCoder rounds: a few real problems, not a quiz.
 * Tin học uses judged code problems picked along a rating ladder; Toán/Lý/Hóa use problems with
 * a numeric answer (graded instantly). Ranked by solved count, then ICPC penalty.
 */
export const PROBLEM_DIVS: Partial<Record<Div, { count: number; minutes: number; ladder: number[] }>> = {
  div2: { count: 7, minutes: 90, ladder: [800, 1000, 1200, 1400, 1600, 1900, 2100] },
  div1: { count: 6, minutes: 120, ladder: [1400, 1700, 1900, 2100, 2400, 2600] },
  gm: { count: 5, minutes: 120, ladder: [1900, 2300, 2600, 2900, 3200] },
};
/** Answer-task mix per division: [track, level] pairs, easiest first ('paper' = real olympiad problem). */
const ANSWER_MIX: Record<'div2' | 'div1' | 'gm', Array<'pt2' | 'c2' | 'c3' | 'paper'>> = {
  div2: ['pt2', 'pt2', 'pt2', 'c2', 'c2', 'c3', 'c3'],
  div1: ['c2', 'c2', 'c3', 'c3', 'c3', 'paper'],
  gm: ['c3', 'c3', 'c3', 'paper', 'paper'],
};
export const PENALTY_MS = 20 * 60_000;
export interface ContestTask { ref: string; kind: 'answer' | 'code'; rating?: number }
export interface TaskState { ok: boolean; tries: number; solvedMs?: number }
/** Weekly contest day per subject (0 = Sunday), 20:00 Vietnam time. */
export const WEEKLY_DAY: Record<'math' | 'physics' | 'chemistry' | 'cs', number> = { math: 2, physics: 3, chemistry: 4, cs: 5 };

export interface QuizContest {
  id: string; title: string; kind: 'weekly' | 'official'; subject: ExamSubject; div?: Div; start: string; durationMin: number;
  questions: Mcq[]; createdBy?: string; entries: Record<string, { answers: number[]; correct: number; at: string; ms: number; tasks?: TaskState[]; upsolve?: TaskState[]; upsolveOnly?: boolean; noted?: boolean }>;
  /** Private contest of one class (teacher-made). */
  classId?: string;
  /** ICPC-style team contest: entries are keyed by team id. */
  team?: boolean;
  teams?: Record<string, { name: string; members: string[] }>;
  /** 'problems' = Codeforces-style round (Div 2, Div 1, Grandmaster). */
  format?: 'problems';
  tasks?: ContestTask[];
  rewarded?: boolean;
  ratingApplied?: boolean;
}
export type RatedSubject = 'math' | 'physics' | 'chemistry' | 'cs';
export const RATED_SUBJECTS: RatedSubject[] = ['math', 'physics', 'chemistry', 'cs'];
export interface KnowledgeRating { rating: number; contests: number; history: Array<{ contestId: string; rating: number; delta: number; rank: number; at: string }> }
interface ExamFile { attempts: Attempt[]; contests: QuizContest[]; ratings: Record<string, Partial<Record<RatedSubject, KnowledgeRating>>>; reminders?: Record<string, string[]>; reminded?: string[]; ratingVersion?: number }

/** Knowledge rating starts here; each division is rated only for players below its cap (like Codeforces). */
export const KNOWLEDGE_START = 1200;
export const DIV_CAP: Record<Div, number> = { div4: 1400, div3: 1600, div2: 2100, div1: Infinity, gm: Infinity };
/** Average rating of one multiple-choice question per division. */
const QUIZ_RATING: Record<Div, number> = { div4: 1000, div3: 1300, div2: 1600, div1: 1900, gm: 2200 };
/** Division that fits a rating best. */
export function suggestDiv(rating: number | null | undefined): Div {
  const r = rating ?? 0;
  return r >= 2400 ? 'gm' : r >= 1900 ? 'div1' : r >= 1400 ? 'div2' : r >= 1200 ? 'div3' : 'div4';
}

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DATA_SRC = path.resolve(HERE, '..', 'src', 'data');
const SUBJECTS: ExamSubject[] = ['math', 'physics', 'chemistry', 'cs', 'ai', 'mixed'];
const VN = 7 * 3600_000;
const MAX_ATTEMPTS = 4000;
const POINTS_PER_DAY = 10;
const GRACE_MS = 30_000;
const SUBJECT_VI: Record<string, string> = { math: 'Toán học', physics: 'Vật lý', chemistry: 'Hóa học', cs: 'Tin học', ai: 'Trí tuệ nhân tạo', mixed: 'Tổng hợp' };

const rid = () => `${Date.now().toString(36)}${crypto.randomBytes(3).toString('hex')}`;
function bearer(req: Request): string {
  const h = req.headers.authorization ?? '';
  return h.startsWith('Bearer ') ? h.slice(7).trim() : '';
}
function shuffle<T>(arr: T[], seed?: number): T[] {
  const a = [...arr];
  let s = seed ?? Math.floor(Math.random() * 2 ** 31);
  const rnd = () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function validMcq(x: unknown): x is Mcq {
  const m = x as Mcq;
  return !!m && typeof m.q === 'string' && m.q.trim().length > 0 && Array.isArray(m.o) && m.o.length >= 2 && m.o.length <= 6 &&
    m.o.every((o) => typeof o === 'string') && Number.isInteger(m.a) && m.a >= 0 && m.a < m.o.length;
}
/** Shuffles the options of one question so the answer letter is not always the same. */
function shuffleOptions(m: Mcq): Mcq {
  const order = shuffle(m.o.map((_, i) => i));
  return { q: m.q, o: order.map((i) => m.o[i]), a: order.indexOf(m.a), e: m.e ?? '' };
}
export const publicQuestions = (qs: Mcq[]) => qs.map((m) => ({ q: m.q, o: m.o }));
export function scoreAnswers(qs: Mcq[], answers: unknown): { answers: number[]; correct: number } {
  const arr = Array.isArray(answers) ? answers : [];
  const clean = qs.map((_, i) => (Number.isInteger(arr[i]) ? (arr[i] as number) : -1));
  return { answers: clean, correct: clean.reduce((n, a, i) => n + (a === qs[i].a ? 1 : 0), 0) };
}
/** Next given weekday (default Saturday) 20:00 Vietnam time at or after `now` (the current one while it is still running). */
export function weeklyQuizSlot(now: number, durationMin = 30, weekday = 6): number {
  const vn = new Date(now + VN);
  const day = vn.getUTCDay();
  const base = Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate(), 20) - VN;
  let start = base + ((weekday - day + 7) % 7) * 86400_000;
  if (start + durationMin * 60_000 <= now) start += 7 * 86400_000;
  return start;
}

export class ExamHub {
  private file: string;
  private data: ExamFile;
  private store: AccountStore;
  private bank: Array<Mcq & { s: string; l: string; t: number }>;
  private opts: {
    ai: AiJson | null; schema: unknown;
    isAdmin: (u: StoredUser) => boolean;
    record: (userId: string, id: string, subject: string, score10: number, correct: boolean) => { gained: number };
    exercises?: { find: (id: string) => Exercise | undefined; bank: () => Exercise[] };
    judge?: { has: (problemId: string) => boolean; run: (problemId: string, language: string, code: string) => Promise<{ verdict: string; passed: number; total: number; compileLog: string }> };
    notify?: (userId: string, kind: string, text: string, link: string) => void;
    email?: (to: string, subject: string, html: string) => Promise<void>;
    /** Wrong answers for the mistake notebook. */
    mistakes?: { paper: (userId: string, id: string, title: string, subject: string, qs: Mcq[], answers: number[]) => void; task: (userId: string, task: ContestTask, title: string, subject: string) => void };
    classes?: { isTeacher: (userId: string, classId: string) => boolean; isMember: (userId: string, classId: string) => boolean; name: (classId: string) => string | null };
  };
  private lastTask = new Map<string, number>();
  private saveTimer: NodeJS.Timeout | null = null;
  private lastAi = new Map<string, number>();

  constructor(dataDir: string, store: AccountStore, opts: ExamHub['opts']) {
    this.file = path.join(dataDir, 'exams.json');
    this.store = store;
    this.opts = opts;
    const loaded = readJson<Partial<ExamFile>>(this.file, {});
    this.data = { attempts: loaded.attempts ?? [], contests: loaded.contests ?? [], ratings: loaded.ratings ?? {}, reminders: loaded.reminders ?? {}, reminded: loaded.reminded ?? [], ratingVersion: loaded.ratingVersion };
    if (this.data.ratingVersion !== RATING_VERSION) {
      for (const [userId, by] of Object.entries(this.data.ratings)) {
        for (const row of Object.values(by)) if (row) upgradeHistory(row, (cid) => { const c = this.data.contests.find((x) => x.id === cid); return c ? this.ratedTasks(c, userId) : []; });
      }
      this.data.ratingVersion = RATING_VERSION;
      this.save();
    }
    const quiz = JSON.parse(fs.readFileSync(path.join(DATA_SRC, 'quizzes.json'), 'utf-8')) as Record<string, Mcq[]>;
    const extra = JSON.parse(fs.readFileSync(path.join(DATA_SRC, 'examBank.json'), 'utf-8')) as Array<Mcq & { s: string; l: string }>;
    this.bank = extra.map((m) => ({ ...m, t: m.l === 'basic' ? 1 : 3 }));
    for (const l of LECTURES) for (const m of quiz[l.id] ?? []) if (validMcq(m)) this.bank.push({ ...m, s: l.subject, l: l.level >= 2 ? 'advanced' : 'basic', t: Math.min(3, Math.max(1, l.level)) });
  }

  private save() {
    if (this.saveTimer) return;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      this.flush();
    }, 1500);
  }
  flush() {
    if (this.data.attempts.length > MAX_ATTEMPTS) this.data.attempts.splice(0, this.data.attempts.length - MAX_ATTEMPTS);
    for (const a of this.data.attempts.slice(0, -1000)) if (a.submittedAt) a.questions = a.questions.map((m) => ({ ...m, e: '' }));
    writeJsonAtomic(this.file, this.data);
  }
  private userOf(req: Request): StoredUser | null {
    const local = (req.res?.locals as { adminUser?: StoredUser | null } | undefined)?.adminUser;
    if (local !== undefined) return local;
    return this.store.resolveToken(bearer(req))?.user ?? null;
  }

  bankCount() {
    const out: Record<string, { basic: number; advanced: number }> = {};
    for (const m of this.bank) {
      out[m.s] ??= { basic: 0, advanced: 0 };
      out[m.s][m.l === 'basic' ? 'basic' : 'advanced']++;
    }
    return out;
  }

  pickFromBank(subject: ExamSubject, level: 'basic' | 'advanced' | 'any', count: number, seed?: number): Mcq[] {
    const subjects = subject === 'mixed' ? ['math', 'physics', 'chemistry', 'cs'] : [subject];
    const per = Math.ceil(count / subjects.length);
    const out: Mcq[] = [];
    for (const s of subjects) {
      let pool = this.bank.filter((m) => m.s === s && (level === 'any' || m.l === level));
      if (pool.length < per) pool = this.bank.filter((m) => m.s === s);
      out.push(...shuffle(pool, seed).slice(0, per));
    }
    return shuffle(out, seed).slice(0, count).map(({ q, o, a, e }) => shuffleOptions({ q, o, a, e }));
  }

  /** Questions for one division: only the allowed tiers, widening one step at a time if the bank is short. */
  pickForDiv(subject: Exclude<ExamSubject, 'mixed'>, div: Div, count: number, seed?: number): Mcq[] {
    const want = DIV_RULES[div].tiers;
    let pool = this.bank.filter((m) => m.s === subject && want.includes(m.t));
    for (let widen = 1; pool.length < count && widen <= 2; widen++) {
      pool = this.bank.filter((m) => m.s === subject && want.some((t) => Math.abs(m.t - t) <= widen));
    }
    return shuffle(pool, seed).slice(0, count).map(({ q, o, a, e }) => shuffleOptions({ q, o, a, e }));
  }

  private async aiQuestions(subject: ExamSubject, level: 'basic' | 'advanced', grade: number | undefined, count: number, topic: string): Promise<Mcq[]> {
    if (!this.opts.ai) throw Object.assign(new Error('ai_unavailable'), { code: 'ai_unavailable' });
    const who = level === 'advanced' ? 'học sinh chuyên, ôn thi học sinh giỏi và olympic' : `học sinh lớp ${grade ?? 12} theo chương trình GDPT 2018 của Bộ GD&ĐT`;
    const text = await this.opts.ai({
      system: 'Bạn là giáo viên ra đề thi trắc nghiệm giỏi ở Việt Nam. Viết câu hỏi MỚI, chính xác tuyệt đối, mỗi câu đúng một đáp án. Dùng LaTeX trong $...$ cho công thức. Trả về JSON đúng schema.',
      prompt: `Soạn ${count} câu trắc nghiệm môn ${SUBJECT_VI[subject]} cho ${who}.${topic ? ` Chủ đề: ${topic}.` : ''} Mỗi câu có 4 lựa chọn, trường "a" là chỉ số (0–3) của đáp án đúng, trường "e" giải thích ngắn gọn vì sao. Độ khó tăng dần. Tự kiểm tra lại đáp án trước khi trả lời.`,
      schema: this.opts.schema,
      deep: level === 'advanced',
    });
    const parsed = JSON.parse(text) as { questions?: unknown[] };
    const qs = (parsed.questions ?? []).filter(validMcq).slice(0, count).map((m) => ({ q: m.q, o: m.o.slice(0, 6), a: m.a, e: typeof m.e === 'string' ? m.e : '' }));
    if (qs.length < Math.min(5, count)) throw Object.assign(new Error('ai_bad_output'), { code: 'ai_bad_output' });
    return qs;
  }

  /** Picks the problems of a Codeforces-style division round. */
  pickTasks(subject: Exclude<ExamSubject, 'mixed'>, div: Div, seed: number): ContestTask[] {
    const rule = PROBLEM_DIVS[div];
    if (!rule) return [];
    const rnd = (() => { let x = seed % 2 ** 31 || 1; return () => ((x = (x * 1103515245 + 12345) % 2 ** 31) / 2 ** 31); })();
    const used = new Set<string>();
    if (subject === 'cs') {
      const pool = CODE_PROBLEMS.filter((p) => p.rating && (this.opts.judge?.has(p.id) ?? true));
      return rule.ladder.map((target) => {
        const near = pool.filter((p) => !used.has(p.id) && Math.abs((p.rating ?? 0) - target) <= 100);
        const pickFrom = near.length ? near : pool.filter((p) => !used.has(p.id)).sort((a, b) => Math.abs((a.rating ?? 0) - target) - Math.abs((b.rating ?? 0) - target)).slice(0, 5);
        const p = pickFrom[Math.floor(rnd() * pickFrom.length)];
        used.add(p.id);
        return { ref: p.id, kind: 'code' as const, rating: p.rating };
      });
    }
    if (!this.opts.exercises || !['math', 'physics', 'chemistry'].includes(subject)) return [];
    const bank = this.opts.exercises.bank().filter((e) => e.subject === subject && e.numeric?.length);
    const mix = ANSWER_MIX[div as 'div2' | 'div1' | 'gm'];
    const RATING = { pt2: 1200, c2: 1700, c3: 2200, paper: 2700 } as const;
    return mix.map((kind) => {
      const ok = (e: Exercise) => (kind === 'paper' ? !!e.paper : !e.paper && (kind === 'pt2' ? e.track === 'pt' && e.level >= 2 : e.track === 'chuyen' && e.level === (kind === 'c2' ? 2 : 3)));
      // Many bank exercises are the same problem with other numbers (same title): use each title once per round.
      const fresh = (e: Exercise) => !used.has(e.id) && !used.has(e.title);
      let pool = bank.filter((e) => ok(e) && fresh(e));
      if (!pool.length) pool = bank.filter((e) => e.track === 'chuyen' && fresh(e));
      if (!pool.length) pool = bank.filter((e) => !used.has(e.id));
      const e = pool[Math.floor(rnd() * pool.length)];
      used.add(e.id).add(e.title);
      return { ref: e.id, kind: 'answer' as const, rating: RATING[kind] };
    });
  }

  /** True when two answer tasks are the same exercise with different numbers. */
  private hasTwins(tasks: ContestTask[]): boolean {
    const titles = tasks.filter((t) => t.kind === 'answer').map((t) => this.opts.exercises?.find(t.ref)?.title ?? t.ref);
    return new Set(titles).size < titles.length;
  }

  /** Public view of the tasks (statements without answers). */
  private taskViews(c: QuizContest, withKey: boolean) {
    return (c.tasks ?? []).map((t, i) => {
      const label = String.fromCharCode(65 + i);
      if (t.kind === 'code') return { label, kind: t.kind, ref: t.ref, rating: t.rating ?? null };
      const ex = this.opts.exercises?.find(t.ref);
      return { label, kind: t.kind, ref: t.ref, rating: t.rating ?? null, exercise: ex ? publicExercise(ex) : null, key: withKey && ex ? { answer: ex.answer, solution: ex.solution } : undefined };
    });
  }

  /** Recomputes solved count and ICPC penalty of one entry. */
  private static tally(tasks: TaskState[]) {
    let correct = 0, ms = 0;
    for (const t of tasks) if (t?.ok) { correct++; ms += (t.solvedMs ?? 0) + PENALTY_MS * Math.max(0, t.tries - 1); }
    return { correct, ms };
  }

  /* ---------------------------- quiz contests ---------------------------- */
  /** One weekly contest per subject (its own weekday, 20:00), each in five divisions. */
  private ensureWeekly() {
    let added = false;
    for (const subject of Object.keys(WEEKLY_DAY) as Array<keyof typeof WEEKLY_DAY>) {
      for (const div of DIVS) {
        const rule = DIV_RULES[div];
        const round = PROBLEM_DIVS[div];
        const minutes = round?.minutes ?? rule.minutes;
        const start = weeklyQuizSlot(Date.now(), minutes, WEEKLY_DAY[subject]);
        const date = new Date(start + VN).toISOString().slice(0, 10);
        const id = `qw-${subject}-${div}-${date}`;
        const seed = (start / 1000 + DIVS.indexOf(div) * 7919 + subject.length * 104729) % 2 ** 31;
        const existing = this.data.contests.find((c) => c.id === id);
        // Upgrade a not-yet-started quiz from an older version to the new round format.
        if (existing && round && !existing.format && Date.now() < Date.parse(existing.start) && !Object.keys(existing.entries).length) {
          const tasks = this.pickTasks(subject, div, seed);
          if (tasks.length) { Object.assign(existing, { format: 'problems', tasks, questions: [], durationMin: minutes }); added = true; }
        }
        // Rounds made before titles were kept distinct: pick again while nobody has started.
        if (existing?.tasks && Date.now() < Date.parse(existing.start) && !Object.keys(existing.entries).length && this.hasTwins(existing.tasks)) {
          existing.tasks = this.pickTasks(subject, div, seed); added = true;
        }
        if (existing) continue;
        const d = new Date(start + VN);
                const tasks = round ? this.pickTasks(subject, div, seed) : [];
        this.data.contests.push({
          id, kind: 'weekly', subject, div, start: new Date(start).toISOString(), durationMin: minutes,
          title: `${SUBJECT_VI[subject]} ${DIV_NAME[div]} · ${d.getUTCDate()}/${d.getUTCMonth() + 1}`,
          ...(tasks.length ? { format: 'problems' as const, tasks, questions: [] } : { questions: this.pickForDiv(subject, div, rule.count, seed) }),
          entries: {},
        });
        added = true;
      }
    }
    if (added) this.save();
  }
  private status(c: QuizContest, now = Date.now()) {
    const s = Date.parse(c.start);
    return now < s ? 'upcoming' : now < s + c.durationMin * 60_000 ? 'running' : 'ended';
  }
  private pub(userId: string) {
    const u = this.store.findById(userId);
    return u ? { userId, username: u.username, displayName: u.profile.displayName || u.username, avatarColor: u.profile.avatarColor, avatarDataUrl: u.profile.avatarDataUrl || '' } : { userId, username: '—', displayName: '—', avatarColor: '', avatarDataUrl: '' };
  }
  standings(c: QuizContest) {
    return Object.entries(c.entries)
      .filter(([, e]) => !e.upsolveOnly)
      .map(([userId, e]) => ({ userId, correct: e.correct, ms: e.ms }))
      .sort((a, b) => b.correct - a.correct || a.ms - b.ms)
      .map((r, i) => ({ ...r, rank: i + 1 }));
  }
  private reward(c: QuizContest) {
    this.applyRating(c);
    if (c.rewarded || this.status(c) !== 'ended') return;
    c.rewarded = true;
    const total = c.format === 'problems' ? (c.tasks?.length ?? 0) : c.questions.length;
    for (const [key, e] of Object.entries(c.entries)) {
      if (e.upsolveOnly) continue;
      const users = c.team ? c.teams?.[key]?.members ?? [] : [key];
      for (const uid of users) this.opts.record(uid, `qc:${c.id}`, c.subject, (10 * e.correct) / Math.max(1, total), e.correct === total && total > 0);
    }
    this.save();
  }
  /** What one contestant solved during the round, with the rating of each problem. */
  private ratedTasks(c: QuizContest, userId: string): RatedTask[] {
    const e = c.entries[userId];
    if (!e || !c.div || e.upsolveOnly) return [];
    if (c.format === 'problems') return (c.tasks ?? []).map((t, i) => ({ rating: t.rating ?? PROBLEM_DIVS[c.div!]?.ladder[i] ?? QUIZ_RATING[c.div!], got: e.tasks?.[i]?.ok ? 1 : 0 }));
    return c.questions.length ? [{ rating: QUIZ_RATING[c.div], got: e.correct / c.questions.length, guess: 0.25 }] : [];
  }
  /** Elo update for a finished division contest (only players under the division cap are rated). */
  private applyRating(c: QuizContest) {
    if (c.ratingApplied || c.team || !c.div || !RATED_SUBJECTS.includes(c.subject as RatedSubject) || this.status(c) !== 'ended') return;
    c.ratingApplied = true;
    const subject = c.subject as RatedSubject;
    const cap = DIV_CAP[c.div];
    const players = this.standings(c)
      .map((r) => ({ userId: r.userId, rank: r.rank, rating: this.data.ratings[r.userId]?.[subject]?.rating ?? KNOWLEDGE_START }))
      .filter((p) => p.rating < cap);
    const deltas = ratingDeltas(players, 48);
    const at = new Date(Date.parse(c.start) + c.durationMin * 60_000).toISOString();
    for (const p of players) {
      const byUser = (this.data.ratings[p.userId] ??= {});
      const row = (byUser[subject] ??= { rating: KNOWLEDGE_START, contests: 0, history: [] });
      const d = (deltas.get(p.userId) ?? 0) + problemDelta(row.rating, this.ratedTasks(c, p.userId));
      row.rating = Math.max(0, row.rating + d);
      row.contests++;
      row.history.push({ contestId: c.id, rating: row.rating, delta: d, rank: p.rank, at });
      if (row.history.length > 100) row.history.splice(0, row.history.length - 100);
    }
    this.save();
  }

  /** Knowledge ratings of one user, by subject. */
  ratingsOf(userId: string): Partial<Record<RatedSubject, KnowledgeRating>> {
    return this.data.ratings[userId] ?? {};
  }

  /** What a profile shows: rating per subject, plus rated rounds the user joined that have not ended yet. */
  profileRatings(userId: string) {
    for (const c of this.data.contests) this.reward(c);
    const byId = new Map(this.data.contests.map((c) => [c.id, c]));
    const mine = this.ratingsOf(userId);
    return {
      subjects: RATED_SUBJECTS.flatMap((subject) => {
        const r = mine[subject];
        if (!r?.history.length) return [];
        const history = r.history.map((h) => {
          const c = byId.get(h.contestId), e = c?.entries[userId];
          const total = c ? (c.format === 'problems' ? c.tasks?.length ?? 0 : c.questions.length) : 0;
          return { ...h, title: c?.title ?? h.contestId, open: !!c, solved: e && total ? `${e.correct}/${total}` : null };
        });
        return [{ subject, rating: r.rating, contests: r.contests, history }];
      }),
      pending: this.data.contests
        .filter((c) => c.div && !c.ratingApplied && RATED_SUBJECTS.includes(c.subject as RatedSubject) && c.entries[userId] && !c.entries[userId].upsolveOnly)
        .map((c) => ({ id: c.id, title: c.title, endsAt: new Date(Date.parse(c.start) + c.durationMin * 60_000).toISOString() })),
    };
  }

  /** All rated users of one subject (or the best subject of each user for 'all'). */
  ratingRows(subject: RatedSubject | 'all'): Array<{ userId: string; rating: number; contests: number; subject: RatedSubject }> {
    for (const c of this.data.contests) this.applyRating(c);
    const rows: Array<{ userId: string; rating: number; contests: number; subject: RatedSubject }> = [];
    for (const [userId, by] of Object.entries(this.data.ratings)) {
      const list = (subject === 'all' ? RATED_SUBJECTS : [subject]).map((s) => ({ s, r: by[s] })).filter((x) => x.r && x.r.contests > 0);
      if (!list.length) continue;
      const best = list.sort((a, b) => b.r!.rating - a.r!.rating)[0];
      rows.push({ userId, rating: best.r!.rating, contests: list.reduce((n, x) => n + x.r!.contests, 0), subject: best.s });
    }
    return rows.sort((a, b) => b.rating - a.rating);
  }

  /** Entry key of a viewer: their team id in team contests, else their user id. */
  private keyOf(c: QuizContest, userId: string): string | null {
    if (!c.team) return userId;
    for (const [tid, t] of Object.entries(c.teams ?? {})) if (t.members.includes(userId)) return tid;
    return null;
  }
  private canSee(c: QuizContest, u: StoredUser | null): boolean {
    if (!c.classId) return true;
    if (!u) return false;
    return this.opts.isAdmin(u) || !!this.opts.classes?.isTeacher(u.id, c.classId) || !!this.opts.classes?.isMember(u.id, c.classId);
  }
  private who(c: QuizContest, key: string) {
    if (!c.team) return this.pub(key);
    const t = c.teams?.[key];
    const names = (t?.members ?? []).map((m) => this.store.findById(m)?.username ?? '?');
    return { userId: key, username: names[0] ?? '—', displayName: `${t?.name ?? '—'} (${names.join(', ')})`, avatarColor: '', avatarDataUrl: '' };
  }
  private contestView(c: QuizContest, viewer: StoredUser | null) {
    const vk = viewer ? this.keyOf(c, viewer.id) : null;
    const mine = vk ? c.entries[vk] : undefined;
    return { id: c.id, title: c.title, kind: c.kind, subject: c.subject, div: c.div ?? null, format: c.format ?? 'mcq', start: c.start, durationMin: c.durationMin, count: c.format === 'problems' ? (c.tasks?.length ?? 0) : c.questions.length, participants: c.team ? Object.keys(c.teams ?? {}).length : Object.keys(c.entries).length, status: this.status(c), mine: mine ? { correct: mine.correct, at: mine.at } : null,
      classId: c.classId ?? null, className: c.classId ? this.opts.classes?.name(c.classId) ?? null : null, team: !!c.team,
      myTeam: c.team && vk ? { id: vk, ...c.teams![vk], members: c.teams![vk].members.map((m) => this.store.findById(m)?.username ?? '?') } : null,
      canManage: !!viewer && (this.opts.isAdmin(viewer) || c.createdBy === viewer.id),
      reminded: !!viewer && (this.data.reminders?.[c.id] ?? []).includes(viewer.id) };
  }

  /** Sends "starts in 30 minutes" reminders (in-app, and email when configured). */
  tickReminders() {
    const now = Date.now();
    const sent = (this.data.reminded ??= []);
    let changed = false;
    for (const c of this.data.contests) {
      const s = Date.parse(c.start);
      if (s - now > 30 * 60_000 || s < now - 60_000 || sent.includes(c.id)) continue;
      sent.push(c.id); changed = true;
      const users = new Set(this.data.reminders?.[c.id] ?? []);
      for (const t of Object.values(c.teams ?? {})) for (const m of t.members) users.add(m);
      const mins = Math.max(1, Math.round((s - now) / 60_000));
      for (const uid of users) {
        this.opts.notify?.(uid, 'contest', `⏰ ${c.title} bắt đầu sau ${mins} phút`, `#exams/${encodeURIComponent(`contests/${c.id}`)}`);
        const u = this.store.findById(uid);
        const to = (u as { email?: string } | undefined)?.email;
        if (to && this.opts.email) void this.opts.email(to, `[Principia] ${c.title} bắt đầu sau ${mins} phút`, `<p>Kỳ thi <b>${c.title.replace(/</g, '&lt;')}</b> bắt đầu lúc ${new Date(s).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}.</p><p>Chúc bạn thi tốt!</p>`).catch(() => undefined);
      }
    }
    if (sent.length > 500) sent.splice(0, sent.length - 500);
    if (changed) this.save();
  }

  register(app: Express) {
    setInterval(() => { try { this.tickReminders(); } catch { /* keep ticking */ } }, 60_000).unref();
    setTimeout(() => { try { this.tickReminders(); } catch { /* ignore */ } }, 5_000).unref();
    app.post('/api/quiz-contests/:id/remind', express.json({ limit: '4kb' }), (req, res) => {
      const u = this.userOf(req);
      if (!u) return void res.status(401).json({ error: 'auth_required' });
      const c = this.data.contests.find((x) => x.id === req.params.id);
      if (!c || !this.canSee(c, u)) return void res.status(404).json({ error: 'not_found' });
      const list = ((this.data.reminders ??= {})[c.id] ??= []);
      const on = req.body?.on !== false;
      const i = list.indexOf(u.id);
      if (on && i < 0) list.push(u.id);
      if (!on && i >= 0) list.splice(i, 1);
      this.save();
      res.json({ ok: true, reminded: on });
    });
    const json = express.json({ limit: '256kb' });
    const need = (req: Request, res: Response) => {
      const u = this.userOf(req);
      if (!u) res.status(401).json({ error: 'auth_required' });
      return u;
    };

    app.get('/api/exams/bank', (_req, res) => res.json({ counts: this.bankCount(), ai: !!this.opts.ai }));

    app.post('/api/exams/mock', json, async (req, res) => {
      const u = need(req, res); if (!u) return;
      const b = req.body ?? {};
      const subject: ExamSubject = SUBJECTS.includes(b.subject) ? b.subject : 'math';
      const level: 'basic' | 'advanced' = b.level === 'advanced' ? 'advanced' : 'basic';
      const count = Math.min(40, Math.max(5, Number(b.count) || 20));
      const durationMin = Math.min(180, Math.max(5, Number(b.minutes) || Math.round(count * 1.5)));
      const grade = Number.isInteger(b.grade) && b.grade >= 1 && b.grade <= 12 ? (b.grade as number) : undefined;
      const source: 'bank' | 'ai' = b.source === 'ai' ? 'ai' : 'bank';
      let questions: Mcq[];
      try {
        if (source === 'ai') {
          if (subject === 'mixed') return void res.status(400).json({ error: 'bad_subject' });
          const last = this.lastAi.get(u.id) ?? 0;
          if (Date.now() - last < 30_000) return void res.status(429).json({ error: 'too_fast' });
          this.lastAi.set(u.id, Date.now());
          questions = await this.aiQuestions(subject, level, grade, Math.min(count, 25), typeof b.topic === 'string' ? b.topic.slice(0, 120) : '');
        } else questions = this.pickFromBank(subject, level, count);
      } catch (err) {
        const code = (err as { code?: string }).code ?? 'ai_error';
        return void res.status(code === 'ai_unavailable' ? 503 : 502).json({ error: code });
      }
      if (!questions.length) return void res.status(400).json({ error: 'empty_bank' });
      const a: Attempt = { id: `m-${rid()}`, userId: u.id, subject, level, source, grade, questions, startedAt: new Date().toISOString(), durationMin };
      this.data.attempts.push(a);
      this.save();
      res.json({ attempt: { id: a.id, subject, level, source, grade, startedAt: a.startedAt, durationMin, questions: publicQuestions(questions) } });
    });

    app.get('/api/exams/mock/:id', (req, res) => {
      const u = need(req, res); if (!u) return;
      const a = this.data.attempts.find((x) => x.id === req.params.id && x.userId === u.id);
      if (!a) return void res.status(404).json({ error: 'not_found' });
      res.json({ attempt: { id: a.id, subject: a.subject, level: a.level, source: a.source, grade: a.grade, startedAt: a.startedAt, durationMin: a.durationMin, questions: publicQuestions(a.questions), submittedAt: a.submittedAt ?? null },
        result: a.submittedAt ? { correct: a.correct, total: a.questions.length, answers: a.answers, key: a.questions.map((m) => ({ a: m.a, e: m.e })) } : null });
    });

    app.post('/api/exams/mock/:id/submit', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const a = this.data.attempts.find((x) => x.id === req.params.id && x.userId === u.id);
      if (!a) return void res.status(404).json({ error: 'not_found' });
      if (a.submittedAt) return void res.status(400).json({ error: 'already_submitted' });
      const late = Date.now() > Date.parse(a.startedAt) + a.durationMin * 60_000 + GRACE_MS;
      const { answers, correct } = scoreAnswers(a.questions, late ? [] : req.body?.answers);
      a.answers = answers; a.correct = correct; a.submittedAt = new Date().toISOString();
      const today = new Date(Date.now() + VN).toISOString().slice(0, 10);
      const doneToday = this.data.attempts.filter((x) => x.userId === u.id && x.submittedAt && new Date(Date.parse(x.submittedAt) + VN).toISOString().slice(0, 10) === today).length;
      const score10 = (10 * correct) / a.questions.length;
      const gained = doneToday <= POINTS_PER_DAY ? this.opts.record(u.id, `mock:${a.id}`, a.subject, score10, score10 >= 8).gained : 0;
      this.save();
      if (!late) this.opts.mistakes?.paper(u.id, `mock:${a.id}`, `Đề thi thử ${SUBJECT_VI[a.subject]}`, a.subject, a.questions, answers);
      res.json({ correct, total: a.questions.length, late, gained, answers, key: a.questions.map((m) => ({ a: m.a, e: m.e })) });
    });

    app.get('/api/exams/history', (req, res) => {
      const u = need(req, res); if (!u) return;
      const mine = this.data.attempts.filter((x) => x.userId === u.id).slice(-30).reverse();
      res.json({ attempts: mine.map((a) => ({ id: a.id, subject: a.subject, level: a.level, source: a.source, grade: a.grade, startedAt: a.startedAt, submittedAt: a.submittedAt ?? null, correct: a.correct ?? null, total: a.questions.length })) });
    });

    /* quiz contests */
    app.get('/api/quiz-contests', (req, res) => {
      this.ensureWeekly();
      const viewer = this.userOf(req);
      for (const c of this.data.contests) this.reward(c);
      const now = Date.now();
      const visible = this.data.contests.filter((c) => this.canSee(c, viewer));
      const live = visible.filter((c) => Date.parse(c.start) + c.durationMin * 60_000 > now);
      const past = visible.filter((c) => Date.parse(c.start) + c.durationMin * 60_000 <= now).sort((a, b) => Date.parse(b.start) - Date.parse(a.start)).slice(0, 200);
      const list = [...live.sort((a, b) => Date.parse(a.start) - Date.parse(b.start)), ...past];
      res.json({ contests: list.map((c) => this.contestView(c, viewer)), canCreate: !!viewer && this.opts.isAdmin(viewer), canCreateCustom: !!viewer });
    });

    app.get('/api/knowledge-rating/:username', (req, res) => {
      const u = this.store.findByUsername(String(req.params.username));
      if (!u) return void res.status(404).json({ error: 'not_found' });
      res.json(this.profileRatings(u.id));
    });

    app.get('/api/quiz-contests/upcoming', (req, res) => {
      this.ensureWeekly();
      const viewer = this.userOf(req);
      for (const c of this.data.contests) this.reward(c);
      const now = Date.now();
      const horizon = now + 8 * 24 * 3600_000;
      const list = this.data.contests
        .filter((c) => c.div && Date.parse(c.start) + c.durationMin * 60_000 > now && Date.parse(c.start) < horizon)
        .sort((a, b) => Date.parse(a.start) - Date.parse(b.start) || DIVS.indexOf(a.div!) - DIVS.indexOf(b.div!));
      const mine = viewer ? this.ratingsOf(viewer.id) : {};
      const ratings = Object.fromEntries(RATED_SUBJECTS.map((s) => [s, mine[s]?.rating ?? null]));
      const suggested = Object.fromEntries(RATED_SUBJECTS.map((s) => [s, suggestDiv(mine[s]?.rating)]));
      res.json({ now: new Date(now).toISOString(), contests: list.map((c) => this.contestView(c, viewer)), ratings, suggested, signedIn: !!viewer });
    });

    app.get('/api/quiz-contests/:id', (req, res) => {
      const c = this.data.contests.find((x) => x.id === req.params.id);
      if (!c) return void res.status(404).json({ error: 'not_found' });
      this.reward(c);
      const viewer = this.userOf(req);
      if (!this.canSee(c, viewer)) return void res.status(403).json({ error: 'class_only' });
      const st = this.status(c);
      const vkey = viewer ? this.keyOf(c, viewer.id) : null;
      const mine = vkey ? c.entries[vkey] : undefined;
      // The answers are public now, so wrong ones may go to the notebook (once).
      if (st === 'ended' && viewer && mine && !mine.noted && !mine.upsolveOnly && this.opts.mistakes) {
        mine.noted = true;
        this.save();
        if (c.format === 'problems') (c.tasks ?? []).forEach((t, i) => { const s = mine.tasks?.[i]; if (s?.tries && !s.ok && !mine.upsolve?.[i]?.ok) this.opts.mistakes!.task(viewer.id, t, c.title, c.subject); });
        else if (mine.answers.length) this.opts.mistakes.paper(viewer.id, `qc:${c.id}`, c.title, c.subject, c.questions, mine.answers);
      }
      res.json({
        contest: this.contestView(c, viewer),
        now: new Date().toISOString(),
        questions: st === 'running' && viewer && !mine ? publicQuestions(c.questions) : st === 'ended' ? publicQuestions(c.questions) : [],
        key: st === 'ended' ? c.questions.map((m) => ({ a: m.a, e: m.e })) : null,
        myAnswers: mine?.answers ?? null,
        tasks: c.format === 'problems' && st !== 'upcoming' && (st === 'ended' || viewer) ? this.taskViews(c, st === 'ended') : [],
        myTasks: mine?.upsolveOnly ? null : mine?.tasks ?? null,
        myUpsolve: mine?.upsolve ?? null,
        standings: st === 'upcoming' ? [] : this.standings(c).slice(0, 200).map((r) => ({ ...this.who(c, r.userId), rank: r.rank, correct: r.correct, ms: r.ms, tasks: c.format === 'problems' ? (c.entries[r.userId]?.tasks ?? []).map((t) => (t ? { ok: t.ok, tries: t.tries, solvedMs: t.solvedMs ?? null } : null)) : undefined, upsolved: (c.entries[r.userId]?.upsolve ?? []).filter((t) => t?.ok).length })),
        upsolvers: c.format === 'problems' ? Object.entries(c.entries).filter(([, e]) => (e.upsolve ?? []).some((t) => t?.ok)).map(([uid, e]) => ({ ...this.who(c, uid), solved: (e.upsolve ?? []).filter((t) => t?.ok).length, inContest: !e.upsolveOnly })).sort((a, b) => b.solved - a.solved).slice(0, 100) : undefined,
      });
    });

    app.post('/api/quiz-contests/:id/submit', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const c = this.data.contests.find((x) => x.id === req.params.id);
      if (!c) return void res.status(404).json({ error: 'not_found' });
      const start = Date.parse(c.start);
      if (Date.now() < start || Date.now() > start + c.durationMin * 60_000 + GRACE_MS) return void res.status(400).json({ error: 'closed' });
      if (c.format === 'problems') return void res.status(400).json({ error: 'bad_input' });
      if (c.entries[u.id]) return void res.status(400).json({ error: 'already_submitted' });
      const { answers, correct } = scoreAnswers(c.questions, req.body?.answers);
      c.entries[u.id] = { answers, correct, at: new Date().toISOString(), ms: Math.min(Date.now() - start, c.durationMin * 60_000) };
      this.save();
      res.json({ correct, total: c.questions.length });
    });

    // Codeforces-style rounds: submit one task (an answer, or code for the judge).
    app.post('/api/quiz-contests/:id/task/:idx', express.json({ limit: '200kb' }), async (req, res) => {
      const u = need(req, res); if (!u) return;
      const c = this.data.contests.find((x) => x.id === req.params.id);
      if (!c || c.format !== 'problems' || !c.tasks) return void res.status(404).json({ error: 'not_found' });
      const idx = Number(req.params.idx);
      const task = c.tasks[idx];
      if (!task) return void res.status(404).json({ error: 'not_found' });
      const start = Date.parse(c.start);
      const now = Date.now();
      if (now < start) return void res.status(400).json({ error: 'closed' });
      // After the round: upsolve, unrated and outside the standings.
      const upsolving = now > start + c.durationMin * 60_000 + GRACE_MS;
      const last = this.lastTask.get(u.id) ?? 0;
      if (now - last < 3000) return void res.status(429).json({ error: 'rate_limited' });
      this.lastTask.set(u.id, now);

      if (!this.canSee(c, u)) return void res.status(403).json({ error: 'class_only' });
      const ekey = this.keyOf(c, u.id);
      if (!ekey) return void res.status(400).json({ error: 'no_team' });
      const entry = (c.entries[ekey] ??= { answers: [], correct: 0, at: new Date().toISOString(), ms: 0, tasks: [], upsolveOnly: upsolving });
      const tasks = upsolving ? (entry.upsolve ??= []) : (entry.tasks ??= []);
      if (upsolving && entry.tasks?.[idx]?.ok) return void res.status(400).json({ error: 'already_solved' });
      const state = (tasks[idx] ??= { ok: false, tries: 0 });
      if (state.ok) return void res.status(400).json({ error: 'already_solved' });
      let ok = false, verdict = '', detail = '';
      if (task.kind === 'answer') {
        const ex = this.opts.exercises?.find(task.ref);
        if (!ex?.numeric) return void res.status(404).json({ error: 'not_found' });
        const answer = typeof req.body?.answer === 'string' ? req.body.answer.slice(0, 500) : '';
        if (!answer.trim()) return void res.status(400).json({ error: 'bad_input' });
        const g = gradeNumeric(ex.numeric, ex.tol ?? 0.01, answer);
        ok = g.finalAnswerCorrect;
        verdict = ok ? 'AC' : 'WA';
      } else {
        if (!this.opts.judge) return void res.status(503).json({ error: 'judge_busy' });
        try {
          const r = await this.opts.judge.run(task.ref, String(req.body?.language ?? ''), typeof req.body?.code === 'string' ? req.body.code : '');
          verdict = r.verdict; ok = r.verdict === 'AC';
          detail = r.verdict === 'CE' ? r.compileLog.slice(0, 2000) : `${r.passed}/${r.total}`;
        } catch (err) {
          return void res.status(400).json({ error: (err as { code?: string }).code ?? 'judge_error' });
        }
      }
      // Like Codeforces, a compile error costs nothing.
      if (verdict !== 'CE') {
        state.tries++;
        if (ok) { state.ok = true; state.solvedMs = Math.max(0, Math.min(Date.now(), start + c.durationMin * 60_000) - start); }
      }
      if (!upsolving) Object.assign(entry, ExamHub.tally(tasks), { at: new Date().toISOString() });
      this.save();
      res.json({ ok, verdict, detail, task: state, correct: entry.correct, penaltyMs: entry.ms, upsolve: upsolving });
    });

    /* Custom contests: a teacher for their class, or anyone (signed in) for an open team contest. Unrated. */
    app.post('/api/quiz-contests/custom', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const b = req.body ?? {};
      const classId = typeof b.classId === 'string' && b.classId ? b.classId : undefined;
      const admin = this.opts.isAdmin(u);
      if (classId && !admin && !this.opts.classes?.isTeacher(u.id, classId)) return void res.status(403).json({ error: 'not_teacher' });
      if (!classId && !admin) {
        const mineOpen = this.data.contests.filter((c) => c.createdBy === u.id && this.status(c) !== 'ended').length;
        if (mineOpen >= 3) return void res.status(429).json({ error: 'too_many' });
      }
      const start = Date.parse(b.start);
      if (Number.isNaN(start) || start < Date.now() - 60_000) return void res.status(400).json({ error: 'bad_start' });
      const subject = (['math', 'physics', 'chemistry', 'cs'] as const).find((x) => x === b.subject);
      if (!subject) return void res.status(400).json({ error: 'bad_input' });
      const count = Math.min(12, Math.max(1, Number(b.count) || 5));
      const lo = Math.max(800, Number(b.minRating) || 800), hi = Math.min(3500, Math.max(lo, Number(b.maxRating) || 3500));
      const tag = typeof b.tag === 'string' ? b.tag.trim().toLowerCase().slice(0, 40) : '';
      const ids: string[] = Array.isArray(b.problems) ? b.problems.filter((x: unknown): x is string => typeof x === 'string').slice(0, 12) : [];
      const seed = Date.now();
      const rnd = (() => { let x = seed % 2 ** 31 || 1; return () => ((x = (x * 1103515245 + 12345) % 2 ** 31) / 2 ** 31); })();
      const shuffle = <T,>(a: T[]) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      let tasks: ContestTask[] = [];
      if (subject === 'cs') {
        const has = (id: string) => this.opts.judge?.has(id) ?? true;
        const chosen = ids.length ? CODE_PROBLEMS.filter((p) => ids.includes(p.id) && has(p.id))
          : shuffle(CODE_PROBLEMS.filter((p) => has(p.id) && (p.rating ?? 1500) >= lo && (p.rating ?? 1500) <= hi && (!tag || p.tags.some((t) => t.toLowerCase().includes(tag)) || p.title.vi.toLowerCase().includes(tag)))).slice(0, count);
        tasks = chosen.sort((a, b2) => (a.rating ?? 0) - (b2.rating ?? 0)).map((p) => ({ ref: p.id, kind: 'code' as const, rating: p.rating }));
      } else {
        const bank = this.opts.exercises?.bank().filter((e) => e.subject === subject && e.numeric?.length) ?? [];
        const rOf = (e: Exercise) => (e.paper ? 2700 : e.track === 'chuyen' ? (e.level >= 3 ? 2200 : 1700) : 1200);
        const pool = ids.length ? [] : shuffle(bank.filter((e) => rOf(e) >= lo && rOf(e) <= hi && (!tag || `${e.title} ${e.topic ?? ''}`.toLowerCase().includes(tag))));
        // One exercise per title first; variants with other numbers only fill the remaining places.
        const firsts = pool.filter((e, i) => pool.findIndex((x) => x.title === e.title) === i);
        const chosen = ids.length ? bank.filter((e) => ids.includes(e.id)) : [...firsts, ...pool.filter((e) => !firsts.includes(e))].slice(0, count);
        tasks = chosen.sort((a, b2) => rOf(a) - rOf(b2)).map((e) => ({ ref: e.id, kind: 'answer' as const, rating: rOf(e) }));
      }
      if (!tasks.length) return void res.status(400).json({ error: 'no_problems' });
      const c: QuizContest = {
        id: `qc-${rid()}`, kind: 'official', subject, start: new Date(start).toISOString(), entries: {}, createdBy: u.id, questions: [], format: 'problems', tasks,
        durationMin: Math.min(300, Math.max(15, Number(b.durationMin) || 120)),
        title: typeof b.title === 'string' && b.title.trim() ? b.title.trim().slice(0, 120) : `${b.team ? 'Thi đồng đội' : 'Kỳ thi'} ${SUBJECT_VI[subject]}`,
        ...(classId ? { classId } : {}),
        ...(b.team ? { team: true, teams: {} } : {}),
      };
      this.data.contests.push(c);
      this.save();
      res.json({ id: c.id, count: tasks.length });
    });

    /* Team registration (captain names up to 2 teammates by username). */
    app.post('/api/quiz-contests/:id/team', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const c = this.data.contests.find((x) => x.id === req.params.id);
      if (!c || !c.team) return void res.status(404).json({ error: 'not_found' });
      if (!this.canSee(c, u)) return void res.status(403).json({ error: 'class_only' });
      if (this.status(c) === 'ended') return void res.status(400).json({ error: 'closed' });
      const teams = (c.teams ??= {});
      const existing = this.keyOf(c, u.id);
      if (req.body?.leave) {
        if (existing && !c.entries[existing]) { teams[existing].members = teams[existing].members.filter((m) => m !== u.id); if (!teams[existing].members.length) delete teams[existing]; this.save(); }
        return void res.json({ ok: true });
      }
      if (existing) return void res.status(400).json({ error: 'already_in_team' });
      const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 40) : '';
      if (!name) return void res.status(400).json({ error: 'bad_name' });
      const names: string[] = (Array.isArray(req.body?.members) ? req.body.members : []).map((x: unknown) => String(x).trim().replace(/^@/, '')).filter(Boolean).slice(0, 2);
      const members = [u.id];
      for (const n of names) {
        const m = this.store.findByUsername?.(n);
        if (!m) return void res.status(400).json({ error: 'unknown_user', username: n });
        if (this.keyOf(c, m.id)) return void res.status(400).json({ error: 'member_taken', username: n });
        if (c.classId && !this.canSee(c, m)) return void res.status(400).json({ error: 'not_in_class', username: n });
        if (!members.includes(m.id)) members.push(m.id);
      }
      const tid = `t-${rid()}`;
      teams[tid] = { name, members };
      this.save();
      res.json({ ok: true, id: tid });
    });

    app.post('/api/quiz-contests', json, async (req, res) => {
      const u = need(req, res); if (!u) return;
      if (!this.opts.isAdmin(u)) return void res.status(403).json({ error: 'forbidden' });
      const b = req.body ?? {};
      const start = Date.parse(b.start);
      if (Number.isNaN(start)) return void res.status(400).json({ error: 'bad_input' });
      const subject: ExamSubject = SUBJECTS.includes(b.subject) ? b.subject : 'mixed';
      const count = Math.min(50, Math.max(5, Number(b.count) || 20));
      const level = b.level === 'basic' || b.level === 'advanced' ? b.level : 'any';
      const div: Div | undefined = DIVS.includes(b.div) ? b.div : undefined;
      let questions: Mcq[] = [];
      const round = div && subject !== 'mixed' && subject !== 'ai' && b.source !== 'ai' && PROBLEM_DIVS[div] ? this.pickTasks(subject, div, Date.now() % 2 ** 31) : [];
      if (round.length) {
        const c: QuizContest = {
          id: `qc-${rid()}`, kind: 'official', subject, div, start: new Date(start).toISOString(), entries: {}, createdBy: u.id, questions: [], format: 'problems', tasks: round,
          durationMin: Math.min(300, Math.max(30, Number(b.durationMin) || PROBLEM_DIVS[div!]!.minutes)),
          title: typeof b.title === 'string' && b.title.trim() ? b.title.trim().slice(0, 120) : `${SUBJECT_VI[subject]} ${DIV_NAME[div!]}`,
        };
        this.data.contests.push(c);
        this.save();
        return void res.json({ id: c.id, count: round.length });
      }
      try {
        questions = div && subject !== 'mixed' && b.source !== 'ai' ? this.pickForDiv(subject, div, count) : b.source === 'ai' && subject !== 'mixed' ? await this.aiQuestions(subject, level === 'basic' ? 'basic' : 'advanced', undefined, Math.min(count, 25), String(b.topic ?? '').slice(0, 120)) : this.pickFromBank(subject, level, count);
      } catch (err) {
        return void res.status(502).json({ error: (err as { code?: string }).code ?? 'ai_error' });
      }
      const c: QuizContest = {
        id: `qc-${rid()}`, kind: 'official', subject, div, start: new Date(start).toISOString(), entries: {}, createdBy: u.id, questions,
        durationMin: Math.min(240, Math.max(5, Number(b.durationMin) || 30)),
        title: typeof b.title === 'string' && b.title.trim() ? b.title.trim().slice(0, 120) : `Kỳ thi kiến thức ${SUBJECT_VI[subject]}${div ? ` ${DIV_NAME[div]}` : ''}`,
      };
      this.data.contests.push(c);
      this.save();
      res.json({ id: c.id, count: questions.length });
    });

    app.delete('/api/quiz-contests/:id', (req, res) => {
      const u = need(req, res); if (!u) return;
      const target = this.data.contests.find((x) => x.id === req.params.id);
      if (!this.opts.isAdmin(u) && target?.createdBy !== u.id) return void res.status(403).json({ error: 'forbidden' });
      this.data.contests = this.data.contests.filter((x) => x.id !== req.params.id);
      this.save();
      res.json({ ok: true });
    });
  }
}
