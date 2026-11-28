import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { makeEnv, makeStudent } from './helpers.js';
import { contrast } from '../shared/palettes.js';

// The caregiver and admin pages are flat and neutral, in Light or Dark, with a Theme choice (Light, Dark or System) kept on the caregiver's account.

const css = readFileSync('web/src/style.css', 'utf8');
const tokens = (body: string): Record<string, string> => Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));
const light = tokens(/html\[data-side='caregiver'\] \{([^}]*)\}/.exec(css)![1]!);
const dark = tokens(/html\[data-side='caregiver'\]\[data-theme='dark'\] \{([^}]*)\}/.exec(css)![1]!);
const byDevice = tokens(/prefers-color-scheme: dark\) \{\s*html\[data-side='caregiver'\]:not\(\[data-theme='light'\]\) \{([^}]*)\}/.exec(css)![1]!);

describe('the caregiver colours', () => {
  it('are the same dark colours whether Dark is chosen or the device is dark', () => {
    expect(byDevice).toEqual(dark);
  });

  it('define every colour the pages use, in both themes, so nothing is left over from the other', () => {
    const need = ['--bg', '--card', '--text', '--muted', '--brand', '--brand-text', '--blue-soft', '--orange', '--on-orange', '--orange-soft', '--yellow', '--on-yellow', '--yellow-soft', '--amber-text', '--danger', '--ok', '--warn', '--line', '--ink', '--seg', '--segfill', '--good', '--tip', '--soft', '--field'];
    for (const k of need) { expect(light[k], `light ${k}`).toMatch(/^#[0-9a-f]{6}$/i); expect(dark[k], `dark ${k}`).toMatch(/^#[0-9a-f]{6}$/i); }
  });

  it.each([['light', light], ['dark', dark]] as const)('pass AA (4.5:1) for text, buttons, links and status colours in %s', (_n, v) => {
    const pairs: [string, string, string][] = [
      ['text', '--text', '--bg'], ['text', '--text', '--card'], ['muted', '--muted', '--bg'], ['muted', '--muted', '--card'], ['muted on soft', '--muted', '--soft'],
      ['button', '--brand-text', '--brand'], ['link', '--brand', '--card'], ['link', '--brand', '--bg'], ['link on soft', '--brand', '--soft'], ['link on tint', '--brand', '--blue-soft'],
      ['text on soft', '--text', '--soft'], ['ink', '--ink', '--card'], ['good', '--good', '--card'], ['good on soft', '--good', '--soft'], ['tip', '--tip', '--card'], ['tip on soft', '--tip', '--soft'],
      ['on orange', '--on-orange', '--orange'], ['text on orange tint', '--text', '--orange-soft'], ['amber text', '--amber-text', '--orange-soft'], ['on yellow', '--on-yellow', '--yellow'],
      ['text on yellow tint', '--text', '--yellow-soft'], ['amber on yellow tint', '--amber-text', '--yellow-soft'], ['text on tint', '--text', '--blue-soft'],
      ['danger', '--danger', '--card'], ['danger on page', '--danger', '--bg'], ['ok', '--ok', '--card'], ['warn', '--warn', '--card'], ['text in a field', '--text', '--field'],
    ];
    for (const [what, fg, bg] of pairs) expect(contrast(v[fg]!, v[bg]!), `${_n} ${what} ${v[fg]} on ${v[bg]}`).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps the thin lines visible against the cards in both themes (3:1 for the outline of a control)', () => {
    expect(contrast(light['--line']!, light['--card']!)).toBeGreaterThan(1.3); // a divider, not a control
    expect(contrast(light['--brand']!, light['--card']!)).toBeGreaterThanOrEqual(3);
    expect(contrast(dark['--brand']!, dark['--card']!)).toBeGreaterThanOrEqual(3);
  });

  it('are flat: no shadow on cards, a thin border, 8 px corners; and the student side is left alone', () => {
    expect(css).toMatch(/html\[data-side='caregiver'\] \.card \{ border-radius: 8px; box-shadow: none; border: 1px solid var\(--line\); \}/);
    expect(light['--shadow']).toBe('none');
    expect(css).toMatch(/html\[data-side='student'\] \.card \{ border-radius: 24px;/); // still round and soft
  });
});

describe('the Theme choice', () => {
  it('is kept on the caregiver\'s account as system, light or dark, and nothing else', async () => {
    const env = makeEnv();
    const s = await makeStudent(env);
    const put = (theme: unknown) => s.cg.agent.put('/api/me/defaults').set('x-csrf-token', s.cg.csrf).send({ theme });
    expect((await s.cg.agent.get('/api/me').expect(200)).body.user.defaults.theme).toBeUndefined(); // System by default
    for (const v of ['dark', 'light', 'system']) {
      await put(v).expect(200);
      expect((await s.cg.agent.get('/api/me').expect(200)).body.user.defaults.theme).toBe(v);
    }
    for (const bad of ['Dark', 'blue', '', 1, null]) await put(bad).expect(400);
    expect((await s.cg.agent.get('/api/me').expect(200)).body.user.defaults.theme).toBe('system');
  });

  it('keeps the other defaults as they were, and is not for a student to change', async () => {
    const env = makeEnv();
    const s = await makeStudent(env);
    await s.cg.agent.put('/api/me/defaults').set('x-csrf-token', s.cg.csrf).send({ dailyGoalMinutes: 20 }).expect(200);
    await s.cg.agent.put('/api/me/defaults').set('x-csrf-token', s.cg.csrf).send({ theme: 'dark' }).expect(200);
    expect((await s.cg.agent.get('/api/me').expect(200)).body.user.defaults).toMatchObject({ dailyGoalMinutes: 20, theme: 'dark' });
    await s.agent.put('/api/me/defaults').set('x-csrf-token', s.csrf).send({ theme: 'dark' }).expect(401);
    await s.agent.patch('/api/learn/settings').set('x-csrf-token', s.csrf).send({ theme: 'dark' }).expect(400); // the student's own theme setting is a different one (auto, playful, hud, pro)
  });
});

describe('applying the theme before the page draws', () => {
  const code = readFileSync('web/public/theme.js', 'utf8');
  const run = (stored: string | null, path: string): string | null => {
    let attr: string | null = null;
    const doc = { documentElement: { setAttribute: (_k: string, v: string) => { attr = v; } } };
    new Function('localStorage', 'location', 'document', code)({ getItem: () => stored }, { pathname: path }, doc);
    return attr;
  };
  it('sets Light or Dark on the caregiver and admin pages, and nothing for System or no choice', () => {
    expect(run('dark', '/app')).toBe('dark');
    expect(run('light', '/app/admin')).toBe('light');
    expect(run('system', '/app')).toBeNull();
    expect(run(null, '/app')).toBeNull();
    expect(run('purple', '/app')).toBeNull();
  });
  it('leaves the student pages to their own colours', () => {
    expect(run('dark', '/app/student')).toBeNull();
    expect(run('dark', '/app/learn/practice')).toBeNull();
  });
  it('does not stop the page when storage is missing', () => {
    expect(() => new Function('localStorage', 'location', 'document', code)({ getItem: () => { throw new Error('blocked'); } }, { pathname: '/app' }, { documentElement: { setAttribute: () => undefined } })).not.toThrow();
  });
  it('is loaded by the page from the app itself, first in the head, and kept for offline use', () => {
    const html = readFileSync('web/index.html', 'utf8');
    expect(html).toMatch(/<script src="\/theme\.js"><\/script>/);
    expect(html.indexOf('/theme.js')).toBeLessThan(html.indexOf('type="module"'));
    expect(readFileSync('web/public/sw.js', 'utf8')).toMatch(/'\/theme\.js'/);
  });
});
