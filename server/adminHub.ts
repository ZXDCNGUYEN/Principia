/**
 * Admin hub: site-wide activity log, visitor tracking, request metrics,
 * blocking, maintenance mode and the /api/admin/* endpoints.
 *
 * Owner admins are identified by the SHA-256 of their e-mail address
 * (OWNER_EMAIL_HASHES, plus ADMIN_EMAILS from the environment) so the plain
 * addresses never appear in the public repository. Owners can grant the admin
 * role to other accounts from the dashboard.
 *
 * Optional ADMIN_ACCOUNTS="email:password,email:password" creates those owner
 * accounts at start-up when they are missing (useful on hosts whose disk is
 * wiped on every deploy).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Express, NextFunction, Request, Response } from 'express';
import {
  AccountStore,
  generateRecoveryCode,
  hashSecret,
  normalizeRecoveryCode,
  readJson,
  writeJsonAtomic,
  type StoredUser,
} from './accountStore.ts';

/** sha256(lowercase e-mail) of the site owners. */
const OWNER_EMAIL_HASHES = new Set([
  '10d8fc7b1acc851e1c736134ea887a582594677d760895c5e030eaa575287e13',
  'af3e1a9afea222733d4798830e5376fde3ac11904c0c83739e264769765fd2ad',
]);

export type Severity = 'info' | 'warn' | 'critical';

export interface ActivityEvent {
  id: string;
  ts: string;
  type: string;
  severity: Severity;
  visitorId: string;
  ip: string;
  userId: string | null;
  username: string | null;
  method: string;
  path: string;
  status: number;
  ms: number;
  detail: string;
}

export interface VisitorRecord {
  id: string;
  firstSeen: string;
  lastSeen: string;
  ip: string;
  userAgent: string;
  userId: string | null;
  username: string | null;
  pageViews: number;
  requests: number;
  lastPage: string;
}

interface AdminState {
  admins: string[]; // user ids granted the admin role by an owner
  blockedUsers: Record<string, { at: string; by: string; reason: string }>;
  blockedVisitors: Record<string, { at: string; by: string; reason: string }>;
  blockedIps: Record<string, { at: string; by: string; reason: string }>;
  settings: { maintenance: boolean; notice: string; noticeLevel: 'info' | 'warn' };
  audit: Array<{ ts: string; by: string; action: string; target: string; detail: string }>;
  feedback: FeedbackEntry[];
}

export interface FeedbackEntry {
  id: string;
  ts: string;
  category: 'bug' | 'idea' | 'content' | 'other';
  message: string;
  page: string;
  contact: string;
  userId: string | null;
  username: string | null;
  visitorId: string;
  ip: string;
  status: 'new' | 'done';
}

const MAX_EVENTS = 5000;
const MAX_VISITORS = 3000;
const MAX_AUDIT = 300;
const MINUTES = 24 * 60;

const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
const now = () => new Date().toISOString();

function bearer(req: Request): string {
  const h = req.headers.authorization ?? '';
  return h.startsWith('Bearer ') ? h.slice(7).trim() : '';
}

function readCookie(req: Request, name: string): string {
  const raw = req.headers.cookie ?? '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return '';
}

function clientIp(req: Request): string {
  return (req.ip || req.socket.remoteAddress || '').replace(/^::ffff:/, '');
}

