/**
 * POST /api/ai/ask — short tutoring chat about one lecture (or any page context).
 * Body: { lectureId?, context?, question, history?: [{role:'user'|'ai', text}], lang? }
 * Returns { answer } (Markdown with $math$).
 */
import express, { type Express } from 'express';
import { findLecture } from '../src/data/lectures/index.ts';

export type AskFn = (system: string, turns: Array<{ role: 'user' | 'model'; text: string }>) => Promise<string>;

const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 25;
const hits = new Map<string, number[]>();

function limited(key: string): boolean {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_PER_WINDOW) {
    hits.set(key, list);
    return true;
  }
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

const LANG_NAME: Record<string, string> = { vi: 'Vietnamese', en: 'English', zh: 'Simplified Chinese' };

export function registerAiAsk(app: Express, ask: AskFn | null) {
  app.post('/api/ai/ask', express.json({ limit: '64kb' }), async (req, res) => {
    if (!ask) return void res.status(503).json({ error: 'No Gemini API key is configured.', code: 'MISSING_API_KEY' });
    if (limited(req.ip ?? 'x')) return void res.status(429).json({ error: 'Too many questions, wait a few minutes.', code: 'RATE_LIMITED' });
    const body = req.body ?? {};
    const question = typeof body.question === 'string' ? body.question.trim().slice(0, 2000) : '';
    if (!question) return void res.status(400).json({ error: 'Empty question.', code: 'EMPTY' });
    const lang = LANG_NAME[body.lang] ?? 'Vietnamese';
    const lecture = typeof body.lectureId === 'string' ? findLecture(body.lectureId) : undefined;
    const context = lecture
      ? `Lecture title: ${lecture.title.vi} / ${lecture.title.en}\n\n${lecture.body.slice(0, 12000)}`
      : typeof body.context === 'string' ? body.context.slice(0, 8000) : '';
    const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
    const turns: Array<{ role: 'user' | 'model'; text: string }> = [];
    for (const h of history) {
      if (!h || typeof h.text !== 'string') continue;
      turns.push({ role: h.role === 'ai' ? 'model' : 'user', text: h.text.slice(0, 4000) });
    }
    turns.push({ role: 'user', text: question });
    const system = [
      'You are Principia, a friendly STEM tutor for Vietnamese secondary-school and olympiad students.',
      `Always answer in ${lang}. Keep answers short (under 250 words) unless the student asks for detail.`,
      'Prefer the Socratic style: when the student asks for a full solution to an exercise, give the key idea and a hint first, then offer to go further.',
      'Use Markdown. Write math with $...$ (inline) or $$...$$ (display). Use ```cpp fences for code.',
      'If the question is unrelated to studying, politely steer back to the lesson.',
      context ? `The student is reading this material; ground your answers in it:\n---\n${context}\n---` : '',
    ].join('\n');
    try {
      const answer = (await ask(system, turns)).trim();
      res.json({ answer: answer || '…' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const quota = /429|quota|resource_exhausted/i.test(msg);
      res.status(quota ? 429 : 502).json({ error: quota ? 'AI quota reached, try again later.' : 'The AI tutor is unavailable right now.', code: quota ? 'RESOURCE_EXHAUSTED' : 'UPSTREAM_ERROR' });
    }
  });
}
