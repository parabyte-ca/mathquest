import { OverviewVideo } from '../OverviewVideo';
import { t, useLang } from '../i18n';
import { SignIn } from './SignIn';

/** What a signed-out visitor sees: what MathQuest is, the two ways in (a parent or tutor, a student), and the overview video. */
export function Home({ go }: { go: (to: string) => void }) {
  useLang();
  return (
    <div class="home">
      <header class="home-head">
        <h1>{t('home.title')}</h1>
        <p class="muted">{t('home.lead')}</p>
      </header>
      <div class="home-grid">
        <div class="home-in">
          <SignIn go={go} home />
          <section class="card" aria-labelledby="home-student">
            <span class="who who-student">{t('home.students')}</span>
            <h2 id="home-student">{t('home.studentTitle')}</h2>
            <p>{t('home.studentHelp')}</p>
            <a class="btn go" href="/app/student" onClick={(e) => { e.preventDefault(); go('/app/student'); }}>{t('home.studentGo')}</a>
          </section>
        </div>
        <div class="home-about">
          <section class="card" aria-labelledby="home-video">
            <h2 id="home-video">{t('home.video')}</h2>
            <OverviewVideo />
          </section>
          <ul class="plain home-points">
            <li>{t('home.point1')}</li>
            <li>{t('home.point2')}</li>
            <li>{t('home.point3')}</li>
          </ul>
        </div>
      </div>
      <p class="muted small home-foot">{t('home.foot')}</p>
    </div>
  );
}
