export type CompilerLanguage = 'python' | 'cpp' | 'c' | 'javascript';

export interface CompilerTestCase {
  id: string;
  name: string;
  stdin: string;
  expectedOutput: string;
}

export interface CompilerTestResult {
  id: string;
  name: string;
  stdin: string;
  expectedOutput: string;
  actualOutput: string;
  stderr: string;
  passed: boolean;
  /** Share of the points this test earns (0..1); below 1 only for tasks scored by quality. */
  ratio: number;
  durationMs: number;
  exitCode: number | null;
  timedOut: boolean;
}

export interface CompilerRunResult {
  ok: boolean;
  phase: 'compile' | 'run';
  language: CompilerLanguage;
  stdout: string;
  stderr: string;
  compileOutput: string;
  exitCode: number | null;
  timedOut: boolean;
  durationMs: number;
  truncated: boolean;
  testResults?: CompilerTestResult[];
}

export interface LanguageSpec {
  id: CompilerLanguage;
  label: string;
  runtimeLabel: string;
  fileName: string;
  extension: string;
  monacoHint: string;
}

export const LANGUAGE_SPECS: Record<CompilerLanguage, LanguageSpec> = {
  python: {
    id: 'python',
    label: 'Python 3',
    runtimeLabel: 'Python 3.11',
    fileName: 'main.py',
    extension: 'py',
    monacoHint: 'python',
  },
  cpp: {
    id: 'cpp',
    label: 'C++17',
    runtimeLabel: 'GCC g++ 17',
    fileName: 'main.cpp',
    extension: 'cpp',
    monacoHint: 'cpp',
  },
  c: {
    id: 'c',
    label: 'C11',
    runtimeLabel: 'GCC gcc 11',
    fileName: 'main.c',
    extension: 'c',
    monacoHint: 'c',
  },
  javascript: {
    id: 'javascript',
    label: 'JavaScript',
    runtimeLabel: 'Worker Sandbox',
    fileName: 'main.js',
    extension: 'js',
    monacoHint: 'javascript',
  },
};

export interface CompilerTemplate {
  id: string;
  title: string;
  category: string;
  language: CompilerLanguage;
  description: string;
  code: string;
  stdin: string;
  testCases: CompilerTestCase[];
}

