import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { generate } from '../shared/generators/index.js';
import type { Item } from '../shared/items/types.js';

// Independent check of the Grade 3 Data generators: each test reads the English prompt of a generated item, recomputes the
// answer by another method and compares it with the stored answer.

const micro = (JSON.parse(readFileSync('content/microskills.json', 'utf8')) as { microskills: { id: string; prereqs: string[] }[] }).microskills;
const d = micro.filter((m) => m.id.startsWith('MS.G3.D'));
const items = (id: string, tier: number): Item[] => Array.from({ length: 250 }, (_, s) => generate(id, tier, s + 1));
const num = (it: Item): number => (it.answer as { value: number }).value;
const idx = (it: Item): number => (it.answer as { index: number }).index;
const plain = (s: string): string => s.replace(/\$/g, '').replace(/\\,/g, '').replace(/\\ /g, ' ');
const nums = (s: string): number[] => [...plain(s).matchAll(/\d+/g)].map((m) => Number(m[0]));
const listOf = (s: string): number[] => nums(/Here is a data set: ([^.]*)\./.exec(plain(s))![1]!);
const mean = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
const modes = (xs: number[]): number[] => { const c = new Map<number, number>(); xs.forEach((x) => c.set(x, (c.get(x) ?? 0) + 1)); const top = Math.max(...c.values()); return [...c].filter(([, v]) => v === top).map(([k]) => k); };

