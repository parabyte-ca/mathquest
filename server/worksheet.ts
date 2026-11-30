import type { Ctx, StudentRow } from './context.js';
import { randomBytes } from 'node:crypto';
import { newId } from './db.js';
import { isGiven } from '../shared/check.js';
import { XP_WORKSHEET_FINISH } from '../shared/rewards.js';
import { answer as recordAnswer } from './learn/service.js';
import { effectiveSettings } from './rewards/service.js';
import { generate, hasGenerator } from '../shared/generators/index.js';
import type { Answer, Item, Text, Visual } from '../shared/items/types.js';
import { lessonForSkill } from '../shared/lessons/index.js';

const tx = (en: string, fr: string): Text => ({ en, fr });
const tex = (s: string | number): string => `$${s}$`;
const frac = (n: number, d: number): string => `\\frac{${n}}{${d}}`;

/** The answer-key line for an item, written in both languages (math in $...$). */
export function answerText(item: Item): Text {
  const a: Answer = item.answer;
  const opt = (i: number): Text => item.options?.[i] ?? tx(String(i + 1), String(i + 1));
  switch (a.kind) {
    case 'number': return tx(tex(a.value), tex(String(a.value).replace('.', '{,}')));
    case 'fraction': return tx(tex(frac(a.n, a.d)), tex(frac(a.n, a.d)));
    case 'mixed': return tx(tex(`${a.whole}${frac(a.n, a.d)}`), tex(`${a.whole}${frac(a.n, a.d)}`));
    case 'expression': return tx(tex(a.expr), tex(a.expr));
    case 'choice': return opt(a.index);
    case 'multi': return tx(a.indices.map((i) => opt(i).en).join('; '), a.indices.map((i) => opt(i).fr).join(' ; '));
    case 'order': return tx(a.order.map((i) => opt(i).en).join(' → '), a.order.map((i) => opt(i).fr).join(' → '));
    case 'match': return tx(a.pairs.map(([l, r]) => `${opt(l).en} – ${item.right?.[r]?.en ?? r + 1}`).join('; '), a.pairs.map(([l, r]) => `${opt(l).fr} – ${item.right?.[r]?.fr ?? r + 1}`).join(' ; '));
    case 'point': return tx(tex(`(${a.x},\\ ${a.y})`), tex(`(${a.x},\\ ${a.y})`));
  }
}

export interface WorksheetItem {
  n: number;
  format: Item['format'];
  prompt: Text;
  options?: Text[];
  right?: Text[];
  visual?: Visual;
  answer: Text;
  steps: Text[];
}

/** What a question was made from, kept on the server so marking can regenerate it. Never sent to a browser. */
export interface MarkableItem extends WorksheetItem { ref: { skill: string; tier: number; seed: number } }

export interface WorksheetInput {
  focus: string | string[]; // one expectation code, or several to mix on one sheet
  tier: number | 'mixed';
  count: number;
  seed: number;
}

export const MAX_TOPICS = 6;

/** Questions answered by moving a slider or an on-screen protractor cannot be answered on paper, so a sheet leaves those skills out. */
const printable = (skill: string): boolean => hasGenerator(skill) && !['slider', 'angle'].includes(generate(skill, 1, 1).format);

/**
 * A printable set of questions for one or more expectations. Questions take the topics in turn, and within a topic its micro-skills
 * in turn, at the chosen tier (or tiers 1, 2, 3 in turn for "mixed"), with seed + i, so the same seed always reprints the same sheet
 * and answer key. Topics without practice content are left out.
 */
