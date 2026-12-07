import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { generate, GENERATORS } from '../shared/generators/index.js';
import type { Item } from '../shared/items/types.js';

// Independent check of the Grade 3 Number generators: each test reads the English prompt (or the picture) of a generated item,
// recomputes the answer by a different method and compares it with the stored answer. Structure, text and wrong-answer rules for
// every generator are covered in generators.test.ts.

const SEEDS = 250;
const clean = (s: string): string => s.replace(/\\,/g, '').replace(/\{,\}/g, '.').replace(/\\ /g, ' ').replace(/\\square/g, 'Q').replace(/\$/g, '');
const nums = (s: string): number[] => [...clean(s).matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
const val = (it: Item): number => (it.answer as { value: number }).value;
const idx = (it: Item): number => (it.answer as { index: number }).index;
const each = (skill: string, tiers: number[], fn: (it: Item, tier: number) => void): void => {
  for (const tier of tiers) for (let seed = 1; seed <= SEEDS; seed++) fn(generate(skill, tier, seed), tier);
};

const micro = (JSON.parse(readFileSync('content/microskills.json', 'utf8')) as { microskills: { id: string; prereqs: string[] }[] }).microskills;
const g3 = micro.filter((m) => m.id.startsWith('MS.G3.B'));

describe('Grade 3 Number content is wired up', () => {
  it('has a generator for every Grade 3 micro-skill, and no generator without one', () => {
    expect(g3.length).toBe(21);
    for (const m of g3) expect(GENERATORS[m.id], m.id).toBeDefined();
    for (const id of Object.keys(GENERATORS).filter((k) => k.startsWith('MS.G3.B'))) expect(g3.map((m) => m.id), id).toContain(id);
  });

  it('puts the placement ladder in prerequisite order and covers every Grade 3 skill once', () => {
    const ladder = (JSON.parse(readFileSync('content/placement.json', 'utf8')) as { ladders: Record<string, string[]> }).ladders['3']!;
    expect([...ladder].sort()).toEqual(g3.map((m) => m.id).sort());
    for (const m of g3) for (const p of m.prereqs) expect(ladder.indexOf(p), `${m.id} comes before its prerequisite ${p}`).toBeLessThan(ladder.indexOf(m.id));
  });

  it('ties every skill to a Grade 3 expectation that exists', () => {
    const exps = new Set((JSON.parse(readFileSync('content/curriculum.json', 'utf8')) as { expectations: { code: string }[] }).expectations.map((e) => e.code));
    for (const m of g3) expect(exps.has((m as unknown as { expectation: string }).expectation), m.id).toBe(true);
  });
});

describe('Grade 3 number generators compute correct answers', () => {
  it('reads base-ten blocks', () => {
    each('MS.G3.B1.1.a', [1, 2, 3], (it) => {
      const v = it.visual as { thousands: number; hundreds: number; tens: number; ones: number };
      expect(v.thousands).toBe(0);
      const base = v.hundreds * 100 + v.tens * 10 + v.ones;
      const extra = /one more hundred/.test(it.prompt.en) ? 100 : /one more ten/.test(it.prompt.en) ? 10 : 0;
      expect(val(it)).toBe(base + extra);
      expect(val(it)).toBeLessThanOrEqual(1000);
    });
  });

  it('writes a number from its parts', () => {
    each('MS.G3.B1.1.b', [1, 2, 3], (it) => {
      const p = it.prompt.en;
      if (/How many tens/.test(p)) { expect(val(it)).toBe(Math.floor(nums(p)[0]! / 10)); return; }
      const parts: Record<string, number> = { hundreds: 100, tens: 10, ones: 1 };
      const total = [...p.matchAll(/(\d+) (hundreds|tens|ones)/g)].reduce((s, m) => s + Number(m[1]) * parts[m[2]!]!, 0);
      expect(val(it)).toBe(total);
    });
  });

  it('compares and orders numbers', () => {
    each('MS.G3.B1.2.a', [1, 2], (it) => {
      const [a, b] = nums(it.prompt.en.replace('Which symbol makes this true?', ''));
      expect(idx(it)).toBe(a! < b! ? 0 : a! > b! ? 1 : 2);
    });
    each('MS.G3.B1.2.a', [3], (it) => {
      const vals = (it.options ?? []).map((o) => Number(clean(o.en).replace(/\s/g, '')));
      const order = (it.answer as unknown as { order: number[] }).order;
      const sorted = order.map((i) => vals[i]!);
      expect(sorted).toEqual([...vals].sort((x, y) => x - y));
    });
  });

  it('rounds to the nearest ten or hundred', () => {
    each('MS.G3.B1.3.a', [1, 2, 3], (it) => {
      const x = nums(it.prompt.en)[0]!;
      const unit = /hundred/.test(it.prompt.en) ? 100 : 10;
      expect(val(it)).toBe(Math.round(x / unit) * unit);
    });
  });

  it('finds the missing number when counting by 50s, 100s and 200s', () => {
    each('MS.G3.B1.4.a', [1, 2, 3], (it) => {
      const raw = clean(it.prompt.en).replace('What number is missing?', '').trim().split(/,\s*/).map((x) => x.replace(/\s/g, ''));
      const seq = raw.map((x) => (x === 'Q' ? NaN : Number(x)));
      const known = seq.filter((x) => !Number.isNaN(x));
      const gap = seq.findIndex((x) => Number.isNaN(x));
      const at = seq.findIndex((x, i) => !Number.isNaN(x) && !Number.isNaN(seq[i + 1]!));
      const step = seq[at + 1]! - seq[at]!;
      expect([50, 100, 200]).toContain(step);
      expect(known.length).toBe(seq.length - 1);
      expect(val(it)).toBe(gap === 0 ? seq[1]! - step : seq[gap - 1]! + step);
    });
  });

  it('shares items fairly', () => {
    each('MS.G3.B1.6.a', [1, 2, 3], (it) => {
      const [total, kids] = nums(it.prompt.en);
      expect(val(it)).toBe(Math.floor(total! / kids!));
      expect(total!).toBeLessThanOrEqual(20);
    });
  });

  it('finds equivalent fractions', () => {
    each('MS.G3.B1.7.a', [1, 2, 3], (it) => {
      const m = /\\frac\{(\d+|\\square)\}\{(\d+|\\square)\} = \\frac\{(\d+|\\square)\}\{(\d+|\\square)\}/.exec(it.prompt.en);
      expect(m, it.prompt.en).not.toBeNull();
      const [a, b, c, d] = m!.slice(1, 5).map((x) => (x === '\\square' ? NaN : Number(x)));
      const missing = [a, b, c, d].findIndex(Number.isNaN);
      const known = [a, b, c, d];
      if (missing === 2) expect(val(it)).toBe((a! * d!) / b!);
      else if (missing === 3) expect(val(it)).toBe((b! * c!) / a!);
      else expect(missing).toBeGreaterThanOrEqual(2);
      void known;
    });
  });

  it('uses multiplication and division as opposites', () => {
    each('MS.G3.B2.1.a', [1, 2], (it) => { const [a, p] = nums(it.prompt.en); expect(a! * val(it)).toBe(p); });
    each('MS.G3.B2.1.a', [3], (it) => { const [a, , p] = nums(it.prompt.en); expect(val(it) * a!).toBe(p); });
  });

  it('knows the facts of 2, 5 and 10', () => {
    each('MS.G3.B2.2.a', [1, 2, 3], (it) => {
      const [x, y] = nums(it.prompt.en);
      expect([2, 5, 10]).toContain(it.visual ? (it.visual as { per: number }).per : Math.min(x!, y!) <= 10 && [2, 5, 10].includes(x!) ? x! : y!);
      expect(val(it)).toBe(x! * y!);
    });
    each('MS.G3.B2.2.b', [1, 2, 3], (it) => {
      const [n, d] = nums(it.prompt.en);
      expect(val(it) * d!).toBe(n);
      expect([2, 5, 10]).toContain(d);
    });
  });

  it('adds and subtracts in the head, and estimates', () => {
    each('MS.G3.B2.3.a', [1, 2, 3], (it) => {
      const [a, b] = nums(it.prompt.en.replace(/Think of a friendly number\./, ''));
      expect(val(it)).toBe(/-/.test(clean(it.prompt.en).replace(/\d-\d/g, '')) && !/\+/.test(it.prompt.en) ? a! - b! : a! + b!);
    });
    each('MS.G3.B2.3.b', [1, 2], (it, tier) => {
      const [a, b] = nums(it.prompt.en);
      const unit = tier === 1 ? 10 : 100;
      const r = (x: number): number => Math.round(x / unit) * unit;
      expect(val(it)).toBe(/ - /.test(clean(it.prompt.en)) ? r(a!) - r(b!) : r(a!) + r(b!));
    });
  });

  it('regroups, adds and subtracts to 1000', () => {
    each('MS.G3.B2.4.a', [2], (it) => { const [a, b] = nums(it.prompt.en); expect(val(it)).toBe(a! + b!); expect((a! % 10) + (b! % 10)).toBeGreaterThanOrEqual(10); });
    each('MS.G3.B2.4.a', [3], (it) => { const [a, b] = nums(it.prompt.en); expect(val(it)).toBe(a! - b!); expect(a! % 10).toBeLessThan(b! % 10); });
    each('MS.G3.B2.5.a', [1, 2, 3], (it) => { const [a, b] = nums(it.prompt.en); expect(val(it)).toBe(a! + b!); expect(a! + b!).toBeLessThanOrEqual(1000); });
    each('MS.G3.B2.5.b', [1, 2, 3], (it) => { const [a, b] = nums(it.prompt.en); expect(val(it)).toBe(a! - b!); expect(b!).toBeLessThan(a!); });
  });

  it('multiplies and divides with arrays', () => {
    each('MS.G3.B2.6.a', [1, 2, 3], (it) => { const [r, c] = nums(it.prompt.en); expect(val(it)).toBe(r! * c!); });
    each('MS.G3.B2.6.b', [1, 2, 3], (it) => { const [total, d] = nums(it.prompt.en); expect(val(it) * d!).toBe(total); });
  });

  it('finds one half, one third or one fourth of a group', () => {
    each('MS.G3.B2.7.a', [1, 2, 3], (it) => {
      const d = /half/.test(it.prompt.en) ? 2 : /third/.test(it.prompt.en) ? 3 : 4;
      const total = nums(it.prompt.en).find((n) => n > 4 || (n > 1 && n % d === 0))!;
      expect(val(it) * d).toBe(total);
    });
  });

  it('writes a fraction as repeated unit fractions', () => {
    each('MS.G3.B2.8.a', [1], (it) => {
      const parts = [...it.prompt.en.matchAll(/\\frac\{1\}\{(\d+)\}/g)];
      expect(val(it)).toBe(parts.length);
    });
    each('MS.G3.B2.8.a', [3], (it) => {
      const m = /(\d+) \\times \\frac\{1\}\{(\d+)\}/.exec(it.prompt.en)!;
      const a = it.answer as unknown as { n: number; d: number };
      expect(a.n).toBe(Number(m[1]));
      expect(a.d).toBe(Number(m[2]));
    });
  });

  it('scales up with the ratios 1 to 2, 1 to 5 and 1 to 10', () => {
    each('MS.G3.B2.9.a', [1, 2], (it) => {
      const [, per, k] = nums(it.prompt.en);
      expect([2, 5, 10]).toContain(per);
      expect(val(it)).toBe(per! * k!);
    });
    each('MS.G3.B2.9.a', [3], (it) => {
      const [, per, n] = nums(it.prompt.en);
      expect(val(it) * per!).toBe(n);
    });
  });
});
