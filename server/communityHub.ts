/**
 * Community features stored in DATA_DIR/community.json:
 *  - Q&A forum (posts, answers, votes, accepted answer)
 *  - classes (teacher creates, students join by code, assignments + progress table)
 *  - contests (weekly auto contest, admin contests, 1v1 duels) with Elo-style rating
 *  - notifications for all of the above
 */
import crypto from 'node:crypto';
import { OLYMPIAD_SETS } from '../src/data/olympiadProblems.ts';
import path from 'node:path';
import express, { type Express, type Request, type Response } from 'express';
import { readJson, writeJsonAtomic, type AccountStore, type StoredUser } from './accountStore.ts';
import { CODE_PROBLEMS } from '../src/data/codeProblems.ts';
import { LECTURES } from '../src/data/lectures/index.ts';
import type { PracticeHub } from './practiceHub.ts';

/* --------------------------------- types --------------------------------- */
interface Vote { [userId: string]: 1 | -1 }
export interface Answer { id: string; userId: string; body: string; at: string; votes: Vote; accepted?: boolean }
export interface Post { id: string; userId: string; title: string; body: string; subject: string; at: string; votes: Vote; answers: Answer[]; views: number }
interface Assignment { id: string; title: string; kind: 'problem' | 'lecture' | 'exercise'; refId: string; due?: string; at: string }
export interface ClassRoom { id: string; name: string; description: string; teacherId: string; code: string; students: string[]; assignments: Assignment[]; at: string }
export interface Contest {
  id: string; title: string; kind: 'weekly' | 'official' | 'duel'; start: string; durationMin: number; problems: string[];
  createdBy?: string; invited?: string; accepted?: boolean; rated: boolean; ratingApplied?: boolean; participants: string[];
}
interface Notification { id: string; kind: string; text: string; link: string; at: string; read?: boolean }
interface RatingRow { rating: number; contests: number; history: Array<{ contestId: string; rating: number; delta: number; rank: number; at: string }> }
interface CommunityFile {
  posts: Post[]; classes: ClassRoom[]; contests: Contest[];
  notifications: Record<string, Notification[]>; ratings: Record<string, RatingRow>;
  /** Virtual participation in archive contests: setId -> userId -> start (ISO). */
  virtual?: Record<string, Record<string, string>>;
  ratingVersion?: number;
}

const SUBJECTS = ['math', 'physics', 'chemistry', 'cs', 'ai', 'other'];
const LECTURE_IDS = new Set(LECTURES.map((l) => l.id));
const VN = 7 * 3600_000;
const id = () => `${Date.now().toString(36)}${crypto.randomBytes(3).toString('hex')}`;
const clean = (raw: unknown, max: number) =>
  typeof raw === 'string' ? raw.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').replace(/\n{4,}/g, '\n\n\n').trim().slice(0, max) : '';
const score = (v: Vote) => Object.values(v).reduce((a, b) => a + b, 0);

function bearer(req: Request): string {
  const h = req.headers.authorization ?? '';
  return h.startsWith('Bearer ') ? h.slice(7).trim() : '';
}

/** Standings with ICPC rules: more solved first, then less penalty (minutes + 20 per wrong try before AC). */
export function standings(contest: Contest, subs: Array<{ userId: string; problemId: string; verdict: string; at: string }>) {
  const start = Date.parse(contest.start);
  const rows = new Map<string, { userId: string; solved: number; penalty: number; cells: Record<string, { ok: boolean; tries: number; min?: number }> }>();
  for (const s of subs) {
    if (!contest.participants.includes(s.userId) && contest.kind === 'duel') continue;
    const r = rows.get(s.userId) ?? { userId: s.userId, solved: 0, penalty: 0, cells: {} };
    const c = (r.cells[s.problemId] ??= { ok: false, tries: 0 });
    if (c.ok) continue;
    if (s.verdict === 'CE') { rows.set(s.userId, r); continue; }
    if (s.verdict === 'AC') {
      c.ok = true;
      c.min = Math.floor((Date.parse(s.at) - start) / 60_000);
      r.solved++;
      r.penalty += c.min + 20 * c.tries;
    } else c.tries++;
    rows.set(s.userId, r);
  }
  const list = [...rows.values()].sort((a, b) => b.solved - a.solved || a.penalty - b.penalty);
  let rank = 0;
  return list.map((r, i) => {
    if (i === 0 || r.solved !== list[i - 1].solved || r.penalty !== list[i - 1].penalty) rank = i + 1;
    return { ...r, rank };
  });
}

