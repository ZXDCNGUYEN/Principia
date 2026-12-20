/**
 * Practice problems on other judges for each CS lecture: AtCoder (Educational DP Contest and the
 * AtCoder Library practice contest), LeetCode, plus topic search links for VNOJ, LQDOJ, CodeChef
 * and AtCoder. Codeforces problems are picked on the server from the Codeforces API.
 */
export type Platform = 'atcoder' | 'leetcode' | 'vnoj' | 'lqdoj' | 'codechef' | 'codeforces' | 'cses' | 'aoj' | 'luogu' | 'spoj' | 'cppro' | 'kattis' | 'timus' | 'loj' | 'wiki';
export interface ExternalProblem { platform: Platform; code: string; name: string; url: string }
export interface ExternalSearch { platform: Platform; label: string; url: string }

import { MORE_BY_ID } from './externalProblems2.ts';

const DP: Record<string, string> = {
  a: 'Frog 1', b: 'Frog 2', c: 'Vacation', d: 'Knapsack 1', e: 'Knapsack 2', f: 'LCS', g: 'Longest Path', h: 'Grid 1', i: 'Coins', j: 'Sushi', k: 'Stones', l: 'Deque', m: 'Candies',
  n: 'Slimes', o: 'Matching', p: 'Independent Set', q: 'Flowers', r: 'Walk', s: 'Digit Sum', t: 'Permutation', u: 'Grouping', v: 'Subtree', w: 'Intervals', x: 'Tower', y: 'Grid 2', z: 'Frog 3',
};
const ACL: Record<string, string> = {
  a: 'Disjoint Set Union', b: 'Fenwick Tree', c: 'Floor Sum', d: 'Maxflow', e: 'MinCostFlow', f: 'Convolution', g: 'SCC', h: 'Two SAT', i: 'Number of Substrings', j: 'Segment Tree', k: 'Range Affine Range Sum', l: 'Lazy Segment Tree',
};
const dp = (...ks: string[]): ExternalProblem[] => ks.map((k) => ({ platform: 'atcoder', code: `dp_${k}`, name: `EDPC ${k.toUpperCase()} · ${DP[k]}`, url: `https://atcoder.jp/contests/dp/tasks/dp_${k}` }));
const acl = (...ks: string[]): ExternalProblem[] => ks.map((k) => ({ platform: 'atcoder', code: `practice2_${k}`, name: `ACL ${k.toUpperCase()} · ${ACL[k]}`, url: `https://atcoder.jp/contests/practice2/tasks/practice2_${k}` }));
const title = (slug: string) => slug.split('-').map((w) => (/^(ii|iii|iv|k|n|x)$/.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))).join(' ');
const lc = (...slugs: string[]): ExternalProblem[] => slugs.map((s) => ({ platform: 'leetcode', code: s, name: title(s), url: `https://leetcode.com/problems/${s}/` }));

