import {
  evaluateTestCaseResult,
  type CompilerRunResult,
  type CompilerTestCase,
  type CompilerTestResult,
} from './compilerTypes';

const WORKER_TIMEOUT_MS = 2500;

function executeSingleJsInWorker(code: string, stdin: string): Promise<{
  stdout: string;
  stderr: string;
  exitCode: number;
  timedOut: boolean;
  durationMs: number;
}> {
  return new Promise((resolve) => {
    const start = performance.now();
    const workerSource = `
      self.onmessage = function(ev) {
        var payload = ev.data;
        var logs = [];
        var errs = [];
        function fmt(arg) {
          if (typeof arg === 'string') return arg;
          try { return JSON.stringify(arg); } catch (e) { return String(arg); }
        }
        var console = {
          log: function() { logs.push(Array.prototype.slice.call(arguments).map(fmt).join(' ')); },
          info: function() { logs.push(Array.prototype.slice.call(arguments).map(fmt).join(' ')); },
          warn: function() { errs.push(Array.prototype.slice.call(arguments).map(fmt).join(' ')); },
          error: function() { errs.push(Array.prototype.slice.call(arguments).map(fmt).join(' ')); }
        };
        try {
          var fn = new Function('stdin', 'console', payload.code);
          var ret = fn(payload.stdin, console);
          if (ret !== undefined && logs.length === 0) {
            logs.push(fmt(ret));
          }
          self.postMessage({
            stdout: logs.join('\\n'),
            stderr: errs.join('\\n'),
            exitCode: 0
          });
        } catch (err) {
          errs.push(err && err.stack ? String(err.stack) : String(err));
          self.postMessage({
            stdout: logs.join('\\n'),
            stderr: errs.join('\\n'),
            exitCode: 1
          });
        }
      };
    `;

    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    let finished = false;

    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    };

    const timer = window.setTimeout(() => {
      if (finished) return;
      finished = true;
      cleanup();
      resolve({
        stdout: '',
        stderr: `Execution timed out after ${WORKER_TIMEOUT_MS / 1000}s (possible infinite loop).`,
        exitCode: 124,
        timedOut: true,
        durationMs: Math.round(performance.now() - start),
      });
    }, WORKER_TIMEOUT_MS);

    worker.onmessage = (ev) => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      cleanup();
      const data = ev.data as { stdout: string; stderr: string; exitCode: number };
      resolve({
        stdout: data.stdout ?? '',
        stderr: data.stderr ?? '',
        exitCode: typeof data.exitCode === 'number' ? data.exitCode : 0,
        timedOut: false,
        durationMs: Math.round(performance.now() - start),
      });
    };

    worker.onerror = (ev) => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      cleanup();
      resolve({
        stdout: '',
        stderr: ev.message || 'JavaScript worker runtime error.',
        exitCode: 1,
        timedOut: false,
        durationMs: Math.round(performance.now() - start),
      });
    };

    worker.postMessage({ code, stdin });
  });
}

export async function runJavaScriptInSandbox(input: {
  code: string;
  stdin?: string;
  testCases?: CompilerTestCase[];
}): Promise<CompilerRunResult> {
  if (input.testCases && input.testCases.length > 0) {
    const testResults: CompilerTestResult[] = [];
    let totalDuration = 0;

    for (const tc of input.testCases) {
      const outcome = await executeSingleJsInWorker(input.code, tc.stdin);
      totalDuration += outcome.durationMs;
      testResults.push(evaluateTestCaseResult(tc, outcome));
    }

    const first = testResults[0];
    return {
      ok: testResults.every((r) => r.passed),
      phase: 'run',
      language: 'javascript',
      stdout: first?.actualOutput ?? '',
      stderr: first?.stderr ?? '',
      compileOutput: '',
      exitCode: first?.exitCode ?? 0,
      timedOut: testResults.some((r) => r.timedOut),
      durationMs: totalDuration,
      truncated: false,
      testResults,
    };
  }

  const outcome = await executeSingleJsInWorker(input.code, input.stdin ?? '');
  return {
    ok: !outcome.timedOut && outcome.exitCode === 0,
    phase: 'run',
    language: 'javascript',
    stdout: outcome.stdout,
    stderr: outcome.stderr,
    compileOutput: '',
    exitCode: outcome.exitCode,
    timedOut: outcome.timedOut,
    durationMs: outcome.durationMs,
    truncated: false,
  };
}