/** Elo-style rating update for a ranked list of players (rank 1 = best). */
export function ratingDeltas(players: Array<{ userId: string; rating: number; rank: number }>, K = 40): Map<string, number> {
  const out = new Map<string, number>();
  const n = players.length;
  if (n < 2) return out;
  for (const a of players) {
    let sum = 0;
    for (const b of players) {
      if (a === b) continue;
      const expected = 1 / (1 + 10 ** ((b.rating - a.rating) / 400));
      const actual = a.rank < b.rank ? 1 : a.rank === b.rank ? 0.5 : 0;
      sum += actual - expected;
    }
    out.set(a.userId, Math.round((K * sum) / (n - 1)));
  }
  return out;
}

/** One graded thing of a round: its rating, the share solved (0..1) and the chance of a lucky guess. */
export interface RatedTask { rating: number; got: number; guess?: number }
/**
 * Rating change from the problems themselves, so a round counts even with a single contestant: every
 * problem is an opponent with its own rating. Solving more than the rating predicts gains points,
 * less loses points, and a perfect round always gains at least 1.
 */
export function problemDelta(rating: number, tasks: RatedTask[], K = 120): number {
  if (!tasks.length) return 0;
  const sum = tasks.reduce((n, t) => {
    const g = t.guess ?? 0;
    return n + t.got - (g + (1 - g) / (1 + 10 ** ((t.rating - rating) / 400)));
  }, 0);
  const d = Math.round((K * sum) / tasks.length);
  return tasks.every((t) => t.got >= 1) ? Math.max(1, d) : d;
}
/** Current rating rules; ratings stored under older rules are updated once at startup. */
export const RATING_VERSION = 2;
/** Adds the problem part to rounds that were rated by the older rules (which compared contestants only). */
export function upgradeHistory(row: { rating: number; history: Array<{ contestId: string; rating: number; delta: number }> }, tasksOf: (contestId: string) => RatedTask[]) {
  if (!row.history.length) return;
  let rating = row.history[0].rating - row.history[0].delta;
  for (const h of row.history) {
    h.delta += problemDelta(rating, tasksOf(h.contestId));
    rating = Math.max(0, rating + h.delta);
    h.rating = rating;
  }
  row.rating = rating;
}

/** Next Sunday 20:00 Vietnam time at or after `now` (weekly contests run 20:00–21:30). */
export function weeklySlot(now: number): number {
  const d = new Date(now + VN);
  const day = d.getUTCDay();
  const base = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 20, 0, 0) - VN;
  let t = base + ((7 - day) % 7) * 86400_000;
  if (t + 90 * 60_000 <= now) t += 7 * 86400_000;
  return t;
}

export class CommunityHub {
  private file: string;
  private data: CommunityFile;
  private timer: NodeJS.Timeout | null = null;
  private recent = new Map<string, number>();

  private store: AccountStore;
  private practice: PracticeHub;
  private opts: { isAdmin: (u: StoredUser) => boolean; isBlocked: (id: string) => boolean };

  constructor(dataDir: string, store: AccountStore, practice: PracticeHub, opts: { isAdmin: (u: StoredUser) => boolean; isBlocked: (id: string) => boolean }) {
    this.store = store;
    this.practice = practice;
    this.opts = opts;
    this.file = path.join(dataDir, 'community.json');
    const d = readJson<Partial<CommunityFile>>(this.file, {});
    this.data = { posts: d.posts ?? [], classes: d.classes ?? [], contests: d.contests ?? [], notifications: d.notifications ?? {}, ratings: d.ratings ?? {}, virtual: d.virtual ?? {}, ratingVersion: d.ratingVersion };
    if (this.data.ratingVersion !== RATING_VERSION) {
      for (const [userId, row] of Object.entries(this.data.ratings)) {
        upgradeHistory(row, (cid) => {
          const c = this.data.contests.find((x) => x.id === cid);
          const r = c && this.table(c).find((x) => x.userId === userId);
          return c && r ? this.ratedTasks(c, r.cells) : [];
        });
      }
      this.data.ratingVersion = RATING_VERSION;
      this.save();
    }
  }

  private save() {
    if (this.timer) return;
    this.timer = setTimeout(() => { this.timer = null; writeJsonAtomic(this.file, this.data); }, 1000);
  }

  private userOf(req: Request): StoredUser | null {
    const local = (req.res?.locals as { adminUser?: StoredUser | null } | undefined)?.adminUser;
    if (local !== undefined) return local;
    return this.store.resolveToken(bearer(req))?.user ?? null;
  }

