import type { CompilerLanguage } from './compilerTypes';

export type SyntaxTokenType =
  | 'plain'
  | 'comment'
  | 'preprocessor'
  | 'string'
  | 'number'
  | 'keyword'
  | 'type'
  | 'function'
  | 'operator';

export interface SyntaxToken {
  type: SyntaxTokenType;
  value: string;
}

const COMMON_CONTROL_KEYWORDS = new Set([
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'default',
  'break',
  'continue',
  'return',
  'try',
  'catch',
  'throw',
  'new',
  'delete',
]);

const PYTHON_KEYWORDS = new Set([
  ...COMMON_CONTROL_KEYWORDS,
  'def',
  'elif',
  'in',
  'is',
  'not',
  'and',
  'or',
  'import',
  'from',
  'as',
  'class',
  'pass',
  'raise',
  'with',
  'yield',
  'lambda',
  'global',
  'nonlocal',
  'assert',
  'except',
  'finally',
  'async',
  'await',
]);

const CPP_KEYWORDS = new Set([
  ...COMMON_CONTROL_KEYWORDS,
  'using',
  'namespace',
  'struct',
  'class',
  'public',
  'private',
  'protected',
  'template',
  'typename',
  'const',
  'constexpr',
  'static',
  'inline',
  'virtual',
  'override',
  'sizeof',
  'typedef',
  'enum',
  'extern',
  'goto',
]);

const JS_KEYWORDS = new Set([
  ...COMMON_CONTROL_KEYWORDS,
  'function',
  'const',
  'let',
  'var',
  'class',
  'extends',
  'import',
  'export',
  'from',
  'as',
  'async',
  'await',
  'typeof',
  'instanceof',
  'in',
  'of',
  'finally',
  'yield',
]);

const PYTHON_TYPES = new Set([
  'True',
  'False',
  'None',
  'int',
  'float',
  'str',
  'bool',
  'list',
  'dict',
  'set',
  'tuple',
  'len',
  'range',
  'print',
  'input',
  'sum',
  'min',
  'max',
  'abs',
  'sorted',
  'enumerate',
  'sys',
  'math',
]);

const CPP_TYPES = new Set([
  'int',
  'long',
  'short',
  'unsigned',
  'signed',
  'double',
  'float',
  'char',
  'bool',
  'void',
  'auto',
  'size_t',
  'true',
  'false',
  'nullptr',
  'NULL',
  'std',
  'string',
  'vector',
  'map',
  'set',
  'pair',
  'cin',
  'cout',
  'cerr',
  'endl',
  'printf',
  'scanf',
]);

const JS_TYPES = new Set([
  'true',
  'false',
  'null',
  'undefined',
  'NaN',
  'Infinity',
  'console',
  'Math',
  'Number',
  'String',
  'Array',
  'Object',
  'Map',
  'Set',
  'JSON',
  'Promise',
  'this',
]);

function getWordSets(language: CompilerLanguage | null): {
  keywords: Set<string>;
  types: Set<string>;
} {
  if (language === 'python') {
    return { keywords: PYTHON_KEYWORDS, types: PYTHON_TYPES };
  }
  if (language === 'cpp' || language === 'c') {
    return { keywords: CPP_KEYWORDS, types: CPP_TYPES };
  }
  if (language === 'javascript') {
    return { keywords: JS_KEYWORDS, types: JS_TYPES };
  }
  return {
    keywords: new Set([...PYTHON_KEYWORDS, ...CPP_KEYWORDS, ...JS_KEYWORDS]),
    types: new Set([...PYTHON_TYPES, ...CPP_TYPES, ...JS_TYPES]),
  };
}

function readQuotedLiteral(code: string, start: number, quote: string): number {
  let i = start + 1;
  while (i < code.length) {
    if (code[i] === '\\' && i + 1 < code.length) {
      i += 2;
      continue;
    }
    if (code[i] === quote) {
      return i + 1;
    }
    if (quote !== '`' && code[i] === '\n') {
      return i;
    }
    i += 1;
  }
  return code.length;
}

