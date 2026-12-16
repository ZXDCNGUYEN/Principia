/** Lightweight, per-browser counter of AI requests (shown in the Account → AI Usage tab). */
export type AiCallKind = 'step' | 'generate';

export interface AiUsage {
  day: string;
  today: number;
  total: number;
  step: number;
  generate: number;
}

const KEY = 'principia_ai_usage_v1';
const EVENT = 'principia:ai-usage';

const todayKey = () => new Date().toLocaleDateString('en-CA');

export function readAiUsage(): AiUsage {
  const empty: AiUsage = { day: todayKey(), today: 0, total: 0, step: 0, generate: 0 };
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null') as Partial<AiUsage> | null;
    if (!raw) return empty;
    const usage: AiUsage = {
      day: typeof raw.day === 'string' ? raw.day : empty.day,
      today: Number(raw.today) || 0,
      total: Number(raw.total) || 0,
      step: Number(raw.step) || 0,
      generate: Number(raw.generate) || 0,
    };
    if (usage.day !== empty.day) {
      usage.day = empty.day;
      usage.today = 0;
    }
    return usage;
  } catch {
    return empty;
  }
}

function write(usage: AiUsage) {
  try {
    localStorage.setItem(KEY, JSON.stringify(usage));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function recordAiCall(kind: AiCallKind) {
  const u = readAiUsage();
  u.today += 1;
  u.total += 1;
  u[kind] += 1;
  write(u);
}

export function resetAiUsage() {
  write({ day: todayKey(), today: 0, total: 0, step: 0, generate: 0 });
}

export function onAiUsageChange(cb: () => void): () => void {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}
