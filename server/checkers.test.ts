import assert from 'node:assert/strict';
import test from 'node:test';
import { checkCamp, checkPowers, checkFestival, checkQuake, makeChecker, scoreOf } from './checkers.ts';

const IN = '3\n0 120 240\n300.0000\n';

test('camp checker accepts any tree within the length limit', () => {
  assert.equal(checkCamp(IN, '1\n0.0000 0.0000\n1 4\n2 4\n3 4\n'), true);
  assert.equal(checkCamp('3\n0 90 180\n282.8428\n', '0\n1 2\n3 2\n'), true);
});

test('camp checker rejects long, broken or malformed wirings', () => {
  assert.equal(checkCamp(IN, '0\n1 2\n2 3\n'), false); // 346.4 > 300
  assert.equal(checkCamp(IN, '1\n0 0\n1 4\n2 4\n2 4\n'), false); // camp 3 not connected
  assert.equal(checkCamp(IN, '1\n0 0\n1 4\n2 4\n3 5\n'), false); // no point 5
  assert.equal(checkCamp(IN, '1\n0 0\n1 4\n2 4\n'), false); // edge missing
  assert.equal(checkCamp('3\n0 1 2\n500\n', '1\n101 0\n1 4\n2 4\n3 4\n'), false); // outside the field
  assert.equal(checkCamp(IN, ''), false);
  assert.equal(checkCamp(IN, 'abc'), false);
});

const Q = '4 10\n12 9 49 51\n1 2 1\n1 3 1\n2 4 2\n', BEST = '7\n0\n';
test('quake checker accepts any order of transports that works', () => {
  assert.equal(checkQuake(Q, BEST, '7\n3\n3 1 19\n4 2 20\n1 2 1\n'), true);
  assert.equal(checkQuake(Q, BEST, '7\n3\n1 2 1\n4 2 20\n3 1 19\n'), true);
});
test('quake checker rejects wrong totals, missing plans and impossible transports', () => {
  for (const out of ['8\n3\n3 1 19\n4 2 20\n1 2 1', '7', '7\n0', '7\n3\n3 1 19\n4 2 20\n1 4 1', '7\n3\n3 1 60\n4 2 20\n1 2 1', '7\n2\n3 1 19\n4 2 20', '7\n4\n3 1 19\n4 2 20\n1 2 1\n2 1 1'])
    assert.equal(checkQuake(Q, BEST, out), false, out);
});
test('abs checker allows a small absolute error only', () => {
  const c = makeChecker('abs:0.011')!;
  assert.equal(c('104426778.75', '104426778.76', ''), true);
  assert.equal(c('104426778.75', '104426779.75', ''), false);
});

test('function tasks follow the official scoring tables', () => {
  const color = makeChecker('grader:color')!, magic = makeChecker('grader:magic')!, fest = makeChecker('grader:fest')!, valid = makeChecker('grader:valid')!;
  assert.deepEqual([1400, 2800, 14000, 14001].map((p) => color('OK 1200\n', `OK ${p}\n`, '')), [1, 0.5, 0.1, 0]);
  assert.deepEqual([49, 56, 57, 58, 87, 88, 89].map((m) => magic('OK 49\n', `OK ${m}\n`, '')), [1, 1, 0.8, 0.6, 0.02, 0, 0]);
  assert.deepEqual([4, 5, 6, 7, 8, 15, 16].map((p) => fest('OK 5\n', `OK ${p}\n`, '10 0 2\n')), [1, 1, 0.8, 0.6, 0.5, 1 / 9, 0]);
  assert.equal(valid('OK 371\n', 'OK 5000\n', ''), 1);
  for (const got of ['WA wrong tree', '', 'OK', 'OK 3\nOK 3', 'x OK 3']) assert.equal(valid('OK 371\n', got, ''), 0, got);
});
test('a subtask earns the share of its worst test', () => {
  const st = [{ points: 10, tests: [0, 1] }, { points: 90, tests: [2, 3] }];
  assert.equal(scoreOf(st, [1, 1, 1, 0.8]), 82);
  assert.equal(scoreOf(st, [true, false, true, true]), 90);
  assert.equal(scoreOf(st, [1, 1, 0, 1]), 10);
});

