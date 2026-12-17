/**
 * Learning roadmaps. A stage mixes steps inside Principia (lectures, coding
 * problems, school-curriculum units, graded exercises) with links to outside
 * problem sets and wikis. Outside problems are linked, never copied.
 */
import type { CurSubject } from './curriculum';
import type { LectureSubject } from './lectures/types';

export type Tr = { vi: string; en: string; zh: string };
export type ExSubjectRef = 'math' | 'physics' | 'chemistry';

export type RoadmapStep =
  | { lecture: string }
  | { problem: string }
  | { cur: { grade: number; subject: CurSubject } }
  | { exercise: { subject: ExSubjectRef; track: 'pt' | 'chuyen' } };

export interface RoadmapLink {
  label: string;
  url: string;
}

export interface RoadmapStage {
  /** Index into Roadmap.phases. */
  phase?: number;
  code?: string;
  weeks?: string;
  title: Tr;
  topics?: string[];
  steps: RoadmapStep[];
  links?: RoadmapLink[];
}

export interface Roadmap {
  id: string;
  subject: LectureSubject;
  title: Tr;
  desc: Tr;
  phases?: Array<{ title: Tr; months: string }>;
  stages: RoadmapStage[];
}

const L = (id: string): RoadmapStep => ({ lecture: id });
const P = (id: string): RoadmapStep => ({ problem: id });
const C = (grade: number, subject: CurSubject): RoadmapStep => ({ cur: { grade, subject } });
const E = (subject: ExSubjectRef, track: 'pt' | 'chuyen'): RoadmapStep => ({ exercise: { subject, track } });
const tr = (vi: string, en: string, zh: string): Tr => ({ vi, en, zh });

const CF = (tag: string): RoadmapLink => ({ label: `Codeforces: ${tag}`, url: `https://codeforces.com/problemset?tags=${encodeURIComponent(tag)}` });
const CPA = (label: string, path: string): RoadmapLink => ({ label: `cp-algorithms: ${label}`, url: `https://cp-algorithms.com/${path}` });
const OI = (label: string, path: string): RoadmapLink => ({ label: `OI Wiki: ${label}`, url: `https://oi-wiki.org/${path}` });
const USACO = (tier: string): RoadmapLink => ({ label: `USACO Guide: ${tier[0].toUpperCase()}${tier.slice(1)}`, url: `https://usaco.guide/${tier}` });

export const LINKS = {
  cses: { label: 'CSES Problem Set', url: 'https://cses.fi/problemset/' },
  vnoiWiki: { label: 'VNOI Wiki', url: 'https://wiki.vnoi.info/' },
  vnoiOj: { label: 'VNOJ (oj.vnoi.info)', url: 'https://oj.vnoi.info/problems/' },
  lqdoj: { label: 'LQDOJ', url: 'https://lqdoj.edu.vn/problems/' },
  atAbs: { label: 'AtCoder: Beginners Selection', url: 'https://atcoder.jp/contests/abs' },
  atDp: { label: 'AtCoder: Educational DP Contest', url: 'https://atcoder.jp/contests/dp' },
  atTypical: { label: 'AtCoder: Typical 90', url: 'https://atcoder.jp/contests/typical90' },
  atLibrary: { label: 'AtCoder Library Practice', url: 'https://atcoder.jp/contests/practice2' },
  leetcode: { label: 'LeetCode', url: 'https://leetcode.com/problemset/' },
  spoj: { label: 'SPOJ Classical', url: 'https://www.spoj.com/problems/classical/' },
  icpc: { label: 'ICPC World Finals problems', url: 'https://icpc.global/worldfinals/problems' },
  cfContests: { label: 'Codeforces contests', url: 'https://codeforces.com/contests' },
  oiWiki: { label: 'OI Wiki', url: 'https://oi-wiki.org/' },
  emaxx: { label: 'e-maxx.ru', url: 'https://e-maxx.ru/algo/' },
  cpAlgo: { label: 'cp-algorithms', url: 'https://cp-algorithms.com/' },
  usaco: { label: 'USACO Guide', url: 'https://usaco.guide/' },
  wcipeg: { label: 'PEGWiki (wcipeg)', url: 'https://wcipeg.com/wiki/Main_Page' },
  yosupo: { label: 'Library Checker', url: 'https://judge.yosupo.jp/' },
  ioiSyllabus: { label: 'IOI Syllabus', url: 'https://ioinformatics.org/page/syllabus/12' },
  aops: { label: 'AoPS', url: 'https://artofproblemsolving.com/' },
  euler: { label: 'Project Euler', url: 'https://projecteuler.net/archives' },
  ipho: { label: 'IPhO (đề và lời giải)', url: 'https://www.ipho-unofficial.org/' },
  icho: { label: 'IChO (đề chính thức)', url: 'https://www.icho.sk/' },
  thuvienvatly: { label: 'Thư viện Vật lý', url: 'https://thuvienvatly.com/' },
  openstax: { label: 'OpenStax', url: 'https://openstax.org/subjects/science' },
  phet: { label: 'PhET', url: 'https://phet.colorado.edu/' },
  libretexts: { label: 'LibreTexts Chemistry', url: 'https://chem.libretexts.org/' },
} satisfies Record<string, RoadmapLink>;

