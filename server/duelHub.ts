/**
 * Live 1v1 maths/physics/chemistry duels: both players get the same questions, first to solve
 * them all wins. Clients poll GET /api/duels/:id. Running duels live in memory; finished ones
 * are kept in DATA_DIR/duels.json for the win counter and the recent list.
 */
import crypto from 'node:crypto';
import path from 'node:path';
import type { Express, Request, Response } from 'express';
import { readJson, writeJsonAtomic, type AccountStore, type StoredUser } from './accountStore.ts';
import { extractNumbers, gradeNumeric, type Exercise } from './exerciseHub.ts';
import { checkAnswer, makeQuestion, Rng, TEMPLATES } from './skills/questions.ts';
import { SKILLS } from '../src/data/skillGraph.ts';

type Subject = 'math' | 'physics' | 'chemistry';
type Item = { skill: string; variant: number; seed: number } | { ref: string };
interface Player { solved: Record<number, number>; tries: number; lockUntil: number; quit?: boolean }
interface Duel {
  id: string; code: string; open: boolean; subject: Subject; grade: number; minutes: number; createdAt: number;
  /** Player ids; "bot" is the computer. */
  players: string[]; state: Record<string, Player>; items: Item[]; start: number; bot?: number[];
}
interface Finished { id: string; subject: Subject; grade: number; players: string[]; solved: number[]; total: number; winner: string | null; ms: number; at: string }

export const BOT = 'bot';
const LOCK_MS = 6000;
const COUNTDOWN_MS = 5000;
const WAIT_MS = 10 * 60_000;
const COUNT = 5;

/** Winner of a duel: more solved, then the earlier last solve. null = draw. */
export function winnerOf(players: string[], solved: Array<Record<number, number>>): string | null {
  const [a, b] = solved.map((s) => ({ n: Object.keys(s).length, t: Math.max(0, ...Object.values(s)) }));
  if (a.n !== b.n) return a.n > b.n ? players[0] : players[1];
  if (!a.n || a.t === b.t) return null;
  return a.t < b.t ? players[0] : players[1];
}

export class DuelHub {
  private file: string;
  private finished: Finished[];
  private live = new Map<string, Duel>();
  private store: AccountStore;
  private opts: { isBlocked: (id: string) => boolean; exercises: () => Exercise[]; notify: (u: string, kind: string, text: string, link: string) => void; touchDay: (u: string) => void };

  constructor(dataDir: string, store: AccountStore, opts: DuelHub['opts']) {
    this.file = path.join(dataDir, 'duels.json');
    this.finished = readJson<Finished[]>(this.file, []);
    this.store = store;
    this.opts = opts;
  }
  forget(userId: string) {
    const n = this.finished.length;
    this.finished = this.finished.filter((f) => !f.players.includes(userId));
    if (this.finished.length !== n) writeJsonAtomic(this.file, this.finished);
  }

  private pick(subject: Subject, grade: number): Item[] {
    const r = new Rng(crypto.randomInt(2 ** 31));
    const shuffle = <T,>(x: T[]) => { for (let i = x.length - 1; i > 0; i--) { const j = r.int(0, i); [x[i], x[j]] = [x[j], x[i]]; } return x; };
    if (subject === 'math') {
      const near = SKILLS.filter((s) => s.grade <= grade && s.grade >= grade - 2);
      return shuffle(near).slice(0, COUNT).sort((a, b) => a.grade - b.grade).map((s) => ({ skill: s.id, variant: r.int(0, TEMPLATES[s.id].length - 1), seed: r.int(0, 2 ** 31 - 1) }));
    }
    const all = this.opts.exercises().filter((e) => e.subject === subject && e.track === 'pt' && e.numeric?.length);
    let pool = all.filter((e) => e.grade === grade);
    if (new Set(pool.map((e) => e.title)).size < COUNT) pool = all.filter((e) => Math.abs((e.grade ?? grade) - grade) <= 1);
    if (new Set(pool.map((e) => e.title)).size < COUNT) pool = all;
    const seen = new Set<string>();
    return shuffle([...pool]).filter((e) => !seen.has(e.title) && seen.add(e.title)).slice(0, COUNT).sort((a, b) => 0).map((e) => ({ ref: e.id }));
  }
  private itemView(it: Item) {
    if ('skill' in it) { const q = makeQuestion(it.skill, it.variant, it.seed); return { q: q.q, count: q.a.length }; }
    const e = this.opts.exercises().find((x) => x.id === it.ref);
    return { q: e?.statement ?? '', count: e?.numeric?.length ?? 1 };
  }
  private solutionOf(it: Item) {
    if ('skill' in it) { const q = makeQuestion(it.skill, it.variant, it.seed); return { answer: q.show, solution: q.s }; }
    const e = this.opts.exercises().find((x) => x.id === it.ref);
    return { answer: e?.answer ?? '', solution: e?.solution ?? '' };
  }
  private check(it: Item, typed: string): boolean {
    if ('skill' in it) return checkAnswer(makeQuestion(it.skill, it.variant, it.seed), extractNumbers(typed)).ok;
    const e = this.opts.exercises().find((x) => x.id === it.ref);
    // As many numbers as the answer has, so nobody wins by typing a list of guesses.
    return !!e?.numeric && extractNumbers(typed).length <= e.numeric.length && gradeNumeric(e.numeric, e.tol ?? 0.01, typed).finalAnswerCorrect;
  }

