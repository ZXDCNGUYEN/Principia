import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, BookOpenCheck, Check, CheckCircle2, ChevronRight, Circle, Code2, Lightbulb, MessageCircleQuestion } from 'lucide-react';
import { useLecturesDone } from '../data/lectures/progress';
import { LectureQuiz } from './LectureQuiz';
import { LectureFigures } from './figures';
import { figuresFor } from '../data/lectureFigures';
import { AiTutorPanel } from './AiTutorPanel';
import { useI18n } from '../i18n/core';
import { MathText } from './MathText';
import { LECTURE_GROUPS, findLecture, lecturesOf, type Lecture, type LectureSubject } from '../data/lectures';
import { CODE_PROBLEMS } from '../data/codeProblems';

const S = {
  vi: {
    heading: { cs: 'Bài giảng Tin học', math: 'Bài giảng Toán học', physics: 'Bài giảng Vật lý', chemistry: 'Chuyên đề Hóa học', ai: 'Trí tuệ nhân tạo' },
    intro: {
      cs: 'Các kỹ thuật cài đặt và chiến lược thuật toán hay gặp trong lập trình thi đấu, kèm code C++ mẫu.',
      math: 'Định lý, bổ đề và công thức quan trọng, có chứng minh ngắn và ví dụ.',
      physics: 'Từ vật lý cổ điển đến vật lý lý thuyết và lượng tử, đi qua các định luật nền tảng.',
      chemistry: 'Chuyên đề Hóa học cho học sinh chuyên: hóa đại cương, hóa lý và cơ chế hữu cơ.',
      ai: 'Kiến thức AI cho học sinh: từ Python, toán cho AI, học máy, học sâu đến thị giác máy tính, xử lý ngôn ngữ và đề thi VOAI/IOAI. Tổng hợp từ nhiều nguồn, có ghi nguồn cuối mỗi bài.',
    },
    level: ['Cơ bản', 'Trung bình', 'Nâng cao'],
    contents: 'Mục lục', allLectures: 'Tất cả bài giảng', prev: 'Bài trước', next: 'Bài tiếp',
    practice: 'Luyện tập với bài này', ask: 'Hỏi gia sư về bài giảng này', lessons: '{n} bài',
    askPrompt: 'Mình đang học bài giảng "{t}". Hãy kiểm tra mức hiểu của mình bằng một câu hỏi gợi mở về nội dung chính, rồi dẫn dắt từng bước.',
    langNote: 'Nội dung bài giảng hiện viết bằng tiếng Việt.',
    markDone: 'Đánh dấu đã học', doneLabel: 'Đã học xong', progress: 'Đã học {d}/{n} bài',
  },
  en: {
    heading: { cs: 'Computer science lectures', math: 'Mathematics lectures', physics: 'Physics lectures', chemistry: 'Chemistry topics', ai: 'Artificial intelligence' },
    intro: {
      cs: 'Implementation techniques and algorithm paradigms from competitive programming, with C++ code.',
      math: 'Key theorems, lemmas and formulas with short proofs and examples.',
      physics: 'From classical physics to theoretical and quantum physics, through the fundamental laws.',
      chemistry: 'Advanced chemistry: general, physical and organic mechanisms.',
      ai: 'AI for students: Python, the math behind AI, machine learning, deep learning, vision, language and VOAI/IOAI problems, compiled from many sources.',
    },
    level: ['Beginner', 'Intermediate', 'Advanced'],
    contents: 'Contents', allLectures: 'All lectures', prev: 'Previous', next: 'Next',
    practice: 'Practice this topic', ask: 'Ask the tutor about this lecture', lessons: '{n} lectures',
    askPrompt: 'I am studying the lecture "{t}". Check my understanding with one guiding question about its main idea, then lead me step by step.',
    langNote: 'Lecture content is currently written in Vietnamese.',
    markDone: 'Mark as studied', doneLabel: 'Studied', progress: '{d} of {n} lectures studied',
  },
  zh: {
    heading: { cs: '信息学讲义', math: '数学讲义', physics: '物理讲义', chemistry: '化学专题', ai: '人工智能' },
    intro: {
      cs: '竞赛编程中常见的实现技巧与算法范式，附 C++ 代码。',
      math: '重要的定理、引理和公式，附简短证明与例题。',
      physics: '从经典物理到理论物理与量子物理的基本定律。',
      chemistry: '面向竞赛的化学专题：普通化学、物理化学与有机反应机理。',
      ai: '面向学生的人工智能：Python、AI 数学、机器学习、深度学习、视觉、语言与 IOAI 题目。',
    },
    level: ['基础', '中级', '进阶'],
    contents: '目录', allLectures: '全部讲义', prev: '上一篇', next: '下一篇',
    practice: '练习本主题', ask: '向导师提问本讲内容', lessons: '{n} 篇',
    askPrompt: '我正在学习讲义"{t}"。请用一个引导性问题检查我对核心内容的理解，然后一步步带我学习。',
    langNote: '讲义内容目前为越南语。',
    markDone: '标记为已学', doneLabel: '已学完', progress: '已学 {d}/{n} 篇',
  },
};

