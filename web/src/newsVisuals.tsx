import type { JSX } from 'preact';

/**
 * A small picture for each item in "What is new" (shared/guide.ts WHATS_NEW), so people see the change as well as read about it.
 * Every item must have one (tests/guide.test.ts); they are drawn in code from the app's own shapes and colours, are decorative
 * (the words beside them say the same thing), and use currentColor/tokens so they work in the light, dark and high-contrast looks.
 */
const BASE = { role: 'presentation', 'aria-hidden': 'true', focusable: 'false' } as const;

/** The worksheet topic search: a box with what was typed, the grade chooser, and two matches with the words marked. */
function WorksheetSearch(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 190" class="nv nv-search" font-family="Inter, system-ui, sans-serif">
      <rect x="6" y="6" width="308" height="178" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5" />
      <rect x="16" y="16" width="196" height="30" rx="8" fill="#fff" stroke="#9aa6bd" stroke-width="2" />
      <circle cx="33" cy="30" r="7" fill="none" stroke="#1565c0" stroke-width="2.5" />
      <path d="M38 35l6 6" stroke="#1565c0" stroke-width="2.5" stroke-linecap="round" />
      <text x="52" y="35" font-size="12" font-weight="700" fill="#1b2d6b">fractions</text>
      <rect x="220" y="16" width="86" height="30" rx="8" fill="#e3eefb" stroke="#1565c0" stroke-width="2" />
      <text x="232" y="35" font-size="11" font-weight="700" fill="#1b2d6b">Grade 6</text>
      <path d="M287 28l5 6 5-6" fill="none" stroke="#1565c0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      <text x="18" y="64" font-size="9.5" fill="#566074">2 topics found.</text>
      <g>
        <rect x="16" y="72" width="288" height="48" rx="8" fill="#fff" stroke="#c9d4e8" stroke-width="2" />
        <rect x="24" y="80" width="46" height="14" rx="5" fill="#e3eefb" />
        <text x="47" y="90.500" font-size="8.500" font-weight="700" fill="#1b2d6b" text-anchor="middle">Grade 6</text>
        <text x="76" y="91" font-size="10" font-weight="700" fill="#1b2d6b">G6.B1.3</text>
        <rect x="24" y="98" width="52" height="14" rx="3" fill="#fff1c9" />
        <text x="26" y="108.500" font-size="10.500" fill="#1b2d6b">Fractions</text>
        <text x="82" y="108.500" font-size="10.500" fill="#1b2d6b">with unlike denominators</text>
        <rect x="252" y="82" width="44" height="22" rx="7" fill="#1565c0" />
        <text x="274" y="97" font-size="10" font-weight="700" fill="#fff" text-anchor="middle">Add</text>
      </g>
      <g>
        <rect x="16" y="128" width="288" height="48" rx="8" fill="#fff" stroke="#c9d4e8" stroke-width="2" />
        <rect x="24" y="136" width="46" height="14" rx="5" fill="#e3eefb" />
        <text x="47" y="146.500" font-size="8.500" font-weight="700" fill="#1b2d6b" text-anchor="middle">Grade 6</text>
        <text x="76" y="147" font-size="10" font-weight="700" fill="#1b2d6b">G6.B2.1</text>
        <text x="24" y="164.500" font-size="10.500" fill="#1b2d6b">Compare</text>
        <rect x="78" y="154" width="54" height="14" rx="3" fill="#fff1c9" />
        <text x="80" y="164.500" font-size="10.500" fill="#1b2d6b">fractions</text>
        <text x="138" y="164.500" font-size="10.500" fill="#1b2d6b">and decimals</text>
        <rect x="252" y="138" width="44" height="22" rx="7" fill="#e9eef7" />
        <text x="274" y="153" font-size="10" font-weight="700" fill="#1b6e3c" text-anchor="middle">Added</text>
      </g>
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

export const NEWS_VISUALS: Record<string, () => JSX.Element> = { worksheetSearch: WorksheetSearch, sheet: Sheet, eraser: Eraser };

/** The picture for one "What is new" item, or nothing when there is none (a test makes sure every item has one). */
export function NewsVisual({ id }: { id: string }): JSX.Element | null {
  const V = NEWS_VISUALS[id];
  return V ? <figure class="newsvis"><V /></figure> : null;
}
