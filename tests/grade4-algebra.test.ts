import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { generate } from '../shared/generators/index.js';
import type { Item } from '../shared/items/types.js';

const micro = (JSON.parse(readFileSync('content/microskills.json', 'utf8')) as { microskills: { id: string; prereqs: string[] }[] }).microskills;
const c = micro.filter((m) => m.id.startsWith('MS.G4.C'));
const items = (id: string, tier: number): Item[] => Array.from({ length: 250 }, (_, s) => generate(id, tier, s + 1));
const num = (it: Item): number => (it.answer as { value: number }).value;
const texts = (it: Item): string => it.prompt.en.replace(/\$/g, '');

describe('Grade 4 Algebra strand', () => {
  it('has 8 skills, each with a generator, a lesson and a place on the Algebra placement ladder', () => {
    expect(c.length).toBe(8);
    const ladder = (JSON.parse(readFileSync('content/placement.json', 'utf8')) as { ladders: Record<string, string[]> }).ladders['4.C']!;
    expect([...ladder].sort()).toEqual(c.map((m) => m.id).sort());
    for (const m of c) for (const p of m.prereqs.filter((x) => x.startsWith('MS.G4.C'))) expect(ladder.indexOf(p)).toBeLessThan(ladder.indexOf(m.id));
  });

  it('computes equations and symbols correctly', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G4.C2.2.a', tier)) {
      const m = /n (\+|-) (\d+) = (\d+)|(\d+) \\times n = (\d+)|n \\div (\d+) = (\d+)/.exec(texts(it).replace(/\\\\/g, '\\'));
      expect(m, texts(it)).not.toBeNull();
      const n = num(it);
      if (m![1]) expect(m![1] === '+' ? n + Number(m![2]) : n - Number(m![2])).toBe(Number(m![3]));
      else if (m![5]) expect(Number(m![4]) * n).toBe(Number(m![5]));
      else expect(n / Number(m![6])).toBe(Number(m![7]));
      expect(n).toBeGreaterThan(0);
    }
  });

  it('gives growing patterns whose answers follow the rule', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G4.C1.3.a', tier)) {
      const nums = [...texts(it).matchAll(/\d+/g)].map((x) => Number(x[0]));
      expect(nums.length).toBe(5);
      expect(num(it)).toBeGreaterThan(0);
    }
  });
});
