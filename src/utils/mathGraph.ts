export type MathNode =
  | { type: 'number'; value: number }
  | { type: 'variable'; name: 'x' }
  | { type: 'unary'; op: '-'; arg: MathNode }
  | { type: 'binary'; op: '+' | '-' | '*' | '/' | '^'; left: MathNode; right: MathNode }
  | { type: 'call'; fn: string; arg: MathNode };

type Token =
  | { type: 'number'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '^' }
  | { type: 'lparen' }
  | { type: 'rparen' };

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
};

const FUNCTIONS: Record<string, (v: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  abs: Math.abs,
  ln: Math.log,
  log: Math.log10,
  log2: Math.log2,
  log10: Math.log10,
  exp: Math.exp,
  floor: Math.floor,
  ceil: Math.ceil,
};

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const s = input.trim();

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let seenDot = false;
      while (i < s.length && /[0-9.]/.test(s[i])) {
        if (s[i] === '.') {
          if (seenDot) throw new Error('Invalid number format.');
          seenDot = true;
        }
        numStr += s[i];
        i += 1;
      }
      if ((s[i] === 'e' || s[i] === 'E') && /[0-9+-]/.test(s[i + 1] ?? '')) {
        numStr += s[i];
        i += 1;
        if (s[i] === '+' || s[i] === '-') {
          numStr += s[i];
          i += 1;
        }
        while (i < s.length && /[0-9]/.test(s[i])) {
          numStr += s[i];
          i += 1;
        }
      }
      const val = Number(numStr);
      if (!Number.isFinite(val)) throw new Error(`Invalid number "${numStr}".`);
      tokens.push({ type: 'number', value: val });
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      let ident = '';
      while (i < s.length && /[a-zA-Z]/.test(s[i])) {
        ident += s[i];
        i += 1;
      }
      if (ident.toLowerCase() === 'log') {
        if (s.slice(i, i + 2) === '10') {
          ident = 'log10';
          i += 2;
        } else if (s[i] === '2') {
          ident = 'log2';
          i += 1;
        }
      }
      const lower = ident.toLowerCase();
      if (lower !== 'x' && !(lower in CONSTANTS) && !(lower in FUNCTIONS)) {
        // Split implicit single-letter variable prefixes like "xsin" or "ex" if not a known word
        if (lower.startsWith('x') && lower.slice(1) in FUNCTIONS) {
          tokens.push({ type: 'ident', value: 'x' });
          tokens.push({ type: 'ident', value: lower.slice(1) });
          continue;
        }
        throw new Error(`Unknown identifier "${ident}".`);
      }
      tokens.push({ type: 'ident', value: lower });
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: 'op', value: ch });
      i += 1;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i += 1;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i += 1;
      continue;
    }

    throw new Error(`Unexpected character "${ch}".`);
  }

  return insertImplicitMultiplication(tokens);
}

function isValueEnd(t: Token): boolean {
  if (t.type === 'number' || t.type === 'rparen') return true;
  if (t.type === 'ident') {
    return !(t.value in FUNCTIONS);
  }
  return false;
}

function isValueStart(t: Token): boolean {
  return t.type === 'number' || t.type === 'ident' || t.type === 'lparen';
}

function insertImplicitMultiplication(tokens: Token[]): Token[] {
  if (tokens.length < 2) return tokens;
  const out: Token[] = [tokens[0]];
  for (let i = 1; i < tokens.length; i++) {
    const prev = tokens[i - 1];
    const curr = tokens[i];
    if (isValueEnd(prev) && isValueStart(curr)) {
      out.push({ type: 'op', value: '*' });
    }
    out.push(curr);
  }
  return out;
}

