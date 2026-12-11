import { Router, type Request } from 'express';
import { z } from 'zod';
import type { Ctx, UserRow } from '../context.js';
import { param, requireUser } from '../context.js';
import { audit } from '../audit.js';
import { access } from './students.js';
import { listMessages, markMessageRead, sendMessage, setGoalNote, archiveFamilyGoal, archiveGoal, createFamilyGoal, createGoal, listFamilyGoals, listGoals, localDay, redeemFamilyGoal, redeemGoal, RewardError, summary } from '../rewards/service.js';
import { dashboard } from '../rewards/dashboard.js';
import { effectiveSettings } from '../rewards/service.js';
import { buildWorksheet, markedSheet, markWorksheet, MAX_TOPICS, printedSheets, readCode, sheetCode, showCode, WorksheetError } from '../worksheet.js';
import { AiError, photoAvailable } from '../ai/anthropic.js';
import { readSheetPhoto, validImage } from '../ai/photo.js';

const me = (req: Request): UserRow => (req.auth as { kind: 'user'; user: UserRow }).user;
const tx = (en: string, fr: string): { en: string; fr: string } => ({ en, fr });

/** Caregiver-facing: the progress dashboard and real-world goals for a student. */
export function rewardRoutes(ctx: Ctx): Router {
  const r = Router();
  r.use('/students', requireUser());

  r.get('/students/:id/dashboard', (req, res) => {
    const a = access(ctx, me(req), req.params.id!);
    if (!a) return void res.status(404).json({ error: 'not_found' });
    // Opening a student's progress is recorded (at most once every 30 minutes per person) so their other caregivers can see it.
    const viewer = me(req);
    const last = ctx.db.prepare("SELECT MAX(at) AS at FROM audit_log WHERE action = 'student.view' AND actor_id = ? AND student_id = ?").get(viewer.id, a.student.id) as { at: string | null };
    if (viewer.role === 'caregiver' && (!last.at || Date.parse(last.at) < Date.now() - 30 * 60_000)) audit(ctx.db, { kind: 'caregiver', id: viewer.id }, 'student.view', a.student.id);
    res.json(dashboard(ctx, a.student));
  });

  // Expectations with practice content (grade-level ones, then each Grade 10 to 12 course), for the grades this student may use: the worksheet builder's choices.
  r.get('/students/:id/worksheet/options', (req, res) => {
    const a = access(ctx, me(req), req.params.id!);
    if (!a) return void res.status(404).json({ error: 'not_found' });
    const grades = (JSON.parse(a.student.allowed_json) as { grades?: number[] }).grades ?? [];
    const rows = ctx.db
      .prepare(
        `SELECT DISTINCT ce.code, ce.grade, ce.course, ce.strand, ce.strand_name AS strandName, ce.text FROM curriculum_expectation ce JOIN microskill m ON m.expectation = ce.code
          ORDER BY ce.grade, ce.course IS NOT NULL, ce.course, ce.code`,
      )
      .all() as { code: string; grade: number; course: string | null; strand: string; strandName: string; text: string }[];
    res.json({ studentGrade: a.student.grade, expectations: rows.filter((r) => (grades.length ? grades.includes(r.grade) : true)) });
  });

  // Printable worksheet with its answer key. Caregivers only: it carries the answers.
  r.get('/students/:id/worksheet', (req, res) => {
    const a = access(ctx, me(req), req.params.id!);
    if (!a) return void res.status(404).json({ error: 'not_found' });
    const q = z
      .object({
        focus: z.string().max(120).transform((v) => v.split(',').map((x) => x.trim()).filter(Boolean))
          .pipe(z.array(z.string().regex(/^[A-Z0-9]{2,6}\.[A-F][0-9.]{0,8}$/)).min(1).max(MAX_TOPICS)),
        tier: z.enum(['1', '2', '3', 'mixed']).default('mixed'),
        count: z.coerce.number().int().min(4).max(30).default(12),
        seed: z.coerce.number().int().min(1).max(2_000_000_000).optional(),
      })
      .safeParse(req.query);
    if (!q.success) return void res.status(400).json({ error: 'invalid_request' });
    const seed = q.data.seed ?? Math.floor(ctx.now() % 1_000_000_000) + 1;
    const items = buildWorksheet(ctx, { focus: q.data.focus, tier: q.data.tier === 'mixed' ? 'mixed' : Number(q.data.tier), count: q.data.count, seed });
    if (items.length === 0) return void res.status(404).json({ error: 'no_content' });
    const topics = q.data.focus.map((code) => ({ code, text: (ctx.db.prepare('SELECT text FROM curriculum_expectation WHERE code = ?').get(code) as { text: string } | undefined)?.text ?? '' }));
    audit(ctx.db, { kind: 'caregiver', id: me(req).id }, 'worksheet.create', a.student.id, { focus: q.data.focus.join(','), count: items.length });
    const marked = markedSheet(ctx, a.student.id, { focus: q.data.focus, tier: q.data.tier === 'mixed' ? 'mixed' : Number(q.data.tier), count: q.data.count, seed });
    res.json({
      student: { displayName: a.student.display_name, grade: a.student.grade, language: a.student.language }, focus: q.data.focus.join(', '), topic: topics.map((x) => x.text).filter(Boolean).join(' · '), topics, tier: q.data.tier, seed, count: q.data.count,
      marked: marked ? { answered: marked.answered, correct: marked.correct, total: marked.total, xp: marked.xp } : null,
      photo: photoAvailable(ctx),
      code: showCode(sheetCode(ctx, a.student.id, me(req).id, { focus: q.data.focus, tier: q.data.tier === 'mixed' ? 'mixed' : Number(q.data.tier), count: q.data.count, seed })),
      printedBonusPercent: effectiveSettings(ctx, a.student).printedBonusPercent,
      items: items.map(({ ref: _ref, ...it }) => it),
    });
  });

  // The sheet has gone to the printer: from now on it is on the list of printed sheets waiting to be marked.
  r.post('/students/:id/worksheet/printed', (req, res) => {
    const a = access(ctx, me(req), req.params.id!);
    if (!a) return void res.status(404).json({ error: 'not_found' });
    const body = z.object({ code: z.string().max(20) }).safeParse(req.body);
    const code = body.success ? readCode(body.data.code) : null;
    if (!code) return void res.status(400).json({ error: 'invalid_request' });
    const r2 = ctx.db.prepare('UPDATE worksheet_sheet SET printed_at = COALESCE(printed_at, ?) WHERE code = ? AND student_id = ?').run(ctx.now(), code, a.student.id);
    if (r2.changes !== 1) return void res.status(404).json({ error: 'not_found' });
    res.json({ ok: true });
  });

  // Printed sheets that are still waiting to be marked.
  r.get('/students/:id/worksheets', (req, res) => {
    const a = access(ctx, me(req), req.params.id!);
    if (!a) return void res.status(404).json({ error: 'not_found' });
    res.json({ sheets: printedSheets(ctx, a.student.id).map((s) => ({ code: showCode(s.code), focus: s.focus.split(','), tier: s.tier, count: s.count, seed: s.seed, printedAt: s.printed_at })) });
  });
  r.delete('/students/:id/worksheets/:code', (req, res) => {
    const a = access(ctx, me(req), req.params.id!);
    if (!a) return void res.status(404).json({ error: 'not_found' });
    const code = readCode(req.params.code ?? '');
    const r2 = code ? ctx.db.prepare('UPDATE worksheet_sheet SET dismissed_at = COALESCE(dismissed_at, ?) WHERE code = ? AND student_id = ?').run(ctx.now(), code, a.student.id) : { changes: 0 };
    if (r2.changes !== 1) return void res.status(404).json({ error: 'not_found' });
    res.json({ ok: true });
  });

  // Read the answers from a photo of the sheet. The reader only copies what was written; nothing is marked here, and the photo is not kept.
  r.post('/students/:id/worksheet/photo', async (req, res) => {
    const a = access(ctx, me(req), req.params.id!);
    if (!a) return void res.status(404).json({ error: 'not_found' });
    const body = z
      .object({
        focus: z.array(z.string().regex(/^[A-Z0-9]{2,6}\.[A-F][0-9.]{0,8}$/)).min(1).max(MAX_TOPICS),
        tier: z.enum(['1', '2', '3', 'mixed']),
        count: z.number().int().min(4).max(30),
        seed: z.number().int().min(1).max(2_000_000_000),
        mediaType: z.string().max(20),
        image: z.string().max(6_000_000),
      })
      .safeParse(req.body);
    if (!body.success || !validImage(body.data.mediaType, body.data.image)) return void res.status(400).json({ error: 'invalid_request' });
    if (!photoAvailable(ctx)) return void res.status(409).json({ error: 'photo_off' });
    const input = { focus: body.data.focus, tier: body.data.tier === 'mixed' ? ('mixed' as const) : Number(body.data.tier), count: body.data.count, seed: body.data.seed };
    if (markedSheet(ctx, a.student.id, input)) return void res.status(409).json({ error: 'already_marked' });
    const items = buildWorksheet(ctx, input);
    if (items.length === 0) return void res.status(404).json({ error: 'no_content' });
    if (!ctx.limits.photo.take(me(req).id)) return void res.status(429).json({ error: 'too_many_requests' });
    try {
      const readings = await readSheetPhoto(ctx, items.map((it) => ({ n: it.n, format: it.format, options: it.options?.length ?? 0, right: it.right?.length ?? 0 })), { mediaType: body.data.mediaType as 'image/jpeg' | 'image/png' | 'image/webp', base64: body.data.image });
      audit(ctx.db, { kind: 'caregiver', id: me(req).id }, 'worksheet.photo', a.student.id, { questions: items.length, read: readings.filter((x) => x.text !== null).length });
      res.json({ readings });
    } catch (e) {
      if (e instanceof AiError) return void res.status(e.code === 'cap_reached' ? 402 : e.code === 'not_configured' ? 409 : 502).json({ error: e.code });
      throw e;
    }
  });

  // Mark the answers entered for a sheet. The server rebuilds the sheet from its seed and checks every answer itself; a sheet counts once.
  r.post('/students/:id/worksheet/mark', (req, res) => {
    const a = access(ctx, me(req), req.params.id!);
    if (!a) return void res.status(404).json({ error: 'not_found' });
    const body = z
      .object({
        focus: z.array(z.string().regex(/^[A-Z0-9]{2,6}\.[A-F][0-9.]{0,8}$/)).min(1).max(MAX_TOPICS),
        tier: z.enum(['1', '2', '3', 'mixed']),
        count: z.number().int().min(4).max(30),
        seed: z.number().int().min(1).max(2_000_000_000),
        answers: z.array(z.object({ n: z.number().int().min(1).max(30), given: z.unknown() })).max(30),
      })
      .safeParse(req.body);
    if (!body.success) return void res.status(400).json({ error: 'invalid_request' });
    try {
      const out = markWorksheet(ctx, a.student, { focus: body.data.focus, tier: body.data.tier === 'mixed' ? 'mixed' : Number(body.data.tier), count: body.data.count, seed: body.data.seed }, body.data.answers);
      if (out.already) return void res.status(409).json({ error: 'already_marked', ...out });
      audit(ctx.db, { kind: 'caregiver', id: me(req).id }, 'worksheet.mark', a.student.id, { answered: out.answered, correct: out.correct, total: out.total, xp: out.xp });
      res.json(out);
    } catch (e) {
      if (e instanceof WorksheetError) return void res.status(e.status).json({ error: e.code });
      throw e;
    }
  });

  // The code on a printed sheet leads back to it: which student, and which sheet. Only that student's own caregivers get an answer.
  r.get('/worksheets/:code', requireUser(), (req, res) => {
    if (!ctx.limits.sheetCode.take(me(req).id)) return void res.status(429).json({ error: 'too_many_requests' });
    const code = readCode(param(req, 'code'));
    const row = code ? (ctx.db.prepare('SELECT student_id, focus, tier, count, seed FROM worksheet_sheet WHERE code = ?').get(code) as { student_id: string; focus: string; tier: string; count: number; seed: number } | undefined) : undefined;
    const a = row ? access(ctx, me(req), row.student_id) : null;
    if (!row || !a) return void res.status(404).json({ error: 'not_found' });
    const input = { focus: row.focus.split(','), tier: row.tier === 'mixed' ? ('mixed' as const) : Number(row.tier), count: row.count, seed: row.seed };
    const marked = markedSheet(ctx, a.student.id, input);
    res.json({ studentId: a.student.id, studentName: a.student.display_name, focus: input.focus, tier: row.tier, count: row.count, seed: row.seed, marked: marked ? { answered: marked.answered, correct: marked.correct, total: marked.total } : null });
  });

  r.get('/students/:id/goals', (req, res) => {
    const a = access(ctx, me(req), req.params.id!);
    if (!a) return void res.status(404).json({ error: 'not_found' });
    res.json({ goals: listGoals(ctx, a.student.id, true) });
  });

  r.post('/students/:id/goals', (req, res) => {
    const a = access(ctx, me(req), req.params.id!);
    if (!a) return void res.status(404).json({ error: 'not_found' });
    const body = z.object({ title: z.string().trim().min(2).max(80), xpTarget: z.number().int().min(50).max(100_000), note: z.string().trim().max(160).optional() }).safeParse(req.body);
    if (!body.success) return void res.status(400).json({ error: 'invalid_request' });
    const count = (ctx.db.prepare('SELECT COUNT(*) AS n FROM goal WHERE student_id = ? AND archived = 0 AND redeemed_at IS NULL').get(a.student.id) as { n: number }).n;
    if (count >= 10) return void res.status(409).json({ error: 'too_many_goals' });
    const id = createGoal(ctx, a.student.id, me(req).id, body.data.title, body.data.xpTarget, body.data.note ?? '');
    audit(ctx.db, { kind: 'caregiver', id: me(req).id }, 'goal.create', a.student.id, { xpTarget: body.data.xpTarget });
    res.status(201).json({ id });
  });

  const act = (what: 'redeem' | 'archive') => (req: Request, res: import('express').Response): void => {
    const a = access(ctx, me(req), param(req, 'id'));
    if (!a) return void res.status(404).json({ error: 'not_found' });
    try {
      if (what === 'redeem') redeemGoal(ctx, a.student.id, param(req, 'goalId'), me(req).id);
      else archiveGoal(ctx, a.student.id, param(req, 'goalId'));
      audit(ctx.db, { kind: 'caregiver', id: me(req).id }, `goal.${what}`, a.student.id);
      res.json({ ok: true });
    } catch (e) {
      if (e instanceof RewardError) return void res.status(e.status).json({ error: e.code });
      throw e;
    }
  };
  r.patch('/students/:id/goals/:goalId', (req, res) => {
    const a = access(ctx, me(req), req.params.id!);
    if (!a) return void res.status(404).json({ error: 'not_found' });
    const body = z.object({ note: z.string().trim().max(160) }).safeParse(req.body);
    if (!body.success) return void res.status(400).json({ error: 'invalid_request' });
    try {
      setGoalNote(ctx, a.student.id, req.params.goalId!, body.data.note);
      audit(ctx.db, { kind: 'caregiver', id: me(req).id }, 'goal.note', a.student.id);
      res.json({ ok: true });
    } catch (e) {
      if (e instanceof RewardError) return void res.status(e.status).json({ error: e.code });
      throw e;
    }
  });

  // Messages to the student: short text, shown on their home page until they dismiss it.
  r.get('/students/:id/messages', (req, res) => {
    const a = access(ctx, me(req), req.params.id!);
    if (!a) return void res.status(404).json({ error: 'not_found' });
    res.json({ messages: listMessages(ctx, a.student.id) });
  });
  r.post('/students/:id/messages', (req, res) => {
    const a = access(ctx, me(req), req.params.id!);
    if (!a) return void res.status(404).json({ error: 'not_found' });
    const body = z.object({ body: z.string().trim().min(1).max(200) }).safeParse(req.body);
    if (!body.success) return void res.status(400).json({ error: 'invalid_request' });
    try {
      const id = sendMessage(ctx, a.student.id, me(req).id, body.data.body);
      audit(ctx.db, { kind: 'caregiver', id: me(req).id }, 'message.send', a.student.id);
      res.status(201).json({ id });
    } catch (e) {
      if (e instanceof RewardError) return void res.status(e.status).json({ error: e.code });
      throw e;
    }
  });

  r.post('/students/:id/goals/:goalId/redeem', act('redeem'));
  r.delete('/students/:id/goals/:goalId', act('archive'));


  // Family goals: one goal for all of this caregiver's students together.
  r.get('/me/family-goals', requireUser(), (req, res) => {
    res.json({ goals: listFamilyGoals(ctx, me(req).id) });
  });
  r.post('/me/family-goals', requireUser(), (req, res) => {
    const body = z.object({ title: z.string().trim().min(2).max(80), xpTarget: z.number().int().min(100).max(1_000_000) }).safeParse(req.body);
    if (!body.success) return void res.status(400).json({ error: 'invalid_request' });
    const open = (ctx.db.prepare('SELECT COUNT(*) AS n FROM family_goal WHERE user_id = ? AND archived = 0 AND redeemed_at IS NULL').get(me(req).id) as { n: number }).n;
    if (open >= 3) return void res.status(409).json({ error: 'too_many_goals' });
    const id = createFamilyGoal(ctx, me(req).id, body.data.title, body.data.xpTarget);
    audit(ctx.db, { kind: 'caregiver', id: me(req).id }, 'familygoal.create', id, { xpTarget: body.data.xpTarget });
    res.status(201).json({ id });
  });
  const famAct = (what: 'redeem' | 'archive') => (req: Request, res: import('express').Response): void => {
    try {
      if (what === 'redeem') redeemFamilyGoal(ctx, me(req).id, param(req, 'goalId'));
      else archiveFamilyGoal(ctx, me(req).id, param(req, 'goalId'));
      audit(ctx.db, { kind: 'caregiver', id: me(req).id }, `familygoal.${what}`, param(req, 'goalId'));
      res.json({ ok: true });
    } catch (e) {
      if (e instanceof RewardError) return void res.status(e.status).json({ error: e.code });
      throw e;
    }
  };
  r.post('/me/family-goals/:goalId/redeem', requireUser(), famAct('redeem'));
  r.delete('/me/family-goals/:goalId', requireUser(), famAct('archive'));

  // A printable certificate for something the student has really earned: a reached goal, a badge, a level or a reached family goal.
  r.get('/students/:id/certificate', (req, res) => {
    const a = access(ctx, me(req), req.params.id!);
    if (!a) return void res.status(404).json({ error: 'not_found' });
    const q = z.object({ kind: z.enum(['goal', 'badge', 'level', 'family']), ref: z.string().max(80).optional() }).safeParse(req.query);
    if (!q.success) return void res.status(400).json({ error: 'invalid_request' });
    const tz = ctx.cfg.timezone;
    const sum = summary(ctx, a.student);
    let heading: { en: string; fr: string }, detail: { en: string; fr: string }, icon: string, at: number;
    if (q.data.kind === 'goal') {
      const g = listGoals(ctx, a.student.id, true).find((x) => x.id === q.data.ref);
      if (!g || !g.reached || g.reachedAt === null) return void res.status(404).json({ error: 'not_found' });
      heading = tx('Goal reached', 'Objectif atteint'); detail = tx(g.title, g.title); icon = '🎯'; at = g.reachedAt;
    } else if (q.data.kind === 'badge') {
      const b = sum.badges.find((x) => x.id === q.data.ref);
      if (!b || b.earnedAt === null) return void res.status(404).json({ error: 'not_found' });
      heading = tx('Badge earned', 'Insigne obtenu'); detail = tx(`${b.name.en}: ${b.how.en}`, `${b.name.fr} : ${b.how.fr}`); icon = b.icon; at = b.earnedAt;
    } else if (q.data.kind === 'level') {
      heading = tx('Level reached', 'Niveau atteint'); detail = tx(`Level ${sum.level} with ${sum.xp} XP`, `Niveau ${sum.level} avec ${sum.xp} XP`); icon = '🚀'; at = ctx.now();
    } else {
      const g = listFamilyGoals(ctx, me(req).id).find((x) => x.id === q.data.ref);
      if (!g || !g.reached || g.reachedAt === null) return void res.status(404).json({ error: 'not_found' });
      heading = tx('Family goal reached', 'Objectif familial atteint'); detail = tx(g.title, g.title); icon = '🏡'; at = g.reachedAt;
    }
    res.json({ kind: q.data.kind, student: { displayName: a.student.display_name, grade: a.student.grade, language: a.student.language }, look: { avatar: sum.avatar, frame: sum.frame, palette: sum.palette }, heading, detail, icon, date: localDay(at, tz), issuedOn: localDay(ctx.now(), tz), issuedBy: me(req).display_name });
  });

  return r;
}
