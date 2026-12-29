/** Assigns a Codeforces-style difficulty rating (800–3500, step 100) to every built-in code problem.
 *  Olympiad tasks get hand-picked values; others are estimated from difficulty + topic. Output: src/data/problemRatings.ts */
import fs from 'node:fs';
import { CODE_PROBLEMS } from '../src/data/codeProblems.ts';
const MANUAL: Record<string, number> = {
  'oly-triangle': 1100, 'oly-game': 1500, 'oly-palindrome': 1500, 'oly-mobiles': 1800, 'oly-batch': 2300, 'oly-miners': 1900, 'oly-islands': 2600,
  'oly-raisins': 1900, 'oly-poi': 1200, 'oly-quality': 2200, 'oly-ricehub': 1900, 'oly-race': 2500, 'oly-dreaming': 2400, 'oly-wall': 2300,
  'oly-shoes': 2000, 'oly-backup': 2400, 'oly-commando': 2400, 'oly-palindromes': 2500, 'oly-oil': 2400, 'oly-stove': 1300, 'oly-bitaro': 1300,
  'oly-jjooii': 1700, 'oly-exhibition': 1900, 'oly-haybales': 1200, 'oly-cowdance': 1500, 'oly-lemonade': 1200, 'oly-grass': 1300, 'oly-closing': 1700,
  'oly-sgame': 1300, 'oly-seq198': 2100, 'oly-polygon': 2000, 'oly-flowers': 1300, 'oly-postoffice': 1900, 'oly-trail': 1800, 'oly-phidias': 1700,
  'oly-mayan': 1300, 'oly-garage': 1100, 'oly-boxes': 2100, 'oly-veg4': 1700, 'oly-neckties': 1600, 'oly-moocast': 1200, 'oly-breedcount': 1000,
  'oly-sevens': 1200, 'oly-angry': 1500, 'oly-helpcross': 1600, 'oly-lifeguards': 1500, 'oly-rental': 1600, 'oly-outofsorts': 1700, 'oly-convention': 1500, 'oly-icyperim': 1300,
  'oly-loan': 1900, 'oly-wormsort': 1600, 'oly-berries': 1900, 'oly-swapity': 1600, 'oly-trisum': 1700, 'oly-clocktree': 1800, 'oly-dance': 1700, 'oly-notime': 1700,
  'oly-spacedout': 1600, 'oly-comfy': 1700, 'oly-yearcow': 1500, 'oly-green': 1700, 'oly-soulmates': 1900, 'oly-frisbee': 1400, 'oly-veg3': 2000, 'oly-stamps3': 2000,
  'oly-snowball': 1700, 'oly-castella': 1200, 'oly-selfstudy': 1700, 'oly-stones2': 1200, 'oly-roomtemp': 1400, 'oly-dispatch': 2100, 'oly-splitseq': 2300, 'oly-sculptures': 2300,
  'oly-rivers': 2200, 'oly-sails': 2400, 'oly-mecho': 1800,
  'oly-voi26light': 2500, 'oly-voi26gift': 2300, 'oly-voi26post': 2500, 'oly-voi26tet': 1900, 'oly-voi26pine': 2400, 'oly-voi26camp': 2700,
  'oly-voi25ship': 1900, 'oly-voi25robot': 2400, 'oly-voi25pnum': 2600, 'oly-voi25cycle': 2600, 'oly-voi25seq': 2300, 'oly-voi25encode': 2400,
  'oly-voi24three': 2400, 'oly-voi24rank': 2200, 'oly-voi24buy': 2600, 'oly-voi24wood': 2400, 'oly-voi24net': 2400, 'oly-voi24noel': 2500,
  'oly-voi23dna': 1700, 'oly-voi23income': 2300, 'oly-voi23robot': 2500, 'oly-voi23wood': 2100, 'oly-voi23smart': 2600, 'oly-voi23food': 2500,
  'oly-voi22pair': 1900, 'oly-voi22graph': 1800, 'oly-voi22net': 2300, 'oly-voi22seg': 1900, 'oly-voi22paint': 2400, 'oly-voi22matrix': 2700,
  'oly-voi21noel': 1900, 'oly-voi21net': 2200, 'oly-voi21or': 2200, 'oly-voi21bonus': 2300, 'oly-voi21rmat': 2200, 'oly-voi21team': 2500,
  'oly-voi20bonus': 1700, 'oly-voi20bus': 2400, 'oly-voi20stars': 2400, 'oly-voi20light': 1700, 'oly-voi20build': 2200, 'oly-voi20quake': 2400,
  'oly-voi19solar': 1500, 'oly-voi19run': 2500, 'oly-voi19pal': 2400, 'oly-voi19zip': 1600, 'oly-voi19robot': 2500, 'oly-voi19fill': 2400,
  'oly-ioi26ball': 3100, 'oly-ioi26mon': 2800, 'oly-ioi26tile': 2000, 'oly-ioi26class': 3400, 'oly-ioi26city': 2300, 'oly-ioi26part': 2900, 'oly-ioi25souv': 2200, 'oly-ioi25triples': 2800, 'oly-ioi25map': 2300, 'oly-ioi25fest': 2500, 'oly-ioi25migr': 3400, 'oly-ioi25llama': 2700, 'oly-ioi24nile': 2000, 'oly-ioi24msg': 2700, 'oly-ioi24tree': 2700, 'oly-ioi24hier': 3200, 'oly-ioi24mosaic': 1900, 'oly-ioi24sphinx': 2700, 'oly-apio26bike': 2700, 'oly-apio26nav': 3100, 'oly-apio26party': 3100, 'oly-apio24sep': 1700, 'oly-apio24train': 2500, 'oly-apio24show': 2100, 'oly-apio25hack': 2400, 'oly-apio25perm': 3100, 'oly-apio25rot': 2200,
  'oly-tst25sort': 2000, 'oly-tst25pow': 2400, 'oly-tst25maze': 3000, 'oly-tst25perm': 3100, 'oly-tst25point': 2700, 'oly-tst25match': 2600, 'oly-tst26color': 2700, 'oly-tst26magic': 2700, 'oly-tst26vm': 2400, 'oly-tst26station': 3000, 'oly-tst26fest': 2800, 'oly-tst26game': 2600,
};
const HARD_TAGS: Record<string, number> = {
  centroid: 500, 'segment-tree-beats': 600, 'convex-hull-trick': 400, 'palindromic-tree': 500, 'link-cut': 700, 'suffix-array': 500, fft: 600, flow: 500,
  'heavy-light': 500, 'sqrt-mo': 400, lca: 200, 'segment-tree': 250, lazy: 300, fenwick: 150, 'dp-bitmask': 300, 'dp-digit': 300, 'dp-tree': 250,
  'matrix-power': 300, 'scc-2sat': 350, geometry: 200, 'number-theory': 150, 'gauss-xor-basis': 450, 'wavelet-tree': 600, trie: 150, 'string-hashing': 200,
  'bridges-euler': 300, mst: 100, 'shortest-paths': 100, dsu: 50, 'multi-test': 100,
};
const BASE = { easy: 900, medium: 1500, hard: 2100 } as const;
const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 5; };
const out: Record<string, number> = {};
for (const p of CODE_PROBLEMS) {
  if (MANUAL[p.id]) { out[p.id] = MANUAL[p.id]; continue; }
  let r: number = BASE[p.difficulty] + Math.max(0, ...p.tags.map((t) => HARD_TAGS[t] ?? 0)) + hash(p.id) * 100 - 200;
  r = Math.round(r / 100) * 100;
  out[p.id] = Math.min(3500, Math.max(800, r));
}
fs.writeFileSync(new URL('../src/data/problemRatings.ts', import.meta.url), `/** Generated by scripts/gen-problem-ratings.mts: Codeforces-style rating of each built-in problem. */\nexport const PROBLEM_RATINGS: Record<string, number> = ${JSON.stringify(out)};\n`);
const hist: Record<number, number> = {}; for (const v of Object.values(out)) hist[v] = (hist[v] ?? 0) + 1;
console.log(Object.keys(out).length, JSON.stringify(hist));