export function parseMathExpression(
  expression: string
): { ok: true; ast: MathNode } | { ok: false; error: string } {
  const cleaned = expression
    .trim()
    .replace(/^y\s*=\s*/i, '')
    .replace(/^f\s*\(\s*x\s*\)\s*=\s*/i, '')
    .replace(/\\cdot/g, '*')
    .replace(/\\pi/g, 'pi')
    .replace(/\u03c0/g, 'pi');

  if (!cleaned) {
    return { ok: false, error: 'Enter an expression in x (e.g., x^2 - 4).' };
  }

  try {
    const tokens = tokenize(cleaned);
    let pos = 0;

    const peek = (): Token | undefined => tokens[pos];
    const consume = (): Token => tokens[pos++];

    const parseAddSub = (): MathNode => {
      let node = parseMulDiv();
      while (true) {
        const t = peek();
        if (t?.type === 'op' && (t.value === '+' || t.value === '-')) {
          consume();
          const right = parseMulDiv();
          node = { type: 'binary', op: t.value, left: node, right };
        } else {
          break;
        }
      }
      return node;
    };

    const parseMulDiv = (): MathNode => {
      let node = parseUnary();
      while (true) {
        const t = peek();
        if (t?.type === 'op' && (t.value === '*' || t.value === '/')) {
          consume();
          const right = parseUnary();
          node = { type: 'binary', op: t.value, left: node, right };
        } else {
          break;
        }
      }
      return node;
    };

    const parseUnary = (): MathNode => {
      const t = peek();
      if (t?.type === 'op' && t.value === '-') {
        consume();
        return { type: 'unary', op: '-', arg: parseUnary() };
      }
      if (t?.type === 'op' && t.value === '+') {
        consume();
        return parseUnary();
      }
      return parsePower();
    };

    const parsePower = (): MathNode => {
      const base = parsePrimary();
      const t = peek();
      if (t?.type === 'op' && t.value === '^') {
        consume();
        const exponent = parseUnary();
        return { type: 'binary', op: '^', left: base, right: exponent };
      }
      return base;
    };

    const parsePrimary = (): MathNode => {
      const t = peek();
      if (!t) {
        throw new Error('Unexpected end of expression.');
      }

      if (t.type === 'number') {
        consume();
        return { type: 'number', value: t.value };
      }

      if (t.type === 'ident') {
        consume();
        if (t.value === 'x') {
          return { type: 'variable', name: 'x' };
        }
        if (t.value in CONSTANTS) {
          return { type: 'number', value: CONSTANTS[t.value] };
        }
        if (t.value in FUNCTIONS) {
          const next = peek();
          if (next?.type !== 'lparen') {
            throw new Error(`Function "${t.value}" requires parentheses, e.g. ${t.value}(x).`);
          }
          consume(); // (
          const arg = parseAddSub();
          const close = peek();
          if (close?.type !== 'rparen') {
            throw new Error(`Missing closing ")" after ${t.value}(...).`);
          }
          consume(); // )
          return { type: 'call', fn: t.value, arg };
        }
      }

      if (t.type === 'lparen') {
        consume();
        const inner = parseAddSub();
        const close = peek();
        if (close?.type !== 'rparen') {
          throw new Error('Missing closing parenthesis ")".');
        }
        consume();
        return inner;
      }

      throw new Error('Invalid syntax near operator or parenthesis.');
    };

    const ast = parseAddSub();
    if (pos < tokens.length) {
      throw new Error('Unexpected trailing tokens in expression.');
    }
    return { ok: true, ast };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid math expression.',
    };
  }
}

export function evaluateAst(node: MathNode, x: number): number | null {
  switch (node.type) {
    case 'number':
      return Number.isFinite(node.value) ? node.value : null;
    case 'variable':
      return Number.isFinite(x) ? x : null;
    case 'unary': {
      const v = evaluateAst(node.arg, x);
      return v === null ? null : -v;
    }
    case 'binary': {
      const l = evaluateAst(node.left, x);
      const r = evaluateAst(node.right, x);
      if (l === null || r === null) return null;
      let res: number;
      switch (node.op) {
        case '+':
          res = l + r;
          break;
        case '-':
          res = l - r;
          break;
        case '*':
          res = l * r;
          break;
        case '/':
          if (Math.abs(r) < 1e-12) return null;
          res = l / r;
          break;
        case '^':
          res = Math.pow(l, r);
          break;
      }
      return Number.isFinite(res) ? res : null;
    }
    case 'call': {
      const arg = evaluateAst(node.arg, x);
      if (arg === null) return null;
      const fn = FUNCTIONS[node.fn];
      if (!fn) return null;
      const res = fn(arg);
      return Number.isFinite(res) ? res : null;
    }
  }
}

export function evaluateExpression(expression: string, x: number): number | null {
  const parsed = parseMathExpression(expression);
  if (!parsed.ok) return null;
  return evaluateAst(parsed.ast, x);
}

export function numericalDerivative(expression: string, x: number): number | null {
  const parsed = parseMathExpression(expression);
  if (!parsed.ok) return null;
  const h = 1e-5;
  const yPlus = evaluateAst(parsed.ast, x + h);
  const yMinus = evaluateAst(parsed.ast, x - h);
  if (yPlus === null || yMinus === null) return null;
  const slope = (yPlus - yMinus) / (2 * h);
  if (!Number.isFinite(slope) || Math.abs(slope) > 1e6) return null;
  return slope;
}

