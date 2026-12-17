// Converts a LaTeX math string into an expression string that mathjs can parse,
// and detects which operation the student most likely wants.

const FN_MAP: Record<string, string> = {
  sin: 'sin', cos: 'cos', tan: 'tan', cot: 'cot', sec: 'sec', csc: 'csc',
  arcsin: 'asin', arccos: 'acos', arctan: 'atan',
  sinh: 'sinh', cosh: 'cosh', tanh: 'tanh',
  ln: 'log', log: 'log10', exp: 'exp',
};
const FN_NAMES = ['asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'log10', 'log', 'exp', 'sqrt', 'nthRoot', 'abs'];

function readGroup(s: string, i: number): { body: string; end: number } {
  // s[i] should be '{' (or a single token)
  while (s[i] === ' ') i++;
  if (s[i] !== '{') {
    if (s[i] === '\\') {
      const m = /^\\[a-zA-Z]+/.exec(s.slice(i));
      if (m) return { body: m[0], end: i + m[0].length };
    }
    return { body: s[i] ?? '', end: i + 1 };
  }
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === '{') depth++;
    else if (s[j] === '}') {
      depth--;
      if (depth === 0) return { body: s.slice(i + 1, j), end: j + 1 };
    }
  }
  throw new Error('Missing closing brace "}".');
}

function replaceCommandWithGroups(s: string, cmd: string, groups: number, build: (g: string[], opt?: string) => string): string {
  let out = '';
  let i = 0;
  while (i < s.length) {
    if (s.startsWith(cmd, i) && !/[a-zA-Z]/.test(s[i + cmd.length] ?? '')) {
      let j = i + cmd.length;
      let opt: string | undefined;
      while (s[j] === ' ') j++;
      if (s[j] === '[') {
        const close = s.indexOf(']', j);
        opt = s.slice(j + 1, close);
        j = close + 1;
      }
      const gs: string[] = [];
      for (let k = 0; k < groups; k++) {
        const g = readGroup(s, j);
        gs.push(replaceCommandWithGroups(g.body, cmd, groups, build));
        j = g.end;
      }
      out += build(gs, opt);
      i = j;
    } else {
      out += s[i++];
    }
  }
  return out;
}

export function latexToMathjs(input: string): string {
  let s = input.trim();
  s = s.replace(/^\$+|\$+$/g, '');
  s = s
    .replace(/\\left|\\right|\\displaystyle|\\limits/g, '')
    .replace(/\\[,;:!]|\\quad|\\qquad|~/g, ' ')
    .replace(/\\(?:mathrm|operatorname|text)\{([^}]*)\}/g, '$1')
    .replace(/\\dfrac|\\tfrac/g, '\\frac')
    .replace(/\\cdot|\\times/g, '*')
    .replace(/\\div/g, '/')
    .replace(/\\pi\b|π/g, 'pi')
    .replace(/\\infty/g, 'Infinity')
    .replace(/\\lvert|\\rvert|\\vert|\\mid/g, '|')
    .replace(/\\left\||\\right\|/g, '|');
  s = replaceCommandWithGroups(s, '\\frac', 2, ([a, b]) => `((${a})/(${b}))`);
  s = replaceCommandWithGroups(s, '\\sqrt', 1, ([a], opt) => (opt ? `nthRoot(${a}, ${opt})` : `sqrt(${a})`));
  // function names
  s = s.replace(/\\([a-zA-Z]+)/g, (m, name: string) => (FN_MAP[name] ? ` ${FN_MAP[name]} ` : m));
  s = s.replace(/[{}]/g, (c) => (c === '{' ? '(' : ')'));
  // absolute value bars: alternate open/close
  if (s.includes('|')) {
    let open = true;
    s = s.replace(/\|/g, () => {
      const r = open ? 'abs(' : ')';
      open = !open;
      return r;
    });
  }
  // sin^2 x  ->  (sin(x))^2 ; sin^(2)(x) -> (sin(x))^(2)
  const fnAlt = FN_NAMES.join('|');
  s = s.replace(new RegExp(`(?<![a-zA-Z])(${fnAlt})\\s*\\^\\s*(\\([^()]*\\)|\\d+)\\s*(\\((?:[^()]|\\([^()]*\\))*\\)|[0-9.]*[a-zA-Z](?![a-zA-Z(]))`, 'g'), (_m, f, p, a) => `(${f}(${a.replace(/^\((.*)\)$/, '$1')}))^${p}`);
  // sin x -> sin(x), sin 2x -> sin(2x)
  s = s.replace(new RegExp(`(?<![a-zA-Z])(${fnAlt})\\s+([0-9.]*[a-zA-Z](?![a-zA-Z(])|[0-9.]+)`, 'g'), '$1($2)');
  // explicit '*' between a value and a following function call
  s = s.replace(new RegExp(`([0-9a-zA-Z)])\\s+(${fnAlt})\\(`, 'g'), '$1 * $2(');
  // implicit multiplication of a single-letter variable before "("
  s = s.replace(/(^|[^a-zA-Z_])([a-zA-Z])\s*\(/g, '$1$2*(');
  // ")(" and digit before letter are handled by mathjs implicit multiplication
  return s.replace(/\s+/g, ' ').trim();
}

