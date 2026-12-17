import React from 'react';
import { useI18n } from '../i18n/core';
import { GROUP_LABEL_KEY, NAV_GROUPS, PAGE_LABEL_KEY, type PageKey } from '../navigation';
import { PrincipiaLogo } from './PrincipiaLogo';

export const SiteFooter: React.FC<{ onOpenPage: (page: PageKey) => void }> = ({ onOpenPage }) => {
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
        <p className="mx-auto max-w-[1240px] px-4 py-4 text-xs text-slate-500 sm:px-6">
          © {new Date().getFullYear()} Principia · {t('home.footerRights')}
        </p>
      </div>
    </footer>
  );
};
