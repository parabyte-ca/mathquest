// Films the MathQuest overview video: drives a seeded throwaway app and saves JPEG stills for scripts/demo/make_video.py.
// Run with `npm run demo:video`. Only made-up people appear (caregiver Jordan, student Maya).
import { test, expect, type Browser, type Page } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { answerCurrent, currentItem, db, fillAnswer, MOCK, studentId, uniqueIp, waitForMail, waitForNewItem } from '../../e2e/helpers';

const OUT = join(process.cwd(), 'test-results', 'demo', 'frames');
const CAREGIVER = 'jordan@example.com';
const STUDENT = { name: 'Maya', username: 'maya', pin: '4821', grade: '6' };
const DESKTOP = { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 };
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

mkdirSync(OUT, { recursive: true });

async function shot(page: Page, name: string, opts: { fullPage?: boolean } = {}) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(450); // let transitions settle
  await page.screenshot({ path: join(OUT, `${name}.jpg`), type: 'jpeg', quality: 92, fullPage: opts.fullPage ?? false, animations: 'disabled', caret: 'hide' });
  console.log(`frame ${name}`);
}

function seedCaregiver() {
  const d = db();
  try {
    if (d.prepare('SELECT 1 FROM users WHERE email = ?').get(CAREGIVER)) return;
    const id = crypto.randomUUID();
    d.prepare("INSERT INTO users (id, email, role, status, created_at) VALUES (?,?,'caregiver','active',?)").run(id, CAREGIVER, new Date().toISOString());
    for (const tour of ['caregiver', 'whatsnew-4']) d.prepare("INSERT INTO tour_seen (subject_kind, subject_id, tour, seen_at) VALUES ('user', ?, ?, ?)").run(id, tour, Date.now());
  } finally { d.close(); }
}

function markStudentToursSeen() {
  const d = db();
  try { for (const tour of ['student', 'whatsnew-2']) d.prepare("INSERT OR IGNORE INTO tour_seen (subject_kind, subject_id, tour, seen_at) VALUES ('student', ?, ?, ?)").run(studentId(STUDENT.username), tour, Date.now()); } finally { d.close(); }
}

async function newContext(browser: Browser, baseURL: string, device: typeof DESKTOP | typeof PHONE) {
  return browser.newContext({ baseURL, ...device, colorScheme: 'light', locale: 'en-CA', extraHTTPHeaders: { 'x-forwarded-for': uniqueIp() } });
}

async function studentSignIn(kid: Page) {
  await kid.goto('/app/student');
  await kid.getByRole('button', { name: 'Get a code' }).click();
  const code = (await kid.locator('.code').innerText()).trim();
  return code;
}