const CS_PHASES: Roadmap['phases'] = [
  { title: tr('Giai đoạn 1: Nền tảng', 'Phase 1: Foundations', '阶段一：基础'), months: 'T1–T3' },
  { title: tr('Giai đoạn 2: Cốt lõi', 'Phase 2: Core', '阶段二：核心'), months: 'T4–T6' },
  { title: tr('Giai đoạn 3: Nâng cao I', 'Phase 3: Advanced I', '阶段三：进阶 I'), months: 'T7–T9' },
  { title: tr('Giai đoạn 4: Nâng cao II', 'Phase 4: Advanced II', '阶段四：进阶 II'), months: 'T10–T12' },
  { title: tr('Giai đoạn 5: Chuyên sâu', 'Phase 5: Expert', '阶段五：深入'), months: 'T13–T15' },
  { title: tr('Giai đoạn 6: Thành thạo', 'Phase 6: Mastery', '阶段六：精通'), months: 'T16–T18' },
];

const CS_ROADMAP: Roadmap = {
  id: 'cs',
  subject: 'cs',
  title: tr('Tin học: từ cơ bản đến đẳng cấp thế giới', 'Competitive programming: from zero to world class', '信息学：从入门到世界级'),
  desc: tr(
    'Lộ trình 18 tháng (72 tuần, 18 module) cho Competitive Programming: từ C++ và STL đến flow, FFT, suffix array và luyện đề VOI, IOI, ICPC. Mỗi module có bài giảng và bài code trên Principia (nếu có), kèm bài tập trên Codeforces, AtCoder, CSES, VNOI, LQDOJ, LeetCode, SPOJ và tài liệu từ OI Wiki, e-maxx, cp-algorithms, USACO Guide.',
    'An 18-month (72-week, 18-module) competitive programming plan: from C++ and STL to flows, FFT, suffix arrays and VOI, IOI, ICPC contests. Each module links Principia lectures and problems where they exist, plus problem sets on Codeforces, AtCoder, CSES, VNOI, LQDOJ, LeetCode, SPOJ and reading on OI Wiki, e-maxx, cp-algorithms and USACO Guide.',
    '为期 18 个月（72 周、18 个模块）的算法竞赛路线：从 C++ 与 STL 到网络流、FFT、后缀数组，再到 VOI、IOI、ICPC 模拟赛。每个模块包含 Principia 的课程与编程题，并链接 Codeforces、AtCoder、CSES、VNOI、LQDOJ、LeetCode、SPOJ 题单以及 OI Wiki、e-maxx、cp-algorithms、USACO Guide 资料。',
  ),
  phases: CS_PHASES,
  stages: [
    {
      phase: 0, code: 'M1', weeks: 'T1–4',
      title: tr('C++, STL và tư duy cơ bản', 'C++, STL and basic thinking', 'C++、STL 与基础思维'),
      topics: ['C++/STL/IO', 'Độ phức tạp', 'GCD/LCM', 'Số học cơ bản', 'Rẽ nhánh, vòng lặp'],
      steps: [L('complexity'), L('stl'), P('a-plus-b'), P('gcd-lcm'), L('coordinate-compression')],
      links: [USACO('bronze'), LINKS.atAbs, LINKS.cses, LINKS.vnoiWiki, LINKS.lqdoj],
    },
    {
      phase: 0, code: 'M2', weeks: 'T5–8',
      title: tr('Sàng, tổ hợp, quay lui, tham lam', 'Sieve, combinatorics, backtracking, greedy', '筛法、组合、回溯、贪心'),
      topics: ['Sàng Eratosthenes', 'Tổ hợp cơ bản', 'Đệ quy, quay lui', 'Greedy', 'Two pointers', 'Prefix sum'],
      steps: [L('sieve'), P('count-primes'), L('backtracking'), P('permutations'), P('n-queens'), L('greedy'), P('activity-selection'), L('two-pointers'), P('pair-sum'), L('prefix-sum'), P('range-sum'), L('modular-combinatorics')],
      links: [CPA('Sieve of Eratosthenes', 'algebra/sieve-of-eratosthenes.html'), CF('greedy'), CF('brute force'), LINKS.leetcode],
    },
    {
      phase: 0, code: 'M3', weeks: 'T9–12',
      title: tr('Sắp xếp, chặt nhị phân, cửa sổ trượt', 'Sorting, binary search, sliding window', '排序、二分、滑动窗口'),
      topics: ['Sort và ứng dụng', 'Difference array', 'Binary search', 'Sliding window', 'Kỹ năng debug', 'Bitset cơ bản'],
      steps: [L('sorting'), L('binary-search'), P('count-le'), P('max-subarray'), P('brackets'), L('difference-array'), L('sliding-window-deque'), L('bitmask-bitset'), L('stress-testing'), L('binary-search-answer'), L('sparse-ds-misc')],
      links: [USACO('silver'), CF('binary search'), CF('sortings'), LINKS.cses],
    },
    {
      phase: 1, code: 'M4', weeks: 'T13–16',
      title: tr('Đồ thị cơ bản và cây phân đoạn', 'Basic graphs and segment trees', '基础图论与线段树'),
      topics: ['DFS/BFS', 'DSU', 'BFS/Dijkstra', 'Đồ thị có hướng', 'Segment tree'],
      steps: [L('graph'), P('components'), P('grid-bfs'), P('shortest-path'), L('dsu'), L('shortest-paths'), L('segment-tree')],
      links: [CPA('DSU', 'data_structures/disjoint_set_union.html'), CPA('Dijkstra', 'graph/dijkstra.html'), CPA('Segment tree', 'data_structures/segment_tree.html'), CF('graphs'), CF('dsu')],
    },
    {
      phase: 1, code: 'M5', weeks: 'T17–20',
      title: tr('Cây, Fenwick, nâng nhị phân', 'Trees, Fenwick, binary lifting', '树、树状数组、倍增'),
      topics: ['LCA, Euler tour', 'BIT/Fenwick', 'Binary lifting', 'Bất đẳng thức cơ bản', 'Dãy số, quy nạp'],
      steps: [L('trees'), P('tree-diameter'), L('inequalities'), L('lca'), L('fenwick'), L('cartesian-tree')],
      links: [CPA('LCA (binary lifting)', 'graph/lca_binary_lifting.html'), CPA('Fenwick tree', 'data_structures/fenwick.html'), USACO('gold'), CF('trees')],
    },
    {
      phase: 1, code: 'M6', weeks: 'T21–24',
      title: tr('Quy hoạch động và đồ thị nâng cao', 'Dynamic programming and advanced graphs', '动态规划与进阶图论'),
      topics: ['DP cơ bản (knapsack, LIS)', 'SCC, topo, 2-SAT', 'Fenwick 2D', 'Sparse table', 'Xâu cơ bản'],
      steps: [L('dp'), P('coin-change'), P('lis'), P('knapsack'), P('lcs'), L('scc-2sat'), L('sparse-table'), L('string-hashing')],
      links: [LINKS.atDp, CPA('Sparse table', 'data_structures/sparse-table.html'), OI('Dynamic programming', 'dp/'), CF('dp')],
    },
    {
      phase: 2, code: 'M7', weeks: 'T25–28',
      title: tr('HLD, cây cân bằng, xâu, số học mở rộng', 'HLD, balanced trees, strings, number theory', '树剖、平衡树、字符串、数论'),
      topics: ['HLD', 'Splay/Treap', 'Persistent DS', 'KMP, Z', 'Euler φ, CRT', 'Hàm sinh cơ bản'],
      steps: [P('pow-mod'), L('number-theory'), L('hld'), L('treap'), L('persistent-segtree'), L('lazy-propagation'), L('kmp-z'), L('splay-link-cut'), L('pbds'), L('manacher')],
      links: [CPA('Prefix function (KMP)', 'string/prefix-function.html'), CPA('Z-function', 'string/z-function.html'), CPA('CRT', 'algebra/chinese-remainder-theorem.html'), OI('Strings', 'string/'), LINKS.spoj],
    },
    {
      phase: 2, code: 'M8', weeks: 'T29–32',
      title: tr('Hình học, centroid, lý thuyết trò chơi', 'Geometry, centroid decomposition, game theory', '计算几何、点分治、博弈论'),
      topics: ['Convex hull', 'Rotating calipers', 'Geometry cơ bản', 'Centroid', 'Nim, Grundy', 'Đa thức cơ bản'],
      steps: [L('convex-hull'), P('convex-hull'), L('vectors-analytic'), L('geometry-basics'), L('centroid'), L('game-theory'), L('rotating-calipers')],
      links: [CPA('Convex hull', 'geometry/convex-hull.html'), OI('Geometry', 'geometry/'), CF('geometry'), CF('games')],
    },
    {
      phase: 2, code: 'M9', weeks: 'T33–36',
      title: tr('FFT, Möbius, xử lý offline', 'FFT, Möbius, offline processing', 'FFT、莫比乌斯、离线算法'),
      topics: ['FFT/NTT', 'Nội suy', 'Möbius & Dirichlet', 'Xác suất cơ bản', 'CDQ, Mo’s', 'Chia căn'],
      steps: [L('combinatorics'), L('fft-ntt'), L('sqrt-mo'), L('probability-expected'), L('mobius-dirichlet'), L('cdq-offline'), L('contribution-technique'), L('meet-in-the-middle'), L('fps'), L('burnside-polya')],
      links: [CPA('FFT', 'algebra/fft.html'), OI('Math', 'math/'), LINKS.yosupo, CF('fft')],
    },
    {
      phase: 3, code: 'M10', weeks: 'T37–40',
      title: tr('Tối ưu DP và hình học nâng cao', 'DP optimisations and advanced geometry', 'DP 优化与进阶几何'),
      topics: ['D&C DP, Knuth', 'CHT/Li Chao', 'Menelaus, Ptolemy', 'Pick', 'Xác suất nâng cao', 'Kỹ thuật chứng minh'],
      steps: [L('triangle-theorems'), L('circle-theorems'), L('dp-optimization'), L('dp-bitmask'), L('dp-digit'), L('aliens-trick'), L('sweep-line'), L('half-plane-intersection'), L('min-enclosing-circle'), L('proof-techniques')],
      links: [CPA('Convex hull trick', 'geometry/convex_hull_trick.html'), USACO('plat'), LINKS.emaxx],
    },
    {
      phase: 3, code: 'M11', weeks: 'T41–44',
      title: tr('Luồng và cặp ghép', 'Flows and matchings', '网络流与匹配'),
      topics: ['Max-flow', 'Min-cost flow', 'Matching, Hungarian', '2-SAT', 'Euler, BCC'],
      steps: [L('max-flow'), L('matching'), L('bridges-euler'), L('min-cost-flow'), L('block-cut-tree')],
      links: [CPA('Dinic', 'graph/dinic.html'), CPA('Min-cost flow', 'graph/min_cost_flow.html'), OI('Graph', 'graph/'), CF('flows')],
    },
    {
      phase: 3, code: 'M12', weeks: 'T45–48',
      title: tr('Phân rã cây và MST nâng cao', 'Tree decompositions and advanced MST', '树分解与进阶生成树'),
      topics: ['Centroid, HLD', 'Virtual tree', 'DSU on tree', 'MST nâng cao', 'Convolution'],
      steps: [L('dp-tree'), L('mst'), L('small-to-large'), L('virtual-tree'), L('mst-advanced'), L('generating-functions'), L('fwht')],
      links: [USACO('adv'), OI('Graph', 'graph/'), CF('trees'), LINKS.atLibrary],
    },
    {
      phase: 4, code: 'M13', weeks: 'T49–52',
      title: tr('Lý thuyết số chuyên sâu', 'Advanced number theory', '高级数论'),
      topics: ['Möbius, Dirichlet convolution', 'Lucas, Kummer', 'Legendre, LTE', 'Du Jiao, Min_25', 'Miller–Rabin, Pollard Rho', 'BSGS, căn nguyên thủy'],
      steps: [L('number-theory-cp'), L('multiplicative-sums'), L('p-adic-lucas'), L('diophantine-pell'), L('interpolation-bm'), L('gauss-xor-basis')],
      links: [CPA('Euler φ', 'algebra/phi-function.html'), OI('Math', 'math/'), LINKS.euler, CF('number theory')],
    },
    {
      phase: 4, code: 'M14', weeks: 'T53–56',
      title: tr('Luồng nâng cao và matroid', 'Advanced flows and matroids', '进阶网络流与拟阵'),
      topics: ['Dinic, MCMF', 'Matroid cơ bản', 'Hall, König, Menger', 'Kirchhoff', 'Virtual tree', 'DSU on tree'],
      steps: [L('matrix-power'), L('dominator-tree'), L('matroid'), L('rollback-dsu')],
      links: [OI('Graph', 'graph/'), LINKS.emaxx, LINKS.yosupo],
    },
    {
      phase: 4, code: 'M15', weeks: 'T57–60',
      title: tr('Xâu và cấu trúc dữ liệu cao cấp', 'Strings and advanced data structures', '字符串与高级数据结构'),
      topics: ['Suffix array, LCP', 'Eertree', 'Aho–Corasick', 'Wavelet tree', 'Link-cut tree', 'Segment tree beats', 'Rollback DSU'],
      steps: [L('suffix-array'), L('aho-corasick'), L('trie'), L('suffix-automaton'), L('palindromic-tree'), L('wavelet-tree'), L('segment-tree-beats'), L('segment-tree-variants'), L('lyndon')],
      links: [CPA('Suffix array', 'string/suffix-array.html'), CPA('Aho–Corasick', 'string/aho_corasick.html'), OI('Data structures', 'ds/'), LINKS.wcipeg],
    },
    {
      phase: 5, code: 'M16', weeks: 'T61–64',
      title: tr('Kỹ thuật nâng cao', 'Advanced techniques', '高级技巧'),
      topics: ['3D, half-plane', 'Voronoi, Delaunay', 'Minkowski sum', 'Polygon clipping', 'Randomized', 'Interactive'],
      steps: [L('minkowski-sum'), L('voronoi-3d'), L('randomized-algorithms'), L('interactive'), L('constructive')],
      links: [OI('Geometry', 'geometry/'), CF('interactive'), CF('probabilities')],
    },
    {
      phase: 5, code: 'M17', weeks: 'T65–68',
      title: tr('Tổng hợp đề và luyện contest', 'Problem sets and contests', '综合练习与比赛'),
      topics: ['Luyện contest', 'CF, VOI, ICPC style', 'Rà soát lỗ hổng', 'Upsolve, phân tích'],
      steps: [L('contest-strategy')],
      links: [LINKS.cfContests, LINKS.atTypical, LINKS.vnoiOj, LINKS.lqdoj],
    },
    {
      phase: 5, code: 'M18', weeks: 'T69–72',
      title: tr('Thi thử đề lớn và tổng ôn', 'Mock exams and final review', '模拟大赛与总复习'),
      topics: ['Thi thử đề lớn', 'Tổng ôn chuyên đề', 'Kỹ năng thi', 'Đánh giá và hướng tiếp theo'],
      steps: [],
      links: [LINKS.icpc, LINKS.ioiSyllabus, LINKS.vnoiOj],
    },
  ],
};

