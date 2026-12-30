import { RatingPanel } from './RatingPanel';
import { ShareProfileButton } from './ProfileExtras';
import { CfPanel } from './Insights';
/**
 * Leaderboard, submissions (online-judge style) and public profiles.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, CalendarDays, CheckCircle2, Code2, Crown, Flame, ListChecks, Loader2, Medal, RefreshCw, Target, Trophy, X } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { CODE_PROBLEMS } from '../data/codeProblems';
import { useI18n } from '../i18n/core';
import {
  BADGE_TEXT,
  practiceApi,
  timeAgo,
  VERDICT_CLS,
  type LeaderRow,
  type ProfileData,
  type SubmissionRow,
  type Verdict,
} from '../practice/api';
import { LANGUAGE_SPECS } from '../utils/compilerTypes';
import { Avatar } from './Avatar';

const S = {
  vi: {
    lbTitle: 'Bảng xếp hạng',
    lbSub: 'Điểm từ bài code giải đúng (Dễ 10, Vừa 20, Khó 30), bài giảng đã học (2) quiz (2 điểm mỗi câu đúng) và bài tập Toán, Lý, Hóa được chấm (tối đa 10 điểm mỗi bài).',
    week: '7 ngày',
    month: '30 ngày',
    all: 'Mọi lúc',
    rank: 'Hạng',
    user: 'Người học',
    points: 'Điểm',
    solved: 'Bài giải',
    streak: 'Chuỗi',
    acRate: 'AC',
    badges: 'Huy hiệu',
    you: 'Bạn',
    yourRank: 'Hạng của bạn: #{r} với {p} điểm',
    notRanked: 'Bạn chưa có điểm trong khoảng này. Giải một bài code hoặc làm quiz để lên bảng nhé!',
    loginToRank: 'Đăng nhập để xuất hiện trên bảng xếp hạng.',
    empty: 'Chưa có ai trên bảng. Hãy là người đầu tiên!',
    ranked: '{n} người có điểm',
    subTitle: 'Bài nộp',
    subSub: 'Mọi bài nộp code gần đây, kiểu online judge. Bấm vào một dòng để xem chi tiết.',
    problem: 'Bài',
    lang: 'Ngôn ngữ',
    verdict: 'Kết quả',
    tests: 'Test',
    time: 'Thời gian',
    when: 'Lúc',
    allProblems: 'Mọi bài',
    allVerdicts: 'Mọi kết quả',
    mine: 'Chỉ bài của tôi',
    noSubs: 'Chưa có bài nộp nào.',
    refresh: 'Làm mới',
    code: 'Mã nguồn',
    codeHidden: 'Chỉ người nộp và quản trị viên xem được mã nguồn.',
    codeGone: 'Mã nguồn của bài nộp cũ này không còn được lưu.',
    close: 'Đóng',
    profile: 'Hồ sơ',
    notFound: 'Không tìm thấy người dùng này.',
    joined: 'Tham gia {d}',
    pts: 'điểm',
    solvedProblems: 'Bài đã giải',
    submissions: 'Bài nộp',
    lectures: 'Bài giảng đã học',
    quizzes: 'Quiz đã làm',
    bestStreak: 'Chuỗi dài nhất',
    days: '{n} ngày',
    activity: 'Hoạt động 20 tuần gần đây',
    recent: 'Bài nộp gần đây',
    badgeTitle: 'Huy hiệu',
    of: '{a}/{b}',
    loading: 'Đang tải…',
    error: 'Không tải được dữ liệu. Thử lại sau.',
    openProblem: 'Mở bài',
    viewProfile: 'Xem hồ sơ',
    myProfile: 'Hồ sơ của tôi',
    login: 'Đăng nhập',
    loginForProfile: 'Đăng nhập để xem hồ sơ và thống kê của bạn.',
    none: 'Chưa giải bài nào.',
    verdictName: { AC: 'Chính xác', WA: 'Sai kết quả', TLE: 'Quá thời gian', RE: 'Lỗi chạy', CE: 'Lỗi biên dịch' } as Record<Verdict, string>,
  },
  en: {
    lbTitle: 'Leaderboard',
    lbSub: 'Points from solved coding problems (easy 10, medium 20, hard 30), studied lectures (2) quizzes (2 per correct answer) and graded math, physics and chemistry exercises (up to 10 each).',
    week: '7 days',
    month: '30 days',
    all: 'All time',
    rank: 'Rank',
    user: 'Learner',
    points: 'Points',
    solved: 'Solved',
    streak: 'Streak',
    acRate: 'AC',
    badges: 'Badges',
    you: 'You',
    yourRank: 'Your rank: #{r} with {p} points',
    notRanked: 'No points in this period yet. Solve a problem or take a quiz to get on the board!',
    loginToRank: 'Sign in to appear on the leaderboard.',
    empty: 'Nobody on the board yet. Be the first!',
    ranked: '{n} ranked learners',
    subTitle: 'Submissions',
    subSub: 'All recent code submissions, online-judge style. Click a row for details.',
    problem: 'Problem',
    lang: 'Language',
    verdict: 'Verdict',
    tests: 'Tests',
    time: 'Time',
    when: 'When',
    allProblems: 'All problems',
    allVerdicts: 'All verdicts',
    mine: 'Only mine',
    noSubs: 'No submissions yet.',
    refresh: 'Refresh',
    code: 'Source code',
    codeHidden: 'Only the author and admins can see the source code.',
    codeGone: 'The source of this older submission is no longer kept.',
    close: 'Close',
    profile: 'Profile',
    notFound: 'User not found.',
    joined: 'Joined {d}',
    pts: 'points',
    solvedProblems: 'Solved problems',
    submissions: 'Submissions',
    lectures: 'Lectures studied',
    quizzes: 'Quizzes taken',
    bestStreak: 'Best streak',
    days: '{n} days',
    activity: 'Activity, last 20 weeks',
    recent: 'Recent submissions',
    badgeTitle: 'Badges',
    of: '{a}/{b}',
    loading: 'Loading…',
    error: 'Could not load data. Try again later.',
    openProblem: 'Open problem',
    viewProfile: 'View profile',
    myProfile: 'My profile',
    login: 'Sign in',
    loginForProfile: 'Sign in to see your profile and stats.',
    none: 'Nothing solved yet.',
    verdictName: { AC: 'Accepted', WA: 'Wrong answer', TLE: 'Time limit', RE: 'Runtime error', CE: 'Compile error' } as Record<Verdict, string>,
  },
  zh: {
    lbTitle: '排行榜',
    lbSub: '积分来自解出的编程题（简单 10、中等 20、困难 30）、已学课程（2）测验（每题 2 分）以及数理化批改习题（每题最多 10 分）。',
    week: '7 天',
    month: '30 天',
    all: '总榜',
    rank: '排名',
    user: '学习者',
    points: '积分',
    solved: '解题',
    streak: '连续',
    acRate: '通过率',
    badges: '徽章',
    you: '你',
    yourRank: '你的排名：#{r}，{p} 分',
    notRanked: '这段时间还没有积分。解一道题或做个测验吧！',
    loginToRank: '登录后即可进入排行榜。',
    empty: '暂时没有人上榜，快来做第一个！',
    ranked: '{n} 人上榜',
    subTitle: '提交记录',
    subSub: '最近的所有代码提交（在线评测风格）。点击一行查看详情。',
    problem: '题目',
    lang: '语言',
    verdict: '结果',
    tests: '测试',
    time: '用时',
    when: '时间',
    allProblems: '全部题目',
    allVerdicts: '全部结果',
    mine: '只看我的',
    noSubs: '还没有提交。',
    refresh: '刷新',
    code: '源代码',
    codeHidden: '只有提交者和管理员可以查看源代码。',
    codeGone: '这条较早提交的源代码已不再保存。',
    close: '关闭',
    profile: '个人主页',
    notFound: '找不到该用户。',
    joined: '加入于 {d}',
    pts: '分',
    solvedProblems: '已解题目',
    submissions: '提交',
    lectures: '已学课程',
    quizzes: '已做测验',
    bestStreak: '最长连续',
    days: '{n} 天',
    activity: '最近 20 周的活动',
    recent: '最近提交',
    badgeTitle: '徽章',
    of: '{a}/{b}',
    loading: '加载中…',
    error: '无法加载数据，请稍后再试。',
    openProblem: '打开题目',
    viewProfile: '查看主页',
    myProfile: '我的主页',
    login: '登录',
    loginForProfile: '登录后查看你的主页和统计。',
    none: '还没有解出题目。',
    verdictName: { AC: '通过', WA: '答案错误', TLE: '超时', RE: '运行错误', CE: '编译错误' } as Record<Verdict, string>,
  },
};

type Strings = (typeof S)['vi'];

function useStrings(): { s: Strings; L: 'vi' | 'en'; lang: string } {
  const { lang } = useI18n();
  const s = (lang === 'vi' ? S.vi : lang === 'zh' ? S.zh : S.en) as Strings;
  return { s, L: lang === 'vi' ? 'vi' : 'en', lang };
}

const fill = (tpl: string, vars: Record<string, string | number>) => tpl.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

function problemTitle(id: string, L: 'vi' | 'en') {
  return CODE_PROBLEMS.find((p) => p.id === id)?.title[L] ?? id;
}

const VerdictPill: React.FC<{ v: Verdict; s: Strings }> = ({ v, s }) => (
  <span title={s.verdictName[v]} className={`inline-flex rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold ring-1 ${VERDICT_CLS[v]}`}>
    {v}
  </span>
);

const PageHead: React.FC<{ icon: React.ReactNode; title: string; sub: string; aside?: React.ReactNode }> = ({ icon, title, sub, aside }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="flex items-center gap-2 font-display text-3xl font-semibold tracking-tight text-slate-950">
        {icon}
        {title}
      </h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-600">{sub}</p>
    </div>
    {aside}
  </div>
);

const Loading: React.FC<{ s: Strings }> = ({ s }) => (
  <div className="flex items-center gap-2 py-16 text-sm text-slate-500" role="status">
    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
    {s.loading}
  </div>
);

/* ============================== Leaderboard ============================== */