export function numericalIntegral(
  expression: string,
  a: number,
  b: number,
  intervals = 200
): number | null {
  const parsed = parseMathExpression(expression);
  if (!parsed.ok) return null;
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  if (Math.abs(b - a) < 1e-12) return 0;

  const n = intervals % 2 === 0 ? intervals : intervals + 1;
  const h = (b - a) / n;
  let sum = 0;

  for (let i = 0; i <= n; i++) {
    const x = a + i * h;
    const y = evaluateAst(parsed.ast, x);
    if (y === null) return null;
    const weight = i === 0 || i === n ? 1 : i % 2 === 1 ? 4 : 2;
    sum += weight * y;
  }

  const area = (h / 3) * sum;
  return Number.isFinite(area) ? area : null;
}

export interface Point2D {
  x: number;
  y: number;
}

export function sampleFunctionPoints(
  expression: string,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  samples = 320
): Point2D[][] {
  const parsed = parseMathExpression(expression);
  if (!parsed.ok || xMax <= xMin || yMax <= yMin) return [];
  return sampleFromEvaluator((x) => evaluateAst(parsed.ast, x), xMin, xMax, yMin, yMax, samples);
}

export function sampleDerivativePoints(
  expression: string,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  samples = 280
): Point2D[][] {
  const parsed = parseMathExpression(expression);
  if (!parsed.ok || xMax <= xMin || yMax <= yMin) return [];
  const h = 1e-4;
  return sampleFromEvaluator(
    (x) => {
      const yp = evaluateAst(parsed.ast, x + h);
      const ym = evaluateAst(parsed.ast, x - h);
      if (yp === null || ym === null) return null;
      const d = (yp - ym) / (2 * h);
      return Number.isFinite(d) ? d : null;
    },
    xMin,
    xMax,
    yMin,
    yMax,
    samples
  );
}

function sampleFromEvaluator(
  fn: (x: number) => number | null,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  samples: number
): Point2D[][] {
  const segments: Point2D[][] = [];
  let current: Point2D[] = [];
  const ySpan = yMax - yMin;
  const maxJump = ySpan * 1.6;
  const clampPad = ySpan * 1.5;

  for (let i = 0; i <= samples; i++) {
    const x = xMin + ((xMax - xMin) * i) / samples;
    const y = fn(x);

    if (y === null || y < yMin - clampPad || y > yMax + clampPad) {
      if (current.length > 1) segments.push(current);
      current = [];
      continue;
    }

    if (current.length > 0) {
      const prev = current[current.length - 1];
      if (Math.abs(y - prev.y) > maxJump) {
        if (current.length > 1) segments.push(current);
        current = [];
      }
    }

    current.push({ x, y });
  }

  if (current.length > 1) segments.push(current);
  return segments;
}

export function findNiceGridStep(span: number, targetTicks = 8): number {
  if (!Number.isFinite(span) || span <= 0) return 1;
  const rawStep = span / targetTicks;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const normalized = rawStep / magnitude;
  if (normalized <= 1.2) return 1 * magnitude;
  if (normalized <= 2.5) return 2 * magnitude;
  if (normalized <= 5.5) return 5 * magnitude;
  return 10 * magnitude;
}

function solveZeroByBisection(
  fn: (x: number) => number | null,
  xMin: number,
  xMax: number,
  steps = 220,
  maxPoints = 8
): number[] {
  if (xMax <= xMin) return [];
  const roots: number[] = [];
  const dx = (xMax - xMin) / steps;
  const tol = Math.max(1e-7, (xMax - xMin) * 1e-6);

  const pushUnique = (rx: number) => {
    const clean = Math.abs(rx) < 1e-7 ? 0 : rx;
    if (!roots.some((existing) => Math.abs(existing - clean) < Math.max(1e-4, dx * 0.6))) {
      roots.push(clean);
    }
  };

  let prevX = xMin;
  let prevY = fn(prevX);

  for (let i = 1; i <= steps && roots.length < maxPoints; i++) {
    const currX = xMin + i * dx;
    const currY = fn(currX);

    if (prevY !== null && Math.abs(prevY) < 1e-7) {
      pushUnique(prevX);
    } else if (
      prevY !== null &&
      currY !== null &&
      Math.abs(prevY) < 1e4 &&
      Math.abs(currY) < 1e4 &&
      prevY * currY < 0
    ) {
      let lo = prevX;
      let hi = currX;
      let fLo = prevY;
      for (let iter = 0; iter < 30; iter++) {
        const mid = (lo + hi) / 2;
        const fMid = fn(mid);
        if (fMid === null) break;
        if (Math.abs(fMid) < 1e-9 || hi - lo < tol) {
          lo = mid;
          hi = mid;
          break;
        }
        if (fLo * fMid <= 0) {
          hi = mid;
        } else {
          lo = mid;
          fLo = fMid;
        }
      }
      const rootX = (lo + hi) / 2;
      const checkY = fn(rootX);
      if (checkY !== null && Math.abs(checkY) < 0.5) {
        pushUnique(rootX);
      }
    }

    prevX = currX;
    prevY = currY;
  }

  return roots;
}