/** Hand-picked problems by lecture id. */
const BY_ID: Record<string, ExternalProblem[]> = {
  stl: lc('two-sum', 'valid-parentheses', 'kth-largest-element-in-an-array', 'merge-k-sorted-lists', 'find-median-from-data-stream'),
  sorting: lc('sort-colors', 'merge-intervals', 'largest-number', 'sort-an-array'),
  'prefix-sum': lc('range-sum-query-immutable', 'subarray-sum-equals-k', 'product-of-array-except-self', 'range-sum-query-2d-immutable'),
  'difference-array': lc('corporate-flight-bookings', 'car-pooling'),
  'two-pointers': lc('two-sum-ii-input-array-is-sorted', 'container-with-most-water', '3sum', 'trapping-rain-water', 'longest-substring-without-repeating-characters', 'minimum-window-substring'),
  'sliding-window-deque': lc('sliding-window-maximum', 'shortest-subarray-with-sum-at-least-k', 'constrained-subsequence-sum'),
  'monotonic-stack': lc('daily-temperatures', 'next-greater-element-i', 'largest-rectangle-in-histogram', 'maximal-rectangle', 'sum-of-subarray-minimums'),
  'binary-search': lc('binary-search', 'search-in-rotated-sorted-array', 'find-minimum-in-rotated-sorted-array', 'find-first-and-last-position-of-element-in-sorted-array', 'median-of-two-sorted-arrays'),
  'binary-search-answer': lc('koko-eating-bananas', 'capacity-to-ship-packages-within-d-days', 'split-array-largest-sum', 'magnetic-force-between-two-balls'),
  sieve: lc('count-primes', 'ugly-number-ii', 'four-divisors'),
  'bitmask-bitset': lc('single-number', 'counting-bits', 'number-of-1-bits', 'subsets', 'maximum-xor-of-two-numbers-in-an-array'),
  'coordinate-compression': lc('count-of-smaller-numbers-after-self', 'rank-transform-of-an-array'),
  'meet-in-the-middle': lc('partition-array-into-two-arrays-to-minimize-sum-difference', 'closest-subsequence-sum'),
  backtracking: lc('subsets', 'permutations', 'combination-sum', 'n-queens', 'sudoku-solver', 'word-search'),
  greedy: lc('jump-game', 'jump-game-ii', 'gas-station', 'non-overlapping-intervals', 'task-scheduler', 'candy'),
  'exchange-argument': lc('largest-number', 'queue-reconstruction-by-height', 'minimum-number-of-arrows-to-burst-balloons'),
  dp: [...dp('a', 'b', 'c', 'd', 'e', 'h'), ...lc('climbing-stairs', 'house-robber', 'coin-change', 'unique-paths')],
  'classic-dp': [...dp('d', 'e', 'f', 'g', 'i', 'k', 'l'), ...lc('longest-increasing-subsequence', 'longest-common-subsequence', 'edit-distance', 'partition-equal-subset-sum', 'russian-doll-envelopes')],
  'divide-and-conquer': lc('count-of-range-sum', 'reverse-pairs', 'different-ways-to-add-parentheses'),
  trees: lc('maximum-depth-of-binary-tree', 'binary-tree-level-order-traversal', 'diameter-of-binary-tree', 'binary-tree-maximum-path-sum', 'serialize-and-deserialize-binary-tree'),
  graph: lc('number-of-islands', 'clone-graph', 'rotting-oranges', 'is-graph-bipartite', 'word-ladder'),
  'topo-sort-dag': [...dp('g'), ...lc('course-schedule', 'course-schedule-ii', 'longest-increasing-path-in-a-matrix', 'parallel-courses-iii')],
  'bfs-variants': lc('shortest-path-in-binary-matrix', 'minimum-obstacle-removal-to-reach-corner', 'shortest-path-visiting-all-nodes', 'open-the-lock'),
  'euler-tour-binary-lifting': lc('kth-ancestor-of-a-tree-node', 'lowest-common-ancestor-of-a-binary-tree'),
  dsu: [...acl('a'), ...lc('number-of-provinces', 'redundant-connection', 'accounts-merge', 'satisfiability-of-equality-equations')],
  'rollback-dsu': acl('a'),
  'segment-tree': [...acl('j'), ...lc('range-sum-query-mutable', 'count-of-range-sum', 'falling-squares')],
  'lazy-propagation': [...acl('k', 'l'), ...lc('range-module', 'my-calendar-iii')],
  fenwick: [...acl('b'), ...lc('range-sum-query-mutable', 'count-of-smaller-numbers-after-self', 'reverse-pairs')],
  'sparse-table': lc('sliding-window-maximum'),
  trie: lc('implement-trie-prefix-tree', 'design-add-and-search-words-data-structure', 'word-search-ii', 'maximum-xor-of-two-numbers-in-an-array'),
  'segment-tree-variants': acl('j', 'l'),
  'shortest-paths': lc('network-delay-time', 'cheapest-flights-within-k-stops', 'path-with-minimum-effort', 'find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance', 'swim-in-rising-water'),
  mst: [...acl('a'), ...lc('min-cost-to-connect-all-points', 'find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree')],
  'scc-2sat': acl('g', 'h'),
  lca: lc('lowest-common-ancestor-of-a-binary-tree', 'lowest-common-ancestor-of-a-binary-search-tree', 'kth-ancestor-of-a-tree-node'),
  'bridges-euler': lc('critical-connections-in-a-network', 'reconstruct-itinerary', 'valid-arrangement-of-pairs'),
  'max-flow': acl('d'),
  matching: acl('d'),
  'min-cost-flow': acl('e'),
  'hungarian-assignment': acl('e'),
  'string-hashing': lc('repeated-dna-sequences', 'longest-duplicate-substring', 'distinct-echo-substrings'),
  'kmp-z': lc('find-the-index-of-the-first-occurrence-in-a-string', 'shortest-palindrome', 'repeated-substring-pattern', 'longest-happy-prefix'),
  'suffix-array': [...acl('i'), ...lc('longest-duplicate-substring')],
  'suffix-automaton': acl('i'),
  manacher: lc('longest-palindromic-substring', 'palindromic-substrings', 'maximum-product-of-the-length-of-two-palindromic-substrings'),
  'aho-corasick': lc('stream-of-characters'),
  'dp-bitmask': [...dp('o', 'u'), ...lc('partition-to-k-equal-sum-subsets', 'shortest-path-visiting-all-nodes', 'find-the-shortest-superstring')],
  'dp-tree': [...dp('p', 'v'), ...lc('house-robber-iii', 'binary-tree-cameras', 'sum-of-distances-in-tree')],
  'dp-digit': [...dp('s'), ...lc('number-of-digit-one', 'numbers-at-most-n-given-digit-set', 'count-special-integers')],
  'dp-optimization': [...dp('n', 'q', 'w', 'x', 'z'), ...lc('minimum-cost-to-merge-stones')],
  'li-chao-tree': dp('z'),
  'aliens-trick': lc('best-time-to-buy-and-sell-stock-iv'),
  'open-close-interval-dp': [...dp('n', 't'), ...lc('burst-balloons', 'minimum-cost-to-merge-stones')],
  'broken-profile-dp': lc('tiling-a-rectangle-with-the-fewest-squares', 'domino-and-tromino-tiling'),
  'expected-value-dp': [...dp('j'), ...lc('new-21-game', 'soup-servings', 'knight-probability-in-chessboard')],
  'probability-expected': [...dp('i', 'j'), ...lc('new-21-game', 'knight-probability-in-chessboard')],
  'modular-combinatorics': lc('unique-paths', 'count-sorted-vowel-strings', 'number-of-music-playlists'),
  'number-theory-cp': [...acl('c'), ...lc('pow-x-n', 'super-pow', 'count-primes')],
  'matrix-power': [...dp('r'), ...lc('n-th-tribonacci-number', 'knight-dialer')],
  'fft-ntt': [...acl('f'), ...lc('multiply-strings')],
  'game-theory': [...dp('k', 'l'), ...lc('nim-game', 'stone-game', 'predict-the-winner', 'can-i-win')],
  'convex-hull': lc('erect-the-fence'),
  'geometry-basics': lc('max-points-on-a-line', 'valid-square', 'rectangle-overlap'),
  'polygon-geometry': lc('erect-the-fence', 'largest-triangle-area'),
  'sweep-line': lc('the-skyline-problem', 'rectangle-area-ii', 'meeting-rooms-iii'),
  constructive: lc('beautiful-arrangement-ii', 'construct-the-lexicographically-largest-valid-sequence'),
  interactive: lc('guess-number-higher-or-lower', 'first-bad-version'),
  'randomized-algorithms': lc('random-pick-with-weight', 'shuffle-an-array', 'linked-list-random-node'),
  'small-to-large': lc('count-nodes-with-the-highest-score'),
  'contribution-technique': lc('sum-of-subarray-minimums', 'sum-of-subarray-ranges', 'count-unique-characters-of-all-substrings-of-a-given-string'),
};

