/**
 * Learning-progress model (Khan Academy–style mastery + activity log).
 *
 * A ProgressRecord is upserted every time a ProblemSession is saved. Records are
 * kept separately from the (capped) session history so streaks, points and
 * mastery survive after old sessions roll off the history list.
 */
import type { ProblemSession, ReasoningMode, Subject } from './socraticEngine';

export interface DayStat {
  steps: number;
  seconds: number;
  points: number;
}

export interface ProgressRecord {
  sessionId: string;
  title: string;
  subject: Subject;
  skills: string[];
  startedAt: string;
  lastActiveAt: string;
  stepsTotal: number;
  /** Steps completed by the student before any reveal. */
  studentSteps: number;
  hints: number;
  concepts: number;
  checks: number;
  corrections: number;
  revealed: boolean;
  solved: boolean;
  depth: ReasoningMode;
  timeSpentSec: number;
  points: number;
  /** Activity attributed to local calendar days (YYYY-MM-DD). */
  days: Record<string, DayStat>;
}

export type ProgressMap = Record<string, ProgressRecord>;

export type MasteryLevel = 'mastered' | 'proficient' | 'familiar' | 'attempted' | 'not_started';

export const MASTERY_POINTS: Record<MasteryLevel, number> = {
  mastered: 100,
  proficient: 80,
  familiar: 50,
  attempted: 0,
  not_started: 0,
};

/* ------------------------------------------------------------------ */
/* Skill taxonomy                                                      */
/* ------------------------------------------------------------------ */

export interface SkillDef {
  id: string;
  subject: Subject;
  /** English topic phrase sent to the problem generator. */
  topic: string;
  keywords: string[];
}

