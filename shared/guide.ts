/** The walkthroughs and the Help page. Bump GUIDE_VERSION whenever a feature is added or materially changed, and update the "what's new" items below,
 *  so people who finished an earlier tour are offered the new material once (see docs/skill-updates, release checklist). */
export const GUIDE_VERSION = 1;
export const whatsNewTour = (v: number = GUIDE_VERSION): string => `whatsnew-${v}`;
export const isWhatsNewTour = (s: string): boolean => /^whatsnew-\d{1,3}$/.test(s);

export type GuideKind = 'caregiver' | 'student';

/** Help page topics, in reading order. Text is in the locale files under help.<kind>.<id>.title and .body (students also have .body.y for the younger band). */
export const HELP_TOPICS: Record<GuideKind, readonly string[]> = {
  caregiver: ['start', 'devices', 'progress', 'goals', 'worksheets', 'defaults', 'share', 'look', 'offline', 'data'],
  student: ['practise', 'learn', 'hints', 'tools', 'map', 'rewards', 'voice', 'switch', 'offline'],
};

/** What is new in the current GUIDE_VERSION: help.new.<kind>.<id> in the locale files. */
export const WHATS_NEW: Record<GuideKind, readonly string[]> = {
  caregiver: ['worksheets', 'printed', 'devices', 'theme'],
  student: ['colours', 'switch'],
};

/** Students in Grade 5 and below get the younger wording. */
export const YOUNGER_MAX_GRADE = 5;