test('powers checker replays the operations', () => {
  assert.equal(checkPowers('2\n', '2\n+ 1 1 2\n* 2 2 2\n'), 1);
  assert.equal(checkPowers('1\n', '0\n'), 1);
  for (const out of ['1\n+ 1 1 2', '2\n+ 1 1 2\n* 2 2 3', '2\n+ 1 1 2\n* 2 2', '2\n- 1 1 2\n* 2 2 2', '', '3\n+ 1 1 2\n* 2 2 2']) assert.equal(checkPowers('2\n', out), 0, out);
  const slow = '12\n' + '* 1 1 1\n'.repeat(10) + '+ 1 1 2\n* 2 2 2\n'; // Q = 6
  assert.ok(Math.abs(checkPowers('2\n', slow) - 0.81) < 1e-9);
});
test('smatch scoring uses the worst call', () => {
  const c = makeChecker('grader:match')!, s = '2\n5 1 5\n6 1 6\n';
  assert.equal(c('OK 20 30\n', 'OK 20 29\n', s), 1);
  assert.equal(c('OK 20 30\n', 'OK 19 34\n', s), 0.8);
  assert.equal(c('OK 20 30\n', 'OK 26 30\n', s), 0.4);
  for (const g of ['OK 20', 'OK 99999 30', 'WA x', 'OK 20 30 1']) assert.equal(c('OK 20 30\n', g, s), 0, g);
  assert.deepEqual([17, 18, 25, 49].map((q) => makeChecker('grader:treasure')!('OK 1\n', `OK ${q}\n`, '')), [1, 0.7 + 0.2, 0.7, 0.25]);
  assert.deepEqual([66, 76, 94, 277].map((q) => makeChecker('grader:cpoint')!('OK 1\n', `OK ${q}\n`, '')), [1, 0.9, 0.4, 0]);
  const bike = makeChecker('grader:bike')!, nav = makeChecker('grader:navigation')!;
  assert.deepEqual(['OK 7 1', 'OK 7 0', 'OK 8 1', 'WA x'].map((g) => bike('OK 7 1\n', g + '\n', '')), [1, 0.5, 0, 0]);
  assert.deepEqual([nav('OK 5 5\n', 'OK 5 5\n', ''), nav('OK 4 3\n', 'OK 5 3\n', ''), nav('OK 5 2\n', 'OK 9 2\n', ''), nav('OK 5 5\n', 'OK 16 5\n', '')], [1, 0.875, 6 / 14, 0.4]);
  assert.deepEqual(['OK 1 1', 'OK 1 0', 'WA x', 'OK 1'].map((g) => makeChecker('grader:sphinx')!('OK 1 1\n', g + '\n', '')), [1, 0.5, 0, 0]);
  assert.deepEqual([66, 67, 101].map((q) => makeChecker('grader:message')!('OK 66\n', `OK ${q}\n`, '')), [1, 0.95, 0]);
  const hack = makeChecker('grader:hack')!, perm = makeChecker('grader:permgame')!;
  assert.deepEqual([hack('OK 1\n', 'OK 900000\n', '1\n1000000\n'), hack('OK 1\n', 'OK 110000\n', '1\n1000001\n'), hack('OK 1\n', 'OK 1000000\n', '1\n1000001\n')].map((x) => Math.round(Number(x) * 100)), [100, 100, 2]);
  assert.deepEqual([perm('OK 5 1 9\n', 'OK 5 27 9\n', ''), perm('OK 5 1 9\n', 'OK 5 36 9\n', ''), perm('OK 5 1 9\n', 'OK 6 0 9\n', '')].map((x) => Math.round(Number(x) * 100)), [100, 70, 0]);
});

test('IOI 2025 checkers', () => {
  const inp = '4 13\n4 1\n500 3\n8 3\n14 4\n', ok = (g: string) => checkFestival(inp, '3\n', g);
  assert.ok(ok('3\n2 3 0\n'));
  for (const g of ['3\n0 2 3\n', '2\n2 0\n', '3\n2 2 0\n', '3\n2 3 4\n', '3\n2 3 0 1\n', '', '4\n2 3 0\n']) assert.ok(!ok(g), g);
  assert.ok(checkFestival('1 1\n2 4\n', '0\n', '0\n'));
  const mig = makeChecker('grader:migrations')!, tri = makeChecker('grader:triples')!, map = makeChecker('grader:worldmap')!;
  assert.deepEqual(['OK 4 8 2', 'OK 4 32 2', 'OK 5 50 2', 'OK 4 8 1', 'WA x', 'OK 4 51 2'].map((g) => Math.round(70 * Number(mig('OK 4 8 2\n', g + '\n', '')))), [70, 40, 35, 0, 0, 0]);
  assert.deepEqual(['OK 4 50 1', 'OK 101 50 1', 'OK 9997 9 1', 'OK 20000 9 1'].map((g) => Math.round(30 * Number(mig('OK 4 6 1\n', g + '\n', '')))), [30, 23, 16, 10]);
  assert.deepEqual([tri('OK 30\n', 'OK 15\n', '2 20 30\n'), tri('OK 30\n', 'OK 15\n', '1 3\n1 1 1\n'), tri('OK 3\n', 'OK 3\n', '1 3\n1 1 1\n')], [0.5, 0, 1]);
  assert.deepEqual([map('OK 1\n', 'OK 3\n', '1 1\n'), map('OK 1\n', 'OK 6\n', '1 1\n'), map('OK 1\n', 'OK 6\n', '1 0\n')], [0.75, 0, 1]);
  const ball = makeChecker('grader:ballmachine')!, cls = makeChecker('grader:classroom')!, city = makeChecker('grader:magiccity')!;
  assert.deepEqual(['44', '45', '71', '100', '900'].map((c) => Math.round(60 * Number(ball('OK 38\n', `OK ${c}\n`, '9 3 4\n')))), [60, 59, 33, 27, 7]);
  assert.deepEqual([ball('OK 38\n', 'OK 45\n', '9 3 3\n'), ball('OK 38\n', 'OK 46\n', '9 3 3\n'), ball('OK 38\n', 'OK 900\n', '9 3 0\n'), ball('OK 38\n', 'WA x\n', '9 3 0\n')], [1, 0.52, 1, 0]);
  assert.deepEqual([2, 3, 4, 5, 13, 14, 63].map((c) => Math.round(1000 * Number(cls('OK 2\n', `OK ${c}\n`, '')))), [1000, 750, 550, 500, 260, 230, 44]);
  assert.deepEqual([12, 18, 24, 48].map((n) => Math.round(1000 * Number(city('OK 12\n', `OK ${n}\n`, '2\n')))), [1000, 550, 400, 250]);
  assert.equal(city('OK 72\n', 'OK 72\n', '6\n'), 1);
});
