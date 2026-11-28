import { useEffect, useState } from 'preact/hooks';
import { api } from '../api';
import { t, useLang } from '../i18n';

interface Found { studentId: string; focus: string[]; tier: string; count: number; seed: number }

/** Where a printed sheet's QR code (or its typed code) lands: finds the sheet and opens it ready to mark. */
export function Mark({ go }: { go: (to: string) => void }) {
  useLang();
  const initial = new URLSearchParams(location.search).get('c') ?? '';
  const [code, setCode] = useState(initial);
  const [state, setState] = useState<'idle' | 'opening' | 'missing' | 'slow'>(initial ? 'opening' : 'idle');

  const open = async (c: string): Promise<void> => {
    setState('opening');
    const r = await api<Found>('GET', `/worksheets/${encodeURIComponent(c.trim())}`);
    if (r.ok) {
      const d = r.data;
      history.replaceState(null, '', '/app'); // going back from the sheet leads home, not here again
      go(`/app/worksheet?student=${encodeURIComponent(d.studentId)}&focus=${encodeURIComponent(d.focus.join(','))}&tier=${d.tier}&count=${d.count}&seed=${d.seed}&mark=1`);
    } else setState(r.status === 429 ? 'slow' : 'missing');
  };
  useEffect(() => { if (initial) void open(initial); }, []);

  return (
    <section class="card narrow" aria-labelledby="mark-title">
      <h1 id="mark-title">{t('mark.title')}</h1>
      {state === 'opening' && <p role="status">{t('mark.opening')}</p>}
      {state === 'missing' && <p class="note warn" role="alert">{t('mark.notFound')}</p>}
      {state === 'slow' && <p class="note warn" role="alert">{t('mark.slow')}</p>}
      {state !== 'opening' && (
        <form onSubmit={(e) => { e.preventDefault(); if (code.trim()) void open(code); }}>
          <p class="muted">{t('mark.help')}</p>
          <label for="sheet-code">{t('mark.code')}</label>
          <input id="sheet-code" autocomplete="off" autocapitalize="characters" spellcheck={false} maxLength={12} value={code} onInput={(e) => setCode((e.target as HTMLInputElement).value)} />
          <button type="submit" disabled={!code.trim()}>{t('mark.go')}</button>
        </form>
      )}
      <p><a href="/app" onClick={(e) => { e.preventDefault(); go('/app'); }}>{t('common.back')}</a></p>
    </section>
  );
}
