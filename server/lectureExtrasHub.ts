/**
 * Extra practice for every lecture:
 *   - quiz questions: the hand-written ones plus Gemini-written ones until there are 10,
 *   - exercises: Gemini-written problems (graded by AI through ExerciseHub) and, for CS,
 *     Codeforces problems picked by tag and rating.
 *
 *   GET    /api/lecture/:id/quiz                 -> { questions: [{q,o}], total, ai, generating }
 *   GET    /api/lecture/:id/exercises            -> { ai: [...], cf: [...], cfSearch, generating }
 *   POST   /api/admin/lecture/:id/regenerate     { kind: 'quiz' | 'exercises' } (admin)
 *   DELETE /api/admin/lecture/:id/quiz/:index    remove one AI question (admin)
 *
 * AI content is generated once per lecture on first request, then stored in
 * DATA_DIR/lecture-extras.json so every student sees the same set.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Express, Request, Response } from 'express';
import { readJson, writeJsonAtomic, type AccountStore, type StoredUser } from './accountStore.ts';
import type { Exercise } from './exerciseHub.ts';

type AiJson = (args: { system: string; prompt: string; schema: unknown; deep?: boolean }) => Promise<string>;
export interface QuizQuestion { q: string; o: string[]; a: number; e: string }
export interface LectureMeta { id: string; subject: string; group: string; level: number; title: string; summary: string; headings: string[] }

interface CfProblem { c: number; i: string; n: string; r?: number; t: string[] }

const QUIZ_TARGET = 10;
const EX_TARGET: Record<string, number> = { cs: 6, math: 12, physics: 12, chemistry: 12, ai: 8 };
const CF_COUNT = 10;
const WAIT_MS = 28_000;
const RETRY_AFTER_FAIL_MS = 10 * 60_000;
const SUBJECT_VI: Record<string, string> = { cs: 'Tin học', math: 'Toán học', physics: 'Vật lý', chemistry: 'Hóa học', ai: 'Trí tuệ nhân tạo' };

/** Codeforces tags and rating window per lecture (falls back to the lecture group). */
const CF_BY_GROUP: Record<string, [string[], number, number]> = {
  basics: [['implementation', 'sortings'], 800, 1300],
  techniques: [['two pointers', 'binary search'], 1100, 1700],
  paradigms: [['dp', 'greedy'], 1100, 1800],
  structures: [['trees', 'graphs'], 1300, 1900],
  ds: [['data structures'], 1700, 2400],
  graphs: [['graphs'], 1700, 2400],
  strings: [['strings', 'string suffix structures'], 1600, 2400],
  'dp-adv': [['dp'], 1900, 2600],
  'math-cp': [['math', 'number theory', 'combinatorics'], 1600, 2400],
  geometry: [['geometry'], 1700, 2500],
  contest: [['constructive algorithms'], 1400, 2200],
};
const CF_BY_ID: Record<string, [string[], number, number]> = {
  complexity: [['brute force'], 800, 1200], stl: [['data structures', 'implementation'], 900, 1400], sorting: [['sortings'], 800, 1300],
  'prefix-sum': [['implementation', 'data structures'], 1000, 1500], 'difference-array': [['data structures', 'implementation'], 1200, 1700],
  'two-pointers': [['two pointers'], 1100, 1700], 'binary-search': [['binary search'], 1100, 1700], 'binary-search-answer': [['binary search'], 1400, 2100],
  sieve: [['number theory'], 1100, 1700], 'bitmask-bitset': [['bitmasks'], 1300, 2000], backtracking: [['brute force'], 1000, 1600],
  greedy: [['greedy'], 1000, 1600], dp: [['dp'], 1100, 1700], 'classic-dp': [['dp'], 1300, 1900], 'divide-and-conquer': [['divide and conquer'], 1600, 2300],
  graph: [['dfs and similar', 'graphs'], 1100, 1700], 'bfs-variants': [['shortest paths', 'graphs'], 1400, 2000], 'topo-sort-dag': [['graphs', 'dp'], 1500, 2100],
  trees: [['trees'], 1300, 1900], dsu: [['dsu'], 1400, 2100], 'rollback-dsu': [['dsu', 'divide and conquer'], 2200, 2800],
  'segment-tree': [['data structures'], 1600, 2100], 'lazy-propagation': [['data structures'], 1900, 2400], fenwick: [['data structures'], 1500, 2100],
  'shortest-paths': [['shortest paths'], 1500, 2200], mst: [['graphs', 'dsu'], 1600, 2200], 'scc-2sat': [['2-sat', 'graphs'], 1900, 2600],
  lca: [['trees'], 1700, 2300], 'bridges-euler': [['graphs', 'dfs and similar'], 1800, 2400], 'max-flow': [['flows'], 2000, 2700], matching: [['graph matchings'], 1900, 2600],
  'string-hashing': [['hashing', 'strings'], 1500, 2200], 'kmp-z': [['strings'], 1500, 2200], 'suffix-array': [['string suffix structures'], 2000, 2700],
  'aho-corasick': [['strings'], 2000, 2700], 'dp-bitmask': [['bitmasks', 'dp'], 1700, 2400], 'dp-tree': [['trees', 'dp'], 1700, 2400], 'dp-digit': [['dp', 'math'], 1700, 2400],
  'dp-optimization': [['dp', 'data structures'], 2100, 2800], 'modular-combinatorics': [['combinatorics'], 1500, 2200], 'number-theory-cp': [['number theory'], 1500, 2200],
  'matrix-power': [['matrices'], 1700, 2400], 'fft-ntt': [['fft'], 2100, 2800], 'game-theory': [['games'], 1500, 2300], 'probability-expected': [['probabilities'], 1700, 2400],
  'expected-value-dp': [['probabilities', 'dp'], 1800, 2500], 'li-chao-tree': [['data structures', 'geometry'], 2200, 2800], 'slope-trick': [['dp', 'data structures'], 2200, 2900],
  'open-close-interval-dp': [['dp', 'combinatorics'], 2100, 2800], 'broken-profile-dp': [['bitmasks', 'dp'], 2000, 2700], 'dfs-tree': [['dfs and similar', 'graphs'], 1900, 2600],
  'planar-graphs': [['graphs', 'geometry'], 2200, 3000], heuristics: [['constructive algorithms'], 1800, 2600], 'communication-problems': [['interactive', 'constructive algorithms'], 1800, 2600],
  'primality-factorization': [['number theory', 'math'], 1900, 2700], 'montgomery-barrett': [['math', 'number theory'], 2000, 2800], 'hungarian-assignment': [['graph matchings', 'flows'], 2000, 2800],
  'gomory-hu': [['flows'], 2400, 3200], 'kd-tree': [['data structures', 'geometry'], 2200, 2900], 'tree-isomorphism-advanced': [['trees', 'hashing'], 1900, 2700],
  'exchange-argument': [['greedy', 'sortings'], 1500, 2200], 'amortized-analysis': [['data structures', 'two pointers'], 1500, 2200], 'polygon-geometry': [['geometry'], 1700, 2500],
  'polynomial-advanced': [['fft', 'math'], 2300, 3100], constructive: [['constructive algorithms'], 1300, 2100], interactive: [['interactive'], 1400, 2200],
  'convex-hull': [['geometry'], 1800, 2500], 'geometry-basics': [['geometry'], 1500, 2200], 'meet-in-the-middle': [['meet-in-the-middle'], 1800, 2500],
  'ternary-search': [['ternary search'], 1500, 2200], 'game-theory-adv': [['games'], 2000, 2700], 'gauss-xor-basis': [['math', 'bitmasks'], 1900, 2600],
};

