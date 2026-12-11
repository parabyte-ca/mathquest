import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { answerCurrent, currentItem, db, fillAnswer, noHorizontalScroll, openMenu, pageProblems, parentPage, studentId, studentOnNewDevice, waitForNewItem } from './helpers';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

async function setup(browser: import('@playwright/test').Browser, baseURL: string, _page: Page, info: import('@playwright/test').TestInfo, tag: string, init?: () => void, caregiver = 'parent') {
  const username = `${tag}_${info.project.name}_${Math.floor(Date.now() / 1000).toString(36)}`; // unique per run, so repeats do not share history
  const parent = await parentPage(browser, baseURL, `${caregiver}-${info.project.name}@e2e.test`); // approvals are limited to 10 per 10 minutes for each caregiver, so a spec with many students can use another one
  const kid = await studentOnNewDevice(browser, baseURL, parent, { username, grade: 5, addInit: init });
  return { kid, username, parent };
}

async function startPractice(kid: Page, strand: string) {
  await kid.getByLabel('Mix it up').uncheck().catch(() => undefined);
  await kid.getByRole('checkbox', { name: new RegExp(`^${strand}\\.`) }).check();
  await kid.getByRole('button', { name: 'Start practice' }).click();
  await expect(kid.locator('form.answer')).toBeVisible();
}

const SPEECH_STUB = () => {
  const spoken: { text: string; lang: string }[] = [];
  (window as unknown as { __spoken: typeof spoken }).__spoken = spoken;
  class Utt { text: string; lang = ''; rate = 1; voice = null; onstart: (() => void) | null = null; onend: (() => void) | null = null; onerror: (() => void) | null = null; constructor(t: string) { this.text = t; } }
  (window as unknown as { SpeechSynthesisUtterance: unknown }).SpeechSynthesisUtterance = Utt;
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speak(u: Utt) { spoken.push({ text: u.text, lang: u.lang }); u.onstart?.(); setTimeout(() => u.onend?.(), 4000); }, cancel() {}, getVoices() { return []; } } });
};

test('lesson to practice: a student reads a lesson, tries one with hints, then practices with feedback and a similar question', async ({ page, browser, baseURL }, info) => {
  const { kid, username } = await setup(browser, baseURL!, page, info, 'lp');
  await noHorizontalScroll(kid);

  // the lesson ("Learn it first")
  await kid.goto('/app/learn/lesson?id=L.fractions.naming');
  await expect(kid.getByRole('heading', { name: /Fractions: naming/ })).toBeVisible();
  await expect(kid.getByText('Denominator').first()).toBeVisible();
  await expect(kid.locator('svg.vis').first()).toBeVisible(); // pictures
  await noHorizontalScroll(kid);
  await kid.getByRole('button', { name: 'Next', exact: true }).click(); // example 1
  await expect(kid.getByRole('heading', { name: /Example 1/ })).toBeVisible();
  await kid.getByRole('button', { name: 'Next step' }).click();
  await kid.getByRole('button', { name: 'Next', exact: true }).click(); // example 2
  await kid.getByRole('button', { name: 'Next step' }).click();
  await kid.getByRole('button', { name: 'Next', exact: true }).click(); // example 3
  await kid.getByRole('button', { name: 'Next step' }).click();
  await kid.getByRole('button', { name: 'Try one with me' }).click();
  await expect(kid.getByRole('heading', { name: 'Try one with me' })).toBeVisible();
  await kid.getByRole('button', { name: 'Hint' }).click();
  await expect(kid.getByText('Hint 1:')).toBeVisible();
  await kid.getByRole('button', { name: 'Math keyboard' }).click();
  await kid.getByRole('button', { name: '1', exact: true }).click();
  await kid.getByRole('button', { name: '4', exact: true }).click();
  await expect(kid.locator('#ans')).toHaveValue('14');
  await kid.getByRole('button', { name: 'Clear', exact: true }).click(); // the keyboard's own clear key
  await expect(kid.locator('#ans')).toHaveValue('');
  await expect(kid.getByRole('button', { name: 'Check' })).toBeDisabled(); // an empty answer cannot be submitted
  await kid.getByRole('button', { name: 'Finish lesson' }).click();
  await expect(kid.getByRole('heading', { name: 'Welcome, Robin!' })).toBeVisible();

  // practice: right answer, then a wrong one with a kind, specific explanation
  await startPractice(kid, 'B');
  const first = await answerCurrent(kid, username, true);
  await expect(kid.locator('.feedback.good')).toBeVisible();
  await expect(kid.locator('.feedback')).not.toContainText(/wrong|incorrect/i);
  expect(first.skill).toMatch(/^MS\./);
  await kid.getByRole('button', { name: 'Next question' }).click();
  await expect(kid.locator('form.answer')).toBeVisible();
  const { id: beforeId } = await waitForNewItem(kid, username);
  const second = await answerCurrent(kid, username, false);
  await expect(kid.locator('.feedback.tip')).toBeVisible();
  await expect(kid.locator('.feedback')).not.toContainText(/wrong|incorrect|failed/i);
  await expect(kid.locator('.feedback')).toContainText('The answer is:');
  await expect(kid.locator('.feedback')).toContainText(/Step \d is where it changed/);
  await kid.getByRole('button', { name: 'Try a similar one' }).click();
  await expect.poll(() => { try { return currentItem(username).id; } catch { return beforeId; } }).not.toBe(beforeId);
  await expect(kid.locator('form.answer')).toBeVisible();
  expect(currentItem(username).item.skill).toBe(second.skill);

  expect(pageProblems.get(kid)).toEqual([]); // no CSP violations or script errors anywhere in the flow

  // attempts and mastery were recorded server-side
  const d = db();
  const n = (d.prepare('SELECT COUNT(*) AS n FROM attempt WHERE student_id = ?').get(studentId(username)) as { n: number }).n;
  d.close();
  expect(n).toBe(2);
});

