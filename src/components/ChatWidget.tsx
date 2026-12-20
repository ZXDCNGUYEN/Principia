/** Small floating chat where signed-in students discuss and help each other. */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CornerUpLeft, Loader2, LogIn, MessagesSquare, Minus, Send, ShieldCheck, Trash2, Users, X } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useI18n } from '../i18n/core';
import { CHAT_CHANNELS, chatApi, PracticeApiError, type ChatChannel, type ChatMessage } from '../practice/api';
import { MathText } from './MathText';

const SEEN_KEY = 'principia_chat_seen_v1';
const CHANNEL_KEY = 'principia_chat_channel_v1';
const OPEN_POLL_MS = 4000;
const CLOSED_POLL_MS = 45000;

const S = {
  vi: {
    title: 'Thảo luận', open: 'Mở khung thảo luận', close: 'Đóng', minimize: 'Thu nhỏ', online: '{n} người đang xem',
    channels: { general: 'Chung', math: 'Toán', physics: 'Lý', chemistry: 'Hóa', cs: 'Tin' } as Record<ChatChannel, string>,
    empty: 'Chưa có tin nhắn. Hãy hỏi bài hoặc chia sẻ mẹo học nhé!', placeholder: 'Nhập tin nhắn… (hỗ trợ $LaTeX$, Enter để gửi)',
    login: 'Đăng nhập để tham gia thảo luận', loginBtn: 'Đăng nhập', reply: 'Trả lời', replying: 'Đang trả lời {n}', del: 'Xoá',
    confirmDel: 'Bấm lần nữa để xoá', admin: 'Quản trị', rules: 'Lịch sự, không spam, không gửi đáp án bài thi đang diễn ra.',
    err: { too_fast: 'Bạn gửi nhanh quá, chờ chút nhé.', rate_limited: 'Bạn đã gửi nhiều tin trong 1 phút, thử lại sau.', blocked: 'Tài khoản của bạn đang bị hạn chế.', generic: 'Không gửi được, thử lại sau.' } as Record<string, string>,
  },
  en: {
    title: 'Discussion', open: 'Open discussion', close: 'Close', minimize: 'Minimise', online: '{n} viewing',
    channels: { general: 'General', math: 'Math', physics: 'Physics', chemistry: 'Chem', cs: 'CS' } as Record<ChatChannel, string>,
    empty: 'No messages yet. Ask a question or share a study tip!', placeholder: 'Type a message… ($LaTeX$ works, Enter to send)',
    login: 'Sign in to join the discussion', loginBtn: 'Sign in', reply: 'Reply', replying: 'Replying to {n}', del: 'Delete',
    confirmDel: 'Click again to delete', admin: 'Admin', rules: 'Be kind, no spam, no answers to live contests.',
    err: { too_fast: 'Slow down a little.', rate_limited: 'Too many messages this minute, try again soon.', blocked: 'Your account is restricted.', generic: 'Could not send, try again.' } as Record<string, string>,
  },
  zh: {
    title: '讨论区', open: '打开讨论区', close: '关闭', minimize: '最小化', online: '{n} 人在看',
    channels: { general: '综合', math: '数学', physics: '物理', chemistry: '化学', cs: '信息' } as Record<ChatChannel, string>,
    empty: '还没有消息。提个问题或分享学习技巧吧！', placeholder: '输入消息…（支持 $LaTeX$，回车发送）',
    login: '登录后参与讨论', loginBtn: '登录', reply: '回复', replying: '回复 {n}', del: '删除',
    confirmDel: '再点一次删除', admin: '管理员', rules: '文明交流，禁止刷屏，禁止泄露进行中比赛的答案。',
    err: { too_fast: '发送太快了，请稍等。', rate_limited: '一分钟内消息过多，请稍后再试。', blocked: '你的账号已被限制。', generic: '发送失败，请重试。' } as Record<string, string>,
  },
};

function readSeen(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) || '{}');
  } catch {
    return {};
  }
}