const bearer = (req: Request) => (req.headers.authorization ?? '').replace(/^Bearer\s+/, '');
const s = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const hash = (x: string) => crypto.createHash('sha1').update(x).digest().readUInt32BE(0);

export interface LectureExtrasOptions {
  ai: AiJson | null;
  mcqSchema: unknown;
  exSchema: unknown;
  isAdmin: (u: StoredUser) => boolean;
  lectures: LectureMeta[];
  baseQuiz: (id: string) => QuizQuestion[];
  addExercises: (items: Exercise[]) => void;
  findExercise: (id: string) => Exercise | undefined;
}

interface Store {
  quiz: Record<string, QuizQuestion[]>;
  ex: Record<string, string[]>;
}

export class LectureExtrasHub {
  private file: string;
  private cfFile: string;
  private data: Store;
  private meta = new Map<string, LectureMeta>();
  private inflight = new Map<string, Promise<void>>();
  private failedAt = new Map<string, number>();
  private cf: CfProblem[] | null = null;
  private cfLoading: Promise<void> | null = null;
  private cfFetchedAt = 0;
  private running = 0;
  private queue: Array<() => void> = [];
  private store: AccountStore;
  private opts: LectureExtrasOptions;

  constructor(dataDir: string, store: AccountStore, opts: LectureExtrasOptions) {
    this.store = store;
    this.opts = opts;
    this.file = path.join(dataDir, 'lecture-extras.json');
    this.cfFile = path.join(dataDir, 'cache-codeforces.json');
    this.data = readJson<Store>(this.file, { quiz: {}, ex: {} });
    this.data.quiz ??= {};
    this.data.ex ??= {};
    for (const l of opts.lectures) this.meta.set(l.id, l);
  }

