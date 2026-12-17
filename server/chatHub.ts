/**
 * Community chat: a few public channels where signed-in students discuss and
 * help each other. Clients poll for new messages (works on any host, no sockets).
 *
 *   GET    /api/chat/channels                 -> { channels: [{ id, last }] }
 *   GET    /api/chat/:channel?after=<id>      -> { messages, online }
 *   POST   /api/chat/:channel   { text, replyTo? } -> { message }
 *   DELETE /api/chat/message/:id              (author or admin)
 */
import crypto from 'node:crypto';
import path from 'node:path';
import express, { type Express, type Request } from 'express';
import { readJson, writeJsonAtomic, type AccountStore, type StoredUser } from './accountStore.ts';

export const CHAT_CHANNELS = ['general', 'math', 'physics', 'chemistry', 'cs'] as const;
export type ChatChannel = (typeof CHAT_CHANNELS)[number];

export interface ChatMessage {
  id: string;
  channel: ChatChannel;
  userId: string;
  username: string;
  displayName: string;
  isAdmin: boolean;
  text: string;
  at: string;
  replyTo?: { id: string; displayName: string; text: string };
}

const KEEP_PER_CHANNEL = 400;
const PAGE = 60;
export const MAX_CHAT_TEXT = 1000;
const MIN_GAP_MS = 1500;
const MAX_PER_MINUTE = 15;
const ONLINE_WINDOW_MS = 60_000;

interface ChatHubOptions {
  isAdmin?: (u: StoredUser) => boolean;
  isBlocked?: (userId: string) => boolean;
}

function bearer(req: Request): string {
  const h = req.headers.authorization ?? '';
  return h.startsWith('Bearer ') ? h.slice(7).trim() : '';
}

/** Trims, collapses runs of blank lines and strips control characters. */
export function cleanChatText(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, MAX_CHAT_TEXT);
}

export class ChatHub {
  private file: string;
  private store: AccountStore;
  private options: ChatHubOptions;
  private messages: ChatMessage[];
  private saveTimer: NodeJS.Timeout | null = null;
  private recent = new Map<string, number[]>();
  private seen = new Map<string, number>();

  constructor(dataDir: string, store: AccountStore, options: ChatHubOptions = {}) {
    this.file = path.join(dataDir, 'chat.json');
    this.store = store;
    this.options = options;
    const loaded = readJson<{ messages?: ChatMessage[] }>(this.file, {});
    this.messages = Array.isArray(loaded.messages) ? loaded.messages : [];
  }

