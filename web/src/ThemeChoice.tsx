import { t } from './i18n';

export type Theme = 'system' | 'light' | 'dark';

export const themeOf = (v: unknown): Theme => (v === 'light' || v === 'dark' ? v : 'system');

/** Puts the theme on the page, and keeps a copy in this browser so the next page load can apply it before it draws (see `public/theme.js`). */
export function applyTheme(v: Theme): void {
  const el = document.documentElement;
  if (v === 'system') el.removeAttribute('data-theme'); else el.setAttribute('data-theme', v);
  try { if (v === 'system') localStorage.removeItem('mq_theme'); else localStorage.setItem('mq_theme', v); } catch { /* no storage: it is applied this time only */ }
}

/** Light, Dark or System, at the top of the menu for caregivers and the admin. Choosing one keeps the menu open so the change can be seen. */
export function ThemeChoice({ value, onChoose }: { value: Theme; onChoose: (v: Theme) => void }) {
  return (
    <div class="themebox" data-keep>
      <span class="themelabel" id="theme-label">{t('nav.theme')}</span>
      <div class="themeseg" role="group" aria-labelledby="theme-label">
        {(['light', 'dark', 'system'] as const).map((v) => (
          <button type="button" key={v} aria-pressed={value === v} class={value === v ? 'on' : ''} onClick={() => onChoose(v)}>{t(`nav.theme.${v}`)}</button>
        ))}
      </div>
    </div>
  );
}
