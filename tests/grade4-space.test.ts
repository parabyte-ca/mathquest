import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { generate } from '../shared/generators/index.js';
import type { Item } from '../shared/items/types.js';

const micro = (JSON.parse(readFileSync('content/microskills.json', 'utf8')) as { microskills: { id: string; prereqs: string[] }[] }).microskills;
const e = micro.filter((m) => m.id.startsWith('MS.G4.E'));
const items = (id: string, tier: number): Item[] => Array.from({ length: 250 }, (_, s) => generate(id, tier, s + 1));
const num = (it: Item): number => (it.answer as { value: number }).value;
const text = (it: Item): string => it.prompt.en.replace(/\$/g, '');

describe('Grade 4 Spatial Sense strand', () => {
  it('has 10 skills on the Spatial Sense placement ladder', () => {
    expect(e.length).toBe(10);
    const ladder = (JSON.parse(readFileSync('content/placement.json', 'utf8')) as { ladders: Record<string, string[]> }).ladders['4.E']!;
    expect([...ladder].sort()).toEqual(e.map((m) => m.id).sort());
    for (const m of e) for (const p of m.prereqs.filter((x) => x.startsWith('MS.G4.E'))) expect(ladder.indexOf(p)).toBeLessThan(ladder.indexOf(m.id));
  });

  it('computes area, missing sides and elapsed time correctly', () => {
    for (const tier of [1, 2, 3]) {
      for (const it of items('MS.G4.E2.6.a', tier)) {
        const m = /area of (\d+) square centimetres\. Its \w+ is (\d+) cm/.exec(text(it))!;
        expect(num(it) * Number(m[2]), text(it)).toBe(Number(m[1]));
      }
      for (const it of items('MS.G4.E2.3.a', tier)) {
        const m = /starts at (\d+):(\d+) and ends at (\d+):(\d+)/.exec(text(it))!;
        const mins = (h: number, mm: number): number => ((h % 12) * 60) + mm;
        expect(((mins(Number(m[3]), Number(m[4])) - mins(Number(m[1]), Number(m[2]))) + 720) % 720, text(it)).toBe(num(it));
      }
      for (const it of items('MS.G4.E2.5.a', tier)) {
        const v = it.visual as { rows: number; cols: number };
        expect(num(it)).toBe(v.rows * v.cols);
      }
    }
  });

  it('slides and reflects points correctly', () => {
    for (const tier of [1, 2, 3]) {
      for (const it of items('MS.G4.E1.2.b', tier)) {
        const m = /at \((\d+), (\d+)\)\. It slides (\d+) right(?: and (\d+) up)?\. What is the (first|second)/.exec(text(it))!;
        const x = Number(m[1]) + Number(m[3]), y = Number(m[2]) + Number(m[4] ?? 0);
        expect(num(it), text(it)).toBe(m[5] === 'first' ? x : y);
      }
      for (const it of items('MS.G4.E1.3.a', tier)) {
        const m = /at \((\d+), (\d+)\) is reflected in the (vertical|horizontal) line [xy] = (\d+)/.exec(text(it))!;
        const p = m[3] === 'vertical' ? Number(m[1]) : Number(m[2]);
        expect(num(it), text(it)).toBe(2 * Number(m[4]) - p);
      }
    }
  });
});
