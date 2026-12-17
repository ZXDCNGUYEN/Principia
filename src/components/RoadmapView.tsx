/** Learning roadmaps: ordered lectures and coding problems with progress. */
import React, { useEffect, useState } from 'react';
import { Atom, BookOpen, CheckCircle2, Circle, Code2, Cpu, Map as MapIcon, Pi } from 'lucide-react';
import { CODE_PROBLEMS } from '../data/codeProblems';
import { findLecture } from '../data/lectures';
import type { LectureSubject } from '../data/lectures/types';
import { useLecturesDone } from '../data/lectures/progress';
import { useI18n } from '../i18n/core';
import { practiceApi } from '../practice/api';

type Tr = { vi: string; en: string; zh: string };
type Step = { lecture: string } | { problem: string };

interface Roadmap {
  id: string;
  subject: LectureSubject;
  title: Tr;
  desc: Tr;
  stages: Array<{ title: Tr; steps: Step[] }>;
}

const L = (id: string): Step => ({ lecture: id });
const P = (id: string): Step => ({ problem: id });

export const ROADMAPS: Roadmap[] = [
  {
    id: 'cs',
    subject: 'cs',
    title: { vi: 'Tin học: từ cơ bản đến thi học sinh giỏi', en: 'Programming: from basics to olympiad', zh: '信息学：从入门到竞赛' },
    desc: {
      vi: 'Học bài giảng rồi giải ngay bài code tương ứng. Đi hết lộ trình là đủ nền cho kỳ thi HSG tỉnh và VOI vòng đầu.',
      en: 'Read a lecture, then solve its coding problems right away. The full path covers the basics for regional olympiads.',
      zh: '先学课程，再马上做对应的编程题。走完全程即可打好竞赛基础。',
    },
    stages: [
      { title: { vi: '1. Làm quen', en: '1. Getting started', zh: '1. 入门' }, steps: [L('complexity'), L('stl'), P('a-plus-b')] },
      { title: { vi: '2. Sắp xếp & mảng cộng dồn', en: '2. Sorting & prefix sums', zh: '2. 排序与前缀和' }, steps: [L('sorting'), L('prefix-sum'), P('range-sum'), P('max-subarray')] },
      { title: { vi: '3. Hai con trỏ & chặt nhị phân', en: '3. Two pointers & binary search', zh: '3. 双指针与二分' }, steps: [L('two-pointers'), P('pair-sum'), L('binary-search'), P('count-le')] },
      { title: { vi: '4. Số học', en: '4. Number theory', zh: '4. 数论' }, steps: [L('sieve'), P('count-primes'), P('gcd-lcm'), P('pow-mod')] },
      { title: { vi: '5. Quay lui & tham lam', en: '5. Backtracking & greedy', zh: '5. 回溯与贪心' }, steps: [L('backtracking'), P('permutations'), P('n-queens'), L('greedy'), P('activity-selection'), P('brackets')] },
      { title: { vi: '6. Quy hoạch động', en: '6. Dynamic programming', zh: '6. 动态规划' }, steps: [L('dp'), P('coin-change'), P('lis'), P('knapsack'), P('lcs')] },
      { title: { vi: '7. Cây & đồ thị', en: '7. Trees & graphs', zh: '7. 树与图' }, steps: [L('trees'), P('tree-diameter'), L('graph'), P('components'), P('grid-bfs'), P('shortest-path')] },
      { title: { vi: '8. Hình học tính toán', en: '8. Computational geometry', zh: '8. 计算几何' }, steps: [L('convex-hull'), P('convex-hull')] },
    ],
  },
  {
    id: 'math',
    subject: 'math',
    title: { vi: 'Toán THPT chuyên', en: 'High-school olympiad math', zh: '高中竞赛数学' },
    desc: {
      vi: 'Đại số, số học, hình học rồi giải tích. Mỗi bài có quiz cuối bài để tự kiểm tra.',
      en: 'Algebra, number theory, geometry, then analysis. Every lecture ends with a quiz.',
      zh: '代数、数论、几何，然后是分析。每节课后都有测验。',
    },
    stages: [
      { title: { vi: '1. Đại số', en: '1. Algebra', zh: '1. 代数' }, steps: [L('inequalities'), L('vieta-polynomials')] },
      { title: { vi: '2. Số học & tổ hợp', en: '2. Number theory & combinatorics', zh: '2. 数论与组合' }, steps: [L('number-theory'), P('gcd-lcm'), L('combinatorics')] },
      { title: { vi: '3. Hình học', en: '3. Geometry', zh: '3. 几何' }, steps: [L('triangle-theorems'), L('circle-theorems'), L('vectors-analytic')] },
      { title: { vi: '4. Giải tích', en: '4. Analysis', zh: '4. 分析' }, steps: [L('limits-derivatives'), L('mean-value'), L('integrals')] },
    ],
  },
  {
    id: 'physics',
    subject: 'physics',
    title: { vi: 'Vật lý: cổ điển đến lượng tử', en: 'Physics: classical to quantum', zh: '物理：从经典到量子' },
    desc: {
      vi: 'Cơ học, nhiệt, điện từ, rồi cơ học giải tích, tương đối và lượng tử.',
      en: 'Mechanics, heat and electromagnetism, then analytical mechanics, relativity and quantum physics.',
      zh: '力学、热学、电磁学，然后是分析力学、相对论和量子物理。',
    },
    stages: [
      { title: { vi: '1. Cơ học', en: '1. Mechanics', zh: '1. 力学' }, steps: [L('newton-mechanics'), L('energy-momentum'), L('oscillations-waves')] },
      { title: { vi: '2. Điện từ & nhiệt', en: '2. Electromagnetism & heat', zh: '2. 电磁与热' }, steps: [L('electromagnetism'), L('thermodynamics')] },
      { title: { vi: '3. Vật lý lý thuyết', en: '3. Theoretical physics', zh: '3. 理论物理' }, steps: [L('lagrangian'), L('relativity')] },
      { title: { vi: '4. Lượng tử', en: '4. Quantum', zh: '4. 量子' }, steps: [L('quantum-foundations'), L('schrodinger')] },
    ],
  },
];

