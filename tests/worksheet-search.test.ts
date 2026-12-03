import { describe, it, expect } from 'vitest';
import { fold, parseQuery, searchExpectations, highlight, gradesOf, type SearchableExpectation } from '../shared/worksheetSearch.js';

const E = (code: string, grade: number, strandName: string, text: string, course: string | null = null): SearchableExpectation => ({ code, grade, course, strand: code.split('.')[1]!.slice(0, 1), strandName, text });
const ALL = [
  E('G5.B1.1', 5, 'Number', 'read, represent, compose and decompose whole numbers up to 100 000'),
  E('G5.B1.4', 5, 'Number', 'compare and order fractions, including mixed numbers'),
  E('G6.B1.3', 6, 'Number', 'add and subtract fractions with unlike denominators'),
  E('G6.C2.1', 6, 'Algebra', 'solve equations with one unknown'),
  E('G7.E2.2', 7, 'Data', 'read and interpret graphs; mean, median and mode'),
  E('MPM1D.C1.1', 9, 'Algebra', 'simplify expressions with exponents', 'MPM1D'),
];

describe('worksheet topic search', () => {
  it('folds accents and case', () => {
    expect(fold('Fractíons ÉCOLE')).toBe('fractions ecole');
  });

  it('reads a grade typed into the words, and leaves a topic code alone', () => {
    expect(parseQuery('grade 7 fractions')).toEqual({ words: ['fractions'], grade: 7 });
    expect(parseQuery('gr6 algebra')).toEqual({ words: ['algebra'], grade: 6 });
    expect(parseQuery('G12 functions')).toEqual({ words: ['functions'], grade: 12 });
    expect(parseQuery('G5.B1.4')).toEqual({ words: ['g5.b1.4'], grade: null });
    expect(parseQuery('grade 0 x').grade).toBeNull();
    expect(parseQuery('grade 13 x').grade).toBeNull();
    expect(parseQuery('  ')).toEqual({ words: [], grade: null });
  });

  it('finds topics by their wording, strand name and code, with every word required', () => {
    const codes = (q: string, g: number | null = null) => searchExpectations(ALL, q, g).map((h) => h.item.code);
    expect(codes('fractions')).toEqual(['G5.B1.4', 'G6.B1.3']);
    expect(codes('FRACTIONS unlike')).toEqual(['G6.B1.3']);
    expect(codes('algebra')).toEqual(['G6.C2.1', 'MPM1D.C1.1']);
    expect(codes('mpm1d')).toEqual(['MPM1D.C1.1']);
    expect(codes('G5.B1.4')).toEqual(['G5.B1.4']);
    expect(codes('median')).toEqual(['G7.E2.2']);
    expect(codes('zebra')).toEqual([]);
    expect(codes('fractions zebra')).toEqual([]);
  });

  it('filters by grade, from the chooser or from the words, and the chooser wins', () => {
    const codes = (q: string, g: number | null) => searchExpectations(ALL, q, g).map((h) => h.item.code);
    expect(codes('fractions', 6)).toEqual(['G6.B1.3']);
    expect(codes('grade 6 fractions', null)).toEqual(['G6.B1.3']);
    expect(codes('grade 6 fractions', 5)).toEqual(['G5.B1.4']);
    expect(codes('', 5)).toEqual(['G5.B1.1', 'G5.B1.4']); // no words: every topic of the grade
    expect(codes('', null)).toHaveLength(ALL.length);
  });

  it('ranks a code match, then the strand name, then the wording', () => {
    const all = [E('G5.B2.1', 5, 'Number', 'about number sense'), E('G5.N1.1', 5, 'Algebra', 'use a number line'), E('G5.D1.1', 5, 'Numbers and more', 'x')];
    const order = searchExpectations(all, 'n', null).map((h) => h.item.code);
    expect(order[0]).toBe('G5.N1.1'); // the code has ".n" in it
    const byName = searchExpectations(all, 'number', null).map((h) => h.item.code);
    expect(byName.indexOf('G5.B2.1')).toBeLessThan(byName.indexOf('G5.N1.1'));
  });

  it('marks where the words were found, so a result shows why it matched', () => {
    expect(highlight('Compare and order Fractions', ['fraction'])).toEqual([{ text: 'Compare and order ', hit: false }, { text: 'Fraction', hit: true }, { text: 's', hit: false }]);
    expect(highlight('mean, median and mode', ['me'])).toEqual([{ text: 'me', hit: true }, { text: 'an, ', hit: false }, { text: 'me', hit: true }, { text: 'dian and mode', hit: false }]);
    expect(highlight('abc', [])).toEqual([{ text: 'abc', hit: false }]);
    expect(highlight('plain', ['zzz'])).toEqual([{ text: 'plain', hit: false }]);
    expect(highlight('naïve', ['x']).map((s) => s.text).join('')).toBe('naïve');
  });

  it('lists the grades that have topics, in order', () => {
    expect(gradesOf(ALL)).toEqual([5, 6, 7, 9]);
    expect(gradesOf([])).toEqual([]);
  });
});
