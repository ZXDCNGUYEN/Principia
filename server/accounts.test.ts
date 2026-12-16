import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import type { AddressInfo } from 'node:net';
import {
  AccountStore,
  AttemptLimiter,
  generateRecoveryCode,
  hashSecret,
  isValidPassword,
  isValidUsername,
  normalizeRecoveryCode,
  verifySecret,
} from './accountStore.ts';
import { registerAccountRoutes } from './accountRoutes.ts';

function tmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'principia-acc-'));
}

test('username and password validation rules', () => {
  assert.ok(isValidUsername('ada_lovelace'));
  assert.ok(isValidUsername('an.nguyen99'));
  assert.ok(!isValidUsername('ab'));
  assert.ok(!isValidUsername('_leading'));
  assert.ok(!isValidUsername('double..dot'));
  assert.ok(!isValidUsername('admin'));
  assert.ok(!isValidUsername('tên_có_dấu'));
  assert.ok(isValidPassword('abc12345'));
  assert.ok(!isValidPassword('abcdefgh'));
  assert.ok(!isValidPassword('12345678'));
  assert.ok(!isValidPassword('a1'));
});

test('scrypt hashing verifies only the right secret', async () => {
  const hash = await hashSecret('correct horse 1');
  assert.match(hash, /^scrypt\$/);
  assert.equal(await verifySecret('correct horse 1', hash), true);
  assert.equal(await verifySecret('wrong horse 1', hash), false);
  assert.equal(await verifySecret('x', null), false);
});

test('recovery codes are 16 unambiguous chars and normalize case/dashes', () => {
  const code = generateRecoveryCode();
  assert.match(code, /^[A-HJ-NP-Z2-9]{4}(-[A-HJ-NP-Z2-9]{4}){3}$/);
  assert.equal(normalizeRecoveryCode(code.toLowerCase().replace(/-/g, ' ')), code.replace(/-/g, ''));
});

test('attempt limiter locks after repeated failures and resets on success', () => {
  const limiter = new AttemptLimiter(3, 1000);
  const t0 = 1_000_000;
  limiter.fail('k', t0);
  limiter.fail('k', t0);
  assert.equal(limiter.check('k', t0), 0);
  limiter.fail('k', t0);
  assert.ok(limiter.check('k', t0) > 0);
  assert.equal(limiter.check('k', t0 + 1001), 0);
  limiter.succeed('k');
  assert.equal(limiter.check('k', t0), 0);
});

test('store sessions resolve, expire on revoke, and data files round-trip', () => {
  const dir = tmpDir();
  const store = new AccountStore(dir);
  const user = store.createUser({
    username: 'Linh.Tran',
    email: 'linh@example.com',
    passwordHash: 'x',
    recoveryHash: null,
    displayName: 'Trần Linh',
  });
  assert.ok(store.isUsernameTaken('linh.tran'));
  assert.equal(store.findByIdentifier('LINH@example.com')?.id, user.id);
  const { token } = store.createSession(user.id, false);
  assert.equal(store.resolveToken(token)?.user.id, user.id);
  store.revokeAllForUser(user.id);
  assert.equal(store.resolveToken(token), null);

  store.writeUserData(user.id, { history: [{ id: 's1' }], progress: { s1: {} }, updatedAt: 'now' });
  const reopened = new AccountStore(dir);
  assert.equal(reopened.findById(user.id)?.profile.displayName, 'Trần Linh');
  assert.deepEqual(reopened.readUserData(user.id).history, [{ id: 's1' }]);
  assert.equal(reopened.suggestUsername('Nguyễn Đức'), 'NguyenDuc');
});

async function withServer(fn: (base: string) => Promise<void>) {
  const app = express();
  app.use((req, res, next) => (req.path === '/api/account/data' ? next() : express.json()(req, res, next)));
  registerAccountRoutes(app, new AccountStore(tmpDir()));
  const server = app.listen(0);
  const { port } = server.address() as AddressInfo;
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    server.close();
  }
}

async function call(base: string, method: string, url: string, body?: unknown, token?: string) {
  const res = await fetch(base + url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, json: (await res.json()) as Record<string, any> };
}

