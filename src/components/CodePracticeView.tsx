import { CodeEditor, RunBox } from './CodeEditor';
import { AdminProblems } from './AdminExtras';
import { PracticeInsights } from './Insights';
import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Circle, Copy, ListChecks, Lightbulb, Loader2, Send, Trash2, Trophy, Users, X, XCircle } from 'lucide-react';
import { CODE_PROBLEMS, type CodeDifficulty, type CodeProblem } from '../data/codeProblems';
import samplesJson from '../data/codeProblemSamples.json';
import { useAuth } from '../auth/AuthContext';
import { useToast } from './Toasts';
import { PracticeApiError, practiceApi, PROBLEM_POINTS } from '../practice/api';
import { useI18n } from '../i18n/core';
import { LANGUAGE_SPECS, type CompilerLanguage } from '../utils/compilerTypes';
import { MathText } from './MathText';
import { CF_TIERS, rankOf, rankTitle } from '../community/shared';
import { apiRequest } from '../auth/api';

/** Rank bands for the rating filter: every Codeforces tier a problem rating can fall in (800–3500). */
const BANDS = CF_TIERS.filter((t) => !t.special).map((t, i, arr) => ({ min: t.min, max: i ? arr[i - 1].min : 99999, tier: t }));

const CODE_KEY = (id: string) => `principia_practice_code_${id}_v1`;
const SOLVED_KEY = 'principia_practice_solved_v1';
const LANG_KEY = 'principia_practice_lang_v1';

type Verdict = 'AC' | 'WA' | 'TLE' | 'RE' | 'CE';

interface JudgeOutcome {
  verdict: Verdict;
  language: CompilerLanguage;
  passed: number;
  total: number;
  compileLog: string;
  rows: Array<{ verdict: Verdict; note?: string; durationMs: number; isSample: boolean; expected: string; got: string; stderr: string }>;
  score?: number;
  subtasks?: Array<{ points: number; got?: number; ok: boolean; tests: number }>;
}

const DIFF_CLS: Record<CodeDifficulty, string> = {
  easy: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  medium: 'bg-amber-50 text-amber-800 ring-amber-200',
  hard: 'bg-red-50 text-red-800 ring-red-200',
};

const VERDICT_CLS: Record<Verdict, string> = {
  AC: 'text-emerald-700',
  WA: 'text-red-700',
  TLE: 'text-amber-700',
  RE: 'text-orange-700',
  CE: 'text-red-700',
};

function readSolved(): Record<string, true> {
  try {
    return JSON.parse(localStorage.getItem(SOLVED_KEY) || '{}');
  } catch {
    return {};
  }
}

const SAMPLES = samplesJson as Record<string, { stdin: string; expectedOutput: string }>;

