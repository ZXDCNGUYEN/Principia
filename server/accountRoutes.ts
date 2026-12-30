/**
 * Account & profile REST endpoints.
 *
 *   GET    /api/auth/config               -> { googleClientId }
 *   GET    /api/auth/username-available   -> { available, valid }
 *   POST   /api/auth/register             -> { token, user, recoveryCode }
 *   POST   /api/auth/login                -> { token, user }
 *   POST   /api/auth/google               -> { token, user, isNew }
 *   POST   /api/auth/recover              -> { token, user, recoveryCode }
 *   POST   /api/auth/logout
 *   GET    /api/auth/me                   -> { user }
 *   PATCH  /api/account/profile           -> { user }
 *   POST   /api/account/password
 *   POST   /api/account/recovery-code     -> { recoveryCode }
 *   POST   /api/account/logout-all
 *   DELETE /api/account
 *   GET    /api/account/data              -> { history, progress, updatedAt }
 *   PUT    /api/account/data              -> { updatedAt }
 *
 * Errors are returned as { error: <code> } where code is a stable string the
 * client translates (e.g. "invalid_credentials", "rate_limited").
 */
import { normalizeWorkspace } from '../src/utils/chatWorkspace.ts';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import {
  AccountStore,
  AttemptLimiter,
  generateRecoveryCode,
  hashSecret,
  isValidDisplayName,
  isValidEmail,
  isValidPassword,
  isValidUsername,
  normalizeRecoveryCode,
  toPublicUser,
  verifySecret,
  type Gender,
  type StoredUser,
  type UiLanguage,
  type UserPreferences,
  type UserProfile,
} from './accountStore.ts';

interface AuthedLocals {
  user: StoredUser;
  tokenHash: string;
}

function fail(res: Response, status: number, error: string, extra: Record<string, unknown> = {}) {
  res.status(status).json({ error, ...extra });
}

function bearerToken(req: Request): string {
  const header = req.headers.authorization ?? '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : '';
}

