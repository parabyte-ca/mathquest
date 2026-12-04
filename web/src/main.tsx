import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/fira-code/wght.css';
import '@fontsource/opendyslexic/400.css';
import '@fontsource/opendyslexic/700.css';
import './style.css';
import { loadMe, api, setCsrf, type Me } from './api';
import { t, useLang, setLang, getLang } from './i18n';
import { SignIn, Verify } from './pages/SignIn';
import { Home } from './pages/Home';
import { StudentLogin, childUsedHere } from './pages/Student';
import { StudentArea } from './pages/StudentArea';
import { Caregiver } from './pages/Caregiver';
import { Lazy } from './lazy';
import { TourHost } from './tour';
import { InstallButton, OfflineBanner, registerServiceWorker, useOnline } from './pwa';
import { forgetStudent } from './offlineStore';
import { rememberReturn, takeReturn } from './returnTo';
import { Icon } from './icons';
import { NavMenu } from './NavMenu';
import { ThemeChoice, applyTheme, themeOf, type Theme } from './ThemeChoice';

const loadHelp = () => import('./pages/Help').then((m) => m.Help);
const loadAdmin = () => import('./pages/Admin').then((m) => m.Admin);
const loadProgress = () => import('./pages/Progress').then((m) => m.Progress);
const loadWorksheet = () => import('./pages/Worksheet').then((m) => m.Worksheet);
const loadMark = () => import('./pages/Mark').then((m) => m.Mark);
const loadCertificate = () => import('./pages/Certificate').then((m) => m.Certificate);

function usePath(): [string, (to: string) => void] {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => {
    const on = () => setPath(location.pathname);
    addEventListener('popstate', on);
    return () => removeEventListener('popstate', on);
  }, []);
  const go = (to: string) => {
    history.pushState({}, '', to);
    setPath(location.pathname);
    scrollTo(0, 0);
  };
  return [path, go];
}

function App() {
  useLang();
  const [path, go] = usePath();
  const [me, setMe] = useState<Me | null | undefined>(undefined);

  useEffect(() => {
    void loadMe().then(setMe);
  }, []);

  const refresh = async () => setMe(await loadMe());
  // Light, Dark or System from the menu: shown at once, then saved to the account so every browser they sign in on follows it
  const chooseTheme = async (v: Theme): Promise<void> => {
    applyTheme(v);
    await api('PUT', '/me/defaults', { theme: v });
    await refresh();
  };
  // A student whose app opened offline is checked again as soon as the connection is back.
  const online = useOnline();
  useEffect(() => { if (online && me?.kind === 'student' && me.offline) void refresh(); }, [online]);
  const signOut = async () => {
    const wasStudent = me?.kind === 'student';
    await api('POST', '/auth/logout');
    void forgetStudent();
    setCsrf('');
    setMe(null);
    go(wasStudent ? '/app/student' : '/app'); // a child who signs out is back at "who is practising?", not at the caregiver's sign-in
  };
  // On a device shared by brothers and sisters, a child's sign-in ends after a spell of no use. The server enforces it; this also brings the page back to the picker.
  const idleMinutes = me?.kind === 'student' ? (me.idleMinutes ?? null) : null;
  useEffect(() => {
    if (!idleMinutes) return;
    let last = Date.now();
    let pinged = Date.now();
    const limit = idleMinutes * 60_000;
    const out = (): void => {
      void api('POST', '/auth/logout');
      void forgetStudent();
      setCsrf('');
      setMe(null);
      go('/app/student?idle=1');
    };
    const touch = (): void => {
      const t = Date.now();
      if (t - last > limit) return out();
      last = t;
      // reading or watching with no clicks to the server still counts as use, so the server's own clock is kept fresh
      if (t - pinged > 5 * 60_000) { pinged = t; void api('GET', '/me'); }
    };
    const check = (): void => { if (Date.now() - last > limit) out(); };
    const events = ['pointerdown', 'keydown', 'touchstart', 'scroll'] as const;
    for (const e of events) addEventListener(e, touch, { passive: true });
    const tick = window.setInterval(check, 30_000);
    const visible = (): void => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', visible);
    return () => { for (const e of events) removeEventListener(e, touch); window.clearInterval(tick); document.removeEventListener('visibilitychange', visible); };
  }, [idleMinutes]);

  if (path === '/app/verify') return <Shell path={path} me={me} signOut={signOut} go={go} onTheme={chooseTheme}><Verify onDone={async () => { await refresh(); go(takeReturn() ?? '/app'); }} go={go} /></Shell>;
  if (path === '/app/student') {
    return <Shell path={path} me={me} signOut={signOut} go={go} onTheme={chooseTheme}>{me?.kind === 'student' ? <StudentArea me={me} path="/app/learn" go={go} /> : <StudentLogin onDone={refresh} go={go} />}</Shell>;
  }
  if (me === undefined) return <Shell path={path} me={me} signOut={signOut} go={go} onTheme={chooseTheme}><p role="status">{t('common.loading')}</p></Shell>;
  if (me && path === '/app/help') return <Shell path={path} me={me} signOut={signOut} go={go} onTheme={chooseTheme}><Lazy load={loadHelp} props={{ me, go }} /></Shell>;
  if (me?.kind === 'student') return <Shell path={path} me={me} signOut={signOut} go={go} onTheme={chooseTheme}><StudentArea me={me} path={path} go={go} /></Shell>;
  // a child whose sign-in has ended goes back to "who is practising?", not to the caregiver's sign-in
  if (!me && path.startsWith('/app/learn') && childUsedHere()) return <Shell path={path} me={me} signOut={signOut} go={go} onTheme={chooseTheme}><StudentLogin onDone={refresh} go={go} /></Shell>;
  // a printed sheet's QR code scanned while signed out: sign in, and the link brings you straight back
  if (!me && path === '/app/mark') {
    rememberReturn(`/app/mark${location.search}`);
    // on a device a child has used, the person scanning may be the child or their grown-up
    return <Shell path={path} me={me} signOut={signOut} go={go} onTheme={chooseTheme}><MarkWho refresh={refresh} go={go} /></Shell>;
  }
  if (!me) return <Shell path={path} me={me} signOut={signOut} go={go} onTheme={chooseTheme}>{path === '/' || path === '/app' ? <Home go={go} /> : <SignIn go={go} />}</Shell>;
  if (path === '/app/admin' && me.user.role === 'admin') return <Shell path={path} me={me} signOut={signOut} go={go} onTheme={chooseTheme}><Lazy load={loadAdmin} props={{ go }} /></Shell>;
  if (path === '/app/progress') return <Shell path={path} me={me} signOut={signOut} go={go} onTheme={chooseTheme}><Lazy load={loadProgress} props={{ go }} /></Shell>;
  if (path === '/app/certificate') return <Shell path={path} me={me} signOut={signOut} go={go} onTheme={chooseTheme}><Lazy load={loadCertificate} props={{ go }} /></Shell>;
  if (path === '/app/mark') return <Shell path={path} me={me} signOut={signOut} go={go} onTheme={chooseTheme}><Lazy load={loadMark} props={{ go }} /></Shell>;
  if (path === '/app/worksheet') return <Shell path={path} me={me} signOut={signOut} go={go} onTheme={chooseTheme}><Lazy load={loadWorksheet} props={{ go }} /></Shell>;
  return <Shell path={path} me={me} signOut={signOut} go={go} onTheme={chooseTheme}><Caregiver me={me} go={go} /></Shell>;
}

