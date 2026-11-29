export interface Pt { x: number; y: number }
export type Stroke = Pt[];

const dist = (a: Pt, b: Pt): number => Math.hypot(a.x - b.x, a.y - b.y);

/** Adds points along long segments so a ring that crosses between two far-apart points still finds the line. */
function densify(s: Stroke, step: number): Stroke {
  if (s.length < 2) return s.slice();
  const out: Stroke = [s[0]!];
  for (let i = 1; i < s.length; i++) {
    const a = s[i - 1]!, b = s[i]!;
    const n = Math.max(1, Math.ceil(dist(a, b) / step));
    for (let k = 1; k <= n; k++) out.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
  }
  return out;
}

/** Rubs out only what the ring touches: each stroke is cut where the ring passes, and the untouched pieces stay as separate strokes.
 *  Returns the same array when nothing was touched, so the caller can tell. */
export function eraseAt(strokes: Stroke[], at: Pt, radius: number): Stroke[] {
  let hit = false;
  const out: Stroke[] = [];
  for (const s of strokes) {
    const pts = densify(s, Math.max(1, radius / 3));
    let seg: Stroke = [];
    let cut = false;
    for (const p of pts) {
      if (dist(p, at) <= radius) { cut = true; if (seg.length) out.push(seg); seg = []; } else seg.push(p);
    }
    if (!cut) { out.push(s); continue; }
    hit = true;
    if (seg.length) out.push(seg);
  }
  if (!hit) return strokes;
  return out.filter((s) => s.length > 1);
}

/** Undo history: snapshots of the whole drawing, so drawing, erasing and clearing can all be undone. */
export class History {
  private past: Stroke[][] = [];
  constructor(private readonly max = 60) {}
  push(strokes: Stroke[]): void { this.past.push(strokes.map((s) => s.slice())); if (this.past.length > this.max) this.past.shift(); }
  pop(): Stroke[] | undefined { return this.past.pop(); }
  get size(): number { return this.past.length; }
  clear(): void { this.past = []; }
}
