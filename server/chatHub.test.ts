import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { ChatHub, cleanChatText } from './chatHub.ts';

const user = (id: string) => ({ id, username: id, profile: { displayName: id.toUpperCase() } }) as never;

test('cleanChatText trims, strips control chars and limits length', () => {
  assert.equal(cleanChatText('  hi\u0007\n\n\n\nthere  '), 'hi\n\nthere');
  assert.equal(cleanChatText(42), '');
  assert.equal(cleanChatText('x'.repeat(5000)).length, 1000);
});

test('post, list after, reply and remove', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-'));
  const hub = new ChatHub(dir, {} as never);
  const a = hub.post(user('a'), 'math', 'Ai giúp mình bài này?');
  const b = hub.post(user('b'), 'math', 'Gửi đề đi bạn', a.id);
  hub.post(user('b'), 'general', 'chào');
  assert.equal(hub.list('math').length, 2);
  assert.deepEqual(hub.list('math', a.id).map((m) => m.id), [b.id]);
  assert.equal(b.replyTo?.displayName, 'A');
  assert.ok(hub.remove(a.id));
  assert.equal(hub.list('math').length, 1);
});
