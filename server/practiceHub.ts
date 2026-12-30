/**
 * Practice hub: server-side judging, submissions, points, streaks, badges,
 * the leaderboard, public profiles and lecture / quiz progress.
 *
 *   POST /api/practice/submit             { problemId, language, code } -> { submission, rows, compileLog, gained }
 *   GET  /api/practice/submissions        ?problem=&user=&mine=1&verdict=&limit= -> { items }
 *   GET  /api/practice/submissions/:id    -> { submission } (code only for its author and admins)
 *   GET  /api/practice/stats              -> { problems: { [id]: { solvedBy, submissions, accepted } }, mySolved }
 *   GET  /api/progress/me                 -> { lectures, quizzes }
 *   POST /api/progress/lecture            { lectureId, done }
 *   POST /api/progress/sync               { lectures: string[] }   (merges lectures studied on this device)
 *   POST /api/quiz/:lectureId             { answers: number[] } -> { correct, total, results, best, gained }
 *   GET  /api/leaderboard                 ?period=week|month|all -> { rows, me, period }
 *   GET  /api/profile/:username           -> public profile with stats, badges, activity and recent submissions
 *
 * Everything lives in one JSON file in DATA_DIR (practice.json).
 */
import { TestStore } from './testStore.ts';
import { autoChecker, CHECKERS, defaultSubtasks, makeChecker, scoreOf, subtaskPoints, OUTPUT_CAP, type Subtask } from './checkers.ts';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Express, type Request, type Response } from 'express';
import { readJson, writeJsonAtomic, type AccountStore, type StoredUser } from './accountStore.ts';
import { CODE_PROBLEMS, type CodeDifficulty, type CodeProblem } from '../src/data/codeProblems.ts';
import { compileAndExecuteCode, MAX_CODE_BYTES } from '../src/utils/compilerSandbox.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DATA_SRC = path.resolve(HERE, '..', 'src', 'data');

export type Verdict = 'AC' | 'WA' | 'TLE' | 'RE' | 'CE';
const LANGS = ['cpp', 'c', 'python', 'javascript'] as const;
type JudgeLanguage = (typeof LANGS)[number];

export const PROBLEM_POINTS: Record<CodeDifficulty, number> = { easy: 10, medium: 20, hard: 30 };
export const LECTURE_POINTS = 2;
export const QUIZ_POINTS_PER_CORRECT = 2;
export const STUDIO_POINTS = 10;
const STUDIO_MAX_PER_DAY = 20;
/** AI-graded exercise: 2 points per grade point (max 20) + 5 when the final answer is confirmed correct. */
export function exercisePoints(best: number, correct: boolean): number {
  return Math.round(best * 2) + (correct ? 5 : 0);
}

const MAX_SUBMISSIONS = 6000;
const KEEP_CODE_FOR = 2000; // only the newest submissions keep their source
const SUBMIT_GAP_MS = 4000;
const MAX_QUEUE = 8;
const VN_OFFSET_MS = 7 * 3600_000;

export interface Submission {
  id: string;
  userId: string;
  problemId: string;
  language: JudgeLanguage;
  verdict: Verdict;
  passed: number;
  total: number;
  timeMs: number;
  at: string;
  code?: string;
  /** 0–100 for problems with subtasks. */
  score?: number;
}

interface QuizRecord {
  best: number;
  total: number;
  at: string;
  attempts: number;
}

interface ExerciseRecord {
  best: number;
  /** The AI grader confirmed the final answer is correct. */
  correct?: boolean;
  at: string;
  subject: string;
  attempts: number;
}

interface UserProgress {
  lectures: Record<string, string>;
  quizzes: Record<string, QuizRecord>;
  exercises?: Record<string, ExerciseRecord>;
  /** Studio (Socratic tutor) problems the AI confirmed as solved by the student. */
  studio?: Record<string, { at: string; subject: string; pts: number }>;
  days: string[];
}

interface PracticeFile {
  submissions: Submission[];
  users: Record<string, UserProgress>;
}

export interface QuizQuestion {
  q: string;
  o: string[];
  a: number;
  e: string;
}

export interface Badge {
  id: string;
  earned: boolean;
  progress: number;
  goal: number;
}

/** Day key in Vietnam time (UTC+7), e.g. "2026-12-17". */
export function dayKey(ts: number | string): string {
  const t = typeof ts === 'string' ? Date.parse(ts) : ts;
  return new Date(t + VN_OFFSET_MS).toISOString().slice(0, 10);
}

function prevDay(key: string): string {
  return new Date(Date.parse(`${key}T00:00:00Z`) - 86400_000).toISOString().slice(0, 10);
}

/** Current streak (ending today or yesterday) and best streak from a set of active days. */
export function streaks(days: Iterable<string>, today = dayKey(Date.now())): { current: number; best: number } {
  const set = new Set(days);
  let current = 0;
  let cursor = set.has(today) ? today : prevDay(today);
  while (set.has(cursor)) {
    current++;
    cursor = prevDay(cursor);
  }
  let best = 0;
  for (const d of set) {
    if (set.has(prevDay(d))) continue;
    let len = 0;
    let c = d;
    while (set.has(c)) {
      len++;
      c = new Date(Date.parse(`${c}T00:00:00Z`) + 86400_000).toISOString().slice(0, 10);
    }
    best = Math.max(best, len);
  }
  return { current, best: Math.max(best, current) };
}

function bearer(req: Request): string {
  const h = req.headers.authorization ?? '';
  return h.startsWith('Bearer ') ? h.slice(7).trim() : '';
}

function verdictOf(r: { passed: boolean; timedOut: boolean; exitCode: number | null }): Verdict {
  return r.passed ? 'AC' : r.timedOut ? 'TLE' : r.exitCode !== 0 ? 'RE' : 'WA';
}

export interface CustomProblem {
  problem: CodeProblem;
  tests: Array<{ stdin: string; expectedOutput: string }>;
  createdAt: string;
  by: string;
}

const MAX_CUSTOM_TESTS = 40;
const MAX_CUSTOM_TEST_BYTES = 2_000_000;

function cleanText(v: unknown, max: number): string {
  return typeof v === 'string' ? v.slice(0, max) : '';
}
function cleanPair(v: unknown, max: number): { vi: string; en: string } {
  const o = (v ?? {}) as { vi?: unknown; en?: unknown };
  const vi = cleanText(o.vi, max).trim();
  const en = cleanText(o.en, max).trim();
  return { vi: vi || en, en: en || vi };
}

