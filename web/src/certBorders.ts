// Ornate certificate borders, drawn as SVG on a 1100 x 850 page (11 x 8.5 inches, 100 units to the inch). They take their colour from
// currentColor and the paper colour from var(--paper), so each certificate design can recolour them. Only "baroque" is offered today;
// the other two are kept ready to offer caregivers as a choice later (docs/BACKLOG.md).
export type BorderId = 'baroque' | 'filigree' | 'deco';
export const BORDERS: { id: BorderId; available: boolean }[] = [
  { id: 'baroque', available: true },
  { id: 'filigree', available: false },
  { id: 'deco', available: false },
];
export const PAGE = { w: 1100, h: 850 };
const { w: W, h: H } = PAGE;

const f = (n: number): string => (Math.round(n * 10) / 10).toString();

/** A spiral curl from (cx, cy): r0 is the start radius, dir is 1 or -1, rot is the start angle in degrees. */
function spiral(cx: number, cy: number, r0: number, turns: number, dir: 1 | -1, rot: number): string {
  const n = Math.round(turns * 28);
  const a0 = (rot * Math.PI) / 180;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const ang = a0 + dir * t * turns * 2 * Math.PI;
    const r = r0 * (1 - 0.82 * t);
    pts.push(`${f(cx + r * Math.cos(ang))} ${f(cy + r * Math.sin(ang))}`);
  }
  return `M${pts.join(' L')}`;
}

/** A leaf (teardrop) whose base is at (x, y), pointing at `a` degrees. */
const leaf = (x: number, y: number, a: number, len: number, w: number): string =>
  `<path transform="translate(${f(x)} ${f(y)}) rotate(${a})" d="M0 0 C${f(len * 0.25)} ${f(-w)} ${f(len * 0.75)} ${f(-w)} ${f(len)} 0 C${f(len * 0.75)} ${f(w)} ${f(len * 0.25)} ${f(w)} 0 0Z" fill="currentColor"/>`;

function rosette8(cx: number, cy: number, r: number): string {
  let o = '<g>';
  for (let i = 0; i < 8; i++) o += leaf(cx + r * 0.5 * Math.cos((i * Math.PI) / 4), cy + r * 0.5 * Math.sin((i * Math.PI) / 4), i * 45, r, r * 0.32);
  return `${o}<circle cx="${cx}" cy="${cy}" r="${f(r * 0.38)}" fill="var(--paper)" stroke="currentColor" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${f(r * 0.17)}" fill="currentColor"/></g>`;
}

/** One arm of a baroque corner, running right from the rosette; the other arm is its mirror image across the diagonal. */
const arm = (): string =>
  '<g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">' +
  '<path d="M74 58 C88 40 104 76 122 58 S146 42 160 56"/>' +
  `<path d="${spiral(165, 64, 13, 1.7, -1, -100)}"/>` +
  `<path d="${spiral(112, 72, 8, 1.5, 1, -80)}" stroke-width="2.2"/>` +
  `<path d="${spiral(96, 40, 7, 1.4, -1, 80)}" stroke-width="2.2"/>` +
  '<path d="M74 66 C100 90 130 84 150 72" stroke-width="1.4"/></g>' +
  leaf(88, 46, -52, 17, 5) + leaf(104, 72, 52, 17, 5) + leaf(130, 50, -60, 15, 4.5) + leaf(138, 66, 50, 14, 4) + leaf(120, 76, 100, 12, 3.6);

const baroqueCorner = (): string =>
  '<g><g fill="none" stroke="currentColor" stroke-linecap="round"><path stroke-width="3.2" d="M34 120 C34 60 60 34 120 34"/><path stroke-width="1.4" d="M44 110 C44 66 66 44 110 44"/></g>' +
  arm() + `<g transform="matrix(0 1 1 0 0 0)">${arm()}</g>` + rosette8(52, 52, 26) +
  '<g fill="currentColor"><circle cx="34" cy="34" r="4"/><circle cx="26" cy="86" r="2.4"/><circle cx="86" cy="26" r="2.4"/><circle cx="116" cy="40" r="2"/><circle cx="40" cy="116" r="2"/></g></g>';

/** A small cartouche for the middle of an edge, drawn along the edge. */
function baroqueMid(): string {
  const side = (): string =>
    `<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M8 0 C22 -12 38 10 56 0"/><path d="${spiral(60, 8, 10, 1.6, -1, -110)}"/><path d="${spiral(32, -6, 6, 1.4, 1, 100)}" stroke-width="2"/></g>` +
    leaf(20, -4, -40, 14, 4) + leaf(40, 6, 45, 13, 3.6);
  return `<g><path d="M-9 0 L0 -9 L9 0 L0 9Z" fill="currentColor"/><circle r="3" fill="var(--paper)"/>${side()}<g transform="scale(-1 1)">${side()}</g><g fill="currentColor"><circle cx="86" cy="0" r="2.2"/><circle cx="-86" cy="0" r="2.2"/></g></g>`;
}