export const SKILLS: SkillDef[] = [
  {
    id: 'calc-limits',
    subject: 'calculus',
    topic: 'limits and continuity',
    keywords: ['limit', '\\lim', 'continuity', 'continuous', "l'hôpital", 'lhopital', 'giới hạn', 'liên tục', '极限', '连续'],
  },
  {
    id: 'calc-derivatives',
    subject: 'calculus',
    topic: 'derivative rules (chain, product, quotient rule)',
    keywords: ['derivative', 'differentiat', 'chain rule', 'product rule', 'quotient rule', 'd/dx', '\\frac{d', "f'(", 'đạo hàm', '导数', '求导', '链式法则'],
  },
  {
    id: 'calc-applications',
    subject: 'calculus',
    topic: 'related rates and optimization',
    keywords: ['related rate', 'optimiz', 'maximum', 'minimum', 'rate of change', 'how fast', 'tốc độ', 'cực đại', 'cực tiểu', 'tối ưu', '相关变化率', '最优化', '最大值', '最小值'],
  },
  {
    id: 'calc-integrals',
    subject: 'calculus',
    topic: 'integration techniques (substitution, integration by parts)',
    keywords: ['integral', 'integrat', '\\int', 'antiderivative', 'by parts', 'substitution', 'area under', 'tích phân', 'nguyên hàm', '积分', '原函数', '分部'],
  },
  {
    id: 'calc-series',
    subject: 'calculus',
    topic: 'sequences and series convergence',
    keywords: ['series', 'sequence', 'converge', 'diverge', 'taylor', 'maclaurin', '\\sum', 'chuỗi', 'dãy số', 'hội tụ', '级数', '数列', '收敛'],
  },
  {
    id: 'phys-kinematics',
    subject: 'physics',
    topic: 'kinematics and projectile motion',
    keywords: ['kinematic', 'velocity', 'projectile', 'displacement', 'free fall', 'launched', 'vận tốc', 'chuyển động', 'ném', 'rơi tự do', '运动学', '速度', '抛体', '位移'],
  },
  {
    id: 'phys-forces',
    subject: 'physics',
    topic: "Newton's laws, friction and inclined planes",
    keywords: ['newton', 'force', 'friction', 'incline', 'tension', 'free-body', 'normal force', '\\mu', 'lực', 'ma sát', 'mặt phẳng nghiêng', '摩擦', '斜面', '牛顿', '受力'],
  },
  {
    id: 'phys-energy',
    subject: 'physics',
    topic: 'work, energy and power',
    keywords: ['energy', 'work done', 'kinetic', 'potential', 'power', 'height', 'năng lượng', 'cơ năng', 'động năng', 'thế năng', 'công', '能量', '动能', '势能', '做功'],
  },
  {
    id: 'phys-momentum',
    subject: 'physics',
    topic: 'momentum and collisions',
    keywords: ['momentum', 'collision', 'impulse', 'bullet', 'pendulum', 'động lượng', 'va chạm', 'xung lượng', '动量', '碰撞', '冲量'],
  },
  {
    id: 'phys-oscillations',
    subject: 'physics',
    topic: 'oscillations, simple harmonic motion and waves',
    keywords: ['oscillat', 'harmonic', 'spring', 'wave', 'frequency', 'period', 'dao động', 'lò xo', 'sóng', 'tần số', 'chu kỳ', '振动', '简谐', '弹簧', '波'],
  },
  {
    id: 'phys-electricity',
    subject: 'physics',
    topic: 'electric circuits, fields and magnetism',
    keywords: ['circuit', 'current', 'voltage', 'resistor', 'capacitor', 'electric', 'magnetic', 'charge', 'mạch', 'dòng điện', 'điện áp', 'điện trở', 'từ trường', '电路', '电流', '电压', '电阻', '磁'],
  },
  {
    id: 'chem-stoich',
    subject: 'chemistry',
    topic: 'stoichiometry, limiting reagents and percent yield',
    keywords: ['stoichiom', 'limiting', 'yield', 'mole', 'molar mass', 'grams of', 'reactant', 'lượng pháp', 'hiệu suất', 'phản ứng hết', 'số mol', '化学计量', '限量', '产率', '摩尔'],
  },
  {
    id: 'chem-gases',
    subject: 'chemistry',
    topic: 'ideal gas law and gas stoichiometry',
    keywords: ['ideal gas', 'pv = nrt', 'pv=nrt', 'pressure', 'atm', 'gas law', 'khí lý tưởng', 'áp suất', '理想气体', '压强', '气体'],
  },
  {
    id: 'chem-thermo',
    subject: 'chemistry',
    topic: 'thermochemistry, enthalpy and calorimetry',
    keywords: ['enthalpy', 'calorim', 'heat', 'hess', 'thermochem', '\\delta h', 'entropy', 'gibbs', 'nhiệt', 'entanpi', '焓', '热化学', '量热'],
  },
  {
    id: 'chem-equilibrium',
    subject: 'chemistry',
    topic: 'chemical equilibrium and Le Chatelier',
    keywords: ['equilibri', 'le chatelier', 'k_c', 'k_p', 'k_{sp}', 'ice table', 'rightleftharpoons', 'cân bằng', '平衡'],
  },
  {
    id: 'chem-acidbase',
    subject: 'chemistry',
    topic: 'acids, bases, pH and buffers',
    keywords: ['ph', 'acid', 'base', 'buffer', 'k_a', 'titrat', 'henderson', 'axit', 'bazơ', 'đệm', 'chuẩn độ', '酸', '碱', '缓冲', '滴定'],
  },
  {
    id: 'it-complexity',
    subject: 'it',
    topic: 'Big-O complexity and recurrences',
    keywords: ['big-o', 'big o', 'complexity', 'recurrence', 'master theorem', '\\theta', 'asymptotic', 'o(n', 'độ phức tạp', 'truy hồi', '复杂度', '递推', '主定理'],
  },
  {
    id: 'it-datastruct',
    subject: 'it',
    topic: 'data structures, searching and sorting algorithms',
    keywords: ['binary search', 'sort', 'array', 'linked list', 'stack', 'queue', 'tree', 'graph', 'hash', 'heap', 'dijkstra', 'bfs', 'dfs', 'tìm kiếm', 'sắp xếp', 'cây', 'đồ thị', '排序', '查找', '链表', '栈', '队列', '树'],
  },
  {
    id: 'it-networking',
    subject: 'it',
    topic: 'IPv4 addressing, CIDR and subnetting',
    keywords: ['ipv4', 'ipv6', 'cidr', 'subnet', 'netmask', 'broadcast', 'host', 'tcp', 'udp', 'router', 'mạng con', 'địa chỉ ip', '子网', '网络', '广播'],
  },
  {
    id: 'it-databases',
    subject: 'it',
    topic: 'SQL queries and relational database design',
    keywords: ['sql', 'select ', 'join', 'database', 'relational', 'normaliz', 'primary key', 'cơ sở dữ liệu', '数据库', '关系'],
  },
  {
    id: 'it-logic',
    subject: 'it',
    topic: 'Boolean logic and logic gates',
    keywords: ['boolean', 'de morgan', 'truth table', 'logic gate', 'xor', 'nand', '\\neg', '\\land', '\\lor', 'bảng chân trị', 'logic', '布尔', '真值表', '逻辑'],
  },
  {
    id: 'it-programming',
    subject: 'it',
    topic: 'programming and debugging',
    keywords: ['```', 'debug', 'program', 'compile', 'function', 'loop', 'python', 'c++', 'javascript', 'gỡ lỗi', 'chương trình', '调试', '程序'],
  },
];

