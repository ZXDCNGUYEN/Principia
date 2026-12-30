import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ArrowUp, Brain, ChevronDown, FileText, Loader2, Mic, Plus, Square, X } from 'lucide-react';
import { MATH_SYMBOLS } from '../../data/stemSamples';
import { localizeSymbolTitle } from '../../i18n/content';
import type { Lang } from '../../i18n/core';
import { ChatFileError, FILE_ACCEPT, readChatFile } from '../../utils/chatFiles';
import { prepareChatImage } from '../../utils/chatImage';
import { hasMathNotation, type ChatMode, type ReasoningMode } from '../../utils/socraticEngine';
import { MathText } from '../MathText';
import { CHAT_COPY, fill } from './copy';
import type { ChatInput } from './types';
import { iconBtn } from './ui';

const MAX_IMAGES = 6;
const MAX_FILES = 5;

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
const speechWindow = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
const SpeechInput = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;

export interface ComposerHandle {
  addFiles: (files: Iterable<File>) => void;
}

interface Props {
  lang: Lang;
  isBusy: boolean;
  isReplying: boolean;
  mode: ChatMode;
  onModeChange: (m: ChatMode) => void;
  reasoningMode: ReasoningMode;
  onReasoningModeChange: (m: ReasoningMode) => void;
  /** Focuses the box when it changes. */
  focusKey: string;
  /** Attachments picked in the library. */
  seed?: ChatInput | null;
  onSend: (input: ChatInput) => void;
  onStop: () => void;
}