/** Search keyword (English) and LeetCode tag for each lecture group, used when a lecture has no own entry. */
const GROUP_KW: Record<string, [string, string]> = {
  basics: ['implementation', 'array'], techniques: ['prefix sum', 'prefix-sum'], paradigms: ['dynamic programming', 'dynamic-programming'],
  structures: ['tree', 'tree'], geometry: ['geometry', 'geometry'], ds: ['segment tree', 'segment-tree'], graphs: ['graph', 'graph'],
  strings: ['string', 'string'], 'dp-adv': ['dynamic programming', 'dynamic-programming'], 'math-cp': ['number theory', 'number-theory'], contest: ['constructive', 'greedy'],
};
const ID_KW: Record<string, [string, string]> = {
  sorting: ['sort', 'sorting'], 'prefix-sum': ['prefix sum', 'prefix-sum'], 'two-pointers': ['two pointers', 'two-pointers'], 'binary-search': ['binary search', 'binary-search'],
  'binary-search-answer': ['binary search', 'binary-search'], sieve: ['prime', 'number-theory'], 'bitmask-bitset': ['bitmask', 'bit-manipulation'], 'monotonic-stack': ['stack', 'monotonic-stack'],
  'sliding-window-deque': ['sliding window', 'sliding-window'], backtracking: ['backtracking', 'backtracking'], greedy: ['greedy', 'greedy'], dp: ['dp', 'dynamic-programming'],
  'classic-dp': ['knapsack', 'dynamic-programming'], dsu: ['dsu', 'union-find'], 'segment-tree': ['segment tree', 'segment-tree'], fenwick: ['fenwick', 'binary-indexed-tree'],
  trie: ['trie', 'trie'], 'shortest-paths': ['dijkstra', 'shortest-path'], mst: ['minimum spanning tree', 'minimum-spanning-tree'], 'topo-sort-dag': ['topological', 'topological-sort'],
  lca: ['lca', 'tree'], 'scc-2sat': ['scc', 'strongly-connected-component'], 'bridges-euler': ['bridge', 'biconnected-component'], 'max-flow': ['flow', 'graph'],
  'string-hashing': ['hash', 'rolling-hash'], 'kmp-z': ['kmp', 'string-matching'], 'suffix-array': ['suffix array', 'suffix-array'], 'dp-bitmask': ['bitmask', 'bitmask'],
  'dp-tree': ['tree dp', 'tree'], 'dp-digit': ['digit', 'dynamic-programming'], 'game-theory': ['game', 'game-theory'], 'convex-hull': ['convex hull', 'geometry'],
  'probability-expected': ['expected', 'probability-and-statistics'], 'expected-value-dp': ['expected', 'probability-and-statistics'], 'matrix-power': ['matrix', 'matrix'],
  'modular-combinatorics': ['combinatorics', 'combinatorics'], interactive: ['interactive', 'interactive'], 'sweep-line': ['sweep line', 'line-sweep'], 'divide-and-conquer': ['divide and conquer', 'divide-and-conquer'],
  trees: ['tree', 'tree'], graph: ['bfs', 'breadth-first-search'], 'bfs-variants': ['bfs', 'breadth-first-search'], 'randomized-algorithms': ['random', 'randomized'],
};

