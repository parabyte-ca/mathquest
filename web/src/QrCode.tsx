import { useMemo } from 'preact/hooks';
import { qrMatrix, qrPath } from '../../shared/qr';

/** A QR code drawn as one SVG path (black on white, with its quiet edge), so it prints sharp at any size and nothing is fetched. */
export function QrCode({ text, label, class: cls = 'qr' }: { text: string; label: string; class?: string }) {
  const { n, d } = useMemo(() => { const m = qrMatrix(text); return { n: m.length, d: qrPath(m) }; }, [text]);
  return (
    <svg class={cls} viewBox={`-3 -3 ${n + 6} ${n + 6}`} role="img" aria-label={label} shape-rendering="crispEdges" data-link={text}>
      <rect x="-3" y="-3" width={n + 6} height={n + 6} fill="#fff" />
      <path d={d} fill="#000" />
    </svg>
  );
}
