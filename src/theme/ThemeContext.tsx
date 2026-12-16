import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'light' | 'dark';
export type ThemePalette = 'cobalt' | 'botanical' | 'archival';

export const PALETTES: Array<{ id: ThemePalette; swatch: string }> = [
  { id: 'cobalt', swatch: '#1D4ED8' },
  { id: 'botanical', swatch: '#0F7A5A' },
  { id: 'archival', swatch: '#B45309' },
];

const STORAGE_KEY = 'principia_theme_v1';

interface ThemeState {
  mode: ThemeMode;
  palette: ThemePalette;
}

interface ThemeContextValue extends ThemeState {
  setMode: (mode: ThemeMode) => void;
  setPalette: (palette: ThemePalette) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isMode(v: unknown): v is ThemeMode {
  return v === 'light' || v === 'dark';
}
function isPalette(v: unknown): v is ThemePalette {
  return v === 'cobalt' || v === 'botanical' || v === 'archival';
}

function readInitial(): ThemeState {
  const fallback: ThemeState = {
    mode: typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    palette: 'cobalt',
  };
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    return {
      mode: isMode(raw?.mode) ? raw.mode : fallback.mode,
      palette: isPalette(raw?.palette) ? raw.palette : fallback.palette,
    };
  } catch {
    return fallback;
  }
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ThemeState>(readInitial);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.mode = state.mode;
    root.dataset.palette = state.palette;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable */
    }
  }, [state]);

  const setMode = useCallback((mode: ThemeMode) => setState((s) => ({ ...s, mode })), []);
  const setPalette = useCallback((palette: ThemePalette) => setState((s) => ({ ...s, palette })), []);

  const value = useMemo(() => ({ ...state, setMode, setPalette }), [state, setMode, setPalette]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
