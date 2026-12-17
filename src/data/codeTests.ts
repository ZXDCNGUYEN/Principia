/** Hidden tests for the code practice problems (kept apart so only the practice page loads them). */
import testsJson from './codeProblemTests.json';
import type { CodeTest } from './codeProblems';

export const CODE_TESTS: Record<string, CodeTest[]> = Object.fromEntries(
  (testsJson as Array<{ id: string; tests: CodeTest[] }>).map((p) => [p.id, p.tests])
);