  /** AI-written questions appended after the hand-written ones (used for grading too). */
  extraQuiz(id: string): QuizQuestion[] {
    return this.data.quiz[id] ?? [];
  }

  private save() {
    writeJsonAtomic(this.file, this.data);
  }

  /** At most two Gemini calls at a time across all lectures. */
  private async slot<T>(fn: () => Promise<T>): Promise<T> {
    if (this.running >= 2) await new Promise<void>((r) => this.queue.push(r));
    this.running++;
    try {
      return await fn();
    } finally {
      this.running--;
      this.queue.shift()?.();
    }
  }

  private once(key: string, fn: () => Promise<void>): Promise<void> {
    const cur = this.inflight.get(key);
    if (cur) return cur;
    const p = this.slot(fn)
      .catch((err) => {
        this.failedAt.set(key, Date.now());
        console.warn(`[lecture-extras] ${key} failed:`, err instanceof Error ? err.message : err);
      })
      .finally(() => this.inflight.delete(key));
    this.inflight.set(key, p);
    return p;
  }

  private canTry(key: string) {
    return !!this.opts.ai && Date.now() - (this.failedAt.get(key) ?? 0) > RETRY_AFTER_FAIL_MS;
  }

  private context(l: LectureMeta) {
    return [
      `Môn: ${SUBJECT_VI[l.subject] ?? l.subject}. Bài giảng: "${l.title}" (mức ${l.level === 1 ? 'cơ bản' : l.level === 2 ? 'trung bình' : 'nâng cao / chuyên'}).`,
      `Tóm tắt: ${l.summary}`,
      l.headings.length ? `Các mục chính: ${l.headings.join('; ')}.` : '',
    ].filter(Boolean).join('\n');
  }

  private async genQuiz(l: LectureMeta, need: number) {
    const base = this.opts.baseQuiz(l.id).map((q) => q.q);
    const text = await this.opts.ai!({
      system: 'Bạn là giáo viên giỏi ở Việt Nam, ra câu hỏi trắc nghiệm chính xác tuyệt đối, mỗi câu đúng một đáp án. Tự giải lại từng câu trước khi trả lời. Công thức viết LaTeX trong $...$. Trả về JSON đúng schema.',
      prompt: [
        this.context(l),
        `Soạn ${need} câu hỏi trắc nghiệm MỚI bằng tiếng Việt, mỗi câu 4 lựa chọn, kiểm tra hiểu bài một cách tổng hợp: khái niệm, công thức, tính toán ngắn, nhận diện ứng dụng, lỗi hay gặp.`,
        'Trộn mức độ: khoảng một nửa nhận biết – thông hiểu, một nửa vận dụng. Vị trí đáp án đúng phân bố đều A, B, C, D.',
        base.length ? `KHÔNG lặp lại các câu đã có:\n- ${base.join('\n- ')}` : '',
      ].filter(Boolean).join('\n\n'),
      schema: this.opts.mcqSchema,
    });
    const parsed = JSON.parse(text) as { questions?: unknown[] };
    const clean: QuizQuestion[] = [];
    for (const raw of parsed.questions ?? []) {
      const q = raw as Record<string, unknown>;
      const o = Array.isArray(q.o) ? q.o.map((x) => s(x, 400)).filter(Boolean) : [];
      const a = Number(q.a);
      if (!s(q.q, 10) || o.length !== 4 || !Number.isInteger(a) || a < 0 || a > 3) continue;
      clean.push({ q: s(q.q, 1200), o, a, e: s(q.e, 1200) });
    }
    if (!clean.length) throw new Error('no valid questions');
    this.data.quiz[l.id] = [...(this.data.quiz[l.id] ?? []), ...clean].slice(0, Math.max(0, QUIZ_TARGET - base.length) + 2);
    this.save();
  }

