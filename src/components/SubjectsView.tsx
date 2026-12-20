import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Atom, ChevronRight, Cpu, FlaskConical, Pi, Trophy } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { findLecture, type Lecture, type LectureSubject } from '../data/lectures';
import { useLecturesDone, useLectureExercises } from '../data/lectures/progress';
import { JOURNEYS, journeyOf, type Journey, type JourneyStage, type JourneySubject } from '../data/journeys';
import { practiceApi } from '../practice/api';
import { loadStoredToken } from '../auth/api';
import { useToast } from './Toasts';

const SUBJECT_STYLE: Record<JourneySubject, { icon: React.ComponentType<{ className?: string }>; ring: string; bg: string; text: string; bar: string }> = {
  math: { icon: Pi, ring: 'ring-blue-200', bg: 'bg-blue-600', text: 'text-blue-700', bar: 'bg-blue-600' },
  cs: { icon: Cpu, ring: 'ring-emerald-200', bg: 'bg-emerald-600', text: 'text-emerald-700', bar: 'bg-emerald-600' },
  physics: { icon: Atom, ring: 'ring-violet-200', bg: 'bg-violet-600', text: 'text-violet-700', bar: 'bg-violet-600' },
  chemistry: { icon: FlaskConical, ring: 'ring-amber-200', bg: 'bg-amber-500', text: 'text-amber-700', bar: 'bg-amber-500' },
};
const ORDER: JourneySubject[] = ['math', 'cs', 'physics', 'chemistry'];

/** The three trophies of a lecture: studied, quiz ≥ 80 %, exercises done. */
export interface NodeTrophies { read: boolean; quiz: boolean; practice: boolean }

function stageLectures(stage: JourneyStage): Lecture[] {
  return stage.nodes.map((id) => findLecture(id)).filter((l): l is Lecture => !!l);
}

function useTrophies() {
  const { done, quiz } = useLecturesDone();
  const exercises = useLectureExercises();
  const [solved, setSolved] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!loadStoredToken()) return;
    practiceApi.stats().then((r) => setSolved(new Set(r.mySolved))).catch(() => undefined);
  }, []);
  return (l: Lecture): NodeTrophies => {
    const q = quiz[l.id];
    const ex = exercises[l.id]?.length ?? 0;
    return {
      read: done.has(l.id),
      quiz: !!q && q.total > 0 && q.best / q.total >= 0.8,
      practice: ex >= 5 || (l.practice ?? []).some((p) => solved.has(p)),
    };
  };
}

const count = (t: NodeTrophies) => Number(t.read) + Number(t.quiz) + Number(t.practice);

const TrophyRow: React.FC<{ t: NodeTrophies; vi: boolean }> = ({ t, vi }) => (
  <div className="mt-1 flex justify-center gap-1">
    {([['read', vi ? 'Đã học' : 'Studied'], ['quiz', vi ? 'Trắc nghiệm ≥ 80%' : 'Quiz ≥ 80%'], ['practice', vi ? 'Làm bài tập' : 'Exercises']] as const).map(([k, label]) => (
      <span key={k} title={label}><Trophy className={`h-4 w-4 ${t[k] ? 'text-amber-500' : 'text-slate-300'}`} aria-label={`${label}: ${t[k] ? '✓' : '✗'}`} /></span>
    ))}
  </div>
);

