import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Brain, Layers, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { MathText, FormulaBlock } from './MathText';
import { LECTURES, type LectureSubject } from '../data/lectures';
import { FORMULA_REFERENCES } from '../data/stemSamples';
import { useLecturesDone } from '../data/lectures/progress';
import { EVENT, load, previewInterval, save, schedule, today, type Rating } from '../flashcards/srs';

type Deck = 'concepts' | 'formulas' | 'quiz' | 'custom';
interface Card { id: string; deck: Deck; subject?: LectureSubject; front: React.ReactNode; back: React.ReactNode; tag: string }
interface QuizCard { lectureId: string; i: number; q: string; o: string[]; a: number; e: string }

const NEW_PER_DAY = 20;
const SUBJECT_VI: Record<LectureSubject, string> = { cs: 'Tin học', math: 'Toán học', physics: 'Vật lý', chemistry: 'Hóa học', ai: 'Trí tuệ nhân tạo' } as Record<LectureSubject, string>;
const SUBJECT_EN: Record<LectureSubject, string> = { cs: 'Computer science', math: 'Mathematics', physics: 'Physics', chemistry: 'Chemistry', ai: 'Artificial intelligence' } as Record<LectureSubject, string>;

function useStore() {
  const [store, setStore] = useState(load);
  useEffect(() => {
    const sync = () => setStore(load());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener('storage', sync); };
  }, []);
  return store;
}

