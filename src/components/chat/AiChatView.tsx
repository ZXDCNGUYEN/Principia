import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle, Bookmark, BookmarkCheck, BookOpen, Check, Copy, Download, Eye, FileText, Folder, Ghost, Lightbulb, LineChart,
  Layers, ListChecks, Menu, Pencil, Plus, RefreshCw, Share2, Shuffle, Volume2, VolumeX,
} from 'lucide-react';
import { useI18n } from '../../i18n/core';
import type { CompilerLanguage } from '../../utils/compilerTypes';
import { newId } from '../../utils/chatFiles';
import { fitFiles, MAX_INSTRUCTIONS, MAX_PROJECTS, MAX_SAVED, messageImages, sessionFiles, speakable, type ChatProject, type ChatWorkspace } from '../../utils/chatWorkspace';
import {
  formatSessionMarkdown,
  type ActionIntent, type ChatMode, type DialogueMessage, type ProblemSession, type ReasoningMode,
} from '../../utils/socraticEngine';
import { Mascot } from '../Mascot';
import { FormulaBlock, MathText } from '../MathText';
import { ChatSidebar, type SessionPatch } from './ChatSidebar';
import { Composer, type ComposerHandle } from './Composer';
import { CHAT_COPY, fill } from './copy';
import { LibraryPage } from './LibraryPage';
import { ProjectPage } from './ProjectPage';
import { ShareDialog } from './ShareDialog';
import { StudySetDialog } from './StudySetDialog';
import type { ChatInput } from './types';
import { chip, Dialog, field, iconBtn, primary, secondary, smallBtn } from './ui';