const MATH_ROADMAP: Roadmap = {
  id: 'math',
  subject: 'math',
  title: tr('Toán THPT chuyên', 'High-school olympiad math', '高中竞赛数学'),
  desc: tr(
    'Đại số, số học, hình học rồi giải tích. Mỗi bài giảng có quiz cuối bài; sau mỗi chặng có bài tập chuyên để nộp lời giải và được chấm.',
    'Algebra, number theory, geometry, then analysis. Every lecture ends with a quiz, and each stage has graded olympiad exercises.',
    '代数、数论、几何，然后是分析。每节课后有测验，每个阶段都有可提交批改的竞赛习题。',
  ),
  stages: [
    { title: tr('1. Đại số', '1. Algebra', '1. 代数'), steps: [L('inequalities'), L('vieta-polynomials'), E('math', 'chuyen')], links: [LINKS.aops] },
    { title: tr('2. Số học & tổ hợp', '2. Number theory & combinatorics', '2. 数论与组合'), steps: [L('number-theory'), P('gcd-lcm'), L('combinatorics')], links: [LINKS.euler] },
    { title: tr('3. Hình học', '3. Geometry', '3. 几何'), steps: [L('triangle-theorems'), L('circle-theorems'), L('vectors-analytic')] },
    { title: tr('4. Giải tích', '4. Analysis', '4. 分析'), steps: [L('limits-derivatives'), L('mean-value'), L('integrals')] },
  ],
};