  private async genExercises(l: LectureMeta, need: number) {
    const have = (this.data.ex[l.id] ?? []).map((id) => this.opts.findExercise(id)?.title).filter(Boolean);
    const levels = l.level === 1 ? 'khoảng 5 bài cơ bản, 5 bài vận dụng, 2 bài vận dụng cao' : l.level === 2 ? 'khoảng 3 bài cơ bản, 6 bài vận dụng, 3 bài vận dụng cao' : 'chủ yếu vận dụng và vận dụng cao, mức thi học sinh giỏi / olympic';
    const csHint = l.subject === 'cs' ? 'Đây là bài tập TỰ LUẬN về thuật toán (không phải bài nộp code): mô phỏng thuật toán trên dữ liệu nhỏ, tính độ phức tạp, chứng minh tính đúng, thiết kế trạng thái DP, tìm phản ví dụ. Mỗi bài có đáp số kiểm tra được.' : '';
    const text = await this.opts.ai!({
      system: 'Bạn là giáo viên giỏi, ra đề chuẩn xác, đúng chương trình, không sai kiến thức. Luôn tự giải lại để kiểm tra đáp số. Công thức viết LaTeX trong $...$. Trả về JSON đúng schema.',
      prompt: [
        this.context(l),
        `Soạn ${need} bài tập MỚI bằng tiếng Việt bám sát bài giảng này, ${levels}. Sắp xếp từ dễ đến khó.`,
        'Mỗi bài rõ ràng, đủ dữ kiện, có đáp số duy nhất. Ghi đáp số ngắn vào answer, lời giải đầy đủ từng bước vào solution, mức độ 1–3 vào level.',
        csHint,
        have.length ? `Không trùng các bài đã có: ${have.join('; ')}.` : '',
      ].filter(Boolean).join('\n\n'),
      schema: this.opts.exSchema,
      deep: l.level === 3,
    });
    const parsed = JSON.parse(text) as { exercises?: unknown[] };
    const items: Exercise[] = [];
    for (const raw of parsed.exercises ?? []) {
      const g = raw as Record<string, unknown>;
      const statement = s(g.statement, 6000);
      if (!statement) continue;
      const lv = [1, 2, 3].includes(Number(g.level)) ? (Number(g.level) as 1 | 2 | 3) : 2;
      items.push({
        id: `lx-${crypto.randomBytes(6).toString('base64url')}`,
        subject: (['math', 'physics', 'chemistry'].includes(l.subject) ? l.subject : 'math') as Exercise['subject'],
        track: l.level === 3 ? 'chuyen' : 'pt',
        topic: l.title,
        level: lv,
        title: s(g.title, 160) || l.title,
        statement,
        answer: s(g.answer, 2000),
        solution: s(g.solution, 12000),
        source: 'ai',
        createdAt: new Date().toISOString(),
      });
    }
    if (!items.length) throw new Error('no valid exercises');
    this.opts.addExercises(items);
    this.data.ex[l.id] = [...(this.data.ex[l.id] ?? []), ...items.map((e) => e.id)];
    this.save();
  }

