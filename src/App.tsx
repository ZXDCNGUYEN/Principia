/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './auth/AuthContext';
import { friendlyName } from './auth/api';
import { AuthModal } from './components/AuthModal';
import { CompilerView, type CompilerSeedRequest } from './components/CompilerView';
import { HomeView } from './components/HomeView';
import { LibraryView, type LibraryTab } from './components/LibraryView';
import { MathGraphView } from './components/MathGraphView';
import { AiChatView } from './components/chat/AiChatView';
import type { ChatInput } from './components/chat/types';
import { fitFiles, messageImages, sessionFiles, sessionImages, type ChatFile } from './utils/chatWorkspace';
import { ProgressView } from './components/ProgressView';
import { SessionHistoryView } from './components/SessionHistoryView';
import { SettingsView, type SettingsSection } from './components/SettingsView';
import { useToast } from './components/Toasts';
import { SiteFooter } from './components/SiteFooter';
import { TopNav, type ActiveView } from './components/TopNav';
import type { LectureSubject } from './data/lectures/types';
import { syncLecturesWithServer } from './data/lectures/progress';

const CodePracticeView = lazy(() => import('./components/CodePracticeView').then((m) => ({ default: m.CodePracticeView })));
const GeometryView = lazy(() => import('./components/GeometryView').then((m) => ({ default: m.GeometryView })));
const NumericSolverView = lazy(() => import('./components/NumericSolverView'));
const LatexSolverView = lazy(() => import('./components/LatexSolverView'));
const LectureView = lazy(() => import('./components/LectureView'));
const AdminView = lazy(() => import('./components/AdminView'));
const RoadmapView = lazy(() => import('./components/RoadmapView'));
const LeaderboardView = lazy(() => import('./components/CommunityViews').then((m) => ({ default: m.LeaderboardView })));
const SubmissionsView = lazy(() => import('./components/CommunityViews').then((m) => ({ default: m.SubmissionsView })));
const ProfileView = lazy(() => import('./components/CommunityViews').then((m) => ({ default: m.ProfileView })));
const CommandPalette = lazy(() => import('./components/CommandPalette'));
const FeedbackDialog = lazy(() => import('./components/FeedbackDialog'));
const CurriculumView = lazy(() => import('./components/CurriculumView'));
const ExercisesView = lazy(() => import('./components/ExercisesView').then((m) => ({ default: m.ExercisesView })));
const TestGenView = lazy(() => import('./components/TestGenView'));
const ChatWidget = lazy(() => import('./components/ChatWidget'));
const InstallBanner = lazy(() => import('./components/InstallBanner'));
const FlashcardsView = lazy(() => import('./components/FlashcardsView'));
const SimulationsView = lazy(() => import('./components/SimulationsView'));
const MastersView = lazy(() => import('./components/MastersView'));
const ForumView = lazy(() => import('./components/ForumView'));
const ContestsView = lazy(() => import('./components/ContestsView'));
import { SideNav } from './components/SideNav';
import { useNavLayout } from './layout/navLayout';
const DashboardView = lazy(() => import('./components/DashboardView'));
const SubjectsView = lazy(() => import('./components/SubjectsView'));
const ExamsView = lazy(() => import('./components/ExamsView'));
const StudyRoomsView = lazy(() => import('./components/StudyRoomsView'));
const GapsView = lazy(() => import('./components/GapsView'));
const MistakesView = lazy(() => import('./components/MistakesView'));
const PlanView = lazy(() => import('./components/PlanView'));
const DuelView = lazy(() => import('./components/DuelView'));
const SharedChatView = lazy(() => import('./components/SharedChatView'));
const ClassesView = lazy(() => import('./components/ClassesView'));
const GuideView = lazy(() => import('./components/GuideView'));
const GuidedTour = lazy(() => import('./components/GuidedTour'));
const WelcomeCard = lazy(() => import('./components/GuideView').then((m) => ({ default: m.WelcomeCard })));

import type { ExercisePreset } from './components/ExercisesView';
import { CUR_SUBJECT_LABEL, type CurSubject } from './data/curriculum';

const CUR_TUTOR_SUBJECT: Record<CurSubject, Subject> = { math: 'calculus', cs: 'it', science: 'physics', physics: 'physics', chemistry: 'chemistry' };
const LECTURE_VIEW: Record<LectureSubject, ActiveView> = { cs: 'lectures-cs', math: 'lectures-math', physics: 'lectures-physics', chemistry: 'lectures-chem', ai: 'lectures-ai' };
const LECTURE_SUBJECT: Partial<Record<ActiveView, LectureSubject>> = { 'lectures-cs': 'cs', 'lectures-math': 'math', 'lectures-physics': 'physics', 'lectures-chem': 'chemistry', 'lectures-ai': 'ai' };
const SUB_ROUTE_VIEWS: ActiveView[] = ['practice', 'lectures-cs', 'lectures-math', 'lectures-physics', 'lectures-chem', 'lectures-ai', 'submissions', 'profile', 'forum', 'contests', 'classes', 'exams', 'rooms', 'subjects', 'studio', 'gaps', 'duel', 'share'];
import type { PageKey } from './navigation';
import type { StemSampleProblem } from './data/stemSamples';
import { useI18n, type TKey } from './i18n/core';
import { useStudyData } from './progress/useStudyData';
import { recordAiCall } from './utils/aiUsage';
import { LANGUAGE_SPECS } from './utils/compilerTypes';
import { computeBadges, summarizeProgress, updateProgressRecord } from './utils/progress';
import {
  applyChatUpdate,
  upsertSessionInHistory,
  type ActionIntent,
  type ChatMode,
  type DialogueMessage,
  type DifficultyLevel,
  type GeneratedProblemPayload,
  type HintStyle,
  type ProblemSession,
  type ReasoningMode,
  type ResponseLanguage,
  type Subject,
  type TutorStructuredPayload,
} from './utils/socraticEngine';

