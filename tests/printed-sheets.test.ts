import { describe, it, expect } from 'vitest';
import { makeEnv, makeStudent, signIn, addUser } from './helpers.js';
import { makeRng } from '../shared/rng.js';
import { loadCurriculum } from '../server/curriculum.js';
import { readCode, showCode } from '../server/worksheet.js';
import { generate } from '../shared/generators/index.js';
import { buildWorksheet } from '../server/worksheet.js';
import type { Answer, Given } from '../shared/items/types.js';

// A printed worksheet carries a short code (and a QR code for it). The code leads a student's own caregivers back to that sheet to mark it.

async function setup() {
  const env = makeEnv({}, makeRng(12));
  loadCurriculum(env.db);
  const s = await makeStudent(env);
  return { env, s };
}
const SHEET = 'focus=G5.C2.3&tier=2&count=6&seed=4242';
const sheet = (s: Awaited<ReturnType<typeof setup>>['s'], q = SHEET) => s.cg.agent.get(`/api/students/${s.studentId}/worksheet?${q}`).expect(200);
const right = (a: Answer): Given => (a.kind === 'number' ? { kind: 'number', text: String(a.value) } : (() => { throw new Error('not a number item'); })());

describe('the code on a sheet', () => {
  it('is eight letters and digits shown as two groups of four, never the look-alikes I, O, 0 or 1', async () => {
    const { s } = await setup();
    const code = (await sheet(s)).body.code as string;
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
    expect(showCode(readCode(code)!)).toBe(code);
  });

  it('is the same every time the same sheet is opened, and different for another sheet', async () => {
    const { s } = await setup();
    const a = (await sheet(s)).body.code;
    expect((await sheet(s)).body.code).toBe(a);
    expect((await sheet(s, 'focus=G5.C2.3&tier=2&count=6&seed=4243')).body.code).not.toBe(a);
  });

  it('is read from what a person types: any case, with or without the dash and spaces, and nothing else', () => {
    expect(readCode('k7qm-4tx9')).toBe('K7QM4TX9');
    expect(readCode(' K7QM 4TX9 ')).toBe('K7QM4TX9');
    for (const bad of ['', 'K7QM', 'K7QM-4TX', 'K7QM-4TX99', 'K7QM-4TXO', 'K7QM-4TX0', 'K7QM-4TXI', 'K7QM-4TX1', 'K7QM-4T!9']) expect(readCode(bad), bad).toBeNull();
  });
});

describe('scanning a code', () => {
  it('leads the student\'s caregiver to the sheet: student, topics, difficulty, length and seed', async () => {
    const { s } = await setup();
    const code = (await sheet(s)).body.code as string;
    const res = await s.cg.agent.get(`/api/worksheets/${code}`).expect(200);
    expect(res.body).toMatchObject({ studentId: s.studentId, focus: ['G5.C2.3'], tier: '2', count: 6, seed: 4242, marked: null });
    // and the same sheet opens from those details
    const again = await s.cg.agent.get(`/api/students/${s.studentId}/worksheet?focus=${res.body.focus.join(',')}&tier=${res.body.tier}&count=${res.body.count}&seed=${res.body.seed}`).expect(200);
    expect(again.body.code).toBe(code);
  });

  it('works typed in lower case without the dash', async () => {
    const { s } = await setup();
    const code = (await sheet(s)).body.code as string;
    await s.cg.agent.get(`/api/worksheets/${code.toLowerCase().replace('-', '')}`).expect(200);
  });

  it('says "not found" the same way for a wrong code, another family\'s sheet, the admin and a signed-out visitor', async () => {
    const { env, s } = await setup();
    const code = (await sheet(s)).body.code as string;
    await s.cg.agent.get('/api/worksheets/ABCD-EFGH').expect(404);
    await s.cg.agent.get('/api/worksheets/nonsense').expect(404);
    addUser(env, 'other@x.ca');
    addUser(env, 'admin@x.ca', 'admin');
    const other = await signIn(env, 'other@x.ca');
    const admin = await signIn(env, 'admin@x.ca');
    await other.agent.get(`/api/worksheets/${code}`).expect(404);
    await admin.agent.get(`/api/worksheets/${code}`).expect(404);
    await s.agent.get(`/api/worksheets/${code}`).expect(401); // a student is not a caregiver
    const { default: request } = await import('supertest');
    await request(env.app).get(`/api/worksheets/${code}`).expect(401);
  });

  it('shows the score when the sheet was already marked', async () => {
    const { env, s } = await setup();
    const code = (await sheet(s)).body.code as string;
    const items = buildWorksheet(env.ctx, { focus: ['G5.C2.3'], tier: 2, count: 6, seed: 4242 });
    const answers = items.map((row) => ({ n: row.n, given: right(generate(row.ref.skill, row.ref.tier, row.ref.seed).answer) }));
    await s.cg.agent.post(`/api/students/${s.studentId}/worksheet/mark`).set('x-csrf-token', s.cg.csrf).send({ focus: ['G5.C2.3'], tier: '2', count: 6, seed: 4242, answers }).expect(200);
    const res = await s.cg.agent.get(`/api/worksheets/${code}`).expect(200);
    expect(res.body.marked).toEqual({ answered: 6, correct: 6, total: 6 });
  });

  it('limits how fast codes can be tried', async () => {
    const { s } = await setup();
    for (let i = 0; i < 30; i++) await s.cg.agent.get('/api/worksheets/ABCD-EFGH').expect(404);
    await s.cg.agent.get('/api/worksheets/ABCD-EFGH').expect(429);
  });
});

