/** The walkthroughs and the Help page. Bump that kind's GUIDE_VERSION whenever a feature is added or materially changed, and update the "what's new" items below,
 *  so people who finished an earlier tour are offered the new material once (see docs/skill-updates, release checklist). */
export type GuideKind = 'caregiver' | 'student';
/** Caregivers and students have their own version, so news for one kind is not offered to the other. */
export const GUIDE_VERSION: Record<GuideKind, number> = { caregiver: 6, student: 2 };
export const whatsNewTour = (kind: GuideKind, v: number = GUIDE_VERSION[kind]): string => `whatsnew-${v}`;
export const isWhatsNewTour = (s: string): boolean => /^whatsnew-\d{1,3}$/.test(s);

/** Help page topics, in reading order. Text is in the locale files under help.<kind>.<id>.title and .body (students also have .body.y for the younger band). */
export const HELP_TOPICS: Record<GuideKind, readonly string[]> = {
  caregiver: ['start', 'devices', 'progress', 'goals', 'worksheets', 'defaults', 'share', 'look', 'offline', 'data'],
  student: ['practise', 'learn', 'hints', 'tools', 'sheet', 'map', 'rewards', 'voice', 'switch', 'offline'],
};

/** What is new in the current version of each kind's guide: help.new.<kind>.<id> and news.<kind>.<id>.title|body in the locale files. */
export const WHATS_NEW: Record<GuideKind, readonly string[]> = {
  caregiver: ['grade4', 'readingHelp'],
  student: ['sheet', 'eraser'],
};

/** Students in Grade 5 and below get the younger wording. */
export const YOUNGER_MAX_GRADE = 5;