  private async waitFor(p: Promise<void> | undefined) {
    if (!p) return false;
    let timer: NodeJS.Timeout | undefined;
    const done = await Promise.race([p.then(() => true), new Promise<boolean>((r) => { timer = setTimeout(() => r(false), WAIT_MS); })]);
    clearTimeout(timer);
    return !done;
  }

  /* ------------------------------ Codeforces ------------------------------ */
  private async loadCf() {
    if (this.cf && Date.now() - this.cfFetchedAt < 24 * 3600_000) return;
    if (this.cfLoading) return this.cfLoading;
    this.cfLoading = (async () => {
      try {
        const st = fs.statSync(this.cfFile);
        if (!this.cf && Date.now() - st.mtimeMs < 7 * 24 * 3600_000) {
          this.cf = JSON.parse(fs.readFileSync(this.cfFile, 'utf-8')) as CfProblem[];
          this.cfFetchedAt = st.mtimeMs;
          if (Date.now() - st.mtimeMs < 24 * 3600_000) return;
        }
      } catch { /* no cache yet */ }
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 20_000);
        const r = await fetch('https://codeforces.com/api/problemset.problems', { signal: ctrl.signal });
        clearTimeout(t);
        const j = (await r.json()) as { status: string; result?: { problems: Array<{ contestId?: number; index: string; name: string; rating?: number; tags: string[] }> } };
        if (j.status !== 'OK' || !j.result) throw new Error('bad response');
        this.cf = j.result.problems.filter((p) => p.contestId && p.rating).map((p) => ({ c: p.contestId!, i: p.index, n: p.name, r: p.rating, t: p.tags }));
        this.cfFetchedAt = Date.now();
        // Plain write: a cache, not user data, so it is not mirrored to the database.
        fs.writeFileSync(this.cfFile, JSON.stringify(this.cf));
      } catch (err) {
        console.warn('[lecture-extras] codeforces fetch failed:', err instanceof Error ? err.message : err);
      }
    })().finally(() => { this.cfLoading = null; });
    return this.cfLoading;
  }

  private cfFor(l: LectureMeta) {
    const [tags, lo, hi] = CF_BY_ID[l.id] ?? CF_BY_GROUP[l.group] ?? [['implementation'], 800, 1600];
    const search = `https://codeforces.com/problemset?tags=${encodeURIComponent(`${tags[0]},${lo}-${hi}`)}`;
    if (!this.cf) return { cf: [], cfSearch: search, cfTags: tags, cfRange: [lo, hi] };
    const pool = this.cf.filter((p) => p.r! >= lo && p.r! <= hi && tags.some((t) => p.t.includes(t)) && !p.t.includes('*special'));
    // Deterministic per lecture, spread over the rating window, easiest first.
    const picked = pool.map((p) => ({ p, h: hash(`${l.id}:${p.c}${p.i}`) })).sort((a, b) => a.h - b.h).slice(0, CF_COUNT * 3).map((x) => x.p);
    const buckets = new Map<number, CfProblem[]>();
    for (const p of picked) { const k = Math.floor((p.r! - lo) / Math.max(100, (hi - lo) / 5)); buckets.set(k, [...(buckets.get(k) ?? []), p]); }
    const out: CfProblem[] = [];
    while (out.length < CF_COUNT && [...buckets.values()].some((b) => b.length)) for (const b of buckets.values()) { const p = b.shift(); if (p && out.length < CF_COUNT) out.push(p); }
    out.sort((a, b) => a.r! - b.r!);
    return { cf: out.map((p) => ({ contestId: p.c, index: p.i, name: p.n, rating: p.r, tags: p.t.slice(0, 4), url: `https://codeforces.com/problemset/problem/${p.c}/${p.i}` })), cfSearch: search, cfTags: tags, cfRange: [lo, hi] };
  }

  /* ------------------------------ routes ------------------------------ */
  register(app: Express) {
    app.get('/api/lecture/:id/quiz', async (req, res) => {
      const l = this.meta.get(req.params.id);
      if (!l) return void res.status(404).json({ error: 'unknown_lecture' });
      const base = this.opts.baseQuiz(l.id);
      const need = QUIZ_TARGET - base.length - this.extraQuiz(l.id).length;
      let generating = false;
      if (need > 0 && this.canTry(`q:${l.id}`)) generating = await this.waitFor(this.once(`q:${l.id}`, () => this.genQuiz(l, need)));
      const all = [...base, ...this.extraQuiz(l.id)];
      res.json({ questions: all.map((q) => ({ q: q.q, o: q.o })), total: all.length, ai: all.length - base.length, generating, aiAvailable: !!this.opts.ai });
    });

    app.get('/api/lecture/:id/exercises', async (req, res) => {
      const l = this.meta.get(req.params.id);
      if (!l) return void res.status(404).json({ error: 'unknown_lecture' });
      const target = EX_TARGET[l.subject] ?? 10;
      const have = (this.data.ex[l.id] ?? []).filter((id) => this.opts.findExercise(id)).length;
      let generating = false;
      const cfP = l.subject === 'cs' ? this.loadCf() : Promise.resolve();
      if (have < target && this.canTry(`x:${l.id}`)) generating = await this.waitFor(this.once(`x:${l.id}`, () => this.genExercises(l, target - have)));
      await Promise.race([cfP, new Promise((r) => setTimeout(r, 8000))]);
      const ai = (this.data.ex[l.id] ?? []).map((id) => this.opts.findExercise(id)).filter(Boolean).map((e) => ({ id: e!.id, title: e!.title, statement: e!.statement, level: e!.level }));
      res.json({ ai, ...(l.subject === 'cs' ? this.cfFor(l) : { cf: [] }), generating, aiAvailable: !!this.opts.ai });
    });

    const admin = (req: Request, res: Response) => {
      const u = (res.locals as { adminUser?: StoredUser | null }).adminUser ?? this.store.resolveToken(bearer(req))?.user ?? null;
      if (!u || !this.opts.isAdmin(u)) { res.status(403).json({ error: 'forbidden' }); return null; }
      return u;
    };
    app.post('/api/admin/lecture/:id/regenerate', async (req, res) => {
      if (!admin(req, res)) return;
      const l = this.meta.get(req.params.id);
      if (!l) return void res.status(404).json({ error: 'unknown_lecture' });
      if (!this.opts.ai) return void res.status(503).json({ error: 'ai_unavailable' });
      const kind = (req.body as { kind?: string } | undefined)?.kind === 'exercises' ? 'exercises' : 'quiz';
      this.failedAt.delete(`${kind === 'quiz' ? 'q' : 'x'}:${l.id}`);
      if (kind === 'quiz') { delete this.data.quiz[l.id]; this.save(); await this.once(`q:${l.id}`, () => this.genQuiz(l, QUIZ_TARGET - this.opts.baseQuiz(l.id).length)); }
      else { delete this.data.ex[l.id]; this.save(); await this.once(`x:${l.id}`, () => this.genExercises(l, EX_TARGET[l.subject] ?? 10)); }
      res.json({ ok: true, quiz: this.extraQuiz(l.id).length, exercises: (this.data.ex[l.id] ?? []).length });
    });
    app.delete('/api/admin/lecture/:id/quiz/:index', (req, res) => {
      if (!admin(req, res)) return;
      const list = this.data.quiz[req.params.id];
      const i = Number(req.params.index);
      if (!list || !Number.isInteger(i) || i < 0 || i >= list.length) return void res.status(404).json({ error: 'not_found' });
      list.splice(i, 1);
      this.save();
      res.json({ ok: true, remaining: list.length });
    });
    app.get('/api/admin/lecture-extras', (req, res) => {
      if (!admin(req, res)) return;
      const rows = [...this.meta.values()].map((l) => ({ id: l.id, subject: l.subject, title: l.title, base: this.opts.baseQuiz(l.id).length, aiQuiz: this.extraQuiz(l.id).length, aiEx: (this.data.ex[l.id] ?? []).length }));
      res.json({ rows, ai: !!this.opts.ai, codeforces: this.cf?.length ?? 0 });
    });
  }
}
