import { useEffect, useState } from 'preact/hooks';
import { api } from '../api';
import { Avatar } from '../avatars';
import { borderSvg } from '../certBorders';
import { t, useLang } from '../i18n';
import { CERT_DESIGNS, certColours, type CertDesign, type CertKind } from '../../../shared/certificate';

interface Cert {
  kind: CertKind;
  student: { displayName: string; grade: number; language: 'en' | 'fr' };
  look: { avatar: string; frame: string; palette: string };
  heading: { en: string; fr: string };
  detail: { en: string; fr: string };
  icon: string;
  date: string;
  issuedOn: string;
  issuedBy: string;
}

/** A small drawing for each kind of achievement, in the accent colour. */
const GLYPH: Record<CertKind, string> = {
  goal: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>',
  badge: '<path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.7 6.7 19.6l1.1-6L3.4 9.4l6-.8z" fill="currentColor"/>',
  level: '<path d="M12 2c3 2.6 4.5 6 4.5 9.5L15 16H9l-1.5-4.5C7.5 8 9 4.6 12 2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="1.8" fill="currentColor"/><path d="M9 16l-2 3.5M15 16l2 3.5M12 17v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  family: '<path d="M3 11l9-7 9 7v9H3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 20v-6h4v6" fill="none" stroke="currentColor" stroke-width="2"/>',
};

/** The ribbon seal: a scalloped rosette with two tails, the shield logo in its middle. */
const ROSETTE = (() => {
  let dots = '';
  for (let i = 0; i < 24; i++) { const a = (i * 15 * Math.PI) / 180; dots += `<circle cx="${(50 + 38 * Math.cos(a)).toFixed(1)}" cy="${(50 + 38 * Math.sin(a)).toFixed(1)}" r="9"/>`; }
  return `<svg class="rosette" viewBox="0 0 100 130" aria-hidden="true"><path d="M30 80l-12 48 20-11 12 12 8-46zM70 80l12 48-20-11-12 12-8-46z" fill="currentColor" opacity=".75"/><g fill="currentColor">${dots}<circle cx="50" cy="50" r="40"/></g><circle cx="50" cy="50" r="33" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="50" cy="50" r="29" fill="var(--paper)"/></svg>`;
})();

const KEY = 'mq_cert_design';
const savedDesign = (): CertDesign => {
  try { const v = localStorage.getItem(KEY); if (CERT_DESIGNS.includes(v as CertDesign)) return v as CertDesign; } catch { /* no storage: the first design */ }
  return 'classic';
};

/** Printing a certificate needs a landscape Letter page with no margins; that must not change how the worksheets print. */
function useLandscapePage(): void {
  useEffect(() => {
    const el = document.createElement('style');
    el.textContent = '@page { size: letter landscape; margin: 0 }';
    document.head.appendChild(el);
    return () => el.remove();
  }, []);
}

/** A certificate a caregiver can print for something a student has really earned. It is written in the student's language. */
export function Certificate({ go }: { go: (to: string) => void }) {
  useLang();
  useLandscapePage();
  const q = new URLSearchParams(location.search);
  const student = q.get('student') ?? '';
  const [c, setC] = useState<Cert | null>(null);
  const [error, setError] = useState('');
  const [design, setDesign] = useState<CertDesign>(savedDesign);
  useEffect(() => {
    const params = new URLSearchParams({ kind: q.get('kind') ?? '' });
    if (q.get('ref')) params.set('ref', q.get('ref')!);
    void api<Cert>('GET', `/students/${student}/certificate?${params}`).then((r) => (r.ok ? setC(r.data) : setError(r.status === 404 ? t('cert.none') : t('common.error'))));
  }, []);
  const choose = (d: CertDesign): void => { setDesign(d); try { localStorage.setItem(KEY, d); } catch { /* a convenience only */ } };
  if (error) return <section class="card"><p class="note" role="alert">{error}</p><button type="button" onClick={() => history.back()}>{t('common.back')}</button></section>;
  if (!c) return <section class="card"><p role="status">{t('common.loading')}</p></section>;
  const fr = c.student.language === 'fr';
  const L = (en: string, frs: string): string => (fr ? frs : en);
  const col = certColours(design, c.kind, c.look.palette);
  const style = { '--paper': col.paper, '--ink': col.ink, '--border': col.border, '--accent': col.accent, '--soft': col.soft, '--bgtint': col.bg } as Record<string, string>;
  return (
    <>
      <section class="card noprint">
        <h1>{t('cert.ready')}</h1>
        <p class="muted">{t('cert.help')}</p>
        <div class="designs" role="group" aria-label={t('cert.design')}>
          <strong>{t('cert.design')}</strong>
          {CERT_DESIGNS.map((d) => <button key={d} type="button" class="secondary tool" aria-pressed={design === d} onClick={() => choose(d)}>{t(`cert.design.${d}`)}</button>)}
        </div>
        <div class="actions row-actions">
          <button type="button" onClick={() => window.print()}>{t('cert.print')}</button>
          <button type="button" class="secondary" onClick={() => go(`/app/progress?student=${student}`)}>{t('common.back')}</button>
        </div>
      </section>
      <div class="cert-stage">
        <article class={`certificate d-${design} k-${c.kind}`} style={style} lang={c.student.language} aria-labelledby="cert-h">
          <svg class="border" viewBox="0 0 1100 850" preserveAspectRatio="none" aria-hidden="true" dangerouslySetInnerHTML={{ __html: borderSvg('baroque') }} />
          <div class="cert-body">
            <div class="cert-top"><img src="/brand/logo.svg" alt="" /><span>{t('app.name')}</span></div>
            <h1 id="cert-h">{L('Certificate of achievement', 'Certificat de réussite')}</h1>
            <div class="cert-kind"><i /><svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: GLYPH[c.kind] }} />{c.heading[c.student.language]}<i /></div>
            <p class="cert-line">{L('Proudly presented to', 'Fièrement remis à')}</p>
            <div class="cert-who">
              <span class="cert-av"><Avatar id={c.look.avatar} frame={c.look.frame || undefined} size={64} /></span>
              <p class="cert-name">{c.student.displayName}</p>
              <span />
            </div>
            <p class="cert-detail">{c.detail[c.student.language]}</p>
            <p class="cert-foot">{L('MathQuest, grade', 'MathQuest, année')} {c.student.grade} · {c.date}</p>
            <div class="cert-sigrow">
              <div class="cert-sig"><span class="cert-pen" /><b>{c.issuedBy || ' '}</b>{L('Parent or tutor', 'Parent ou tuteur')}</div>
              <div class="cert-seal"><span class="cert-rosette" dangerouslySetInnerHTML={{ __html: ROSETTE }} /><img src="/brand/logo.svg" alt="" /></div>
              <div class="cert-sig"><span class="cert-pen cert-date">{c.issuedOn}</span><b>{L('Date', 'Date')}</b></div>
            </div>
          </div>
        </article>
      </div>
    </>
  );
}
