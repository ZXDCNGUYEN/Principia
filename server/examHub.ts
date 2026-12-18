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

export type ExamSubject = 'math' | 'physics' | 'chemistry' | 'cs' | 'ai' | 'mixed';
export interface Mcq { q: string; o: string[]; a: number; e: string }
type AiJson = (args: { system: string; prompt: string; schema: unknown; deep?: boolean }) => Promise<string>;

interface Attempt {
  id: string; userId: string; subject: ExamSubject; level: 'basic' | 'advanced'; source: 'bank' | 'ai'; grade?: number;
  questions: Mcq[]; startedAt: string; durationMin: number;
  submittedAt?: string; answers?: number[]; correct?: number;
}
export interface QuizContest {
  id: string; title: string; kind: 'weekly' | 'official'; subject: ExamSubject; start: string; durationMin: number;
  questions: Mcq[]; createdBy?: string; entries: Record<string, { answers: number[]; correct: number; at: string; ms: number }>;
  rewarded?: boolean;
}
interface ExamFile { attempts: Attempt[]; contests: QuizContest[] }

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
/** Next Saturday 20:00 Vietnam time at or after `now` (the current one while it is still running). */
export function weeklyQuizSlot(now: number, durationMin = 30): number {
  const vn = new Date(now + VN);
  const day = vn.getUTCDay();
  const base = Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate(), 20) - VN;
  let start = base + ((6 - day + 7) % 7) * 86400_000;
  if (start + durationMin * 60_000 <= now) start += 7 * 86400_000;
  return start;
}

export class ExamHub {
  private file: string;
  private data: ExamFile;
  private store: AccountStore;
  private bank: Array<Mcq & { s: string; l: string }>;
  private opts: {
    ai: AiJson | null; schema: unknown;
    isAdmin: (u: StoredUser) => boolean;
    record: (userId: string, id: string, subject: string, score10: number, correct: boolean) => { gained: number };
  };
  private saveTimer: NodeJS.Timeout | null = null;
  private lastAi = new Map<string, number>();

  constructor(dataDir: string, store: AccountStore, opts: ExamHub['opts']) {
    this.file = path.join(dataDir, 'exams.json');
    this.store = store;
    this.opts = opts;
    const loaded = readJson<Partial<ExamFile>>(this.file, {});
    this.data = { attempts: loaded.attempts ?? [], contests: loaded.contests ?? [] };
    const quiz = JSON.parse(fs.readFileSync(path.join(DATA_SRC, 'quizzes.json'), 'utf-8')) as Record<string, Mcq[]>;
    const extra = JSON.parse(fs.readFileSync(path.join(DATA_SRC, 'examBank.json'), 'utf-8')) as Array<Mcq & { s: string; l: string }>;
    this.bank = [...extra];
    for (const l of LECTURES) for (const m of quiz[l.id] ?? []) if (validMcq(m)) this.bank.push({ ...m, s: l.subject, l: 'advanced' });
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

  /* ---------------------------- quiz contests ---------------------------- */
  private ensureWeekly() {
    const start = weeklyQuizSlot(Date.now());
    const id = `qw-${new Date(start + VN).toISOString().slice(0, 10)}`;
    if (this.data.contests.some((c) => c.id === id)) return;
    const d = new Date(start + VN);
    this.data.contests.push({
      id, kind: 'weekly', subject: 'mixed', start: new Date(start).toISOString(), durationMin: 30,
      title: `Kỳ thi kiến thức tuần ${d.getUTCDate()}/${d.getUTCMonth() + 1}`,
      questions: this.pickFromBank('mixed', 'any', 20, start % 2 ** 31), entries: {},
    });
    this.save();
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
      .map(([userId, e]) => ({ userId, correct: e.correct, ms: e.ms }))
      .sort((a, b) => b.correct - a.correct || a.ms - b.ms)
      .map((r, i) => ({ ...r, rank: i + 1 }));
  }
  private reward(c: QuizContest) {
    if (c.rewarded || this.status(c) !== 'ended') return;
    c.rewarded = true;
    for (const [uid, e] of Object.entries(c.entries)) this.opts.record(uid, `qc:${c.id}`, c.subject, (10 * e.correct) / Math.max(1, c.questions.length), e.correct === c.questions.length);
    this.save();
  }
  private contestView(c: QuizContest, viewer: StoredUser | null) {
    const mine = viewer ? c.entries[viewer.id] : undefined;
    return { id: c.id, title: c.title, kind: c.kind, subject: c.subject, start: c.start, durationMin: c.durationMin, count: c.questions.length, participants: Object.keys(c.entries).length, status: this.status(c), mine: mine ? { correct: mine.correct, at: mine.at } : null };
  }

  register(app: Express) {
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
      const list = [...this.data.contests].sort((a, b) => Date.parse(b.start) - Date.parse(a.start)).slice(0, 40);
      res.json({ contests: list.map((c) => this.contestView(c, viewer)), canCreate: !!viewer && this.opts.isAdmin(viewer) });
    });

