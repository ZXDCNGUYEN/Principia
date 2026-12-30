import { useCallback, useEffect, useRef, useState } from 'react';
import type { AuthEvent, AuthStatus } from '../auth/AuthContext';
import type { PublicUser } from '../auth/api';
import { EMPTY_WORKSPACE, fitHistory, normalizeWorkspace, type ChatWorkspace } from '../utils/chatWorkspace';
import { backfillProgress, mergeProgress, type ProgressMap } from '../utils/progress';
import type { ProblemSession } from '../utils/socraticEngine';

/** Guest keys are the app's original keys, so existing local history keeps working. */
const GUEST_HISTORY_KEY = 'principia_socratic_history_v1';
const GUEST_PROGRESS_KEY = 'principia_progress_v1';
const GUEST_WORKSPACE_KEY = 'principia_chat_workspace_v1';
const userWorkspaceKey = (id: string) => `principia_u_${id}_workspace_v1`;
const userHistoryKey = (id: string) => `principia_u_${id}_history_v1`;
const userProgressKey = (id: string) => `principia_u_${id}_progress_v1`;

export const GUEST_HISTORY_LIMIT = 40;
export const ACCOUNT_HISTORY_LIMIT = 150;
/** Photos of the oldest chats are dropped beyond these sizes; browsers cap localStorage at about 5 million characters. */
const GUEST_HISTORY_CHARS = 3_500_000;
const ACCOUNT_HISTORY_CHARS = 12_000_000;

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

/** Browser copy of the history. When the browser is short of space, old photos go before any text. */
function writeHistory(key: string, history: ProblemSession[]) {
  for (const limit of [GUEST_HISTORY_CHARS, GUEST_HISTORY_CHARS / 4, 0]) {
    try {
      localStorage.setItem(key, JSON.stringify(fitHistory(history, limit)));
      return;
    } catch {
      // Try again with fewer photos.
    }
  }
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
  const [workspace, setWorkspace] = useState<ChatWorkspace>(EMPTY_WORKSPACE);
  /** Who the in-memory data belongs to: 'guest', a user id, or null while loading. */
  const [owner, setOwner] = useState<string | null>(null);
  const [syncState, setSyncState] = useState<SyncState>('idle');

  const snapshotRef = useRef<{ history: ProblemSession[]; progress: ProgressMap; workspace: ChatWorkspace } | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const userId = user?.id ?? null;
  const onImportedRef = useRef(onImportedGuest);
  onImportedRef.current = onImportedGuest;

  const adopt = useCallback((nextOwner: string, h: ProblemSession[], p: ProgressMap, w: ChatWorkspace, alreadySaved: boolean) => {
    const filled = backfillProgress(h, p);
    // Anything we had to fill in still needs saving.
    snapshotRef.current = alreadySaved && filled === p ? { history: h, progress: p, workspace: w } : null;
    setHistory(h);
    setWorkspace(w);
    setProgress(filled);
    setOwner(nextOwner);
  }, []);

  // Load data whenever the signed-in identity changes.
  useEffect(() => {
    if (status === 'loading') return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);

    if (status === 'guest' || !userId) {
      const guest = readGuestData();
      adopt('guest', guest.history, guest.progress, normalizeWorkspace(readJson(GUEST_WORKSPACE_KEY, null)), true);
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
    const cachedWorkspace = normalizeWorkspace(readJson(userWorkspaceKey(userId), null));
    setWorkspace(cachedWorkspace);

    authRequest<{ history: ProblemSession[]; progress: ProgressMap; workspace?: unknown; updatedAt: string | null }>('/api/account/data')
      .then((server) => {
        if (cancelled) return;
        const justRegistered = lastEvent?.type === 'register' && Date.now() - lastEvent.at < 60_000;
        const guest = readGuestData();
        if (!server.updatedAt && justRegistered && guest.history.length > 0) {
          // Brand-new account: carry over what the learner did as a guest.
          adopt(userId, mergeHistories([], guest.history, ACCOUNT_HISTORY_LIMIT), guest.progress, normalizeWorkspace(readJson(GUEST_WORKSPACE_KEY, null)), false);
          onImportedRef.current?.(guest.history.length);
          return;
        }
        adopt(userId, server.history ?? [], server.progress ?? {}, normalizeWorkspace(server.workspace), true);
        setSyncState('saved');
      })
      .catch(() => {
        if (cancelled) return;
        // Offline: keep working from the cache; the next save will push it.
        adopt(userId, Array.isArray(cachedHistory) ? cachedHistory : [], cachedProgress, cachedWorkspace, true);
        setSyncState('error');
      });
    return () => {
      cancelled = true;
    };
    // lastEvent is read only at load time on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, userId, adopt, authRequest]);

  const pushToServer = useCallback(
    (forOwner: string, h: ProblemSession[], p: ProgressMap, w: ChatWorkspace) => {
      setSyncState('saving');
      authRequest<{ updatedAt: string }>('/api/account/data', { method: 'PUT', body: { history: fitHistory(h, ACCOUNT_HISTORY_CHARS), progress: p, workspace: w } })
        .then(() => {
          snapshotRef.current = { history: h, progress: p, workspace: w };
          setSyncState((s) => (s === 'saving' ? 'saved' : s));
        })
        .catch(() => {
          setSyncState('error');
          // Retry once things calm down.
          saveTimerRef.current = window.setTimeout(() => pushToServer(forOwner, h, p, w), 8000);
        });
    },
    [authRequest]
  );

  // Persist changes for the current owner.
  useEffect(() => {
    if (!owner) return;
    const snap = snapshotRef.current;
    if (snap && snap.history === history && snap.progress === progress && snap.workspace === workspace) return;

    if (owner === 'guest') {
      // Small and hard to replace first, in case the browser runs out of space.
      writeJson(GUEST_PROGRESS_KEY, progress);
      writeJson(GUEST_WORKSPACE_KEY, workspace);
      writeHistory(GUEST_HISTORY_KEY, history);
      snapshotRef.current = { history, progress, workspace };
      return;
    }
    writeJson(userProgressKey(owner), progress);
    writeJson(userWorkspaceKey(owner), workspace);
    writeHistory(userHistoryKey(owner), history);
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    setSyncState('saving');
    const h = history;
    const p = progress;
    const w = workspace;
    saveTimerRef.current = window.setTimeout(() => pushToServer(owner, h, p, w), 1200);
  }, [owner, history, progress, workspace, pushToServer]);

  useEffect(
    () => () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    },
    []
  );

  const importGuestData = useCallback((): number => {
    const guest = readGuestData();
    if (guest.history.length === 0 && Object.keys(guest.progress).length === 0) return 0;
    const extra = normalizeWorkspace(readJson(GUEST_WORKSPACE_KEY, null));
    setWorkspace((prev) => ({
      projects: [...prev.projects, ...extra.projects.filter((p) => !prev.projects.some((x) => x.id === p.id))],
      saved: [...prev.saved, ...extra.saved.filter((a) => !prev.saved.some((x) => x.id === a.id))],
      about: prev.about || extra.about,
    }));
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
    workspace,
    setWorkspace,
    owner,
    isReady: owner !== null,
    syncState,
    historyLimit: owner && owner !== 'guest' ? ACCOUNT_HISTORY_LIMIT : GUEST_HISTORY_LIMIT,
    importGuestData,
    clearAll,
  };
}
