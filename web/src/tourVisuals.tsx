import type { JSX } from 'preact';
import { Sheet } from './newsVisuals';

/**
 * A small picture for each orientation step that has no part of the page to point at (web/src/tour.tsx TOURS). Drawn in code from the
 * app's own shapes and colours; decorative (the step's words say the same, so it is hidden from screen readers); every step listed in
 * TOUR_VISUALS must have one (tests/guide.test.ts). Keys are "<kind>.<step id>".
 */
const BASE = { role: 'presentation', 'aria-hidden': 'true', focusable: 'false' } as const;

/** The pairing code on the student's device goes into the caregiver's phone. */
function Devices(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 170" class="nv nv-tour">
 <rect x="8" y="14" width="150" height="142" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5"/>
 <text x="83" y="42" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="11" font-weight="700" fill="#566074">STUDENT'S DEVICE</text>
 <text x="83" y="62" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="10" fill="#566074">Pairing code</text>
 <rect x="26" y="72" width="114" height="42" rx="8" fill="#e3eefb"/>
 <text x="83" y="102" text-anchor="middle" font-family="'Fira Code',ui-monospace,monospace" font-size="26" font-weight="700" fill="#1b2d6b" letter-spacing="2">482 913</text>
 <rect x="40" y="128" width="86" height="16" rx="8" fill="#e9eef7"/>
 <path d="M164 85C176 85 178 85 190 85" stroke="#e07a1f" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/><path d="M186 79l8 6-8 6" fill="none" stroke="#e07a1f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
 <rect x="198" y="14" width="114" height="142" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.5"/>
 <text x="255" y="40" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="10" font-weight="700" fill="#566074">YOUR PHONE</text>
 <rect x="210" y="50" width="90" height="26" rx="6" fill="#fff" stroke="#9aa6bd" stroke-width="2"/>
 <text x="218" y="68" font-family="'Fira Code',ui-monospace,monospace" font-size="13" font-weight="700" fill="#1b2d6b">482913</text>
 <rect x="210" y="86" width="90" height="28" rx="8" fill="#1565c0"/>
 <text x="255" y="105" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="11" font-weight="700" fill="#fff">Approve device</text>
 <circle cx="222" cy="136" r="9" fill="#1b6e3c"/><path d="M217 136l4 4 7-8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
 <text x="238" y="140" font-family="Inter,system-ui,sans-serif" font-size="10" font-weight="700" fill="#1b6e3c">Approved</text>
</svg>
  );
}

/** A reward to work toward, a short message, and a family goal. */
function Goals(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 170" font-family="Inter,system-ui,sans-serif" class="nv nv-tour">
 <rect x="8" y="8" width="304" height="46" rx="10" fill="#fff" stroke="#c9d4e8" stroke-width="2"/>
 <circle cx="30" cy="31" r="12" fill="#fbc02d"/><path d="M30 24l2.2 4.600 5 .7-3.600 3.500.9 5L30 35.300 25.500 37.800l.9-5L22.800 29.300l5-.7z" fill="#7a4a00"/>
 <text x="52" y="28" font-size="12" font-weight="700" fill="#1b2d6b">Movie night</text>
 <rect x="52" y="35" width="190" height="9" rx="4.500" fill="#e3eefb"/><rect x="52" y="35" width="122" height="9" rx="4.500" fill="#1565c0"/>
 <text x="250" y="44" font-size="10" fill="#566074">320 / 500 XP</text>
 <path d="M12 74h200a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10h-170l-14 12v-12h-16a10 10 0 0 1-10-10v-22a10 10 0 0 1 10-10z" fill="#fff4de" stroke="#e8c27a" stroke-width="2"/>
 <text x="24" y="100" font-size="12" fill="#6b4a00">Great job today!</text>
 <rect x="8" y="128" width="304" height="36" rx="10" fill="#fff" stroke="#c9d4e8" stroke-width="2"/>
 <circle cx="26" cy="146" r="9" fill="#d3ecf6"/><circle cx="46" cy="146" r="9" fill="#fde1f1"/>
 <text x="64" y="144" font-size="11" font-weight="700" fill="#1b6e3c">Pizza Friday</text>
 <rect x="64" y="150" width="180" height="7" rx="3.500" fill="#e3f0e6"/><rect x="64" y="150" width="110" height="7" rx="3.500" fill="#1b6e3c"/>
 <text x="252" y="157" font-size="10" fill="#566074">together</text>
</svg>
  );
}

