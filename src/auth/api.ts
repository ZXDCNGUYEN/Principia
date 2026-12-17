import type { TFunction } from '../i18n/core';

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
  /** Set by the server for site administrators. */
  isAdmin?: boolean;
  isOwner?: boolean;
}

export interface ProfilePatch {
  username?: string;
  email?: string;
  profile?: Partial<UserProfile>;
  preferences?: Partial<UserPreferences>;
}

export class ApiError extends Error {
  constructor(
    public readonly code: string,
    public readonly status: number,
    public readonly retryAfter?: number
  ) {
    super(code);
    this.name = 'ApiError';
  }
}

export async function apiRequest<T>(
  path: string,
  opts: { method?: string; body?: unknown; token?: string | null } = {}
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: opts.method ?? (opts.body === undefined ? 'GET' : 'POST'),
      headers: {
        ...(opts.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
      },
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });
  } catch {
    throw new ApiError('network', 0);
  }

  let json: Record<string, unknown> = {};
  try {
    json = (await response.json()) as Record<string, unknown>;
  } catch {
    // non-JSON body
  }
  if (!response.ok) {
    throw new ApiError(
      typeof json.error === 'string' ? json.error : 'generic',
      response.status,
      typeof json.retryAfter === 'number' ? json.retryAfter : undefined
    );
  }
  return json as T;
}

const KNOWN_AUTH_ERRORS = new Set([
  'invalid_credentials',
  'rate_limited',
  'username_taken',
  'email_taken',
  'invalid_username',
  'invalid_password',
  'invalid_email',
  'invalid_display_name',
  'invalid_recovery',
  'wrong_password',
  'unauthorized',
  'google_failed',
  'google_disabled',
  'payload_too_large',
  'invalid_url',
  'invalid_birthday',
  'invalid_avatar',
  'network',
  'blocked',
  'maintenance',
]);

/** Human-readable, translated message for any auth/account error. */
export function authErrorMessage(t: TFunction, err: unknown): string {
  if (err instanceof ApiError && KNOWN_AUTH_ERRORS.has(err.code)) {
    return t(`auth.err_${err.code}` as Parameters<TFunction>[0], { s: err.retryAfter ?? 30 });
  }
  return t('auth.err_generic');
}

/* ------------------------------------------------------------------ */
/* Token persistence                                                   */
/* ------------------------------------------------------------------ */

const TOKEN_KEY = 'principia_auth_token_v1';

export function loadStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function storeToken(token: string | null, remember = true) {
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    if (token) (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
  } catch {
    // storage unavailable (private mode) — the session only lasts for this page load
  }
}

/** Display name preference: nickname > full name > username. */
export function friendlyName(user: Pick<PublicUser, 'username' | 'profile'>): string {
  return user.profile.nickname || user.profile.displayName || user.username;
}

/** Rough password strength score 0–4 (length, variety, no obvious patterns). */
export function passwordStrength(pw: string): number {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(pw)).length;
  if (classes >= 2) score += 1;
  if (classes >= 3) score += 1;
  if (/^(.)\1+$/.test(pw) || /(password|matkhau|123456|qwerty|abc123)/i.test(pw)) score = Math.min(score, 1);
  return Math.min(4, score);
}