const ICON: Record<LectureSubject, React.ComponentType<{ className?: string }>> = { cs: Cpu, math: Pi, physics: Atom };
const SOLVED_KEY = 'principia_practice_solved_v1';

function readSolved(): Record<string, true> {
  try {
    return JSON.parse(localStorage.getItem(SOLVED_KEY) || '{}');
  } catch {
    return {};
  }
}

const T = {
  vi: { title: 'Lộ trình học', sub: 'Đi theo thứ tự từng chặng: đọc bài giảng, làm quiz, rồi giải bài code. Tiến độ tự cập nhật.', lecture: 'Bài giảng', problem: 'Bài code', done: '{d}/{n} bước', quiz: 'Quiz {b}/{t}' },
  en: { title: 'Learning roadmaps', sub: 'Go stage by stage: read the lecture, take the quiz, then solve the coding problems. Progress updates by itself.', lecture: 'Lecture', problem: 'Problem', done: '{d}/{n} steps', quiz: 'Quiz {b}/{t}' },
  zh: { title: '学习路线', sub: '按阶段学习：先看课程、做测验，再做编程题。进度自动更新。', lecture: '课程', problem: '编程题', done: '{d}/{n} 步', quiz: '测验 {b}/{t}' },
};

export const RoadmapView: React.FC<{
  onOpenLecture: (subject: LectureSubject, id: string) => void;
  onOpenPractice: (problemId: string) => void;
}> = ({ onOpenLecture, onOpenPractice }) => {
  const { lang } = useI18n();
  const k = lang === 'vi' ? 'vi' : lang === 'zh' ? 'zh' : 'en';
  const t = T[k];
  const { done, quiz } = useLecturesDone();
  const [solved, setSolved] = useState<Record<string, true>>(readSolved);
  const [active, setActive] = useState(ROADMAPS[0].id);
  useEffect(() => {
    practiceApi
      .stats()
      .then((r) => {
        if (!r.mySolved.length) return;
        const next = { ...readSolved() };
        for (const id of r.mySolved) next[id] = true;
        localStorage.setItem(SOLVED_KEY, JSON.stringify(next));
        setSolved(next);
      })
      .catch(() => undefined);
  }, []);
  useEffect(() => {
    const onStorage = () => setSolved(readSolved());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const isDone = (s: Step) => ('lecture' in s ? done.has(s.lecture) : !!solved[s.problem]);
  const map = ROADMAPS.find((r) => r.id === active) ?? ROADMAPS[0];
  const total = (r: Roadmap) => r.stages.reduce((n, st) => n + st.steps.length, 0);
  const finished = (r: Roadmap) => r.stages.reduce((n, st) => n + st.steps.filter(isDone).length, 0);

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 font-display text-3xl font-semibold tracking-tight text-slate-950">
          <MapIcon className="h-7 w-7 text-blue-600" aria-hidden="true" />
          {t.title}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">{t.sub}</p>
      </div>

      <div role="tablist" className="mb-6 grid gap-3 md:grid-cols-3">
        {ROADMAPS.map((r) => {
          const Icon = ICON[r.subject];
          const pct = Math.round((finished(r) / total(r)) * 100);
          return (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={active === r.id}
              onClick={() => setActive(r.id)}
              className={`rounded-2xl border p-4 text-left transition ${active === r.id ? 'border-blue-400 bg-blue-50 ring-1 ring-blue-300' : 'border-slate-200 bg-white hover:border-slate-300'}`}
            >
              <span className="flex items-center gap-2 font-semibold text-slate-950">
                <Icon className="h-4 w-4 text-blue-600" aria-hidden="true" />
                {r.title[k]}
              </span>
              <span className="mt-2 flex justify-between text-xs text-slate-600">
                <span>{t.done.replace('{d}', String(finished(r))).replace('{n}', String(total(r)))}</span>
                <span className="font-mono">{pct}%</span>
              </span>
              <span className="mt-1 block h-1.5 rounded-full bg-slate-200">
                <span className="block h-1.5 rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
              </span>
            </button>
          );
        })}
      </div>

      <p className="mb-5 text-sm text-slate-600">{map.desc[k]}</p>

      <ol className="relative space-y-5 border-l-2 border-slate-200 pl-6">
        {map.stages.map((st, i) => {
          const stageDone = st.steps.every(isDone);
          return (
            <li key={i} className="relative">
              <span
                className={`absolute -left-[33px] top-1 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-[var(--page-bg,#f8fafc)] ${stageDone ? 'bg-emerald-500' : 'bg-slate-300'}`}
                aria-hidden="true"
              />
              <h2 className="text-base font-semibold text-slate-950">{st.title[k]}</h2>
              <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {st.steps.map((step, j) => {
                  const ok = isDone(step);
                  if ('lecture' in step) {
                    const lec = findLecture(step.lecture);
                    if (!lec) return null;
                    const q = quiz[step.lecture];
                    return (
                      <button
                        key={j}
                        type="button"
                        onClick={() => onOpenLecture(lec.subject, lec.id)}
                        className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition hover:shadow-sm ${ok ? 'border-emerald-200 bg-emerald-50/60' : 'border-slate-200 bg-white'}`}
                      >
                        {ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />}
                        <span className="min-w-0">
                          <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            <BookOpen className="h-3 w-3" aria-hidden="true" />
                            {t.lecture}
                            {q && <span className="ml-1 normal-case tracking-normal text-emerald-700">· {t.quiz.replace('{b}', String(q.best)).replace('{t}', String(q.total))}</span>}
                          </span>
                          <span className="block font-medium text-slate-900">{k === 'vi' ? lec.title.vi : lec.title.en}</span>
                        </span>
                      </button>
                    );
                  }
                  const prob = CODE_PROBLEMS.find((p) => p.id === step.problem);
                  if (!prob) return null;
                  return (
                    <button
                      key={j}
                      type="button"
                      onClick={() => onOpenPractice(prob.id)}
                      className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition hover:shadow-sm ${ok ? 'border-emerald-200 bg-emerald-50/60' : 'border-slate-200 bg-white'}`}
                    >
                      {ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />}
                      <span className="min-w-0">
                        <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          <Code2 className="h-3 w-3" aria-hidden="true" />
                          {t.problem}
                        </span>
                        <span className="block font-medium text-slate-900">{prob.title[k === 'vi' ? 'vi' : 'en']}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default RoadmapView;
