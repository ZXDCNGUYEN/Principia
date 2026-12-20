import { useEffect, useState } from 'react';

/** How the main menu is shown on wide screens: top bar, left sidebar, or both at once. */
export type NavLayout = 'top' | 'side' | 'both';
const KEY = 'principia_nav_layout_v1';
const EVENT = 'principia-nav-layout';
const COLLAPSE_KEY = 'principia_sidebar_collapsed_v1';

export function readNavLayout(): NavLayout {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'top' || v === 'side' || v === 'both') return v;
  } catch { /* ignore */ }
  return 'both';
}

export function setNavLayout(v: NavLayout) {
  try { localStorage.setItem(KEY, v); } catch { /* ignore */ }
  window.dispatchEvent(new Event(EVENT));
}

export function useNavLayout(): NavLayout {
  const [v, setV] = useState<NavLayout>(readNavLayout);
  useEffect(() => {
    const on = () => setV(readNavLayout());
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
  return v;
}

export function useSidebarCollapsed(): [boolean, (v: boolean) => void] {
  const [v, setV] = useState(() => {
    try { return localStorage.getItem(COLLAPSE_KEY) === '1'; } catch { return false; }
  });
  return [v, (next: boolean) => { setV(next); try { localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0'); } catch { /* ignore */ } }];
}
