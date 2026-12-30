import assert from 'node:assert/strict';
import test from 'node:test';
import { nextWithin, raceReplies, type ReplyRunner } from './replyRace.ts';

const runner = (model: string, ms: number, fail = false) => {
  const state = { started: 0, cancelled: false };
  const run: ReplyRunner = (signal) => new Promise((resolve, reject) => {
    state.started = Date.now();
    signal.addEventListener('abort', () => { state.cancelled = true; reject(new Error('aborted')); });
    setTimeout(() => (fail ? reject(new Error(`${model} failed`)) : resolve({ raw: 'x', model, rest: { next: async () => ({ done: true, value: undefined }) } })), ms);
  });
  return { run, state };
};
const opts = { backupAfterMs: 60, limitMs: 400 };

test('a quick main model answers alone', async () => {
  const a = runner('main', 10), b = runner('backup', 10);
  assert.equal((await raceReplies(a.run, b.run, opts)).model, 'main');
  await new Promise((r) => setTimeout(r, 90));
  assert.equal(b.state.started, 0);
});

test('a slow main model is replaced and cancelled', async () => {
  const a = runner('main', 5000), b = runner('backup', 20);
  assert.equal((await raceReplies(a.run, b.run, opts)).model, 'backup');
  assert.equal(a.state.cancelled, true);
  assert.equal(b.state.cancelled, false);
});

test('a failing main model starts the backup at once', async () => {
  const from = Date.now();
  const b = runner('backup', 5);
  assert.equal((await raceReplies(runner('main', 5, true).run, b.run, { ...opts, backupAfterMs: 5000 })).model, 'backup');
  assert.ok(Date.now() - from < 1000);
});

test('main still wins when the backup fails', async () => {
  assert.equal((await raceReplies(runner('main', 150).run, runner('backup', 5, true).run, opts)).model, 'main');
});

test('both failing reports the main error; silence is a timeout; leaving cancels', async () => {
  await assert.rejects(raceReplies(runner('main', 5, true).run, runner('backup', 5, true).run, opts), /main failed/);
  const a = runner('main', 5000), b = runner('backup', 5000);
  await assert.rejects(raceReplies(a.run, b.run, { backupAfterMs: 20, limitMs: 80 }), /503/);
  assert.ok(a.state.cancelled && b.state.cancelled);
  const left = new AbortController(), c = runner('main', 5000);
  setTimeout(() => left.abort(), 20);
  await assert.rejects(raceReplies(c.run, b.run, { ...opts, signal: left.signal }), /left/);
  assert.equal(c.state.cancelled, true);
});

test('a reply that stops halfway is an error', async () => {
  await assert.rejects(nextWithin<number>({ next: () => new Promise(() => undefined) }, 30), /503/);
  assert.equal((await nextWithin({ next: async () => ({ done: false, value: 1 }) }, 30)).value, 1);
});