/* --------------------------------- picker -------------------------------- */
const SubjectPicker: React.FC<{ vi: boolean; onPick: (s: JourneySubject) => void; trophies: (l: Lecture) => NodeTrophies }> = ({ vi, onPick, trophies }) => (
  <div className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6">
    <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{vi ? 'Chọn môn học' : 'Choose a subject'}</h1>
    <p className="mt-2 max-w-2xl text-slate-600">{vi ? 'Mỗi môn là một hành trình chia theo chặng, từ kiến thức nền tảng đến kỳ thi quốc tế. Mỗi bài có hình minh họa, câu hỏi trắc nghiệm và bài tập.' : 'Each subject is a journey in stages, from the basics to international olympiads, with figures, quizzes and exercises in every lesson.'}</p>
    <div className="mt-8 grid gap-5 sm:grid-cols-2" data-tour="journey">
      {ORDER.map((s) => {
        const j = journeyOf(s)!;
        const st = SUBJECT_STYLE[s];
        const Icon = st.icon;
        const lessons = j.stages.flatMap(stageLectures);
        const got = lessons.reduce((n, l) => n + count(trophies(l)), 0);
        const pct = lessons.length ? Math.round((got / (lessons.length * 3)) * 100) : 0;
        return (
          <button key={s} type="button" onClick={() => onPick(s)} className={`group rounded-3xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md hover:ring-4 ${st.ring}`}>
            <div className="flex items-center gap-4">
              <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${st.bg} text-white`}><Icon className="h-7 w-7" aria-hidden="true" /></span>
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-semibold text-slate-950">{vi ? j.vi : j.en}</h2>
                <p className="text-sm text-slate-600">{vi ? j.taglineVi : j.taglineEn}</p>
              </div>
              <ChevronRight className="h-5 w-5 text-slate-400 transition group-hover:translate-x-1" aria-hidden="true" />
            </div>
            <div className="mt-5 flex flex-wrap gap-2 text-xs text-slate-600">
              <span className="rounded-full bg-slate-100 px-2.5 py-1">{j.stages.length} {vi ? 'chặng' : 'stages'}</span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1">{lessons.length} {vi ? 'bài học' : 'lessons'}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-amber-800"><Trophy className="h-3.5 w-3.5" aria-hidden="true" />{got}/{lessons.length * 3}</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full ${st.bar}`} style={{ width: `${pct}%` }} /></div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {j.stages.map((stg, i) => <span key={stg.id} className="text-[11px] text-slate-500">{i}. {vi ? stg.vi : stg.en}{i < j.stages.length - 1 ? ' ·' : ''}</span>)}
            </div>
          </button>
        );
      })}
    </div>
  </div>
);

/* --------------------------------- journey -------------------------------- */
const NODE_GAP = 150;
const xOffset = (i: number) => Math.round(Math.sin(i * 1.15) * 120);

/** Round coin badge: grey rim, coloured face with a darker lower bevel, white tick when all 3 trophies are earned. */
const shade = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => ch(v).toString(16).padStart(2, '0')).join('')}`;
};

type NodeState = 'locked' | 'current' | 'done';
/** A lesson is finished once it is studied and its quiz is passed; the next lesson then unlocks. */
const finished = (t: NodeTrophies) => t.read && t.quiz;

const NodeBadge: React.FC<{ state: NodeState; color: string; label: string }> = ({ state, color, label }) => {
  const id = React.useId().replace(/:/g, '');
  const face = state === 'locked' ? '#e2e8f0' : color;
  const low = state === 'locked' ? '#cbd5e1' : shade(color, -0.22);
  return (
    <svg viewBox="0 0 76 76" className="h-full w-full drop-shadow-[0_5px_0_rgba(15,23,42,0.18)]" aria-hidden="true">
      <defs>
        <clipPath id={`f${id}`}><circle cx="38" cy="38" r="28" /></clipPath>
      </defs>
      <circle cx="38" cy="38" r="36" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="2.5" />
      <circle cx="38" cy="38" r="31" fill="#f8fafc" stroke="#d1d5db" strokeWidth="1.5" />
      <g clipPath={`url(#f${id})`}>
        <rect x="0" y="0" width="76" height="76" fill={face} />
        <ellipse cx="38" cy="66" rx="34" ry="20" fill={low} />
        <ellipse cx="30" cy="22" rx="13" ry="6" fill="#fff" opacity="0.28" />
      </g>
      <circle cx="38" cy="38" r="28" fill="none" stroke={state === 'locked' ? '#94a3b8' : shade(color, -0.3)} strokeWidth="2" />
      {state === 'done' ? (
        <path d="M25 39 L34 48 L52 29" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="square" strokeLinejoin="miter" />
      ) : state === 'locked' ? (
        <g fill="none" stroke="#64748b" strokeWidth="3.5" strokeLinejoin="round">
          <rect x="28" y="36" width="20" height="15" rx="2.5" fill="#94a3b8" stroke="#64748b" />
          <path d="M32 36 v-5 a6 6 0 0 1 12 0 v5" />
        </g>
      ) : (
        <text x="38" y="44" textAnchor="middle" fontFamily="ui-monospace, monospace" fontWeight="700" fontSize="17" fill="#fff">{label}</text>
      )}
    </svg>
  );
};

