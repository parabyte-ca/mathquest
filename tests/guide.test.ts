import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { GUIDE_VERSION, HELP_TOPICS, WHATS_NEW, YOUNGER_MAX_GRADE, isWhatsNewTour, whatsNewTour } from '../shared/guide.js';

const E = JSON.parse(readFileSync('web/src/locales/en.json', 'utf8')) as Record<string, string>;
const F = JSON.parse(readFileSync('web/src/locales/fr.json', 'utf8')) as Record<string, string>;
const tourSteps = (kind: string): string[] => {
  const src = readFileSync('web/src/tour.tsx', 'utf8');
  const block = src.split(`${kind}: [`)[1]!.split('\n  ],')[0]!;
  return [...block.matchAll(/id: '([a-z]+)'/g)].map((m) => m[1]!);
};
const same = (key: string): boolean => E[key] === F[key];

describe('walkthroughs and Help page', () => {
  it('every tour step has a title and a body in both languages', () => {
    for (const kind of ['caregiver', 'student']) {
      const steps = tourSteps(kind);
      expect(steps.length, kind).toBeGreaterThanOrEqual(6);
      expect(steps.length, 'a tour stays short; the Help page holds the detail').toBeLessThanOrEqual(9);
      for (const id of steps) for (const f of ['title', 'body']) for (const pack of [E, F]) expect(pack[`tour.${kind}.${id}.${f}`], `tour.${kind}.${id}.${f}`).toBeTruthy();
    }
  });

  it('every Help topic and every "what is new" item has text in both languages, and students have a younger version of each', () => {
    for (const kind of ['caregiver', 'student'] as const) {
      for (const id of HELP_TOPICS[kind]) {
        for (const pack of [E, F]) {
          expect(pack[`help.${kind}.${id}.title`], `${kind}.${id} title`).toBeTruthy();
          expect(pack[`help.${kind}.${id}.body`], `${kind}.${id} body`).toBeTruthy();
          if (kind === 'student') expect(pack[`help.student.${id}.body.y`], `${id} younger`).toBeTruthy();
        }
      }
      for (const id of WHATS_NEW[kind]) for (const pack of [E, F]) {
        expect(pack[`help.new.${kind}.${id}`], `new ${kind}.${id}`).toBeTruthy();
        if (kind === 'student') expect(pack[`help.new.student.${id}.y`], `new younger ${id}`).toBeTruthy();
      }
    }
  });

  it('younger wording is in French as well, and differs from the older wording', () => {
    for (const k of Object.keys(E).filter((k) => k.endsWith('.y'))) {
      expect(F[k], k).toBeTruthy();
      expect(E[k], k).not.toBe(E[k.slice(0, -2)]);
      expect(same(k), `${k} must be translated`).toBe(false);
    }
  });

  it('the "what is new" tour has a title and a body for every new item, in both languages, with a younger student version', () => {
    for (const kind of ['caregiver', 'student'] as const) {
      expect(WHATS_NEW[kind].length).toBeGreaterThan(0);
      for (const id of WHATS_NEW[kind]) for (const pack of [E, F]) {
        expect(pack[`news.${kind}.${id}.title`], `news ${kind}.${id} title`).toBeTruthy();
        expect(pack[`news.${kind}.${id}.body`], `news ${kind}.${id} body`).toBeTruthy();
        if (kind === 'student') expect(pack[`news.student.${id}.body.y`], `news younger ${id}`).toBeTruthy();
      }
    }
  });

  it('shows a picture for every "what is new" item, and the pictures are decorative, self-contained drawings', () => {
    const src = readFileSync('web/src/newsVisuals.tsx', 'utf8');
    const keys = [...(/NEWS_VISUALS[^{]*\{([^}]*)\}/.exec(src)![1]!).matchAll(/(\w+):/g)].map((m) => m[1]!);
    for (const kind of ['caregiver', 'student'] as const) for (const id of WHATS_NEW[kind]) expect(keys, `a picture for ${kind}.${id}`).toContain(id);
    expect(src).toContain("'aria-hidden': 'true'"); // the words beside a picture say the same, so it is hidden from screen readers
    expect(src).not.toMatch(/<script|<image|href=|xlink|javascript:|<foreignObject/i);
    // shown where the news is: the card, the walkthrough and the Help page
    for (const f of ['web/src/tour.tsx', 'web/src/pages/Help.tsx']) expect(readFileSync(f, 'utf8'), f).toContain('<NewsVisual');
    expect(readFileSync('web/src/tour.tsx', 'utf8').match(/<NewsVisual/g)!.length).toBeGreaterThanOrEqual(2);
  });

  it('gives every orientation step with nothing on the page to point at a picture, apart from the welcome and Learn it first', () => {
    const src = readFileSync('web/src/tour.tsx', 'utf8');
    const visuals = readFileSync('web/src/tourVisuals.tsx', 'utf8');
    const keys = [...(/export const TOUR_VISUALS[^{]*\{([^}]*)\}/.exec(visuals)![1]!).matchAll(/'([a-z]+\.[a-z]+)'/g)].map((m) => m[1]!);
    for (const kind of ['caregiver', 'student']) {
      const block = src.split(`${kind}: [`)[1]!.split('\n  ],')[0]!;
      for (const [, id, rest] of block.matchAll(/\{ id: '([a-z]+)'([^}]*)\}/g)) {
        const pointsAtPage = /target:/.test(rest!);
        const exempt = ['welcome', 'learn'].includes(id!);
        if (!pointsAtPage && !exempt) expect(keys, `a picture for ${kind}.${id}`).toContain(`${kind}.${id}`);
      }
    }
    // the ones chosen to have a picture even though they highlight something, and the ones that are there for the step alone
    for (const k of ['caregiver.devices', 'caregiver.goals', 'caregiver.worksheets', 'caregiver.theme', 'caregiver.share', 'student.hints', 'student.tools', 'student.rewards', 'student.map', 'student.sheet']) expect(keys).toContain(k);
    expect(visuals).toContain("'aria-hidden': 'true'");
    expect(visuals).not.toMatch(/<script|<image|href=|xlink|javascript:|<foreignObject/i);
    expect(src).toContain('<TourVisual');
  });

  it('the main student tour has its own step for working from a printed sheet', () => {
    expect(tourSteps('student')).toContain('sheet');
    expect(tourSteps('caregiver')).toContain('worksheets');
  });

  it('knows the shape of the news tour and who counts as younger', () => {
    expect(whatsNewTour('caregiver')).toBe(`whatsnew-${GUIDE_VERSION.caregiver}`);
    expect(whatsNewTour('student')).toBe(`whatsnew-${GUIDE_VERSION.student}`);
    expect(GUIDE_VERSION).toEqual({ caregiver: 12, student: 2 });
    expect(isWhatsNewTour('whatsnew-1')).toBe(true);
    expect(isWhatsNewTour('whatsnew-')).toBe(false);
    expect(isWhatsNewTour('student')).toBe(false);
    expect(YOUNGER_MAX_GRADE).toBe(5);
  });

  it('the tours mention the features people most need to find', () => {
    const text = JSON.stringify(E);
    for (const phrase of ['QR code', 'family goal', 'Light, Dark or System', 'Switch student', 'printed sheet']) expect(text, phrase).toContain(phrase);
  });
});
