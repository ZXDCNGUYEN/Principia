import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyChatUpdate,
  applyTutorUpdate,
  buildChatSystemInstruction,
  buildSocraticSystemInstruction,
  computeStudyStats,
  extractBase64FromDataUrl,
  filterSessions,
  formatMathTokens,
  formatSessionMarkdown,
  GEMINI_FLASH_MODEL,
  hasMathNotation,
  normalizeChatMath,
  parseGeneratedProblemResponse,
  parseTutorJsonResponse,
  splitMarkdownSegments,
  upsertSessionInHistory,
  type ProblemSession,
  type TutorStep,
} from './socraticEngine';

test('GEMINI_FLASH_MODEL uses latest Flash model alias', () => {
  assert.equal(GEMINI_FLASH_MODEL, 'gemini-3.8-flash');
});

test('buildSocraticSystemInstruction enforces no immediate final answer except on reveal_solution', () => {
  const startPrompt = buildSocraticSystemInstruction('calculus', 'socratic', 'start');
  assert.match(startPrompt, /NEVER reveal the final answer/i);
  assert.match(startPrompt, /Present ONLY Step 1/i);

  const revealPrompt = buildSocraticSystemInstruction(
    'physics',
    'scaffolding',
    'reveal_solution',
    'very_hard'
  );
  assert.match(revealPrompt, /complete worked derivation/i);
  assert.match(revealPrompt, /isFinalSolved to true/i);
  assert.match(revealPrompt, /Very Hard/i);

  const itPrompt = buildSocraticSystemInstruction('it', 'socratic', 'start');
  assert.match(itPrompt, /Big-O|algorithms|networking/i);
  assert.match(itPrompt, /NEVER reveal the final answer/i);
});

test('parseTutorJsonResponse handles fenced JSON and clamps out-of-range indices', () => {
  const raw = `\`\`\`json
  {
    "subject": "PHYSICS",
    "topicTitle": "Inclined Plane Acceleration",
    "corePrinciple": "Newton's Second Law",
    "formulaLatex": "\\\\sum F = ma",
    "steps": [
      { "title": "Resolve gravity into components", "concept": "Vector decomposition" },
      { "title": "Compute normal force and friction", "concept": "Friction model" },
      { "title": "Solve for acceleration", "concept": "Net force equation" }
    ],
    "activeStepIndex": 99,
    "completedStepIndices": [0, -1, 10],
    "assessment": "on_track",
    "tutorMessage": "Good start! Look at the angle $\\\\theta$.",
    "guidingQuestion": "What is the parallel component of weight?",
    "isFinalSolved": false
  }
  \`\`\``;

  const parsed = parseTutorJsonResponse(raw);
  assert.equal(parsed.subject, 'physics');
  assert.equal(parsed.activeStepIndex, 2);
  assert.deepEqual(parsed.completedStepIndices, [0]);
  assert.equal(parsed.steps.length, 3);
  assert.equal(parsed.assessment, 'on_track');
});

test('applyTutorUpdate transitions step statuses monotonically without losing completed steps', () => {
  const initialSteps: TutorStep[] = [
    { id: 'step-1', title: 'Setup equation', concept: 'Constraint', status: 'completed' },
    { id: 'step-2', title: 'Differentiate', concept: 'Derivative', status: 'active' },
    { id: 'step-3', title: 'Check extrema', concept: 'Second derivative', status: 'locked' },
  ];

  const updated = applyTutorUpdate(initialSteps, {
    subject: 'calculus',
    topicTitle: 'Optimization',
    corePrinciple: 'First Derivative Test',
    formulaLatex: "f'(x) = 0",
    steps: [
      { title: 'Setup equation', concept: 'Constraint' },
      { title: 'Differentiate', concept: 'Derivative' },
      { title: 'Check extrema', concept: 'Second derivative' },
    ],
    activeStepIndex: 2,
    completedStepIndices: [1],
    assessment: 'on_track',
    tutorMessage: 'Nice derivative!',
    guidingQuestion: 'Where does it equal zero?',
    isFinalSolved: false,
  });

  assert.equal(updated.activeStepIndex, 2);
  assert.deepEqual(
    updated.steps.map((s) => s.status),
    ['completed', 'completed', 'active']
  );
});

test('formatMathTokens splits block math, inline math, bold, and plain text cleanly', () => {
  const tokens = formatMathTokens(
    'Use **Power Rule**: $\\frac{d}{dx}x^n = nx^{n-1}$ and check $$\\int_0^1 x\\,dx$$.'
  );
  assert.deepEqual(tokens, [
    { type: 'text', content: 'Use ' },
    { type: 'bold', content: 'Power Rule' },
    { type: 'text', content: ': ' },
    { type: 'inline-math', content: '\\frac{d}{dx}x^n = nx^{n-1}' },
    { type: 'text', content: ' and check ' },
    { type: 'block-math', content: '\\int_0^1 x\\,dx' },
    { type: 'text', content: '.' },
  ]);
});