export const FlashcardsView: React.FC = () => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const store = useStore();
  const { done } = useLecturesDone();
  const [deck, setDeck] = useState<Deck>('concepts');
  const [subject, setSubject] = useState<LectureSubject | 'all'>('all');
  const [onlyStudied, setOnlyStudied] = useState(false);
  const [quizCards, setQuizCards] = useState<QuizCard[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [sessionDone, setSessionDone] = useState(0);

  const studiedIds = useMemo(() => [...done], [done]);
  useEffect(() => {
    if (deck !== 'quiz' || studiedIds.length === 0) return;
    fetch(`/api/flashcards/quiz?ids=${encodeURIComponent(studiedIds.join(','))}`)
      .then((r) => r.json()).then((d) => setQuizCards(Array.isArray(d.cards) ? d.cards : [])).catch(() => setQuizCards([]));
  }, [deck, studiedIds]);

  const subjects = useMemo(() => [...new Set(LECTURES.map((l) => l.subject))], []);

  const cards: Card[] = useMemo(() => {
    if (deck === 'concepts') {
      return LECTURES.filter((l) => (subject === 'all' || l.subject === subject) && (!onlyStudied || done.has(l.id))).map((l) => ({
        id: `lec:${l.id}`, deck, subject: l.subject, tag: (vi ? SUBJECT_VI : SUBJECT_EN)[l.subject],
        front: <p className="font-display text-2xl font-semibold text-slate-950">{vi ? l.title.vi : l.title.en}</p>,
        back: <MathText text={vi ? l.summary.vi : l.summary.en} />,
      }));
    }
    if (deck === 'formulas') {
      return FORMULA_REFERENCES.map((f) => ({
        id: `f:${f.id}`, deck, tag: f.subject,
        front: <p className="font-display text-2xl font-semibold text-slate-950">{f.name}</p>,
        back: <div className="space-y-3"><FormulaBlock latex={f.latex} /><p className="text-sm text-slate-600">{f.whenToUse}</p></div>,
      }));
    }
    if (deck === 'quiz') {
      const title = (id: string) => { const l = LECTURES.find((x) => x.id === id); return l ? (vi ? l.title.vi : l.title.en) : id; };
      return quizCards.map((q) => ({
        id: `q:${q.lectureId}:${q.i}`, deck, tag: title(q.lectureId),
        front: <div className="space-y-3 text-left"><MathText text={q.q} /><ol className="space-y-1 text-sm text-slate-600">{q.o.map((o, i) => <li key={i}><span className="font-semibold">{String.fromCharCode(65 + i)}.</span> <MathText text={o} className="inline" /></li>)}</ol></div>,
        back: <div className="space-y-2 text-left"><p className="font-semibold text-emerald-700">{vi ? 'Đáp án' : 'Answer'}: {String.fromCharCode(65 + q.a)}. <MathText text={q.o[q.a] ?? ''} className="inline" /></p><MathText text={q.e} /></div>,
      }));
    }
    return store.custom.map((c) => ({
      id: `c:${c.id}`, deck, tag: vi ? 'Thẻ của tôi' : 'My card',
      front: <MathText text={c.front} />, back: <MathText text={c.back} />,
    }));
  }, [deck, subject, onlyStudied, done, vi, quizCards, store.custom]);

  const now = Date.now();
  const newToday = store.reviewDays[`new:${today()}`] ?? 0;
  const due = cards.filter((c) => store.states[c.id] && store.states[c.id].due <= now);
  const fresh = cards.filter((c) => !store.states[c.id]);
  const queue = [...due, ...fresh.slice(0, Math.max(0, NEW_PER_DAY - newToday))];
  const current = queue[0];
  const learned = cards.filter((c) => (store.states[c.id]?.interval ?? 0) >= 21).length;
  const reviewedToday = store.reviewDays[today()] ?? 0;

  const rate = useCallback((r: Rating) => {
    if (!current) return;
    const s = load();
    const isNew = !s.states[current.id];
    s.states[current.id] = schedule(s.states[current.id], r);
    s.reviewDays[today()] = (s.reviewDays[today()] ?? 0) + 1;
    if (isNew) s.reviewDays[`new:${today()}`] = (s.reviewDays[`new:${today()}`] ?? 0) + 1;
    save(s);
    setFlipped(false);
    setSessionDone((n) => n + 1);
  }, [current]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === ' ') { e.preventDefault(); setFlipped((f) => !f); }
      if (flipped && ['1', '2', '3', '4'].includes(e.key)) rate((Number(e.key) - 1) as Rating);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flipped, rate]);

  const addCard = () => {
    if (!newFront.trim() || !newBack.trim()) return;
    const s = load();
    s.custom.push({ id: Math.random().toString(36).slice(2, 10), front: newFront.trim(), back: newBack.trim(), created: Date.now() });
    save(s);
    setNewFront(''); setNewBack('');
  };
  const removeCard = (id: string) => {
    const s = load();
    s.custom = s.custom.filter((c) => c.id !== id);
    delete s.states[`c:${id}`];
    save(s);
  };

  const decks: Array<[Deck, string, string]> = [
    ['concepts', vi ? 'Khái niệm bài giảng' : 'Lecture concepts', vi ? 'Tên bài → ý chính' : 'Title → key idea'],
    ['formulas', vi ? 'Công thức' : 'Formulas', vi ? 'Tên → công thức' : 'Name → formula'],
    ['quiz', vi ? 'Câu hỏi đã làm' : 'Quiz questions', vi ? 'Từ các bài đã học' : 'From studied lectures'],
    ['custom', vi ? 'Thẻ của tôi' : 'My cards', vi ? 'Tự tạo thẻ' : 'Make your own'],
  ];
  const ratings: Array<[Rating, string, string]> = [
    [0, vi ? 'Quên' : 'Again', 'border-rose-300 text-rose-700 hover:bg-rose-50'],
    [1, vi ? 'Khó' : 'Hard', 'border-amber-300 text-amber-700 hover:bg-amber-50'],
    [2, vi ? 'Nhớ' : 'Good', 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'],
    [3, vi ? 'Dễ' : 'Easy', 'border-blue-300 text-blue-700 hover:bg-blue-50'],
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <header className="mb-6">
        <h1 className="flex items-center gap-3 font-display text-3xl font-semibold tracking-tight text-slate-950"><Brain className="h-7 w-7 text-violet-600" aria-hidden="true" />{vi ? 'Flashcard ôn tập' : 'Flashcards'}</h1>
        <p className="mt-1 text-sm text-slate-600">{vi ? 'Ôn đúng lúc sắp quên (lặp lại ngắt quãng). Thẻ nhớ tốt sẽ cách xa dần: 1 ngày, 4 ngày, 10 ngày, rồi vài tháng.' : 'Review right before you forget (spaced repetition).'}</p>
      </header>

      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        {[[vi ? 'Cần ôn hôm nay' : 'Due today', due.length], [vi ? 'Thẻ mới còn lại' : 'New left today', Math.min(fresh.length, Math.max(0, NEW_PER_DAY - newToday))], [vi ? 'Đã ôn hôm nay' : 'Reviewed today', reviewedToday], [vi ? 'Đã thuộc' : 'Mastered', learned]].map(([l, v]) => (
          <div key={String(l)} className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-xs text-slate-500">{l}</p><p className="mt-1 text-2xl font-semibold text-slate-950">{v}</p></div>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap gap-2" role="tablist">
        {decks.map(([id, label, sub]) => (
          <button key={id} role="tab" aria-selected={deck === id} type="button" onClick={() => { setDeck(id); setFlipped(false); }}
            className={`rounded-xl border px-4 py-2 text-left text-sm transition ${deck === id ? 'border-violet-500 bg-violet-50 text-violet-800' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'}`}>
            <span className="flex items-center gap-1.5 font-semibold"><Layers className="h-3.5 w-3.5" aria-hidden="true" />{label}</span><span className="block text-xs text-slate-500">{sub}</span>
          </button>
        ))}
      </div>

      {deck === 'concepts' && (
        <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
          {(['all', ...subjects] as const).map((s) => (
            <button key={s} type="button" onClick={() => setSubject(s)} className={`rounded-full px-3 py-1 ${subject === s ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
              {s === 'all' ? (vi ? 'Tất cả' : 'All') : (vi ? SUBJECT_VI : SUBJECT_EN)[s]}
            </button>
          ))}
          <label className="ml-2 inline-flex items-center gap-2 text-slate-700"><input type="checkbox" checked={onlyStudied} onChange={(e) => setOnlyStudied(e.target.checked)} />{vi ? 'Chỉ bài đã học' : 'Only studied lectures'}</label>
        </div>
      )}

      {deck === 'quiz' && studiedIds.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">{vi ? 'Đánh dấu "Đã học" hoặc làm quiz ở một bài giảng, câu hỏi của bài đó sẽ thành flashcard ở đây.' : 'Mark a lecture as studied and its quiz questions become flashcards here.'}</p>
      )}

      {current ? (
        <div className="mx-auto max-w-2xl">
          <p className="mb-2 flex items-center justify-between text-xs text-slate-500"><span>{current.tag}</span><span>{vi ? `Còn ${queue.length} thẻ trong lượt này` : `${queue.length} cards left`}</span></p>
          <button type="button" onClick={() => setFlipped((f) => !f)} className="block w-full [perspective:1200px]" aria-label={vi ? 'Lật thẻ' : 'Flip card'}>
            <motion.div key={current.id + String(flipped)} initial={{ rotateY: flipped ? -90 : 90, opacity: 0.4 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ duration: 0.25 }}
              className={`grid min-h-[260px] place-items-center rounded-3xl border p-8 text-center shadow-sm ${flipped ? 'border-violet-200 bg-violet-50/40' : 'border-slate-200 bg-white'}`}>
              <div className="w-full">{flipped ? current.back : current.front}</div>
            </motion.div>
          </button>
          {!flipped ? (
            <p className="mt-3 text-center text-xs text-slate-500">{vi ? 'Bấm vào thẻ hoặc phím Space để xem mặt sau' : 'Click the card or press Space to flip'}</p>
          ) : (
            <div className="mt-4 grid grid-cols-4 gap-2">
              {ratings.map(([r, label, cls]) => (
                <button key={r} type="button" onClick={() => rate(r)} className={`rounded-xl border bg-white px-2 py-2 text-sm font-semibold ${cls}`}>
                  {label}<span className="block text-[11px] font-normal opacity-80">{previewInterval(store.states[current.id], r, vi)} · {r + 1}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        cards.length > 0 && (
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-emerald-600" aria-hidden="true" />
            <p className="mt-2 text-lg font-semibold text-emerald-900">{vi ? 'Xong lượt ôn hôm nay!' : 'All done for today!'}</p>
            <p className="text-sm text-emerald-800">{vi ? `Bạn đã ôn ${sessionDone} thẻ. Quay lại ngày mai để ôn tiếp.` : `You reviewed ${sessionDone} cards. Come back tomorrow.`}</p>
          </div>
        )
      )}

      {deck === 'custom' && (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-950"><Plus className="h-4 w-4" aria-hidden="true" />{vi ? 'Tạo thẻ mới (hỗ trợ $công thức$)' : 'New card (supports $math$)'}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <textarea value={newFront} onChange={(e) => setNewFront(e.target.value)} rows={3} placeholder={vi ? 'Mặt trước: câu hỏi' : 'Front: question'} className="rounded-xl border border-slate-300 p-3 text-sm" />
            <textarea value={newBack} onChange={(e) => setNewBack(e.target.value)} rows={3} placeholder={vi ? 'Mặt sau: đáp án' : 'Back: answer'} className="rounded-xl border border-slate-300 p-3 text-sm" />
          </div>
          <button type="button" onClick={addCard} disabled={!newFront.trim() || !newBack.trim()} className="mt-3 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50">{vi ? 'Thêm thẻ' : 'Add card'}</button>
          {store.custom.length > 0 && (
            <ul className="mt-4 divide-y divide-slate-100">
              {store.custom.map((c) => (
                <li key={c.id} className="flex items-center gap-3 py-2 text-sm">
                  <span className="min-w-0 flex-1 truncate text-slate-800">{c.front}</span>
                  <button type="button" onClick={() => removeCard(c.id)} className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={vi ? 'Xoá thẻ' : 'Delete card'}><Trash2 className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {Object.keys(store.states).length > 0 && (
        <button type="button" onClick={() => { if (window.confirm(vi ? 'Xoá toàn bộ tiến độ flashcard?' : 'Reset all flashcard progress?')) { const s = load(); s.states = {}; s.reviewDays = {}; save(s); } }}
          className="mt-8 inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-rose-600"><RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />{vi ? 'Đặt lại tiến độ' : 'Reset progress'}</button>
      )}
    </div>
  );
};

export default FlashcardsView;
