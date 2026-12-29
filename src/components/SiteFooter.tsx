import { OfflineButton } from './InstallBanner';
import React from 'react';
import { useI18n } from '../i18n/core';
import { GROUP_LABEL_KEY, NAV_GROUPS, PAGE_LABEL_KEY, type PageKey } from '../navigation';
import { PrincipiaLogo } from './PrincipiaLogo';

export const SiteFooter: React.FC<{ onOpenPage: (page: PageKey) => void; onFeedback?: () => void; onSearch?: () => void }> = ({ onOpenPage, onFeedback, onSearch }) => {
  const { t } = useI18n();
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-[1240px] gap-8 px-4 py-10 sm:px-6 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div>
          <button
            type="button"
            onClick={() => onOpenPage('home')}
            className="inline-flex items-center gap-2.5 font-display text-xl font-semibold text-slate-950"
          >
            <PrincipiaLogo className="logo-mark h-7 w-7" />
            Principia
          </button>
          <p className="mt-3 max-w-[320px] text-sm leading-relaxed text-slate-600">{t('home.footerTagline')}</p>
        </div>
        {NAV_GROUPS.filter((g) => g.inMenu).map((g) => (
          <div key={g.id}>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t(GROUP_LABEL_KEY[g.id])}</p>
            <ul className="mt-3 space-y-2">
              {g.pages.map(({ key }) => (
                <li key={key}>
                  <button type="button" onClick={() => onOpenPage(key)} className="text-sm text-slate-700 hover:text-blue-700">
                    {t(PAGE_LABEL_KEY[key])}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-100">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 sm:px-6">
          <p>© {new Date().getFullYear()} Principia v4.6.1 · {t('home.footerRights')}</p>
          <div className="flex items-center gap-4">
            <OfflineButton />
            {onSearch && (
              <button type="button" onClick={onSearch} className="font-semibold text-slate-600 hover:text-blue-700">
                {t('nav.search')} <kbd className="ml-1 rounded border border-slate-200 px-1 font-mono text-[10px]">Ctrl K</kbd>
              </button>
            )}
            {onFeedback && (
              <button type="button" onClick={onFeedback} className="font-semibold text-blue-700 hover:underline">{t('nav.feedback')}</button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