export function tokenizeCode(
  code: string,
  language: CompilerLanguage | null = null
): SyntaxToken[] {
  const tokens: SyntaxToken[] = [];
  const { keywords, types } = getWordSets(language);
  const isPythonLike = language === 'python';
  const isCLike = language === 'cpp' || language === 'c' || language === 'javascript' || language === null;

  let i = 0;
  let plainBuf = '';

  const flushPlain = () => {
    if (plainBuf) {
      tokens.push({ type: 'plain', value: plainBuf });
      plainBuf = '';
    }
  };

  while (i < code.length) {
    const ch = code[i];

    // C / C++ preprocessor directive at start of line (e.g. #include <iostream>)
    if (
      (language === 'cpp' || language === 'c') &&
      ch === '#' &&
      (i === 0 || code[i - 1] === '\n' || /^[ \t]+$/.test(code.slice(code.lastIndexOf('\n', i - 1) + 1, i)))
    ) {
      flushPlain();
      const newlineIdx = code.indexOf('\n', i);
      const end = newlineIdx === -1 ? code.length : newlineIdx;
      tokens.push({ type: 'preprocessor', value: code.slice(i, end) });
      i = end;
      continue;
    }

    // Python comment (# ...)
    if (isPythonLike && ch === '#') {
      flushPlain();
      const newlineIdx = code.indexOf('\n', i);
      const end = newlineIdx === -1 ? code.length : newlineIdx;
      tokens.push({ type: 'comment', value: code.slice(i, end) });
      i = end;
      continue;
    }

    // Line comment (// ...)
    if (isCLike && ch === '/' && code[i + 1] === '/') {
      flushPlain();
      const newlineIdx = code.indexOf('\n', i);
      const end = newlineIdx === -1 ? code.length : newlineIdx;
      tokens.push({ type: 'comment', value: code.slice(i, end) });
      i = end;
      continue;
    }

    // Block comment (/* ... */)
    if (isCLike && ch === '/' && code[i + 1] === '*') {
      flushPlain();
      const closeIdx = code.indexOf('*/', i + 2);
      const end = closeIdx === -1 ? code.length : closeIdx + 2;
      tokens.push({ type: 'comment', value: code.slice(i, end) });
      i = end;
      continue;
    }

    // Strings & char literals
    if (ch === '"' || ch === "'" || (ch === '`' && language !== 'python')) {
      flushPlain();
      const end = readQuotedLiteral(code, i, ch);
      tokens.push({ type: 'string', value: code.slice(i, end) });
      i = end;
      continue;
    }

    // Numbers (integers, floats, hex, C++ suffixes like 1LL)
    if (/[0-9]/.test(ch)) {
      flushPlain();
      const rest = code.slice(i);
      const match =
        /^(?:0[xX][0-9a-fA-F]+|0[bB][01]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)(?:[uUlLfF]{0,3})/.exec(
          rest
        );
      const numVal = match ? match[0] : ch;
      tokens.push({ type: 'number', value: numVal });
      i += numVal.length;
      continue;
    }

    // Identifiers, keywords, built-in types, and function calls
    if (/[a-zA-Z_]/.test(ch)) {
      let end = i + 1;
      while (end < code.length && /[a-zA-Z0-9_]/.test(code[end])) {
        end += 1;
      }
      const word = code.slice(i, end);

      let tokenType: SyntaxTokenType = 'plain';
      if (keywords.has(word)) {
        tokenType = 'keyword';
      } else if (types.has(word)) {
        tokenType = 'type';
      } else {
        let lookahead = end;
        while (lookahead < code.length && (code[lookahead] === ' ' || code[lookahead] === '\t')) {
          lookahead += 1;
        }
        if (code[lookahead] === '(') {
          tokenType = 'function';
        }
      }

      if (tokenType === 'plain') {
        plainBuf += word;
      } else {
        flushPlain();
        tokens.push({ type: tokenType, value: word });
      }
      i = end;
      continue;
    }

    // Multi-char & single-char operators
    const twoChar = code.slice(i, i + 2);
    if (
      twoChar === '=>' ||
      twoChar === '->' ||
      twoChar === '<<' ||
      twoChar === '>>' ||
      twoChar === '<=' ||
      twoChar === '>=' ||
      twoChar === '==' ||
      twoChar === '!=' ||
      twoChar === '&&' ||
      twoChar === '||' ||
      twoChar === '//'
    ) {
      flushPlain();
      tokens.push({ type: 'operator', value: twoChar });
      i += 2;
      continue;
    }

    if ('+-*/%=<>!&|^~'.includes(ch)) {
      flushPlain();
      tokens.push({ type: 'operator', value: ch });
      i += 1;
      continue;
    }

    plainBuf += ch;
    i += 1;
  }

  flushPlain();
  return tokens;
}

export const DARK_EDITOR_TOKEN_CLASSES: Record<SyntaxTokenType, string> = {
  plain: 'text-slate-100',
  comment: 'text-slate-400 italic',
  preprocessor: 'text-fuchsia-300',
  string: 'text-emerald-300',
  number: 'text-amber-300',
  keyword: 'text-sky-300 font-medium',
  type: 'text-cyan-300',
  function: 'text-indigo-300',
  operator: 'text-rose-300',
};

export const LIGHT_CODEBLOCK_TOKEN_CLASSES: Record<SyntaxTokenType, string> = {
  plain: 'text-slate-900',
  comment: 'text-slate-500 italic',
  preprocessor: 'text-fuchsia-700',
  string: 'text-emerald-700',
  number: 'text-amber-700',
  keyword: 'text-blue-700 font-medium',
  type: 'text-teal-700',
  function: 'text-indigo-700',
  operator: 'text-rose-700',
};
