import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronsLeft, ChevronsRight, Home, KeyRound, LayoutDashboard, Plus, Search } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { useAuth } from '../auth/AuthContext';
import { ADMIN_PAGES, GROUP_LABEL_KEY, NAV_GROUPS, PAGE_LABEL_KEY, groupOf, type GroupId, type PageKey } from '../navigation';
import { useSidebarCollapsed } from '../layout/navLayout';

/** Left sidebar menu for wide screens (shown when the menu layout is "side" or "both"). */
export const SideNav: React.FC<{ activePage: PageKey; onOpenPage: (p: PageKey) => void; onNewProblem?: () => void; onSearch?: () => void; /** Start folded, to leave room for a page with its own sidebar. */ compact?: boolean }> = ({ activePage, onOpenPage, onNewProblem, onSearch, compact = false }) => {
  const { t } = useI18n();
  const auth = useAuth();
  const [savedCollapsed, setSavedCollapsed] = useSidebarCollapsed();
  const [peek, setPeek] = useState(false);
  const collapsed = compact ? !peek : savedCollapsed;
  const setCollapsed = (v: boolean) => (compact ? setPeek(!v) : setSavedCollapsed(v));
  const current = groupOf(activePage)?.id;
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const isOpen = (id: GroupId) => open[id] ?? (id === current || id === 'learn');
  const isAdmin = !!auth.user?.isAdmin;
  const [ai, setAi] = useState<boolean | null>(null);
  useEffect(() => {
    fetch('/api/health').then((r) => r.json()).then((d: { hasApiKey?: boolean }) => setAi(!!d.hasApiKey)).catch(() => setAi(null));
  }, []);

  const item = (key: PageKey, Icon: React.ComponentType<{ className?: string }>, label: string, indent = false) => {
    const active = activePage === key;
    return (
      <button
        key={key}
        type="button"
        onClick={() => onOpenPage(key)}
        aria-current={active ? 'page' : undefined}
        title={collapsed ? label : undefined}
        className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-sm transition ${indent && !collapsed ? 'pl-4' : ''} ${
          active ? 'bg-blue-50 font-semibold text-blue-800' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
        } ${collapsed ? 'justify-center' : ''}`}
      >
        <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-blue-700' : 'text-slate-400'}`} />
        {!collapsed && <span className="truncate">{label}</span>}
      </button>
    );
  };

  return (
    <aside
      aria-label={t('nav.primaryNav')}
      className={`sticky top-16 hidden h-[calc(100vh-4rem-1px)] shrink-0 flex-col border-r border-slate-200 bg-white lg:flex ${collapsed ? 'w-16' : 'w-60'}`}
    >
      <div className="space-y-1.5 border-b border-slate-100 p-2">
        {onNewProblem && (
          <button type="button" onClick={onNewProblem} title={collapsed ? t('nav.newProblem') : undefined}
            className={`flex w-full items-center gap-2 rounded-xl bg-blue-700 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 ${collapsed ? 'justify-center px-0' : ''}`}>
            <Plus className="h-4 w-4 shrink-0" />{!collapsed && t('nav.newProblem')}
          </button>
        )}
        {onSearch && (
          <button type="button" onClick={onSearch} title={collapsed ? t('nav.search') : undefined}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm text-slate-600 hover:bg-slate-100 ${collapsed ? 'justify-center' : ''}`}>
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            {!collapsed && <><span className="flex-1 text-left">{t('nav.search')}</span><kbd className="rounded border border-slate-200 px-1 font-mono text-[10px] text-slate-400">Ctrl K</kbd></>}
          </button>
        )}
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-2">
        {item('home', Home, t('nav.home'))}
        {auth.user && item('dashboard', LayoutDashboard, t('nav.dashboard'))}
        {NAV_GROUPS.map((g) => {
          const pages = g.pages.filter((p) => !ADMIN_PAGES.has(p.key) || isAdmin);
          if (!pages.length || (g.id === 'account' && !auth.user)) return null;
          const GIcon = g.icon;
          const expanded = collapsed || isOpen(g.id);
          return (
            <div key={g.id} className="pt-2">
              {!collapsed ? (
                <button
                  type="button"
                  onClick={() => setOpen({ ...open, [g.id]: !isOpen(g.id) })}
                  aria-expanded={expanded}
                  className="flex w-full items-center gap-2 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-700"
                >
                  <GIcon className="h-3.5 w-3.5" />
                  <span className="flex-1 text-left">{t(GROUP_LABEL_KEY[g.id])}</span>
                  <ChevronDown className={`h-3.5 w-3.5 transition ${expanded ? '' : '-rotate-90'}`} />
                </button>
              ) : (
                <div className="mx-3 border-t border-slate-100" />
              )}
              {expanded && <div className="mt-0.5 space-y-0.5">{pages.map((p) => item(p.key, p.icon, t(PAGE_LABEL_KEY[p.key as keyof typeof PAGE_LABEL_KEY]), true))}</div>}
            </div>
          );
        })}
      </nav>
      {ai !== null && (
        <div title={ai ? t('nav.aiOn') : t('nav.aiOff')} className={`flex items-center gap-2 border-t border-slate-100 px-4 py-2 text-xs ${collapsed ? 'justify-center px-0' : ''}`}>
          <KeyRound className={`h-4 w-4 shrink-0 ${ai ? 'text-emerald-600' : 'text-amber-600'}`} />
          {!collapsed && <span className={ai ? 'text-emerald-700' : 'text-amber-700'}>{ai ? t('nav.aiOn') : t('nav.aiOff')}</span>}
        </div>
      )}
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-center gap-2 border-t border-slate-100 py-2.5 text-xs font-medium text-slate-500 hover:text-slate-900"
        aria-label={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
      >
        {collapsed ? <ChevronsRight className="h-4 w-4" /> : <><ChevronsLeft className="h-4 w-4" />{t('nav.collapseSidebar')}</>}
      </button>
    </aside>
  );
};

export default SideNav;
