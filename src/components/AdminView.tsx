import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Ban,
  Bot,
  CheckCircle2,
  Clock,
  Code2,
  Eye,
  Globe2,
  LogOut,
  MessageSquare,
  MessagesSquare,
  RefreshCw,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  Wrench,
  FileUp,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { AdminAiStats, AdminForum, AdminPaperImports, AdminProblems } from './AdminExtras';
import { useI18n } from '../i18n/core';

/* ------------------------------------------------------------------ */
/* Types mirrored from server/adminHub.ts                              */
/* ------------------------------------------------------------------ */

type Severity = 'info' | 'warn' | 'critical';
interface ActivityEvent {
  id: string; ts: string; type: string; severity: Severity; visitorId: string; ip: string;
  userId: string | null; username: string | null; method: string; path: string; status: number; ms: number; detail: string;
}
interface Overview {
  kpis: Record<string, number>;
  hours: Array<{ hour: string; requests: number; errors: number; ai: number; views: number }>;
  topPages: Array<{ page: string; views: number }>;
  alerts: Array<{ level: Severity; code: string; count?: number; detail?: string }>;
  recentImportant: ActivityEvent[];
  system: { uptimeSeconds: number; memoryMb: number; node: string; platform: string; loadAvg: number[]; dataDir: string; eventsStored: number; visitorsStored: number };
  settings: { maintenance: boolean; notice: string; noticeLevel: 'info' | 'warn' };
}
interface AdminUser {
  id: string; username: string; displayName: string; email: string | null; googleEmail: string | null; createdAt: string;
  lastSeen: string | null; online: boolean; sessions: number; isOwner: boolean; isAdmin: boolean;
  blocked: { at: string; by: string; reason: string } | null; aiCalls: number; codeRuns: number; pageViews: number;
}
interface Visitor {
  id: string; firstSeen: string; lastSeen: string; ip: string; userAgent: string; userId: string | null; username: string | null;
  pageViews: number; requests: number; lastPage: string; online: boolean; blocked: unknown; ipBlocked: unknown;
}
interface AuditEntry { ts: string; by: string; action: string; target: string; detail: string }

type Tab = 'overview' | 'activity' | 'users' | 'visitors' | 'feedback' | 'problems' | 'imports' | 'ai' | 'forum' | 'system';
interface Feedback { id: string; ts: string; category: 'bug' | 'idea' | 'content' | 'other'; message: string; page: string; contact: string; userId: string | null; username: string | null; visitorId: string; ip: string; status: 'new' | 'done' }

/* ------------------------------------------------------------------ */
/* Strings (admin pages are Vietnamese first, English fallback)        */
/* ------------------------------------------------------------------ */

