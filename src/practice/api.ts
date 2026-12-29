/** Client for the practice hub: judging, submissions, leaderboard, profiles, quizzes. */
import { loadStoredToken } from '../auth/api';
import type { CompilerLanguage } from '../utils/compilerTypes';

export type Verdict = 'AC' | 'WA' | 'TLE' | 'RE' | 'CE';

export interface SubmissionRow {
  id: string;
  problemId: string;
  language: CompilerLanguage;
  verdict: Verdict;
  passed: number;
  total: number;
  timeMs: number;
  at: string;
  username: string;
  displayName: string;
  code?: string;
}

export interface JudgeResult {
  verdict: Verdict;
  passed: number;
  total: number;
  timeMs: number;
  compileLog: string;
  rows: Array<{ verdict: Verdict; note?: string; durationMs: number; isSample: boolean; expected: string; got: string; stderr: string }>;
  submission: SubmissionRow | null;
  gained: number;
  score?: number;
  subtasks?: Array<{ points: number; got?: number; ok: boolean; tests: number }>;
  checker?: string;
}

export interface LeaderRow {
  rank: number;
  username: string;
  displayName: string;
  avatarColor: string;
  avatarDataUrl: string;
  school: string;
  points: number;
  solved: number;
  streak: number;
  acRate: number;
  badges: number;
}

export interface BadgeState {
  id: string;
  earned: boolean;
  progress: number;
  goal: number;
}

export interface ProfileData {
  user: { username: string; displayName: string; avatarColor: string; avatarDataUrl: string; school: string; bio: string; location: string; createdAt: string };
  stats: {
    points: number;
    solved: number;
    solvedIds: string[];
    attempted: number;
    submissions: number;
    accepted: number;
    acRate: number;
    streak: number;
    bestStreak: number;
    lectures: number;
    quizzes: number;
    rank: number | null;
    ranked: number;
  };
  badges: BadgeState[];
  activity: Record<string, number>;
  recent: SubmissionRow[];
}

export class PracticeApiError extends Error {
  constructor(public readonly code: string, public readonly status: number, public readonly retryAfterMs?: number) {
    super(code);
  }
}