const PHYSICS_ROADMAP: Roadmap = {
  id: 'physics',
  subject: 'physics',
  title: tr('Vật lý: từ phổ thông đến chuyên', 'Physics: from school to olympiad', '物理：从基础到竞赛'),
  desc: tr(
    'Nắm chắc chương trình phổ thông (KHTN 8–9, Vật lý 10–12) trước, rồi mới lên phần chuyên: cơ học, nhiệt, điện từ, vật lý lý thuyết và lượng tử. Mỗi chặng có bài tập để nộp lời giải và được gia sư chấm.',
    'Master the school curriculum (science 8–9, physics 10–12) first, then move to olympiad topics: mechanics, heat, electromagnetism, theoretical and quantum physics. Every stage has graded exercises.',
    '先掌握基础课程（8–9 年级科学、10–12 年级物理），再进入竞赛内容：力学、热学、电磁学、理论物理与量子物理。每个阶段都有可批改的习题。',
  ),
  stages: [
    { title: tr('1. Nền tảng THCS', '1. Lower-secondary basics', '1. 初中基础'), steps: [C(8, 'physics'), C(9, 'physics')], links: [LINKS.phet] },
    { title: tr('2. Vật lý 10: động học, động lực học, năng lượng', '2. Physics 10: kinematics, dynamics, energy', '2. 物理 10：运动学、动力学、能量'), steps: [C(10, 'physics'), E('physics', 'pt')], links: [LINKS.thuvienvatly] },
    { title: tr('3. Vật lý 11: dao động, sóng, điện trường', '3. Physics 11: oscillations, waves, electric fields', '3. 物理 11：振动、波、电场'), steps: [C(11, 'physics'), E('physics', 'pt')], links: [LINKS.openstax] },
    { title: tr('4. Vật lý 12: nhiệt, từ trường, hạt nhân', '4. Physics 12: heat, magnetism, nuclear', '4. 物理 12：热学、磁场、原子核'), steps: [C(12, 'physics'), E('physics', 'pt')] },
    { title: tr('5. Chuyên: cơ học', '5. Olympiad: mechanics', '5. 竞赛：力学'), steps: [L('newton-mechanics'), L('energy-momentum'), L('oscillations-waves'), E('physics', 'chuyen')], links: [LINKS.ipho] },
    { title: tr('6. Chuyên: nhiệt và điện từ', '6. Olympiad: heat and electromagnetism', '6. 竞赛：热学与电磁学'), steps: [L('thermodynamics'), L('electromagnetism'), E('physics', 'chuyen')] },
    { title: tr('7. Vật lý lý thuyết', '7. Theoretical physics', '7. 理论物理'), steps: [L('lagrangian'), L('relativity')] },
    { title: tr('8. Vật lý lượng tử', '8. Quantum physics', '8. 量子物理'), steps: [L('quantum-foundations'), L('schrodinger')] },
  ],
};

