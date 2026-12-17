import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Code2, CornerDownLeft, FileText, FlaskConical, Search, Sigma } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { NAV_GROUPS, PAGE_LABEL_KEY, ADMIN_PAGES, type PageKey } from '../navigation';
import { FORMULA_REFERENCES, STEM_SAMPLES, type StemSampleProblem } from '../data/stemSamples';
import { localizeFormula, localizeSample } from '../i18n/content';
import { CODE_PROBLEMS } from '../data/codeProblems';
import type { Lecture, LectureSubject } from '../data/lectures/types';

export type PaletteAction =
  | { kind: 'page'; page: PageKey }
  | { kind: 'lecture'; subject: LectureSubject; id: string }
  | { kind: 'practice'; id: string }
  | { kind: 'sample'; sample: StemSampleProblem };

interface Item {
  key: string;
  group: 'pages' | 'lectures' | 'practice' | 'samples' | 'formulas';
  title: string;
  hint: string;
  haystack: string;
  action: PaletteAction;
}

const L = {
  vi: { placeholder: 'Tìm bài giảng, bài code, công cụ, công thức…', empty: 'Không tìm thấy kết quả.', pages: 'Trang', lectures: 'Bài giảng', practice: 'Luyện code', samples: 'Bài mẫu', formulas: 'Công thức', open: 'Mở', hint: 'Mẹo: nhấn Ctrl + K ở bất kỳ đâu để mở tìm kiếm.' },
  en: { placeholder: 'Search lectures, problems, tools, formulas…', empty: 'No results.', pages: 'Pages', lectures: 'Lectures', practice: 'Code practice', samples: 'Samples', formulas: 'Formulas', open: 'Open', hint: 'Tip: press Ctrl + K anywhere to search.' },
  zh: { placeholder: '搜索讲义、编程题、工具、公式…', empty: '没有结果。', pages: '页面', lectures: '讲义', practice: '编程练习', samples: '例题', formulas: '公式', open: '打开', hint: '提示：随时按 Ctrl + K 打开搜索。' },
};

/** Lowercase and strip Vietnamese diacritics so "dao ham" finds "đạo hàm". */
export function fold(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
}

const ICON = { pages: Search, lectures: BookOpen, practice: Code2, samples: FlaskConical, formulas: Sigma };

