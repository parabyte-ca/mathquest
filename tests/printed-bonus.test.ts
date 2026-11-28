import { describe, it, expect } from 'vitest';
import { makeEnv, makeStudent } from './helpers.js';
import { makeRng } from '../shared/rng.js';
import { loadCurriculum } from '../server/curriculum.js';
import { generate } from '../shared/generators/index.js';
import { buildWorksheet } from '../server/worksheet.js';
import { DEFAULT_PRINTED_BONUS_PERCENT, XP_WORKSHEET_FINISH, printedBonusXp, xpForAnswer } from '../shared/rewards.js';
import type { Answer, Given } from '../shared/items/types.js';

// Right answers on a printed worksheet earn extra points: a percentage the caregiver sets (25% unless they choose otherwise),
// taken from what the answer itself paid. Nothing extra for a miss, and none of the other bonuses are scaled.

const SHEET = { focus: ['G5.C2.3'], tier: 2 as const, count: 6, seed: 4242 };
const body = (answers: { n: number; given: unknown }[]) => ({ focus: SHEET.focus, tier: String(SHEET.tier), count: SHEET.count, seed: SHEET.seed, answers });
const right = (a: Answer): Given => (a.kind === 'number' ? { kind: 'number', text: String(a.value) } : (() => { throw new Error('not a number item'); })());
const wrong: Given = { kind: 'number', text: '987654' };

async function setup() {
  const env = makeEnv({}, makeRng(12));
  loadCurriculum(env.db);
  const s = await makeStudent(env);
  return { env, s };
}
const allRight = (env: Awaited<ReturnType<typeof setup>>['env']) => buildWorksheet(env.ctx, SHEET).map((row) => ({ n: row.n, given: right(generate(row.ref.skill, row.ref.tier, row.ref.seed).answer) }));
/** What each right answer pays by itself, in the sheet's order. */
const eachPays = (env: Awaited<ReturnType<typeof setup>>['env']) => buildWorksheet(env.ctx, SHEET).map((row) => xpForAnswer({ correct: true, tier: generate(row.ref.skill, row.ref.tier, row.ref.seed).tier, hints: 0, kind: 'practice' }));
const sum = (parts: { xp: number }[][]) => parts.flat().reduce((a, p) => a + p.xp, 0);
const mark = (s: Awaited<ReturnType<typeof setup>>['s'], answers: { n: number; given: unknown }[]) => s.cg.agent.post(`/api/students/${s.studentId}/worksheet/mark`).set('x-csrf-token', s.cg.csrf).send(body(answers));
const setBonus = (s: Awaited<ReturnType<typeof setup>>['s'], printedBonusPercent: number) => s.cg.agent.put('/api/me/defaults').set('x-csrf-token', s.cg.csrf).send({ printedBonusPercent });

describe('the extra points', () => {
  it('is a share of a right answer\'s own points, rounded, never of a miss or the other bonuses', () => {
    const right10 = xpForAnswer({ correct: true, tier: 1, hints: 0, kind: 'practice' }); // 10
    expect(printedBonusXp(right10, 25)).toBe(3); // 2.5 rounds up
    expect(printedBonusXp(right10, 50)).toBe(5);
    expect(printedBonusXp(right10, 0)).toBe(0);
    expect(printedBonusXp(right10, 500)).toBe(10); // capped at 100%
    expect(printedBonusXp(right10, -5)).toBe(0);
    expect(printedBonusXp(xpForAnswer({ correct: false, tier: 3, hints: 0, kind: 'practice' }), 100)).toBe(0); // a miss earns nothing extra
    expect(printedBonusXp([{ kind: 'skill', xp: 40 }, { kind: 'daily-goal', xp: 25 }], 100)).toBe(0);
    expect(DEFAULT_PRINTED_BONUS_PERCENT).toBe(25);
  });
});

