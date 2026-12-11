import type { JSX } from 'preact';

/**
 * A small picture for each item in "What is new" (shared/guide.ts WHATS_NEW), so people see the change as well as read about it.
 * Every item must have one (tests/guide.test.ts); they are drawn in code from the app's own shapes and colours, are decorative
 * (the words beside them say the same thing), and use currentColor/tokens so they work in the light, dark and high-contrast looks.
 */
const BASE = { role: 'presentation', 'aria-hidden': 'true', focusable: 'false' } as const;

/** The new home page: the two ways in beside the overview video, with its play button. */
function OverviewVideoPic(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 170" class="nv nv-video" font-family="Inter, system-ui, sans-serif">
      <rect x="6" y="6" width="308" height="158" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5" />
      <rect x="16" y="16" width="112" height="66" rx="9" fill="#fff" stroke="#c9d4e8" stroke-width="2" />
      <text x="26" y="33" font-size="8.500" font-weight="800" fill="#1565c0" letter-spacing=".6">PARENTS AND TUTORS</text>
      <rect x="26" y="40" width="92" height="12" rx="4" fill="#f1f4fa" stroke="#c9d4e8" />
      <rect x="26" y="58" width="92" height="16" rx="5" fill="#1565c0" />
      <text x="72" y="69" font-size="8.500" font-weight="700" fill="#fff" text-anchor="middle">Send sign-in link</text>
      <rect x="16" y="90" width="112" height="66" rx="9" fill="#fff" stroke="#c9d4e8" stroke-width="2" />
      <text x="26" y="107" font-size="8.500" font-weight="800" fill="#a85a00" letter-spacing=".6">STUDENTS</text>
      <text x="26" y="121" font-size="8.500" fill="#566074">Username and PIN</text>
      <rect x="26" y="130" width="92" height="16" rx="5" fill="#f57c00" />
      <text x="72" y="141" font-size="8.500" font-weight="700" fill="#14263f" text-anchor="middle">Student sign-in</text>
      <rect x="138" y="16" width="170" height="140" rx="10" fill="#12306b" />
      <g transform="translate(205 40)"><path d="M18 0 L32 5 V19 Q32 31 18 37 Q4 31 4 19 V5 Z" fill="#1f5fd6" /><path d="M18 0 L32 5 V19 Q32 31 18 37 V0Z" fill="#fbb02d" /></g>
      <text x="223" y="98" font-size="14" font-weight="800" fill="#fff" text-anchor="middle">MathQuest</text>
      <rect x="203" y="105" width="40" height="2.500" rx="1" fill="#fbb02d" />
      <rect x="148" y="124" width="124" height="24" rx="12" fill="#f57c00" />
      <circle cx="162" cy="136" r="9" fill="#14263f" />
      <path d="M159 131l8 5-8 5z" fill="#fff" />
      <text x="176" y="140" font-size="9.500" font-weight="800" fill="#14263f">Watch the overview</text>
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

/** Grade 4 arrives: base-ten blocks for place value and a fraction bar, under a Grade 4 badge. */
function GradeFour(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 150" class="nv nv-grade4" font-family="Inter, system-ui, sans-serif">
      <rect x="6" y="6" width="308" height="138" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5" />
      <rect x="18" y="16" width="72" height="24" rx="12" fill="#1565c0" />
      <text x="54" y="33" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">Grade 4</text>
      <g fill="#1565c0">{[0, 1].map((i) => <rect key={`t${i}`} x={22 + i * 30} y="54" width="26" height="26" rx="4" />)}</g>
      <g fill="#f57c00">{[0, 1, 2].map((i) => <rect key={`h${i}`} x={22 + i * 30} y="92" width="26" height="26" rx="4" opacity=".85" />)}</g>
      <g fill="#1565c0">{[0, 1, 2, 3].map((i) => <rect key={`r${i}`} x={118 + i * 14} y="54" width="9" height="52" rx="2" />)}</g>
      <g fill="#f57c00">{[0, 1, 2, 3, 4].map((i) => <circle key={`o${i}`} cx={124 + i * 13} cy="124" r="5" />)}</g>
      <text x="206" y="78" font-size="26" font-weight="800" fill="#14263f">2 345</text>
      <g transform="translate(200 94)">{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * 22} y="0" width="20" height="26" rx="3" fill={i < 3 ? '#1565c0' : '#e3eefb'} stroke="#1565c0" stroke-width="1.5" />)}</g>
    </svg>
  );
}