  private pub(userId: string) {
    const u = this.store.findById(userId);
    return u
      ? { username: u.username, displayName: u.profile.displayName || u.username, avatarColor: u.profile.avatarColor, avatarDataUrl: u.profile.avatarDataUrl || '', isAdmin: this.opts.isAdmin(u), rating: this.data.ratings[userId]?.rating }
      : { username: '—', displayName: '—', avatarColor: '', avatarDataUrl: '', isAdmin: false, rating: undefined };
  }

  notify(userId: string, kind: string, text: string, link: string) {
    const list = (this.data.notifications[userId] ??= []);
    list.unshift({ id: id(), kind, text: text.slice(0, 200), link, at: new Date().toISOString() });
    if (list.length > 60) list.length = 60;
    this.save();
  }

  private tooFast(userId: string, gap = 5000): boolean {
    const now = Date.now();
    if (now - (this.recent.get(userId) ?? 0) < gap) return true;
    this.recent.set(userId, now);
    return false;
  }

  /* ------------------------------- contests ------------------------------- */
  private ensureWeekly() {
    const t = weeklySlot(Date.now());
    const start = new Date(t).toISOString();
    if (this.data.contests.some((c) => c.kind === 'weekly' && c.start === start)) return;
    const n = this.data.contests.filter((c) => c.kind === 'weekly').length + 1;
    const pool = [...CODE_PROBLEMS].sort((a, b) => a.id.localeCompare(b.id));
    const pick = (d: string, k: number) => {
      const xs = pool.filter((p) => p.difficulty === d);
      return xs.length ? xs[(Math.floor(t / 604800000) * 7 + k) % xs.length].id : pool[k % pool.length].id;
    };
    const problems = [...new Set([pick('easy', 0), pick('easy', 3), pick('medium', 1), pick('hard', 2)])];
    this.data.contests.push({ id: `weekly-${n}`, title: `Principia Weekly #${n}`, kind: 'weekly', start, durationMin: 90, problems, rated: true, participants: [] });
    this.save();
  }

  private status(c: Contest, now = Date.now()) {
    const s = Date.parse(c.start), e = s + c.durationMin * 60_000;
    if (c.kind === 'duel' && !c.accepted) return 'pending';
    return now < s ? 'upcoming' : now < e ? 'running' : 'ended';
  }

  /** Final standings of a finished round. */
  private table(c: Contest) {
    const start = Date.parse(c.start);
    return standings(c, this.practice.submissionsBetween(c.problems, start, start + c.durationMin * 60_000));
  }
  private ratedTasks(c: Contest, cells: Record<string, { ok: boolean }>): RatedTask[] {
    return c.problems.map((p) => ({ rating: CODE_PROBLEMS.find((x) => x.id === p)?.rating ?? 1500, got: cells[p]?.ok ? 1 : 0 }));
  }

  private applyRating(c: Contest) {
    if (!c.rated || c.ratingApplied || this.status(c) !== 'ended') return;
    const end = Date.parse(c.start) + c.durationMin * 60_000;
    const players = this.table(c).filter((r) => r.solved > 0 || Object.keys(r.cells).length > 0).map((r) => ({ userId: r.userId, rank: r.rank, cells: r.cells, rating: this.data.ratings[r.userId]?.rating ?? 1500 }));
    const deltas = ratingDeltas(players);
    for (const p of players) {
      const row = (this.data.ratings[p.userId] ??= { rating: 1500, contests: 0, history: [] });
      const d = (deltas.get(p.userId) ?? 0) + problemDelta(row.rating, this.ratedTasks(c, p.cells));
      row.rating += d;
      row.contests++;
      row.history.push({ contestId: c.id, rating: row.rating, delta: d, rank: p.rank, at: new Date(end).toISOString() });
      this.notify(p.userId, 'rating', `${c.title}: hạng ${p.rank}, rating ${d >= 0 ? '+' : ''}${d} → ${row.rating}`, `#contests/${c.id}`);
    }
    c.ratingApplied = true;
    this.save();
  }

  private contestView(c: Contest, viewer: StoredUser | null) {
    const st = this.status(c);
    const hide = st === 'upcoming' || st === 'pending';
    return {
      id: c.id, title: c.title, kind: c.kind, start: c.start, durationMin: c.durationMin, status: st, rated: c.rated,
      problems: hide ? [] : c.problems.map((pid) => { const p = CODE_PROBLEMS.find((x) => x.id === pid); return { id: pid, title: p?.title, difficulty: p?.difficulty }; }),
      problemCount: c.problems.length,
      participants: c.participants.length,
      registered: !!viewer && c.participants.includes(viewer.id),
      createdBy: c.createdBy ? this.pub(c.createdBy) : undefined,
      invited: c.invited ? this.pub(c.invited) : undefined,
      canAccept: c.kind === 'duel' && !c.accepted && viewer?.id === c.invited,
    };
  }

