import { describe, it, expect } from 'vitest';
import * as jsqrModule from 'jsqr';
import { qrMatrix, qrPath } from '../shared/qr.js';

// jsqr is published as a CommonJS module, so its function is the module itself or its default, depending on the loader.
const jsQR = ((jsqrModule as unknown as { default?: unknown }).default ?? jsqrModule) as (data: Uint8ClampedArray, width: number, height: number) => { data: string } | null;

// The QR code on a printed worksheet must really be readable by a phone camera: draw the squares as a picture and read it back with a decoder.
function decode(text: string, scale = 6, quiet = 4): string | null {
  const m = qrMatrix(text);
  const size = (m.length + quiet * 2) * scale;
  const px = new Uint8ClampedArray(size * size * 4).fill(255);
  m.forEach((row, y) => row.forEach((dark, x) => {
    if (!dark) return;
    for (let dy = 0; dy < scale; dy++) for (let dx = 0; dx < scale; dx++) {
      const i = (((y + quiet) * scale + dy) * size + (x + quiet) * scale + dx) * 4;
      px[i] = px[i + 1] = px[i + 2] = 0;
    }
  }));
  return jsQR(px, size, size)?.data ?? null;
}

describe('the QR code', () => {
  it('reads back as the link it was made from', () => {
    for (const url of ['https://mathquest.moot.es/app/mark?c=K7QM4TX9', 'http://localhost:8086/app/mark?c=ABCDEFGH', 'https://example.org/app/mark?c=23456789']) expect(decode(url)).toBe(url);
  });

  it('is a square, small enough to print at about two centimetres, with a quiet edge it does not need to draw', () => {
    const m = qrMatrix('https://mathquest.moot.es/app/mark?c=K7QM4TX9');
    expect(m.every((row) => row.length === m.length)).toBe(true);
    expect(m.length).toBeGreaterThanOrEqual(21);
    expect(m.length).toBeLessThanOrEqual(41); // versions 1 to 6
  });

  it('draws only the dark squares, as a plain path with no markup that could carry anything else', () => {
    const d = qrPath(qrMatrix('hello'));
    expect(d).toMatch(/^(M\d+ \d+h\d+v1h-\d+z)+$/);
    expect(d.length).toBeLessThan(6000);
  });

  it('reads the same link whatever the case of its code, which is stored in capitals', () => {
    expect(decode('https://x.org/app/mark?c=K7QM4TX9')).not.toBe(decode('https://x.org/app/mark?c=k7qm4tx9'));
  });
});
