import React from 'react';
import { ApiError, apiRequest } from '../auth/api';
import { useAuth } from '../auth/AuthContext';
import { Avatar } from '../components/Avatar';

export interface PubUser { username: string; displayName: string; avatarColor?: string; avatarDataUrl?: string; isAdmin?: boolean; rating?: number }

export function useApi() {
  const auth = useAuth();
  return <T,>(path: string, opts: { method?: string; body?: unknown } = {}) => apiRequest<T>(path, { ...opts, token: auth.token });
}

const ERR_VI: Record<string, string> = {
  unauthorized: 'Bạn cần đăng nhập để làm việc này.', too_short: 'Nội dung quá ngắn.', too_fast: 'Bạn thao tác hơi nhanh, đợi vài giây rồi thử lại.',
  forbidden: 'Bạn không có quyền làm việc này.', not_found: 'Không tìm thấy.', bad_code: 'Mã lớp không đúng.', bad_opponent: 'Không tìm thấy bạn này (nhập đúng tên đăng nhập).',
  own: 'Không thể tự bình chọn cho mình.', blocked: 'Tài khoản đang bị tạm khoá.', network: 'Mất kết nối mạng.', bad_ref: 'Mã bài không hợp lệ.', full: 'Lớp đã đủ người.',
  auth_required: 'Bạn cần đăng nhập để làm việc này.', ai_unavailable: 'Máy chủ chưa có khoá Gemini nên chưa dùng được AI.', ai_bad_output: 'AI trả lời chưa đúng định dạng, thử lại nhé.', ai_error: 'AI đang bận, thử lại sau ít phút.',
  already_submitted: 'Bạn đã nộp bài rồi.', closed: 'Kỳ thi chưa mở hoặc đã kết thúc.', empty_bank: 'Chưa đủ câu hỏi cho lựa chọn này.', bad_input: 'Thông tin chưa hợp lệ.', no_number: 'Mình chưa thấy số nào trong câu trả lời.', stale_question: 'Câu hỏi này đã đổi ở tab khác. Bạn tải lại trang nhé.', bad_image: 'Ảnh không đọc được hoặc quá lớn.', unreadable_work: 'AI không đọc được bài làm. Bạn chụp lại rõ và thẳng hơn nhé.', too_few: 'Cần ít nhất 3 lỗi sai để phân tích.', limit: 'Lớp đã có quá nhiều bài kiểm tra, xoá bớt bài cũ nhé.', share_limit: 'Bạn đã tạo 50 link. Xoá bớt link cũ rồi thử lại nhé.', duel_gone: 'Phòng đấu này đã đóng.', duel_full: 'Phòng đấu đã đủ hai người.', duel_running: 'Bạn đang có một trận chưa xong.', room_full: 'Phòng đã đủ người.',
};
const ERR_EN: Record<string, string> = {
  unauthorized: 'Please sign in first.', too_short: 'Too short.', too_fast: 'Slow down a little and try again.', forbidden: 'Not allowed.', not_found: 'Not found.',
  bad_code: 'Wrong class code.', bad_opponent: 'User not found (use their username).', own: 'You cannot vote for yourself.', blocked: 'Account blocked.', network: 'Network error.', bad_ref: 'Invalid id.', full: 'Class is full.',
  auth_required: 'Please sign in first.', ai_unavailable: 'AI is not configured on the server.', ai_bad_output: 'The AI answer was malformed, try again.', ai_error: 'AI is busy, try again soon.',
  already_submitted: 'Already submitted.', closed: 'Not open right now.', empty_bank: 'Not enough questions for this choice.', bad_input: 'Invalid input.', no_number: 'There is no number in that answer.', stale_question: 'This question changed in another tab. Reload the page.', bad_image: 'The picture could not be read or is too large.', unreadable_work: 'The AI could not read the working. Try a clearer photo.', too_few: 'At least 3 mistakes are needed.', limit: 'Too many tests in this class.', share_limit: 'You have 50 links. Delete some first.', duel_gone: 'This room is closed.', duel_full: 'This room is full.', duel_running: 'You have a duel in progress.', room_full: 'Room is full.',
};
export function errText(err: unknown, vi: boolean): string {
  const code = err instanceof ApiError ? err.code : 'generic';
  return (vi ? ERR_VI : ERR_EN)[code] ?? (vi ? 'Có lỗi xảy ra, thử lại sau.' : 'Something went wrong.');
}

export function timeAgo(iso: string, vi: boolean): string {
  const s = Math.max(0, (Date.now() - Date.parse(iso)) / 1000);
  const [n, u] = s < 60 ? [Math.floor(s), vi ? 'giây' : 's'] : s < 3600 ? [Math.floor(s / 60), vi ? 'phút' : 'min'] : s < 86400 ? [Math.floor(s / 3600), vi ? 'giờ' : 'h'] : [Math.floor(s / 86400), vi ? 'ngày' : 'd'];
  return vi ? `${n} ${u} trước` : `${n}${u} ago`;
}