/** The same page in Light, Dark and System. */
function Theme(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 130" font-family="Inter,system-ui,sans-serif" class="nv nv-tour">
 <defs><clipPath id="tv-lt"><rect x="8" y="8" width="92" height="84" rx="10"/></clipPath><clipPath id="tv-dk"><rect x="114" y="8" width="92" height="84" rx="10"/></clipPath><clipPath id="tv-sy"><rect x="220" y="8" width="92" height="84" rx="10"/></clipPath></defs>
 <g clip-path="url(#tv-lt)"><rect x="8" y="8" width="92" height="84" fill="#f5f7fb"/><rect x="16" y="18" width="76" height="14" rx="4" fill="#fff" stroke="#d8e0ee"/><rect x="16" y="38" width="76" height="26" rx="4" fill="#fff" stroke="#d8e0ee"/><rect x="16" y="70" width="36" height="14" rx="5" fill="#1565c0"/></g>
 <g clip-path="url(#tv-dk)"><rect x="114" y="8" width="92" height="84" fill="#0f1624"/><rect x="122" y="18" width="76" height="14" rx="4" fill="#182236" stroke="#2a3750"/><rect x="122" y="38" width="76" height="26" rx="4" fill="#182236" stroke="#2a3750"/><rect x="122" y="70" width="36" height="14" rx="5" fill="#64b5f6"/></g>
 <g clip-path="url(#tv-sy)"><rect x="220" y="8" width="46" height="84" fill="#f5f7fb"/><rect x="266" y="8" width="46" height="84" fill="#0f1624"/><rect x="228" y="18" width="38" height="14" rx="4" fill="#fff" stroke="#d8e0ee"/><rect x="266" y="18" width="38" height="14" rx="4" fill="#182236" stroke="#2a3750"/><rect x="228" y="38" width="38" height="26" rx="4" fill="#fff" stroke="#d8e0ee"/><rect x="266" y="38" width="38" height="26" rx="4" fill="#182236" stroke="#2a3750"/><rect x="228" y="70" width="36" height="14" rx="5" fill="#1565c0"/></g>
 <rect x="8" y="8" width="92" height="84" rx="10" fill="none" stroke="#9aa6bd" stroke-width="2"/><rect x="114" y="8" width="92" height="84" rx="10" fill="none" stroke="#9aa6bd" stroke-width="2"/><rect x="220" y="8" width="92" height="84" rx="10" fill="none" stroke="#1565c0" stroke-width="3"/>
 <g font-size="12" font-weight="700" fill="#1b2d6b" text-anchor="middle"><text x="54" y="112">Light</text><text x="160" y="112">Dark</text><text x="266" y="112">System</text></g>
 <text x="266" y="125" font-size="9" fill="#566074" text-anchor="middle">follows your device</text>
</svg>
  );
}

/** Only the students who are ticked are shared with the other caregiver. */
function Share(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 150" font-family="Inter,system-ui,sans-serif" class="nv nv-tour">
 <circle cx="34" cy="48" r="20" fill="#e3eefb"/><circle cx="34" cy="42" r="7" fill="#1565c0"/><path d="M20 62Q34 48 48 62" fill="#1565c0"/>
 <text x="34" y="86" font-size="10" font-weight="700" fill="#1b2d6b" text-anchor="middle">You</text>
 <rect x="76" y="18" width="130" height="30" rx="8" fill="#fff" stroke="#1565c0" stroke-width="2.500"/>
 <rect x="86" y="27" width="12" height="12" rx="3" fill="#1565c0"/><path d="M89 33l3 3 5-6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
 <circle cx="116" cy="33" r="8" fill="#d3ecf6"/><text x="130" y="37" font-size="11" font-weight="700" fill="#1b2d6b">Robin</text>
 <rect x="76" y="56" width="130" height="30" rx="8" fill="#fff" stroke="#c9d4e8" stroke-width="2"/>
 <rect x="86" y="65" width="12" height="12" rx="3" fill="#fff" stroke="#9aa6bd" stroke-width="2"/>
 <circle cx="116" cy="71" r="8" fill="#fde1f1"/><text x="130" y="75" font-size="11" fill="#566074">Sam</text>
 <path d="M212 33H258" stroke="#e07a1f" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/><path d="M254 27l8 6-8 6" fill="none" stroke="#e07a1f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
 <circle cx="288" cy="48" r="20" fill="#fff4de"/><circle cx="288" cy="42" r="7" fill="#c9890a"/><path d="M274 62Q288 48 302 62" fill="#c9890a"/>
 <text x="288" y="86" font-size="10" font-weight="700" fill="#7a4a00" text-anchor="middle">Co-parent</text>
 <rect x="76" y="100" width="230" height="38" rx="8" fill="#eef3fb"/>
 <text x="88" y="116" font-size="10" fill="#566074">They get one email with a sign-in link.</text>
 <text x="88" y="130" font-size="10" fill="#566074">Nothing says if they already have an account.</text>
</svg>
  );
}

