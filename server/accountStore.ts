/**
 * File-backed account store for Principia.
 *
 * - Passwords and recovery codes are hashed with scrypt (random 16-byte salt).
 * - Login tokens are random 256-bit values; only their SHA-256 is stored.
 * - Data lives in DATA_DIR (default ./data): users.json, sessions.json and
 *   one userdata/<userId>.json file per account (synced study history + progress).
 * - All writes are atomic (write temp file, then rename).
 */
import { notifyWrite } from './cloudSync.ts';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export type UiLanguage = 'en' | 'vi' | 'zh';
export type Gender = '' | 'male' | 'female' | 'other' | 'prefer_not';

export interface UserProfile {
  displayName: string;
  nickname: string;
  avatarDataUrl: string;
  avatarColor: string;
  gender: Gender;
  birthday: string;
  location: string;
  bio: string;
  school: string;
  grade: string;
  goals: string;
  website: string;
  github: string;
  linkedin: string;
}

export interface UserPreferences {
  language: UiLanguage | '';
  aiLanguage: 'auto' | UiLanguage;
  defaultSubject: 'calculus' | 'physics' | 'chemistry' | 'it';
  hintStyle: 'socratic' | 'scaffolding';
  reasoningMode: 'standard' | 'very_hard';
  dailyGoal: number;
}

export interface StoredUser {
  id: string;
  username: string;
  usernameLower: string;
  email: string | null;
  emailLower: string | null;
  passwordHash: string | null;
  passwordChangedAt: string | null;
  recoveryHash: string | null;
  googleSub: string | null;
  googleEmail: string | null;
  profile: UserProfile;
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface PublicUser {
  id: string;
  username: string;
  email: string | null;
  hasPassword: boolean;
  passwordChangedAt: string | null;
  googleEmail: string | null;
  profile: UserProfile;
  preferences: UserPreferences;
  createdAt: string;
}

interface AuthSession {
  tokenHash: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
  lastSeenAt: string;
  userAgent: string;
}

export interface UserDataBlob {
  history: unknown[];
  progress: Record<string, unknown>;
  /** Chat projects, saved answers and personal instructions. */
  workspace?: unknown;
  updatedAt: string | null;
}

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

const RESERVED_USERNAMES = new Set([
  'admin',
  'administrator',
  'root',
  'system',
  'principia',
  'support',
  'api',
  'null',
  'undefined',
  'guest',
]);

export function isValidUsername(username: string): boolean {
  return (
    /^[A-Za-z0-9][A-Za-z0-9._]{1,18}[A-Za-z0-9]$/.test(username) &&
    !/[._]{2}/.test(username) &&
    !RESERVED_USERNAMES.has(username.toLowerCase())
  );
}

export function isValidEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function isValidPassword(password: string): boolean {
  return (
    typeof password === 'string' &&
    password.length >= 8 &&
    password.length <= 128 &&
    /[A-Za-z]/.test(password) &&
    /\d/.test(password)
  );
}

export function isValidDisplayName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length >= 1 && trimmed.length <= 60;
}

/* ------------------------------------------------------------------ */
/* Hashing helpers                                                     */
/* ------------------------------------------------------------------ */

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 64;

function scryptAsync(secret: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(
      secret,
      salt,
      SCRYPT_KEYLEN,
      { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P, maxmem: 64 * 1024 * 1024 },
      (err, key) => (err ? reject(err) : resolve(key))
    );
  });
}

