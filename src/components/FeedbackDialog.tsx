import React, { useEffect, useRef, useState } from 'react';
import { Bug, CheckCircle2, Lightbulb, MessageSquarePlus, PenLine, X } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { useAuth } from '../auth/AuthContext';

type Cat = 'bug' | 'idea' | 'content' | 'other';

const L = {
  vi: { title: 'Góp ý & báo lỗi', subtitle: 'Gửi thẳng tới đội quản trị Principia. Cảm ơn bạn đã giúp web tốt hơn!', cats: { bug: 'Báo lỗi', idea: 'Ý tưởng', content: 'Sai nội dung', other: 'Khác' }, message: 'Nội dung', placeholder: 'Mô tả lỗi bạn gặp hoặc điều bạn muốn có thêm…', contact: 'Liên hệ (không bắt buộc)', contactPh: 'Email hoặc Zalo nếu bạn muốn được phản hồi', send: 'Gửi góp ý', sending: 'Đang gửi…', thanks: 'Đã gửi! Quản trị viên sẽ xem sớm.', close: 'Đóng', tooShort: 'Hãy viết ít nhất vài chữ.', wait: 'Bạn vừa gửi rồi, đợi 30 giây nhé.', error: 'Không gửi được, thử lại sau.' },
  en: { title: 'Feedback & bug report', subtitle: 'Goes straight to the Principia admins. Thanks for helping!', cats: { bug: 'Bug', idea: 'Idea', content: 'Wrong content', other: 'Other' }, message: 'Message', placeholder: 'Describe the problem or what you would like to see…', contact: 'Contact (optional)', contactPh: 'Email if you would like a reply', send: 'Send feedback', sending: 'Sending…', thanks: 'Sent! An admin will read it soon.', close: 'Close', tooShort: 'Please write a few words.', wait: 'You just sent one, please wait 30 seconds.', error: 'Could not send, please try again later.' },
  zh: { title: '反馈与报错', subtitle: '直接发送给 Principia 管理员。感谢你的帮助！', cats: { bug: '报错', idea: '建议', content: '内容有误', other: '其他' }, message: '内容', placeholder: '描述你遇到的问题或希望增加的功能…', contact: '联系方式（可选）', contactPh: '如需回复请留下邮箱', send: '发送反馈', sending: '发送中…', thanks: '已发送！管理员会尽快查看。', close: '关闭', tooShort: '请多写几个字。', wait: '刚刚已发送，请等待 30 秒。', error: '发送失败，请稍后再试。' },
};

const ICONS: Record<Cat, React.ComponentType<{ className?: string }>> = { bug: Bug, idea: Lightbulb, content: PenLine, other: MessageSquarePlus };

export const FeedbackDialog: React.FC<{ open: boolean; onClose: () => void; page: string }> = ({ open, onClose, page }) => {
  const { lang } = useI18n();
  const { token } = useAuth();
  const s = L[lang] ?? L.en;
  const [cat, setCat] = useState<Cat>('bug');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) {
      setState('idle');
      setError('');
      requestAnimationFrame(() => ref.current?.focus());
    }
  }, [open]);

  if (!open) return null;

  const send = async () => {
    if (message.trim().length < 3) return setError(s.tooShort);
    setState('sending');
    setError('');
    try {
      const r = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ category: cat, message, contact, page }),
      });
      if (r.status === 429) throw new Error('wait');
      if (!r.ok) throw new Error('error');
      setState('sent');
      setMessage('');
      setContact('');
    } catch (e) {
      setState('idle');
      setError((e as Error).message === 'wait' ? s.wait : s.error);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 px-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="fb-title" className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 id="fb-title" className="font-display text-xl font-semibold text-slate-950">{s.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{s.subtitle}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={s.close} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
        </div>
        {state === 'sent' ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
            <p className="mt-3 text-sm text-slate-800">{s.thanks}</p>
            <button type="button" onClick={onClose} className="mt-5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">{s.close}</button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup">
              {(Object.keys(s.cats) as Cat[]).map((c) => {
                const Icon = ICONS[c];
                return (
                  <button key={c} type="button" role="radio" aria-checked={cat === c} onClick={() => setCat(c)}
                    className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold ${cat === c ? 'border-blue-400 bg-blue-50 text-blue-800' : 'border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />{s.cats[c]}
                  </button>
                );
              })}
            </div>
            <div>
              <label htmlFor="fb-msg" className="mb-1 block text-sm font-medium text-slate-800">{s.message}</label>
              <textarea id="fb-msg" ref={ref} value={message} onChange={(e) => setMessage(e.target.value)} rows={5} maxLength={2000} placeholder={s.placeholder}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
            </div>
            <div>
              <label htmlFor="fb-contact" className="mb-1 block text-sm font-medium text-slate-800">{s.contact}</label>
              <input id="fb-contact" value={contact} onChange={(e) => setContact(e.target.value)} maxLength={120} placeholder={s.contactPh}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-500" />
            </div>
            {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
            <button type="button" onClick={() => void send()} disabled={state === 'sending'} className="h-10 w-full rounded-lg bg-blue-700 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
              {state === 'sending' ? s.sending : s.send}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackDialog;