describe('marking a printed worksheet', () => {
  it('adds 25% to each right answer unless the caregiver chose another percentage', async () => {
    const { env, s } = await setup();
    const sheet = await s.cg.agent.get(`/api/students/${s.studentId}/worksheet?focus=G5.C2.3&tier=2&count=6&seed=4242`).expect(200);
    expect(sheet.body.printedBonusPercent).toBe(25);
    const paid = eachPays(env);
    const extra = paid.reduce((a, parts) => a + printedBonusXp(parts, 25), 0);
    const res = await mark(s, allRight(env)).expect(200);
    expect(res.body.printedBonusPercent).toBe(25);
    expect(res.body.printedBonus).toBe(extra);
    expect(extra).toBeGreaterThan(0);
    // every answer's own points, the extra, and the finishing bonus; skill and expectation bonuses may add to it
    expect(res.body.xp).toBeGreaterThanOrEqual(sum(paid) + extra + XP_WORKSHEET_FINISH);
    const events = env.db.prepare("SELECT kind, SUM(xp) AS xp FROM reward_event WHERE student_id = ? AND kind IN ('printed','worksheet') GROUP BY kind").all(s.studentId) as { kind: string; xp: number }[];
    expect(events.find((e) => e.kind === 'printed')!.xp).toBe(extra);
    expect(events.find((e) => e.kind === 'worksheet')!.xp).toBe(XP_WORKSHEET_FINISH); // the finishing bonus is not scaled
  });

  it('uses the percentage the caregiver sets, and says what it is on the sheet', async () => {
    const { env, s } = await setup();
    await setBonus(s, 60).expect(200);
    const sheet = await s.cg.agent.get(`/api/students/${s.studentId}/worksheet?focus=G5.C2.3&tier=2&count=6&seed=4242`).expect(200);
    expect(sheet.body.printedBonusPercent).toBe(60);
    const extra = eachPays(env).reduce((a, parts) => a + printedBonusXp(parts, 60), 0);
    const res = await mark(s, allRight(env)).expect(200);
    expect(res.body).toMatchObject({ printedBonusPercent: 60, printedBonus: extra });
  });

  it('adds nothing at 0%', async () => {
    const { env, s } = await setup();
    await setBonus(s, 0).expect(200);
    const res = await mark(s, allRight(env)).expect(200);
    expect(res.body).toMatchObject({ printedBonus: 0, printedBonusPercent: 0 });
    expect((env.db.prepare("SELECT COUNT(*) AS n FROM reward_event WHERE student_id = ? AND kind = 'printed'").get(s.studentId) as { n: number }).n).toBe(0);
  });

  it('adds nothing for a wrong answer', async () => {
    const { env, s } = await setup();
    const res = await mark(s, buildWorksheet(env.ctx, SHEET).map((row) => ({ n: row.n, given: wrong }))).expect(200);
    expect(res.body).toMatchObject({ correct: 0, printedBonus: 0 });
  });

  it('is not given for the same questions answered in the app', async () => {
    const { env, s } = await setup();
    await s.agent.get('/api/learn/rewards').expect(200);
    const start = await s.agent.post('/api/learn/session').set('x-csrf-token', s.csrf).send({ grade: 5, focus: 'G5.C2.3' }).expect(200);
    const item = start.body.step.item as { id: string };
    const stored = env.db.prepare('SELECT item_json FROM pending_item WHERE id = ?').get(item.id) as { item_json: string };
    const q = JSON.parse(stored.item_json) as { answer: Answer };
    const answered = await s.agent.post('/api/learn/answer').set('x-csrf-token', s.csrf).send({ itemId: item.id, given: right(q.answer), ms: 5000 }).expect(200);
    expect(answered.body.reward.parts.map((p: { kind: string }) => p.kind)).not.toContain('printed');
    expect((env.db.prepare("SELECT COUNT(*) AS n FROM reward_event WHERE kind = 'printed'").get() as { n: number }).n).toBe(0);
  });
});

describe('who can set it', () => {
  it('is the caregiver, from 0 to 100 in whole percents, and it is remembered', async () => {
    const { s } = await setup();
    await setBonus(s, 40).expect(200);
    expect((await s.cg.agent.get('/api/me').expect(200)).body.user.defaults.printedBonusPercent).toBe(40);
    for (const bad of [-1, 101, 12.5, 'lots' as unknown as number]) await setBonus(s, bad).expect(400);
    expect((await s.cg.agent.get('/api/me').expect(200)).body.user.defaults.printedBonusPercent).toBe(40);
  });

  it('is never the student: they cannot change their own bonus', async () => {
    const { s } = await setup();
    await s.agent.patch('/api/learn/settings').set('x-csrf-token', s.csrf).send({ printedBonusPercent: 100 }).expect(400);
    const row = await s.agent.get('/api/learn/options').expect(200);
    expect(JSON.stringify(row.body)).not.toMatch(/printedBonus/);
  });
});