/** Three kinds of help, each a little further. */
function Hints(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 170" font-family="Inter,system-ui,sans-serif" class="nv nv-tour">
 <rect x="10" y="116" width="96" height="44" rx="8" fill="#e3eefb" stroke="#1565c0" stroke-width="2"/><text x="58" y="136" font-size="11" font-weight="700" fill="#1b2d6b" text-anchor="middle">1  Nudge</text><text x="58" y="151" font-size="9" fill="#566074" text-anchor="middle">a small push</text>
 <rect x="112" y="80" width="96" height="80" rx="8" fill="#cfe2fa" stroke="#1565c0" stroke-width="2"/><text x="160" y="100" font-size="11" font-weight="700" fill="#1b2d6b" text-anchor="middle">2  A step</text><text x="160" y="115" font-size="9" fill="#566074" text-anchor="middle">one worked step</text>
 <rect x="214" y="44" width="96" height="116" rx="8" fill="#b6d3f6" stroke="#1565c0" stroke-width="2"/><text x="262" y="64" font-size="11" font-weight="700" fill="#1b2d6b" text-anchor="middle">3  Example</text><text x="262" y="79" font-size="9" fill="#566074" text-anchor="middle">the whole way</text>
 <g transform="translate(20 20)"><circle cx="14" cy="14" r="12" fill="#fbc02d"/><path d="M9 25h10M11 29h6" stroke="#7a4a00" stroke-width="2.200" stroke-linecap="round"/><path d="M14 8a6 6 0 0 0-3 11h6a6 6 0 0 0-3-11z" fill="#fff" opacity=".7"/></g>
 <text x="58" y="30" font-size="11" font-weight="700" fill="#1b2d6b">Hints are fine!</text><text x="58" y="44" font-size="9.500" fill="#566074">You still earn points.</text>
</svg>
  );
}

/** Pen, Erase and Undo, and a line with a gap rubbed out. */
function Tools(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 130" font-family="Inter,system-ui,sans-serif" class="nv nv-tour">
 <rect x="8" y="30" width="304" height="92" rx="12" fill="#fff" stroke="currentColor" stroke-width="2.500" stroke-dasharray="6 5"/>
 <g fill="none" stroke="#1b2d6b" stroke-width="5" stroke-linecap="round"><path d="M30 94C55 52 85 52 108 80"/><path d="M168 80C196 108 232 108 290 64"/></g>
 <circle cx="138" cy="80" r="22" fill="none" stroke="#e07a1f" stroke-width="4"/>
 <rect x="8" y="2" width="56" height="24" rx="8" fill="#e3eefb"/><text x="36" y="18" font-size="11" font-weight="700" fill="#1b2d6b" text-anchor="middle">Pen</text>
 <rect x="70" y="2" width="64" height="24" rx="8" fill="#1565c0"/><text x="102" y="18" font-size="11" font-weight="700" fill="#fff" text-anchor="middle">Erase</text>
 <rect x="140" y="2" width="56" height="24" rx="8" fill="#e3eefb"/><text x="168" y="18" font-size="11" font-weight="700" fill="#1b2d6b" text-anchor="middle">Undo</text>
</svg>
  );
}

