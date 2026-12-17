import { useCallback, useEffect, useState } from 'react';

const KEY = 'principia_lectures_done_v1';
const EVENT = 'principia-lectures-done';

function read(): Set<string> {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return new Set(Array.isArray(raw) ? raw.filter((x) => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

/** Lectures the learner marked as studied (stored on this device). */
export function useLecturesDone() {
  const [done, setDone] = useState<Set<string>>(read);
  useEffect(() => {
    const sync = () => setDone(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  const toggle = useCallback((id: string) => {
    const next = read();
    if (next.has(id)) next.delete(id);
    else next.add(id);
    localStorage.setItem(KEY, JSON.stringify([...next]));
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return { done, toggle };
}