  private save() {
    if (this.saveTimer) return;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      this.flush();
    }, 1500);
  }

  flush() {
    writeJsonAtomic(this.file, { messages: this.messages });
  }

  private userOf(req: Request): StoredUser | null {
    const local = (req.res?.locals as { adminUser?: StoredUser | null } | undefined)?.adminUser;
    if (local !== undefined) return local;
    return this.store.resolveToken(bearer(req))?.user ?? null;
  }

  private isAdmin(u: StoredUser | null): boolean {
    return !!u && !!this.options.isAdmin?.(u);
  }

  /** Returns an error code when the user is posting too fast. */
  private throttle(userId: string, now = Date.now()): string | null {
    const times = (this.recent.get(userId) ?? []).filter((t) => now - t < 60_000);
    if (times.length && now - times[times.length - 1] < MIN_GAP_MS) return 'too_fast';
    if (times.length >= MAX_PER_MINUTE) return 'rate_limited';
    times.push(now);
    this.recent.set(userId, times);
    return null;
  }

  private online(now = Date.now()): number {
    let n = 0;
    for (const [k, t] of this.seen) {
      if (now - t < ONLINE_WINDOW_MS) n++;
      else this.seen.delete(k);
    }
    return n;
  }

  /** Adds a message; exported for tests. */
  post(user: StoredUser, channel: ChatChannel, text: string, replyToId?: string, isAdmin = false): ChatMessage {
    const parent = replyToId ? this.messages.find((m) => m.id === replyToId && m.channel === channel) : undefined;
    const msg: ChatMessage = {
      id: `${Date.now().toString(36)}${crypto.randomBytes(3).toString('hex')}`,
      channel,
      userId: user.id,
      username: user.username,
      displayName: user.profile?.displayName || user.username,
      isAdmin,
      text,
      at: new Date().toISOString(),
      ...(parent ? { replyTo: { id: parent.id, displayName: parent.displayName, text: parent.text.slice(0, 140) } } : {}),
    };
    this.messages.push(msg);
    const inChannel = this.messages.filter((m) => m.channel === channel);
    if (inChannel.length > KEEP_PER_CHANNEL) {
      const drop = new Set(inChannel.slice(0, inChannel.length - KEEP_PER_CHANNEL).map((m) => m.id));
      this.messages = this.messages.filter((m) => !drop.has(m.id));
    }
    this.save();
    return msg;
  }

  list(channel: ChatChannel, after?: string): ChatMessage[] {
    const all = this.messages.filter((m) => m.channel === channel);
    if (after) {
      const i = all.findIndex((m) => m.id === after);
      if (i >= 0) return all.slice(i + 1);
    }
    return all.slice(-PAGE);
  }

  remove(id: string): boolean {
    const before = this.messages.length;
    this.messages = this.messages.filter((m) => m.id !== id);
    if (this.messages.length === before) return false;
    this.save();
    return true;
  }

  forgetUser(userId: string) {
    this.messages = this.messages.filter((m) => m.userId !== userId);
    this.save();
  }

  register(app: Express) {
    const json = express.json({ limit: '16kb' });
    const isChannel = (c: string): c is ChatChannel => (CHAT_CHANNELS as readonly string[]).includes(c);

    app.get('/api/chat/channels', (_req, res) => {
      const channels = CHAT_CHANNELS.map((id) => {
        const last = [...this.messages].reverse().find((m) => m.channel === id);
        return { id, last: last ? { id: last.id, at: last.at } : null };
      });
      res.json({ channels });
    });

    app.get('/api/chat/:channel', (req, res) => {
      const { channel } = req.params;
      if (!isChannel(channel)) return void res.status(404).json({ error: 'unknown_channel' });
      const viewer = this.userOf(req) ?? null;
      const key = viewer?.id ?? String(res.locals.adminVisitorId ?? req.ip ?? 'anon');
      this.seen.set(key, Date.now());
      const after = typeof req.query.after === 'string' ? req.query.after : undefined;
      res.json({ messages: this.list(channel, after), online: this.online() });
    });

    app.post('/api/chat/:channel', json, (req, res) => {
      const { channel } = req.params;
      if (!isChannel(channel)) return void res.status(404).json({ error: 'unknown_channel' });
      const user = this.userOf(req);
      if (!user) return void res.status(401).json({ error: 'login_required' });
      if (this.options.isBlocked?.(user.id)) return void res.status(403).json({ error: 'blocked' });
      const text = cleanChatText(req.body?.text);
      if (!text) return void res.status(400).json({ error: 'empty' });
      const slow = this.throttle(user.id);
      if (slow) return void res.status(429).json({ error: slow });
      const replyTo = typeof req.body?.replyTo === 'string' ? req.body.replyTo : undefined;
      this.seen.set(user.id, Date.now());
      res.json({ message: this.post(user, channel, text, replyTo, this.isAdmin(user)) });
    });

    app.delete('/api/chat/message/:id', (req, res) => {
      const user = this.userOf(req);
      if (!user) return void res.status(401).json({ error: 'login_required' });
      const msg = this.messages.find((m) => m.id === req.params.id);
      if (!msg) return void res.status(404).json({ error: 'not_found' });
      if (msg.userId !== user.id && !this.isAdmin(user)) return void res.status(403).json({ error: 'forbidden' });
      this.remove(msg.id);
      res.json({ ok: true });
    });
  }
}