const CHEMISTRY_ROADMAP: Roadmap = {
  id: 'chemistry',
  subject: 'chemistry',
  title: tr('Hóa học: từ phổ thông đến chuyên', 'Chemistry: from school to olympiad', '化学：从基础到竞赛'),
  desc: tr(
    'Đi từ KHTN THCS và Hóa học 10–12 theo chương trình GDPT 2018, rồi lên chuyên đề: cấu tạo chất, nhiệt động, động học, cân bằng, điện hóa và cơ chế hữu cơ. Mỗi chặng có bài tập để nộp lời giải và được chấm.',
    'Start with lower-secondary science and Chemistry 10–12 (2018 curriculum), then advanced topics: structure, thermodynamics, kinetics, equilibrium, electrochemistry and organic mechanisms. Every stage has graded exercises.',
    '从初中科学与 10–12 年级化学（2018 课程）开始，再学习竞赛专题：物质结构、热力学、动力学、平衡、电化学与有机机理。每个阶段都有可批改的习题。',
  ),
  stages: [
    { title: tr('1. Nền tảng THCS', '1. Lower-secondary basics', '1. 初中基础'), steps: [C(8, 'chemistry'), C(9, 'chemistry')] },
    { title: tr('2. Hóa học 10: nguyên tử, liên kết, năng lượng', '2. Chemistry 10: atoms, bonding, energy', '2. 化学 10：原子、化学键、能量'), steps: [C(10, 'chemistry'), E('chemistry', 'pt')], links: [LINKS.libretexts] },
    { title: tr('3. Hóa học 11: cân bằng, nitrogen, hữu cơ', '3. Chemistry 11: equilibrium, nitrogen, organic', '3. 化学 11：平衡、氮、有机'), steps: [C(11, 'chemistry'), E('chemistry', 'pt')] },
    { title: tr('4. Hóa học 12: ester, polymer, điện hóa, kim loại', '4. Chemistry 12: esters, polymers, electrochemistry, metals', '4. 化学 12：酯、高分子、电化学、金属'), steps: [C(12, 'chemistry'), E('chemistry', 'pt')] },
    { title: tr('5. Chuyên: cấu tạo chất', '5. Olympiad: structure of matter', '5. 竞赛：物质结构'), steps: [L('chem-atomic-structure'), L('chem-bonding-vsepr'), E('chemistry', 'chuyen')], links: [LINKS.icho] },
    { title: tr('6. Chuyên: hóa lý', '6. Olympiad: physical chemistry', '6. 竞赛：物理化学'), steps: [L('chem-thermodynamics'), L('chem-kinetics'), L('chem-equilibrium-acid-base'), L('chem-electrochemistry'), E('chemistry', 'chuyen')] },
    { title: tr('7. Chuyên: hóa hữu cơ', '7. Olympiad: organic chemistry', '7. 竞赛：有机化学'), steps: [L('chem-organic-mechanisms'), E('chemistry', 'chuyen')] },
  ],
};

