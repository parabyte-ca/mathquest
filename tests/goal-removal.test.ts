import { describe, it, expect } from 'vitest';
import { makeEnv, makeStudent, signIn, addUser } from './helpers.js';

// A goal a caregiver removes goes away from their list and the student's page. It is kept out of sight rather than erased, so a goal
// that was finished and marked done keeps its certificate; the lists say which goals are removed so the page can leave them out.

const post = (c: { agent: ReturnType<typeof import('supertest').agent>; csrf: string }, url: string, body: object = {}) => c.agent.post(url).set('x-csrf-token', c.csrf).send(body);
const del = (c: { agent: ReturnType<typeof import('supertest').agent>; csrf: string }, url: string) => c.agent.delete(url).set('x-csrf-token', c.csrf);

describe('removing a goal', () => {
  it('marks it removed in the caregiver\'s lists, and the student no longer sees it', async () => {
    const env = makeEnv();
    const s = await makeStudent(env);
    const a = (await post(s.cg, `/api/students/${s.studentId}/goals`, { title: 'Movie night', xpTarget: 500 }).expect(201)).body.id as string;
    const b = (await post(s.cg, `/api/students/${s.studentId}/goals`, { title: 'Pizza', xpTarget: 300 }).expect(201)).body.id as string;
    await del(s.cg, `/api/students/${s.studentId}/goals/${a}`).expect(200);
    const list = (await s.cg.agent.get(`/api/students/${s.studentId}/goals`).expect(200)).body.goals as { id: string; archived: boolean }[];
    expect(list.find((g) => g.id === a)!.archived).toBe(true);
    expect(list.find((g) => g.id === b)!.archived).toBe(false);
    const dash = (await s.cg.agent.get(`/api/students/${s.studentId}/dashboard`).expect(200)).body.goals as { id: string; archived: boolean }[];
    expect(dash.find((g) => g.id === a)!.archived).toBe(true);
    const mine = (await s.agent.get('/api/learn/rewards').expect(200)).body.goals as { id: string }[];
    expect(mine.map((g) => g.id)).toEqual([b]);
  });

  it('lets a finished goal that was marked done be removed too, and frees nothing it should keep', async () => {
    const env = makeEnv();
    const s = await makeStudent(env);
    const id = (await post(s.cg, `/api/students/${s.studentId}/goals`, { title: 'Stickers', xpTarget: 50 }).expect(201)).body.id as string;
    await s.agent.get('/api/learn/rewards').expect(200);
    env.db.prepare('UPDATE reward_state SET xp = 200 WHERE student_id = ?').run(s.studentId);
    env.db.prepare('UPDATE goal SET reached_at = 1 WHERE id = ?').run(id);
    await post(s.cg, `/api/students/${s.studentId}/goals/${id}/redeem`).expect(200);
    await del(s.cg, `/api/students/${s.studentId}/goals/${id}`).expect(200);
    const g = (await s.cg.agent.get(`/api/students/${s.studentId}/goals`).expect(200)).body.goals[0];
    expect(g).toMatchObject({ redeemed: true, archived: true }); // still there for its certificate
  });

  it('is for the student\'s own caregivers only', async () => {
    const env = makeEnv();
    const s = await makeStudent(env);
    const id = (await post(s.cg, `/api/students/${s.studentId}/goals`, { title: 'Movie night', xpTarget: 500 }).expect(201)).body.id as string;
    addUser(env, 'other@x.ca');
    const other = await signIn(env, 'other@x.ca');
    await del(other, `/api/students/${s.studentId}/goals/${id}`).expect(404);
    await del(s.cg, `/api/students/${s.studentId}/goals/not-a-goal`).expect(404);
  });
});