export function buildWorksheet(ctx: Ctx, input: WorksheetInput): MarkableItem[] {
  const focuses = [...new Set(Array.isArray(input.focus) ? input.focus : [input.focus])].slice(0, MAX_TOPICS);
  const lists = focuses
    .map((f) => (ctx.db.prepare('SELECT id FROM microskill WHERE expectation = ? ORDER BY rowid').all(f) as { id: string }[]).map((m) => m.id).filter(printable))
    .filter((l) => l.length > 0);
  if (lists.length === 0) return [];
  const out: MarkableItem[] = [];
  const seen = new Set<string>();
  for (let i = 0, tries = 0; out.length < input.count && tries < input.count * 6; i++, tries++) {
    const tier = input.tier === 'mixed' ? 1 + (out.length % 3) : input.tier;
    const list = lists[out.length % lists.length]!;
    const skill = list[Math.floor(out.length / lists.length) % list.length]!;
    const item = generate(skill, tier, input.seed + i);
    const key = JSON.stringify([item.prompt.en, item.options]);
    if (seen.has(key)) continue; // no two identical questions on one sheet
    seen.add(key);
    out.push({ n: out.length + 1, format: item.format, prompt: item.prompt, options: item.options, right: item.right, visual: item.visual, answer: answerText(item), steps: item.steps, ref: { skill, tier, seed: input.seed + i } });
  }
  return out;
}

/** The same sheet always has the same name: its topics in order, difficulty, length and seed. A sheet counts towards points once. */
export const sheetName = (input: WorksheetInput): string => `${[...new Set(Array.isArray(input.focus) ? input.focus : [input.focus])].slice(0, MAX_TOPICS).join(',')}|${input.tier}|${input.count}|${input.seed}`;

export interface MarkedSheet {
  already: boolean;
  total: number;
  answered: number;
  correct: number;
  xp: number;
  finished: boolean;
  bonus: number;
  /** The extra XP the caregiver's printed-sheet percentage added to the right answers. */
  printedBonus: number;
  printedBonusPercent: number;
  results: { n: number; correct: boolean; xp: number }[];
  level: number | null;
  leveledUp: boolean;
  newBadges: string[];
}

export class WorksheetError extends Error {
  constructor(public code: string, public status = 400) { super(code); }
}

/** What an earlier marking of this sheet recorded, if any. */
export function markedSheet(ctx: Ctx, studentId: string, input: WorksheetInput): { total: number; answered: number; correct: number; xp: number; at: number } | null {
  const r = ctx.db.prepare('SELECT total, answered, correct, xp, marked_at AS at FROM worksheet_marked WHERE student_id = ? AND sheet = ?').get(studentId, sheetName(input)) as { total: number; answered: number; correct: number; xp: number; at: number } | undefined;
  return r ?? null;
}

/**
 * Marks the answers entered for a sheet. Each answer is checked by the same rules as practice and earns the same XP, and it updates
 * the student's skill progress the same way. Finishing the whole sheet (every question answered) adds a small bonus. A sheet counts once:
 * a second marking of the same sheet changes nothing.
 */
