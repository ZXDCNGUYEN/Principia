const PLACEHOLDER_KEYS = new Set([
  'MY_GEMINI_API_KEY',
  'YOUR_GEMINI_API_KEY',
  'YOUR_API_KEY',
  'REPLACE_ME',
]);

function normalizeCandidate(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().replace(/^["']|["']$/g, '');
  if (!trimmed || PLACEHOLDER_KEYS.has(trimmed)) return null;
  return trimmed;
}

export function collectGeminiApiKeys(
  env: Record<string, string | undefined>
): string[] {
  const seen = new Set<string>();
  const keys: string[] = [];

  const pushKey = (raw: string | undefined) => {
    const clean = normalizeCandidate(raw);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      keys.push(clean);
    }
  };

  pushKey(env.GEMINI_API_KEY);

  if (env.GEMINI_API_KEYS) {
    for (const part of env.GEMINI_API_KEYS.split(/[\n,;]+/)) {
      pushKey(part);
    }
  }

  for (let i = 2; i <= 20; i++) {
    pushKey(env[`GEMINI_API_KEY_${i}`]);
  }

  return keys;
}

export function isQuotaOrRateLimitError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota') ||
    msg.includes('rate limit')
  );
}

export function isTransientUpstreamError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout')
  );
}

export class GeminiKeyPool {
  private readonly keys: string[];
  private cursor = 0;
  private readonly cooldownUntil = new Map<number, number>();

  constructor(keys: string[]) {
    this.keys = [...keys];
  }

  get size(): number {
    return this.keys.length;
  }

  hasKeys(): boolean {
    return this.keys.length > 0;
  }

  private getOrderedCandidates(now = Date.now()): number[] {
    if (this.keys.length === 0) return [];
    const available: number[] = [];
    const cooling: number[] = [];

    for (let offset = 0; offset < this.keys.length; offset++) {
      const idx = (this.cursor + offset) % this.keys.length;
      const until = this.cooldownUntil.get(idx) ?? 0;
      if (until <= now) {
        available.push(idx);
      } else {
        cooling.push(idx);
      }
    }

    this.cursor = (this.cursor + 1) % this.keys.length;
    return [...available, ...cooling];
  }

  async executeWithFailover<T>(
    operation: (apiKey: string) => Promise<T>,
    opts: { cooldownMs?: number; maxTransientRetries?: number } = {}
  ): Promise<T> {
    if (this.keys.length === 0) {
      throw new Error('NO_GEMINI_API_KEYS');
    }

    const cooldownMs = opts.cooldownMs ?? 60_000;
    const maxTransientRetries = opts.maxTransientRetries ?? 2;
    const candidates = this.getOrderedCandidates();
    let lastError: unknown;

    for (const idx of candidates) {
      const apiKey = this.keys[idx];
      for (let attempt = 0; attempt <= maxTransientRetries; attempt++) {
        try {
          return await operation(apiKey);
        } catch (err: unknown) {
          lastError = err;
          if (isQuotaOrRateLimitError(err)) {
            this.cooldownUntil.set(idx, Date.now() + cooldownMs);
            break; // Immediately fail over to the next key
          }
          if (isTransientUpstreamError(err) && attempt < maxTransientRetries) {
            await new Promise((resolve) => setTimeout(resolve, 650 * (attempt + 1)));
            continue;
          }
          if (isTransientUpstreamError(err)) {
            break; // Try next key if available
          }
          throw err;
        }
      }
    }

    throw lastError;
  }
}