const GUEST_ACTIVE_KEY = 'principia_socratic_active_id_v1';
const GUEST_GOAL_KEY = 'principia_daily_goal_v1';
const STOPPED = 'stopped-by-student';
const CHAT_MODE_KEY = 'principia_chat_mode_v1';
const activeKeyFor = (owner: string) => (owner === 'guest' ? GUEST_ACTIVE_KEY : `principia_u_${owner}_active_v1`);

const VIEWS: ActiveView[] = [
  'home', 'studio', 'practice', 'library', 'graph', 'compiler', 'geometry', 'numeric', 'latex',
  'lectures-cs', 'lectures-math', 'lectures-physics', 'history', 'progress', 'settings', 'admin',
  'roadmap', 'leaderboard', 'submissions', 'profile', 'lectures-chem', 'curriculum', 'exercises', 'testgen', 'guide',
  'flashcards', 'lectures-ai', 'forum', 'contests', 'classes', 'simulations', 'exams', 'rooms', 'dashboard', 'subjects', 'masters',
  'gaps', 'mistakes', 'plan', 'duel', 'share',
];
const SETTINGS_SECTIONS: SettingsSection[] = ['basic', 'account', 'learning', 'data'];

function readHash(): { view: ActiveView; section: SettingsSection; libraryTab: LibraryTab; sub?: string } {
  const [view, section] = window.location.hash.replace(/^#\/?/, '').split('/');
  return {
    sub: section ? decodeURIComponent(section) : undefined,
    view: VIEWS.includes(view as ActiveView) ? (view as ActiveView) : 'home',
    section: SETTINGS_SECTIONS.includes(section as SettingsSection) ? (section as SettingsSection) : 'basic',
    libraryTab: section === 'formulas' ? 'formulas' : 'samples',
  };
}

class TutorRequestError extends Error {
  constructor(message: string, public readonly code?: string) {
    super(message);
  }
}

/** Reads a streamed chat reply: words as they are written, then the complete result. */
async function readChatReply(response: Response, onDelta: (text: string) => void): Promise<TutorStructuredPayload> {
  type Line = { delta?: string; data?: TutorStructuredPayload; error?: string; code?: string };
  let result: TutorStructuredPayload | undefined;
  const take = (line: Line) => {
    if (line.error) throw new TutorRequestError(line.error, line.code);
    if (line.delta) onDelta(line.delta);
    if (line.data) result = line.data;
  };
  if (!response.ok || !response.body || !response.headers.get('Content-Type')?.includes('ndjson')) {
    const json = (await response.json().catch(() => ({}))) as Line;
    take(response.ok ? json : { error: json.error || `Tutor request failed (${response.status}).`, code: json.code });
  } else {
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let rest = '';
    for (;;) {
      const { done, value } = await reader.read();
      const lines = (rest + (value ?? '')).split('\n');
      rest = done ? '' : lines.pop()!;
      for (const line of lines) if (line.trim()) take(JSON.parse(line) as Line);
      if (done) break;
    }
  }
  if (!result) throw new TutorRequestError('The reply was cut off.', 'network');
  return result;
}

/** First words of a question as a chat title, cut between words. */
function shortTitle(text: string): string {
  const line = text.replace(/\s+/g, ' ').trim();
  return line.length <= 60 ? line : `${line.slice(0, 60).replace(/\s+\S*$/, '')}…`;
}

export default function App() {
  const auth = useAuth();
  const { t, lang, setLang } = useI18n();
  const toast = useToast();

  const initialRoute = useMemo(readHash, []);
  const [activeView, setActiveView] = useState<ActiveView>(initialRoute.view);
  const [settingsSection, setSettingsSection] = useState<SettingsSection>(initialRoute.section);
  const [subject, setSubject] = useState<Subject>('calculus');
  const [exercisePreset, setExercisePreset] = useState<ExercisePreset | undefined>(undefined);
  const [hintStyle, setHintStyle] = useState<HintStyle>('socratic');
  const [reasoningMode, setReasoningMode] = useState<ReasoningMode>('standard');
  const [graphSeedExpression, setGraphSeedExpression] = useState<string>('x^3 - 3x');
  const [libraryTab, setLibraryTab] = useState<LibraryTab>(initialRoute.libraryTab);
  const [subRoute, setSubRoute] = useState<string | undefined>(
    SUB_ROUTE_VIEWS.includes(initialRoute.view) ? initialRoute.sub : undefined
  );
  const [siteStatus, setSiteStatus] = useState<{ maintenance: boolean; notice: string; noticeLevel: 'info' | 'warn' } | null>(null);
  const [noticeDismissed, setNoticeDismissed] = useState('');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const [compilerSeed, setCompilerSeed] = useState<CompilerSeedRequest | null>(null);
  const [activeSession, setActiveSession] = useState<ProblemSession | null>(null);
  /** Chat waiting for a reply. Only one question is answered at a time. */
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const isLoading = replyingId !== null;
  const [chatMode, setChatMode] = useState<ChatMode>(() => (localStorage.getItem(CHAT_MODE_KEY) === 'answer' ? 'answer' : 'guide'));
  const [isGeneratingProblem, setIsGeneratingProblem] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [guestGoal, setGuestGoal] = useState<number>(() => {
    const saved = Number(localStorage.getItem(GUEST_GOAL_KEY));
    return Number.isFinite(saved) && saved > 0 ? saved : 10;
  });
  const requestRef = useRef<AbortController | null>(null);
  const activeIdRef = useRef<string | null>(null);
  activeIdRef.current = activeSession?.id ?? null;
  /** The reply being written, shown word by word. */
  const [partialReply, setPartialReply] = useState('');

  const study = useStudyData({
    status: auth.status,
    user: auth.user,
    lastEvent: auth.lastEvent,
    authRequest: auth.authRequest,
    onImportedGuest: (n) => toast.push(t('auth.importedGuest', { n }), 'success'),
  });
  const { history, setHistory, setProgress, historyLimit } = study;
  const latestRef = useRef({ history, activeSession });
  latestRef.current = { history, activeSession };

  const responseLanguage: ResponseLanguage =
    auth.user && auth.user.preferences.aiLanguage !== 'auto' ? auth.user.preferences.aiLanguage : lang;
  const dailyGoal = auth.user ? auth.user.preferences.dailyGoal : guestGoal;
  const summary = useMemo(() => summarizeProgress(study.progress), [study.progress]);

  /* ----------------------------- routing ----------------------------- */

  // Page views for the admin dashboard.
  const trackedPage = activeView === 'library' ? `library/${libraryTab}` : subRoute && activeView !== 'studio' && activeView !== 'share' ? `${activeView}/${subRoute}` : activeView;
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}) },
        body: JSON.stringify({ page: trackedPage }),
      }).catch(() => undefined);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [trackedPage, auth.token]);

  // Site-wide notice and maintenance flag set by admins.
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch('/api/site/status')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => alive && d && setSiteStatus(d))
        .catch(() => undefined);
    void load();
    const id = window.setInterval(load, 60_000);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, []);

  const navigate = useCallback((view: ActiveView, sub?: string) => {
    setActiveView(view);
    setSubRoute(sub);
    window.scrollTo({ top: 0 });
  }, []);

  const activePage: PageKey = activeView === 'library' ? libraryTab : activeView === 'share' ? 'home' : activeView;
  const navLayout = useNavLayout();

  const openPage = useCallback(
    (page: PageKey) => {
      if (page === 'samples' || page === 'formulas') {
        setLibraryTab(page);
        navigate('library');
      } else {
        navigate(page);
      }
    },
    [navigate]
  );

  useEffect(() => {
    const hash =
      activeView === 'settings'
        ? `#settings/${settingsSection}`
        : activeView === 'library'
          ? `#library/${libraryTab}`
          : activeView === 'home'
            ? ''
            : SUB_ROUTE_VIEWS.includes(activeView) && subRoute
              ? `#${activeView}/${encodeURIComponent(subRoute)}`
              : `#${activeView}`;
    if (window.location.hash !== hash) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`);
    }
  }, [activeView, settingsSection, libraryTab, subRoute]);

  useEffect(() => {
    const onHash = () => {
      const route = readHash();
      setActiveView(route.view);
      setSettingsSection(route.section);
      setSubRoute(SUB_ROUTE_VIEWS.includes(route.view) ? route.sub : undefined);
      if (route.view === 'library') setLibraryTab(route.libraryTab);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  /* --------------------- account-driven preferences --------------------- */

  // Merge lectures studied on this device with the account (both ways).
  useEffect(() => {
    if (auth.user) void syncLecturesWithServer().catch(() => undefined);
  }, [auth.user?.id]);

  // Apply the account's saved interface language when someone signs in.
  useEffect(() => {
    const preferred = auth.user?.preferences.language;
    if (preferred && preferred !== lang) setLang(preferred);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.user?.id]);

  const prefSubject = auth.user?.preferences.defaultSubject;
  const prefHint = auth.user?.preferences.hintStyle;
  const prefDepth = auth.user?.preferences.reasoningMode;
  useEffect(() => {
    if (prefSubject) setSubject(prefSubject);
    if (prefHint) setHintStyle(prefHint);
    if (prefDepth) setReasoningMode(prefDepth);
  }, [prefSubject, prefHint, prefDepth]);

  useEffect(() => {
    if (!auth.lastEvent) return;
    if (auth.lastEvent.type === 'logout') {
      toast.push(t('auth.loggedOut'), 'info');
      if (activeView === 'settings' || activeView === 'progress') navigate('home');
    }
    if (auth.lastEvent.type === 'deleted') navigate('home');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.lastEvent]);

  /* ---------------- active session per owner (guest / user) -------------- */

  useEffect(() => {
    // A reply on its way belongs to the previous account.
    requestRef.current?.abort();
    requestRef.current = null;
    setReplyingId(null);
    setPartialReply('');
    if (!study.owner) {
      setActiveSession(null);
      return;
    }
    const savedId = localStorage.getItem(activeKeyFor(study.owner));
    setActiveSession(savedId ? history.find((s) => s.id === savedId) ?? null : null);
    setErrorMessage(null);
    // Only when the data owner changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [study.owner]);

  useEffect(() => {
    if (!study.owner) return;
    try {
      if (activeSession) localStorage.setItem(activeKeyFor(study.owner), activeSession.id);
      else localStorage.removeItem(activeKeyFor(study.owner));
    } catch {
      // ignore
    }
  }, [activeSession, study.owner]);

  /* ---------------------- milestone toasts (points, badges) ---------------------- */

  const milestoneRef = useRef<{ owner: string | null; points: number; solved: number; today: number; badges: Set<string> } | null>(null);
  useEffect(() => {
    if (!study.isReady) return;
    const s = summarizeProgress(study.progress);
    const earned = new Set<string>(computeBadges(study.progress).filter((b) => b.earned).map((b) => b.id));
    const prev = milestoneRef.current;
    milestoneRef.current = { owner: study.owner, points: s.points, solved: s.solved, today: s.todaySteps, badges: earned };
    if (!prev || prev.owner !== study.owner) return;
    const gained = s.points - prev.points;
    if (s.solved > prev.solved) toast.push(t('toast.solved', { pts: gained }), 'points');
    else if (gained > 0) toast.push(t('toast.step', { pts: gained }), 'points');
    if (prev.today < dailyGoal && s.todaySteps >= dailyGoal) toast.push(t('toast.goal'), 'goal');
    for (const id of earned) {
      if (!prev.badges.has(id)) toast.push(t('toast.badge', { name: t(`badges.${id}` as TKey) }), 'badge');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [study.progress, study.isReady, study.owner]);

  /* ------------------------------ tutor flow ------------------------------ */

  const translateError = (err: unknown, fallback: TKey): string => {
    if (err instanceof TutorRequestError && err.code) {
      const key = `errors.${err.code}` as TKey;
      const translated = t(key);
      if (translated !== key) return translated;
    }
    if (err instanceof TypeError) return t('errors.network');
    return err instanceof Error && err.message ? err.message : t(fallback);
  };

  const persistSession = (session: ProblemSession) => {
    // The reader may have opened another chat while this one was being answered.
    setActiveSession((cur) => (cur?.id === session.id ? session : cur));
    if (session.temporary) return;
    setHistory((prev) => upsertSessionInHistory(prev, session, historyLimit));
    setProgress((prev) => ({ ...prev, [session.id]: updateProgressRecord(prev[session.id], session) }));
  };

  /** Asks the AI to answer the last student message of a chat. A chat with no messages yet asks its first question. */
  const requestReply = async (session: ProblemSession, intent: ActionIntent, opts: { mode?: ChatMode; depth?: ReasoningMode } = {}) => {
    const mode = opts.mode ?? chatMode;
    const depth = opts.depth ?? reasoningMode;
    const lastStudent = [...session.messages].reverse().find((m) => m.role === 'student');
    const project = study.workspace.projects.find((x) => x.id === session.projectId);
    const controller = new AbortController();
    requestRef.current = controller;
    setReplyingId(session.id);
    setErrorMessage(null);
    setPartialReply('');
    let partial = '';
    /** What the student changed in this chat (name, folder, notes) while the reply was on its way. */
    const latest = (): Partial<ProblemSession> => {
      const { history: h, activeSession: a } = latestRef.current;
      const cur = a?.id === session.id ? a : h.find((x) => x.id === session.id);
      if (!cur) return {};
      return { scratchpad: cur.scratchpad, pinned: cur.pinned, projectId: cur.projectId, ...(cur.renamed ? { title: cur.title, renamed: true } : {}) };
    };
    try {
      recordAiCall('step');
      const response = await fetch('/api/tutor/step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          chatMode: mode,
          stream: true,
          subject: session.subject,
          problemText: session.problemText,
          images: sessionImages(session).slice(-6),
          files: fitFiles([...(project?.files ?? []), ...sessionFiles(session)]).map((f) => ({ name: f.name, text: f.text })),
          about: study.workspace.about,
          projectInstructions: project?.instructions,
          hintStyle,
          reasoningMode: depth,
          actionIntent: intent,
          studentMessage: lastStudent?.content,
          currentStepIndex: session.activeStepIndex,
          existingSteps: session.steps,
          history: session.messages.map((m) => ({
            role: m.role,
            content: [m.content, m.guidingQuestion, m.files?.length ? `[Attached: ${m.files.map((f) => f.name).join(', ')}]` : ''].filter(Boolean).join('\n\n'),
          })),
          responseLanguage,
        }),
      });
      const result = await readChatReply(response, (delta) => {
        partial += delta;
        setPartialReply(partial);
      });
      if (controller.signal.aborted) return;

      // A reply that gives the solution away never counts as the student's own work.
      const shownBefore = !result.newProblem && session.steps.length === 0 && session.messages.some((m) => m.actionIntent === 'reveal_solution');
      const revealed = mode === 'answer' || intent === 'reveal_solution' || Boolean(result.gaveSolution) || shownBefore;
      const { steps, activeStepIndex } = revealed
        ? { steps: session.steps, activeStepIndex: session.activeStepIndex }
        : applyChatUpdate(session.steps, result);
      const solvedNow = result.isFinalSolved && !revealed;
      const now = new Date().toISOString();
      const reply: DialogueMessage = {
        id: `msg-${Date.now()}-t`,
        role: 'tutor',
        content: result.tutorMessage,
        guidingQuestion: result.guidingQuestion || undefined,
        assessment: solvedNow ? 'solved' : result.assessment === 'solved' ? 'neutral' : result.assessment,
        stepIndex: activeStepIndex,
        actionIntent: revealed ? 'reveal_solution' : intent,
        followUps: result.followUps?.length ? result.followUps : undefined,
        before: { steps: session.steps, activeStepIndex: session.activeStepIndex },
        timestamp: now,
      };
      persistSession({
        ...session,
        title: session.messages.length === 0 && !session.renamed ? result.topicTitle : session.title,
        subject: result.subject,
        reasoningMode: depth,
        steps,
        activeStepIndex,
        corePrinciple: result.corePrinciple || session.corePrinciple,
        formulaLatex: result.formulaLatex || session.formulaLatex,
        graphExpression: result.graphExpression || (result.newProblem ? undefined : session.graphExpression),
        messages: [
          ...session.messages.map((m) => (revealed && m.id === lastStudent?.id ? { ...m, actionIntent: 'reveal_solution' as const } : m)),
          reply,
        ],
        isFinalSolved: session.isFinalSolved || solvedNow,
        updatedAt: now,
        ...latest(),
      });

      // The student solved it on their own: award leaderboard points once per chat.
      if (solvedNow && !session.temporary && !session.isFinalSolved && !session.messages.some((m) => m.actionIntent === 'reveal_solution') && auth.token) {
        void fetch('/api/progress/studio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` },
          body: JSON.stringify({ sessionId: session.id, subject: result.subject }),
        })
          .then((r) => r.json())
          .then((d: { gained?: number }) => { if (d.gained) toast.push(t('toast.studioPoints', { n: d.gained }), 'points'); })
          .catch(() => undefined);
      }
    } catch (err) {
      if (controller.signal.reason === STOPPED) {
        // Keep what was already written, like other chat apps do.
        if (partial.trim()) {
          const now = new Date().toISOString();
          const cut: DialogueMessage = {
            id: `msg-${Date.now()}-t`, role: 'tutor', content: partial, actionIntent: mode === 'answer' || intent === 'reveal_solution' ? 'reveal_solution' : intent,
            before: { steps: session.steps, activeStepIndex: session.activeStepIndex }, timestamp: now,
          };
          persistSession({ ...session, messages: [...session.messages, cut], updatedAt: now, ...latest() });
        }
      } else if (!controller.signal.aborted && activeIdRef.current === session.id) {
        setErrorMessage(translateError(err, 'errors.startFailed'));
      }
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        setReplyingId(null);
        setPartialReply('');
      }
    }
  };

  const stopReply = (keepPartial = false) => {
    requestRef.current?.abort(keepPartial ? STOPPED : undefined);
    requestRef.current = null;
    setReplyingId(null);
    setPartialReply('');
  };

  /** Opens a new chat with its first question. It is saved once the AI has answered. */
  const startSessionWith = async (opts: { subj: Subject; text: string; images?: string[]; files?: ChatFile[]; depth?: ReasoningMode; projectId?: string; temporary?: boolean }) => {
    if (requestRef.current) stopReply();
    const now = new Date().toISOString();
    const session: ProblemSession = {
      id: `session-${Date.now()}`,
      title: shortTitle(opts.text),
      subject: opts.subj,
      problemText: opts.text,
      imageDataUrl: opts.images?.[0],
      moreImages: opts.images && opts.images.length > 1 ? opts.images.slice(1) : undefined,
      files: opts.files?.length ? opts.files : undefined,
      projectId: opts.projectId,
      temporary: opts.temporary || undefined,
      hintStyle,
      reasoningMode: opts.depth ?? reasoningMode,
      steps: [],
      activeStepIndex: 0,
      corePrinciple: '',
      formulaLatex: '',
      messages: [],
      scratchpad: '',
      isFinalSolved: false,
      updatedAt: now,
    };
    setActiveSession(session);
    activeIdRef.current = session.id;
    navigate('studio');
    await requestReply(session, 'start', { depth: opts.depth });
  };

  const sendChatMessage = (input: ChatInput, intent: ActionIntent = 'check_step', target: { projectId?: string; temporary?: boolean } = {}) => {
    if (requestRef.current) return;
    const open = target.projectId ? null : activeSession;
    // A first question that never got an answer is replaced by the new one.
    if (!open || open.messages.length === 0) {
      void startSessionWith({ subj: subject, projectId: open?.projectId, temporary: open?.temporary, ...input, ...target });
      return;
    }
    const now = new Date().toISOString();
    const next: ProblemSession = {
      ...open,
      messages: [
        ...open.messages,
        {
          id: `msg-${Date.now()}-s`, role: 'student', content: input.text, actionIntent: intent, stepIndex: open.activeStepIndex,
          imageDataUrl: input.images[0], moreImages: input.images.length > 1 ? input.images.slice(1) : undefined,
          files: input.files.length ? input.files : undefined, timestamp: now,
        },
      ],
      updatedAt: now,
    };
    persistSession(next);
    void requestReply(next, intent);
  };

  /** Asks again after the last student message, dropping the reply it already had. */
  const retryReply = () => {
    if (!activeSession || requestRef.current) return;
    const msgs = activeSession.messages;
    const last = msgs[msgs.length - 1];
    const next = last?.role === 'tutor' ? { ...activeSession, ...last.before, messages: msgs.slice(0, -1) } : activeSession;
    if (next !== activeSession) setActiveSession(next);
    const asked = next.messages[next.messages.length - 1];
    void requestReply(next, asked?.actionIntent ?? 'start');
  };

  const removeSession = (id: string) => {
    setHistory((prev) => prev.filter((s) => s.id !== id));
    setActiveSession((cur) => (cur?.id === id ? null : cur));
  };

  /** Changes a sent message and continues the chat from there. */
  const editMessage = (id: string, text: string) => {
    if (!activeSession || requestRef.current) return;
    const s = activeSession;
    const at = s.messages.findIndex((m) => m.id === id);
    if (at < 0) {
      // The first question: a chat with finished steps is kept and the new wording opens another one.
      void startSessionWith({
        subj: s.subject, text, images: messageImages(s), files: s.files, projectId: s.projectId, temporary: s.temporary,
      });
      if (!s.steps.some((x) => x.status === 'completed')) removeSession(s.id);
      return;
    }
    const before = s.isFinalSolved ? undefined : s.messages.slice(at).find((m) => m.before)?.before;
    const next: ProblemSession = {
      ...s,
      ...before,
      messages: [...s.messages.slice(0, at), { ...s.messages[at], content: text, actionIntent: 'check_step', timestamp: new Date().toISOString() }],
      updatedAt: new Date().toISOString(),
    };
    persistSession(next);
    void requestReply(next, 'check_step');
  };

  const updateSessionMeta = (id: string, patch: Partial<Pick<ProblemSession, 'title' | 'renamed' | 'pinned' | 'projectId'>>) => {
    setHistory((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    setActiveSession((cur) => (cur?.id === id ? { ...cur, ...patch } : cur));
  };

  const updateNotes = (text: string) => {
    if (!activeSession) return;
    persistSession({ ...activeSession, scratchpad: text });
  };

  const handleSelectSample = (sample: StemSampleProblem) => {
    void startSessionWith({ subj: sample.subject, text: sample.problemText });
  };

  const handleGeneratePracticeProblem = async (opts: {
    subject: Subject;
    difficulty: DifficultyLevel;
    topic?: string;
    basedOnProblem?: string;
    projectId?: string;
  }) => {
    setIsGeneratingProblem(true);
    setErrorMessage(null);

    try {
      recordAiCall('generate');
      const response = await fetch('/api/tutor/generate-problem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: opts.subject,
          difficulty: opts.difficulty,
          topic: opts.topic,
          basedOnProblem: opts.basedOnProblem,
          responseLanguage,
        }),
      });

      const json = (await response.json()) as { data?: GeneratedProblemPayload; error?: string; code?: string };

      if (!response.ok || !json.data) {
        throw new TutorRequestError(json.error || `Unable to generate practice problem (${response.status}).`, json.code);
      }

      const generated = json.data;
      await startSessionWith({
        subj: generated.subject,
        text: generated.problemText,
        depth: opts.difficulty === 'challenge' ? 'very_hard' : undefined,
        projectId: opts.projectId,
      });
    } catch (err) {
      setErrorMessage(translateError(err, 'errors.genFailed'));
    } finally {
      setIsGeneratingProblem(false);
    }
  };

  const [chatFocusSignal, setChatFocusSignal] = useState(0);

  const askTutorWith = (subj: Subject, prompt: string) => void startSessionWith({ subj, text: prompt });
  const LECTURE_TUTOR_SUBJECT: Record<LectureSubject, Subject> = { cs: 'it', math: 'calculus', physics: 'physics', chemistry: 'chemistry', ai: 'it' };
  const lectureSubject = LECTURE_SUBJECT[activeView];

  const handleNewProblem = () => {
    setActiveSession(null);
    setErrorMessage(null);
    navigate('studio');
    setChatFocusSignal((n) => n + 1);
  };

  const handleDeleteSession = (id: string) => {
    if (replyingId === id) stopReply();
    removeSession(id);
  };

  const resumeSession = (s: ProblemSession) => {
    setActiveSession(s);
    setErrorMessage(null);
    navigate('studio');
  };

  const changeDailyGoal = (goal: number) => {
    if (auth.user) {
      void auth.updateProfile({ preferences: { dailyGoal: goal } }).catch(() => undefined);
    } else {
      setGuestGoal(goal);
      try {
        localStorage.setItem(GUEST_GOAL_KEY, String(goal));
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopNav
        activePage={activePage}
        onOpenPage={openPage}
        onNewProblem={handleNewProblem}
        streak={summary.streak}
        points={summary.points}
        syncState={study.syncState}
        onOpenSearch={() => setPaletteOpen(true)}
      />

      {siteStatus && (siteStatus.maintenance || (siteStatus.notice && noticeDismissed !== siteStatus.notice)) && (
        <div role="status" className={`border-b px-4 py-2 text-center text-sm ${siteStatus.maintenance || siteStatus.noticeLevel === 'warn' ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-blue-200 bg-blue-50 text-blue-900'}`}>
          {siteStatus.maintenance && <strong className="mr-2">{t('auth.err_maintenance')}</strong>}
          {siteStatus.notice}
          {siteStatus.notice && !siteStatus.maintenance && (
            <button type="button" onClick={() => setNoticeDismissed(siteStatus.notice)} className="ml-3 font-semibold opacity-70 hover:opacity-100" aria-label="×">×</button>
          )}
        </div>
      )}

      <div className="flex flex-1">
      {navLayout !== 'top' && <SideNav activePage={activePage} onOpenPage={openPage} onNewProblem={activeView === 'studio' ? undefined : handleNewProblem} onSearch={() => setPaletteOpen(true)} compact={activeView === 'studio'} />}
      <div className="flex min-w-0 flex-1 flex-col">
      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            onOpenPage={openPage}
            onAskAi={(text) => void startSessionWith({ subj: subject, text })}
            onSelectSample={handleSelectSample}
            onResumeSession={resumeSession}
            recentSessions={history}
            streak={summary.streak}
            todaySteps={summary.todaySteps}
            dailyGoal={dailyGoal}
            onOpenPractice={(id) => navigate('practice', id)}
            onOpenLecture={(subj, id) => navigate(LECTURE_VIEW[subj], id)}
            onOpenQuizContest={(id) => navigate('exams', id ? `contests/${id}` : 'contests')}
          />
        )}

        {activeView === 'studio' && (
          <AiChatView
            session={activeSession}
            sessions={history}
            isReplying={replyingId !== null && replyingId === activeSession?.id}
            isBusy={isLoading || isGeneratingProblem}
            errorMessage={errorMessage}
            mode={chatMode}
            onModeChange={(m) => {
              setChatMode(m);
              try {
                localStorage.setItem(CHAT_MODE_KEY, m);
              } catch {
                // ignore
              }
            }}
            reasoningMode={reasoningMode}
            onReasoningModeChange={setReasoningMode}
            greetingName={auth.user ? friendlyName(auth.user) : undefined}
            focusSignal={chatFocusSignal}
            partialReply={partialReply}
            page={subRoute}
            onOpenPage={(page) => navigate('studio', page)}
            workspace={study.workspace}
            onWorkspaceChange={study.setWorkspace}
            signedIn={auth.status === 'authed'}
            onSend={sendChatMessage}
            onEdit={editMessage}
            onChangeSession={updateSessionMeta}
            isGenerating={isGeneratingProblem}
            onSimilar={() => {
              if (!activeSession) return;
              void handleGeneratePracticeProblem({
                subject: activeSession.subject,
                difficulty: activeSession.reasoningMode === 'very_hard' ? 'challenge' : 'standard',
                basedOnProblem: activeSession.problemText || activeSession.title,
                projectId: activeSession.projectId,
              });
            }}
            onStop={() => stopReply(true)}
            onRetry={retryReply}
            onNewChat={handleNewProblem}
            onOpenSession={resumeSession}
            onDeleteSession={handleDeleteSession}
            onUpdateNotes={updateNotes}
            onOpenCards={() => navigate('flashcards')}
            onOpenGraph={(expr) => {
              setGraphSeedExpression(expr);
              navigate('graph');
            }}
            onOpenInCompiler={(code, codeLang) => {
              setCompilerSeed({ id: Date.now(), language: codeLang, code });
              navigate('compiler');
            }}
          />
        )}

        {activeView === 'library' && (
          <LibraryView
            activeTab={libraryTab}
            onTabChange={setLibraryTab}
            onSelectSample={handleSelectSample}
            onGeneratePractice={(opts) => void handleGeneratePracticeProblem({ ...opts })}
            onPracticeFormula={(subj, formulaName) =>
              void handleGeneratePracticeProblem({ subject: subj, difficulty: 'standard', topic: formulaName })
            }
            isLoading={isLoading}
            isGeneratingProblem={isGeneratingProblem}
            errorMessage={errorMessage}
          />
        )}

        {activeView === 'compiler' && (
          <CompilerView
            seedRequest={compilerSeed}
            onAskTutorAboutCode={({ language: codeLang, code, stdin, diagnostics }) => {
              const label = LANGUAGE_SPECS[codeLang].label;
              const promptLines = [t('compiler.tutorPrompt', { lang: label }), `\`\`\`${codeLang}\n${code.trim()}\n\`\`\``];
              if (stdin.trim()) {
                promptLines.push(`${t('compiler.stdinBlock')}\n\`\`\`\n${stdin.trim()}\n\`\`\``);
              }
              if (diagnostics.trim()) {
                promptLines.push(`${t('compiler.diagBlock')}\n\`\`\`\n${diagnostics.trim()}\n\`\`\``);
              }
              const prompt = promptLines.join('\n\n');
              void startSessionWith({ subj: 'it', text: prompt });
            }}
          />
        )}

        {activeView === 'graph' && (
          <MathGraphView
            key={graphSeedExpression}
            initialExpression={graphSeedExpression}
            onStartTutorFromGraph={(subj, text) => {
              void startSessionWith({ subj, text });
            }}
          />
        )}

        <Suspense fallback={<div className="mx-auto max-w-5xl px-6 py-16 text-center text-sm text-slate-500">…</div>}>
          {activeView === 'practice' && (
            <CodePracticeView
              initialProblemId={subRoute}
              onOpenLecture={(id) => void import('./data/lectures').then((m) => navigate(LECTURE_VIEW[m.findLecture(id)?.subject ?? 'cs'], id))}
              onAskTutor={(prompt) => askTutorWith('it', prompt)}
              onOpenSubmissions={(id) => navigate('submissions', id)}
              onOpenLeaderboard={() => navigate('leaderboard')}
            />
          )}
          {activeView === 'roadmap' && (
            <RoadmapView
              onOpenLecture={(subj, id) => navigate(LECTURE_VIEW[subj], id)}
              onOpenPractice={(id) => navigate('practice', id)}
              onOpenCurriculum={(grade, subj) => {
                localStorage.setItem('principia_cur_grade_v1', String(grade));
                localStorage.setItem('principia_cur_subject_v1', subj);
                navigate('curriculum');
              }}
              onOpenExercises={(subj, track) => {
                setExercisePreset({ subject: subj, track, nonce: Date.now() });
                navigate('exercises');
              }}
            />
          )}
          {activeView === 'leaderboard' && (
            <LeaderboardView onOpenProfile={(u) => navigate('profile', u)} onOpenPractice={() => navigate('practice')} />
          )}
          {activeView === 'submissions' && (
            <SubmissionsView initialProblem={subRoute} onOpenProfile={(u) => navigate('profile', u)} onOpenProblem={(id) => navigate('practice', id)} />
          )}
          {activeView === 'profile' && (
            <ProfileView
              username={subRoute}
              onOpenProblem={(id) => navigate('practice', id)}
              onOpenLeaderboard={() => navigate('leaderboard')}
              onOpenProfile={(u) => navigate('profile', u)}
            />
          )}
          {activeView === 'geometry' && <GeometryView />}
          {activeView === 'numeric' && <NumericSolverView />}
          {activeView === 'latex' && <LatexSolverView onAskTutor={(prompt) => askTutorWith('calculus', prompt)} />}
          {activeView === 'admin' && <AdminView />}
          {activeView === 'curriculum' && (
            <CurriculumView
              onAskTutor={(subj, prompt) => askTutorWith(CUR_TUTOR_SUBJECT[subj], prompt)}
              onPractice={(subj, grade, topic) => {
                setExercisePreset({ subject: subj === 'chemistry' ? 'chemistry' : subj === 'math' ? 'math' : 'physics', grade, topic, nonce: Date.now() });
                navigate('exercises');
              }}
              onOpenCodePractice={() => navigate('practice')}
            />
          )}
          {activeView === 'exercises' && <ExercisesView preset={exercisePreset} />}
          {activeView === 'testgen' && <TestGenView />}
          {activeView === 'flashcards' && <FlashcardsView />}
          {activeView === 'simulations' && <SimulationsView onOpenLecture={(subj, id) => navigate(LECTURE_VIEW[subj], id)} />}
          {activeView === 'masters' && <MastersView onOpenProfile={(u) => navigate('profile', u)} onOpenContests={() => navigate('exams', 'contests')} />}
          {activeView === 'forum' && <ForumView postId={subRoute} onOpen={(id) => navigate('forum', id)} onOpenProfile={(u) => navigate('profile', u)} />}
          {activeView === 'subjects' && <SubjectsView sub={subRoute ?? null} onNavigate={(s) => navigate('subjects', s ?? undefined)} onOpenLecture={(subj, id) => navigate(LECTURE_VIEW[subj], id)} />}
          {activeView === 'dashboard' && (
            <DashboardView
              onOpenPage={openPage}
              onOpenPractice={(id) => navigate('practice', id)}
              onOpenLecture={(subject, id) => navigate(LECTURE_VIEW[subject], id)}
              onOpenContest={(kind, id) => (kind === 'quiz' ? navigate('exams', `contests/${id}`) : navigate('contests', id))}
              onNewProblem={handleNewProblem}
            />
          )}
          {activeView === 'exams' && <ExamsView sub={subRoute ?? null} onNavigate={(sub) => navigate('exams', sub ?? undefined)} onOpenPractice={() => navigate('practice')} onOpenProfile={(u) => navigate('profile', u)} onOpenContest={(id) => navigate('contests', id)} onOpenPaper={(subj, paper) => { setExercisePreset({ subject: subj === 'cs' ? 'math' : subj, track: 'chuyen', paper, nonce: Date.now() }); navigate('exercises'); }} />}
          {activeView === 'rooms' && <StudyRoomsView roomId={subRoute ?? null} onOpen={(id) => navigate('rooms', id ?? undefined)} onOpenProblem={(id) => navigate('practice', id)} />}
          {activeView === 'contests' && <ContestsView contestId={subRoute} onOpen={(id) => navigate('contests', id)} onOpenProblem={(id) => navigate('practice', id)} onOpenProfile={(u) => navigate('profile', u)} onOpenQuiz={(id) => navigate('exams', `contests/${id}`)} />}
          {activeView === 'gaps' && <GapsView sub={subRoute} onOpen={(sub) => navigate('gaps', sub)} onAskTutor={(prompt) => askTutorWith('calculus', prompt)} />}
          {activeView === 'mistakes' && <MistakesView onOpenProblem={(id) => navigate('practice', id)} onOpenExams={() => navigate('exams', 'mock')} onAskTutor={(prompt) => askTutorWith('calculus', prompt)} />}
          {activeView === 'plan' && (
            <PlanView
              onGo={(task, grade) => {
                if (task.refs?.[0]?.startsWith('gap:')) navigate('gaps');
                else if (task.kind === 'review') navigate('mistakes');
                else if (task.kind === 'mock') navigate('exams', 'mock');
                else if (task.kind === 'learn') askTutorWith(CUR_TUTOR_SUBJECT[task.subject ?? 'math'], `Dạy mình phần "${task.title}" (${CUR_SUBJECT_LABEL[task.subject ?? 'math'].vi} lớp ${grade}) trong khoảng ${task.minutes} phút: ý chính, ví dụ mẫu, rồi vài câu cho mình tự làm.`);
                else if (task.subject === 'cs') navigate('practice');
                else {
                  setExercisePreset({ subject: task.subject ?? 'math', grade, topic: task.title, nonce: Date.now() });
                  navigate('exercises');
                }
              }}
            />
          )}
          {activeView === 'duel' && <DuelView duelId={subRoute} onOpen={(id) => navigate('duel', id)} onOpenCodeDuels={() => navigate('contests')} />}
          {activeView === 'share' && <SharedChatView shareId={subRoute} onTry={() => navigate('studio')} />}
          {activeView === 'classes' && <ClassesView classId={subRoute} onOpen={(id) => navigate('classes', id)} onGo={(v, sub) => navigate(v as ActiveView, sub)} onOpenProfile={(u) => navigate('profile', u)} />}
          {activeView === 'guide' && <GuideView onOpenPage={openPage} onStartTour={() => setTourOpen(true)} />}
          {lectureSubject && (
            <LectureView
              subject={lectureSubject}
              lectureId={subRoute}
              onOpenLecture={(subj, id) => navigate(LECTURE_VIEW[subj], id)}
              onOpenPractice={(id) => navigate('practice', id)}
              onAskTutor={(subj, prompt) => askTutorWith(LECTURE_TUTOR_SUBJECT[subj], prompt)}
            />
          )}
        </Suspense>

        {activeView === 'history' && (
          <SessionHistoryView
            sessions={history}
            onResumeSession={resumeSession}
            onDeleteSession={handleDeleteSession}
            onGoToStudio={() => navigate('studio')}
          />
        )}

        {activeView === 'progress' && (
          <ProgressView
            progress={study.progress}
            history={history}
            dailyGoal={dailyGoal}
            onChangeDailyGoal={changeDailyGoal}
            onResumeSession={resumeSession}
            onPracticeSkill={(subj, topic) =>
              void handleGeneratePracticeProblem({ subject: subj, difficulty: 'standard', topic })
            }
            onGoToStudio={handleNewProblem}
            isBusy={isLoading || isGeneratingProblem}
          />
        )}

        {activeView === 'settings' && (
          <SettingsView
            section={settingsSection}
            onSectionChange={setSettingsSection}
            history={history}
            progress={study.progress}
            onImportGuest={study.importGuestData}
            onClearHistory={() => {
              study.clearAll();
              setActiveSession(null);
            }}
          />
        )}
      </main>

      {activeView !== 'studio' && <SiteFooter onOpenPage={openPage} onFeedback={() => setFeedbackOpen(true)} onSearch={() => setPaletteOpen(true)} />}
      </div>
      </div>

      <Suspense fallback={null}>
        {paletteOpen && (
          <CommandPalette
            open={paletteOpen}
            isAdmin={!!auth.user?.isAdmin}
            onClose={() => setPaletteOpen(false)}
            onAction={(a) => {
              if (a.kind === 'page') openPage(a.page);
              else if (a.kind === 'lecture') navigate(LECTURE_VIEW[a.subject], a.id);
              else if (a.kind === 'practice') navigate('practice', a.id);
              else handleSelectSample(a.sample);
            }}
          />
        )}
        {feedbackOpen && <FeedbackDialog open={feedbackOpen} onClose={() => setFeedbackOpen(false)} page={trackedPage} />}
      </Suspense>

      <Suspense fallback={null}>
        {/* The AI chat fills the screen; floating buttons would cover its message box. */}
        {activeView !== 'studio' && <ChatWidget />}
        {activeView !== 'studio' && <InstallBanner />}
        {!localStorage.getItem('principia_welcome_seen_v1') && <WelcomeCard onOpenGuide={() => navigate('guide')} onStartTour={() => setTourOpen(true)} />}
        {tourOpen && <GuidedTour open={tourOpen} onClose={() => setTourOpen(false)} onOpenPage={openPage} />}
      </Suspense>
      <AuthModal />
    </div>
  );
}