export function markWorksheet(ctx: Ctx, student: StudentRow, input: WorksheetInput, given: { n: number; given: unknown }[]): MarkedSheet {
  const items = buildWorksheet(ctx, input);
  if (items.length === 0) throw new WorksheetError('no_content', 404);
  const before = markedSheet(ctx, student.id, input);
  if (before) return { already: true, total: before.total, answered: before.answered, correct: before.correct, xp: before.xp, finished: before.answered >= before.total, bonus: 0, printedBonus: 0, printedBonusPercent: 0, results: [], level: null, leveledUp: false, newBadges: [] };

  const byN = new Map<number, unknown>();
  for (const g of given) if (Number.isInteger(g.n) && g.n >= 1 && g.n <= items.length && !byN.has(g.n) && isGiven(g.given)) byN.set(g.n, g.given);
  if (byN.size === 0) throw new WorksheetError('no_answers');
  const percent = effectiveSettings(ctx, student).printedBonusPercent; // the caregiver's extra points for right answers on a printed sheet
  const finished = byN.size === items.length;
  const last = Math.max(...byN.keys());

  const out: MarkedSheet = { already: false, total: items.length, answered: byN.size, correct: 0, xp: 0, finished, bonus: finished ? XP_WORKSHEET_FINISH : 0, printedBonus: 0, printedBonusPercent: percent, results: [], level: null, leveledUp: false, newBadges: [] };
  const used = helpUsed(ctx, student.id, input);
  const run = newId().slice(0, 10);
  ctx.db.transaction(() => {
    for (const it of items) {
      const g = byN.get(it.n);
      if (g === undefined) continue;
      const q = generate(it.ref.skill, it.ref.tier, it.ref.seed);
      const target = (ctx.db.prepare('SELECT expectation FROM microskill WHERE id = ?').get(it.ref.skill) as { expectation: string } | undefined)?.expectation ?? it.ref.skill;
      const pid = `ws:${run}:${it.n}`;
      ctx.db.prepare('INSERT OR REPLACE INTO pending_item (id, student_id, session_id, kind, target, item_json, hints, issued_at) VALUES (?,?,NULL,?,?,?,?,?)').run(pid, student.id, 'practice', target, JSON.stringify(q), used.get(it.n) ?? 0, ctx.now());
      const r = recordAnswer(ctx, student, pid, g, 0, { printedBonusPercent: percent, ...(it.n === last && finished ? { worksheetBonus: XP_WORKSHEET_FINISH } : {}) });
      if (r.correct) out.correct += 1;
      const xp = r.reward?.xp ?? 0;
      out.xp += xp;
      out.printedBonus += r.reward?.parts.filter((x) => x.kind === 'printed').reduce((s, x) => s + x.xp, 0) ?? 0;
      out.results.push({ n: it.n, correct: r.correct, xp });
      if (r.reward) { out.level = r.reward.level; out.leveledUp = out.leveledUp || r.reward.leveledUp; for (const b of r.reward.newBadges) if (!out.newBadges.includes(b)) out.newBadges.push(b); }
    }
    ctx.db.prepare('INSERT INTO worksheet_marked (student_id, sheet, marked_at, total, answered, correct, xp) VALUES (?,?,?,?,?,?,?)').run(student.id, sheetName(input), ctx.now(), out.total, out.answered, out.correct, out.xp);
    ctx.db.prepare('DELETE FROM worksheet_help WHERE student_id = ? AND sheet = ?').run(student.id, sheetName(input));
  })();
  return out;
}

// ── the code printed on a sheet ──────────────────────────────────────────────────────