const StagePath: React.FC<{ stageIndex: number; lessons: Lecture[]; trophies: (l: Lecture) => NodeTrophies; vi: boolean; color: string; onOpen: (l: Lecture) => void; onLocked: (l: Lecture, prev: Lecture) => void }> = ({ stageIndex, lessons, trophies, vi, color, onOpen, onLocked }) => {
  const height = lessons.length * NODE_GAP + 20;
  const W = 520;
  const cx = (i: number) => W / 2 + xOffset(i);
  const cy = (i: number) => 60 + i * NODE_GAP;
  return (
    <div className="relative mx-auto" style={{ width: '100%', maxWidth: W, height }}>
      <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" aria-hidden="true">
        {lessons.slice(1).map((_, k) => {
          const i = k + 1;
          const x1 = cx(i - 1), y1 = cy(i - 1) + 66, x2 = cx(i), y2 = cy(i) - 46;
          const doneBefore = finished(trophies(lessons[i - 1]));
          return <path key={i} d={`M ${x1} ${y1} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}`} fill="none" stroke={doneBefore ? color : '#cbd5e1'} strokeWidth={7} strokeLinecap="round" strokeDasharray="1 16" />;
        })}
      </svg>
      {lessons.map((l, i) => {
        const t = trophies(l);
        const state: NodeState = finished(t) ? 'done' : i === 0 || finished(trophies(lessons[i - 1])) ? 'current' : 'locked';
        const go = () => (state === 'locked' ? onLocked(l, lessons[i - 1]) : onOpen(l));
        const leftSide = xOffset(i) > 0;
        return (
          <div key={l.id} className="absolute" style={{ left: `${(cx(i) / W) * 100}%`, top: cy(i) - 36, transform: 'translateX(-50%)' }}>
            <button type="button" onClick={go} aria-label={`${stageIndex}.${i} ${vi ? l.title.vi : l.title.en}${state === 'locked' ? (vi ? ' (đang khoá)' : ' (locked)') : ''}`}
              className={`relative block h-[76px] w-[76px] rounded-full transition focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${state === 'locked' ? 'cursor-not-allowed' : 'hover:-translate-y-0.5 active:translate-y-0.5'}`}>
              {state === 'current' && <span className="absolute -inset-1.5 animate-ping rounded-full opacity-30" style={{ background: color }} aria-hidden="true" />}
              <NodeBadge state={state} color={color} label={`${stageIndex}.${i}`} />
            </button>
            <TrophyRow t={t} vi={vi} />
            <button type="button" onClick={go} className={`absolute top-3 w-44 text-left sm:w-56 ${leftSide ? 'right-[88px] text-right' : 'left-[88px]'} ${state === 'locked' ? 'opacity-60' : ''}`}>
              <span className="block font-mono text-[11px] text-slate-500">{stageIndex}.{i} · {l.level === 1 ? (vi ? 'Cơ bản' : 'Basic') : l.level === 2 ? (vi ? 'Trung bình' : 'Intermediate') : vi ? 'Nâng cao' : 'Advanced'}</span>
              <span className="block font-display text-base font-semibold leading-snug text-slate-950 hover:underline sm:text-lg">{vi ? l.title.vi : l.title.en}</span>
            </button>
          </div>
        );
      })}
    </div>
  );
};

const STROKE: Record<JourneySubject, string> = { math: '#2563eb', cs: '#059669', physics: '#7c3aed', chemistry: '#f59e0b' };