export const UserChip: React.FC<{ u: PubUser; onOpen?: (username: string) => void; size?: number }> = ({ u, onOpen, size = 22 }) => (
  <button type="button" onClick={() => onOpen?.(u.username)} className="inline-flex items-center gap-1.5 text-sm text-slate-700 hover:text-blue-700">
    <Avatar name={u.displayName} imageUrl={u.avatarDataUrl || undefined} color={u.avatarColor || undefined} size={size} />
    <span className="font-medium">{u.displayName}</span>
    {u.isAdmin && <span className="rounded bg-amber-100 px-1 text-[10px] font-semibold text-amber-800">ADMIN</span>}
    {typeof u.rating === 'number' && <span className={`text-xs font-semibold ${ratingColor(u.rating)}`}>{u.rating}</span>}
  </button>
);

/* ------------------------------------------------------------------ */
/* Rating ranks in the style of Codeforces, CodeChef and AtCoder       */
/* ------------------------------------------------------------------ */
export type RatingStyle = 'cf' | 'cc' | 'ac';
export interface RankTier { min: number; vi: string; en: string; text: string; dot: string; stars?: number; special?: 'name' | 'god' }
const LEGEND_TEXT = 'bg-gradient-to-r from-red-600 via-fuchsia-600 to-violet-600 bg-clip-text text-transparent';
const GOD_TEXT = 'bg-gradient-to-r from-amber-500 via-rose-500 to-fuchsia-600 bg-clip-text text-transparent font-black';
/** Above 4000 every style uses the named tiers: the title is the user's own name, and the top player above 4500 is "The God of Coding". */
export const TOP_TIERS = (): RankTier[] => CF_TIERS.slice(0, 2);

