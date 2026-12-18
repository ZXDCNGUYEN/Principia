/**
 * POST /api/ai/roadmap — a personal study plan written by Gemini from the student's goal and progress.
 * Body: { goal, subject: 'cs'|'math'|'physics'|'chemistry'|'ai', level: 'beginner'|'intermediate'|'advanced', hoursPerWeek, weeks }
 * Returns { summary, weeks: [{ title, goal, lectures[], problems[], tasks[] }] }; only real lecture and problem ids are kept.
 */
import express, { type Express, type Request } from 'express';
import type { AccountStore } from './accountStore.ts';
import type { PracticeHub } from './practiceHub.ts';
import { LECTURES } from '../src/data/lectures/index.ts';
import { CODE_PROBLEMS } from '../src/data/codeProblems.ts';

type AiJson = (args: { system: string; prompt: string; schema: unknown; deep?: boolean }) => Promise<string>;
const SUBJECTS = ['cs', 'math', 'physics', 'chemistry', 'ai'];
const last = new Map<string, number>();

function bearer(req: Request): string {
  const h = req.headers.authorization ?? '';
  return h.startsWith('Bearer ') ? h.slice(7).trim() : '';
}

export function registerAiRoadmap(app: Express, ai: AiJson | null, schema: unknown, store: AccountStore, practice: PracticeHub) {
  app.post('/api/ai/roadmap', express.json({ limit: '32kb' }), async (req, res) => {
    if (!ai) return void res.status(503).json({ error: 'ai_unavailable' });
    const user = store.resolveToken(bearer(req))?.user ?? null;
    if (!user) return void res.status(401).json({ error: 'auth_required' });
    const prev = last.get(user.id) ?? 0;
    if (Date.now() - prev < 60_000) return void res.status(429).json({ error: 'too_fast' });
    last.set(user.id, Date.now());

    const b = req.body ?? {};
    const subject = SUBJECTS.includes(b.subject) ? b.subject : 'cs';
    const level = ['beginner', 'intermediate', 'advanced'].includes(b.level) ? b.level : 'beginner';
    const hours = Math.min(40, Math.max(1, Number(b.hoursPerWeek) || 6));
    const weeks = Math.min(12, Math.max(2, Number(b.weeks) || 6));
    const goal = typeof b.goal === 'string' ? b.goal.trim().slice(0, 400) : '';

    const s = practice.summaryOf(user.id);
    const done = new Set(s.lectureIds);
    const lectures = LECTURES.filter((l) => l.subject === subject);
    const catalog = lectures.map((l) => `${l.id} | L${l.level} | ${l.group} | ${l.title.vi}${done.has(l.id) ? ' (đã học)' : ''}`).join('\n');
    const solved = new Set(s.solvedIds);
    const problems = subject === 'cs' ? CODE_PROBLEMS.map((p) => `${p.id} | ${p.difficulty} | ${p.title.vi}${solved.has(p.id) ? ' (đã giải)' : ''}`).join('\n') : '';

    try {
      const text = await ai({
        system: 'Bạn là cố vấn học tập cho học sinh Việt Nam (phổ thông và chuyên). Lập lộ trình thực tế, ngắn gọn, bằng tiếng Việt. Chỉ dùng id có trong danh mục được cung cấp.',
        prompt: [
          `Mục tiêu của học sinh: ${goal || '(không nêu, hãy chọn mục tiêu hợp lý)'}`,
          `Môn: ${subject}. Trình độ tự đánh giá: ${level}. Thời gian: ${hours} giờ/tuần trong ${weeks} tuần.`,
          `Tiến độ: ${s.points} điểm, đã giải ${s.solved} bài code, đã học ${s.lectureIds.length} bài giảng, chuỗi ${s.streak} ngày.`,
          `Danh mục bài giảng (id | cấp độ | nhóm | tên):\n${catalog}`,
          problems ? `Danh mục bài code (id | độ khó | tên):\n${problems}` : '',
          `Hãy chia thành đúng ${weeks} tuần. Mỗi tuần 1–4 bài giảng chưa học, phù hợp trình độ, tăng dần độ khó; ${subject === 'cs' ? '2–4 bài code chưa giải;' : 'để trống problems;'} và 1–3 nhiệm vụ khác (ví dụ: làm đề thi thử, ôn flashcard, bài tập AI chấm).`,
        ].filter(Boolean).join('\n\n'),
        schema,
      });
      const parsed = JSON.parse(text) as { summary?: string; weeks?: Array<{ title?: string; goal?: string; lectures?: string[]; problems?: string[]; tasks?: string[] }> };
      const lectureIds = new Set(lectures.map((l) => l.id));
      const problemIds = new Set(CODE_PROBLEMS.map((p) => p.id));
      const out = (parsed.weeks ?? []).slice(0, weeks).map((w, i) => ({
        title: String(w.title ?? `Tuần ${i + 1}`).slice(0, 120),
        goal: String(w.goal ?? '').slice(0, 400),
        lectures: (w.lectures ?? []).filter((id) => lectureIds.has(id)).slice(0, 5),
        problems: (w.problems ?? []).filter((id) => problemIds.has(id)).slice(0, 5),
        tasks: (w.tasks ?? []).map((t) => String(t).slice(0, 200)).slice(0, 4),
      }));
      if (!out.length) return void res.status(502).json({ error: 'ai_bad_output' });
      res.json({ summary: String(parsed.summary ?? '').slice(0, 800), weeks: out, subject, createdAt: new Date().toISOString() });
    } catch {
      res.status(502).json({ error: 'ai_error' });
    }
  });
}
