/**
 * Optional durable storage for the JSON files in DATA_DIR.
 *
 * Render's free plan wipes the disk on every deploy. When DATABASE_URL is set
 * (any Postgres: Neon, Supabase, Render Postgres…), every JSON file the server
 * writes is mirrored into one table, and on start-up the table is copied back
 * into DATA_DIR before the stores load. Without DATABASE_URL nothing changes.
 */
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';

const TABLE = 'principia_files';
let pool: pg.Pool | null = null;
let rootDir = '';
const dirty = new Set<string>();
let timer: NodeJS.Timeout | null = null;
let flushing: Promise<void> | null = null;
let lastError = '';
let lastFlushAt = 0;

export function cloudSyncStatus() {
  return { enabled: !!pool, lastFlushAt, pending: dirty.size, lastError };
}

export async function initCloudSync(dataDir: string): Promise<void> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    console.log('[storage] DATABASE_URL not set: data is kept on local disk only.');
    return;
  }
  rootDir = path.resolve(dataDir);
  const noSsl = /sslmode=disable/.test(url) || /@(localhost|127\.0\.0\.1)/.test(url);
  // Neon/Supabase strings carry sslmode and channel_binding; TLS is configured below instead.
  let cleanUrl = url;
  try {
    const u = new URL(url);
    for (const k of ['sslmode', 'channel_binding', 'sslrootcert', 'uselibpqcompat']) u.searchParams.delete(k);
    cleanUrl = u.toString();
  } catch { /* keep as is */ }
  const p = new pg.Pool({ connectionString: cleanUrl, ssl: noSsl ? undefined : { rejectUnauthorized: false }, max: 3 });
  try {
    await p.query(`CREATE TABLE IF NOT EXISTS ${TABLE} (path TEXT PRIMARY KEY, body TEXT NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
    const { rows } = await p.query<{ path: string; body: string }>(`SELECT path, body FROM ${TABLE}`);
    for (const row of rows) {
      const target = path.resolve(rootDir, row.path);
      if (!target.startsWith(rootDir + path.sep)) continue;
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, row.body, 'utf8');
    }
    pool = p;
    console.log(`[storage] Postgres connected, restored ${rows.length} file(s).`);
  } catch (err) {
    lastError = String((err as Error)?.message ?? err);
    console.error('[storage] Could not use DATABASE_URL, falling back to local disk:', lastError);
    await p.end().catch(() => {});
    return;
  }
  const stop = async () => {
    await flushCloudSync();
    process.exit(0);
  };
  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);
}

/** Called after a JSON file in DATA_DIR has been written or deleted. */
export function notifyWrite(file: string): void {
  if (!pool) return;
  const abs = path.resolve(file);
  if (!abs.startsWith(rootDir + path.sep)) return;
  dirty.add(abs);
  if (!timer) timer = setTimeout(() => void flushCloudSync(), 1500);
}

export async function flushCloudSync(): Promise<void> {
  if (timer) { clearTimeout(timer); timer = null; }
  if (flushing) await flushing;
  if (!pool || dirty.size === 0) return;
  const files = [...dirty];
  dirty.clear();
  flushing = (async () => {
    for (const abs of files) {
      try {
        const rel = path.relative(rootDir, abs).split(path.sep).join('/');
        if (!fs.existsSync(abs)) {
          // Deleted here: delete the copy too, or the next deploy would bring it back.
          await pool!.query(`DELETE FROM ${TABLE} WHERE path = $1`, [rel]);
          continue;
        }
        const body = fs.readFileSync(abs, 'utf8');
        await pool!.query(
          `INSERT INTO ${TABLE} (path, body, updated_at) VALUES ($1, $2, now())
           ON CONFLICT (path) DO UPDATE SET body = EXCLUDED.body, updated_at = now()`,
          [rel, body]
        );
        lastError = '';
      } catch (err) {
        lastError = String((err as Error)?.message ?? err);
        dirty.add(abs);
        console.error('[storage] write failed:', lastError);
      }
    }
    lastFlushAt = Date.now();
    if (dirty.size && !timer) timer = setTimeout(() => void flushCloudSync(), 10_000);
  })();
  await flushing;
  flushing = null;
}
