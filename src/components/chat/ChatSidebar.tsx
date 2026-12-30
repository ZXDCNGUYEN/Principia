import React, { useMemo, useState } from 'react';
import { Folder, FolderPlus, Images, MoreHorizontal, Pencil, Pin, PinOff, Plus, Search, Trash2, UserRoundCog } from 'lucide-react';
import type { Lang } from '../../i18n/core';
import { groupByDate, searchChats, type ChatProject } from '../../utils/chatWorkspace';
import type { ProblemSession } from '../../utils/socraticEngine';
import { CHAT_COPY, fill } from './copy';
import { Dialog, field, primary, secondary } from './ui';

export type SessionPatch = Partial<Pick<ProblemSession, 'title' | 'renamed' | 'pinned' | 'projectId'>>;

/** One chat in a list, with its options menu. */
export const ChatRow: React.FC<{
  lang: Lang;
  session: ProblemSession;
  active: boolean;
  projects: ChatProject[];
  onOpen: () => void;
  onChange: (patch: SessionPatch) => void;
  onDelete: () => void;
}> = ({ lang, session, active, projects, onOpen, onChange, onDelete }) => {
  const c = CHAT_COPY[lang];
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [sure, setSure] = useState(false);
  const show = () => { setName(session.title); setSure(false); setOpen(true); };
  const commit = () => {
    const title = name.trim();
    if (title && title !== session.title) onChange({ title, renamed: true });
    setOpen(false);
  };
  return (
    <li className={`group flex items-center rounded-lg ${active ? 'bg-blue-50' : 'hover:bg-slate-100'}`}>
      <button type="button" aria-current={active ? 'true' : undefined} onClick={onOpen} title={session.title}
        className={`min-w-0 flex-1 truncate px-2.5 py-1.5 text-left text-sm ${active ? 'font-semibold text-blue-900' : 'text-slate-800'}`}>{session.title}</button>
      <button type="button" onClick={show} aria-label={fill(c.more, session.title)} className="mr-1 rounded-md p-1.5 text-slate-500 hover:text-slate-950 focus-visible:opacity-100 lg:opacity-0 lg:group-hover:opacity-100">
        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
      </button>
      {open && (
        <Dialog title={c.rename} closeLabel={c.close} onClose={() => setOpen(false)}>
          <form onSubmit={(e) => { e.preventDefault(); commit(); }} className="space-y-4">
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} aria-label={c.rename} className={field} />
            {projects.length > 0 && (
              <label className="block text-xs font-semibold text-slate-600">{c.moveTo}
                <select value={session.projectId ?? ''} onChange={(e) => onChange({ projectId: e.target.value || undefined })} className={`${field} mt-1`}>
                  <option value="">{c.noProject}</option>
                  {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </label>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className={secondary} onClick={() => { onChange({ pinned: !session.pinned }); setOpen(false); }}>
                {session.pinned ? <PinOff className="h-4 w-4" aria-hidden="true" /> : <Pin className="h-4 w-4" aria-hidden="true" />}{session.pinned ? c.unpin : c.pin}
              </button>
              <button type="button" onClick={() => { if (sure) { setOpen(false); onDelete(); } else setSure(true); }}
                className={sure ? `${primary} !bg-rose-600 hover:!bg-rose-700` : `${secondary} !text-rose-700`}><Trash2 className="h-4 w-4" aria-hidden="true" />{sure ? c.confirmDel : c.del}</button>
              <span className="flex-1" />
              <button type="submit" className={primary}><Pencil className="h-4 w-4" aria-hidden="true" />{c.save}</button>
            </div>
          </form>
        </Dialog>
      )}
    </li>
  );
};

interface Props {
  lang: Lang;
  sessions: ProblemSession[];
  activeId?: string;
  projects: ChatProject[];
  page?: string;
  signedIn: boolean;
  onNewChat: () => void;
  onOpenSession: (s: ProblemSession) => void;
  onOpenPage: (page: string) => void;
  onNewProject: () => void;
  onPersonal: () => void;
  onChangeSession: (id: string, patch: SessionPatch) => void;
  onDeleteSession: (id: string) => void;
}

export const ChatSidebar: React.FC<Props> = ({ lang, sessions, activeId, projects, page, signedIn, onNewChat, onOpenSession, onOpenPage, onNewProject, onPersonal, onChangeSession, onDeleteSession }) => {
  const c = CHAT_COPY[lang];
  const [query, setQuery] = useState('');
  const sections = useMemo(() => {
    if (query.trim()) return [{ key: 'found', label: '', items: searchChats(sessions, query) }];
    const known = new Set(projects.map((p) => p.id));
    const loose = sessions.filter((s) => !s.projectId || !known.has(s.projectId));
    return [
      { key: 'pinned', label: c.pinned, items: sessions.filter((s) => s.pinned) },
      ...groupByDate(loose.filter((s) => !s.pinned)).map((g) => ({ key: g.group as string, label: c[g.group], items: g.items })),
    ].filter((x) => x.items.length > 0);
  }, [sessions, projects, query, c]);

  const nav = (on: boolean) => `flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-sm ${on ? 'bg-blue-50 font-semibold text-blue-900' : 'text-slate-800 hover:bg-slate-100'}`;
  return (
    <div className="flex h-full flex-col">
      <div className="space-y-2 p-3 pb-2">
        <button type="button" onClick={onNewChat} className={`${primary} w-full !rounded-xl !py-2.5`}><Plus className="h-4 w-4" aria-hidden="true" />{c.newChat}</button>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={c.search} aria-label={c.search} className={`${field} !pl-8`} />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {!query.trim() && (
          <>
            <button type="button" onClick={() => onOpenPage('library')} aria-current={page === 'library' ? 'page' : undefined} className={nav(page === 'library')}><Images className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />{c.library}</button>
            <p className="px-2.5 pb-1 pt-3 text-xs font-semibold text-slate-500">{c.projects}</p>
            <button type="button" onClick={onNewProject} className={nav(false)}><FolderPlus className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />{c.newProject}</button>
            {projects.map((p) => (
              <button key={p.id} type="button" onClick={() => onOpenPage(`p-${p.id}`)} aria-current={page === `p-${p.id}` ? 'page' : undefined} title={p.name} className={nav(page === `p-${p.id}`)}>
                <Folder className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" /><span className="truncate">{p.name}</span>
              </button>
            ))}
          </>
        )}
        {sections.map((g) => (
          <section key={g.key} className={g.label ? 'pt-3' : ''}>
            {g.label && <h3 className="px-2.5 pb-1 font-sans text-xs font-semibold text-slate-500">{g.label}</h3>}
            <ul className="space-y-0.5">
              {g.items.map((s) => (
                <ChatRow key={s.id} lang={lang} session={s} active={!page && s.id === activeId} projects={projects} onOpen={() => onOpenSession(s)} onChange={(p) => onChangeSession(s.id, p)} onDelete={() => onDeleteSession(s.id)} />
              ))}
            </ul>
          </section>
        ))}
        {query.trim() && sections[0].items.length === 0 && <p className="px-2.5 py-2 text-sm text-slate-500">{c.noMatch}</p>}
        {!query.trim() && sessions.length === 0 && <p className="px-2.5 pt-3 text-sm text-slate-500">{c.noChats}</p>}
      </div>
      <div className="border-t border-slate-200 p-2">
        <button type="button" onClick={onPersonal} className={nav(false)}><UserRoundCog className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />{c.personal}</button>
        {!signedIn && <p className="px-2.5 pt-1 text-[11px] text-slate-500">{c.savedLocal}</p>}
      </div>
    </div>
  );
};
