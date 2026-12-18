import { AiRoadmapPanel } from './AiRoadmapPanel';
/** Learning roadmaps: ordered lectures, problems, school units and outside resources with progress. */
import React, { useEffect, useMemo, useState } from 'react';
import { Atom, Bot, BookOpen, CheckCircle2, ChevronDown, Circle, ClipboardCheck, Code2, Cpu, ExternalLink, FlaskConical, Map as MapIcon, Pi, School } from 'lucide-react';
import { CODE_PROBLEMS } from '../data/codeProblems';
import { CURRICULUM, type CurSubject } from '../data/curriculum';
import { findLecture } from '../data/lectures';
import type { LectureSubject } from '../data/lectures/types';
import { useLecturesDone } from '../data/lectures/progress';
import { CP_KNOWLEDGE, CP_LIBRARY, CP_LIBRARY_NOTE, CP_NOTES, CP_TARGETS, CP_WEEKLY, ROADMAPS, type Roadmap, type RoadmapStage, type RoadmapStep, type ExSubjectRef } from '../data/roadmaps';
import { useI18n } from '../i18n/core';
import { practiceApi } from '../practice/api';

export { ROADMAPS };

const ICON: Record<LectureSubject, React.ComponentType<{ className?: string }>> = { cs: Cpu, math: Pi, physics: Atom, chemistry: FlaskConical, ai: Bot };
const SOLVED_KEY = 'principia_practice_solved_v1';
const CUR_DONE_KEY = 'principia_cur_done_v1';
const STAGE_DONE_KEY = 'principia_roadmap_done_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
const readSolved = () => readJson<Record<string, true>>(SOLVED_KEY, {});

const T = {
  vi: {
    title: 'Lộ trình học', sub: 'Đi theo thứ tự từng chặng. Bước trong Principia tự đánh dấu khi bạn học xong; bài trên các trang khác thì bạn tự bấm "Đã xong chặng này".',
    lecture: 'Bài giảng', problem: 'Bài code', cur: 'Kiến thức phổ thông', exercise: 'Bài tập có chấm', pt: 'Mức phổ thông', chuyen: 'Mức chuyên',
    done: '{d}/{n} chặng', quiz: 'Quiz {b}/{t}', markDone: 'Đã xong chặng này', resources: 'Bài tập và tài liệu bên ngoài', topics: 'Kiến thức',
    knowledge: 'Hệ thống kiến thức toàn diện (I–XV)', targets: 'Mục tiêu rating Codeforces', weekly: 'Kế hoạch mỗi tuần', notes: 'Lưu ý', library: 'Nguồn học và luyện bài',
    timeline: 'Mốc', rating: 'Rating', open: 'Mở', extNote: 'Bài trên các trang ngoài được dẫn link, không sao chép đề.',
  },
  en: {
    title: 'Learning roadmaps', sub: 'Go stage by stage. Steps inside Principia tick themselves; for outside problem sets, press "Stage done" yourself.',
    lecture: 'Lecture', problem: 'Problem', cur: 'School curriculum', exercise: 'Graded exercises', pt: 'School level', chuyen: 'Olympiad level',
    done: '{d}/{n} stages', quiz: 'Quiz {b}/{t}', markDone: 'Stage done', resources: 'Outside problems and reading', topics: 'Topics',
    knowledge: 'Complete knowledge map (I–XV)', targets: 'Codeforces rating targets', weekly: 'Weekly plan', notes: 'Notes', library: 'Where to learn and practise',
    timeline: 'When', rating: 'Rating', open: 'Open', extNote: 'Outside problems are linked, not copied.',
  },
  zh: {
    title: '学习路线', sub: '按阶段学习。Principia 内的步骤会自动打勾；外部题单请自行点击“本阶段完成”。',
    lecture: '课程', problem: '编程题', cur: '基础课程', exercise: '批改习题', pt: '基础难度', chuyen: '竞赛难度',
    done: '{d}/{n} 阶段', quiz: '测验 {b}/{t}', markDone: '本阶段完成', resources: '外部题单与资料', topics: '知识点',
    knowledge: '完整知识体系（I–XV）', targets: 'Codeforces 分数目标', weekly: '每周计划', notes: '注意事项', library: '学习与练习资源',
    timeline: '时间', rating: '分数', open: '打开', extNote: '外部题目仅提供链接，不复制题面。',
  },
};