const COLORS = ['bg-blue-600', 'bg-emerald-600', 'bg-violet-600', 'bg-amber-600', 'bg-rose-600', 'bg-cyan-700', 'bg-indigo-600', 'bg-teal-600'];
const colorOf = (id: string) => COLORS[[...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % COLORS.length];
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || '?';

export const ChatWidget: React.FC = () => {
  const { lang } = useI18n();
  const s = S[lang === 'vi' ? 'vi' : lang === 'zh' ? 'zh' : 'en'];
  const auth = useAuth();
  const me = auth.user;
  const [open, setOpen] = useState(false);
  const [channel, setChannel] = useState<ChatChannel>(() => (localStorage.getItem(CHANNEL_KEY) as ChatChannel) || 'general');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [online, setOnline] = useState(0);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [unread, setUnread] = useState<Set<ChatChannel>>(new Set());
  const listRef = useRef<HTMLDivElement>(null);
  const lastId = useRef<string | undefined>(undefined);
  const stick = useRef(true);

  const markSeen = useCallback((ch: ChatChannel, id?: string) => {
    if (!id) return;
    const seen = readSeen();
    seen[ch] = id;
    localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
    setUnread((u) => {
      if (!u.has(ch)) return u;
      const n = new Set(u);
      n.delete(ch);
      return n;
    });
  }, []);

  // Unread dots: check channels' last message ids.
  useEffect(() => {
    let stop = false;
    const check = () =>
      chatApi
        .channels()
        .then((r) => {
          if (stop) return;
          const seen = readSeen();
          setUnread(new Set(r.channels.filter((c) => c.last && c.last.id !== seen[c.id] && !(open && c.id === channel)).map((c) => c.id)));
        })
        .catch(() => undefined);
    void check();
    const timer = window.setInterval(check, open ? OPEN_POLL_MS * 4 : CLOSED_POLL_MS);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, [open, channel]);

  // Messages of the open channel.
  useEffect(() => {
    if (!open) return;
    let stop = false;
    lastId.current = undefined;
    stick.current = true;
    setMessages([]);
    setLoading(true);
    const load = () =>
      chatApi
        .list(channel, lastId.current)
        .then((r) => {
          if (stop) return;
          setOnline(r.online);
          if (r.messages.length) {
            lastId.current = r.messages[r.messages.length - 1].id;
            setMessages((prev) => {
              const ids = new Set(prev.map((m) => m.id));
              return [...prev, ...r.messages.filter((m) => !ids.has(m.id))].slice(-200);
            });
            markSeen(channel, lastId.current);
          }
        })
        .catch(() => undefined)
        .finally(() => !stop && setLoading(false));
    void load();
    const timer = window.setInterval(load, OPEN_POLL_MS);
    localStorage.setItem(CHANNEL_KEY, channel);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, [open, channel, markSeen]);

  useEffect(() => {
    const el = listRef.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const send = async () => {
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError('');
    try {
      const r = await chatApi.send(channel, body, replyTo?.id);
      setText('');
      setReplyTo(null);
      stick.current = true;
      lastId.current = r.message.id;
      setMessages((prev) => [...prev, r.message]);
      markSeen(channel, r.message.id);
    } catch (e) {
      const code = e instanceof PracticeApiError ? e.code : 'generic';
      setError(s.err[code] ?? s.err.generic);
    } finally {
      setSending(false);
    }
  };

  const remove = async (id: string) => {
    if (confirmDel !== id) {
      setConfirmDel(id);
      window.setTimeout(() => setConfirmDel((c) => (c === id ? null : c)), 3000);
      return;
    }
    setConfirmDel(null);
    try {
      await chatApi.remove(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch {
      /* ignore */
    }
  };

  const time = (iso: string) => {
    const d = new Date(iso);
    const today = new Date().toDateString() === d.toDateString();
    return d.toLocaleString(lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-GB', today ? { hour: '2-digit', minute: '2-digit' } : { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={s.open}
        data-tour="chat"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-blue-700 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-900/20 transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300"
      >
        <MessagesSquare className="h-5 w-5" aria-hidden="true" />
        <span className="hidden sm:inline">{s.title}</span>
        {unread.size > 0 && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-rose-500 ring-2 ring-white" aria-hidden="true" />}
      </button>
    );
  }

  return (
    <section
      aria-label={s.title}
      className="fixed inset-x-2 bottom-2 z-40 flex h-[min(560px,80vh)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/20 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[380px]"
    >
      <header className="flex items-center gap-2 border-b border-slate-100 bg-blue-700 px-4 py-2.5 text-white">
        <MessagesSquare className="h-4 w-4" aria-hidden="true" />
        <h2 className="text-sm font-semibold">{s.title}</h2>
        <span className="ml-1 inline-flex items-center gap-1 text-[11px] text-blue-100">
          <Users className="h-3 w-3" aria-hidden="true" />
          {s.online.replace('{n}', String(Math.max(online, 1)))}
        </span>
        <button type="button" onClick={() => setOpen(false)} aria-label={s.minimize} className="ml-auto rounded-md p-1 hover:bg-white/15">
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-slate-100 px-2 py-1.5">
        {CHAT_CHANNELS.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={channel === c}
            onClick={() => setChannel(c)}
            className={`relative shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${channel === c ? 'bg-blue-50 text-blue-800 ring-1 ring-blue-200' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            # {s.channels[c]}
            {unread.has(c) && channel !== c && <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-rose-500" aria-hidden="true" />}
          </button>
        ))}
      </div>

      <div
        ref={listRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
        }}
        className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 px-3 py-3"
        aria-live="polite"
      >
        {loading && !messages.length && (
          <div className="flex justify-center py-8 text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          </div>
        )}
        {!loading && !messages.length && <p className="px-4 py-10 text-center text-sm text-slate-500">{s.empty}</p>}
        {messages.map((m) => {
          const mine = me?.id === m.userId;
          const canDelete = mine || !!me?.isAdmin;
          return (
            <article key={m.id} className="group flex gap-2">
              <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${colorOf(m.userId)}`} aria-hidden="true">
                {initials(m.displayName)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-1.5">
                  <span className={`text-[13px] font-semibold ${mine ? 'text-blue-800' : 'text-slate-900'}`}>{m.displayName}</span>
                  {m.isAdmin && (
                    <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1 text-[10px] font-semibold text-amber-800">
                      <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
                      {s.admin}
                    </span>
                  )}
                  <span className="text-[11px] text-slate-400">@{m.username} · {time(m.at)}</span>
                </div>
                {m.replyTo && (
                  <p className="mt-0.5 truncate border-l-2 border-slate-300 pl-2 text-[11px] text-slate-500">
                    {m.replyTo.displayName}: {m.replyTo.text}
                  </p>
                )}
                <div className="mt-0.5 break-words rounded-xl rounded-tl-sm bg-white px-2.5 py-1.5 text-[13px] text-slate-800 ring-1 ring-slate-200">
                  <MathText text={m.text} className="!space-y-1" />
                </div>
                <div className="mt-0.5 flex gap-2 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                  {me && (
                    <button type="button" onClick={() => setReplyTo(m)} className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-blue-700">
                      <CornerUpLeft className="h-3 w-3" aria-hidden="true" />
                      {s.reply}
                    </button>
                  )}
                  {canDelete && (
                    <button type="button" onClick={() => void remove(m.id)} className={`inline-flex items-center gap-1 text-[11px] ${confirmDel === m.id ? 'font-semibold text-rose-700' : 'text-slate-500 hover:text-rose-700'}`}>
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      {confirmDel === m.id ? s.confirmDel : s.del}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <footer className="border-t border-slate-100 bg-white p-2">
        {me ? (
          <>
            {replyTo && (
              <div className="mb-1.5 flex items-center gap-2 rounded-lg bg-blue-50 px-2 py-1 text-[11px] text-blue-800">
                <CornerUpLeft className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{s.replying.replace('{n}', replyTo.displayName)}: {replyTo.text}</span>
                <button type="button" onClick={() => setReplyTo(null)} aria-label={s.close} className="rounded p-0.5 hover:bg-blue-100">
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            )}
            {error && <p role="alert" className="mb-1.5 px-1 text-[11px] text-rose-700">{error}</p>}
            <div className="flex items-end gap-2">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, 1000))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void send();
                  }
                }}
                rows={1}
                placeholder={s.placeholder}
                aria-label={s.placeholder}
                className="max-h-28 min-h-[38px] flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2 text-[13px] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <button
                type="button"
                onClick={() => void send()}
                disabled={!text.trim() || sending}
                aria-label="Send"
                className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
            <p className="mt-1 px-1 text-[10px] text-slate-400">{s.rules}</p>
          </>
        ) : (
          <button
            type="button"
            onClick={() => auth.openAuth('login')}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {s.login}
          </button>
        )}
      </footer>
    </section>
  );
};

export default ChatWidget;