  private begin(d: Duel) {
    d.start = Date.now() + COUNTDOWN_MS;
    d.open = false;
  }
  private solvedOf(d: Duel, id: string, now = Date.now()): Record<number, number> {
    if (id !== BOT) return d.state[id]?.solved ?? {};
    return Object.fromEntries((d.bot ?? []).map((ms, i) => [i, ms] as const).filter(([, ms]) => d.start + ms <= now));
  }
  /** Moves a duel that has ended to the finished list. */
  private settle(d: Duel): Finished | null {
    const done = this.finished.find((f) => f.id === d.id);
    if (done) return done;
    if (d.players.length < 2 || !d.start) return null;
    const now = Date.now();
    const solved = d.players.map((p) => this.solvedOf(d, p, now));
    const quit = d.players.find((p) => d.state[p]?.quit);
    const full = solved.some((s) => Object.keys(s).length >= d.items.length);
    if (!full && !quit && now < d.start + d.minutes * 60_000) return null;
    const winner = quit ? d.players.find((p) => p !== quit)! : winnerOf(d.players, solved);
    const f: Finished = { id: d.id, subject: d.subject, grade: d.grade, players: d.players, solved: solved.map((s) => Object.keys(s).length), total: d.items.length, winner, ms: Math.min(now - d.start, d.minutes * 60_000), at: new Date(now).toISOString() };
    this.finished.push(f);
    if (this.finished.length > 5000) this.finished.splice(0, this.finished.length - 5000);
    writeJsonAtomic(this.file, this.finished);
    for (const p of d.players) if (p !== BOT) this.opts.touchDay(p);
    return f;
  }
  private who(id: string) {
    if (id === BOT) return { username: '', displayName: 'Cú máy', bot: true };
    const u = this.store.findById(id);
    return { username: u?.username ?? '—', displayName: u ? u.profile.displayName || u.username : '—', avatarColor: u?.profile.avatarColor ?? '', avatarDataUrl: u?.profile.avatarDataUrl ?? '' };
  }
  private view(d: Duel, me: string) {
    const now = Date.now();
    const f = this.settle(d);
    const started = d.start > 0 && now >= d.start;
    return {
      id: d.id, code: d.code, open: d.open, subject: d.subject, grade: d.grade, minutes: d.minutes, now, start: d.start || null, endsAt: d.start ? d.start + d.minutes * 60_000 : null, total: d.items.length,
      status: f ? 'ended' : !d.start ? 'waiting' : started ? 'running' : 'countdown',
      players: d.players.map((p) => ({ ...this.who(p), me: p === me, solved: Object.keys(this.solvedOf(d, p, now)).map(Number) })),
      questions: (started || f) && d.players.includes(me) ? d.items.map((it) => this.itemView(it)) : [],
      lockUntil: d.state[me]?.lockUntil ?? 0,
      result: f ? { won: f.winner === me, draw: !f.winner, winner: f.winner ? this.who(f.winner).displayName : null, ms: f.ms, key: d.players.includes(me) ? d.items.map((it) => this.solutionOf(it)) : [] } : null,
    };
  }