const VI = {
  title: 'Trung tâm quản trị',
  subtitle: 'Theo dõi ai đang dùng web, họ làm gì, và các sự cố có ảnh hưởng đến web.',
  tabs: { overview: 'Tổng quan', activity: 'Hoạt động', users: 'Người dùng', visitors: 'Khách truy cập', feedback: 'Góp ý', problems: 'Bài code', imports: 'Tải đề PDF', ai: 'Thống kê AI', forum: 'Diễn đàn', system: 'Hệ thống' },
  fb: { new: 'Mới', done: 'Đã xử lý', markDone: 'Đánh dấu đã xử lý', reopen: 'Mở lại', del: 'Xoá', page: 'Trang', contact: 'Liên hệ', cats: { bug: 'Báo lỗi', idea: 'Ý tưởng', content: 'Sai nội dung', other: 'Khác' } as Record<string, string>, empty: 'Chưa có góp ý nào.' },
  refresh: 'Làm mới', auto: 'Tự làm mới 15 giây', updated: 'Cập nhật lúc {t}',
  kpi: {
    online: 'Đang online', visitors24: 'Khách 24 giờ', pageViews24: 'Lượt xem trang 24 giờ', usersTotal: 'Tài khoản',
    newUsers24: 'Đăng ký mới 24 giờ', logins24: 'Đăng nhập 24 giờ', loginFailed24: 'Đăng nhập sai 24 giờ',
    aiCalls24: 'Lượt gọi AI 24 giờ', aiErrors24: 'Lỗi AI 24 giờ', codeRuns24: 'Lượt chạy code 24 giờ',
    serverErrors24: 'Sự cố nghiêm trọng 24 giờ', p95ms: 'Thời gian phản hồi p95 (ms)', blocked: 'Đang bị chặn', feedbackNew: 'Góp ý chưa xử lý',
  } as Record<string, string>,
  traffic: 'Lưu lượng 24 giờ qua', requests: 'Yêu cầu', views: 'Xem trang', ai: 'Gọi AI', errors5xx: 'Lỗi 5xx',
  topPages: 'Trang được xem nhiều nhất', noData: 'Chưa có dữ liệu.',
  alerts: 'Cảnh báo ảnh hưởng đến web', noAlerts: 'Không có sự cố nào. Web đang hoạt động bình thường.',
  alert: {
    server_errors: '{n} lỗi máy chủ (5xx) trong 15 phút qua', ai_errors: 'Tỉ lệ lỗi AI cao: {n} lỗi trong 1 giờ qua (có thể hết hạn mức khoá Gemini)',
    brute_force: '{n} lần đăng nhập sai từ IP {d} trong 15 phút (nghi dò mật khẩu)', heavy_ai: '{d} gọi AI {n} lần trong 1 giờ (dùng quá nhiều)',
    memory: 'Bộ nhớ máy chủ cao: {n} MB', maintenance_on: 'Chế độ bảo trì đang bật: người dùng không gửi được yêu cầu mới',
  } as Record<string, string>,
  important: 'Sự kiện cần chú ý gần đây',
  filters: { all: 'Tất cả', auth: 'Tài khoản', ai: 'AI', page_view: 'Xem trang', code_run: 'Chạy code', server_error: 'Lỗi máy chủ' } as Record<string, string>,
  sevAll: 'Mọi mức độ', sev: { info: 'Thông tin', warn: 'Cần chú ý', critical: 'Nghiêm trọng' } as Record<string, string>,
  search: 'Tìm theo tên, IP, trang, chi tiết…',
  cols: { time: 'Thời gian', event: 'Hoạt động', who: 'Ai', ip: 'IP', detail: 'Chi tiết', status: 'Mã', ms: 'ms' },
  guest: 'Khách', showing: 'Đang hiện {n} sự kiện mới nhất (máy chủ lưu tối đa {total}).',
  ev: {
    page_view: 'Xem trang', login: 'Đăng nhập', login_google: 'Đăng nhập Google', login_failed: 'Đăng nhập sai', register: 'Đăng ký',
    register_failed: 'Đăng ký lỗi', logout: 'Đăng xuất', logout_all: 'Đăng xuất mọi thiết bị', account_recovered: 'Khôi phục tài khoản',
    recover_failed: 'Khôi phục thất bại', password_changed: 'Đổi mật khẩu', password_change_failed: 'Đổi mật khẩu lỗi',
    profile_updated: 'Sửa hồ sơ', account_deleted: 'Xoá tài khoản', data_sync: 'Đồng bộ dữ liệu', ai_tutor: 'Hỏi gia sư AI',
    ai_generate: 'Tạo bài bằng AI', ai_error: 'Lỗi AI', code_run: 'Chạy code', server_error: 'Lỗi máy chủ',
    blocked_request: 'Bị chặn truy cập', maintenance_block: 'Bị chặn do bảo trì', feedback: 'Gửi góp ý',
  } as Record<string, string>,
  u: {
    user: 'Tài khoản', email: 'Email', created: 'Ngày tạo', lastSeen: 'Hoạt động gần nhất', activity: 'Hoạt động',
    sessions: '{n} phiên', online: 'Online', owner: 'Chủ web', admin: 'Admin', blocked: 'Đã chặn', never: 'Chưa thấy',
    block: 'Chặn', unblock: 'Bỏ chặn', logout: 'Đăng xuất khỏi mọi máy', grant: 'Cấp quyền admin', revoke: 'Gỡ quyền admin',
    del: 'Xoá tài khoản', viewActivity: 'Xem hoạt động', reason: 'Lý do chặn (không bắt buộc):',
    confirmDelete: 'Xoá vĩnh viễn tài khoản @{u} cùng toàn bộ dữ liệu học? Không thể hoàn tác.',
    stats: '{ai} AI · {runs} code · {views} trang',
  },
  v: { visitor: 'Thiết bị', pages: 'Trang', last: 'Trang cuối', block: 'Chặn thiết bị', unblock: 'Bỏ chặn thiết bị', blockIp: 'Chặn IP', unblockIp: 'Bỏ chặn IP', ipBlocked: 'IP bị chặn' },
  s: {
    maintenance: 'Chế độ bảo trì', maintenanceHint: 'Khi bật, người dùng thường vẫn xem được web nhưng không gửi được bài, gọi AI, chạy code hay đăng ký. Admin vẫn dùng bình thường.',
    on: 'Đang bật', off: 'Đang tắt', turnOn: 'Bật bảo trì', turnOff: 'Tắt bảo trì',
    notice: 'Thông báo trên đầu trang', noticeHint: 'Hiện cho mọi người dùng. Để trống để ẩn.', level: 'Kiểu', info: 'Thông tin', warn: 'Cảnh báo', save: 'Lưu thông báo', saved: 'Đã lưu',
    server: 'Máy chủ', uptime: 'Thời gian chạy', memory: 'Bộ nhớ', load: 'Tải CPU', stored: 'Đã lưu {e} sự kiện, {v} thiết bị',
    audit: 'Nhật ký thao tác của admin', blockedIps: 'IP đang bị chặn', none: 'Không có.',
    storageNote: 'Lưu ý: gói Render miễn phí xoá ổ đĩa mỗi lần deploy, nên tài khoản và nhật ký sẽ mất sau mỗi lần cập nhật web.',
  },
  act: {
    block_user: 'chặn tài khoản', unblock_user: 'bỏ chặn tài khoản', force_logout: 'đăng xuất cưỡng bức', grant_admin: 'cấp quyền admin',
    revoke_admin: 'gỡ quyền admin', delete_user: 'xoá tài khoản', block_visitor: 'chặn thiết bị', unblock_visitor: 'bỏ chặn thiết bị',
    block_ip: 'chặn IP', unblock_ip: 'bỏ chặn IP', maintenance_on: 'bật bảo trì', maintenance_off: 'tắt bảo trì', notice_changed: 'đổi thông báo',
  } as Record<string, string>,
  errors: { owner_protected: 'Không thể thao tác lên tài khoản chủ web.', self: 'Không thể thao tác lên chính bạn.', owner_only: 'Chỉ chủ web mới cấp hoặc gỡ quyền admin.', forbidden: 'Bạn không có quyền admin.', generic: 'Thao tác thất bại.' } as Record<string, string>,
  denied: 'Trang này chỉ dành cho quản trị viên.',
};

type Str = typeof VI;

