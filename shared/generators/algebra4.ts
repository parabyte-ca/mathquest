// Grade 4 Algebra strand (C): patterns and relationships, and equations and inequalities.
// Coding (C3) needs a coding tool and is not built yet; modelling (C4) has no expectations of its own.
import { pick, randInt, shuffle } from '../rng.js';
import type { Generator, Text } from '../items/types.js';
import { bi, choiceGen, keepWrong as wr, mc, numGen, r6 } from './dsl.js';
import { t } from './kit.js';

const list = (f: { n: (x: number) => string }, xs: number[]): string => xs.map((x) => f.n(x)).join(',\\ ');
const OBJ = [['stars', 'étoiles'], ['stickers', 'autocollants'], ['coins', 'pièces'], ['cards', 'cartes']] as const;

/** MS.G4.C1.1.a: repeating and growing patterns: find a later term */
export const patternTerm4 = numGen('MS.G4.C1.1.a', (tier, r) => {
  if (tier === 1 && r() < 0.5) {
    const cycle = shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
    const n = pick(r, [5, 7, 9, 11]);
    const ans = cycle[(n - 1) % 2]!;
    return {
      prompt: bi((f) => f.t(`A repeating pattern goes ${f.m(list(f, [...cycle, ...cycle, cycle[0]!]) + ',\\ \\ldots')} What is term ${f.N(n)}?`, `Une suite répétitive va ${f.m(list(f, [...cycle, ...cycle, cycle[0]!]) + ',\\ \\ldots')} Quel est le terme ${f.N(n)} ?`)),
      answer: ans,
      wrong: wr(ans, [[cycle[n % 2]!, t('The count is off by one. Term 1 is the first number.', 'Le compte est décalé de un. Le terme 1 est le premier nombre.'), 0]]),
      steps: [t('The two numbers take turns. Odd terms match the first number and even terms match the second.', 'Les deux nombres alternent. Les termes impairs sont le premier nombre et les termes pairs sont le second.'), bi((f) => f.t(`Term ${f.N(n)} is ${n % 2 ? 'odd' : 'even'}, so it is ${f.N(ans)}.`, `Le terme ${f.N(n)} est ${n % 2 ? 'impair' : 'pair'}, alors c'est ${f.N(ans)}.`))],
      nudge: t('The two numbers take turns. Is the term number odd or even?', 'Les deux nombres alternent. Le numéro du terme est-il impair ou pair ?'),
    };
  }
  const d = tier === 1 ? randInt(r, 2, 5) : randInt(r, 3, 9);
  const start = randInt(r, 1, tier === 3 ? 20 : 10);
  const n = tier === 1 ? randInt(r, 5, 7) : randInt(r, 6, 10);
  const shown = [0, 1, 2, 3].map((k) => start + d * k);
  const ans = start + d * (n - 1);
  return {
    prompt: bi((f) => f.t(`A growing pattern goes ${f.m(list(f, shown) + ',\\ \\ldots')} What is term ${f.N(n)}?`, `Une suite croissante va ${f.m(list(f, shown) + ',\\ \\ldots')} Quel est le terme ${f.N(n)} ?`)),
    answer: ans,
    wrong: wr(ans, [[start + d * n, t('One jump too many. The first term is the start, so there are only n − 1 jumps.', 'Un écart de trop. Le premier terme est le départ : il n\'y a que n − 1 écarts.'), 1], [d * n, t('That forgets the starting number. Add the jumps to the first term.', 'Le nombre de départ est oublié. Ajoute les écarts au premier terme.'), 1]]),
    steps: [bi((f) => f.t(`Each term goes up by ${f.N(d)}.`, `Chaque terme augmente de ${f.N(d)}.`)), bi((f) => f.t(`To reach term ${f.N(n)} you make ${f.N(n - 1)} jumps: ${f.N(start)} + ${f.N(n - 1)} × ${f.N(d)} = ${f.N(ans)}.`, `Pour atteindre le terme ${f.N(n)}, tu fais ${f.N(n - 1)} écarts : ${f.N(start)} + ${f.N(n - 1)} × ${f.N(d)} = ${f.N(ans)}.`))],
    nudge: t('How much does each term go up by? Count the jumps from the first term.', 'De combien chaque terme augmente-t-il ? Compte les écarts à partir du premier terme.'),
  };
});

