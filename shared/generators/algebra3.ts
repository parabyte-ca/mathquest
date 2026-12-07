// Grade 3 Algebra strand (C): repeating patterns, and equations and equivalent relationships.
// Coding (C3) needs a coding tool and is not built yet; modelling (C4) has no expectations of its own.
import { pick, randInt, shuffle } from '../rng.js';
import type { Generator, Text } from '../items/types.js';
import { bi, choiceGen, keepWrong as wr, mc, numGen } from './dsl.js';
import { t } from './kit.js';

const COLOURS: [string, string][] = [['red', 'rouge'], ['blue', 'bleu'], ['green', 'vert'], ['yellow', 'jaune'], ['purple', 'violet'], ['orange', 'orange']];
const ordinal = (n: number): [string, string] => [`${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`, n === 1 ? '1er' : `${n}e`];
const list = (f: { n: (x: number) => string }, xs: number[]): string => xs.map((x) => f.n(x)).join(',\\ ');

/** A repeating colour pattern: its core, and a few full cycles written out. */
const colourPattern = (r: () => number, coreLen: number, cycles: number): { core: [string, string][]; shown: [string, string][] } => {
  const core = shuffle(r, COLOURS).slice(0, coreLen);
  const shown: [string, string][] = [];
  for (let i = 0; i < cycles; i++) shown.push(...core);
  return { core, shown };
};
const words = (xs: [string, string][], lang: 0 | 1): string => xs.map((x) => x[lang]).join(', ');

/** MS.G3.C1.1.a: describe the repeating part of a pattern */
export const core3 = numGen('MS.G3.C1.1.a', (tier, r) => {
  const coreLen = tier === 1 ? randInt(r, 2, 3) : randInt(r, 2, 4);
  const { core, shown } = colourPattern(r, coreLen, tier === 1 ? 3 : 2);
  const extra = shown.concat(core.slice(0, tier === 3 ? 1 : 0));
  return {
    prompt: t(`A pattern goes ${words(extra, 0)}, and so on. How many colours are in the part that repeats?`, `Une suite va ${words(extra, 1)}, et ainsi de suite. Combien de couleurs y a-t-il dans la partie qui se répète ?`),
    answer: coreLen,
    wrong: wr(coreLen, [[shown.length, t('It looks like all the colours were counted. Only count the part that repeats.', 'Il semble que toutes les couleurs ont été comptées. Compte seulement la partie qui se répète.'), 0], [coreLen + 1, t('It looks like the first colour of the next round was counted. Stop when the pattern starts over.', 'Il semble que la première couleur de la ronde suivante a été comptée. Arrête-toi quand la suite recommence.'), 0]]),
    steps: [t('Find the first colour again. Everything before it is the part that repeats.', 'Retrouve la première couleur. Tout ce qui vient avant est la partie qui se répète.'), t(`The part that repeats is ${words(core, 0)}. That is ${coreLen} colours.`, `La partie qui se répète est ${words(core, 1)}. Cela fait ${coreLen} couleurs.`)],
    nudge: t('Where does the pattern start over? Count the colours before that.', 'Où la suite recommence-t-elle ? Compte les couleurs avant cet endroit.'),
    praise: t('Nice, you found the part that repeats.', 'Bravo, tu as trouvé la partie qui se répète.'),
  };
});