test('extractBase64FromDataUrl parses valid image data URLs and rejects invalid ones', () => {
  assert.deepEqual(
    extractBase64FromDataUrl('data:image/png;base64,iVBORw0KGgo='),
    { mimeType: 'image/png', data: 'iVBORw0KGgo=' }
  );
  assert.equal(extractBase64FromDataUrl('https://example.com/a.png'), null);
});

test('upsertSessionInHistory orders by newest updatedAt and deduplicates by id', () => {
  const base: ProblemSession = {
    id: 's1',
    title: 'Problem 1',
    subject: 'calculus',
    problemText: 'Find d/dx x^2',
    hintStyle: 'socratic',
    steps: [],
    activeStepIndex: 0,
    corePrinciple: 'Power Rule',
    formulaLatex: '',
    messages: [],
    scratchpad: '',
    isFinalSolved: false,
    updatedAt: '2026-12-13T00:00:00.000Z',
  };
  const s2: ProblemSession = {
    ...base,
    id: 's2',
    title: 'Problem 2',
    updatedAt: '2026-12-13T01:00:00.000Z',
  };
  const s1Updated: ProblemSession = {
    ...base,
    title: 'Problem 1 Revised',
    updatedAt: '2026-12-13T02:00:00.000Z',
  };

  const result = upsertSessionInHistory([s2, base], s1Updated);
  assert.equal(result.length, 2);
  assert.equal(result[0].id, 's1');
  assert.equal(result[0].title, 'Problem 1 Revised');
});

test('parseGeneratedProblemResponse parses fenced JSON and validates required statement', () => {
  const generated = parseGeneratedProblemResponse(`\`\`\`json
  {
    "subject": "chemistry",
    "title": "Weak Acid Buffer Equilibrium",
    "level": "AP Chemistry · Equilibrium",
    "previewFormula": "pH = pK_a + \\\\log(\\\\frac{[A^-]}{[HA]})",
    "problemText": "Calculate the pH of a buffer containing $0.20\\\\text{ M}$ acetic acid and $0.15\\\\text{ M}$ sodium acetate."
  }
  \`\`\``);
  assert.equal(generated.subject, 'chemistry');
  assert.equal(generated.title, 'Weak Acid Buffer Equilibrium');
  assert.match(generated.problemText, /buffer/);
});

test('hasMathNotation detects delimited LaTeX expressions cleanly', () => {
  assert.equal(hasMathNotation('Find $\\int_0^1 x^2 dx$'), true);
  assert.equal(hasMathNotation('Solve $$F = ma$$'), true);
  assert.equal(hasMathNotation('Plain English sentence with $5 price'), false);
});

