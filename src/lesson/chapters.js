// Lesson pages by chapter number. Add a chapter here and give its menu an action 'lesson:N' (see menutree.js).
import { openLesson } from './lesson.js';

export async function openChapterLesson(n) {
  if (n === 7) return openLesson((await import('./ch7.js')).CH7);
  throw new Error(`No lesson for chapter ${n} yet`);
}