export const ROADMAPS: Roadmap[] = [CS_ROADMAP, MATH_ROADMAP, PHYSICS_ROADMAP, CHEMISTRY_ROADMAP];

/** "Hệ thống kiến thức toàn diện" for competitive programming, groups I–XV. */
export const CP_KNOWLEDGE: Array<{ title: string; items: string }> = [
  { title: 'I. Số học & lý thuyết số', items: 'Định lý cơ bản số học, Bézout, Fermat, Euler & φ, Wilson, Lucas, Kummer, Legendre, LTE, Dirichlet, CRT, Möbius, Carmichael, căn nguyên thủy, logarit rời rạc (BSGS), phương trình Diophantine, Pell, p-adic' },
  { title: 'II. Tổ hợp & đếm', items: 'Quy tắc cộng/nhân, hoán vị, tổ hợp, nguyên lý Dirichlet, bao hàm–loại trừ, đếm bằng hai cách, Pascal, Vandermonde, nhị thức Newton, hockey-stick, Catalan, Fibonacci, Stirling, Bell, Bernoulli, derangement, Burnside, Pólya, Prüfer, Cayley, Kirchhoff, Hall, König, matroid, phân hoạch, OGF/EGF' },
  { title: 'III. Đại số & đa thức', items: 'Viète, Horner, nội suy Lagrange và Newton, Cayley–Hamilton, ma trận, định thức, hạng, khử Gauss, GCD đa thức, FFT, NTT, FWHT, FPS, multipoint evaluation, Berlekamp–Massey, Kitamasa, biến đổi Zeta/Möbius' },
  { title: 'IV. Bất đẳng thức', items: 'AM-GM, Cauchy–Schwarz (Bunhiacopxki), Jensen, Chebyshev, Hölder, Minkowski, Karamata, Muirhead, Schur, hoán vị (rearrangement), Bernoulli, Titu (Engel), Nesbitt' },
  { title: 'V. Dãy số & giải tích rời rạc', items: 'Dãy số và công thức tổng, truy hồi tuyến tính, lũy thừa ma trận, Fibonacci/Catalan, hàm sinh, sai phân, tổng tích lũy, cực trị rời rạc, chuỗi lũy thừa/Taylor, giới hạn' },
  { title: 'VI. Hình học cổ điển', items: 'Pythagoras, Thales, Ceva, Menelaus, Stewart, định lý sin/cos, Heron, Brahmagupta, Ptolemy, Simson, Miquel, đường thẳng Euler, đường tròn 9 điểm, định lý con bướm, phương tích và trục đẳng phương, đồng dạng, nghịch đảo' },
  { title: 'VII. Hình học tính toán', items: 'Vector, tích vô hướng/có hướng, orientation, bao lồi (Graham/Andrew), rotating calipers, sweep line, cặp điểm gần nhất, giao nửa mặt phẳng, đường tròn bao nhỏ nhất, tổng Minkowski, Voronoi/Delaunay, hình học 3D, Pick/Shoelace' },
  { title: 'VIII. Lý thuyết đồ thị', items: 'Đường đi/chu trình Euler, Hamilton, đồ thị hai phía, SCC (Tarjan/Kosaraju), MST (Kruskal/Prim/Borůvka), max-flow min-cut, cặp ghép, Hall/König/Menger, Kirchhoff, Dominator tree, matroid, dynamic connectivity' },
  { title: 'IX–X. Giải tích & khác', items: 'Giới hạn, liên tục, đạo hàm, tích phân, hàm lồi/lõm, Jensen, Taylor/Maclaurin, biến đổi Fourier, nội suy Lagrange/Newton, chuỗi, đánh giá tích phân, các mô hình DP khác' },
  { title: 'XI. Thuật toán', items: 'Vét cạn, tham lam, chia để trị, D&C DP, quy hoạch động, thuật toán đồ thị, thuật toán xâu (KMP/Z/SA/Aho), ngẫu nhiên hóa, lý thuyết trò chơi, DP trên cây, constructive, interactive' },
  { title: 'XII. Cấu trúc dữ liệu', items: 'Stack/queue/deque, set/map/multiset, heap, segment tree (nhiều biến thể), Fenwick, sparse table, trie, Aho–Corasick, splay/treap, persistent DS, link-cut tree, wavelet tree, segment tree beats, PBDS, Mo’s, rollback DSU, dynamic connectivity, implicit treap, interval tree' },
  { title: 'XIII. Kỹ thuật CP', items: 'Two pointers, sliding window, nén tọa độ, chặt nhị phân kết quả, meet-in-the-middle, small-to-large, Euler tour, binary lifting, rerooting, CDQ, parallel binary search, chia căn, bitmask/SOS DP, Knuth/CHT, Aliens trick/Monge, contribution technique, rollback, persistence' },
  { title: 'XIV. Chứng minh & tư duy', items: 'Quy nạp, phản chứng, bất biến, đơn biến, nguyên lý cực hạn, exchange argument, charging argument, potential method, phân tích khấu hao, đếm hai cách, telescoping, đối xứng, chặn, nới lỏng, rời rạc hóa, mô hình hóa, chứng minh kiến thiết' },
  { title: 'XV. Kỹ năng lập trình & thi đấu', items: 'C++/STL toàn diện, fast I/O, tối ưu bộ nhớ, tràn số và sai số, debug, stress test, sinh test, differential testing, phân tích subtask, interactive, quản lý thời gian và chiến thuật, viết code sạch và tái sử dụng' },
];

