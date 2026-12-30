/** Picks the AI model whose reply starts first, so one slow or overloaded model never keeps a student waiting. */

export interface StartedReply {
  /** Everything received so far; it already contains the first visible words. */
  raw: string;
  rest: AsyncIterator<{ text?: string }>;
  model: string;
}

export type ReplyRunner = (signal: AbortSignal) => Promise<StartedReply>;

export class ReplyTimeoutError extends Error {
  constructor(ms: number) {
    super(`503 UNAVAILABLE: the AI did not start answering within ${Math.round(ms / 1000)} seconds.`);
  }
}

/**
 * Starts `main`. If it fails, or has not said anything after `backupAfterMs`, `backup` starts as well.
 * The first one with visible words wins and the other is cancelled. Nothing within `limitMs` is an error.
 */
export function raceReplies(
  main: ReplyRunner,
  backup: ReplyRunner,
  opts: { backupAfterMs: number; limitMs: number; signal?: AbortSignal }
): Promise<StartedReply> {
  return new Promise((resolve, reject) => {
    const controllers: AbortController[] = [];
    let running = 0;
    let settled = false;
    let backupStarted = false;
    let mainError: unknown;

    const finish = (winner: AbortController | null, done: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(backupTimer);
      clearTimeout(limitTimer);
      for (const c of controllers) if (c !== winner) c.abort();
      done();
    };
    const run = (runner: ReplyRunner) => {
      const c = new AbortController();
      controllers.push(c);
      running++;
      const isMain = runner === main;
      runner(c.signal).then(
        (r) => {
          if (settled) return void Promise.resolve(r.rest.return?.()).catch(() => undefined);
          // From here on the winner is cancelled only when the student leaves.
          opts.signal?.addEventListener('abort', () => c.abort(), { once: true });
          finish(c, () => resolve(r));
        },
        (err) => {
          running--;
          if (isMain) mainError = err;
          if (settled) return;
          if (!backupStarted) return startBackup();
          if (running === 0) finish(null, () => reject(mainError ?? err));
        }
      );
    };
    const startBackup = () => {
      if (settled || backupStarted) return;
      backupStarted = true;
      clearTimeout(backupTimer);
      run(backup);
    };
    const backupTimer = setTimeout(startBackup, opts.backupAfterMs);
    const limitTimer = setTimeout(() => finish(null, () => reject(new ReplyTimeoutError(opts.limitMs))), opts.limitMs);
    opts.signal?.addEventListener('abort', () => finish(null, () => reject(new Error('The student left.'))), { once: true });
    if (opts.signal?.aborted) return finish(null, () => reject(new Error('The student left.')));
    run(main);
  });
}

/** Next piece of a reply; a reply that stops halfway for `ms` is an error instead of an endless wait. */
export function nextWithin<T>(it: AsyncIterator<T>, ms: number): Promise<IteratorResult<T>> {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([
    it.next(),
    new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new ReplyTimeoutError(ms)), ms); }),
  ]).finally(() => clearTimeout(timer));
}