export const Composer = forwardRef<ComposerHandle, Props>(({ lang, isBusy, isReplying, mode, onModeChange, reasoningMode, onReasoningModeChange, focusKey, seed, onSend, onStop }, handle) => {
  const c = CHAT_COPY[lang];
  const [draft, setDraft] = useState(seed?.text ?? '');
  const [images, setImages] = useState<string[]>(seed?.images ?? []);
  const [files, setFiles] = useState<ChatInput['files']>(seed?.files ?? []);
  const [reading, setReading] = useState(0);
  const [problem, setProblem] = useState('');
  const [showSymbols, setShowSymbols] = useState(false);
  const [listening, setListening] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const recRef = useRef<Recognition | null>(null);

  // On phones, focusing would pop the keyboard over the chat.
  useEffect(() => {
    if (window.matchMedia('(hover: hover)').matches) inputRef.current?.focus({ preventScroll: true });
  }, [focusKey]);
  useEffect(() => () => recRef.current?.abort(), []);
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [draft]);

  const addFiles = async (picked: Iterable<File>) => {
    setProblem('');
    let photos = images.length;
    let docs = files.length;
    for (const file of picked) {
      const photo = file.type.startsWith('image/');
      if (photo ? photos >= MAX_IMAGES : docs >= MAX_FILES) {
        setProblem(c.filesFull);
        continue;
      }
      if (photo) photos++;
      else docs++;
      setReading((n) => n + 1);
      try {
        if (photo) {
          const url = await prepareChatImage(file).catch(() => { throw new ChatFileError('read'); });
          setImages((prev) => [...prev, url].slice(0, MAX_IMAGES));
        } else {
          const read = await readChatFile(file);
          setFiles((prev) => [...prev, read].slice(0, MAX_FILES));
        }
      } catch (err) {
        setProblem(`${file.name}: ${c.fileErr[err instanceof ChatFileError ? err.problem : 'read']}`);
      } finally {
        setReading((n) => n - 1);
      }
    }
  };
  useImperativeHandle(handle, () => ({ addFiles: (f) => void addFiles(f) }));

  const ready = !isBusy && reading === 0 && (!!draft.trim() || images.length > 0 || files.length > 0);
  const submit = () => {
    if (!ready) return;
    recRef.current?.abort();
    onSend({ text: draft.trim() || (images.length > 0 ? c.imageOnly : c.fileOnly), images, files });
    setDraft('');
    setImages([]);
    setFiles([]);
    setProblem('');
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

  const dictate = () => {
    if (listening) return recRef.current?.stop();
    if (!SpeechInput) return;
    const rec = new SpeechInput();
    const before = draft.trim() ? `${draft.trimEnd()} ` : '';
    rec.lang = lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US';
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => { if (recRef.current === rec) setDraft(before + Array.from(e.results).map((r) => r[0].transcript).join('')); };
    rec.onend = rec.onerror = () => {
      if (recRef.current === rec) recRef.current = null;
      setListening(false);
    };
    recRef.current = rec;
    rec.start();
    setListening(true);
  };

  return (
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
        <input ref={fileRef} type="file" multiple accept={FILE_ACCEPT} className="hidden" onChange={(e) => { void addFiles([...(e.target.files ?? [])]); e.target.value = ''; }} />
        {(images.length > 0 || files.length > 0 || reading > 0) && (
          <div className="flex flex-wrap items-center gap-3 px-1 pb-2 pt-1">
            {images.map((src, i) => (
              <div key={i} className="relative">
                <img src={src} alt={c.image} className="h-16 w-16 rounded-lg border border-slate-200 object-cover" />
                <button type="button" onClick={() => setImages(images.filter((_, k) => k !== i))} aria-label={fill(c.removeItem, c.image)} className="absolute -right-2 -top-2 rounded-full bg-slate-900 p-1 text-white"><X className="h-3 w-3" aria-hidden="true" /></button>
              </div>
            ))}
            {files.map((f) => (
              <span key={f.id} className="inline-flex max-w-[220px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-2.5 pr-1 text-xs text-slate-800">
                <FileText className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" /><span className="truncate">{f.name}</span>
                <button type="button" onClick={() => setFiles(files.filter((x) => x.id !== f.id))} aria-label={fill(c.removeItem, f.name)} className="rounded p-1 text-slate-500 hover:text-slate-950"><X className="h-3 w-3" aria-hidden="true" /></button>
              </span>
            ))}
            {reading > 0 && <span role="status" className="inline-flex items-center gap-1.5 text-xs text-slate-600"><Loader2 className="h-4 w-4 animate-spin text-blue-700" aria-hidden="true" />{c.reading}</span>}
          </div>
        )}
        {problem && <p role="alert" className="px-2 pb-1 text-xs text-rose-600">{problem}</p>}
        <textarea ref={inputRef} rows={1} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={c.placeholder} aria-label={c.placeholder} maxLength={20000}
          onKeyDown={(e) => {
            // isComposing: Enter that only confirms a Vietnamese or Chinese input suggestion must not send.
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); }
          }}
          onPaste={(e) => {
            const pasted = [...e.clipboardData.files];
            if (pasted.length > 0) { e.preventDefault(); void addFiles(pasted); }
          }}
          className="block max-h-[200px] w-full resize-none bg-transparent px-2 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-[15px]" />
        <div className="flex items-center gap-0.5 sm:gap-1">
          <button type="button" onClick={() => fileRef.current?.click()} className={iconBtn} title={c.attach} aria-label={c.attach}><Plus className="h-5 w-5" aria-hidden="true" /></button>
          <button type="button" onClick={() => setShowSymbols((v) => !v)} aria-pressed={showSymbols} className={`${iconBtn} ${showSymbols ? 'bg-slate-100 text-slate-950' : ''}`} title={c.symbols} aria-label={c.symbols}><span className="font-mono text-base" aria-hidden="true">∑</span></button>
          <label className="relative inline-flex min-w-0 items-center" title={mode === 'guide' ? c.guideTip : c.answerTip}>
            <span className="sr-only">{c.modeLabel}</span>
            <select value={mode} onChange={(e) => onModeChange(e.target.value as ChatMode)}
              className="h-9 min-w-0 cursor-pointer appearance-none truncate rounded-lg bg-white pl-2.5 pr-7 text-xs font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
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
          {SpeechInput && (
            <button type="button" onClick={dictate} aria-pressed={listening} title={listening ? c.dictateStop : c.dictate} aria-label={listening ? c.dictateStop : c.dictate}
              className={listening ? 'inline-flex h-9 w-9 shrink-0 animate-pulse items-center justify-center rounded-lg bg-rose-600 text-white' : iconBtn}><Mic className="h-5 w-5" aria-hidden="true" /></button>
          )}
          {isReplying ? (
            <button type="button" onClick={onStop} title={c.stop} aria-label={c.stop} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white hover:bg-slate-700"><Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" /></button>
          ) : (
            <button type="submit" disabled={!ready} title={c.send} aria-label={c.send} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-40"><ArrowUp className="h-5 w-5" aria-hidden="true" /></button>
          )}
        </div>
      </form>
      <p className="mt-1.5 text-center text-[11px] text-slate-500">{c.foot}</p>
    </div>
  );
});
Composer.displayName = 'Composer';
