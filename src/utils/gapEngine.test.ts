import assert from 'node:assert/strict';
import test from 'node:test';
import { ancestors, SKILLS, SKILL_BY_ID } from '../data/skillGraph.ts';
import { dueSkills, observe, pathUp, probeDone, probeRoots, rootGaps, startProbe, statusOf, stepProbe, type SkillMap, type SkillState } from './gapEngine.ts';

const answers = (list: boolean[]) => list.reduce<SkillState | undefined>((st, x) => observe(st, x), undefined);

test('the map has no loops and only builds on skills of the same or a lower grade', () => {
  assert.equal(SKILL_BY_ID.size, SKILLS.length);
  for (const s of SKILLS) {
    for (const x of s.needs) assert.ok(SKILL_BY_ID.has(x), `${s.id} needs unknown ${x}`);
    assert.ok(!ancestors(s.id).includes(s.id), `${s.id} rests on itself`);
  }
});

test('status follows the answers', () => {
  assert.equal(statusOf(undefined), 'new');
  assert.equal(statusOf(answers([true])), 'ok');
  assert.equal(statusOf(answers([false])), 'gap');
  assert.equal(statusOf(answers([false, false, true])), 'learning');
  assert.equal(statusOf(answers([false, false, true, true])), 'ok');
  // A photo alone never proves a skill, and hints at a gap.
  assert.equal(statusOf(observe(undefined, true, 'photo')), 'learning');
  assert.equal(statusOf(observe(undefined, false, 'photo')), 'gap');
});

test('a closed gap comes back for checks after 3, 7 and 21 days, and reopens when a check fails', () => {
  const day = 86_400_000;
  let now = Date.parse('2026-12-01T00:00:00Z');
  let st = observe(undefined, false, 'quiz', now);
  st = observe(st, false, 'quiz', now);
  for (let i = 0; i < 3; i++) st = observe(st, true, 'quiz', now);
  assert.equal(Date.parse(st.due!) - now, 3 * day);
  assert.deepEqual(dueSkills({ sqrt: st }, now), []);
  now += 3 * day;
  assert.deepEqual(dueSkills({ sqrt: st }, now), ['sqrt']);
  const failed = [1, 2, 3].reduce((x) => observe(x, false, 'quiz', now), st);
  assert.equal(statusOf(failed), 'gap');
  assert.equal(failed.due, undefined);
  st = observe(st, true, 'quiz', now);
  assert.equal(Date.parse(st.due!) - now, 7 * day);
  now += 7 * day; st = observe(st, true, 'quiz', now);
  assert.equal(Date.parse(st.due!) - now, 21 * day);
  now += 21 * day; st = observe(st, true, 'quiz', now);
  assert.equal(st.due, undefined);
});

/** Runs the search against a student who fails exactly the given skills. */
function search(target: string, gaps: string[]) {
  const map: SkillMap = {};
  let probe = startProbe(target, map);
  while (!probeDone(probe)) {
    const id = probe.queue[0];
    const right = !gaps.includes(id);
    map[id] = observe(map[id], right);
    probe = stepProbe(probe, right, map);
  }
  return { probe, map };
}

test('the search walks down to the real cause', () => {
  const { probe, map } = search('extrema', ['extrema', 'monotone', 'sign-table', 'linear-ineq']);
  assert.deepEqual(probeRoots(probe), ['linear-ineq']);
  assert.deepEqual(pathUp(probe, 'linear-ineq'), ['linear-ineq', 'sign-table', 'monotone', 'extrema']);
  assert.deepEqual(rootGaps(map).map((s) => s.id), ['linear-ineq']);
  assert.ok(probe.asked <= 20);
});

test('the search stops at the skill itself when everything below is fine, and finds nothing for a slip', () => {
  assert.deepEqual(probeRoots(search('viete', ['viete']).probe), ['viete']);
  const fine = search('viete', []);
  assert.deepEqual(probeRoots(fine.probe), []);
  assert.equal(fine.probe.asked, 1);
});