/** Codeforces ranks and colours. */
export const CF_TIERS: RankTier[] = [
  { min: 4500, vi: 'The God of Coding', en: 'The God of Coding', text: GOD_TEXT, dot: 'bg-gradient-to-r from-amber-400 via-rose-500 to-fuchsia-600', special: 'god' },
  { min: 4000, vi: 'Huyền thoại (mang tên người dùng)', en: 'Named legend', text: LEGEND_TEXT, dot: 'bg-gradient-to-r from-red-600 to-fuchsia-600', special: 'name' },
  { min: 3000, vi: 'Đại kiện tướng huyền thoại', en: 'Legendary Grandmaster', text: 'text-red-700', dot: 'bg-red-700' },
  { min: 2500, vi: 'Đại kiện tướng tối cao', en: 'Supreme Grandmaster', text: 'text-red-600', dot: 'bg-red-600' },
  { min: 2400, vi: 'Đại kiện tướng', en: 'Grandmaster', text: 'text-red-600', dot: 'bg-red-500' },
  { min: 2300, vi: 'Kiện tướng quốc tế', en: 'International Master', text: 'text-orange-500', dot: 'bg-orange-500' },
  { min: 2100, vi: 'Kiện tướng', en: 'Master', text: 'text-orange-500', dot: 'bg-orange-400' },
  { min: 1900, vi: 'Ứng viên kiện tướng', en: 'Candidate Master', text: 'text-violet-600', dot: 'bg-violet-500' },
  { min: 1600, vi: 'Chuyên gia', en: 'Expert', text: 'text-blue-600', dot: 'bg-blue-500' },
  { min: 1400, vi: 'Thành thạo', en: 'Specialist', text: 'text-cyan-600', dot: 'bg-cyan-500' },
  { min: 1200, vi: 'Học viên', en: 'Pupil', text: 'text-green-600', dot: 'bg-green-500' },
  { min: -Infinity, vi: 'Tân binh', en: 'Newbie', text: 'text-slate-500', dot: 'bg-slate-400' },
];
/** CodeChef stars. */
export const CC_TIERS: RankTier[] = [
  { min: 2500, vi: '7 sao', en: '7★', text: 'text-red-600', dot: 'bg-red-600', stars: 7 },
  { min: 2200, vi: '6 sao', en: '6★', text: 'text-orange-500', dot: 'bg-orange-500', stars: 6 },
  { min: 2000, vi: '5 sao', en: '5★', text: 'text-amber-500', dot: 'bg-amber-400', stars: 5 },
  { min: 1800, vi: '4 sao', en: '4★', text: 'text-violet-600', dot: 'bg-violet-500', stars: 4 },
  { min: 1600, vi: '3 sao', en: '3★', text: 'text-blue-600', dot: 'bg-blue-500', stars: 3 },
  { min: 1400, vi: '2 sao', en: '2★', text: 'text-green-600', dot: 'bg-green-500', stars: 2 },
  { min: -Infinity, vi: '1 sao', en: '1★', text: 'text-slate-500', dot: 'bg-slate-400', stars: 1 },
];
/** AtCoder colours (AtCoder uses a lower scale; Principia maps its rating 1:1). */
export const AC_TIERS: RankTier[] = [
  { min: 2800, vi: 'Đỏ', en: 'Red', text: 'text-red-600', dot: 'bg-red-600' },
  { min: 2400, vi: 'Cam', en: 'Orange', text: 'text-orange-500', dot: 'bg-orange-500' },
  { min: 2000, vi: 'Vàng', en: 'Yellow', text: 'text-yellow-600', dot: 'bg-yellow-400' },
  { min: 1600, vi: 'Lam', en: 'Blue', text: 'text-blue-600', dot: 'bg-blue-600' },
  { min: 1200, vi: 'Xanh ngọc', en: 'Cyan', text: 'text-cyan-600', dot: 'bg-cyan-500' },
  { min: 800, vi: 'Xanh lá', en: 'Green', text: 'text-green-700', dot: 'bg-green-600' },
  { min: 400, vi: 'Nâu', en: 'Brown', text: 'text-amber-800', dot: 'bg-amber-700' },
  { min: -Infinity, vi: 'Xám', en: 'Gray', text: 'text-slate-500', dot: 'bg-slate-400' },
];
export const RATING_STYLES: Record<RatingStyle, { label: string; tiers: RankTier[] }> = {
  cf: { label: 'Codeforces', tiers: CF_TIERS },
  cc: { label: 'CodeChef', tiers: CC_TIERS },
  ac: { label: 'AtCoder', tiers: AC_TIERS },
};
export function rankOf(r: number, style: RatingStyle = 'cf', top = false): RankTier {
  if (r >= 4500 && top) return CF_TIERS[0];
  if (r >= 4000) return CF_TIERS[1];
  return RATING_STYLES[style].tiers.find((t) => r >= t.min && !t.special)!;
}
/** Rank title shown to users: the user's name above 4000, "The God of Coding <name>" for the top player above 4500. */
export function rankTitle(r: number, vi: boolean, opts: { style?: RatingStyle; name?: string; top?: boolean } = {}): string {
  const t = rankOf(r, opts.style ?? 'cf', opts.top);
  if (t.special === 'god') return `The God of Coding${opts.name ? ` ${opts.name}` : ''}`;
  if (t.special === 'name') return opts.name || (vi ? t.vi : t.en);
  return vi ? t.vi : t.en;
}
const STYLE_KEY = 'principia_rating_style_v1';
export function useRatingStyle(): [RatingStyle, (s: RatingStyle) => void] {
  const [style, setStyle] = React.useState<RatingStyle>(() => {
    try { const v = localStorage.getItem(STYLE_KEY); return v === 'cc' || v === 'ac' ? v : 'cf'; } catch { return 'cf'; }
  });
  const set = (s: RatingStyle) => { setStyle(s); try { localStorage.setItem(STYLE_KEY, s); } catch { /* ignore */ } };
  return [style, set];
}
/** A name coloured by rank; Legendary Grandmasters get the black first letter, like Codeforces. */
export const RatedName: React.FC<{ name: string; rating: number; style?: RatingStyle; className?: string; top?: boolean }> = ({ name, rating, style = 'cf', className = '', top = false }) => {
  const t = rankOf(rating, style, top);
  if (t.special === 'god') return <span className={`font-black ${t.text} ${className}`}>The God of Coding {name}</span>;
  if (t.special) return <span className={`font-bold ${t.text} ${className}`}>{name}</span>;
  if (style === 'cf' && rating >= 3000 && name) return <span className={`font-semibold ${t.text} ${className}`}><span className="text-slate-950 dark:text-white">{name[0]}</span>{name.slice(1)}</span>;
  return <span className={`font-semibold ${t.text} ${className}`}>{name}{style === 'cc' && t.stars ? <span className="ml-1 text-xs">{'★'.repeat(t.stars)}</span> : null}</span>;
};

export function ratingColor(r: number): string {
  return rankOf(r, 'cf').text;
}
export function ratingTitle(r: number, vi: boolean, name?: string, top?: boolean): string {
  return rankTitle(r, vi, { name, top });
}

export const SignInPrompt: React.FC<{ vi: boolean; text?: string }> = ({ vi, text }) => {
  const auth = useAuth();
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">
      <p>{text ?? (vi ? 'Đăng nhập để tham gia.' : 'Sign in to take part.')}</p>
      <button type="button" onClick={() => auth.openAuth('login')} className="mt-3 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">{vi ? 'Đăng nhập' : 'Sign in'}</button>
    </div>
  );
};