test('formatSessionMarkdown exports title, principle, roadmap, and dialogue cleanly', () => {
  const session: ProblemSession = {
    id: 's1',
    title: 'Chain Rule Derivative',
    subject: 'calculus',
    problemText: 'Differentiate $f(x) = \\sin(x^2)$.',
    hintStyle: 'socratic',
    steps: [
      { id: 'step-1', title: 'Identify outer and inner functions', concept: 'Composition', status: 'completed' },
      { id: 'step-2', title: 'Apply Chain Rule', concept: 'Derivative', status: 'active' },
    ],
    activeStepIndex: 1,
    corePrinciple: 'Chain Rule',
    formulaLatex: '\\frac{d}{dx}f(g(x)) = f\'(g(x))g\'(x)',
    messages: [
      {
        id: 'm1',
        role: 'tutor',
        content: 'Identify the outer function first.',
        guidingQuestion: 'What is $f(u)$?',
        timestamp: '2026-12-13T00:00:00.000Z',
      },
    ],
    scratchpad: 'u = x^2',
    isFinalSolved: false,
    updatedAt: '2026-12-13T00:00:00.000Z',
  };

  const md = formatSessionMarkdown(session);
  assert.match(md, /^# Chain Rule Derivative/m);
  assert.match(md, /1\. \[x\] \*\*Identify outer and inner functions\*\*/);
  assert.match(md, /2\. \[ \] \*\*Apply Chain Rule\*\*/);
  assert.match(md, /u = x\^2/);
});

test('filterSessions and computeStudyStats accurately filter and aggregate progress', () => {
  const sessions: ProblemSession[] = [
    {
      id: 'a',
      title: 'Conical Tank',
      subject: 'calculus',
      problemText: 'Related rates',
      hintStyle: 'socratic',
      steps: [
        { id: '1', title: 'S1', concept: 'C1', status: 'completed' },
        { id: '2', title: 'S2', concept: 'C2', status: 'completed' },
      ],
      activeStepIndex: 1,
      corePrinciple: 'Chain Rule',
      formulaLatex: '',
      messages: [],
      scratchpad: '',
      isFinalSolved: true,
      updatedAt: '2026-12-13T01:00:00.000Z',
    },
    {
      id: 'b',
      title: 'Ideal Gas Law',
      subject: 'chemistry',
      problemText: 'PV = nRT',
      hintStyle: 'scaffolding',
      steps: [
        { id: '1', title: 'S1', concept: 'C1', status: 'completed' },
        { id: '2', title: 'S2', concept: 'C2', status: 'active' },
      ],
      activeStepIndex: 1,
      corePrinciple: 'Ideal Gas',
      formulaLatex: '',
      messages: [],
      scratchpad: '',
      isFinalSolved: false,
      updatedAt: '2026-12-13T00:00:00.000Z',
    },
  ];

  assert.equal(filterSessions(sessions, 'tank', 'all').length, 1);
  assert.equal(filterSessions(sessions, '', 'chemistry').length, 1);
  assert.deepEqual(computeStudyStats(sessions), {
    totalSessions: 2,
    solvedSessions: 1,
    completedSteps: 3,
  });
});

test('splitMarkdownSegments and formatMathTokens parse fenced code blocks and inline code cleanly', () => {
  const input =
    'Trace `binarySearch(arr, target)` below:\n```python\ndef binary_search(arr, x):\n  return 0\n```\nTime complexity is $O(\\log n)$.';
  const segments = splitMarkdownSegments(input);
  assert.equal(segments.length, 3);
  assert.equal(segments[0].type, 'prose');
  assert.deepEqual(segments[1], {
    type: 'code-block',
    language: 'python',
    content: 'def binary_search(arr, x):\n  return 0',
  });
  assert.equal(segments[2].type, 'prose');

  const proseTokens = formatMathTokens(segments[0].content);
  assert.deepEqual(proseTokens, [
    { type: 'text', content: 'Trace ' },
    { type: 'inline-code', content: 'binarySearch(arr, target)' },
    { type: 'text', content: ' below:' },
  ]);
});



const chatJson = (o: Record<string, unknown>) =>
  JSON.stringify({ subject: 'physics', topicTitle: 'T', tutorMessage: 'Hi', steps: [], activeStepIndex: 0, completedStepIndices: [], assessment: 'neutral', isFinalSolved: false, ...o });

test('chat replies may have no steps, and theory questions never count as solved', () => {
  const p = parseTutorJsonResponse(chatJson({ isFinalSolved: true }), { chat: true });
  assert.deepEqual(p.steps, []);
  assert.equal(p.isFinalSolved, false);
  assert.throws(() => parseTutorJsonResponse(chatJson({ tutorMessage: ' ' }), { chat: true }), /empty/);
  assert.deepEqual(applyChatUpdate([], p), { steps: [], activeStepIndex: 0 });
});

test('applyChatUpdate keeps the roadmap on side questions and appends a new problem', () => {
  const two = parseTutorJsonResponse(chatJson({ steps: [{ title: 'A', concept: 'a' }, { title: 'B', concept: 'b' }], activeStepIndex: 1, completedStepIndices: [0] }), { chat: true });
  const first = applyChatUpdate([], two);
  assert.deepEqual(first.steps.map((s) => s.status), ['completed', 'active']);
  const side = applyChatUpdate(first.steps, parseTutorJsonResponse(chatJson({}), { chat: true }));
  assert.equal(side.steps, first.steps);
  assert.equal(side.activeStepIndex, 1);
  const next = applyChatUpdate(first.steps, parseTutorJsonResponse(chatJson({ newProblem: true, steps: [{ title: 'C', concept: 'c' }, { title: 'D', concept: 'd' }] }), { chat: true }));
  assert.deepEqual(next.steps.map((s) => [s.title, s.status]), [['A', 'completed'], ['C', 'active'], ['D', 'locked']]);
  assert.equal(next.activeStepIndex, 1);
});

test('chat prompt guides by default and solves when asked', () => {
  assert.match(buildChatSystemInstruction('guide', 'start'), /guide, do not solve/);
  assert.match(buildChatSystemInstruction('answer', 'start'), /complete, correct, clearly explained worked solution/);
  assert.match(buildChatSystemInstruction('guide', 'reveal_solution'), /complete, correct, clearly explained worked solution/);
  assert.match(buildChatSystemInstruction('guide', 'start', 'socratic', 'standard', 'vi'), /Vietnamese/);
});

test('normalizeChatMath rewrites other LaTeX delimiters but not code', () => {
  assert.equal(normalizeChatMath('a \\(x^2\\) b \\[y\n= 1\\]'), 'a $x^2$ b $$y = 1$$');
  assert.equal(normalizeChatMath('$$\nx\n$$'), '$$x$$');
  assert.equal(normalizeChatMath('```\n\\(x\\)\n```'), '```\n\\(x\\)\n```');
});
