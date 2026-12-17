import { BarChart3, BookOpen, Code2, Compass, FlaskConical, GraduationCap, History, LineChart, Settings, Sigma, UserCircle2, Wrench } from 'lucide-react';
import type { ComponentType } from 'react';

/** Every page a visitor can open. Library tabs count as separate pages in the menu. */
export type PageKey = 'home' | 'studio' | 'history' | 'samples' | 'formulas' | 'graph' | 'compiler' | 'progress' | 'settings';
export type GroupId = 'learn' | 'library' | 'tools' | 'account';
type Icon = ComponentType<{ className?: string }>;

export interface NavGroup {
  id: GroupId;
  icon: Icon;
  /** Shown in the main menu (the account area is reached from the account menu instead). */
  inMenu: boolean;
  pages: Array<{ key: Exclude<PageKey, 'home'>; icon: Icon }>;
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'learn',
    icon: GraduationCap,
    inMenu: true,
    pages: [
      { key: 'studio', icon: Compass },
      { key: 'history', icon: History },
    ],
  },
  {
    id: 'library',
    icon: BookOpen,
    inMenu: true,
    pages: [
      { key: 'samples', icon: FlaskConical },
      { key: 'formulas', icon: Sigma },
    ],
  },
  {
    id: 'tools',
    icon: Wrench,
    inMenu: true,
    pages: [
      { key: 'graph', icon: LineChart },
      { key: 'compiler', icon: Code2 },
    ],
  },
  {
    id: 'account',
    icon: UserCircle2,
    inMenu: false,
    pages: [
      { key: 'progress', icon: BarChart3 },
      { key: 'settings', icon: Settings },
    ],
  },
];

export const GROUP_LABEL_KEY = {
  learn: 'nav.groupLearn',
  library: 'nav.groupLibrary',
  tools: 'nav.groupTools',
  account: 'nav.groupAccount',
} as const;

export const PAGE_LABEL_KEY = {
  studio: 'nav.studio',
  history: 'nav.history',
  samples: 'nav.samples',
  formulas: 'nav.formulas',
  graph: 'nav.graph',
  compiler: 'nav.compiler',
  progress: 'nav.progress',
  settings: 'nav.settings',
} as const;

export function groupOf(page: PageKey): NavGroup | undefined {
  return NAV_GROUPS.find((g) => g.pages.some((p) => p.key === page));
}