  /* ------------------------------- classes -------------------------------- */
  isTeacher(userId: string, classId: string) { return this.data.classes.some((c) => c.id === classId && c.teacherId === userId); }
  isMember(userId: string, classId: string) { return this.data.classes.some((c) => c.id === classId && (c.teacherId === userId || c.students.includes(userId))); }
  classStudents(classId: string) { return [...(this.data.classes.find((c) => c.id === classId)?.students ?? [])]; }
  className(classId: string) { return this.data.classes.find((c) => c.id === classId)?.name ?? null; }
  teacherClasses(userId: string) { return this.data.classes.filter((c) => c.teacherId === userId).map((c) => ({ id: c.id, name: c.name })); }

  private classView(c: ClassRoom, viewer: StoredUser) {
    const teacher = viewer.id === c.teacherId || this.opts.isAdmin(viewer);
    const doneBy = (userId: string) => {
      const s = this.practice.summaryOf(userId);
      const solved = new Set(s.solvedIds), lec = new Set([...s.lectureIds, ...s.quizIds]), ex = new Set(s.exerciseIds);
      return c.assignments.map((a) => (a.kind === 'problem' ? solved.has(a.refId) : a.kind === 'lecture' ? lec.has(a.refId) : ex.has(a.refId)));
    };
    return {
      id: c.id, name: c.name, description: c.description, teacher: this.pub(c.teacherId), isTeacher: teacher,
      code: teacher ? c.code : undefined, studentCount: c.students.length, assignments: c.assignments,
      myDone: doneBy(viewer.id),
      students: teacher
        ? c.students.map((sid) => { const s = this.practice.summaryOf(sid); return { ...this.pub(sid), done: doneBy(sid), points: s.points, streak: s.streak }; })
        : undefined,
    };
  }

  /* -------------------------------- routes -------------------------------- */
  /** Code-contest ratings of every rated user, best first. */
  codeRatingRows(): Array<{ userId: string; rating: number; contests: number }> {
    for (const c of this.data.contests) this.applyRating(c);
    return Object.entries(this.data.ratings).filter(([, r]) => r.contests > 0).map(([userId, r]) => ({ userId, rating: r.rating, contests: r.contests })).sort((a, b) => b.rating - a.rating);
  }

