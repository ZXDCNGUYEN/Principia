import test from 'node:test';
import assert from 'node:assert/strict';
import { ratingDeltas, standings, weeklySlot, type Contest } from './communityHub.ts';

const c: Contest = { id: 'x', title: 'x', kind: 'official', start: '2026-01-01T00:00:00.000Z', durationMin: 60, problems: ['a', 'b'], rated: true, participants: [] };
const at = (m: number) => new Date(Date.parse(c.start) + m * 60_000).toISOString();

test('ICPC standings: solved first, then penalty with 20 min per wrong try', () => {
  const t = standings(c, [
    { userId: 'u1', problemId: 'a', verdict: 'WA', at: at(5) },
    { userId: 'u1', problemId: 'a', verdict: 'AC', at: at(10) },
    { userId: 'u2', problemId: 'a', verdict: 'AC', at: at(20) },
    { userId: 'u3', problemId: 'a', verdict: 'AC', at: at(3) },
    { userId: 'u3', problemId: 'b', verdict: 'AC', at: at(40) },
  ]);
  assert.deepEqual(t.map((r) => [r.userId, r.solved, r.penalty, r.rank]), [['u3', 2, 43, 1], ['u2', 1, 20, 2], ['u1', 1, 30, 3]]);
});

test('rating: winner gains, loser loses, equal ratings symmetric', () => {
  const d = ratingDeltas([{ userId: 'a', rating: 1500, rank: 1 }, { userId: 'b', rating: 1500, rank: 2 }]);
  assert.equal(d.get('a'), 20);
  assert.equal(d.get('b'), -20);
});

test('weekly slot is Sunday 20:00 Vietnam time', () => {
  const t = weeklySlot(Date.parse('2026-12-17T05:00:00Z')); // Thursday
  assert.equal(new Date(t).toISOString(), '2026-12-20T13:00:00.000Z');
});