/** Grade 2 Number: tens and ones blocks. */
function GradeTwoNumber(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 150" class="nv nv-grade2number" font-family="Inter, system-ui, sans-serif">
      <rect x="6" y="6" width="308" height="138" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5" />
      <rect x="18" y="16" width="150" height="24" rx="12" fill="#1565c0" />
      <text x="93" y="33" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">Grade 2 Number</text>
      <g stroke="#14263f" stroke-width="2" fill="#90caf9">{[0, 1, 2].map((i) => <rect key={i} x={40 + i * 22} y="56" width="16" height="70" rx="2" />)}</g>
      <g stroke="#14263f" stroke-width="2" fill="#fdd835">{[0, 1, 2, 3].map((i) => <rect key={i} x={140 + i * 20} y="106" width="16" height="16" rx="2" />)}</g>
      <text x="260" y="96" font-size="30" font-weight="800" fill="#14263f" text-anchor="middle">34</text>
      <text x="260" y="120" font-size="11" fill="#14263f" text-anchor="middle">3 tens, 4 ones</text>
    </svg>
  );
}

/** Grade 3 Financial Literacy: a bill, a coin and the change. */
function GradeThreeMoney(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 150" class="nv nv-grade3money" font-family="Inter, system-ui, sans-serif">
      <rect x="6" y="6" width="308" height="138" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5" />
      <rect x="18" y="16" width="200" height="24" rx="12" fill="#1565c0" />
      <text x="118" y="33" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">Grade 3 Financial Literacy</text>
      <g stroke="#14263f" stroke-width="2.5"><rect x="30" y="62" width="100" height="56" rx="6" fill="#a5d6a7" /><circle cx="80" cy="90" r="16" fill="#c8e6c9" /></g>
      <text x="80" y="96" font-size="16" font-weight="800" fill="#14263f" text-anchor="middle">$10</text>
      <text x="160" y="96" font-size="24" font-weight="800" fill="#14263f" text-anchor="middle">−</text>
      <g stroke="#14263f" stroke-width="2.5"><circle cx="205" cy="90" r="24" fill="#fdd835" /></g>
      <text x="205" y="96" font-size="16" font-weight="800" fill="#14263f" text-anchor="middle">$7</text>
      <text x="245" y="96" font-size="24" font-weight="800" fill="#14263f" text-anchor="middle">=</text>
      <text x="283" y="97" font-size="18" font-weight="800" fill="#2e7d32" text-anchor="middle">$3</text>
    </svg>
  );
}

/** Grade 3 Spatial Sense: a cube and a ruler. */
function GradeThreeSpace(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 150" class="nv nv-grade3space" font-family="Inter, system-ui, sans-serif">
      <rect x="6" y="6" width="308" height="138" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5" />
      <rect x="18" y="16" width="170" height="24" rx="12" fill="#1565c0" />
      <text x="103" y="33" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">Grade 3 Spatial Sense</text>
      <g stroke="#14263f" stroke-width="2.5" stroke-linejoin="round"><path d="M50 78 H100 V128 H50 Z" fill="#90caf9" /><path d="M50 78 L70 58 H120 L100 78 Z" fill="#bbdefb" /><path d="M100 78 L120 58 V108 L100 128 Z" fill="#64b5f6" /></g>
      <g stroke="#14263f" stroke-width="2" fill="#fdd835"><rect x="160" y="96" width="140" height="26" rx="3" /></g>
      <g stroke="#14263f" stroke-width="2"><path d="M174 96 V108 M188 96 V104 M202 96 V108 M216 96 V104 M230 96 V108 M244 96 V104 M258 96 V108 M272 96 V104 M286 96 V108" /></g>
      <text x="230" y="76" font-size="14" font-weight="800" fill="#14263f" text-anchor="middle">cm  m  km</text>
    </svg>
  );
}

/** Grade 3 Data: a pictograph row and a small bar graph. */
function GradeThreeData(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 150" class="nv nv-grade3data" font-family="Inter, system-ui, sans-serif">
      <rect x="6" y="6" width="308" height="138" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5" />
      <rect x="18" y="16" width="130" height="24" rx="12" fill="#1565c0" />
      <text x="83" y="33" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">Grade 3 Data</text>
      <g stroke="#14263f" stroke-width="2"><circle cx="34" cy="68" r="10" fill="#fdd835" /><circle cx="60" cy="68" r="10" fill="#fdd835" /><circle cx="86" cy="68" r="10" fill="#fdd835" /><circle cx="34" cy="96" r="10" fill="#fdd835" /><circle cx="60" cy="96" r="10" fill="#fdd835" /></g>
      <text x="108" y="73" font-size="12" font-weight="800" fill="#14263f">= 5</text>
      <g stroke="#14263f" stroke-width="2" fill="none"><path d="M180 128 H300" /><path d="M180 52 V128" /></g>
      <g stroke="#14263f" stroke-width="2"><rect x="192" y="88" width="22" height="40" fill="#e53935" /><rect x="222" y="64" width="22" height="64" fill="#1e88e5" /><rect x="252" y="100" width="22" height="28" fill="#43a047" /></g>
    </svg>
  );
}

