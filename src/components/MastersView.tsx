import React, { useEffect, useState } from 'react';
import { Crown, Medal, Trophy } from 'lucide-react';
import { Avatar } from './Avatar';
import { CF_TIERS, RATING_STYLES, RatedName, rankOf, rankTitle, useApi, useRatingStyle, type RatingStyle } from '../community/shared';
import { useI18n } from '../i18n/core';

type Tab = 'all' | 'math' | 'physics' | 'chemistry' | 'cs' | 'code';
interface Row { rank: number; username: string; displayName: string; avatarColor: string; avatarDataUrl: string; school: string; isAdmin: boolean; rating: number; contests: number; subject: string }

const TABS: Array<{ id: Tab; vi: string; en: string }> = [
  { id: 'all', vi: 'Tổng hợp', en: 'Overall' },
  { id: 'math', vi: 'Toán', en: 'Math' },
  { id: 'physics', vi: 'Vật lý', en: 'Physics' },
  { id: 'chemistry', vi: 'Hóa học', en: 'Chemistry' },
  { id: 'cs', vi: 'Tin học', en: 'CS' },
  { id: 'code', vi: 'Thi code', en: 'Code contests' },
];
const SUBJ_VI: Record<string, string> = { math: 'Toán', physics: 'Lý', chemistry: 'Hóa', cs: 'Tin', code: 'Code' };
const HIGH = 1600;