describe('Grade 3 Data strand', () => {
  it('has 10 skills, each with a generator and a place on the Data placement ladder', () => {
    expect(d.length).toBe(10);
    const ladder = (JSON.parse(readFileSync('content/placement.json', 'utf8')) as { ladders: Record<string, string[]> }).ladders['3.D']!;
    expect([...ladder].sort()).toEqual(d.map((m) => m.id).sort());
    for (const m of d) for (const p of m.prereqs) expect(ladder.indexOf(p), `${m.id} before ${p}`).toBeLessThan(ladder.indexOf(m.id));
  });

  it('counts a Venn diagram', () => {
    for (const it of items('MS.G3.D1.1.a', 1)) { const [a, , c] = nums(it.prompt.en); expect(num(it)).toBe(a! + c!); }
    for (const it of items('MS.G3.D1.1.a', 2)) { const [a, b, c, e] = nums(it.prompt.en); expect(num(it)).toBe(a! + b! + c! + e!); }
    for (const it of items('MS.G3.D1.1.a', 3)) { const [total, a, b, c] = nums(it.prompt.en); expect(num(it)).toBe(total! - (a! + b! - c!)); expect(num(it)).toBeGreaterThanOrEqual(1); }
  });

  it('multiplies the choices of a tree diagram', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.D1.1.b', tier)) {
      const parts = /one of each: (.+)\. How many/.exec(plain(it.prompt.en))![1]!.split(', ').map((x) => Number(/^\d+/.exec(x)![0]));
      expect(parts.length).toBe(tier === 3 ? 3 : 2);
      expect(num(it)).toBe(parts.reduce((a, b) => a * b, 1));
    }
  });

  it('reads a frequency table from a list of votes', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.D1.2.a', tier)) {
      const votes = /The votes were: ([^.]*)\./.exec(it.prompt.en)![1]!.split(', ');
      const c = new Map<string, number>();
      votes.forEach((v) => c.set(v, (c.get(v) ?? 0) + 1));
      const q = it.prompt.en.split('. ').pop()!;
      if (tier === 1) { const w = /How many votes did (.+) get\?/.exec(q)![1]!; expect(num(it)).toBe(c.get(w)); }
      else if (tier === 2) { const m = /did (.+) and (.+) get together/.exec(q)!; expect(num(it)).toBe((c.get(m[1]!) ?? 0) + (c.get(m[2]!) ?? 0)); }
      else { const v = [...c.values()]; expect(new Set(v).size).toBe(v.length); expect(num(it)).toBe(Math.max(...v) - Math.min(...v)); }
    }
  });

  it('reads a pictograph by its key', () => {
    for (const it of items('MS.G3.D1.3.a', 1)) { const [k, s] = nums(it.prompt.en.replace(/Room \d+/g, 'Room')); expect(num(it)).toBe(k! * s!); }
    for (const it of items('MS.G3.D1.3.a', 2)) { const [k, s] = nums(it.prompt.en.replace(/Room \d+/g, 'Room')); expect(it.prompt.en).toMatch(/one half symbol/); expect(Number.isInteger(num(it))).toBe(true); expect(num(it)).toBe(k! * s! + k! / 2); }
    for (const it of items('MS.G3.D1.3.a', 3)) { const [k, total] = nums(it.prompt.en.replace(/Room \d+/g, 'Room')); expect(num(it) * k!).toBe(total); }
  });

  it('reads a bar graph with a scale', () => {
    for (const it of items('MS.G3.D1.3.b', 1)) { const n = nums(it.prompt.en); const s = n[0]!; const k = n[n.length - 1]!; expect(num(it)).toBe(k * s); }
    for (const it of items('MS.G3.D1.3.b', 2)) { const s = nums(it.prompt.en)[0]!; const k = Number(/between the (\d+)/.exec(it.prompt.en)![1]); expect(num(it)).toBe(k * s + s / 2); expect(Number.isInteger(num(it))).toBe(true); }
    for (const it of items('MS.G3.D1.3.b', 3)) { const [s, k1, k2] = nums(it.prompt.en); expect(num(it)).toBe(Math.abs(k1! - k2!) * s!); expect(k1).not.toBe(k2); }
  });

  it('finds the mode and counts the modes', () => {
    for (const tier of [1, 2]) for (const it of items('MS.G3.D1.4.a', tier)) { const xs = listOf(it.prompt.en); expect(modes(xs)).toEqual([num(it)]); }
    for (const it of items('MS.G3.D1.4.a', 3)) { const xs = listOf(it.prompt.en); expect(modes(xs).length).toBe(num(it)); }
  });

  it('finds the mean by equal sharing and a missing value', () => {
    for (const tier of [1, 2]) for (const it of items('MS.G3.D1.4.b', tier)) { const xs = nums(/friends have (.*?) (stickers|marbles|cards)\./.exec(plain(it.prompt.en))![1]!); expect(xs.length).toBe(tier === 1 ? 4 : 5); expect(mean(xs)).toBe(num(it)); }
    for (const it of items('MS.G3.D1.4.b', 3)) {
      const text = plain(it.prompt.en);
      const mean5 = Number(/mean of (\d+)/.exec(text)![1]);
      const shown = nums(/Four of them have (.*?)\. How many/.exec(text)![1]!);
      expect(shown.length).toBe(4);
      expect(num(it)).toBe(mean5 * 5 - shown.reduce((a, b) => a + b, 0));
      expect(num(it)).toBeGreaterThanOrEqual(1);
    }
  });

  it('reads a graph and makes a decision', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.D1.5.a', tier)) {
      const text = plain(it.prompt.en);
      const vals = [.../The bars show (.*?)\./.exec(text)![1]!.matchAll(/: (\d+)/g)].map((m) => Number(m[1]));
      expect(vals.length).toBe(3);
      const total = vals.reduce((a, b) => a + b, 0);
      if (tier === 1) expect(num(it)).toBe(Math.max(...vals) - Math.min(...vals));
      else if (tier === 2) expect(num(it)).toBe(total);
      else { const goal = Number(/goal is (\d+)/.exec(text)![1]); expect(num(it)).toBe(goal - total); expect(num(it)).toBeGreaterThan(0); }
    }
  });

  it('uses the five likelihood words correctly', () => {
    const words = ['impossible', 'unlikely', 'equally likely', 'likely', 'certain'];
    for (const it of items('MS.G3.D2.1.a', 3)) {
      const [n, red] = nums(it.prompt.en);
      const want = red === 0 ? 0 : red === n ? 4 : 2 * red! === n! ? 2 : red! / n! < 0.5 ? 1 : 3;
      expect(it.options![idx(it)]!.en).toBe(words[want]);
    }
    const seen = new Set<string>();
    for (const tier of [1, 2]) for (const it of items('MS.G3.D2.1.a', tier)) seen.add(it.options![idx(it)]!.en);
    expect([...seen].sort()).toEqual([...words].sort());
  });

  it('predicts whether the mean and the mode match', () => {
    for (const tier of [1, 3]) for (const it of items('MS.G3.D2.2.a', tier)) {
      const xs = listOf(it.prompt.en);
      const mo = modes(xs);
      expect(mo.length).toBe(1);
      expect(it.options![idx(it)]!.en.startsWith(mean(xs) === mo[0] ? 'Yes' : 'No')).toBe(true);
      expect(Number.isInteger(mean(xs))).toBe(true);
    }
    for (const it of items('MS.G3.D2.2.a', 2)) {
      const t = plain(it.prompt.en);
      const a = nums(/Set A is (.*?)\. Set B/.exec(t)![1]!), b = nums(/Set B is (.*?)\. In which/.exec(t)![1]!);
      const ma = mean(a) === modes(a)[0], mb = mean(b) === modes(b)[0];
      const want = ma && mb ? 'Both sets' : ma ? 'Set A only' : mb ? 'Set B only' : 'Neither set';
      expect(it.options![idx(it)]!.en).toBe(want);
    }
  });
});
