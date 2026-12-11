import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { generate } from '../shared/generators/index.js';
import type { Item } from '../shared/items/types.js';

// Independent check of the Grade 3 Spatial Sense generators: each test reads the English prompt of a generated item,
// recomputes the answer by another method and compares it with the stored answer.

const micro = (JSON.parse(readFileSync('content/microskills.json', 'utf8')) as { microskills: { id: string; prereqs: string[] }[] }).microskills;
const e = micro.filter((m) => m.id.startsWith('MS.G3.E'));
const items = (id: string, tier: number): Item[] => Array.from({ length: 250 }, (_, s) => generate(id, tier, s + 1));
const num = (it: Item): number => (it.answer as { value: number }).value;
const idx = (it: Item): number => (it.answer as { index: number }).index;
const plain = (s: string): string => s.replace(/\$/g, '').replace(/\\,/g, '').replace(/\\ /g, ' ');
const nums = (s: string): number[] => [...plain(s).matchAll(/\d+/g)].map((m) => Number(m[0]));
const pick = (it: Item): string => it.options![idx(it)]!.en;

describe('Grade 3 Spatial Sense strand', () => {
  it('has 17 skills, each with a generator and a place on the Spatial Sense placement ladder', () => {
    expect(e.length).toBe(17);
    const ladder = (JSON.parse(readFileSync('content/placement.json', 'utf8')) as { ladders: Record<string, string[]> }).ladders['3.E']!;
    expect([...ladder].sort()).toEqual(e.map((m) => m.id).sort());
    for (const m of e) for (const p of m.prereqs) expect(ladder.indexOf(p), `${m.id} before ${p}`).toBeLessThan(ladder.indexOf(m.id));
  });

  it('counts faces, edges and vertices (and Euler: V - E + F = 2)', () => {
    const FEV: Record<string, [number, number, number]> = { cube: [6, 12, 8], 'rectangular prism': [6, 12, 8], 'square pyramid': [5, 8, 5], 'triangular prism': [5, 9, 6], 'triangular pyramid': [4, 6, 4], 'pentagonal prism': [7, 15, 10], 'pentagonal pyramid': [6, 10, 6], 'hexagonal prism': [8, 18, 12], 'hexagonal pyramid': [7, 12, 7] };
    for (const [name, [f, ed, v]] of Object.entries(FEV)) expect(v - ed + f, name).toBe(2);
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.E1.1.a', tier)) {
      const m = /How many (faces|edges|vertices) does a (.+) have\?/.exec(it.prompt.en)!;
      const [f, ed, v] = FEV[m[2]!]!;
      expect(num(it)).toBe(m[1] === 'faces' ? f : m[1] === 'edges' ? ed : v);
    }
  });

  it('finds the shapes among the faces, and the faces of joined cubes', () => {
    const SHAPES: Record<string, Record<string, number>> = {
      'square pyramid': { triangles: 4, squares: 1 }, cube: { squares: 6 }, 'triangular prism': { triangles: 2, rectangles: 3 }, 'triangular pyramid': { triangles: 4 },
      'pentagonal prism': { rectangles: 5, pentagons: 2 }, 'hexagonal prism': { rectangles: 6, hexagons: 2 }, 'hexagonal pyramid': { triangles: 6 }, 'pentagonal pyramid': { triangles: 5, pentagons: 1 },
    };
    for (const tier of [1, 2]) for (const it of items('MS.G3.E1.2.a', tier)) {
      const m = /How many (\w+) are the faces of a (.+)\?/.exec(it.prompt.en)!;
      expect(num(it)).toBe(SHAPES[m[2]!]![m[1]!]);
    }
    for (const it of items('MS.G3.E1.2.a', 3)) { const [n] = nums(it.prompt.en); expect(num(it)).toBe(n! === 1 ? 6 : 2 * 1 + 4 * n!); }
  });

  it('counts congruent faces from the side lengths', () => {
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.E1.3.a', tier)) {
      const [l, w, h] = nums(it.prompt.en);
      const key = (a: number, b: number): string => `${Math.min(a, b)}x${Math.max(a, b)}`;
      const faces = [key(l!, w!), key(l!, w!), key(l!, h!), key(l!, h!), key(w!, h!), key(w!, h!)];
      const which = /congruent to the (\w+) face/.exec(it.prompt.en)![1]!;
      const target = faces[['top', 'front', 'side'].indexOf(which) * 2]!;
      expect(num(it)).toBe(faces.filter((x) => x === target).length);
      expect([2, 4, 6]).toContain(num(it));
    }
  });

  it('turns half- and quarter-turns correctly', () => {
    const dirs = ['north', 'east', 'south', 'west'];
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.E1.4.a', tier)) {
      const text = it.prompt.en;
      let d = dirs.indexOf(/You face (\w+)\./.exec(text)![1]!);
      const moves = /You make (.+)\. Which/.exec(text)![1]!.split(', then ');
      expect(moves.length).toBe(tier);
      for (const mv of moves) d = (d + (mv.includes('counterclockwise') ? 3 : mv.includes('half') ? 2 : 1)) % 4;
      expect(pick(it)).toBe(dirs[d]);
    }
  });

  it('adds the walks, and subtracts after a half-turn', () => {
    for (const tier of [1, 2]) for (const it of items('MS.G3.E1.4.b', tier)) { const walks = [...it.prompt.en.matchAll(/walk (\d+) m/g)].map((m) => Number(m[1])); expect(walks.length).toBe(tier === 1 ? 2 : walks.length); expect(num(it)).toBe(walks.reduce((a, b) => a + b, 0)); }
    for (const it of items('MS.G3.E1.4.b', 3)) { const [a, b] = nums(it.prompt.en); expect(num(it)).toBe(a! - b!); expect(num(it)).toBeGreaterThan(0); }
  });

  it('finds perimeters and missing sides', () => {
    for (const it of items('MS.G3.E2.1.a', 1)) expect(num(it)).toBe(nums(it.prompt.en.replace(/What is its perimeter in cm\?/, '')).reduce((a, b) => a + b, 0));
    for (const it of items('MS.G3.E2.1.a', 2)) { const [l, w] = nums(it.prompt.en); expect(num(it)).toBe(2 * (l! + w!)); }
    for (const it of items('MS.G3.E2.1.a', 3)) { const [p, l] = nums(it.prompt.en); expect(2 * (l! + num(it))).toBe(p); expect(num(it)).toBeGreaterThan(0); }
  });

  it('changes between metric units and chooses sensible ones', () => {
    const per: Record<string, number> = { 'mm|cm': 10, 'cm|m': 100, 'm|km': 1000 };
    for (const tier of [1, 2, 3]) for (const it of items('MS.G3.E2.2.a', tier)) {
      const m = /How many (\w+) are the same as (\d+) (\w+)\?/.exec(plain(it.prompt.en))!;
      const [to, given, from] = [m[1]!, Number(m[2]), m[3]!];
      const small = per[`${to}|${from}`] ? to : from, big = per[`${to}|${from}`] ? from : to;
      const factor = per[`${small}|${big}`]!;
      expect(num(it)).toBe(to === small ? given * factor : given / factor);
      expect(Number.isInteger(num(it))).toBe(true);
    }
    for (const tier of [1, 2]) for (const it of items('MS.G3.E2.2.b', tier)) {
      const text = it.prompt.en;
      const right = pick(it);
      if (/the width of your fingernail|the thickness of a coin|the length of an ant/.test(text)) expect(right).toBe('mm');
      if (/pencil|mug|your hand/.test(text)) expect(right).toBe('cm');
      if (/door|hallway|school bus/.test(text)) expect(right).toBe('m');
      if (/town|bike path/.test(text)) expect(right).toBe('km');
    }
    for (const it of items('MS.G3.E2.2.b', 3)) expect(new Set(it.options!.map((o) => o.en)).size).toBe(it.options!.length);
  });

  it('explains how measuring mistakes change a count', () => {
    for (const it of items('MS.G3.E2.3.a', 1)) {
      const t = it.prompt.en;
      const high = /only halfway|smaller scoop|spill/.test(t), same = /exactly to the line/.test(t);
      expect(pick(it)).toBe(same ? 'Your count will be the same.' : high ? 'Your count will be too high.' : 'Your count will be too low.');
    }
    for (const it of items('MS.G3.E2.8.a', 1)) {
      const t = it.prompt.en;
      const same = /no gaps and no overlaps/.test(t), low = /gaps/.test(t) && !same;
      expect(pick(it)).toBe(same ? 'Your count of tiles will be the same.' : low ? 'Your count of tiles will be too low.' : 'Your count of tiles will be too high.');
    }
  });

  it('works out capacity counts, balances and unit counts', () => {
    for (const it of items('MS.G3.E2.3.b', 1)) { const [t, h] = nums(it.prompt.en); expect(num(it)).toBe(t! - h!); }
    for (const it of items('MS.G3.E2.3.b', 2)) { const [a, b] = nums(it.prompt.en.replace(/Jug [AB]/g, 'Jug')); expect(num(it)).toBe(b! - a!); }
    for (const it of items('MS.G3.E2.3.b', 3)) { const [t, n, p] = nums(it.prompt.en); expect(num(it)).toBe(t! - n! * p!); expect(num(it)).toBeGreaterThan(0); }
    for (const it of items('MS.G3.E2.4.a', 1)) { const [, per, n] = nums(it.prompt.en); expect(num(it)).toBe(per! * n!); }
    for (const it of items('MS.G3.E2.4.a', 2)) { const [total, per] = nums(it.prompt.en.replace('1 ', '')); expect(num(it) * per!).toBe(total); }
    for (const it of items('MS.G3.E2.4.a', 3)) { const [loose, right] = nums(it.prompt.en.replace('1 ', '')); expect(num(it)).toBe(right! - loose!); }
    for (const it of items('MS.G3.E2.5.a', 1)) { const [total, per] = nums(it.prompt.en); expect(num(it) * per!).toBe(total); }
    for (const it of items('MS.G3.E2.5.a', 2)) { const [n, per] = nums(it.prompt.en); expect(num(it)).toBe(n! * per!); }
    for (const it of items('MS.G3.E2.5.a', 3)) { const [total, per] = nums(it.prompt.en); expect(num(it)).toBe(total! - total! / per!); expect(total! % per!).toBe(0); }
  });

  it('works with clocks and timers', () => {
    const mins = (s: string): number[] => [...s.matchAll(/(\d+):(\d\d)/g)].map((m) => Number(m[1]) * 60 + Number(m[2]));
    for (const it of items('MS.G3.E2.6.a', 1)) { const [a, b] = mins(it.prompt.en); expect(num(it)).toBe(b! - a!); }
    for (const it of items('MS.G3.E2.6.a', 2)) { const [a, b] = mins(it.prompt.en); expect(num(it)).toBe(b! - a!); }
    for (const it of items('MS.G3.E2.6.a', 3)) {
      const t = it.prompt.en;
      if (/How many seconds/.test(t)) expect(num(it)).toBe(nums(t)[0]! * 60);
      else if (/How many minutes is that\?/.test(t) && /seconds/.test(t)) expect(num(it) * 60).toBe(nums(t)[0]);
      else { const [h, m] = nums(t); expect(num(it)).toBe(h! * 60 + m!); }
    }
  });

  it('compares and finds areas', () => {
    for (const it of items('MS.G3.E2.7.a', 1)) expect(num(it)).toBe(nums(it.prompt.en)[0]);
    for (const it of items('MS.G3.E2.7.a', 2)) { const [r1, c1, x, y, p, q] = nums(it.prompt.en); expect(num(it)).toBe(Math.abs(r1! * c1! - (x! * y! + p! * q!))); }
    for (const it of items('MS.G3.E2.7.a', 3)) { const [a, b, c] = nums(it.prompt.en); expect(num(it) * c!).toBe(a! * b!); }
    for (const it of items('MS.G3.E2.9.a', 1)) { const [l, w] = nums(it.prompt.en); expect(num(it)).toBe(l! * w!); }
    for (const it of items('MS.G3.E2.9.a', 2)) { const [l, w] = nums(it.prompt.en); expect(it.prompt.en).toContain(' m long'); expect(num(it)).toBe(l! * w!); }
    for (const it of items('MS.G3.E2.9.a', 3)) { const [a, b, c, d] = nums(it.prompt.en); expect(num(it)).toBe(a! * b! + c! * d!); }
    const cm = /stamp|book|phone|sticker/;
    for (const tier of [1, 2]) for (const it of items('MS.G3.E2.9.b', tier)) expect(pick(it)).toBe(cm.test(it.prompt.en) ? 'cm²' : 'm²');
  });
});