const MEDAL = ['text-amber-500', 'text-slate-400', 'text-orange-700'];

export const LeaderboardView: React.FC<{ onOpenProfile: (username: string) => void; onOpenPractice: () => void }> = ({ onOpenProfile, onOpenPractice }) => {
  const { s } = useStrings();
  const auth = useAuth();
  const [period, setPeriod] = useState<'week' | 'month' | 'all'>('week');
  const [data, setData] = useState<{ rows: LeaderRow[]; me: LeaderRow | null; total: number } | null>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    let alive = true;
    setData(null);
    setErr(false);
    practiceApi
      .leaderboard(period)
      .then((r) => alive && setData(r))
      .catch(() => alive && setErr(true));
    return () => {
      alive = false;
    };
  }, [period, auth.user?.id]);

  const podium = data?.rows.slice(0, 3) ?? [];

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6">
      <PageHead
        icon={<Trophy className="h-7 w-7 text-amber-500" aria-hidden="true" />}
        title={s.lbTitle}
        sub={s.lbSub}
        aside={
          <div role="radiogroup" aria-label={s.lbTitle} className="flex rounded-xl border border-slate-200 bg-white p-1">
            {(['week', 'month', 'all'] as const).map((p) => (
              <button
                key={p}
                type="button"
                role="radio"
                aria-checked={period === p}
                onClick={() => setPeriod(p)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium ${period === p ? 'bg-blue-700 text-white' : 'text-slate-600 hover:text-slate-900'}`}
              >
                {s[p]}
              </button>
            ))}
          </div>
        }
      />

      {/* Your position */}
      <div className="mb-6 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-sm text-blue-900">
        {!auth.user ? (
          <button type="button" onClick={() => auth.openAuth('login')} className="font-semibold hover:underline">
            {s.loginToRank}
          </button>
        ) : data?.me ? (
          <span className="font-semibold">{fill(s.yourRank, { r: data.me.rank, p: data.me.points })}</span>
        ) : data ? (
          <button type="button" onClick={onOpenPractice} className="text-left hover:underline">
            {s.notRanked}
          </button>
        ) : (
          s.loading
        )}
      </div>

      {err && <p className="py-10 text-sm text-red-700">{s.error}</p>}
      {!data && !err && <Loading s={s} />}
      {data && data.rows.length === 0 && <p className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center text-sm text-slate-500">{s.empty}</p>}

      {data && podium.length > 0 && (
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          {podium.map((r, i) => (
            <button
              key={r.username}
              type="button"
              onClick={() => onOpenProfile(r.username)}
              className={`flex items-center gap-3 rounded-2xl border bg-white p-4 text-left transition hover:shadow-md ${i === 0 ? 'border-amber-300' : 'border-slate-200'}`}
            >
              <div className="relative">
                <Avatar name={r.displayName} imageUrl={r.avatarDataUrl || undefined} color={r.avatarColor} size={48} />
                {i === 0 ? (
                  <Crown className="absolute -right-1.5 -top-2.5 h-5 w-5 text-amber-500" aria-hidden="true" />
                ) : (
                  <Medal className={`absolute -right-1.5 -top-2 h-5 w-5 ${MEDAL[i]}`} aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-950">
                  #{r.rank} {r.displayName}
                </p>
                <p className="truncate text-xs text-slate-500">@{r.username}</p>
                <p className="mt-0.5 text-sm font-bold text-blue-700">
                  {r.points} {s.pts}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {data && data.rows.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-2.5">{s.rank}</th>
                <th className="px-4 py-2.5">{s.user}</th>
                <th className="px-4 py-2.5 text-right">{s.points}</th>
                <th className="px-4 py-2.5 text-right">{s.solved}</th>
                <th className="px-4 py-2.5 text-right">{s.acRate}</th>
                <th className="px-4 py-2.5 text-right">{s.streak}</th>
                <th className="px-4 py-2.5 text-right">{s.badges}</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((r) => {
                const me = auth.user?.username === r.username;
                return (
                  <tr key={r.username} className={`border-t border-slate-100 ${me ? 'bg-blue-50/70' : 'hover:bg-slate-50'}`}>
                    <td className="px-4 py-2.5 font-mono font-semibold text-slate-700">{r.rank}</td>
                    <td className="px-4 py-2.5">
                      <button type="button" onClick={() => onOpenProfile(r.username)} className="flex items-center gap-2.5 text-left hover:text-blue-700">
                        <Avatar name={r.displayName} imageUrl={r.avatarDataUrl || undefined} color={r.avatarColor} size={28} />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-slate-900">
                            {r.displayName}
                            {me && <span className="ml-1.5 rounded bg-blue-700 px-1.5 py-0.5 text-[10px] font-bold text-white">{s.you}</span>}
                          </span>
                          <span className="block truncate text-xs text-slate-500">
                            @{r.username}
                            {r.school ? ` · ${r.school}` : ''}
                          </span>
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-2.5 text-right font-bold text-blue-700">{r.points}</td>
                    <td className="px-4 py-2.5 text-right text-slate-700">{r.solved}</td>
                    <td className="px-4 py-2.5 text-right text-slate-700">{r.acRate}%</td>
                    <td className="px-4 py-2.5 text-right text-slate-700">
                      {r.streak > 0 ? (
                        <span className="inline-flex items-center gap-1">
                          <Flame className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
                          {r.streak}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-700">{r.badges}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="border-t border-slate-100 px-4 py-2 text-xs text-slate-500">{fill(s.ranked, { n: data.total })}</p>
        </div>
      )}
    </div>
  );
};

/* ============================== Submissions ============================== */

const SubmissionDialog: React.FC<{ id: string; onClose: () => void; s: Strings; L: 'vi' | 'en'; onOpenProblem: (id: string) => void }> = ({ id, onClose, s, L, onOpenProblem }) => {
  const [data, setData] = useState<{ submission: SubmissionRow; canSeeCode: boolean; codeKept: boolean } | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    practiceApi.submission(id).then(setData).catch(() => closeRef.current());
  }, [id]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeRef.current();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const sub = data?.submission;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={s.code} className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-950">{sub ? problemTitle(sub.problemId, L) : s.loading}</p>
            {sub && (
              <p className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <VerdictPill v={sub.verdict} s={s} /> {s.verdictName[sub.verdict]} · {sub.passed}/{sub.total} · {LANGUAGE_SPECS[sub.language]?.label ?? sub.language} · {sub.timeMs}ms · @{sub.username}
              </p>
            )}
          </div>
          <button type="button" onClick={onClose} aria-label={s.close} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-auto p-5">
          {!data ? (
            <Loading s={s} />
          ) : data.submission.code !== undefined ? (
            <pre className="keep-dark overflow-auto rounded-xl bg-slate-950 p-4 font-mono text-[13px] leading-6 text-slate-100">{data.submission.code}</pre>
          ) : (
            <p className="text-sm text-slate-600">{data.canSeeCode && !data.codeKept ? s.codeGone : s.codeHidden}</p>
          )}
          {sub && (
            <button type="button" onClick={() => onOpenProblem(sub.problemId)} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline">
              <Code2 className="h-4 w-4" aria-hidden="true" />
              {s.openProblem}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const SubmissionList: React.FC<{
  items: SubmissionRow[];
  onOpenProfile?: (u: string) => void;
  onSelect: (id: string) => void;
  showUser?: boolean;
}> = ({ items, onOpenProfile, onSelect, showUser = true }) => {
  const { s, L, lang } = useStrings();
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-4 py-2.5">{s.when}</th>
            {showUser && <th className="px-4 py-2.5">{s.user}</th>}
            <th className="px-4 py-2.5">{s.problem}</th>
            <th className="px-4 py-2.5">{s.lang}</th>
            <th className="px-4 py-2.5">{s.verdict}</th>
            <th className="px-4 py-2.5 text-right">{s.tests}</th>
            <th className="px-4 py-2.5 text-right">{s.time}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr key={r.id} onClick={() => onSelect(r.id)} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50">
              <td className="whitespace-nowrap px-4 py-2.5 text-slate-500" title={new Date(r.at).toLocaleString()}>
                {timeAgo(r.at, lang)}
              </td>
              {showUser && (
                <td className="px-4 py-2.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenProfile?.(r.username);
                    }}
                    className="font-semibold text-slate-800 hover:text-blue-700"
                  >
                    {r.displayName}
                  </button>
                </td>
              )}
              <td className="px-4 py-2.5 text-slate-800">{problemTitle(r.problemId, L)}</td>
              <td className="px-4 py-2.5 font-mono text-xs text-slate-600">{LANGUAGE_SPECS[r.language]?.label ?? r.language}</td>
              <td className="px-4 py-2.5">
                <VerdictPill v={r.verdict} s={s} />
              </td>
              <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-600">
                {r.passed}/{r.total}
              </td>
              <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-600">{r.verdict === 'CE' ? '—' : `${r.timeMs}ms`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const SubmissionsView: React.FC<{
  initialProblem?: string;
  onOpenProfile: (username: string) => void;
  onOpenProblem: (problemId: string) => void;
}> = ({ initialProblem, onOpenProfile, onOpenProblem }) => {
  const { s, L } = useStrings();
  const auth = useAuth();
  const [problem, setProblem] = useState(initialProblem ?? '');
  const [verdict, setVerdict] = useState('');
  const [mine, setMine] = useState(false);
  const [items, setItems] = useState<SubmissionRow[] | null>(null);
  const [err, setErr] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => setProblem(initialProblem ?? ''), [initialProblem]);

  useEffect(() => {
    let alive = true;
    setErr(false);
    practiceApi
      .submissions({ problem, verdict, mine: mine && !!auth.user, limit: 100 })
      .then((r) => alive && setItems(r.items))
      .catch(() => alive && setErr(true));
    return () => {
      alive = false;
    };
  }, [problem, verdict, mine, auth.user, tick]);

  const select = 'h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-800';

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6">
      <PageHead icon={<ListChecks className="h-7 w-7 text-blue-600" aria-hidden="true" />} title={s.subTitle} sub={s.subSub} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select aria-label={s.problem} value={problem} onChange={(e) => setProblem(e.target.value)} className={select}>
          <option value="">{s.allProblems}</option>
          {CODE_PROBLEMS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title[L]}
            </option>
          ))}
        </select>
        <select aria-label={s.verdict} value={verdict} onChange={(e) => setVerdict(e.target.value)} className={select}>
          <option value="">{s.allVerdicts}</option>
          {(['AC', 'WA', 'TLE', 'RE', 'CE'] as const).map((v) => (
            <option key={v} value={v}>
              {v} · {s.verdictName[v]}
            </option>
          ))}
        </select>
        {auth.user && (
          <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700">
            <input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} className="h-4 w-4 accent-blue-700" />
            {s.mine}
          </label>
        )}
        <button type="button" onClick={() => setTick((n) => n + 1)} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 hover:bg-slate-50">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          {s.refresh}
        </button>
      </div>
      {err && <p className="py-10 text-sm text-red-700">{s.error}</p>}
      {!items && !err && <Loading s={s} />}
      {items && items.length === 0 && <p className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center text-sm text-slate-500">{s.noSubs}</p>}
      {items && items.length > 0 && <SubmissionList items={items} onOpenProfile={onOpenProfile} onSelect={setOpen} />}
      {open && (
        <SubmissionDialog
          id={open}
          s={s}
          L={L}
          onClose={() => setOpen(null)}
          onOpenProblem={(id) => {
            setOpen(null);
            onOpenProblem(id);
          }}
        />
      )}
    </div>
  );
};

/* ================================ Profile ================================ */

const Heatmap: React.FC<{ activity: Record<string, number>; lang: string }> = ({ activity, lang }) => {
  const weeks = 20;
  const cells = useMemo(() => {
    const today = new Date(Date.now() + 7 * 3600_000);
    const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
    const dow = (end.getUTCDay() + 6) % 7; // Monday = 0
    const start = new Date(end.getTime() - ((weeks - 1) * 7 + dow) * 86400_000);
    const out: Array<{ key: string; n: number; future: boolean }> = [];
    for (let i = 0; i < weeks * 7; i++) {
      const d = new Date(start.getTime() + i * 86400_000);
      const key = d.toISOString().slice(0, 10);
      out.push({ key, n: activity[key] ?? 0, future: d > end });
    }
    return out;
  }, [activity]);
  const shade = (n: number) => (n === 0 ? 'bg-slate-100' : n < 2 ? 'bg-emerald-200' : n < 4 ? 'bg-emerald-400' : n < 8 ? 'bg-emerald-600' : 'bg-emerald-800');
  return (
    <div className="overflow-x-auto">
      <div className="grid w-max grid-flow-col grid-rows-7 gap-1">
        {cells.map((c) => (
          <span
            key={c.key}
            title={`${new Date(`${c.key}T00:00:00Z`).toLocaleDateString(lang, { timeZone: 'UTC' })}: ${c.n}`}
            className={`h-3 w-3 rounded-[3px] ${c.future ? 'bg-transparent' : shade(c.n)}`}
          />
        ))}
      </div>
    </div>
  );
};

export const ProfileView: React.FC<{
  username?: string;
  onOpenProblem: (id: string) => void;
  onOpenLeaderboard: () => void;
  onOpenProfile: (username: string) => void;
}> = ({ username, onOpenProblem, onOpenLeaderboard }) => {
  const { s, L, lang } = useStrings();
  const auth = useAuth();
  const target = username || auth.user?.username || '';
  const [data, setData] = useState<ProfileData | null>(null);
  const [err, setErr] = useState<'notFound' | 'error' | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!target) return;
    let alive = true;
    setData(null);
    setErr(null);
    practiceApi
      .profile(target)
      .then((r) => alive && setData(r))
      .catch((e) => alive && setErr(e?.status === 404 ? 'notFound' : 'error'));
    return () => {
      alive = false;
    };
  }, [target]);

  if (!target) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-sm text-slate-600">{s.loginForProfile}</p>
        <button type="button" onClick={() => auth.openAuth('login')} className="mt-4 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">
          {s.login}
        </button>
      </div>
    );
  }
  if (err) return <p className="mx-auto max-w-xl px-4 py-20 text-center text-sm text-slate-600">{err === 'notFound' ? s.notFound : s.error}</p>;
  if (!data) return <div className="mx-auto max-w-[1100px] px-4 sm:px-6"><Loading s={s} /></div>;

  const st = data.stats;
  const Stat: React.FC<{ icon: React.ReactNode; label: string; value: React.ReactNode }> = ({ icon, label, value }) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
        {icon}
        {label}
      </p>
      <p className="mt-1 text-2xl font-semibold text-slate-950">{value}</p>
    </div>
  );
  const earned = data.badges.filter((b) => b.earned);
  const bl = (id: string) => {
    const b = BADGE_TEXT[id];
    return b ? (lang === 'vi' ? b.vi : lang === 'zh' ? b.zh : b.en) : [id, ''];
  };

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-slate-200 bg-white p-5">
        <Avatar name={data.user.displayName} imageUrl={data.user.avatarDataUrl || undefined} color={data.user.avatarColor} size={72} />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-semibold text-slate-950">{data.user.displayName}</h1>
          <p className="text-sm text-slate-500">
            @{data.user.username}
            {data.user.school ? ` · ${data.user.school}` : ''}
            {data.user.location ? ` · ${data.user.location}` : ''} · {fill(s.joined, { d: new Date(data.user.createdAt).toLocaleDateString(lang) })}
          </p>
          {data.user.bio && <p className="mt-2 max-w-2xl text-sm text-slate-700">{data.user.bio}</p>}
          {earned.length > 0 && (
            <p className="mt-2 flex flex-wrap gap-1 text-lg" aria-label={s.badgeTitle}>
              {earned.map((b) => (
                <span key={b.id} title={bl(b.id)[0]}>
                  {BADGE_TEXT[b.id]?.icon ?? '🏅'}
                </span>
              ))}
            </p>
          )}
        </div>
        <ShareProfileButton username={data.user.username} vi={lang === 'vi'} />
        <button type="button" onClick={onOpenLeaderboard} className="rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-700 px-5 py-3 text-center text-white shadow-sm hover:opacity-95">
          <span className="block text-xs uppercase tracking-wider text-blue-100">{s.rank}</span>
          <span className="block text-3xl font-bold">{st.rank ? `#${st.rank}` : '—'}</span>
          <span className="block text-xs text-blue-100">
            {st.points} {s.pts}
          </span>
        </button>
      </div>

      <RatingPanel username={data.user.username} vi={lang === 'vi'} />
      <CfPanel username={data.user.username} vi={lang === 'vi'} />

      {/* Stats */}
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <Stat icon={<CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />} label={s.solvedProblems} value={`${st.solved}/${CODE_PROBLEMS.length}`} />
        <Stat icon={<Target className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />} label={s.acRate} value={`${st.acRate}%`} />
        <Stat icon={<ListChecks className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />} label={s.submissions} value={st.submissions} />
        <Stat icon={<Flame className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />} label={s.streak} value={fill(s.days, { n: st.streak })} />
        <Stat icon={<Award className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />} label={s.bestStreak} value={fill(s.days, { n: st.bestStreak })} />
        <Stat icon={<CalendarDays className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />} label={`${s.lectures} / ${s.quizzes}`} value={`${st.lectures} / ${st.quizzes}`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-slate-950">{s.activity}</h2>
            <Heatmap activity={data.activity} lang={lang} />
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-slate-950">{s.solvedProblems}</h2>
            {st.solvedIds.length === 0 ? (
              <p className="text-sm text-slate-500">{s.none}</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {st.solvedIds.map((id) => (
                  <button key={id} type="button" onClick={() => onOpenProblem(id)} className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100">
                    {problemTitle(id, L)}
                  </button>
                ))}
              </div>
            )}
          </section>
          {data.recent.length > 0 && (
            <section>
              <h2 className="mb-2 text-sm font-semibold text-slate-950">{s.recent}</h2>
              <SubmissionList items={data.recent} onSelect={setOpen} showUser={false} />
            </section>
          )}
        </div>
        <section className="h-fit rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-sm font-semibold text-slate-950">
            {s.badgeTitle} · {earned.length}/{data.badges.length}
          </h2>
          <ul className="space-y-2.5">
            {data.badges.map((b) => {
              const [name, desc] = bl(b.id);
              return (
                <li key={b.id} className={`flex items-center gap-3 ${b.earned ? '' : 'opacity-55'}`}>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg ${b.earned ? 'bg-amber-50 ring-1 ring-amber-200' : 'bg-slate-100 grayscale'}`}>
                    {BADGE_TEXT[b.id]?.icon ?? '🏅'}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-slate-900">{name}</span>
                    <span className="block text-xs text-slate-500">{desc}</span>
                    {!b.earned && (
                      <span className="mt-1 block h-1.5 rounded-full bg-slate-100">
                        <span className="block h-1.5 rounded-full bg-blue-500" style={{ width: `${(b.progress / b.goal) * 100}%` }} />
                      </span>
                    )}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">{fill(s.of, { a: b.progress, b: b.goal })}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
      {open && <SubmissionDialog id={open} s={s} L={L} onClose={() => setOpen(null)} onOpenProblem={(id) => { setOpen(null); onOpenProblem(id); }} />}
    </div>
  );
};
