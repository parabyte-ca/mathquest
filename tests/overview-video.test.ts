import { describe, it, expect } from 'vitest';
import { readFileSync, statSync } from 'node:fs';
import request from 'supertest';
import { makeEnv } from './helpers.js';
import { embedUrl, watchUrl, videoLength, OVERVIEW_VIDEO_ID, VIDEO_FRAME_ORIGIN, OVERVIEW_VIDEO_SECONDS } from '../shared/video.js';

describe('overview video addresses', () => {
  it('uses the video id alone: no tracking parameter in either address, and the player comes from the no-cookie address', () => {
    expect(OVERVIEW_VIDEO_ID).toBe('LFMIER9ejxw');
    expect(watchUrl()).toBe('https://youtu.be/LFMIER9ejxw');
    expect(watchUrl()).not.toContain('si=');
    const u = new URL(embedUrl());
    expect(u.origin).toBe('https://www.youtube-nocookie.com');
    expect(u.pathname).toBe('/embed/LFMIER9ejxw');
    expect([...u.searchParams.keys()].sort()).toEqual(['autoplay', 'modestbranding', 'playsinline', 'rel']);
    expect(u.origin).toBe(VIDEO_FRAME_ORIGIN);
  });
  it('refuses anything that is not a plain video id', () => {
    for (const bad of ['', 'short', 'LFMIER9ejxw/../x', 'LFMIER9ejxw?si=1', 'LFMIER9ejx!', 'x'.repeat(12)]) {
      expect(() => embedUrl(bad), bad).toThrow();
      expect(() => watchUrl(bad), bad).toThrow();
    }
  });
  it('writes the length as minutes and seconds', () => {
    expect(videoLength(OVERVIEW_VIDEO_SECONDS)).toBe('1:08');
    expect(videoLength(5)).toBe('0:05');
    expect(videoLength(600)).toBe('10:00');
  });
});

describe('what the page may load', () => {
  it('lets frames come from the video address only, and nothing else from a third party', async () => {
    const env = makeEnv();
    const csp = String((await request(env.app).get('/api/health').expect(200)).headers['content-security-policy']);
    const dir = (name: string): string => csp.split(';').map((x) => x.trim()).find((x) => x.startsWith(`${name} `)) ?? '';
    expect(dir('frame-src')).toBe(`frame-src ${VIDEO_FRAME_ORIGIN}`);
    for (const name of ['default-src', 'script-src', 'style-src', 'img-src', 'font-src', 'connect-src', 'media-src', 'worker-src']) expect(dir(name), name).not.toMatch(/youtube|google|https?:/);
    expect(dir('frame-ancestors')).toBe("frame-ancestors 'none'");
    expect(dir('object-src')).toBe("object-src 'none'");
  });
  it('shows a picture kept on this server before play, and loads the player only after a press', () => {
    const src = readFileSync('web/src/OverviewVideo.tsx', 'utf8');
    expect(src).toContain('src="/brand/overview-poster.webp"');
    expect(src).toMatch(/playing && online \? \(\s*<iframe/); // the iframe exists only in the playing state
    expect(src).toContain("referrerpolicy=\"strict-origin-when-cross-origin\"");
    expect(src).toContain('sandbox=');
    expect(statSync('web/public/brand/overview-poster.webp').size).toBeLessThan(60_000);
  });
  it('is on the home page and the caregiver Help page, and never in the student pages', () => {
    expect(readFileSync('web/src/pages/Home.tsx', 'utf8')).toContain('<OverviewVideo');
    const help = readFileSync('web/src/pages/Help.tsx', 'utf8');
    expect(help).toMatch(/kind === 'caregiver' && \(\s*<section[^>]*>[\s\S]*<OverviewVideo/);
    for (const f of ['web/src/pages/StudentArea.tsx', 'web/src/pages/LearnHome.tsx', 'web/src/pages/Student.tsx']) expect(readFileSync(f, 'utf8'), f).not.toContain('OverviewVideo');
  });
});