/** Says that the AI is working and, once the wait is noticeable, for how long. */
function WaitingText({ c, deep }: { c: (typeof CHAT_COPY)['vi']; deep: boolean }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const from = Date.now();
    const id = setInterval(() => setSeconds(Math.floor((Date.now() - from) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span aria-hidden="true" className="ml-1 text-xs text-slate-500">
      {deep ? c.thinkingDeep : `${c.thinking}…`}{seconds >= 4 && <span className="tabular-nums"> {c.waited(seconds)}</span>}
    </span>
  );
}

export interface AiChatViewProps {
  session: ProblemSession | null;
  sessions: ProblemSession[];
  /** Waiting for a reply in the open chat. */
  isReplying: boolean;
  /** Waiting for a reply in any chat (one at a time). */
  isBusy: boolean;
  /** What has been written of the reply so far. */
  partialReply: string;
  errorMessage: string | null;
  mode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
  reasoningMode: ReasoningMode;
  onReasoningModeChange: (mode: ReasoningMode) => void;
  greetingName?: string;
  signedIn: boolean;
  /** Changes when "New chat" is pressed anywhere, to focus the message box. */
  focusSignal: number;
  /** undefined = the chat, "library", or "p-<project id>". */
  page?: string;
  onOpenPage: (page?: string) => void;
  workspace: ChatWorkspace;
  onWorkspaceChange: React.Dispatch<React.SetStateAction<ChatWorkspace>>;
  onSend: (input: ChatInput, intent?: ActionIntent, target?: { projectId?: string; temporary?: boolean }) => void;
  onEdit: (messageId: string, text: string) => void;
  onChangeSession: (id: string, patch: SessionPatch) => void;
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
  onOpenCards: () => void;
}

const FIRST = 'first';
const canSpeak = 'speechSynthesis' in window;

export const AiChatView: React.FC<AiChatViewProps> = ({
  session, sessions, isReplying, isBusy, partialReply, errorMessage, mode, onModeChange, reasoningMode, onReasoningModeChange, greetingName, signedIn,
  focusSignal, page, onOpenPage, workspace, onWorkspaceChange, onSend, onEdit, onChangeSession, onSimilar, isGenerating, onStop, onRetry, onNewChat,
  onOpenSession, onDeleteSession, onUpdateNotes, onOpenGraph, onOpenInCompiler, onOpenCards,
}) => {
  const { t, lang } = useI18n();
  const c = CHAT_COPY[lang];
  const [listOpen, setListOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [dialog, setDialog] = useState<'project' | 'personal' | null>(null);
  const [text, setText] = useState('');
  const [temporary, setTemporary] = useState(false);
  const [seed, setSeed] = useState<{ n: number; input: ChatInput | null }>({ n: 0, input: null });
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [setOpen, setSetOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [top, setTop] = useState(65);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<ComposerHandle>(null);

  const project = page?.startsWith('p-') ? workspace.projects.find((p) => p.id === page.slice(2)) : undefined;
  const view = page === 'library' ? 'library' : project ? 'project' : 'chat';
  const sessionProject = workspace.projects.find((p) => p.id === session?.projectId);

  // Older sessions store the problem outside `messages`; show it as the first bubble.
  const bubbles = useMemo<DialogueMessage[]>(() => {
    if (!session) return [];
    return [
      { id: FIRST, role: 'student', content: session.problemText, imageDataUrl: session.imageDataUrl, moreImages: session.moreImages, files: session.files, timestamp: session.updatedAt },
      ...session.messages,
    ];
  }, [session]);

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
  useEffect(() => { setDetailsOpen(false); setEditing(null); }, [session?.id]);
  useEffect(() => { setTemporary(false); }, [focusSignal, session?.id]);
  // Attachments picked in the library are for one new chat only.
  useEffect(() => { setSeed((s) => (s.input ? { ...s, input: null } : s)); }, [session?.id, view]);
  useEffect(() => {
    if (canSpeak) window.speechSynthesis.cancel();
    setSpeakingId(null);
    return () => { if (canSpeak) window.speechSynthesis.cancel(); };
  }, [session?.id, view]);

  // A new question scrolls to the bottom; a reply is then read from its first line, so nothing moves under the reader.
  const streaming = isReplying && partialReply !== '';
  const wasStreaming = useRef(false);
  useEffect(() => {
    const finished = wasStreaming.current && !streaming;
    wasStreaming.current = streaming;
    const box = scrollRef.current;
    // The finished reply takes the place of the streamed one: leave the reader where they are.
    if (!box || finished) return;
    const last = lastRef.current;
    const reply = streaming || bubbles[bubbles.length - 1]?.role === 'tutor';
    if (reply && last) box.scrollTop += last.getBoundingClientRect().top - box.getBoundingClientRect().top - 72;
    else box.scrollTop = box.scrollHeight;
  }, [bubbles.length, session?.id, isReplying, streaming, errorMessage, view]);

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

  const send = (value: string, intent?: ActionIntent) => onSend({ text: value, images: [], files: [] }, intent);

  const fullText = (m: DialogueMessage) => [m.content, m.guidingQuestion].filter(Boolean).join('\n\n');
  const copy = async (m: DialogueMessage) => {
    try {
      await navigator.clipboard.writeText(fullText(m));
      setCopiedId(m.id);
      window.setTimeout(() => setCopiedId((x) => (x === m.id ? null : x)), 1600);
    } catch {
      // Clipboard may be restricted
    }
  };
  const speak = (m: DialogueMessage) => {
    window.speechSynthesis.cancel();
    if (speakingId === m.id) return setSpeakingId(null);
    const u = new SpeechSynthesisUtterance(speakable(fullText(m)));
    u.lang = lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US';
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').startsWith(u.lang.slice(0, 2)));
    if (voice) u.voice = voice;
    u.onend = u.onerror = () => setSpeakingId((x) => (x === m.id ? null : x));
    setSpeakingId(m.id);
    window.speechSynthesis.speak(u);
  };
  const isSaved = (m: DialogueMessage) => workspace.saved.some((a) => a.id === m.id);
  const unsave = (id: string) => onWorkspaceChange((w) => ({ ...w, saved: w.saved.filter((a) => a.id !== id) }));
  const toggleSaved = (m: DialogueMessage) => {
    if (!session) return;
    if (isSaved(m)) return unsave(m.id);
    onWorkspaceChange((w) => ({ ...w, saved: [{ id: m.id, sessionId: session.id, title: session.title, content: fullText(m).slice(0, 20_000), savedAt: new Date().toISOString() }, ...w.saved].slice(0, MAX_SAVED) }));
  };

  const patchProject = (id: string, patch: (p: ChatProject) => ChatProject) => onWorkspaceChange((w) => ({ ...w, projects: w.projects.map((p) => (p.id === id ? patch(p) : p)) }));
  const createProject = () => {
    const name = text.trim();
    if (!name || workspace.projects.length >= MAX_PROJECTS) return;
    const id = newId('project');
    onWorkspaceChange((w) => ({ ...w, projects: [{ id, name, instructions: '', files: [], createdAt: new Date().toISOString() }, ...w.projects] }));
    setDialog(null);
    onOpenPage(`p-${id}`);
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

  const openDialog = (which: 'project' | 'personal') => {
    setListOpen(false);
    setText(which === 'personal' ? workspace.about : '');
    setDialog(which);
  };
  const sidebar = (
    <ChatSidebar lang={lang} sessions={sessions} activeId={session?.id} projects={workspace.projects} page={view === 'chat' ? undefined : page} signedIn={signedIn}
      onNewChat={() => { setListOpen(false); onNewChat(); }} onOpenSession={(s) => { setListOpen(false); onOpenSession(s); }} onOpenPage={(p) => { setListOpen(false); onOpenPage(p); }}
      onNewProject={() => openDialog('project')} onPersonal={() => openDialog('personal')} onChangeSession={onChangeSession} onDeleteSession={onDeleteSession} />
  );

  const steps = session?.steps ?? [];
  const doneSteps = steps.filter((s) => s.status === 'completed').length;
  const working = steps.some((s) => s.status === 'active');
  const lastIsReply = bubbles[bubbles.length - 1]?.role === 'tutor';

  const composer = (
    <Composer key={`${view}-${project?.id ?? ''}-${seed.n}`} ref={composerRef} lang={lang} isBusy={isBusy} isReplying={isReplying && view === 'chat'} mode={mode} onModeChange={onModeChange}
      reasoningMode={reasoningMode} onReasoningModeChange={onReasoningModeChange} focusKey={`${focusSignal}-${session?.id ?? ''}`} seed={seed.input}
      onSend={(input) => onSend(input, undefined, project ? { projectId: project.id } : !session && temporary ? { temporary: true } : undefined)}
      onStop={onStop} />
  );

  const actions = (m: DialogueMessage) => {
    const guided = working && m.actionIntent !== 'reveal_solution';
    return (
      <div className="mt-2 space-y-2">
        <div className="flex flex-wrap gap-2">
          {guided && <button type="button" disabled={isBusy} className={chip} onClick={() => send(c.hint, 'smaller_hint')}><Lightbulb className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />{c.hint}</button>}
          {guided && <button type="button" disabled={isBusy} className={chip} onClick={() => send(c.concept, 'ask_concept')}><BookOpen className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />{c.concept}</button>}
          {guided && <button type="button" disabled={isBusy} className={chip} onClick={() => send(c.reveal, 'reveal_solution')}><Eye className="h-3.5 w-3.5" aria-hidden="true" />{c.reveal}</button>}
          {!guided && (steps.length > 0 || m.actionIntent === 'reveal_solution') && <button type="button" disabled={isBusy} className={chip} onClick={onSimilar}><Shuffle className="h-3.5 w-3.5" aria-hidden="true" />{isGenerating ? c.making : c.similar}</button>}
          {session?.graphExpression && <button type="button" className={chip} onClick={() => onOpenGraph(session.graphExpression!)}><LineChart className="h-3.5 w-3.5" aria-hidden="true" />{c.graph}</button>}
        </div>
        {m.followUps && (
          <ul className="space-y-1.5">
            {m.followUps.map((q) => (
              <li key={q}><button type="button" disabled={isBusy} onClick={() => send(q)} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left text-sm text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50 disabled:opacity-50"><MathText text={q} /></button></li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  const studentBubble = (m: DialogueMessage, last: boolean) => {
    const photos = messageImages(m);
    const canEdit = !isBusy && !['smaller_hint', 'ask_concept'].includes(m.actionIntent ?? '');
    return (
      <div key={m.id} ref={last && !streaming ? lastRef : undefined} className="group flex flex-col items-end gap-2">
        {photos.length > 0 && (
          <div className="flex max-w-[85%] flex-wrap justify-end gap-2">
            {photos.map((src, i) => (
              <button key={i} type="button" onClick={() => setZoom(src)} aria-label={c.view}><img src={src} alt={c.image} className={`rounded-2xl border border-slate-200 ${photos.length > 1 ? 'h-32 w-32 object-cover' : 'max-h-56 max-w-[min(320px,80vw)] object-contain'}`} /></button>
            ))}
          </div>
        )}
        {m.files?.map((f) => (
          <span key={f.id} className="inline-flex max-w-[85%] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"><FileText className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" /><span className="truncate">{f.name}</span></span>
        ))}
        {editing?.id === m.id ? (
          <form className="w-full space-y-2" onSubmit={(e) => { e.preventDefault(); const v = editing.text.trim(); if (v && !isBusy) { setEditing(null); onEdit(m.id, v); } }}>
            <textarea autoFocus value={editing.text} onChange={(e) => setEditing({ id: m.id, text: e.target.value })} rows={3} maxLength={20000} aria-label={c.edit} className={field} />
            <div className="flex justify-end gap-2">
              <button type="button" className={secondary} onClick={() => setEditing(null)}>{c.cancel}</button>
              <button type="submit" disabled={isBusy || !editing.text.trim()} className={primary}>{c.editSend}</button>
            </div>
          </form>
        ) : (
          m.content && (
            <div className="flex max-w-[92%] items-end justify-end gap-1">
              {canEdit && <button type="button" onClick={() => setEditing({ id: m.id, text: m.content })} title={c.edit} aria-label={c.edit} className={`${smallBtn} shrink-0 focus-visible:opacity-100 lg:opacity-0 lg:group-hover:opacity-100`}><Pencil className="h-3.5 w-3.5" aria-hidden="true" /></button>}
              <div className="min-w-0 rounded-2xl rounded-br-md bg-blue-50 px-4 py-2.5 text-[15px] text-slate-900 ring-1 ring-blue-100"><MathText text={m.content} onOpenCodeInCompiler={onOpenInCompiler} /></div>
            </div>
          )
        )}
      </div>
    );
  };

  const tutorBubble = (m: DialogueMessage, last: boolean) => (
    <div key={m.id} ref={last ? lastRef : undefined} className="text-[15px] text-slate-800">
      <MathText text={m.content} rich onOpenCodeInCompiler={onOpenInCompiler} />
      {m.guidingQuestion && <MathText text={m.guidingQuestion} rich className="mt-3 font-medium text-slate-950" />}
      {m.assessment === 'solved' && <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200"><Check className="h-4 w-4" aria-hidden="true" />{c.solved}</p>}
      <div className="-ml-2 mt-1 flex items-center">
        <button type="button" onClick={() => void copy(m)} title={copiedId === m.id ? c.copied : c.copy} aria-label={copiedId === m.id ? c.copied : c.copy} className={smallBtn}>{copiedId === m.id ? <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}</button>
        <button type="button" onClick={() => toggleSaved(m)} aria-pressed={isSaved(m)} title={isSaved(m) ? c.kept : c.keep} aria-label={isSaved(m) ? c.kept : c.keep} className={smallBtn}>{isSaved(m) ? <BookmarkCheck className="h-4 w-4 text-blue-700" aria-hidden="true" /> : <Bookmark className="h-4 w-4" aria-hidden="true" />}</button>
        {canSpeak && <button type="button" onClick={() => speak(m)} title={speakingId === m.id ? c.speakStop : c.speak} aria-label={speakingId === m.id ? c.speakStop : c.speak} className={smallBtn}>{speakingId === m.id ? <VolumeX className="h-4 w-4 text-blue-700" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}</button>}
        {last && m.assessment !== 'solved' && <button type="button" disabled={isBusy} onClick={onRetry} title={c.again} aria-label={c.again} className={smallBtn}><RefreshCw className="h-4 w-4" aria-hidden="true" /></button>}
      </div>
      {last && !isReplying && actions(m)}
    </div>
  );

  const title = view === 'library' ? c.library : project ? project.name : session ? session.title : temporary ? c.temp : c.title;
  const tempChat = session?.temporary || (!session && temporary);

  return (
    <div ref={rootRef} className="relative flex min-h-[360px] bg-white" style={{ height: `calc(100dvh - ${top}px)` }}
      onDragOver={(e) => { if (view !== 'library' && [...e.dataTransfer.types].includes('Files')) { e.preventDefault(); setDragging(true); } }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false); }}
      onDrop={(e) => { if (!dragging) return; e.preventDefault(); setDragging(false); composerRef.current?.addFiles([...e.dataTransfer.files]); }}>
      <aside aria-label={c.chats} className="hidden w-64 shrink-0 border-r border-slate-200 bg-slate-50 md:block">{sidebar}</aside>
      {listOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button type="button" aria-label={c.close} onClick={() => setListOpen(false)} className="absolute inset-0 bg-slate-950/40" />
          <div role="dialog" aria-label={c.chats} className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-slate-50 shadow-xl">{sidebar}</div>
        </div>
      )}

      <section aria-label={c.title} className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-1 border-b border-slate-200 px-2 sm:px-4">
          <button type="button" onClick={() => setListOpen(true)} className={`${iconBtn} md:hidden`} aria-label={c.chats}><Menu className="h-5 w-5" aria-hidden="true" /></button>
          <div className="flex min-w-0 flex-1 items-center gap-2 px-1">
            {view === 'chat' && sessionProject && <button type="button" onClick={() => onOpenPage(`p-${sessionProject.id}`)} className="inline-flex min-w-0 max-w-[40%] shrink-0 items-center gap-1 text-xs font-medium text-blue-700 hover:underline"><Folder className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span className="truncate">{sessionProject.name}</span></button>}
            {tempChat && view === 'chat' && <Ghost className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />}
            <h1 className="truncate font-sans text-sm font-semibold text-slate-950">{title}</h1>
          </div>
          {view === 'chat' && !session && (
            <button type="button" aria-pressed={temporary} onClick={() => setTemporary((v) => !v)} className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium ${temporary ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}><Ghost className="h-4 w-4" aria-hidden="true" />{c.temp}</button>
          )}
          {view === 'chat' && session && session.messages.length > 0 && (
            <>
              <button type="button" onClick={() => setDetailsOpen((v) => !v)} aria-expanded={detailsOpen}
                className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium ${detailsOpen ? 'bg-slate-100 text-slate-950' : 'text-slate-700 hover:bg-slate-100'}`}>
                <ListChecks className="h-4 w-4" aria-hidden="true" /><span className="hidden sm:inline">{c.details}</span>{steps.length > 0 && <span className="tabular-nums">{doneSteps}/{steps.length}</span>}
              </button>
              {signedIn && lastIsReply && <button type="button" onClick={() => setSetOpen(true)} className={iconBtn} title={lang === 'vi' ? 'Biến chat thành bài ôn' : 'Make revision'} aria-label={lang === 'vi' ? 'Biến chat thành bài ôn' : 'Make revision'}><Layers className="h-4 w-4" aria-hidden="true" /></button>}
              {signedIn && lastIsReply && <button type="button" onClick={() => setShareOpen(true)} className={iconBtn} title={lang === 'vi' ? 'Chia sẻ' : 'Share'} aria-label={lang === 'vi' ? 'Chia sẻ' : 'Share'}><Share2 className="h-4 w-4" aria-hidden="true" /></button>}
              <button type="button" onClick={exportChat} className={iconBtn} title={c.exportNotes} aria-label={c.exportNotes}><Download className="h-4 w-4" aria-hidden="true" /></button>
            </>
          )}
          <button type="button" onClick={onNewChat} className={`${iconBtn} md:hidden`} aria-label={c.newChat}><Plus className="h-5 w-5" aria-hidden="true" /></button>
        </header>

        {view === 'library' && (
          <LibraryPage sessions={sessions} workspace={workspace} onOpenSession={onOpenSession} onUnsave={unsave} onZoom={setZoom}
            onAsk={(input) => { setSeed((s) => ({ n: s.n + 1, input })); onNewChat(); }} />
        )}
        {project && (
          <ProjectPage key={project.id} project={project} projects={workspace.projects} sessions={sessions.filter((s) => s.projectId === project.id)} composer={composer}
            onPatch={(patch) => patchProject(project.id, patch)} onOpenSession={onOpenSession} onChangeSession={onChangeSession} onDeleteSession={onDeleteSession}
            onDelete={() => {
              onOpenPage(undefined);
              for (const s of sessions) if (s.projectId === project.id) onChangeSession(s.id, { projectId: undefined });
              onWorkspaceChange((w) => ({ ...w, projects: w.projects.filter((p) => p.id !== project.id) }));
            }} />
        )}

        {view === 'chat' && detailsOpen && session && (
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
                <textarea value={session.scratchpad} onChange={(e) => onUpdateNotes(e.target.value)} rows={4} placeholder={c.notesHint} className={`${field} mt-1`} />
              </label>
            </div>
          </div>
        )}

        {view === 'chat' && (!session ? (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4">
            <div className="m-auto w-full max-w-3xl py-6">
              <Mascot className="mx-auto h-24 w-auto sm:h-28" />
              <h2 className="mt-4 text-center font-display text-2xl font-semibold text-slate-950 sm:text-3xl">{greetingName ? fill(c.helloName, greetingName) : c.hello}</h2>
              <p className="mx-auto mb-6 mt-2 max-w-xl text-center text-sm text-slate-600">{temporary ? c.tempOn : c.sub}</p>
              {composer}
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {c.starters.map(([label, q]) => (
                  <button key={label} type="button" disabled={isBusy} onClick={() => onSend({ text: q, images: [], files: [] }, undefined, temporary ? { temporary: true } : undefined)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-blue-300 hover:bg-blue-50 disabled:opacity-50">
                    <span className="block text-sm font-semibold text-slate-900">{label}</span>
                    <span className="mt-0.5 line-clamp-2 block text-xs text-slate-600">{q}</span>
                  </button>
                ))}
              </div>
              {errorMessage && <p role="alert" className="mt-4 text-center text-sm text-rose-600">{errorMessage}</p>}
            </div>
          </div>
        ) : (
          <>
            <div ref={scrollRef} data-testid="chat-thread" className="min-h-0 flex-1 overflow-y-auto px-4 py-5">
              <div className="mx-auto max-w-3xl space-y-6">
                {session.temporary && <p className="text-center text-xs text-slate-500">{c.tempOn}</p>}
                {bubbles.map((m, i) => (m.role === 'student' ? studentBubble : tutorBubble)(m, i === bubbles.length - 1))}
                {streaming && <div ref={lastRef} className="text-[15px] text-slate-800"><MathText text={partialReply} rich /></div>}
                {isReplying && (
                  <div role="status" className="flex items-center gap-1.5 py-1" aria-label={c.thinking}>
                    {[0, 1, 2].map((k) => <span key={k} className="h-2 w-2 animate-bounce rounded-full bg-blue-600" style={{ animationDelay: `${k * 0.15}s` }} />)}
                    {!streaming && <WaitingText c={c} deep={reasoningMode === 'very_hard'} />}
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
        ))}
      </section>

      {shareOpen && session && (
        <ShareDialog title={session.title} hasFiles={bubbles.some((m) => m.files?.length || messageImages(m).length)} onClose={() => setShareOpen(false)}
          messages={bubbles.map((m) => ({ role: m.role, content: [m.content, m.guidingQuestion].filter(Boolean).join('\n\n') }))} />
      )}
      {setOpen && session && (
        <StudySetDialog subject={{ calculus: 'math', it: 'cs', physics: 'physics', chemistry: 'chemistry' }[session.subject]} onClose={() => setSetOpen(false)} onOpenCards={onOpenCards}
          text={[
            ...bubbles.map((m) => `${m.role === 'student' ? 'Q' : 'A'}: ${m.content}${m.guidingQuestion ? `\n${m.guidingQuestion}` : ''}`),
            ...fitFiles(sessionFiles(session), 40_000).map((f) => `[${f.name}]\n${f.text}`),
          ].join('\n\n').slice(-60_000)} />
      )}
      {dialog && (
        <Dialog title={dialog === 'project' ? c.newProject : c.personal} closeLabel={c.close} onClose={() => setDialog(null)}>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (dialog === 'project') createProject(); else { onWorkspaceChange((w) => ({ ...w, about: text.trim() })); setDialog(null); } }}>
            {dialog === 'project' ? (
              <label className="block text-xs font-semibold text-slate-600">{c.projName}<input autoFocus value={text} onChange={(e) => setText(e.target.value)} maxLength={80} placeholder={c.projNamePh} className={`${field} mt-1`} /></label>
            ) : (
              <label className="block text-sm text-slate-600">{c.personalHint}<textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} rows={5} maxLength={MAX_INSTRUCTIONS} placeholder={c.personalPh} className={`${field} mt-2`} /></label>
            )}
            {dialog === 'project' && workspace.projects.length >= MAX_PROJECTS && <p role="alert" className="text-xs text-rose-600">{fill(c.projMax, MAX_PROJECTS)}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" className={secondary} onClick={() => setDialog(null)}>{c.cancel}</button>
              <button type="submit" disabled={dialog === 'project' && (!text.trim() || workspace.projects.length >= MAX_PROJECTS)} className={primary}>{c.save}</button>
            </div>
          </form>
        </Dialog>
      )}
      {dragging && <div className="pointer-events-none absolute inset-3 z-30 grid place-items-center rounded-2xl border-2 border-dashed border-blue-500 bg-blue-50/90 text-sm font-semibold text-blue-900">{c.drop}</div>}
      {zoom && (
        <button type="button" onClick={() => setZoom(null)} aria-label={c.close} className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4"><img src={zoom} alt={c.image} className="max-h-full max-w-full rounded-lg object-contain" /></button>
      )}
    </div>
  );
};
