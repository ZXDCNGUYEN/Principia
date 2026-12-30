import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle, ArrowUp, BookOpen, Brain, Check, ChevronDown, Copy, Download, Eye, ImagePlus, Lightbulb, LineChart,
  ListChecks, Menu, Plus, RefreshCw, Shuffle, Square, Trash2, X,
} from 'lucide-react';
import { MATH_SYMBOLS } from '../data/stemSamples';
import { localizeSymbolTitle } from '../i18n/content';
import { useI18n } from '../i18n/core';
import { prepareChatImage } from '../utils/chatImage';
import type { CompilerLanguage } from '../utils/compilerTypes';
import {
  formatSessionMarkdown, hasMathNotation,
  type ActionIntent, type ChatMode, type DialogueMessage, type ProblemSession, type ReasoningMode,
} from '../utils/socraticEngine';
import { Mascot } from './Mascot';
import { FormulaBlock, MathText } from './MathText';

const COPY = {
  vi: {
    title: 'Chat AI', newChat: 'Chat mới', chats: 'Cuộc trò chuyện', noChats: 'Chưa có cuộc trò chuyện nào.', close: 'Đóng',
    del: 'Xoá cuộc trò chuyện', confirmDel: 'Bấm lần nữa để xoá', hello: 'Chào bạn, hôm nay học gì nào?', helloName: 'Chào {n}, hôm nay học gì nào?',
    sub: 'Gõ câu hỏi, dán đề bài hoặc gửi ảnh chụp bài tập. Toán, Lý, Hóa, Tin đều được.',
    placeholder: 'Hỏi bất cứ điều gì…', send: 'Gửi', stop: 'Dừng', attach: 'Gửi ảnh', symbols: 'Ký hiệu toán', removeImg: 'Bỏ ảnh', imgErr: 'Không đọc được ảnh này. Bạn thử ảnh JPG hoặc PNG nhé.',
    imageOnly: 'Xem giúp mình ảnh này.', guide: 'Gợi ý từng bước', answer: 'Giải chi tiết', modeLabel: 'Cách trả lời',
    guideTip: 'AI gợi ý để bạn tự làm ra', answerTip: 'AI viết luôn lời giải đầy đủ', deep: 'Nghĩ kỹ', deepTip: 'Cho bài khó, trả lời lâu hơn',
    hint: 'Gợi ý thêm', concept: 'Giải thích kiến thức', reveal: 'Xem lời giải', similar: 'Cho bài tương tự', graph: 'Vẽ đồ thị',
    making: 'Đang soạn bài…', thinking: 'Đang trả lời', copy: 'Chép', copied: 'Đã chép', retry: 'Thử lại', solved: 'Bạn đã giải xong bài này!',
    details: 'Các bước', formula: 'Công thức', notes: 'Ghi chú của bạn', notesHint: 'Nháp tại đây…', exportNotes: 'Tải về', noSteps: 'Các bước sẽ hiện ở đây khi bạn hỏi một bài tập.',
    foot: 'AI có thể sai, bạn nên kiểm tra lại kết quả quan trọng.', drop: 'Thả ảnh vào đây', you: 'Bạn', image: 'Ảnh đã gửi', view: 'Xem ảnh lớn',
    starters: [
      ['Giải thích dễ hiểu', 'Giải thích đạo hàm là gì bằng một ví dụ đời thường.'],
      ['Làm bài Vật lý', 'Một vật được ném lên thẳng đứng với vận tốc 20 m/s. Vật lên cao nhất bao nhiêu mét? Lấy g = 10 m/s².'],
      ['Cân bằng phương trình', 'Hướng dẫn mình cân bằng phương trình Fe + HNO₃ → Fe(NO₃)₃ + NO + H₂O.'],
      ['Học thuật toán', 'Tìm kiếm nhị phân hoạt động thế nào? Cho mình code C++ mẫu.'],
    ],
  },
  en: {
    title: 'AI chat', newChat: 'New chat', chats: 'Chats', noChats: 'No chats yet.', close: 'Close',
    del: 'Delete chat', confirmDel: 'Click again to delete', hello: 'Hi! What are we learning today?', helloName: 'Hi {n}! What are we learning today?',
    sub: 'Type a question, paste a problem or send a photo of your homework. Maths, physics, chemistry and informatics.',
    placeholder: 'Ask anything…', send: 'Send', stop: 'Stop', attach: 'Send a photo', symbols: 'Math symbols', removeImg: 'Remove photo', imgErr: 'This image could not be read. Try a JPG or PNG.',
    imageOnly: 'Please look at this photo.', guide: 'Step-by-step hints', answer: 'Full solution', modeLabel: 'How to answer',
    guideTip: 'The AI gives hints so you solve it yourself', answerTip: 'The AI writes the whole solution', deep: 'Think harder', deepTip: 'For hard problems, takes longer',
    hint: 'Another hint', concept: 'Explain the idea', reveal: 'Show the solution', similar: 'Similar problem', graph: 'Plot graph',
    making: 'Writing a problem…', thinking: 'Replying', copy: 'Copy', copied: 'Copied', retry: 'Try again', solved: 'You solved this problem!',
    details: 'Steps', formula: 'Formula', notes: 'Your notes', notesHint: 'Scratch space…', exportNotes: 'Download', noSteps: 'Steps appear here when you ask about an exercise.',
    foot: 'AI can make mistakes. Check important results.', drop: 'Drop the image here', you: 'You', image: 'Sent photo', view: 'View full image',
    starters: [
      ['Explain it simply', 'Explain what a derivative is with an everyday example.'],
      ['Physics problem', 'A ball is thrown straight up at 20 m/s. How high does it go? Use g = 10 m/s².'],
      ['Balance an equation', 'Guide me through balancing Fe + HNO₃ → Fe(NO₃)₃ + NO + H₂O.'],
      ['Learn an algorithm', 'How does binary search work? Show me sample C++ code.'],
    ],
  },
  zh: {
    title: 'AI 对话', newChat: '新对话', chats: '对话记录', noChats: '还没有对话。', close: '关闭',
    del: '删除对话', confirmDel: '再点一次确认删除', hello: '你好！今天学什么？', helloName: '{n}，你好！今天学什么？',
    sub: '输入问题、粘贴题目或发送作业照片。数学、物理、化学、信息学都可以。',
    placeholder: '随便问…', send: '发送', stop: '停止', attach: '发送图片', symbols: '数学符号', removeImg: '移除图片', imgErr: '无法读取该图片，请使用 JPG 或 PNG。',
    imageOnly: '请帮我看看这张图片。', guide: '逐步提示', answer: '完整解答', modeLabel: '回答方式',
    guideTip: 'AI 给出提示，由你自己解出', answerTip: 'AI 直接写出完整解答', deep: '深入思考', deepTip: '适合难题，耗时更长',
    hint: '再给提示', concept: '讲解知识点', reveal: '查看解答', similar: '类似题目', graph: '画图像',
    making: '正在出题…', thinking: '正在回答', copy: '复制', copied: '已复制', retry: '重试', solved: '你解出了这道题！',
    details: '步骤', formula: '公式', notes: '你的笔记', notesHint: '草稿…', exportNotes: '下载', noSteps: '提问习题后，步骤会显示在这里。',
    foot: 'AI 可能出错，重要结果请自行核对。', drop: '把图片拖到这里', you: '你', image: '已发送的图片', view: '查看大图',
    starters: [
      ['通俗讲解', '用生活中的例子解释什么是导数。'],
      ['物理题', '以 20 m/s 竖直上抛一物体，最高能到多少米？取 g = 10 m/s²。'],
      ['配平方程式', '教我配平 Fe + HNO₃ → Fe(NO₃)₃ + NO + H₂O。'],
      ['学习算法', '二分查找是怎么工作的？给我一段 C++ 示例代码。'],
    ],
  },
} as const;