/** Which named activity a finished API request represents. */
function classify(req: Request, status: number): { type: string; severity: Severity; detail: string } | null {
  const p = req.path;
  const body = (req.body ?? {}) as Record<string, unknown>;
  const ok = status < 400;
  const sev: Severity = status >= 500 ? 'critical' : status >= 400 ? 'warn' : 'info';
  const s = (v: unknown, n = 60) => (typeof v === 'string' ? v.slice(0, n) : '');
  switch (p) {
    case '/api/auth/login':
      return ok
        ? { type: 'login', severity: 'info', detail: s(body.identifier) }
        : { type: 'login_failed', severity: status === 429 ? 'critical' : 'warn', detail: `${s(body.identifier)} (${status})` };
    case '/api/auth/register':
      return { type: ok ? 'register' : 'register_failed', severity: ok ? 'info' : 'warn', detail: s(body.username) };
    case '/api/auth/google':
      return { type: ok ? 'login_google' : 'login_failed', severity: ok ? 'info' : 'warn', detail: '' };
    case '/api/auth/recover':
      return { type: ok ? 'account_recovered' : 'recover_failed', severity: 'warn', detail: s(body.identifier) };
    case '/api/auth/logout':
      return { type: 'logout', severity: 'info', detail: '' };
    case '/api/account/password':
      return { type: ok ? 'password_changed' : 'password_change_failed', severity: 'warn', detail: '' };
    case '/api/account/logout-all':
      return { type: 'logout_all', severity: 'info', detail: '' };
    case '/api/account/profile':
      return ok ? { type: 'profile_updated', severity: 'info', detail: '' } : null;
    case '/api/account':
      return req.method === 'DELETE' ? { type: 'account_deleted', severity: 'warn', detail: '' } : null;
    case '/api/account/data':
      return req.method === 'PUT' ? { type: 'data_sync', severity: sev, detail: '' } : null;
    case '/api/tutor/step':
      return {
        type: ok ? 'ai_tutor' : 'ai_error',
        severity: sev,
        detail: [s(body.subject, 12), s(body.intent, 20), ok ? '' : `HTTP ${status}`].filter(Boolean).join(' · '),
      };
    case '/api/tutor/generate-problem':
      return { type: ok ? 'ai_generate' : 'ai_error', severity: sev, detail: [s(body.subject, 12), ok ? '' : `HTTP ${status}`].filter(Boolean).join(' · ') };
    case '/api/ai/ask':
      return { type: ok ? 'ai_ask' : 'ai_error', severity: sev, detail: [s(body.lectureId, 40), ok ? '' : `HTTP ${status}`].filter(Boolean).join(' · ') };
    case '/api/exercise/generate':
      return { type: ok ? 'ai_exercise' : 'ai_error', severity: sev, detail: [s(body.subject, 12), s(body.grade, 6), ok ? '' : `HTTP ${status}`].filter(Boolean).join(' · ') };
    case '/api/exercise/grade':
      return { type: ok ? 'ai_grade' : 'ai_error', severity: sev, detail: [s(body.exerciseId, 40), ok ? '' : `HTTP ${status}`].filter(Boolean).join(' · ') };
    case '/api/ai/roadmap':
      return { type: ok ? 'ai_roadmap' : 'ai_error', severity: sev, detail: ok ? '' : `HTTP ${status}` };
    case '/api/practice/submit':
      return { type: 'code_run', severity: sev, detail: [s(body.problemId, 30), s(body.language, 12)].filter(Boolean).join(' · ') };
    case '/api/compiler/run':
      return { type: 'code_run', severity: sev, detail: [s(body.language, 12), Array.isArray(body.testCases) ? `${body.testCases.length} test` : ''].filter(Boolean).join(' · ') };
    default:
      if (status >= 500) return { type: 'server_error', severity: 'critical', detail: `${req.method} ${p}` };
      if (status === 403 || status === 503) return { type: status === 403 ? 'blocked_request' : 'maintenance_block', severity: 'warn', detail: `${req.method} ${p}` };
      return null;
  }
}

export class AdminHub {
  private events: ActivityEvent[];
  private visitors = new Map<string, VisitorRecord>();
  private state: AdminState;
  private minute = { start: 0, buckets: [] as Array<{ t: number; req: number; err: number; ai: number; aiErr: number; views: number; logins: number }> };
  private durations: number[] = [];
  private readonly startedAt = Date.now();
  private lastFeedback = new Map<string, number>();
  private readonly eventsFile: string;
  private readonly visitorsFile: string;
  private readonly stateFile: string;
  private readonly ownerHashes: Set<string>;
  private dirty = false;
  private readonly dir: string;
  private readonly store: AccountStore;