type Block =
  | { kind: 'text'; text: string }
  | { kind: 'callout'; text: string }
  | { kind: 'list'; ordered: boolean; items: string[] }
  | { kind: 'table'; head: string[]; rows: string[][] };

const splitRow = (line: string) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

interface Section {
  heading: string;
  blocks: Block[];
}

export function parseLectureBody(body: string): Section[] {
  const sections: Section[] = [];
  let cur: Section = { heading: '', blocks: [] };
  const lines = body.split('\n');
  let i = 0;
  const pushText = (text: string) => {
    const last = cur.blocks[cur.blocks.length - 1];
    if (last?.kind === 'text') last.text += `\n${text}`;
    else cur.blocks.push({ kind: 'text', text });
  };
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith('## ')) {
      if (cur.heading || cur.blocks.length) sections.push(cur);
      cur = { heading: line.slice(3).trim(), blocks: [] };
      i++;
      continue;
    }
    if (line.startsWith('```')) {
      const start = i;
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) i++;
      pushText(lines.slice(start, i + 1).join('\n'));
      i++;
      continue;
    }
    if (line.startsWith('> ')) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) buf.push(lines[i++].replace(/^>\s?/, ''));
      cur.blocks.push({ kind: 'callout', text: buf.join('\n') });
      continue;
    }
    if (line.startsWith('|') && i + 1 < lines.length && /^\|[\s:|-]+\|?\s*$/.test(lines[i + 1])) {
      const head = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(splitRow(lines[i++]));
      cur.blocks.push({ kind: 'table', head, rows });
      continue;
    }
    const li = /^(- |\d+\. )/.exec(line);
    if (li) {
      const ordered = li[1] !== '- ';
      const items: string[] = [];
      while (i < lines.length && (ordered ? /^\d+\. /.test(lines[i]) : lines[i].startsWith('- '))) {
        items.push(lines[i++].replace(/^(- |\d+\. )/, ''));
      }
      cur.blocks.push({ kind: 'list', ordered, items });
      continue;
    }
    if (line.trim() === '') {
      const last = cur.blocks[cur.blocks.length - 1];
      if (last?.kind === 'text') last.text += '\n\n';
      i++;
      continue;
    }
    pushText(line);
    i++;
  }
  if (cur.heading || cur.blocks.length) sections.push(cur);
  return sections.map((s) => ({ ...s, blocks: s.blocks.map((b) => (b.kind === 'text' ? { ...b, text: b.text.trim() } : b)) }));
}

const slug = (s: string, i: number) => `sec-${i}-${s.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30)}`;

interface Props {
  subject: LectureSubject;
  lectureId?: string;
  onOpenLecture: (subject: LectureSubject, id?: string) => void;
  onOpenPractice: (problemId: string) => void;
  onAskTutor: (subject: LectureSubject, prompt: string) => void;
}

