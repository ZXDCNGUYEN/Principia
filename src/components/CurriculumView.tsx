/** "Kiến thức phổ thông": topics of grades 1 → 12 (Chương trình GDPT 2018). */
import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle, Code2, GraduationCap, MessageCircleQuestion, PenLine } from 'lucide-react';
import { coursesOf, CUR_SUBJECT_LABEL, type CurSubject } from '../data/curriculum';
import { useI18n } from '../i18n/core';
import { MathText } from './MathText';

export const SUBJECT_KEY = 'principia_cur_subject_v1';
export const GRADE_KEY = 'principia_cur_grade_v1';
const DONE_KEY = 'principia_cur_done_v1';

const S = {
  vi: {
    title: 'Kiến thức phổ thông',
    sub: 'Kiến thức cơ bản trên trường từ lớp 1 đến lớp 12, theo Chương trình giáo dục phổ thông 2018 của Bộ GD&ĐT. Kiến thức nâng cao cho học sinh chuyên nằm ở mục Chuyên đề nâng cao.',
    primary: 'Tiểu học',
    lower: 'THCS',
    upper: 'THPT',
    grade: 'Lớp {g}',
    progress: 'Đã học {d}/{n} nội dung',
    ask: 'Hỏi gia sư',
    practice: 'Luyện bài tập',
    code: 'Luyện code',
    askPrompt: 'Giảng cho mình bài "{t}" ({c}, chương "{u}") theo chương trình lớp {g}: ý chính, ví dụ minh họa và một câu hỏi để mình tự kiểm tra.',
    khtn: 'Ở lớp 6–9, Vật lý và Hóa học nằm trong môn Khoa học tự nhiên.',
  },
  en: {
    title: 'School curriculum',
    sub: 'Core school knowledge from grade 1 to 12, following Vietnam’s 2018 general education programme. Olympiad-level material lives under Advanced topics.',
    primary: 'Primary',
    lower: 'Lower secondary',
    upper: 'Upper secondary',
    grade: 'Grade {g}',
    progress: '{d}/{n} topics studied',
    ask: 'Ask the tutor',
    practice: 'Practise',
    code: 'Code practice',
    askPrompt: 'Teach me "{t}" ({c}, chapter "{u}") at grade {g} level: key ideas, a worked example and one question to check myself.',
    khtn: 'In grades 6–9, physics and chemistry are part of the integrated Natural Science subject.',
  },
  zh: {
    title: '基础课程',
    sub: '按照越南 2018 年普通教育课程，涵盖 1 至 12 年级的校内基础知识。竞赛级内容在“进阶专题”中。',
    primary: '小学',
    lower: '初中',
    upper: '高中',
    grade: '{g} 年级',
    progress: '已学 {d}/{n} 项',
    ask: '问导师',
    practice: '练习',
    code: '编程练习',
    askPrompt: '请按 {g} 年级水平讲解“{t}”（{c}，章节“{u}”）：要点、例题和一道自测题。',
    khtn: '6–9 年级的物理和化学属于综合“自然科学”课程。',
  },
};

function readDone(): Set<string> {
  try {
    const raw = JSON.parse(localStorage.getItem(DONE_KEY) ?? '[]');
    return new Set(Array.isArray(raw) ? raw : []);
  } catch {
    return new Set();
  }
}