/** MS.G4.C1.2.a: tables of values for a growing pattern */
export const patternTable4 = numGen('MS.G4.C1.2.a', (tier, r) => {
  const d = randInt(r, 2, tier === 1 ? 5 : 9);
  const [en, fr] = pick(r, OBJ);
  const rows = tier === 3 ? [1, 2, 3, 5] : [1, 2, 3, 4];
  const ask = rows[rows.length - 1]! + (tier === 1 ? 0 : randInt(r, 1, 3));
  const rate = d;
  const shown = rows.slice(0, 3);
  const ans = ask * rate;
  return {
    prompt: bi((f) => f.t(`Each bag holds ${f.N(rate)} ${en}. ${shown.map((b) => `${f.N(b)} bag${b > 1 ? 's' : ''} hold ${f.N(b * rate)}`).join(', ')}. How many ${en} are in ${f.N(ask)} bags?`, `Chaque sac contient ${f.N(rate)} ${fr}. ${shown.map((b) => `${f.N(b)} sac${b > 1 ? 's' : ''} contien${b > 1 ? 'nent' : 't'} ${f.N(b * rate)}`).join(', ')}. Combien y a-t-il de ${fr} dans ${f.N(ask)} sacs ?`)),
    answer: ans,
    wrong: wr(ans, [[ask + rate, t('That adds the numbers. Every bag adds the same amount, so multiply.', 'Les nombres sont additionnés. Chaque sac ajoute la même quantité : multiplie.'), 1], [(ask - 1) * rate, t('That is one bag short.', 'Il manque un sac.'), 1]]),
    steps: [bi((f) => f.t(`The table goes up by ${f.N(rate)} for each bag.`, `Le tableau augmente de ${f.N(rate)} pour chaque sac.`)), bi((f) => f.t(`${f.N(ask)} bags: ${f.N(ask)} × ${f.N(rate)} = ${f.N(ans)}.`, `${f.N(ask)} sacs : ${f.N(ask)} × ${f.N(rate)} = ${f.N(ans)}.`))],
    nudge: t('Look at how much the table goes up by for each bag.', 'Regarde de combien le tableau augmente pour chaque sac.'),
  };
});

/** MS.G4.C1.3.a: find the missing element of a growing pattern */
export const missingTerm4 = numGen('MS.G4.C1.3.a', (tier, r) => {
  const d = randInt(r, 2, tier === 1 ? 5 : 12);
  const start = randInt(r, 1, 25);
  const seq = [0, 1, 2, 3, 4, 5].map((k) => start + d * k);
  const hole = tier === 1 ? randInt(r, 2, 4) : randInt(r, 1, 4);
  const ans = seq[hole]!;
  return {
    prompt: bi((f) => f.t(`Find the missing number: ${f.m(seq.map((x, i) => (i === hole ? '\\square' : f.n(x))).join(',\\ '))}`, `Trouve le nombre manquant : ${f.m(seq.map((x, i) => (i === hole ? '\\square' : f.n(x))).join(',\\ '))}`)),
    answer: ans,
    wrong: wr(ans, [[ans + d, t('That is one jump too far. Check it fits between its neighbours.', 'C\'est un écart de trop. Vérifie qu\'il va entre ses voisins.'), 1], [ans - d, t('That is one jump too short. Check it fits between its neighbours.', 'C\'est un écart de moins. Vérifie qu\'il va entre ses voisins.'), 1]]),
    steps: [bi((f) => f.t(`Find the rule from two numbers next to each other: they go up by ${f.N(d)}.`, `Trouve la règle avec deux nombres côte à côte : ils augmentent de ${f.N(d)}.`)), bi((f) => f.t(`${f.N(seq[hole - 1]!)} + ${f.N(d)} = ${f.N(ans)}.`, `${f.N(seq[hole - 1]!)} + ${f.N(d)} = ${f.N(ans)}.`))],
    nudge: t('Find how much the numbers go up by, then use it on the number before the gap.', 'Trouve de combien les nombres augmentent, puis utilise-le sur le nombre avant le trou.'),
  };
});

/** MS.G4.C1.4.a: patterns with decimal tenths */
export const tenthsPattern4 = numGen('MS.G4.C1.4.a', (tier, r) => {
  const d = pick(r, tier === 1 ? [0.1, 0.2] : [0.2, 0.3, 0.5]);
  const start = r6(randInt(r, 0, 10) / 10);
  const n = randInt(r, 5, tier === 3 ? 9 : 6);
  const shown = [0, 1, 2, 3].map((k) => r6(start + d * k));
  const ans = r6(start + d * (n - 1));
  return {
    prompt: bi((f) => f.t(`A pattern goes ${f.m(shown.map((x) => f.n(x)).join(',\\ ') + ',\\ \\ldots')} What is term ${f.N(n)}?`, `Une suite va ${f.m(shown.map((x) => f.n(x)).join(',\\ ') + ',\\ \\ldots')} Quel est le terme ${f.N(n)} ?`)),
    answer: ans,
    wrong: wr(ans, [[r6(start + d * n), t('One jump too many. The first term is the start.', 'Un écart de trop. Le premier terme est le départ.'), 1], [r6(start + (n - 1) * d * 10), t('A jump of tenths is small. Check the size of the jump.', 'Un écart de dixièmes est petit. Vérifie la taille de l\'écart.'), 1]]),
    steps: [bi((f) => f.t(`Each term goes up by ${f.N(d)}.`, `Chaque terme augmente de ${f.N(d)}.`)), bi((f) => f.t(`${f.N(n - 1)} jumps of ${f.N(d)} make ${f.N(r6(d * (n - 1)))}. ${f.N(start)} + ${f.N(r6(d * (n - 1)))} = ${f.N(ans)}.`, `${f.N(n - 1)} écarts de ${f.N(d)} font ${f.N(r6(d * (n - 1)))}. ${f.N(start)} + ${f.N(r6(d * (n - 1)))} = ${f.N(ans)}.`))],
    nudge: t('How much does each term go up by? Count the jumps.', 'De combien chaque terme augmente-t-il ? Compte les écarts.'),
  };
});

