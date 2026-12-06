// Lessons for Grades 3 and 4. The web app loads this group only when one of its lessons is opened.
import type { Lesson } from './types.js';
import { GRADE4_LESSONS } from './grade4.js';

export const LESSONS_G34: Lesson[] = [...GRADE4_LESSONS];
