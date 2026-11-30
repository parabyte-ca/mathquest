import { contrast, paletteById } from './palettes.js';

/** The designs a caregiver can print a certificate in. All use the same ornate border. */
export type CertDesign = 'classic' | 'student' | 'bw';
export const CERT_DESIGNS: readonly CertDesign[] = ['classic', 'student', 'bw'];
export type CertKind = 'goal' | 'badge' | 'level' | 'family';

export interface CertColours { paper: string; ink: string; border: string; accent: string; soft: string; bg: string }

/** Each kind of achievement has its own accent in the classic design. Each is at least 4.5:1 on the classic paper, as it is used for words. */
export const CLASSIC_ACCENT: Record<CertKind, string> = { goal: '#1f5fd6', badge: '#7a4a00', level: '#a84a00', family: '#1b6e3c' };
export const CLASSIC_PAPER = '#fffaf0';

const classic = (kind: CertKind): CertColours => ({ paper: CLASSIC_PAPER, ink: '#1b2d6b', border: '#b8860b', accent: CLASSIC_ACCENT[kind], soft: '#f3e7c4', bg: CLASSIC_PAPER });

/**
 * The colours of a certificate. "Classic" is a gold border on cream paper with navy writing and an accent for the kind of achievement;
 * "student" uses the student's chosen colour (and falls back to classic for a colour too pale to read on white paper, such as Twilight);
 * "bw" is black on white with no tints, for any printer.
 */
export function certColours(design: CertDesign, kind: CertKind, paletteId: string): CertColours {
  if (design === 'bw') return { paper: '#ffffff', ink: '#111111', border: '#111111', accent: '#111111', soft: '#dddddd', bg: '#ffffff' };
  if (design === 'student') {
    const v = paletteById(paletteId)?.vars;
    if (v && contrast(v['--brand'], '#ffffff') >= 4.5 && contrast(v['--ink'], '#ffffff') >= 4.5) {
      return { paper: '#ffffff', ink: v['--ink'], border: v['--brand'], accent: v['--brand'], soft: v['--soft'], bg: v['--blue-soft'] };
    }
  }
  return classic(kind);
}