export const CP_TARGETS: Array<{ at: string; rating: string }> = [
  { at: 'T3 (tuần 12)', rating: '800–1200' },
  { at: 'T6 (tuần 24)', rating: '1200–1600' },
  { at: 'T9 (tuần 36)', rating: '1600–1900' },
  { at: 'T12 (tuần 48)', rating: '1900–2100' },
  { at: 'T15 (tuần 60)', rating: '2100–2300' },
  { at: 'T18 (tuần 72)', rating: '≥ 2300 / VOI–IOI–ICPC' },
];

export const CP_WEEKLY: Tr[] = [
  tr('4–6 giờ học lý thuyết', '4–6 h theory', '4–6 小时理论'),
  tr('6–8 giờ giải bài theo chuyên đề', '6–8 h topic problems', '6–8 小时专题练习'),
  tr('3–5 giờ thi contest và upsolve', '3–5 h contests and upsolving', '3–5 小时比赛与补题'),
  tr('2–4 giờ ôn tập, ghi chép', '2–4 h review and notes', '2–4 小时复习与笔记'),
];

export const CP_NOTES: Tr[] = [
  tr('Học theo lộ trình, không bỏ qua kiến thức tiên quyết.', 'Follow the order; do not skip prerequisites.', '按顺序学习，不要跳过前置知识。'),
  tr('Luyện đề từ nhiều nguồn: Codeforces, AtCoder, CSES, VNOI, LQDOJ, đề IOI.', 'Practise from many sources: Codeforces, AtCoder, CSES, VNOI, LQDOJ, IOI.', '多来源练习：Codeforces、AtCoder、CSES、VNOI、LQDOJ、IOI。'),
  tr('Thường xuyên upsolve và rút kinh nghiệm sau mỗi contest.', 'Upsolve after every contest and write down lessons.', '每场比赛后补题并总结。'),
  tr('Kết hợp Toán học, Thuật toán và Kỹ thuật lập trình.', 'Combine mathematics, algorithms and implementation skill.', '数学、算法与编码能力相结合。'),
  tr('Điều chỉnh lộ trình theo năng lực và mục tiêu cá nhân.', 'Adjust the plan to your level and goals.', '根据自身水平与目标调整路线。'),
];