/** MS.G3.C1.1.b: describe the operation that repeats in a number pattern */
export const operation3 = choiceGen('MS.G3.C1.1.b', (tier, r) => {
  const step = pick(r, tier === 1 ? [2, 5, 10] : [2, 3, 4, 5, 10, 20, 25, 50]);
  const up = tier === 1 || r() < 0.6;
  const start = up ? randInt(r, 1, 30) : step * randInt(r, 5, 12);
  const seq = Array.from({ length: 5 }, (_, i) => start + (up ? i : -i) * step);
  const rule = (s: number, u: boolean): [Text, string] => [t(`${u ? 'Add' : 'Subtract'} ${s}`, `${u ? 'Ajoute' : 'Soustrais'} ${s}`), `${u}${s}`];
  const right = rule(step, up);
  const pool = [rule(step, !up), rule(step + (step > 5 ? 5 : 1), up), rule(Math.max(1, step - 1), up), rule(step * 2, up), rule(step + 2, up)].filter((x) => x[1] !== right[1]);
  const seen = new Set<string>();
  const wrongs = pool.filter((x) => (seen.has(x[1]) ? false : (seen.add(x[1]), true))).slice(0, 3);
  const m = mc(r, right[0], wrongs.map((x): [Text, Text] => [x[0], t('Check how much the numbers change from one to the next, and whether they go up or down.', 'Vérifie de combien les nombres changent de l\'un à l\'autre, et s\'ils montent ou descendent.')]));
  return {
    prompt: bi((f) => f.t(`Which rule does this pattern follow? ${f.m(list(f, seq))}`, `Quelle règle cette suite suit-elle ? ${f.m(list(f, seq))}`)),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('Look at two numbers next to each other. Do they go up or down? By how much?', 'Regarde deux nombres côte à côte. Montent-ils ou descendent-ils ? De combien ?'), t(`The numbers go ${up ? 'up' : 'down'} by ${step} each time.`, `Les nombres ${up ? 'montent' : 'descendent'} de ${step} chaque fois.`)],
    nudge: t('Compare the first two numbers. What was done to get the second one?', 'Compare les deux premiers nombres. Qu\'a-t-on fait pour obtenir le deuxième ?'),
    praise: t('Nice, you found the rule.', 'Bravo, tu as trouvé la règle.'),
  };
});

/** MS.G3.C1.2.a: translate a pattern with shapes into numbers, and into a table of values */
export const translate3 = numGen('MS.G3.C1.2.a', (tier, r) => {
  const [a, b] = shuffle(r, COLOURS).slice(0, 2);
  const na = randInt(r, 1, 5), nb = randInt(r, 6, 9);
  if (tier === 3) {
    const n = pick(r, [6, 8, 10, 12, 14]);
    return {
      prompt: t(`A pattern goes ${a![0]}, ${b![0]}, ${a![0]}, ${b![0]}, and so on. How many ${a![0]} are there in the first ${n} colours?`, `Une suite va ${a![1]}, ${b![1]}, ${a![1]}, ${b![1]}, et ainsi de suite. Combien y a-t-il de ${a![1]} dans les ${n} premières couleurs ?`),
      answer: n / 2,
      wrong: wr(n / 2, [[n, t('It looks like every colour was counted. Only count the ' + a![0] + ' ones.', 'Il semble que toutes les couleurs ont été comptées. Compte seulement les ' + a![1] + '.'), 0], [n / 2 + 1, t('It looks like one too many was counted. The pattern is in pairs: ' + a![0] + ', ' + b![0] + '.', 'Il semble qu\'un de trop a été compté. La suite va par paires : ' + a![1] + ', ' + b![1] + '.'), 1]]),
      steps: [t(`The pattern repeats in pairs: ${a![0]}, ${b![0]}. Each pair has one ${a![0]}.`, `La suite se répète par paires : ${a![1]}, ${b![1]}. Chaque paire a un ${a![1]}.`), bi((f) => f.t(`${f.N(n)} colours make ${f.N(n)} ÷ 2 = ${f.N(n / 2)} pairs, so ${f.N(n / 2)} ${a![0]}.`, `${f.N(n)} couleurs font ${f.N(n)} ÷ 2 = ${f.N(n / 2)} paires, donc ${f.N(n / 2)} ${a![1]}.`))],
      nudge: t('How many pairs fit in the pattern? Each pair has one of each colour.', 'Combien de paires y a-t-il ? Chaque paire a une de chaque couleur.'),
      praise: t('Nice, you counted the pairs.', 'Bravo, tu as compté les paires.'),
    };
  }
  const len = tier === 1 ? 5 : 7;
  const seq = Array.from({ length: len }, (_, i) => (i % 2 === 0 ? 'a' : 'b'));
  const asNum = seq.map((x) => (x === 'a' ? na : nb));
  const ask = len;
  const ans = asNum[ask - 1]!;
  return {
    prompt: t(`A pattern goes ${seq.map((x) => (x === 'a' ? a![0] : b![0])).slice(0, len - 1).join(', ')}, and so on. Write ${a![0]} as ${na} and ${b![0]} as ${nb}. What number is the ${ordinal(ask)[0]} term?`, `Une suite va ${seq.map((x) => (x === 'a' ? a![1] : b![1])).slice(0, len - 1).join(', ')}, et ainsi de suite. Écris ${a![1]} comme ${na} et ${b![1]} comme ${nb}. Quel nombre est le ${ordinal(ask)[1]} terme ?`),
    answer: ans,
    wrong: wr(ans, [[asNum[ask - 2]!, t('It looks like the term before was used. Check the position: the odd terms match the first colour.', 'Il semble que le terme précédent a été utilisé. Vérifie la position : les termes impairs sont la première couleur.'), 0]]),
    steps: [t('Odd terms match the first colour. Even terms match the second colour.', 'Les termes impairs sont la première couleur. Les termes pairs sont la deuxième.'), bi((f) => f.t(`Term ${f.N(ask)} is ${ask % 2 ? 'odd' : 'even'}, so it is ${f.N(ans)}.`, `Le terme ${f.N(ask)} est ${ask % 2 ? 'impair' : 'pair'}, donc c'est ${f.N(ans)}.`))],
    nudge: t('Is the term number odd or even? That tells you which colour it is.', 'Le numéro du terme est-il impair ou pair ? Cela te dit quelle couleur c\'est.'),
    praise: t('Nice, you turned the colours into numbers.', 'Bravo, tu as transformé les couleurs en nombres.'),
  };
});