/** MS.G4.C2.1.a: a symbol stands for an unknown number */
export const symbolValue4 = numGen('MS.G4.C2.1.a', (tier, r) => {
  const total = randInt(r, 10, tier === 1 ? 20 : 40);
  const known = randInt(r, 2, total - 2);
  const kind = tier === 1 ? 0 : randInt(r, 0, 2);
  const eq = kind === 0 ? `${known} + \\square = ${total}` : kind === 1 ? `\\square - ${known} = ${total - known}` : `${total} - \\square = ${total - known}`;
  const ans = kind === 0 ? total - known : kind === 1 ? total : known;
  return {
    prompt: bi((f) => f.t(`The box stands for a number. What number makes this true? ${f.m(eq)}`, `La case représente un nombre. Quel nombre rend ceci vrai ? ${f.m(eq)}`)),
    answer: ans,
    wrong: wr(ans, [[total + known, t('That adds the two numbers. Think about what the box has to be.', 'Les deux nombres sont additionnés. Pense à ce que la case doit être.'), 0], [total, t('That is the total, not the missing part.', 'C\'est le total, pas la partie manquante.'), 0]]),
    steps: [t('Use the opposite operation to find the box.', 'Utilise l\'opération inverse pour trouver la case.'), bi((f) => f.t(`The box is ${f.N(ans)}.`, `La case est ${f.N(ans)}.`))],
    nudge: t('Which number goes in the box so that both sides are equal?', 'Quel nombre va dans la case pour que les deux côtés soient égaux ?'),
  };
});

/** MS.G4.C2.2.a: solve an equation with whole numbers up to 50 */
export const solveEquation4 = numGen('MS.G4.C2.2.a', (tier, r) => {
  const op = tier === 1 ? pick(r, ['+', '-'] as const) : pick(r, ['+', '-', '×', '÷'] as const);
  let a: number, ans: number, rhs: number, eq: string;
  if (op === '+') { ans = randInt(r, 3, 35); a = randInt(r, 3, 49 - ans); rhs = ans + a; eq = `n + ${a} = ${rhs}`; }
  else if (op === '-') { rhs = randInt(r, 3, 35); a = randInt(r, 3, 15); ans = rhs + a; eq = `n - ${a} = ${rhs}`; }
  else if (op === '×') { a = randInt(r, 2, 9); ans = randInt(r, 2, Math.floor(50 / a)); rhs = a * ans; eq = `${a} \\times n = ${rhs}`; }
  else { a = randInt(r, 2, 9); rhs = randInt(r, 2, Math.floor(50 / a)); ans = a * rhs; eq = `n \\div ${a} = ${rhs}`; }
  const wrongSide = op === '+' ? rhs + a : op === '-' ? rhs - a : op === '×' ? rhs * a : Math.floor(rhs / a);
  return {
    prompt: bi((f) => f.t(`Solve for n: ${f.m(eq)}`, `Résous pour n : ${f.m(eq)}`)),
    answer: ans,
    wrong: wr(ans, [[wrongSide, t('That uses the same operation as the equation. Use the opposite operation instead.', 'C\'est la même opération que celle de l\'équation. Utilise plutôt l\'opération inverse.'), 0]]),
    steps: [t('Use the opposite operation on both sides to get n alone.', 'Utilise l\'opération inverse des deux côtés pour isoler n.'), bi((f) => f.t(`n = ${f.N(ans)}. Check: put ${f.N(ans)} back in the equation.`, `n = ${f.N(ans)}. Vérifie : remets ${f.N(ans)} dans l'équation.`))],
    nudge: t('What is the opposite of the operation in the equation?', 'Quelle est l\'opération inverse de celle de l\'équation ?'),
  };
});

const eqText = (kind: 'add' | 'sub', n: number, a: number): { eq: string; rhs: number } => kind === 'add' ? { eq: `n + ${a}`, rhs: n + a } : { eq: `n - ${a}`, rhs: n - a };

