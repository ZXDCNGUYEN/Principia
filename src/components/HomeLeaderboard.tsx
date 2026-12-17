import React, { useEffect, useState } from 'react';
import { ArrowRight, Crown, Trophy } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { practiceApi, type LeaderRow } from '../practice/api';
import { Avatar } from './Avatar';

const S = {
  vi: { title: 'Bảng xếp hạng tuần', sub: 'Giải bài code, học bài giảng và làm quiz để ghi điểm.', all: 'Xem đầy đủ', empty: 'Tuần này chưa ai ghi điểm. Giải một bài code để đứng đầu!', pts: 'điểm', go: 'Luyện code ngay' },
  en: { title: 'This week’s leaderboard', sub: 'Solve problems, study lectures and take quizzes to score.', all: 'Full leaderboard', empty: 'Nobody has scored this week yet. Solve a problem to take the lead!', pts: 'pts', go: 'Start coding' },
  zh: { title: '本周排行榜', sub: '解题、学习课程和做测验即可得分。', all: '查看完整榜单', empty: '本周还没有人得分。解一道题就能登顶！', pts: '分', go: '去做题' },
};

export const HomeLeaderboard: React.FC<{ onOpenLeaderboard: () => void; onOpenPractice: () => void }> = ({ onOpenLeaderboard, onOpenPractice }) => {
  const { lang } = useI18n();
  const s = lang === 'vi' ? S.vi : lang === 'zh' ? S.zh : S.en;
  const [rows, setRows] = useState<LeaderRow[] | null>(null);
  useEffect(() => {
    practiceApi
      .leaderboard('week')
      .then((r) => setRows(r.rows.slice(0, 5)))
      .catch(() => setRows([]));
  }, []);
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-950">
            <Trophy className="h-5 w-5 text-amber-500" aria-hidden="true" />
            {s.title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">{s.sub}</p>
        </div>
        <button type="button" onClick={onOpenLeaderboard} className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline">
          {s.all}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {rows && rows.length === 0 && (
        <button type="button" onClick={onOpenPractice} className="mt-4 w-full rounded-xl border border-dashed border-slate-300 px-4 py-5 text-sm text-slate-600 hover:bg-slate-50">
          {s.empty} <span className="font-semibold text-blue-700">{s.go} →</span>
        </button>
      )}
      {rows && rows.length > 0 && (
        <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {rows.map((r) => (
            <li key={r.username} className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 ${r.rank === 1 ? 'border-amber-300 bg-amber-50/50' : 'border-slate-200'}`}>
              <span className="w-5 text-center font-mono text-sm font-bold text-slate-500">{r.rank === 1 ? <Crown className="h-4 w-4 text-amber-500" aria-label="1" /> : r.rank}</span>
              <Avatar name={r.displayName} imageUrl={r.avatarDataUrl || undefined} color={r.avatarColor} size={30} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-slate-900">{r.displayName}</span>
                <span className="block text-xs font-semibold text-blue-700">
                  {r.points} {s.pts}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};