type K = keyof typeof T;

export const RoadmapView: React.FC<{
  onOpenLecture: (subject: LectureSubject, id: string) => void;
  onOpenPractice: (problemId: string) => void;
  onOpenCurriculum?: (grade: number, subject: CurSubject) => void;
  onOpenExercises?: (subject: ExSubjectRef, track: 'pt' | 'chuyen') => void;
}> = ({ onOpenLecture, onOpenPractice, onOpenCurriculum, onOpenExercises }) => {
  const { lang } = useI18n();
  const k: K = lang === 'vi' ? 'vi' : lang === 'zh' ? 'zh' : 'en';
  const t = T[k];
  const { done, quiz } = useLecturesDone();
  const [solved, setSolved] = useState<Record<string, true>>(readSolved);
  const [curDone] = useState<Set<string>>(() => new Set(readJson<string[]>(CUR_DONE_KEY, [])));
  const [manual, setManual] = useState<Record<string, true>>(() => readJson(STAGE_DONE_KEY, {}));
  const [active, setActive] = useState(ROADMAPS[0].id);
  useEffect(() => {
    practiceApi
      .stats()
      .then((r) => {
        if (!r.mySolved.length) return;
        const next = { ...readSolved() };
        for (const id of r.mySolved) next[id] = true;
        localStorage.setItem(SOLVED_KEY, JSON.stringify(next));
        setSolved(next);
      })
      .catch(() => undefined);
  }, []);
  useEffect(() => {
    const onStorage = () => setSolved(readSolved());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const curComplete = useMemo(() => {
    const out = new Set<string>();
    for (const c of CURRICULUM) {
      const all = c.units.every((u, ui) => u.items.every((_, ii) => curDone.has(`${c.grade}-${c.subject}-${ui}-${ii}`)));
      if (all) out.add(`${c.grade}-${c.subject}`);
    }
    return out;
  }, [curDone]);

  const stepDone = (s: RoadmapStep): boolean | null => {
    if ('lecture' in s) return done.has(s.lecture);
    if ('problem' in s) return !!solved[s.problem];
    if ('cur' in s) return curComplete.has(`${s.cur.grade}-${s.cur.subject}`);
    return null;
  };
  const stageKey = (r: Roadmap, i: number) => `${r.id}:${i}`;
  const stageDone = (r: Roadmap, st: RoadmapStage, i: number) => {
    if (manual[stageKey(r, i)]) return true;
    const tracked = st.steps.map(stepDone).filter((x): x is boolean => x !== null);
    return tracked.length > 0 && tracked.every(Boolean);
  };
  const finished = (r: Roadmap) => r.stages.filter((st, i) => stageDone(r, st, i)).length;
  const toggleManual = (key: string) => {
    const next = { ...manual };
    if (next[key]) delete next[key];
    else next[key] = true;
    localStorage.setItem(STAGE_DONE_KEY, JSON.stringify(next));
    setManual(next);
  };

  const map = ROADMAPS.find((r) => r.id === active) ?? ROADMAPS[0];
  const stepCls = (ok: boolean | null) =>
    `flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition hover:shadow-sm ${ok ? 'border-emerald-200 bg-emerald-50/60' : 'border-slate-200 bg-white'}`;
  const tick = (ok: boolean | null) =>
    ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />;
  const kind = (Icon: React.ComponentType<{ className?: string }>, label: string, extra?: React.ReactNode) => (
    <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
      <Icon className="h-3 w-3" aria-hidden="true" />
      {label}
      {extra}
    </span>
  );

  const renderStep = (step: RoadmapStep, j: number) => {
    const ok = stepDone(step);
    if ('lecture' in step) {
      const lec = findLecture(step.lecture);
      if (!lec) return null;
      const q = quiz[step.lecture];
      return (
        <button key={j} type="button" onClick={() => onOpenLecture(lec.subject, lec.id)} className={stepCls(ok)}>
          {tick(ok)}
          <span className="min-w-0">
            {kind(BookOpen, t.lecture, q && <span className="ml-1 normal-case tracking-normal text-emerald-700">· {t.quiz.replace('{b}', String(q.best)).replace('{t}', String(q.total))}</span>)}
            <span className="block font-medium text-slate-900">{k === 'vi' ? lec.title.vi : lec.title.en}</span>
          </span>
        </button>
      );
    }
    if ('problem' in step) {
      const prob = CODE_PROBLEMS.find((p) => p.id === step.problem);
      if (!prob) return null;
      return (
        <button key={j} type="button" onClick={() => onOpenPractice(prob.id)} className={stepCls(ok)}>
          {tick(ok)}
          <span className="min-w-0">
            {kind(Code2, t.problem)}
            <span className="block font-medium text-slate-900">{prob.title[k === 'vi' ? 'vi' : 'en']}</span>
          </span>
        </button>
      );
    }
    if ('cur' in step) {
      const course = CURRICULUM.find((c) => c.grade === step.cur.grade && c.subject === step.cur.subject);
      if (!course) return null;
      return (
        <button key={j} type="button" onClick={() => onOpenCurriculum?.(step.cur.grade, step.cur.subject)} className={stepCls(ok)}>
          {tick(ok)}
          <span className="min-w-0">
            {kind(School, t.cur)}
            <span className="block font-medium text-slate-900">{course.name}</span>
          </span>
        </button>
      );
    }
    return (
      <button key={j} type="button" onClick={() => onOpenExercises?.(step.exercise.subject, step.exercise.track)} className="flex items-start gap-2.5 rounded-xl border border-dashed border-blue-300 bg-blue-50/40 px-3 py-2.5 text-left text-sm transition hover:shadow-sm">
        <ClipboardCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
        <span className="min-w-0">
          {kind(ClipboardCheck, t.exercise)}
          <span className="block font-medium text-slate-900">{step.exercise.track === 'pt' ? t.pt : t.chuyen}</span>
        </span>
      </button>
    );
  };

  let lastPhase = -1;

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 font-display text-3xl font-semibold tracking-tight text-slate-950">
          <MapIcon className="h-7 w-7 text-blue-600" aria-hidden="true" />
          {t.title}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">{t.sub}</p>
      </div>

      <AiRoadmapPanel vi={k === 'vi'} onOpenLecture={onOpenLecture} onOpenPractice={onOpenPractice} />

      <div role="tablist" className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ROADMAPS.map((r) => {
          const Icon = ICON[r.subject];
          const pct = Math.round((finished(r) / r.stages.length) * 100);
          return (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={active === r.id}
              onClick={() => setActive(r.id)}
              className={`rounded-2xl border p-4 text-left transition ${active === r.id ? 'border-blue-400 bg-blue-50 ring-1 ring-blue-300' : 'border-slate-200 bg-white hover:border-slate-300'}`}
            >
              <span className="flex items-start gap-2 font-semibold text-slate-950">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                {r.title[k]}
              </span>
              <span className="mt-2 flex justify-between text-xs text-slate-600">
                <span>{t.done.replace('{d}', String(finished(r))).replace('{n}', String(r.stages.length))}</span>
                <span className="font-mono">{pct}%</span>
              </span>
              <span className="mt-1 block h-1.5 rounded-full bg-slate-200">
                <span className="block h-1.5 rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
              </span>
            </button>
          );
        })}
      </div>

      <p className="mb-5 max-w-3xl text-sm text-slate-600">{map.desc[k]}</p>

      {map.id === 'cs' && <CpOverview k={k} />}

      <ol className="relative space-y-5 border-l-2 border-slate-200 pl-6">
        {map.stages.map((st, i) => {
          const sd = stageDone(map, st, i);
          const phaseHeader = map.phases && st.phase !== undefined && st.phase !== lastPhase ? map.phases[st.phase] : null;
          if (st.phase !== undefined) lastPhase = st.phase;
          const key = stageKey(map, i);
          return (
            <li key={key} className="relative">
              {phaseHeader && (
                <div className="-ml-6 mb-3 mt-2 flex items-center gap-2 pl-6">
                  <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">{phaseHeader.title[k]}</span>
                  <span className="text-xs font-medium text-slate-500">{phaseHeader.months}</span>
                </div>
              )}
              <span
                className={`absolute -left-[33px] flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-[var(--page-bg,#f8fafc)] ${phaseHeader ? 'top-12' : 'top-1'} ${sd ? 'bg-emerald-500' : 'bg-slate-300'}`}
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                {st.code && <span className="rounded-md bg-blue-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-blue-800">{st.code}</span>}
                <h2 className="text-base font-semibold text-slate-950">{st.title[k]}</h2>
                {st.weeks && <span className="text-xs text-slate-500">{k === 'en' ? st.weeks.replace('T', 'W') : k === 'zh' ? `第 ${st.weeks.slice(1)} 周` : `Tuần ${st.weeks.slice(1)}`}</span>}
                <label className="ml-auto inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-600">
                  <input type="checkbox" checked={!!manual[key]} onChange={() => toggleManual(key)} className="h-3.5 w-3.5 accent-emerald-600" />
                  {t.markDone}
                </label>
              </div>
              {st.topics && st.topics.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5" aria-label={t.topics}>
                  {st.topics.map((x) => <span key={x} className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-700">{x}</span>)}
                </div>
              )}
              {st.steps.length > 0 && <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{st.steps.map(renderStep)}</div>}
              {st.links && st.links.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{t.resources}:</span>
                  {st.links.map((l) => (
                    <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-blue-700 hover:border-blue-300 hover:bg-blue-50">
                      {l.label}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {map.id === 'cs' && <p className="mt-6 text-xs text-slate-500">{t.extNote}</p>}
    </div>
  );
};

function Collapse({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-2xl border border-slate-200 bg-white">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold text-slate-950">
        {title}
        <ChevronDown className={`h-4 w-4 text-slate-500 transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && <div className="border-t border-slate-100 px-4 py-3">{children}</div>}
    </div>
  );
}

function CpOverview({ k }: { k: K }) {
  const t = T[k];
  return (
    <div className="mb-8 space-y-3">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <h3 className="text-sm font-semibold text-slate-950">{t.targets}</h3>
          <table className="mt-2 w-full text-sm">
            <thead><tr className="text-left text-xs text-slate-500"><th className="py-1 font-medium">{t.timeline}</th><th className="py-1 font-medium">{t.rating}</th></tr></thead>
            <tbody>
              {CP_TARGETS.map((r) => (
                <tr key={r.at} className="border-t border-slate-100">
                  <td className="py-1.5 text-slate-700">{k === 'vi' ? r.at : r.at.replace('tuần', k === 'zh' ? '周' : 'week')}</td>
                  <td className="py-1.5 font-mono font-semibold text-slate-900">{r.rating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <h3 className="text-sm font-semibold text-slate-950">{t.weekly}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">{CP_WEEKLY.map((w) => <li key={w.en}>{w[k]}</li>)}</ul>
          <h3 className="mt-4 text-sm font-semibold text-slate-950">{t.notes}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">{CP_NOTES.map((w) => <li key={w.en}>{w[k]}</li>)}</ul>
        </div>
      </div>
      <Collapse title={t.library} defaultOpen>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {CP_LIBRARY.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="group rounded-xl border border-slate-200 px-3 py-2 text-sm hover:border-blue-300 hover:bg-blue-50">
              <span className="flex items-center gap-1 font-medium text-blue-700">{l.label}<ExternalLink className="h-3 w-3" aria-hidden="true" /></span>
              {CP_LIBRARY_NOTE[l.url] && <span className="mt-0.5 block text-xs text-slate-600">{CP_LIBRARY_NOTE[l.url][k]}</span>}
            </a>
          ))}
        </div>
      </Collapse>
      <Collapse title={t.knowledge}>
        <div className="grid gap-3 md:grid-cols-2">
          {CP_KNOWLEDGE.map((g) => (
            <div key={g.title}>
              <h4 className="text-sm font-semibold text-slate-900">{g.title}</h4>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{g.items}</p>
            </div>
          ))}
        </div>
      </Collapse>
    </div>
  );
}

export default RoadmapView;