const EN: Str = {
  ...VI,
  title: 'Admin center',
  subtitle: 'See who is using the site, what they do, and any incident that affects the site.',
  tabs: { overview: 'Overview', activity: 'Activity', users: 'Users', visitors: 'Visitors', feedback: 'Feedback', problems: 'Problems', imports: 'Paper import', ai: 'AI usage', forum: 'Forum', system: 'System' },
  fb: { new: 'New', done: 'Resolved', markDone: 'Mark resolved', reopen: 'Reopen', del: 'Delete', page: 'Page', contact: 'Contact', cats: { bug: 'Bug', idea: 'Idea', content: 'Wrong content', other: 'Other' }, empty: 'No feedback yet.' },
  refresh: 'Refresh', auto: 'Auto-refresh every 15 s', updated: 'Updated {t}',
  kpi: {
    online: 'Online now', visitors24: 'Visitors 24h', pageViews24: 'Page views 24h', usersTotal: 'Accounts', newUsers24: 'New sign-ups 24h',
    logins24: 'Logins 24h', loginFailed24: 'Failed logins 24h', aiCalls24: 'AI calls 24h', aiErrors24: 'AI errors 24h', codeRuns24: 'Code runs 24h',
    serverErrors24: 'Critical events 24h', p95ms: 'p95 response (ms)', blocked: 'Blocked', feedbackNew: 'Open feedback',
  },
  traffic: 'Traffic, last 24 hours', requests: 'Requests', views: 'Page views', ai: 'AI calls', errors5xx: '5xx errors',
  topPages: 'Most viewed pages', noData: 'No data yet.', alerts: 'Alerts affecting the site', noAlerts: 'No incidents. The site is healthy.',
  alert: {
    server_errors: '{n} server errors (5xx) in the last 15 minutes', ai_errors: 'High AI error rate: {n} errors in the last hour (Gemini quota may be exhausted)',
    brute_force: '{n} failed logins from IP {d} in 15 minutes (possible password guessing)', heavy_ai: '{d} made {n} AI calls in one hour (heavy use)',
    memory: 'High server memory: {n} MB', maintenance_on: 'Maintenance mode is on: users cannot submit new requests',
  },
  important: 'Recent events that need attention',
  filters: { all: 'All', auth: 'Accounts', ai: 'AI', page_view: 'Page views', code_run: 'Code runs', server_error: 'Server errors' },
  sevAll: 'Any severity', sev: { info: 'Info', warn: 'Warning', critical: 'Critical' }, search: 'Search name, IP, page, detail…',
  cols: { time: 'Time', event: 'Activity', who: 'Who', ip: 'IP', detail: 'Detail', status: 'Code', ms: 'ms' },
  guest: 'Guest', showing: 'Showing the {n} newest events (server keeps up to {total}).',
  ev: {
    page_view: 'Page view', login: 'Login', login_google: 'Google login', login_failed: 'Failed login', register: 'Sign-up', register_failed: 'Sign-up error',
    logout: 'Logout', logout_all: 'Logout everywhere', account_recovered: 'Account recovered', recover_failed: 'Recovery failed', password_changed: 'Password changed',
    password_change_failed: 'Password change failed', profile_updated: 'Profile edited', account_deleted: 'Account deleted', data_sync: 'Data sync',
    ai_tutor: 'AI tutor', ai_generate: 'AI problem', ai_error: 'AI error', code_run: 'Code run', server_error: 'Server error',
    blocked_request: 'Blocked request', maintenance_block: 'Blocked by maintenance', feedback: 'Feedback sent',
  },
  u: {
    user: 'Account', email: 'Email', created: 'Created', lastSeen: 'Last active', activity: 'Activity', sessions: '{n} sessions', online: 'Online',
    owner: 'Owner', admin: 'Admin', blocked: 'Blocked', never: 'Never', block: 'Block', unblock: 'Unblock', logout: 'Log out everywhere',
    grant: 'Make admin', revoke: 'Remove admin', del: 'Delete account', viewActivity: 'View activity', reason: 'Reason (optional):',
    confirmDelete: 'Permanently delete @{u} and all study data? This cannot be undone.', stats: '{ai} AI · {runs} code · {views} pages',
  },
  v: { visitor: 'Device', pages: 'Pages', last: 'Last page', block: 'Block device', unblock: 'Unblock device', blockIp: 'Block IP', unblockIp: 'Unblock IP', ipBlocked: 'IP blocked' },
  s: {
    maintenance: 'Maintenance mode', maintenanceHint: 'When on, regular users can still browse but cannot submit problems, call AI, run code or sign up. Admins are not affected.',
    on: 'On', off: 'Off', turnOn: 'Turn on', turnOff: 'Turn off', notice: 'Site-wide notice', noticeHint: 'Shown to every visitor. Leave empty to hide.',
    level: 'Style', info: 'Info', warn: 'Warning', save: 'Save notice', saved: 'Saved', server: 'Server', uptime: 'Uptime', memory: 'Memory', load: 'CPU load',
    stored: '{e} events and {v} devices stored', audit: 'Admin action log', blockedIps: 'Blocked IPs', none: 'None.',
    storageNote: 'Note: Render’s free plan wipes the disk on every deploy, so accounts and logs are lost after each update.',
  },
  act: {
    block_user: 'blocked account', unblock_user: 'unblocked account', force_logout: 'forced logout', grant_admin: 'granted admin', revoke_admin: 'removed admin',
    delete_user: 'deleted account', block_visitor: 'blocked device', unblock_visitor: 'unblocked device', block_ip: 'blocked IP', unblock_ip: 'unblocked IP',
    maintenance_on: 'turned maintenance on', maintenance_off: 'turned maintenance off', notice_changed: 'changed notice',
  },
  errors: { owner_protected: 'Owner accounts cannot be changed.', self: 'You cannot do this to yourself.', owner_only: 'Only owners can grant or remove admin.', forbidden: 'You are not an admin.', generic: 'Action failed.' },
  denied: 'This page is for administrators only.',
};

