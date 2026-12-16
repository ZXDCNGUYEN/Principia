import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { en, type Dictionary } from './en';
import { vi } from './vi';
import { zh } from './zh';

export type Lang = 'en' | 'vi' | 'zh';

export const LANGUAGES: Array<{ id: Lang; label: string; short: string; htmlLang: string }> = [
  { id: 'en', label: 'English', short: 'EN', htmlLang: 'en' },
  { id: 'vi', label: 'Tiếng Việt', short: 'VI', htmlLang: 'vi' },
  { id: 'zh', label: '中文（简体）', short: '中', htmlLang: 'zh-CN' },
];

const DICTIONARIES: Record<Lang, Dictionary> = { en, vi, zh };
const STORAGE_KEY_LANG = 'principia_ui_lang_v1';

type Join<K, P> = K extends string ? (P extends string ? `${K}.${P}` : never) : never;
type Paths<T> = T extends string
  ? never
  : { [K in keyof T & string]: T[K] extends string ? K : Join<K, Paths<T[K]>> }[keyof T & string];

export type TKey = Paths<Dictionary>;
export type TVars = Record<string, string | number>;
export type TFunction = (key: TKey, vars?: TVars) => string;

export function isLang(value: unknown): value is Lang {
  return value === 'en' || value === 'vi' || value === 'zh';
}

function lookup(dict: Dictionary, key: string): string | undefined {
  let node: unknown = dict;
  for (const part of key.split('.')) {
    if (!node || typeof node !== 'object') return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === 'string' ? node : undefined;
}

export function interpolate(template: string, vars?: TVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match
  );
}

/** Translate outside React (falls back to English, then to the key itself). */
export function translate(lang: Lang, key: TKey | string, vars?: TVars): string {
  const n = vars && typeof vars.n === 'number' ? vars.n : undefined;
  const dict = DICTIONARIES[lang];
  if (n === 1) {
    const singular = lookup(dict, `${key}_one`) ?? lookup(en, `${key}_one`);
    if (singular) return interpolate(singular, vars);
  }
  const value = lookup(dict, key) ?? lookup(en, key) ?? key;
  return interpolate(value, vars);
}

export function detectInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_LANG);
    if (isLang(saved)) return saved;
  } catch {
    // storage unavailable
  }
  const nav = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'en';
  if (nav.startsWith('vi')) return 'vi';
  if (nav.startsWith('zh')) return 'zh';
  return 'en';
}

export function htmlLangOf(lang: Lang): string {
  return LANGUAGES.find((l) => l.id === lang)?.htmlLang ?? 'en';
}

interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: TFunction;
  /** BCP-47 locale for Intl formatting. */
  locale: string;
  formatDate: (value: string | number | Date, opts?: Intl.DateTimeFormatOptions) => string;
  formatNumber: (value: number) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() => detectInitialLang());

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY_LANG, next);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = htmlLangOf(lang);
    document.title = translate(lang, 'meta.title');
  }, [lang]);

  const value = useMemo<I18nContextValue>(() => {
    const locale = htmlLangOf(lang);
    return {
      lang,
      setLang,
      locale,
      t: (key, vars) => translate(lang, key, vars),
      formatDate: (input, opts) => {
        const date = input instanceof Date ? input : new Date(input);
        if (Number.isNaN(date.getTime())) return '';
        return new Intl.DateTimeFormat(locale, opts ?? { dateStyle: 'medium' }).format(date);
      },
      formatNumber: (n) => new Intl.NumberFormat(locale).format(n),
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