const PX = {
  vi: {
    points: '+{n} điểm',
    gained: 'Chính xác! +{n} điểm vào bảng xếp hạng',
    loginToRank: 'Đăng nhập để lưu bài nộp và lên bảng xếp hạng.',
    solvedBy: '{n} người giải',
    acRate: 'Tỉ lệ AC {n}%',
    submissions: 'Bài nộp',
    leaderboard: 'Bảng xếp hạng',
    hiddenTest: 'test ẩn',
    editorial: 'Lời giải tham khảo',
    showEditorial: 'Xem lời giải',
    editorialWarn: 'Bạn chưa giải bài này. Thử tự làm thêm chút nữa nhé, xem lời giải sớm sẽ học được ít hơn.',
    search: 'Tìm bài theo tên hoặc thẻ…',
    custom: 'Bài do admin thêm',
    count: '{n} bài',
    topic: 'Chủ đề',
    allTopics: 'Mọi chủ đề',
    allRanks: 'Mọi mức rating',
    forMe: 'Hợp với rating của tôi',
    sortDefault: 'Thứ tự mặc định',
    sortAsc: 'Rating tăng dần',
    sortDesc: 'Rating giảm dần',
    fitFor: 'Hợp với hạng',
    ratingHint: 'Rating bài cho biết độ khó, giống Codeforces: người có rating gần bằng rating bài sẽ giải được khoảng một nửa số bài ở mức đó.',
    more: 'Xem thêm {n} bài',
    rate_limited: 'Bạn nộp hơi nhanh, đợi vài giây rồi nộp lại nhé.',
    judge_busy: 'Máy chấm đang bận, thử lại sau ít giây.',
  },
  en: {
    points: '+{n} pts',
    gained: 'Accepted! +{n} leaderboard points',
    loginToRank: 'Sign in to save submissions and join the leaderboard.',
    solvedBy: '{n} solved',
    acRate: 'AC rate {n}%',
    submissions: 'Submissions',
    leaderboard: 'Leaderboard',
    hiddenTest: 'hidden test',
    editorial: 'Editorial',
    showEditorial: 'Show editorial',
    editorialWarn: 'You have not solved this yet. Try a bit longer first: you learn more that way.',
    search: 'Search by name or tag…',
    topic: 'Topic',
    allTopics: 'All topics',
    allRanks: 'Any rating',
    forMe: 'Matches my rating',
    sortDefault: 'Default order',
    sortAsc: 'Rating ascending',
    sortDesc: 'Rating descending',
    fitFor: 'Suits rank',
    ratingHint: 'A problem rating shows its difficulty, like on Codeforces: someone rated close to it solves about half of the problems at that level.',
    more: 'Show {n} more',
    custom: 'Added by an admin',
    count: '{n} problems',
    rate_limited: 'You are submitting too fast. Wait a few seconds.',
    judge_busy: 'The judge is busy. Try again in a few seconds.',
  },
  zh: {
    points: '+{n} 分',
    gained: '通过！排行榜 +{n} 分',
    loginToRank: '登录后可保存提交并进入排行榜。',
    solvedBy: '{n} 人解出',
    acRate: '通过率 {n}%',
    submissions: '提交记录',
    leaderboard: '排行榜',
    hiddenTest: '隐藏测试',
    editorial: '题解',
    showEditorial: '查看题解',
    editorialWarn: '你还没有解出这道题。再试一试吧，过早看题解收获会更少。',
    search: '按名称或标签搜索…',
    topic: '主题',
    allTopics: '全部主题',
    allRanks: '全部难度',
    forMe: '适合我的等级分',
    sortDefault: '默认顺序',
    sortAsc: '难度升序',
    sortDesc: '难度降序',
    fitFor: '适合段位',
    ratingHint: '题目难度分与 Codeforces 相同：等级分接近难度分的人大约能解出一半该难度的题目。',
    more: '再显示 {n} 题',
    custom: '管理员添加',
    count: '{n} 题',
    rate_limited: '提交太快了，请稍等几秒。',
    judge_busy: '评测机繁忙，请稍后再试。',
  },
};

async function judge(problem: CodeProblem, language: CompilerLanguage, code: string): Promise<JudgeOutcome & { gained: number }> {
  const res = await practiceApi.submit(problem.id, language, code);
  return { verdict: res.verdict, language, passed: res.passed, total: res.total, compileLog: res.compileLog, rows: res.rows, gained: res.gained, score: res.score, subtasks: res.subtasks };
}

const CopyButton: React.FC<{ text: string }> = ({ text }) => {
  const { t } = useI18n();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          window.setTimeout(() => setDone(false), 1200);
        });
      }}
      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
    >
      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      {done ? t('common.copied') : t('common.copy')}
    </button>
  );
};

