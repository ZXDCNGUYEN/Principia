import { spawn } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  evaluateTestCaseResult,
  type CompilerLanguage,
  type CompilerRunResult,
  type CompilerTestCase,
  type CompilerTestResult,
} from './compilerTypes.ts';

export type ServerCompilerLanguage = Exclude<CompilerLanguage, 'javascript'>;

export const MAX_CODE_BYTES = 32 * 1024;
export const MAX_STDIN_BYTES = 16 * 1024;
export const MAX_OUTPUT_BYTES = 64 * 1024;
export const MAX_TEST_CASES = 8;
export const COMPILE_TIMEOUT_MS = 7000;
export const RUN_TIMEOUT_MS = 4000;

const GRADER_DIR = fileURLToPath(new URL('../../server/graders/', import.meta.url));
const GRADERS = new Set(existsSync(GRADER_DIR) ? readdirSync(GRADER_DIR).filter((f) => f.endsWith('.h')) : []);

export function isServerCompilerLanguage(lang: unknown): lang is ServerCompilerLanguage {
  return lang === 'python' || lang === 'cpp' || lang === 'c';
}

export function resolveSafeWorkFile(workDir: string, fileName: string): string {
  const baseDir = path.resolve(workDir);
  const resolved = path.resolve(baseDir, fileName);
  if (!resolved.startsWith(baseDir + path.sep)) {
    throw new Error('Invalid workspace file path.');
  }
  return resolved;
}

export function buildSanitizedChildEnv(workDir: string): NodeJS.ProcessEnv {
  return {
    PATH: '/usr/bin:/bin:/usr/local/bin',
    HOME: workDir,
    TMPDIR: workDir,
    LANG: 'C.UTF-8',
    LC_ALL: 'C.UTF-8',
    PYTHONDONTWRITEBYTECODE: '1',
  };
}

interface SpawnOutcome {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
  durationMs: number;
  truncated: boolean;
}

function runSubprocess(
  command: string,
  args: string[],
  options: {
    cwd: string;
    env: NodeJS.ProcessEnv;
    stdin?: string;
    timeoutMs: number;
    maxOutputBytes?: number;
  }
): Promise<SpawnOutcome> {
  const MAX_OUT = options.maxOutputBytes ?? MAX_OUTPUT_BYTES;
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: options.env,
      shell: false,
      stdio: ['pipe', 'pipe', 'pipe'],
      // Own process group, so that processes started by the program can be killed with it.
      detached: process.platform !== 'win32',
    });
    const killAll = () => {
      try {
        if (process.platform !== 'win32' && child.pid) process.kill(-child.pid, 'SIGKILL');
        else child.kill('SIGKILL');
      } catch { /* already gone */ }
    };

    let stdoutBytes = 0;
    let stderrBytes = 0;
    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let truncated = false;
    let timedOut = false;
    let settled = false;

    const timer = setTimeout(() => {
      timedOut = true;
      killAll();
    }, options.timeoutMs);

    child.stdout.on('data', (chunk: Buffer) => {
      if (stdoutBytes < MAX_OUT) {
        const remaining = MAX_OUT - stdoutBytes;
        const slice = chunk.length > remaining ? chunk.subarray(0, remaining) : chunk;
        stdoutChunks.push(slice);
        stdoutBytes += slice.length;
        if (chunk.length > remaining) truncated = true;
      } else {
        truncated = true;
      }
    });

    child.stderr.on('data', (chunk: Buffer) => {
      if (stderrBytes < MAX_OUT) {
        const remaining = MAX_OUT - stderrBytes;
        const slice = chunk.length > remaining ? chunk.subarray(0, remaining) : chunk;
        stderrChunks.push(slice);
        stderrBytes += slice.length;
        if (chunk.length > remaining) truncated = true;
      } else {
        truncated = true;
      }
    });

    child.on('error', (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(err);
    });

    // A leftover child process would keep the output pipe open and 'close' would never come.
    child.on('exit', killAll);

    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        stdout: Buffer.concat(stdoutChunks).toString('utf-8'),
        stderr: Buffer.concat(stderrChunks).toString('utf-8'),
        exitCode: code,
        timedOut,
        durationMs: Date.now() - start,
        truncated,
      });
    });

    child.stdin.on('error', () => undefined); // the program may stop before reading all its input
    if (options.stdin) {
      child.stdin.write(options.stdin);
    }
    child.stdin.end();
  });
}