/** A printed sheet's code scanned while signed out: a child on their own device signs in to get help; a grown-up signs in to mark the sheet. */
function MarkWho({ refresh, go }: { refresh: () => Promise<void> | void; go: (to: string) => void }) {
  useLang();
  const [who, setWho] = useState<'child' | 'adult' | null>(childUsedHere() ? null : 'adult');
  if (who === 'child') return <StudentLogin onDone={refresh} go={go} />;
  if (who === 'adult') return <SignIn go={go} note={t('mark.signIn')} />;
  return (
    <section class="card stack">
      <h1>{t('mark.who')}</h1>
      <div class="btnrow">
        <button type="button" onClick={() => setWho('child')}>{t('mark.whoChild')}</button>
        <button type="button" class="secondary" onClick={() => setWho('adult')}>{t('mark.whoAdult')}</button>
      </div>
    </section>
  );
}

function Shell(p: { path: string; me: Me | null | undefined; signOut: () => void; go: (to: string) => void; onTheme?: (v: Theme) => void; children: preact.ComponentChildren }) {
  const isAdmin = p.me?.kind === 'user' && p.me.user.role === 'admin';
  // The student side is playful (rounder, brighter); the caregiver side is calmer. Styles hang off this one attribute.
  const side = p.me?.kind === 'student' || p.path.startsWith('/app/student') || p.path.startsWith('/app/learn') ? 'student' : 'caregiver';
  useEffect(() => { document.documentElement.setAttribute('data-side', side); }, [side]);
  // The caregiver's Light, Dark or System choice (saved to their account) applies to the caregiver and admin pages. The student pages keep their own colours.
  const theme = p.me?.kind === 'user' ? themeOf(p.me.user.defaults.theme) : null;
  useEffect(() => {
    if (side === 'student') document.documentElement.removeAttribute('data-theme');
    else if (theme) applyTheme(theme);
  }, [side, theme]);
  return (
    <>
      <a class="skip" href="#main">Skip to content</a>
      <header class="bar">
        <a class="brand" href="/app" onClick={(e) => { e.preventDefault(); p.go('/app'); }}><img src="/brand/logo.svg" alt="" width="29" height="30" />{t('app.name')}</a>
        <nav aria-label="Main">
          <NavMenu>
            {theme && p.onTheme && <ThemeChoice value={theme} onChoose={p.onTheme} />}
            {isAdmin && <a href="/app" aria-current={p.path === '/app/admin' ? undefined : 'page'} onClick={(e) => { e.preventDefault(); p.go('/app'); }}>{t('nav.caregiver')}</a>}
            {isAdmin && <a href="/app/admin" aria-current={p.path === '/app/admin' ? 'page' : undefined} onClick={(e) => { e.preventDefault(); p.go('/app/admin'); }}>{t('nav.admin')}</a>}
            <InstallButton />
            {p.me && <button type="button" onClick={() => p.go('/app/help')}><Icon name="help" /> {t('nav.help')}</button>}
            <button type="button" onClick={() => setLang(getLang() === 'en' ? 'fr' : 'en')} lang={getLang() === 'en' ? 'fr' : 'en'}><Icon name="language" /> {t('nav.language')}</button>
            {p.me && (p.me.kind === 'student' && p.me.idleMinutes
              ? <button type="button" onClick={p.signOut}><Icon name="switch" /> {t('nav.switch')}</button>
              : <button type="button" onClick={p.signOut}><Icon name="signout" /> {t('nav.signOut')}</button>)}
          </NavMenu>
        </nav>
      </header>
      <OfflineBanner />
      <main id="main"><TourHost me={p.me} path={p.path} go={p.go} />{p.children}</main>
    </>
  );
}

render(<App />, document.getElementById('app')!);
registerServiceWorker();
