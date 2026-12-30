import { NotificationBell } from './NotificationBell';
import { levelFromPoints } from '../utils/progress';
import React, { useEffect, useRef, useState } from 'react';
import { LayoutDashboard, Shapes, LibraryBig, BarChart3, Check, IdCard, ChevronDown, Home, Cloud, CloudOff, Flame, Globe, LogOut, Moon, Palette, Plus, Search, Settings, ShieldCheck, Sun, UserCircle2, Zap } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { friendlyName } from '../auth/api';
import { LANGUAGES, useI18n, type Lang } from '../i18n/core';
import type { SyncState } from '../progress/useStudyData';
import { Avatar } from './Avatar';
import { PrincipiaLogo } from './PrincipiaLogo';
import { PALETTES, useTheme } from '../theme/ThemeContext';
import { setNavLayout, useNavLayout, type NavLayout } from '../layout/navLayout';
import { ADMIN_PAGES, GROUP_LABEL_KEY, NAV_GROUPS, PAGE_LABEL_KEY, groupOf, type GroupId, type NavGroup, type PageKey } from '../navigation';

export type ActiveView =
  | 'home' | 'studio' | 'practice' | 'library' | 'graph' | 'compiler' | 'geometry' | 'numeric' | 'latex'
  | 'lectures-cs' | 'lectures-math' | 'lectures-physics' | 'history' | 'progress' | 'settings' | 'admin'
  | 'roadmap' | 'leaderboard' | 'submissions' | 'profile'
  | 'lectures-chem' | 'curriculum' | 'exercises' | 'testgen' | 'guide'
  | 'flashcards' | 'lectures-ai' | 'forum' | 'contests' | 'classes' | 'simulations' | 'exams' | 'rooms' | 'dashboard' | 'subjects' | 'masters'
  | 'gaps' | 'mistakes' | 'plan' | 'duel' | 'share';

interface TopNavProps {
  activePage: PageKey;
  onOpenPage: (page: PageKey) => void;
  onNewProblem: () => void;
  streak: number;
  points: number;
  syncState: SyncState;
  onOpenSearch?: () => void;
}


function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);
  return ref;
}

