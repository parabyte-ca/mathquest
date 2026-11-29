import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from './i18n';
import { eraseAt, History, type Stroke } from '../../shared/scratch';

/** The ring is about 12 px wide on screen, whatever the size of the drawing. */
const RING_PX = 12;

/** A drawing area for working things out. It is never graded and never leaves the device. */
export function Scratchpad({ resetKey }: { resetKey: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Stroke[]>([]);
  const history = useRef(new History());
  const drawing = useRef(false);
  const touched = useRef(false);
  const [empty, setEmpty] = useState(true);
  const [erasing, setErasing] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [ring, setRing] = useState<{ x: number; y: number } | null>(null);
  const [said, setSaid] = useState('');

  const paint = () => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, c.width, c.height);
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.strokeStyle = getComputedStyle(c).getPropertyValue('--ink') || '#14213d';
    for (const s of strokes.current) {
      g.beginPath();
      s.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
      if (s.length === 1) g.lineTo(s[0]!.x + 0.1, s[0]!.y);
      g.stroke();
    }
    setEmpty(strokes.current.length === 0);
    setCanUndo(history.current.size > 0);
  };

  useEffect(() => { strokes.current = []; history.current.clear(); paint(); }, [resetKey]);

  const pos = (e: PointerEvent) => {
    const c = ref.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  };

  const toggle = (on: boolean) => { setErasing(on); setSaid(on ? t('scratch.eraseOn') : t('scratch.eraseOff')); };
  /** Rubs out under the ring; the first thing it removes in a gesture saves one undo step, so one rub is one Undo. */
  const rub = (e: PointerEvent) => {
    const c = ref.current!;
    const r = c.getBoundingClientRect();
    const next = eraseAt(strokes.current, pos(e), RING_PX * (c.width / r.width));
    if (next === strokes.current) return;
    if (!touched.current) { history.current.push(strokes.current); touched.current = true; }
    strokes.current = next;
    paint();
  };
  const track = (e: PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    setRing({ x: e.clientX - r.left, y: e.clientY - r.top });
  };

  return (
    <div class="scratch">
      <div class="scratch-bar">
        <strong>{t('scratch.title')}</strong>
        <span class="muted small">{t('scratch.note')}</span>
        <div class="scratch-tools" role="group" aria-label={t('scratch.tools')}>
          <button type="button" class="secondary small tool" aria-pressed={!erasing} onClick={() => toggle(false)}>{t('scratch.pen')}</button>
          <button type="button" class="secondary small tool" aria-pressed={erasing} onClick={() => toggle(true)}>{t('scratch.erase')}</button>
        </div>
        <button type="button" class="secondary small" disabled={!canUndo} onClick={() => { const back = history.current.pop(); if (back) { strokes.current = back; paint(); } }}>{t('scratch.undo')}</button>
        <button type="button" class="secondary small" disabled={empty} onClick={() => { history.current.push(strokes.current); strokes.current = []; paint(); setSaid(t('scratch.cleared')); }}>{t('scratch.clear')}</button>
      </div>
      <p class="sr" role="status" aria-live="polite">{said}</p>
      <div class={`canvas-wrap${erasing ? ' erasing' : ''}`}>
        <canvas
          ref={ref} width={600} height={260} class="canvas" role="img" aria-label={t('scratch.title')}
          onPointerDown={(e) => {
            (e.target as Element).setPointerCapture(e.pointerId); drawing.current = true; touched.current = false;
            if (erasing) { track(e); rub(e); } else { history.current.push(strokes.current); strokes.current = [...strokes.current, [pos(e)]]; paint(); }
          }}
          onPointerMove={(e) => { if (erasing) track(e); if (drawing.current) { if (erasing) rub(e); else { strokes.current.at(-1)!.push(pos(e)); paint(); } } }}
          onPointerUp={() => { drawing.current = false; }}
          onPointerCancel={() => { drawing.current = false; }}
          onPointerLeave={() => setRing(null)}
        />
        {erasing && ring && <span class="eraser-ring" aria-hidden="true" style={{ left: `${ring.x}px`, top: `${ring.y}px`, width: `${RING_PX * 2}px`, height: `${RING_PX * 2}px` }} />}
      </div>
    </div>
  );
}
