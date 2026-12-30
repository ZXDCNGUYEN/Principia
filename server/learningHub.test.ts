import assert from 'node:assert/strict';
import fs from 'node:fs';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import express from 'express';
import type { AccountStore, StoredUser } from './accountStore.ts';
import { BOT, DuelHub, winnerOf } from './duelHub.ts';
import type { Exercise } from './exerciseHub.ts';
import { LearningHub, normalizePhoto } from './learningHub.ts';
import { makeQuestion } from './skills/questions.ts';

const user = (id: string) => ({ id, username: id, profile: { displayName: id.toUpperCase() } }) as unknown as StoredUser;
const users = new Map(['teacher', 'an', 'binh', 'cuong', 'khach'].map((x) => [x, user(x)]));
const store = { findById: (id: string) => users.get(id), findByIdentifier: (id: string) => users.get(id) ?? null, resolveToken: (t: string) => (users.has(t) ? { user: users.get(t) } : null) } as unknown as AccountStore;
const bank = ['exercise-bank-2.json', 'exercise-bank-3.json'].flatMap((f) => JSON.parse(fs.readFileSync(path.join(import.meta.dirname, f), 'utf-8')) as Exercise[]);
const students = ['an', 'binh', 'cuong'];
const notes: string[] = [];

type Any = any; // eslint-disable-line
async function setup(ai: ((a: Any) => Promise<string>) | null = null) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'learn-'));
  const app = express();
  app.use(express.json({ limit: '5mb' }));
  const hub = new LearningHub(dir, store, {
    ai, isAdmin: () => false, isBlocked: () => false, exercise: (id) => bank.find((e) => e.id === id), touchDay: () => {},
    classes: { isTeacher: (u, c) => c === 'c1' && u === 'teacher', isMember: (u, c) => c === 'c1' && (u === 'teacher' || students.includes(u)), students: (c) => (c === 'c1' ? students : []), name: (c) => (c === 'c1' ? '10A1' : null) },
    notify: (u, _k, _t, link) => void notes.push(`${u} ${link}`),
  });
  hub.register(app);
  const duels = new DuelHub(dir, store, { isBlocked: () => false, exercises: () => bank, notify: (u, _k, _t, link) => void notes.push(`${u} ${link}`), touchDay: () => {} });
  duels.register(app);
  const server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const call = async (who: string, method: string, url: string, body?: unknown): Promise<{ status: number; body: Any }> => {
    const r = await fetch(base + url, { method, headers: { ...(who ? { Authorization: `Bearer ${who}` } : {}), 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: r.status, body: await r.json() };
  };
  return { dir, hub, duels, call, close: () => server.close() };
}
/** The right answer of the question a student is looking at, read from the file the server keeps. */
const current = (dir: string, who: string) => { const c = JSON.parse(fs.readFileSync(path.join(dir, 'learning', `${who}.json`), 'utf-8')).current; return makeQuestion(c.skill, c.variant, c.seed); };

test('gap search, practice and undoing a wrong AI reading', async () => {
  let reply: unknown = null;
  let seen: Any = null;
  const { dir, call, close } = await setup(async (a) => { seen = a; return JSON.stringify(reply); });
  try {
    assert.equal((await call('', 'GET', '/api/gap/me')).status, 401);
    const start = await call('an', 'POST', '/api/gap/start', { mode: 'probe', skill: 'extrema' });
    assert.equal(start.body.question.skill, 'extrema');
    assert.ok(!('answer' in start.body.question) && !JSON.stringify(start.body).includes('"show"'));
    // Fails everything built on the sign of a product, knows the rest.
    let q = start.body.question, done: Any = null, n = 0;
    assert.equal((await call('an', 'POST', '/api/gap/answer', { qid: 'old', answer: '1' })).status, 409);
    assert.equal((await call('an', 'POST', '/api/gap/answer', { qid: q.qid, answer: 'xin' })).body.error, 'no_number');
    while (!done && n++ < 25) {
      const know = !['extrema', 'monotone', 'sign-table'].includes(q.skill);
      const r = await call('an', 'POST', '/api/gap/answer', know ? { qid: q.qid, answer: current(dir, 'an').a.join(' ; ') } : { qid: q.qid, skip: true });
      assert.equal(r.status, 200); assert.equal(r.body.ok, know, JSON.stringify(r.body));
      done = r.body.done; q = r.body.next;
    }
    assert.ok(done && done.roots.length === 1, JSON.stringify(done));
    assert.equal(done.path.at(-1), 'extrema');
    const map = (await call('an', 'GET', '/api/gap/me')).body;
    assert.ok(map.roots.includes(done.roots[0]) && map.question === null && map.found.length === 1);

    // Practice stops after three right answers in a row.
    q = (await call('an', 'POST', '/api/gap/start', { mode: 'practice', skill: done.roots[0] })).body.question;
    let last: Any = null;
    for (let i = 0; i < 3; i++) { last = (await call('an', 'POST', '/api/gap/answer', { qid: q.qid, answer: current(dir, 'an').a.join(';') })).body; q = last.next; }
    assert.equal(last.done.mastered, true);

    reply = { title: 'Cực trị', problem: 'Tìm cực trị', lines: [{ text: "$y' = 3x^2 - 3$", ok: true, comment: '' }, { text: '$x = 1$', ok: false, comment: 'thiếu nghiệm' }], firstWrong: 1, kind: 'concept', reason: 'thiếu', fix: 'xem lại', used: [{ skill: 'quad-eq', ok: false }, { skill: 'made-up', ok: false }], suspect: 'made-up' };
    const before = (await call('binh', 'GET', '/api/gap/me')).body;
    const photo = await call('binh', 'POST', '/api/gap/photo', { images: ['data:image/png;base64,iVBORw0KGgo='], lang: 'vi' });
    assert.equal(photo.status, 200, JSON.stringify(photo.body));
    assert.equal(seen.images.length, 1);
    assert.equal(photo.body.photo.firstWrong, 1);
    assert.ok(!('before' in photo.body.photo));
    assert.equal((await call('binh', 'POST', '/api/gap/photo', { work: 'x' })).status, 429);
    const undone = (await call('binh', 'POST', `/api/gap/photo/${photo.body.photo.id}`, { agreed: false })).body;
    assert.deepEqual(undone.skills, before.skills);
  } finally { close(); }
});

test('AI output is cleaned before it reaches the map', () => {
  assert.equal(normalizePhoto({ lines: [] }), null);
  const right = normalizePhoto({ lines: [{ text: 'a', ok: true }], firstWrong: -1, kind: 'concept', reason: 'x', used: [{ skill: 'extrema', ok: false }], suspect: 'extrema' })!;
  assert.deepEqual([right.kind, right.suspect, right.reason, right.used], ['none', null, '', [{ skill: 'extrema', ok: true }]]);
  const odd = normalizePhoto({ lines: [{ text: 'a', ok: true }, { text: 'b', ok: false }], firstWrong: 9, kind: '?', used: [], suspect: 'extrema' })!;
  assert.deepEqual([odd.firstWrong, odd.kind, odd.used], [1, 'procedure', [{ skill: 'extrema', ok: false }]]);
});

test('before/after test of a class', async () => {
  const { dir, call, close } = await setup();
  try {
    assert.equal((await call('an', 'POST', '/api/gap/class/c1/tests', { title: 'x', skills: ['extrema'] })).status, 403);
    assert.equal((await call('an', 'GET', '/api/gap/class/c1')).status, 403);
    const id = (await call('teacher', 'POST', '/api/gap/class/c1/tests', { title: 'Khảo sát', skills: ['extrema', 'quad-eq'], perSkill: 2, minutes: 20 })).body.id;
    assert.ok(notes.includes(`an #gaps/test-${id}`));
    assert.equal((await call('khach', 'POST', `/api/gap/tests/${id}/start`)).status, 403);
    const sit = async (who: string, right: number) => {
      const s = (await call(who, 'POST', `/api/gap/tests/${id}/start`)).body;
      assert.equal(s.questions.length, 4);
      const t = JSON.parse(fs.readFileSync(path.join(dir, 'class-tests.json'), 'utf-8'))[0];
      const qs = t.rounds[t.rounds.length - 1].entries[who].qs as Array<[string, number, number]>;
      return (await call(who, 'POST', `/api/gap/tests/${id}/submit`, { answers: qs.map((q, i) => (i < right ? makeQuestion(...q).a.join(';') : '')) })).body;
    };
    assert.deepEqual(await sit('an', 1), { correct: 1, total: 4 });
    await sit('binh', 2);
    assert.equal((await call('an', 'POST', `/api/gap/tests/${id}/start`)).status, 400);
    assert.equal((await call('teacher', 'POST', `/api/gap/tests/${id}/round`, { action: 'open' })).status, 400);
    await call('teacher', 'POST', `/api/gap/tests/${id}/round`, { action: 'close' });
    await call('teacher', 'POST', `/api/gap/tests/${id}/round`, { action: 'open' });
    await sit('an', 4);
    const t = (await call('teacher', 'GET', '/api/gap/class/c1/tests')).body.tests[0];
    const row = (who: string) => t.rows.find((r: Any) => r.userId === who);
    assert.deepEqual([row('an').scores, row('binh').scores, row('cuong').scores], [[2.5, 10], [5, null], [null, null]]);
    assert.deepEqual(row('an').bySkill, [[1, 0], [2, 2]]);
    const mine = (await call('an', 'GET', '/api/gap/class/c1/tests')).body.tests[0];
    assert.equal(mine.rows, null);
    assert.equal(mine.rounds[1].mine.score, 10);
  } finally { close(); }
});

test('mistake notebook', async () => {
  const { dir, hub, call, close } = await setup();
  try {
    const qs = [{ q: '1+1', o: ['2', '3'], a: 0, e: 'cộng' }, { q: '2+2', o: ['4', '5'], a: 0, e: '' }];
    hub.addPaper('an', 'mock:1', 'Đề 1', 'math', qs, [1, 0]);
    const ex = bank.find((e) => e.numeric?.length)!;
    hub.noteWork('an', true, { key: `ex:${ex.id}`, kind: 'exercise', subject: ex.subject, title: ex.title, ref: ex.id });
    hub.noteWork('an', false, { key: `ex:${ex.id}`, kind: 'exercise', subject: ex.subject, title: ex.title, ref: ex.id });
    const list = (await call('an', 'GET', '/api/mistakes')).body.mistakes;
    assert.equal(list.length, 2);
    const mcq = list.find((m: Any) => m.kind === 'mcq');
    assert.ok(!('a' in mcq) && !('e' in mcq), 'the key stays on the server until the retry');
    // Early right answers do not count as remembered.
    assert.equal((await call('an', 'POST', '/api/mistakes/retry', { key: 'mock:1:0', choice: 0 })).body.mistake.box, 0);
    const file = path.join(dir, 'learning', 'an.json');
    for (let i = 1; i <= 4; i++) {
      const h = hub as unknown as { data: (u: string) => { mistakes: Array<{ key: string; due: string }> } };
      h.data('an').mistakes.find((m) => m.key === 'mock:1:0')!.due = new Date(Date.now() - 1000).toISOString();
      const r = (await call('an', 'POST', '/api/mistakes/retry', { key: 'mock:1:0', choice: 0 })).body;
      assert.equal(r.mistake.box, i); assert.equal(!!r.mistake.done, i === 4);
    }
    const r = (await call('an', 'POST', '/api/mistakes/retry', { key: `ex:${ex.id}`, answer: '123456' })).body;
    assert.deepEqual([r.ok, r.mistake.times, r.solution.answer], [false, 2, ex.answer]);
    assert.ok(fs.existsSync(file));
    hub.forget('an');
    assert.ok(!fs.existsSync(file));
    assert.equal((await call('an', 'GET', '/api/mistakes')).body.mistakes.length, 0);
  } finally { close(); }
});

test('shared chats: public to read, only the owner removes them', async () => {
  const { call, close } = await setup();
  try {
    const { id } = (await call('an', 'POST', '/api/share', { title: 'Hỏi', messages: [{ role: 'student', content: 'a' }, { role: 'tutor', content: 'b' }] })).body;
    const open = await call('', 'GET', `/api/share/${id}`);
    assert.deepEqual([open.status, open.body.by, open.body.messages.length], [200, 'AN', 2]);
    assert.equal((await call('binh', 'DELETE', `/api/share/${id}`)).status, 403);
    await call('an', 'DELETE', `/api/share/${id}`);
    assert.equal((await call('', 'GET', `/api/share/${id}`)).status, 404);
  } finally { close(); }
});

test('duels', async () => {
  assert.equal(winnerOf(['a', 'b'], [{ 0: 5 }, { 0: 9, 1: 20 }]), 'b');
  assert.equal(winnerOf(['a', 'b'], [{ 0: 5 }, { 1: 9 }]), 'a');
  assert.equal(winnerOf(['a', 'b'], [{}, {}]), null);
  const { duels, call, close } = await setup();
  try {
    const live = (duels as unknown as { live: Map<string, Any> }).live;
    const { id } = (await call('an', 'POST', '/api/duels', { subject: 'math', grade: 10, mode: 'open' })).body;
    assert.equal((await call('an', 'GET', `/api/duels/${id}`)).body.duel.status, 'waiting');
    assert.equal((await call('binh', 'POST', '/api/duels', { subject: 'math', grade: 10, mode: 'open' })).body.id, id);
    assert.equal((await call('cuong', 'POST', '/api/duels/join', { id })).body.error, 'duel_full');
    let v = (await call('an', 'GET', `/api/duels/${id}`)).body.duel;
    assert.deepEqual([v.status, v.questions.length], ['countdown', 0]);
    live.get(id).start = Date.now() - 1000;
    const items = live.get(id).items as Array<{ skill: string; variant: number; seed: number }>;
    const right = (i: number) => makeQuestion(items[i].skill, items[i].variant, items[i].seed).a.join(';');
    assert.equal((await call('binh', 'POST', `/api/duels/${id}/answer`, { index: 0, answer: '987654' })).body.ok, false);
    assert.equal((await call('binh', 'POST', `/api/duels/${id}/answer`, { index: 0, answer: right(0) })).status, 429);
    for (let i = 0; i < items.length; i++) v = (await call('an', 'POST', `/api/duels/${id}/answer`, { index: i, answer: right(i) })).body.duel;
    assert.deepEqual([v.status, v.result.won, v.result.key.length], ['ended', true, 5]);
    assert.equal((await call('binh', 'GET', '/api/duels')).body.losses, 1);
    // Every subject and grade has enough questions, and the computer opponent counts apart.
    for (const [subject, grade] of [['physics', 11], ['chemistry', 10], ['physics', 12], ['math', 6], ['math', 12]]) {
      const d = (await call('cuong', 'POST', '/api/duels', { subject, grade, mode: 'bot' })).body;
      const x = live.get(d.id); assert.equal(x.items.length, 5, `${subject} ${grade}`); assert.equal(x.players[1], BOT);
      x.start = Date.now() - 1000;
      const view = (await call('cuong', 'GET', `/api/duels/${d.id}`)).body.duel;
      assert.ok(view.questions.every((q: Any) => q.q && q.count > 0));
      await call('cuong', 'POST', `/api/duels/${d.id}/leave`);
    }
    const c = (await call('cuong', 'GET', '/api/duels')).body;
    assert.deepEqual([c.wins, c.losses, c.recent.length], [0, 0, 5]);
  } finally { close(); }
});
