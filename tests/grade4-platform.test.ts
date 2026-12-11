import { describe, it, expect } from 'vitest';
import { addUser, makeEnv, makeStudent, signIn } from './helpers.js';
import { startingSettings } from '../shared/youngLearner.js';
import { loadCurriculum } from '../server/curriculum.js';

describe('Grades 3 and 4: student accounts and young-learner supports', () => {
  it('accepts Grades 1 to 12 and nothing outside them', async () => {
    const env = makeEnv();
    addUser(env, 'g@example.com');
    const cg = await signIn(env, 'g@example.com');
    const make = (grade: number, username: string) => cg.agent.post('/api/students').set('x-csrf-token', cg.csrf).send({ displayName: 'Kid', username, pin: '1234', grade });
    await make(3, 'kid_three').expect(201);
    await make(4, 'kid_four').expect(201);
    await make(2, 'kid_two').expect(201);
    await make(1, 'kid_one').expect(201);
    await make(0, 'kid_zero').expect(400);
    await make(13, 'kid_13').expect(400);
  });

  it('starts Grade 3 and 4 students with read-aloud and reading help on, and older students without', async () => {
    expect(startingSettings(3)).toEqual({ voice: true, autoRead: true, readingHelp: true });
    expect(startingSettings(4)).toEqual({ voice: true, autoRead: true, readingHelp: true });
    expect(startingSettings(5)).toEqual({});
    expect(startingSettings(1)).toEqual({ voice: true, autoRead: true, readingHelp: true, preReader: true });
    expect(startingSettings(2)).toEqual({ voice: true, autoRead: true, readingHelp: true, preReader: true });
    const env = makeEnv();
    const four = await makeStudent(env, { grade: 4 });
    expect((await four.agent.get('/api/me')).body.student.settings).toMatchObject({ voice: true, autoRead: true, readingHelp: true });
    const five = await makeStudent(env, { grade: 5 });
    expect((await five.agent.get('/api/me')).body.student.settings).not.toHaveProperty('readingHelp');
  });

  it('lets a caregiver switch reading help off and on, and a student switch read-aloud but not reading help', async () => {
    const env = makeEnv();
    const s = await makeStudent(env, { grade: 4 });
    const { cg, studentId } = s;
    await cg.agent.patch(`/api/students/${studentId}`).set('x-csrf-token', cg.csrf).send({ settings: { readingHelp: false } }).expect(200);
    expect((await s.agent.get('/api/me')).body.student.settings).toMatchObject({ readingHelp: false, voice: true });
    await cg.agent.patch(`/api/students/${studentId}`).set('x-csrf-token', cg.csrf).send({ settings: { readingHelp: true } }).expect(200);
    expect((await s.agent.get('/api/me')).body.student.settings).toMatchObject({ readingHelp: true });
    await s.agent.patch('/api/learn/settings').set('x-csrf-token', s.csrf).send({ autoRead: false }).expect(200);
    await s.agent.patch('/api/learn/settings').set('x-csrf-token', s.csrf).send({ readingHelp: false }).expect(400);
  });

  it('offers Grade 4 Number, and practises it', async () => {
    const env = makeEnv();
    loadCurriculum(env.db);
    const s = await makeStudent(env, { grade: 4 });
    const opts = (await s.agent.get('/api/learn/options')).body;
    const g4 = opts.grades.find((g: { grade: number }) => g.grade === 4);
    expect(opts.defaultGrade).toBe(4);
    expect(opts.grades.some((g: { grade: number }) => g.grade === 3)).toBe(true);
    const strands = Object.fromEntries(g4.groups[0].strands.map((x: { strand: string; available: boolean }) => [x.strand, x.available]));
    expect(strands.B).toBe(true);
    const res = await s.agent.post('/api/learn/session').set('x-csrf-token', s.csrf).send({ grade: 4, strands: ['B'] }).expect(200);
    expect(res.body.step.item.skill).toMatch(/^MS\.G4\./);
  });
});

describe('the move to Grades 3 and 4 keeps the students and everything tied to them', () => {
  it('rebuilds the students table without losing rows, links or progress', async () => {
    const { default: Database } = await import('better-sqlite3');
    const { migrate } = await import('../server/db.js');
    const db = new Database(':memory:');
    db.pragma('foreign_keys = ON');
    migrate(db, 19);
    db.prepare("INSERT INTO users (id, email, role, status, created_at) VALUES ('u1','a@x.ca','caregiver','active','2026-01-01')").run();
    db.prepare("INSERT INTO students (id, username, display_name, pin_hash, grade, settings_json, created_by, created_at) VALUES ('s1','kid_a','Ana','h',7,'{\"voice\":true}','u1','2026-01-01')").run();
    db.prepare("INSERT INTO student_caregivers (student_id, caregiver_id, role, added_by, added_at) VALUES ('s1','u1','owner','u1','2026-01-01')").run();
    expect(() => db.prepare("INSERT INTO students (id, username, display_name, pin_hash, grade, created_by, created_at) VALUES ('s0','k0','K','h',4,'u1','2026-01-01')").run()).toThrow(); // Grade 4 not allowed yet
    migrate(db);
    expect(db.prepare("SELECT username, grade, settings_json FROM students WHERE id = 's1'").get()).toEqual({ username: 'kid_a', grade: 7, settings_json: '{"voice":true}' });
    expect(db.prepare("SELECT count(*) AS n FROM student_caregivers WHERE student_id = 's1'").get()).toEqual({ n: 1 });
    db.prepare("INSERT INTO students (id, username, display_name, pin_hash, grade, created_by, created_at) VALUES ('s3','k3','K','h',3,'u1','2026-01-01')").run();
    db.prepare("INSERT INTO students (id, username, display_name, pin_hash, grade, created_by, created_at) VALUES ('s4','k4','K','h',4,'u1','2026-01-01')").run();
    expect(() => db.prepare("INSERT INTO students (id, username, display_name, pin_hash, grade, created_by, created_at) VALUES ('s2','k2','K','h',2,'u1','2026-01-01')").run()).not.toThrow(); // Grades 1 and 2 since 3.51.0
    expect(() => db.prepare("INSERT INTO students (id, username, display_name, pin_hash, grade, created_by, created_at) VALUES ('s5','k5','K','h',0,'u1','2026-01-01')").run()).toThrow();
    expect(db.pragma('foreign_key_check')).toEqual([]);
  });
});
