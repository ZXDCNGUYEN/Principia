/**
 * Splits the time left before an exam into days with concrete tasks.
 * First about 60% of the days: new lessons, known gaps before anything else. Then mixed practice.
 * The last days: timed mock exams and going over mistakes, with a light final day.
 */
import { CURRICULUM } from '../data/curriculum.ts';
import { SKILL_BY_ID } from '../data/skillGraph.ts';

export type PlanSubject = 'math' | 'physics' | 'chemistry' | 'cs';
export type TaskKind = 'gap' | 'learn' | 'practice' | 'mock' | 'review';
/** `refs` are the lessons a task covers: "math:12:0:3" = grade 12 maths, unit 0, lesson 3; "gap:quad-eq" = a known gap. */
export interface PlanTask { id: string; kind: TaskKind; subject?: PlanSubject; title: string; minutes: number; refs?: string[]; done?: boolean }
export interface PlanDay { date: string; tasks: PlanTask[] }
export interface PlanInput {
  exam: string; examDate: string; subjects: PlanSubject[]; grade: number; minutes: number;
  /** Weekdays without study, 0 = Sunday. */
  off: number[];
}
export interface StudyPlan extends PlanInput { version: 1; createdAt: string; days: PlanDay[] }
interface Unit { subject: PlanSubject; title: string; lessons: Array<{ id: string; title: string }> }
type Draft = Omit<PlanTask, 'id' | 'minutes'>;

export const MAX_DAYS = 300;
export const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (key: string) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (key: string, n: number) => { const d = parse(key); d.setDate(d.getDate() + n); return dateKey(d); };
export const daysUntil = (from: string, to: string) => Math.round((Date.UTC(...ymd(to)) - Date.UTC(...ymd(from))) / 86_400_000);
const ymd = (key: string): [number, number, number] => { const [y, m, d] = key.split('-').map(Number); return [y, m - 1, d]; };

export function unitsFor(input: PlanInput, finished: ReadonlySet<string> = new Set()): Unit[] {
  return input.subjects.flatMap((subject) =>
    (CURRICULUM.find((c) => c.subject === subject && c.grade === input.grade)?.units ?? []).map((u, i) => ({
      subject, title: u.title,
      lessons: u.items.map((title, k) => ({ id: `${subject}:${input.grade}:${i}:${k}`, title })).filter((l) => !finished.has(l.id)),
    })).filter((u) => u.lessons.length));
}

/** Splits `total` into whole parts in proportion to the weights, each part at least 1 (needs total >= weights.length). */
function share(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  const parts = weights.map((w) => Math.max(1, Math.floor((total * w) / sum)));
  let left = total - parts.reduce((a, b) => a + b, 0);
  while (left !== 0) {
    // Give to (or take from) the part that is furthest from its fair size.
    let best = -1, gap = -Infinity;
    weights.forEach((w, i) => { const d = ((total * w) / sum - parts[i]) * Math.sign(left); if ((left > 0 || parts[i] > 1) && d > gap) { gap = d; best = i; } });
    parts[best] += Math.sign(left);
    left -= Math.sign(left);
  }
  return parts;
}
const cut = <T,>(list: T[], parts: number): T[][] => Array.from({ length: parts }, (_, i) => list.slice(Math.floor((i * list.length) / parts), Math.floor(((i + 1) * list.length) / parts)));

/** The learning phase as `slots` groups of tasks (more than one task in a group only when time is very short). */
function learningTasks(units: Unit[], gaps: string[], slots: number): Draft[][] {
  const gapTask = (g: string, kind: TaskKind): Draft => ({ kind, subject: 'math', title: SKILL_BY_ID.get(g)!.vi, refs: [`gap:${g}`] });
  if (slots < gaps.length + units.length) {
    return cut<Draft>([...gaps.map((g) => gapTask(g, 'gap')), ...units.map((u): Draft => ({ kind: 'learn', subject: u.subject, title: u.title, refs: u.lessons.map((l) => l.id) }))], slots);
  }
  const twice = slots >= 2 * (gaps.length + units.length);
  const first = gaps.flatMap((g) => (twice ? [gapTask(g, 'gap'), gapTask(g, 'practice')] : [gapTask(g, 'gap')]));
  const sizes = units.length ? share(slots - first.length, units.map((u) => u.lessons.length)) : [];
  const queues = new Map<PlanSubject, Draft[]>();
  units.forEach((u, i) => {
    const q = queues.get(u.subject) ?? [];
    queues.set(u.subject, q);
    const n = Math.min(sizes[i], u.lessons.length);
    const parts = cut(u.lessons, n);
    const each = share(sizes[i], parts.map((p) => p.length));
    parts.forEach((p, k) => {
      const t = { subject: u.subject, title: n === 1 ? u.title : p.map((l) => l.title).join('; '), refs: p.map((l) => l.id) };
      q.push({ kind: 'learn', ...t });
      for (let r = 1; r < each[k]; r++) q.push({ kind: 'practice', ...t });
    });
  });
  // Take turns between subjects, always from the one that is furthest behind.
  const lists = [...queues.values()], at = lists.map(() => 0), out = [...first];
  while (lists.some((l, i) => at[i] < l.length)) {
    let best = -1;
    lists.forEach((l, i) => { if (at[i] < l.length && (best < 0 || at[i] / l.length < at[best] / lists[best].length)) best = i; });
    out.push(lists[best][at[best]++]);
  }
  return out.map((t) => [t]);
}