export const CP_LIBRARY: RoadmapLink[] = [
  LINKS.oiWiki, LINKS.emaxx, LINKS.cpAlgo, LINKS.usaco, LINKS.wcipeg, LINKS.vnoiWiki,
  { label: 'Codeforces', url: 'https://codeforces.com/problemset' },
  { label: 'AtCoder', url: 'https://atcoder.jp/contests/archive' },
  LINKS.cses, LINKS.lqdoj, LINKS.vnoiOj, LINKS.leetcode, LINKS.spoj, LINKS.icpc, LINKS.yosupo, LINKS.ioiSyllabus,
];

export const CP_LIBRARY_NOTE: Record<string, Tr> = {
  'https://oi-wiki.org/': tr('Wiki Trung Quốc, khổng lồ, nên đọc nhất', 'Chinese wiki, huge, the one to read first', '中文百科，内容最全，首选'),
  'https://e-maxx.ru/algo/': tr('Wiki của Nga, huyền thoại', 'The legendary Russian wiki', '传奇的俄语算法百科'),
  'https://cp-algorithms.com/': tr('Wiki tiếng Anh, bản dịch rút gọn của e-maxx', 'English wiki, a translation of e-maxx', 'e-maxx 的英文版'),
  'https://usaco.guide/': tr('Đủ lộ trình, lý thuyết, bài mẫu, code mẫu', 'Full path, theory, sample problems and code', '完整路线、理论、例题与代码'),
  'https://wcipeg.com/wiki/Main_Page': tr('Wiki tiếng Anh, cũ nhưng súc tích', 'English wiki, old but concise', '英文百科，较旧但精炼'),
};