/** MS.G3.C1.3.a: extend a repeating pattern to a far element */
export const extend3 = choiceGen('MS.G3.C1.3.a', (tier, r) => {
  const coreLen = tier === 1 ? 2 : randInt(r, 2, 4);
  const { core, shown } = colourPattern(r, coreLen, 2);
  const n = tier === 1 ? randInt(r, shown.length + 1, 10) : tier === 2 ? randInt(r, 9, 15) : randInt(r, 14, 25);
  const right = core[(n - 1) % coreLen]!;
  const others = COLOURS.filter((c) => c[0] !== right[0]);
  const near = core.filter((c) => c[0] !== right[0]);
  const wrongs = [...near, ...shuffle(r, others.filter((c) => !near.includes(c)))].slice(0, 3);
  const m = mc(r, t(...right), wrongs.map((x): [Text, Text] => [t(...x), t('Check the position in the part that repeats. Count along the repeat until you reach that term.', 'Vérifie la position dans la partie qui se répète. Compte le long de la répétition jusqu\'à ce terme.')]));
  const rem = ((n - 1) % coreLen) + 1;
  return {
    prompt: t(`A pattern goes ${words(shown, 0)}, and so on. What colour is the ${ordinal(n)[0]} term?`, `Une suite va ${words(shown, 1)}, et ainsi de suite. De quelle couleur est le ${ordinal(n)[1]} terme ?`),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t(`The part that repeats has ${coreLen} colours: ${words(core, 0)}.`, `La partie qui se répète a ${coreLen} couleurs : ${words(core, 1)}.`), bi((f) => f.t(`Count by ${f.N(coreLen)}s to get near ${f.N(n)}. Term ${f.N(n)} is number ${f.N(rem)} in the part that repeats: ${right[0]}.`, `Compte par bonds de ${f.N(coreLen)} pour approcher ${f.N(n)}. Le terme ${f.N(n)} est le numéro ${f.N(rem)} de la partie qui se répète : ${right[1]}.`))],
    nudge: t('Find the part that repeats. Count along it until you reach the term you want.', 'Trouve la partie qui se répète. Compte le long de celle-ci jusqu\'au terme voulu.'),
    praise: t('Nice, you used the part that repeats.', 'Bravo, tu as utilisé la partie qui se répète.'),
  };
});