/** Validates an admin-submitted problem. Returns an error code or the cleaned problem. */
export function parseCustomProblem(body: unknown, builtinIds: Set<string>): { error: string } | { problem: CodeProblem; tests: CustomProblem['tests'] } {
  const b = (body ?? {}) as Record<string, unknown>;
  const id = cleanText(b.id, 60).trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{1,58}$/.test(id)) return { error: 'bad_id' };
  if (builtinIds.has(id)) return { error: 'id_taken' };
  const difficulty = b.difficulty as CodeDifficulty;
  if (!['easy', 'medium', 'hard'].includes(difficulty)) return { error: 'bad_difficulty' };
  const title = cleanPair(b.title, 120);
  const statement = cleanPair(b.statement, 6000);
  if (!title.vi || !statement.vi) return { error: 'missing_text' };
  const rawTests = Array.isArray(b.tests) ? b.tests : [];
  const tests = rawTests.slice(0, MAX_CUSTOM_TESTS).map((t) => {
    const o = (t ?? {}) as { stdin?: unknown; expectedOutput?: unknown };
    return { stdin: cleanText(o.stdin, MAX_CUSTOM_TEST_BYTES), expectedOutput: cleanText(o.expectedOutput, MAX_CUSTOM_TEST_BYTES) };
  }).filter((t) => t.expectedOutput.trim().length > 0);
  if (!tests.length) return { error: 'no_tests' };
  const tags = (Array.isArray(b.tags) ? b.tags : []).map((x) => cleanText(x, 30).trim()).filter(Boolean).slice(0, 8);
  const editorial = cleanPair(b.editorial, 6000);
  const lecture = cleanText(b.lecture, 80).trim();
  const checker = typeof b.checker === 'string' && (CHECKERS as readonly string[]).includes(b.checker) && b.checker !== 'exact' ? b.checker : undefined;
  const subtasks = (Array.isArray(b.subtasks) ? b.subtasks : []).map((x) => {
    const o = (x ?? {}) as { points?: unknown; tests?: unknown };
    return { points: Math.max(0, Math.min(100, Math.round(Number(o.points) || 0))), tests: (Array.isArray(o.tests) ? o.tests : []).map(Number).filter((i) => Number.isInteger(i) && i >= 0 && i < tests.length) };
  }).filter((x) => x.points > 0 && x.tests.length).slice(0, 10);
  return {
    problem: {
      id,
      difficulty,
      tags,
      ...(lecture ? { lecture } : {}),
      limits: cleanText(b.limits, 200).trim() || '—',
      title,
      statement,
      input: cleanPair(b.input, 2000),
      output: cleanPair(b.output, 2000),
      ...(editorial.vi ? { editorial } : {}),
      ...(checker ? { checker } : {}),
      ...(subtasks.length ? { subtasks } : {}),
      custom: true,
    },
    tests,
  };
}

export interface PracticeHubOptions {
  isAdmin?: (user: StoredUser | null | undefined) => boolean;
  isBlocked?: (userId: string) => boolean;
  /** After a signed-in submission has been judged. */
  onVerdict?: (userId: string, problemId: string, title: string, accepted: boolean) => void;
  /** After a signed-in lecture quiz. */
  onQuiz?: (userId: string, lectureId: string, questions: QuizQuestion[], answers: number[]) => void;
}

export class PracticeHub {
  private file: string;
  private store: AccountStore;
  private options: PracticeHubOptions;
  private data: PracticeFile;
  private tests: TestStore;
  private quizzes: Record<string, QuizQuestion[]>;
  private difficulty = new Map<string, CodeDifficulty>(CODE_PROBLEMS.map((p) => [p.id, p.difficulty]));
  private customFile: string;
  private custom: CustomProblem[];
  private lastSubmit = new Map<string, number>();
  private queue: Promise<unknown> = Promise.resolve();
  private queued = 0;
  private saveTimer: NodeJS.Timeout | null = null;
  private extraQuiz: (id: string) => QuizQuestion[] = () => [];
  private meta = new Map<string, { checker?: string; subtasks?: Subtask[]; grader?: string }>();

  titleOf(id: string): string {
    return (CODE_PROBLEMS.find((x) => x.id === id) ?? this.custom.find((c) => c.problem.id === id)?.problem)?.title.vi ?? id;
  }

  /** Checker and subtasks of a problem (explicit, custom, or automatic). */
  judgeMeta(id: string): { checker?: string; subtasks?: Subtask[]; grader?: string } {
    const hit = this.meta.get(id); if (hit) return hit;
    const tests = this.tests.get(id);
    const p = CODE_PROBLEMS.find((x) => x.id === id) ?? this.custom.find((c) => c.problem.id === id)?.problem;
    const m = {
      checker: p?.checker ?? autoChecker(tests),
      grader: p?.grader?.header,
      subtasks: p?.subtasks ?? (id.startsWith('oly-') ? defaultSubtasks(tests.length) : undefined),
    };
    this.meta.set(id, m);
    return m;
  }

  constructor(dataDir: string, store: AccountStore, options: PracticeHubOptions = {}) {
    this.file = path.join(dataDir, 'practice.json');
    this.store = store;
    this.options = options;
    const loaded = readJson<Partial<PracticeFile>>(this.file, {});
    this.data = { submissions: Array.isArray(loaded.submissions) ? loaded.submissions : [], users: loaded.users ?? {} };
    // Hidden tests are split across codeProblemTests*.json and read from disk when a problem is judged.
    this.tests = new TestStore(fs.readdirSync(DATA_SRC).filter((f) => /^codeProblemTests\d*\.json$/.test(f)).map((f) => path.join(DATA_SRC, f)));
    this.quizzes = JSON.parse(fs.readFileSync(path.join(DATA_SRC, 'quizzes.json'), 'utf-8'));
    this.customFile = path.join(dataDir, 'customProblems.json');
    this.custom = readJson<CustomProblem[]>(this.customFile, []).filter((c) => c && c.problem && Array.isArray(c.tests));
    for (const c of this.custom) {
      this.tests.set(c.problem.id, c.tests);
      this.difficulty.set(c.problem.id, c.problem.difficulty);
    }
  }

  hasProblem(id: string): boolean {
    return this.difficulty.has(id) && this.tests.has(id);
  }

