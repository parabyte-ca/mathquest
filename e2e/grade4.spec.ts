import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { answerCurrent, noHorizontalScroll, pageProblems, parentPage, studentOnNewDevice } from './helpers';

const SPEECH_STUB = () => {
  const spoken: string[] = [];
  (window as unknown as { __spoken: string[] }).__spoken = spoken;
  class Utt { text: string; lang = ''; rate = 1; voice = null; onstart: (() => void) | null = null; onend: (() => void) | null = null; onerror: (() => void) | null = null; constructor(t: string) { this.text = t; } }
  (window as unknown as { SpeechSynthesisUtterance: unknown }).SpeechSynthesisUtterance = Utt;
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speak(u: Utt) { spoken.push(u.text); u.onstart?.(); setTimeout(() => u.onend?.(), 500); }, cancel() {}, getVoices() { return []; } } });
};

test('Grade 4: a young learner is read to, sees bigger buttons and pictures, and a caregiver can switch reading help off', async ({ browser, baseURL }, info) => {
  const username = `g4_${info.project.name}_${Math.floor(Date.now() / 1000).toString(36)}`.slice(0, 20);
  const parent = await parentPage(browser, baseURL!, `grade4-${info.project.name}@e2e.test`);
  const kid = await studentOnNewDevice(browser, baseURL!, parent, { username, grade: 4, addInit: SPEECH_STUB });

  // reading help and read-aloud start on for a Grade 4 student
  await expect(kid.locator('html')).toHaveClass(/\brh\b/);
  await noHorizontalScroll(kid);

  // practise Grade 4 Number
  await kid.getByLabel('Mix it up').uncheck().catch(() => undefined);
  await kid.getByRole('checkbox', { name: /^B\./ }).check();
  await kid.getByRole('button', { name: 'Start practice' }).click();
  await expect(kid.locator('form.answer')).toBeVisible();
  const readBtn = kid.getByRole('button', { name: 'Read to me' });
  await expect(readBtn).toBeVisible();
  await expect(readBtn).toContainText('Read to me');
  const box = await readBtn.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44); // a big, easy target
  await expect.poll(() => kid.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken.length)).toBeGreaterThan(0); // the question was read on its own
  const item = await answerCurrent(kid, username, true);
  expect(item.skill).toMatch(/^MS\.G4\./);
  await expect(kid.locator('.feedback.good')).toBeVisible();
  if (process.env.G4_SHOTS) await kid.screenshot({ path: `${process.env.G4_SHOTS}/grade4-question.png` });
  const scan = await new AxeBuilder({ page: kid }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(scan.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
  expect(pageProblems.get(kid) ?? []).toEqual([]);

  // the caregiver switches reading help off for this student
  const row = parent.locator('li.studentrow', { hasText: `@${username}` });
  const toggle = row.getByRole('checkbox', { name: /Reading help/ });
  await expect(toggle).toBeChecked();
  await toggle.uncheck();
  await expect(toggle).not.toBeChecked();
  await kid.reload();
  await expect(kid.getByRole('main')).toBeVisible();
  await expect(kid.locator('html')).not.toHaveClass(/\brh\b/);
});