test('overview video stills', async ({ browser, baseURL }) => {
  seedCaregiver();

  // the shield logo as a transparent PNG, for the title and closing cards
  {
    const ctx = await browser.newContext({ viewport: { width: 400, height: 412 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage();
    const svg = readFileSync(join(process.cwd(), 'web', 'public', 'brand', 'logo.svg'), 'utf8');
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', '<svg width="400" height="412" ')}</body></html>`);
    await p.locator('svg').screenshot({ path: join(OUT, 'logo.png'), omitBackground: true });
    await ctx.close();
  }

  // ── Caregiver: sign in by email link ───────────────────────────────────────
  const pctx = await newContext(browser, baseURL!, DESKTOP);
  const parent = await pctx.newPage();
  await fetch(`${MOCK}/outbox`, { method: 'DELETE' });
  await parent.goto('/app');
  await parent.getByLabel('Email address').fill(CAREGIVER);
  await shot(parent, 'c01_signin');
  await parent.getByRole('button', { name: 'Send sign-in link' }).click();
  await expect(parent.getByText('a sign-in link is on its way')).toBeVisible();
  await shot(parent, 'c02_linksent');
  const link = /(http:\/\/\S+\/app\/verify\?token=[\w-]+)/.exec((await waitForMail(CAREGIVER)).text)![1]!;
  await parent.goto(link);
  await expect(parent.getByRole('heading', { name: 'Your students', exact: true })).toBeVisible();

  // ── Caregiver: add a student ───────────────────────────────────────────────
  await parent.getByLabel('Display name').fill(STUDENT.name);
  await parent.getByLabel(/^Username/).fill(STUDENT.username);
  await parent.getByLabel('4-digit PIN').fill(STUDENT.pin);
  await parent.getByLabel('Grade').selectOption(STUDENT.grade);
  await parent.getByLabel('4-digit PIN').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await shot(parent, 'c03_addstudent');
  await parent.getByRole('button', { name: 'Create student' }).click();
  await expect(parent.getByText(`@${STUDENT.username}`)).toBeVisible();
  markStudentToursSeen();

  // ── Student device asks for approval; caregiver approves ───────────────────
  const kctx = await newContext(browser, baseURL!, DESKTOP);
  const kid = await kctx.newPage();
  const code = await studentSignIn(kid);
  await shot(kid, 's01_devicecode');
  await parent.getByLabel("Code shown on the student's device").fill(code);
  await parent.getByLabel("Code shown on the student's device").evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await shot(parent, 'c04_approve');
  await parent.getByRole('button', { name: 'Approve device' }).click();
  await expect(parent.getByText('Device approved.')).toBeVisible();
  await expect(kid.getByRole('button', { name: 'Type a username instead' })).toBeVisible({ timeout: 15_000 });
  await shot(kid, 's02_whoispractising');
  await kid.getByRole('button', { name: 'Type a username instead' }).click();
  await kid.getByLabel('Username').fill(STUDENT.username);
  await kid.getByLabel('4-digit PIN').fill(STUDENT.pin);
  await kid.getByRole('button', { name: 'Sign in' }).click();
  await expect(kid.getByRole('heading', { name: `Welcome, ${STUDENT.name}!` })).toBeVisible();
  await shot(kid, 's03_home');

  // ── Placement: the quick check ─────────────────────────────────────────────
  await kid.getByRole('button', { name: /Quick check/ }).click();
  await expect(kid.getByText('There is no pass or fail.')).toBeVisible();
  let last = '';
  for (let q = 0; q < 10; q++) {
    await expect.poll(() => { try { return currentItem(STUDENT.username).id; } catch { return last; } }, { timeout: 10_000 }).not.toBe(last);
    const { id, item } = currentItem(STUDENT.username);
    await expect(kid.locator(`form.answer[data-item="${id}"]`)).toBeVisible();
    if (q === 1) await shot(kid, 's04_placement');
    last = id;
    await fillAnswer(kid, item, q % 4 !== 3);
    await kid.getByRole('button', { name: 'Check' }).click();
    const done = await kid.getByRole('heading', { name: 'All set!' }).waitFor({ timeout: 5000 }).then(() => true).catch(() => false);
    if (done) break;
  }
  await expect(kid.getByRole('heading', { name: 'All set!' })).toBeVisible();
  await shot(kid, 's05_allset');

  // ── Practice: a question, a right answer with XP, a wrong answer with kind feedback, hints ──
  await kid.goto('/app/learn/practice?grade=6&focus=G6.B2.1');
  await expect(kid.locator('form.answer')).toBeVisible().catch(async () => { await kid.goto('/app/learn'); await kid.getByRole('button', { name: 'Start practice' }).click(); });
  await waitForNewItem(kid, STUDENT.username);
  await shot(kid, 's06_question');
  await answerCurrent(kid, STUDENT.username, true);
  await expect(kid.locator('.feedback.good')).toBeVisible();
  await shot(kid, 's07_correct');
  await kid.getByRole('button', { name: 'Next question' }).click();
  await waitForNewItem(kid, STUDENT.username);
  for (let h = 0; h < 3; h++) {
    const hint = kid.getByRole('button', { name: /Hint/ });
    if (!(await hint.isVisible().catch(() => false))) break;
    await hint.click();
    await kid.waitForTimeout(400);
    if (h === 1) await shot(kid, 's08_hints');
  }
  { // a believable slip (one of the item's mapped misconceptions), not a random number
    const { item } = currentItem(STUDENT.username);
    const slip = item.wrong.find((w: { answer: { kind: string } }) => w.answer.kind === item.answer.kind);
    if (slip) await fillAnswer(kid, { ...item, answer: slip.answer }, true);
    else await fillAnswer(kid, item, false);
    await kid.getByRole('button', { name: 'Check' }).click();
  }
  await expect(kid.locator('.feedback.tip')).toBeVisible();
  await kid.locator('.feedback').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await shot(kid, 's09_kindfeedback');

  // build some history so rewards and caregiver progress look lived in
  for (const code of ['G6.B1.1', 'G6.B2.3', 'G6.C2.1', 'G6.D1.3', 'G6.E2.2', 'G6.B2.5']) {
    for (let i = 0; i < 3; i++) {
      try {
        await kid.goto(`/app/learn/practice?grade=6&focus=${code}`);
        await expect(kid.locator('form.answer')).toBeVisible({ timeout: 8000 });
        await answerCurrent(kid, STUDENT.username, i !== 2);
      } catch { break; }
    }
  }
  { const d = db(); d.prepare('UPDATE reward_state SET xp = xp + 1350 WHERE student_id = ?').run(studentId(STUDENT.username)); d.close(); }

  // ── Lesson ─────────────────────────────────────────────────────────────────
  await kid.goto('/app/learn/lesson?id=L.fractions.naming');
  await expect(kid.locator('svg.vis').first()).toBeVisible();
  await shot(kid, 's10_lesson');
  await kid.getByRole('button', { name: 'Next', exact: true }).click();
  await kid.getByRole('button', { name: 'Next step' }).click();
  await shot(kid, 's11_workedexample');

  // ── Rewards and skill map ──────────────────────────────────────────────────
  await kid.goto('/app/learn/rewards');
  await expect(kid.getByRole('heading', { name: /My rewards/ })).toBeVisible();
  await shot(kid, 's12_rewards');
  await kid.goto('/app/learn/map?grade=6');
  await kid.waitForTimeout(800);
  await shot(kid, 's13_skillmap');

  // ── Phone: practice, offline and French ────────────────────────────────────
  const phctx = await newContext(browser, baseURL!, PHONE);
  const phone = await phctx.newPage();
  const pcode = await studentSignIn(phone);
  await parent.goto('/app');
  await parent.getByLabel("Code shown on the student's device").fill(pcode);
  await parent.getByRole('button', { name: 'Approve device' }).click();
  await expect(parent.getByText('Device approved.')).toBeVisible();
  await expect(phone.getByRole('button', { name: 'Type a username instead' })).toBeVisible({ timeout: 15_000 });
  await phone.getByRole('button', { name: 'Type a username instead' }).click();
  await phone.getByLabel('Username').fill(STUDENT.username);
  await phone.getByLabel('4-digit PIN').fill(STUDENT.pin);
  await phone.getByRole('button', { name: 'Sign in' }).click();
  await expect(phone.getByRole('heading', { name: `Welcome, ${STUDENT.name}!` })).toBeVisible();
  await phone.goto('/app/learn/practice?grade=6&focus=G6.B2.1');
  await expect(phone.locator('form.answer')).toBeVisible();
  await shot(phone, 'p01_phonequestion');
  await phone.goto('/app/learn/offline');
  await expect(phone.getByRole('heading', { name: 'Practice without internet' })).toBeVisible();
  await shot(phone, 'p02_offline');
  // French: switch the student's language in settings
  await phone.goto('/app/learn');
  try {
    await phone.getByRole('button', { name: 'Menu', exact: true }).click();
    await phone.getByRole('button', { name: 'Français' }).click();
    await phone.waitForTimeout(600);
    await phone.goto('/app/learn/practice?grade=6&focus=G6.B2.1');
    await expect(phone.locator('form.answer')).toBeVisible();
    await shot(phone, 'p03_french');
  } catch (e) { console.log(`french skipped: ${String(e).slice(0, 120)}`); }

  // ── Caregiver: home with a family goal, then progress ──────────────────────
  await parent.goto('/app');
  await parent.getByLabel('What is the reward?').fill('Pizza night');
  await parent.getByLabel('XP together').fill('2000');
  await parent.getByRole('button', { name: 'Add family goal' }).click();
  await expect(parent.getByRole('progressbar', { name: 'Pizza night' })).toBeVisible();
  await parent.goto('/app');
  await shot(parent, 'c05_home');
  await parent.goto(`/app/progress?student=${studentId(STUDENT.username)}`);
  await expect(parent.getByRole('heading', { name: 'By topic' })).toBeVisible();
  await shot(parent, 'c06_progress');
  await parent.getByRole('heading', { name: 'By topic' }).scrollIntoViewIfNeeded();
  await parent.evaluate(() => window.scrollBy(0, -80));
  await shot(parent, 'c07_bytopic');
});