export const LanguageSwitcher: React.FC<{ compact?: boolean; onChange?: (lang: Lang) => void }> = ({ compact, onChange }) => {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  const current = LANGUAGES.find((l) => l.id === lang)!;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('nav.language')}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      >
        <Globe className="h-4 w-4 text-slate-500" aria-hidden="true" />
        <span>{compact ? current.short : current.label}</span>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" className="menu-pop absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg shadow-slate-900/10">
          {LANGUAGES.map((l) => (
            <button
              key={l.id}
              type="button"
              role="menuitemradio"
              aria-checked={l.id === lang}
              onClick={() => {
                setLang(l.id);
                onChange?.(l.id);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left text-sm text-slate-800 hover:bg-slate-50"
            >
              <span className="flex items-center gap-2.5">
                <span className="w-6 font-mono text-[11px] font-semibold text-slate-400">{l.short}</span>
                {l.label}
              </span>
              {l.id === lang && <Check className="h-4 w-4 text-blue-700" aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const AppearancePanel: React.FC = () => {
  const { t } = useI18n();
  const { mode, palette, setMode, setPalette } = useTheme();
  const current = PALETTES.find((p) => p.id === palette)!;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
          <Palette className="h-4 w-4 text-blue-700" aria-hidden="true" />
          {t('theme.appearance')}
        </div>
        <span className="truncate text-xs font-medium text-slate-500">{t(`theme.${current.id}`)}</span>
      </div>

      <div>
        <div className="mb-2 text-xs font-medium text-slate-500">{t('theme.lighting')}</div>
        <div role="radiogroup" aria-label={t('theme.lighting')} className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
          {(['light', 'dark'] as const).map((m) => {
            const Icon = m === 'light' ? Sun : Moon;
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setMode(m)}
                className={`inline-flex h-9 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className={`h-4 w-4 ${active && m === 'light' ? 'text-amber-500' : ''}`} aria-hidden="true" />
                {t(`theme.${m}`)}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 text-xs font-medium text-slate-500">{t('theme.palette')}</div>
        <div role="radiogroup" aria-label={t('theme.palette')} className="space-y-2">
          {PALETTES.map((p) => {
            const active = palette === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setPalette(p.id)}
                className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active ? 'border-blue-300 bg-blue-50' : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <span className="h-5 w-5 shrink-0 rounded-full ring-2 ring-white" style={{ backgroundColor: p.swatch }} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-950">{t(`theme.${p.id}`)}</span>
                  <span className="block truncate text-xs text-slate-500">{t(`theme.${p.id}Desc`)}</span>
                </span>
                {active && <Check className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const LayoutPicker: React.FC = () => {
  const { t } = useI18n();
  const layout = useNavLayout();
  const opts: Array<[NavLayout, string]> = [['top', t('nav.layoutTop')], ['side', t('nav.layoutSide')], ['both', t('nav.layoutBoth')]];
  return (
    <div className="mt-4 hidden border-t border-slate-100 pt-3 lg:block">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{t('nav.layout')}</p>
      <div role="radiogroup" aria-label={t('nav.layout')} className="grid grid-cols-3 gap-1.5">
        {opts.map(([v, label]) => (
          <button key={v} type="button" role="radio" aria-checked={layout === v} onClick={() => setNavLayout(v)}
            className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2 text-xs font-medium ${layout === v ? 'border-blue-400 bg-blue-50 text-blue-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            <span className="relative h-7 w-10 rounded border border-current/40 bg-slate-50" aria-hidden="true">
              {v !== 'side' && <span className="absolute inset-x-0 top-0 h-1.5 rounded-t bg-current opacity-60" />}
              {v !== 'top' && <span className="absolute bottom-0 left-0 top-0 w-2 rounded-l bg-current opacity-60" />}
            </span>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};

const ThemeMenu: React.FC = () => {
  const { t } = useI18n();
  const { mode, palette } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  const swatch = PALETTES.find((p) => p.id === palette)!.swatch;
  const ModeIcon = mode === 'dark' ? Moon : Sun;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t('nav.theme')}
        data-tour="theme"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-sm"
      >
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: swatch }} aria-hidden="true" />
        <ModeIcon className={`h-4 w-4 ${mode === 'dark' ? 'text-slate-500' : 'text-amber-500'}`} aria-hidden="true" />

      </button>
      {open && (
        <div role="dialog" aria-label={t('theme.appearance')} className="menu-pop absolute right-0 z-50 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10">
          <AppearancePanel />
          <LayoutPicker />
        </div>
      )}
    </div>
  );
};

const UserMenu: React.FC<{ onNavigate: (v: PageKey) => void; syncState: SyncState; points: number }> = ({
  onNavigate,
  syncState,
  points,
}) => {
  const { user, logout } = useAuth();
  const { t, formatNumber } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  if (!user) return null;
  const name = friendlyName(user);

  const syncLabel =
    syncState === 'saving' ? t('nav.syncing') : syncState === 'error' ? t('nav.syncError') : t('nav.synced');

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('nav.accountMenu')}
        data-tour="account"
        className="flex items-center gap-1.5 rounded-full p-0.5 pr-1.5 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      >
        <span className="relative">
          <Avatar name={user.profile.displayName || user.username} imageUrl={user.profile.avatarDataUrl} color={user.profile.avatarColor} size={34} />
          <span
            className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-white ${
              syncState === 'error' ? 'bg-amber-500' : syncState === 'saving' ? 'bg-blue-400' : 'bg-emerald-500'
            }`}
            title={syncLabel}
            aria-hidden="true"
          />
        </span>
        <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 sm:block" aria-hidden="true" />
      </button>

      {open && (
        <div role="menu" className="menu-pop absolute right-0 z-50 mt-2 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
          <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
            <Avatar name={user.profile.displayName || user.username} imageUrl={user.profile.avatarDataUrl} color={user.profile.avatarColor} size={44} />
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-slate-950">{name}</div>
              <div className="truncate text-xs text-slate-500">@{user.username}</div>
              <div className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                {t('nav.points', { n: formatNumber(points) })}
              </div>
            </div>
          </div>
          <div className="py-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onNavigate('profile');
                setOpen(false);
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-800 hover:bg-slate-50"
            >
              <IdCard className="h-4 w-4 text-slate-500" aria-hidden="true" />
              {t('nav.profile')}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onNavigate('progress');
                setOpen(false);
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-800 hover:bg-slate-50"
            >
              <BarChart3 className="h-4 w-4 text-slate-500" aria-hidden="true" />
              {t('nav.myProgress')}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onNavigate('settings');
                setOpen(false);
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-800 hover:bg-slate-50"
            >
              <Settings className="h-4 w-4 text-slate-500" aria-hidden="true" />
              {t('nav.settings')}
            </button>
            {user?.isAdmin && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onNavigate('admin');
                  setOpen(false);
                }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-semibold text-blue-700 hover:bg-blue-50"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                {t('nav.admin')}
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 border-t border-slate-100 px-4 py-2 text-xs text-slate-500">
            {syncState === 'error' ? (
              <CloudOff className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
            ) : (
              <Cloud className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            )}
            {syncLabel}
          </div>
          <div className="border-t border-slate-100 py-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                void logout();
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-red-700 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {t('nav.logout')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/** Hover / focus label under an icon-only button. */
const Tip: React.FC<{ text: string }> = ({ text }) => (
  <span role="tooltip" className="pointer-events-none absolute left-1/2 top-full z-50 mt-1.5 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white shadow-lg group-hover:block group-focus-visible:block">
    {text}
  </span>
);
const iconBtn = (active: boolean) =>
  `group relative inline-flex h-10 shrink-0 items-center justify-center gap-0.5 rounded-xl px-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
    active ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
  }`;

const GroupMenu: React.FC<{
  group: NavGroup;
  active: boolean;
  activePage: PageKey;
  onOpenPage: (page: PageKey) => void;
}> = ({ group, active, activePage, onOpenPage }) => {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t(GROUP_LABEL_KEY[group.id])}
        data-tour={`group-${group.id}`}
        className={iconBtn(active)}
      >
        <group.icon className="h-5 w-5" aria-hidden="true" />
        <ChevronDown className={`h-3 w-3 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        {!open && <Tip text={t(GROUP_LABEL_KEY[group.id])} />}
      </button>
      {open && (
        <div
          role="menu"
          className={`menu-pop absolute left-1/2 z-50 mt-2 -translate-x-1/2 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10 ${
            group.pages.some((p) => p.advanced) ? 'grid w-[min(680px,94vw)] gap-1 sm:grid-cols-2' : 'w-80'
          }`}
        >
          {[group.pages.filter((p) => !p.advanced), group.pages.filter((p) => p.advanced)].filter((col) => col.length).map((col, ci) => (
            <div key={ci} className={ci ? 'rounded-xl bg-slate-50/80 p-1' : ''}>
              {ci > 0 && (
                <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{t('nav.groupLectures')}</p>
              )}
              {col.map(({ key, icon: Icon }) => {
                const current = activePage === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="menuitem"
                    aria-current={current ? 'page' : undefined}
                    onClick={() => {
                      onOpenPage(key);
                      setOpen(false);
                    }}
                    className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${current ? 'bg-blue-50' : 'hover:bg-white'}`}
                  >
                    <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${current ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-slate-950">{t(PAGE_LABEL_KEY[key])}</span>
                      <span className="block text-xs leading-snug text-slate-500">{t(`navDesc.${key}`)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/** Bar under the header: the pages of the current area, plus quick links to the other areas. */
const AreaBar: React.FC<{ group: NavGroup; activePage: PageKey; onOpenPage: (page: PageKey) => void }> = ({
  group,
  activePage,
  onOpenPage,
}) => {
  const { t } = useI18n();
  const { user } = useAuth();
  const GroupIcon = group.icon;
  const others = NAV_GROUPS.filter((g) => g.inMenu && g.id !== group.id);
  const pages = group.pages.filter((p) => !ADMIN_PAGES.has(p.key) || user?.isAdmin);
  return (
    <div className="border-t border-slate-100 bg-slate-50/80">
      <div className="relative mx-auto flex max-w-[1360px] items-center gap-3 overflow-x-auto px-4 sm:px-6">
        <span className={`hidden shrink-0 items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 ${pages.length > 11 ? '2xl:inline-flex' : 'sm:inline-flex'}`}>
          <GroupIcon className="h-4 w-4 text-blue-700" aria-hidden="true" />
          {t(GROUP_LABEL_KEY[group.id])}
        </span>
        <span className={`hidden h-4 w-px bg-slate-200 ${pages.length > 11 ? '2xl:block' : 'sm:block'}`} aria-hidden="true" />
        <nav aria-label={t(GROUP_LABEL_KEY[group.id])} className="flex shrink-0 items-center gap-1">
          {pages.map(({ key, icon: Icon, advanced }, i) => {
            const current = activePage === key;
            const startsAdvanced = advanced && !pages[i - 1]?.advanced;
            return (
              <React.Fragment key={key}>
              {startsAdvanced && (
                <span
                  title={t('nav.groupLectures')}
                  className="ml-1 inline-flex items-center gap-1 whitespace-nowrap border-l border-slate-200 pl-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                >
                  <LibraryBig className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                  <span className="hidden 2xl:inline">{t('nav.groupLectures')}</span>
                  <span className="sr-only 2xl:hidden">{t('nav.groupLectures')}</span>
                </span>
              )}
              <button
                type="button"
                onClick={() => onOpenPage(key)}
                aria-current={current ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 py-2.5 text-[13px] ${pages.length > 8 ? 'px-2' : 'px-2.5'} font-medium transition-colors ${
                  current ? 'border-blue-700 text-slate-950' : 'border-transparent text-slate-600 hover:text-slate-950'
                }`}
              >
                <Icon className={`h-4 w-4 ${current ? 'text-blue-700' : 'text-slate-400'} ${pages.length > 11 ? 'hidden 2xl:inline' : ''}`} aria-hidden="true" />
                {t(PAGE_LABEL_KEY[key])}
              </button>
              </React.Fragment>
            );
          })}
        </nav>
        <div className={`ml-auto hidden shrink-0 items-center gap-1.5 ${pages.length > 8 ? '2xl:flex' : 'md:flex'}`}>
          <span className="text-xs text-slate-500">{t('nav.otherAreas')}:</span>
          {others.map((g) => {
            const Icon = g.icon;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => onOpenPage(g.pages[0].key)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-300 hover:text-blue-800"
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {t(GROUP_LABEL_KEY[g.id])}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const TopNav: React.FC<TopNavProps> = ({ activePage, onOpenPage, onNewProblem, streak, points, syncState, onOpenSearch }) => {
  const { t } = useI18n();
  const auth = useAuth();
  const currentGroup = groupOf(activePage);
  const menuGroups = NAV_GROUPS.filter((g) => g.inMenu);
  const layout = useNavLayout();
  const openGroup = (id: GroupId) => {
    const g = NAV_GROUPS.find((x) => x.id === id)!;
    if (currentGroup?.id !== id) onOpenPage(g.pages[0].key);
  };

  return (
    <header data-tour="nav" className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-6 md:h-16 lg:gap-6">
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            onOpenPage('home');
          }}
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded font-display text-xl font-semibold tracking-tight text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <PrincipiaLogo className="logo-mark h-7 w-7 shrink-0" />
          <span className="hidden sm:inline">Principia</span>
        </a>

        <nav aria-label={t('nav.primaryNav')} className={`hidden items-center gap-1 ${layout === 'side' ? '' : 'lg:flex'}`}>
          <button type="button" onClick={() => onOpenPage('home')} aria-current={activePage === 'home' ? 'page' : undefined} aria-label={t('nav.home')} className={iconBtn(activePage === 'home')}>
            <Home className="h-5 w-5" aria-hidden="true" />
            <Tip text={t('nav.home')} />
          </button>
          <button type="button" onClick={() => onOpenPage('subjects')} aria-current={activePage === 'subjects' ? 'page' : undefined} aria-label={t('nav.subjects')} data-tour="subjects" className={iconBtn(activePage === 'subjects')}>
            <Shapes className="h-5 w-5" aria-hidden="true" />
            <Tip text={t('nav.subjects')} />
          </button>
          {auth.user && (
            <button type="button" onClick={() => onOpenPage('dashboard')} aria-current={activePage === 'dashboard' ? 'page' : undefined} aria-label={t('nav.dashboard')} className={iconBtn(activePage === 'dashboard')}>
              <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
              <Tip text={t('nav.dashboard')} />
            </button>
          )}
          <span className="mx-1 h-6 w-px bg-slate-200" aria-hidden="true" />
          {menuGroups.map((g) => (
            <GroupMenu key={g.id} group={g} active={currentGroup?.id === g.id} activePage={activePage} onOpenPage={onOpenPage} />
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {streak > 0 && (
            <button
              type="button"
              onClick={() => onOpenPage('progress')}
              title={t('nav.streak', { n: streak })}
              aria-label={t('nav.streak', { n: streak })}
              className="hidden h-9 items-center gap-1 rounded-lg bg-orange-50 px-2.5 text-sm font-semibold text-orange-700 ring-1 ring-orange-200 hover:bg-orange-100 sm:inline-flex"
            >
              <Flame className="h-4 w-4" aria-hidden="true" />
              <span className="font-mono tabular-nums">{streak}</span>
            </button>
          )}
          {points > 0 && (
            <button
              type="button"
              onClick={() => onOpenPage('progress')}
              title={`Level ${levelFromPoints(points).level} · ${points} XP`}
              className="hidden h-9 items-center gap-1.5 rounded-lg bg-violet-50 px-2.5 text-xs font-semibold text-violet-700 ring-1 ring-violet-200 hover:bg-violet-100 lg:inline-flex"
            >
              <span>Lv {levelFromPoints(points).level}</span>
              <span className="h-1.5 w-10 overflow-hidden rounded-full bg-violet-200">
                <span className="block h-full bg-violet-600" style={{ width: `${Math.round(((points - levelFromPoints(points).floor) / Math.max(1, levelFromPoints(points).next - levelFromPoints(points).floor)) * 100)}%` }} />
              </span>
            </button>
          )}

          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label={t('nav.search')}
              data-tour="search"
              title={`${t('nav.search')} (Ctrl + K)`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {auth.status === 'authed' && <NotificationBell />}

          <ThemeMenu />

          <LanguageSwitcher
            compact
            onChange={(lang) => {
              if (auth.status === 'authed') void auth.updateProfile({ preferences: { language: lang } }).catch(() => undefined);
            }}
          />

          {auth.status === 'authed' ? (
            <UserMenu onNavigate={onOpenPage} syncState={syncState} points={points} />
          ) : auth.status === 'guest' ? (
            <button
              type="button"
              onClick={() => auth.openAuth('login')}
              data-tour="account"
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:px-3 sm:text-sm"
            >
              <UserCircle2 className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span className="hidden sm:inline 2xl:inline">{t('nav.account')}</span>
            </button>
          ) : (
            <span className="h-9 w-9 animate-pulse rounded-full bg-slate-100" aria-hidden="true" />
          )}
          <button
            type="button"
            onClick={onNewProblem}
            aria-label={t('nav.newProblem')}
            data-tour="new"
            title={t('nav.newProblem')}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-700 px-3 text-xs font-semibold text-white shadow-sm shadow-blue-900/20 transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:text-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span className="hidden 2xl:inline">{t('nav.newProblem')}</span>
          </button>
        </div>
      </div>

      {/* Mobile / tablet: home + areas */}
      <nav aria-label={t('nav.mobileNav')} className="grid grid-cols-5 border-t border-slate-100 px-1 lg:hidden">
        <button
          type="button"
          onClick={() => onOpenPage('home')}
          aria-current={activePage === 'home' ? 'page' : undefined}
          className={`flex min-w-0 flex-col items-center justify-center gap-0.5 border-b-2 px-0.5 py-2 text-[11px] font-medium sm:flex-row sm:gap-1 sm:text-xs ${
            activePage === 'home' ? 'border-blue-700 text-slate-950' : 'border-transparent text-slate-600'
          }`}
        >
          <Home className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">{t('nav.home')}</span>
        </button>
        {menuGroups.map((g) => {
          const Icon = g.icon;
          const active = currentGroup?.id === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => openGroup(g.id)}
              aria-current={active ? 'true' : undefined}
              className={`flex min-w-0 flex-col items-center justify-center gap-0.5 border-b-2 px-0.5 py-2 text-[11px] font-medium sm:flex-row sm:gap-1 sm:text-xs ${
                active ? 'border-blue-700 text-slate-950' : 'border-transparent text-slate-600'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="max-w-full truncate">{t(GROUP_LABEL_KEY[g.id])}</span>
            </button>
          );
        })}
      </nav>

      {currentGroup && (
        <div className={layout === 'top' ? '' : 'lg:hidden'}>
          <AreaBar group={currentGroup} activePage={activePage} onOpenPage={onOpenPage} />
        </div>
      )}
    </header>
  );
};
