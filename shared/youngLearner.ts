// Supports for the youngest learners (Grades 3 and 4): read-aloud on by default, and a caregiver-set "reading help" that makes
// text and buttons bigger and puts a read-aloud button on each question. A caregiver can switch any of it off per child.
export const READING_HELP_MAX_GRADE = 4;

/** The settings a new student starts with: Grades 3 and 4 begin with read-aloud and reading help on. */
export const startingSettings = (grade: number): Record<string, boolean> =>
  grade <= READING_HELP_MAX_GRADE ? { voice: true, autoRead: true, readingHelp: true } : {};