export function validateCompilePayload(body: {
  language?: unknown;
  code?: unknown;
  stdin?: unknown;
  testCases?: unknown;
}): {
  language: ServerCompilerLanguage;
  code: string;
  stdin: string;
  testCases: CompilerTestCase[];
} {
  if (!isServerCompilerLanguage(body.language)) {
    throw new Error('Unsupported compiler language. Choose Python 3, C++17, or C11.');
  }

  if (typeof body.code !== 'string' || !body.code.trim()) {
    throw new Error('Please enter source code before compiling or running.');
  }

  if (Buffer.byteLength(body.code, 'utf-8') > MAX_CODE_BYTES) {
    throw new Error(`Source code exceeds the ${Math.round(MAX_CODE_BYTES / 1024)} KB limit.`);
  }

  const stdin = typeof body.stdin === 'string' ? body.stdin : '';
  if (Buffer.byteLength(stdin, 'utf-8') > MAX_STDIN_BYTES) {
    throw new Error(`Standard input exceeds the ${Math.round(MAX_STDIN_BYTES / 1024)} KB limit.`);
  }

  const testCases: CompilerTestCase[] = [];
  if (Array.isArray(body.testCases)) {
    for (const tc of body.testCases.slice(0, MAX_TEST_CASES)) {
      if (!tc || typeof tc !== 'object') continue;
      const item = tc as Record<string, unknown>;
      const tcStdin = typeof item.stdin === 'string' ? item.stdin : '';
      const tcExpected = typeof item.expectedOutput === 'string' ? item.expectedOutput : '';
      if (Buffer.byteLength(tcStdin, 'utf-8') > MAX_STDIN_BYTES) {
        throw new Error('A test case input exceeds the maximum size limit.');
      }
      testCases.push({
        id: typeof item.id === 'string' ? item.id : `tc-${testCases.length + 1}`,
        name: typeof item.name === 'string' ? item.name : `Case ${testCases.length + 1}`,
        stdin: tcStdin,
        expectedOutput: tcExpected,
      });
    }
  }

  return {
    language: body.language,
    code: body.code,
    stdin,
    testCases,
  };
}

/**
 * Wraps practice-judge JavaScript so it behaves like the in-browser runner:
 * the code is a function body that receives `stdin` and `console`, and a
 * returned value is printed when nothing was logged.
 */
function wrapJavaScript(code: string): string {
  return `const __input = require('fs').readFileSync(0, 'utf8');
const __out = [];
const __fmt = (a) => { if (typeof a === 'string') return a; try { return JSON.stringify(a); } catch (e) { return String(a); } };
const __console = {
  log: (...a) => { __out.push(a.map(__fmt).join(' ')); },
  info: (...a) => { __out.push(a.map(__fmt).join(' ')); },
  warn: (...a) => { process.stderr.write(a.map(__fmt).join(' ') + '\\n'); },
  error: (...a) => { process.stderr.write(a.map(__fmt).join(' ') + '\\n'); },
};
let __code = 0;
try {
  const __ret = new Function('stdin', 'console', ${JSON.stringify(code)})(__input, __console);
  if (__ret !== undefined && __out.length === 0) __out.push(__fmt(__ret));
} catch (err) {
  process.stderr.write(String(err && err.stack ? err.stack : err) + '\\n');
  __code = 1;
}
process.stdout.write(__out.join('\\n'));
process.exitCode = __code;
`;
}

