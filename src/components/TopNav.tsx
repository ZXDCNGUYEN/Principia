import React, { useEffect, useRef, useState } from 'react';
import { BarChart3, Check, ChevronDown, Cloud, CloudOff, Flame, Globe, LogOut, Moon, Palette, Plus, Settings, Sun, UserCircle2, Zap } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { friendlyName } from '../auth/api';
import { LANGUAGES, useI18n, type Lang } from '../i18n/core';
import type { SyncState } from '../progress/useStudyData';
import { Avatar } from './Avatar';
import { PrincipiaLogo } from './PrincipiaLogo';
import { PALETTES, useTheme } from '../theme/ThemeContext';

export type ActiveView = 'studio' | 'library' | 'graph' | 'compiler' | 'history' | 'progress' | 'settings';

interface TopNavProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  onNewProblem: () => void;
  streak: number;
  points: number;
  syncState: SyncState;
}

const NAV_ITEMS: ActiveView[] = ['studio', 'library', 'graph', 'compiler', 'history', 'progress'];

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
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-sm"
      >
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: swatch }} aria-hidden="true" />
        <ModeIcon className={`h-4 w-4 ${mode === 'dark' ? 'text-slate-500' : 'text-amber-500'}`} aria-hidden="true" />
        <span className="hidden xl:inline">{t('nav.theme')}</span>
      </button>
      {open && (
        <div role="dialog" aria-label={t('theme.appearance')} className="menu-pop absolute right-0 z-50 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10">
          <AppearancePanel />
        </div>
      )}
    </div>
  );
};

const UserMenu: React.FC<{ onNavigate: (v: ActiveView) => void; syncState: SyncState; points: number }> = ({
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

export const TopNav: React.FC<TopNavProps> = ({ activeView, onNavigate, onNewProblem, streak, points, syncState }) => {
  const { t } = useI18n();
  const auth = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-6 md:h-16 lg:gap-6">
        <a
          href="#studio"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('studio');
          }}
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded font-display text-xl font-semibold tracking-tight text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <PrincipiaLogo className="logo-mark h-7 w-7 shrink-0" />
          <span className="hidden sm:inline">Principia</span>
        </a>

        <nav aria-label={t('nav.primaryNav')} className="hidden items-center gap-6 lg:flex">
          {NAV_ITEMS.map((id) => {
            const isActive = activeView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`shrink-0 whitespace-nowrap border-b-2 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive ? 'border-blue-700 text-slate-950' : 'border-transparent text-slate-600 hover:text-slate-950'
                }`}
              >
                {t(`nav.${id}`)}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {streak > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              title={t('nav.streak', { n: streak })}
              aria-label={t('nav.streak', { n: streak })}
              className="hidden h-9 items-center gap-1 rounded-lg bg-orange-50 px-2.5 text-sm font-semibold text-orange-700 ring-1 ring-orange-200 hover:bg-orange-100 sm:inline-flex"
            >
              <Flame className="h-4 w-4" aria-hidden="true" />
              <span className="font-mono tabular-nums">{streak}</span>
            </button>
          )}

          <ThemeMenu />

          <LanguageSwitcher
            compact
            onChange={(lang) => {
              if (auth.status === 'authed') void auth.updateProfile({ preferences: { language: lang } }).catch(() => undefined);
            }}
          />

          {auth.status === 'authed' ? (
            <UserMenu onNavigate={onNavigate} syncState={syncState} points={points} />
          ) : auth.status === 'guest' ? (
            <button
              type="button"
              onClick={() => auth.openAuth('login')}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:px-3 sm:text-sm"
            >
              <UserCircle2 className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span className="hidden sm:inline">{t('nav.account')}</span>
            </button>
          ) : (
            <span className="h-9 w-9 animate-pulse rounded-full bg-slate-100" aria-hidden="true" />
          )}
          <button
            type="button"
            onClick={onNewProblem}
            aria-label={t('nav.newProblem')}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-700 px-3 text-xs font-semibold text-white shadow-sm shadow-blue-900/20 transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:text-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t('nav.newProblem')}</span>
          </button>
        </div>
      </div>

      {/* Mobile / tablet navigation strip */}
      <nav aria-label={t('nav.mobileNav')} className="grid grid-cols-6 border-t border-slate-100 px-1 lg:hidden">
        {NAV_ITEMS.map((id) => {
          const isActive = activeView === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`truncate border-b-2 px-0.5 py-2.5 text-center text-[11px] font-medium transition-colors sm:text-xs ${
                isActive ? 'border-blue-700 text-slate-950' : 'border-transparent text-slate-600 hover:text-slate-950'
              }`}
            >
              {t(`nav.${id}`)}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
