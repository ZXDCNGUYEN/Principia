/**
 * Data behind the chat's projects, library and personal instructions. It is saved next to the
 * chat history (localStorage for guests, the account for signed-in users). Pure helpers only.
 */
import type { ProblemSession } from './socraticEngine';

export interface ChatFile {
  id: string;
  name: string;
  /** Text read from the file. The original file is not kept. */
  text: string;
}

export interface ChatProject {
  id: string;
  name: string;
  /** What the AI should keep in mind in every chat of this project. */
  instructions: string;
  files: ChatFile[];
  createdAt: string;
}

export interface SavedAnswer {
  id: string;
  sessionId: string;
  title: string;
  content: string;
  savedAt: string;
}

export interface ChatWorkspace {
  projects: ChatProject[];
  saved: SavedAnswer[];
  /** Personal instructions used in every chat. */
  about: string;
}

export const EMPTY_WORKSPACE: ChatWorkspace = { projects: [], saved: [], about: '' };

export const MAX_FILE_TEXT = 60_000;
export const MAX_INSTRUCTIONS = 2_000;
export const MAX_PROJECTS = 50;
export const MAX_PROJECT_FILES = 10;
export const MAX_SAVED = 200;
/** Text from files sent with one question, newest files first. */
export const MAX_CONTEXT_TEXT = 120_000;

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
const list = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === 'object') : [];

export function normalizeFiles(value: unknown, max = MAX_PROJECT_FILES): ChatFile[] {
  return list(value)
    .map((f) => ({ id: text(f.id, 60), name: text(f.name, 200), text: text(f.text, MAX_FILE_TEXT) }))
    .filter((f) => f.id && f.name && f.text)
    .slice(0, max);
}

/** Accepts anything read from storage or the network and returns a safe workspace. */
export function normalizeWorkspace(value: unknown): ChatWorkspace {
  const v = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
  return {
    projects: list(v.projects)
      .map((p) => ({
        id: text(p.id, 60),
        name: text(p.name, 80),
        instructions: text(p.instructions, MAX_INSTRUCTIONS),
        files: normalizeFiles(p.files),
        createdAt: text(p.createdAt, 40),
      }))
      .filter((p) => p.id && p.name)
      .slice(0, MAX_PROJECTS),
    saved: list(v.saved)
      .map((s) => ({ id: text(s.id, 80), sessionId: text(s.sessionId, 80), title: text(s.title, 200), content: text(s.content, 20_000), savedAt: text(s.savedAt, 40) }))
      .filter((s) => s.id && s.content)
      .slice(0, MAX_SAVED),
    about: text(v.about, MAX_INSTRUCTIONS),
  };
}

export const messageImages = (m: { imageDataUrl?: string; moreImages?: string[] }): string[] =>
  [m.imageDataUrl, ...(m.moreImages ?? [])].filter((x): x is string => !!x);

/** Every photo of a chat, oldest first. */
export const sessionImages = (s: ProblemSession): string[] => [...messageImages(s), ...s.messages.flatMap(messageImages)];

/** Every file of a chat, oldest first. */
export const sessionFiles = (s: ProblemSession): ChatFile[] => [...(s.files ?? []), ...s.messages.flatMap((m) => m.files ?? [])];

/** Keeps the newest files whole and cuts or drops older ones once the budget is spent. */
export function fitFiles<T extends { name: string; text: string }>(files: T[], budget = MAX_CONTEXT_TEXT): T[] {
  const out: T[] = [];
  let left = budget;
  for (const f of [...files].reverse()) {
    if (left <= 0) break;
    out.unshift(f.text.length > left ? { ...f, text: f.text.slice(0, left) } : f);
    left -= f.text.length;
  }
  return out;
}

export type DateGroup = 'today' | 'yesterday' | 'week' | 'older';

export function groupByDate(sessions: ProblemSession[], now = new Date()): Array<{ group: DateGroup; items: ProblemSession[] }> {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysAgo = (n: number) => new Date(midnight.getFullYear(), midnight.getMonth(), midnight.getDate() - n).getTime();
  const limits: Array<[DateGroup, number]> = [['today', daysAgo(0)], ['yesterday', daysAgo(1)], ['week', daysAgo(7)], ['older', -Infinity]];
  const buckets = new Map<DateGroup, ProblemSession[]>();
  for (const s of sessions) {
    const at = Date.parse(s.updatedAt) || 0;
    const group = limits.find(([, from]) => at >= from)![0];
    buckets.set(group, [...(buckets.get(group) ?? []), s]);
  }
  return limits.filter(([g]) => buckets.has(g)).map(([group]) => ({ group, items: buckets.get(group)! }));
}

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

/** Finds chats by title or content. Vietnamese accents are optional. */
export function searchChats(sessions: ProblemSession[], query: string): ProblemSession[] {
  const q = plain(query.trim());
  if (!q) return sessions;
  return sessions.filter((s) => plain([s.title, s.problemText, ...s.messages.map((m) => m.content)].join('\n')).includes(q));
}

/**
 * Removes photos from the oldest chats until the saved data fits. Text is never removed.
 * Returns the same array when nothing had to go.
 */
export function fitHistory(history: ProblemSession[], maxChars: number): ProblemSession[] {
  let size = JSON.stringify(history).length;
  if (size <= maxChars) return history;
  const out = [...history];
  for (const { s, i } of history.map((s, i) => ({ s, i })).sort((a, b) => Date.parse(a.s.updatedAt) - Date.parse(b.s.updatedAt))) {
    if (size <= maxChars) break;
    const photos = sessionImages(s);
    if (photos.length === 0) continue;
    size -= photos.reduce((n, p) => n + p.length, 0);
    out[i] = {
      ...s,
      imageDataUrl: undefined,
      moreImages: undefined,
      messages: s.messages.map((m) => (m.imageDataUrl ? { ...m, imageDataUrl: undefined, moreImages: undefined } : m)),
    };
  }
  return out;
}

/** Text for reading aloud: no markdown, no code, LaTeX turned into something a voice can say. */
export function speakable(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\$\$?([\s\S]+?)\$\$?/g, (_m, x: string) =>
      x
        .replace(/\\(?:d|t)?frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1 / $2')
        .replace(/\\sqrt\{([^{}]*)\}/g, '√ $1')
        .replace(/\\(?:text|mathrm)\{([^{}]*)\}/g, '$1')
        .replace(/\\(?:cdot|times)/g, ' × ')
        .replace(/\\([a-zA-Z]+)/g, ' $1 ')
        .replace(/[{}\\]/g, ' ')
    )
    .replace(/^\s*#{1,6}\s+/gm, '')
    .replace(/[*`]/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
}
