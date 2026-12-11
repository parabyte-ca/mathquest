import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { generate } from '../shared/generators/index.js';
import type { Item } from '../shared/items/types.js';

// Independent check of the Grade 3 Financial Literacy generators: read the English prompt, recompute the answer, compare.

const micro = (JSON.parse(readFileSync('content/microskills.json', 'utf8')) as { microskills: { id: string; prereqs: string[] }[] }).microskills;
const f = micro.filter((m) => m.id.startsWith('MS.G3.F'));
const items = (id: string, tier: number): Item[] => Array.from({ length: 250 }, (_, s) => generate(id, tier, s + 1));
const num = (it: Item): number => (it.answer as { value: number }).value;
const plain = (s: string): string => s.replace(/\$/g, '').replace(/\\dollar/g, '').replace(/\\,/g, '').replace(/\\ /g, ' ');
const nums = (s: string): number[] => [...plain(s).matchAll(/\d+/g)].map((m) => Number(m[0]));

describe('Grade 3 Financial Literacy strand', () => {
  it('has 4 skills, each on the Financial Literacy ladder in prerequisite order', () => {
    expect(f.length).toBe(4);
    const ladder = (JSON.parse(readFileSync('content/placement.json', 'utf8')) as { ladders: Record<string, string[]> }).ladders['3.F']!;
    expect([...ladder].sort()).toEqual(f.map((m) => m.id).sort());
    for (const m of f) for (const p of m.prereqs.filter((q) => q.startsWith('MS.G3.F'))) expect(ladder.indexOf(p), `${m.id} before ${p}`).toBeLessThan(ladder.indexOf(m.id));
  });

  it('finds change from a bill (bill minus the prices)', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.F1.1.a', tier)) {
      const n = nums(it.prompt.en);
      const bill = n[n.length - 1]!;
      const total = n.slice(0, -1).reduce((a, b) => a + b, 0);
      expect(num(it)).toBe(bill - total);
      expect(num(it)).toBeGreaterThan(0);
    }
  });

  it('finds change in cents from one dollar', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.F1.1.b', tier)) {
      const n = nums(it.prompt.en).filter((x) => x !== 1 && x !== 100);
      expect(num(it)).toBe(100 - n.reduce((a, b) => a + b, 0));
      expect(num(it)).toBeGreaterThan(0);
    }
  });

  it('estimates change by rounding each price to the nearest ten cents', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.F1.1.c', tier)) {
      const m = nums(it.prompt.en).filter((x) => x !== 1 && x !== 100 && x !== 10);
      expect(num(it)).toBe(100 - m.reduce((a, p) => a + Math.round(p / 10) * 10, 0));
      expect(num(it) % 10).toBe(0);
    }
  });

  it('finds how much more money is needed (cost minus what you have)', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.F1.1.d', tier)) {
      const n = nums(it.prompt.en);
      const have = n[0]!;
      const cost = n.slice(1).reduce((a, b) => a + b, 0);
      expect(num(it)).toBe(cost - have);
      expect(num(it)).toBeGreaterThan(0);
    }
  });
});
