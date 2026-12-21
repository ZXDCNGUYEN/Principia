/**
 * Codeforces account link: a user saves their handle; the server fetches public data
 * from the Codeforces API (user.info, user.status, user.rating) and caches it for 15 minutes.
 */
import path from 'node:path';
import type { Express, Request } from 'express';
import { readJson, writeJsonAtomic, type AccountStore, type StoredUser } from './accountStore.ts';

const CACHE_MS = 15 * 60_000;

function bearer(req: Request): string {
  const h = req.headers.authorization ?? '';
  return h.startsWith('Bearer ') ? h.slice(7).trim() : '';
}

interface CfSummary {
  handle: string; rating: number | null; maxRating: number | null; rank: string | null; maxRank: string | null; avatar: string | null;
  solved: number; byTag: Record<string, number>; byRating: Record<string, number>;
  recent: Array<{ name: string; contestId: number; index: string; rating: number | null; at: number }>;
  history: Array<{ contest: string; rating: number; at: number }>;
  fetchedAt: number;
}

async function cf<T>(method: string, query: string): Promise<T> {
  const r = await fetch(`https://codeforces.com/api/${method}?${query}`, { signal: AbortSignal.timeout(12_000) });
  const j = (await r.json()) as { status: string; result?: T; comment?: string };
  if (j.status !== 'OK' || j.result === undefined) throw Object.assign(new Error(j.comment ?? 'cf_error'), { code: /not found/i.test(j.comment ?? '') ? 'cf_not_found' : 'cf_error' });
  return j.result;
}

export class CfHub {
  private file: string;
  private links: Record<string, string>;
  private cache = new Map<string, CfSummary>();
  private store: AccountStore;

  constructor(dataDir: string, store: AccountStore) {
    this.file = path.join(dataDir, 'cfLinks.json');
    this.links = readJson<Record<string, string>>(this.file, {});
    this.store = store;
  }

  handleOf(userId: string) { return this.links[userId] ?? null; }

  async summary(handle: string): Promise<CfSummary> {
    const hit = this.cache.get(handle.toLowerCase());
    if (hit && Date.now() - hit.fetchedAt < CACHE_MS) return hit;
    const [info] = await cf<Array<{ handle: string; rating?: number; maxRating?: number; rank?: string; maxRank?: string; titlePhoto?: string }>>('user.info', `handles=${encodeURIComponent(handle)}`);
    const subs = await cf<Array<{ verdict?: string; creationTimeSeconds: number; problem: { contestId?: number; index: string; name: string; rating?: number; tags: string[] } }>>('user.status', `handle=${encodeURIComponent(handle)}&from=1&count=3000`).catch(() => []);
    const hist = await cf<Array<{ contestName: string; newRating: number; ratingUpdateTimeSeconds: number }>>('user.rating', `handle=${encodeURIComponent(handle)}`).catch(() => []);
    const seen = new Set<string>();
    const byTag: Record<string, number> = {}; const byRating: Record<string, number> = {};
    const recent: CfSummary['recent'] = [];
    for (const s of subs) {
      if (s.verdict !== 'OK') continue;
      const key = `${s.problem.contestId}${s.problem.index}`;
      if (seen.has(key)) continue;
      seen.add(key);
      for (const t of s.problem.tags) byTag[t] = (byTag[t] ?? 0) + 1;
      if (s.problem.rating) byRating[s.problem.rating] = (byRating[s.problem.rating] ?? 0) + 1;
      if (recent.length < 15) recent.push({ name: s.problem.name, contestId: s.problem.contestId ?? 0, index: s.problem.index, rating: s.problem.rating ?? null, at: s.creationTimeSeconds * 1000 });
    }
    const out: CfSummary = {
      handle: info.handle, rating: info.rating ?? null, maxRating: info.maxRating ?? null, rank: info.rank ?? null, maxRank: info.maxRank ?? null,
      avatar: info.titlePhoto ?? null, solved: seen.size, byTag, byRating, recent,
      history: hist.slice(-60).map((h) => ({ contest: h.contestName, rating: h.newRating, at: h.ratingUpdateTimeSeconds * 1000 })),
      fetchedAt: Date.now(),
    };
    this.cache.set(handle.toLowerCase(), out);
    return out;
  }

  register(app: Express, json: ReturnType<typeof import('express').json>) {
    const userOf = (req: Request): StoredUser | null => this.store.resolveToken(bearer(req))?.user ?? null;
    app.post('/api/cf/link', json, async (req, res) => {
      const u = userOf(req);
      if (!u) return void res.status(401).json({ error: 'auth_required' });
      const handle = typeof req.body?.handle === 'string' ? req.body.handle.trim() : '';
      if (!handle) { delete this.links[u.id]; writeJsonAtomic(this.file, this.links); return void res.json({ ok: true, handle: null }); }
      if (!/^[A-Za-z0-9_.-]{3,24}$/.test(handle)) return void res.status(400).json({ error: 'bad_handle' });
      try {
        const s = await this.summary(handle);
        this.links[u.id] = s.handle;
        writeJsonAtomic(this.file, this.links);
        res.json({ ok: true, handle: s.handle });
      } catch (e) {
        res.status((e as { code?: string }).code === 'cf_not_found' ? 404 : 502).json({ error: (e as { code?: string }).code ?? 'cf_error' });
      }
    });
    app.get('/api/cf/profile/:username', async (req, res) => {
      const u = this.store.findByUsername(String(req.params.username));
      const handle = u ? this.links[u.id] : undefined;
      if (!handle) return void res.json({ handle: null });
      try { res.json(await this.summary(handle)); }
      catch (e) { res.status(502).json({ error: (e as { code?: string }).code ?? 'cf_error', handle }); }
    });
  }
}
