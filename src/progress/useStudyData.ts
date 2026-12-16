import { useCallback, useEffect, useRef, useState } from 'react';
import type { AuthEvent, AuthStatus } from '../auth/AuthContext';
import type { PublicUser } from '../auth/api';
import { backfillProgress, mergeProgress, type ProgressMap } from '../utils/progress';
import type { ProblemSession } from '../utils/socraticEngine';

/** Guest keys are the app's original keys, so existing local history keeps working. */
const GUEST_HISTORY_KEY = 'principia_socratic_history_v1';
const GUEST_PROGRESS_KEY = 'principia_progress_v1';
const userHistoryKey = (id: string) => `principia_u_${id}_history_v1`;
const userProgressKey = (id: string) => `principia_u_${id}_progress_v1`;

export const GUEST_HISTORY_LIMIT = 25;
export const ACCOUNT_HISTORY_LIMIT = 60;

export type SyncState = 'idle' | 'saving' | 'saved' | 'error';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded (large images) — the server copy is the source of truth for accounts.
  }
}

export function readGuestData(): { history: ProblemSession[]; progress: ProgressMap } {
  const history = readJson<unknown>(GUEST_HISTORY_KEY, []);
  const progress = readJson<unknown>(GUEST_PROGRESS_KEY, {});
  return {
    history: Array.isArray(history) ? (history as ProblemSession[]) : [],
    progress: progress && typeof progress === 'object' && !Array.isArray(progress) ? (progress as ProgressMap) : {},
  };
}

export function mergeHistories(a: ProblemSession[], b: ProblemSession[], limit: number): ProblemSession[] {
  const byId = new Map<string, ProblemSession>();
  for (const s of [...a, ...b]) {
    const cur = byId.get(s.id);
    if (!cur || Date.parse(s.updatedAt) > Date.parse(cur.updatedAt)) byId.set(s.id, s);
  }
  return [...byId.values()]
    .sort((x, y) => Date.parse(y.updatedAt) - Date.parse(x.updatedAt))
    .slice(0, limit);
}

interface Options {
  status: AuthStatus;
  user: PublicUser | null;
  lastEvent: AuthEvent | null;
  authRequest: <T>(path: string, opts?: { method?: string; body?: unknown }) => Promise<T>;
  onImportedGuest?: (count: number) => void;
}

export function useStudyData({ status, user, lastEvent, authRequest, onImportedGuest }: Options) {
  const [history, setHistory] = useState<ProblemSession[]>([]);
  const [progress, setProgress] = useState<ProgressMap>({});
  /** Who the in-memory data belongs to: 'guest', a user id, or null while loading. */
  const [owner, setOwner] = useState<string | null>(null);
  const [syncState, setSyncState] = useState<SyncState>('idle');

  const snapshotRef = useRef<{ history: ProblemSession[]; progress: ProgressMap } | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const userId = user?.id ?? null;
  const onImportedRef = useRef(onImportedGuest);
  onImportedRef.current = onImportedGuest;

  const adopt = useCallback((nextOwner: string, h: ProblemSession[], p: ProgressMap, alreadySaved: boolean) => {
    const filled = backfillProgress(h, p);
    // Anything we had to fill in still needs saving.
    snapshotRef.current = alreadySaved && filled === p ? { history: h, progress: p } : null;
    setHistory(h);
    setProgress(filled);
    setOwner(nextOwner);
  }, []);

  // Load data whenever the signed-in identity changes.
  useEffect(() => {
    if (status === 'loading') return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);

    if (status === 'guest' || !userId) {
      const guest = readGuestData();
      adopt('guest', guest.history, guest.progress, true);
      setSyncState('idle');
      return;
    }

    let cancelled = false;
    setOwner(null);
    // Show the local cache immediately, then replace with the server copy.
    const cachedHistory = readJson<ProblemSession[]>(userHistoryKey(userId), []);
    const cachedProgress = readJson<ProgressMap>(userProgressKey(userId), {});
    setHistory(Array.isArray(cachedHistory) ? cachedHistory : []);
    setProgress(cachedProgress);

    authRequest<{ history: ProblemSession[]; progress: ProgressMap; updatedAt: string | null }>('/api/account/data')
      .then((server) => {
        if (cancelled) return;
        const justRegistered = lastEvent?.type === 'register' && Date.now() - lastEvent.at < 60_000;
        const guest = readGuestData();
        if (!server.updatedAt && justRegistered && guest.history.length > 0) {
          // Brand-new account: carry over what the learner did as a guest.
          adopt(userId, mergeHistories([], guest.history, ACCOUNT_HISTORY_LIMIT), guest.progress, false);
          onImportedRef.current?.(guest.history.length);
          return;
        }
        adopt(userId, server.history ?? [], server.progress ?? {}, true);
        setSyncState('saved');
      })
      .catch(() => {
        if (cancelled) return;
        // Offline: keep working from the cache; the next save will push it.
        adopt(userId, Array.isArray(cachedHistory) ? cachedHistory : [], cachedProgress, true);
        setSyncState('error');
      });
    return () => {
      cancelled = true;
    };
    // lastEvent is read only at load time on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, userId, adopt, authRequest]);

  const pushToServer = useCallback(
    (forOwner: string, h: ProblemSession[], p: ProgressMap) => {
      setSyncState('saving');
      authRequest<{ updatedAt: string }>('/api/account/data', { method: 'PUT', body: { history: h, progress: p } })
        .then(() => {
          snapshotRef.current = { history: h, progress: p };
          setSyncState((s) => (s === 'saving' ? 'saved' : s));
        })
        .catch(() => {
          setSyncState('error');
          // Retry once things calm down.
          saveTimerRef.current = window.setTimeout(() => pushToServer(forOwner, h, p), 8000);
        });
    },
    [authRequest]
  );

  // Persist changes for the current owner.
  useEffect(() => {
    if (!owner) return;
    const snap = snapshotRef.current;
    if (snap && snap.history === history && snap.progress === progress) return;

    if (owner === 'guest') {
      writeJson(GUEST_HISTORY_KEY, history);
      writeJson(GUEST_PROGRESS_KEY, progress);
      snapshotRef.current = { history, progress };
      return;
    }
    writeJson(userHistoryKey(owner), history);
    writeJson(userProgressKey(owner), progress);
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    setSyncState('saving');
    const h = history;
    const p = progress;
    saveTimerRef.current = window.setTimeout(() => pushToServer(owner, h, p), 1200);
  }, [owner, history, progress, pushToServer]);

  useEffect(
    () => () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    },
    []
  );

  const importGuestData = useCallback((): number => {
    const guest = readGuestData();
    if (guest.history.length === 0 && Object.keys(guest.progress).length === 0) return 0;
    setHistory((prev) => mergeHistories(prev, guest.history, ACCOUNT_HISTORY_LIMIT));
    setProgress((prev) => mergeProgress(prev, guest.progress));
    return guest.history.length;
  }, []);

  const clearAll = useCallback(() => {
    setHistory([]);
    setProgress({});
  }, []);

  return {
    history,
    setHistory,
    progress,
    setProgress,
    owner,
    isReady: owner !== null,
    syncState,
    historyLimit: owner && owner !== 'guest' ? ACCOUNT_HISTORY_LIMIT : GUEST_HISTORY_LIMIT,
    importGuestData,
    clearAll,
  };
}
