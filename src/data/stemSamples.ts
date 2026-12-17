import type { Subject } from '../utils/socraticEngine';

/** Branches inside the Mathematics subject (stored as subject 'calculus' for compatibility). */
export type MathTopic = 'analysis' | 'geometry' | 'arithmetic' | 'algebra';
export const MATH_TOPICS: MathTopic[] = ['analysis', 'geometry', 'arithmetic', 'algebra'];

export interface StemSampleProblem {
  id: string;
  subject: Subject;
  /** Only for mathematics problems. Missing means 'analysis'. */
  mathTopic?: MathTopic;
  title: string;
  level: string;
  problemText: string;
  previewFormula: string;
}

export interface FormulaReferenceItem {
  id: string;
  subject: Subject;
  name: string;
  latex: string;
  whenToUse: string;
}

export const STEM_SAMPLES: StemSampleProblem[] = [
  {
    id: 'calc-related-rates',
    subject: 'calculus',
    title: 'Conical Tank Related Rates',
    level: 'AP Calculus BC · Derivatives',
    problemText:
      'Water pours into an inverted conical tank of height $12\\text{ m}$ and base radius $4\\text{ m}$ at a rate of $3\\text{ m}^3/\\text{min}$. How fast is the water level rising when the water is $6\\text{ m}$ deep?',
    previewFormula: '\\frac{dV}{dt} = 3\\text{ m}^3/\\text{min},\\; h = 6\\text{ m}',
  },
  {
    id: 'calc-int-by-parts',
    subject: 'calculus',
    title: 'Definite Integral via Substitution & Parts',
    level: 'Calculus II · Integration',
    problemText:
      'Evaluate the definite integral $\\int_0^1 x e^{2x} \\, dx$ without using a calculator, showing each transformation clearly.',
    previewFormula: '\\int_0^1 x e^{2x}\\,dx',
  },
  {
    id: 'math-geo-triangle-area',
    subject: 'calculus',
    mathTopic: 'geometry',
    title: 'Triangle Area from Three Sides',
    level: 'Plane Geometry · Triangles',
    problemText:
      'A triangle has sides $a = 13$, $b = 14$ and $c = 15$. Find its area, the radius $R$ of its circumscribed circle and the radius $r$ of its inscribed circle.',
    previewFormula: 'S = \\sqrt{p(p-a)(p-b)(p-c)},\\; R = \\frac{abc}{4S}',
  },
  {
    id: 'math-geo-circle-tangent',
    subject: 'calculus',
    mathTopic: 'geometry',
    title: 'Tangent Line to a Circle',
    level: 'Analytic Geometry · Circles',
    problemText:
      'Find the equations of the tangent lines to the circle $(x-1)^2 + (y+2)^2 = 25$ that pass through the point $M(8, -1)$.',
    previewFormula: '(x-1)^2 + (y+2)^2 = 25,\\; M(8,-1)',
  },
  {
    id: 'math-num-gcd-diophantine',
    subject: 'calculus',
    mathTopic: 'arithmetic',
    title: 'Linear Diophantine Equation',
    level: 'Number Theory · GCD & Bézout',
    problemText:
      'Find all integer solutions of $21x + 35y = 14$. Then find the solution with the smallest positive $x$.',
    previewFormula: '21x + 35y = 14,\\; \\gcd(21, 35) = 7',
  },
  {
    id: 'math-num-modular',
    subject: 'calculus',
    mathTopic: 'arithmetic',
    title: 'Last Two Digits of a Power',
    level: 'Number Theory · Modular Arithmetic',
    problemText: 'Find the last two digits of $7^{2026}$, i.e. compute $7^{2026} \\bmod 100$.',
    previewFormula: '7^{2026} \\bmod 100',
  },
  {
    id: 'math-alg-quadratic-system',
    subject: 'calculus',
    mathTopic: 'algebra',
    title: 'Symmetric System of Equations',
    level: 'Algebra · Systems & Vieta',
    problemText: 'Solve the system $x + y = 5$, $x^2 + y^2 = 13$ over the real numbers.',
    previewFormula: 'x + y = 5,\\; x^2 + y^2 = 13',
  },
  {
    id: 'phys-inclined-plane',
    subject: 'physics',
    title: 'Block on a Rough Inclined Plane',
    level: 'Classical Mechanics · Dynamics',
    problemText:
      'A $5.0\\text{ kg}$ block is released from rest on a $30^\\circ$ incline with a coefficient of kinetic friction $\\mu_k = 0.25$. Find the acceleration of the block down the ramp (take $g = 9.8\\text{ m/s}^2$).',
    previewFormula: 'm = 5.0\\text{ kg},\\; \\theta = 30^\\circ,\\; \\mu_k = 0.25',
  },
  {
    id: 'phys-conservation-collision',
    subject: 'physics',
    title: 'Ballistic Pendulum Collision',
    level: 'Mechanics · Momentum & Energy',
    problemText:
      'A $12\\text{ g}$ bullet traveling horizontally at $420\\text{ m/s}$ embeds itself into a $2.4\\text{ kg}$ wooden block suspended by light strings. To what maximum vertical height $h$ does the block-bullet system swing?',
    previewFormula: 'm_1 v_0 = (m_1 + m_2) v_f',
  },
  {
    id: 'chem-limiting-reagent',
    subject: 'chemistry',
    title: 'Limiting Reactant & Percent Yield',
    level: 'General Chemistry · Stoichiometry',
    problemText:
      'When $14.0\\text{ g}$ of $\\text{N}_2$ reacts with $6.0\\text{ g}$ of $\\text{H}_2$ according to $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightarrow 2\\text{NH}_3(g)$, which reactant is limiting and what is the theoretical yield of $\\text{NH}_3$ in grams?',
    previewFormula: '\\text{N}_2 + 3\\text{H}_2 \\rightarrow 2\\text{NH}_3',
  },
  {
    id: 'chem-weak-acid-ph',
    subject: 'chemistry',
    title: 'Weak Acid Equilibrium pH',
    level: 'Equilibrium · Acid-Base',
    problemText:
      'Calculate the pH of a $0.20\\text{ M}$ acetic acid ($\\text{CH}_3\\text{COOH}$) solution at $25^\\circ\\text{C}$, given $K_a = 1.8 \\times 10^{-5}$.',
    previewFormula: 'K_a = \\frac{[\\text{H}^+][\\text{A}^-]}{[\\text{HA}]} = 1.8 \\times 10^{-5}',
  },
  {
    id: 'it-recurrence-bigo',
    subject: 'it',
    title: 'Divide-and-Conquer Big-O Recurrence',
    level: 'Algorithms · Complexity Analysis',
    problemText:
      'Analyze the runtime recurrence $T(n) = 2T(n/2) + n$ with base case $T(1) = 1$. Determine its tight asymptotic bound $\\Theta(\\cdot)$ using a recursion tree or the Master Theorem.',
    previewFormula: 'T(n) = 2T(n/2) + n, \\quad T(1) = 1',
  },
  {
    id: 'it-cidr-subnetting',
    subject: 'it',
    title: 'IPv4 CIDR Subnetting & Host Range',
    level: 'Computer Networks · IP Addressing',
    problemText:
      'Given the IPv4 block $192.168.10.0/26$, find the subnet mask in dotted-decimal form, the number of usable host addresses, and the valid host range and broadcast address.',
    previewFormula: '\\text{Hosts} = 2^{32 - p} - 2, \\quad p = 26',
  },
];