/** `from` is the first day to plan. `finished` holds the refs that need no more learning. */
export function buildPlan(input: PlanInput, knownGaps: string[], from: string, finished: ReadonlySet<string> = new Set()): StudyPlan {
  const dates: string[] = [];
  for (let d = from; d < input.examDate && dates.length < MAX_DAYS; d = addDays(d, 1)) if (!input.off.includes(parse(d).getDay())) dates.push(d);
  const gaps = input.subjects.includes('math') ? knownGaps.filter((g) => SKILL_BY_ID.has(g) && !finished.has(`gap:${g}`)) : [];
  const units = unitsFor(input, finished);
  const lessons = units.reduce((n, u) => n + u.lessons.length, 0);
  const n = dates.length;
  const perDay = input.minutes >= 150 ? 3 : input.minutes >= 80 ? 2 : 1;
  const mockDays = n >= 7 ? Math.max(2, Math.round(n * 0.15)) : n >= 3 ? 1 : 0;
  // With a lot of time, learning stops at two sessions per lesson and the rest goes to mixed practice.
  const learnDays = Math.min(Math.round((n - mockDays) * 0.7), Math.ceil((2 * (gaps.length + lessons)) / perDay));
  const practiceDays = n - mockDays - learnDays;
  const learning = learnDays ? learningTasks(units, gaps, learnDays * perDay) : [];
  const review = input.minutes >= 60 ? 15 : 0;
  const round5 = (x: number) => Math.max(10, Math.round(x / 5) * 5);
  let id = 0, mocks = 0, mixed = 0;
  const task = (t: Draft, minutes: number): PlanTask => ({ id: `t${id++}`, ...t, minutes });
  const mock = () => task({ kind: 'mock', subject: input.subjects[mocks++ % input.subjects.length], title: '' }, input.minutes);
  // Mixed practice goes through every unit of every subject in turn, finished ones too.
  const bySubject = input.subjects.map((s) => unitsFor({ ...input, subjects: [s] }));
  const pool = Array.from({ length: Math.max(0, ...bySubject.map((l) => l.length)) }, (_, i) => bySubject.flatMap((l) => (l.length ? [l[i % l.length]] : []))).flat();
  const days = dates.map((date, i): PlanDay => {
    if (i < learnDays) {
      const withReview = review > 0 && i % 2 === 1;
      const each = (input.minutes - (withReview ? review : 0)) / perDay;
      const tasks = learning.slice(i * perDay, (i + 1) * perDay).flatMap((group) => group.map((t) => task(t, round5(each / group.length))));
      if (withReview || !tasks.length) tasks.push(task({ kind: 'review', title: '' }, tasks.length ? review : input.minutes));
      return { date, tasks };
    }
    const p = i - learnDays;
    if (p < practiceDays) {
      // One mock exam a week keeps the timing in hand.
      if (p % 6 === 5) return { date, tasks: [mock()] };
      const tasks = Array.from({ length: perDay }, () => { const u = pool[mixed++ % Math.max(1, pool.length)]; return task({ kind: 'practice', subject: u?.subject ?? input.subjects[0], title: u?.title ?? '' }, round5((input.minutes - review) / perDay)); });
      if (review) tasks.push(task({ kind: 'review', title: '' }, review));
      return { date, tasks };
    }
    // Mock exam one day, going over it the next; the final day stays light.
    const last = i === n - 1;
    return { date, tasks: [!last && (p - practiceDays) % 2 === 0 ? mock() : task({ kind: 'review', title: '' }, last ? Math.min(45, input.minutes) : input.minutes)] };
  });
  return { ...input, version: 1, createdAt: new Date().toISOString(), days };
}

/** Keeps the days already lived and plans the rest again from `today`, without the lessons whose learning is done. */
export function replan(plan: StudyPlan, gaps: string[], today: string): StudyPlan {
  const learned = plan.days.flatMap((d) => d.tasks).filter((t) => t.done && (t.kind === 'learn' || t.kind === 'gap')).flatMap((t) => t.refs ?? []);
  // A day that has begun is history too.
  const kept = plan.days.filter((d) => d.date < today || (d.date === today && d.tasks.some((t) => t.done)));
  const from = kept.some((d) => d.date === today) ? addDays(today, 1) : today;
  const { exam, examDate, subjects, grade, minutes, off } = plan;
  const next = buildPlan({ exam, examDate, subjects, grade, minutes, off }, gaps, from, new Set(learned));
  return { ...next, createdAt: plan.createdAt, days: [...kept, ...next.days.map((d) => ({ ...d, tasks: d.tasks.map((t) => ({ ...t, id: `${today}-${t.id}` })) }))] };
}