export type LatexOp =
  | { kind: 'integral'; body: string; variable: string; lower?: string; upper?: string }
  | { kind: 'limit'; body: string; variable: string; to: string }
  | { kind: 'derivative'; body: string; variable: string; order: number }
  | { kind: 'equation'; lhs: string; rhs: string }
  | { kind: 'expression'; body: string };

function readScript(s: string, i: number): { body: string; end: number } {
  while (s[i] === ' ') i++;
  if (s[i] === '{') return readGroup(s, i);
  const m = /^(\\[a-zA-Z]+|-?[0-9.]+|[a-zA-Z])/.exec(s.slice(i));
  if (m) return { body: m[0], end: i + m[0].length };
  return { body: '', end: i };
}

export function detectLatexOp(raw: string): LatexOp {
  const s = raw.trim().replace(/^\$+|\$+$/g, '').trim();
  // integral
  const intM = /^\\int(?![a-zA-Z])/.exec(s);
  if (intM) {
    let i = 4;
    let lower: string | undefined, upper: string | undefined;
    for (let k = 0; k < 2; k++) {
      while (s[i] === ' ') i++;
      if (s[i] === '_') { const g = readScript(s, i + 1); lower = g.body; i = g.end; }
      else if (s[i] === '^') { const g = readScript(s, i + 1); upper = g.body; i = g.end; }
    }
    let body = s.slice(i).trim();
    const dm = /(?:\\,|\\;|\s)*\\?(?:mathrm\{d\}|d)\s*([a-zA-Z])\s*$/.exec(body);
    let variable = 'x';
    if (dm) { variable = dm[1]; body = body.slice(0, dm.index).trim(); }
    return { kind: 'integral', body, variable, lower, upper };
  }
  // limit
  if (/^\\lim(?![a-zA-Z])/.test(s)) {
    let i = 4;
    while (s[i] === ' ') i++;
    let variable = 'x', to = '0';
    if (s[i] === '_') {
      const g = readScript(s, i + 1);
      const m = /^\s*([a-zA-Z])\s*(?:\\to|\\rightarrow|->|→)\s*(.+)$/.exec(g.body);
      if (m) { variable = m[1]; to = m[2].trim(); }
      i = g.end;
    }
    return { kind: 'limit', body: s.slice(i).trim(), variable, to };
  }
  // derivative \frac{d}{dx} or \frac{d^2}{dx^2}
  const dM = /^\\frac\s*\{\s*(?:\\mathrm\{d\}|d)\s*(?:\^\s*\{?(\d+)\}?)?\s*\}\s*\{\s*(?:\\mathrm\{d\}|d)\s*([a-zA-Z])\s*(?:\^\s*\{?\d+\}?)?\s*\}/.exec(s);
  if (dM) {
    return { kind: 'derivative', body: s.slice(dM[0].length).trim(), variable: dM[2], order: Number(dM[1] ?? 1) };
  }
  // equation
  const eq = s.split(/(?<![<>!])=(?!=)/);
  if (eq.length === 2 && eq[0].trim() && eq[1].trim()) {
    const lhs = eq[0].trim();
    // "f(x) = ..." or "y = ..." is a definition, not an equation to solve
    if (!/^(?:y|f\s*\(\s*x\s*\))$/.test(lhs)) return { kind: 'equation', lhs, rhs: eq[1].trim() };
    return { kind: 'expression', body: eq[1].trim() };
  }
  return { kind: 'expression', body: s };
}
