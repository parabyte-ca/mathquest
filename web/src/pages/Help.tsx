import { useEffect } from 'preact/hooks';
import { api, type Me } from '../api';
import { gt, guideKind, isYounger } from '../guide';
import { t, useLang } from '../i18n';
import { startTour } from '../tour';
import { NewsVisual } from '../newsVisuals';
import { OverviewVideo } from '../OverviewVideo';
import { HELP_TOPICS, WHATS_NEW, whatsNewTour } from '../../../shared/guide';

/** Every feature in one place, in short topics. Students see the younger or older wording for their grade. */
export function Help({ me, go }: { me: Me; go: (to: string) => void }) {
  useLang();
  const kind = guideKind(me);
  const y = isYounger(me);
  const home = kind === 'student' ? '/app/learn' : '/app';
  const openNew = new URLSearchParams(location.search).has('new');
  // Seeing the news here counts as having read it.
  useEffect(() => { if (openNew) void api('POST', `/tours/${whatsNewTour(kind)}/complete`, {}); }, [openNew]);
  const topics = HELP_TOPICS[kind];
  return (
    <div class="stack help">
      <section class="card">
        <h1>{t('help.title')}</h1>
        <p>{gt(`help.intro.${kind}`, y)}</p>
        <div class="btnrow">
          <button type="button" onClick={() => { go(home); startTour(kind); }}>{t('help.tour')}</button>
          <button type="button" class="secondary" onClick={() => go(home)}>{t('help.back')}</button>
        </div>
      </section>
      {kind === 'caregiver' && (
        <section class="card" aria-labelledby="help-video">
          <h2 id="help-video">{t('help.video')}</h2>
          <p class="muted">{t('help.videoText')}</p>
          <div class="help-video"><OverviewVideo /></div>
        </section>
      )}
      <section class="card" id="new" aria-labelledby="help-new">
        <h2 id="help-new">{t('help.new')}</h2>
        <div class="btnrow"><button type="button" onClick={() => { go(home); startTour(kind, true, true); }}>{t('whatsnew.show')}</button></div>
        <ul class="plain">
          {WHATS_NEW[kind].map((id) => <li key={id}><NewsVisual id={id} />{gt(`help.new.${kind}.${id}`, y)}</li>)}
        </ul>
      </section>
      <section class="card">
        {topics.map((id) => (
          <details key={id} class="rowdisc">
            <summary>{t(`help.${kind}.${id}.title`)}</summary>
            <p>{gt(`help.${kind}.${id}.body`, y)}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
