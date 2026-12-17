import { CS_LECTURES } from './cs';
import { CS_ADVANCED_LECTURES } from './cs2';
import { MATH_LECTURES } from './math';
import { PHYSICS_LECTURES } from './physics';
import { CHEMISTRY_LECTURES } from './chemistry';
import type { Lecture, LectureSubject } from './types';

export * from './types';

export const LECTURES: Lecture[] = [...CS_LECTURES, ...CS_ADVANCED_LECTURES, ...MATH_LECTURES, ...PHYSICS_LECTURES, ...CHEMISTRY_LECTURES];

export function lecturesOf(subject: LectureSubject): Lecture[] {
  return LECTURES.filter((l) => l.subject === subject);
}

export function findLecture(id: string): Lecture | undefined {
  return LECTURES.find((l) => l.id === id);
}
