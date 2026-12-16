import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSanitizedChildEnv,
  compileAndExecuteCode,
  resolveSafeWorkFile,
  validateCompilePayload,
} from './compilerSandbox';
import {
  detectLanguageFromFence,
  evaluateTestCaseResult,
  normalizeOutputForComparison,
} from './compilerTypes';

test('resolveSafeWorkFile confines paths inside work directory', () => {
  const safe = resolveSafeWorkFile('/tmp/work-123', 'main.cpp');
  assert.equal(safe, '/tmp/work-123/main.cpp');

  assert.throws(() => resolveSafeWorkFile('/tmp/work-123', '../etc/passwd'));
});

test('buildSanitizedChildEnv excludes host process secrets', () => {
  const env = buildSanitizedChildEnv('/tmp/work-123');
  assert.equal(env.GEMINI_API_KEY, undefined);
  assert.equal(env.GEMINI_API_KEYS, undefined);
  assert.equal(env.HOME, '/tmp/work-123');
});

test('validateCompilePayload enforces supported languages and non-empty code', () => {
  assert.throws(() => validateCompilePayload({ language: 'ruby', code: 'puts 1' }));
  assert.throws(() => validateCompilePayload({ language: 'python', code: '   ' }));

  const valid = validateCompilePayload({
    language: 'cpp',
    code: 'int main() { return 0; }',
    stdin: '42',
  });
  assert.equal(valid.language, 'cpp');
  assert.equal(valid.stdin, '42');
});

test('compileAndExecuteCode executes Python 3 with stdin and blocks env leakage', async () => {
  process.env.__TEST_SECRET_DO_NOT_LEAK = 'secret_val';
  const result = await compileAndExecuteCode({
    language: 'python',
    code: [
      'import os, sys',
      'val = int(sys.stdin.read().strip())',
      'print(val * 2)',
      'print(os.environ.get("__TEST_SECRET_DO_NOT_LEAK", "NONE"))',
    ].join('\n'),
    stdin: '21',
  });
  delete process.env.__TEST_SECRET_DO_NOT_LEAK;

  assert.equal(result.ok, true);
  assert.equal(result.phase, 'run');
  assert.equal(result.exitCode, 0);
  assert.equal(normalizeOutputForComparison(result.stdout), '42\nNONE');
});

test('compileAndExecuteCode reports C++ compiler errors and compiles valid C++17 programs', async () => {
  const bad = await compileAndExecuteCode({
    language: 'cpp',
    code: 'int main() { missing_symbol = 5; return 0; }',
  });
  assert.equal(bad.ok, false);
  assert.equal(bad.phase, 'compile');
  assert.match(bad.stderr, /missing_symbol|error:/i);

  const good = await compileAndExecuteCode({
    language: 'cpp',
    code: '#include <iostream>\nint main() { int a, b; std::cin >> a >> b; std::cout << a + b << "\\n"; return 0; }',
    testCases: [
      { id: '1', name: 'Positive sum', stdin: '3 4', expectedOutput: '7' },
      { id: '2', name: 'Negative sum', stdin: '-5 2', expectedOutput: '-3' },
    ],
  });
  assert.equal(good.ok, true);
  assert.equal(good.testResults?.length, 2);
  assert.equal(good.testResults?.every((t) => t.passed), true);
});

test('evaluateTestCaseResult trims trailing spaces and detects mismatches', () => {
  const passed = evaluateTestCaseResult(
    { id: '1', name: 'Trim check', stdin: '', expectedOutput: '42' },
    { stdout: '42  \r\n', stderr: '', exitCode: 0, timedOut: false, durationMs: 5 }
  );
  assert.equal(passed.passed, true);

  const failed = evaluateTestCaseResult(
    { id: '2', name: 'Mismatch', stdin: '', expectedOutput: '42' },
    { stdout: '41\n', stderr: '', exitCode: 0, timedOut: false, durationMs: 5 }
  );
  assert.equal(failed.passed, false);
});

test('detectLanguageFromFence maps common code fence names accurately', () => {
  assert.equal(detectLanguageFromFence('python'), 'python');
  assert.equal(detectLanguageFromFence('py'), 'python');
  assert.equal(detectLanguageFromFence('c++'), 'cpp');
  assert.equal(detectLanguageFromFence('js'), 'javascript');
  assert.equal(detectLanguageFromFence('math'), null);
});