/** Letters and digits that cannot be mistaken for one another (no I, O, 0 or 1). */
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randomCode = (): string => Array.from(randomBytes(8), (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
export const showCode = (code: string): string => `${code.slice(0, 4)}-${code.slice(4)}`;
/** What a person typed or a scanner read, as a stored code: capitals, without the dash or spaces. Null when it cannot be a code (the alphabet has no look-alike letters to mix up). */
export function readCode(raw: string): string | null {
  const c = raw.toUpperCase().replace(/[\s-]/g, '');
  return c.length === 8 && [...c].every((ch) => CODE_ALPHABET.includes(ch)) ? c : null;
}

export interface SheetRow { code: string; student_id: string; focus: string; tier: string; count: number; seed: number; printed_at: number | null; created_at: number }

/** The code for this sheet for this student, made the first time the sheet is opened and the same every time after. */
export function sheetCode(ctx: Ctx, studentId: string, userId: string, input: WorksheetInput): string {
  const sheet = sheetName(input);
  const have = ctx.db.prepare('SELECT code FROM worksheet_sheet WHERE student_id = ? AND sheet = ?').get(studentId, sheet) as { code: string } | undefined;
  if (have) return have.code;
  for (let tries = 0; tries < 20; tries++) {
    const code = randomCode();
    const r = ctx.db
      .prepare('INSERT OR IGNORE INTO worksheet_sheet (code, student_id, sheet, focus, tier, count, seed, created_by, created_at) VALUES (?,?,?,?,?,?,?,?,?)')
      .run(code, studentId, sheet, [...new Set(Array.isArray(input.focus) ? input.focus : [input.focus])].join(','), String(input.tier), input.count, input.seed, userId, ctx.now());
    if (r.changes === 1) return code;
    const again = ctx.db.prepare('SELECT code FROM worksheet_sheet WHERE student_id = ? AND sheet = ?').get(studentId, sheet) as { code: string } | undefined;
    if (again) return again.code;
  }
  throw new WorksheetError('no_code', 500);
}

export const PRINTED_LIST_DAYS = 60;
/** Printed sheets that have not been marked or put away, newest first. */
export function printedSheets(ctx: Ctx, studentId: string): SheetRow[] {
  return ctx.db
    .prepare(
      `SELECT s.code, s.student_id, s.focus, s.tier, s.count, s.seed, s.printed_at, s.created_at FROM worksheet_sheet s
        WHERE s.student_id = ? AND s.printed_at IS NOT NULL AND s.printed_at > ? AND s.dismissed_at IS NULL
          AND NOT EXISTS (SELECT 1 FROM worksheet_marked m WHERE m.student_id = s.student_id AND m.sheet = s.sheet)
        ORDER BY s.printed_at DESC LIMIT 20`,
    )
    .all(studentId, ctx.now() - PRINTED_LIST_DAYS * 86_400_000) as SheetRow[];
}

// ── a student working from the paper ─────────────────────────────────────────────────

/** How many hints a student has used on each question of a sheet that is not yet marked. */
export function helpUsed(ctx: Ctx, studentId: string, input: WorksheetInput): Map<number, number> {
  const rows = ctx.db.prepare('SELECT n, hints FROM worksheet_help WHERE student_id = ? AND sheet = ?').all(studentId, sheetName(input)) as { n: number; hints: number }[];
  return new Map(rows.map((r) => [r.n, r.hints]));
}

/** The sheet a code stands for, for this student only; null for anyone else's, so a code reveals nothing about other families. */
export function sheetOfStudent(ctx: Ctx, studentId: string, rawCode: string): { code: string; input: WorksheetInput } | null {
  const code = readCode(rawCode);
  if (!code) return null;
  const row = ctx.db.prepare('SELECT code, focus, tier, count, seed FROM worksheet_sheet WHERE code = ? AND student_id = ?').get(code, studentId) as { code: string; focus: string; tier: string; count: number; seed: number } | undefined;
  if (!row) return null;
  return { code: row.code, input: { focus: row.focus.split(','), tier: row.tier === 'mixed' ? 'mixed' : Number(row.tier), count: row.count, seed: row.seed } };
}

/**
 * The next hint for one question of a printed sheet: a nudge, then a worked step, then the worked example, as in practice. The question
 * itself is never sent (it is on the paper), and each hint used lowers that answer's XP when the sheet is marked, as it would in practice.
 */
export function sheetHint(ctx: Ctx, studentId: string, input: WorksheetInput, n: number): { level: number; text: Text; lessonId: string | null } {
  if (markedSheet(ctx, studentId, input)) throw new WorksheetError('already_marked', 409);
  const items = buildWorksheet(ctx, input);
  const it = items[n - 1];
  if (!Number.isInteger(n) || !it) throw new WorksheetError('not_found', 404);
  const sheet = sheetName(input);
  const have = (ctx.db.prepare('SELECT hints FROM worksheet_help WHERE student_id = ? AND sheet = ? AND n = ?').get(studentId, sheet, n) as { hints: number } | undefined)?.hints ?? 0;
  const level = Math.min(3, have + 1);
  ctx.db.prepare('INSERT INTO worksheet_help (student_id, sheet, n, hints) VALUES (?,?,?,?) ON CONFLICT (student_id, sheet, n) DO UPDATE SET hints = excluded.hints').run(studentId, sheet, n, level);
  const q = generate(it.ref.skill, it.ref.tier, it.ref.seed);
  return { level, text: q.hints[level - 1]!, lessonId: lessonForSkill(it.ref.skill)?.id ?? null };
}