  /** Problems an admin added on the website (with their public sample). */
  customProblems() {
    return this.custom.map((c) => ({ ...c.problem, custom: true, sample: c.tests[0] }));
  }

  upsertCustom(body: unknown, by: string): { error: string } | { problem: CodeProblem } {
    const builtin = new Set(CODE_PROBLEMS.map((p) => p.id));
    const parsed = parseCustomProblem(body, builtin);
    if ('error' in parsed) return parsed;
    const entry: CustomProblem = { problem: parsed.problem, tests: parsed.tests, createdAt: new Date().toISOString(), by };
    const i = this.custom.findIndex((c) => c.problem.id === parsed.problem.id);
    if (i >= 0) {
      entry.createdAt = this.custom[i].createdAt;
      this.custom[i] = entry;
    } else {
      if (this.custom.length >= 300) return { error: 'too_many' };
      this.custom.push(entry);
    }
    this.tests.set(entry.problem.id, entry.tests);
    this.meta.delete(entry.problem.id);
    this.difficulty.set(entry.problem.id, entry.problem.difficulty);
    writeJsonAtomic(this.customFile, this.custom);
    return { problem: entry.problem };
  }

  deleteCustom(id: string): boolean {
    const i = this.custom.findIndex((c) => c.problem.id === id);
    if (i < 0) return false;
    this.custom.splice(i, 1);
    this.tests.delete(id);
    this.difficulty.delete(id);
    writeJsonAtomic(this.customFile, this.custom);
    return true;
  }

  /* ------------------------------ storage ------------------------------ */