/** Grade 3 Algebra: a repeating pattern of coloured circles and a balanced scale. */
function GradeThreeAlgebra(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 150" class="nv nv-grade3algebra" font-family="Inter, system-ui, sans-serif">
      <rect x="6" y="6" width="308" height="138" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5" />
      <rect x="18" y="16" width="150" height="24" rx="12" fill="#1565c0" />
      <text x="93" y="33" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">Grade 3 Algebra</text>
      <g stroke="#14263f" stroke-width="2"><circle cx="38" cy="76" r="13" fill="#e53935" /><circle cx="72" cy="76" r="13" fill="#1e88e5" /><circle cx="106" cy="76" r="13" fill="#e53935" /><circle cx="140" cy="76" r="13" fill="#1e88e5" /><circle cx="174" cy="76" r="13" fill="#e53935" /></g>
      <text x="208" y="82" font-size="22" font-weight="800" fill="#14263f">?</text>
      <g stroke="#14263f" stroke-width="3" fill="none"><path d="M60 128 H260" /><path d="M160 128 V104" /><path d="M96 104 H224" /></g>
      <g font-size="15" font-weight="800" fill="#14263f" text-anchor="middle"><text x="96" y="100">3 + 4</text><text x="224" y="100">5 + 2</text></g>
    </svg>
  );
}

/** Grade 3 Number: base-ten blocks (a flat, rods and small cubes) beside a skip-counting strip. */
function GradeThreeNumber(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 150" class="nv nv-grade3number" font-family="Inter, system-ui, sans-serif">
      <rect x="6" y="6" width="308" height="138" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5" />
      <rect x="18" y="16" width="130" height="24" rx="12" fill="#1565c0" />
      <text x="83" y="33" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">Grade 3 Number</text>
      <rect x="30" y="58" width="56" height="56" fill="#e3f0ff" stroke="#1565c0" stroke-width="2.5" />
      <g fill="#bbdefb" stroke="#1565c0" stroke-width="2"><rect x="98" y="58" width="9" height="56" /><rect x="111" y="58" width="9" height="56" /><rect x="124" y="58" width="9" height="56" /></g>
      <g fill="#ffd54f" stroke="#8d6e00" stroke-width="1.5"><rect x="146" y="105" width="9" height="9" /><rect x="159" y="105" width="9" height="9" /></g>
      <g font-size="15" font-weight="800" fill="#14263f" text-anchor="middle"><text x="200" y="92">100</text><text x="238" y="92">150</text><text x="276" y="92">200</text></g>
      <g stroke="#14263f" stroke-width="2" fill="none"><path d="M214 100 q12 12 24 0" /><path d="M252 100 q12 12 24 0" /></g>
    </svg>
  );
}

/** Grade 4 Financial Literacy: coins, a bill and a piggy-bank slot. */
function GradeFourMoney(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 150" class="nv nv-grade4money" font-family="Inter, system-ui, sans-serif">
      <rect x="6" y="6" width="308" height="138" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5" />
      <rect x="18" y="16" width="170" height="24" rx="12" fill="#1565c0" />
      <text x="103" y="33" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">Grade 4 Financial Literacy</text>
      <rect x="30" y="64" width="110" height="56" rx="6" fill="#e3f4e1" stroke="#2e7d32" stroke-width="3" />
      <text x="85" y="102" font-size="28" font-weight="800" fill="#2e7d32" text-anchor="middle">$20</text>
      <g fill="#f9a825" stroke="#8d6e00" stroke-width="2"><circle cx="190" cy="100" r="18" /><circle cx="232" cy="100" r="18" /><circle cx="274" cy="100" r="18" /></g>
      <g font-size="14" font-weight="800" fill="#6d5200" text-anchor="middle"><text x="190" y="105">$1</text><text x="232" y="105">$2</text><text x="274" y="105">$5</text></g>
    </svg>
  );
}

