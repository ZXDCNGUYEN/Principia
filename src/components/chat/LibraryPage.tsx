import React, { useState } from 'react';
import { BookmarkX, FileText, MessageCircle } from 'lucide-react';
import { useI18n } from '../../i18n/core';
import { sessionFiles, sessionImages, type ChatWorkspace } from '../../utils/chatWorkspace';
import type { ProblemSession } from '../../utils/socraticEngine';
import { MathText } from '../MathText';
import { CHAT_COPY } from './copy';
import type { ChatInput } from './types';
import { chip } from './ui';

type Tab = 'images' | 'files' | 'answers';

export const LibraryPage: React.FC<{
  sessions: ProblemSession[];
  workspace: ChatWorkspace;
  onOpenSession: (s: ProblemSession) => void;
  onAsk: (input: ChatInput) => void;
  onUnsave: (id: string) => void;
  onZoom: (src: string) => void;
}> = ({ sessions, workspace, onOpenSession, onAsk, onUnsave, onZoom }) => {
  const { lang } = useI18n();
  const c = CHAT_COPY[lang];
  const [tab, setTab] = useState<Tab>('images');
  const images = sessions.flatMap((s) => sessionImages(s).map((src, i) => ({ key: `${s.id}-${i}`, src, session: s })));
  const files = [
    ...workspace.projects.flatMap((p) => p.files.map((file) => ({ key: `${p.id}-${file.id}`, file, from: p.name, session: undefined as ProblemSession | undefined }))),
    ...sessions.flatMap((s) => sessionFiles(s).map((file, i) => ({ key: `${s.id}-${file.id}-${i}`, file, from: s.title, session: s as ProblemSession | undefined }))),
  ];
  const answers = workspace.saved;
  const tabs: Array<[Tab, string, number]> = [['images', c.images, images.length], ['files', c.files, files.length], ['answers', c.answers, answers.length]];
  const empty = (text: string) => <p className="rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-slate-600">{text}</p>;

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6">
      <div className="mx-auto max-w-4xl">
        <h2 className="font-display text-2xl font-semibold text-slate-950">{c.library}</h2>
        <p className="mt-1 text-sm text-slate-600">{c.libHint}</p>
        <div role="tablist" className="mt-5 flex gap-1 overflow-x-auto border-b border-slate-200">
          {tabs.map(([key, label, n]) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
              className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium ${tab === key ? 'border-blue-700 text-slate-950' : 'border-transparent text-slate-600 hover:text-slate-950'}`}>{label} <span className="tabular-nums text-slate-500">{n}</span></button>
          ))}
        </div>
        <div className="mt-5">
          {tab === 'images' && (images.length === 0 ? empty(c.noImages) : (
            <>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {images.map(({ key, src, session }) => (
                  <li key={key} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <button type="button" onClick={() => onZoom(src)} aria-label={c.view} className="block w-full"><img src={src} alt={c.image} loading="lazy" className="h-36 w-full object-cover" /></button>
                    <div className="p-2">
                      <p className="truncate text-xs text-slate-700" title={session.title}>{session.title}</p>
                      <div className="mt-1.5 flex gap-3 text-xs font-medium text-blue-700">
                        <button type="button" onClick={() => onOpenSession(session)} className="hover:underline">{c.openChat}</button>
                        <button type="button" onClick={() => onAsk({ text: '', images: [src], files: [] })} className="hover:underline">{c.useNew}</button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-slate-500">{c.libFull}</p>
            </>
          ))}
          {tab === 'files' && (files.length === 0 ? empty(c.noFiles) : (
            <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {files.map(({ key, file, from, session }) => (
                <li key={key} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <FileText className="h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
                  <div className="min-w-0 flex-1 basis-40"><p className="truncate text-sm font-medium text-slate-900">{file.name}</p><p className="truncate text-xs text-slate-500">{from}</p></div>
                  {session && <button type="button" onClick={() => onOpenSession(session)} className={chip}>{c.openChat}</button>}
                  <button type="button" onClick={() => onAsk({ text: '', images: [], files: [file] })} className={chip}>{c.useNew}</button>
                </li>
              ))}
            </ul>
          ))}
          {tab === 'answers' && (answers.length === 0 ? empty(c.noAnswers) : (
            <ul className="space-y-3">
              {answers.map((a) => {
                const session = sessions.find((s) => s.id === a.sessionId);
                return (
                  <li key={a.id} className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-sm font-semibold text-slate-950">{a.title}</p>
                    <div className="mt-2 max-h-72 overflow-y-auto text-sm text-slate-800"><MathText text={a.content} rich /></div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {session && <button type="button" onClick={() => onOpenSession(session)} className={chip}><MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />{c.openChat}</button>}
                      <button type="button" onClick={() => onUnsave(a.id)} className={chip}><BookmarkX className="h-3.5 w-3.5" aria-hidden="true" />{c.unsave}</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
};
