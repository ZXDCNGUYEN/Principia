import assert from 'node:assert/strict';
import test from 'node:test';
import { compileAndExecuteCode } from '../src/utils/compilerSandbox.ts';

const cpp = (code: string, grader?: string, stdin = '') =>
  compileAndExecuteCode({ language: 'cpp', code, grader, testCases: [{ id: 't', name: 't', stdin, expectedOutput: 'OK 1\n' }], check: () => 0.5 });

test('a program that leaves a child process behind does not block the judge', async () => {
  const t0 = Date.now();
  const r = await cpp('#include <unistd.h>\n#include <cstdio>\nint main(){if(!fork())for(;;);puts("OK 1");}');
  assert.equal(r.testResults?.[0].passed, true);
  assert.ok(Date.now() - t0 < 4000);
});
test('an endless loop in one half of a two-phase task ends as a timeout', async () => {
  const r = await cpp('vector<int> solveAlice(vector<vector<int>> a){return vector<int>(a.size(),1);}\nvector<vector<int>> solveBob(vector<int>){volatile int x=0;for(;;)x=x+1;}', 'magicianlib.h', '1\n1\n0\n');
  assert.equal(r.testResults?.[0].timedOut, true);
  assert.equal(r.testResults?.[0].passed, false);
});
test('a partial result keeps its share but does not pass', async () => {
  const r = await cpp('#include <cstdio>\nint main(){puts("OK 2");}');
  assert.equal(r.testResults?.[0].passed, false);
  assert.equal(r.testResults?.[0].ratio, 0.5);
});