function LectureCard({ l, onOpen, levels, done }: { l: Lecture; onOpen: () => void; levels: string[]; done: boolean }) {
  const { lang } = useI18n();
  return (
    <button type="button" onClick={onOpen} className={`group flex w-full flex-col rounded-2xl border bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-sm ${done ? 'border-emerald-200' : 'border-slate-200'}`}>
      <span className="mb-2 flex items-center justify-between gap-2">
        <span className="inline-flex w-fit rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">{levels[l.level - 1]}</span>
        {done && <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
      </span>
      <span className="text-sm font-semibold text-slate-950 group-hover:text-blue-700">{lang === 'vi' ? l.title.vi : l.title.en}</span>
      <span className="mt-1 line-clamp-2 text-xs text-slate-600">{lang === 'vi' ? l.summary.vi : l.summary.en}</span>
    </button>
  );
}

export const LectureView: React.FC<Props> = ({ subject, lectureId, onOpenLecture, onOpenPractice, onAskTutor }) => {
  const { lang } = useI18n();
  const s = (S as Record<string, (typeof S)['vi']>)[lang] ?? S.en;
  const all = useMemo(() => lecturesOf(subject), [subject]);
  const lecture = lectureId ? findLecture(lectureId) : undefined;
  const current = lecture && lecture.subject === subject ? lecture : undefined;
  const sections = useMemo(() => (current ? parseLectureBody(current.body) : []), [current]);
  const groups = LECTURE_GROUPS[subject];
  const groupLabel = (g: (typeof groups)[number]) => (lang === 'vi' ? g.vi : lang === 'zh' ? g.zh : g.en);
  const title = (l: Lecture) => (lang === 'vi' ? l.title.vi : l.title.en);
  const idx = current ? all.findIndex((l) => l.id === current.id) : -1;
  const { done, quiz, toggle } = useLecturesDone();
  const doneCount = all.filter((l) => done.has(l.id)).length;
  const progressBar = (
    <div className="mt-3 max-w-sm">
      <div className="flex justify-between text-xs text-slate-600"><span>{s.progress.replace('{d}', String(doneCount)).replace('{n}', String(all.length))}</span><span className="font-mono">{Math.round((doneCount / Math.max(1, all.length)) * 100)}%</span></div>
      <div className="mt-1 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-emerald-500 transition-all" style={{ width: `${(doneCount / Math.max(1, all.length)) * 100}%` }} /></div>
    </div>
  );

  const sidebar = (
    <nav aria-label={s.allLectures} className="space-y-4 lg:sticky lg:top-24">
      {groups.map((g) => {
        const items = all.filter((l) => l.group === g.id);
        if (!items.length) return null;
        return (
          <div key={g.id}>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{groupLabel(g)}</p>
            <ul className="space-y-0.5">
              {items.map((l) => (
                <li key={l.id}>
                  <button type="button" onClick={() => onOpenLecture(subject, l.id)} aria-current={current?.id === l.id ? 'page' : undefined}
                    className={`w-full rounded-lg px-2.5 py-1.5 text-left text-sm transition ${current?.id === l.id ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-700 hover:bg-slate-100'}`}>
                    <span className="flex items-start gap-2">
                      {done.has(l.id) ? <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" /> : <span className="w-3.5 shrink-0" />}
                      <span>{title(l)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  if (!current) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950">{s.heading[subject]}</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">{s.intro[subject]}</p>
          {lang !== 'vi' && <p className="mt-2 text-xs text-slate-500">{s.langNote}</p>}
          {progressBar}
        </div>
        <div className="space-y-8">
          {groups.map((g) => {
            const items = all.filter((l) => l.group === g.id);
            if (!items.length) return null;
            return (
              <section key={g.id}>
                <div className="mb-3 flex items-baseline gap-2">
                  <h2 className="text-lg font-semibold text-slate-950">{groupLabel(g)}</h2>
                  <span className="text-xs text-slate-500">{s.lessons.replace('{n}', String(items.length))}</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((l) => <LectureCard key={l.id} l={l} levels={s.level} done={done.has(l.id)} onOpen={() => onOpenLecture(subject, l.id)} />)}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  const practice = (current.practice ?? []).map((id) => CODE_PROBLEMS.find((p) => p.id === id)).filter(Boolean) as typeof CODE_PROBLEMS;
  const prev = idx > 0 ? all[idx - 1] : undefined;
  const next = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : undefined;

  return (
    <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="hidden lg:block">{sidebar}</aside>
      <article className="min-w-0">
        <nav aria-label="breadcrumb" className="mb-3 flex items-center gap-1 text-xs text-slate-500">
          <button type="button" onClick={() => onOpenLecture(subject)} className="hover:text-blue-700 hover:underline">{s.heading[subject]}</button>
          <ChevronRight className="h-3 w-3" aria-hidden="true" />
          <span>{groupLabel(groups.find((g) => g.id === current.group) ?? groups[0])}</span>
        </nav>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950">{title(current)}</h1>
        <p className="mt-2 text-sm text-slate-600">{lang === 'vi' ? current.summary.vi : current.summary.en}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">{s.level[current.level - 1]}</span>
          {figuresFor(current).length > 0 && <button type="button" onClick={() => document.getElementById('figures')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="rounded-full bg-blue-50 px-2 py-0.5 font-semibold text-blue-700 hover:bg-blue-100">{lang === 'vi' ? `${figuresFor(current).length} hình minh họa ↓` : `${figuresFor(current).length} figures ↓`}</button>}
          {lang !== 'vi' && <span className="text-slate-500">{s.langNote}</span>}
        </div>

        {sections.length > 2 && (
          <div className="mt-5 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">{s.contents}</p>
            <ol className="grid gap-x-6 gap-y-0.5 text-sm sm:grid-cols-2">
              {sections.map((sec, i) => sec.heading && (
                <li key={i}><a href={`#${slug(sec.heading, i)}`} onClick={(e) => { e.preventDefault(); document.getElementById(slug(sec.heading, i))?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="text-blue-700 hover:underline">{i + 1}. {sec.heading}</a></li>
              ))}
            </ol>
          </div>
        )}

        <div className="mt-6 space-y-8">
          {sections.map((sec, i) => (
            <section key={i} id={slug(sec.heading, i)} className="scroll-mt-28">
              {sec.heading && <h2 className="mb-3 text-xl font-semibold text-slate-950">{sec.heading}</h2>}
              <div className="space-y-3 text-[15px] text-slate-800">
                {sec.blocks.map((b, j) => {
                  if (b.kind === 'callout') {
                    return (
                      <div key={j} className="flex gap-3 rounded-xl border border-blue-200 bg-blue-50/60 px-4 py-3">
                        <Lightbulb className="mt-1 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                        <MathText text={b.text} className="min-w-0 flex-1" />
                      </div>
                    );
                  }
                  if (b.kind === 'list') {
                    const Tag = b.ordered ? 'ol' : 'ul';
                    return (
                      <Tag key={j} className={`space-y-1.5 pl-5 ${b.ordered ? 'list-decimal' : 'list-disc'} marker:text-slate-400`}>
                        {b.items.map((it, k) => <li key={k}><MathText text={it} /></li>)}
                      </Tag>
                    );
                  }
                  if (b.kind === 'table') {
                    return (
                      <div key={j} className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full min-w-[480px] border-collapse text-sm">
                          <thead className="bg-slate-50 text-left">
                            <tr>{b.head.map((h, k) => <th key={k} className="border-b border-slate-200 px-3 py-2 font-semibold text-slate-700"><MathText text={h} /></th>)}</tr>
                          </thead>
                          <tbody>
                            {b.rows.map((r, k) => (
                              <tr key={k} className="odd:bg-white even:bg-slate-50/60">
                                {r.map((c, m) => <td key={m} className="border-b border-slate-100 px-3 py-2 align-top"><MathText text={c} /></td>)}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  }
                  return <MathText key={j} text={b.text} />;
                })}
              </div>
            </section>
          ))}
        </div>

        {figuresFor(current).length > 0 && (
          <section id="figures" className="mt-8 scroll-mt-28">
            <h2 className="mb-3 text-xl font-semibold text-slate-950">{lang === 'vi' ? 'Hình minh họa tương tác' : 'Interactive figures'}</h2>
            <LectureFigures specs={figuresFor(current)} vi={lang === 'vi'} />
          </section>
        )}

        <div className="mt-6"><AiTutorPanel lectureId={current.id} storageKey={current.id} /></div>

        <LectureQuiz lectureId={current.id} best={quiz[current.id]} />

        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <button type="button" onClick={() => toggle(current.id)} aria-pressed={done.has(current.id)}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${done.has(current.id) ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'}`}>
            {done.has(current.id) ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <Circle className="h-4 w-4" aria-hidden="true" />}
            {done.has(current.id) ? s.doneLabel : s.markDone}
          </button>
          <div className="min-w-[200px] flex-1">{progressBar}</div>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {practice.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-950"><Code2 className="h-4 w-4 text-blue-600" aria-hidden="true" />{s.practice}</p>
              <ul className="space-y-1">
                {practice.map((p) => (
                  <li key={p.id}><button type="button" onClick={() => onOpenPractice(p.id)} className="text-sm text-blue-700 hover:underline">{lang === 'vi' ? p.title.vi : p.title.en}</button></li>
                ))}
              </ul>
            </div>
          )}
          <button type="button" onClick={() => onAskTutor(subject, s.askPrompt.replace('{t}', title(current)))} className="flex items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-left text-sm font-semibold text-blue-700 hover:bg-blue-100">
            <MessageCircleQuestion className="h-5 w-5 shrink-0" aria-hidden="true" />{s.ask}
          </button>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
          {prev ? (
            <button type="button" onClick={() => onOpenLecture(subject, prev.id)} className="inline-flex items-center gap-2 text-sm text-slate-700 hover:text-blue-700">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /><span><span className="block text-xs text-slate-500">{s.prev}</span>{title(prev)}</span>
            </button>
          ) : <span />}
          {next ? (
            <button type="button" onClick={() => onOpenLecture(subject, next.id)} className="inline-flex items-center gap-2 text-right text-sm text-slate-700 hover:text-blue-700">
              <span><span className="block text-xs text-slate-500">{s.next}</span>{title(next)}</span><ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button type="button" onClick={() => onOpenLecture(subject)} className="inline-flex items-center gap-2 text-sm text-slate-700 hover:text-blue-700"><BookOpenCheck className="h-4 w-4" aria-hidden="true" />{s.allLectures}</button>
          )}
        </div>
      </article>
    </div>
  );
};

export default LectureView;