/** MS.G3.C1.3.b: find a missing number in a pattern that adds or subtracts the same amount */
export const missing3 = numGen('MS.G3.C1.3.b', (tier, r) => {
  const step = pick(r, tier === 1 ? [2, 5, 10] : [3, 4, 5, 6, 8, 10, 25]);
  const up = tier === 1 || r() < 0.65;
  const start = up ? randInt(r, 1, 40) : step * randInt(r, 6, 14);
  const seq = Array.from({ length: 6 }, (_, i) => start + (up ? i : -i) * step);
  const gap = tier === 1 ? randInt(r, 2, 4) : randInt(r, 1, 4);
  const ans = seq[gap]!;
  return {
    prompt: bi((f) => `${f.t('What number is missing?', 'Quel nombre manque ?')} ${f.m(seq.map((x, i) => (i === gap ? '\\square' : f.n(x))).join(',\\ '))}`),
    answer: ans,
    wrong: wr(ans, [[ans + (up ? 1 : -1), t('It looks like the jump was off by one. Check how much the numbers change each time.', 'Il semble que le bond était décalé de un. Vérifie de combien les nombres changent chaque fois.'), 1], [ans + (up ? -step : step), t('It looks like the jump went the wrong way. Do the numbers go up or down?', 'Il semble que le bond est allé dans le mauvais sens. Les nombres montent-ils ou descendent-ils ?'), 1]]),
    steps: [bi((f) => f.t(`The numbers go ${up ? 'up' : 'down'} by ${f.N(step)} each time.`, `Les nombres ${up ? 'montent' : 'descendent'} de ${f.N(step)} chaque fois.`)), bi((f) => f.t(`${f.N(seq[gap - 1]!)} ${up ? '+' : '-'} ${f.N(step)} = ${f.N(ans)}.`, `${f.N(seq[gap - 1]!)} ${up ? '+' : '-'} ${f.N(step)} = ${f.N(ans)}.`))],
    nudge: t('How much do the numbers change each time? Use that on the number before the gap.', 'De combien les nombres changent-ils chaque fois ? Utilise-le sur le nombre avant le trou.'),
    praise: t('Nice, you found the missing number.', 'Bravo, tu as trouvé le nombre manquant.'),
  };
});

