import React, { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, SendHorizontal, Sparkles, Trash2, X } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { MathText } from './MathText';
import { recordAiCall } from '../utils/aiUsage';

interface Turn { role: 'user' | 'ai'; text: string }

const S = {
  vi: {
    title: 'Gia sư AI cho bài này', sub: 'Hỏi bất cứ điều gì về nội dung đang đọc. AI trả lời dựa trên bài giảng.',
    placeholder: 'Ví dụ: vì sao độ phức tạp là O(n log n)?', send: 'Gửi', clear: 'Xoá hội thoại', close: 'Đóng',
    thinking: 'Đang suy nghĩ…', err: 'Gia sư AI đang bận, thử lại sau ít phút.', quota: 'Đã hết lượt AI tạm thời, thử lại sau.',
    chips: ['Tóm tắt bài này trong 5 ý', 'Cho mình một ví dụ dễ hiểu', 'Đố mình một câu để kiểm tra', 'Lỗi hay gặp khi cài đặt là gì?'],
    open: 'Hỏi gia sư AI',
  },
  en: {
    title: 'AI tutor for this lesson', sub: 'Ask anything about what you are reading. Answers are grounded in the lecture.',
    placeholder: 'E.g. why is the complexity O(n log n)?', send: 'Send', clear: 'Clear chat', close: 'Close',
    thinking: 'Thinking…', err: 'The AI tutor is busy, try again in a few minutes.', quota: 'AI quota reached for now, try again later.',
    chips: ['Summarise this in 5 points', 'Give me an easy example', 'Quiz me with one question', 'Common implementation mistakes?'],
    open: 'Ask the AI tutor',
  },
};

export const AiTutorPanel: React.FC<{ lectureId?: string; context?: string; storageKey: string }> = ({ lectureId, context, storageKey }) => {
  const { lang } = useI18n();
  const s = lang === 'vi' ? S.vi : S.en;
  const key = `principia_ai_chat_${storageKey}`;
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>(() => {
    try { return JSON.parse(sessionStorage.getItem(key) || '[]'); } catch { return []; }
  });
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { setTurns(JSON.parse(sessionStorage.getItem(key) || '[]')); } catch { setTurns([]); }
    setError('');
  }, [key]);
  useEffect(() => {
    try { sessionStorage.setItem(key, JSON.stringify(turns.slice(-30))); } catch { /* ignore */ }
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [turns, key]);

  const ask = async (q: string) => {
    const question = q.trim();
    if (!question || busy) return;
    setInput('');
    setError('');
    const history = turns;
    setTurns([...history, { role: 'user', text: question }]);
    setBusy(true);
    try {
      const r = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lectureId, context, question, history, lang }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.code === 'RESOURCE_EXHAUSTED' || r.status === 429 ? 'quota' : 'err');
      recordAiCall('step');
      setTurns((t) => [...t, { role: 'ai', text: String(data.answer ?? '') }]);
    } catch (e) {
      setError((e as Error).message === 'quota' ? s.quota : s.err);
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)}
        className="group flex w-full items-center gap-3 rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-50 to-blue-50 p-4 text-left transition hover:shadow-sm">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 text-white"><Sparkles className="h-5 w-5" aria-hidden="true" /></span>
        <span><span className="block text-sm font-semibold text-slate-950">{s.open}</span><span className="block text-xs text-slate-600">{s.sub}</span></span>
      </button>
    );
  }

  return (
    <section className="rounded-2xl border border-violet-200 bg-white shadow-sm" aria-label={s.title}>
      <header className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 text-white"><Bot className="h-4 w-4" aria-hidden="true" /></span>
        <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-950">{s.title}</p><p className="truncate text-xs text-slate-500">{s.sub}</p></div>
        {turns.length > 0 && <button type="button" onClick={() => setTurns([])} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100" title={s.clear} aria-label={s.clear}><Trash2 className="h-4 w-4" /></button>}
        <button type="button" onClick={() => setOpen(false)} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100" title={s.close} aria-label={s.close}><X className="h-4 w-4" /></button>
      </header>
      <div className="max-h-[420px] space-y-3 overflow-y-auto px-4 py-3">
        {turns.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {s.chips.map((c) => (
              <button key={c} type="button" onClick={() => void ask(c)} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:border-violet-300 hover:bg-violet-50">{c}</button>
            ))}
          </div>
        )}
        {turns.map((t, i) => (
          <div key={i} className={t.role === 'user' ? 'flex justify-end' : 'flex'}>
            <div className={t.role === 'user' ? 'max-w-[85%] rounded-2xl rounded-br-sm bg-blue-600 px-3 py-2 text-sm text-white' : 'max-w-[95%] rounded-2xl rounded-bl-sm bg-slate-50 px-3 py-2 text-sm text-slate-800'}>
              {t.role === 'user' ? t.text : <MathText text={t.text} />}
            </div>
          </div>
        ))}
        {busy && <p className="flex items-center gap-2 text-xs text-slate-500"><Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />{s.thinking}</p>}
        {error && <p className="text-xs text-rose-600" role="alert">{error}</p>}
        <div ref={endRef} />
      </div>
      <form className="flex items-end gap-2 border-t border-slate-100 p-3" onSubmit={(e) => { e.preventDefault(); void ask(input); }}>
        <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={1} maxLength={2000} placeholder={s.placeholder}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void ask(input); } }}
          className="min-h-[40px] flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200" />
        <button type="submit" disabled={busy || !input.trim()} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-violet-600 px-4 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50">
          <SendHorizontal className="h-4 w-4" aria-hidden="true" />{s.send}
        </button>
      </form>
    </section>
  );
};

export default AiTutorPanel;
