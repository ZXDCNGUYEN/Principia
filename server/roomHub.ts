/**
 * Group study rooms, stored in DATA_DIR/rooms.json.
 * A room has members (joined with a 6-letter code, or open to everyone if public), a chat,
 * one shared note (Markdown + $math$, last writer wins with a conflict check) and an optional
 * shared problem. Clients poll GET /api/rooms/:id every few seconds; presence is kept in memory.
 */
import crypto from 'node:crypto';
import path from 'node:path';
import express, { type Express, type Request, type Response } from 'express';
import { readJson, writeJsonAtomic, type AccountStore, type StoredUser } from './accountStore.ts';

interface RoomMessage { id: string; userId: string; text: string; at: string }
export interface Room {
  id: string; name: string; topic: string; code: string; isPublic: boolean; ownerId: string; members: string[];
  problemId: string; notes: string; notesBy: string; notesAt: string; messages: RoomMessage[]; at: string; lastActive: string;
}

const MAX_ROOMS = 2000;
const MAX_MEMBERS = 30;
const MAX_MESSAGES = 300;
const ONLINE_MS = 20_000;

const rid = () => `${Date.now().toString(36)}${crypto.randomBytes(3).toString('hex')}`;
const code6 = () => Array.from(crypto.randomBytes(6), (b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
const clean = (raw: unknown, max: number) =>
  typeof raw === 'string' ? raw.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').trim().slice(0, max) : '';
function bearer(req: Request): string {
  const h = req.headers.authorization ?? '';
  return h.startsWith('Bearer ') ? h.slice(7).trim() : '';
}

export class RoomHub {
  private file: string;
  private rooms: Room[];
  private store: AccountStore;
  private opts: { isAdmin: (u: StoredUser) => boolean; isBlocked: (id: string) => boolean; hasProblem: (id: string) => boolean };
  private presence = new Map<string, Map<string, number>>();
  private lastMsg = new Map<string, number>();
  private saveTimer: NodeJS.Timeout | null = null;

  constructor(dataDir: string, store: AccountStore, opts: RoomHub['opts']) {
    this.file = path.join(dataDir, 'rooms.json');
    this.store = store;
    this.opts = opts;
    this.rooms = readJson<Room[]>(this.file, []);
  }

  private save() {
    if (this.saveTimer) return;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      this.flush();
    }, 1500);
  }
  flush() {
    if (this.rooms.length > MAX_ROOMS) {
      this.rooms.sort((a, b) => Date.parse(a.lastActive) - Date.parse(b.lastActive));
      this.rooms.splice(0, this.rooms.length - MAX_ROOMS);
    }
    writeJsonAtomic(this.file, this.rooms);
  }
  private userOf(req: Request): StoredUser | null {
    const local = (req.res?.locals as { adminUser?: StoredUser | null } | undefined)?.adminUser;
    if (local !== undefined) return local;
    return this.store.resolveToken(bearer(req))?.user ?? null;
  }
  private pub(userId: string) {
    const u = this.store.findById(userId);
    return u
      ? { userId, username: u.username, displayName: u.profile.displayName || u.username, avatarColor: u.profile.avatarColor, avatarDataUrl: u.profile.avatarDataUrl || '' }
      : { userId, username: '—', displayName: '—', avatarColor: '', avatarDataUrl: '' };
  }
  private online(roomId: string): Set<string> {
    const m = this.presence.get(roomId);
    const out = new Set<string>();
    if (!m) return out;
    const now = Date.now();
    for (const [uid, t] of m) if (now - t < ONLINE_MS) out.add(uid); else m.delete(uid);
    return out;
  }
  private touch(room: Room, userId: string) {
    let m = this.presence.get(room.id);
    if (!m) this.presence.set(room.id, (m = new Map()));
    m.set(userId, Date.now());
  }
  private summary(r: Room, viewer: StoredUser | null) {
    return {
      id: r.id, name: r.name, topic: r.topic, isPublic: r.isPublic, members: r.members.length, online: this.online(r.id).size,
      owner: this.pub(r.ownerId).displayName, joined: !!viewer && r.members.includes(viewer.id), lastActive: r.lastActive,
      code: viewer && (r.members.includes(viewer.id) || this.opts.isAdmin(viewer)) ? r.code : undefined,
    };
  }

  register(app: Express) {
    const json = express.json({ limit: '128kb' });
    const need = (req: Request, res: Response) => {
      const u = this.userOf(req);
      if (!u) { res.status(401).json({ error: 'auth_required' }); return null; }
      if (this.opts.isBlocked(u.id)) { res.status(403).json({ error: 'blocked' }); return null; }
      return u;
    };
    const memberRoom = (req: Request, res: Response, u: StoredUser) => {
      const r = this.rooms.find((x) => x.id === req.params.id);
      if (!r) { res.status(404).json({ error: 'not_found' }); return null; }
      if (!r.members.includes(u.id)) {
        if (!r.isPublic && !this.opts.isAdmin(u)) { res.status(403).json({ error: 'forbidden' }); return null; }
        if (r.members.length >= MAX_MEMBERS) { res.status(400).json({ error: 'room_full' }); return null; }
        r.members.push(u.id);
        this.save();
      }
      return r;
    };

    app.get('/api/rooms', (req, res) => {
      const u = this.userOf(req);
      const mine = u ? this.rooms.filter((r) => r.members.includes(u.id)) : [];
      const pub = this.rooms.filter((r) => r.isPublic && (!u || !r.members.includes(u.id)));
      const sort = (a: Room, b: Room) => this.online(b.id).size - this.online(a.id).size || Date.parse(b.lastActive) - Date.parse(a.lastActive);
      res.json({ mine: mine.sort(sort).map((r) => this.summary(r, u)), public: pub.sort(sort).slice(0, 30).map((r) => this.summary(r, u)) });
    });

    app.post('/api/rooms', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const name = clean(req.body?.name, 80);
      if (name.length < 2) return void res.status(400).json({ error: 'too_short' });
      if (this.rooms.filter((r) => r.ownerId === u.id).length >= 10) return void res.status(400).json({ error: 'too_many' });
      const now = new Date().toISOString();
      const r: Room = {
        id: rid(), name, topic: clean(req.body?.topic, 200), code: code6(), isPublic: req.body?.isPublic === true, ownerId: u.id, members: [u.id],
        problemId: '', notes: '', notesBy: '', notesAt: now, messages: [], at: now, lastActive: now,
      };
      this.rooms.push(r);
      this.save();
      res.json({ id: r.id, code: r.code });
    });

    app.post('/api/rooms/join', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const code = clean(req.body?.code, 12).toUpperCase();
      const r = this.rooms.find((x) => x.code === code);
      if (!r) return void res.status(404).json({ error: 'bad_code' });
      if (!r.members.includes(u.id)) {
        if (r.members.length >= MAX_MEMBERS) return void res.status(400).json({ error: 'room_full' });
        r.members.push(u.id);
        this.save();
      }
      res.json({ id: r.id });
    });

    app.get('/api/rooms/:id', (req, res) => {
      const u = need(req, res); if (!u) return;
      const r = memberRoom(req, res, u); if (!r) return;
      this.touch(r, u.id);
      const since = Date.parse(String(req.query.since ?? '')) || 0;
      const online = this.online(r.id);
      res.json({
        room: {
          ...this.summary(r, u), problemId: r.problemId, notes: r.notes, notesAt: r.notesAt, notesBy: r.notesBy ? this.pub(r.notesBy).displayName : '',
          isOwner: r.ownerId === u.id, canModerate: r.ownerId === u.id || this.opts.isAdmin(u),
        },
        members: r.members.map((id) => ({ ...this.pub(id), online: online.has(id), owner: id === r.ownerId })).sort((a, b) => Number(b.online) - Number(a.online)),
        messages: r.messages.filter((m) => Date.parse(m.at) > since).slice(-100).map((m) => ({ ...m, user: this.pub(m.userId) })),
        now: new Date().toISOString(),
      });
    });

    app.post('/api/rooms/:id/messages', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const r = memberRoom(req, res, u); if (!r) return;
      const text = clean(req.body?.text, 2000);
      if (!text) return void res.status(400).json({ error: 'too_short' });
      const last = this.lastMsg.get(u.id) ?? 0;
      if (Date.now() - last < 800) return void res.status(429).json({ error: 'too_fast' });
      this.lastMsg.set(u.id, Date.now());
      const m: RoomMessage = { id: rid(), userId: u.id, text, at: new Date().toISOString() };
      r.messages.push(m);
      if (r.messages.length > MAX_MESSAGES) r.messages.splice(0, r.messages.length - MAX_MESSAGES);
      r.lastActive = m.at;
      this.touch(r, u.id);
      this.save();
      res.json({ ok: true, at: m.at });
    });

    app.put('/api/rooms/:id/notes', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const r = memberRoom(req, res, u); if (!r) return;
      const base = String(req.body?.baseAt ?? '');
      if (base && base !== r.notesAt && r.notesBy !== u.id) return void res.status(409).json({ error: 'conflict', notes: r.notes, notesAt: r.notesAt });
      r.notes = typeof req.body?.notes === 'string' ? req.body.notes.slice(0, 20000) : '';
      r.notesBy = u.id;
      r.notesAt = new Date().toISOString();
      r.lastActive = r.notesAt;
      this.save();
      res.json({ ok: true, notesAt: r.notesAt });
    });

    app.put('/api/rooms/:id/problem', json, (req, res) => {
      const u = need(req, res); if (!u) return;
      const r = memberRoom(req, res, u); if (!r) return;
      const pid = clean(req.body?.problemId, 80);
      if (pid && !this.opts.hasProblem(pid)) return void res.status(400).json({ error: 'bad_ref' });
      r.problemId = pid;
      r.messages.push({ id: rid(), userId: u.id, text: pid ? `📌 ${this.pub(u.id).displayName} đã ghim bài “${pid}”` : `📌 ${this.pub(u.id).displayName} đã bỏ ghim bài`, at: new Date().toISOString() });
      r.lastActive = new Date().toISOString();
      this.save();
      res.json({ ok: true });
    });

    app.delete('/api/rooms/:id', (req, res) => {
      const u = need(req, res); if (!u) return;
      const r = this.rooms.find((x) => x.id === req.params.id);
      if (!r) return void res.status(404).json({ error: 'not_found' });
      const msg = String(req.query.message ?? '');
      if (msg) {
        const m = r.messages.find((x) => x.id === msg);
        if (!m || (m.userId !== u.id && r.ownerId !== u.id && !this.opts.isAdmin(u))) return void res.status(403).json({ error: 'forbidden' });
        r.messages = r.messages.filter((x) => x.id !== msg);
      } else if (r.ownerId === u.id || this.opts.isAdmin(u)) {
        this.rooms = this.rooms.filter((x) => x.id !== r.id);
      } else {
        r.members = r.members.filter((x) => x !== u.id);
      }
      this.save();
      res.json({ ok: true });
    });
  }
}
