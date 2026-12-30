import React, { useEffect, useState } from 'react';
import { Check, Copy, Trash2 } from 'lucide-react';
import { errText, timeAgo, useApi } from '../../community/shared';
import { useI18n } from '../../i18n/core';
import { Dialog, field, primary, smallBtn } from './ui';

interface Shared { id: string; title: string; at: string }
export const shareLink = (id: string) => `${window.location.origin}${window.location.pathname}#share/${id}`;

/** Publishes a read-only copy of a chat and lists the copies already shared. */
export const ShareDialog: React.FC<{ title: string; messages: Array<{ role: 'student' | 'tutor'; content: string }>; hasFiles: boolean; onClose: () => void }> = ({ title, messages, hasFiles, onClose }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const api = useApi();
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState('');
  const [list, setList] = useState<Shared[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const load = () => api<{ shares: Shared[] }>('/api/share').then((r) => setList(r.shares)).catch(() => undefined);
  useEffect(() => { void load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const act = async (fn: () => Promise<void>) => { setBusy(true); setError(''); try { await fn(); await load(); } catch (e) { setError(errText(e, vi)); } finally { setBusy(false); } };
  const copy = (url: string) => { void navigator.clipboard?.writeText(url).then(() => { setCopied(url); window.setTimeout(() => setCopied(''), 1500); }).catch(() => undefined); };
  return (
    <Dialog title={vi ? 'Chia sẻ đoạn chat' : 'Share this chat'} closeLabel={vi ? 'Đóng' : 'Close'} onClose={onClose}>
      <p className="text-sm text-slate-700">{vi ? 'Ai có link đều đọc được đoạn chat này và thấy tên hiển thị của bạn, không cần đăng nhập. Tin nhắn gửi sau này không được thêm vào.' : 'Anyone with the link can read this chat and see your display name. Later messages are not added.'}{hasFiles && ` ${vi ? 'Ảnh và file không được chia sẻ.' : 'Photos and files are left out.'}`}</p>
      {link ? (
        <div className="mt-4 flex gap-2"><input readOnly value={link} aria-label="Link" onFocus={(e) => e.target.select()} className={field} /><button type="button" onClick={() => copy(link)} className={`${primary} shrink-0`}>{copied === link ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}{copied === link ? (vi ? 'Đã chép' : 'Copied') : vi ? 'Chép' : 'Copy'}</button></div>
      ) : <button type="button" disabled={busy} onClick={() => void act(async () => { setLink(shareLink((await api<{ id: string }>('/api/share', { body: { title, messages } })).id)); })} className={`${primary} mt-4`}>{vi ? 'Tạo link' : 'Create link'}</button>}
      {error && <p className="mt-3 text-sm text-rose-700" role="alert">{error}</p>}
      {list.length > 0 && (
        <div className="mt-5 border-t border-slate-100 pt-3"><h3 className="font-sans text-sm font-semibold text-slate-950">{vi ? 'Link đã tạo' : 'Your links'}</h3>
          <ul className="mt-1 max-h-40 overflow-y-auto">{list.map((s) => <li key={s.id} className="flex items-center gap-2 py-1 text-sm"><span className="min-w-0 flex-1 truncate text-slate-800">{s.title} <span className="text-xs text-slate-500">{timeAgo(s.at, vi)}</span></span><button type="button" onClick={() => copy(shareLink(s.id))} aria-label={vi ? 'Chép link' : 'Copy link'} className={smallBtn}>{copied === shareLink(s.id) ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}</button><button type="button" disabled={busy} onClick={() => void act(async () => { await api(`/api/share/${s.id}`, { method: 'DELETE' }); if (link === shareLink(s.id)) setLink(''); })} aria-label={vi ? 'Xoá link' : 'Delete link'} title={vi ? 'Xoá link, người khác sẽ không mở được nữa' : 'Delete'} className={smallBtn}><Trash2 className="h-4 w-4" /></button></li>)}</ul></div>
      )}
    </Dialog>
  );
};
