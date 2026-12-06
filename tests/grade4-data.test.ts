import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { generate } from '../shared/generators/index.js';
import type { Item } from '../shared/items/types.js';

const micro = (JSON.parse(readFileSync('content/microskills.json', 'utf8')) as { microskills: { id: string; prereqs: string[] }[] }).microskills;
const d = micro.filter((m) => m.id.startsWith('MS.G4.D'));
const items = (id: string, tier: number): Item[] => Array.from({ length: 250 }, (_, s) => generate(id, tier, s + 1));
const num = (it: Item): number => (it.answer as { value: number }).value;
const plain = (it: Item): string => it.prompt.en.replace(/\$/g, '').replace(/\\quad/g, ';').replace(/\\mid/g, '|').replace(/\\,|\\ /g, ' ');

describe('Grade 4 Data strand', () => {
  it('has 7 skills on the Data placement ladder', () => {
    expect(d.length).toBe(7);
    const ladder = (JSON.parse(readFileSync('content/placement.json', 'utf8')) as { ladders: Record<string, string[]> }).ladders['4.D']!;
    expect([...ladder].sort()).toEqual(d.map((m) => m.id).sort());
    for (const m of d) for (const p of m.prereqs.filter((x) => x.startsWith('MS.G4.D'))) expect(ladder.indexOf(p)).toBeLessThan(ladder.indexOf(m.id));
  });

  it('computes mode, median and mean correctly', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G4.D1.5.a', tier)) {
      const xs = (/data set: ([\d, ]+)\./.exec(plain(it))![1]!.match(/\d+/g) ?? []).map(Number);
      const sorted = [...xs].sort((a, b) => a - b);
      const want = tier === 1 ? [...xs].sort((a, b) => xs.filter((x) => x === b).length - xs.filter((x) => x === a).length)[0]! : tier === 2 ? sorted[(sorted.length - 1) / 2]! : xs.reduce((a, b) => a + b, 0) / xs.length;
      expect(num(it), plain(it)).toBe(want);
    }
  });

  it('reads stem-and-leaf plots and frequency tables correctly', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G4.D1.2.b', tier)) {
      const rows = [...plain(it).matchAll(/(\d) \| ((?:\d ?)+)(?=;|\.)/g)].filter((m) => !/means/.test(m[0]));
      const vals = rows.flatMap((m) => m[2]!.trim().split(/\s+/).map((l) => Number(m[1]) * 10 + Number(l)));
      expect(vals.length).toBeGreaterThan(1);
      const a = num(it);
      expect([vals.length, Math.max(...vals), Math.max(...vals) - Math.min(...vals)], plain(it)).toContain(a);
    }
    for (const tier of [1, 2, 3]) for (const it of items('MS.G4.D1.2.a', tier)) expect(num(it), plain(it)).toBeGreaterThan(0);
  });
});