const JourneyView: React.FC<{ journey: Journey; vi: boolean; trophies: (l: Lecture) => NodeTrophies; onBack: () => void; onSwitch: (s: JourneySubject) => void; onOpen: (s: LectureSubject, id: string) => void }> = ({ journey, vi, trophies, onBack, onSwitch, onOpen }) => {
  const toast = useToast();
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const stages = useMemo(() => journey.stages.map((s) => ({ stage: s, lessons: stageLectures(s) })).filter((x) => x.lessons.length > 0), [journey]);
  const st = SUBJECT_STYLE[journey.subject];
  const color = STROKE[journey.subject];
  // The first stage with an unfinished lesson is where the learner is.
  const current = stages.find((x) => x.lessons.some((l) => count(trophies(l)) < 3))?.stage.id ?? stages[0]?.stage.id;
  const scrollTo = (id: string) => refs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <div className="mx-auto grid max-w-[1300px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)] lg:overflow-y-auto">
        <button type="button" onClick={onBack} className="mb-3 inline-flex items-center gap-1 text-sm text-slate-600 hover:text-blue-700"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{vi ? 'Tất cả môn học' : 'All subjects'}</button>
        <div className="mb-4 grid grid-cols-4 gap-1.5 lg:grid-cols-2" role="tablist" aria-label={vi ? 'Đổi môn' : 'Switch subject'}>
          {ORDER.map((s) => {
            const j = journeyOf(s)!;
            const S = SUBJECT_STYLE[s];
            const Icon = S.icon;
            const on = s === journey.subject;
            return (
              <button key={s} type="button" role="tab" aria-selected={on} onClick={() => onSwitch(s)} className={`flex items-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold ${on ? `${S.bg} text-white` : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50'}`}>
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="truncate">{vi ? j.vi : j.en}</span>
              </button>
            );
          })}
        </div>
        <p className="mb-2 font-mono text-xs font-semibold uppercase tracking-widest text-slate-500">{vi ? 'Lộ trình' : 'Journey'}</p>
        <ol className="space-y-0.5">
          {stages.map(({ stage, lessons }, i) => {
            const got = lessons.reduce((n, l) => n + count(trophies(l)), 0);
            return (
              <li key={stage.id}>
                <button type="button" onClick={() => scrollTo(stage.id)} className={`flex w-full items-baseline gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-slate-100 ${stage.id === current ? 'bg-slate-100 font-semibold text-slate-950' : 'text-slate-700'}`}>
                  <span className="font-mono text-xs text-slate-400">{i}.</span>
                  <span className="min-w-0 flex-1">{vi ? stage.vi : stage.en}</span>
                  <span className="font-mono text-[11px] text-slate-400">{got}/{lessons.length * 3}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </aside>
      <main className="min-w-0">
        <h1 className="sr-only">{vi ? journey.vi : journey.en}</h1>
        {stages.map(({ stage, lessons }, i) => {
          const got = lessons.reduce((n, l) => n + count(trophies(l)), 0);
          const pct = Math.round((got / (lessons.length * 3)) * 100);
          return (
            <section key={stage.id} ref={(el) => { refs.current[stage.id] = el; }} className="scroll-mt-20 pb-6">
              <div className="relative overflow-hidden rounded-2xl border-2 p-5 text-white shadow-[0_6px_0_rgba(15,23,42,0.2)]" style={{ background: color, borderColor: color }}>
                <svg className="pointer-events-none absolute bottom-0 left-0 h-10 w-full opacity-25" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M0 40 L0 28 L20 28 L20 20 L28 20 L28 28 L60 28 L60 24 L90 24 L90 30 L130 30 L130 18 L138 18 L138 30 L180 30 L180 26 L240 26 L240 16 L248 16 L248 26 L300 26 L300 30 L340 30 L340 20 L348 20 L348 30 L400 30 L400 40 Z" fill="#0f172a" />
                </svg>
                <div className="relative flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-widest opacity-80">{vi ? 'Chặng' : 'Stage'} {i}</p>
                    <h2 className="font-display text-2xl font-semibold">{vi ? stage.vi : stage.en}</h2>
                    <p className="mt-1 max-w-xl text-sm opacity-90">{vi ? stage.descVi : stage.descEn}</p>
                  </div>
                  <div className="text-right">
                    <p className="inline-flex items-center gap-1 font-mono text-sm font-semibold"><Trophy className="h-4 w-4 text-amber-300" aria-hidden="true" />{got}/{lessons.length * 3}</p>
                    <div className="mt-2 h-2 w-36 overflow-hidden rounded-full bg-white/30"><div className="h-full bg-white" style={{ width: `${pct}%` }} /></div>
                  </div>
                </div>
              </div>
              <div className="pt-10">
                <StagePath stageIndex={i} lessons={lessons} trophies={trophies} vi={vi} color={color} onOpen={(l) => onOpen(l.subject, l.id)} onLocked={(_l, prev) => toast.push(vi ? `Bài này đang khoá. Học xong bài “${prev.title.vi}” và đạt từ 80% trắc nghiệm để mở. Bạn vẫn làm bài tập trong mục Bài giảng được.` : `Locked. Finish “${prev.title.en}” and score 80%+ on its quiz to unlock.`, 'info')} />
              </div>
            </section>
          );
        })}
        <p className={`mt-2 text-center text-sm ${st.text}`}>{vi ? 'Mỗi bài có 3 cúp: học xong bài, trắc nghiệm đạt từ 80%, làm từ 5 bài tập trở lên.' : 'Each lesson has 3 trophies: study it, score 80% on the quiz, solve 5 exercises.'}</p>
      </main>
    </div>
  );
};

export const SubjectsView: React.FC<{ sub: string | null; onNavigate: (sub: string | null) => void; onOpenLecture: (s: LectureSubject, id: string) => void }> = ({ sub, onNavigate, onOpenLecture }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const trophies = useTrophies();
  const journey = sub ? JOURNEYS.find((j) => j.subject === sub.split('/')[0]) : undefined;
  if (!journey) return <SubjectPicker vi={vi} trophies={trophies} onPick={(s) => onNavigate(s)} />;
  return <JourneyView journey={journey} vi={vi} trophies={trophies} onBack={() => onNavigate(null)} onSwitch={(s) => onNavigate(s)} onOpen={onOpenLecture} />;
};

export default SubjectsView;
