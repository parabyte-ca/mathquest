import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { noHorizontalScroll } from './helpers';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

test('the home page puts both sign-in options beside the overview video, and loads nothing from YouTube until play is pressed', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (r) => asked.push(r.url()));
  await page.route(/youtube/, (r) => r.abort()); // the test machine has no internet; only the address matters
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Ontario math practice that adapts to your child', level: 1 })).toBeVisible();
  const caregiver = page.getByRole('heading', { name: 'Caregiver sign-in', level: 2 });
  const student = page.getByRole('heading', { name: 'Ready to practise?', level: 2 });
  const video = page.getByRole('heading', { name: 'See how it works', level: 2 });
  await expect(caregiver).toBeVisible();
  await expect(student).toBeVisible();
  await expect(video).toBeVisible();
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send sign-in link' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Student sign-in' })).toHaveAttribute('href', '/app/student');

  // narrow screens: the ways in come first, then the video; wide screens: the video sits beside them
  const [cb, vb] = [(await caregiver.boundingBox())!, (await video.boundingBox())!];
  if (page.viewportSize()!.width < 832) expect(vb.y).toBeGreaterThan(cb.y);
  else expect(vb.x).toBeGreaterThan(cb.x + cb.width * 0.5);

  // only the still picture, from this server, until play is pressed
  const poster = page.locator('button.overview-poster');
  await expect(poster).toBeVisible();
  await expect(poster).toHaveAccessibleName('Play the overview video, 1:08');
  expect(await page.locator('iframe').count()).toBe(0);
  expect(asked.filter((u) => /youtube|ytimg|google/i.test(u))).toEqual([]);
  expect(asked.some((u) => u.endsWith('/brand/overview-poster.webp'))).toBe(true);
  await expect(page.getByRole('link', { name: 'Watch it on YouTube' })).toHaveAttribute('href', 'https://youtu.be/LFMIER9ejxw');
  const r = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  expect(r.violations.map((v) => `${v.id} (${v.nodes.length}) ${v.help} :: ${v.nodes[0]?.html.slice(0, 120)}`)).toEqual([]);
  await noHorizontalScroll(page);

  // pressing play puts the player from the no-cookie address in its place
  await poster.click();
  const frame = page.locator('iframe.overview-frame');
  await expect(frame).toHaveCount(1);
  const src = new URL((await frame.getAttribute('src'))!);
  expect(src.origin).toBe('https://www.youtube-nocookie.com');
  expect(src.pathname).toBe('/embed/LFMIER9ejxw');
  await expect(frame).toHaveAttribute('title', 'MathQuest overview video');
  await expect(poster).toHaveCount(0);
  await noHorizontalScroll(page);
});

test('the sign-in pages that are not the home page do not show the video', async ({ page }) => {
  await page.goto('/app/mark?c=ABCD-EFGH'); // a printed sheet's code, signed out: just the caregiver sign-in
  await expect(page.getByRole('heading', { name: 'Caregiver sign-in', level: 1 })).toBeVisible();
  await expect(page.locator('.overview')).toHaveCount(0);
  await page.goto('/app/student');
  await expect(page.locator('.overview')).toHaveCount(0);
});