/** Grade 4 Spatial Sense: a grid with a point and its reflection, and a right angle. */
function GradeFourSpace(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 150" class="nv nv-grade4space" font-family="Inter, system-ui, sans-serif">
      <rect x="6" y="6" width="308" height="138" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5" />
      <rect x="18" y="16" width="140" height="24" rx="12" fill="#1565c0" />
      <text x="88" y="33" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">Grade 4 Spatial Sense</text>
      <line x1="160" y1="50" x2="160" y2="132" stroke="#14263f" stroke-width="2" stroke-dasharray="5 4" />
      <circle cx="110" cy="84" r="7" fill="#1565c0" />
      <circle cx="210" cy="84" r="7" fill="#f57c00" />
      <path d="M250 130 L250 70 L300 70" fill="none" stroke="#14263f" stroke-width="3" />
      <rect x="250" y="70" width="14" height="14" fill="none" stroke="#14263f" stroke-width="2" />
    </svg>
  );
}

/** Grade 4 Data: a small multiple-bar graph. */
function GradeFourData(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 150" class="nv nv-grade4data" font-family="Inter, system-ui, sans-serif">
      <rect x="6" y="6" width="308" height="138" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5" />
      <rect x="18" y="16" width="100" height="24" rx="12" fill="#1565c0" />
      <text x="68" y="33" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">Grade 4 Data</text>
      <line x1="30" y1="126" x2="300" y2="126" stroke="#14263f" stroke-width="2" />
      {[[30, 50], [58, 70], [100, 80], [128, 40], [170, 60], [198, 90], [240, 30], [268, 55]].map(([x, h], i) => <rect key={i} x={x} y={126 - h!} width="22" height={h} fill={i % 2 ? '#f57c00' : '#1565c0'} />)}
    </svg>
  );
}

/** Grade 4 Algebra: a growing pattern of dots and a balance-style equation. */
function GradeFourAlgebra(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 150" class="nv nv-grade4algebra" font-family="Inter, system-ui, sans-serif">
      <rect x="6" y="6" width="308" height="138" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5" />
      <rect x="18" y="16" width="112" height="24" rx="12" fill="#1565c0" />
      <text x="74" y="33" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">Grade 4 Algebra</text>
      <g fill="#f57c00">{[1, 2, 3, 4].map((n) => Array.from({ length: n }, (_, i) => <circle key={`${n}-${i}`} cx={34 + (n - 1) * 36} cy={112 - i * 14} r="5" />))}</g>
      <text x="206" y="74" font-size="22" font-weight="800" fill="#14263f">n + 8 = 20</text>
      <text x="206" y="106" font-size="22" font-weight="800" fill="#1565c0">n = 12</text>
    </svg>
  );
}

/** A question with a big Read to me button and big answer buttons. */
function ReadingHelp(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 150" class="nv nv-reading" font-family="Inter, system-ui, sans-serif">
      <rect x="6" y="6" width="308" height="138" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5" />
      <rect x="18" y="16" width="112" height="30" rx="15" fill="#fbc02d" />
      <path d="M36 25v12l8-4h4v-4h-4z" fill="#7a4a00" /><path d="M52 27q5 4 0 8M57 24q9 7 0 14" fill="none" stroke="#7a4a00" stroke-width="2.200" stroke-linecap="round" />
      <text x="66" y="36" font-size="12" font-weight="800" fill="#7a4a00">Read to me</text>
      <text x="18" y="68" font-size="17" font-weight="700" fill="#14263f">What is 4 × 6?</text>
      <rect x="18" y="82" width="132" height="48" rx="12" fill="#e3eefb" stroke="#1565c0" stroke-width="2.500" />
      <text x="84" y="113" font-size="20" font-weight="800" fill="#14263f" text-anchor="middle">24</text>
      <rect x="168" y="82" width="132" height="48" rx="12" fill="#e3eefb" stroke="#c9d4e8" stroke-width="2.500" />
      <text x="234" y="113" font-size="20" font-weight="800" fill="#14263f" text-anchor="middle">10</text>
    </svg>
  );
}

export const NEWS_VISUALS: Record<string, () => JSX.Element> = { overviewVideo: OverviewVideoPic, sheet: Sheet, eraser: Eraser, grade2Number: GradeTwoNumber, grade3Money: GradeThreeMoney, grade3Space: GradeThreeSpace, grade3Data: GradeThreeData, grade3Algebra: GradeThreeAlgebra, grade3Number: GradeThreeNumber, grade4Money: GradeFourMoney, grade4Space: GradeFourSpace, grade4Data: GradeFourData, grade4Algebra: GradeFourAlgebra, grade4: GradeFour, readingHelp: ReadingHelp };

/** The picture for one "What is new" item, or nothing when there is none (a test makes sure every item has one). */
export function NewsVisual({ id }: { id: string }): JSX.Element | null {
  const V = NEWS_VISUALS[id];
  return V ? <figure class="newsvis"><V /></figure> : null;
}
