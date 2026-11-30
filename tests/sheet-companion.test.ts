import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { makeEnv, makeStudent } from './helpers.js';
import { makeRng } from '../shared/rng.js';
import { loadCurriculum } from '../server/curriculum.js';
import { buildWorksheet } from '../server/worksheet.js';
import { generate } from '../shared/generators/index.js';

// A student working from a printed sheet can open it by its code and ask the app for hints by question number. The questions stay on the paper.

const Q = 'focus=G5.C2.3&tier=2&count=6&seed=4242';
const input = { focus: ['G5.C2.3'], tier: 2, count: 6, seed: 4242 };

async function setup() {
  const env = makeEnv({}, makeRng(12));
  loadCurriculum(env.db);
  const s = await makeStudent(env);
  const code = (await s.cg.agent.get(`/api/students/${s.studentId}/worksheet?${Q}`).expect(200)).body.code as string;
  return { env, s, code };
}
type S = Awaited<ReturnType<typeof setup>>['s'];
const open = (s: S, code: string) => s.agent.post('/api/learn/sheets/open').set('x-csrf-token', s.csrf).send({ code });
const help = (s: S, code: string, n: number) => s.agent.post(`/api/learn/sheets/${code}/help`).set('x-csrf-token', s.csrf).send({ n });

describe('opening a sheet as the student', () => {
  it('works with the code as printed, typed in lower case, or without the dash, and says how many questions', async () => {
    const { s, code } = await setup();
    for (const typed of [code, code.toLowerCase(), code.replace('-', ''), ` ${code} `]) {
      const r = await open(s, typed).expect(200);
      expect(r.body).toMatchObject({ code, count: 6, marked: null });
    }
  });

  it('says "not found" the same way for a wrong code and for another family\'s sheet', async () => {
    const { env, s, code } = await setup();
    const other = await makeStudent(env);
    await open(other, code).expect(404);
    await open(s, 'ABCD-EFGH').expect(404);
    await open(s, 'nonsense').expect(404);
    await open(s, '').expect(404);
    await help(other, code, 1).expect(404);
  });

  it('is for signed-in students only: a caregiver or a visitor cannot use it', async () => {
    const { env, s, code } = await setup();
    await request(env.app).post('/api/learn/sheets/open').send({ code }).expect(401);
    await s.cg.agent.post('/api/learn/sheets/open').set('x-csrf-token', s.cg.csrf).send({ code }).expect(401);
    await s.cg.agent.get('/api/learn/sheets').expect(401);
    await request(env.app).get('/api/learn/sheets').expect(401);
  });

  it('lists the student\'s printed sheets that are waiting, and not ones that were never printed, put away or marked', async () => {
    const { s, code } = await setup();
    expect((await s.agent.get('/api/learn/sheets').expect(200)).body.sheets).toEqual([]); // opened, not printed
    await s.cg.agent.post(`/api/students/${s.studentId}/worksheet/printed`).set('x-csrf-token', s.cg.csrf).send({ code }).expect(200);
    const list = (await s.agent.get('/api/learn/sheets').expect(200)).body.sheets as { code: string; count: number }[];
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ code, count: 6 });
    await s.cg.agent.delete(`/api/students/${s.studentId}/worksheets/${code}`).set('x-csrf-token', s.cg.csrf).expect(200);
    expect((await s.agent.get('/api/learn/sheets').expect(200)).body.sheets).toEqual([]);
  });
});

