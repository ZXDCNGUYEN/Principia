import { Crown, Rocket, Binary, School, ClipboardCheck, IdCard, ListChecks, Map as MapIcon, Trophy, Atom, BarChart3, BookOpen, Calculator, Code2, Compass, Cpu, FileCode2, FlaskConical, GraduationCap, History, LibraryBig, LineChart, PenTool, Pi, Settings, ShieldCheck, Sigma, SquareFunction, UserCircle2, Wrench , Bot, Brain, MessagesSquare, Orbit, Swords, Users, ScrollText, UsersRound, LayoutDashboard, Shapes, SearchCheck, NotebookPen, CalendarCheck, Zap } from 'lucide-react';
import type { ComponentType } from 'react';

/** Every page a visitor can open. Library tabs count as separate pages in the menu. */
export type PageKey =
  | 'home' | 'studio' | 'practice' | 'history'
  | 'lectures-cs' | 'lectures-math' | 'lectures-physics' | 'lectures-chem'
  | 'curriculum' | 'exercises' | 'testgen' | 'guide'
  | 'samples' | 'formulas'
  | 'geometry' | 'numeric' | 'latex' | 'graph' | 'compiler'
  | 'roadmap' | 'leaderboard' | 'submissions' | 'profile'
  | 'progress' | 'settings' | 'admin'
  | 'flashcards' | 'lectures-ai' | 'forum' | 'contests' | 'classes' | 'simulations' | 'exams' | 'rooms' | 'dashboard' | 'subjects' | 'masters'
  | 'gaps' | 'mistakes' | 'plan' | 'duel';
export type GroupId = 'learn' | 'lectures' | 'community' | 'library' | 'tools' | 'account';
type Icon = ComponentType<{ className?: string }>;

export interface NavGroup {
  id: GroupId;
  icon: Icon;
  /** Shown in the main menu (the account area is reached from the account menu instead). */
  inMenu: boolean;
  pages: Array<{ key: Exclude<PageKey, 'home'>; icon: Icon; advanced?: true }>;
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'learn',
    icon: GraduationCap,
    inMenu: true,
    pages: [
      { key: 'subjects', icon: Shapes },
      { key: 'guide', icon: Rocket },
      { key: 'studio', icon: Compass },
      { key: 'gaps', icon: SearchCheck },
      { key: 'mistakes', icon: NotebookPen },
      { key: 'plan', icon: CalendarCheck },
      { key: 'curriculum', icon: School },
      { key: 'exercises', icon: ClipboardCheck },
      { key: 'practice', icon: FileCode2 },
      { key: 'roadmap', icon: MapIcon },
      { key: 'history', icon: History },
      { key: 'flashcards', icon: Brain },
      { key: 'lectures-cs', icon: Cpu, advanced: true },
      { key: 'lectures-math', icon: Pi, advanced: true },
      { key: 'lectures-physics', icon: Atom, advanced: true },
      { key: 'lectures-chem', icon: FlaskConical, advanced: true },
      { key: 'lectures-ai', icon: Bot, advanced: true },
    ],
  },
  {
    id: 'community',
    icon: Trophy,
    inMenu: true,
    pages: [
      { key: 'leaderboard', icon: Trophy },
      { key: 'masters', icon: Crown },
      { key: 'contests', icon: Swords },
      { key: 'duel', icon: Zap },
      { key: 'forum', icon: MessagesSquare },
      { key: 'classes', icon: Users },
      { key: 'rooms', icon: UsersRound },
      { key: 'submissions', icon: ListChecks },
    ],
  },
  {
    id: 'library',
    icon: BookOpen,
    inMenu: true,
    pages: [
      { key: 'samples', icon: FlaskConical },
      { key: 'formulas', icon: Sigma },
      { key: 'exams', icon: ScrollText },
    ],
  },
  {
    id: 'tools',
    icon: Wrench,
    inMenu: true,
    pages: [
      { key: 'geometry', icon: PenTool },
      { key: 'numeric', icon: Calculator },
      { key: 'latex', icon: SquareFunction },
      { key: 'graph', icon: LineChart },
      { key: 'compiler', icon: Code2 },
      { key: 'testgen', icon: Binary },
      { key: 'simulations', icon: Orbit },
    ],
  },
  {
    id: 'account',
    icon: UserCircle2,
    inMenu: false,
    pages: [
      { key: 'dashboard', icon: LayoutDashboard },
      { key: 'profile', icon: IdCard },
      { key: 'progress', icon: BarChart3 },
      { key: 'settings', icon: Settings },
      { key: 'admin', icon: ShieldCheck },
    ],
  },
];

export const GROUP_LABEL_KEY = {
  learn: 'nav.groupLearn',
  lectures: 'nav.groupLectures',
  community: 'nav.groupCommunity',
  library: 'nav.groupLibrary',
  tools: 'nav.groupTools',
  account: 'nav.groupAccount',
} as const;

export const PAGE_LABEL_KEY = {
  studio: 'nav.studio',
  practice: 'nav.practice',
  roadmap: 'nav.roadmap',
  leaderboard: 'nav.leaderboard',
  submissions: 'nav.submissions',
  profile: 'nav.profile',
  'lectures-cs': 'nav.lecturesCs',
  subjects: 'nav.subjects',
  masters: 'nav.masters',
  'lectures-math': 'nav.lecturesMath',
  'lectures-physics': 'nav.lecturesPhysics',
  'lectures-chem': 'nav.lecturesChem',
  curriculum: 'nav.curriculum',
  exercises: 'nav.exercises',
  testgen: 'nav.testgen',
  guide: 'nav.guide',
  geometry: 'nav.geometry',
  numeric: 'nav.numeric',
  latex: 'nav.latex',
  history: 'nav.history',
  samples: 'nav.samples',
  formulas: 'nav.formulas',
  graph: 'nav.graph',
  compiler: 'nav.compiler',
  progress: 'nav.progress',
  settings: 'nav.settings',
  admin: 'nav.admin',
  'simulations': 'nav.simulations',
  'classes': 'nav.classes',
  'contests': 'nav.contests',
  'forum': 'nav.forum',
  'lectures-ai': 'nav.lecturesAi',
  'flashcards': 'nav.flashcards',
  'exams': 'nav.exams',
  'rooms': 'nav.rooms',
  'dashboard': 'nav.dashboard',
  gaps: 'nav.gaps',
  mistakes: 'nav.mistakes',
  plan: 'nav.plan',
  duel: 'nav.duel',
} as const;

/** Pages only administrators can open. */
export const ADMIN_PAGES: ReadonlySet<PageKey> = new Set<PageKey>(['admin']);

export function groupOf(page: PageKey): NavGroup | undefined {
  return NAV_GROUPS.find((g) => g.pages.some((p) => p.key === page));
}