export const CodePracticeView: React.FC<{
  onOpenLecture: (lectureId: string) => void;
  onAskTutor: (prompt: string) => void;
  initialProblemId?: string | null;
  onOpenSubmissions?: (problemId?: string) => void;
  onOpenLeaderboard?: () => void;
}> = ({ onOpenLecture, onAskTutor, initialProblemId, onOpenSubmissions, onOpenLeaderboard }) => {
  const { t, lang } = useI18n();
  const auth = useAuth();
  const toast = useToast();
  const P = PX[lang === 'vi' ? 'vi' : lang === 'zh' ? 'zh' : 'en'];
  const [stats, setStats] = useState<Record<string, { solvedBy: number; submissions: number; accepted: number }>>({});
  const L = lang === 'vi' ? 'vi' : 'en';
  const [filter, setFilter] = useState<CodeDifficulty | 'all'>('all');
  const [proposing, setProposing] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(initialProblemId || CODE_PROBLEMS[0].id);
  const [solved, setSolved] = useState<Record<string, true>>(readSolved);
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('all');
  const [band, setBand] = useState('all');
  const [sort, setSort] = useState<'default' | 'asc' | 'desc'>('default');
  const [myRating, setMyRating] = useState<number | null>(null);
  useEffect(() => {
    if (!auth.user) return void setMyRating(null);
    apiRequest<{ rating: number | null }>(`/api/rating/${encodeURIComponent(auth.user.username)}`).then((r) => setMyRating(r.rating ?? 1500)).catch(() => undefined);
  }, [auth.user?.username]); // eslint-disable-line react-hooks/exhaustive-deps
  const [shown, setShown] = useState(80);
  const [custom, setCustom] = useState<Array<CodeProblem & { sample?: { stdin: string; expectedOutput: string } }>>([]);
  useEffect(() => {
    fetch('/api/practice/custom-problems')
      .then((r) => (r.ok ? r.json() : { problems: [] }))
      .then((d: { problems?: typeof custom }) => setCustom(Array.isArray(d.problems) ? d.problems : []))
      .catch(() => undefined);
  }, []);
  const allProblems = useMemo<CodeProblem[]>(() => [...CODE_PROBLEMS, ...custom], [custom]);
  const customSamples = useMemo(() => Object.fromEntries(custom.filter((c) => c.sample).map((c) => [c.id, c.sample!])), [custom]);
  const [code, setCode] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [language, setLanguage] = useState<CompilerLanguage>(() => (localStorage.getItem(LANG_KEY) as CompilerLanguage) || 'cpp');
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<JudgeOutcome | null>(null);
  const [error, setError] = useState<string | null>(null);

  const problem = allProblems.find((p) => p.id === selectedId) ?? CODE_PROBLEMS[0];
  const sample = SAMPLES[problem.id] ?? customSamples[problem.id];
  const [showEditorial, setShowEditorial] = useState(false);
  useEffect(() => setShowEditorial(false), [problem.id]);

  useEffect(() => {
    let alive = true;
    practiceApi
      .stats()
      .then((r) => {
        if (!alive) return;
        setStats(r.problems);
        if (r.mySolved.length) {
          const next = { ...readSolved() };
          for (const id of r.mySolved) next[id] = true;
          localStorage.setItem(SOLVED_KEY, JSON.stringify(next));
          setSolved(next);
        }
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [auth.user?.id, outcome]);
  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    const b = BANDS.find((x) => String(x.min) === band);
    const me = myRating ?? 1500;
    const inBand = (r: number) => (band === 'all' ? true : band === 'me' ? r >= me - 200 && r <= me + 300 : !b || (r >= b.min && r < b.max));
    const out = allProblems.filter(
      (p) =>
        (filter === 'all' || p.difficulty === filter) &&
        (topic === 'all' || p.tags[0] === topic) &&
        inBand(p.rating ?? 0) &&
        (!q || p.title.vi.toLowerCase().includes(q) || (p.source ?? '').toLowerCase().includes(q) || p.title.en.toLowerCase().includes(q) || p.id.includes(q) || p.tags.some((tag) => tag.toLowerCase().includes(q)))
    );
    if (sort !== 'default') out.sort((x, y) => ((x.rating ?? 0) - (y.rating ?? 0)) * (sort === 'asc' ? 1 : -1));
    return out;
  }, [filter, search, topic, allProblems, band, sort, myRating]);
  const topics = useMemo(() => {
    const c = new Map<string, number>();
    for (const p of allProblems) if (p.tags[0]) c.set(p.tags[0], (c.get(p.tags[0]) ?? 0) + 1);
    return [...c.entries()].sort((a, b) => b[1] - a[1]);
  }, [allProblems]);
  useEffect(() => setShown(80), [filter, search, topic, band, sort]);

  useEffect(() => {
    if (initialProblemId) setSelectedId(initialProblemId);
  }, [initialProblemId]);

  useEffect(() => {
    setCode(localStorage.getItem(CODE_KEY(problem.id)) ?? problem.grader?.starter ?? '');
    if (problem.grader) setLanguage('cpp');
    setOutcome(null);
    setError(null);
  }, [problem.id]);

  const updateCode = (value: string) => {
    setCode(value);
    try {
      localStorage.setItem(CODE_KEY(problem.id), value);
    } catch {
      /* ignore */
    }
  };

  const submit = async () => {
    setDialogOpen(false);
    setBusy(true);
    setError(null);
    setOutcome(null);
    localStorage.setItem(LANG_KEY, language);
    try {
      const res = await judge(problem, language, code);
      setOutcome(res);
      if (res.gained > 0) toast.push(P.gained.replace('{n}', String(res.gained)), 'points');
      if (res.verdict === 'AC') {
        const next = { ...readSolved(), [problem.id]: true as const };
        localStorage.setItem(SOLVED_KEY, JSON.stringify(next));
        setSolved(next);
      }
    } catch (err) {
      setError(
        err instanceof PracticeApiError && (err.code === 'rate_limited' || err.code === 'judge_busy')
          ? P[err.code]
          : err instanceof Error
            ? err.message
            : String(err)
      );
    } finally {
      setBusy(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = code.slice(0, start) + '    ' + code.slice(end);
      updateCode(next);
      requestAnimationFrame(() => el.setSelectionRange(start + 4, start + 4));
    }
  };

  const tutorPrompt = `${t('practice.tutorPrompt')}\n\n**${problem.title[L]}**\n\n${problem.statement[L]}\n\n${t('practice.input')}: ${problem.input[L]}\n${t('practice.output')}: ${problem.output[L]}${
    code.trim() ? `\n\n\`\`\`\n${code.trim()}\n\`\`\`` : ''
  }`;

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950">{t('practice.title')}</h1>
          <p className="mt-1 text-sm text-slate-600">{t('practice.subtitle')}</p>
        </div>
        <button type="button" onClick={() => (auth.user ? setProposing((v) => !v) : auth.openAuth('login'))}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-blue-300">
          {proposing ? (L === 'vi' ? '← Quay lại danh sách bài' : '← Back') : (L === 'vi' ? '✍️ Gửi đề của bạn' : '✍️ Propose a problem')}
        </button>
      </div>

      {!proposing && <PracticeInsights vi={L === 'vi'} onOpen={(id) => { setSelectedId(id); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />}
      {proposing ? <AdminProblems vi={L === 'vi'} mode="propose" /> : (
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        {/* Problem list */}
        <aside className="space-y-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={P.search}
            aria-label={P.search}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              aria-label={P.topic}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 focus:border-blue-400 focus:outline-none"
            >
              <option value="all">{P.allTopics}</option>
              {topics.map(([k, n]) => (
                <option key={k} value={k}>
                  {k} ({n})
                </option>
              ))}
            </select>
            <p className="shrink-0 text-xs text-slate-500">{P.count.replace('{n}', String(list.length))}</p>
          </div>
          <div className="flex items-center gap-2">
            <select value={band} onChange={(e) => setBand(e.target.value)} aria-label={P.allRanks} className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 focus:border-blue-400 focus:outline-none">
              <option value="all">{P.allRanks}</option>
              {auth.user && <option value="me">{P.forMe} ({myRating ?? 1500})</option>}
              {BANDS.filter((x) => x.min <= 3500).map((x) => (
                <option key={x.min} value={String(x.min)}>
                  {x.min ? (x.max > 3500 ? `${x.min}+` : `${x.min}–${x.max - 1}`) : `< ${x.max}`} · {L === 'vi' ? x.tier.vi : x.tier.en}
                </option>
              ))}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label={P.sortDefault} className="w-32 shrink-0 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 focus:border-blue-400 focus:outline-none">
              <option value="default">{P.sortDefault}</option>
              <option value="asc">{P.sortAsc}</option>
              <option value="desc">{P.sortDesc}</option>
            </select>
          </div>
          <div role="radiogroup" aria-label={t('practice.filterAria')} className="flex flex-wrap gap-1.5">
            {(['all', 'easy', 'medium', 'hard'] as const).map((d) => (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={filter === d}
                onClick={() => setFilter(d)}
                className={`rounded-full border px-3 py-1 text-xs font-medium ${
                  filter === d ? 'border-blue-300 bg-blue-50 text-blue-800' : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                }`}
              >
                {t(`practice.${d}`)}
              </button>
            ))}
          </div>
          <ul className="max-h-[70vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white">
            {list.slice(0, shown).map((p, i) => {
              const active = p.id === problem.id;
              return (
                <li key={p.id} className={i ? 'border-t border-slate-100' : ''}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    aria-current={active ? 'true' : undefined}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left ${active ? 'bg-blue-50' : 'hover:bg-slate-50'}`}
                  >
                    {solved[p.id] ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-label={t('practice.solved')} />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-900">{p.title[L]}</span>
                      {p.source && <span className="block truncate text-[11px] font-semibold text-amber-700">🏅 {p.source}</span>}
                      <span className="block truncate font-mono text-[11px] text-slate-500">
                        {P.points.replace('{n}', String(PROBLEM_POINTS[p.difficulty]))}
                        {stats[p.id]?.solvedBy ? ` · ${P.solvedBy.replace('{n}', String(stats[p.id].solvedBy))}` : ''} · {p.tags.join(' · ')}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      {p.rating ? <span className={`font-mono text-xs font-bold ${rankOf(p.rating).text}`} title={rankTitle(p.rating, L === 'vi')}>{p.rating}</span> : null}
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${DIFF_CLS[p.difficulty]}`}>{t(`practice.${p.difficulty}`)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
            {list.length > shown && (
              <li className="border-t border-slate-100">
                <button type="button" onClick={() => setShown((x) => x + 120)} className="w-full px-4 py-3 text-center text-sm font-semibold text-blue-700 hover:bg-blue-50">
                  {P.more.replace('{n}', String(Math.min(120, list.length - shown)))}
                </button>
              </li>
            )}
          </ul>
        </aside>

        {/* Problem + editor */}
        <section className="min-w-0 space-y-5">
          <article className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">{problem.title[L]}</h2>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className={`rounded-full px-2 py-0.5 font-semibold ring-1 ${DIFF_CLS[problem.difficulty]}`}>{t(`practice.${problem.difficulty}`)}</span>
                  {problem.source && <span className="rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-800 ring-1 ring-amber-200">🏅 {problem.source}</span>}
                  {problem.rating ? (
                    <span className="rounded-full bg-slate-50 px-2 py-0.5 ring-1 ring-slate-200" title={P.ratingHint}>
                      ★ <b className={`font-mono ${rankOf(problem.rating).text}`}>{problem.rating}</b> · {P.fitFor}: <b className={rankOf(problem.rating).text}>{rankTitle(problem.rating, L === 'vi')}</b>
                    </span>
                  ) : null}
                  <span>
                    {t('practice.limits')}: <span className="font-mono">{problem.limits}</span>
                  </span>
                  <span className="font-semibold text-blue-700">{P.points.replace('{n}', String(PROBLEM_POINTS[problem.difficulty]))}</span>
                  {stats[problem.id] && stats[problem.id].submissions > 0 && (
                    <span>
                      {P.solvedBy.replace('{n}', String(stats[problem.id].solvedBy))} ·{' '}
                      {P.acRate.replace('{n}', String(Math.round((stats[problem.id].accepted / stats[problem.id].submissions) * 100)))}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {onOpenSubmissions && (
                  <button
                    type="button"
                    onClick={() => onOpenSubmissions(problem.id)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <ListChecks className="h-4 w-4" aria-hidden="true" />
                    {P.submissions}
                  </button>
                )}
                {problem.lecture && (
                  <button
                    type="button"
                    onClick={() => onOpenLecture(problem.lecture!)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    {t('practice.readLecture')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onAskTutor(tutorPrompt)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  {t('practice.askTutor')}
                </button>
              </div>
            </div>
            <MathText text={problem.statement[L]} className="mt-4 text-[15px] text-slate-800" />
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-950">{t('practice.input')}</h3>
                <MathText text={problem.input[L]} className="mt-1 text-sm text-slate-700" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-950">{t('practice.output')}</h3>
                <MathText text={problem.output[L]} className="mt-1 text-sm text-slate-700" />
              </div>
            </div>
            {sample && (
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {[
                  { label: t('practice.sampleInput'), text: sample.stdin },
                  { label: t('practice.sampleOutput'), text: sample.expectedOutput },
                ].map((b) => (
                  <div key={b.label} className="overflow-hidden rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-1.5">
                      <span className="text-xs font-semibold text-slate-600">{b.label}</span>
                      <CopyButton text={b.text} />
                    </div>
                    <pre className="max-h-48 overflow-auto px-3 py-2 font-mono text-xs leading-relaxed text-slate-800">{b.text}</pre>
                  </div>
                ))}
              </div>
            )}
            {problem.editorial && (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                {showEditorial ? (
                  <>
                    <h3 className="text-sm font-semibold text-amber-900">{P.editorial}</h3>
                    <MathText text={problem.editorial[L]} className="mt-2 text-sm text-slate-800" />
                  </>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-amber-900">{solved[problem.id] ? P.editorial : P.editorialWarn}</p>
                    <button
                      type="button"
                      onClick={() => setShowEditorial(true)}
                      className="rounded-full border border-amber-300 bg-white px-3 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                    >
                      {P.showEditorial}
                    </button>
                  </div>
                )}
              </div>
            )}
          </article>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
              <span className="text-sm font-semibold text-slate-900">{t('practice.yourCode')}</span>
              <button
                type="button"
                onClick={() => updateCode(problem.grader?.starter ?? '')}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t('practice.reset')}
              </button>
            </div>
            <div className="keep-dark bg-slate-950">
              <CodeEditor value={code} onChange={updateCode} language={language} placeholder={t('practice.codePlaceholder')} ariaLabel={t('practice.yourCode')} />
            </div>
            {problem.grader && <p className="border-t border-slate-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">{L === 'vi' ? 'Bài này viết hàm bằng C++, không viết hàm main(). Khi chạy thử, dữ liệu vào theo định dạng của trình chấm ghi trong đề.' : 'Write the C++ functions only, without main(). Custom input follows the grader format in the statement.'}</p>}
            <RunBox code={code} language={language} vi={L === 'vi'} grader={problem.grader?.header} />
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 px-4 py-3">
              {!auth.user && (
                <button type="button" onClick={() => auth.openAuth('login')} className="mr-auto inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-700">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  {P.loginToRank}
                </button>
              )}
              {outcome && <span className="text-xs text-slate-500">{t('practice.lastLang', { lang: LANGUAGE_SPECS[outcome.language].label })}</span>}
              <button
                type="button"
                disabled={!code.trim() || busy}
                onClick={() => setDialogOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
                {busy ? t('practice.judging') : t('practice.submit')}
              </button>
            </div>
          </div>

          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>}

          {outcome && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5" aria-live="polite">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className={`flex items-center gap-2 text-lg font-semibold ${VERDICT_CLS[outcome.verdict]}`}>
                  {outcome.verdict === 'AC' ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> : <XCircle className="h-5 w-5" aria-hidden="true" />}
                  {t(`practice.${outcome.verdict}`)}
                </div>
                <span className="flex items-center gap-3 text-sm text-slate-600">
                  {t('practice.passed', { p: outcome.passed, t: outcome.total })}
                  {outcome.verdict === 'AC' && onOpenLeaderboard && (
                    <button type="button" onClick={onOpenLeaderboard} className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline">
                      <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                      {P.leaderboard}
                    </button>
                  )}
                </span>
              </div>
              {outcome.score != null && (
                <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-sm font-semibold text-slate-800">{L === 'vi' ? 'Điểm' : 'Score'}: <span className={outcome.score === 100 ? 'text-emerald-700' : outcome.score > 0 ? 'text-amber-700' : 'text-rose-700'}>{outcome.score}/100</span></div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {outcome.subtasks?.map((st, i) => (
                      <span key={i} className={`rounded-lg px-2 py-1 text-xs font-semibold ${st.ok ? 'bg-emerald-100 text-emerald-800' : (st.got ?? 0) > 0 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>
                        Subtask {i + 1}: {st.got ?? (st.ok ? st.points : 0)}/{st.points} · {st.tests} test
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {outcome.verdict === 'CE' && outcome.compileLog && (
                <pre className="keep-dark mt-4 max-h-64 overflow-auto rounded-xl bg-slate-950 p-3 font-mono text-xs text-red-300">{outcome.compileLog}</pre>
              )}
              {outcome.rows.length > 0 && (
                <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {outcome.rows.map((r, i) => (
                    <li key={i} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs">
                      <span className="text-slate-600">{r.isSample ? t('practice.sampleTest', { n: i + 1 }) : t('practice.test', { n: i + 1 })}</span>
                      <span className={`font-mono font-semibold ${VERDICT_CLS[r.verdict]}`}>
                        {r.verdict === 'WA' && r.note?.startsWith('OK') ? (L === 'vi' ? 'Điểm lẻ' : 'Partial') : r.verdict}{r.note ? ` · ${r.note}` : ''} · {Math.round(r.durationMs)}ms
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {outcome.rows[0] && outcome.rows[0].verdict !== 'AC' && (
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <div>
                    <div className="mb-1 text-xs font-semibold text-slate-600">{t('practice.expected')}</div>
                    <pre className="max-h-40 overflow-auto rounded-lg bg-slate-50 p-2 font-mono text-xs text-slate-800">{outcome.rows[0].expected}</pre>
                  </div>
                  <div>
                    <div className="mb-1 text-xs font-semibold text-slate-600">{t('practice.got')}</div>
                    <pre className="max-h-40 overflow-auto rounded-lg bg-slate-50 p-2 font-mono text-xs text-slate-800">
                      {outcome.rows[0].got || outcome.rows[0].stderr}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
      )}

      {dialogOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4"
          onMouseDown={(e) => e.target === e.currentTarget && setDialogOpen(false)}
        >
          <div role="dialog" aria-modal="true" aria-label={t('practice.submitTitle')} className="auth-pop w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">{t('practice.submitTitle')}</h2>
                <p className="mt-0.5 text-sm text-slate-600">{problem.title[L]}</p>
              </div>
              <button type="button" onClick={() => setDialogOpen(false)} aria-label={t('common.close')} className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-5 text-sm font-semibold text-slate-900">{t('practice.chooseLang')}</p>
            <div role="radiogroup" className="mt-2 grid grid-cols-2 gap-2">
              {(problem.grader ? (['cpp'] as CompilerLanguage[]) : (Object.keys(LANGUAGE_SPECS) as CompilerLanguage[])).map((l) => (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  aria-checked={language === l}
                  onClick={() => setLanguage(l)}
                  className={`rounded-xl border px-3 py-2.5 text-left text-sm font-semibold ${
                    language === l ? 'border-blue-400 bg-blue-50 text-blue-900' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {LANGUAGE_SPECS[l].label}
                  <span className="block text-[11px] font-normal text-slate-500">{LANGUAGE_SPECS[l].runtimeLabel}</span>
                </button>
              ))}
            </div>
            {language === 'javascript' && <p className="mt-3 text-xs text-slate-500">{t('practice.jsNote')}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setDialogOpen(false)} className="h-10 rounded-xl px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100">
                {t('practice.cancel')}
              </button>
              <button type="button" onClick={() => void submit()} className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800">
                <Send className="h-4 w-4" aria-hidden="true" />
                {t('practice.confirmSubmit')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