describe('hints for one question', () => {
  it('give a nudge, then a worked step, then the worked example, and then stay at the last', async () => {
    const { s, code } = await setup();
    const first = await help(s, code, 2).expect(200);
    expect(first.body.level).toBe(1);
    expect((await help(s, code, 2).expect(200)).body.level).toBe(2);
    expect((await help(s, code, 2).expect(200)).body.level).toBe(3);
    expect((await help(s, code, 2).expect(200)).body.level).toBe(3);
    // another question starts again at the nudge
    expect((await help(s, code, 3).expect(200)).body.level).toBe(1);
    expect(first.body.text).toEqual(expect.objectContaining({ en: expect.any(String), fr: expect.any(String) }));
  });

  it('never send the question or the answer, only the hint', async () => {
    const { s, code } = await setup();
    const r = await help(s, code, 1).expect(200);
    expect(Object.keys(r.body).sort()).toEqual(['lessonId', 'level', 'text']);
    const open1 = await open(s, code).expect(200);
    expect(JSON.stringify(open1.body)).not.toMatch(/answer|prompt/);
  });

  it('refuse a question number that is not on the sheet, or not a whole number', async () => {
    const { s, code } = await setup();
    await help(s, code, 7).expect(404);
    await help(s, code, 0).expect(404);
    await help(s, code, 101).expect(404);
    await s.agent.post(`/api/learn/sheets/${code}/help`).set('x-csrf-token', s.csrf).send({ n: 1.5 }).expect(404);
    await s.agent.post(`/api/learn/sheets/${code}/help`).set('x-csrf-token', s.csrf).send({ n: 'one' }).expect(404);
    await s.agent.post(`/api/learn/sheets/${code}/help`).send({ n: 1 }).expect(403); // CSRF
  });

  it('are rate limited', async () => {
    const { s, code } = await setup();
    let last = 200;
    for (let i = 0; i < 125; i++) last = (await help(s, code, 1)).status;
    expect(last).toBe(429);
  });
});

describe('hints and marking', () => {
  const answersFor = (env: ReturnType<typeof makeEnv>) => {
    const items = buildWorksheet(env.ctx as never, input as never);
    return items.map((it) => {
      const a = generate(it.ref.skill, it.ref.tier, it.ref.seed).answer;
      if (a.kind !== 'number') throw new Error('number items only');
      return { n: it.n, given: { kind: 'number', text: String(a.value) } };
    });
  };
  const mark = (s: S, answers: unknown) => s.cg.agent.post(`/api/students/${s.studentId}/worksheet/mark`).set('x-csrf-token', s.cg.csrf).send({ focus: input.focus, tier: '2', count: 6, seed: 4242, answers });

  it('lower the points of the answers that used them, the same way as in practice', async () => {
    const { env, s, code } = await setup();
    const twin = await makeStudent(env);
    await twin.cg.agent.get(`/api/students/${twin.studentId}/worksheet?${Q}`).expect(200);
    const answers = answersFor(env);
    await help(s, code, 1).expect(200);
    await help(s, code, 1).expect(200);
    await help(s, code, 2).expect(200);
    const withHelp = (await mark(s, answers).expect(200)).body;
    const without = (await mark(twin, answers).expect(200)).body;
    const xp = (b: typeof withHelp, n: number): number => b.results.find((r: { n: number }) => r.n === n).xp;
    expect(xp(withHelp, 1)).toBeLessThan(xp(without, 1));
    expect(xp(withHelp, 2)).toBeLessThan(xp(without, 2));
    expect(withHelp.correct).toBe(without.correct); // help never changes what is right
  });

  it('is forgotten once the sheet is marked, and no more hints are given for a marked sheet', async () => {
    const { env, s, code } = await setup();
    await help(s, code, 1).expect(200);
    expect(env.db.prepare('SELECT COUNT(*) AS n FROM worksheet_help WHERE student_id = ?').get(s.studentId)).toEqual({ n: 1 });
    await mark(s, answersFor(env)).expect(200);
    expect(env.db.prepare('SELECT COUNT(*) AS n FROM worksheet_help WHERE student_id = ?').get(s.studentId)).toEqual({ n: 0 });
    await help(s, code, 1).expect(409);
    const again = await open(s, code).expect(200);
    expect(again.body.marked).toMatchObject({ total: 6 });
  });

  it('is removed with the student', async () => {
    const { env, s, code } = await setup();
    await help(s, code, 1).expect(200);
    await s.cg.agent.delete(`/api/students/${s.studentId}`).set('x-csrf-token', s.cg.csrf).expect(200);
    expect(env.db.prepare('SELECT COUNT(*) AS n FROM worksheet_help').get()).toEqual({ n: 0 });
  });

  it('keeps only counts: no answers or drawings', async () => {
    const { env, s, code } = await setup();
    await help(s, code, 1).expect(200);
    const cols = (env.db.prepare("PRAGMA table_info('worksheet_help')").all() as { name: string }[]).map((c) => c.name).sort();
    expect(cols).toEqual(['hints', 'n', 'sheet', 'student_id']);
  });
});