function str(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

const LANGS: UiLanguage[] = ['en', 'vi', 'zh'];
const GENDERS: Gender[] = ['', 'male', 'female', 'other', 'prefer_not'];
const SUBJECTS: UserPreferences['defaultSubject'][] = ['calculus', 'physics', 'chemistry', 'it'];
const DAILY_GOALS = [3, 5, 10, 15, 20, 30];
const MAX_AVATAR_CHARS = 280_000; // ~200 KB image

function isSafeUrl(value: string): boolean {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export interface AccountRouteOptions {
  googleClientId?: string | null;
  /** Extra fields (e.g. admin flags) merged into every user object sent to clients. */
  decorateUser?: (user: StoredUser) => Record<string, unknown>;
  /** Accounts blocked by an admin cannot sign in or use their sessions. */
  isUserBlocked?: (userId: string) => boolean;
}

export function registerAccountRoutes(app: Express, store: AccountStore, options: AccountRouteOptions = {}) {
  const loginLimiter = new AttemptLimiter(5, 30_000);
  const recoverLimiter = new AttemptLimiter(5, 60_000);
  const registerLimiter = new AttemptLimiter(8, 10 * 60_000, 60 * 60_000);
  const googleClientId = options.googleClientId?.trim() || null;
  const pub = (user: StoredUser) => ({ ...toPublicUser(user), ...(options.decorateUser?.(user) ?? {}) });
  const blocked = (user: StoredUser | null | undefined) => !!user && !!options.isUserBlocked?.(user.id);

  const requireAuth = (req: Request, res: Response, next: NextFunction) => {
    const resolved = store.resolveToken(bearerToken(req));
    if (!resolved) {
      fail(res, 401, 'unauthorized');
      return;
    }
    if (blocked(resolved.user)) {
      fail(res, 403, 'blocked');
      return;
    }
    (res.locals as AuthedLocals).user = resolved.user;
    (res.locals as AuthedLocals).tokenHash = resolved.tokenHash;
    next();
  };

  const issueSession = (req: Request, user: StoredUser, remember: boolean) =>
    store.createSession(user.id, remember, String(req.headers['user-agent'] ?? ''));

  /* ------------------------------- config ------------------------------- */

  app.get('/api/auth/config', (_req, res) => {
    res.json({ googleClientId });
  });

  app.get('/api/auth/username-available', (req, res) => {
    const username = str(req.query.u, 40);
    const valid = isValidUsername(username);
    res.json({ valid, available: valid && !store.isUsernameTaken(username) });
  });

  /* ------------------------------ register ------------------------------ */

  app.post('/api/auth/register', async (req, res) => {
    const ipKey = `reg|${req.ip}`;
    const wait = registerLimiter.check(ipKey);
    if (wait > 0) return fail(res, 429, 'rate_limited', { retryAfter: Math.ceil(wait / 1000) });

    const body = req.body ?? {};
    const username = str(body.username, 40);
    const displayName = str(body.displayName, 80);
    const nickname = str(body.nickname, 30);
    const email = str(body.email, 254);
    const password = typeof body.password === 'string' ? body.password : '';
    const language = LANGS.includes(body.language) ? (body.language as UiLanguage) : '';

    if (!isValidDisplayName(displayName)) return fail(res, 400, 'invalid_display_name');
    if (!isValidUsername(username)) return fail(res, 400, 'invalid_username');
    if (email && !isValidEmail(email)) return fail(res, 400, 'invalid_email');
    if (!isValidPassword(password)) return fail(res, 400, 'invalid_password');
    if (store.isUsernameTaken(username)) return fail(res, 409, 'username_taken');
    if (email && store.isEmailTaken(email)) return fail(res, 409, 'email_taken');

    registerLimiter.fail(ipKey); // counts every registration from this IP
    const recoveryCode = generateRecoveryCode();
    const [passwordHash, recoveryHash] = await Promise.all([
      hashSecret(password),
      hashSecret(normalizeRecoveryCode(recoveryCode)),
    ]);

    // Re-check after async hashing to avoid a race between two identical requests.
    if (store.isUsernameTaken(username)) return fail(res, 409, 'username_taken');

    const user = store.createUser({
      username,
      email: email || null,
      passwordHash,
      recoveryHash,
      displayName,
      nickname,
      language,
    });
    const session = issueSession(req, user, true);
    res.status(201).json({ token: session.token, expiresAt: session.expiresAt, user: pub(user), recoveryCode });
  });

  /* -------------------------------- login ------------------------------- */

  app.post('/api/auth/login', async (req, res) => {
    const body = req.body ?? {};
    const identifier = str(body.identifier, 254);
    const password = typeof body.password === 'string' ? body.password : '';
    const remember = body.remember !== false;
    const key = `login|${req.ip}|${identifier.toLowerCase()}`;

    const wait = loginLimiter.check(key);
    if (wait > 0) return fail(res, 429, 'rate_limited', { retryAfter: Math.ceil(wait / 1000) });

    const user = identifier ? store.findByIdentifier(identifier) : undefined;
    // Always run a hash comparison so response time does not reveal whether the user exists.
    const ok = await verifySecret(
      password,
      user?.passwordHash ?? 'scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=='
    );
    if (!user || !ok) {
      loginLimiter.fail(key);
      return fail(res, 401, 'invalid_credentials');
    }
    loginLimiter.succeed(key);
    if (blocked(user)) return fail(res, 403, 'blocked');
    const session = issueSession(req, user, remember);
    res.json({ token: session.token, expiresAt: session.expiresAt, user: pub(user) });
  });

  /* ------------------------------- google ------------------------------- */

  app.post('/api/auth/google', async (req, res) => {
    if (!googleClientId) return fail(res, 400, 'google_disabled');
    const credential = str(req.body?.credential, 4096);
    if (!credential) return fail(res, 400, 'google_failed');

    try {
      const verify = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
      );
      if (!verify.ok) return fail(res, 401, 'google_failed');
      const info = (await verify.json()) as Record<string, string>;
      const issuerOk = info.iss === 'accounts.google.com' || info.iss === 'https://accounts.google.com';
      const notExpired = Number(info.exp) * 1000 > Date.now();
      if (info.aud !== googleClientId || !issuerOk || !notExpired || !info.sub) {
        return fail(res, 401, 'google_failed');
      }
      const email = info.email && info.email_verified === 'true' ? info.email : '';

      let user = store.findByGoogleSub(info.sub);
      let isNew = false;
      if (!user && email) {
        const byEmail = store.findByEmail(email);
        if (byEmail) {
          user = store.updateUser(byEmail.id, (u) => {
            u.googleSub = info.sub;
            u.googleEmail = email;
          });
        }
      }
      if (!user) {
        const seed = email ? email.split('@')[0] : info.name || 'learner';
        user = store.createUser({
          username: store.suggestUsername(seed),
          email: email && !store.isEmailTaken(email) ? email : null,
          passwordHash: null,
          recoveryHash: null,
          displayName: (info.name || seed).slice(0, 60),
          googleSub: info.sub,
          googleEmail: email || null,
        });
        isNew = true;
      }
      if (blocked(user)) return fail(res, 403, 'blocked');
      const session = issueSession(req, user!, true);
      res.json({ token: session.token, expiresAt: session.expiresAt, user: pub(user!), isNew });
    } catch (err) {
      console.error('[accounts] Google verification failed:', err);
      fail(res, 502, 'google_failed');
    }
  });

  /* --------------------------- password recovery ------------------------ */

  app.post('/api/auth/recover', async (req, res) => {
    const body = req.body ?? {};
    const username = str(body.username, 254);
    const code = normalizeRecoveryCode(str(body.recoveryCode, 64));
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    const key = `recover|${req.ip}|${username.toLowerCase()}`;

    const wait = recoverLimiter.check(key);
    if (wait > 0) return fail(res, 429, 'rate_limited', { retryAfter: Math.ceil(wait / 1000) });
    if (!isValidPassword(newPassword)) return fail(res, 400, 'invalid_password');

    const user = username ? store.findByIdentifier(username) : undefined;
    const ok = user ? await verifySecret(code, user.recoveryHash) : false;
    if (!user || !ok) {
      recoverLimiter.fail(key);
      return fail(res, 401, 'invalid_recovery');
    }
    recoverLimiter.succeed(key);
    if (blocked(user)) return fail(res, 403, 'blocked');

    const recoveryCode = generateRecoveryCode();
    const [passwordHash, recoveryHash] = await Promise.all([
      hashSecret(newPassword),
      hashSecret(normalizeRecoveryCode(recoveryCode)),
    ]);
    const updated = store.updateUser(user.id, (u) => {
      u.passwordHash = passwordHash;
      u.passwordChangedAt = new Date().toISOString();
      u.recoveryHash = recoveryHash;
    })!;
    store.revokeAllForUser(user.id); // log out everywhere after a reset
    const session = issueSession(req, updated, true);
    res.json({ token: session.token, expiresAt: session.expiresAt, user: pub(updated), recoveryCode });
  });

  /* ------------------------------ session ------------------------------- */

  app.post('/api/auth/logout', (req, res) => {
    const resolved = store.resolveToken(bearerToken(req));
    if (resolved) store.revokeTokenHash(resolved.tokenHash);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (_req, res) => {
    const { user } = res.locals as AuthedLocals;
    res.json({ user: pub(user), activeSessions: store.countSessions(user.id) });
  });

  /* ------------------------------ profile ------------------------------- */

  app.patch('/api/account/profile', requireAuth, (req, res) => {
    const { user } = res.locals as AuthedLocals;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const profilePatch = (body.profile ?? {}) as Record<string, unknown>;
    const prefPatch = (body.preferences ?? {}) as Record<string, unknown>;

    const nextProfile: Partial<UserProfile> = {};
    if ('displayName' in profilePatch) {
      const v = str(profilePatch.displayName, 80);
      if (!isValidDisplayName(v)) return fail(res, 400, 'invalid_display_name');
      nextProfile.displayName = v;
    }
    const textFields: Array<[keyof UserProfile, number]> = [
      ['nickname', 30],
      ['location', 80],
      ['bio', 500],
      ['school', 100],
      ['grade', 40],
      ['goals', 200],
      ['github', 60],
    ];
    for (const [field, max] of textFields) {
      if (field in profilePatch) (nextProfile as Record<string, string>)[field] = str(profilePatch[field], max);
    }
    for (const field of ['website', 'linkedin'] as const) {
      if (field in profilePatch) {
        const v = str(profilePatch[field], 200);
        if (!isSafeUrl(v)) return fail(res, 400, 'invalid_url', { field });
        nextProfile[field] = v;
      }
    }
    if ('gender' in profilePatch) {
      const v = profilePatch.gender as Gender;
      if (!GENDERS.includes(v)) return fail(res, 400, 'invalid_gender');
      nextProfile.gender = v;
    }
    if ('birthday' in profilePatch) {
      const v = str(profilePatch.birthday, 10);
      if (v && (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v)) || Date.parse(v) > Date.now())) {
        return fail(res, 400, 'invalid_birthday');
      }
      nextProfile.birthday = v;
    }
    if ('avatarDataUrl' in profilePatch) {
      const v = typeof profilePatch.avatarDataUrl === 'string' ? profilePatch.avatarDataUrl : '';
      if (v && (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v) || v.length > MAX_AVATAR_CHARS)) {
        return fail(res, 400, 'invalid_avatar');
      }
      nextProfile.avatarDataUrl = v;
    }

    const nextPrefs: Partial<UserPreferences> = {};
    if ('language' in prefPatch) {
      const v = prefPatch.language;
      nextPrefs.language = LANGS.includes(v as UiLanguage) ? (v as UiLanguage) : '';
    }
    if ('aiLanguage' in prefPatch) {
      const v = prefPatch.aiLanguage;
      nextPrefs.aiLanguage = LANGS.includes(v as UiLanguage) ? (v as UiLanguage) : 'auto';
    }
    if ('defaultSubject' in prefPatch && SUBJECTS.includes(prefPatch.defaultSubject as never)) {
      nextPrefs.defaultSubject = prefPatch.defaultSubject as UserPreferences['defaultSubject'];
    }
    if ('hintStyle' in prefPatch) {
      nextPrefs.hintStyle = prefPatch.hintStyle === 'scaffolding' ? 'scaffolding' : 'socratic';
    }
    if ('reasoningMode' in prefPatch) {
      nextPrefs.reasoningMode = prefPatch.reasoningMode === 'very_hard' ? 'very_hard' : 'standard';
    }
    if ('dailyGoal' in prefPatch && DAILY_GOALS.includes(Number(prefPatch.dailyGoal))) {
      nextPrefs.dailyGoal = Number(prefPatch.dailyGoal);
    }

    let nextUsername: string | undefined;
    if ('username' in body) {
      const v = str(body.username, 40);
      if (!isValidUsername(v)) return fail(res, 400, 'invalid_username');
      if (store.isUsernameTaken(v, user.id)) return fail(res, 409, 'username_taken');
      nextUsername = v;
    }
    let nextEmail: string | null | undefined;
    if ('email' in body) {
      const v = str(body.email, 254);
      if (v && !isValidEmail(v)) return fail(res, 400, 'invalid_email');
      if (v && store.isEmailTaken(v, user.id)) return fail(res, 409, 'email_taken');
      nextEmail = v || null;
    }

    const updated = store.updateUser(user.id, (u) => {
      u.profile = { ...u.profile, ...nextProfile };
      u.preferences = { ...u.preferences, ...nextPrefs };
      if (nextUsername !== undefined) u.username = nextUsername;
      if (nextEmail !== undefined) u.email = nextEmail;
    })!;
    res.json({ user: pub(updated) });
  });

  /* ------------------------------ password ------------------------------ */

  app.post('/api/account/password', requireAuth, async (req, res) => {
    const { user, tokenHash } = res.locals as AuthedLocals;
    const current = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const next = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const key = `pw|${user.id}`;

    const wait = loginLimiter.check(key);
    if (wait > 0) return fail(res, 429, 'rate_limited', { retryAfter: Math.ceil(wait / 1000) });
    if (user.passwordHash && !(await verifySecret(current, user.passwordHash))) {
      loginLimiter.fail(key);
      return fail(res, 401, 'wrong_password');
    }
    if (!isValidPassword(next)) return fail(res, 400, 'invalid_password');
    loginLimiter.succeed(key);

    const passwordHash = await hashSecret(next);
    const hadPassword = Boolean(user.passwordHash);
    let recoveryCode: string | undefined;
    let recoveryHash: string | undefined;
    if (!user.recoveryHash) {
      recoveryCode = generateRecoveryCode();
      recoveryHash = await hashSecret(normalizeRecoveryCode(recoveryCode));
    }
    const updated = store.updateUser(user.id, (u) => {
      u.passwordHash = passwordHash;
      u.passwordChangedAt = new Date().toISOString();
      if (recoveryHash) u.recoveryHash = recoveryHash;
    })!;
    if (hadPassword) store.revokeAllForUser(user.id, tokenHash); // sign out other devices
    res.json({ user: pub(updated), recoveryCode });
  });

  app.post('/api/account/recovery-code', requireAuth, async (req, res) => {
    const { user } = res.locals as AuthedLocals;
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const key = `pw|${user.id}`;
    const wait = loginLimiter.check(key);
    if (wait > 0) return fail(res, 429, 'rate_limited', { retryAfter: Math.ceil(wait / 1000) });
    if (!(await verifySecret(password, user.passwordHash))) {
      loginLimiter.fail(key);
      return fail(res, 401, 'wrong_password');
    }
    loginLimiter.succeed(key);
    const recoveryCode = generateRecoveryCode();
    const recoveryHash = await hashSecret(normalizeRecoveryCode(recoveryCode));
    store.updateUser(user.id, (u) => {
      u.recoveryHash = recoveryHash;
    });
    res.json({ recoveryCode });
  });

  app.post('/api/account/logout-all', requireAuth, (_req, res) => {
    const { user, tokenHash } = res.locals as AuthedLocals;
    const removed = store.revokeAllForUser(user.id, tokenHash);
    res.json({ ok: true, removed });
  });

  app.delete('/api/account', requireAuth, async (req, res) => {
    const { user } = res.locals as AuthedLocals;
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const confirmUsername = str(req.body?.confirmUsername, 40);
    if (confirmUsername.toLowerCase() !== user.usernameLower) return fail(res, 400, 'invalid_username');
    if (user.passwordHash && !(await verifySecret(password, user.passwordHash))) {
      return fail(res, 401, 'wrong_password');
    }
    store.deleteUser(user.id);
    res.json({ ok: true });
  });

  /* ----------------------------- study data ----------------------------- */

  app.get('/api/account/data', requireAuth, (_req, res) => {
    const { user } = res.locals as AuthedLocals;
    res.json(store.readUserData(user.id));
  });

  app.put('/api/account/data', express.json({ limit: '30mb' }), requireAuth, (req, res) => {
    const { user } = res.locals as AuthedLocals;
    const body = req.body ?? {};
    const history = Array.isArray(body.history) ? body.history.slice(0, 150) : null;
    const progress =
      body.progress && typeof body.progress === 'object' && !Array.isArray(body.progress) ? body.progress : null;
    if (!history || !progress) return fail(res, 400, 'invalid_payload');
    const updatedAt = new Date().toISOString();
    // A tab still running an older version sends no workspace: keep the stored one.
    const workspace = body.workspace === undefined ? store.readUserData(user.id).workspace : normalizeWorkspace(body.workspace);
    store.writeUserData(user.id, { history, progress, workspace, updatedAt });
    res.json({ ok: true, updatedAt });
  });
}