/* ------------------------------------------------------------------ */

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

function useFmt(lang: string) {
  return useMemo(() => {
    const loc = lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-GB';
    const dt = new Intl.DateTimeFormat(loc, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const rel = new Intl.RelativeTimeFormat(loc, { numeric: 'auto' });
    return {
      date: (iso: string | null) => (iso ? dt.format(new Date(iso)) : '—'),
      ago: (iso: string | null) => {
        if (!iso) return '—';
        const s = Math.round((Date.parse(iso) - Date.now()) / 1000);
        const a = Math.abs(s);
        if (a < 60) return rel.format(s, 'second');
        if (a < 3600) return rel.format(Math.round(s / 60), 'minute');
        if (a < 86400) return rel.format(Math.round(s / 3600), 'hour');
        return rel.format(Math.round(s / 86400), 'day');
      },
      duration: (sec: number) => {
        const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60);
        return `${d ? `${d}d ` : ''}${h}h ${m}m`;
      },
    };
  }, [lang]);
}

const SEV_STYLE: Record<Severity, string> = {
  info: 'bg-slate-100 text-slate-600',
  warn: 'bg-amber-100 text-amber-800',
  critical: 'bg-rose-100 text-rose-700',
};

function Card({ title, children, icon: Icon, aside }: { title: string; children: React.ReactNode; icon?: React.ComponentType<{ className?: string }>; aside?: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-950">{Icon && <Icon className="h-4 w-4 text-blue-600" aria-hidden="true" />}{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function EventTable({ events, s, fmt, onWho }: { events: ActivityEvent[]; s: Str; fmt: ReturnType<typeof useFmt>; onWho?: (e: ActivityEvent) => void }) {
  if (!events.length) return <p className="text-sm text-slate-500">{s.noData}</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-slate-500">
          <tr className="border-b border-slate-200">
            <th className="py-2 pr-3 font-semibold">{s.cols.time}</th>
            <th className="py-2 pr-3 font-semibold">{s.cols.event}</th>
            <th className="py-2 pr-3 font-semibold">{s.cols.who}</th>
            <th className="py-2 pr-3 font-semibold">{s.cols.detail}</th>
            <th className="py-2 pr-3 font-semibold">{s.cols.ip}</th>
            <th className="py-2 pr-3 text-right font-semibold">{s.cols.status}</th>
            <th className="py-2 text-right font-semibold">{s.cols.ms}</th>
          </tr>
        </thead>
        <tbody>
          {events.map((e) => (
            <tr key={e.id} className="border-b border-slate-100 last:border-0">
              <td className="whitespace-nowrap py-2 pr-3 font-mono text-xs text-slate-500" title={e.ts}>{fmt.date(e.ts)}</td>
              <td className="py-2 pr-3">
                <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${SEV_STYLE[e.severity]}`}>{s.ev[e.type] ?? e.type}</span>
              </td>
              <td className="py-2 pr-3">
                <button type="button" disabled={!onWho} onClick={() => onWho?.(e)} className="text-left text-slate-900 hover:text-blue-700 hover:underline disabled:no-underline">
                  {e.username ? `@${e.username}` : <span className="text-slate-500">{s.guest} · {e.visitorId.slice(0, 6)}</span>}
                </button>
              </td>
              <td className="max-w-[260px] truncate py-2 pr-3 text-slate-700" title={e.detail}>{e.detail || '—'}</td>
              <td className="whitespace-nowrap py-2 pr-3 font-mono text-xs text-slate-500">{e.ip || '—'}</td>
              <td className={`py-2 pr-3 text-right font-mono text-xs ${e.status >= 500 ? 'text-rose-600' : e.status >= 400 ? 'text-amber-700' : 'text-slate-500'}`}>{e.status}</td>
              <td className="py-2 text-right font-mono text-xs text-slate-500">{e.ms}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TrafficChart({ hours, s }: { hours: Overview['hours']; s: Str }) {
  const max = Math.max(1, ...hours.map((h) => h.requests));
  return (
    <div>
      <div className="flex h-36 items-end gap-[3px]" role="img" aria-label={s.traffic}>
        {hours.map((h) => (
          <div key={h.hour} className="group relative flex h-full flex-1 flex-col justify-end" title={`${new Date(h.hour).getHours()}:00 · ${s.requests} ${h.requests} · ${s.views} ${h.views} · ${s.ai} ${h.ai} · ${s.errors5xx} ${h.errors}`}>
            <div className="w-full rounded-t-sm bg-blue-500/80 group-hover:bg-blue-600" style={{ height: `${(h.requests / max) * 100}%`, minHeight: h.requests ? 2 : 0 }} />
            {h.errors > 0 && <div className="absolute inset-x-0 bottom-0 rounded-t-sm bg-rose-500" style={{ height: `${Math.max(3, (h.errors / max) * 100)}%` }} />}
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
        <span>-24h</span><span>-18h</span><span>-12h</span><span>-6h</span><span>{new Date().getHours()}:00</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-blue-500" />{s.requests}: {hours.reduce((a, h) => a + h.requests, 0)}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />{s.errors5xx}: {hours.reduce((a, h) => a + h.errors, 0)}</span>
        <span>{s.views}: {hours.reduce((a, h) => a + h.views, 0)}</span>
        <span>{s.ai}: {hours.reduce((a, h) => a + h.ai, 0)}</span>
      </div>
    </div>
  );
}

const KPI_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  online: Activity, visitors24: Globe2, pageViews24: Eye, usersTotal: Users, newUsers24: UserCheck, logins24: CheckCircle2,
  loginFailed24: ShieldAlert, feedbackNew: MessageSquare, aiCalls24: Bot, aiErrors24: AlertTriangle, codeRuns24: Code2, serverErrors24: ShieldAlert, p95ms: Clock, blocked: Ban,
};
const KPI_BAD = new Set(['loginFailed24', 'aiErrors24', 'serverErrors24', 'blocked', 'feedbackNew']);

export const AdminView: React.FC<{ onOpenPage?: (page: 'home') => void }> = () => {
  const { user, authRequest } = useAuth();
  const { lang } = useI18n();
  const s = lang === 'vi' ? VI : EN;
  const fmt = useFmt(lang);
  const [tab, setTab] = useState<Tab>('overview');
  const [overview, setOverview] = useState<Overview | null>(null);
  const [events, setEvents] = useState<{ events: ActivityEvent[]; total: number } | null>(null);
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [visitors, setVisitors] = useState<Visitor[] | null>(null);
  const [feedback, setFeedback] = useState<Feedback[] | null>(null);
  const [sys, setSys] = useState<{ settings: Overview['settings']; audit: AuditEntry[]; blockedIps: Record<string, { at: string; by: string; reason: string }> } | null>(null);
  const [filter, setFilter] = useState('all');
  const [severity, setSeverity] = useState('');
  const [query, setQuery] = useState('');
  const [whoFilter, setWhoFilter] = useState<{ userId?: string; visitorId?: string; label: string } | null>(null);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [noticeLevel, setNoticeLevel] = useState<'info' | 'warn'>('info');
  const [savedFlash, setSavedFlash] = useState(false);

  const fail = useCallback((err: unknown) => {
    const code = (err as { code?: string })?.code ?? 'generic';
    setError(s.errors[code] ?? s.errors.generic);
    window.setTimeout(() => setError(''), 5000);
  }, [s]);

  const load = useCallback(async () => {
    if (!user?.isAdmin) return;
    setBusy(true);
    try {
      if (tab === 'overview') setOverview(await authRequest<Overview>('/api/admin/overview'));
      if (tab === 'activity') {
        const p = new URLSearchParams({ limit: '300' });
        if (filter !== 'all') p.set('type', filter);
        if (severity) p.set('severity', severity);
        if (query.trim()) p.set('q', query.trim());
        if (whoFilter?.userId) p.set('userId', whoFilter.userId);
        if (whoFilter?.visitorId) p.set('visitorId', whoFilter.visitorId);
        setEvents(await authRequest(`/api/admin/events?${p}`));
      }
      if (tab === 'users') setUsers((await authRequest<{ users: AdminUser[] }>('/api/admin/users')).users);
      if (tab === 'feedback') setFeedback((await authRequest<{ feedback: Feedback[] }>('/api/admin/feedback')).feedback);
      if (tab === 'visitors') setVisitors((await authRequest<{ visitors: Visitor[] }>('/api/admin/visitors')).visitors);
      if (tab === 'system') {
        const [o, st] = await Promise.all([authRequest<Overview>('/api/admin/overview'), authRequest<NonNullable<typeof sys>>('/api/admin/settings')]);
        setOverview(o);
        setSys(st);
      }
      setUpdatedAt(new Date());
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }, [authRequest, tab, filter, severity, query, whoFilter, user?.isAdmin, fail]);

  useEffect(() => {
    void load();
    const id = window.setInterval(() => void load(), 15000);
    return () => window.clearInterval(id);
  }, [load]);

  useEffect(() => {
    if (sys) {
      setNotice(sys.settings.notice);
      setNoticeLevel(sys.settings.noticeLevel);
    }
  }, [sys]);

  const act = async (path: string, body?: unknown, method = 'POST') => {
    try {
      await authRequest(path, { method, body });
      await load();
    } catch (err) {
      fail(err);
    }
  };

  const showActivityFor = (who: { userId?: string; visitorId?: string; label: string }) => {
    setWhoFilter(who);
    setFilter('all');
    setSeverity('');
    setQuery('');
    setTab('activity');
  };

  if (!user?.isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
        <p className="mt-3 text-slate-700">{s.denied}</p>
      </div>
    );
  }

  const tabs: Array<[Tab, React.ComponentType<{ className?: string }>]> = [
    ['overview', Activity], ['activity', Clock], ['users', Users], ['visitors', Globe2], ['feedback', MessageSquare], ['problems', Code2], ['imports', FileUp], ['ai', Bot], ['forum', MessagesSquare], ['system', Server],
  ];

  const btn = 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40';
  const btnDanger = 'inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50';

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-1 rounded-xl bg-blue-700 p-2 text-white"><ShieldCheck className="h-5 w-5" aria-hidden="true" /></span>
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950">{s.title}</h1>
            <p className="mt-1 text-sm text-slate-600">{s.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>{s.auto}{updatedAt ? ` · ${fill(s.updated, { t: updatedAt.toLocaleTimeString() })}` : ''}</span>
          <button type="button" onClick={() => void load()} className={btn} disabled={busy}>
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />{s.refresh}
          </button>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-1.5" role="tablist">
        {tabs.map(([id, Icon]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => { setTab(id); if (id !== 'activity') setWhoFilter(null); }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${tab === id ? 'bg-blue-700 text-white' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>
            <Icon className="h-4 w-4" aria-hidden="true" />{s.tabs[id]}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-700">{error}</p>}

      {tab === 'overview' && overview && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-7">
            {Object.entries(overview.kpis).map(([k, v]) => {
              const Icon = KPI_ICON[k] ?? Activity;
              const bad = KPI_BAD.has(k) && v > 0;
              return (
                <div key={k} className={`rounded-xl border p-3 ${bad ? 'border-rose-200 bg-rose-50/60' : 'border-slate-200 bg-white'}`}>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500"><Icon className={`h-3.5 w-3.5 ${bad ? 'text-rose-600' : 'text-blue-600'}`} aria-hidden="true" />{s.kpi[k] ?? k}</div>
                  <div className={`mt-1 font-mono text-2xl font-semibold ${bad ? 'text-rose-700' : 'text-slate-950'}`}>{v.toLocaleString()}</div>
                </div>
              );
            })}
          </div>

          <Card title={s.alerts} icon={AlertTriangle}>
            {overview.alerts.length === 0 ? (
              <p className="flex items-center gap-2 text-sm text-emerald-700"><CheckCircle2 className="h-4 w-4" aria-hidden="true" />{s.noAlerts}</p>
            ) : (
              <ul className="space-y-2">
                {overview.alerts.map((a, i) => (
                  <li key={i} className={`flex items-start gap-2 rounded-lg px-3 py-2 text-sm ${a.level === 'critical' ? 'bg-rose-50 text-rose-800' : 'bg-amber-50 text-amber-900'}`}>
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {fill(s.alert[a.code] ?? a.code, { n: a.count ?? '', d: a.detail ?? '' })}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
            <Card title={s.traffic} icon={Activity}><TrafficChart hours={overview.hours} s={s} /></Card>
            <Card title={s.topPages} icon={Eye}>
              {overview.topPages.length === 0 ? <p className="text-sm text-slate-500">{s.noData}</p> : (
                <ol className="space-y-1.5">
                  {overview.topPages.map((p) => {
                    const max = overview.topPages[0].views;
                    return (
                      <li key={p.page} className="text-sm">
                        <div className="flex justify-between gap-2"><span className="truncate font-mono text-xs text-slate-700">{p.page}</span><span className="font-mono text-xs text-slate-500">{p.views}</span></div>
                        <div className="mt-0.5 h-1.5 rounded-full bg-slate-100"><div className="h-1.5 rounded-full bg-blue-500" style={{ width: `${(p.views / max) * 100}%` }} /></div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </Card>
          </div>

          <Card title={s.important} icon={ShieldAlert}>
            <EventTable events={overview.recentImportant} s={s} fmt={fmt} onWho={(e) => showActivityFor(e.userId ? { userId: e.userId, label: `@${e.username}` } : { visitorId: e.visitorId, label: e.visitorId.slice(0, 6) })} />
          </Card>
        </div>
      )}

      {tab === 'activity' && (
        <Card title={s.tabs.activity} icon={Clock} aside={events && <span className="text-xs text-slate-500">{fill(s.showing, { n: events.events.length, total: 5000 })}</span>}>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {Object.keys(s.filters).map((f) => (
              <button key={f} type="button" onClick={() => setFilter(f)} className={`rounded-full px-3 py-1 text-xs font-semibold ${filter === f ? 'bg-blue-700 text-white' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>{s.filters[f]}</button>
            ))}
            <select value={severity} onChange={(e) => setSeverity(e.target.value)} className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700">
              <option value="">{s.sevAll}</option>
              {(['info', 'warn', 'critical'] as const).map((v) => <option key={v} value={v}>{s.sev[v]}</option>)}
            </select>
            <label className="relative ml-auto">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-4 w-4 text-slate-400" aria-hidden="true" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={s.search} className="h-8 w-64 rounded-lg border border-slate-200 bg-white pl-8 pr-2 text-xs text-slate-900 outline-none focus:border-blue-500" />
            </label>
          </div>
          {whoFilter && (
            <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
              {s.cols.who}: {whoFilter.label}
              <button type="button" onClick={() => setWhoFilter(null)} className="text-blue-600 hover:text-blue-900" aria-label="×">×</button>
            </p>
          )}
          {events && <EventTable events={events.events} s={s} fmt={fmt} onWho={(e) => showActivityFor(e.userId ? { userId: e.userId, label: `@${e.username}` } : { visitorId: e.visitorId, label: e.visitorId.slice(0, 6) })} />}
        </Card>
      )}

      {tab === 'users' && users && (
        <Card title={`${s.tabs.users} (${users.length})`} icon={Users}>
          <div className="divide-y divide-slate-100">
            {users.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="min-w-[220px] flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-slate-950">{u.displayName}</span>
                    <span className="text-sm text-slate-500">@{u.username}</span>
                    {u.online && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">{s.u.online}</span>}
                    {u.isOwner && <span className="rounded-full bg-blue-700 px-2 py-0.5 text-[11px] font-semibold text-white">{s.u.owner}</span>}
                    {!u.isOwner && u.isAdmin && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-800">{s.u.admin}</span>}
                    {u.blocked && <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700" title={u.blocked.reason}>{s.u.blocked}</span>}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {u.email || u.googleEmail || '—'} · {s.u.created} {fmt.date(u.createdAt)} · {s.u.lastSeen} {u.lastSeen ? fmt.ago(u.lastSeen) : s.u.never} · {fill(s.u.sessions, { n: u.sessions })}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">{fill(s.u.stats, { ai: u.aiCalls, runs: u.codeRuns, views: u.pageViews })}</div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" className={btn} onClick={() => showActivityFor({ userId: u.id, label: `@${u.username}` })}><Eye className="h-3.5 w-3.5" aria-hidden="true" />{s.u.viewActivity}</button>
                  {u.id !== user.id && !u.isOwner && (
                    <>
                      <button type="button" className={btn} onClick={() => void act(`/api/admin/users/${u.id}/logout`)}><LogOut className="h-3.5 w-3.5" aria-hidden="true" />{s.u.logout}</button>
                      {u.blocked ? (
                        <button type="button" className={btn} onClick={() => void act(`/api/admin/users/${u.id}/block`, { blocked: false })}><CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />{s.u.unblock}</button>
                      ) : (
                        <button type="button" className={btnDanger} onClick={() => { const reason = window.prompt(s.u.reason) ?? null; if (reason !== null) void act(`/api/admin/users/${u.id}/block`, { blocked: true, reason }); }}><Ban className="h-3.5 w-3.5" aria-hidden="true" />{s.u.block}</button>
                      )}
                      {user.isOwner && (
                        <button type="button" className={btn} onClick={() => void act(`/api/admin/users/${u.id}/role`, { admin: !u.isAdmin })}><ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />{u.isAdmin ? s.u.revoke : s.u.grant}</button>
                      )}
                      <button type="button" className={btnDanger} onClick={() => { if (window.confirm(fill(s.u.confirmDelete, { u: u.username }))) void act(`/api/admin/users/${u.id}`, undefined, 'DELETE'); }}><Trash2 className="h-3.5 w-3.5" aria-hidden="true" />{s.u.del}</button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'visitors' && visitors && (
        <Card title={`${s.tabs.visitors} (${visitors.length})`} icon={Globe2}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="py-2 pr-3 font-semibold">{s.v.visitor}</th>
                  <th className="py-2 pr-3 font-semibold">{s.cols.who}</th>
                  <th className="py-2 pr-3 font-semibold">{s.cols.ip}</th>
                  <th className="py-2 pr-3 font-semibold">{s.u.lastSeen}</th>
                  <th className="py-2 pr-3 font-semibold">{s.v.pages}</th>
                  <th className="py-2 pr-3 font-semibold">{s.v.last}</th>
                  <th className="py-2 font-semibold" />
                </tr>
              </thead>
              <tbody>
                {visitors.map((v) => (
                  <tr key={v.id} className="border-b border-slate-100 align-top last:border-0">
                    <td className="py-2 pr-3">
                      <div className="flex items-center gap-1.5 font-mono text-xs text-slate-800">
                        {v.online && <span className="h-2 w-2 rounded-full bg-emerald-500" aria-label={s.u.online} />}{v.id.slice(0, 10)}
                      </div>
                      <div className="max-w-[260px] truncate text-[11px] text-slate-500" title={v.userAgent}>{v.userAgent || '—'}</div>
                    </td>
                    <td className="py-2 pr-3 text-slate-800">{v.username ? `@${v.username}` : <span className="text-slate-500">{s.guest}</span>}</td>
                    <td className="py-2 pr-3 font-mono text-xs text-slate-600">{v.ip}{v.ipBlocked ? <span className="ml-1 rounded bg-rose-100 px-1 text-rose-700">{s.v.ipBlocked}</span> : null}</td>
                    <td className="py-2 pr-3 text-xs text-slate-600" title={v.lastSeen}>{fmt.ago(v.lastSeen)}</td>
                    <td className="py-2 pr-3 font-mono text-xs text-slate-600">{v.pageViews}</td>
                    <td className="py-2 pr-3 font-mono text-xs text-slate-600">{v.lastPage || '—'}</td>
                    <td className="py-2">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <button type="button" className={btn} onClick={() => showActivityFor({ visitorId: v.id, label: v.id.slice(0, 6) })}><Eye className="h-3.5 w-3.5" aria-hidden="true" /></button>
                        <button type="button" className={v.blocked ? btn : btnDanger} onClick={() => void act(`/api/admin/visitors/${v.id}/block`, { blocked: !v.blocked })}><Ban className="h-3.5 w-3.5" aria-hidden="true" />{v.blocked ? s.v.unblock : s.v.block}</button>
                        <button type="button" className={v.ipBlocked ? btn : btnDanger} onClick={() => void act(`/api/admin/visitors/${v.id}/block`, { blocked: !v.ipBlocked, ip: true })}>{v.ipBlocked ? s.v.unblockIp : s.v.blockIp}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'feedback' && feedback && (
        <Card title={`${s.tabs.feedback} (${feedback.filter((f) => f.status === 'new').length} ${s.fb.new.toLowerCase()})`} icon={MessageSquare}>
          {feedback.length === 0 ? <p className="text-sm text-slate-500">{s.fb.empty}</p> : (
            <ul className="divide-y divide-slate-100">
              {feedback.map((f) => (
                <li key={f.id} className={`py-3 ${f.status === 'done' ? 'opacity-60' : ''}`}>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`rounded-full px-2 py-0.5 font-semibold ${f.category === 'bug' ? 'bg-rose-100 text-rose-700' : f.category === 'idea' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'}`}>{s.fb.cats[f.category]}</span>
                    <span className={`rounded-full px-2 py-0.5 font-semibold ${f.status === 'new' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'}`}>{f.status === 'new' ? s.fb.new : s.fb.done}</span>
                    <span className="font-semibold text-slate-900">{f.username ? `@${f.username}` : `${s.guest} · ${f.visitorId.slice(0, 6)}`}</span>
                    <span className="text-slate-500">{fmt.date(f.ts)}</span>
                    {f.page && <span className="font-mono text-slate-500">{s.fb.page}: {f.page}</span>}
                    {f.contact && <span className="text-slate-600">{s.fb.contact}: {f.contact}</span>}
                  </div>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm text-slate-800">{f.message}</p>
                  <div className="mt-2 flex gap-1.5">
                    <button type="button" className={btn} onClick={() => void act(`/api/admin/feedback/${f.id}`, { status: f.status === 'new' ? 'done' : 'new' })}><CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />{f.status === 'new' ? s.fb.markDone : s.fb.reopen}</button>
                    <button type="button" className={btnDanger} onClick={() => void act(`/api/admin/feedback/${f.id}`, { delete: true })}><Trash2 className="h-3.5 w-3.5" aria-hidden="true" />{s.fb.del}</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === 'problems' && <AdminProblems vi={lang === 'vi'} />}
      {tab === 'imports' && <AdminPaperImports vi={lang === 'vi'} />}
      {tab === 'ai' && <AdminAiStats vi={lang === 'vi'} />}
      {tab === 'forum' && <AdminForum vi={lang === 'vi'} />}
      {tab === 'system' && sys && overview && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card title={s.s.maintenance} icon={Wrench} aside={<span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${sys.settings.maintenance ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'}`}>{sys.settings.maintenance ? s.s.on : s.s.off}</span>}>
            <p className="mb-3 text-sm text-slate-600">{s.s.maintenanceHint}</p>
            <button type="button" onClick={() => void act('/api/admin/settings', { maintenance: !sys.settings.maintenance })} className={sys.settings.maintenance ? btn : btnDanger}>
              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />{sys.settings.maintenance ? s.s.turnOff : s.s.turnOn}
            </button>
            <div className="mt-5 border-t border-slate-100 pt-4">
              <label htmlFor="admin-notice" className="block text-sm font-semibold text-slate-900">{s.s.notice}</label>
              <p className="mb-2 text-xs text-slate-500">{s.s.noticeHint}</p>
              <textarea id="admin-notice" value={notice} onChange={(e) => setNotice(e.target.value)} rows={2} maxLength={300} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500" />
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs text-slate-600">{s.s.level}</span>
                <select value={noticeLevel} onChange={(e) => setNoticeLevel(e.target.value as 'info' | 'warn')} className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700">
                  <option value="info">{s.s.info}</option><option value="warn">{s.s.warn}</option>
                </select>
                <button type="button" className="ml-auto rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800" onClick={async () => { await act('/api/admin/settings', { notice, noticeLevel }); setSavedFlash(true); window.setTimeout(() => setSavedFlash(false), 2000); }}>
                  {savedFlash ? s.s.saved : s.s.save}
                </button>
              </div>
            </div>
          </Card>

          <Card title={s.s.server} icon={Server}>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-xs text-slate-500">{s.s.uptime}</dt><dd className="font-mono text-slate-900">{fmt.duration(overview.system.uptimeSeconds)}</dd></div>
              <div><dt className="text-xs text-slate-500">{s.s.memory}</dt><dd className="font-mono text-slate-900">{overview.system.memoryMb} MB</dd></div>
              <div><dt className="text-xs text-slate-500">{s.s.load}</dt><dd className="font-mono text-slate-900">{overview.system.loadAvg.join(' / ')}</dd></div>
              <div><dt className="text-xs text-slate-500">Node</dt><dd className="font-mono text-slate-900">{overview.system.node}</dd></div>
              <div className="col-span-2"><dt className="text-xs text-slate-500">{s.kpi.p95ms}</dt><dd className="font-mono text-slate-900">{overview.kpis.p95ms}</dd></div>
              <div className="col-span-2 text-xs text-slate-500">{fill(s.s.stored, { e: overview.system.eventsStored, v: overview.system.visitorsStored })}</div>
            </dl>
            <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">{s.s.storageNote}</p>
            <div className="mt-4 border-t border-slate-100 pt-3">
              <p className="mb-2 text-sm font-semibold text-slate-900">{s.s.blockedIps}</p>
              {Object.keys(sys.blockedIps).length === 0 ? <p className="text-xs text-slate-500">{s.s.none}</p> : (
                <ul className="space-y-1">
                  {Object.entries(sys.blockedIps).map(([ip, b]) => (
                    <li key={ip} className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-slate-800">{ip}</span>
                      <span className="text-slate-500">{b.by} · {fmt.ago(b.at)}</span>
                      <button type="button" className={btn} onClick={() => void act('/api/admin/ips/unblock', { ip })}>{s.v.unblockIp}</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>

          <div className="lg:col-span-2">
            <Card title={s.s.audit} icon={ShieldCheck}>
              {sys.audit.length === 0 ? <p className="text-sm text-slate-500">{s.s.none}</p> : (
                <ul className="divide-y divide-slate-100 text-sm">
                  {sys.audit.map((a, i) => (
                    <li key={i} className="flex flex-wrap items-baseline gap-2 py-2">
                      <span className="font-mono text-xs text-slate-500">{fmt.date(a.ts)}</span>
                      <span className="font-semibold text-slate-900">@{a.by}</span>
                      <span className="text-slate-700">{s.act[a.action] ?? a.action}</span>
                      <span className="font-mono text-xs text-slate-600">{a.target}</span>
                      {a.detail && <span className="text-xs text-slate-500">“{a.detail}”</span>}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminView;