export interface AiChatViewProps {
  session: ProblemSession | null;
  sessions: ProblemSession[];
  /** Waiting for a reply in the open chat. */
  isReplying: boolean;
  /** Waiting for a reply in any chat (one at a time). */
  isBusy: boolean;
  errorMessage: string | null;
  mode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
  reasoningMode: ReasoningMode;
  onReasoningModeChange: (mode: ReasoningMode) => void;
  greetingName?: string;
  /** Changes when "New chat" is pressed anywhere, to focus the message box. */
  focusSignal: number;
  onSend: (text: string, image?: string, intent?: ActionIntent) => void;
  /** Writes a similar exercise and opens it in a new chat. */
  onSimilar: () => void;
  isGenerating: boolean;
  onStop: () => void;
  onRetry: () => void;
  onNewChat: () => void;
  onOpenSession: (s: ProblemSession) => void;
  onDeleteSession: (id: string) => void;
  onUpdateNotes: (text: string) => void;
  onOpenGraph: (expression: string) => void;
  onOpenInCompiler: (code: string, language: CompilerLanguage) => void;
}

const chip =
  'inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 disabled:opacity-50';
const iconBtn =
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600';

export const AiChatView: React.FC<AiChatViewProps> = ({
  session, sessions, isReplying, isBusy, errorMessage, mode, onModeChange, reasoningMode, onReasoningModeChange, greetingName, focusSignal,
  onSend, onSimilar, isGenerating, onStop, onRetry, onNewChat, onOpenSession, onDeleteSession, onUpdateNotes, onOpenGraph, onOpenInCompiler,
}) => {
  const { t, lang } = useI18n();
  const c = COPY[lang];
  const [draft, setDraft] = useState('');
  const [image, setImage] = useState<string | undefined>();
  const [imageError, setImageError] = useState(false);
  const [showSymbols, setShowSymbols] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [top, setTop] = useState(65);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastRef = useRef<HTMLDivElement>(null);

  // Older sessions store the problem outside `messages`; show it as the first bubble.
  const bubbles = useMemo<DialogueMessage[]>(() => {
    if (!session) return [];
    const first: DialogueMessage = { id: 'first', role: 'student', content: session.problemText, imageDataUrl: session.imageDataUrl, timestamp: session.updatedAt };
    return [first, ...session.messages];
  }, [session]);

  // On phones, focusing would pop the keyboard over the chat.
  useEffect(() => {
    if (window.matchMedia('(hover: hover)').matches) inputRef.current?.focus({ preventScroll: true });
  }, [focusSignal, session?.id]);
  useEffect(() => { setDetailsOpen(false); }, [session?.id]);
  // Fill exactly what is left under the top bar, which is taller on phones and when a site notice shows.
  useLayoutEffect(() => {
    const measure = () => {
      const el = rootRef.current;
      if (el) setTop(Math.ceil(el.getBoundingClientRect().top + window.scrollY));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(document.body);
    window.addEventListener('resize', measure);
    return () => { watch.disconnect(); window.removeEventListener('resize', measure); };
  }, []);
  // Keep toasts above the message box.
  useEffect(() => {
    document.documentElement.style.setProperty('--toast-bottom', '10rem');
    return () => { document.documentElement.style.removeProperty('--toast-bottom'); };
  }, []);

  // A new question scrolls to the bottom; a new reply scrolls to its first line, so it reads from the top.
  useEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    const last = lastRef.current;
    const reply = bubbles[bubbles.length - 1]?.role === 'tutor';
    if (reply && last) box.scrollTop += last.getBoundingClientRect().top - box.getBoundingClientRect().top - 72;
    else box.scrollTop = box.scrollHeight;
  }, [bubbles.length, session?.id, isReplying, errorMessage]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [draft]);

  useEffect(() => {
    if (!zoom && !listOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setZoom(null);
      setListOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoom, listOpen]);

  const takeFile = (file: File | undefined | null) => {
    if (!file || !file.type.startsWith('image/')) return;
    setImageError(false);
    prepareChatImage(file).then(setImage).catch(() => setImageError(true));
  };

  const submit = () => {
    if (isBusy || (!draft.trim() && !image)) return;
    onSend(draft.trim() || c.imageOnly, image);
    setDraft('');
    setImage(undefined);
    setImageError(false);
  };

  const insert = (snippet: string) => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? draft.length;
    const end = el?.selectionEnd ?? draft.length;
    setDraft(draft.slice(0, start) + snippet + draft.slice(end));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + snippet.length, start + snippet.length);
    });
  };

  const copy = async (m: DialogueMessage) => {
    try {
      await navigator.clipboard.writeText([m.content, m.guidingQuestion].filter(Boolean).join('\n\n'));
      setCopiedId(m.id);
      window.setTimeout(() => setCopiedId((x) => (x === m.id ? null : x)), 1600);
    } catch {
      // Clipboard may be restricted
    }
  };

  const exportChat = () => {
    if (!session) return;
    const md = formatSessionMarkdown(session, {
      subject: t('export.subject'), corePrinciple: t('export.corePrinciple'), status: t('export.status'), solved: t('workbench.solved'),
      inProgress: t('history.inProgress'), problemStatement: t('export.problemStatement'), uploadedImage: t('history.uploadedImage'),
      keyFormula: t('export.keyFormula'), roadmap: c.details, dialogue: t('export.dialogue'), student: c.you, tutor: 'Principia AI',
      guidingQuestion: t('export.guidingQuestion'), scratchpad: c.notes, subjectName: (s) => t(`subjects.${s}`),
    });
    const url = URL.createObjectURL(new Blob([md], { type: 'text/markdown;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'principia-chat.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const removeChat = (id: string) => {
    if (confirmDel !== id) {
      setConfirmDel(id);
      window.setTimeout(() => setConfirmDel((x) => (x === id ? null : x)), 3000);
      return;
    }
    setConfirmDel(null);
    onDeleteSession(id);
  };

  const list = (
    <div className="flex h-full flex-col">
      <div className="p-3">
        <button type="button" onClick={() => { setListOpen(false); onNewChat(); }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">
          <Plus className="h-4 w-4" aria-hidden="true" />{c.newChat}
        </button>
      </div>
      <p className="px-4 pb-1 text-xs font-semibold text-slate-500">{c.chats}</p>
      <ul className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2 pb-3">
        {sessions.length === 0 && <li className="px-2 py-2 text-sm text-slate-500">{c.noChats}</li>}
        {sessions.map((s) => {
          const on = s.id === session?.id;
          return (
            <li key={s.id} className={`group flex items-center rounded-lg ${on ? 'bg-blue-50' : 'hover:bg-slate-100'}`}>
              <button type="button" aria-current={on ? 'true' : undefined} onClick={() => { setListOpen(false); onOpenSession(s); }} className="min-w-0 flex-1 px-2.5 py-2 text-left">
                <span className={`block truncate text-sm ${on ? 'font-semibold text-blue-900' : 'text-slate-800'}`}>{s.title}</span>
                <span className="block text-xs text-slate-500">{t(`subjects.${s.subject}`)}</span>
              </button>
              <button type="button" onClick={() => removeChat(s.id)} title={confirmDel === s.id ? c.confirmDel : c.del} aria-label={confirmDel === s.id ? c.confirmDel : `${c.del}: ${s.title}`}
                className={`mr-1 rounded-md p-1.5 focus-visible:opacity-100 ${confirmDel === s.id ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-rose-600 lg:opacity-0 lg:group-hover:opacity-100'}`}>
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );

  const steps = session?.steps ?? [];
  const doneSteps = steps.filter((s) => s.status === 'completed').length;
  const working = steps.some((s) => s.status === 'active');
  const lastIsReply = bubbles[bubbles.length - 1]?.role === 'tutor';

  const composer = (
    <div className="mx-auto w-full max-w-3xl">
      {showSymbols && (
        <div className="mb-2 flex max-h-24 flex-wrap gap-1 overflow-y-auto">
          {MATH_SYMBOLS.map((sym) => (
            <button key={sym.label} type="button" title={localizeSymbolTitle(sym.title, lang)} onClick={() => insert(sym.insert)}
              className="rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-700 hover:bg-slate-100">{sym.label}</button>
          ))}
        </div>
      )}
      {hasMathNotation(draft) && (
        <div className="mb-2 max-h-28 overflow-y-auto rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"><MathText text={draft} rich /></div>
      )}
      <form onSubmit={(e) => { e.preventDefault(); submit(); }}
        className="rounded-2xl border border-slate-300 bg-white p-2 shadow-sm focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/20">
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { takeFile(e.target.files?.[0]); e.target.value = ''; }} />
        {image && (
          <div className="relative mb-1 ml-1 inline-block">
            <img src={image} alt={c.image} className="h-20 max-w-[180px] rounded-lg border border-slate-200 object-cover" />
            <button type="button" onClick={() => setImage(undefined)} aria-label={c.removeImg} className="absolute -right-2 -top-2 rounded-full bg-slate-900 p-1 text-white"><X className="h-3 w-3" aria-hidden="true" /></button>
          </div>
        )}
        {imageError && <p role="alert" className="px-2 pb-1 text-xs text-rose-600">{c.imgErr}</p>}
        <textarea ref={inputRef} rows={1} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={c.placeholder} aria-label={c.placeholder} maxLength={20000}
          onKeyDown={(e) => {
            // isComposing: Enter that only confirms a Vietnamese or Chinese input suggestion must not send.
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); }
          }}
          onPaste={(e) => {
            const f = [...e.clipboardData.files].find((x) => x.type.startsWith('image/'));
            if (f) { e.preventDefault(); takeFile(f); }
          }}
          className="block max-h-[200px] w-full resize-none bg-transparent px-2 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-[15px]" />
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => fileRef.current?.click()} className={iconBtn} title={c.attach} aria-label={c.attach}><ImagePlus className="h-5 w-5" aria-hidden="true" /></button>
          <button type="button" onClick={() => setShowSymbols((v) => !v)} aria-pressed={showSymbols} className={`${iconBtn} ${showSymbols ? 'bg-slate-100 text-slate-950' : ''}`} title={c.symbols} aria-label={c.symbols}><span className="font-mono text-base" aria-hidden="true">∑</span></button>
          <label className="relative inline-flex items-center" title={mode === 'guide' ? c.guideTip : c.answerTip}>
            <span className="sr-only">{c.modeLabel}</span>
            <select value={mode} onChange={(e) => onModeChange(e.target.value as ChatMode)}
              className="h-9 cursor-pointer appearance-none rounded-lg bg-transparent pl-2.5 pr-7 text-xs font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
              <option value="guide">{c.guide}</option>
              <option value="answer">{c.answer}</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          </label>
          <button type="button" aria-pressed={reasoningMode === 'very_hard'} title={c.deepTip} aria-label={c.deep}
            onClick={() => onReasoningModeChange(reasoningMode === 'very_hard' ? 'standard' : 'very_hard')}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium ${reasoningMode === 'very_hard' ? 'bg-blue-50 text-blue-800 ring-1 ring-blue-200' : 'text-slate-700 hover:bg-slate-100'}`}>
            <Brain className="h-4 w-4" aria-hidden="true" /><span className="hidden sm:inline">{c.deep}</span>
          </button>
          <span className="flex-1" />
          {isReplying ? (
            <button type="button" onClick={onStop} title={c.stop} aria-label={c.stop} className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white hover:bg-slate-700"><Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" /></button>
          ) : (
            <button type="submit" disabled={isBusy || (!draft.trim() && !image)} title={c.send} aria-label={c.send} className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-40"><ArrowUp className="h-5 w-5" aria-hidden="true" /></button>
          )}
        </div>
      </form>
      <p className="mt-1.5 text-center text-[11px] text-slate-500">{c.foot}</p>
    </div>
  );

  const actions = (m: DialogueMessage) => {
    const guided = working && m.actionIntent !== 'reveal_solution';
    return (
      <div className="mt-3 flex flex-wrap gap-2">
        {guided && <button type="button" disabled={isBusy} className={chip} onClick={() => onSend(c.hint, undefined, 'smaller_hint')}><Lightbulb className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />{c.hint}</button>}
        {guided && <button type="button" disabled={isBusy} className={chip} onClick={() => onSend(c.concept, undefined, 'ask_concept')}><BookOpen className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />{c.concept}</button>}
        {guided && <button type="button" disabled={isBusy} className={chip} onClick={() => onSend(c.reveal, undefined, 'reveal_solution')}><Eye className="h-3.5 w-3.5" aria-hidden="true" />{c.reveal}</button>}
        {!guided && (steps.length > 0 || m.actionIntent === 'reveal_solution') && <button type="button" disabled={isBusy} className={chip} onClick={onSimilar}><Shuffle className="h-3.5 w-3.5" aria-hidden="true" />{isGenerating ? c.making : c.similar}</button>}
        {session?.graphExpression && <button type="button" className={chip} onClick={() => onOpenGraph(session.graphExpression!)}><LineChart className="h-3.5 w-3.5" aria-hidden="true" />{c.graph}</button>}
      </div>
    );
  };

  return (
    <div ref={rootRef} className="relative flex min-h-[360px] bg-white" style={{ height: `calc(100dvh - ${top}px)` }}
      onDragOver={(e) => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); setDragging(true); } }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false); }}
      onDrop={(e) => { e.preventDefault(); setDragging(false); takeFile(e.dataTransfer.files[0]); }}>
      <aside aria-label={c.chats} className="hidden w-64 shrink-0 border-r border-slate-200 bg-slate-50 md:block">{list}</aside>
      {listOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button type="button" aria-label={c.close} onClick={() => setListOpen(false)} className="absolute inset-0 bg-slate-950/40" />
          <div role="dialog" aria-label={c.chats} className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-slate-50 shadow-xl">{list}</div>
        </div>
      )}

      <section aria-label={c.title} className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-1 border-b border-slate-200 px-2 sm:px-4">
          <button type="button" onClick={() => setListOpen(true)} className={`${iconBtn} md:hidden`} aria-label={c.chats}><Menu className="h-5 w-5" aria-hidden="true" /></button>
          <h1 className="min-w-0 flex-1 truncate px-1 text-sm font-semibold text-slate-950">{session ? session.title : c.title}</h1>
          {session && session.messages.length > 0 && (
            <>
              <button type="button" onClick={() => setDetailsOpen((v) => !v)} aria-expanded={detailsOpen}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium ${detailsOpen ? 'bg-slate-100 text-slate-950' : 'text-slate-700 hover:bg-slate-100'}`}>
                <ListChecks className="h-4 w-4" aria-hidden="true" />{c.details}{steps.length > 0 && <span className="tabular-nums">{doneSteps}/{steps.length}</span>}
              </button>
              <button type="button" onClick={exportChat} className={iconBtn} title={c.exportNotes} aria-label={c.exportNotes}><Download className="h-4 w-4" aria-hidden="true" /></button>
            </>
          )}
          <button type="button" onClick={onNewChat} className={`${iconBtn} md:hidden`} aria-label={c.newChat}><Plus className="h-5 w-5" aria-hidden="true" /></button>
        </header>

        {detailsOpen && session && (
          <div className="max-h-[45%] shrink-0 overflow-y-auto border-b border-slate-200 bg-slate-50 px-4 py-3">
            <div className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
              <div>
                {steps.length === 0 && <p className="text-sm text-slate-500">{c.noSteps}</p>}
                <ol className="space-y-1.5">
                  {steps.map((s, i) => (
                    <li key={s.id} className={`flex gap-2 text-sm ${s.status === 'locked' ? 'text-slate-500' : 'text-slate-900'}`}>
                      <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-semibold ${s.status === 'completed' ? 'bg-emerald-600 text-white' : s.status === 'active' ? 'bg-blue-700 text-white' : 'bg-slate-200 text-slate-600'}`}>
                        {s.status === 'completed' ? <Check className="h-3 w-3" aria-hidden="true" /> : i + 1}
                      </span>
                      <MathText text={s.title} className={s.status === 'active' ? 'font-semibold' : ''} />
                    </li>
                  ))}
                </ol>
                {session.formulaLatex && <div className="mt-3 text-sm"><p className="text-xs font-semibold text-slate-500">{c.formula}</p><FormulaBlock latex={session.formulaLatex.replace(/^\$+|\$+$/g, '')} /></div>}
              </div>
              <label className="block text-xs font-semibold text-slate-500">{c.notes}
                <textarea value={session.scratchpad} onChange={(e) => onUpdateNotes(e.target.value)} rows={4} placeholder={c.notesHint}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus:border-blue-600 focus:outline-none" />
              </label>
            </div>
          </div>
        )}

        {!session ? (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4">
            <div className="m-auto w-full max-w-3xl py-6">
              <Mascot className="mx-auto h-24 w-auto sm:h-28" />
              <h2 className="mt-4 text-center font-display text-2xl font-semibold text-slate-950 sm:text-3xl">{greetingName ? c.helloName.replace('{n}', () => greetingName) : c.hello}</h2>
              <p className="mx-auto mb-6 mt-2 max-w-xl text-center text-sm text-slate-600">{c.sub}</p>
              {composer}
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {c.starters.map(([label, text]) => (
                  <button key={label} type="button" disabled={isBusy} onClick={() => onSend(text)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-blue-300 hover:bg-blue-50 disabled:opacity-50">
                    <span className="block text-sm font-semibold text-slate-900">{label}</span>
                    <span className="mt-0.5 line-clamp-2 block text-xs text-slate-600">{text}</span>
                  </button>
                ))}
              </div>
              {errorMessage && <p role="alert" className="mt-4 text-center text-sm text-rose-600">{errorMessage}</p>}
            </div>
          </div>
        ) : (
          <>
            <div ref={scrollRef} data-testid="chat-thread" className="min-h-0 flex-1 overflow-y-auto px-4 py-5">
              <div className="mx-auto max-w-3xl space-y-6" aria-live="polite">
                {bubbles.map((m, i) => {
                  const last = i === bubbles.length - 1;
                  if (m.role === 'student') {
                    return (
                      <div key={m.id} ref={last ? lastRef : undefined} className="flex flex-col items-end gap-2">
                        {m.imageDataUrl && (
                          <button type="button" onClick={() => setZoom(m.imageDataUrl!)} aria-label={c.view}><img src={m.imageDataUrl} alt={c.image} className="max-h-56 max-w-[min(320px,80vw)] rounded-2xl border border-slate-200 object-contain" /></button>
                        )}
                        {m.content && <div className="max-w-[85%] rounded-2xl rounded-br-md bg-blue-50 px-4 py-2.5 text-[15px] text-slate-900 ring-1 ring-blue-100"><MathText text={m.content} onOpenCodeInCompiler={onOpenInCompiler} /></div>}
                      </div>
                    );
                  }
                  return (
                    <div key={m.id} ref={last ? lastRef : undefined} className="text-[15px] text-slate-800">
                      <MathText text={m.content} rich onOpenCodeInCompiler={onOpenInCompiler} />
                      {m.guidingQuestion && <MathText text={m.guidingQuestion} rich className="mt-3 font-medium text-slate-950" />}
                      {m.assessment === 'solved' && <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200"><Check className="h-4 w-4" aria-hidden="true" />{c.solved}</p>}
                      <div className="mt-2">
                        <button type="button" onClick={() => void copy(m)} className="inline-flex items-center gap-1 rounded-md py-1 text-xs text-slate-500 hover:text-slate-900">
                          {copiedId === m.id ? <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}{copiedId === m.id ? c.copied : c.copy}
                        </button>
                      </div>
                      {last && !isReplying && actions(m)}
                    </div>
                  );
                })}
                {isReplying && (
                  <div role="status" className="flex items-center gap-1.5 py-1" aria-label={c.thinking}>
                    {[0, 1, 2].map((k) => <span key={k} className="h-2 w-2 animate-bounce rounded-full bg-blue-600" style={{ animationDelay: `${k * 0.15}s` }} />)}
                    <span className="ml-1 text-xs text-slate-500">{c.thinking}…</span>
                  </div>
                )}
                {lastIsReply && errorMessage && <p role="alert" className="text-sm text-rose-600">{errorMessage}</p>}
                {!isReplying && !lastIsReply && (
                  <div className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
                    {errorMessage && <><AlertCircle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" /><span role="alert" className="min-w-0 flex-1">{errorMessage}</span></>}
                    <button type="button" disabled={isBusy} onClick={onRetry} className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100 disabled:opacity-50"><RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />{c.retry}</button>
                  </div>
                )}
              </div>
            </div>
            <div className="shrink-0 border-t border-slate-200 bg-white px-3 pb-2 pt-3 sm:px-4">{composer}</div>
          </>
        )}
      </section>

      {dragging && <div className="pointer-events-none absolute inset-3 z-30 grid place-items-center rounded-2xl border-2 border-dashed border-blue-500 bg-blue-50/90 text-sm font-semibold text-blue-900">{c.drop}</div>}
      {zoom && (
        <button type="button" onClick={() => setZoom(null)} aria-label={c.close} className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4"><img src={zoom} alt={c.image} className="max-h-full max-w-full rounded-lg object-contain" /></button>
      )}
    </div>
  );
};
