import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CalendarCheck, Code2, FlaskConical } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { CODE_PROBLEMS } from '../data/codeProblems';
import { STEM_SAMPLES, type StemSampleProblem } from '../data/stemSamples';
import { localizeSample } from '../i18n/content';
import type { Lecture, LectureSubject } from '../data/lectures/types';

const L = {
  vi: { title: 'Thử thách hôm nay', subtitle: 'Ba việc nhỏ cho hôm nay, đổi mới mỗi ngày.', code: 'Bài code', problem: 'Bài tập có gia sư', lecture: 'Bài giảng nên đọc', go: 'Bắt đầu', read: 'Đọc ngay', solve: 'Giải cùng gia sư' },
  en: { title: 'Today’s challenge', subtitle: 'Three small tasks for today, refreshed every day.', code: 'Coding problem', problem: 'Tutored problem', lecture: 'Lecture to read', go: 'Start', read: 'Read now', solve: 'Solve with the tutor' },
  zh: { title: '今日挑战', subtitle: '每天更新的三个小任务。', code: '编程题', problem: '导师辅导题', lecture: '推荐讲义', go: '开始', read: '立即阅读', solve: '与导师一起解' },
};

/** Days since epoch in the learner's local time zone. */
function dayIndex(d = new Date()): number {
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
}

/** Small deterministic hash so each list rotates independently. */
const pick = <T,>(arr: T[], day: number, salt: number): T => arr[Math.abs((day * 2654435761 + salt * 40503) >>> 0) % arr.length];

export const DailyChallenge: React.FC<{
  onOpenPractice: (id: string) => void;
  onOpenLecture: (subject: LectureSubject, id: string) => void;
  onSelectSample: (s: StemSampleProblem) => void;
}> = ({ onOpenPractice, onOpenLecture, onSelectSample }) => {
  const { lang, t } = useI18n();
  const s = L[lang] ?? L.en;
  const day = dayIndex();
  const [lectures, setLectures] = useState<Lecture[]>([]);
  useEffect(() => {
    void import('../data/lectures').then((m) => setLectures(m.LECTURES));
  }, []);
  const code = useMemo(() => pick(CODE_PROBLEMS, day, 1), [day]);
  const sample = useMemo(() => pick(STEM_SAMPLES, day, 2), [day]);
  const lecture = lectures.length ? pick(lectures, day, 3) : null;
  const localSample = localizeSample(sample, lang);
  const dateLabel = new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : lang, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  const card = (icon: React.ReactNode, kind: string, title: string, sub: string, cta: string, onClick: () => void) => (
    <button type="button" onClick={onClick} className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg hover:shadow-slate-900/5">
      <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">{icon}{kind}</span>
      <span className="mt-2 text-base font-semibold text-slate-950">{title}</span>
      <span className="mt-1 line-clamp-2 flex-1 text-sm text-slate-600">{sub}</span>
      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 group-hover:gap-2.5">{cta}<ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
    </button>
  );

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-[28px]"><CalendarCheck className="h-6 w-6 text-blue-700" aria-hidden="true" />{s.title}</h2>
          <p className="mt-1 text-sm text-slate-600">{s.subtitle}</p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">{dateLabel}</span>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {card(<Code2 className="h-4 w-4" aria-hidden="true" />, s.code, lang === 'vi' ? code.title.vi : code.title.en, code.tags.join(' · '), s.go, () => onOpenPractice(code.id))}
        {card(<FlaskConical className="h-4 w-4" aria-hidden="true" />, `${s.problem} · ${t(`subjects.${sample.subject}`)}`, localSample.title, localSample.problemText.replace(/\$+/g, ''), s.solve, () => onSelectSample(sample))}
        {lecture
          ? card(<BookOpen className="h-4 w-4" aria-hidden="true" />, s.lecture, lang === 'vi' ? lecture.title.vi : lecture.title.en, lang === 'vi' ? lecture.summary.vi : lecture.summary.en, s.read, () => onOpenLecture(lecture.subject, lecture.id))
          : <div className="h-[168px] animate-pulse rounded-2xl border border-slate-200 bg-white" />}
      </div>
    </section>
  );
};

export default DailyChallenge;