  register(app: Express) {
    const json = express.json({ limit: '128kb' });
    const need = (req: Request, res: Response): StoredUser | null => {
      const u = this.userOf(req);
      if (!u) { res.status(401).json({ error: 'unauthorized' }); return null; }
      if (this.opts.isBlocked(u.id)) { res.status(403).json({ error: 'blocked' }); return null; }
      return u;
    };

    /* forum */
    const postSummary = (p: Post) => ({ id: p.id, title: p.title, subject: p.subject, at: p.at, author: this.pub(p.userId), score: score(p.votes), answers: p.answers.length, solved: p.answers.some((a) => a.accepted), views: p.views, excerpt: p.body.slice(0, 180) });
    app.get('/api/forum', (req, res) => {
      const q = String(req.query.q ?? '').toLowerCase().trim();
      const subject = String(req.query.subject ?? '');
      const sort = String(req.query.sort ?? 'new');
      let list = this.data.posts.filter((p) => (!subject || p.subject === subject) && (!q || (p.title + ' ' + p.body).toLowerCase().includes(q)));
      if (sort === 'top') list = [...list].sort((a, b) => score(b.votes) - score(a.votes));
      else if (sort === 'unanswered') list = list.filter((p) => p.answers.length === 0);
      else list = [...list].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
      res.json({ posts: list.slice(0, 100).map(postSummary), total: list.length });
    });
    app.get('/api/forum/:id', (req, res) => {
      const p = this.data.posts.find((x) => x.id === req.params.id);
      if (!p) return void res.status(404).json({ error: 'not_found' });
      p.views++; this.save();
      const viewer = this.userOf(req);
      const ans = [...p.answers].sort((a, b) => Number(!!b.accepted) - Number(!!a.accepted) || score(b.votes) - score(a.votes) || Date.parse(a.at) - Date.parse(b.at));
      res.json({
        post: { ...postSummary(p), body: p.body, myVote: viewer ? p.votes[viewer.id] ?? 0 : 0, mine: viewer?.id === p.userId },
        answers: ans.map((a) => ({ id: a.id, body: a.body, at: a.at, author: this.pub(a.userId), score: score(a.votes), accepted: !!a.accepted, myVote: viewer ? a.votes[viewer.id] ?? 0 : 0, mine: viewer?.id === a.userId })),
        canModerate: !!viewer && this.opts.isAdmin(viewer),
      });
    });
    app.post('/api/forum', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const title = clean(req.body?.title, 160), body = clean(req.body?.body, 8000);
      const subject = SUBJECTS.includes(req.body?.subject) ? req.body.subject : 'other';
      if (title.length < 8 || body.length < 10) return void res.status(400).json({ error: 'too_short' });
      if (this.tooFast(`post:${u.id}`, 30_000)) return void res.status(429).json({ error: 'too_fast' });
      const p: Post = { id: id(), userId: u.id, title, body, subject, at: new Date().toISOString(), votes: {}, answers: [], views: 0 };
      this.data.posts.push(p); this.save();
      res.json({ id: p.id });
    });
    app.post('/api/forum/:id/answers', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const p = this.data.posts.find((x) => x.id === req.params.id);
      if (!p) return void res.status(404).json({ error: 'not_found' });
      const body = clean(req.body?.body, 8000);
      if (body.length < 2) return void res.status(400).json({ error: 'too_short' });
      if (this.tooFast(`ans:${u.id}`, 8000)) return void res.status(429).json({ error: 'too_fast' });
      p.answers.push({ id: id(), userId: u.id, body, at: new Date().toISOString(), votes: {} });
      if (p.userId !== u.id) this.notify(p.userId, 'answer', `${u.profile.displayName || u.username} đã trả lời: “${p.title}”`, `#forum/${p.id}`);
      this.save(); res.json({ ok: true });
    });
    app.post('/api/forum/:id/vote', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const p = this.data.posts.find((x) => x.id === req.params.id);
      if (!p) return void res.status(404).json({ error: 'not_found' });
      const target = req.body?.answerId ? p.answers.find((a) => a.id === req.body.answerId) : p;
      if (!target) return void res.status(404).json({ error: 'not_found' });
      if (target.userId === u.id) return void res.status(400).json({ error: 'own' });
      const v = req.body?.value === 1 ? 1 : req.body?.value === -1 ? -1 : 0;
      if (v === 0 || target.votes[u.id] === v) delete target.votes[u.id]; else target.votes[u.id] = v;
      this.save(); res.json({ score: score(target.votes), myVote: target.votes[u.id] ?? 0 });
    });
    app.post('/api/forum/:id/accept', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const p = this.data.posts.find((x) => x.id === req.params.id);
      if (!p || (p.userId !== u.id && !this.opts.isAdmin(u))) return void res.status(403).json({ error: 'forbidden' });
      for (const a of p.answers) {
        const was = !!a.accepted;
        a.accepted = a.id === req.body?.answerId ? !a.accepted : false;
        if (a.accepted && !was && a.userId !== u.id) this.notify(a.userId, 'accepted', `Câu trả lời của bạn được chọn là hay nhất: “${p.title}”`, `#forum/${p.id}`);
      }
      this.save(); res.json({ ok: true });
    });
    app.delete('/api/forum/:id', (req, res) => {
      const u = need(req, res); if (!u) return;
      const p = this.data.posts.find((x) => x.id === req.params.id);
      if (!p) return void res.status(404).json({ error: 'not_found' });
      const answerId = String(req.query.answer ?? '');
      if (answerId) {
        const a = p.answers.find((x) => x.id === answerId);
        if (!a || (a.userId !== u.id && !this.opts.isAdmin(u))) return void res.status(403).json({ error: 'forbidden' });
        p.answers = p.answers.filter((x) => x.id !== answerId);
      } else {
        if (p.userId !== u.id && !this.opts.isAdmin(u)) return void res.status(403).json({ error: 'forbidden' });
        this.data.posts = this.data.posts.filter((x) => x.id !== p.id);
      }
      this.save(); res.json({ ok: true });
    });

    /* classes */
    app.get('/api/classes', (req, res) => {
      const u = need(req, res); if (!u) return;
      const mine = this.data.classes.filter((c) => c.teacherId === u.id || c.students.includes(u.id));
      res.json({ classes: mine.map((c) => ({ id: c.id, name: c.name, teacher: this.pub(c.teacherId), isTeacher: c.teacherId === u.id, studentCount: c.students.length, assignments: c.assignments.length })) });
    });
    app.get('/api/classes/:id', (req, res) => {
      const u = need(req, res); if (!u) return;
      const c = this.data.classes.find((x) => x.id === req.params.id);
      if (!c || (c.teacherId !== u.id && !c.students.includes(u.id) && !this.opts.isAdmin(u))) return void res.status(404).json({ error: 'not_found' });
      res.json({ class: this.classView(c, u) });
    });
    app.post('/api/classes', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const name = clean(req.body?.name, 80);
      if (name.length < 2) return void res.status(400).json({ error: 'too_short' });
      if (this.data.classes.filter((c) => c.teacherId === u.id).length >= 20) return void res.status(400).json({ error: 'limit' });
      let code = '';
      do code = crypto.randomBytes(4).toString('base64url').replace(/[-_]/g, 'X').slice(0, 6).toUpperCase(); while (this.data.classes.some((c) => c.code === code));
      const c: ClassRoom = { id: id(), name, description: clean(req.body?.description, 500), teacherId: u.id, code, students: [], assignments: [], at: new Date().toISOString() };
      this.data.classes.push(c); this.save();
      res.json({ id: c.id });
    });
    app.post('/api/classes/join', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const code = clean(req.body?.code, 12).toUpperCase();
      const c = this.data.classes.find((x) => x.code === code);
      if (!c) return void res.status(404).json({ error: 'bad_code' });
      if (c.teacherId !== u.id && !c.students.includes(u.id)) {
        if (c.students.length >= 200) return void res.status(400).json({ error: 'full' });
        c.students.push(u.id);
        this.notify(c.teacherId, 'class', `${u.profile.displayName || u.username} đã vào lớp ${c.name}`, `#classes/${c.id}`);
        this.save();
      }
      res.json({ id: c.id });
    });
    app.post('/api/classes/:id/assignments', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const c = this.data.classes.find((x) => x.id === req.params.id);
      if (!c || (c.teacherId !== u.id && !this.opts.isAdmin(u))) return void res.status(403).json({ error: 'forbidden' });
      const kind = ['problem', 'lecture', 'exercise'].includes(req.body?.kind) ? req.body.kind : null;
      const refId = clean(req.body?.refId, 120);
      if (!kind || !refId || (kind === 'problem' && !this.practice.hasProblem(refId)) || (kind === 'lecture' && !LECTURE_IDS.has(refId))) return void res.status(400).json({ error: 'bad_ref' });
      const a: Assignment = { id: id(), kind, refId, title: clean(req.body?.title, 160) || refId, due: typeof req.body?.due === 'string' && !Number.isNaN(Date.parse(req.body.due)) ? req.body.due : undefined, at: new Date().toISOString() };
      c.assignments.push(a);
      for (const sid of c.students) this.notify(sid, 'assignment', `Lớp ${c.name}: bài mới “${a.title}”`, `#classes/${c.id}`);
      this.save(); res.json({ ok: true });
    });
    app.delete('/api/classes/:id', (req, res) => {
      const u = need(req, res); if (!u) return;
      const c = this.data.classes.find((x) => x.id === req.params.id);
      if (!c) return void res.status(404).json({ error: 'not_found' });
      const aid = String(req.query.assignment ?? ''), sid = String(req.query.student ?? '');
      const teacher = c.teacherId === u.id || this.opts.isAdmin(u);
      if (aid && teacher) c.assignments = c.assignments.filter((a) => a.id !== aid);
      else if (sid && teacher) { const su = this.store.findByIdentifier(sid); c.students = c.students.filter((x) => x !== su?.id); }
      else if (!aid && !sid && teacher) this.data.classes = this.data.classes.filter((x) => x.id !== c.id);
      else if (!aid && !sid) c.students = c.students.filter((x) => x !== u.id); // a student leaves
      else return void res.status(403).json({ error: 'forbidden' });
      this.save(); res.json({ ok: true });
    });

    /* olympiad archive: virtual contests with a personal timer */
    const setView = (setId: string, viewer: { id: string } | null) => {
      const set = OLYMPIAD_SETS.find((x) => x.id === setId)!;
      const starts = this.data.virtual?.[set.id] ?? {};
      const mine = viewer ? starts[viewer.id] : undefined;
      const st = mine ? Date.parse(mine) : 0;
      const status = !mine ? 'none' : Date.now() < st + set.durationMin * 60_000 ? 'running' : 'ended';
      return {
        id: set.id, exam: set.exam, year: set.year, title: set.title, durationMin: set.durationMin, participants: Object.keys(starts).length,
        problems: set.problems.map((pid) => { const p = CODE_PROBLEMS.find((x) => x.id === pid); return { id: pid, title: p?.title, difficulty: p?.difficulty, source: p?.source }; }),
        my: mine ? { start: mine, status } : null,
      };
    };
    app.get('/api/archive', (req, res) => {
      const viewer = this.userOf(req);
      res.json({ sets: OLYMPIAD_SETS.map((s) => setView(s.id, viewer)) });
    });
    app.get('/api/archive/:id', (req, res) => {
      const set = OLYMPIAD_SETS.find((x) => x.id === req.params.id);
      if (!set) return void res.status(404).json({ error: 'not_found' });
      const viewer = this.userOf(req);
      const starts = this.data.virtual?.[set.id] ?? {};
      const rows: Array<ReturnType<typeof standings>[number] & { finished: boolean }> = [];
      for (const [uid, at] of Object.entries(starts)) {
        const from = Date.parse(at), to = from + set.durationMin * 60_000;
        const fake: Contest = { id: set.id, title: '', kind: 'official', start: at, durationMin: set.durationMin, problems: set.problems, rated: false, participants: [uid] };
        const subs = this.practice.submissionsBetween(set.problems, from, Math.min(Date.now() + 1, to)).filter((x) => x.userId === uid);
        const r = standings(fake, subs)[0] ?? { userId: uid, solved: 0, penalty: 0, cells: {}, rank: 0 };
        rows.push({ ...r, finished: Date.now() >= to });
      }
      rows.sort((a, b) => b.solved - a.solved || a.penalty - b.penalty);
      let rank = 0;
      const table = rows.map((r, i) => { if (i === 0 || r.solved !== rows[i - 1].solved || r.penalty !== rows[i - 1].penalty) rank = i + 1; return { ...this.pub(r.userId), rank, solved: r.solved, penalty: r.penalty, cells: r.cells, finished: r.finished, start: starts[r.userId] }; });
      res.json({ set: setView(set.id, viewer), now: new Date().toISOString(), standings: table });
    });
    app.post('/api/archive/:id/start', (req, res) => {
      const u = need(req, res); if (!u) return;
      const set = OLYMPIAD_SETS.find((x) => x.id === req.params.id);
      if (!set) return void res.status(404).json({ error: 'not_found' });
      const map = ((this.data.virtual ??= {})[set.id] ??= {});
      const cur = map[u.id];
      if (cur && Date.now() < Date.parse(cur) + set.durationMin * 60_000) return void res.status(400).json({ error: 'already_running' });
      map[u.id] = new Date().toISOString();
      this.save(); res.json({ ok: true, start: map[u.id] });
    });

    /* contests */
    app.get('/api/contests', (req, res) => {
      this.ensureWeekly();
      const viewer = this.userOf(req);
      for (const c of this.data.contests) this.applyRating(c);
      const visible = this.data.contests.filter((c) => c.kind !== 'duel' || (viewer && (c.createdBy === viewer.id || c.invited === viewer.id)) || this.status(c) === 'ended');
      const sorted = [...visible].sort((a, b) => Date.parse(b.start) - Date.parse(a.start)).slice(0, 60);
      const top = Object.entries(this.data.ratings).sort((a, b) => b[1].rating - a[1].rating).slice(0, 20).map(([uid, r]) => ({ ...this.pub(uid), rating: r.rating, contests: r.contests }));
      res.json({ contests: sorted.map((c) => this.contestView(c, viewer)), ratings: top, myRating: viewer ? this.data.ratings[viewer.id] ?? null : null, problems: CODE_PROBLEMS.map((p) => ({ id: p.id, title: p.title, difficulty: p.difficulty })) });
    });
    app.get('/api/contests/:id', (req, res) => {
      const c = this.data.contests.find((x) => x.id === req.params.id);
      if (!c) return void res.status(404).json({ error: 'not_found' });
      this.applyRating(c);
      const viewer = this.userOf(req);
      const st = this.status(c);
      const start = Date.parse(c.start);
      const table = st === 'running' || st === 'ended' ? standings(c, this.practice.submissionsBetween(c.problems, start, Math.min(Date.now() + 1, start + c.durationMin * 60_000))) : [];
      res.json({ contest: this.contestView(c, viewer), now: new Date().toISOString(), standings: table.map((r) => ({ ...this.pub(r.userId), rank: r.rank, solved: r.solved, penalty: r.penalty, cells: r.cells })) });
    });
    app.post('/api/contests/:id/register', (req, res) => {
      const u = need(req, res); if (!u) return;
      const c = this.data.contests.find((x) => x.id === req.params.id);
      if (!c || c.kind === 'duel' || this.status(c) === 'ended') return void res.status(400).json({ error: 'closed' });
      if (!c.participants.includes(u.id)) c.participants.push(u.id);
      this.save(); res.json({ ok: true });
    });
    app.post('/api/contests', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const b = req.body ?? {};
      if (b.kind === 'duel') {
        const opp = this.store.findByIdentifier(clean(b.opponent, 80));
        if (!opp || opp.id === u.id) return void res.status(400).json({ error: 'bad_opponent' });
        if (this.tooFast(`duel:${u.id}`, 20_000)) return void res.status(429).json({ error: 'too_fast' });
        const n = Math.min(4, Math.max(1, Number(b.count) || 3));
        const pool = CODE_PROBLEMS.filter((p) => b.difficulty === 'any' || !b.difficulty || p.difficulty === b.difficulty).map((p) => p.id);
        const problems = [...(pool.length >= n ? pool : CODE_PROBLEMS.map((p) => p.id))].sort(() => Math.random() - 0.5).slice(0, n);
        const c: Contest = { id: `duel-${id()}`, title: `${u.username} vs ${opp.username}`, kind: 'duel', start: new Date(Date.now() + 365 * 86400_000).toISOString(), durationMin: Math.min(120, Math.max(10, Number(b.durationMin) || 30)), problems, createdBy: u.id, invited: opp.id, accepted: false, rated: false, participants: [u.id, opp.id] };
        this.data.contests.push(c);
        this.notify(opp.id, 'duel', `${u.profile.displayName || u.username} thách đấu bạn 1–1 (${n} bài, ${c.durationMin} phút)`, `#contests/${c.id}`);
        this.save(); return void res.json({ id: c.id });
      }
      if (!this.opts.isAdmin(u)) return void res.status(403).json({ error: 'forbidden' });
      const problems = (Array.isArray(b.problems) ? b.problems : []).filter((p: unknown) => typeof p === 'string' && this.practice.hasProblem(p)).slice(0, 10);
      const start = Date.parse(b.start);
      if (!problems.length || Number.isNaN(start)) return void res.status(400).json({ error: 'bad_input' });
      const c: Contest = { id: `c-${id()}`, title: clean(b.title, 120) || 'Principia Contest', kind: 'official', start: new Date(start).toISOString(), durationMin: Math.min(600, Math.max(15, Number(b.durationMin) || 120)), problems, createdBy: u.id, rated: b.rated !== false, participants: [] };
      this.data.contests.push(c); this.save(); res.json({ id: c.id });
    });
    app.post('/api/contests/:id/accept', (req, res) => {
      const u = need(req, res); if (!u) return;
      const c = this.data.contests.find((x) => x.id === req.params.id);
      if (!c || c.kind !== 'duel' || c.invited !== u.id || c.accepted) return void res.status(400).json({ error: 'bad_request' });
      c.accepted = true;
      c.start = new Date(Date.now() + 60_000).toISOString();
      if (c.createdBy) this.notify(c.createdBy, 'duel', `${u.profile.displayName || u.username} đã nhận lời thách đấu. Bắt đầu sau 1 phút!`, `#contests/${c.id}`);
      this.save(); res.json({ ok: true });
    });
    app.delete('/api/contests/:id', (req, res) => {
      const u = need(req, res); if (!u) return;
      const c = this.data.contests.find((x) => x.id === req.params.id);
      if (!c || !(this.opts.isAdmin(u) || (c.kind === 'duel' && (c.createdBy === u.id || c.invited === u.id) && !c.accepted))) return void res.status(403).json({ error: 'forbidden' });
      this.data.contests = this.data.contests.filter((x) => x.id !== c.id);
      this.save(); res.json({ ok: true });
    });

    app.get('/api/rating/:username', (req, res) => {
      const u = this.store.findByUsername(String(req.params.username));
      if (!u) return void res.status(404).json({ error: 'not_found' });
      for (const c of this.data.contests) this.applyRating(c);
      const r = this.data.ratings[u.id];
      const titles = new Map(this.data.contests.map((c) => [c.id, c.title]));
      res.json({ rating: r?.rating ?? null, contests: r?.contests ?? 0, history: (r?.history ?? []).map((h) => ({ ...h, title: titles.get(h.contestId) ?? h.contestId })) });
    });

    /* notifications + nav summary */
    app.get('/api/notifications', (req, res) => {
      const u = need(req, res); if (!u) return;
      const list = this.data.notifications[u.id] ?? [];
      const s = this.practice.summaryOf(u.id);
      res.json({ notifications: list.slice(0, 40), unread: list.filter((n) => !n.read).length, summary: { points: s.points, streak: s.streak, rating: this.data.ratings[u.id]?.rating ?? null } });
    });
    app.post('/api/notifications/read', (req, res) => {
      const u = need(req, res); if (!u) return;
      for (const n of this.data.notifications[u.id] ?? []) n.read = true;
      this.save(); res.json({ ok: true });
    });
  }
}
