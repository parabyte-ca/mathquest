import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { generate, GENERATORS } from '../shared/generators/index.js';
import type { Item } from '../shared/items/types.js';

// Independent check of the Grade 4 Number generators: each test reads the English prompt (or the picture) of a generated item,
// recomputes the answer by a different method and compares it with the stored answer. Structure, text and the wrong-answer rules
// for every generator are covered in generators.test.ts.

const SEEDS = 250;
const clean = (s: string): string => s.replace(/\\,/g, '').replace(/\{,\}/g, '.').replace(/\\ /g, ' ').replace(/\\square/g, 'Q').replace(/\$/g, '');
const nums = (s: string): number[] => [...clean(s).matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
const val = (it: Item): number => (it.answer as { value: number }).value;
const idx = (it: Item): number => (it.answer as { index: number }).index;
const each = (skill: string, tiers: number[], fn: (it: Item, tier: number) => void): void => {
  for (const tier of tiers) for (let seed = 1; seed <= SEEDS; seed++) fn(generate(skill, tier, seed), tier);
};
const close = (a: number, b: number, id = ''): void => expect(Math.abs(a - b), id).toBeLessThan(1e-6);
const frac = (it: Item): { n: number; d: number } => it.answer as { kind: 'fraction'; n: number; d: number };

const micro = (JSON.parse(readFileSync('content/microskills.json', 'utf8')) as { microskills: { id: string; prereqs: string[] }[] }).microskills;
const g4all = micro.filter((m) => m.id.startsWith('MS.G4.'));
const g4 = g4all.filter((m) => m.id.startsWith('MS.G4.B'));

describe('Grade 4 content is wired up', () => {
  it('has a generator for every Grade 4 micro-skill, and no generator without one', () => {
    expect(g4.length).toBe(23);
    for (const m of g4all) expect(GENERATORS[m.id], m.id).toBeDefined();
    for (const id of Object.keys(GENERATORS).filter((k) => k.startsWith('MS.G4.'))) expect(g4all.map((m) => m.id), id).toContain(id);
  });

  it('only lists prerequisites that exist', () => {
    const ids = new Set(micro.map((m) => m.id));
    for (const m of g4all) for (const p of m.prereqs) expect(ids.has(p), `${m.id} needs ${p}`).toBe(true);
  });

  it('puts the placement ladder in prerequisite order and covers every Grade 4 skill once', () => {
    const ladder = (JSON.parse(readFileSync('content/placement.json', 'utf8')) as { ladders: Record<string, string[]> }).ladders['4']!;
    expect([...ladder].sort()).toEqual(g4.map((m) => m.id).sort());
    for (const m of g4) for (const p of m.prereqs) expect(ladder.indexOf(p), `${m.id} comes before its prerequisite ${p}`).toBeLessThan(ladder.indexOf(m.id));
  });
});

describe('Grade 4 number generators compute correct answers', () => {
  it('reads base-ten blocks', () => {
    each('MS.G4.B1.1.a', [1, 2, 3], (it) => {
      const v = it.visual as { thousands: number; hundreds: number; tens: number; ones: number };
      const base = v.thousands * 1000 + v.hundreds * 100 + v.tens * 10 + v.ones;
      const extra = /one more thousand/.test(it.prompt.en) ? 1000 : /one more hundred/.test(it.prompt.en) ? 100 : /one more ten/.test(it.prompt.en) ? 10 : 0;
      expect(val(it)).toBe(base + extra);
      expect(val(it)).toBeLessThanOrEqual(10000);
    });
  });

  it('writes numbers from their parts', () => {
    const PV: Record<string, number> = { thousands: 1000, hundreds: 100, tens: 10, ones: 1 };
    each('MS.G4.B1.1.b', [1, 2, 3], (it) => {
      if (/How many hundreds/.test(it.prompt.en)) { expect(val(it)).toBe(Math.floor(nums(it.prompt.en)[0]! / 100)); return; }
      const parts = [...it.prompt.en.matchAll(/(\d+) (thousands|hundreds|tens|ones)/g)];
      expect(parts.reduce((s, m) => s + Number(m[1]) * PV[m[2]!]!, 0)).toBe(val(it));
    });
  });

  it('compares and orders to 10 000', () => {
    each('MS.G4.B1.2.a', [1, 2], (it) => { const [a, b] = nums(it.prompt.en.split('?').slice(1).join('?')); expect(idx(it)).toBe(a! < b! ? 0 : a! > b! ? 1 : 2); });
    each('MS.G4.B1.2.a', [3], (it) => {
      const v = it.options!.map((o) => nums(o.en)[0]!);
      const order = (it.answer as { order: number[] }).order;
      for (let i = 1; i < order.length; i++) expect(v[order[i]!]!).toBeGreaterThan(v[order[i - 1]!]!);
    });
  });

  it('rounds whole numbers half up', () => {
    each('MS.G4.B1.3.a', [1, 2, 3], (it, tier) => {
      const x = nums(it.prompt.en)[0]!;
      const unit = [0, 10, 100, 1000][tier]!;
      expect(val(it)).toBe(Math.floor((x + unit / 2) / unit) * unit);
    });
  });

  it('names fractions from the bar', () => {
    each('MS.G4.B1.4.a', [1, 2, 3], (it) => { const v = it.visual as { n: number; d: number }; expect(frac(it)).toMatchObject({ n: v.n, d: v.d }); expect(v.d).toBeLessThanOrEqual(10); });
  });

  it('compares fractions from different fair shares', () => {
    each('MS.G4.B1.5.a', [1, 2, 3], (it) => {
      const [a, b] = (it.visual as { bars: { n: number; d: number }[] }).bars as [{ n: number; d: number }, { n: number; d: number }];
      const x = a.n / a.d, y = b.n / b.d;
      expect(idx(it)).toBe(Math.abs(x - y) < 1e-9 ? 2 : x > y ? 0 : 1);
    });
  });

  it('counts by fractions', () => {
    each('MS.G4.B1.6.a', [1, 2, 3], (it) => {
      const shown = [...it.prompt.en.matchAll(/\\frac\{(\d+)\}\{(\d+)\}/g)].map((m) => [Number(m[1]), Number(m[2])] as [number, number]);
      const a = frac(it);
      expect(shown.length).toBe(3);
      shown.forEach(([n, d], i) => { expect(d).toBe(a.d); expect(n).toBe(a.n - 3 + i); });
    });
  });

  it('reads decimal tenths', () => {
    each('MS.G4.B1.7.a', [1], (it) => close(val(it), (it.visual as { tenths: number }).tenths / 10, it.id));
    each('MS.G4.B1.7.a', [2], (it) => { const [w, te] = nums(it.prompt.en) as [number, number]; close(val(it), w + te / 10, it.id); });
    each('MS.G4.B1.7.a', [3], (it) => close(val(it), Math.round(nums(it.prompt.en)[0]! * 10), it.id));
  });

  it('compares and orders decimal tenths', () => {
    each('MS.G4.B1.7.b', [1, 2], (it) => { const [a, b] = nums(it.prompt.en.split('?').slice(1).join('?')); expect(idx(it)).toBe(a! < b! ? 0 : a! > b! ? 1 : 2); });
    each('MS.G4.B1.7.b', [3], (it) => {
      const v = it.options!.map((o) => nums(o.en)[0]!);
      const order = (it.answer as { order: number[] }).order;
      for (let i = 1; i < order.length; i++) expect(v[order[i]!]!).toBeGreaterThan(v[order[i - 1]!]!);
    });
  });

  it('rounds decimals to the nearest whole number, half up', () => {
    each('MS.G4.B1.8.a', [1, 2, 3], (it) => { const x = nums(it.prompt.en)[0]!; expect(val(it)).toBe(Math.floor(x + 0.5 + 1e-9)); });
  });

  it('matches fractions and decimal tenths', () => {
    each('MS.G4.B1.9.a', [1, 3], (it, tier) => {
      if (tier === 1) {
        const dec = nums(it.prompt.en)[0]!;
        expect(it.options![idx(it)]!.en).toBe(`$\\frac{${Math.round(dec * 10)}}{10}$`);
      } else { const dec = nums(it.prompt.en)[0]!; expect(frac(it)).toMatchObject({ n: Math.round(dec * 10), d: 10 }); }
    });
    each('MS.G4.B1.9.a', [2], (it) => {
      const n = nums(it.prompt.en)[0]!;
      close(nums(it.options![idx(it)]!.en)[0]!, n / 10, it.id);
    });
  });

  it('uses properties and the opposite operation', () => {
    each('MS.G4.B2.1.a', [1], (it) => { const [a, b, a2, c] = nums(it.prompt.en) as [number, number, number, number]; expect(a).toBe(a2); expect(val(it)).toBe(a * b + a * c); });
    each('MS.G4.B2.1.a', [2], (it) => { const [a, b, c] = nums(it.prompt.en) as [number, number, number]; expect(val(it)).toBe(a + b * c); });
    each('MS.G4.B2.1.a', [3], (it) => { const [d, q] = nums(it.prompt.en).slice(-2) as [number, number]; expect(val(it) / d).toBe(q); });
  });

  it('knows the multiplication and division facts', () => {
    each('MS.G4.B2.2.a', [1], (it) => { const v = it.visual as { groups: number; per: number }; expect(val(it)).toBe(v.groups * v.per); });
    each('MS.G4.B2.2.a', [2, 3], (it) => { const [a, b] = nums(it.prompt.en) as [number, number]; expect(val(it)).toBe(a * b); });
    each('MS.G4.B2.2.b', [1, 2], (it) => { const [n, d] = nums(it.prompt.en) as [number, number]; expect(val(it) * d).toBe(n); });
    each('MS.G4.B2.2.b', [3], (it) => { const [n, d] = nums(it.prompt.en) as [number, number]; expect(val(it) * d).toBe(n); });
  });

  it('multiplies by 10, 100 and 1000 and divides by 10', () => {
    each('MS.G4.B2.3.a', [1, 2], (it) => { const [a, m] = nums(it.prompt.en) as [number, number]; expect(val(it)).toBe(a * m); expect([10, 100, 1000]).toContain(m); });
    each('MS.G4.B2.3.a', [3], (it) => { const [n] = nums(it.prompt.en) as [number]; expect(val(it) * 10).toBe(n); });
  });

  it('adds and subtracts tenths in your head', () => {
    each('MS.G4.B2.3.b', [1, 2, 3], (it) => {
      const text = clean(it.prompt.en);
      const m = /(\d+(?:\.\d+)?) ([+-]) (\d+(?:\.\d+)?)/.exec(text)!;
      close(val(it), m[2] === '+' ? Number(m[1]) + Number(m[3]) : Number(m[1]) - Number(m[3]), it.id);
      expect(val(it)).toBeGreaterThanOrEqual(0);
    });
  });

  it('adds and subtracts whole numbers to 10 000', () => {
    each('MS.G4.B2.4.a', [1, 2, 3], (it) => {
      const m = /(\d+) ([+-]) (\d+)/.exec(clean(it.prompt.en))!;
      expect(val(it)).toBe(m[2] === '+' ? Number(m[1]) + Number(m[3]) : Number(m[1]) - Number(m[3]));
      expect(val(it)).toBeGreaterThan(0);
      expect(val(it)).toBeLessThanOrEqual(10000);
    });
  });

  it('adds and subtracts decimal tenths', () => {
    each('MS.G4.B2.4.b', [1, 2, 3], (it) => {
      const m = /(\d+(?:\.\d)?) ([+-]) (\d+(?:\.\d)?)/.exec(clean(it.prompt.en))!;
      close(val(it), m[2] === '+' ? Number(m[1]) + Number(m[3]) : Number(m[1]) - Number(m[3]), it.id);
      expect(val(it)).toBeGreaterThan(0);
    });
  });

  it('multiplies by one-digit numbers and by 10, 100 and 1000', () => {
    each('MS.G4.B2.5.a', [1, 2], (it) => { const [a, d] = nums(it.prompt.en) as [number, number]; expect(val(it)).toBe(a * d); });
    each('MS.G4.B2.5.a', [3], (it) => { const [a, b] = nums(it.prompt.en) as [number, number]; expect(val(it)).toBe(a * b); expect([10, 100, 1000]).toContain(b); });
  });

  it('divides by one-digit numbers', () => {
    each('MS.G4.B2.6.a', [1, 2, 3], (it) => { const [n, d] = nums(it.prompt.en) as [number, number]; expect(val(it) * d).toBe(n); expect(d).toBeLessThan(10); });
  });

  it('writes the remainder as a fraction', () => {
    each('MS.G4.B2.6.b', [1, 2, 3], (it) => {
      const [n, d] = nums(it.prompt.en.replace(/Write.*/, '')) as [number, number];
      const a = it.answer as { whole: number; n: number; d: number };
      expect(a.whole * d + a.n).toBe(n);
      expect(a.d).toBe(d);
      expect(a.n).toBeGreaterThan(0);
      expect(a.n).toBeLessThan(d);
    });
  });

  it('relates repeated addition of a unit fraction to multiplication', () => {
    each('MS.G4.B2.7.a', [1], (it) => { const parts = [...it.prompt.en.matchAll(/\\frac\{1\}\{(\d+)\}/g)]; expect(val(it)).toBe(parts.length - 1); });
    each('MS.G4.B2.7.a', [2, 3], (it) => { const [n, d] = [...it.prompt.en.matchAll(/(\d+) \\times \\frac\{1\}\{(\d+)\}/g)].map((m) => [Number(m[1]), Number(m[2])] as [number, number])[0]!; expect(frac(it)).toMatchObject({ n, d }); });
  });

  it('solves whole-number rates', () => {
    each('MS.G4.B2.8.a', [1, 2], (it) => { const [per, k] = nums(it.prompt.en) as [number, number]; expect(val(it)).toBe(per * k); });
    each('MS.G4.B2.8.a', [3], (it) => { const [have, total, want] = nums(it.prompt.en) as [number, number, number]; expect(val(it)).toBe((total / have) * want); expect(Number.isInteger(total / have)).toBe(true); });
  });
});