/** MS.G4.C2.2.b: verify a solution by putting it back in */
export const verifySolution4 = choiceGen('MS.G4.C2.2.b', (tier, r) => {
  const kind = pick(r, ['add', 'sub'] as const);
  const a = randInt(r, 2, 12);
  const n = kind === 'add' ? randInt(r, 2, 25) : randInt(r, a + 2, 40);
  const { eq, rhs } = eqText(kind, n, a);
  const dist = shuffle(r, [n + 1, n - 1, n + a, n - a, rhs].filter((x) => x !== n && x > 0)).slice(0, tier === 1 ? 2 : 3);
  const m = mc(r, bi((f) => f.m(f.n(n))), dist.map((x): [Text, Text] => [bi((f) => f.m(f.n(x))), t('Put it in for n and check the left side. It does not give the right side.', 'Mets-le à la place de n et vérifie le côté gauche. Il ne donne pas le côté droit.')]));
  return {
    prompt: bi((f) => f.t(`Which value of n makes ${f.m(`${eq} = ${f.n(rhs)}`)} true?`, `Quelle valeur de n rend ${f.m(`${eq} = ${f.n(rhs)}`)} vraie ?`)),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('Put each choice in for n, one at a time.', 'Mets chaque choix à la place de n, un à la fois.'), bi((f) => f.t(`With n = ${f.N(n)}: ${f.m(`${kind === 'add' ? f.n(n) + ' + ' : f.n(n) + ' - '}${f.n(a)} = ${f.n(rhs)}`)}. It works.`, `Avec n = ${f.N(n)} : ${f.m(`${kind === 'add' ? f.n(n) + ' + ' : f.n(n) + ' - '}${f.n(a)} = ${f.n(rhs)}`)}. Ça fonctionne.`))],
    nudge: t('Try each value in the equation. Which one gives the right side?', 'Essaie chaque valeur dans l\'équation. Laquelle donne le côté droit ?'),
  };
});

/** MS.G4.C2.3.a: inequalities with addition and subtraction up to 20: which number fits */
export const inequality4 = choiceGen('MS.G4.C2.3.a', (tier, r) => {
  const add = tier === 1 || r() < 0.5;
  const a = randInt(r, 2, 8);
  const good = randInt(r, add ? 1 : a + 1, 14);
  const v = add ? good + a : good - a;
  const sym = pick(r, tier === 1 ? ['<'] as const : ['<', '>'] as const);
  const limit = sym === '<' ? v + randInt(r, 1, 3) : Math.max(1, v - randInt(r, 1, 3));
  const holds = (n: number): boolean => { const w = add ? n + a : n - a; return sym === '<' ? w < limit : w > limit; };
  const cands = Array.from({ length: 21 }, (_, i) => i).filter((n) => (add ? true : n >= a));
  const bad = shuffle(r, cands.filter((n) => !holds(n))).slice(0, 3);
  const m = mc(r, bi((f) => f.m(f.n(good))), bad.map((x): [Text, Text] => [bi((f) => f.m(f.n(x))), t('Try it in the inequality. It does not make it true.', 'Essaie-le dans l\'inéquation. Elle ne devient pas vraie.')]));
  const text = `n ${add ? '+' : '-'} ${a} ${sym} ${limit}`;
  return {
    prompt: bi((f) => f.t(`Which number can n be to make ${f.m(text)} true?`, `Quel nombre n peut-il être pour rendre ${f.m(text)} vraie ?`)),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('Put each choice in for n and check if the statement is true.', 'Mets chaque choix à la place de n et vérifie si l\'énoncé est vrai.'), bi((f) => f.t(`With n = ${f.N(good)}: ${f.m(`${f.n(good)} ${add ? '+' : '-'} ${f.n(a)} = ${f.n(add ? good + a : good - a)}`)}, and ${f.m(`${f.n(add ? good + a : good - a)} ${sym} ${f.n(limit)}`)} is true.`, `Avec n = ${f.N(good)} : ${f.m(`${f.n(good)} ${add ? '+' : '-'} ${f.n(a)} = ${f.n(add ? good + a : good - a)}`)}, et ${f.m(`${f.n(add ? good + a : good - a)} ${sym} ${f.n(limit)}`)} est vrai.`))],
    nudge: t('Try each number. Which one makes the statement true?', 'Essaie chaque nombre. Lequel rend l\'énoncé vrai ?'),
  };
});

export const GENERATORS_G4C: Record<string, Generator> = {
  'MS.G4.C1.1.a': patternTerm4,
  'MS.G4.C1.2.a': patternTable4,
  'MS.G4.C1.3.a': missingTerm4,
  'MS.G4.C1.4.a': tenthsPattern4,
  'MS.G4.C2.1.a': symbolValue4,
  'MS.G4.C2.2.a': solveEquation4,
  'MS.G4.C2.2.b': verifySolution4,
  'MS.G4.C2.3.a': inequality4,
};