/** MS.G3.C1.4.a: patterns with whole numbers up to 1000 */
export const relationship3 = numGen('MS.G3.C1.4.a', (tier, r) => {
  const step = pick(r, tier === 1 ? [10, 100] : tier === 2 ? [25, 50, 100] : [20, 25, 40, 50, 75]);
  const up = tier === 1 || r() < 0.5;
  const k = tier === 3 ? randInt(r, 5, 8) : 4;
  const u = step % 50 === 0 ? 50 : step % 10 === 0 ? 10 : 5;
  const start = up ? randInt(r, 0, Math.floor((1000 - k * step) / u)) * u : randInt(r, Math.ceil((k * step) / u), Math.floor(1000 / u)) * u;
  const term = (i: number): number => start + (up ? i : -i) * step;
  const last = term(k - 1);
  const ans = term(k);
  const shown = Array.from({ length: k }, (_, i) => term(i));
  return {
    prompt: tier === 3
      ? bi((f) => f.t(`A pattern starts at ${f.N(start)} and ${up ? 'adds' : 'subtracts'} ${f.N(step)} each time. What is term ${f.N(k + 1)}?`, `Une suite commence à ${f.N(start)} et ${up ? 'ajoute' : 'soustrait'} ${f.N(step)} chaque fois. Quel est le terme ${f.N(k + 1)} ?`))
      : bi((f) => f.t(`What number comes next? ${f.m(list(f, shown) + ',\\ \\square')}`, `Quel nombre vient ensuite ? ${f.m(list(f, shown) + ',\\ \\square')}`)),
    answer: ans,
    wrong: wr(ans, [[term(k - 1), t('It looks like the last number was repeated. Do one more jump.', 'Il semble que le dernier nombre a été répété. Fais un bond de plus.'), 1], [up ? last - step : last + step, t('It looks like the jump went the wrong way. Do the numbers go up or down?', 'Il semble que le bond est allé dans le mauvais sens. Les nombres montent-ils ou descendent-ils ?'), 1]]),
    steps: [bi((f) => f.t(`The rule is: ${up ? 'add' : 'subtract'} ${f.N(step)}.`, `La règle est : ${up ? 'ajoute' : 'soustrais'} ${f.N(step)}.`)), bi((f) => f.t(`${f.N(last)} ${up ? '+' : '-'} ${f.N(step)} = ${f.N(ans)}.`, `${f.N(last)} ${up ? '+' : '-'} ${f.N(step)} = ${f.N(ans)}.`))],
    nudge: t('How much do the numbers change each time? Do one more jump.', 'De combien les nombres changent-ils chaque fois ? Fais un bond de plus.'),
    praise: t('Nice, you followed the rule.', 'Bravo, tu as suivi la règle.'),
  };
});

/** MS.G3.C2.1.a: a letter stands for a number */
export const variable3 = numGen('MS.G3.C2.1.a', (tier, r) => {
  const letter = pick(r, ['n', 'a', 'x', 'k']);
  if (tier === 1 || (tier === 2 && r() < 0.5)) {
    const known = randInt(r, 2, tier === 1 ? 9 : 40), total = known + randInt(r, 2, tier === 1 ? 10 : 50);
    const add = tier === 1 || r() < 0.5;
    return {
      prompt: bi((f) => f.t(`The letter ${letter} stands for a number. ${f.m(add ? `${letter} + ${f.n(known)} = ${f.n(total)}` : `${f.n(total)} - ${letter} = ${f.n(known)}`)} What is ${letter}?`, `La lettre ${letter} représente un nombre. ${f.m(add ? `${letter} + ${f.n(known)} = ${f.n(total)}` : `${f.n(total)} - ${letter} = ${f.n(known)}`)} Que vaut ${letter} ?`)),
      answer: total - known,
      wrong: wr(total - known, [[total + known, t('It looks like the two numbers were added. Use the opposite operation to find the letter.', 'Il semble que les deux nombres ont été additionnés. Utilise l\'opération inverse pour trouver la lettre.'), 0]]),
      steps: [t('Use the opposite operation to find the letter.', 'Utilise l\'opération inverse pour trouver la lettre.'), bi((f) => f.t(`${f.N(total)} − ${f.N(known)} = ${f.N(total - known)}, so ${letter} is ${f.N(total - known)}.`, `${f.N(total)} − ${f.N(known)} = ${f.N(total - known)}, donc ${letter} vaut ${f.N(total - known)}.`))],
      nudge: t('What number can the letter be so that both sides are equal?', 'Quel nombre la lettre peut-elle être pour que les deux côtés soient égaux ?'),
      praise: t('Nice, you found what the letter stands for.', 'Bravo, tu as trouvé ce que la lettre représente.'),
    };
  }
  const k = pick(r, [2, 3, 4, 5, 6, 10]);
  const v = randInt(r, 2, tier === 3 ? 10 : 8);
  return {
    prompt: bi((f) => f.t(`The letter ${letter} stands for a number. ${f.m(`${k} \\times ${letter} = ${f.n(k * v)}`)} What is ${letter}?`, `La lettre ${letter} représente un nombre. ${f.m(`${k} \\times ${letter} = ${f.n(k * v)}`)} Que vaut ${letter} ?`)),
    answer: v,
    wrong: wr(v, [[k * v - k, t('It looks like the numbers were subtracted. Divide to undo the multiplying.', 'Il semble que les nombres ont été soustraits. Divise pour défaire la multiplication.'), 0], [k * v, t('It looks like the product was used. Divide it by ' + k + '.', 'Il semble que le produit a été utilisé. Divise-le par ' + k + '.'), 0]]),
    steps: [t('Division undoes multiplication. Divide the total by the number in front of the letter.', 'La division défait la multiplication. Divise le total par le nombre devant la lettre.'), bi((f) => f.t(`${f.N(k * v)} ÷ ${f.N(k)} = ${f.N(v)}, so ${letter} is ${f.N(v)}.`, `${f.N(k * v)} ÷ ${f.N(k)} = ${f.N(v)}, donc ${letter} vaut ${f.N(v)}.`))],
    nudge: t('Which number times ' + k + ' makes ' + k * v + '?', 'Quel nombre multiplié par ' + k + ' donne ' + k * v + ' ?'),
    praise: t('Nice, you used the opposite operation.', 'Bravo, tu as utilisé l\'opération inverse.'),
  };
});

