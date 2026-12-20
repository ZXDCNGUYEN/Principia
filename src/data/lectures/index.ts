import { CS_LECTURES } from './cs.ts';
import { CS_ADVANCED_LECTURES } from './cs2.ts';
import { MATH_LECTURES } from './math.ts';
import { MATH_ADVANCED_LECTURES } from './math2.ts';
import { PHYSICS_LECTURES } from './physics.ts';
import { CHEMISTRY_LECTURES } from './chemistry.ts';
import { AI_LECTURES } from './ai.ts';
import { EXTRA_LECTURES } from './extra36.ts';
import { EXTRA38_LECTURES } from './extra38.ts';
import { EXTRA39_LECTURES } from './extra39.ts';
import type { Lecture, LectureSubject } from './types';

export * from './types.ts';

export const LECTURES: Lecture[] = [...CS_LECTURES, ...CS_ADVANCED_LECTURES, ...MATH_LECTURES, ...MATH_ADVANCED_LECTURES, ...PHYSICS_LECTURES, ...CHEMISTRY_LECTURES, ...AI_LECTURES, ...EXTRA_LECTURES, ...EXTRA38_LECTURES, ...EXTRA39_LECTURES];

export function lecturesOf(subject: LectureSubject): Lecture[] {
  return LECTURES.filter((l) => l.subject === subject);
}

export function findLecture(id: string): Lecture | undefined {
  return LECTURES.find((l) => l.id === id);
}
