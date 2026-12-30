import React, { useEffect, useRef, useState } from 'react';
import { FileText, Folder, Loader2, Plus, Trash2, X } from 'lucide-react';
import { useI18n } from '../../i18n/core';
import { ChatFileError, readChatFile } from '../../utils/chatFiles';
import { MAX_INSTRUCTIONS, MAX_PROJECT_FILES, type ChatFile, type ChatProject } from '../../utils/chatWorkspace';
import type { ProblemSession } from '../../utils/socraticEngine';
import { ChatRow, type SessionPatch } from './ChatSidebar';
import { CHAT_COPY, fill } from './copy';
import { field, primary, secondary } from './ui';

export const ProjectPage: React.FC<{
  project: ChatProject;
  projects: ChatProject[];
  sessions: ProblemSession[];
  /** The message box; a question sent here opens a chat in this project. */
  composer: React.ReactNode;
  onPatch: (patch: (p: ChatProject) => ChatProject) => void;
  onDelete: () => void;
  onOpenSession: (s: ProblemSession) => void;
  onChangeSession: (id: string, patch: SessionPatch) => void;
  onDeleteSession: (id: string) => void;
}> = ({ project, projects, sessions, composer, onPatch, onDelete, onOpenSession, onChangeSession, onDeleteSession }) => {
  const { lang } = useI18n();
  const c = CHAT_COPY[lang];
  const [name, setName] = useState(project.name);
  const [reading, setReading] = useState(false);
  const [problem, setProblem] = useState('');
  const [sure, setSure] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => setName(project.name), [project.name]);

  const add = async (picked: File[]) => {
    setProblem('');
    setReading(true);
    let room = MAX_PROJECT_FILES - project.files.length;
    for (const f of picked) {
      if (room-- <= 0) {
        setProblem(fill(c.projFilesHint, MAX_PROJECT_FILES));
        break;
      }
      try {
        const file: ChatFile = await readChatFile(f);
        onPatch((p) => ({ ...p, files: [...p.files, file].slice(0, MAX_PROJECT_FILES) }));
      } catch (err) {
        setProblem(`${f.name}: ${c.fileErr[err instanceof ChatFileError ? err.problem : 'read']}`);
      }
    }
    setReading(false);
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6">
      <div className="mx-auto max-w-3xl space-y-7">
        <div className="flex items-center gap-3">
          <Folder className="h-7 w-7 shrink-0 text-blue-700" aria-hidden="true" />
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} aria-label={c.projName}
            onBlur={() => { const n = name.trim(); if (n) onPatch((p) => ({ ...p, name: n })); else setName(project.name); }}
            onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
            className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 font-display text-2xl font-semibold text-slate-950 hover:border-slate-300 focus:border-blue-600 focus:outline-none" />
        </div>
        {composer}
        <section>
          <h3 className="text-sm font-semibold text-slate-950">{c.projChats}</h3>
          {sessions.length === 0 ? <p className="mt-2 text-sm text-slate-600">{c.projEmpty}</p> : (
            <ul className="mt-2 space-y-0.5">
              {sessions.map((s) => (
                <ChatRow key={s.id} lang={lang} session={s} active={false} projects={projects} onOpen={() => onOpenSession(s)} onChange={(p) => onChangeSession(s.id, p)} onDelete={() => onDeleteSession(s.id)} />
              ))}
            </ul>
          )}
        </section>
        <label className="block text-sm font-semibold text-slate-950">{c.projInstr}
          <textarea value={project.instructions} rows={4} maxLength={MAX_INSTRUCTIONS} placeholder={c.projInstrPh} onChange={(e) => { const v = e.target.value; onPatch((p) => ({ ...p, instructions: v })); }} className={`${field} mt-2`} />
        </label>
        <section>
          <h3 className="text-sm font-semibold text-slate-950">{c.projFiles}</h3>
          <p className="mt-1 text-xs text-slate-600">{fill(c.projFilesHint, MAX_PROJECT_FILES)}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {project.files.map((f) => (
              <li key={f.id} className="inline-flex max-w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-2.5 pr-1 text-sm text-slate-800">
                <FileText className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" /><span className="truncate">{f.name}</span>
                <button type="button" aria-label={fill(c.removeItem, f.name)} onClick={() => onPatch((p) => ({ ...p, files: p.files.filter((x) => x.id !== f.id) }))} className="rounded p-1 text-slate-500 hover:text-slate-950"><X className="h-3.5 w-3.5" aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
          <input ref={fileRef} type="file" multiple accept=".pdf,.docx,.txt,.md,.csv,.tex,.cpp,.c,.py,.java,.js" className="hidden" onChange={(e) => { void add([...(e.target.files ?? [])]); e.target.value = ''; }} />
          <button type="button" disabled={reading || project.files.length >= MAX_PROJECT_FILES} onClick={() => fileRef.current?.click()} className={`${secondary} mt-3`}>
            {reading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}{reading ? c.reading : c.addFile}
          </button>
          {problem && <p role="alert" className="mt-2 text-xs text-rose-600">{problem}</p>}
        </section>
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5">
          <button type="button" onClick={() => { if (sure) onDelete(); else setSure(true); }} className={sure ? `${primary} !bg-rose-600 hover:!bg-rose-700` : `${secondary} !text-rose-700`}><Trash2 className="h-4 w-4" aria-hidden="true" />{sure ? c.confirmDel : c.delProject}</button>
          <span className="text-xs text-slate-500">{c.delProjectHint}</span>
        </div>
      </div>
    </div>
  );
};
