// A page that needs a sign-in (a printed sheet's QR code, scanned while signed out) is remembered, so the sign-in link brings the person back to it.
// Only the sheet link is ever remembered, and only for a short while, so this can never send anyone somewhere else.
const KEY = 'mq_return';
const ALLOWED = /^\/app\/mark\?c=[A-Za-z0-9-]{8,12}$/;
const KEEP_MS = 30 * 60_000;

export function rememberReturn(path: string): void {
  if (!ALLOWED.test(path)) return;
  try { localStorage.setItem(KEY, JSON.stringify({ path, at: Date.now() })); } catch { /* no storage: the person simply lands on the home page */ }
}

/** The remembered page, once, if it is recent and is a sheet link; otherwise null. */
export function takeReturn(): string | null {
  try {
    const raw = localStorage.getItem(KEY);
    localStorage.removeItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { path?: unknown; at?: unknown };
    return typeof v.path === 'string' && typeof v.at === 'number' && Date.now() - v.at < KEEP_MS && ALLOWED.test(v.path) ? v.path : null;
  } catch { return null; }
}