describe('printed sheets waiting to be marked', () => {
  it('lists a sheet only once it has been printed, and until it is marked or put away', async () => {
    const { env, s } = await setup();
    const code = (await sheet(s)).body.code as string;
    const list = async () => (await s.cg.agent.get(`/api/students/${s.studentId}/worksheets`).expect(200)).body.sheets as { code: string; count: number; focus: string[] }[];
    expect(await list()).toEqual([]); // opened, not printed
    await s.cg.agent.post(`/api/students/${s.studentId}/worksheet/printed`).set('x-csrf-token', s.cg.csrf).send({ code }).expect(200);
    await s.cg.agent.post(`/api/students/${s.studentId}/worksheet/printed`).set('x-csrf-token', s.cg.csrf).send({ code }).expect(200); // printing twice changes nothing
    expect(await list()).toEqual([{ code, focus: ['G5.C2.3'], tier: '2', count: 6, seed: 4242, printedAt: env.clock.t }]);
    const items = buildWorksheet(env.ctx, { focus: ['G5.C2.3'], tier: 2, count: 6, seed: 4242 });
    await s.cg.agent.post(`/api/students/${s.studentId}/worksheet/mark`).set('x-csrf-token', s.cg.csrf).send({ focus: ['G5.C2.3'], tier: '2', count: 6, seed: 4242, answers: [{ n: 1, given: right(generate(items[0]!.ref.skill, items[0]!.ref.tier, items[0]!.ref.seed).answer) }] }).expect(200);
    expect(await list()).toEqual([]); // marked
  });

  it('lets a sheet be put away, and drops sheets printed more than 60 days ago', async () => {
    const { env, s } = await setup();
    const a = (await sheet(s)).body.code as string;
    const b = (await sheet(s, 'focus=G5.C2.3&tier=2&count=6&seed=4243')).body.code as string;
    for (const c of [a, b]) await s.cg.agent.post(`/api/students/${s.studentId}/worksheet/printed`).set('x-csrf-token', s.cg.csrf).send({ code: c }).expect(200);
    await s.cg.agent.delete(`/api/students/${s.studentId}/worksheets/${a}`).set('x-csrf-token', s.cg.csrf).expect(200);
    const mid = (await s.cg.agent.get(`/api/students/${s.studentId}/worksheets`).expect(200)).body.sheets as { code: string }[];
    expect(mid.map((x) => x.code)).toEqual([b]);
    env.clock.t += 61 * 86_400_000;
    env.db.prepare('UPDATE sessions SET expires_at = ?').run(env.clock.t + 86_400_000); // the jump in time must not sign the caregiver out
    expect((await s.cg.agent.get(`/api/students/${s.studentId}/worksheets`).expect(200)).body.sheets).toEqual([]);
    await s.cg.agent.get(`/api/worksheets/${a}`).expect(200); // the code still works for a sheet that was put away
  });

  it('is for the student\'s own caregivers only, and goes when the student does', async () => {
    const { env, s } = await setup();
    const code = (await sheet(s)).body.code as string;
    addUser(env, 'other@x.ca');
    const other = await signIn(env, 'other@x.ca');
    await other.agent.get(`/api/students/${s.studentId}/worksheets`).expect(404);
    await other.agent.delete(`/api/students/${s.studentId}/worksheets/${code}`).set('x-csrf-token', other.csrf).expect(404);
    await other.agent.post(`/api/students/${s.studentId}/worksheet/printed`).set('x-csrf-token', other.csrf).send({ code }).expect(404);
    await s.cg.agent.post(`/api/students/${s.studentId}/worksheet/printed`).set('x-csrf-token', s.cg.csrf).send({ code: 'ABCD-EFGH' }).expect(404);
    await s.cg.agent.post(`/api/students/${s.studentId}/worksheet/printed`).set('x-csrf-token', s.cg.csrf).send({ code: 'bad' }).expect(400);
    env.db.prepare('DELETE FROM students WHERE id = ?').run(s.studentId);
    expect((env.db.prepare('SELECT COUNT(*) AS n FROM worksheet_sheet').get() as { n: number }).n).toBe(0);
  });
});