/** The avatar, a level, the filling XP bar and colours to unlock. */
function Rewards(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 150" font-family="Inter,system-ui,sans-serif" class="nv nv-tour">
 <circle cx="36" cy="38" r="26" fill="#fde1f1"/><path d="M26 18l4 14M46 18l-4 14" stroke="#f59bb6" stroke-width="5" stroke-linecap="round"/><ellipse cx="36" cy="42" rx="16" ry="14" fill="#fff" stroke="#e8b6d0" stroke-width="2"/><circle cx="30" cy="40" r="2.200" fill="#2d1420"/><circle cx="42" cy="40" r="2.200" fill="#2d1420"/><path d="M31 48Q36 52 41 48" stroke="#7a2a44" stroke-width="2" fill="none" stroke-linecap="round"/>
 <rect x="74" y="14" width="62" height="22" rx="11" fill="#1565c0"/><text x="105" y="29" font-size="11" font-weight="700" fill="#fff" text-anchor="middle">Level 6</text>
 <rect x="74" y="44" width="230" height="14" rx="7" fill="#e3eefb"/><rect x="74" y="44" width="142" height="14" rx="7" fill="#fb8c00"/>
 <text x="74" y="76" font-size="10" fill="#566074">310 of 500 XP to level 7  ·  4 day streak</text>
 <text x="12" y="108" font-size="10" font-weight="700" fill="#1b2d6b">New things to unlock</text>
 <g><circle cx="26" cy="128" r="12" fill="#1565c0"/><circle cx="56" cy="128" r="12" fill="#fb8c00"/><circle cx="86" cy="128" r="12" fill="#2e7d4f"/><circle cx="116" cy="128" r="12" fill="#b3124f"/>
 <circle cx="152" cy="128" r="12" fill="#e9eef7" stroke="#9aa6bd" stroke-width="2" stroke-dasharray="3 3"/><rect x="146" y="127" width="12" height="9" rx="2" fill="#9aa6bd"/><path d="M148 127v-3a4 4 0 0 1 8 0v3" fill="none" stroke="#9aa6bd" stroke-width="2"/>
 <circle cx="186" cy="128" r="12" fill="#e9eef7" stroke="#9aa6bd" stroke-width="2" stroke-dasharray="3 3"/><rect x="180" y="127" width="12" height="9" rx="2" fill="#9aa6bd"/><path d="M182 127v-3a4 4 0 0 1 8 0v3" fill="none" stroke="#9aa6bd" stroke-width="2"/></g>
 <text x="214" y="132" font-size="10" fill="#566074">colours and avatars</text>
</svg>
  );
}

/** Skills known, being worked on, and next. */
function SkillMap(): JSX.Element {
  return (
    <svg {...BASE} viewBox="0 0 320 160" font-family="Inter,system-ui,sans-serif" class="nv nv-tour">
 <g stroke="#9aa6bd" stroke-width="3" stroke-linecap="round"><path d="M40 100L100 60M100 60L170 90M170 90L230 50M170 90L240 118M100 60L120 20"/></g>
 <g><circle cx="40" cy="100" r="16" fill="#1b6e3c"/><path d="M32 100l6 6 10-12" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>
 <circle cx="100" cy="60" r="16" fill="#1b6e3c"/><path d="M92 60l6 6 10-12" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>
 <circle cx="170" cy="90" r="16" fill="#fff" stroke="#fb8c00" stroke-width="5"/><path d="M170 90V80M170 90l7 4" stroke="#fb8c00" stroke-width="3" stroke-linecap="round"/>
 <circle cx="120" cy="20" r="12" fill="#fff" stroke="#9aa6bd" stroke-width="3" stroke-dasharray="4 3"/>
 <circle cx="230" cy="50" r="12" fill="#fff" stroke="#9aa6bd" stroke-width="3" stroke-dasharray="4 3"/>
 <circle cx="240" cy="118" r="12" fill="#fff" stroke="#9aa6bd" stroke-width="3" stroke-dasharray="4 3"/></g>
 <g font-size="10"><circle cx="18" cy="146" r="5" fill="#1b6e3c"/><text x="28" y="150" fill="#566074">You know it</text><circle cx="124" cy="146" r="5" fill="#fff" stroke="#fb8c00" stroke-width="2.500"/><text x="134" y="150" fill="#566074">Working on</text><circle cx="230" cy="146" r="5" fill="#fff" stroke="#9aa6bd" stroke-width="2" stroke-dasharray="2 2"/><text x="240" y="150" fill="#566074">Next up</text></g>
</svg>
  );
}

export const TOUR_VISUALS: Record<string, () => JSX.Element> = {
  'caregiver.devices': Devices,
  'caregiver.goals': Goals,
  'caregiver.worksheets': Sheet,
  'caregiver.theme': Theme,
  'caregiver.share': Share,
  'student.hints': Hints,
  'student.tools': Tools,
  'student.rewards': Rewards,
  'student.map': SkillMap,
  'student.sheet': Sheet,
};

/** The picture for one tour step, or nothing when the step has none. */
export function TourVisual({ kind, id }: { kind: string; id: string }): JSX.Element | null {
  const V = TOUR_VISUALS[`${kind}.${id}`];
  return V ? <figure class="newsvis"><V /></figure> : null;
}