export const CurriculumView: React.FC<{
  onAskTutor: (subject: CurSubject, prompt: string) => void;
  onPractice: (subject: CurSubject, grade: number, topic: string) => void;
  onOpenCodePractice: () => void;
}> = ({ onAskTutor, onPractice, onOpenCodePractice }) => {
  const { lang } = useI18n();
  const k = lang === 'vi' ? 'vi' : lang === 'zh' ? 'zh' : 'en';
  const s = S[k];
  const [grade, setGrade] = useState<number>(() => Number(localStorage.getItem(GRADE_KEY)) || 10);
  const courses = useMemo(() => coursesOf(grade), [grade]);
  const [subject, setSubject] = useState<CurSubject>(() => {
    const saved = localStorage.getItem(SUBJECT_KEY) as CurSubject | null;
    return saved && courses.some((c) => c.subject === saved) ? saved : courses[0]?.subject ?? 'math';
  });
  const [done, setDone] = useState<Set<string>>(readDone);

  useEffect(() => {
    localStorage.setItem(GRADE_KEY, String(grade));
    localStorage.setItem(SUBJECT_KEY, subject);
    if (!courses.some((c) => c.subject === subject)) setSubject(courses[0]?.subject ?? 'math');
  }, [grade, courses, subject]);

  const course = courses.find((c) => c.subject === subject) ?? courses[0];
  const keyOf = (ui: number, ii: number) => `${grade}-${course.subject}-${ui}-${ii}`;
  const total = course ? course.units.reduce((n, x) => n + x.items.length, 0) : 0;
  const doneCount = course ? course.units.reduce((n, x, ui) => n + x.items.filter((_, ii) => done.has(keyOf(ui, ii))).length, 0) : 0;

  const toggle = (key: string) => {
    const next = readDone();
    if (next.has(key)) next.delete(key);
    else next.add(key);
    localStorage.setItem(DONE_KEY, JSON.stringify([...next]));
    setDone(next);
  };

  const levels: Array<[string, number[]]> = [
    [s.primary, [1, 2, 3, 4, 5]],
    [s.lower, [6, 7, 8, 9]],
    [s.upper, [10, 11, 12]],
  ];

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 font-display text-3xl font-semibold tracking-tight text-slate-950">
          <GraduationCap className="h-7 w-7 text-blue-600" aria-hidden="true" />
          {s.title}
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">{s.sub}</p>
      </div>

      <div className="mb-5 flex flex-wrap gap-4">
        {levels.map(([label, grades]) => (
          <div key={label}>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
            <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
              {grades.map((g) => (
                <button
                  key={g}
                  type="button"
                  role="radio"
                  aria-checked={grade === g}
                  onClick={() => setGrade(g)}
                  className={`h-9 min-w-[64px] rounded-lg border px-3 text-sm font-semibold ${
                    grade === g ? 'border-blue-600 bg-blue-700 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {s.grade.replace('{g}', String(g))}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div role="tablist" className="mb-4 flex flex-wrap gap-2 border-b border-slate-200">
        {courses.map((c) => (
          <button
            key={c.subject}
            type="button"
            role="tab"
            aria-selected={c.subject === course?.subject}
            onClick={() => setSubject(c.subject)}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-semibold ${
              c.subject === course?.subject ? 'border-blue-700 text-blue-800' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {CUR_SUBJECT_LABEL[c.subject][k]}
          </button>
        ))}
      </div>

      {course && (
        <>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-slate-950">{course.name}</h2>
              {grade >= 6 && grade <= 9 && (course.subject === 'physics' || course.subject === 'chemistry') && (
                <p className="mt-0.5 text-xs text-slate-500">{s.khtn}</p>
              )}
            </div>
            <div className="w-full max-w-xs">
              <div className="flex justify-between text-xs text-slate-600">
                <span>{s.progress.replace('{d}', String(doneCount)).replace('{n}', String(total))}</span>
                <span className="font-mono">{Math.round((doneCount / Math.max(1, total)) * 100)}%</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-slate-100">
                <div className="h-2 rounded-full bg-emerald-500 transition-all" style={{ width: `${(doneCount / Math.max(1, total)) * 100}%` }} />
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {course.units.map((unit, ui) => (
              <section key={ui} className="rounded-2xl border border-slate-200 bg-white p-4">
                <h3 className="mb-2 flex items-baseline gap-2 font-semibold text-slate-950">
                  <span className="font-mono text-xs text-slate-400">{ui + 1}.</span>
                  <MathText text={unit.title} />
                </h3>
                <ul className="space-y-1">
                  {unit.items.map((item, ii) => {
                    const key = keyOf(ui, ii);
                    const isDone = done.has(key);
                    return (
                      <li key={ii} className="group flex items-start gap-2 rounded-lg px-1.5 py-1 hover:bg-slate-50">
                        <button type="button" onClick={() => toggle(key)} aria-pressed={isDone} aria-label={item} className="mt-0.5 shrink-0">
                          {isDone ? <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Circle className="h-4 w-4 text-slate-300" aria-hidden="true" />}
                        </button>
                        <MathText text={item} className={`min-w-0 flex-1 text-sm ${isDone ? 'text-slate-500' : 'text-slate-800'}`} />
                        <span className="flex shrink-0 gap-1 opacity-60 group-hover:opacity-100">
                          <button
                            type="button"
                            title={s.ask}
                            aria-label={`${s.ask}: ${item}`}
                            onClick={() =>
                              onAskTutor(
                                course.subject,
                                s.askPrompt.replace('{t}', item).replace('{c}', course.name).replace('{u}', unit.title).replace('{g}', String(grade))
                              )
                            }
                            className="rounded-md p-1 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                          >
                            <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
                          </button>
                          {course.subject === 'cs' ? (
                            grade >= 10 && (
                              <button type="button" title={s.code} aria-label={s.code} onClick={onOpenCodePractice} className="rounded-md p-1 text-slate-500 hover:bg-blue-50 hover:text-blue-700">
                                <Code2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            )
                          ) : (
                            <button
                              type="button"
                              title={s.practice}
                              aria-label={`${s.practice}: ${item}`}
                              onClick={() => onPractice(course.subject, grade, `${unit.title} – ${item}`)}
                              className="rounded-md p-1 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                            >
                              <PenLine className="h-4 w-4" aria-hidden="true" />
                            </button>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default CurriculumView;