  private save() {
    if (this.saveTimer) return;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      this.flush();
    }, 1500);
  }

  flush() {
    const subs = this.data.submissions;
    for (let i = 0; i < subs.length - KEEP_CODE_FOR; i++) delete subs[i].code;
    writeJsonAtomic(this.file, this.data);
  }

  private prog(userId: string): UserProgress {
    let p = this.data.users[userId];
    if (!p) {
      p = { lectures: {}, quizzes: {}, days: [] };
      this.data.users[userId] = p;
    }
    return p;
  }

  touchDay(userId: string, ts = Date.now()) {
    const p = this.prog(userId);
    const d = dayKey(ts);
    if (!p.days.includes(d)) {
      p.days.push(d);
      if (p.days.length > 800) p.days.splice(0, p.days.length - 800);
    }
  }

  private userOf(req: Request): StoredUser | null {
    const local = (req.res?.locals as { adminUser?: StoredUser | null } | undefined)?.adminUser;
    if (local !== undefined) return local;
    return this.store.resolveToken(bearer(req))?.user ?? null;
  }

  /** Saves an AI-graded exercise score; points = best score (0–10) per exercise. */
  recordExercise(userId: string, exerciseId: string, subject: string, score: number, correct = false): { gained: number; best: number } {
    const p = this.prog(userId);
    p.exercises ??= {};
    const prev = p.exercises[exerciseId];
    const at = new Date().toISOString();
    let gained = 0;
    if (!prev) {
      p.exercises[exerciseId] = { best: score, at, subject, attempts: 1, correct };
      gained = exercisePoints(score, correct);
    } else {
      prev.attempts++;
      const before = exercisePoints(prev.best, !!prev.correct);
      const nb = Math.max(prev.best, score);
      const nc = !!prev.correct || correct;
      const after = exercisePoints(nb, nc);
      if (after > before) {
        gained = after - before;
        prev.best = nb;
        prev.correct = nc;
        prev.at = at;
      }
    }
    this.touchDay(userId);
    this.save();
    return { gained, best: p.exercises[exerciseId].best };
  }

  /** The Socratic tutor marked a studio problem as solved (not via "reveal solution"). */
  recordStudio(userId: string, sessionId: string, subject: string): { gained: number; reason?: string } {
    const p = this.prog(userId);
    p.studio ??= {};
    if (p.studio[sessionId]) return { gained: 0, reason: 'already' };
    const today = dayKey(Date.now());
    const n = Object.values(p.studio).filter((x) => dayKey(x.at) === today).length;
    if (n >= STUDIO_MAX_PER_DAY) return { gained: 0, reason: 'daily_limit' };
    p.studio[sessionId] = { at: new Date().toISOString(), subject, pts: STUDIO_POINTS };
    this.touchDay(userId);
    this.save();
    return { gained: STUDIO_POINTS };
  }

  /** Removes everything about a deleted account. */
  forgetUser(userId: string) {
    delete this.data.users[userId];
    this.data.submissions = this.data.submissions.filter((s) => s.userId !== userId);
    this.save();
  }

  /* ------------------------------- stats ------------------------------- */

  /** First accepted time for each problem a user solved. */
  private solvedOf(userId: string): Map<string, string> {
    const m = new Map<string, string>();
    for (const s of this.data.submissions) {
      if (s.userId === userId && s.verdict === 'AC' && !m.has(s.problemId)) m.set(s.problemId, s.at);
    }
    return m;
  }

  /** Points earned since `since` (ms epoch; 0 = all time). */
  private pointsOf(userId: string, since = 0, solved = this.solvedOf(userId)): number {
    let pts = 0;
    for (const [pid, at] of solved) {
      if (Date.parse(at) >= since) pts += PROBLEM_POINTS[this.difficulty.get(pid) ?? 'easy'];
    }
    const p = this.data.users[userId];
    if (p) {
      for (const at of Object.values(p.lectures)) if (Date.parse(at) >= since) pts += LECTURE_POINTS;
      for (const q of Object.values(p.quizzes)) if (Date.parse(q.at) >= since) pts += q.best * QUIZ_POINTS_PER_CORRECT;
      for (const e of Object.values(p.exercises ?? {})) if (Date.parse(e.at) >= since) pts += exercisePoints(e.best, !!e.correct);
      for (const st of Object.values(p.studio ?? {})) if (Date.parse(st.at) >= since) pts += st.pts;
    }
    return pts;
  }

  private statsOf(userId: string) {
    const solved = this.solvedOf(userId);
    const mine = this.data.submissions.filter((s) => s.userId === userId);
    const accepted = mine.filter((s) => s.verdict === 'AC').length;
    const p = this.data.users[userId] ?? { lectures: {}, quizzes: {}, days: [] };
    const days = new Set(p.days);
    for (const s of mine) days.add(dayKey(s.at));
    const { current, best } = streaks(days);
    const quizzes = Object.values(p.quizzes);
    const langs = new Set(mine.filter((s) => s.verdict === 'AC').map((s) => s.language));
    const hardSolved = [...solved.keys()].filter((id) => this.difficulty.get(id) === 'hard').length;
    const exercises = Object.values(p.exercises ?? {});
    return {
      points: this.pointsOf(userId, 0, solved),
      solved: solved.size,
      solvedIds: [...solved.keys()],
      attempted: new Set(mine.map((s) => s.problemId)).size,
      submissions: mine.length,
      accepted,
      acRate: mine.length ? Math.round((accepted / mine.length) * 100) : 0,
      streak: current,
      bestStreak: best,
      lectures: Object.keys(p.lectures).length,
      quizzes: quizzes.length,
      quizPerfect: quizzes.filter((q) => q.best === q.total).length,
      languages: langs.size,
      exercises: exercises.length,
      exercisesGood: exercises.filter((e) => e.best >= 8).length,
      hardSolved,
      days,
    };
  }

  /** Read-only view used by classes, contests and the nav bar. */
  summaryOf(userId: string) {
    const st = this.statsOf(userId);
    const p = this.data.users[userId];
    return {
      points: st.points, solved: st.solved, solvedIds: st.solvedIds, streak: st.streak, bestStreak: st.bestStreak,
      lectureIds: Object.keys(p?.lectures ?? {}), exerciseIds: Object.keys(p?.exercises ?? {}),
      quizIds: Object.keys(p?.quizzes ?? {}),
    };
  }

  /** Submissions on the given problems between two times (oldest first). */
  submissionsBetween(problemIds: string[], from: number, to: number): Array<Pick<Submission, 'userId' | 'problemId' | 'verdict' | 'at'>> {
    const set = new Set(problemIds);
    return this.data.submissions
      .filter((s) => set.has(s.problemId) && Date.parse(s.at) >= from && Date.parse(s.at) < to)
      .map(({ userId, problemId, verdict, at }) => ({ userId, problemId, verdict, at }))
      .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  }

  badgesOf(stats: ReturnType<PracticeHub['statsOf']>): Badge[] {
    const totalProblems = CODE_PROBLEMS.length;
    const totalLectures = Object.keys(this.quizzes).length;
    const defs: Array<[string, number, number]> = [
      ['first-ac', stats.solved, 1],
      ['solver-5', stats.solved, 5],
      ['solver-10', stats.solved, 10],
      ['solver-all', stats.solved, totalProblems],
      ['hard-1', stats.hardSolved, 1],
      ['polyglot', stats.languages, 3],
      ['streak-3', stats.bestStreak, 3],
      ['streak-7', stats.bestStreak, 7],
      ['reader-5', stats.lectures, 5],
      ['reader-all', stats.lectures, totalLectures],
      ['quiz-5', stats.quizzes, 5],
      ['quiz-perfect-10', stats.quizPerfect, 10],
      ['exercise-10', stats.exercisesGood, 10],
    ];
    return defs.map(([id, progress, goal]) => ({ id, earned: progress >= goal, progress: Math.min(progress, goal), goal }));
  }

  private publicUser(u: StoredUser) {
    return {
      username: u.username,
      displayName: u.profile.displayName || u.username,
      avatarColor: u.profile.avatarColor,
      avatarDataUrl: u.profile.avatarDataUrl || '',
      school: u.profile.school || '',
    };
  }

  private publicSubmission(s: Submission, withCode: boolean) {
    const u = this.store.findById(s.userId);
    const { code, userId: _uid, ...rest } = s;
    return {
      ...rest,
      username: u?.username ?? '—',
      displayName: u ? u.profile.displayName || u.username : '—',
      ...(withCode && code !== undefined ? { code } : {}),
    };
  }

  leaderboard(period: 'week' | 'month' | 'all') {
    const since = period === 'week' ? Date.now() - 7 * 86400_000 : period === 'month' ? Date.now() - 30 * 86400_000 : 0;
    const ids = new Set<string>([...Object.keys(this.data.users), ...this.data.submissions.map((s) => s.userId)]);
    const rows: Array<ReturnType<PracticeHub['publicUser']> & { userId: string; points: number; solved: number; streak: number; acRate: number; badges: number }> = [];
    for (const id of ids) {
      const u = this.store.findById(id);
      if (!u || this.options.isBlocked?.(id)) continue;
      const stats = this.statsOf(id);
      const points = period === 'all' ? stats.points : this.pointsOf(id, since);
      if (points <= 0) continue;
      rows.push({
        userId: id,
        ...this.publicUser(u),
        points,
        solved: stats.solved,
        streak: stats.streak,
        acRate: stats.acRate,
        badges: this.badgesOf(stats).filter((b) => b.earned).length,
      });
    }
    rows.sort((a, b) => b.points - a.points || b.solved - a.solved || a.username.localeCompare(b.username));
    let rank = 0;
    let prev = -1;
    return rows.map((r, i) => {
      if (r.points !== prev) {
        rank = i + 1;
        prev = r.points;
      }
      return { rank, ...r };
    });
  }

  /* ------------------------------- judge ------------------------------- */

  /** True when the problem has hidden tests (so it can be judged). */
  hasTests(problemId: string): boolean {
    return this.tests.has(problemId);
  }
  /** Judges through the shared queue (used by contests outside the practice page). Throws 'judge_busy' when the queue is full. */
  async judgeQueued(problemId: string, language: string, code: string) {
    if (!LANGS.includes(language as JudgeLanguage)) throw Object.assign(new Error('bad_language'), { code: 'bad_language' });
    if (!code.trim() || Buffer.byteLength(code, 'utf-8') > MAX_CODE_BYTES) throw Object.assign(new Error('bad_code'), { code: 'bad_code' });
    if (this.queued >= MAX_QUEUE) throw Object.assign(new Error('judge_busy'), { code: 'judge_busy' });
    const r = await this.enqueue(() => this.judge(problemId, language as JudgeLanguage, code));
    return { verdict: r.verdict as string, passed: r.passed, total: r.total, timeMs: r.timeMs, compileLog: (r as { compileLog?: string }).compileLog ?? '' };
  }

  private enqueue<T>(job: () => Promise<T>): Promise<T> {
    this.queued++;
    const run = this.queue.then(job, job);
    this.queue = run.catch(() => undefined).finally(() => {
      this.queued--;
    });
    return run;
  }

  async judge(problemId: string, language: JudgeLanguage, code: string) {
    const tests = this.tests.get(problemId);
    const meta = this.judgeMeta(problemId);
    if (meta.grader && language !== 'cpp') {
      return { verdict: 'CE' as Verdict, passed: 0, total: tests.length, timeMs: 0, compileLog: 'Bài này yêu cầu viết hàm bằng C++. / This task only accepts C++ functions.', rows: [], score: meta.subtasks ? 0 : undefined, subtasks: undefined, checker: meta.checker };
    }
    const result = await compileAndExecuteCode({
      language,
      code,
      grader: meta.grader,
      // With subtasks every test must run so partial points can be counted.
      stopOnFirstFailure: !meta.subtasks,
      check: makeChecker(meta.checker) ?? undefined,
      // Some problems print large outputs; never cap below twice the largest expected output.
      maxOutputBytes: Math.max(64 * 1024, OUTPUT_CAP[meta.checker ?? ''] ?? 0, 2 * Math.max(0, ...tests.map((t) => Buffer.byteLength(t.expectedOutput, 'utf-8'))) + 4096),
      testCases: tests.map((t, i) => ({ id: `t${i + 1}`, name: `Test ${i + 1}`, stdin: t.stdin, expectedOutput: t.expectedOutput })),
    });
    if (result.phase === 'compile' && !result.ok) {
      return { verdict: 'CE' as Verdict, passed: 0, total: tests.length, timeMs: 0, compileLog: (result.compileOutput || result.stderr).slice(0, 4000), rows: [], score: meta.subtasks ? 0 : undefined, subtasks: undefined, checker: meta.checker };
    }
    const rows = (result.testResults ?? []).map((r, i) => {
      const verdict = verdictOf(r);
      // Function tasks: the grader's own message ("OK 1200", "WA wrong tree") does not reveal the data.
      const note = meta.grader ? r.actualOutput.split('\n')[0].slice(0, 80) : undefined;
      // Only the first (public sample) test reveals its data.
      return i === 0
        ? { verdict, note, durationMs: r.durationMs, isSample: true, expected: r.expectedOutput, got: r.actualOutput.slice(0, 2000), stderr: r.stderr.slice(0, 2000) }
        : { verdict, note, durationMs: r.durationMs, isSample: false, expected: '', got: '', stderr: verdict === 'RE' ? r.stderr.slice(0, 600) : '' };
    });
    const firstBad = rows.find((r) => r.verdict !== 'AC');
    const passedArr = tests.map((_, i) => rows[i]?.verdict === 'AC');
    const ratios = tests.map((_, i) => result.testResults?.[i]?.ratio ?? 0);
    const subtaskRows = meta.subtasks?.map((st) => ({ points: st.points, got: Math.round(subtaskPoints(st, ratios) * 100) / 100, ok: st.tests.every((i) => passedArr[i]), tests: st.tests.length }));
    return {
      score: meta.subtasks ? scoreOf(meta.subtasks, ratios) : undefined,
      subtasks: subtaskRows,
      checker: meta.checker,
      verdict: firstBad ? firstBad.verdict : ('AC' as Verdict),
      passed: rows.filter((r) => r.verdict === 'AC').length,
      total: tests.length,
      timeMs: Math.round(Math.max(0, ...rows.map((r) => r.durationMs))),
      compileLog: (result.compileOutput || '').slice(0, 4000),
      rows,
    };
  }

  /* ------------------------------- routes ------------------------------ */

  /** Hand-written questions of a lecture (used by LectureExtrasHub). */
  baseQuiz(id: string): QuizQuestion[] {
    return this.quizzes[id] ?? [];
  }

  /** Extra (AI-written) questions appended after the hand-written ones when grading. */
  setExtraQuiz(fn: (id: string) => QuizQuestion[]) {
    this.extraQuiz = fn;
  }

  register(app: Express) {
    const json = express.json({ limit: '64kb' });

    app.get('/api/progress/summary', (req, res) => {
      const user = this.userOf(req);
      if (!user) return void res.status(401).json({ error: 'auth_required' });
      const sm = this.summaryOf(user.id);
      res.json({ ...sm, level: undefined, today: dayKey(Date.now()) });
    });

    app.get('/api/practice/custom-problems', (_req, res) => res.json({ problems: this.customProblems() }));

    const bigJson = express.json({ limit: '12mb' });
    const adminOnly = (req: Request, res: Response): StoredUser | null => {
      const user = this.userOf(req);
      if (!user || !this.options.isAdmin?.(user)) {
        res.status(403).json({ error: 'forbidden' });
        return null;
      }
      return user;
    };
    app.get('/api/admin/code-problems', (req, res) => {
      if (!adminOnly(req, res)) return;
      res.json({ problems: this.custom.map((c) => ({ ...c.problem, tests: c.tests.length, createdAt: c.createdAt, by: c.by })) });
    });
    app.get('/api/admin/code-problems/:id', (req, res) => {
      if (!adminOnly(req, res)) return;
      const c = this.custom.find((x) => x.problem.id === req.params.id);
      if (!c) return void res.status(404).json({ error: 'not_found' });
      res.json({ problem: c.problem, tests: c.tests });
    });
    app.post('/api/admin/code-problems', bigJson, (req, res) => {
      const user = adminOnly(req, res);
      if (!user) return;
      const r = this.upsertCustom(req.body, user.username);
      if ('error' in r) return void res.status(400).json(r);
      res.json(r);
    });
    /* Problem proposals from users: anyone signed in proposes, an admin approves. */
    const propFile = path.join(path.dirname(this.customFile), 'problemProposals.json');
    type Proposal = { id: string; userId: string; username: string; at: string; status: 'pending' | 'approved' | 'rejected'; note?: string; body: Record<string, unknown> };
    const proposals: Proposal[] = readJson<Proposal[]>(propFile, []);
    const saveProps = () => writeJsonAtomic(propFile, proposals);
    app.post('/api/practice/proposals', bigJson, (req, res) => {
      const user = this.userOf(req);
      if (!user) return void res.status(401).json({ error: 'auth_required' });
      const mine = proposals.filter((p) => p.userId === user.id && p.status === 'pending').length;
      if (mine >= 5) return void res.status(429).json({ error: 'too_many_pending' });
      const builtin = new Set(CODE_PROBLEMS.map((p) => p.id));
      const parsed = parseCustomProblem(req.body, builtin);
      if ('error' in parsed) return void res.status(400).json(parsed);
      if (JSON.stringify(req.body).length > 3_000_000) return void res.status(413).json({ error: 'too_large' });
      const p: Proposal = { id: crypto.randomBytes(6).toString('base64url'), userId: user.id, username: user.username, at: new Date().toISOString(), status: 'pending', body: req.body };
      proposals.push(p);
      if (proposals.length > 500) proposals.splice(0, proposals.length - 500);
      saveProps();
      res.json({ ok: true, id: p.id });
    });
    app.get('/api/practice/proposals/mine', (req, res) => {
      const user = this.userOf(req);
      if (!user) return void res.status(401).json({ error: 'auth_required' });
      res.json({ items: proposals.filter((p) => p.userId === user.id).map(({ body, ...r }) => ({ ...r, problemId: String(body.id ?? ''), title: (body.title as { vi?: string })?.vi ?? '' })).reverse() });
    });
    app.get('/api/admin/proposals', (req, res) => {
      if (!adminOnly(req, res)) return;
      res.json({ items: proposals.filter((p) => p.status === 'pending').map((p) => ({ ...p, tests: Array.isArray(p.body.tests) ? p.body.tests.length : 0 })) });
    });
    app.post('/api/admin/proposals/:id', json, (req, res) => {
      const admin = adminOnly(req, res);
      if (!admin) return;
      const p = proposals.find((x) => x.id === req.params.id);
      if (!p || p.status !== 'pending') return void res.status(404).json({ error: 'not_found' });
      const note = typeof req.body?.note === 'string' ? req.body.note.slice(0, 500) : '';
      if (req.body?.action === 'approve') {
        const r = this.upsertCustom(p.body, `${p.username} (duyệt: ${admin.username})`);
        if ('error' in r) return void res.status(400).json(r);
        p.status = 'approved';
      } else p.status = 'rejected';
      p.note = note;
      saveProps();
      res.json({ ok: true, status: p.status });
    });

    app.delete('/api/admin/code-problems/:id', (req, res) => {
      if (!adminOnly(req, res)) return;
      res.json({ ok: this.deleteCustom(String(req.params.id)) });
    });

    app.post('/api/practice/submit', json, async (req: Request, res: Response) => {
      const user = this.userOf(req);
      const body = (req.body ?? {}) as { problemId?: unknown; language?: unknown; code?: unknown };
      const problemId = typeof body.problemId === 'string' ? body.problemId : '';
      const language = body.language as JudgeLanguage;
      const code = typeof body.code === 'string' ? body.code : '';
      if (!this.difficulty.has(problemId) || !this.tests.has(problemId)) return void res.status(404).json({ error: 'unknown_problem' });
      if (!LANGS.includes(language)) return void res.status(400).json({ error: 'bad_language' });
      if (!code.trim() || Buffer.byteLength(code, 'utf-8') > MAX_CODE_BYTES) return void res.status(400).json({ error: 'bad_code' });
      const who = user?.id ?? String(res.locals.adminVisitorId ?? req.ip ?? 'anon');
      const last = this.lastSubmit.get(who) ?? 0;
      if (Date.now() - last < SUBMIT_GAP_MS) return void res.status(429).json({ error: 'rate_limited', retryAfterMs: SUBMIT_GAP_MS - (Date.now() - last) });
      if (this.queued >= MAX_QUEUE) return void res.status(503).json({ error: 'judge_busy' });
      this.lastSubmit.set(who, Date.now());
      try {
        const outcome = await this.enqueue(() => this.judge(problemId, language, code));
        let gained = 0;
        let submission: ReturnType<PracticeHub['publicSubmission']> | null = null;
        if (user) {
          const firstSolve = outcome.verdict === 'AC' && !this.solvedOf(user.id).has(problemId);
          const s: Submission = {
            id: crypto.randomBytes(6).toString('base64url'),
            userId: user.id,
            problemId,
            language,
            verdict: outcome.verdict,
            passed: outcome.passed,
            total: outcome.total,
            timeMs: outcome.timeMs,
            at: new Date().toISOString(),
            code,
            ...(outcome.score != null ? { score: outcome.score } : {}),
          };
          this.data.submissions.push(s);
          if (this.data.submissions.length > MAX_SUBMISSIONS) this.data.submissions.splice(0, this.data.submissions.length - MAX_SUBMISSIONS);
          this.touchDay(user.id);
          this.save();
          this.options.onVerdict?.(user.id, problemId, this.titleOf(problemId), outcome.verdict === 'AC');
          if (firstSolve) gained = PROBLEM_POINTS[this.difficulty.get(problemId)!];
          submission = this.publicSubmission(s, false);
        }
        res.json({ submission, gained, ...outcome });
      } catch (err) {
        res.status(500).json({ error: 'judge_failed', detail: err instanceof Error ? err.message.slice(0, 300) : '' });
      }
    });

    /* Test generator / stress tester: run one program on many inputs. */
    app.post('/api/testgen/run', json, async (req: Request, res: Response) => {
      const body = (req.body ?? {}) as { language?: unknown; code?: unknown; inputs?: unknown };
      const language = body.language as JudgeLanguage;
      const code = typeof body.code === 'string' ? body.code : '';
      const inputs = Array.isArray(body.inputs) ? body.inputs.filter((x): x is string => typeof x === 'string') : [];
      if (!LANGS.includes(language)) return void res.status(400).json({ error: 'bad_language' });
      if (!code.trim() || Buffer.byteLength(code, 'utf-8') > MAX_CODE_BYTES) return void res.status(400).json({ error: 'bad_code' });
      if (!inputs.length || inputs.length > 50) return void res.status(400).json({ error: 'bad_inputs' });
      if (inputs.reduce((n, x) => n + x.length, 0) > 6 * 1024 * 1024) return void res.status(413).json({ error: 'too_large' });
      const user = this.userOf(req);
      const who = `tg|${user?.id ?? String(res.locals.adminVisitorId ?? req.ip ?? 'anon')}`;
      const last = this.lastSubmit.get(who) ?? 0;
      if (Date.now() - last < 2500) return void res.status(429).json({ error: 'rate_limited', retryAfterMs: 2500 - (Date.now() - last) });
      if (this.queued >= MAX_QUEUE) return void res.status(503).json({ error: 'judge_busy' });
      this.lastSubmit.set(who, Date.now());
      try {
        const result = await this.enqueue(() =>
          compileAndExecuteCode({
            language,
            code,
            maxOutputBytes: 2 * 1024 * 1024,
            testCases: inputs.map((stdin, i) => ({ id: `t${i + 1}`, name: `Test ${i + 1}`, stdin, expectedOutput: '' })),
          })
        );
        if (result.phase === 'compile' && !result.ok) {
          return void res.json({ compileError: (result.compileOutput || result.stderr).slice(0, 4000), outputs: [] });
        }
        res.json({
          compileError: '',
          outputs: (result.testResults ?? []).map((r) => ({
            stdout: r.actualOutput,
            stderr: r.stderr.slice(0, 2000),
            exitCode: r.exitCode,
            timedOut: r.timedOut,
            ms: Math.round(r.durationMs),
          })),
        });
      } catch (err) {
        res.status(500).json({ error: 'run_failed', detail: err instanceof Error ? err.message.slice(0, 300) : '' });
      }
    });

    app.get('/api/practice/submissions', (req, res) => {
      const user = this.userOf(req);
      const q = req.query;
      const limit = Math.min(100, Math.max(1, Number(q.limit) || 50));
      let userId = '';
      if (q.mine === '1') {
        if (!user) return void res.status(401).json({ error: 'unauthorized' });
        userId = user.id;
      } else if (typeof q.user === 'string' && q.user) {
        userId = this.store.findByUsername(q.user)?.id ?? '__none__';
      }
      const problem = typeof q.problem === 'string' ? q.problem : '';
      const verdict = typeof q.verdict === 'string' ? q.verdict : '';
      const items: ReturnType<PracticeHub['publicSubmission']>[] = [];
      for (let i = this.data.submissions.length - 1; i >= 0 && items.length < limit; i--) {
        const s = this.data.submissions[i];
        if (userId && s.userId !== userId) continue;
        if (problem && s.problemId !== problem) continue;
        if (verdict && s.verdict !== verdict) continue;
        items.push(this.publicSubmission(s, false));
      }
      res.json({ items });
    });

    app.get('/api/practice/submissions/:id', (req, res) => {
      const user = this.userOf(req);
      const s = this.data.submissions.find((x) => x.id === req.params.id);
      if (!s) return void res.status(404).json({ error: 'not_found' });
      const canSeeCode = !!user && (user.id === s.userId || !!this.options.isAdmin?.(user));
      res.json({ submission: this.publicSubmission(s, canSeeCode), canSeeCode, codeKept: s.code !== undefined });
    });

    /* Personal analytics: solved by topic and rating, and what to do next. */
    app.get('/api/practice/insights', (req, res) => {
      const user = this.userOf(req);
      if (!user) return void res.status(401).json({ error: 'auth_required' });
      const solved = this.solvedOf(user.id);
      const failed = new Map<string, number>();
      for (const sub of this.data.submissions) if (sub.userId === user.id && sub.verdict !== 'AC' && !solved.has(sub.problemId)) failed.set(sub.problemId, (failed.get(sub.problemId) ?? 0) + 1);
      const all = CODE_PROBLEMS.filter((p) => this.tests.has(p.id));
      const byTag: Record<string, { solved: number; total: number; tried: number }> = {};
      const byRating: Record<string, number> = {};
      for (const p of all) {
        for (const t of p.tags.slice(0, 3)) {
          const row = (byTag[t] ??= { solved: 0, total: 0, tried: 0 });
          row.total++;
          if (solved.has(p.id)) row.solved++; else if (failed.has(p.id)) row.tried++;
        }
        if (solved.has(p.id) && p.rating) { const b = String(Math.floor(p.rating / 100) * 100); byRating[b] = (byRating[b] ?? 0) + 1; }
      }
      const solvedRatings = all.filter((p) => solved.has(p.id) && p.rating).map((p) => p.rating!).sort((a, b) => b - a);
      // Level estimate: average of the 10 hardest solved problems (800 for newcomers).
      const top = solvedRatings.slice(0, 10);
      const level = top.length ? Math.round(top.reduce((x, y) => x + y, 0) / top.length / 50) * 50 : 800;
      const weak = Object.entries(byTag).filter(([t, r]) => r.total >= 5 && t !== 'olympiad').sort((a, b) => a[1].solved / a[1].total - b[1].solved / b[1].total || b[1].tried - a[1].tried).slice(0, 5).map(([t]) => t);
      const score = (p: (typeof all)[number]) => {
        const d = (p.rating ?? 1500) - level;
        return (d >= -100 && d <= 300 ? 0 : Math.abs(d) / 100) - (p.tags.some((t) => weak.includes(t)) ? 1.5 : 0) - (failed.has(p.id) ? 0.7 : 0);
      };
      const next = all.filter((p) => !solved.has(p.id)).map((p) => ({ p, sc: score(p) })).sort((a, b) => a.sc - b.sc || a.p.id.localeCompare(b.p.id)).slice(0, 8)
        .map(({ p }) => ({ id: p.id, title: p.title, rating: p.rating ?? null, tags: p.tags.slice(0, 3), retry: failed.has(p.id), weakTag: p.tags.find((t) => weak.includes(t)) ?? null }));
      res.json({ level, solved: solved.size, total: all.length, byTag, byRating, weak, next });
    });

    app.get('/api/practice/stats', (req, res) => {
      const user = this.userOf(req);
      const problems: Record<string, { solvedBy: number; submissions: number; accepted: number }> = {};
      const solvers = new Map<string, Set<string>>();
      for (const id of this.difficulty.keys()) problems[id] = { solvedBy: 0, submissions: 0, accepted: 0 };
      for (const s of this.data.submissions) {
        const st = problems[s.problemId];
        if (!st) continue;
        st.submissions++;
        if (s.verdict === 'AC') {
          st.accepted++;
          if (!solvers.has(s.problemId)) solvers.set(s.problemId, new Set());
          solvers.get(s.problemId)!.add(s.userId);
        }
      }
      for (const [pid, set] of solvers) problems[pid].solvedBy = set.size;
      res.json({ problems, points: PROBLEM_POINTS, mySolved: user ? [...this.solvedOf(user.id).keys()] : [] });
    });

    app.get('/api/progress/me', (req, res) => {
      const user = this.userOf(req);
      if (!user) return void res.status(401).json({ error: 'unauthorized' });
      const p = this.prog(user.id);
      res.json({ lectures: Object.keys(p.lectures), quizzes: p.quizzes });
    });

    app.post('/api/progress/studio', json, (req, res) => {
      const user = this.userOf(req);
      if (!user) return void res.status(401).json({ error: 'unauthorized' });
      const b = (req.body ?? {}) as { sessionId?: unknown; subject?: unknown };
      const sessionId = typeof b.sessionId === 'string' ? b.sessionId.slice(0, 80) : '';
      if (!sessionId) return void res.status(400).json({ error: 'bad_request' });
      res.json(this.recordStudio(user.id, sessionId, typeof b.subject === 'string' ? b.subject.slice(0, 20) : 'other'));
    });

    app.post('/api/progress/lecture', json, (req, res) => {
      const user = this.userOf(req);
      if (!user) return void res.status(401).json({ error: 'unauthorized' });
      const { lectureId, done } = (req.body ?? {}) as { lectureId?: unknown; done?: unknown };
      if (typeof lectureId !== 'string' || !this.quizzes[lectureId]) return void res.status(404).json({ error: 'unknown_lecture' });
      const p = this.prog(user.id);
      let gained = 0;
      if (done) {
        if (!p.lectures[lectureId]) {
          p.lectures[lectureId] = new Date().toISOString();
          gained = LECTURE_POINTS;
        }
        this.touchDay(user.id);
      } else {
        delete p.lectures[lectureId];
      }
      this.save();
      res.json({ ok: true, gained, lectures: Object.keys(p.lectures) });
    });

    app.post('/api/progress/sync', json, (req, res) => {
      const user = this.userOf(req);
      if (!user) return void res.status(401).json({ error: 'unauthorized' });
      const list = Array.isArray((req.body as { lectures?: unknown })?.lectures) ? ((req.body as { lectures: unknown[] }).lectures) : [];
      const p = this.prog(user.id);
      const at = new Date().toISOString();
      let added = 0;
      for (const id of list.slice(0, 200)) {
        if (typeof id === 'string' && this.quizzes[id] && !p.lectures[id]) {
          p.lectures[id] = at;
          added++;
        }
      }
      if (added) this.save();
      res.json({ lectures: Object.keys(p.lectures), quizzes: p.quizzes });
    });

    // Flashcards built from quizzes the student has already taken (answers are revealed after a quiz anyway).
    app.get('/api/flashcards/quiz', (req, res) => {
      const ids = String(req.query.ids ?? '').split(',').map((x) => x.trim()).filter(Boolean).slice(0, 300);
      const cards: Array<{ lectureId: string; i: number; q: string; o: string[]; a: number; e: string }> = [];
      for (const id of ids) (this.quizzes[id] ?? []).forEach((q, i) => cards.push({ lectureId: id, i, q: q.q, o: q.o, a: q.a, e: q.e }));
      res.json({ cards });
    });

    app.post('/api/quiz/:lectureId', json, (req, res) => {
      const base = this.quizzes[req.params.lectureId];
      if (!base) return void res.status(404).json({ error: 'unknown_lecture' });
      const questions = [...base, ...this.extraQuiz(req.params.lectureId)];
      const answers = Array.isArray((req.body as { answers?: unknown })?.answers) ? ((req.body as { answers: unknown[] }).answers) : [];
      const results = questions.map((q, i) => ({ ok: answers[i] === q.a, answer: q.a, e: q.e }));
      const correct = results.filter((r) => r.ok).length;
      const user = this.userOf(req);
      let gained = 0;
      let best = correct;
      if (user) {
        const p = this.prog(user.id);
        const prev = p.quizzes[req.params.lectureId];
        const at = new Date().toISOString();
        if (!prev) {
          p.quizzes[req.params.lectureId] = { best: correct, total: questions.length, at, attempts: 1 };
          gained = correct * QUIZ_POINTS_PER_CORRECT;
        } else {
          prev.attempts++;
          prev.total = questions.length;
          if (correct > prev.best) {
            gained = (correct - prev.best) * QUIZ_POINTS_PER_CORRECT;
            prev.best = correct;
            prev.at = at;
          }
          best = prev.best;
        }
        // Passing the quiz also counts the lecture as studied.
        if (correct * 3 >= questions.length * 2 && !p.lectures[req.params.lectureId]) {
          p.lectures[req.params.lectureId] = at;
          gained += LECTURE_POINTS;
        }
        this.touchDay(user.id);
        this.save();
        this.options.onQuiz?.(user.id, req.params.lectureId, questions, questions.map((_, i) => (Number.isInteger(answers[i]) ? (answers[i] as number) : -1)));
      }
      res.json({ correct, total: questions.length, results, best, gained });
    });

    app.get('/api/leaderboard', (req, res) => {
      const period = req.query.period === 'week' || req.query.period === 'month' ? req.query.period : 'all';
      const user = this.userOf(req);
      const all = this.leaderboard(period);
      const me = user ? all.find((r) => r.userId === user.id) ?? null : null;
      const strip = <T extends { userId: string }>({ userId: _u, ...r }: T) => r;
      res.json({ period, total: all.length, rows: all.slice(0, 100).map(strip), me: me ? strip(me) : null });
    });

    app.get('/api/profile/:username', (req, res) => {
      const u = this.store.findByUsername(req.params.username);
      if (!u || this.options.isBlocked?.(u.id)) return void res.status(404).json({ error: 'not_found' });
      const stats = this.statsOf(u.id);
      const ranks = this.leaderboard('all');
      const rank = ranks.find((r) => r.userId === u.id)?.rank ?? null;
      const activity: Record<string, number> = {};
      for (const d of stats.days) activity[d] = (activity[d] ?? 0) + 1;
      for (const s of this.data.submissions) if (s.userId === u.id) activity[dayKey(s.at)] = (activity[dayKey(s.at)] ?? 0) + 1;
      const recent: ReturnType<PracticeHub['publicSubmission']>[] = [];
      for (let i = this.data.submissions.length - 1; i >= 0 && recent.length < 15; i--) {
        if (this.data.submissions[i].userId === u.id) recent.push(this.publicSubmission(this.data.submissions[i], false));
      }
      const { days: _d, ...rest } = stats;
      res.json({
        user: { ...this.publicUser(u), bio: u.profile.bio || '', location: u.profile.location || '', createdAt: u.createdAt },
        stats: { ...rest, rank, ranked: ranks.length },
        badges: this.badgesOf(stats),
        activity,
        recent,
      });
    });
  }
}