export function externalProblemsFor(lecture: { id: string; subject: string; group: string; title: { en: string } }): { problems: ExternalProblem[]; searches: ExternalSearch[] } {
  if (lecture.subject !== 'cs') return { problems: [], searches: [] };
  const seen = new Set<string>();
  const problems = [...(BY_ID[lecture.id] ?? []), ...(MORE_BY_ID[lecture.id] ?? [])].filter((p) => !seen.has(p.url) && !!seen.add(p.url));
  const [kw, tag] = ID_KW[lecture.id] ?? GROUP_KW[lecture.group] ?? [lecture.title.en, 'array'];
  const q = encodeURIComponent(kw);
  const titleQ = encodeURIComponent(lecture.title.en.replace(/\(.*?\)/g, '').trim());
  const searches: ExternalSearch[] = [
    { platform: 'vnoj', label: 'VNOJ', url: `https://oj.vnoi.info/problems/?search=${q}` },
    { platform: 'lqdoj', label: 'LQDOJ', url: `https://lqdoj.edu.vn/problems/?search=${q}` },
    { platform: 'leetcode', label: 'LeetCode', url: `https://leetcode.com/problem-list/${tag}/` },
    { platform: 'atcoder', label: 'AtCoder', url: `https://www.google.com/search?q=${encodeURIComponent('site:atcoder.jp/contests')}+${titleQ}` },
    { platform: 'codechef', label: 'CodeChef', url: `https://www.google.com/search?q=${encodeURIComponent('site:codechef.com/problems')}+${titleQ}` },
    { platform: 'cppro', label: 'CPPRO OJ', url: `https://www.google.com/search?q=${encodeURIComponent('site:oj.cppro.vn')}+${q}` },
    { platform: 'cses', label: 'CSES', url: `https://www.google.com/search?q=${encodeURIComponent('site:cses.fi/problemset')}+${titleQ}` },
    { platform: 'luogu', label: 'Luogu (Trung Quốc)', url: `https://www.luogu.com.cn/problem/list?keyword=${titleQ}` },
    { platform: 'aoj', label: 'AOJ (Nhật Bản)', url: `https://www.google.com/search?q=${encodeURIComponent('site:onlinejudge.u-aizu.ac.jp')}+${titleQ}` },
    { platform: 'loj', label: 'LibreOJ', url: `https://www.google.com/search?q=${encodeURIComponent('site:loj.ac')}+${titleQ}` },
    { platform: 'kattis', label: 'Kattis (châu Âu)', url: `https://www.google.com/search?q=${encodeURIComponent('site:open.kattis.com/problems')}+${titleQ}` },
    { platform: 'timus', label: 'Timus (Nga)', url: `https://www.google.com/search?q=${encodeURIComponent('site:acm.timus.ru')}+${titleQ}` },
    { platform: 'spoj', label: 'SPOJ', url: `https://www.google.com/search?q=${encodeURIComponent('site:spoj.com/problems')}+${titleQ}` },
  ];
  const wikis: ExternalSearch[] = [
    { platform: 'wiki', label: 'VNOI Wiki', url: `https://www.google.com/search?q=${encodeURIComponent('site:wiki.vnoi.info')}+${titleQ}` },
    { platform: 'wiki', label: 'cp-algorithms', url: `https://www.google.com/search?q=${encodeURIComponent('site:cp-algorithms.com')}+${titleQ}` },
    { platform: 'wiki', label: 'OI Wiki', url: `https://www.google.com/search?q=${encodeURIComponent('site:oi-wiki.org')}+${titleQ}` },
    { platform: 'wiki', label: 'USACO Guide', url: `https://www.google.com/search?q=${encodeURIComponent('site:usaco.guide')}+${titleQ}` },
    { platform: 'wiki', label: 'e-maxx', url: `https://www.google.com/search?q=${encodeURIComponent('site:e-maxx.ru')}+${titleQ}` },
  ];
  searches.push(...wikis);
  return { problems, searches };
}

