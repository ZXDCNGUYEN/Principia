import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { errText, useApi } from '../community/shared';
import { useI18n } from '../i18n/core';
import { primary } from './chat/ui';
import { MathText } from './MathText';

/** Read-only copy of a chat, opened from a link. */
export const SharedChatView: React.FC<{ shareId?: string; onTry: () => void }> = ({ shareId, onTry }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const api = useApi();
  const [chat, setChat] = useState<{ title: string; by: string; at: string; messages: Array<{ role: 'student' | 'tutor'; content: string }> } | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { setChat(null); setError(''); api<NonNullable<typeof chat>>(`/api/share/${encodeURIComponent(shareId ?? '')}`).then(setChat).catch((e) => setError(errText(e, vi))); }, [shareId]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      {error && <p className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-700" role="alert">{vi ? 'Link này không còn mở được. Người chia sẻ có thể đã xoá nó.' : 'This link no longer works.'}</p>}
      {!chat && !error && <Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-400" aria-label={vi ? 'Đang tải' : 'Loading'} />}
      {chat && (
        <>
          <h1 className="font-display text-2xl font-semibold text-slate-950">{chat.title}</h1>
          <p className="mb-6 mt-1 text-sm text-slate-600">{vi ? `${chat.by} chia sẻ ngày ${new Date(chat.at).toLocaleDateString('vi-VN')}. Câu trả lời do AI viết và có thể sai.` : `Shared by ${chat.by} on ${new Date(chat.at).toLocaleDateString('en-GB')}. The answers were written by AI and may be wrong.`}</p>
          <div className="space-y-6">{chat.messages.map((m, i) => m.role === 'student'
            ? <div key={i} className="flex justify-end"><div className="min-w-0 max-w-[85%] rounded-2xl rounded-br-md bg-blue-50 px-4 py-2.5 text-[15px] text-slate-900 ring-1 ring-blue-100"><MathText text={m.content} /></div></div>
            : <MathText key={i} text={m.content} rich className="text-[15px] text-slate-800" />)}</div>
        </>
      )}
      <div className="mt-8 border-t border-slate-200 pt-6 text-center"><button type="button" onClick={onTry} className={primary}>{vi ? 'Tự hỏi AI của Principia' : 'Ask the Principia AI yourself'}</button></div>
    </div>
  );
};
export default SharedChatView;