export function findRootsInRange(
  expression: string,
  xMin: number,
  xMax: number,
  maxRoots = 8
): Point2D[] {
  const parsed = parseMathExpression(expression);
  if (!parsed.ok) return [];
  const xs = solveZeroByBisection((x) => evaluateAst(parsed.ast, x), xMin, xMax, 240, maxRoots);
  return xs.map((x) => ({ x, y: 0 }));
}

export function findIntersectionsInRange(
  fExpr: string,
  gExpr: string,
  xMin: number,
  xMax: number,
  maxPoints = 8
): Point2D[] {
  const fParsed = parseMathExpression(fExpr);
  const gParsed = parseMathExpression(gExpr);
  if (!fParsed.ok || !gParsed.ok) return [];

  const xs = solveZeroByBisection(
    (x) => {
      const fy = evaluateAst(fParsed.ast, x);
      const gy = evaluateAst(gParsed.ast, x);
      if (fy === null || gy === null) return null;
      return fy - gy;
    },
    xMin,
    xMax,
    240,
    maxPoints
  );

  return xs
    .map((x) => {
      const y = evaluateAst(fParsed.ast, x);
      return y === null ? null : { x, y };
    })
    .filter((pt): pt is Point2D => pt !== null);
}

export interface GraphPreset {
  id: string;
  title: string;
  subject: 'calculus' | 'physics' | 'chemistry' | 'it';
  fExpr: string;
  gExpr?: string;
  showDerivative?: boolean;
  showIntegral?: boolean;
  integralBounds?: [number, number];
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  description: string;
}

export const GRAPH_PRESETS: GraphPreset[] = [
  {
    id: 'cubic-tangent',
    title: 'Cubic Curve & Derivative',
    subject: 'calculus',
    fExpr: 'x^3 - 3x',
    showDerivative: true,
    xMin: -4,
    xMax: 4,
    yMin: -6,
    yMax: 6,
    description: 'Inspect local extrema where the tangent slope f\'(x) crosses zero.',
  },
  {
    id: 'integral-x-exp',
    title: 'Area Under x·e^(0.5x)',
    subject: 'calculus',
    fExpr: 'x * exp(0.5x)',
    showIntegral: true,
    integralBounds: [0, 2],
    xMin: -2,
    xMax: 4,
    yMin: -2,
    yMax: 8,
    description: 'Visualize definite integration by parts over [0, 2].',
  },
  {
    id: 'damped-oscillator',
    title: 'Damped Harmonic Motion',
    subject: 'physics',
    fExpr: '4 * exp(-0.25x) * cos(2.5x)',
    gExpr: '4 * exp(-0.25x)',
    xMin: 0,
    xMax: 12,
    yMin: -5,
    yMax: 5,
    description: 'Oscillating displacement bounded by its exponential decay envelope.',
  },
  {
    id: 'titration-sigmoid',
    title: 'Logistic / Titration Curve',
    subject: 'chemistry',
    fExpr: '2 + 10 / (1 + exp(-1.8 * (x - 5)))',
    xMin: 0,
    xMax: 10,
    yMin: 0,
    yMax: 14,
    description: 'Inflection point marks the equivalence point where slope peaks.',
  },
  {
    id: 'bigo-growth',
    title: 'Algorithm Growth: n·log₂(n) vs n²',
    subject: 'it',
    fExpr: 'x * ln(x) / ln(2)',
    gExpr: '0.2 * x^2',
    xMin: 1,
    xMax: 24,
    yMin: 0,
    yMax: 120,
    description: 'Compare O(n log n) merge sort scaling against quadratic O(n²) growth.',
  },
];