export const PLATFORM_STYLE: Record<Platform, { label: string; cls: string }> = {
  atcoder: { label: 'AtCoder', cls: 'bg-slate-900 text-white' },
  leetcode: { label: 'LeetCode', cls: 'bg-amber-100 text-amber-900' },
  vnoj: { label: 'VNOJ', cls: 'bg-blue-100 text-blue-900' },
  lqdoj: { label: 'LQDOJ', cls: 'bg-emerald-100 text-emerald-900' },
  codechef: { label: 'CodeChef', cls: 'bg-orange-100 text-orange-900' },
  codeforces: { label: 'Codeforces', cls: 'bg-sky-100 text-sky-900' },
  cses: { label: 'CSES', cls: 'bg-indigo-100 text-indigo-900' },
  aoj: { label: 'AOJ', cls: 'bg-rose-100 text-rose-900' },
  luogu: { label: 'Luogu', cls: 'bg-red-100 text-red-900' },
  spoj: { label: 'SPOJ', cls: 'bg-lime-100 text-lime-900' },
  cppro: { label: 'CPPRO', cls: 'bg-violet-100 text-violet-900' },
  kattis: { label: 'Kattis', cls: 'bg-yellow-100 text-yellow-900' },
  timus: { label: 'Timus', cls: 'bg-stone-200 text-stone-900' },
  loj: { label: 'LibreOJ', cls: 'bg-teal-100 text-teal-900' },
  wiki: { label: 'Wiki', cls: 'bg-fuchsia-100 text-fuchsia-900' },
};