export const MastersView: React.FC<{ onOpenProfile: (username: string) => void; onOpenContests: () => void }> = ({ onOpenProfile, onOpenContests }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const api = useApi();
  const [tab, setTab] = useState<Tab>('all');
  const [highOnly, setHighOnly] = useState(true);
  const [data, setData] = useState<{ rows: Row[]; total: number } | null>(null);
  const [err, setErr] = useState(false);
  const [style, setStyle] = useRatingStyle();
  const tiers = RATING_STYLES[style].tiers;
  const tierName = (r: number, name?: string, top?: boolean) => rankTitle(r, vi, { style, name, top });
  const isTop = (r: { rank: number }) => r.rank === 1;

  useEffect(() => {
    setData(null);
    setErr(false);
    api<{ rows: Row[]; total: number }>(`/api/ranking/top?subject=${tab}`).then(setData).catch(() => setErr(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const rows = (data?.rows ?? []).filter((r) => !highOnly || r.rating >= HIGH);
  const podium = rows.slice(0, 3);
  const rest = rows.slice(3);
  const order = [1, 0, 2];

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-violet-900 to-rose-800 p-6 text-white sm:p-8">
        <Crown className="absolute -right-6 -top-6 h-40 w-40 text-white/10" aria-hidden="true" />
        <h1 className="flex items-center gap-2 font-display text-3xl font-semibold tracking-tight"><Crown className="h-8 w-8 text-amber-300" aria-hidden="true" />{vi ? 'Bảng cao thủ' : 'Top rated'}</h1>
        <p className="mt-2 max-w-2xl text-sm text-white/80">
          {vi
            ? 'Những người có rating cao nhất. Rating kiến thức đến từ các kỳ thi Div của từng môn (bắt đầu 1200), rating code đến từ kỳ thi lập trình (bắt đầu 1500).'
            : 'The highest-rated players. Knowledge rating comes from the division contests of each subject (starts at 1200); code rating from programming contests (starts at 1500).'}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {[...tiers.filter((t) => !t.special), ...(style === 'cf' ? [] : CF_TIERS.slice(0, 2))].sort((a, b) => a.min - b.min).map((t) => (
            <span key={t.min} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs"><span className={`h-2 w-2 rounded-full ${t.dot}`} />
              {t.special === 'god' ? (vi ? 'The God of Coding + tên (hạng 1)' : 'The God of Coding + name (rank 1)') : t.special === 'name' ? (vi ? 'Tên của bạn' : 'Your own name') : vi ? t.vi : t.en} {Number.isFinite(t.min) ? `${t.min}+` : ''}
            </span>
          ))}
        </div>
        <div className="mt-4 inline-flex rounded-xl bg-white/10 p-1" role="group" aria-label={vi ? 'Kiểu xếp hạng' : 'Rank style'}>
          {(Object.keys(RATING_STYLES) as RatingStyle[]).map((k) => (
            <button key={k} type="button" aria-pressed={style === k} onClick={() => setStyle(k)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold ${style === k ? 'bg-white text-slate-900' : 'text-white/80 hover:text-white'}`}>
              {vi ? `Kiểu ${RATING_STYLES[k].label}` : `${RATING_STYLES[k].label} style`}
            </button>
          ))}
        </div>
      </header>

      {data && data.rows.length > 0 && (
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4" aria-label={vi ? 'Phân bố rating' : 'Rating distribution'}>
          <h2 className="text-sm font-semibold text-slate-800">{vi ? 'Phân bố rating' : 'Rating distribution'}</h2>
          <div className="mt-3 flex h-28 items-end gap-1">
            {(() => {
              const lo = 800, step = 100, n = 24;
              const bins = Array.from({ length: n }, (_, i) => data.rows.filter((r) => { const b = Math.min(n - 1, Math.max(0, Math.floor((r.rating - lo) / step))); return b === i; }).length);
              const max = Math.max(1, ...bins);
              return bins.map((c, i) => {
                const from = lo + i * step;
                return <div key={i} title={`${from}–${from + step - 1}: ${c}`} className={`flex-1 rounded-t ${rankOf(from, style).dot}`} style={{ height: `${Math.max(c ? 6 : 2, (c / max) * 100)}%`, opacity: c ? 1 : 0.25 }} />;
              });
            })()}
          </div>
          <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500"><span>800</span><span>1600</span><span>2400</span><span>3200</span></div>
        </section>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {TABS.map((t) => (
          <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => setTab(t.id)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 transition ${tab === t.id ? 'bg-slate-900 text-white ring-slate-900' : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50'}`}>
            {vi ? t.vi : t.en}
          </button>
        ))}
        <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={highOnly} onChange={(e) => setHighOnly(e.target.checked)} className="h-4 w-4 accent-violet-600" />
          {vi ? `Chỉ từ Chuyên gia (${HIGH}+)` : `Expert and above (${HIGH}+)`}
        </label>
      </div>

      {err && <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{vi ? 'Không tải được bảng xếp hạng.' : 'Could not load the ranking.'}</p>}
      {!data && !err && <p className="mt-6 text-sm text-slate-500">{vi ? 'Đang tải…' : 'Loading…'}</p>}

      {data && !rows.length && (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <Trophy className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
          <p className="mt-2 font-semibold text-slate-800">{highOnly ? (vi ? `Chưa ai đạt ${HIGH} rating ở mục này.` : `Nobody has reached ${HIGH} here yet.`) : vi ? 'Chưa có ai được tính rating.' : 'No rated players yet.'}</p>
          <p className="mt-1 text-sm text-slate-600">{vi ? 'Tham gia kỳ thi Div hoặc kỳ thi code để có tên trên bảng.' : 'Join a division or code contest to get on the board.'}</p>
          <div className="mt-4 flex justify-center gap-2">
            {highOnly && data.rows.length > 0 && <button type="button" onClick={() => setHighOnly(false)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-50">{vi ? `Xem tất cả ${data.rows.length} người` : `Show all ${data.rows.length}`}</button>}
            <button type="button" onClick={onOpenContests} className="rounded-lg bg-blue-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-800">{vi ? 'Xem kỳ thi' : 'See contests'}</button>
          </div>
        </div>
      )}

      {podium.length > 0 && (
        <div className="mt-8 grid grid-cols-3 items-end gap-3">
          {order.map((i) => {
            const r = podium[i];
            if (!r) return <div key={i} />;
            const h = i === 0 ? 'h-36' : i === 1 ? 'h-28' : 'h-24';
            const medal = i === 0 ? 'text-amber-400' : i === 1 ? 'text-slate-400' : 'text-orange-500';
            return (
              <button key={r.username} type="button" onClick={() => onOpenProfile(r.username)} className="flex flex-col items-center text-center">
                {i === 0 && <Crown className="mb-1 h-6 w-6 text-amber-400" aria-hidden="true" />}
                <Avatar name={r.displayName} imageUrl={r.avatarDataUrl || undefined} color={r.avatarColor || undefined} size={i === 0 ? 64 : 52} />
                <RatedName name={r.displayName} rating={r.rating} style={style} top={isTop(r)} className="mt-2 max-w-full truncate text-sm" />
                <span className={`text-sm font-bold ${rankOf(r.rating, style, isTop(r)).text}`}>{r.rating}</span>
                <span className={`text-[11px] ${r.rating >= 4000 ? `font-bold ${rankOf(r.rating, style, isTop(r)).text}` : 'text-slate-500'}`}>{tierName(r.rating, r.displayName, isTop(r))}</span>
                <div className={`mt-2 flex w-full items-start justify-center rounded-t-2xl bg-gradient-to-b from-slate-100 to-slate-50 pt-3 ring-1 ring-slate-200 ${h}`}>
                  <Medal className={`h-8 w-8 ${medal}`} aria-label={`#${r.rank}`} />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {rest.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
              <tr><th className="px-4 py-2">#</th><th className="px-4 py-2">{vi ? 'Người chơi' : 'Player'}</th><th className="px-4 py-2">{vi ? 'Danh hiệu' : 'Title'}</th><th className="px-4 py-2">Rating</th><th className="px-4 py-2">{vi ? 'Kỳ thi' : 'Contests'}</th></tr>
            </thead>
            <tbody>
              {rest.map((r) => (
                <tr key={r.username} className="border-t border-slate-100">
                  <td className="px-4 py-2 font-mono font-semibold text-slate-700">{r.rank}</td>
                  <td className="px-4 py-2">
                    <button type="button" onClick={() => onOpenProfile(r.username)} className="inline-flex items-center gap-2 hover:text-blue-700">
                      <Avatar name={r.displayName} imageUrl={r.avatarDataUrl || undefined} color={r.avatarColor || undefined} size={26} />
                      <RatedName name={r.displayName} rating={r.rating} style={style} top={isTop(r)} />
                      {r.school && <span className="hidden text-xs text-slate-500 sm:inline">· {r.school}</span>}
                    </button>
                  </td>
                  <td className={`px-4 py-2 font-semibold ${rankOf(r.rating, style, isTop(r)).text}`}>{tierName(r.rating, r.displayName, isTop(r))}{tab === 'all' && <span className="ml-1 text-xs font-normal text-slate-500">({SUBJ_VI[r.subject] ?? r.subject})</span>}</td>
                  <td className={`px-4 py-2 font-mono font-bold ${rankOf(r.rating, style, isTop(r)).text}`}>{r.rating}</td>
                  <td className="px-4 py-2 text-slate-600">{r.contests}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MastersView;