  register(app: Express) {
    const need = (req: Request, res: Response): StoredUser | null => {
      const local = (res.locals as { adminUser?: StoredUser | null }).adminUser;
      const h = req.headers.authorization ?? '';
      const u = local !== undefined ? local : this.store.resolveToken(h.startsWith('Bearer ') ? h.slice(7).trim() : '')?.user ?? null;
      if (!u) { res.status(401).json({ error: 'unauthorized' }); return null; }
      if (this.opts.isBlocked(u.id)) { res.status(403).json({ error: 'blocked' }); return null; }
      return u;
    };
    const sweep = () => {
      const now = Date.now();
      for (const [id, d] of this.live) {
        if (!d.start ? now - d.createdAt > WAIT_MS : now > d.start + d.minutes * 60_000 + WAIT_MS) { if (d.start) this.settle(d); this.live.delete(id); }
      }
    };
    const player = (): Player => ({ solved: {}, tries: 0, lockUntil: 0 });

    app.get('/api/duels', (req, res) => {
      const u = need(req, res); if (!u) return;
      sweep();
      const mine = this.finished.filter((f) => f.players.includes(u.id));
      const humans = mine.filter((f) => !f.players.includes(BOT));
      res.json({
        wins: humans.filter((f) => f.winner === u.id).length, losses: humans.filter((f) => f.winner && f.winner !== u.id).length, draws: humans.filter((f) => !f.winner).length,
        recent: mine.slice(-10).reverse().map((f) => ({ id: f.id, subject: f.subject, grade: f.grade, at: f.at, won: f.winner === u.id, draw: !f.winner, solved: f.solved[f.players.indexOf(u.id)], theirs: f.solved[f.players[0] === u.id ? 1 : 0], total: f.total, rival: this.who(f.players.find((p) => p !== u.id) ?? BOT) })),
        waiting: [...this.live.values()].filter((d) => d.open && d.players.length === 1 && d.players[0] !== u.id).map((d) => ({ id: d.id, subject: d.subject, grade: d.grade, minutes: d.minutes, by: this.who(d.players[0]) })),
        current: [...this.live.values()].find((d) => d.players.includes(u.id) && !this.settle(d))?.id ?? null,
      });
    });
    app.post('/api/duels', (req, res) => {
      const u = need(req, res); if (!u) return;
      sweep();
      const b = (req.body ?? {}) as Record<string, unknown>;
      const subject = (['math', 'physics', 'chemistry'] as const).find((s) => s === b.subject) ?? 'math';
      const grade = Math.min(12, Math.max(subject === 'math' ? 6 : 8, Number(b.grade) || 10));
      const mode = b.mode === 'bot' ? 'bot' : b.mode === 'friend' ? 'friend' : 'open';
      for (const [id, d] of this.live) if (d.players.includes(u.id)) { if (!d.start) this.live.delete(id); else if (!this.settle(d)) return void res.status(400).json({ error: 'duel_running', id }); }
      if (mode === 'open') {
        const match = [...this.live.values()].find((d) => d.open && d.players.length === 1 && d.subject === subject && d.grade === grade);
        if (match) { match.players.push(u.id); match.state[u.id] = player(); this.begin(match); return void res.json({ id: match.id }); }
      }
      const items = this.pick(subject, grade);
      if (items.length < 3) return void res.status(400).json({ error: 'empty_bank' });
      const d: Duel = { id: crypto.randomBytes(8).toString('base64url'), code: Array.from(crypto.randomBytes(5), (x) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 32]).join(''), open: mode === 'open', subject, grade, minutes: 8, createdAt: Date.now(), players: [u.id], state: { [u.id]: player() }, items, start: 0 };
      if (mode === 'bot') {
        // The computer solves one question every 35 to 75 seconds.
        let t = 0;
        d.bot = items.map(() => (t += crypto.randomInt(35_000, 75_000)));
        d.players.push(BOT);
        this.begin(d);
      }
      this.live.set(d.id, d);
      const rival = mode === 'friend' && typeof b.opponent === 'string' && b.opponent.trim() ? this.store.findByIdentifier(b.opponent.trim()) : null;
      if (mode === 'friend' && typeof b.opponent === 'string' && b.opponent.trim()) {
        if (!rival || rival.id === u.id) { this.live.delete(d.id); return void res.status(400).json({ error: 'bad_opponent' }); }
        this.opts.notify(rival.id, 'duel', `${u.profile.displayName || u.username} rủ bạn đấu 1v1. Vào ngay, phòng chờ 10 phút.`, `#duel/${d.id}`);
      }
      res.json({ id: d.id });
    });
    app.post('/api/duels/join', (req, res) => {
      const u = need(req, res); if (!u) return;
      sweep();
      const code = String(req.body?.code ?? '').trim().toUpperCase();
      const d = [...this.live.values()].find((x) => x.code === code || x.id === req.body?.id);
      if (!d) return void res.status(404).json({ error: 'duel_gone' });
      if (!d.players.includes(u.id)) {
        if (d.players.length >= 2) return void res.status(400).json({ error: 'duel_full' });
        d.players.push(u.id); d.state[u.id] = player();
        this.begin(d);
      }
      res.json({ id: d.id });
    });
    app.get('/api/duels/:id', (req, res) => {
      const u = need(req, res); if (!u) return;
      const d = this.live.get(req.params.id);
      if (!d) return void res.status(404).json({ error: 'duel_gone' });
      res.json({ duel: this.view(d, u.id) });
    });
    app.post('/api/duels/:id/answer', (req, res) => {
      const u = need(req, res); if (!u) return;
      const d = this.live.get(req.params.id);
      const me = d?.state[u.id];
      if (!d || !me) return void res.status(404).json({ error: 'duel_gone' });
      const now = Date.now();
      const i = Number(req.body?.index);
      if (!d.start || now < d.start || this.settle(d)) return void res.status(400).json({ error: 'closed' });
      if (!d.items[i] || i in me.solved) return void res.status(400).json({ error: 'bad_input' });
      if (now < me.lockUntil) return void res.status(429).json({ error: 'too_fast' });
      const typed = typeof req.body?.answer === 'string' ? req.body.answer.slice(0, 200) : '';
      if (!extractNumbers(typed).length) return void res.status(400).json({ error: 'no_number' });
      me.tries++;
      const ok = this.check(d.items[i], typed);
      if (ok) me.solved[i] = now - d.start; else me.lockUntil = now + LOCK_MS;
      res.json({ ok, duel: this.view(d, u.id) });
    });
    app.post('/api/duels/:id/leave', (req, res) => {
      const u = need(req, res); if (!u) return;
      const d = this.live.get(req.params.id);
      if (d?.state[u.id]) { if (!d.start) this.live.delete(d.id); else if (!this.settle(d)) { d.state[u.id].quit = true; this.settle(d); } }
      res.json({ ok: true });
    });
  }
}
