import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, BellRing, Brain, MessageSquare, Swords, Trophy, Users } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { useApi, timeAgo } from '../community/shared';
import { load as loadCards } from '../flashcards/srs';

interface Note { id: string; kind: string; text: string; link: string; at: string; read?: boolean }
const ICON: Record<string, React.ComponentType<{ className?: string }>> = { answer: MessageSquare, accepted: MessageSquare, duel: Swords, rating: Trophy, class: Users, assignment: Users };
const POLL_MS = 60_000;

export const NotificationBell: React.FC = () => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const api = useApi();
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [unread, setUnread] = useState(0);
  const [perm, setPerm] = useState<NotificationPermission | 'unsupported'>(() => ('Notification' in window ? Notification.permission : 'unsupported'));
  const seen = useRef<Set<string> | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const dueCards = (() => { const s = loadCards(); const now = Date.now(); return Object.values(s.states).filter((c) => c.due <= now).length; })();

  const poll = useCallback(() => {
    api<{ notifications: Note[]; unread: number }>('/api/notifications').then((r) => {
      setNotes(r.notifications);
      setUnread(r.unread);
      // Desktop/phone notification for anything new since the last poll.
      if (seen.current && 'Notification' in window && Notification.permission === 'granted' && document.visibilityState !== 'visible') {
        for (const n of r.notifications) if (!n.read && !seen.current.has(n.id)) {
          const note = new Notification('Principia', { body: n.text, icon: '/icon-192.png', tag: n.id });
          note.onclick = () => { window.focus(); window.location.hash = n.link.replace(/^#/, ''); };
        }
      }
      seen.current = new Set(r.notifications.map((n) => n.id));
    }).catch(() => undefined);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    poll();
    const t = window.setInterval(poll, POLL_MS);
    return () => window.clearInterval(t);
  }, [poll]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const toggle = () => {
    setOpen((o) => !o);
    if (!open && unread) { setUnread(0); void api('/api/notifications/read', { method: 'POST' }).catch(() => undefined); }
  };
  const go = (link: string) => { setOpen(false); window.location.hash = link.replace(/^#/, ''); };
  const badge = unread + (dueCards > 0 ? 1 : 0);

  return (
    <div className="relative" ref={box}>
      <button type="button" onClick={toggle} aria-label={vi ? `Thông báo (${badge} mới)` : `Notifications (${badge} new)`} aria-expanded={open}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50">
        {badge ? <BellRing className="h-4 w-4" aria-hidden="true" /> : <Bell className="h-4 w-4" aria-hidden="true" />}
        {badge > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">{badge > 9 ? '9+' : badge}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[340px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
            <p className="text-sm font-semibold text-slate-950">{vi ? 'Thông báo' : 'Notifications'}</p>
            {perm === 'default' && <button type="button" onClick={() => void Notification.requestPermission().then(setPerm)} className="text-xs font-medium text-blue-700 hover:underline">{vi ? 'Bật thông báo trên máy' : 'Enable device alerts'}</button>}
            {perm === 'granted' && <span className="text-xs text-emerald-700">{vi ? 'Đã bật trên máy' : 'Device alerts on'}</span>}
          </div>
          <ul className="max-h-[420px] divide-y divide-slate-100 overflow-y-auto">
            {dueCards > 0 && (
              <li><button type="button" onClick={() => go('#flashcards')} className="flex w-full gap-3 bg-violet-50/60 px-4 py-3 text-left hover:bg-violet-50">
                <Brain className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" /><span className="text-sm text-slate-800">{vi ? `Đến giờ ôn ${dueCards} flashcard` : `${dueCards} flashcards due`}</span>
              </button></li>
            )}
            {notes.length === 0 && dueCards === 0 && <li className="px-4 py-8 text-center text-sm text-slate-500">{vi ? 'Chưa có thông báo.' : 'No notifications.'}</li>}
            {notes.map((n) => { const I = ICON[n.kind] ?? Bell; return (
              <li key={n.id}><button type="button" onClick={() => go(n.link)} className={`flex w-full gap-3 px-4 py-3 text-left hover:bg-slate-50 ${n.read ? '' : 'bg-blue-50/50'}`}>
                <I className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <span className="min-w-0"><span className="block text-sm text-slate-800">{n.text}</span><span className="text-xs text-slate-500">{timeAgo(n.at, vi)}</span></span>
              </button></li>
            ); })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