export const COMPILER_TEMPLATES: CompilerTemplate[] = [
  {
    id: 'py-binary-search',
    title: 'Binary Search',
    category: 'IT · Algorithms',
    language: 'python',
    description: 'Read target value and sorted integers from stdin, then print index or -1.',
    code: `import sys

def binary_search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

data = sys.stdin.read().strip().split()
if len(data) >= 2:
    target = int(data[0])
    nums = [int(x) for x in data[1:]]
    print(binary_search(nums, target))
else:
    print("Provide target followed by sorted numbers")
`,
    stdin: `13
2 5 8 13 21 34`,
    testCases: [
      {
        id: 'tc-bs-1',
        name: 'Target present',
        stdin: '13\n2 5 8 13 21 34',
        expectedOutput: '3',
      },
      {
        id: 'tc-bs-2',
        name: 'Target missing',
        stdin: '10\n2 5 8 13 21 34',
        expectedOutput: '-1',
      },
    ],
  },
  {
    id: 'cpp-dijkstra-or-fib',
    title: 'Fast Exponentiation (mod M)',
    category: 'IT · Number Theory',
    language: 'cpp',
    description: 'Compute (base^exp) mod 1000000007 in O(log exp) time using C++17.',
    code: `#include <iostream>
using namespace std;

long long mod_pow(long long base, long long exp, long long mod) {
    long long result = 1;
    base %= mod;
    while (exp > 0) {
        if (exp & 1LL) result = (result * base) % mod;
        base = (base * base) % mod;
        exp >>= 1LL;
    }
    return result;
}

int main() {
    long long base, exp;
    if (cin >> base >> exp) {
        cout << mod_pow(base, exp, 1000000007LL) << "\\n";
    }
    return 0;
}
`,
    stdin: '2 10',
    testCases: [
      {
        id: 'tc-cpp-1',
        name: 'Small power 2^10',
        stdin: '2 10',
        expectedOutput: '1024',
      },
      {
        id: 'tc-cpp-2',
        name: 'Large modular power 3^100',
        stdin: '3 100',
        expectedOutput: '886041711',
      },
    ],
  },
  {
    id: 'c-newton-sqrt',
    title: 'Newton-Raphson Square Root',
    category: 'Calculus · Numerical Methods',
    language: 'c',
    description: 'Approximate sqrt(S) to 6 decimal places using Newton iteration in C11.',
    code: `#include <stdio.h>
#include <math.h>

int main(void) {
    double s;
    if (scanf("%lf", &s) != 1 || s < 0) {
        printf("Invalid input\\n");
        return 1;
    }
    if (s == 0.0) {
        printf("0.000000\\n");
        return 0;
    }
    double x = s;
    for (int i = 0; i < 30; i++) {
        x = 0.5 * (x + s / x);
    }
    printf("%.6f\\n", x);
    return 0;
}
`,
    stdin: '2',
    testCases: [
      {
        id: 'tc-c-1',
        name: 'sqrt(2)',
        stdin: '2',
        expectedOutput: '1.414214',
      },
      {
        id: 'tc-c-2',
        name: 'sqrt(144)',
        stdin: '144',
        expectedOutput: '12.000000',
      },
    ],
  },
  {
    id: 'js-projectile',
    title: 'Projectile Range & Apex',
    category: 'Physics · Kinematics',
    language: 'javascript',
    description: 'Compute flight time, maximum height, and horizontal range from speed and angle.',
    code: `// Reads "v0 angleDeg" from stdin or uses defaults
const parts = (stdin || "25 45").trim().split(/\\s+/).map(Number);
const v0 = parts[0];
const deg = parts[1];
const g = 9.81;
const rad = (deg * Math.PI) / 180;

const tFlight = (2 * v0 * Math.sin(rad)) / g;
const maxHeight = (v0 * Math.sin(rad)) ** 2 / (2 * g);
const range = (v0 ** 2 * Math.sin(2 * rad)) / g;

console.log(\`Flight: \${tFlight.toFixed(2)}s | Apex: \${maxHeight.toFixed(2)}m | Range: \${range.toFixed(2)}m\`);
`,
    stdin: '25 45',
    testCases: [
      {
        id: 'tc-js-1',
        name: '45 degree launch at 25 m/s',
        stdin: '25 45',
        expectedOutput: 'Flight: 3.60s | Apex: 15.93m | Range: 63.71m',
      },
      {
        id: 'tc-js-2',
        name: '30 degree launch at 20 m/s',
        stdin: '20 30',
        expectedOutput: 'Flight: 2.04s | Apex: 5.10m | Range: 35.31m',
      },
    ],
  },
];

export function normalizeOutputForComparison(value: string): string {
  return value
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .join('\n')
    .trim();
}

export function evaluateTestCaseResult(
  testCase: CompilerTestCase,
  execution: {
    stdout: string;
    stderr: string;
    exitCode: number | null;
    timedOut: boolean;
    durationMs: number;
  },
  check?: (expected: string, got: string, stdin: string) => boolean | number
): CompilerTestResult {
  const actualNormalized = normalizeOutputForComparison(execution.stdout);
  const expectedNormalized = normalizeOutputForComparison(testCase.expectedOutput);
  const ran = !execution.timedOut && execution.exitCode === 0;
  const ratio = !ran ? 0 : actualNormalized === expectedNormalized ? 1 : check ? Math.max(0, Math.min(1, Number(check(testCase.expectedOutput, execution.stdout, testCase.stdin)))) : 0;
  const passed = ratio === 1;

  return {
    id: testCase.id,
    name: testCase.name,
    stdin: testCase.stdin,
    expectedOutput: testCase.expectedOutput,
    actualOutput: execution.stdout,
    stderr: execution.stderr,
    passed,
    ratio,
    durationMs: execution.durationMs,
    exitCode: execution.exitCode,
    timedOut: execution.timedOut,
  };
}

export function detectLanguageFromFence(fenceLang: string): CompilerLanguage | null {
  const lower = fenceLang.trim().toLowerCase();
  if (lower === 'py' || lower === 'python' || lower === 'python3') return 'python';
  if (lower === 'cpp' || lower === 'c++' || lower === 'cc' || lower === 'cxx') return 'cpp';
  if (lower === 'c') return 'c';
  if (lower === 'js' || lower === 'javascript' || lower === 'node') return 'javascript';
  return null;
}