/** MS.G3.C2.2.a: which expression is equivalent? */
export const equivalent3 = choiceGen('MS.G3.C2.2.a', (tier, r) => {
  const kind = tier === 1 ? 0 : tier === 2 ? pick(r, [0, 1] as const) : pick(r, [1, 2] as const);
  let given: string, right: string, bads: string[], value: number;
  if (kind === 0) {
    const a = randInt(r, 2, 9), b = randInt(r, 3, 9);
    value = a + b;
    given = `${a} + ${b}`;
    const c = randInt(r, 1, value - 1);
    right = `${c} + ${value - c}`;
    bads = [`${c} + ${value - c + 1}`, `${c + 1} + ${value - c + 1}`, `${value + c + 1} - ${c}`, `${c} + ${value - c - 1}`].filter((x) => x !== right);
    if (right === given) { right = `${b} + ${a}`; }
  } else if (kind === 1) {
    const a = randInt(r, 2, 6), b = randInt(r, 2, 6);
    value = a * b;
    given = `${a} \\times ${b}`;
    const fs = [[1, value], [2, value / 2], [3, value / 3], [4, value / 4], [6, value / 6], [b, a]].filter((x) => Number.isInteger(x[1]) && x[0]! > 1 && x[1]! > 1);
    const pickF = pick(r, fs.filter((x) => !(x[0] === a && x[1] === b)).length ? fs.filter((x) => !(x[0] === a && x[1] === b)) : fs);
    right = `${pickF[0]} \\times ${pickF[1]}`;
    bads = [`${a} \\times ${b + 1}`, `${a + 1} \\times ${b}`, `${value + 1} + ${a}`, `${value + a + 1} - ${a}`];
  } else {
    const q = randInt(r, 2, 9), d = pick(r, [2, 3, 4, 5]);
    value = q;
    given = `${q * d} \\div ${d}`;
    const d2 = pick(r, [2, 5, 10].filter((x) => x !== d));
    right = `${q * d2} \\div ${d2}`;
    bads = [`${q * d2 + d2} \\div ${d2}`, `${q * d2 - d2} \\div ${d2}`, `${q + d} - ${d - 1}`, `${q} + ${d}`];
  }
  const wrongs = [...new Set(bads)].filter((x) => x !== right && x !== given).slice(0, 3);
  while (wrongs.length < 3) wrongs.push(`${value + wrongs.length + 2} - 1`);
  const m = mc(r, bi((f) => f.m(right)), wrongs.map((x): [Text, Text] => [bi((f) => f.m(x)), t('Work out its value. It does not match the first expression.', 'Calcule sa valeur. Elle ne correspond pas à la première expression.')]));
  return {
    prompt: bi((f) => f.t(`Which expression is equal to ${f.m(given)}?`, `Quelle expression est égale à ${f.m(given)} ?`)),
    options: m.options, correct: m.correct, why: m.why,
    steps: [bi((f) => f.t(`Work out ${f.m(given)}. It is ${f.N(value)}.`, `Calcule ${f.m(given)}. C'est ${f.N(value)}.`)), bi((f) => f.t(`${f.m(right)} is also ${f.N(value)}, so the two expressions are equal.`, `${f.m(right)} fait aussi ${f.N(value)}, donc les deux expressions sont égales.`))],
    nudge: t('Work out the value of the first expression. Then find the choice with the same value.', 'Calcule la valeur de la première expression. Puis trouve le choix qui a la même valeur.'),
    praise: t('Nice, you checked the value of each one.', 'Bravo, tu as vérifié la valeur de chacune.'),
  };
});

