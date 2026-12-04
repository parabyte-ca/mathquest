import { useState } from 'preact/hooks';
import { t, useLang } from './i18n';
import { useOnline } from './pwa';
import { embedUrl, OVERVIEW_VIDEO_SECONDS, videoLength, watchUrl } from '../../shared/video';

/**
 * The overview video. Until someone presses play only a still from the video (kept on this server) is shown, so nothing is fetched from YouTube;
 * pressing play puts the player from youtube-nocookie.com in its place. The Content Security Policy allows that one address for frames.
 */
export function OverviewVideo() {
  useLang();
  const online = useOnline();
  const [playing, setPlaying] = useState(false);
  return (
    <div class="overview">
      {playing && online ? (
        <iframe
          class="overview-frame" src={embedUrl()} title={t('video.title')} loading="lazy" referrerpolicy="strict-origin-when-cross-origin"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
        />
      ) : (
        <button type="button" class="overview-poster" onClick={() => setPlaying(true)} aria-label={t('video.playAria', { length: videoLength(OVERVIEW_VIDEO_SECONDS) })}>
          <img src="/brand/overview-poster.webp" alt="" width="960" height="540" />
          <span class="overview-play"><i aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M7 4l13 8-13 8z" fill="#fff" /></svg></i>{t('video.watch')} · {videoLength(OVERVIEW_VIDEO_SECONDS)}</span>
        </button>
      )}
      <p class="muted small">
        {online ? t('video.note') : t('video.offline')}{' '}
        <a href={watchUrl()} target="_blank" rel="noopener noreferrer">{t('video.youtube')}</a>
      </p>
    </div>
  );
}