test('struggle and recover: a student who keeps missing gets an easier question, smaller steps and a lesson, then carries on', async ({ page, browser, baseURL }, info) => {
  const { kid, username } = await setup(browser, baseURL!, page, info, 'sr');
  const d = db();
  d.prepare('INSERT INTO mastery (student_id, skill_id, p_known, tier, attempts, correct) VALUES (?,?,?,?,?,?)').run(studentId(username), 'MS.G5.E1.4.a', 0.8, 3, 6, 6);
  d.close();
  await kid.goto('/app/learn/practice?grade=5&focus=G5.E1.4'); // one expectation with one micro-skill keeps the ladder predictable
  await expect(kid.locator('form.answer')).toBeVisible();
  expect(currentItem(username).item.tier).toBe(3);

  let sawStepDown = false, sawMicro = false, sawLesson = false;
  const lessonHeading = kid.getByRole('heading', { name: 'Plotting points' });
  for (let i = 0; i < 10 && !sawLesson; i++) {
    await answerCurrent(kid, username, false);
    const text = await kid.locator('.feedback').innerText();
    if (/easier one first/.test(text)) sawStepDown = true;
    if (/smaller steps/.test(text)) sawMicro = true;
    await kid.getByRole('button', { name: 'Next question' }).click();
    // either the lesson page appears, or a question we have not answered yet
    const landed = await Promise.race([
      lessonHeading.waitFor({ timeout: 15_000 }).then(() => 'lesson' as const).catch(() => 'none' as const),
      waitForNewItem(kid, username).then(() => 'item' as const).catch(() => 'none' as const),
    ]);
    sawLesson = landed === 'lesson';
  }
  expect(sawStepDown).toBe(true);
  expect(sawMicro).toBe(true);
  expect(sawLesson).toBe(true);

  // the inserted lesson: read through it and go back to practice
  for (let i = 0; i < 10 && !(await kid.getByRole('button', { name: 'Back to practice' }).isVisible()); i++) {
    await kid.getByRole('button', { name: /^(Next step|Next|Try one with me)$/ }).click();
  }
  await kid.getByRole('button', { name: 'Back to practice' }).click();
  await expect(kid.locator('form.answer')).toBeVisible();
  await answerCurrent(kid, username, true); // back to answering correctly
  await expect(kid.locator('.feedback.good')).toBeVisible();
});

test('placement test starts practice at the right level, and a quick check can cover one topic', async ({ page, browser, baseURL }, info) => {
  const { kid, username } = await setup(browser, baseURL!, page, info, 'pl');
  /** Answers every probe right until the check says "All set!". Returns how many questions it took. */
  const runCheck = async (): Promise<number> => {
    let questions = 0;
    let last = '';
    for (; questions < 10; questions++) {
      await expect.poll(() => { try { return currentItem(username).id; } catch { return last; } }, { timeout: 10_000 }).not.toBe(last);
      const { id, item } = currentItem(username);
      await expect(kid.locator(`form.answer[data-item="${id}"]`)).toBeVisible();
      last = id;
      expect(await fillAnswer(kid, item, true)).toBe(true);
      await kid.getByRole('button', { name: 'Check' }).click();
      const finished = await Promise.race([
        kid.getByRole('heading', { name: 'All set!' }).waitFor({ timeout: 8000 }).then(() => true).catch(() => false),
        expect.poll(() => { try { return currentItem(username).id; } catch { return last; } }, { timeout: 8000 }).not.toBe(last).then(() => false).catch(() => false),
      ]);
      if (finished) { questions++; break; }
    }
    await expect(kid.getByRole('heading', { name: 'All set!' })).toBeVisible();
    return questions;
  };

  await kid.getByRole('button', { name: /Quick check/ }).click();
  await expect(kid.getByText('There is no pass or fail.')).toBeVisible();
  expect(await runCheck()).toBeLessThanOrEqual(8);

  // One topic ticked: the quick check covers that topic, and practice then starts on it.
  await kid.goto('/app/learn');
  await expect(async () => {
    await kid.getByLabel(/E\. Spatial/).check();
    await expect(kid.getByLabel(/E\. Spatial/)).toBeChecked();
  }).toPass();
  await kid.getByRole('button', { name: /Quick check/ }).click();
  await expect(kid.getByText('There is no pass or fail.')).toBeVisible();
  const asked = new Set<string>();
  await expect.poll(() => { try { const s = currentItem(username).item.skill; asked.add(s); return s; } catch { return ''; } }, { timeout: 10_000 }).toMatch(/^MS\.G[345]\.E/);
  expect(await runCheck()).toBeLessThanOrEqual(8);
  await kid.getByRole('button', { name: 'Start practice' }).click();
  await expect.poll(() => { try { return currentItem(username).item.skill; } catch { return ''; } }, { timeout: 10_000 }).toMatch(/^MS\.G[345]\.E/);
});

test('skill map shows states, prerequisites that are recommended not required, and practice from a node', async ({ page, browser, baseURL }, info) => {
  const { kid } = await setup(browser, baseURL!, page, info, 'sm');
  await kid.getByLabel('Grade').selectOption('6');
  await kid.getByRole('button', { name: 'Skill map' }).click();
  await expect(kid.getByRole('heading', { name: /Skill map · Grade 6/ })).toBeVisible();
  await noHorizontalScroll(kid);
  await kid.getByRole('button', { name: /G6\.B2\.5\. Recommended first/ }).click();
  await expect(kid.getByText('Recommended first: G5.B2.5')).toBeVisible();
  await expect(kid.getByRole('button', { name: 'Practice this' })).toBeVisible();
  await kid.getByRole('button', { name: 'Practice this' }).click();
  await expect(kid.locator('form.answer')).toBeVisible(); // not blocked by the recommendation
});

test('voice reads lessons and questions naturally (math as words, in French too), with captions and settings', async ({ page, browser, baseURL }, info) => {
  const { kid, username } = await setup(browser, baseURL!, page, info, 'vo', SPEECH_STUB);
  await kid.getByRole('button', { name: 'Settings' }).click();
  await expect(kid.getByRole('checkbox', { name: /^Read aloud/ })).not.toBeChecked(); // off by default
  await kid.getByRole('checkbox', { name: /^Read aloud/ }).check();
  await kid.getByRole('checkbox', { name: /Read questions and feedback automatically/ }).check();
  await kid.getByRole('button', { name: 'Back' }).click();
  await startPractice(kid, 'B');
  await expect.poll(() => kid.evaluate(() => (window as unknown as { __spoken: unknown[] }).__spoken.length)).toBeGreaterThan(0);
  let spoken = await kid.evaluate(() => (window as unknown as { __spoken: { text: string; lang: string }[] }).__spoken);
  expect(spoken[0]!.lang).toBe('en-CA');
  for (const s of spoken) expect(s.text).not.toMatch(/[\\^{}$]|\bfrac\b|\bsqrt\b|\bcaret\b/);
  await expect(kid.locator('.caption')).toBeVisible(); // spoken words are also shown on screen

  // French
  await openMenu(kid);
  await kid.getByRole('button', { name: 'Français' }).click();
  await kid.getByRole('button', { name: /Lire à voix haute/ }).first().click();
  spoken = await kid.evaluate(() => (window as unknown as { __spoken: { text: string; lang: string }[] }).__spoken);
  expect(spoken.at(-1)!.lang).toBe('fr-CA');
  expect(spoken.at(-1)!.text).not.toMatch(/[\\^{}$]|\bfrac\b/);
  void username;
});

