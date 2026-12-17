/** Spaced-repetition scheduling (a compact SM-2 variant) and local storage for flashcards. */
export type Rating = 0 | 1 | 2 | 3; // again, hard, good, easy

export interface CardState {
  ease: number; // 1.3 – 3.0
  interval: number; // days
  due: number; // epoch ms
  reps: number;
  lapses: number;
}

export interface CustomCard {
  id: string;
  front: string;
  back: string;
  created: number;
}

interface Store {
  states: Record<string, CardState>;
  custom: CustomCard[];
  reviewDays: Record<string, number>; // YYYY-MM-DD -> reviews
}

const KEY = 'principia_flashcards_v1';
const DAY = 86_400_000;
export const EVENT = 'principia-flashcards';

export function load(): Store {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && typeof raw === 'object') return { states: raw.states ?? {}, custom: raw.custom ?? [], reviewDays: raw.reviewDays ?? {} };
  } catch { /* ignore */ }
  return { states: {}, custom: [], reviewDays: {} };
}

export function save(store: Store) {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* ignore */ }
  window.dispatchEvent(new Event(EVENT));
}

export function today(): string {
  return new Date().toLocaleDateString('en-CA');
}

/** Next state after answering; `now` is injectable for tests. */
export function schedule(prev: CardState | undefined, rating: Rating, now = Date.now()): CardState {
  const s: CardState = prev ? { ...prev } : { ease: 2.5, interval: 0, due: now, reps: 0, lapses: 0 };
  if (rating === 0) {
    s.lapses += 1;
    s.reps = 0;
    s.interval = 0;
    s.ease = Math.max(1.3, s.ease - 0.2);
    s.due = now + 10 * 60_000; // again in 10 minutes
    return s;
  }
  s.reps += 1;
  if (s.reps === 1) s.interval = rating === 1 ? 1 : rating === 2 ? 1 : 3;
  else if (s.reps === 2) s.interval = rating === 1 ? 3 : rating === 2 ? 4 : 7;
  else s.interval = Math.round(s.interval * (rating === 1 ? 1.2 : rating === 2 ? s.ease : s.ease * 1.3));
  s.interval = Math.min(Math.max(1, s.interval), 365);
  s.ease = Math.min(3, Math.max(1.3, s.ease + (rating === 1 ? -0.15 : rating === 3 ? 0.15 : 0)));
  s.due = now + s.interval * DAY;
  return s;
}

/** Short label for the interval a rating would give ("10 phút", "4 ngày"). */
export function previewInterval(prev: CardState | undefined, rating: Rating, vi: boolean): string {
  const next = schedule(prev, rating, 0);
  if (rating === 0) return vi ? '10 phút' : '10 min';
  const d = next.interval;
  if (d >= 30) return vi ? `${Math.round(d / 30)} tháng` : `${Math.round(d / 30)} mo`;
  return vi ? `${d} ngày` : `${d} d`;
}
