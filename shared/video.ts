/** The one-minute overview video. It is on YouTube; the app links to it and, once someone presses play, embeds it from YouTube's no-cookie address. */
export const OVERVIEW_VIDEO_ID = 'LFMIER9ejxw';
export const OVERVIEW_VIDEO_SECONDS = 68;
/** The only place the app will ever load a frame from (the Content Security Policy allows this one address and nothing else). */
export const VIDEO_FRAME_ORIGIN = 'https://www.youtube-nocookie.com';

const ID = /^[A-Za-z0-9_-]{11}$/;
/** The player address for a video, playing at once (it is only built after a press on play). Throws for anything that is not a plain video id. */
export function embedUrl(id: string = OVERVIEW_VIDEO_ID): string {
  if (!ID.test(id)) throw new Error('not a video id');
  return `${VIDEO_FRAME_ORIGIN}/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
}
/** The ordinary YouTube page, for when the player cannot load (offline, or blocked). It carries no tracking parameters. */
export function watchUrl(id: string = OVERVIEW_VIDEO_ID): string {
  if (!ID.test(id)) throw new Error('not a video id');
  return `https://youtu.be/${id}`;
}
export const videoLength = (seconds: number = OVERVIEW_VIDEO_SECONDS): string => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
