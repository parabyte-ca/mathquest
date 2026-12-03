/** Finding a curriculum topic for a printable worksheet: by words (the topic's code, its strand name or its wording) and by grade. */
export interface SearchableExpectation { code: string; grade: number; course: string | null; strand: string; strandName: string; text: string }

/** Lower case with accents removed, so "Fractions" and "fractíons" and "FRACTIONS" match alike. */
export const fold = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export interface ParsedQuery { words: string[]; grade: number | null }

/**
 * Splits what was typed into words, and picks out a grade written in it: "grade 7", "gr7" or "g7" (a number from 1 to 12). A bare
 * topic code such as "G5.B1.3" is left as a word, since it names a topic, not a grade.
 */
export function parseQuery(raw: string): ParsedQuery {
  let q = fold(raw).replace(/[^\p{L}\p{N}.\s-]/gu, ' ');
  let grade: number | null = null;
  q = q.replace(/(^|\s)(?:grade|gr|g)\s*(\d{1,2})(?=\s|$)/g, (m, lead: string, n: string) => {
    const g = Number(n);
    if (g < 1 || g > 12 || grade !== null) return m;
    grade = g;
    return lead;
  });
  return { words: q.split(/\s+/).filter(Boolean), grade };
}

export interface Hit<T extends SearchableExpectation = SearchableExpectation> { item: T; score: number }

/**
 * The topics that match: every word must appear in the code, strand name or wording, and the grade must match when one is chosen
 * (the chosen grade, if any, wins over a grade typed into the words). Best matches first: a code that starts with the word, then
 * the strand name, then the wording; ties go by grade and code. With no words, every topic of the grade is listed.
 */
export function searchExpectations<T extends SearchableExpectation>(all: T[], raw: string, chosenGrade: number | null): Hit<T>[] {
  const { words, grade: typed } = parseQuery(raw);
  const grade = chosenGrade ?? typed;
  const hits: Hit<T>[] = [];
  for (const item of all) {
    if (grade !== null && item.grade !== grade) continue;
    const code = fold(item.code);
    const strand = fold(item.strandName);
    const text = fold(item.text);
    const course = fold(item.course ?? '');
    let score = 0;
    let ok = true;
    for (const w of words) {
      if (code.startsWith(w) || code.includes(`.${w}`)) score += 100;
      else if (code.includes(w)) score += 60;
      else if (strand.includes(w) || course.includes(w)) score += 40;
      else if (text.includes(w)) score += 10;
      else { ok = false; break; }
    }
    if (ok) hits.push({ item, score });
  }
  return hits.sort((a, b) => b.score - a.score || a.item.grade - b.item.grade || a.item.code.localeCompare(b.item.code));
}

export interface Segment { text: string; hit: boolean }

/** The text cut into pieces, marking where the words were found, so a result can show why it matched. */
export function highlight(text: string, words: string[]): Segment[] {
  const folded = fold(text);
  if (folded.length !== text.length || words.length === 0) return [{ text, hit: false }];
  const on = new Array<boolean>(text.length).fill(false);
  for (const w of words) {
    if (!w) continue;
    for (let i = folded.indexOf(w); i !== -1; i = folded.indexOf(w, i + 1)) for (let k = i; k < i + w.length; k++) on[k] = true;
  }
  const out: Segment[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = out[out.length - 1];
    if (last && last.hit === on[i]) last.text += text[i];
    else out.push({ text: text[i]!, hit: on[i]! });
  }
  return out;
}

/** The grades that have topics, in order, for the grade filter. */
export const gradesOf = (all: SearchableExpectation[]): number[] => [...new Set(all.map((e) => e.grade))].sort((a, b) => a - b);
