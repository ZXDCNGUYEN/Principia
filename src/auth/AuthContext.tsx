import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  apiRequest,
  ApiError,
  loadStoredToken,
  storeToken,
  type ProfilePatch,
  type PublicUser,
  type UiLanguage,
} from './api';

export type AuthStatus = 'loading' | 'guest' | 'authed';
export type AuthMode = 'login' | 'register' | 'forgot';

export interface AuthEvent {
  type: 'login' | 'register' | 'logout' | 'reset' | 'deleted';
  at: number;
}

interface AuthResult {
  token: string;
  user: PublicUser;
  recoveryCode?: string;
  isNew?: boolean;
}

interface AuthContextValue {
  status: AuthStatus;
  user: PublicUser | null;
  token: string | null;
  googleClientId: string | null;
  lastEvent: AuthEvent | null;
  modalMode: AuthMode | null;
  openAuth: (mode?: AuthMode) => void;
  closeAuth: () => void;
  login: (identifier: string, password: string, remember: boolean) => Promise<PublicUser>;
  register: (input: {
    username: string;
    displayName: string;
    nickname: string;
    email: string;
    password: string;
    language: UiLanguage;
  }) => Promise<{ user: PublicUser; recoveryCode: string }>;
  loginWithGoogle: (credential: string) => Promise<{ user: PublicUser; isNew: boolean }>;
  recover: (username: string, recoveryCode: string, newPassword: string) => Promise<{ user: PublicUser; recoveryCode: string }>;
  logout: () => Promise<void>;
  updateProfile: (patch: ProfilePatch) => Promise<PublicUser>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ recoveryCode?: string }>;
  regenerateRecovery: (password: string) => Promise<string>;
  logoutAll: () => Promise<number>;
  deleteAccount: (password: string, confirmUsername: string) => Promise<void>;
  /** Authenticated request helper (clears the session on 401). */
  authRequest: <T>(path: string, opts?: { method?: string; body?: unknown }) => Promise<T>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<PublicUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [googleClientId, setGoogleClientId] = useState<string | null>(null);
  const [lastEvent, setLastEvent] = useState<AuthEvent | null>(null);
  const [modalMode, setModalMode] = useState<AuthMode | null>(null);
  const tokenRef = useRef<string | null>(null);

  const applySession = useCallback((result: AuthResult, remember: boolean, event: AuthEvent['type']) => {
    storeToken(result.token, remember);
    tokenRef.current = result.token;
    setToken(result.token);
    setUser(result.user);
    setStatus('authed');
    setLastEvent({ type: event, at: Date.now() });
  }, []);

  const clearSession = useCallback((event: AuthEvent['type'] | null) => {
    storeToken(null);
    tokenRef.current = null;
    setToken(null);
    setUser(null);
    setStatus('guest');
    if (event) setLastEvent({ type: event, at: Date.now() });
  }, []);

  // Restore the session on first load.
  useEffect(() => {
    let cancelled = false;
    apiRequest<{ googleClientId: string | null }>('/api/auth/config')
      .then((cfg) => !cancelled && setGoogleClientId(cfg.googleClientId))
      .catch(() => undefined);

    const saved = loadStoredToken();
    if (!saved) {
      setStatus('guest');
      return;
    }
    apiRequest<{ user: PublicUser }>('/api/auth/me', { token: saved })
      .then(({ user: me }) => {
        if (cancelled) return;
        tokenRef.current = saved;
        setToken(saved);
        setUser(me);
        setStatus('authed');
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) storeToken(null);
        setStatus('guest');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const authRequest = useCallback(
    async <T,>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> => {
      try {
        return await apiRequest<T>(path, { ...opts, token: tokenRef.current });
      } catch (err) {
        if (err instanceof ApiError && err.status === 401 && err.code === 'unauthorized') {
          clearSession('logout');
        }
        throw err;
      }
    },
    [clearSession]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      token,
      googleClientId,
      lastEvent,
      modalMode,
      openAuth: (mode = 'login') => setModalMode(mode),
      closeAuth: () => setModalMode(null),
      login: async (identifier, password, remember) => {
        const res = await apiRequest<AuthResult>('/api/auth/login', {
          body: { identifier, password, remember },
        });
        applySession(res, remember, 'login');
        return res.user;
      },
      register: async (input) => {
        const res = await apiRequest<AuthResult>('/api/auth/register', { body: input });
        applySession(res, true, 'register');
        return { user: res.user, recoveryCode: res.recoveryCode ?? '' };
      },
      loginWithGoogle: async (credential) => {
        const res = await apiRequest<AuthResult>('/api/auth/google', { body: { credential } });
        applySession(res, true, res.isNew ? 'register' : 'login');
        return { user: res.user, isNew: Boolean(res.isNew) };
      },
      recover: async (username, recoveryCode, newPassword) => {
        const res = await apiRequest<AuthResult>('/api/auth/recover', {
          body: { username, recoveryCode, newPassword },
        });
        applySession(res, true, 'reset');
        return { user: res.user, recoveryCode: res.recoveryCode ?? '' };
      },
      logout: async () => {
        const current = tokenRef.current;
        clearSession('logout');
        if (current) {
          await apiRequest('/api/auth/logout', { body: {}, token: current }).catch(() => undefined);
        }
      },
      updateProfile: async (patch) => {
        const res = await authRequest<{ user: PublicUser }>('/api/account/profile', {
          method: 'PATCH',
          body: patch,
        });
        setUser(res.user);
        return res.user;
      },
      changePassword: async (currentPassword, newPassword) => {
        const res = await authRequest<{ user: PublicUser; recoveryCode?: string }>('/api/account/password', {
          body: { currentPassword, newPassword },
        });
        setUser(res.user);
        return { recoveryCode: res.recoveryCode };
      },
      regenerateRecovery: async (password) => {
        const res = await authRequest<{ recoveryCode: string }>('/api/account/recovery-code', {
          body: { password },
        });
        return res.recoveryCode;
      },
      logoutAll: async () => {
        const res = await authRequest<{ removed: number }>('/api/account/logout-all', { body: {} });
        return res.removed;
      },
      deleteAccount: async (password, confirmUsername) => {
        await authRequest('/api/account', { method: 'DELETE', body: { password, confirmUsername } });
        clearSession('deleted');
      },
      authRequest,
    }),
    [status, user, token, googleClientId, lastEvent, modalMode, applySession, clearSession, authRequest]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