const MIXED_SKILL: Record<Subject, string> = {
  calculus: 'calc-mixed',
  physics: 'phys-mixed',
  chemistry: 'chem-mixed',
  it: 'it-mixed',
};

const MIXED_TOPIC: Record<Subject, string> = {
  calculus: 'mixed calculus',
  physics: 'mixed physics',
  chemistry: 'mixed chemistry',
  it: 'mixed computer science',
};

export function skillsForSubject(subject: Subject): SkillDef[] {
  return [
    ...SKILLS.filter((s) => s.subject === subject),
    { id: MIXED_SKILL[subject], subject, topic: MIXED_TOPIC[subject], keywords: [] },
  ];
}

export function findSkill(id: string): SkillDef | undefined {
  if (id.endsWith('-mixed')) {
    const subject = (Object.keys(MIXED_SKILL) as Subject[]).find((s) => MIXED_SKILL[s] === id);
    return subject ? skillsForSubject(subject).find((s) => s.id === id) : undefined;
  }
  return SKILLS.find((s) => s.id === id);
}

/** Map a session to up to two skills of its subject by keyword hits. */
export function detectSkills(session: Pick<ProblemSession, 'subject' | 'title' | 'problemText' | 'corePrinciple' | 'steps'>): string[] {
  const haystack = [
    session.title,
    session.problemText,
    session.corePrinciple,
    ...session.steps.map((s) => `${s.title} ${s.concept}`),
  ]
    .join(' \n ')
    .toLowerCase();

  const scored = SKILLS.filter((s) => s.subject === session.subject)
    .map((skill) => ({
      id: skill.id,
      score: skill.keywords.reduce((acc, kw) => {
        // Short latin keywords (e.g. "ph") must be whole words to avoid false positives.
        if (/^[a-z]{1,3}$/.test(kw)) {
          return acc + (new RegExp(`(^|[^a-z])${kw}([^a-z]|$)`).test(haystack) ? 1 : 0);
        }
        return acc + (haystack.includes(kw) ? 1 : 0);
      }, 0),
    }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) return [MIXED_SKILL[session.subject]];
  const top = scored[0].score;
  return scored
    .filter((s) => s.score >= Math.max(1, top - 1))
    .slice(0, 2)
    .map((s) => s.id);
}

/* ------------------------------------------------------------------ */
/* Record maintenance                                                  */
/* ------------------------------------------------------------------ */

export function localDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const MAX_GAP_SEC = 300;

export function estimateTimeSpentSec(session: Pick<ProblemSession, 'messages'>): number {
  let total = 0;
  for (let i = 1; i < session.messages.length; i++) {
    const prev = Date.parse(session.messages[i - 1].timestamp);
    const cur = Date.parse(session.messages[i].timestamp);
    if (Number.isFinite(prev) && Number.isFinite(cur) && cur > prev) {
      total += Math.min(MAX_GAP_SEC, (cur - prev) / 1000);
    }
  }
  return Math.round(total);
}

export function computeRecordPoints(r: Pick<ProgressRecord, 'studentSteps' | 'solved' | 'hints' | 'depth'>): number {
  let pts = r.studentSteps * 10;
  if (r.solved) pts += 50;
  if (r.solved && r.hints === 0) pts += 25;
  if (r.depth === 'very_hard') pts = Math.round(pts * 1.5);
  return pts;
}

/** Returns the updated record for a session (pure). */
export function updateProgressRecord(
  prev: ProgressRecord | undefined,
  session: ProblemSession,
  now: Date = new Date()
): ProgressRecord {
  const students = session.messages.filter((m) => m.role === 'student');
  const tutors = session.messages.filter((m) => m.role === 'tutor');
  const revealed = Boolean(prev?.revealed) || students.some((m) => m.actionIntent === 'reveal_solution');
  const completed = session.steps.filter((s) => s.status === 'completed').length;
  const studentSteps = revealed ? Math.min(prev?.studentSteps ?? 0, completed) : completed;
  const hints = students.filter((m) => m.actionIntent === 'smaller_hint').length;
  const depth: ReasoningMode = session.reasoningMode ?? 'standard';
  const solved = session.isFinalSolved && !revealed;
  const timeSpentSec = estimateTimeSpentSec(session);
  const points = computeRecordPoints({ studentSteps, solved, hints, depth });

  const days: Record<string, DayStat> = { ...(prev?.days ?? {}) };
  const deltaSteps = Math.max(0, studentSteps - (prev?.studentSteps ?? 0));
  const deltaSec = Math.max(0, timeSpentSec - (prev?.timeSpentSec ?? 0));
  const deltaPts = Math.max(0, points - (prev?.points ?? 0));
  if (!prev || deltaSteps > 0 || deltaSec > 0 || deltaPts > 0) {
    const key = localDayKey(now);
    const today = days[key] ?? { steps: 0, seconds: 0, points: 0 };
    days[key] = {
      steps: today.steps + deltaSteps,
      seconds: today.seconds + deltaSec,
      points: today.points + deltaPts,
    };
  }

  const firstTs = session.messages[0]?.timestamp ?? now.toISOString();
  const skills =
    prev && prev.title === session.title && prev.skills.length > 0 && prev.stepsTotal === session.steps.length
      ? prev.skills
      : detectSkills(session);

  return {
    sessionId: session.id,
    title: session.title,
    subject: session.subject,
    skills,
    startedAt: prev?.startedAt ?? firstTs,
    lastActiveAt: deltaSec > 0 || deltaSteps > 0 || !prev ? now.toISOString() : prev.lastActiveAt,
    stepsTotal: session.steps.length,
    studentSteps,
    hints,
    concepts: students.filter((m) => m.actionIntent === 'ask_concept').length,
    checks: students.filter((m) => m.actionIntent === 'check_step').length,
    corrections: tutors.filter((m) => m.assessment === 'needs_correction').length,
    revealed,
    solved,
    depth,
    timeSpentSec,
    points,
    days,
  };
}

/* ------------------------------------------------------------------ */
/* Aggregates                                                          */
/* ------------------------------------------------------------------ */

export function aggregateDays(progress: ProgressMap): Map<string, DayStat> {
  const map = new Map<string, DayStat>();
  for (const rec of Object.values(progress)) {
    for (const [day, stat] of Object.entries(rec.days)) {
      const cur = map.get(day) ?? { steps: 0, seconds: 0, points: 0 };
      map.set(day, {
        steps: cur.steps + stat.steps,
        seconds: cur.seconds + stat.seconds,
        points: cur.points + stat.points,
      });
    }
  }
  return map;
}

function addDays(date: Date, n: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

/** Current streak counts today if active, otherwise ends yesterday. */
export function computeStreak(activeDays: Set<string>, now: Date = new Date()): { current: number; longest: number } {
  let current = 0;
  let cursor = activeDays.has(localDayKey(now)) ? now : addDays(now, -1);
  while (activeDays.has(localDayKey(cursor))) {
    current += 1;
    cursor = addDays(cursor, -1);
  }
  const sorted = [...activeDays].sort();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const day of sorted) {
    if (prev && localDayKey(addDays(new Date(`${prev}T12:00:00`), 1)) === day) run += 1;
    else run = 1;
    longest = Math.max(longest, run);
    prev = day;
  }
  return { current, longest: Math.max(longest, current) };
}

export function levelFromPoints(points: number): { level: number; floor: number; next: number } {
  const level = Math.floor(Math.sqrt(points / 50)) + 1;
  return { level, floor: 50 * (level - 1) ** 2, next: 50 * level ** 2 };
}

export interface SkillMastery {
  skill: SkillDef;
  level: MasteryLevel;
  score: number;
  sessions: number;
  lastPracticed: string | null;
}

function recordPerformance(r: ProgressRecord): number {
  if (r.solved) {
    if (r.hints === 0 && r.corrections <= 1) return 100;
    if (r.hints <= 2) return 80;
    return 60;
  }
  const ratio = r.stepsTotal > 0 ? r.studentSteps / r.stepsTotal : 0;
  if (r.revealed) return ratio >= 0.5 ? 40 : 15;
  return Math.max(10, Math.round(ratio * 50));
}

export function computeSkillMastery(skill: SkillDef, records: ProgressRecord[]): SkillMastery {
  const mine = records
    .filter((r) => r.skills.includes(skill.id))
    .sort((a, b) => Date.parse(b.lastActiveAt) - Date.parse(a.lastActiveAt));
  if (mine.length === 0) {
    return { skill, level: 'not_started', score: 0, sessions: 0, lastPracticed: null };
  }
  const recent = mine.slice(0, 3).map(recordPerformance);
  const score = Math.round(0.6 * Math.max(...recent) + 0.4 * recent[0]);
  const independentSolves = mine.filter((r) => r.solved && r.hints <= 1).length;
  let level: MasteryLevel = 'attempted';
  if (score >= 90 && independentSolves >= 2) level = 'mastered';
  else if (score >= 70) level = 'proficient';
  else if (score >= 45) level = 'familiar';
  return { skill, level, score, sessions: mine.length, lastPracticed: mine[0].lastActiveAt };
}

export interface CourseMastery {
  subject: Subject;
  skills: SkillMastery[];
  percent: number;
  counts: Record<MasteryLevel, number>;
}

export function computeCourseMastery(subject: Subject, progress: ProgressMap): CourseMastery {
  const records = Object.values(progress).filter((r) => r.subject === subject);
  const skills = skillsForSubject(subject).map((s) => computeSkillMastery(s, records));
  const counts: Record<MasteryLevel, number> = {
    mastered: 0,
    proficient: 0,
    familiar: 0,
    attempted: 0,
    not_started: 0,
  };
  let pts = 0;
  for (const s of skills) {
    counts[s.level] += 1;
    pts += MASTERY_POINTS[s.level];
  }
  return { subject, skills, counts, percent: Math.round((pts / (skills.length * 100)) * 100) };
}

export interface ProgressSummary {
  points: number;
  solved: number;
  steps: number;
  seconds: number;
  streak: number;
  longestStreak: number;
  todaySteps: number;
  subjects: Set<Subject>;
  days: Map<string, DayStat>;
}

export function summarizeProgress(progress: ProgressMap, now: Date = new Date()): ProgressSummary {
  const records = Object.values(progress);
  const days = aggregateDays(progress);
  const active = new Set([...days.entries()].filter(([, s]) => s.steps > 0 || s.seconds > 0 || s.points > 0).map(([d]) => d));
  for (const r of records) active.add(localDayKey(new Date(r.startedAt)));
  const { current, longest } = computeStreak(active, now);
  return {
    points: records.reduce((a, r) => a + r.points, 0),
    solved: records.filter((r) => r.solved).length,
    steps: records.reduce((a, r) => a + r.studentSteps, 0),
    seconds: records.reduce((a, r) => a + r.timeSpentSec, 0),
    streak: current,
    longestStreak: longest,
    todaySteps: days.get(localDayKey(now))?.steps ?? 0,
    subjects: new Set(records.map((r) => r.subject)),
    days,
  };
}

/* ------------------------------------------------------------------ */
/* Badges                                                              */
/* ------------------------------------------------------------------ */

export type BadgeId =
  | 'first_step'
  | 'first_solve'
  | 'solver_10'
  | 'no_hint'
  | 'streak_3'
  | 'streak_7'
  | 'explorer'
  | 'deep_thinker'
  | 'master'
  | 'century'
  | 'night_owl'
  | 'energized';

export interface BadgeStatus {
  id: BadgeId;
  earned: boolean;
  current: number;
  target: number;
}

export function computeBadges(progress: ProgressMap, now: Date = new Date()): BadgeStatus[] {
  const records = Object.values(progress);
  const summary = summarizeProgress(progress, now);
  const mastered = (['calculus', 'physics', 'chemistry', 'it'] as Subject[]).some((s) =>
    computeCourseMastery(s, progress).skills.some((k) => k.level === 'mastered')
  );
  const nightOwl = records.some((r) => {
    const h = new Date(r.lastActiveAt).getHours();
    return h >= 22 || h < 4;
  });
  const b = (id: BadgeId, current: number, target: number): BadgeStatus => ({
    id,
    current: Math.min(current, target),
    target,
    earned: current >= target,
  });
  return [
    b('first_step', summary.steps, 1),
    b('first_solve', summary.solved, 1),
    b('solver_10', summary.solved, 10),
    b('no_hint', records.filter((r) => r.solved && r.hints === 0).length, 1),
    b('streak_3', summary.longestStreak, 3),
    b('streak_7', summary.longestStreak, 7),
    b('explorer', summary.subjects.size, 4),
    b('deep_thinker', records.filter((r) => r.solved && r.depth === 'very_hard').length, 1),
    b('master', mastered ? 1 : 0, 1),
    b('century', summary.steps, 100),
    b('night_owl', nightOwl ? 1 : 0, 1),
    b('energized', summary.points, 1000),
  ];
}

/* ------------------------------------------------------------------ */
/* Recommendations                                                     */
/* ------------------------------------------------------------------ */

export interface Recommendation {
  skill: SkillDef;
  level: MasteryLevel;
  reason: 'improve' | 'new';
}

export function recommendSkills(progress: ProgressMap, limit = 3): Recommendation[] {
  const records = Object.values(progress);
  if (records.length === 0) return [];
  const studied = new Set(records.map((r) => r.subject));
  const out: Recommendation[] = [];
  const all = (['calculus', 'physics', 'chemistry', 'it'] as Subject[])
    .filter((s) => studied.has(s))
    .flatMap((s) => computeCourseMastery(s, progress).skills)
    .filter((m) => !m.skill.id.endsWith('-mixed'));

  const toImprove = all
    .filter((m) => m.level === 'attempted' || m.level === 'familiar')
    .sort((a, b) => a.score - b.score);
  for (const m of toImprove) out.push({ skill: m.skill, level: m.level, reason: 'improve' });

  const fresh = all.filter((m) => m.level === 'not_started');
  for (const m of fresh) out.push({ skill: m.skill, level: m.level, reason: 'new' });

  // Interleave subjects so one course does not dominate the list.
  const seen = new Set<Subject>();
  const first = out.filter((r) => (seen.has(r.skill.subject) ? false : (seen.add(r.skill.subject), true)));
  const rest = out.filter((r) => !first.includes(r));
  return [...first, ...rest].slice(0, limit);
}

/**
 * Create records for sessions saved before progress tracking existed, so a
 * returning learner's earlier work still counts toward streaks and mastery.
 * Returns the same object when nothing was missing.
 */
export function backfillProgress(history: ProblemSession[], progress: ProgressMap): ProgressMap {
  let out: ProgressMap | null = null;
  for (const session of history) {
    if (progress[session.id] || !Array.isArray(session.messages) || session.messages.length === 0) continue;
    out = out ?? { ...progress };
    const at = new Date(session.updatedAt);
    out[session.id] = updateProgressRecord(undefined, session, Number.isNaN(at.getTime()) ? new Date() : at);
  }
  return out ?? progress;
}

/** Merge two progress maps, keeping the record with the most recent activity. */
export function mergeProgress(a: ProgressMap, b: ProgressMap): ProgressMap {
  const out: ProgressMap = { ...a };
  for (const [id, rec] of Object.entries(b)) {
    const cur = out[id];
    if (!cur || Date.parse(rec.lastActiveAt) > Date.parse(cur.lastActiveAt)) out[id] = rec;
  }
  return out;
}
