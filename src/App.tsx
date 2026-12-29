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
import { ProblemIntake } from './components/ProblemIntake';
import { ProgressView } from './components/ProgressView';
import { SessionHistoryView } from './components/SessionHistoryView';
import { SettingsView, type SettingsSection } from './components/SettingsView';
import { SocraticWorkbench } from './components/SocraticWorkbench';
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
const ClassesView = lazy(() => import('./components/ClassesView'));
const GuideView = lazy(() => import('./components/GuideView'));
const GuidedTour = lazy(() => import('./components/GuidedTour'));
const WelcomeCard = lazy(() => import('./components/GuideView').then((m) => ({ default: m.WelcomeCard })));

import type { ExercisePreset } from './components/ExercisesView';
import type { CurSubject } from './data/curriculum';

const CUR_TUTOR_SUBJECT: Record<CurSubject, Subject> = { math: 'calculus', cs: 'it', science: 'physics', physics: 'physics', chemistry: 'chemistry' };
const LECTURE_VIEW: Record<LectureSubject, ActiveView> = { cs: 'lectures-cs', math: 'lectures-math', physics: 'lectures-physics', chemistry: 'lectures-chem', ai: 'lectures-ai' };
const LECTURE_SUBJECT: Partial<Record<ActiveView, LectureSubject>> = { 'lectures-cs': 'cs', 'lectures-math': 'math', 'lectures-physics': 'physics', 'lectures-chem': 'chemistry', 'lectures-ai': 'ai' };
const SUB_ROUTE_VIEWS: ActiveView[] = ['practice', 'lectures-cs', 'lectures-math', 'lectures-physics', 'lectures-chem', 'lectures-ai', 'submissions', 'profile', 'forum', 'contests', 'classes', 'exams', 'rooms', 'subjects'];
import type { PageKey } from './navigation';
import type { StemSampleProblem } from './data/stemSamples';
import { useI18n, type TKey } from './i18n/core';
import { useStudyData } from './progress/useStudyData';
import { recordAiCall } from './utils/aiUsage';
import { LANGUAGE_SPECS } from './utils/compilerTypes';
import { computeBadges, summarizeProgress, updateProgressRecord } from './utils/progress';
import {
  applyTutorUpdate,
  upsertSessionInHistory,
  type ActionIntent,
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
const activeKeyFor = (owner: string) => (owner === 'guest' ? GUEST_ACTIVE_KEY : `principia_u_${owner}_active_v1`);

const VIEWS: ActiveView[] = [
  'home', 'studio', 'practice', 'library', 'graph', 'compiler', 'geometry', 'numeric', 'latex',
  'lectures-cs', 'lectures-math', 'lectures-physics', 'history', 'progress', 'settings', 'admin',
  'roadmap', 'leaderboard', 'submissions', 'profile', 'lectures-chem', 'curriculum', 'exercises', 'testgen', 'guide',
  'flashcards', 'lectures-ai', 'forum', 'contests', 'classes', 'simulations', 'exams', 'rooms', 'dashboard', 'subjects', 'masters',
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

export default function App() {
  const auth = useAuth();
  const { t, lang, setLang } = useI18n();
  const toast = useToast();

  const initialRoute = useMemo(readHash, []);
  const [activeView, setActiveView] = useState<ActiveView>(initialRoute.view);
  const [settingsSection, setSettingsSection] = useState<SettingsSection>(initialRoute.section);
  const [subject, setSubject] = useState<Subject>('calculus');
  const [exercisePreset, setExercisePreset] = useState<ExercisePreset | undefined>(undefined);
  const [problemText, setProblemText] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>(undefined);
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
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingProblem, setIsGeneratingProblem] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [guestGoal, setGuestGoal] = useState<number>(() => {
    const saved = Number(localStorage.getItem(GUEST_GOAL_KEY));
    return Number.isFinite(saved) && saved > 0 ? saved : 10;
  });
  const lastActionRef = useRef<(() => void) | null>(null);

  const study = useStudyData({
    status: auth.status,
    user: auth.user,
    lastEvent: auth.lastEvent,
    authRequest: auth.authRequest,
    onImportedGuest: (n) => toast.push(t('auth.importedGuest', { n }), 'success'),
  });
  const { history, setHistory, setProgress, historyLimit } = study;

  const responseLanguage: ResponseLanguage =
    auth.user && auth.user.preferences.aiLanguage !== 'auto' ? auth.user.preferences.aiLanguage : lang;
  const dailyGoal = auth.user ? auth.user.preferences.dailyGoal : guestGoal;
  const summary = useMemo(() => summarizeProgress(study.progress), [study.progress]);

  /* ----------------------------- routing ----------------------------- */

  // Page views for the admin dashboard.
  const trackedPage = activeView === 'library' ? `library/${libraryTab}` : subRoute ? `${activeView}/${subRoute}` : activeView;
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

  const activePage: PageKey = activeView === 'library' ? libraryTab : activeView;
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
    setActiveSession(session);
    setHistory((prev) => upsertSessionInHistory(prev, session, historyLimit));
    setProgress((prev) => ({ ...prev, [session.id]: updateProgressRecord(prev[session.id], session) }));
  };

  const callTutorEndpoint = async (payload: {
    subject: Subject;
    problemText: string;
    imageDataUrl?: string;
    studentImageDataUrl?: string;
    hintStyle: HintStyle;
    reasoningMode?: ReasoningMode;
    actionIntent: ActionIntent;
    studentMessage?: string;
    currentStepIndex?: number;
    existingSteps?: Array<{ title: string; concept: string; status: string }>;
    history?: Array<{ role: 'student' | 'tutor'; content: string }>;
  }): Promise<TutorStructuredPayload> => {
    recordAiCall('step');
    const response = await fetch('/api/tutor/step', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, responseLanguage }),
    });

    const json = (await response.json()) as {
      data?: TutorStructuredPayload;
      error?: string;
      code?: string;
    };

    if (!response.ok || !json.data) {
      throw new TutorRequestError(json.error || `Tutor request failed (${response.status}).`, json.code);
    }

    return json.data;
  };

  const startSessionWith = async (opts: { subj: Subject; text: string; img?: string; depth?: ReasoningMode }) => {
    const effectiveMode = opts.depth ?? reasoningMode;
    const run = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      setActiveView('studio');

      try {
        const result = await callTutorEndpoint({
          subject: opts.subj,
          problemText: opts.text,
          imageDataUrl: opts.img,
          hintStyle,
          reasoningMode: effectiveMode,
          actionIntent: 'start',
        });

        const { steps, activeStepIndex } = applyTutorUpdate([], result);
        const now = new Date().toISOString();
        const tutorMsg: DialogueMessage = {
          id: `msg-${Date.now()}`,
          role: 'tutor',
          content: result.tutorMessage,
          guidingQuestion: result.guidingQuestion,
          assessment: result.assessment,
          stepIndex: activeStepIndex,
          actionIntent: 'start',
          timestamp: now,
        };

        const newSession: ProblemSession = {
          id: `session-${Date.now()}`,
          title: result.topicTitle,
          subject: result.subject,
          problemText: opts.text,
          imageDataUrl: opts.img,
          hintStyle,
          reasoningMode: effectiveMode,
          graphExpression: result.graphExpression || undefined,
          steps,
          activeStepIndex,
          corePrinciple: result.corePrinciple,
          formulaLatex: result.formulaLatex,
          messages: [tutorMsg],
          scratchpad: '',
          isFinalSolved: result.isFinalSolved,
          updatedAt: now,
        };

        persistSession(newSession);
      } catch (err) {
        setErrorMessage(translateError(err, 'errors.startFailed'));
      } finally {
        setIsLoading(false);
      }
    };

    lastActionRef.current = run;
    await run();
  };

  const handleStartFromIntake = () => {
    if (!problemText.trim() && !imageDataUrl) return;
    void startSessionWith({ subj: subject, text: problemText.trim(), img: imageDataUrl });
  };

  const handleSelectSample = (sample: StemSampleProblem) => {
    setSubject(sample.subject);
    setProblemText(sample.problemText);
    setImageDataUrl(undefined);
    void startSessionWith({ subj: sample.subject, text: sample.problemText });
  };

  const handleGeneratePracticeProblem = async (opts: {
    subject: Subject;
    difficulty: DifficultyLevel;
    topic?: string;
    basedOnProblem?: string;
    autoStart?: boolean;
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
      const nextDepth: ReasoningMode = opts.difficulty === 'challenge' ? 'very_hard' : reasoningMode;
      setSubject(generated.subject);
      setProblemText(generated.problemText);
      setImageDataUrl(undefined);
      if (opts.difficulty === 'challenge') {
        setReasoningMode('very_hard');
      }

      if (opts.autoStart !== false) {
        await startSessionWith({ subj: generated.subject, text: generated.problemText, depth: nextDepth });
      } else {
        setActiveSession(null);
        setActiveView('studio');
      }
    } catch (err) {
      setErrorMessage(translateError(err, 'errors.genFailed'));
    } finally {
      setIsGeneratingProblem(false);
    }
  };

  const handleSendStudentTurn = async (intent: ActionIntent, studentMessage?: string, studentImageDataUrl?: string) => {
    if (!activeSession) return;

    const studentTurnText =
      studentMessage?.trim() ||
      (intent === 'smaller_hint'
        ? t('workbench.msgSmallerHint')
        : intent === 'ask_concept'
        ? t('workbench.msgConcept')
        : intent === 'reveal_solution'
        ? t('workbench.msgReveal')
        : '');

    const now = new Date().toISOString();
    const studentMsgObj: DialogueMessage = {
      id: `msg-${Date.now()}-s`,
      role: 'student',
      content: studentTurnText,
      actionIntent: intent,
      stepIndex: activeSession.activeStepIndex,
      imageDataUrl: studentImageDataUrl,
      timestamp: now,
    };

    const sessionWithStudent: ProblemSession = {
      ...activeSession,
      messages: [...activeSession.messages, studentMsgObj],
      updatedAt: now,
    };
    persistSession(sessionWithStudent);

    const run = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const result = await callTutorEndpoint({
          subject: sessionWithStudent.subject,
          problemText: sessionWithStudent.problemText,
          imageDataUrl: sessionWithStudent.imageDataUrl,
          studentImageDataUrl,
          hintStyle: sessionWithStudent.hintStyle,
          reasoningMode: sessionWithStudent.reasoningMode ?? reasoningMode,
          actionIntent: intent,
          studentMessage: studentTurnText,
          currentStepIndex: sessionWithStudent.activeStepIndex,
          existingSteps: sessionWithStudent.steps,
          history: sessionWithStudent.messages.map((m) => ({
            role: m.role,
            content: m.guidingQuestion ? `${m.content}\n\nQuestion: ${m.guidingQuestion}` : m.content,
          })),
        });

        const { steps, activeStepIndex } = applyTutorUpdate(sessionWithStudent.steps, result);
        const tutorMsgObj: DialogueMessage = {
          id: `msg-${Date.now()}-t`,
          role: 'tutor',
          content: result.tutorMessage,
          guidingQuestion: result.guidingQuestion,
          assessment: result.assessment,
          stepIndex: activeStepIndex,
          actionIntent: intent,
          timestamp: new Date().toISOString(),
        };

        const updatedSession: ProblemSession = {
          ...sessionWithStudent,
          steps,
          activeStepIndex,
          corePrinciple: result.corePrinciple || sessionWithStudent.corePrinciple,
          formulaLatex: result.formulaLatex || sessionWithStudent.formulaLatex,
          graphExpression: result.graphExpression || sessionWithStudent.graphExpression,
          messages: [...sessionWithStudent.messages, tutorMsgObj],
          isFinalSolved: result.isFinalSolved,
          updatedAt: new Date().toISOString(),
        };

        persistSession(updatedSession);
        // The tutor confirmed the student solved it on their own: award leaderboard points once.
        if (result.isFinalSolved && !sessionWithStudent.isFinalSolved && intent !== 'reveal_solution' && auth.token) {
          void fetch('/api/progress/studio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` },
            body: JSON.stringify({ sessionId: sessionWithStudent.id, subject: sessionWithStudent.subject }),
          })
            .then((r) => r.json())
            .then((d: { gained?: number }) => { if (d.gained) toast.push(t('toast.studioPoints', { n: d.gained }), 'points'); })
            .catch(() => undefined);
        }
      } catch (err) {
        setErrorMessage(translateError(err, 'errors.stepFailed'));
      } finally {
        setIsLoading(false);
      }
    };

    lastActionRef.current = run;
    await run();
  };

  const [intakeFocusSignal, setIntakeFocusSignal] = useState(0);

  const askTutorWith = (subj: Subject, prompt: string) => {
    setSubject(subj);
    setProblemText(prompt);
    setImageDataUrl(undefined);
    setActiveSession(null);
    navigate('studio');
    void startSessionWith({ subj, text: prompt });
  };
  const LECTURE_TUTOR_SUBJECT: Record<LectureSubject, Subject> = { cs: 'it', math: 'calculus', physics: 'physics', chemistry: 'chemistry', ai: 'it' };
  const lectureSubject = LECTURE_SUBJECT[activeView];

  const handleNewProblem = () => {
    setActiveSession(null);
    setErrorMessage(null);
    setProblemText('');
    setImageDataUrl(undefined);
    navigate('studio');
    setIntakeFocusSignal((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSession = (id: string) => {
    setHistory((prev) => prev.filter((s) => s.id !== id));
    if (activeSession?.id === id) setActiveSession(null);
  };

  const resumeSession = (s: ProblemSession) => {
    setActiveSession(s);
    setReasoningMode(s.reasoningMode ?? 'standard');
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
      {navLayout !== 'top' && <SideNav activePage={activePage} onOpenPage={openPage} onNewProblem={handleNewProblem} onSearch={() => setPaletteOpen(true)} />}
      <div className="flex min-w-0 flex-1 flex-col">
      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            onOpenPage={openPage}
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

        {activeView === 'studio' && !activeSession && (
          <ProblemIntake
            focusSignal={intakeFocusSignal}
            onOpenPractice={() => navigate('practice')}
            subject={subject}
            onSubjectChange={setSubject}
            problemText={problemText}
            onProblemTextChange={setProblemText}
            imageDataUrl={imageDataUrl}
            onImageChange={setImageDataUrl}
            hintStyle={hintStyle}
            onHintStyleChange={setHintStyle}
            reasoningMode={reasoningMode}
            onReasoningModeChange={setReasoningMode}
            onStartTutoring={handleStartFromIntake}
            onSelectSample={handleSelectSample}
            onGeneratePractice={(opts) => void handleGeneratePracticeProblem({ ...opts, autoStart: false })}
            recentSessions={history.slice(0, 2)}
            onResumeRecentSession={resumeSession}
            isLoading={isLoading}
            isGeneratingProblem={isGeneratingProblem}
            errorMessage={errorMessage}
            greetingName={auth.user ? friendlyName(auth.user) : undefined}
            savedToAccount={auth.status === 'authed'}
            todaySteps={summary.todaySteps}
            dailyGoal={dailyGoal}
            streak={summary.streak}
          />
        )}

        {activeView === 'studio' && activeSession && (
          <SocraticWorkbench
            session={activeSession}
            isLoading={isLoading}
            isGeneratingProblem={isGeneratingProblem}
            errorMessage={errorMessage}
            onRetryLastAction={() => lastActionRef.current?.()}
            onSendStudentTurn={(intent, msg, stepImg) => void handleSendStudentTurn(intent, msg, stepImg)}
            onPracticeSimilar={() =>
              void handleGeneratePracticeProblem({
                subject: activeSession.subject,
                difficulty: activeSession.reasoningMode === 'very_hard' ? 'challenge' : 'standard',
                basedOnProblem: activeSession.problemText || activeSession.title,
                autoStart: true,
              })
            }
            onChangeHintStyle={(style) => {
              setHintStyle(style);
              persistSession({ ...activeSession, hintStyle: style, updatedAt: new Date().toISOString() });
            }}
            onChangeReasoningMode={(mode) => {
              setReasoningMode(mode);
              persistSession({ ...activeSession, reasoningMode: mode, updatedAt: new Date().toISOString() });
            }}
            onOpenInGraphLab={(expr) => {
              setGraphSeedExpression(expr);
              navigate('graph');
            }}
            onOpenInCompiler={(code, lang) => {
              setCompilerSeed({ id: Date.now(), language: lang, code });
              navigate('compiler');
            }}
            onUpdateScratchpad={(text) => {
              persistSession({ ...activeSession, scratchpad: text, updatedAt: new Date().toISOString() });
            }}
            onResetToNewProblem={handleNewProblem}
          />
        )}

        {activeView === 'library' && (
          <LibraryView
            activeTab={libraryTab}
            onTabChange={setLibraryTab}
            onSelectSample={handleSelectSample}
            onGeneratePractice={(opts) => void handleGeneratePracticeProblem({ ...opts, autoStart: true })}
            onPracticeFormula={(subj, formulaName) =>
              void handleGeneratePracticeProblem({ subject: subj, difficulty: 'standard', topic: formulaName, autoStart: true })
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
              setSubject('it');
              setProblemText(prompt);
              setImageDataUrl(undefined);
              setActiveSession(null);
              void startSessionWith({ subj: 'it', text: prompt });
            }}
          />
        )}

        {activeView === 'graph' && (
          <MathGraphView
            key={graphSeedExpression}
            initialExpression={graphSeedExpression}
            onStartTutorFromGraph={(subj, text) => {
              setSubject(subj);
              setProblemText(text);
              setImageDataUrl(undefined);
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
              void handleGeneratePracticeProblem({ subject: subj, difficulty: 'standard', topic, autoStart: true })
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

      <SiteFooter onOpenPage={openPage} onFeedback={() => setFeedbackOpen(true)} onSearch={() => setPaletteOpen(true)} />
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
        <ChatWidget />
        <InstallBanner />
        {!localStorage.getItem('principia_welcome_seen_v1') && <WelcomeCard onOpenGuide={() => navigate('guide')} onStartTour={() => setTourOpen(true)} />}
        {tourOpen && <GuidedTour open={tourOpen} onClose={() => setTourOpen(false)} onOpenPage={openPage} />}
      </Suspense>
      <AuthModal />
    </div>
  );
}