export const FORMULA_REFERENCES: FormulaReferenceItem[] = [
  {
    id: 'calc-chain',
    subject: 'calculus',
    name: 'Chain Rule',
    latex: '\\frac{d}{dx}[f(g(x))] = f\'(g(x)) \\cdot g\'(x)',
    whenToUse: 'Differentiating composite functions or implicit related rates.',
  },
  {
    id: 'calc-ibp',
    subject: 'calculus',
    name: 'Integration by Parts',
    latex: '\\int u\\,dv = uv - \\int v\\,du',
    whenToUse: 'Integrating products like polynomials times exponentials or trig functions.',
  },
  {
    id: 'calc-ftc',
    subject: 'calculus',
    name: 'Fundamental Theorem of Calculus',
    latex: '\\int_a^b f(x)\\,dx = F(b) - F(a)',
    whenToUse: 'Evaluating definite integrals once an antiderivative F is known.',
  },
  {
    id: 'phys-n2l',
    subject: 'physics',
    name: "Newton's Second Law",
    latex: '\\sum \\vec{F} = m\\vec{a}, \\quad f_k = \\mu_k N',
    whenToUse: 'Connecting net force along chosen axes to linear acceleration.',
  },
  {
    id: 'phys-energy',
    subject: 'physics',
    name: 'Conservation of Mechanical Energy',
    latex: 'K_i + U_i + W_{\\text{nc}} = K_f + U_f',
    whenToUse: 'Relating speed and height before and after motion without external impulses.',
  },
  {
    id: 'phys-momentum',
    subject: 'physics',
    name: 'Linear Momentum Conservation',
    latex: '\\sum m_i \\vec{v}_{i,\\text{initial}} = \\sum m_i \\vec{v}_{i,\\text{final}}',
    whenToUse: 'Isolated collisions and explosions where external net force is zero.',
  },
  {
    id: 'chem-ideal-gas',
    subject: 'chemistry',
    name: 'Ideal Gas Law',
    latex: 'PV = nRT \\quad (R = 0.08206\\;\\text{L}\\cdot\\text{atm}/\\text{mol}\\cdot\\text{K})',
    whenToUse: 'Converting between gas pressure, volume, temperature, and moles.',
  },
  {
    id: 'chem-ka',
    subject: 'chemistry',
    name: 'Acid Dissociation Constant',
    latex: 'K_a = \\frac{[\\text{H}_3\\text{O}^+][\\text{A}^-]}{[\\text{HA}]}, \\quad \\text{pH} = -\\log_{10}[\\text{H}_3\\text{O}^+]',
    whenToUse: 'Finding equilibrium hydronium concentration for weak monoprotic acids.',
  },
  {
    id: 'chem-henderson',
    subject: 'chemistry',
    name: 'Henderson–Hasselbalch Equation',
    latex: '\\text{pH} = \\text{p}K_a + \\log_{10}\\left(\\frac{[\\text{A}^-]}{[\\text{HA}]}\\right)',
    whenToUse: 'Estimating pH of buffer mixtures containing a conjugate acid-base pair.',
  },
  {
    id: 'it-master-theorem',
    subject: 'it',
    name: 'Master Theorem',
    latex: 'T(n) = aT\\left(\\frac{n}{b}\\right) + f(n), \\quad n^{\\log_b a}',
    whenToUse: 'Finding Big-O bounds for divide-and-conquer recurrences by comparing f(n) against the watershed term.',
  },
  {
    id: 'it-cidr-hosts',
    subject: 'it',
    name: 'IPv4 Usable Host Capacity',
    latex: 'N_{\\text{hosts}} = 2^{32 - p} - 2',
    whenToUse: 'Computing usable host addresses in a /p IPv4 subnet (excluding network and broadcast).',
  },
  {
    id: 'it-demorgan',
    subject: 'it',
    name: "De Morgan's Laws (Boolean Logic)",
    latex: '\\begin{aligned} \\neg(A \\land B) &\\equiv \\neg A \\lor \\neg B \\\\ \\neg(A \\lor B) &\\equiv \\neg A \\land \\neg B \\end{aligned}',
    whenToUse: 'Simplifying negated conditional expressions, digital logic gates, and SQL WHERE clauses.',
  },
];

export const MATH_SYMBOLS: Array<{ label: string; insert: string; title: string }> = [
  { label: '∫', insert: '\\int ', title: 'Integral' },
  { label: 'd/dx', insert: '\\frac{d}{dx}', title: 'Derivative' },
  { label: 'lim', insert: '\\lim_{x \\to 0} ', title: 'Limit' },
  { label: '√', insert: '\\sqrt{}', title: 'Square root' },
  { label: 'xⁿ', insert: '^2', title: 'Exponent' },
  { label: 'π', insert: '\\pi', title: 'Pi' },
  { label: 'θ', insert: '\\theta', title: 'Theta' },
  { label: 'Δ', insert: '\\Delta ', title: 'Delta' },
  { label: 'O(n)', insert: 'O(n \\log n)', title: 'Big-O notation' },
  { label: '¬', insert: '\\neg ', title: 'Logical negation' },
  { label: '→', insert: ' -> ', title: 'Reaction or implication arrow' },
  { label: '⇌', insert: ' \\rightleftharpoons ', title: 'Equilibrium arrow' },
];
