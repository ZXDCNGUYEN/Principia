/**
 * Finds where a mistake really comes from.
 *
 * 1. Each skill keeps the probability that the student knows it (Bayesian Knowledge Tracing).
 * 2. When a skill fails, its prerequisites are tested one by one with short questions.
 *    A prerequisite that fails is a gap, and its own prerequisites are tested next.
 * 3. A gap whose prerequisites are all fine is a root: the place to start studying.
 *
 * Everything here is pure, so it can be tested and simulated without a server or an AI.
 */
import { SKILL_BY_ID, type Skill } from '../data/skillGraph.ts';

export interface SkillState {
  /** Probability that the skill is known. */
  p: number;
  /** Questions answered and how many were right. */
  n: number;
  ok: number;
  at: string;
  /** Next check after a gap was closed (ISO), and which check it is (0, 1, 2). */
  due?: string;
  stage?: number;
  /** It was a gap at some point. */
  was?: boolean;
}
export type SkillMap = Record<string, SkillState>;
export type SkillStatus = 'new' | 'gap' | 'learning' | 'ok';

export const P0 = 0.5;
export const P_OK = 0.8;
export const P_GAP = 0.4;
/** Typed-number questions: a slip is a careless error, a guess is a lucky hit. */
const QUIZ = { slip: 0.15, guess: 0.15, learn: 0.08 };
/** What the AI reads from a photo is weaker evidence than an answer we checked ourselves. */
const PHOTO = { slip: 0.25, guess: 0.35, learn: 0 };
/** Days until the 1st, 2nd and 3rd check of a closed gap. */
export const REVIEW_DAYS = [3, 7, 21];
const DAY = 86_400_000;

export function posterior(p: number, right: boolean, source: 'quiz' | 'photo' = 'quiz'): number {
  const { slip, guess, learn } = source === 'quiz' ? QUIZ : PHOTO;
  const known = right ? p * (1 - slip) : p * slip;
  const other = right ? (1 - p) * guess : (1 - p) * (1 - guess);
  const q = known / (known + other);
  return Math.min(0.99, Math.max(0.01, q + (1 - q) * learn));
}

export function statusOf(st?: SkillState): SkillStatus {
  if (!st || !st.n) return 'new';
  return st.p >= P_OK ? 'ok' : st.p <= P_GAP ? 'gap' : 'learning';
}

/** New state after one answer. Closing a gap plans the later checks; failing a check opens it again. */
export function observe(prev: SkillState | undefined, right: boolean, source: 'quiz' | 'photo' = 'quiz', now = Date.now()): SkillState {
  const p = posterior(prev?.p ?? P0, right, source);
  const st: SkillState = { ...prev, p, n: (prev?.n ?? 0) + 1, ok: (prev?.ok ?? 0) + (right ? 1 : 0), at: new Date(now).toISOString() };
  const status = statusOf(st);
  if (status === 'gap') { st.was = true; delete st.due; delete st.stage; }
  else if (!right) { if (st.due) st.due = new Date(now + DAY).toISOString(); }
  else if (status === 'ok' && st.was) {
    if (!st.due) { st.stage = 0; st.due = new Date(now + REVIEW_DAYS[0] * DAY).toISOString(); }
    else if (Date.parse(st.due) <= now) {
      const stage = (st.stage ?? 0) + 1;
      if (stage >= REVIEW_DAYS.length) { delete st.due; delete st.stage; delete st.was; }
      else { st.stage = stage; st.due = new Date(now + REVIEW_DAYS[stage] * DAY).toISOString(); }
    }
  }
  return st;
}

export const dueSkills = (map: SkillMap, now = Date.now()): string[] =>
  Object.keys(map).filter((id) => SKILL_BY_ID.has(id) && map[id].due && Date.parse(map[id].due!) <= now).sort((a, b) => Date.parse(map[a].due!) - Date.parse(map[b].due!));

/** Gaps with no gap underneath, i.e. where to start. Lowest grade first. */
export function rootGaps(map: SkillMap): Skill[] {
  const isGap = (id: string) => statusOf(map[id]) === 'gap';
  return Object.keys(map).filter((id) => SKILL_BY_ID.has(id) && isGap(id)).map((id) => SKILL_BY_ID.get(id)!)
    .filter((s) => !s.needs.some(isGap)).sort((a, b) => a.grade - b.grade);
}

/* ------------------------------- the search ------------------------------- */

export interface Probe {
  /** The skill whose mistake started the search. */
  target: string;
  /** Skills still to test, first one next. */
  queue: string[];
  /** Tested skills: true = fine, false = gap. */
  result: Record<string, boolean>;
  /** Wrong answers so far on the skill being tested. */
  tries: number;
  asked: number;
  startedAt: string;
}
export const MAX_PROBE_QUESTIONS = 20;

/** Prerequisites worth testing, most suspicious first. Skills known to be fine are skipped. */
function toTest(id: string, map: SkillMap, seen: (x: string) => boolean): string[] {
  return (SKILL_BY_ID.get(id)?.needs ?? [])
    .filter((x) => !seen(x) && !(statusOf(map[x]) === 'ok' && map[x].n >= 2))
    .sort((a, b) => (map[a]?.p ?? P0) - (map[b]?.p ?? P0) || SKILL_BY_ID.get(b)!.grade - SKILL_BY_ID.get(a)!.grade);
}

export function startProbe(target: string, map: SkillMap, now = Date.now()): Probe {
  return { target, queue: [target], result: {}, tries: 0, asked: 0, startedAt: new Date(now).toISOString() };
}
export const probeDone = (p: Probe) => p.queue.length === 0 || p.asked >= MAX_PROBE_QUESTIONS;

/** One right answer clears a skill; it takes two wrong ones to call it a gap, then the search goes one level down. */
export function stepProbe(probe: Probe, right: boolean, map: SkillMap): Probe {
  const [id, ...rest] = probe.queue;
  const next: Probe = { ...probe, result: { ...probe.result }, asked: probe.asked + 1, tries: 0 };
  if (right && probe.tries === 0) {
    next.result[id] = true;
    next.queue = rest;
  } else if (probe.tries === 0) {
    next.tries = 1;
    next.queue = probe.queue;
  } else if (probe.tries === 1 && right) {
    // One wrong, one right: a third question decides.
    next.tries = 2;
    next.queue = probe.queue;
  } else if (probe.tries === 2 && right) {
    next.result[id] = true;
    next.queue = rest;
  } else {
    next.result[id] = false;
    next.queue = [...toTest(id, map, (x) => x in next.result || rest.includes(x)), ...rest];
  }
  return next;
}

/** Gaps found by the search that rest on nothing broken. Empty when every tested skill was fine. */
export function probeRoots(probe: Probe): string[] {
  return Object.keys(probe.result).filter((id) => !probe.result[id] && !(SKILL_BY_ID.get(id)?.needs ?? []).some((x) => probe.result[x] === false));
}
/** From a root up to the skill that failed, following the gaps. */
export function pathUp(probe: Probe, root: string): string[] {
  const walk = (id: string, seen: string[]): string[] | null => {
    if (id === root) return [id];
    for (const x of SKILL_BY_ID.get(id)?.needs ?? []) {
      if (probe.result[x] !== false || seen.includes(x)) continue;
      const below = walk(x, [...seen, x]);
      if (below) return [...below, id];
    }
    return null;
  };
  return walk(probe.target, [probe.target]) ?? [root];
}
