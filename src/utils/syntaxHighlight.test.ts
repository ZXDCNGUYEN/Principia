import test from 'node:test';
import assert from 'node:assert/strict';
import { tokenizeCode } from './syntaxHighlight';

test('tokenizeCode preserves exact source characters across Python code', () => {
  const src = `# Binary search\ndef binary_search(nums, target):\n    lo = 0\n    return "ok"\n`;
  const tokens = tokenizeCode(src, 'python');

  assert.equal(tokens.map((t) => t.value).join(''), src);
  assert.ok(tokens.some((t) => t.type === 'comment' && t.value === '# Binary search'));
  assert.ok(tokens.some((t) => t.type === 'keyword' && t.value === 'def'));
  assert.ok(tokens.some((t) => t.type === 'function' && t.value === 'binary_search'));
  assert.ok(tokens.some((t) => t.type === 'number' && t.value === '0'));
  assert.ok(tokens.some((t) => t.type === 'string' && t.value === '"ok"'));
});

test('tokenizeCode classifies C++ preprocessor directives, types, operators, and numbers', () => {
  const src = `#include <iostream>\nlong long mod_pow(long long x) {\n  // fast path\n  return x % 1000000007LL;\n}`;
  const tokens = tokenizeCode(src, 'cpp');

  assert.equal(tokens.map((t) => t.value).join(''), src);
  assert.ok(tokens.some((t) => t.type === 'preprocessor' && t.value === '#include <iostream>'));
  assert.ok(tokens.some((t) => t.type === 'type' && t.value === 'long'));
  assert.ok(tokens.some((t) => t.type === 'function' && t.value === 'mod_pow'));
  assert.ok(tokens.some((t) => t.type === 'comment' && t.value === '// fast path'));
  assert.ok(tokens.some((t) => t.type === 'number' && t.value === '1000000007LL'));
});

test('tokenizeCode handles JavaScript template strings and arrow functions', () => {
  const src = 'const f = (x) => `val=${x}`;\nconsole.log(f(3.14));';
  const tokens = tokenizeCode(src, 'javascript');

  assert.equal(tokens.map((t) => t.value).join(''), src);
  assert.ok(tokens.some((t) => t.type === 'keyword' && t.value === 'const'));
  assert.ok(tokens.some((t) => t.type === 'operator' && t.value === '=>'));
  assert.ok(tokens.some((t) => t.type === 'string' && t.value === '`val=${x}`'));
  assert.ok(tokens.some((t) => t.type === 'type' && t.value === 'console'));
  assert.ok(tokens.some((t) => t.type === 'number' && t.value === '3.14'));
});