    app.get('/api/quiz-contests/:id', (req, res) => {
      const c = this.data.contests.find((x) => x.id === req.params.id);
      if (!c) return void res.status(404).json({ error: 'not_found' });
      this.reward(c);
      const viewer = this.userOf(req);
      const st = this.status(c);
      const mine = viewer ? c.entries[viewer.id] : undefined;
      res.json({
        contest: this.contestView(c, viewer),
        now: new Date().toISOString(),
        questions: st === 'running' && viewer && !mine ? publicQuestions(c.questions) : st === 'ended' ? publicQuestions(c.questions) : [],
        key: st === 'ended' ? c.questions.map((m) => ({ a: m.a, e: m.e })) : null,
        myAnswers: mine?.answers ?? null,
        standings: st === 'upcoming' ? [] : this.standings(c).slice(0, 200).map((r) => ({ ...this.pub(r.userId), rank: r.rank, correct: r.correct, ms: r.ms })),
      });
    });

    app.post('/api/quiz-contests/:id/submit', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const c = this.data.contests.find((x) => x.id === req.params.id);
      if (!c) return void res.status(404).json({ error: 'not_found' });
      const start = Date.parse(c.start);
      if (Date.now() < start || Date.now() > start + c.durationMin * 60_000 + GRACE_MS) return void res.status(400).json({ error: 'closed' });
      if (c.entries[u.id]) return void res.status(400).json({ error: 'already_submitted' });
      const { answers, correct } = scoreAnswers(c.questions, req.body?.answers);
      c.entries[u.id] = { answers, correct, at: new Date().toISOString(), ms: Math.min(Date.now() - start, c.durationMin * 60_000) };
      this.save();
      res.json({ correct, total: c.questions.length });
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
      let questions: Mcq[];
      try {
        questions = b.source === 'ai' && subject !== 'mixed' ? await this.aiQuestions(subject, level === 'basic' ? 'basic' : 'advanced', undefined, Math.min(count, 25), String(b.topic ?? '').slice(0, 120)) : this.pickFromBank(subject, level, count);
      } catch (err) {
        return void res.status(502).json({ error: (err as { code?: string }).code ?? 'ai_error' });
      }
      const c: QuizContest = {
        id: `qc-${rid()}`, kind: 'official', subject, start: new Date(start).toISOString(), entries: {}, createdBy: u.id, questions,
        durationMin: Math.min(240, Math.max(5, Number(b.durationMin) || 30)),
        title: typeof b.title === 'string' && b.title.trim() ? b.title.trim().slice(0, 120) : `Kỳ thi kiến thức ${SUBJECT_VI[subject]}`,
      };
      this.data.contests.push(c);
      this.save();
      res.json({ id: c.id, count: questions.length });
    });

    app.delete('/api/quiz-contests/:id', (req, res) => {
      const u = need(req, res); if (!u) return;
      if (!this.opts.isAdmin(u)) return void res.status(403).json({ error: 'forbidden' });
      this.data.contests = this.data.contests.filter((x) => x.id !== req.params.id);
      this.save();
      res.json({ ok: true });
    });
  }
}
