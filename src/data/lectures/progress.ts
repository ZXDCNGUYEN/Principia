import { useCallback, useEffect, useState } from 'react';
import { loadStoredToken } from '../../auth/api';
import { practiceApi } from '../../practice/api';

const KEY = 'principia_lectures_done_v1';
const QUIZ_KEY = 'principia_lecture_quiz_v1';
const EVENT = 'principia-lectures-done';

export type QuizScores = Record<string, { best: number; total: number }>;

function read(): Set<string> {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return new Set(Array.isArray(raw) ? raw.filter((x) => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

function write(set: Set<string>) {
  localStorage.setItem(KEY, JSON.stringify([...set]));
  window.dispatchEvent(new Event(EVENT));
}

export function readQuizScores(): QuizScores {
  try {
    const raw = JSON.parse(localStorage.getItem(QUIZ_KEY) ?? '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

export function saveQuizScore(lectureId: string, best: number, total: number) {
  const all = readQuizScores();
  const prev = all[lectureId];
  if (!prev || best > prev.best) all[lectureId] = { best, total };
  localStorage.setItem(QUIZ_KEY, JSON.stringify(all));
  window.dispatchEvent(new Event(EVENT));
}

/** Marks a lecture as studied on this device (the server is updated separately). */
export function markLectureDone(id: string) {
  const next = read();
  if (!next.has(id)) {
    next.add(id);
    write(next);
  }
}

/**
 * Merges lectures studied on this device with the signed-in account, both ways.
 * Called when someone signs in.
 */
export async function syncLecturesWithServer() {
  if (!loadStoredToken()) return;
  const res = await practiceApi.sync([...read()]);
  const merged = read();
  for (const id of res.lectures) merged.add(id);
  write(merged);
  const scores = readQuizScores();
  for (const [id, q] of Object.entries(res.quizzes)) {
    if (!scores[id] || q.best > scores[id].best) scores[id] = { best: q.best, total: q.total };
  }
  localStorage.setItem(QUIZ_KEY, JSON.stringify(scores));
  window.dispatchEvent(new Event(EVENT));
}

/** Lectures the learner marked as studied, plus their best quiz scores. */
export function useLecturesDone() {
  const [done, setDone] = useState<Set<string>>(read);
  const [quiz, setQuiz] = useState<QuizScores>(readQuizScores);
  useEffect(() => {
    const sync = () => {
      setDone(read());
      setQuiz(readQuizScores());
    };
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  const toggle = useCallback((id: string) => {
    const next = read();
    const nowDone = !next.has(id);
    if (nowDone) next.add(id);
    else next.delete(id);
    write(next);
    if (loadStoredToken()) void practiceApi.lecture(id, nowDone).catch(() => undefined);
  }, []);
  return { done, quiz, toggle };
}

const EX_KEY = 'principia_lecture_ex_v1';
export type LectureExercises = Record<string, string[]>;

export function readLectureExercises(): LectureExercises {
  try {
    const raw = JSON.parse(localStorage.getItem(EX_KEY) ?? '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

/** Records that an exercise of a lecture was solved on this device. */
export function markLectureExercise(lectureId: string, exerciseId: string) {
  const all = readLectureExercises();
  const list = new Set(all[lectureId] ?? []);
  if (list.has(exerciseId)) return;
  list.add(exerciseId);
  all[lectureId] = [...list];
  localStorage.setItem(EX_KEY, JSON.stringify(all));
  window.dispatchEvent(new Event(EVENT));
}

export function useLectureExercises() {
  const [ex, setEx] = useState<LectureExercises>(readLectureExercises);
  useEffect(() => {
    const sync = () => setEx(readLectureExercises());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return ex;
}
