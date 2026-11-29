import { describe, it, expect } from 'vitest';
import { eraseAt, History, type Stroke } from '../shared/scratch.js';

const line = (x1: number, x2: number, y = 50): Stroke => [{ x: x1, y }, { x: x2, y }];
const xs = (s: Stroke): number[] => s.map((p) => p.x);

describe('scratchpad eraser', () => {
  it('rubs out only the part touched and keeps both ends', () => {
    const out = eraseAt([line(0, 100)], { x: 50, y: 50 }, 12);
    expect(out).toHaveLength(2);
    expect(Math.max(...xs(out[0]!))).toBeLessThan(50);
    expect(Math.min(...xs(out[1]!))).toBeGreaterThan(50);
    expect(Math.min(...xs(out[0]!))).toBe(0);
    expect(Math.max(...xs(out[1]!))).toBe(100);
    // the gap is about the width of the ring
    const gap = Math.min(...xs(out[1]!)) - Math.max(...xs(out[0]!));
    expect(gap).toBeGreaterThan(12);
    expect(gap).toBeLessThan(30);
  });

  it('finds a line even when the stroke has only two far-apart points', () => {
    expect(eraseAt([line(0, 400)], { x: 200, y: 52 }, 12)).toHaveLength(2);
  });

  it('leaves everything alone, and says so, when the ring touches nothing', () => {
    const strokes = [line(0, 100)];
    expect(eraseAt(strokes, { x: 50, y: 90 }, 12)).toBe(strokes);
  });

  it('only touches the strokes under the ring', () => {
    const a = line(0, 100, 20), b = line(0, 100, 120);
    const out = eraseAt([a, b], { x: 50, y: 20 }, 12);
    expect(out).toHaveLength(3);
    expect(out).toContain(b);
  });

  it('removes a stroke that is entirely inside the ring, and a dot', () => {
    expect(eraseAt([line(48, 52)], { x: 50, y: 50 }, 12)).toEqual([]);
    expect(eraseAt([[{ x: 50, y: 50 }]], { x: 52, y: 50 }, 12)).toEqual([]);
  });

  it('does not change the strokes it was given', () => {
    const strokes = [line(0, 100)];
    const copy = JSON.stringify(strokes);
    eraseAt(strokes, { x: 50, y: 50 }, 12);
    expect(JSON.stringify(strokes)).toBe(copy);
  });

  it('undo history restores erased parts, cleared drawings and drawn lines, newest first', () => {
    const h = new History();
    const drawn = [line(0, 100)];
    h.push([]);                       // before drawing
    h.push(drawn);                    // before erasing
    const erased = eraseAt(drawn, { x: 50, y: 50 }, 12);
    h.push(erased);                   // before clearing
    expect(h.size).toBe(3);
    expect(h.pop()).toEqual(erased);  // clear undone
    expect(h.pop()).toEqual(drawn);   // erase undone: the whole line is back
    expect(h.pop()).toEqual([]);      // drawing undone
    expect(h.pop()).toBeUndefined();
  });

  it('keeps history snapshots independent of later edits and caps its length', () => {
    const h = new History(3);
    const s = [line(0, 10)];
    h.push(s);
    s[0]!.push({ x: 99, y: 99 });
    expect(h.pop()![0]).toHaveLength(2);
    for (let i = 0; i < 5; i++) h.push([]);
    expect(h.size).toBe(3);
    h.clear();
    expect(h.size).toBe(0);
  });
});
