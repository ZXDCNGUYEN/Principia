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
  already_submitted: 'Bạn đã nộp bài rồi.', closed: 'Kỳ thi chưa mở hoặc đã kết thúc.', empty_bank: 'Chưa đủ câu hỏi cho lựa chọn này.', bad_input: 'Thông tin chưa hợp lệ.', room_full: 'Phòng đã đủ người.',
};
const ERR_EN: Record<string, string> = {
  unauthorized: 'Please sign in first.', too_short: 'Too short.', too_fast: 'Slow down a little and try again.', forbidden: 'Not allowed.', not_found: 'Not found.',
  bad_code: 'Wrong class code.', bad_opponent: 'User not found (use their username).', own: 'You cannot vote for yourself.', blocked: 'Account blocked.', network: 'Network error.', bad_ref: 'Invalid id.', full: 'Class is full.',
  auth_required: 'Please sign in first.', ai_unavailable: 'AI is not configured on the server.', ai_bad_output: 'The AI answer was malformed, try again.', ai_error: 'AI is busy, try again soon.',
  already_submitted: 'Already submitted.', closed: 'Not open right now.', empty_bank: 'Not enough questions for this choice.', bad_input: 'Invalid input.', room_full: 'Room is full.',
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

export function ratingColor(r: number): string {
  return r >= 2100 ? 'text-rose-600' : r >= 1900 ? 'text-violet-600' : r >= 1600 ? 'text-blue-600' : r >= 1400 ? 'text-cyan-600' : r >= 1200 ? 'text-emerald-600' : 'text-slate-500';
}
export function ratingTitle(r: number, vi: boolean): string {
  const t: Array<[number, string, string]> = [[2100, 'Đại kiện tướng', 'Grandmaster'], [1900, 'Kiện tướng', 'Master'], [1600, 'Chuyên gia', 'Expert'], [1400, 'Thành thạo', 'Specialist'], [1200, 'Học viên', 'Pupil'], [0, 'Tân binh', 'Newbie']];
  const row = t.find(([m]) => r >= m)!;
  return vi ? row[1] : row[2];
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