test('HTTP flow: register, login, profile, data sync, recovery, delete', async () => {
  await withServer(async (base) => {
    const reg = await call(base, 'POST', '/api/auth/register', {
      username: 'an_nguyen',
      displayName: 'Nguyễn An',
      nickname: 'An',
      password: 'hocgioi123',
      language: 'vi',
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.json.user.profile.nickname, 'An');
    assert.equal(reg.json.user.preferences.language, 'vi');
    assert.ok(reg.json.recoveryCode);

    const dup = await call(base, 'POST', '/api/auth/register', {
      username: 'AN_NGUYEN',
      displayName: 'X',
      password: 'hocgioi123',
    });
    assert.equal(dup.json.error, 'username_taken');

    const avail = await call(base, 'GET', '/api/auth/username-available?u=an_nguyen');
    assert.equal(avail.json.available, false);

    const bad = await call(base, 'POST', '/api/auth/login', { identifier: 'an_nguyen', password: 'nope1234' });
    assert.equal(bad.status, 401);
    assert.equal(bad.json.error, 'invalid_credentials');

    const login = await call(base, 'POST', '/api/auth/login', { identifier: 'An_Nguyen', password: 'hocgioi123' });
    assert.equal(login.status, 200);
    const token = login.json.token as string;

    const patched = await call(
      base,
      'PATCH',
      '/api/account/profile',
      { profile: { bio: 'Thích vật lý', gender: 'male', website: 'javascript:alert(1)' } },
      token
    );
    assert.equal(patched.json.error, 'invalid_url');
    const patched2 = await call(
      base,
      'PATCH',
      '/api/account/profile',
      { profile: { bio: 'Thích vật lý', gender: 'male' }, preferences: { dailyGoal: 20 }, email: 'an@example.com' },
      token
    );
    assert.equal(patched2.json.user.profile.bio, 'Thích vật lý');
    assert.equal(patched2.json.user.preferences.dailyGoal, 20);

    const byEmail = await call(base, 'POST', '/api/auth/login', { identifier: 'an@example.com', password: 'hocgioi123' });
    assert.equal(byEmail.status, 200);

    const put = await call(base, 'PUT', '/api/account/data', { history: [{ id: 'a' }], progress: {} }, token);
    assert.equal(put.json.ok, true);
    const got = await call(base, 'GET', '/api/account/data', undefined, token);
    assert.deepEqual(got.json.history, [{ id: 'a' }]);

    const recover = await call(base, 'POST', '/api/auth/recover', {
      username: 'an_nguyen',
      recoveryCode: reg.json.recoveryCode.toLowerCase(),
      newPassword: 'matkhaumoi9',
    });
    assert.equal(recover.status, 200);
    assert.notEqual(recover.json.recoveryCode, reg.json.recoveryCode);
    // Old tokens are revoked after a reset
    const me = await call(base, 'GET', '/api/auth/me', undefined, token);
    assert.equal(me.status, 401);

    const newToken = recover.json.token as string;
    const reuse = await call(base, 'POST', '/api/auth/recover', {
      username: 'an_nguyen',
      recoveryCode: reg.json.recoveryCode,
      newPassword: 'matkhaumoi9',
    });
    assert.equal(reuse.json.error, 'invalid_recovery');

    const del = await call(
      base,
      'DELETE',
      '/api/account',
      { password: 'matkhaumoi9', confirmUsername: 'an_nguyen' },
      newToken
    );
    assert.equal(del.json.ok, true);
    const after = await call(base, 'POST', '/api/auth/login', { identifier: 'an_nguyen', password: 'matkhaumoi9' });
    assert.equal(after.status, 401);
  });
});

test('HTTP login is rate limited after repeated failures', async () => {
  await withServer(async (base) => {
    await call(base, 'POST', '/api/auth/register', { username: 'mei', displayName: 'Mei', password: 'xuexi2024' });
    for (let i = 0; i < 5; i++) {
      await call(base, 'POST', '/api/auth/login', { identifier: 'mei', password: 'wrong999' });
    }
    const locked = await call(base, 'POST', '/api/auth/login', { identifier: 'mei', password: 'xuexi2024' });
    assert.equal(locked.status, 429);
    assert.equal(locked.json.error, 'rate_limited');
    assert.ok(locked.json.retryAfter > 0);
  });
});
