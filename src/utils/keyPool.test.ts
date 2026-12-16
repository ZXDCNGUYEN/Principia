import test from 'node:test';
import assert from 'node:assert/strict';
import { collectGeminiApiKeys, GeminiKeyPool } from './keyPool';

test('collectGeminiApiKeys gathers primary, comma-separated, and numbered env keys without placeholders', () => {
  const keys = collectGeminiApiKeys({
    GEMINI_API_KEY: 'MY_GEMINI_API_KEY',
    GEMINI_API_KEYS: 'key-alpha, key-beta\nkey-gamma',
    GEMINI_API_KEY_2: 'key-beta',
    GEMINI_API_KEY_3: 'key-delta',
    GEMINI_API_KEY_4: 'YOUR_API_KEY',
  });

  assert.deepEqual(keys, ['key-alpha', 'key-beta', 'key-gamma', 'key-delta']);
});

test('GeminiKeyPool rotates keys and fails over automatically on 429 quota errors', async () => {
  const pool = new GeminiKeyPool(['key-1', 'key-2', 'key-3']);
  const attempted: string[] = [];

  const result = await pool.executeWithFailover(async (apiKey) => {
    attempted.push(apiKey);
    if (apiKey === 'key-1') {
      throw new Error('429 RESOURCE_EXHAUSTED quota exceeded');
    }
    return `ok-from-${apiKey}`;
  });

  assert.equal(result, 'ok-from-key-2');
  assert.deepEqual(attempted, ['key-1', 'key-2']);

  // Next call should avoid key-1 while it is cooling down and pick key-2 or key-3
  const nextAttempted: string[] = [];
  const second = await pool.executeWithFailover(async (apiKey) => {
    nextAttempted.push(apiKey);
    return `ok-from-${apiKey}`;
  });
  assert.match(second, /^ok-from-key-(2|3)$/);
  assert.ok(!nextAttempted.includes('key-1'));
});
