import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { generate } from '../shared/generators/index.js';
import type { Item } from '../shared/items/types.js';

const micro = (JSON.parse(readFileSync('content/microskills.json', 'utf8')) as { microskills: { id: string; prereqs: string[] }[] }).microskills;
const f = micro.filter((m) => m.id.startsWith('MS.G4.F'));
const items = (id: string, tier: number): Item[] => Array.from({ length: 250 }, (_, s) => generate(id, tier, s + 1));
const num = (it: Item): number => (it.answer as { value: number }).value;
const text = (it: Item): string => it.prompt.en.replace(/\$/g, '').replace(/\\,/g, '');
const dollars = (s: string): number[] => [...s.matchAll(/(\d+)\s*(?:dollars)?/g)].map((m) => Number(m[1]));

describe('Grade 4 Financial Literacy strand', () => {
  it('has 6 skills on the Financial Literacy placement ladder', () => {
    expect(f.length).toBe(6);
    const ladder = (JSON.parse(readFileSync('content/placement.json', 'utf8')) as { ladders: Record<string, string[]> }).ladders['4.F']!;
    expect([...ladder].sort()).toEqual(f.map((m) => m.id).sort());
    for (const m of f) for (const p of m.prereqs.filter((x) => x.startsWith('MS.G4.F'))) expect(ladder.indexOf(p)).toBeLessThan(ladder.indexOf(m.id));
  });

  it('totals, change and savings add up', () => {
    const amounts = (it: Item): number[] => [...it.prompt.en.matchAll(/\\dollar (\d+)/g)].map((m) => Number(m[1]));
    for (const tier of [1, 2, 3]) {
      for (const it of items('MS.G4.F1.2.b', tier)) {
        const a = amounts(it);
        const bill = a[a.length - 1]!;
        expect(num(it), text(it)).toBe(bill - a.slice(0, -1).reduce((x, y) => x + y, 0));
        expect(num(it)).toBeGreaterThan(0);
      }
      for (const it of items('MS.G4.F1.2.a', tier)) expect(num(it), text(it)).toBe(amounts(it).reduce((x, y) => x + y, 0));
      for (const it of items('MS.G4.F1.4.a', tier)) {
        const a = amounts(it);
        if (a.length === 2) expect(num(it)).toBe(a[0]! - a[1]!);
        else expect(num(it) * (a[0]! - a[1]!)).toBe(a[2]);
      }
    }
  });
});
