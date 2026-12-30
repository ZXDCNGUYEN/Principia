/**
 * Checks the gap search on made-up students and prints a comparison.
 *   node scripts/simulate-gap-search.ts [students]
 *
 * A made-up student has one true root gap; every skill on the way from it to the failed
 * exercise fails too, and all other skills are fine. Answers contain careless slips and lucky
 * guesses. These are SIMULATED students: the numbers say how the method behaves, not how
 * much real students improve.
 */
import { ancestors, SKILLS, SKILL_BY_ID } from '../src/data/skillGraph.ts';
import { observe, probeDone, probeRoots, startProbe, stepProbe, type SkillMap } from '../src/utils/gapEngine.ts';
import { Rng } from '../server/skills/questions.ts';

const N = Number(process.argv[2]) || 20_000;

function student(r: Rng) {
  const targets = SKILLS.filter((s) => ancestors(s.id).length >= 6);
  const target = r.pick(targets).id;
  const root = r.pick([target, ...ancestors(target)]);
  const broken = new Set<string>([root]);
  // One chain of skills from the root up to the target.
  for (let at = root; at !== target; ) {
    const up = SKILLS.filter((s) => s.needs.includes(at) && (s.id === target || ancestors(target).includes(s.id)));
    at = r.pick(up).id;
    broken.add(at);
  }
  return { target, root, broken };
}

function run(slip: number, guess: number) {
  const r = new Rng(2026);
  const score = { search: [0, 0], all: [0, 0], direct: [0, 0] };
  for (let i = 0; i < N; i++) {
    const { target, root, broken } = student(r);
    const right = (id: string) => (broken.has(id) ? r.next() < guess : r.next() >= slip);
    // 1. Our search.
    let map: SkillMap = {};
    let probe = startProbe(target, map);
    while (!probeDone(probe)) { const id = probe.queue[0]; const ok = right(id); map = { ...map, [id]: observe(map[id], ok) }; probe = stepProbe(probe, ok, map); }
    const roots = probeRoots(probe);
    score.search[0] += roots.length === 1 && roots[0] === root ? 1 : 0; score.search[1] += probe.asked;
    // 2. One question for every skill underneath, then take the deepest failures.
    const all = [target, ...ancestors(target)];
    const bad = new Set(all.filter((id) => !right(id)));
    const low = [...bad].filter((id) => !SKILL_BY_ID.get(id)!.needs.some((x) => bad.has(x)));
    score.all[0] += low.length === 1 && low[0] === root ? 1 : 0; score.all[1] += all.length;
    // 3. No search: blame the skill of the exercise itself.
    score.direct[0] += target === root ? 1 : 0;
  }
  const row = (name: string, [ok, q]: number[]) => console.log(`  ${name.padEnd(34)} ${((100 * ok) / N).toFixed(1).padStart(5)}%   ${(q / N).toFixed(1).padStart(5)}`);
  console.log(`\nslip ${slip * 100}%, guess ${guess * 100}%  (${N} simulated students)`);
  console.log(`  ${''.padEnd(34)} exact root  questions`);
  row('gap search', score.search); row('one question on every skill', score.all); row('blame the exercise topic', score.direct);
}
for (const [s, g] of [[0, 0], [0.05, 0.05], [0.1, 0.1], [0.15, 0.1]]) run(s, g);
