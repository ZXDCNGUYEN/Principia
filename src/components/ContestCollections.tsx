import React, { useMemo, useState } from 'react';
import { ArrowLeft, ChevronRight, ExternalLink, Folder, FolderOpen, Play, Search } from 'lucide-react';
import { CONTEST_COLLECTIONS, yearSpan, type CollectionContest, type ContestCollection, type ContestLinkKind } from '../data/contestCollections';
import type { ExamSubject } from '../data/examLibrary';

export type RealPaper = { id: string; title: string; n: number; open: () => void };

const ACCENTS = [
  { bar: 'border-l-orange-500', icon: 'bg-orange-100 text-orange-600' },
  { bar: 'border-l-blue-500', icon: 'bg-blue-100 text-blue-600' },
  { bar: 'border-l-green-500', icon: 'bg-green-100 text-green-600' },
  { bar: 'border-l-amber-500', icon: 'bg-amber-100 text-amber-600' },
];
const KIND: Record<ContestLinkKind, { vi: string; en: string; cls: string }> = {
  official: { vi: 'Đề chính thức', en: 'Official', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  judge: { vi: 'Nộp trên OJ', en: 'Online judge', cls: 'bg-blue-50 text-blue-700 ring-blue-200' },
  search: { vi: 'Tìm đề', en: 'Search', cls: 'bg-slate-50 text-slate-600 ring-slate-200' },
};

const CollectionDetail: React.FC<{ vi: boolean; c: ContestCollection; real: RealPaper[]; onBack: () => void }> = ({ vi, c, real, onBack }) => {
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const rows = c.contests.filter((x) => !needle || x.name.toLowerCase().includes(needle) || x.problems?.some((p) => p.name.toLowerCase().includes(needle)));
  const byYear = useMemo(() => {
    const m = new Map<number, CollectionContest[]>();
    for (const x of rows) m.set(x.year, [...(m.get(x.year) ?? []), x]);
    return [...m.entries()];
  }, [rows]);
  return (
    <div>
      <button type="button" onClick={onBack} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />{vi ? 'Bộ sưu tập kỳ thi' : 'Contest collections'}
      </button>
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-l-4 border-slate-200 border-l-orange-500 bg-white p-5">
        <FolderOpen className="h-8 w-8 text-orange-500" aria-hidden="true" />
        <div className="flex-1">
          <h2 className="text-xl font-bold text-slate-950">{c.name}</h2>
          <p className="text-sm text-slate-500">{c.contests.length} {vi ? 'kỳ thi' : 'contests'} · {yearSpan(c)}</p>
        </div>
        <label className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-2 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={vi ? 'Lọc: 2023, Gold, tên bài…' : 'Filter…'} aria-label={vi ? 'Lọc kỳ thi' : 'Filter contests'}
            className="w-full rounded-lg border border-slate-200 py-1.5 pl-8 pr-3 text-sm" />
        </label>
      </div>
      {real.length > 0 && (
        <div className="mb-4 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
          <p className="mb-2 text-sm font-semibold text-amber-900">🏅 {vi ? 'Làm và chấm ngay trên Principia' : 'Take and get judged on Principia'}</p>
          <div className="flex flex-wrap gap-1.5">
            {real.map((rp) => (
              <button key={rp.id} type="button" onClick={rp.open} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-300 hover:bg-amber-100">
                <Play className="h-3 w-3" aria-hidden="true" />{rp.title} <span className="font-normal text-amber-600">· {rp.n} {vi ? 'bài' : 'tasks'}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {byYear.length === 0 && <p className="text-sm text-slate-500">{vi ? 'Không có kỳ thi phù hợp.' : 'No matching contests.'}</p>}
      <div className="space-y-4">
        {byYear.map(([year, list]) => (
          <section key={year} className="rounded-2xl border border-slate-200 bg-white">
            <h3 className="border-b border-slate-100 px-4 py-2 text-sm font-bold text-slate-800">{year} <span className="font-normal text-slate-500">· {list.length}</span></h3>
            <ul className="divide-y divide-slate-100">
              {list.map((x, i) => (
                <li key={`${x.name}-${i}`}>
                  <a href={x.url} target="_blank" rel="noreferrer" className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-slate-50">
                    <span className="flex-1 text-slate-800">{x.name}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${KIND[x.kind].cls}`}>{vi ? KIND[x.kind].vi : KIND[x.kind].en}</span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  </a>
                  {x.problems && x.problems.length > 0 && (
                    <ul className="flex flex-wrap gap-1.5 px-4 pb-2.5">
                      {x.problems.map((p) => (
                        <li key={p.url}>
                          <a href={p.url} target="_blank" rel="noreferrer" className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700 hover:bg-blue-100 hover:text-blue-800">{p.name}</a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
};

export const ContestCollections: React.FC<{ vi: boolean; subject: ExamSubject; realPapers: Map<string, RealPaper[]> }> = ({ vi, subject, realPapers }) => {
  const [open, setOpen] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const all = CONTEST_COLLECTIONS.filter((c) => c.subject === subject);
  const needle = q.trim().toLowerCase();
  const list = all.filter((c) => !needle || c.name.toLowerCase().includes(needle));
  const total = all.reduce((n, c) => n + c.contests.length, 0);
  const realOf = (c: ContestCollection) => (c.exam ? realPapers.get(c.exam) ?? [] : []);
  const cur = all.find((c) => c.id === open);
  if (cur) return <CollectionDetail vi={vi} c={cur} real={realOf(cur)} onBack={() => setOpen(null)} />;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-l-4 border-slate-200 border-l-orange-500 bg-white p-5">
        <div className="flex-1">
          <h2 className="text-xl font-bold text-slate-950">{vi ? 'Bộ sưu tập kỳ thi' : 'Contest collections'}</h2>
          <p className="text-sm text-slate-500">{vi ? `Khám phá ${total.toLocaleString('vi-VN')} kỳ thi chính thức theo chuỗi và năm.` : `Browse ${total} official contests by series and year.`}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-600 px-4 py-2 text-sm font-bold text-white"><FolderOpen className="h-4 w-4" aria-hidden="true" />{all.length}</span>
        <label className="relative w-full">
          <Search className="absolute left-2.5 top-2 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={vi ? 'Tìm bộ đề: VOI, USACO, HSG 12…' : 'Search: VOI, USACO…'} aria-label={vi ? 'Tìm bộ sưu tập' : 'Search collections'}
            className="w-full rounded-lg border border-slate-200 py-1.5 pl-8 pr-3 text-sm" />
        </label>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {list.map((c, i) => {
          const a = ACCENTS[i % ACCENTS.length];
          const nReal = realOf(c).length;
          return (
            <button key={c.id} type="button" onClick={() => { setOpen(c.id); window.scrollTo({ top: 0 }); }}
              className={`flex items-center gap-4 rounded-2xl border border-l-4 border-slate-200 ${a.bar} bg-white p-4 text-left transition hover:bg-slate-50`}>
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${a.icon}`}><Folder className="h-6 w-6" aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-blue-700">{c.name}</span>
                <span className="text-sm text-slate-500">{c.contests.length} {vi ? 'kỳ thi' : 'contests'} · {yearSpan(c)}{nReal > 0 && <span className="ml-1.5 rounded-full bg-amber-100 px-1.5 text-[11px] font-semibold text-amber-800">🏅 {nReal} {vi ? 'đề làm trên web' : 'on site'}</span>}</span>
              </span>
              <ChevronRight className="h-5 w-5 text-slate-400" aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </div>
  );
};