const corners = (c: string): string =>
  `${c}<g transform="translate(${W} 0) scale(-1 1)">${c}</g><g transform="translate(0 ${H}) scale(1 -1)">${c}</g><g transform="translate(${W} ${H}) scale(-1 -1)">${c}</g>`;

function baroque(): string {
  const i1 = 30, i2 = 47;
  const m = baroqueMid();
  return (
    `<rect x="${i1}" y="${i1}" width="${W - 2 * i1}" height="${H - 2 * i1}" fill="none" stroke="currentColor" stroke-width="3.4"/>` +
    `<rect x="${i2}" y="${i2}" width="${W - 2 * i2}" height="${H - 2 * i2}" fill="none" stroke="currentColor" stroke-width="1.3"/>` +
    corners(baroqueCorner()) +
    `<g transform="translate(${W / 2} ${i1})">${m}</g><g transform="translate(${W / 2} ${H - i1}) rotate(180)">${m}</g>` +
    `<g transform="translate(${i1} ${H / 2}) rotate(-90)">${m}</g><g transform="translate(${W - i1} ${H / 2}) rotate(90)">${m}</g>`
  );
}

/** A lace band: a repeating pair of scrolls with a fleuron, like a printed security border. */
const tile = (): string =>
  `<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="${spiral(10, 17, 7, 1.5, 1, 180)}"/><path d="${spiral(24, 17, 7, 1.5, -1, 0)}"/><path d="M10 10 C14 2 20 2 24 10 M10 24 C14 32 20 32 24 24"/><path d="M0 17H3M31 17H34"/></g>` +
  '<circle cx="17" cy="17" r="2.4" fill="currentColor"/><path d="M17 6 L19 10 L17 13 L15 10Z M17 28 L19 24 L17 21 L15 24Z" fill="currentColor"/>';

function filigree(): string {
  const a = 22, b = 56;
  const band = (x: number, y: number, w: number, h: number, id: string): string => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
  let o = `<defs><pattern id="cert-pf" width="34" height="34" patternUnits="userSpaceOnUse">${tile()}</pattern><pattern id="cert-pv" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">${tile()}</pattern></defs>`;
  o += `<rect x="${a}" y="${a}" width="${W - 2 * a}" height="${H - 2 * a}" fill="none" stroke="currentColor" stroke-width="6"/><rect x="${b + 2}" y="${b + 2}" width="${W - 2 * b - 4}" height="${H - 2 * b - 4}" fill="none" stroke="currentColor" stroke-width="2"/>`;
  o += band(b, a + 4, W - 2 * b, 34, 'cert-pf') + band(b, H - a - 38, W - 2 * b, 34, 'cert-pf') + band(a + 4, b, 34, H - 2 * b, 'cert-pv') + band(W - a - 38, b, 34, H - 2 * b, 'cert-pv');
  for (const [x, y] of [[a + 4, a + 4], [W - a - 38, a + 4], [a + 4, H - a - 38], [W - a - 38, H - a - 38]] as const) o += `<g transform="translate(${x} ${y})"><rect width="34" height="34" fill="var(--paper)"/>${rosette8(17, 17, 15)}</g>`;
  return o;
}

function deco(): string {
  const c =
    '<g fill="none" stroke="currentColor" stroke-width="3.6" stroke-linejoin="miter"><path d="M60 190 V60 H190"/><path d="M74 150 V74 H150"/><path d="M88 118 V88 H118"/><path d="M60 110 H46 M110 60 V46 M74 130 H46 M130 74 V46"/><rect x="100" y="100" width="22" height="22" stroke-width="3"/><rect x="107" y="107" width="8" height="8" fill="currentColor" stroke="none"/><path d="M122 111 H150 M111 122 V150" stroke-width="3"/></g><g fill="currentColor"><rect x="150" y="68" width="12" height="12"/><rect x="68" y="150" width="12" height="12"/></g>';
  const m = '<g fill="currentColor"><path d="M-14 0 L0 -14 L14 0 L0 14Z"/></g><g fill="none" stroke="currentColor" stroke-width="3"><path d="M-70 0H-24M24 0H70"/><path d="M-90 -9V9M90 -9V9"/></g>';
  return (
    `<rect x="30" y="30" width="${W - 60}" height="${H - 60}" fill="none" stroke="currentColor" stroke-width="9"/><rect x="46" y="46" width="${W - 92}" height="${H - 92}" fill="none" stroke="currentColor" stroke-width="2"/>` +
    corners(c) +
    `<g transform="translate(${W / 2} 30)">${m}</g><g transform="translate(${W / 2} ${H - 30})">${m}</g><g transform="translate(30 ${H / 2}) rotate(90)">${m}</g><g transform="translate(${W - 30} ${H / 2}) rotate(90)">${m}</g>`
  );
}

const DRAW: Record<BorderId, () => string> = { baroque, filigree, deco };

/** The inside of the border's <svg viewBox="0 0 1100 850">. Only markup built from numbers in this file: nothing a person typed. */
export const borderSvg = (id: BorderId): string => DRAW[id]();