export async function compileAndExecuteCode(input: {
  language: ServerCompilerLanguage | 'javascript';
  code: string;
  stdin?: string;
  testCases?: CompilerTestCase[];
  /** Stop at the first failing test (online-judge style). */
  stopOnFirstFailure?: boolean;
  /** Custom output checker (float tolerance, any order…). */
  check?: (expected: string, got: string, stdin: string) => boolean | number;
  /** Header in server/graders that calls the submitted functions (C++ only). It holds main(), so it is always included first. */
  grader?: string;
  /** Output cap per run (default 64 KB); the test generator needs more. */
  maxOutputBytes?: number;
}): Promise<CompilerRunResult> {
  const workDir = await fs.mkdtemp(path.join(os.tmpdir(), 'principia-compile-'));
  const childEnv = buildSanitizedChildEnv(workDir);

  try {
    const fileName =
      input.language === 'cpp'
        ? 'main.cpp'
        : input.language === 'c'
        ? 'main.c'
        : input.language === 'javascript'
        ? 'main.cjs'
        : 'main.py';
    const sourcePath = resolveSafeWorkFile(workDir, fileName);
    let source = input.language === 'javascript' ? wrapJavaScript(input.code) : input.code;
    if (input.language === 'cpp') {
      // Tasks solved by writing functions: put the grader headers next to the program.
      const used = new Set(input.grader ? [input.grader] : []);
      for (const m of input.code.matchAll(/^\s*#\s*include\s*"(\w+\.h)"/gm)) if (GRADERS.has(m[1])) used.add(m[1]);
      if (used.size) for (const name of GRADERS) await fs.copyFile(path.join(GRADER_DIR, name), resolveSafeWorkFile(workDir, name));
      if (input.grader) source = `#include "${input.grader}"\n#line 1 "main.cpp"\n${source}`;
    }
    await fs.writeFile(sourcePath, source, 'utf-8');

    // Windows installs Python as `python` (python3 is usually only a Store shortcut).
    let runCommand = process.platform === 'win32' ? 'python' : 'python3';
    let runArgs = ['-I', '-u', sourcePath];
    if (input.language === 'javascript') {
      runCommand = process.execPath;
      runArgs = ['--max-old-space-size=256', sourcePath];
    }
    let compileOutput = '';

    if (input.language === 'cpp' || input.language === 'c') {
      const binaryPath = resolveSafeWorkFile(workDir, process.platform === 'win32' ? 'program.exe' : 'program');
      const compilerBin = input.language === 'cpp' ? 'g++' : 'gcc';
      const stdFlag = input.language === 'cpp' ? '-std=c++17' : '-std=c11';

      const compileRes = await runSubprocess(
        compilerBin,
        [stdFlag, '-O2', '-Wall', '-Wextra', sourcePath, '-lm', '-o', binaryPath],
        {
          cwd: workDir,
          env: childEnv,
          timeoutMs: COMPILE_TIMEOUT_MS,
        }
      );

      compileOutput = [compileRes.stdout, compileRes.stderr].filter(Boolean).join('\n').trim();

      if (compileRes.timedOut || compileRes.exitCode !== 0) {
        return {
          ok: false,
          phase: 'compile',
          language: input.language,
          stdout: '',
          stderr: compileOutput || (compileRes.timedOut ? 'Compilation timed out.' : 'Compilation failed.'),
          compileOutput,
          exitCode: compileRes.exitCode,
          timedOut: compileRes.timedOut,
          durationMs: compileRes.durationMs,
          truncated: compileRes.truncated,
        };
      }

      runCommand = binaryPath;
      runArgs = [];
    }

    if (input.testCases && input.testCases.length > 0) {
      const testResults: CompilerTestResult[] = [];
      let totalDuration = 0;

      for (const tc of input.testCases) {
        const res = await runSubprocess(runCommand, runArgs, {
          cwd: workDir,
          env: childEnv,
          stdin: tc.stdin,
          timeoutMs: RUN_TIMEOUT_MS,
          maxOutputBytes: input.maxOutputBytes,
        });
        totalDuration += res.durationMs;
        const evaluated = evaluateTestCaseResult(tc, res, input.check);
        testResults.push(evaluated);
        if (input.stopOnFirstFailure && !evaluated.passed) break;
      }

      const allPassed = testResults.every((r) => r.passed);
      const first = testResults[0];

      return {
        ok: allPassed,
        phase: 'run',
        language: input.language,
        stdout: first?.actualOutput ?? '',
        stderr: first?.stderr ?? '',
        compileOutput,
        exitCode: first?.exitCode ?? 0,
        timedOut: testResults.some((r) => r.timedOut),
        durationMs: totalDuration,
        truncated: false,
        testResults,
      };
    }

    const execRes = await runSubprocess(runCommand, runArgs, {
      cwd: workDir,
      env: childEnv,
      stdin: input.stdin ?? '',
      timeoutMs: RUN_TIMEOUT_MS,
    });

    const stderrCombined = execRes.timedOut
      ? `${execRes.stderr ? `${execRes.stderr}\n` : ''}Execution timed out after ${
          RUN_TIMEOUT_MS / 1000
        }s.`
      : execRes.stderr;

    return {
      ok: !execRes.timedOut && execRes.exitCode === 0,
      phase: 'run',
      language: input.language,
      stdout: execRes.stdout,
      stderr: stderrCombined,
      compileOutput,
      exitCode: execRes.exitCode,
      timedOut: execRes.timedOut,
      durationMs: execRes.durationMs,
      truncated: execRes.truncated,
    };
  } finally {
    await fs.rm(workDir, { recursive: true, force: true }).catch(() => undefined);
  }
}
