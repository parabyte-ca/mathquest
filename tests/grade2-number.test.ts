import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { generate } from '../shared/generators/index.js';
import type { Item } from '../shared/items/types.js';

// Independent check of the Grade 2 Number generators: read the English prompt, recompute the answer, compare.
const micro = (JSON.parse(readFileSync('content/microskills.json', 'utf8')) as { microskills: { id: string; prereqs: string[] }[] }).microskills;
const b = micro.filter((m) => m.id.startsWith('MS.G2.B'));
const items = (id: string, tier: number): Item[] => Array.from({ length: 200 }, (_, s) => generate(id, tier, s + 1));
const num = (it: Item): number => (it.answer as { value: number }).value;
const idx = (it: Item): number => (it.answer as { index: number }).index;
const nums = (s: string): number[] => [...s.replace(/\$/g, '').matchAll(/\d+/g)].map((m) => Number(m[0]));

describe('Grade 2 Number strand', () => {
  it('has 16 skills on the Grade 2 ladder in prerequisite order', () => {
    expect(b.length).toBe(16);
    const ladder = (JSON.parse(readFileSync('content/placement.json', 'utf8')) as { ladders: Record<string, string[]> }).ladders['2']!;
    expect([...ladder].sort()).toEqual(b.map((m) => m.id).sort());
    for (const m of b) for (const p of m.prereqs) expect(ladder.indexOf(p), `${m.id} before ${p}`).toBeLessThan(ladder.indexOf(m.id));
  });

  it('adds and subtracts facts to 20', () => {
    for (const tier of [1, 2, 3]) {
      for (const it of items('MS.G2.B2.2.a', tier)) { const n = nums(it.prompt.en); expect(num(it)).toBe(n[0]! + n[1]!); }
      for (const it of items('MS.G2.B2.2.b', tier)) { const n = nums(it.prompt.en); expect(num(it)).toBe(n[0]! - n[1]!); }
    }
  });

  it('adds and subtracts in stories to 100', () => {
    for (const tier of [1, 2, 3]) {
      for (const it of items('MS.G2.B2.4.a', tier)) { const n = nums(it.prompt.en); expect(num(it)).toBe(n[0]! + n[1]!); expect(num(it)).toBeLessThanOrEqual(100); }
      for (const it of items('MS.G2.B2.4.b', tier)) { const n = nums(it.prompt.en); expect(num(it)).toBe(n[0]! - n[1]!); expect(num(it)).toBeGreaterThan(0); }
    }
  });

  it('counts by 20s, 25s and 50s to 200 at most', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G2.B1.4.a', tier)) {
      const n = nums(it.prompt.en); const step = n[0]!; const seq = n.slice(1);
      expect(seq[3]! - seq[2]!).toBe(step);
      expect(num(it)).toBe(seq[3]! + step);
      expect(num(it)).toBeLessThanOrEqual(200);
    }
  });

  it('tells even from odd', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G2.B1.5.a', tier)) {
      const n = nums(it.prompt.en)[0]!;
      expect(it.options![idx(it)]!.en).toBe(n % 2 === 0 ? 'even' : 'odd');
    }
  });

  it('shares equally and in equal groups', () => {
    for (const tier of [1, 2, 3]) {
      for (const it of items('MS.G2.B2.6.a', tier)) { const n = nums(it.prompt.en); expect(n[0]! % n[1]!).toBe(0); expect(num(it)).toBe(n[0]! / n[1]!); }
      for (const it of items('MS.G2.B2.5.a', tier)) { const n = nums(it.prompt.en); expect(num(it)).toBe(n[0]! * n[1]!); }
    }
  });
});