export const CommandPalette: React.FC<{ open: boolean; onClose: () => void; onAction: (a: PaletteAction) => void; isAdmin: boolean }> = ({ open, onClose, onAction, isAdmin }) => {
  const { t, lang } = useI18n();
  const s = L[lang] ?? L.en;
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setQ('');
    setActive(0);
    requestAnimationFrame(() => inputRef.current?.focus());
    if (!lectures.length) void import('../data/lectures').then((m) => setLectures(m.LECTURES));
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const items = useMemo<Item[]>(() => {
    const out: Item[] = [];
    for (const g of NAV_GROUPS) for (const p of g.pages) {
      if (ADMIN_PAGES.has(p.key) && !isAdmin) continue;
      const title = t(PAGE_LABEL_KEY[p.key]);
      const hint = t(`navDesc.${p.key}`);
      out.push({ key: `p-${p.key}`, group: 'pages', title, hint, haystack: fold(`${title} ${hint} ${p.key}`), action: { kind: 'page', page: p.key } });
    }
    const subjLabel: Record<LectureSubject, string> = { cs: t('nav.lecturesCs'), math: t('nav.lecturesMath'), physics: t('nav.lecturesPhysics'), chemistry: t('nav.lecturesChem'), ai: t('nav.lecturesAi') };
    for (const l of lectures) {
      const title = lang === 'vi' ? l.title.vi : l.title.en;
      out.push({ key: `l-${l.id}`, group: 'lectures', title, hint: subjLabel[l.subject], haystack: fold(`${l.title.vi} ${l.title.en} ${l.summary.vi} ${l.summary.en} ${l.id}`), action: { kind: 'lecture', subject: l.subject, id: l.id } });
    }
    for (const p of CODE_PROBLEMS) {
      const title = lang === 'vi' ? p.title.vi : p.title.en;
      out.push({ key: `c-${p.id}`, group: 'practice', title, hint: p.tags.join(' · '), haystack: fold(`${p.title.vi} ${p.title.en} ${p.tags.join(' ')} ${p.id}`), action: { kind: 'practice', id: p.id } });
    }
    for (const raw of STEM_SAMPLES) {
      const sm = localizeSample(raw, lang);
      out.push({ key: `s-${sm.id}`, group: 'samples', title: sm.title, hint: t(`subjects.${sm.subject}`), haystack: fold(`${sm.title} ${raw.title} ${sm.problemText}`), action: { kind: 'sample', sample: raw } });
    }
    for (const raw of FORMULA_REFERENCES) {
      const f = localizeFormula(raw, lang);
      out.push({ key: `f-${f.id}`, group: 'formulas', title: f.name, hint: f.whenToUse, haystack: fold(`${f.name} ${raw.name} ${f.whenToUse}`), action: { kind: 'page', page: 'formulas' } });
    }
    return out;
  }, [lectures, lang, t, isAdmin]);

  const results = useMemo(() => {
    const terms = fold(q).split(/\s+/).filter(Boolean);
    if (!terms.length) return items.filter((i) => i.group === 'pages' || i.group === 'lectures').slice(0, 14);
    return items
      .map((i) => {
        if (!terms.every((w) => i.haystack.includes(w))) return null;
        const title = fold(i.title);
        const score = terms.reduce((a, w) => a + (title.startsWith(w) ? 3 : title.includes(w) ? 2 : 0), 0) + (i.group === 'pages' ? 1 : 0);
        return { i, score };
      })
      .filter((x): x is { i: Item; score: number } => !!x)
      .sort((a, b) => b.score - a.score)
      .slice(0, 30)
      .map((x) => x.i);
  }, [items, q]);

  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  const choose = (it: Item | undefined) => {
    if (!it) return;
    onClose();
    onAction(it.action);
  };

  let lastGroup = '';
  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center bg-black/50 px-4 pt-[10vh]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={s.placeholder} className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4">
          <Search className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(results.length - 1, a + 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
              else if (e.key === 'Enter') { e.preventDefault(); choose(results[active]); }
              else if (e.key === 'Escape') onClose();
            }}
            placeholder={s.placeholder}
            className="h-14 w-full bg-transparent text-base text-slate-950 outline-none placeholder:text-slate-400"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={results[active] ? `pal-${results[active].key}` : undefined}
          />
          <kbd className="hidden rounded border border-slate-200 px-1.5 py-0.5 font-mono text-[11px] text-slate-500 sm:block">Esc</kbd>
        </div>
        <div ref={listRef} id="palette-list" role="listbox" className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 && <p className="px-3 py-8 text-center text-sm text-slate-500">{s.empty}</p>}
          {results.map((it, idx) => {
            const header = it.group !== lastGroup ? (lastGroup = it.group) : null;
            const Icon = it.group === 'pages' ? FileText : ICON[it.group];
            return (
              <React.Fragment key={it.key}>
                {header && <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{s[it.group]}</p>}
                <button
                  type="button"
                  id={`pal-${it.key}`}
                  role="option"
                  aria-selected={idx === active}
                  data-idx={idx}
                  onMouseMove={() => setActive(idx)}
                  onClick={() => choose(it)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left ${idx === active ? 'bg-blue-50' : ''}`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${idx === active ? 'text-blue-600' : 'text-slate-400'}`} aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-slate-950">{it.title}</span>
                    <span className="block truncate text-xs text-slate-500">{it.hint}</span>
                  </span>
                  {idx === active && <CornerDownLeft className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />}
                </button>
              </React.Fragment>
            );
          })}
        </div>
        <p className="border-t border-slate-100 px-4 py-2 text-[11px] text-slate-500">{s.hint}</p>
      </div>
    </div>
  );
};

export default CommandPalette;
