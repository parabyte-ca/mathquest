import type { JSX } from 'preact';
import { borderSvg } from './certBorders';

/**
 * A small picture for each item in "What is new" (shared/guide.ts WHATS_NEW), so people see the change as well as read about it.
 * Every item must have one (tests/guide.test.ts); they are drawn in code from the app's own shapes and colours, are decorative
 * (the words beside them say the same thing), and use currentColor/tokens so they work in the light, dark and high-contrast looks.
 */
const BASE = { role: 'presentation', 'aria-hidden': 'true', focusable: 'false' } as const;

/** A miniature of the new certificate: the gold baroque border, the title, a name, and the seal. */
function Certificates(): JSX.Element {
  const rosette = Array.from({ length: 16 }, (_, i) => {
    const a = (i * 22.5 * Math.PI) / 180;
    return <circle key={i} cx={550 + 52 * Math.cos(a)} cy={650 + 52 * Math.sin(a)} r={13} />;
  });
  return (
    <svg {...BASE} viewBox="0 0 1100 850" class="nv nv-cert">
      <rect width="1100" height="850" fill="#fffaf0" />
      <svg x="0" y="0" width="1100" height="850" viewBox="0 0 1100 850" style={{ color: '#b8860b' }} dangerouslySetInnerHTML={{ __html: borderSvg('baroque').replace(/var\(--paper\)/g, '#fffaf0') }} />
      <text x="550" y="270" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="82" font-weight="700" fill="#1b2d6b">Certificate of achievement</text>
      <text x="550" y="430" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="120" font-style="italic" fill="#1b2d6b">Robin</text>
      <path d="M330 470H770" stroke="#b8860b" stroke-width="5" />
      <path d="M300 560H460M640 560H800" stroke="#1b2d6b" stroke-width="3" />
      <g fill="#b8860b">{rosette}<circle cx="550" cy="650" r="58" /></g>
      <circle cx="550" cy="650" r="40" fill="#fffaf0" />
    </svg>
  );
}

/** A printed sheet with its QR code, and the tablet that goes with it: question numbers and a hint. */
export function Sheet(): JSX.Element {
  const qr = [[0, 0], [1, 0], [2, 0], [4, 0], [0, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [4, 2], [3, 3], [1, 4], [2, 4], [4, 4], [0, 4]];
  return (
    <svg {...BASE} viewBox="0 0 320 170" class="nv nv-sheet">
      <rect x="10" y="10" width="110" height="150" rx="6" fill="#fff" stroke="currentColor" stroke-width="2.5" />
      <g transform="translate(20 20)" fill="#1b2d6b">{qr.map(([x, y]) => <rect key={`${x}${y}`} x={x! * 7} y={y! * 7} width="6" height="6" />)}</g>
      <path d="M62 24H108M62 32H96M20 66H108M20 76H100M20 86H108M20 96H88M20 106H106M20 116H94" stroke="#9aa6bd" stroke-width="3" stroke-linecap="round" />
      <path d="M122 84C140 84 140 84 158 84" stroke="#e07a1f" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round" />
      <path d="M154 78l8 6-8 6" fill="none" stroke="#e07a1f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="170" y="14" width="140" height="142" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5" />
      <g font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle">
        {[1, 2, 3, 4, 5, 6].map((n, i) => (
          <g key={n}><rect x={184 + (i % 3) * 40} y={26 + Math.floor(i / 3) * 30} width="34" height="24" rx="6" fill={n === 3 ? '#1565c0' : '#e3eefb'} /><text x={201 + (i % 3) * 40} y={42 + Math.floor(i / 3) * 30} fill={n === 3 ? '#fff' : '#1b2d6b'}>{n}</text></g>
        ))}
      </g>
      <path d="M186 104Q205 90 222 106T262 100T296 106" fill="none" stroke="#1b2d6b" stroke-width="3" stroke-linecap="round" />
      <rect x="184" y="120" width="70" height="26" rx="8" fill="#fbc02d" />
      <circle cx="200" cy="133" r="6" fill="#fff" stroke="#7a4a00" stroke-width="2" />
      <path d="M212 133H244" stroke="#7a4a00" stroke-width="3" stroke-linecap="round" />
    </svg>
  );
}

/** A line with a gap rubbed out of its middle, and the ring that did it. */
function Eraser(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 110" class="nv nv-eraser">
      <rect x="6" y="6" width="308" height="98" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5" stroke-dasharray="6 5" />
      <g fill="none" stroke="#1b2d6b" stroke-width="5" stroke-linecap="round">
        <path d="M30 70C55 28 85 28 108 56" />
        <path d="M168 56C196 84 232 84 290 40" />
      </g>
      <circle cx="138" cy="56" r="24" fill="none" stroke="#e07a1f" stroke-width="4" />
    </svg>
  );
}

export const NEWS_VISUALS: Record<string, () => JSX.Element> = { certificates: Certificates, sheet: Sheet, eraser: Eraser };

/** The picture for one "What is new" item, or nothing when there is none (a test makes sure every item has one). */
export function NewsVisual({ id }: { id: string }): JSX.Element | null {
  const V = NEWS_VISUALS[id];
  return V ? <figure class="newsvis"><V /></figure> : null;
}
