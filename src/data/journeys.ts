import type { LectureSubject } from './lectures/types';

export type JourneySubject = Exclude<LectureSubject, 'ai'>;

export interface JourneyStage {
  id: string;
  vi: string;
  en: string;
  /** Who this stage is for, shown under the stage title. */
  descVi: string;
  descEn: string;
  /** Lecture ids in study order. Ids without a lecture yet are skipped. */
  nodes: string[];
}

export interface Journey {
  subject: JourneySubject;
  vi: string;
  en: string;
  taglineVi: string;
  taglineEn: string;
  stages: JourneyStage[];
}

const st = (id: string, vi: string, en: string, descVi: string, descEn: string, nodes: string[]): JourneyStage => ({ id, vi, en, descVi, descEn, nodes });

export const JOURNEYS: Journey[] = [
  {
    subject: 'cs',
    vi: 'Tin học',
    en: 'Computer science',
    taglineVi: 'Từ vòng lặp đầu tiên đến IOI và ICPC World Finals.',
    taglineEn: 'From your first loop to IOI and the ICPC World Finals.',
    stages: [
      st('cs-0', 'Nền tảng', 'Fundamentals', 'Độ phức tạp, STL, sắp xếp, cộng dồn, chặt nhị phân, đệ quy và DP đầu tiên.', 'Complexity, STL, sorting, prefix sums, binary search, recursion and first DP.',
        ['complexity', 'big-integers', 'stl', 'sorting', 'prefix-sum', 'difference-array', 'binary-search', 'two-pointers', 'sieve', 'backtracking', 'greedy', 'classic-dp']),
      st('cs-1', 'Thi vào lớp chuyên', 'Gifted school entrance', 'Đề thi vào 10 chuyên Tin và HSG cấp huyện, tỉnh lớp 9.', 'Entrance exams for gifted high schools.',
        ['coordinate-compression', 'bitmask-bitset', 'sparse-ds-misc', 'monotonic-stack', 'sliding-window-deque', 'dp', 'graph', 'bfs-variants', 'trees', 'divide-and-conquer', 'ternary-search', 'binary-search-answer', 'modular-combinatorics']),
      st('cs-2', 'HSG Quốc gia (VOI)', 'National olympiad (VOI)', 'Cấu trúc dữ liệu và đồ thị cốt lõi cho kỳ thi HSG Quốc gia.', 'Core data structures and graphs for the national olympiad.',
        ['dsu', 'fenwick', 'segment-tree', 'sparse-table', 'shortest-paths', 'mst', 'topo-sort-dag', 'lca', 'euler-tour-binary-lifting', 'string-hashing', 'kmp-z', 'trie', 'manacher', 'meet-in-the-middle', 'contribution-technique', 'matrix-power', 'game-theory', 'geometry-basics', 'convex-hull', 'pbds', 'amortized-analysis', 'exchange-argument', 'dfs-tree', 'expected-value-dp', 'polygon-geometry']),
      st('cs-3', 'Đội tuyển Quốc gia', 'National team selection', 'Vòng chọn đội tuyển: DP nâng cao, cây, xâu và cấu trúc dữ liệu khó.', 'Team selection: advanced DP, trees, strings and harder data structures.',
        ['lazy-propagation', 'sqrt-mo', 'scc-2sat', 'bridges-euler', 'dp-bitmask', 'dp-tree', 'dp-digit', 'suffix-array', 'number-theory-cp', 'probability-expected', 'small-to-large', 'hld', 'treap', 'persistent-segtree', 'segment-tree-variants', 'sweep-line', 'open-close-interval-dp', 'broken-profile-dp', 'li-chao-tree', 'convex-hull-trick', 'sos-dp', 'primality-factorization', 'tree-isomorphism-advanced']),
      st('cs-4', 'Giải cao Quốc gia', 'Top national prizes', 'Luồng, ghép cặp, FFT, phân rã trọng tâm và kỹ thuật offline.', 'Flows, matching, FFT, centroid decomposition and offline tricks.',
        ['centroid', 'max-flow', 'matching', 'aho-corasick', 'dp-optimization', 'fft-ntt', 'mobius-dirichlet', 'p-adic-lucas', 'gauss-xor-basis', 'cdq-offline', 'parallel-binary-search', 'rollback-dsu', 'cartesian-tree', 'rotating-calipers', 'hungarian-assignment', 'kd-tree', 'montgomery-barrett']),
      st('cs-5', 'APIO, APAC', 'APIO, APAC', 'Chủ đề khu vực châu Á – Thái Bình Dương.', 'Asia-Pacific level topics.',
        ['aliens-trick', 'virtual-tree', 'block-cut-tree', 'mst-advanced', 'min-cost-flow', 'suffix-automaton', 'palindromic-tree', 'wavelet-tree', 'segment-tree-beats', 'interpolation-bm', 'generating-functions', 'burnside-polya', 'half-plane-intersection', 'min-enclosing-circle', 'slope-trick', 'gomory-hu', 'communication-problems']),
      st('cs-6', 'IOI, ICPC World Finals', 'IOI, ICPC World Finals', 'Đẳng cấp thế giới.', 'World class.',
        ['splay-link-cut', 'dominator-tree', 'matroid', 'lyndon', 'fwht', 'fps', 'multiplicative-sums', 'diophantine-pell', 'minkowski-sum', 'voronoi-3d', 'polynomial-advanced', 'planar-graphs']),
      st('cs-7', 'Kỹ năng thi đấu', 'Contest skills', 'Debug, sinh test, bài kiến thiết, tương tác và chiến thuật phòng thi.', 'Debugging, stress tests, constructive and interactive problems, contest strategy.',
        ['stress-testing', 'contest-strategy', 'constructive', 'interactive', 'randomized-algorithms', 'proof-techniques', 'heuristics']),
    ],
  },
  {
    subject: 'math',
    vi: 'Toán học',
    en: 'Mathematics',
    taglineVi: 'Từ phương trình lớp 9 đến VMO và IMO.',
    taglineEn: 'From middle-school equations to VMO and IMO.',
    stages: [
      st('math-0', 'Nền tảng THCS', 'Middle-school foundations', 'Đa thức, quy nạp, tổ hợp cơ bản, hệ thức lượng và lượng giác.', 'Polynomials, induction, basic counting, triangles and trigonometry.',
        ['m-sets-logic', 'm-quadratic', 'vieta-polynomials', 'm-induction', 'm-counting-basics', 'combinatorics', 'm-pigeonhole', 'm-arith-geo-sequences', 'm-statistics', 'triangle-theorems', 'm-area-method', 'm-trigonometry', 'vectors-analytic']),
      st('math-1', 'THPT và thi tốt nghiệp', 'High school and graduation exam', 'Giải tích, xác suất và số phức theo chương trình THPT.', 'Calculus, probability and complex numbers.',
        ['m-exp-log', 'm-exp-log-equations', 'limits-derivatives', 'm-lhopital-asymptotic', 'integrals', 'm-integral-applications', 'm-probability', 'm-bayes-conditional', 'm-expectation', 'm-complex-numbers', 'm-solid-geometry', 'm-conics', 'mean-value', 'm-sequence-limits']),
      st('math-2', 'Thi chuyên và HSG tỉnh', 'Gifted entrance and provincial olympiad', 'Số học, bất đẳng thức, hình học đường tròn và phương pháp chứng minh.', 'Number theory, inequalities, circle geometry and proof methods.',
        ['number-theory', 'inequalities', 'circle-theorems', 'm-inclusion-exclusion', 'm-diophantine', 'm-proof-methods', 'm-ceva-menelaus', 'm-linear-recurrence', 'm-sums-discrete-calculus', 'm-binomial-identities', 'm-geometry-lengths', 'm-wilson-carmichael', 'm-floor-function', 'm-fibonacci', 'm-prime-distribution', 'm-classic-inequalities-3', 'm-polynomial-roots', 'm-pick-lattice', 'm-irrational-equations', 'm-systems-of-equations', 'm-inequations', 'm-trig-equations', 'm-amgm-sos']),
      st('math-3', 'HSG Quốc gia (VMO)', 'National olympiad (VMO)', 'Các chủ đề trọng tâm của VMO.', 'Core VMO topics.',
        ['m-crt', 'm-arithmetic-functions', 'm-catalan-stirling', 'm-graph-theory', 'm-jensen-convexity', 'm-triangle-centers', 'm-functional-equations', 'm-interpolation-newton', 'm-combinatorial-games', 'm-linear-algebra', 'm-miquel-butterfly', 'm-markov-chains', 'm-lucas-theorem', 'm-nonlinear-recurrence', 'm-generating-functions', 'm-trees-counting', 'm-complex-geometry', 'm-lagrange-interpolation', 'm-incircle-lemmas', 'm-orthocenter-lemmas']),
      st('math-4', 'Đội tuyển và IMO', 'Team selection and IMO', 'Số học sâu, bất đẳng thức mạnh và hình học biến hình, xạ ảnh.', 'Deep number theory, strong inequalities, transformations and projective geometry.',
        ['m-lte-legendre', 'm-order-primitive-root', 'm-quadratic-residues', 'm-holder-power-mean', 'm-classic-inequalities-2', 'm-radical-simson', 'm-transformations', 'm-projective', 'm-pell', 'm-sum-of-squares', 'm-discrete-log-bsgs', 'm-burnside', 'm-extremal-combinatorics', 'm-karamata-uvw', 'm-chebyshev-roots-unity']),
      st('math-5', 'Toán cao cấp', 'University mathematics', 'Taylor, chuỗi, Fourier và phương trình vi phân.', 'Taylor series, series, Fourier and ODEs.',
        ['m-taylor', 'm-series', 'm-fourier-ode', 'm-multivariable']),
    ],
  },
  {
    subject: 'physics',
    vi: 'Vật lý',
    en: 'Physics',
    taglineVi: 'Từ đo lường lớp 6 đến cơ học lượng tử và IPhO.',
    taglineEn: 'From measurement to quantum mechanics and IPhO.',
    stages: [
      st('phy-0', 'Nền tảng THCS', 'Middle-school foundations', 'Đo lường, chuyển động, áp suất, nhiệt và mạch điện đơn giản.', 'Measurement, motion, pressure, heat and simple circuits.',
        ['p-measurement', 'p-kinematics', 'p-pressure-fluids', 'p-heat-transfer', 'p-electric-circuits']),
      st('phy-1', 'Cơ học', 'Mechanics', 'Động lực học, năng lượng, chuyển động tròn và vật rắn.', 'Dynamics, energy, circular motion and rigid bodies.',
        ['newton-mechanics', 'energy-momentum', 'p-circular-gravity', 'p-rigid-body', 'p-fluid-dynamics']),
      st('phy-2', 'Nhiệt học và điện từ', 'Thermodynamics and electromagnetism', 'Khí lí tưởng, nhiệt động lực học, điện trường, từ trường, cảm ứng.', 'Ideal gases, thermodynamics, fields and induction.',
        ['p-gas-kinetic', 'thermodynamics', 'electromagnetism', 'p-magnetism-induction', 'p-ac-circuits', 'p-heat-engines-entropy', 'p-electrostatics-gauss']),
      st('phy-3', 'Dao động, sóng và quang', 'Oscillations, waves and optics', 'Dao động điều hòa, sóng cơ, quang hình và quang sóng.', 'Harmonic motion, waves, geometric and wave optics.',
        ['oscillations-waves', 'p-coupled-oscillations', 'p-geometric-optics', 'p-wave-optics']),
      st('phy-4', 'Vật lý hiện đại', 'Modern physics', 'Lượng tử, hạt nhân và thuyết tương đối.', 'Quantum, nuclear physics and relativity.',
        ['quantum-foundations', 'p-atomic-spectra', 'p-nuclear', 'relativity', 'schrodinger']),
      st('phy-5', 'Olympic và vật lý lý thuyết', 'Olympiad and theoretical physics', 'Cơ học Lagrange, vật lý thống kê và kỹ năng giải đề IPhO.', 'Lagrangian mechanics, statistical physics and IPhO skills.',
        ['lagrangian', 'p-noninertial-frames', 'p-variable-mass', 'p-statistical', 'p-olympiad-methods']),
    ],
  },
  {
    subject: 'chemistry',
    vi: 'Hóa học',
    en: 'Chemistry',
    taglineVi: 'Từ mol và phương trình hóa học đến IChO.',
    taglineEn: 'From moles and equations to IChO.',
    stages: [
      st('chem-0', 'Nền tảng THCS', 'Middle-school foundations', 'Chất, mol, phương trình hóa học, tính theo phương trình và dung dịch.', 'Matter, moles, equations, stoichiometry and solutions.',
        ['ch-matter-mole', 'ch-equations', 'ch-stoichiometry', 'ch-solutions']),
      st('chem-1', 'Hóa đại cương', 'General chemistry', 'Cấu tạo nguyên tử, bảng tuần hoàn, liên kết và phản ứng oxi hóa – khử.', 'Atoms, periodic trends, bonding and redox.',
        ['chem-atomic-structure', 'ch-periodic-trends', 'chem-bonding-vsepr', 'ch-crystal-structure', 'ch-redox']),
      st('chem-2', 'Hóa vô cơ', 'Inorganic chemistry', 'Kim loại, phi kim và các hợp chất quan trọng.', 'Metals, non-metals and key compounds.',
        ['ch-metals', 'ch-nonmetals']),
      st('chem-3', 'Hóa lý', 'Physical chemistry', 'Nhiệt động, động học, cân bằng, điện hóa và độ tan.', 'Thermodynamics, kinetics, equilibrium, electrochemistry and solubility.',
        ['chem-thermodynamics', 'chem-kinetics', 'chem-equilibrium-acid-base', 'ch-solubility', 'ch-ph-buffer', 'ch-thermochem-hess', 'chem-electrochemistry']),
      st('chem-4', 'Hóa hữu cơ', 'Organic chemistry', 'Hidrocacbon, nhóm chức, cơ chế phản ứng và polime.', 'Hydrocarbons, functional groups, mechanisms and polymers.',
        ['ch-organic-basics', 'ch-functional-groups', 'chem-organic-mechanisms', 'ch-stereochemistry', 'ch-aromatic', 'ch-organic-synthesis', 'ch-polymers-biomolecules']),
      st('chem-5', 'Olympic (IChO)', 'Olympiad (IChO)', 'Phức chất, phổ và kỹ năng làm đề Olympic.', 'Coordination chemistry, spectroscopy and olympiad skills.',
        ['ch-coordination', 'ch-spectroscopy']),
    ],
  },
];

export function journeyOf(subject: string): Journey | undefined {
  return JOURNEYS.find((j) => j.subject === subject);
}
