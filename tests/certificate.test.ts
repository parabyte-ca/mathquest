import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { makeEnv, makeStudent, signIn, addUser } from './helpers.js';
import { contrast, PALETTES } from '../shared/palettes.js';
import { CERT_DESIGNS, CLASSIC_ACCENT, CLASSIC_PAPER, certColours, type CertKind } from '../shared/certificate.js';
import { BORDERS, PAGE, borderSvg } from '../web/src/certBorders.js';

const KINDS: CertKind[] = ['goal', 'badge', 'level', 'family'];

describe('certificate colours', () => {
  it('keeps every word readable on the paper in every design, kind and student colour', () => {
    for (const d of CERT_DESIGNS) for (const k of KINDS) for (const p of [...PALETTES.map((x) => x.id), 'palette-unknown']) {
      const c = certColours(d, k, p);
      expect(contrast(c.ink, c.paper), `${d} ${k} ${p} ink`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.accent, c.paper), `${d} ${k} ${p} accent`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('is a gold border on cream paper in the classic design, with its own accent for each kind of achievement', () => {
    const accents = new Set(KINDS.map((k) => certColours('classic', k, 'palette-classic').accent));
    expect(accents.size).toBe(KINDS.length);
    for (const k of KINDS) { const c = certColours('classic', k, 'x'); expect(c.border).toBe('#b8860b'); expect(c.paper).toBe(CLASSIC_PAPER); expect(c.accent).toBe(CLASSIC_ACCENT[k]); }
  });

  it('uses the student\'s colour in the student design, and falls back to classic for a colour too pale for white paper', () => {
    const ocean = certColours('student', 'goal', 'palette-ocean');
    expect(ocean.border).toBe(PALETTES.find((p) => p.id === 'palette-ocean')!.vars['--brand']);
    expect(certColours('student', 'goal', 'palette-twilight')).toEqual(certColours('classic', 'goal', ''));
    expect(certColours('student', 'goal', 'no-such-palette')).toEqual(certColours('classic', 'goal', ''));
  });

  it('is plain black on white, with no tint, in the black and white design', () => {
    for (const k of KINDS) expect(certColours('bw', k, 'palette-candy')).toMatchObject({ paper: '#ffffff', ink: '#111111', border: '#111111', accent: '#111111' });
  });
});

describe('certificate borders', () => {
  it('offers only the baroque border for now, and keeps the others ready', () => {
    expect(BORDERS.filter((b) => b.available).map((b) => b.id)).toEqual(['baroque']);
    expect(BORDERS.map((b) => b.id).sort()).toEqual(['baroque', 'deco', 'filigree']);
  });
  it('draws each border as plain shapes in the current colour: no scripts, links, pictures or fixed colours', () => {
    for (const b of BORDERS) {
      const svg = borderSvg(b.id);
      expect(svg.length, b.id).toBeGreaterThan(1500);
      expect(svg, b.id).not.toMatch(/<script|<image|<foreignObject|<text|href=|xlink|javascript:|on\w+=|@import|NaN|undefined/i);
      expect(svg, b.id).toContain('currentColor');
      expect(svg, b.id).not.toMatch(/#[0-9a-f]{3,6}\b/i); // colours come from the design
    }
  });
  it('is drawn on the 11 x 8.5 inch page, and the baroque border has an ornament in each corner and the middle of each edge', () => {
    expect(PAGE).toEqual({ w: 1100, h: 850 });
    const svg = borderSvg('baroque');
    expect((svg.match(/scale\(-1 1\)|scale\(1 -1\)|scale\(-1 -1\)/g) ?? []).length).toBeGreaterThanOrEqual(3 + 4); // three mirrored corners, and mirrored halves of the edge ornaments
    for (const at of [`translate(${PAGE.w / 2} 30)`, `translate(${PAGE.w / 2} ${PAGE.h - 30})`, `translate(30 ${PAGE.h / 2})`, `translate(${PAGE.w - 30} ${PAGE.h / 2})`]) expect(svg).toContain(at);
  });
});

describe('the certificate a caregiver prints', () => {
  async function setup() {
    const env = makeEnv();
    const s = await makeStudent(env);
    return { env, s };
  }
  it('also carries the kind, and the student\'s avatar, frame and colour', async () => {
    const { s } = await setup();
    const r = await s.cg.agent.get(`/api/students/${s.studentId}/certificate?kind=level`).expect(200);
    expect(r.body.kind).toBe('level');
    expect(r.body.look).toEqual({ avatar: expect.stringMatching(/^avatar-/), frame: expect.any(String), palette: expect.stringMatching(/^palette-/) });
    expect(r.body.student).toMatchObject({ displayName: 'Kid', grade: 5, language: 'en' });
    expect(r.body.heading.en).toBe('Level reached');
  });
  it('is still only for the student\'s own caregivers, and only for something earned', async () => {
    const { env, s } = await setup();
    addUser(env, 'other@x.ca');
    const other = await signIn(env, 'other@x.ca');
    await other.agent.get(`/api/students/${s.studentId}/certificate?kind=level`).expect(404);
    await s.cg.agent.get(`/api/students/${s.studentId}/certificate?kind=badge&ref=century`).expect(404);
    await s.cg.agent.get(`/api/students/${s.studentId}/certificate?kind=nonsense`).expect(400);
  });
  it('is printed on a landscape Letter page without changing how the worksheets print', () => {
    const page = readFileSync('web/src/pages/Certificate.tsx', 'utf8');
    expect(page).toContain('@page { size: letter landscape; margin: 0 }');
    expect(page).toMatch(/return \(\) => el\.remove\(\)/); // the rule goes away when the page closes
    expect(readFileSync('web/src/style.css', 'utf8')).not.toMatch(/^@page/m);
  });
});