export async function hashSecret(secret: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  const key = await scryptAsync(secret, salt);
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString('base64')}$${key.toString('base64')}`;
}

export async function verifySecret(secret: string, stored: string | null): Promise<boolean> {
  if (!stored) return false;
  const parts = stored.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const salt = Buffer.from(parts[4], 'base64');
  const expected = Buffer.from(parts[5], 'base64');
  const actual = await scryptAsync(secret, salt);
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

const RECOVERY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateRecoveryCode(): string {
  const bytes = crypto.randomBytes(16);
  let raw = '';
  for (let i = 0; i < 16; i++) raw += RECOVERY_ALPHABET[bytes[i] % RECOVERY_ALPHABET.length];
  return raw.match(/.{4}/g)!.join('-');
}

export function normalizeRecoveryCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

const AVATAR_COLORS = ['#1D4ED8', '#0F766E', '#7C3AED', '#C2410C', '#BE185D', '#0369A1', '#4D7C0F', '#B45309'];

export function pickAvatarColor(seed: string): string {
  const digest = crypto.createHash('md5').update(seed).digest();
  return AVATAR_COLORS[digest[0] % AVATAR_COLORS.length];
}

export function defaultPreferences(): UserPreferences {
  return {
    language: '',
    aiLanguage: 'auto',
    defaultSubject: 'calculus',
    hintStyle: 'socratic',
    reasoningMode: 'standard',
    dailyGoal: 10,
  };
}

export function emptyProfile(displayName: string, seed: string): UserProfile {
  return {
    displayName,
    nickname: '',
    avatarDataUrl: '',
    avatarColor: pickAvatarColor(seed),
    gender: '',
    birthday: '',
    location: '',
    bio: '',
    school: '',
    grade: '',
    goals: '',
    website: '',
    github: '',
    linkedin: '',
  };
}

export function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    hasPassword: Boolean(user.passwordHash),
    passwordChangedAt: user.passwordChangedAt,
    googleEmail: user.googleEmail,
    profile: { ...user.profile },
    preferences: { ...user.preferences },
    createdAt: user.createdAt,
  };
}

/* ------------------------------------------------------------------ */
/* Rate limiter (in-memory, per key)                                   */
/* ------------------------------------------------------------------ */

export class AttemptLimiter {
  private entries = new Map<string, { failures: number; lockedUntil: number; lastAt: number }>();

  // Plain fields (not TypeScript parameter properties): `node server.ts` in production strips
  // types only and refuses parameter properties.
  private readonly freeAttempts: number;
  private readonly baseLockMs: number;
  private readonly maxLockMs: number;

  constructor(freeAttempts = 5, baseLockMs = 30_000, maxLockMs = 15 * 60_000) {
    this.freeAttempts = freeAttempts;
    this.baseLockMs = baseLockMs;
    this.maxLockMs = maxLockMs;
  }

  /** Returns remaining lock in ms (0 if allowed). */
  check(key: string, now = Date.now()): number {
    const entry = this.entries.get(key);
    if (!entry) return 0;
    if (now - entry.lastAt > this.maxLockMs * 2) {
      this.entries.delete(key);
      return 0;
    }
    return Math.max(0, entry.lockedUntil - now);
  }

  fail(key: string, now = Date.now()): void {
    const entry = this.entries.get(key) ?? { failures: 0, lockedUntil: 0, lastAt: now };
    entry.failures += 1;
    entry.lastAt = now;
    if (entry.failures >= this.freeAttempts) {
      const exp = entry.failures - this.freeAttempts;
      entry.lockedUntil = now + Math.min(this.maxLockMs, this.baseLockMs * 2 ** exp);
    }
    this.entries.set(key, entry);
  }

  succeed(key: string): void {
    this.entries.delete(key);
  }
}

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

const SESSION_TTL_REMEMBER_MS = 30 * 24 * 60 * 60 * 1000;
const SESSION_TTL_SHORT_MS = 24 * 60 * 60 * 1000;

export function writeJsonAtomic(file: string, data: unknown): void {
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data), 'utf8');
  fs.renameSync(tmp, file);
  notifyWrite(file);
}

export function readJson<T>(file: string, fallback: T): T {
  try {
    if (!fs.existsSync(file)) return fallback;
    return JSON.parse(fs.readFileSync(file, 'utf8')) as T;
  } catch (err) {
    console.error(`[accounts] Could not read ${file}:`, err);
    return fallback;
  }
}

export class AccountStore {
  private users: StoredUser[] = [];
  private sessions: AuthSession[] = [];
  private readonly usersFile: string;
  private readonly sessionsFile: string;
  private readonly userDataDir: string;

  private readonly dataDir: string;

  constructor(dataDir: string) {
    this.dataDir = dataDir;
    fs.mkdirSync(dataDir, { recursive: true });
    this.userDataDir = path.join(dataDir, 'userdata');
    fs.mkdirSync(this.userDataDir, { recursive: true });
    this.usersFile = path.join(dataDir, 'users.json');
    this.sessionsFile = path.join(dataDir, 'sessions.json');
    this.users = readJson<StoredUser[]>(this.usersFile, []);
    this.sessions = readJson<AuthSession[]>(this.sessionsFile, []);
    this.pruneSessions();
  }

  private saveUsers() {
    writeJsonAtomic(this.usersFile, this.users);
  }

  private saveSessions() {
    writeJsonAtomic(this.sessionsFile, this.sessions);
  }

  private pruneSessions(now = Date.now()) {
    const before = this.sessions.length;
    this.sessions = this.sessions.filter((s) => new Date(s.expiresAt).getTime() > now);
    if (this.sessions.length !== before) this.saveSessions();
  }

  /* ---------- lookups ---------- */

  get userCount(): number {
    return this.users.length;
  }

  listUsers(): StoredUser[] {
    return [...this.users];
  }

  /** Latest "last seen" time across the user's login sessions, or null. */
  lastSeenOf(userId: string): string | null {
    let best: string | null = null;
    for (const s of this.sessions) if (s.userId === userId && (!best || s.lastSeenAt > best)) best = s.lastSeenAt;
    return best;
  }

  findById(id: string): StoredUser | undefined {
    return this.users.find((u) => u.id === id);
  }

  findByUsername(username: string): StoredUser | undefined {
    const lower = username.trim().toLowerCase();
    return this.users.find((u) => u.usernameLower === lower);
  }

  findByEmail(email: string): StoredUser | undefined {
    const lower = email.trim().toLowerCase();
    return this.users.find((u) => u.emailLower === lower);
  }

  findByIdentifier(identifier: string): StoredUser | undefined {
    const trimmed = identifier.trim();
    return trimmed.includes('@') ? this.findByEmail(trimmed) : this.findByUsername(trimmed);
  }

  findByGoogleSub(sub: string): StoredUser | undefined {
    return this.users.find((u) => u.googleSub === sub);
  }

  isUsernameTaken(username: string, exceptId?: string): boolean {
    const found = this.findByUsername(username);
    return Boolean(found && found.id !== exceptId);
  }

  isEmailTaken(email: string, exceptId?: string): boolean {
    const found = this.findByEmail(email);
    return Boolean(found && found.id !== exceptId);
  }

  /** Suggest a free username based on a seed (used for Google sign-up). */
  suggestUsername(seed: string): string {
    let base = seed
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .replace(/[^A-Za-z0-9._]/g, '')
      .replace(/[._]{2,}/g, '.')
      .replace(/^[._]+|[._]+$/g, '')
      .slice(0, 16);
    if (base.length < 3) base = `learner${base}`;
    if (!isValidUsername(base)) base = 'learner';
    let candidate = base;
    let n = 1;
    while (this.isUsernameTaken(candidate) || !isValidUsername(candidate)) {
      n += 1;
      candidate = `${base.slice(0, 16)}${n}`;
    }
    return candidate;
  }

  /* ---------- mutations ---------- */

  createUser(input: {
    username: string;
    email: string | null;
    passwordHash: string | null;
    recoveryHash: string | null;
    displayName: string;
    nickname?: string;
    googleSub?: string | null;
    googleEmail?: string | null;
    language?: UiLanguage | '';
  }): StoredUser {
    const now = new Date().toISOString();
    const id = `u_${crypto.randomBytes(9).toString('base64url')}`;
    const user: StoredUser = {
      id,
      username: input.username,
      usernameLower: input.username.toLowerCase(),
      email: input.email,
      emailLower: input.email ? input.email.toLowerCase() : null,
      passwordHash: input.passwordHash,
      passwordChangedAt: input.passwordHash ? now : null,
      recoveryHash: input.recoveryHash,
      googleSub: input.googleSub ?? null,
      googleEmail: input.googleEmail ?? null,
      profile: { ...emptyProfile(input.displayName.trim(), id), nickname: (input.nickname ?? '').trim() },
      preferences: { ...defaultPreferences(), language: input.language ?? '' },
      createdAt: now,
      updatedAt: now,
    };
    this.users.push(user);
    this.saveUsers();
    return user;
  }

  updateUser(id: string, mutate: (user: StoredUser) => void): StoredUser | undefined {
    const user = this.findById(id);
    if (!user) return undefined;
    mutate(user);
    user.usernameLower = user.username.toLowerCase();
    user.emailLower = user.email ? user.email.toLowerCase() : null;
    user.updatedAt = new Date().toISOString();
    this.saveUsers();
    return user;
  }

  private deleteListeners: Array<(id: string) => void> = [];
  /** Lets other stores drop what they keep about an account when it is deleted. */
  onDelete(f: (id: string) => void) { this.deleteListeners.push(f); }

  deleteUser(id: string): void {
    this.users = this.users.filter((u) => u.id !== id);
    this.sessions = this.sessions.filter((s) => s.userId !== id);
    this.saveUsers();
    this.saveSessions();
    try {
      fs.rmSync(this.userDataPath(id), { force: true });
      notifyWrite(this.userDataPath(id));
    } catch {
      // ignore
    }
    for (const f of this.deleteListeners) f(id);
  }

  /* ---------- sessions ---------- */

  createSession(userId: string, remember: boolean, userAgent = ''): { token: string; expiresAt: string } {
    this.pruneSessions();
    const token = crypto.randomBytes(32).toString('base64url');
    const now = Date.now();
    const expiresAt = new Date(now + (remember ? SESSION_TTL_REMEMBER_MS : SESSION_TTL_SHORT_MS)).toISOString();
    this.sessions.push({
      tokenHash: sha256(token),
      userId,
      createdAt: new Date(now).toISOString(),
      expiresAt,
      lastSeenAt: new Date(now).toISOString(),
      userAgent: userAgent.slice(0, 200),
    });
    this.saveSessions();
    return { token, expiresAt };
  }

  resolveToken(token: string): { user: StoredUser; tokenHash: string } | null {
    if (!token) return null;
    const tokenHash = sha256(token);
    const session = this.sessions.find((s) => s.tokenHash === tokenHash);
    if (!session) return null;
    const now = Date.now();
    if (new Date(session.expiresAt).getTime() <= now) {
      this.revokeTokenHash(tokenHash);
      return null;
    }
    const user = this.findById(session.userId);
    if (!user) return null;
    // Persist "last seen" at most every 10 minutes to limit disk writes.
    if (now - new Date(session.lastSeenAt).getTime() > 10 * 60_000) {
      session.lastSeenAt = new Date(now).toISOString();
      this.saveSessions();
    }
    return { user, tokenHash };
  }

  revokeTokenHash(tokenHash: string): void {
    const before = this.sessions.length;
    this.sessions = this.sessions.filter((s) => s.tokenHash !== tokenHash);
    if (before !== this.sessions.length) this.saveSessions();
  }

  revokeAllForUser(userId: string, keepTokenHash?: string): number {
    const before = this.sessions.length;
    this.sessions = this.sessions.filter((s) => s.userId !== userId || s.tokenHash === keepTokenHash);
    const removed = before - this.sessions.length;
    if (removed) this.saveSessions();
    return removed;
  }

  countSessions(userId: string): number {
    return this.sessions.filter((s) => s.userId === userId).length;
  }

  /* ---------- per-user study data ---------- */

  private userDataPath(id: string): string {
    // ids are generated server-side (u_ + base64url) so they are path-safe; double check anyway.
    if (!/^u_[A-Za-z0-9_-]+$/.test(id)) throw new Error('Invalid user id');
    return path.join(this.userDataDir, `${id}.json`);
  }

  readUserData(id: string): UserDataBlob {
    return readJson<UserDataBlob>(this.userDataPath(id), { history: [], progress: {}, updatedAt: null });
  }

  writeUserData(id: string, data: UserDataBlob): void {
    writeJsonAtomic(this.userDataPath(id), data);
  }
}