test('accessibility: high contrast, dyslexia font and reduced motion apply; keyboard-only answering works', async ({ page, browser, baseURL }, info) => {
  const { kid, username } = await setup(browser, baseURL!, page, info, 'ax');
  await kid.getByRole('button', { name: 'Settings' }).click();
  await kid.getByLabel('High contrast').check();
  await kid.getByLabel('Dyslexia-friendly font').check();
  await kid.getByLabel('Reduce motion').check();
  await expect(kid.locator('html')).toHaveClass(/hc/);
  await expect(kid.locator('html')).toHaveClass(/dys/);
  await expect(kid.locator('html')).toHaveClass(/rm/);
  expect(await kid.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain('OpenDyslexic');
  await kid.getByRole('button', { name: 'Back' }).click();

  // keyboard only: choose a strand and start with Space/Enter, answer a choice or fraction without a mouse
  // The home page resets its choices once when the course options finish loading, so tick E until it sticks.
  // (With nothing ticked, practice draws from every strand and the first question need not be a plotting one.)
  const strandE = kid.getByRole('checkbox', { name: /^E\./ });
  await expect(async () => {
    if (!(await strandE.isChecked())) {
      await strandE.focus();
      await kid.keyboard.press('Space');
    }
    await expect(strandE).toBeChecked({ timeout: 500 });
  }).toPass({ timeout: 10_000 });
  await kid.getByRole('button', { name: 'Start practice' }).focus();
  await kid.keyboard.press('Enter');
  await expect(kid.locator('form.answer')).toBeVisible();
  const { item } = await waitForNewItem(kid, username);
  if (item.format === 'choice') {
    await kid.locator('input[type=radio]').first().focus();
    for (let i = 0; i < (item.answer as { index: number }).index; i++) await kid.keyboard.press('ArrowDown');
    await kid.keyboard.press('Space');
  } else if (item.format === 'point') {
    await kid.locator('#px').fill(String((item.answer as { x: number }).x));
    await kid.locator('#py').fill(String((item.answer as { y: number }).y));
  } else if (item.format === 'angle' || item.format === 'slider') {
    // the protractor and slider questions are range inputs: Home, then the arrow key once per step
    const value = (item.answer as { value: number }).value;
    const { min, step } = item.format === 'angle' ? { min: 0, step: 1 } : { min: item.slider!.min, step: item.slider!.step };
    await kid.locator(item.format === 'angle' ? '#angle-range' : '#slide').focus();
    await kid.keyboard.press('Home');
    for (let i = 0; i < Math.round((value - min) / step); i++) await kid.keyboard.press('ArrowRight');
  } else {
    // strand E also has number questions: type the answer with the keyboard
    expect(item.format).toBe('number');
    await kid.locator('#ans').focus();
    await kid.keyboard.type(String((item.answer as { value: number }).value));
  }
  await kid.getByRole('button', { name: 'Check' }).focus();
  await kid.keyboard.press('Enter');
  await expect(kid.locator('.feedback.good')).toBeVisible();
});

test('WCAG 2.2 AA automated scan of the student pages', async ({ page, browser, baseURL }, info) => {
  const { kid, username } = await setup(browser, baseURL!, page, info, 'wc');
  const scan = async (label: string) => {
    const r = await new AxeBuilder({ page: kid }).withTags(AXE_TAGS).analyze();
    expect(r.violations.map((v) => `${label}: ${v.id} (${v.nodes.length}) ${v.help} :: ${v.nodes[0]?.html.slice(0, 160)} :: ${v.nodes[0]?.failureSummary?.replace(/\s+/g, ' ').slice(0, 220)}`), label).toEqual([]);
  };
  await scan('learn home');
  await kid.getByRole('button', { name: 'Settings' }).click();
  await scan('settings');
  await kid.getByRole('button', { name: 'Back' }).click();
  await kid.goto('/app/learn/lesson?id=L.fractions.add-like');
  await scan('lesson');
  await kid.goto('/app/learn');
  await startPractice(kid, 'B');
  await scan('question');
  await answerCurrent(kid, username, false);
  await scan('feedback');
  await kid.goto('/app/learn/map?grade=5');
  await expect(kid.getByRole('heading', { name: /Skill map/ })).toBeVisible();
  await scan('skill map');
  await noHorizontalScroll(kid);
  expect(pageProblems.get(kid)).toEqual([]);
});

/** The scratchpad eraser rubs out only the part touched, and Undo brings it back. Shares the touch-targets test's student, to stay within the device-approval limit. */
async function eraserChecks(kid: Page): Promise<void> {
  await kid.getByRole('button', { name: /Scratchpad/ }).click();
  const canvas = kid.locator('canvas.canvas');
  await expect(canvas).toBeVisible();
  await canvas.scrollIntoViewIfNeeded();
  const box = (await canvas.boundingBox())!;
  const y = box.y + box.height / 2;
  const x = (f: number): number => box.x + box.width * f;
  // is anything painted around this point? (a few pixels either way, so a thin line is found)
  const inked = (f: number): Promise<boolean> => canvas.evaluate((c: HTMLCanvasElement, fx: number) => {
    const g = c.getContext('2d')!;
    const px = Math.round(c.width * fx), py = Math.round(c.height / 2);
    return g.getImageData(px - 2, py - 3, 5, 7).data.some((v, i) => i % 4 === 3 && v > 0);
  }, f);
  await kid.mouse.move(x(0.1), y); await kid.mouse.down(); await kid.mouse.move(x(0.5), y, { steps: 12 }); await kid.mouse.move(x(0.9), y, { steps: 12 }); await kid.mouse.up();
  expect([await inked(0.15), await inked(0.5), await inked(0.85)]).toEqual([true, true, true]);

  // Erase on: rub across the middle only
  await kid.getByRole('button', { name: 'Erase', exact: true }).click();
  await expect(kid.getByRole('button', { name: 'Erase', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(kid.getByRole('button', { name: 'Pen', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await expect(kid.getByRole('status').filter({ hasText: 'Erase on' })).toBeAttached();
  await kid.mouse.move(x(0.46), y); await kid.mouse.down(); await kid.mouse.move(x(0.54), y, { steps: 10 }); await kid.mouse.up();
  await expect(kid.locator('.eraser-ring')).toBeVisible();
  expect([await inked(0.15), await inked(0.5), await inked(0.85)]).toEqual([true, false, true]);

  // one Undo brings the whole rub back
  await kid.getByRole('button', { name: 'Undo' }).click();
  expect([await inked(0.15), await inked(0.5), await inked(0.85)]).toEqual([true, true, true]);

  // Clear can be undone too
  await kid.getByRole('button', { name: 'Clear' }).click();
  expect(await inked(0.5)).toBe(false);
  await kid.getByRole('button', { name: 'Undo' }).click();
  expect(await inked(0.5)).toBe(true);

  // Pen again: drawing works and the ring is gone
  await kid.getByRole('button', { name: 'Pen', exact: true }).click();
  await expect(kid.locator('.eraser-ring')).toHaveCount(0);
  await noHorizontalScroll(kid);
  expect(pageProblems.get(kid)).toEqual([]);
}

test('touch targets are at least 44 px on the question page, and the scratchpad eraser works', async ({ page, browser, baseURL }, info) => {
  const { kid } = await setup(browser, baseURL!, page, info, 'tt');
  await startPractice(kid, 'E');
  const small: string[] = [];
  // A radio or checkbox sits inside its label, and the label is the tap target (checked through label.choice below).
  for (const el of await kid.locator('main button, main input:not([type=hidden]):not([type=radio]):not([type=checkbox]), main select, main label.choice').all()) {
    const b = await el.boundingBox();
    if (b && (b.height < 43.5 || b.width < 43.5)) small.push(`${await el.evaluate((e: Element) => e.outerHTML.slice(0, 60))} ${Math.round(b.width)}x${Math.round(b.height)}`);
  }
  expect(small).toEqual([]);
  await noHorizontalScroll(kid);
  await eraserChecks(kid);
});

test('rewards, caregiver progress and goals, printable worksheets, and the new strands', async ({ page, browser, baseURL }, info) => {
  const { kid, username, parent } = await setup(browser, baseURL!, page, info, 'rp');
  const scanOf = async (p: Page, label: string) => {
    const r = await new AxeBuilder({ page: p }).withTags(AXE_TAGS).analyze();
    expect(r.violations.map((v) => `${label}: ${v.id} (${v.nodes.length}) ${v.help} :: ${v.nodes[0]?.html.slice(0, 160)}`), label).toEqual([]);
  };

  // a student reports a question that looks off
  await startPractice(kid, 'B');
  await kid.getByRole('button', { name: 'Report this question' }).click();
  await expect(kid.getByRole('group', { name: 'What looks off?' })).toBeVisible();
  await kid.getByRole('button', { name: 'I think the answer is wrong' }).click();
  await expect(kid.getByText('Thank you. A grown-up will take a look.')).toBeVisible();
  expect(db().prepare('SELECT reason FROM item_report WHERE student_id = ?').all(studentId(username))).toEqual([{ reason: 'answer' }]);

  // answering earns XP, shown right after the answer and in the header
  await answerCurrent(kid, username, true);
  await expect(kid.locator('.rewardnote')).toContainText(/\+\d+ XP/);
  await expect(kid.locator('.rewardnote')).toContainText('First steps');
  await expect(kid.locator('.rewardbar')).toContainText('Level 1');

  // the same student then practices one question in each of the algebra, data, measurement and money strands
  // (one student for all of this: approving many devices for one caregiver trips the approval rate limit)
  for (const code of ['G5.C2.3', 'G5.D1.5', 'G5.E2.5', 'G5.F1.2']) {
    await kid.goto(`/app/learn/practice?grade=5&focus=${code}`);
    await expect(kid.locator('form.answer')).toBeVisible();
    const item = await answerCurrent(kid, username, true);
    expect(item.skill.startsWith(`MS.${code}`)).toBe(true);
    await expect(kid.locator('.feedback.good')).toBeVisible();
  }

  // the rewards page: level, badges and cosmetics, with unlocks by level
  await kid.goto('/app/learn');
  await kid.getByRole('button', { name: 'My rewards' }).click();
  await expect(kid.getByRole('heading', { name: /My rewards/ })).toBeVisible();
  await expect(kid.getByRole('heading', { name: "This week's challenges" })).toBeVisible();
  await expect(kid.getByRole('progressbar', { name: /Thirty|Half|Sixty|One hour|Three days|Four days|Five days|Twenty|A new skill|Keep it fresh|Try three|Forty/ }).first()).toBeVisible();
  await expect(kid.getByRole('list').filter({ hasText: 'First steps' }).getByText('Earned').first()).toBeAttached();
  await expect(kid.getByRole('button', { name: /Dragon/ })).toBeDisabled();
  await scanOf(kid, 'rewards page');
  await kid.getByRole('button', { name: /Panda/ }).click();
  await expect(kid.getByRole('status').filter({ hasText: 'Saved.' })).toBeVisible();

  // with enough XP the colour palettes unlock, and each one stays readable (axe checks the contrast)
  const boost = (xp: number) => { const d = db(); d.prepare('UPDATE reward_state SET xp = xp + ? WHERE student_id = ?').run(xp, studentId(username)); d.close(); };
  boost(7000); // level 12: every colour is open
  await kid.goto('/app/learn/rewards');
  for (const [name, id] of [['Twilight', 'palette-twilight'], ['Candy', 'palette-candy'], ['Forest', 'palette-forest']] as const) {
    await kid.getByRole('button', { name: new RegExp(name) }).click();
    await expect(kid.locator('html')).toHaveAttribute('data-palette', id);
    await expect(kid.locator('html')).toHaveAttribute('data-pattern', id); // each palette brings its own tiled background
    expect(await kid.evaluate(() => getComputedStyle(document.body).backgroundImage)).toContain('data:image/svg+xml');
    await scanOf(kid, `palette ${name}`);
  }
  // Golden Retro's background is a picture held still behind the page, not a tile
  await kid.getByRole('button', { name: /Golden Retro/ }).click();
  await expect(kid.locator('html')).toHaveAttribute('data-palette', 'palette-retro');
  await expect(kid.locator('html')).toHaveAttribute('data-pattern', 'palette-retro');
  const layer = await kid.evaluate(() => { const c = getComputedStyle(document.body, '::before'); return { position: c.position, image: c.backgroundImage, repeat: c.backgroundRepeat }; });
  expect(layer.position).toBe('fixed');
  expect(layer.image).toContain('/backgrounds/golden-retro.webp');
  expect(layer.repeat).toContain('repeat-x');
  await scanOf(kid, 'palette Golden Retro');
  await noHorizontalScroll(kid);
  await kid.getByRole('button', { name: /Classic/ }).click();
  await expect(kid.locator('html')).not.toHaveAttribute('data-palette', /.+/);
  await expect(kid.locator('html')).toHaveAttribute('data-pattern', 'palette-classic');

  // "Plain background" and high contrast both take the pattern away, and give it back when switched off
  await kid.goto('/app/learn/settings');
  await expect(kid.locator('html')).toHaveAttribute('data-pattern', 'palette-classic');
  await kid.getByLabel('Plain background').check();
  await expect(kid.locator('html')).not.toHaveAttribute('data-pattern', /.+/);
  expect(await kid.evaluate(() => getComputedStyle(document.body).backgroundImage)).not.toContain('data:image/svg+xml');
  await kid.getByLabel('Plain background').uncheck();
  await expect(kid.locator('html')).toHaveAttribute('data-pattern', 'palette-classic');
  await kid.getByLabel('High contrast').check();
  await expect(kid.locator('html')).not.toHaveAttribute('data-pattern', /.+/);
  await kid.getByLabel('High contrast').uncheck();
  await expect(kid.locator('html')).toHaveAttribute('data-pattern', 'palette-classic');
  expect(pageProblems.get(kid) ?? []).toEqual([]);

  // the caregiver reads progress, sets a goal, and marks it done once the student has earned it
  await parent.goto('/app');
  // a family goal for all of the caregiver's students together
  await expect(parent.getByRole('heading', { name: 'Family goals' })).toBeVisible();
  await parent.getByLabel('What is the reward?').fill('Pizza night');
  await parent.getByLabel('XP together').fill('500');
  await parent.getByRole('button', { name: 'Add family goal' }).click();
  await expect(parent.getByRole('progressbar', { name: 'Pizza night' })).toBeVisible();
  await noHorizontalScroll(parent);
  await scanOf(parent, 'caregiver home with a family goal');
  await parent.locator('li.row', { hasText: `@${username}` }).getByRole('link', { name: 'Progress and goals' }).click(); // the caregiver has one row per student made in earlier tests
  await expect(parent.getByRole('heading', { name: /progress/i, level: 1 })).toBeVisible();
  await expect(parent.getByText('questions this week', { exact: false })).toBeVisible();
  await expect(parent.getByRole('heading', { name: 'By topic' })).toBeVisible();
  await noHorizontalScroll(parent); // tables and charts must never push the page wider than a phone
  await parent.getByLabel('Goal', { exact: true }).fill('Movie night');
  await parent.getByLabel('XP to earn').fill('50');
  await parent.getByRole('button', { name: 'Add goal' }).click();
  await expect(parent.getByText('Goal added.')).toBeVisible();
  boost(80);
  await kid.goto('/app/learn/practice?grade=5&focus=G5.C2.3');
  await expect(kid.locator('form.answer')).toBeVisible();
  await answerCurrent(kid, username, true);
  await expect(kid.locator('.rewardnote')).toContainText('Goal reached: Movie night');
  await parent.reload();
  await expect(parent.getByText('Ready')).toBeVisible();
  await noHorizontalScroll(parent);
  await scanOf(parent, 'caregiver progress');
  await parent.getByRole('button', { name: 'Mark as done' }).click();
  await expect(parent.getByText('Done').first()).toBeVisible();

  // a goal can be removed: it asks once, and then it is gone for good, also after the page is opened again
  await parent.getByLabel('Goal', { exact: true }).fill('Temporary goal');
  await parent.getByLabel('XP to earn').fill('500');
  await parent.getByRole('button', { name: 'Add goal' }).click();
  await expect(parent.getByText('Temporary goal', { exact: true })).toBeVisible();
  await parent.getByRole('button', { name: 'Remove: Temporary goal' }).click();
  await expect(parent.getByRole('group', { name: 'Remove this goal?' })).toBeVisible();
  await parent.getByRole('button', { name: 'Keep it' }).click();
  await expect(parent.getByText('Temporary goal', { exact: true })).toBeVisible();
  await parent.getByRole('button', { name: 'Remove: Temporary goal' }).click();
  await parent.getByRole('button', { name: 'Yes, remove' }).click();
  await expect(parent.getByText('Goal removed.')).toBeVisible();
  await expect(parent.getByText('Temporary goal', { exact: true })).toHaveCount(0);
  await parent.reload();
  await expect(parent.getByRole('heading', { name: 'Certificates' })).toBeVisible();
  await expect(parent.getByText('Temporary goal', { exact: true })).toHaveCount(0);
  // a goal marked done can be removed as well, and keeps its certificate
  await parent.getByRole('button', { name: 'Remove: Movie night' }).click();
  await parent.getByRole('button', { name: 'Yes, remove' }).click();
  await expect(parent.getByText('Goal removed.')).toBeVisible();
  await expect(parent.locator('li.goal', { hasText: 'Movie night' })).toHaveCount(0);
  await expect(parent.getByRole('button', { name: /Goal: Movie night/ })).toBeVisible();

  // finding a topic by words and by grade
  const find = parent.getByLabel('Find a topic');
  await find.fill('zzzzqq');
  await expect(parent.getByText('No topics match.')).toBeVisible();
  await find.fill('grade 5');
  await expect(parent.getByText(/\d+ topics found\./)).toBeVisible();
  const chips = await parent.locator('ul.wsresults .wschip').allTextContents();
  expect(chips.length).toBeGreaterThan(1);
  expect(chips.every((c) => c.startsWith('Grade 5'))).toBe(true);
  await find.fill('number');
  await expect(parent.locator('ul.wsresults mark').first()).toBeVisible(); // the matching word is marked
  await parent.getByLabel('Grade', { exact: true }).selectOption('6');
  expect((await parent.locator('ul.wsresults .wschip').allTextContents()).every((c) => c.startsWith('Grade 6'))).toBe(true);
  await parent.getByLabel('Grade', { exact: true }).selectOption('5');
  await find.fill('G5.C2.3'); // a topic code finds that topic
  await scanOf(parent, 'worksheet topic search');
  await noHorizontalScroll(parent);
  const result = parent.locator('ul.wsresults li', { hasText: 'G5.C2.3' });
  await expect(result).toBeVisible();
  await result.getByRole('button', { name: /^Add G5\.C2\.3/ }).click();
  await expect(result.getByRole('button', { name: 'G5.C2.3 is on the sheet' })).toBeDisabled();
  await expect(parent.locator('ul.plain li', { hasText: 'G5.C2.3' })).toBeVisible(); // on the sheet's list of topics
  await find.fill('');
  await parent.getByLabel('Grade', { exact: true }).selectOption('');
  await expect(parent.locator('ul.wsresults')).toHaveCount(0);

  // a printable worksheet with an answer key
  await parent.getByLabel('Topic', { exact: true }).selectOption('G5.C2.3');
  await parent.getByLabel('Number of questions').fill('10');
  try {
    await parent.getByRole('button', { name: 'Make worksheet' }).click({ timeout: 10_000 });
  } catch (e) {
    // say what is on top of the button, so a failure on a slow runner can be understood from the log alone
    const where = await parent.evaluate(() => {
      const b = Array.from(document.querySelectorAll('button')).find((x) => x.textContent === 'Make worksheet')!;
      const r = b.getBoundingClientRect();
      const stack = document.elementsFromPoint(r.x + r.width / 2, r.y + r.height / 2).map((el) => `${el.tagName}.${el.className}#${el.id}`);
      return JSON.stringify({ box: [r.x, r.y, r.width, r.height].map(Math.round), scroll: [scrollX, scrollY], viewport: [innerWidth, innerHeight, visualViewport?.scale, document.documentElement.scrollWidth], stack, disabled: b.disabled });
    });
    throw new Error(`"Make worksheet" could not be clicked: ${where}\n${(e as Error).message.slice(0, 300)}`);
  }
  await expect(parent.getByRole('heading', { name: 'Your worksheet is ready' })).toBeVisible();
  await expect(parent.locator('.sheet tr.q')).toHaveCount(10);
  await expect(parent.locator('article.sheet')).toHaveCSS('position', 'static'); // not the menu's floating sheet
  await expect(parent.getByRole('heading', { name: 'Answer key' })).toBeVisible();
  await scanOf(parent, 'worksheet');

  // the student works from the printed sheet: opens it by its code, gets hints for a question number, and never sees the questions
  const kidCode = (db().prepare('SELECT code FROM worksheet_sheet WHERE student_id = ?').get(studentId(username)) as { code: string }).code;
  const shown = `${kidCode.slice(0, 4)}-${kidCode.slice(4)}`;
  await kid.goto(`/app/mark?c=${shown}`);
  await expect(kid.getByRole('heading', { name: `Sheet ${shown}` })).toBeVisible();
  await expect(kid.getByRole('button', { name: 'Question 3' })).toBeVisible();
  await kid.getByRole('button', { name: 'Question 3' }).click();
  await expect(kid.getByRole('heading', { name: 'Question 3' })).toBeVisible();
  await kid.getByRole('button', { name: /^💡 Hint/ }).click();
  await expect(kid.getByText('Hint 1:')).toBeVisible();
  await scanOf(kid, 'student sheet helper');
  await noHorizontalScroll(kid);
  // a wrong code, typed by hand, finds nothing; the right one (typed in lower case) opens the sheet from the student's own page
  await kid.goto('/app/learn/sheet');
  await expect(kid.getByRole('heading', { name: 'Working from a printed sheet' })).toBeVisible();
  await kid.getByLabel('Code on your sheet').fill('ABCD-EFGH');
  await kid.getByRole('button', { name: 'Open the sheet' }).click();
  await expect(kid.getByRole('alert')).toContainText('does not match');
  await kid.getByLabel('Code on your sheet').fill(kidCode.toLowerCase());
  await kid.getByRole('button', { name: 'Open the sheet' }).click();
  await expect(kid.getByRole('heading', { name: `Sheet ${shown}` })).toBeVisible();
  await parent.emulateMedia({ media: 'print' });
  await expect(parent.getByRole('button', { name: 'Print' })).toBeHidden();
  await expect(parent.getByRole('heading', { name: 'Answer key' })).toBeVisible();
  await parent.emulateMedia({ media: 'screen' });
  await parent.getByLabel('Include the answer key').uncheck();
  await expect(parent.getByRole('heading', { name: 'Answer key' })).toHaveCount(0);

  // the QR code and the short code at the top of the sheet lead back to it, and are on the printed page too
  const link = (await parent.locator('svg.qr').getAttribute('data-link'))!;
  expect(link).toMatch(/\/app\/mark\?c=[A-HJ-NP-Z2-9]{8}$/);
  await expect(parent.locator('.qrnum')).toHaveText(/^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
  const sheetCode = (await parent.locator('.qrnum').innerText()).trim();
  await parent.emulateMedia({ media: 'print' });
  await expect(parent.locator('svg.qr')).toBeVisible();
  await expect(parent.getByText('Scan to mark this sheet')).toBeVisible();
  await parent.emulateMedia({ media: 'screen' });
  await parent.getByRole('button', { name: 'Print' }).click(); // the print dialog does not open in the test browser; the page still notes that the sheet was printed
  await parent.goto(`/app/progress?student=${studentId(username)}`);
  await expect(parent.getByRole('heading', { name: 'Printed sheets waiting to be marked' })).toBeVisible();
  await expect(parent.getByText(`Code ${sheetCode}`)).toBeVisible();
  await scanOf(parent, 'printed sheets list');
  // scanning the code takes you to that sheet, ready to mark, with the marking choices first
  await parent.goto(link);
  await expect(parent.getByRole('heading', { name: 'Mark this sheet' })).toBeVisible();
  const markY = (await parent.getByRole('heading', { name: 'Mark this sheet' }).boundingBox())!.y;
  const printY = (await parent.getByRole('heading', { name: 'Your worksheet is ready' }).boundingBox())!.y;
  expect(markY).toBeLessThan(printY); // marking comes first when you arrive by scanning, in the page's own order so the keyboard follows it
  await expect(parent.getByRole('button', { name: 'Enter answers' })).toBeVisible();
  await expect(parent.locator('.qrnum')).toHaveText(sheetCode);
  // and the home page has a box for typing the code when the camera will not read it
  await parent.goto('/app');
  await parent.getByLabel('Code on the sheet').fill(sheetCode.toLowerCase().replace('-', ' '));
  await parent.getByRole('button', { name: 'Open the sheet' }).click();
  await expect(parent.getByRole('heading', { name: 'Mark this sheet' })).toBeVisible();
  await expect(parent.locator('.qrnum')).toHaveText(sheetCode);
  await parent.goto('/app/mark?c=ABCD-EFGH');
  await expect(parent.getByText(/did not match a sheet of yours/)).toBeVisible();
  await parent.goto(link);
  await expect(parent.getByRole('heading', { name: 'Mark this sheet' })).toBeVisible();

  // the same sheet answered on screen and marked: the app checks the answers and adds the points once
  // reading the answers from a photo: the reader only copies what is written, the caregiver checks it, and then the sheet is marked
  await expect(parent.getByRole('heading', { name: 'Or read the answers from a photo' })).toBeVisible();
  await expect(parent.getByText(/MathQuest does not keep it/)).toBeVisible();
  await scanOf(parent, 'worksheet photo option');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'); // a real 1 pixel picture; the page redraws it as a JPEG
  await parent.locator('input[type=file]').setInputFiles({ name: 'sheet.png', mimeType: 'image/png', buffer: png });
  await expect(parent.getByRole('heading', { name: 'Check what was read' })).toBeVisible();
  await expect(parent.getByLabel('Question 1', { exact: true })).toHaveValue('1');
  await expect(parent.getByLabel('Question 2', { exact: true })).toHaveValue('2');
  await expect(parent.getByText('Not sure about this one. Please check it.')).toBeVisible();
  await scanOf(parent, 'worksheet photo check');
  await noHorizontalScroll(parent);
  await parent.getByLabel('Question 2', { exact: true }).fill('');
  await parent.getByRole('button', { name: 'Use these answers' }).click();
  await expect(parent.getByRole('heading', { name: 'Check the answers entered' })).toBeVisible();
  await expect(parent.getByText('Blank questions: 9.')).toBeVisible();
  await parent.getByRole('button', { name: 'Cancel' }).click();
  expect(db().prepare('SELECT COUNT(*) AS n FROM worksheet_marked WHERE student_id = ?').get(studentId(username))).toEqual({ n: 0 });

  // answers can also be typed in one at a time
  await expect(parent.getByText('Right answers on a printed sheet earn 25% more points than in the app.')).toBeVisible();
  await parent.getByRole('button', { name: 'Enter answers' }).click();
  await expect(parent.getByRole('heading', { name: 'Question 1 of 10' })).toBeVisible();
  await parent.getByLabel('Your answer').fill('1');
  await parent.getByRole('button', { name: 'Save answer' }).click();
  await expect(parent.getByRole('heading', { name: 'Question 2 of 10' })).toBeVisible();
  await scanOf(parent, 'worksheet answer entry');
  await parent.getByRole('button', { name: 'Check the answers entered' }).click();
  await expect(parent.getByText('Blank questions: 9.')).toBeVisible();
  await scanOf(parent, 'worksheet review');
  await parent.getByRole('button', { name: 'Mark the sheet' }).click();
  await expect(parent.getByRole('heading', { name: /^\d+ of 10 correct$/ })).toBeVisible();
  await expect(parent.getByText(/\+\d+ XP earned/)).toBeVisible();
  await scanOf(parent, 'worksheet result');
  await noHorizontalScroll(parent);
  await parent.getByRole('button', { name: 'Done' }).click();
  await expect(parent.getByText(/This sheet has been marked: \d+ of 10 correct\./)).toBeVisible();
  expect(db().prepare('SELECT answered, total FROM worksheet_marked WHERE student_id = ?').all(studentId(username))).toEqual([{ answered: 1, total: 10 }]);

  // the caregiver chooses how many extra points a printed sheet earns, and it is kept
  await parent.goto('/app');
  await expect(parent.getByLabel('Extra points for printed worksheets (%)')).toHaveValue('25');
  await parent.getByLabel('Extra points for printed worksheets (%)').fill('40');
  await parent.locator('section[data-tour="defaults"]').getByRole('button', { name: 'Save' }).click();
  await expect(parent.locator('section[data-tour="defaults"]').getByRole('status').filter({ hasText: '✓' })).toBeVisible();
  await parent.reload();
  await expect(parent.getByLabel('Extra points for printed worksheets (%)')).toHaveValue('40');
  await scanOf(parent, 'caregiver defaults');

  // a certificate for the goal the student reached, ready to print
  await parent.goto(`/app/progress?student=${studentId(username)}`);
  await expect(parent.getByRole('heading', { name: 'Certificates' })).toBeVisible();
  await parent.getByRole('button', { name: /Goal: Movie night/ }).click();
  await expect(parent.getByRole('heading', { name: 'Certificate of achievement' })).toBeVisible();
  await expect(parent.locator('.certificate')).toContainText('Movie night');
  await expect(parent.locator('.certificate')).toContainText('Robin');
  await scanOf(parent, 'certificate');
  await noHorizontalScroll(parent);
  // the ornate gold border, the student's avatar, the seal, and a landscape Letter shape
  const cert = parent.locator('.certificate');
  await expect(cert.locator('svg.border')).toBeVisible();
  await expect(cert.locator('.cert-av svg')).toBeVisible();
  await expect(cert.locator('.cert-seal')).toBeVisible();
  const box = (await cert.boundingBox())!;
  expect(box.width / box.height).toBeCloseTo(11 / 8.5, 1);
  await expect(cert).toHaveClass(/d-classic/);
  expect(await cert.evaluate((e) => getComputedStyle(e.querySelector('svg.border')!).color)).toBe('rgb(184, 134, 11)'); // gold
  // a design can be chosen before printing, and is remembered
  for (const [name, cls] of [["Student's colours", 'd-student'], ['Black and white', 'd-bw'], ['Classic gold', 'd-classic']] as const) {
    await parent.getByRole('button', { name, exact: true }).click();
    await expect(parent.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(cert).toHaveClass(new RegExp(cls));
    await scanOf(parent, `certificate ${name}`);
  }
  await parent.getByRole('button', { name: 'Black and white', exact: true }).click();
  await parent.reload();
  await expect(parent.locator('.certificate')).toHaveClass(/d-bw/);
  await parent.getByRole('button', { name: 'Classic gold', exact: true }).click();
  // printing: the page controls go away, the certificate is a full landscape Letter page, and the landscape rule is on only for this page
  await parent.emulateMedia({ media: 'print' });
  await expect(parent.getByRole('button', { name: 'Print certificate' })).toBeHidden();
  await expect(parent.locator('.certificate')).toBeVisible();
  const printed = (await parent.locator('.certificate').boundingBox())!;
  expect(Math.round(printed.width)).toBe(1056); // 11 inches
  expect(Math.round(printed.height)).toBe(816); // 8.5 inches
  expect(await parent.evaluate(() => Array.from(document.querySelectorAll('style')).some((e) => e.textContent?.includes('letter landscape')))).toBe(true);
  await parent.emulateMedia({ media: 'screen' });
  await parent.goto(`/app/progress?student=${studentId(username)}`);
  expect(await parent.evaluate(() => Array.from(document.querySelectorAll('style')).some((e) => e.textContent?.includes('letter landscape')))).toBe(false);
});

test('protractor lesson: a student draws an angle by moving the arm (slider or drag), and gets it checked; the graph and figure lessons show their pictures with a text equivalent', async ({ page, browser, baseURL }, info) => {
  const { kid } = await setup(browser, baseURL!, page, info, 'pr', undefined, 'interactive');
  await kid.goto('/app/learn/lesson?id=L.g5.protractor-use');
  await expect(kid.getByRole('heading', { name: /Using a protractor/ })).toBeVisible();
  await expect(kid.locator('svg.protractor').first()).toBeVisible();
  for (let i = 0; i < 3; i++) {
    await kid.getByRole('button', { name: 'Next', exact: true }).click(); // example i + 1
    await kid.getByRole('button', { name: 'Next step' }).click();
  }
  await kid.getByRole('button', { name: 'Try one with me' }).click();
  const prompt = await kid.locator('form.answer').locator('xpath=ancestor::*[1]').innerText();
  const angle = Number(/Draw an angle that measures\s*(\d+)/.exec(prompt.replace(/\n/g, ' '))?.[1]);
  expect(angle).toBeGreaterThan(0);

  // nothing is chosen yet, so Check is off; the arm is not drawn until the student moves it
  await expect(kid.getByRole('button', { name: 'Check' })).toBeDisabled();
  await expect(kid.locator('svg.protractor line.arm')).toHaveCount(0);
  const results = await new AxeBuilder({ page: kid }).withTags(AXE_TAGS).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);

  // a wrong place first: the other scale
  await kid.locator('#angle-range').fill(String(180 - angle === angle ? angle + 20 : 180 - angle));
  await expect(kid.locator('svg.protractor line.arm')).toHaveCount(1);
  await kid.getByRole('button', { name: 'Check' }).click();
  await expect(kid.getByText(/Not yet/)).toBeVisible();

  // then the right place, set by dragging the arm on the protractor
  const svg = kid.locator('svg.protractor');
  const box = (await svg.boundingBox())!;
  const rad = (angle * Math.PI) / 180;
  const flip = await kid.locator('svg.protractor line.axis.base').evaluate((el) => Number(el.getAttribute('x2')) < Number(el.getAttribute('x1')));
  const abs = flip ? Math.PI - rad : rad;
  const x = box.x + ((170 + 120 * Math.cos(abs)) / 340) * box.width;
  const y = box.y + ((165 - 120 * Math.sin(abs)) / 190) * box.height;
  await kid.mouse.move(x, y);
  await kid.mouse.down();
  await kid.mouse.move(x + 0.01, y);
  await kid.mouse.up();
  await expect(kid.locator('#angle-range')).toHaveValue(new RegExp(`^(${angle - 1}|${angle}|${angle + 1})$`));
  await kid.locator('#angle-range').fill(String(angle));
  await kid.getByRole('button', { name: 'Check' }).click();
  await expect(kid.getByText("That's right!")).toBeVisible();

  // the other new pictures (one sign-in for all of them: the server limits sign-in links per address)
  await kid.goto('/app/learn/lesson?id=L.g10.read-graphs');
  await expect(kid.getByRole('heading', { name: /Reading and interpreting graphs/ })).toBeVisible();
  const graph = kid.locator('svg.graph').first();
  await expect(graph).toBeVisible();
  const label = (await graph.getAttribute('aria-label')) ?? '';
  expect(label).toContain('Graph of h (m) against t (s)');
  expect(label).toContain('t = 2, h = 45'); // the top of the curve is in the text equivalent
  expect(label).toContain('t = 5, h = 0');
  await expect(graph.locator('path.curve')).toHaveCount(1);
  await expect(graph.locator('text.axlabel')).toHaveCount(2);
  expect((await graph.boundingBox())!.width).toBeGreaterThan(200);
  let axe = await new AxeBuilder({ page: kid }).withTags(AXE_TAGS).analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);

  await kid.goto('/app/learn/lesson?id=L.g10.verify-figures');
  await expect(kid.getByRole('heading', { name: /Verifying properties of triangles and quadrilaterals/ })).toBeVisible();
  await expect(kid.locator('svg.plane').first()).toBeVisible();
  await expect(kid.locator('svg.plane').first().locator('circle.pt')).toHaveCount(3);
  axe = await new AxeBuilder({ page: kid }).withTags(AXE_TAGS).analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);

  // a guided question from the graph lesson shows the same kind of graph
  await kid.goto('/app/learn/lesson?id=L.g10.read-graphs');
  for (let i = 0; i < 3; i++) {
    await kid.getByRole('button', { name: 'Next', exact: true }).click();
    await kid.getByRole('button', { name: 'Next step' }).click();
  }
  await kid.getByRole('button', { name: 'Try one with me' }).click();
  await expect(kid.locator('form.answer')).toBeVisible();
  await expect(kid.locator('svg.graph').first()).toBeVisible();
  axe = await new AxeBuilder({ page: kid }).withTags(AXE_TAGS).analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);
});
