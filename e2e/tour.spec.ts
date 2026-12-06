import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { db, noHorizontalScroll, openMenu, pageProblems, signInCaregiver, studentOnNewDevice } from './helpers';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
const scan = async (page: Page, label: string) => {
  const r = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  expect(r.violations.map((v) => `${label}: ${v.id} (${v.nodes.length}) ${v.help} :: ${v.nodes[0]?.html.slice(0, 140)}`), label).toEqual([]);
};

test('the caregiver tour appears once, can be stepped through, skipped and replayed', async ({ page }, info) => {
  await signInCaregiver(page, `tour-${info.project.name}@e2e.test`);
  const tour = page.getByRole('region', { name: 'Quick tour' });
  await expect(tour).toBeVisible();
  await expect(tour.locator('.eyebrow')).toContainText('Step 1 of 8');
  await scan(page, 'caregiver tour, first step');

  // step through: each step has its own title; steps with a target highlight it
  await tour.getByRole('button', { name: 'Next' }).click();
  await expect(page.locator('#tour-title')).toHaveText('Add a student');
  await expect(page.locator('[data-tour="add-student"].tour-target')).toBeVisible();
  await tour.getByRole('button', { name: 'Back' }).click();
  await expect(page.locator('#tour-title')).toHaveText('Welcome to MathQuest');
  await tour.getByRole('button', { name: 'Next' }).click();
  await tour.getByRole('button', { name: 'Next' }).click();
  await expect(page.locator('#tour-title')).toHaveText('Approve their device');
  await expect(page.locator('[data-tour="devices"].tour-target')).toBeVisible();
  await expect(tour.locator('figure.newsvis > svg')).toBeVisible(); // the pairing code and the approve box
  await scan(page, 'caregiver tour, devices step with its picture');
  await noHorizontalScroll(page);
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.locator('#tour-title')).toHaveText('Light, Dark or System');
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('.tour')).toHaveCount(0);
  await expect(page.locator('.tour-target')).toHaveCount(0);

  // finished once: it does not come back by itself, even after a reload or on another page load
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your students', exact: true })).toBeVisible();
  await expect(page.locator('.tour')).toHaveCount(0);

  // replay from Help: focus moves to the tour, Escape closes it
  await openMenu(page);
  await page.getByRole('button', { name: 'Help' }).click();
  await expect(page.getByRole('heading', { name: 'Help', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Take the quick tour' }).click();
  await expect(page.locator('#tour-title')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.tour')).toHaveCount(0);
});

test('the student tour appears on the first visit, is skippable, and is remembered', async ({ page, browser, baseURL }, info) => {
  await signInCaregiver(page, `tour-${info.project.name}@e2e.test`);
  const kid = await studentOnNewDevice(browser, baseURL!, page, { username: `tour_${info.project.name}_${Math.floor(Date.now() / 1000).toString(36)}`, grade: 5, tour: true });
  const tour = kid.getByRole('region', { name: 'Quick tour' });
  await expect(tour).toBeVisible();
  await expect(tour.locator('.eyebrow')).toContainText('Step 1 of 9');
  await scan(kid, 'student tour, first step');
  await tour.getByRole('button', { name: 'Next' }).click();
  await expect(kid.locator('#tour-title')).toHaveText('Pick what to practice');
  await expect(kid.locator('[data-tour="topics"].tour-target')).toBeVisible();
  await noHorizontalScroll(kid);
  await kid.getByRole('button', { name: 'Skip the tour' }).click();
  await expect(kid.locator('.tour')).toHaveCount(0);

  // remembered on the server: still gone after a reload, and Help brings it back
  await kid.reload();
  await expect(kid.getByRole('heading', { name: /Welcome, Robin/ })).toBeVisible();
  await expect(kid.locator('.tour')).toHaveCount(0);
  await openMenu(kid);
  await kid.getByRole('button', { name: 'Help' }).click();
  await kid.getByRole('button', { name: 'Take the quick tour' }).click();
  await expect(kid.locator('#tour-title')).toBeFocused();
  for (let i = 0; i < 8; i++) await kid.getByRole('button', { name: 'Next' }).click();
  await expect(kid.locator('#tour-title')).toHaveText('Earn XP');
  await expect(kid.locator('.tour figure.newsvis > svg')).toBeVisible(); // the XP bar and what it unlocks
  await scan(kid, 'student tour, XP step with its picture');
  await expect(kid.locator('[data-tour="rewards"].tour-target')).toBeVisible();
  await kid.getByRole('button', { name: 'Done' }).click();
  expect(pageProblems.get(kid) ?? []).toEqual([]);

  // the French tour is complete too
  await openMenu(kid);
  await kid.getByRole('button', { name: 'Help' }).click();
  await kid.getByRole('button', { name: 'Take the quick tour' }).click();
  await openMenu(kid);
  await kid.getByRole('button', { name: 'Français' }).click();
  await expect(kid.locator('#tour-title')).toHaveText('Bienvenue !');
  await expect(kid.locator('.tour .eyebrow')).toContainText('Étape 1 sur 9');
});

test('the Help page explains everything in short topics, in the younger or older wording, and what is new is offered once', async ({ page, browser, baseURL }, info) => {
  test.setTimeout(240_000);
  const vp = info.project.name;
  const tag = Math.floor(Date.now() / 1000).toString(36);
  await signInCaregiver(page, `help-${vp}@e2e.test`);
  // a caregiver who finished the tour before the news existed is offered it once, and not again after dismissing
  const d = db();
  d.prepare("DELETE FROM tour_seen WHERE subject_kind = 'user' AND tour = 'whatsnew-6' AND subject_id = (SELECT id FROM users WHERE email = ?)").run(`help-${vp}@e2e.test`);
  d.close();
  await page.reload();
  const news = page.getByRole('region', { name: 'What is new in MathQuest' });
  await expect(news).toBeVisible();
  await expect(news.locator('figure.newsvis > svg')).toBeVisible(); // a small picture of the new certificate
  await scan(page, 'what is new banner');
  // "Show me" walks through only what is new, then remembers it
  await news.getByRole('button', { name: 'Show me' }).click();
  const newTour = page.getByRole('region', { name: 'What is new', exact: true });
  await expect(newTour.locator('.eyebrow')).toContainText('Step 1 of 2');
  await expect(page.locator('#tour-title')).toHaveText('Grade 4 Number is here');
  await expect(newTour.locator('figure.newsvis > svg.nv-grade4')).toBeVisible();
  await scan(page, 'what is new tour');
  await newTour.getByRole('button', { name: 'Next' }).click();
  await expect(newTour.locator('.eyebrow')).toContainText('Step 2 of 2');
  await expect(page.locator('#tour-title')).toHaveText('Reading help for young learners');
  await newTour.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('.tour')).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('region', { name: 'What is new in MathQuest' })).toHaveCount(0);
  // and "Not now" is remembered too
  const d2 = db();
  d2.prepare("DELETE FROM tour_seen WHERE subject_kind = 'user' AND tour = 'whatsnew-6' AND subject_id = (SELECT id FROM users WHERE email = ?)").run(`help-${vp}@e2e.test`);
  d2.close();
  await page.reload();
  await expect(news).toBeVisible();
  await news.getByRole('button', { name: 'Not now' }).click();
  await expect(news).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your students', exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'What is new in MathQuest' })).toHaveCount(0);

  // the Help page
  await openMenu(page);
  await page.getByRole('button', { name: 'Help' }).click();
  await expect(page.getByRole('heading', { name: 'Help', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'What is new' })).toBeVisible();
  await expect(page.locator('#new figure.newsvis > svg').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Watch the overview', level: 2 })).toBeVisible(); // the video, for caregivers only
  await expect(page.locator('button.overview-poster')).toBeVisible();
  await page.getByText('Printed worksheets and marking', { exact: true }).click();
  await expect(page.getByText('Every page carries a QR code and a short code')).toBeVisible();
  await scan(page, 'caregiver help');
  await noHorizontalScroll(page);

  // students: younger wording for Grade 5 and below, older wording above
  await page.goto('/app');
  const young = await studentOnNewDevice(browser, baseURL!, page, { username: `hy_${vp[0]}_${tag}`, grade: 5 });
  await openMenu(young);
  await young.getByRole('button', { name: 'Help' }).click();
  await young.getByText('Practising', { exact: true }).click();
  await expect(young.getByText('Pick a topic and press Start practice. The questions change to fit you.')).toBeVisible();
  await scan(young, 'student help, younger');
  await noHorizontalScroll(young);
  await expect(young.getByRole('heading', { name: 'Watch the overview' })).toHaveCount(0); // the video is for caregivers, not students
  const older = await studentOnNewDevice(browser, baseURL!, page, { username: `ho_${vp[0]}_${tag}`, grade: 8 });
  await openMenu(older);
  await older.getByRole('button', { name: 'Help' }).click();
  await older.getByText('Practising', { exact: true }).click();
  await expect(older.getByText(/Questions get a little harder as you get them right/)).toBeVisible();
});
