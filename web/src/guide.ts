import type { Me } from './api';
import { hasKey, t } from './i18n';
import { YOUNGER_MAX_GRADE, type GuideKind } from '../../shared/guide';

export const guideKind = (me: Me): GuideKind => (me.kind === 'student' ? 'student' : 'caregiver');
/** Students in Grade 5 and below read the younger wording. Caregivers always read the one version. */
export const isYounger = (me: Me | null | undefined): boolean => me?.kind === 'student' && me.student.grade <= YOUNGER_MAX_GRADE;
/** The text for a key, taking the younger version (key + ".y") when it exists and the reader is in the younger band. */
export const gt = (key: string, younger: boolean, vars?: Record<string, string | number>): string => t(younger && hasKey(`${key}.y`) ? `${key}.y` : key, vars);
