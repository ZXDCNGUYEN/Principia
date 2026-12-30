import React, { useState } from 'react';
import { CheckCircle2, Layers, ListChecks, Loader2, XCircle } from 'lucide-react';
import { errText, useApi } from '../../community/shared';
import { load as loadCards, save as saveCards } from '../../flashcards/srs';
import { useI18n } from '../../i18n/core';
import { MathText } from '../MathText';
import { Dialog, field, primary, secondary } from './ui';

interface Question { q: string; o: string[]; a: number; e: string }
interface Card { front: string; back: string }

/** Turns a chat (or a file sent in it) into flashcards or a short quiz. */
export const StudySetDialog: React.FC<{ text: string; subject: string; onClose: () => void; onOpenCards: () => void }> = ({ text, subject, onClose, onOpenCards }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const api = useApi();
  const [count, setCount] = useState(8);
  const [busy, setBusy] = useState<'cards' | 'quiz' | null>(null);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [cards, setCards] = useState<Card[] | null>(null);
  const [saved, setSaved] = useState(false);
  const [quiz, setQuiz] = useState<Question[] | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const make = async (kind: 'cards' | 'quiz') => {
    setBusy(kind); setError('');
    try {
      const r = await api<{ title: string; cards?: Card[]; questions?: Question[] }>('/api/ai/study-set', { body: { text, kind, count, lang } });
      setTitle(r.title);
      if (r.cards) setCards(r.cards); else { setQuiz(r.questions!); setAnswers(r.questions!.map(() => -1)); }
    } catch (e) { setError(errText(e, vi)); } finally { setBusy(null); }
  };
  const keep = () => {
    const s = loadCards();
    s.custom.push(...cards!.map((c) => ({ id: Math.random().toString(36).slice(2, 10), front: c.front, back: c.back, created: Date.now() })));
    saveCards(s); setSaved(true);
  };
  const check = async () => {
    setChecked(true);
    const wrong = quiz!.flatMap((q, i) => (answers[i] === q.a ? [] : [{ ...q, mine: answers[i], title: title || 'Quiz', subject }]));
    if (wrong.length) await api('/api/mistakes', { body: { items: wrong } }).catch((e) => setError(errText(e, vi)));
  };
  const right = quiz ? quiz.filter((q, i) => answers[i] === q.a).length : 0;
  return (
    <Dialog title={title || (vi ? 'Biến chat thành bài ôn' : 'Turn this chat into revision')} closeLabel={vi ? 'Đóng' : 'Close'} onClose={onClose}>
      {!cards && !quiz && (
        <>
          <p className="text-sm text-slate-700">{vi ? 'AI đọc đoạn chat này, cả nội dung file bạn đã gửi, rồi soạn bài ôn.' : 'The AI reads this chat and its files, then writes the revision set.'}</p>
          <label className="mt-3 block text-sm font-medium text-slate-900">{vi ? 'Số lượng' : 'How many'}<select value={count} onChange={(e) => setCount(Number(e.target.value))} className={`${field} mt-1`}>{[5, 8, 12, 20].map((n) => <option key={n}>{n}</option>)}</select></label>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" disabled={!!busy} onClick={() => void make('cards')} className={primary}>{busy === 'cards' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Layers className="h-4 w-4" aria-hidden="true" />}Flashcard</button>
            <button type="button" disabled={!!busy} onClick={() => void make('quiz')} className={secondary}>{busy === 'quiz' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ListChecks className="h-4 w-4" aria-hidden="true" />}{vi ? 'Đề trắc nghiệm' : 'Quiz'}</button>
          </div>
        </>
      )}
      {cards && (
        <>
          <ul className="max-h-[50vh] space-y-2 overflow-y-auto">{cards.map((c, i) => <li key={i} className="rounded-lg border border-slate-200 p-3 text-sm"><MathText text={c.front} rich className="font-semibold text-slate-950" /><MathText text={c.back} rich className="mt-1 text-slate-700" /></li>)}</ul>
          <div className="mt-4">{saved ? <button type="button" onClick={onOpenCards} className={primary}>{vi ? 'Đã lưu, mở Flashcard' : 'Saved, open flashcards'}</button> : <button type="button" onClick={keep} className={primary}>{vi ? `Lưu ${cards.length} thẻ` : `Save ${cards.length} cards`}</button>}</div>
        </>
      )}
      {quiz && (
        <>
          {checked && <p className="mb-3 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-950" role="status">{vi ? `Đúng ${right}/${quiz.length} câu.` : `${right}/${quiz.length} right.`}{right < quiz.length && ` ${vi ? 'Câu sai đã vào Sổ lỗi sai.' : 'Wrong ones went to your mistake notebook.'}`}</p>}
          <ol className="max-h-[55vh] space-y-5 overflow-y-auto pr-1">{quiz.map((q, i) => (
            <li key={i}><div className="flex gap-2 text-sm font-medium text-slate-950"><span>{i + 1}.</span><MathText text={q.q} rich className="min-w-0 flex-1" /></div>
              <div className="mt-2 space-y-1.5">{q.o.map((o, k) => { const on = answers[i] === k; const good = checked && k === q.a, bad = checked && on && k !== q.a; return <button key={k} type="button" disabled={checked} aria-pressed={on} onClick={() => setAnswers((x) => x.map((y, j) => (j === i ? k : y)))} className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm text-slate-900 ${good ? 'border-emerald-500 bg-emerald-50' : bad ? 'border-rose-500 bg-rose-50' : on ? 'border-blue-600 bg-blue-50' : 'border-slate-200 enabled:hover:border-blue-400'}`}><span className="font-semibold">{String.fromCharCode(65 + k)}.</span><MathText text={o} rich className="min-w-0 flex-1" />{good && <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-label={vi ? 'Đáp án đúng' : 'Right answer'} />}{bad && <XCircle className="h-4 w-4 text-rose-700" aria-label={vi ? 'Sai' : 'Wrong'} />}</button>; })}</div>
              {checked && <MathText text={q.e} rich className="mt-1.5 text-xs text-slate-600" />}
            </li>))}</ol>
          <div className="mt-4">{checked ? <button type="button" onClick={onClose} className={primary}>{vi ? 'Xong' : 'Done'}</button> : <button type="button" onClick={() => void check()} disabled={answers.every((x) => x < 0)} className={primary}>{vi ? 'Chấm bài' : 'Check'}</button>}</div>
        </>
      )}
      {error && <p className="mt-3 text-sm text-rose-700" role="alert">{error}</p>}
    </Dialog>
  );
};
