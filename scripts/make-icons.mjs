// Draws the PNG icons the install prompt needs from the vector logo (web/public/brand/logo.svg). Run after changing the logo:
//   node scripts/make-icons.mjs        (uses the Chromium that Playwright already provides)
// The shield fills most of each icon: 90% of the height of the standard icons, and 70% of a round (maskable) icon, which keeps the
// whole shield inside the middle 80% that every phone shape leaves visible.
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { SHIELD_SHARE } from './make-icons-config.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'web', 'public');
const logo = readFileSync(join(root, 'brand', 'logo.svg'), 'utf8');

/** [file, size, background, share of the height the shield fills] */
const ICONS = [
  ['icon-192.png', 192, '#e3eefb', SHIELD_SHARE.standard],
  ['icon-512.png', 512, '#e3eefb', SHIELD_SHARE.standard],
  ['icon-maskable-512.png', 512, '#1f5fd6', SHIELD_SHARE.maskable],
  ['apple-touch-icon.png', 180, '#1f5fd6', SHIELD_SHARE.maskable],
];

const browser = await chromium.launch({ args: ['--no-sandbox'], executablePath: process.env.PW_CHROMIUM_PATH || undefined });
const page = await browser.newPage();
for (const [name, size, bg, share] of ICONS) {
  await page.setViewportSize({ width: size, height: size });
  const h = Math.round(size * share);
  await page.setContent(`<style>html,body{margin:0;background:${bg};width:${size}px;height:${size}px;display:grid;place-items:center}svg{display:block;height:${h}px;width:auto}</style>${logo}`);
  writeFileSync(join(root, 'icons', name), await page.screenshot({ clip: { x: 0, y: 0, width: size, height: size } }));
}
await browser.close();
console.log('icons written to web/public/icons');
