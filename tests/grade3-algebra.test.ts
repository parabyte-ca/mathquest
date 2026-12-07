import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { generate } from '../shared/generators/index.js';
import type { Item } from '../shared/items/types.js';

const micro = (JSON.parse(readFileSync('content/microskills.json', 'utf8')) as { microskills: { id: string; prereqs: string[] }[] }).microskills;
const c = micro.filter((m) => m.id.startsWith('MS.G3.C'));
const items = (id: string, tier: number): Item[] => Array.from({ length: 250 }, (_, s) => generate(id, tier, s + 1));
const num = (it: Item): number => (it.answer as { value: number }).value;
const idx = (it: Item): number => (it.answer as { index: number }).index;
const plain = (s: string): string => s.replace(/\$/g, '').replace(/\\,/g, '').replace(/\\ /g, ' ').replace(/\\\\/g, '\\');
const nums = (s: string): number[] => [...plain(s).matchAll(/\d+/g)].map((m) => Number(m[0]));

describe('Grade 3 Algebra strand', () => {
  it('has 9 skills, each with a generator and a place on the Algebra placement ladder', () => {
    expect(c.length).toBe(9);
    const ladder = (JSON.parse(readFileSync('content/placement.json', 'utf8')) as { ladders: Record<string, string[]> }).ladders['3.C']!;
    expect([...ladder].sort()).toEqual(c.map((m) => m.id).sort());
    for (const m of c) for (const p of m.prereqs) expect(ladder.indexOf(p), `${m.id} before ${p}`).toBeLessThan(ladder.indexOf(m.id));
  });

  it('counts the part of a pattern that repeats', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.C1.1.a', tier)) {
      const colours = it.prompt.en.replace(/^A pattern goes /, '').replace(/, and so on.*$/, '').split(', ');
      const n = num(it);
      expect(colours.length).toBeGreaterThan(n);
      expect(colours.slice(0, n)).toEqual(colours.slice(n, 2 * n));
      for (let k = 1; k < n; k++) expect(colours.slice(0, k)).not.toEqual(colours.slice(k, 2 * k)); // n is the shortest repeat
    }
  });

  it('names the rule of a number pattern', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.C1.1.b', tier)) {
      const seq = nums(it.prompt.en);
      const d = seq[1]! - seq[0]!;
      for (let i = 2; i < seq.length; i++) expect(seq[i]! - seq[i - 1]!).toBe(d);
      const right = it.options![idx(it)]!.en;
      expect(right).toBe(`${d > 0 ? 'Add' : 'Subtract'} ${Math.abs(d)}`);
    }
  });

  it('finds the colour of a far term and the missing number', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.C1.3.a', tier)) {
      const m = /goes (.+), and so on\. What colour is the (\d+)/.exec(it.prompt.en)!;
      const colours = m[1]!.split(', ');
      const n = Number(m[2]);
      let core = 1;
      while (!colours.every((x, i) => x === colours[i % core])) core++;
      expect(it.options![idx(it)]!.en).toBe(colours[(n - 1) % core]);
    }
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.C1.3.b', tier)) {
      const parts = plain(it.prompt.en.replace('What number is missing?', '')).trim().split(/,\s*/);
      const seq = parts.map((x) => (/square/.test(x) ? NaN : Number(x.trim())));
      const g = seq.findIndex(Number.isNaN);
      const at = seq.findIndex((x, i) => !Number.isNaN(x) && !Number.isNaN(seq[i + 1]!));
      const step = seq[at + 1]! - seq[at]!;
      expect(num(it)).toBe(seq[g - 1]! + step);
    }
  });

  it('translates patterns and follows number rules', () => {
    for (const tier of [1, 2]) for (const it of items('MS.G3.C1.2.a', tier)) {
      const m = /Write (\w+) as (\d+) and (\w+) as (\d+)\. What number is the (\d+)/.exec(it.prompt.en)!;
      const k = Number(m[5]);
      expect(num(it)).toBe(k % 2 ? Number(m[2]) : Number(m[4]));
    }
    for (const it of items('MS.G3.C1.2.a', 3)) { const n = nums(it.prompt.en).pop()!; expect(num(it)).toBe(n / 2); }
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.C1.4.a', tier)) {
      expect(num(it)).toBeGreaterThanOrEqual(0);
      expect(num(it)).toBeLessThanOrEqual(1000);
      if (tier === 3) {
        const m = /starts at (\d+) and (adds|subtracts) (\d+) each time\. What is term (\d+)/.exec(plain(it.prompt.en))!;
        const sign = m[2] === 'adds' ? 1 : -1;
        expect(num(it)).toBe(Number(m[1]) + sign * Number(m[3]) * (Number(m[4]) - 1));
      } else {
        const seq = nums(it.prompt.en);
        const d = seq[1]! - seq[0]!;
        expect(num(it)).toBe(seq[seq.length - 1]! + d);
      }
    }
  });

  it('solves for a letter and keeps both sides equal', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.C2.1.a', tier)) {
      const t = plain(it.prompt.en);
      let m = /([a-z]) \+ (\d+) = (\d+)/.exec(t);
      if (m) { expect(num(it) + Number(m[2])).toBe(Number(m[3])); continue; }
      m = /(\d+) - ([a-z]) = (\d+)/.exec(t);
      if (m) { expect(Number(m[1]) - num(it)).toBe(Number(m[3])); continue; }
      const k = /(\d+) \\times ([a-z]) = (\d+)/.exec(t);
      expect(k, t).not.toBeNull();
      expect(Number(k![1]) * num(it)).toBe(Number(k![3]));
    }
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.C2.3.a', tier)) {
      const t = plain(it.prompt.en.replace('What number makes both sides equal?', ''));
      const [lhs, rhs] = t.split('=').map((x) => x.trim());
      const val = (side: string): number => side.split('+').reduce((s, x) => s + (/square/.test(x) ? num(it) : Number(x.trim())), 0);
      expect(val(lhs!)).toBe(val(rhs!));
    }
  });

  it('picks an equal expression', () => {
    const ev = (e: string): number => { const x = plain(e).replace(/\\times/g, '*').replace(/\\div/g, '/'); return Function(`return (${x})`)() as number; };
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.C2.2.a', tier)) {
      const given = /equal to (.+)\?$/.exec(it.prompt.en)![1]!;
      const target = ev(given);
      expect(ev(it.options![idx(it)]!.en)).toBe(target);
      it.options!.forEach((o, i) => { if (i !== idx(it)) expect(ev(o.en), o.en).not.toBe(target); });
    }
  });
});
