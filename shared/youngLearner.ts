// Supports for the youngest learners: read-aloud on by default, and a caregiver-set "reading help" that makes text and buttons bigger
// and puts a read-aloud button on each question (Grades 1 to 4). Grades 1 and 2 also get "pre-reader" mode: the question is spoken first
// and replayed from one big button. A caregiver can switch any of it off per child.
export const READING_HELP_MAX_GRADE = 4;
export const PRE_READER_MAX_GRADE = 2;

/** The settings a new student starts with. */
export const startingSettings = (grade: number): Record<string, boolean> =>
  grade <= PRE_READER_MAX_GRADE ? { voice: true, autoRead: true, readingHelp: true, preReader: true }
  : grade <= READING_HELP_MAX_GRADE ? { voice: true, autoRead: true, readingHelp: true } : {};