  constructor(dir: string, store: AccountStore, extraAdminEmails = '') {
    this.dir = dir;
    this.store = store;
    fs.mkdirSync(dir, { recursive: true });
    this.eventsFile = path.join(dir, 'admin-events.json');
    this.visitorsFile = path.join(dir, 'admin-visitors.json');
    this.stateFile = path.join(dir, 'admin-state.json');
    this.events = readJson<ActivityEvent[]>(this.eventsFile, []).slice(-MAX_EVENTS);
    for (const v of readJson<VisitorRecord[]>(this.visitorsFile, [])) this.visitors.set(v.id, v);
    this.state = {
      admins: [],
      blockedUsers: {},
      blockedVisitors: {},
      blockedIps: {},
      settings: { maintenance: false, notice: '', noticeLevel: 'info' },
      audit: [],
      feedback: [],
      ...readJson<Partial<AdminState>>(this.stateFile, {}),
    };
    this.ownerHashes = new Set(OWNER_EMAIL_HASHES);
    for (const e of extraAdminEmails.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)) this.ownerHashes.add(sha256(e));
    const timer = setInterval(() => this.flush(), 5000);
    timer.unref();
  }

  /* ----------------------------- persistence ----------------------------- */

  private flush(force = false) {
    if (!this.dirty && !force) return;
    this.dirty = false;
    try {
      writeJsonAtomic(this.eventsFile, this.events);
      writeJsonAtomic(this.visitorsFile, [...this.visitors.values()]);
    } catch (err) {
      console.error('[admin] flush failed', err);
    }
  }

  private saveState() {
    try {
      writeJsonAtomic(this.stateFile, this.state);
    } catch (err) {
      console.error('[admin] state save failed', err);
    }
  }

  /* ------------------------------- roles ------------------------------- */

  isOwner(user: StoredUser | null | undefined): boolean {
    if (!user) return false;
    return [user.emailLower, user.googleEmail?.toLowerCase()].some((e) => !!e && this.ownerHashes.has(sha256(e)));
  }

  isAdmin(user: StoredUser | null | undefined): boolean {
    return !!user && (this.isOwner(user) || this.state.admins.includes(user.id));
  }

  /** Extra fields merged into every PublicUser sent to the client. */
  userFlags(user: StoredUser): { isAdmin: boolean; isOwner: boolean } {
    return { isAdmin: this.isAdmin(user), isOwner: this.isOwner(user) };
  }

  isUserBlocked(userId: string): boolean {
    return !!this.state.blockedUsers[userId];
  }

  /** Creates owner accounts listed in ADMIN_ACCOUNTS ("email:password,..."). */
  async provisionOwners(spec: string | undefined) {
    if (!spec) return;
    for (const pair of spec.split(',')) {
      const idx = pair.indexOf(':');
      if (idx < 0) continue;
      const email = pair.slice(0, idx).trim();
      const password = pair.slice(idx + 1).trim();
      if (!email || password.length < 8) {
        console.warn('[admin] ADMIN_ACCOUNTS entry skipped (password must have at least 8 characters)');
        continue;
      }
      this.ownerHashes.add(sha256(email.toLowerCase()));
      if (this.store.findByEmail(email)) continue;
      const base = email.split('@')[0].replace(/[^A-Za-z0-9._]/g, '').replace(/[._]{2,}/g, '.').slice(0, 16) || 'admin';
      const username = this.store.suggestUsername(base.length >= 3 ? base : `${base}adm`);
      const [passwordHash, recoveryHash] = await Promise.all([hashSecret(password), hashSecret(normalizeRecoveryCode(generateRecoveryCode()))]);
      this.store.createUser({ username, email, passwordHash, recoveryHash, displayName: 'Quản trị viên', language: 'vi' });
      console.log(`[admin] created owner account @${username}`);
    }
  }

  /* ------------------------------- tracking ------------------------------- */

  private bucket(t = Date.now()) {
    const m = Math.floor(t / 60000);
    const b = this.minute.buckets;
    const last = b[b.length - 1];
    if (last && last.t === m) return last;
    const nb = { t: m, req: 0, err: 0, ai: 0, aiErr: 0, views: 0, logins: 0 };
    b.push(nb);
    while (b.length && b[0].t < m - MINUTES) b.shift();
    return nb;
  }

  private touchVisitor(req: Request, visitorId: string, user: StoredUser | null, page?: string) {
    const t = now();
    let v = this.visitors.get(visitorId);
    if (!v) {
      v = { id: visitorId, firstSeen: t, lastSeen: t, ip: '', userAgent: '', userId: null, username: null, pageViews: 0, requests: 0, lastPage: '' };
      this.visitors.set(visitorId, v);
      if (this.visitors.size > MAX_VISITORS) {
        const oldest = [...this.visitors.values()].sort((a, b) => a.lastSeen.localeCompare(b.lastSeen))[0];
        this.visitors.delete(oldest.id);
      }
    }
    v.lastSeen = t;
    v.ip = clientIp(req);
    v.userAgent = String(req.headers['user-agent'] ?? '').slice(0, 200);
    if (user) {
      v.userId = user.id;
      v.username = user.username;
    }
    v.requests++;
    if (page !== undefined) {
      v.pageViews++;
      v.lastPage = page;
    }
    this.dirty = true;
    return v;
  }

  record(e: Omit<ActivityEvent, 'id' | 'ts'>) {
    this.events.push({ id: crypto.randomBytes(6).toString('base64url'), ts: now(), ...e });
    if (this.events.length > MAX_EVENTS) this.events.splice(0, this.events.length - MAX_EVENTS);
    this.dirty = true;
  }

  private audit(by: StoredUser, action: string, target: string, detail = '') {
    this.state.audit.unshift({ ts: now(), by: by.username, action, target, detail });
    this.state.audit = this.state.audit.slice(0, MAX_AUDIT);
    this.saveState();
  }

  /** Express middleware: visitor cookie, blocking, maintenance mode and request logging. */
  middleware() {
    return (req: Request, res: Response, next: NextFunction) => {
      if (!req.path.startsWith('/api/')) return next();
      const started = process.hrtime.bigint();
      let visitorId = readCookie(req, 'pcp_vid');
      if (!/^[A-Za-z0-9_-]{16,32}$/.test(visitorId)) {
        visitorId = crypto.randomBytes(12).toString('base64url');
        const secure = req.secure || req.headers['x-forwarded-proto'] === 'https';
        res.setHeader('Set-Cookie', `pcp_vid=${visitorId}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`);
      }
      const resolved = this.store.resolveToken(bearer(req));
      const user = resolved?.user ?? null;
      const admin = this.isAdmin(user);
      res.locals.adminVisitorId = visitorId;
      res.locals.adminUser = user;

      res.on('finish', () => {
        const ms = Number(process.hrtime.bigint() - started) / 1e6;
        const b = this.bucket();
        b.req++;
        if (res.statusCode >= 500) b.err++;
        this.durations.push(ms);
        if (this.durations.length > 2000) this.durations.shift();
        if (req.path === '/api/track' || req.path.startsWith('/api/admin') || req.path === '/api/site/status') {
          if (req.path !== '/api/track') this.touchVisitor(req, visitorId, user);
          return;
        }
        const c = classify(req, res.statusCode);
        this.touchVisitor(req, visitorId, user);
        if (!c) return;
        if (c.type.startsWith('ai_')) {
          b.ai++;
          if (c.type === 'ai_error') b.aiErr++;
        }
        let who = user;
        if (!who && (c.type === 'login' || c.type === 'register') && res.statusCode < 400) {
          const body = (req.body ?? {}) as Record<string, unknown>;
          const id = typeof body.identifier === 'string' ? body.identifier : typeof body.username === 'string' ? body.username : '';
          who = id ? this.store.findByIdentifier(id) ?? null : null;
          if (who) {
            b.logins++;
            const v = this.visitors.get(visitorId);
            if (v) { v.userId = who.id; v.username = who.username; }
          }
        }
        this.record({
          type: c.type,
          severity: c.severity,
          visitorId,
          ip: clientIp(req),
          userId: who?.id ?? null,
          username: who?.username ?? null,
          method: req.method,
          path: req.path,
          status: res.statusCode,
          ms: Math.round(ms),
          detail: c.detail,
        });
      });

      if (!admin) {
        const ip = clientIp(req);
        if (this.state.blockedVisitors[visitorId] || this.state.blockedIps[ip] || (user && this.state.blockedUsers[user.id])) {
          if (req.path !== '/api/site/status') {
            res.status(403).json({ error: 'blocked' });
            return;
          }
        }
        const writes = req.method !== 'GET' && !['/api/auth/login', '/api/auth/logout', '/api/track', '/api/auth/google', '/api/feedback'].includes(req.path);
        if (this.state.settings.maintenance && writes) {
          res.setHeader('Retry-After', '60');
          res.status(503).json({ error: 'maintenance' });
          return;
        }
      }
      next();
    };
  }

  /* ------------------------------- reports ------------------------------- */

  private since(ms: number) {
    const cut = new Date(Date.now() - ms).toISOString();
    return this.events.filter((e) => e.ts >= cut);
  }

  private alerts() {
    const out: Array<{ level: Severity; code: string; count?: number; detail?: string }> = [];
    const last15 = this.since(15 * 60_000);
    const errors = last15.filter((e) => e.type === 'server_error' || (e.status >= 500 && e.type !== 'ai_error'));
    if (errors.length) out.push({ level: 'critical', code: 'server_errors', count: errors.length });
    const hour = this.since(60 * 60_000);
    const ai = hour.filter((e) => e.type.startsWith('ai_'));
    const aiErr = ai.filter((e) => e.type === 'ai_error');
    if (aiErr.length >= 3 && aiErr.length / Math.max(1, ai.length) > 0.3) out.push({ level: 'critical', code: 'ai_errors', count: aiErr.length });
    const failsByIp = new Map<string, number>();
    for (const e of last15) if (e.type === 'login_failed') failsByIp.set(e.ip, (failsByIp.get(e.ip) ?? 0) + 1);
    for (const [ip, n] of failsByIp) if (n >= 8) out.push({ level: 'warn', code: 'brute_force', count: n, detail: ip });
    const heavy = new Map<string, number>();
    for (const e of hour) if (e.type.startsWith('ai_')) heavy.set(e.username ?? e.visitorId, (heavy.get(e.username ?? e.visitorId) ?? 0) + 1);
    for (const [who, n] of heavy) if (n >= 60) out.push({ level: 'warn', code: 'heavy_ai', count: n, detail: who });
    const mem = process.memoryUsage().rss / 1024 / 1024;
    if (mem > 450) out.push({ level: 'warn', code: 'memory', count: Math.round(mem) });
    if (this.state.settings.maintenance) out.push({ level: 'warn', code: 'maintenance_on' });
    return out;
  }

  overview() {
    const day = this.since(24 * 3600_000);
    const t = Date.now();
    const sorted = [...this.durations].sort((a, b) => a - b);
    const p95 = sorted.length ? sorted[Math.floor(sorted.length * 0.95)] : 0;
    const visitors = [...this.visitors.values()];
    const online = visitors.filter((v) => t - Date.parse(v.lastSeen) < 5 * 60_000).length;
    const visitors24 = visitors.filter((v) => t - Date.parse(v.lastSeen) < 24 * 3600_000).length;
    // hourly series, oldest first
    const hours: Array<{ hour: string; requests: number; errors: number; ai: number; views: number }> = [];
    const nowMin = Math.floor(t / 60000);
    for (let h = 23; h >= 0; h--) {
      const from = nowMin - (h + 1) * 60, to = nowMin - h * 60;
      const bs = this.minute.buckets.filter((b) => b.t > from && b.t <= to);
      hours.push({
        hour: new Date(to * 60000).toISOString(),
        requests: bs.reduce((a, b) => a + b.req, 0),
        errors: bs.reduce((a, b) => a + b.err, 0),
        ai: bs.reduce((a, b) => a + b.ai, 0),
        views: bs.reduce((a, b) => a + b.views, 0),
      });
    }
    const count = (type: string | ((e: ActivityEvent) => boolean)) => day.filter(typeof type === 'string' ? (e) => e.type === type : type).length;
    const pages = new Map<string, number>();
    for (const e of day) if (e.type === 'page_view') pages.set(e.detail, (pages.get(e.detail) ?? 0) + 1);
    const users = this.store.listUsers();
    return {
      kpis: {
        online,
        visitors24,
        pageViews24: count('page_view'),
        usersTotal: users.length,
        newUsers24: users.filter((u) => t - Date.parse(u.createdAt) < 24 * 3600_000).length,
        logins24: count((e) => e.type === 'login' || e.type === 'login_google'),
        loginFailed24: count('login_failed'),
        aiCalls24: count((e) => e.type.startsWith('ai_') && e.type !== 'ai_error'),
        aiErrors24: count('ai_error'),
        codeRuns24: count('code_run'),
        serverErrors24: count((e) => e.severity === 'critical'),
        p95ms: Math.round(p95),
        feedbackNew: this.state.feedback.filter((f) => f.status === 'new').length,
        blocked: Object.keys(this.state.blockedUsers).length + Object.keys(this.state.blockedVisitors).length + Object.keys(this.state.blockedIps).length,
      },
      hours,
      topPages: [...pages.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([page, views]) => ({ page, views })),
      alerts: this.alerts(),
      recentImportant: [...day].reverse().filter((e) => e.severity !== 'info').slice(0, 12),
      system: {
        uptimeSeconds: Math.round((t - this.startedAt) / 1000),
        memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
        node: process.version,
        platform: `${os.platform()} ${os.arch()}`,
        loadAvg: os.loadavg().map((x) => Math.round(x * 100) / 100),
        dataDir: this.dir,
        eventsStored: this.events.length,
        visitorsStored: this.visitors.size,
      },
      settings: this.state.settings,
    };
  }

  /* ------------------------------- routes ------------------------------- */

  /** AI usage for the last 14 days: per day, per feature, top users and recent errors. */
  aiStats() {
    const since = Date.now() - 14 * 86400_000;
    const vnDay = (ts: string) => new Date(Date.parse(ts) + 7 * 3600_000).toISOString().slice(0, 10);
    const days = new Map<string, { day: string; calls: number; errors: number }>();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() + 7 * 3600_000 - i * 86400_000).toISOString().slice(0, 10);
      days.set(d, { day: d, calls: 0, errors: 0 });
    }
    const byKind: Record<string, number> = {};
    const users = new Map<string, { username: string; calls: number }>();
    const errors: ActivityEvent[] = [];
    let total = 0;
    let totalErr = 0;
    for (const e of this.events) {
      if (!e.type.startsWith('ai_') || Date.parse(e.ts) < since) continue;
      const d = days.get(vnDay(e.ts));
      if (e.type === 'ai_error') {
        totalErr++;
        if (d) d.errors++;
        errors.push(e);
        continue;
      }
      total++;
      if (d) d.calls++;
      byKind[e.type] = (byKind[e.type] ?? 0) + 1;
      const key = e.userId ?? `guest:${e.visitorId}`;
      const u = users.get(key) ?? { username: e.username ?? 'guest', calls: 0 };
      u.calls++;
      users.set(key, u);
    }
    return {
      total,
      errors: totalErr,
      days: [...days.values()],
      byKind,
      topUsers: [...users.values()].sort((a, b) => b.calls - a.calls).slice(0, 15),
      recentErrors: errors.slice(-20).reverse(),
    };
  }

  register(app: Express) {
    const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
      const user = this.store.resolveToken(bearer(req))?.user;
      if (!user) return void res.status(401).json({ error: 'unauthorized' });
      if (!this.isAdmin(user)) return void res.status(403).json({ error: 'forbidden' });
      res.locals.admin = user;
      next();
    };
    const me = (res: Response) => res.locals.admin as StoredUser;

    app.get('/api/site/status', (_req, res) => {
      const { maintenance, notice, noticeLevel } = this.state.settings;
      res.json({ maintenance, notice, noticeLevel });
    });

    app.post('/api/track', (req, res) => {
      const page = typeof req.body?.page === 'string' ? req.body.page.slice(0, 80) : '';
      if (!page) return void res.status(400).json({ error: 'bad_request' });
      const visitorId = String(res.locals.adminVisitorId ?? '');
      const user = (res.locals.adminUser as StoredUser | null) ?? null;
      this.touchVisitor(req, visitorId, user, page);
      this.bucket().views++;
      this.record({ type: 'page_view', severity: 'info', visitorId, ip: clientIp(req), userId: user?.id ?? null, username: user?.username ?? null, method: 'GET', path: '/', status: 200, ms: 0, detail: page });
      res.status(204).end();
    });

    app.post('/api/feedback', (req, res) => {
      const b = req.body ?? {};
      const message = typeof b.message === 'string' ? b.message.trim().slice(0, 2000) : '';
      if (message.length < 3) return void res.status(400).json({ error: 'bad_request' });
      const visitorId = String(res.locals.adminVisitorId ?? '');
      const last = this.lastFeedback.get(visitorId) ?? 0;
      if (Date.now() - last < 30_000) return void res.status(429).json({ error: 'rate_limited', retryAfter: 30 });
      this.lastFeedback.set(visitorId, Date.now());
      const user = (res.locals.adminUser as StoredUser | null) ?? null;
      const category = ['bug', 'idea', 'content', 'other'].includes(b.category) ? b.category : 'other';
      this.state.feedback.unshift({
        id: crypto.randomBytes(6).toString('base64url'),
        ts: now(),
        category,
        message,
        page: typeof b.page === 'string' ? b.page.slice(0, 80) : '',
        contact: typeof b.contact === 'string' ? b.contact.slice(0, 120) : '',
        userId: user?.id ?? null,
        username: user?.username ?? null,
        visitorId,
        ip: clientIp(req),
        status: 'new',
      });
      this.state.feedback = this.state.feedback.slice(0, 500);
      this.saveState();
      this.record({ type: 'feedback', severity: category === 'bug' ? 'warn' : 'info', visitorId, ip: clientIp(req), userId: user?.id ?? null, username: user?.username ?? null, method: 'POST', path: '/api/feedback', status: 201, ms: 0, detail: `${category}: ${message.slice(0, 80)}` });
      res.status(201).json({ ok: true });
    });

    app.get('/api/admin/feedback', requireAdmin, (_req, res) => res.json({ feedback: this.state.feedback }));

    app.post('/api/admin/feedback/:id', requireAdmin, (req, res) => {
      const f = this.state.feedback.find((x) => x.id === req.params.id);
      if (!f) return void res.status(404).json({ error: 'not_found' });
      if (req.body?.delete) this.state.feedback = this.state.feedback.filter((x) => x.id !== f.id);
      else f.status = req.body?.status === 'done' ? 'done' : 'new';
      this.saveState();
      res.json({ ok: true });
    });

    app.get('/api/admin/overview', requireAdmin, (_req, res) => res.json(this.overview()));

    app.get('/api/admin/ai-stats', requireAdmin, (_req, res) => res.json(this.aiStats()));

    app.get('/api/admin/events', requireAdmin, (req, res) => {
      const q = String(req.query.q ?? '').toLowerCase().slice(0, 80);
      const type = String(req.query.type ?? '');
      const severity = String(req.query.severity ?? '');
      const userId = String(req.query.userId ?? '');
      const visitorId = String(req.query.visitorId ?? '');
      const limit = Math.min(500, Math.max(1, Number(req.query.limit) || 200));
      const out: ActivityEvent[] = [];
      for (let i = this.events.length - 1; i >= 0 && out.length < limit; i--) {
        const e = this.events[i];
        if (type && (type === 'ai' ? !e.type.startsWith('ai_') : type === 'auth' ? !/login|register|logout|password|recover|account_/.test(e.type) : e.type !== type)) continue;
        if (severity && e.severity !== severity) continue;
        if (userId && e.userId !== userId) continue;
        if (visitorId && e.visitorId !== visitorId) continue;
        if (q && !`${e.username ?? ''} ${e.ip} ${e.detail} ${e.path} ${e.type}`.toLowerCase().includes(q)) continue;
        out.push(e);
      }
      res.json({ events: out, total: this.events.length });
    });

    app.get('/api/admin/users', requireAdmin, (_req, res) => {
      const t = Date.now();
      const stats = new Map<string, { ai: number; runs: number; views: number; last: string }>();
      for (const e of this.events) {
        if (!e.userId) continue;
        const s = stats.get(e.userId) ?? { ai: 0, runs: 0, views: 0, last: '' };
        if (e.type.startsWith('ai_')) s.ai++;
        if (e.type === 'code_run') s.runs++;
        if (e.type === 'page_view') s.views++;
        if (e.ts > s.last) s.last = e.ts;
        stats.set(e.userId, s);
      }
      const users = this.store.listUsers().map((u) => {
        const s = stats.get(u.id);
        const lastSeen = [s?.last, this.store.lastSeenOf(u.id)].filter(Boolean).sort().pop() ?? null;
        return {
          id: u.id,
          username: u.username,
          displayName: u.profile.displayName,
          email: u.email,
          googleEmail: u.googleEmail,
          createdAt: u.createdAt,
          lastSeen,
          online: !!lastSeen && t - Date.parse(lastSeen) < 5 * 60_000,
          sessions: this.store.countSessions(u.id),
          isOwner: this.isOwner(u),
          isAdmin: this.isAdmin(u),
          blocked: this.state.blockedUsers[u.id] ?? null,
          aiCalls: s?.ai ?? 0,
          codeRuns: s?.runs ?? 0,
          pageViews: s?.views ?? 0,
        };
      });
      users.sort((a, b) => (b.lastSeen ?? '').localeCompare(a.lastSeen ?? ''));
      res.json({ users });
    });

    const targetUser = (req: Request, res: Response): StoredUser | null => {
      const u = this.store.findById(String(req.params.id));
      if (!u) {
        res.status(404).json({ error: 'not_found' });
        return null;
      }
      if (this.isOwner(u) && !this.isOwner(me(res))) {
        res.status(403).json({ error: 'owner_protected' });
        return null;
      }
      if (u.id === me(res).id) {
        res.status(400).json({ error: 'self' });
        return null;
      }
      return u;
    };

    app.post('/api/admin/users/:id/block', requireAdmin, (req, res) => {
      const u = targetUser(req, res);
      if (!u) return;
      if (this.isOwner(u)) return void res.status(403).json({ error: 'owner_protected' });
      const blocked = !!req.body?.blocked;
      const reason = typeof req.body?.reason === 'string' ? req.body.reason.slice(0, 200) : '';
      if (blocked) {
        this.state.blockedUsers[u.id] = { at: now(), by: me(res).username, reason };
        this.store.revokeAllForUser(u.id);
      } else delete this.state.blockedUsers[u.id];
      this.audit(me(res), blocked ? 'block_user' : 'unblock_user', `@${u.username}`, reason);
      res.json({ ok: true });
    });

    app.post('/api/admin/users/:id/logout', requireAdmin, (req, res) => {
      const u = targetUser(req, res);
      if (!u) return;
      const n = this.store.revokeAllForUser(u.id);
      this.audit(me(res), 'force_logout', `@${u.username}`, `${n} session`);
      res.json({ ok: true, revoked: n });
    });

    app.post('/api/admin/users/:id/role', requireAdmin, (req, res) => {
      if (!this.isOwner(me(res))) return void res.status(403).json({ error: 'owner_only' });
      const u = targetUser(req, res);
      if (!u) return;
      const admin = !!req.body?.admin;
      this.state.admins = this.state.admins.filter((id) => id !== u.id);
      if (admin) this.state.admins.push(u.id);
      this.audit(me(res), admin ? 'grant_admin' : 'revoke_admin', `@${u.username}`);
      res.json({ ok: true });
    });

    app.delete('/api/admin/users/:id', requireAdmin, (req, res) => {
      const u = targetUser(req, res);
      if (!u) return;
      if (this.isOwner(u)) return void res.status(403).json({ error: 'owner_protected' });
      this.store.deleteUser(u.id);
      this.state.admins = this.state.admins.filter((id) => id !== u.id);
      delete this.state.blockedUsers[u.id];
      this.audit(me(res), 'delete_user', `@${u.username}`);
      res.json({ ok: true });
    });

    app.get('/api/admin/visitors', requireAdmin, (_req, res) => {
      const t = Date.now();
      const list = [...this.visitors.values()]
        .sort((a, b) => b.lastSeen.localeCompare(a.lastSeen))
        .slice(0, 300)
        .map((v) => ({
          ...v,
          online: t - Date.parse(v.lastSeen) < 5 * 60_000,
          blocked: this.state.blockedVisitors[v.id] ?? null,
          ipBlocked: this.state.blockedIps[v.ip] ?? null,
        }));
      res.json({ visitors: list });
    });

    app.post('/api/admin/visitors/:id/block', requireAdmin, (req, res) => {
      const v = this.visitors.get(String(req.params.id));
      if (!v) return void res.status(404).json({ error: 'not_found' });
      if (v.userId && this.isOwner(this.store.findById(v.userId))) return void res.status(403).json({ error: 'owner_protected' });
      const blocked = !!req.body?.blocked;
      const byIp = !!req.body?.ip;
      const reason = typeof req.body?.reason === 'string' ? req.body.reason.slice(0, 200) : '';
      const entry = { at: now(), by: me(res).username, reason };
      if (byIp) {
        if (blocked) this.state.blockedIps[v.ip] = entry;
        else delete this.state.blockedIps[v.ip];
      } else if (blocked) this.state.blockedVisitors[v.id] = entry;
      else delete this.state.blockedVisitors[v.id];
      this.audit(me(res), `${blocked ? 'block' : 'unblock'}_${byIp ? 'ip' : 'visitor'}`, byIp ? v.ip : v.id, reason);
      res.json({ ok: true });
    });

    app.get('/api/admin/settings', requireAdmin, (_req, res) => {
      res.json({
        settings: this.state.settings,
        audit: this.state.audit,
        blockedIps: this.state.blockedIps,
      });
    });

    app.post('/api/admin/settings', requireAdmin, (req, res) => {
      const b = req.body ?? {};
      const before = { ...this.state.settings };
      if (typeof b.maintenance === 'boolean') this.state.settings.maintenance = b.maintenance;
      if (typeof b.notice === 'string') this.state.settings.notice = b.notice.slice(0, 300);
      if (b.noticeLevel === 'info' || b.noticeLevel === 'warn') this.state.settings.noticeLevel = b.noticeLevel;
      if (before.maintenance !== this.state.settings.maintenance) this.audit(me(res), this.state.settings.maintenance ? 'maintenance_on' : 'maintenance_off', 'site');
      if (before.notice !== this.state.settings.notice) this.audit(me(res), 'notice_changed', 'site', this.state.settings.notice);
      res.json({ settings: this.state.settings });
    });

    app.post('/api/admin/ips/unblock', requireAdmin, (req, res) => {
      const ip = typeof req.body?.ip === 'string' ? req.body.ip : '';
      delete this.state.blockedIps[ip];
      this.audit(me(res), 'unblock_ip', ip);
      res.json({ ok: true });
    });
  }
}