/** MS.G3.C2.3.a: equivalent relationships for whole numbers up to 1000 */
export const balance3 = numGen('MS.G3.C2.3.a', (tier, r) => {
  const unit = tier === 1 ? 10 : tier === 2 ? 50 : 25;
  const maxU = tier === 1 ? 9 : 19;
  const x = randInt(r, 2, maxU) * unit, y = randInt(r, 2, maxU) * unit;
  const total = x + y;
  const left = randInt(r, 1, total / unit - 1) * unit;
  const ans = total - left;
  const showLeft = r() < 0.5;
  return {
    prompt: bi((f) => f.t(`What number makes both sides equal? ${f.m(showLeft ? `${f.n(left)} + \\square = ${f.n(x)} + ${f.n(y)}` : `${f.n(x)} + ${f.n(y)} = ${f.n(left)} + \\square`)}`, `Quel nombre rend les deux côtés égaux ? ${f.m(showLeft ? `${f.n(left)} + \\square = ${f.n(x)} + ${f.n(y)}` : `${f.n(x)} + ${f.n(y)} = ${f.n(left)} + \\square`)}`)),
    answer: ans,
    wrong: wr(ans, [[y, t('It looks like one number from the other side was copied. First find the total of the side with two numbers.', 'Il semble qu\'un nombre de l\'autre côté a été copié. Trouve d\'abord le total du côté avec deux nombres.'), 0], [total + left, t('It looks like the numbers were added together. The two sides must be equal.', 'Il semble que les nombres ont été additionnés ensemble. Les deux côtés doivent être égaux.'), 1]]),
    steps: [bi((f) => f.t(`Find the total of the side with two numbers: ${f.N(x)} + ${f.N(y)} = ${f.N(total)}.`, `Trouve le total du côté avec deux nombres : ${f.N(x)} + ${f.N(y)} = ${f.N(total)}.`)), bi((f) => f.t(`The other side must make ${f.N(total)} too: ${f.N(total)} − ${f.N(left)} = ${f.N(ans)}.`, `L'autre côté doit aussi faire ${f.N(total)} : ${f.N(total)} − ${f.N(left)} = ${f.N(ans)}.`))],
    nudge: t('Both sides must have the same total. What is the total of the side with two numbers?', 'Les deux côtés doivent avoir le même total. Quel est le total du côté avec deux nombres ?'),
    praise: t('Nice, you kept both sides equal.', 'Bravo, tu as gardé les deux côtés égaux.'),
  };
});

export const GENERATORS_G3C: Record<string, Generator> = {
  'MS.G3.C1.1.a': core3,
  'MS.G3.C1.1.b': operation3,
  'MS.G3.C1.2.a': translate3,
  'MS.G3.C1.3.a': extend3,
  'MS.G3.C1.3.b': missing3,
  'MS.G3.C1.4.a': relationship3,
  'MS.G3.C2.1.a': variable3,
  'MS.G3.C2.2.a': equivalent3,
  'MS.G3.C2.3.a': balance3,
};