async function call<T>(url: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = loadStoredToken();
  const res = await fetch(url, {
    method: init.method ?? 'GET',
    headers: {
      ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  const json = (await res.json().catch(() => ({}))) as T & { error?: string; retryAfterMs?: number };
  if (!res.ok) throw new PracticeApiError(json.error || `http_${res.status}`, res.status, json.retryAfterMs);
  return json;
}

export const practiceApi = {
  submit: (problemId: string, language: CompilerLanguage, code: string) =>
    call<JudgeResult>('/api/practice/submit', { method: 'POST', body: { problemId, language, code } }),
  submissions: (q: { problem?: string; user?: string; mine?: boolean; verdict?: string; limit?: number } = {}) => {
    const p = new URLSearchParams();
    if (q.problem) p.set('problem', q.problem);
    if (q.user) p.set('user', q.user);
    if (q.mine) p.set('mine', '1');
    if (q.verdict) p.set('verdict', q.verdict);
    if (q.limit) p.set('limit', String(q.limit));
    return call<{ items: SubmissionRow[] }>(`/api/practice/submissions?${p}`);
  },
  submission: (id: string) =>
    call<{ submission: SubmissionRow; canSeeCode: boolean; codeKept: boolean }>(`/api/practice/submissions/${encodeURIComponent(id)}`),
  stats: () =>
    call<{ problems: Record<string, { solvedBy: number; submissions: number; accepted: number }>; points: Record<string, number>; mySolved: string[] }>(
      '/api/practice/stats'
    ),
  leaderboard: (period: 'week' | 'month' | 'all') =>
    call<{ period: string; total: number; rows: LeaderRow[]; me: LeaderRow | null }>(`/api/leaderboard?period=${period}`),
  profile: (username: string) => call<ProfileData>(`/api/profile/${encodeURIComponent(username)}`),
  lecture: (lectureId: string, done: boolean) =>
    call<{ ok: boolean; gained: number; lectures: string[] }>('/api/progress/lecture', { method: 'POST', body: { lectureId, done } }),
  sync: (lectures: string[]) =>
    call<{ lectures: string[]; quizzes: Record<string, { best: number; total: number; at: string; attempts: number }> }>('/api/progress/sync', {
      method: 'POST',
      body: { lectures },
    }),
  quiz: (lectureId: string, answers: number[]) =>
    call<{ correct: number; total: number; results: Array<{ ok: boolean; answer: number; e?: string }>; best: number; gained: number }>(
      `/api/quiz/${encodeURIComponent(lectureId)}`,
      { method: 'POST', body: { answers } }
    ),
};

export const PROBLEM_POINTS = { easy: 10, medium: 20, hard: 30 } as const;

export const VERDICT_CLS: Record<Verdict, string> = {
  AC: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  WA: 'bg-red-50 text-red-800 ring-red-200',
  TLE: 'bg-amber-50 text-amber-800 ring-amber-200',
  RE: 'bg-orange-50 text-orange-800 ring-orange-200',
  CE: 'bg-slate-100 text-slate-700 ring-slate-300',
};

/** Badge names and descriptions (vi / en / zh). */
export const BADGE_TEXT: Record<string, { icon: string; vi: [string, string]; en: [string, string]; zh: [string, string] }> = {
  'exercise-10': { icon: '✍️', vi: ['Chăm làm bài', 'Đạt từ 8 điểm ở 10 bài tập Toán, Lý, Hóa'], en: ['Hard worker', 'Score 8+ on 10 math, physics or chemistry exercises'], zh: ['勤奋做题', '在 10 道数理化习题中得到 8 分以上'] },
  'first-ac': { icon: '🎯', vi: ['AC đầu tiên', 'Giải đúng bài code đầu tiên'], en: ['First AC', 'Solve your first coding problem'], zh: ['首次 AC', '解出第一道编程题'] },
  'solver-5': { icon: '🧩', vi: ['Giải 5 bài', 'Giải đúng 5 bài code'], en: ['5 solved', 'Solve 5 coding problems'], zh: ['解出 5 题', '解出 5 道编程题'] },
  'solver-10': { icon: '🏅', vi: ['Giải 10 bài', 'Giải đúng 10 bài code'], en: ['10 solved', 'Solve 10 coding problems'], zh: ['解出 10 题', '解出 10 道编程题'] },
  'solver-all': { icon: '👑', vi: ['Phá đảo', 'Giải hết mọi bài code'], en: ['Completionist', 'Solve every coding problem'], zh: ['全部通关', '解出所有编程题'] },
  'hard-1': { icon: '🔥', vi: ['Chinh phục bài khó', 'Giải một bài mức Khó'], en: ['Hard nut', 'Solve a hard problem'], zh: ['攻克难题', '解出一道困难题'] },
  polyglot: { icon: '🌐', vi: ['Đa ngôn ngữ', 'AC bằng 3 ngôn ngữ khác nhau'], en: ['Polyglot', 'Get AC in 3 languages'], zh: ['多语言', '用 3 种语言 AC'] },
  'streak-3': { icon: '📅', vi: ['Chuỗi 3 ngày', 'Học 3 ngày liên tiếp'], en: ['3-day streak', 'Study 3 days in a row'], zh: ['连续 3 天', '连续学习 3 天'] },
  'streak-7': { icon: '⚡', vi: ['Chuỗi 7 ngày', 'Học 7 ngày liên tiếp'], en: ['7-day streak', 'Study 7 days in a row'], zh: ['连续 7 天', '连续学习 7 天'] },
  'reader-5': { icon: '📖', vi: ['Mọt sách', 'Học xong 5 bài giảng'], en: ['Bookworm', 'Finish 5 lectures'], zh: ['书虫', '学完 5 节课'] },
  'reader-all': { icon: '🎓', vi: ['Học giả', 'Học xong mọi bài giảng'], en: ['Scholar', 'Finish every lecture'], zh: ['学者', '学完所有课程'] },
  'quiz-5': { icon: '✅', vi: ['Làm 5 quiz', 'Làm quiz của 5 bài giảng'], en: ['Quiz taker', 'Take 5 lecture quizzes'], zh: ['测验达人', '完成 5 个测验'] },
  'quiz-perfect-10': { icon: '💯', vi: ['10 quiz tuyệt đối', 'Đạt điểm tối đa ở 10 quiz'], en: ['Perfect ten', 'Ace 10 quizzes'], zh: ['十全十美', '10 个测验满分'] },
};

export function timeAgo(iso: string, lang: string): string {
  const s = Math.max(0, (Date.now() - Date.parse(iso)) / 1000);
  const L = lang === 'vi' ? 'vi' : lang === 'zh' ? 'zh' : 'en';
  const units: Array<[number, Record<string, string>]> = [
    [86400, { vi: 'ngày', en: 'd', zh: '天' }],
    [3600, { vi: 'giờ', en: 'h', zh: '小时' }],
    [60, { vi: 'phút', en: 'm', zh: '分钟' }],
  ];
  for (const [sec, name] of units) {
    if (s >= sec) {
      const n = Math.floor(s / sec);
      return L === 'vi' ? `${n} ${name.vi} trước` : L === 'zh' ? `${n}${name.zh}前` : `${n}${name.en} ago`;
    }
  }
  return L === 'vi' ? 'vừa xong' : L === 'zh' ? '刚刚' : 'just now';
}

/* ------------------------------ Exercises ------------------------------ */

export type ExSubject = 'math' | 'physics' | 'chemistry';
export type ExTrack = 'pt' | 'chuyen';

export interface ExerciseItem {
  id: string;
  subject: ExSubject;
  track: ExTrack;
  grade?: number;
  topic: string;
  level: 1 | 2 | 3;
  title: string;
  statement: string;
  source: 'bank' | 'ai';
  /** Number of expected numeric answers: graded instantly without AI. */
  quick?: number;
  paper?: string;
  paperTitle?: string;
  /** Exam-library id (imo, usamo, ipho, icho) the paper belongs to. */
  examId?: string;
  exam?: string;
}

export interface ExerciseGrade {
  score: number;
  verdict: 'correct' | 'partial' | 'incorrect';
  summary: string;
  finalAnswerCorrect: boolean;
  steps: Array<{ ok: boolean; comment: string }>;
  advice: string;
}

export const exerciseApi = {
  bank: (q: { subject?: ExSubject; track?: ExTrack; grade?: number } = {}) => {
    const p = new URLSearchParams();
    if (q.subject) p.set('subject', q.subject);
    if (q.track) p.set('track', q.track);
    if (q.grade) p.set('grade', String(q.grade));
    return call<{ items: ExerciseItem[] }>(`/api/exercise/bank?${p}`);
  },
  generate: (body: { subject: ExSubject; track: ExTrack; grade?: number; topic?: string; level?: number; lang?: string }) =>
    call<{ exercise: ExerciseItem }>('/api/exercise/generate', { method: 'POST', body }),
  grade: (body: { id: string; answer: string; imageDataUrl?: string; lang?: string }) =>
    call<{ grade: ExerciseGrade; gained: number; best: number; answer: string; solution: string; quick?: boolean }>('/api/exercise/grade', { method: 'POST', body }),
};

/* ---------------------------- Test generator ---------------------------- */

export const testgenApi = {
  run: (language: CompilerLanguage, code: string, inputs: string[]) =>
    call<{ compileError: string; outputs: Array<{ stdout: string; stderr: string; exitCode: number | null; timedOut: boolean; ms: number }> }>(
      '/api/testgen/run',
      { method: 'POST', body: { language, code, inputs } }
    ),
};

/* -------------------------------- chat -------------------------------- */

export type ChatChannel = 'general' | 'math' | 'physics' | 'chemistry' | 'cs';
export const CHAT_CHANNELS: ChatChannel[] = ['general', 'math', 'physics', 'chemistry', 'cs'];

export interface ChatMessage {
  id: string;
  channel: ChatChannel;
  userId: string;
  username: string;
  displayName: string;
  isAdmin: boolean;
  text: string;
  at: string;
  replyTo?: { id: string; displayName: string; text: string };
}

export const chatApi = {
  channels: () => call<{ channels: Array<{ id: ChatChannel; last: { id: string; at: string } | null }> }>('/api/chat/channels'),
  list: (channel: ChatChannel, after?: string) =>
    call<{ messages: ChatMessage[]; online: number }>(`/api/chat/${channel}${after ? `?after=${encodeURIComponent(after)}` : ''}`),
  send: (channel: ChatChannel, text: string, replyTo?: string) =>
    call<{ message: ChatMessage }>(`/api/chat/${channel}`, { method: 'POST', body: { text, replyTo } }),
  remove: (id: string) => call<{ ok: boolean }>(`/api/chat/message/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

/* ---------------------------- Lecture extras ---------------------------- */

export interface LectureCfProblem { contestId: number; index: string; name: string; rating?: number; tags: string[]; url: string }
export interface LectureAiExercise { id: string; title: string; statement: string; level: 1 | 2 | 3 }

export const lectureApi = {
  quiz: (id: string) =>
    call<{ questions: Array<{ q: string; o: string[] }>; total: number; ai: number; generating: boolean; aiAvailable: boolean }>(
      `/api/lecture/${encodeURIComponent(id)}/quiz`
    ),
  exercises: (id: string) =>
    call<{
      ai: LectureAiExercise[];
      cf: LectureCfProblem[];
      cfSearch?: string;
      cfTags?: string[];
      cfRange?: [number, number];
      generating: boolean;
      aiAvailable: boolean;
    }>(`/api/lecture/${encodeURIComponent(id)}/exercises`),
};
