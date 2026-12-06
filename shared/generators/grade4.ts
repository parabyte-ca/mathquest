// Grade 4 Number strand (B): whole numbers to 10 000, fractions and decimal tenths, multiplication facts to 10 x 10, and the four operations.
// Written for young readers: short sentences, one idea per question, and a picture wherever one helps.
import { makeRng, pick, randInt, shuffle } from '../rng.js';
import type { Generator, Text } from '../items/types.js';
import { bi, numGen, r6 } from './dsl.js';
import { build, frac, t, tex } from './kit.js';
import { GENERATORS_G4C } from './algebra4.js';
import { GENERATORS_G4D } from './data4.js';
import { GENERATORS_G4E } from './spatial4.js';
import { GENERATORS_G4F } from './finance4.js';

const SYMS = ['<', '>', '='] as const;
const symOptions: Text[] = SYMS.map((s) => t(tex(s), tex(s)));
const symIdx = (a: number, b: number): number => (a < b ? 0 : a > b ? 1 : 2);
const digitsOf = (n: number, len: number): number[] => String(n).padStart(len, '0').split('').map(Number);
const digitwise = (a: number, b: number, len: number, op: (x: number, y: number) => number): number => Number(digitsOf(a, len).map((x, i) => op(x, digitsOf(b, len)[i]!)).join(''));

/** MS.G4.B1.1.a: read base-ten blocks (thousands, hundreds, tens, ones) */
export const readBlocks4 = numGen('MS.G4.B1.1.a', (tier, r) => {
  const th = randInt(r, 1, tier === 1 ? 3 : 7);
  const h = randInt(r, tier === 1 ? 1 : 0, 9);
  const te = randInt(r, tier === 1 ? 1 : 0, 9);
  const o = randInt(r, tier === 1 ? 1 : 0, 9);
  const base = th * 1000 + h * 100 + te * 10 + o;
  const extra = tier === 3 ? pick(r, [100, 1000, 10] as const) : 0;
  const answer = base + extra;
  const extraEn = extra === 1000 ? 'one more thousand' : extra === 100 ? 'one more hundred' : 'one more ten';
  const extraFr = extra === 1000 ? 'un millier de plus' : extra === 100 ? 'une centaine de plus' : 'une dizaine de plus';
  return {
    prompt: tier === 3
      ? t(`The blocks show a number. Add ${extraEn}. What is the new number?`, `Les blocs montrent un nombre. Ajoute ${extraFr}. Quel est le nouveau nombre ?`)
      : t('What number do the blocks show?', 'Quel nombre les blocs montrent-ils ?'),
    visual: { type: 'baseTen', thousands: th, hundreds: h, tens: te, ones: o },
    answer,
    wrong: [
      ...(h && te && o ? [] : [[Number(`${th}${h}${te}${o}`.replace(/0/g, '')), t('It looks like an empty place was skipped. A place with no blocks still needs a 0.', 'Il semble qu\'une position vide a été sautée. Une position sans bloc a quand même besoin d\'un 0.'), 1] as [number, Text, number]]),
      [th + h + te + o + (extra ? 1 : 0), t('It looks like the blocks were counted one by one. Each kind of block is worth a different amount.', 'Il semble que les blocs ont été comptés un par un. Chaque sorte de bloc vaut une quantité différente.'), 0],
    ],
    steps: [
      t('A big cube is 1 000, a flat is 100, a rod is 10 and a small cube is 1.', 'Un gros cube vaut 1 000, une plaque vaut 100, une barre vaut 10 et un petit cube vaut 1.'),
      bi((f) => f.t(`${th} thousands, ${h} hundreds, ${te} tens and ${o} ones make ${f.N(base)}.`, `${th} milliers, ${h} centaines, ${te} dizaines et ${o} unités font ${f.N(base)}.`)),
      ...(extra ? [bi((f) => f.t(`Now add ${f.N(extra)}: ${f.N(base)} + ${f.N(extra)} = ${f.N(answer)}.`, `Ajoute maintenant ${f.N(extra)} : ${f.N(base)} + ${f.N(extra)} = ${f.N(answer)}.`))] : []),
    ],
    nudge: t('Count each kind of block, from the biggest to the smallest. What is each kind worth?', 'Compte chaque sorte de bloc, du plus gros au plus petit. Combien vaut chaque sorte ?'),
    stepHint: t('A big cube is 1 000, a flat is 100, a rod is 10 and a small cube is 1.', 'Un gros cube vaut 1 000, une plaque vaut 100, une barre vaut 10 et un petit cube vaut 1.'),
    praise: t('Nice, you counted each kind of block.', 'Bravo, tu as compté chaque sorte de bloc.'),
  };
});

/** MS.G4.B1.1.b: write a number from its parts, holding empty places with 0 */
export const composeWhole4 = numGen('MS.G4.B1.1.b', (tier, r) => {
  const places = [1000, 100, 10, 1];
  const names = [['thousands', 'milliers'], ['hundreds', 'centaines'], ['tens', 'dizaines'], ['ones', 'unités']] as const;
  const digits = [randInt(r, 1, 9), randInt(r, 0, 9), randInt(r, 0, 9), randInt(r, 0, 9)];
  if (tier >= 2) digits[randInt(r, 1, 2)] = 0;
  if (tier === 3) digits[3] = 0;
  const value = digits.reduce((s, d, i) => s + d * places[i]!, 0);
  const parts = digits.map((d, i) => (d ? ([d, names[i]![0], names[i]![1]] as [number, string, string]) : null)).filter((x): x is [number, string, string] => x !== null);
  const noZero = Number(digits.filter((d) => d !== 0).join(''));
  if (tier === 3 && r() < 0.5) {
    const hundreds = Math.floor(value / 100);
    return {
      prompt: bi((f) => f.t(`How many hundreds are in ${f.N(value)}?`, `Combien y a-t-il de centaines dans ${f.N(value)} ?`)),
      answer: hundreds,
      wrong: [[Math.floor(value / 1000), t('It looks like thousands were counted. A hundred is smaller than a thousand, so there are more of them.', 'Il semble que des milliers ont été comptés. Une centaine est plus petite qu\'un millier, donc il y en a plus.'), 0]],
      steps: [bi((f) => f.t(`10 hundreds make 1 thousand. Divide ${f.N(value)} by 100.`, `10 centaines font 1 millier. Divise ${f.N(value)} par 100.`)), bi((f) => f.t(`${f.N(value)} ÷ 100 = ${hundreds} (ignore the leftover).`, `${f.N(value)} ÷ 100 = ${hundreds} (ignore le reste).`))],
      nudge: t('How many hundreds make one thousand? Use that to count.', 'Combien de centaines font un millier ? Sers-toi-en pour compter.'),
      praise: t('Nice, you used 100 as the unit.', 'Bravo, tu as utilisé 100 comme unité.'),
    };
  }
  return {
    prompt: t(`What number is ${parts.map((p) => `${p[0]} ${p[1]}`).join(' and ')}?`, `Quel nombre est ${parts.map((p) => `${p[0]} ${p[2]}`).join(' et ')} ?`),
    answer: value,
    wrong: [[noZero, t('It looks like the zero was left out. A place with nothing in it still needs a 0.', 'Il semble que le zéro a été oublié. Une position vide a quand même besoin d\'un 0.'), 1]],
    steps: [
      t(`Put each part in its place: ${parts.map((p) => `${p[0]} ${p[1]}`).join(', ')}.`, `Mets chaque partie à sa position : ${parts.map((p) => `${p[0]} ${p[2]}`).join(', ')}.`),
      t('Write a 0 in any place that has nothing.', 'Écris un 0 à chaque position vide.'),
      bi((f) => f.t(`The number is ${f.N(value)}.`, `Le nombre est ${f.N(value)}.`)),
    ],
    nudge: t('Which place has nothing in it? That place needs a 0.', 'Quelle position est vide ? Elle a besoin d\'un 0.'),
    stepHint: t('Write the parts from thousands to ones. Put a 0 where a place is missing.', 'Écris les parties des milliers aux unités. Mets un 0 là où une position manque.'),
    praise: t('Nice, you held the empty place with a 0.', 'Bravo, tu as tenu la position vide avec un 0.'),
  };
});

/** MS.G4.B1.2.a: compare and order whole numbers to 10 000 */
export const compareWhole4: Generator = (tier, seed) => {
  const r = makeRng(seed);
  if (tier === 3) {
    const base = randInt(r, 1, 8) * 1000;
    const vals = new Set<number>();
    while (vals.size < 4) vals.add(base + randInt(r, 0, 9) * 100 + randInt(r, 0, 9) * 10 + randInt(r, 0, 9));
    const list = [...vals];
    const idx = list.map((_, i) => i).sort((i, j) => list[i]! - list[j]!);
    return build({
      skill: 'MS.G4.B1.2.a', tier, seed, category: 'TH', format: 'order',
      prompt: t('Put these numbers in order from least to greatest.', 'Place ces nombres en ordre, du plus petit au plus grand.'),
      options: list.map((v) => bi((f) => f.N(v))),
      answer: { kind: 'order', order: idx },
      steps: [t('The thousands match, so compare the hundreds. If they match, compare the tens, then the ones.', 'Les milliers sont pareils, alors compare les centaines. Si elles sont pareilles, compare les dizaines, puis les unités.'), bi((f) => f.t('In order: ', 'En ordre : ') + idx.map((i) => f.N(list[i]!)).join(f.t(', ', ' ; ')))],
      nudge: t('Compare from the left. When the digits match, move to the next place.', 'Compare à partir de la gauche. Quand les chiffres sont pareils, passe à la position suivante.'),
      stepHint: t('Find the first place where the numbers are different.', 'Trouve la première position où les nombres sont différents.'),
      praise: t('Nice, you compared place by place.', 'Bravo, tu as comparé position par position.'),
    });
  }
  let a: number, b: number;
  if (tier === 1) { a = randInt(r, 1000, 9999); do { b = randInt(r, 1000, 9999); } while (Math.floor(a / 1000) === Math.floor(b / 1000)); }
  else { a = randInt(r, 1, 9) * 1000 + randInt(r, 0, 999); b = a + pick(r, [-1, 1]) * randInt(r, 1, 90); if (r() < 0.15) b = a; }
  const idx = symIdx(a, b);
  return build({
    skill: 'MS.G4.B1.2.a', tier, seed, category: 'KU', format: 'choice',
    prompt: bi((f) => `${f.t('Which symbol makes this true?', 'Quel symbole rend cela vrai ?')} ${f.m(`${f.n(a)} \\ ? \\ ${f.n(b)}`)}`),
    options: symOptions,
    answer: { kind: 'choice', index: idx },
    steps: [t('Line the digits up by place. Start at the thousands.', 'Aligne les chiffres par position. Commence par les milliers.'), t('The first place where the digits are different shows which number is greater.', 'La première position où les chiffres sont différents montre quel nombre est le plus grand.')],
    nudge: t('Compare the digits from the left. Where are they first different?', 'Compare les chiffres à partir de la gauche. Où sont-ils d\'abord différents ?'),
    stepHint: t('Start with the thousands.', 'Commence par les milliers.'),
    wrong: idx === 2 ? [] : [{ answer: { kind: 'choice', index: idx === 0 ? 1 : 0 }, stepIndex: 1, why: t('It looks like the symbol points the wrong way. The open side of the symbol faces the greater number.', 'Il semble que le symbole est tourné dans le mauvais sens. Le côté ouvert du symbole fait face au plus grand nombre.') }],
    praise: t('Nice, you found the first place that is different.', 'Bravo, tu as trouvé la première position différente.'),
  });
};

/** MS.G4.B1.3.a: round to the nearest ten, hundred or thousand */
export const roundWhole4 = numGen('MS.G4.B1.3.a', (tier, r) => {
  const unit = tier === 1 ? 10 : tier === 2 ? 100 : 1000;
  const names = tier === 1 ? ['ten', 'dizaine', 'à la dizaine près'] : tier === 2 ? ['hundred', 'centaine', 'à la centaine près'] : ['thousand', 'millier', 'au millier près'];
  const n = randInt(r, 1, 9) * 1000 + randInt(r, 0, 9) * 100 + randInt(r, 0, 9) * 10 + randInt(r, 0, 9);
  const nn = tier === 3 && n < 1500 ? n + 2000 : n;
  const half = r() < 0.25 ? Math.floor(nn / unit) * unit + unit / 2 : nn;
  const x = Math.min(9999, half);
  const down = Math.floor(x / unit) * unit;
  const answer = x - down >= unit / 2 ? down + unit : down;
  return {
    prompt: bi((f) => f.t(`Round ${f.N(x)} to the nearest ${names[0]}.`, `Arrondis ${f.N(x)} ${names[2]}.`)),
    answer,
    wrong: answer === down
      ? [[down + unit, t('It looks like the number was rounded up. Look at the digit to the right: less than 5 stays down.', 'Il semble que le nombre a été arrondi vers le haut. Regarde le chiffre de droite : moins de 5, on reste en bas.'), 1]]
      : [[down, t('It looks like the number was rounded down. Look at the digit to the right: 5 or more rounds up.', 'Il semble que le nombre a été arrondi vers le bas. Regarde le chiffre de droite : 5 ou plus, on arrondit vers le haut.'), 1]],
    steps: [
      bi((f) => f.t(`Find the ${names[0]}s place in ${f.N(x)}. The number is between ${f.N(down)} and ${f.N(down + unit)}.`, `Repère la position des ${names[1]}s dans ${f.N(x)}. Le nombre est entre ${f.N(down)} et ${f.N(down + unit)}.`)),
      t('Look at the digit to the right. 5 or more: round up. Less than 5: stay down.', 'Regarde le chiffre de droite. 5 ou plus : arrondis vers le haut. Moins de 5 : reste en bas.'),
      bi((f) => f.t(`${f.N(x)} rounds to ${f.N(answer)}.`, `${f.N(x)} s'arrondit à ${f.N(answer)}.`)),
    ],
    nudge: t('Which two numbers is it between? Is it closer to the lower one or the higher one?', 'Entre quels deux nombres se trouve-t-il ? Est-il plus près du plus petit ou du plus grand ?'),
    stepHint: t('Look at the digit to the right of the place you are rounding. 5 or more: round up.', 'Regarde le chiffre à droite de la position que tu arrondis. 5 ou plus : arrondis vers le haut.'),
    praise: t('Nice, you checked the digit to the right.', 'Bravo, tu as regardé le chiffre de droite.'),
  };
});

/** MS.G4.B1.4.a: name a fraction (halves to tenths) from a picture */
export const nameFraction4: Generator = (tier, seed) => {
  const r = makeRng(seed);
  const d = tier === 1 ? pick(r, [2, 3, 4]) : tier === 2 ? pick(r, [5, 6, 8]) : pick(r, [6, 8, 10]);
  const n = randInt(r, 1, d - 1);
  const story = tier === 3 && r() < 0.5;
  return build({
    skill: 'MS.G4.B1.4.a', tier, seed, category: story ? 'AP' : 'KU', format: 'fraction',
    prompt: story
      ? t(`A pizza is cut into ${d} equal slices. ${n} slices are eaten. What fraction of the pizza is eaten?`, `Une pizza est coupée en ${d} pointes égales. On mange ${n} pointes. Quelle fraction de la pizza est mangée ?`)
      : t('What fraction of the bar is shaded?', 'Quelle fraction de la barre est ombrée ?'),
    visual: { type: 'fractionBar', n, d },
    answer: { kind: 'fraction', n, d },
    steps: [
      t(`Count the equal parts in the whole bar. There are ${d}. That is the denominator.`, `Compte les parties égales de la barre entière. Il y en a ${d}. C'est le dénominateur.`),
      t(`Count the shaded parts. There are ${n}. That is the numerator.`, `Compte les parties ombrées. Il y en a ${n}. C'est le numérateur.`),
      t(`Write shaded over total: ${tex(frac(n, d))}.`, `Écris les parties ombrées sur le total : ${tex(frac(n, d))}.`),
    ],
    nudge: t('How many equal parts is the whole bar split into? That number goes on the bottom.', 'En combien de parties égales la barre entière est-elle séparée ? Ce nombre va en bas.'),
    stepHint: t(`The whole bar has ${d} equal parts, so the denominator is ${d}.`, `La barre entière a ${d} parties égales, donc le dénominateur est ${d}.`),
    wrong: [
      { answer: { kind: 'fraction', n: d - n, d }, stepIndex: 1, why: t('It looks like the parts that are not shaded were counted. The numerator counts the shaded parts.', 'Il semble que les parties non ombrées ont été comptées. Le numérateur compte les parties ombrées.') },
      { answer: { kind: 'fraction', n, d: d - n }, stepIndex: 0, why: t('It looks like shaded parts were compared with unshaded parts. The denominator is all the equal parts.', 'Il semble que les parties ombrées ont été comparées aux parties non ombrées. Le dénominateur est toutes les parties égales.') },
      { answer: { kind: 'fraction', n: d, d: n }, stepIndex: 2, why: t('It looks like the top and bottom numbers were switched. Shaded parts go on top.', 'Il semble que le nombre du haut et celui du bas ont été inversés. Les parties ombrées vont en haut.') },
    ],
    praise: t('Nice, you counted the equal parts first.', 'Bravo, tu as d\'abord compté les parties égales.'),
  });
};

/** MS.G4.B1.5.a: compare two fractions from different fair shares */
export const compareFractions4: Generator = (tier, seed) => {
  const r = makeRng(seed);
  const ds = [2, 3, 4, 5, 6, 8, 10];
  let n1: number, d1: number, n2: number, d2: number;
  for (;;) {
    if (tier === 1) { n1 = 1; n2 = 1; d1 = pick(r, ds); d2 = pick(r, ds); }
    else if (tier === 2) { n1 = randInt(r, 1, 3); n2 = n1; d1 = pick(r, ds.filter((d) => d > n1)); d2 = pick(r, ds.filter((d) => d > n1)); }
    else { d1 = pick(r, ds); d2 = pick(r, ds); n1 = randInt(r, 1, d1 - 1); n2 = randInt(r, 1, d2 - 1); }
    if (d1 !== d2 && (tier !== 3 || n1 * d2 !== n2 * d1 || r() < 0.2)) break;
  }
  const cmp = n1 * d2 - n2 * d1; // > 0: first is greater
  const idx = cmp > 0 ? 0 : cmp < 0 ? 1 : 2;
  const opts: Text[] = [t(tex(frac(n1, d1)), tex(frac(n1, d1))), t(tex(frac(n2, d2)), tex(frac(n2, d2))), t('They are equal', 'Elles sont égales')];
  const sameNum = n1 === n2;
  return build({
    skill: 'MS.G4.B1.5.a', tier, seed, category: 'TH', format: 'choice',
    prompt: t('Two friends share equal bars in different ways. Which fraction is greater?', 'Deux amis partagent des barres égales de façons différentes. Quelle fraction est la plus grande ?'),
    visual: { type: 'fractionBars', bars: [{ n: n1, d: d1 }, { n: n2, d: d2 }] },
    options: opts,
    answer: { kind: 'choice', index: idx },
    steps: [
      t('Look at the two bars. They are the same size.', 'Regarde les deux barres. Elles ont la même taille.'),
      sameNum
        ? t('The same number of parts are shaded. More parts in the whole means smaller parts. So fewer parts in the whole is greater.', 'Le même nombre de parties est ombré. Plus de parties dans le tout veut dire des parties plus petites. Donc moins de parties dans le tout est plus grand.')
        : t('Compare how much of each bar is shaded. A fraction with the same size parts is easy to compare, so try changing both to the same denominator.', 'Compare la partie ombrée de chaque barre. Il est facile de comparer des fractions aux parties de même taille, alors essaie de les écrire avec le même dénominateur.'),
      cmp === 0 ? t('Both bars have the same amount shaded, so the fractions are equal.', 'Les deux barres ont la même quantité ombrée, donc les fractions sont égales.') : t(`The greater fraction is ${cmp > 0 ? tex(frac(n1, d1)) : tex(frac(n2, d2))}.`, `La plus grande fraction est ${cmp > 0 ? tex(frac(n1, d1)) : tex(frac(n2, d2))}.`),
    ],
    nudge: t('Look at how much of each bar is shaded. Which bar has more shaded?', 'Regarde la partie ombrée de chaque barre. Quelle barre a plus d\'ombré ?'),
    stepHint: t('The bars are the same size. Compare the shaded parts.', 'Les barres ont la même taille. Compare les parties ombrées.'),
    wrong: sameNum && cmp !== 0 ? [{ answer: { kind: 'choice', index: cmp > 0 ? 1 : 0 }, stepIndex: 1, why: t('It looks like the bigger bottom number was chosen. When the tops are the same, a bigger bottom number means smaller parts.', 'Il semble que le plus grand nombre du bas a été choisi. Quand les nombres du haut sont pareils, un plus grand nombre du bas veut dire des parties plus petites.') }] : [],
    praise: t('Nice, you compared the shaded parts.', 'Bravo, tu as comparé les parties ombrées.'),
  });
};

/** MS.G4.B1.6.a: count by fractions */
export const countFractions4: Generator = (tier, seed) => {
  const r = makeRng(seed);
  const d = tier === 1 ? pick(r, [2, 3, 4, 5]) : pick(r, [2, 3, 4, 5, 6, 8, 10]);
  const start = tier === 1 ? randInt(r, 1, 2) : randInt(r, 1, d);
  const shown = [0, 1, 2].map((i) => start + i);
  const next = start + 3;
  const WORDS: Record<number, [string, string, string, string]> = {
    2: ['halves', 'demis', 'half', 'demi'], 3: ['thirds', 'tiers', 'third', 'tiers'], 4: ['fourths', 'quarts', 'fourth', 'quart'], 5: ['fifths', 'cinquièmes', 'fifth', 'cinquième'],
    6: ['sixths', 'sixièmes', 'sixth', 'sixième'], 8: ['eighths', 'huitièmes', 'eighth', 'huitième'], 10: ['tenths', 'dixièmes', 'tenth', 'dixième'],
  };
  const word = WORDS[d]!;
  const list = shown.map((k) => frac(k, d)).join(',\\ ');
  return build({
    skill: 'MS.G4.B1.6.a', tier, seed, category: 'KU', format: 'fraction',
    prompt: t(`Count by ${word[0]}. What number comes next? ${tex(`${list},\\ ?`)}`, `Compte par ${word[1]}. Quel nombre vient ensuite ? ${tex(`${list},\\ ?`)}`),
    answer: { kind: 'fraction', n: next, d },
    steps: [
      t(`Each step adds one ${word[2]}: ${tex(frac(1, d))}.`, `Chaque pas ajoute un ${word[3]} : ${tex(frac(1, d))}.`),
      t(`The bottom number stays ${d}. The top number goes up by 1.`, `Le nombre du bas reste ${d}. Le nombre du haut augmente de 1.`),
      t(`The next number is ${tex(frac(next, d))}.`, `Le nombre suivant est ${tex(frac(next, d))}.`),
    ],
    nudge: t('Look at the top numbers. How do they change from one fraction to the next?', 'Regarde les nombres du haut. Comment changent-ils d\'une fraction à la suivante ?'),
    stepHint: t(`The bottom number stays ${d}. Only the top number goes up.`, `Le nombre du bas reste ${d}. Seul le nombre du haut augmente.`),
    wrong: [
      { answer: { kind: 'fraction', n: next, d: d + 1 }, stepIndex: 1, why: t('It looks like both numbers went up. The size of the parts stays the same, so the bottom number does not change.', 'Il semble que les deux nombres ont augmenté. La taille des parties reste la même, donc le nombre du bas ne change pas.') },
      { answer: { kind: 'fraction', n: next - 1, d }, stepIndex: 1, why: t('It looks like the same fraction was repeated. Each step goes up by one part.', 'Il semble que la même fraction a été répétée. Chaque pas monte d\'une partie.') },
    ],
    praise: t('Nice, you kept the bottom number the same.', 'Bravo, tu as gardé le même nombre en bas.'),
  });
};

/** MS.G4.B1.7.a: read a decimal tenth */
export const readTenths4 = numGen('MS.G4.B1.7.a', (tier, r) => {
  const te = randInt(r, 1, 9);
  if (tier === 1) {
    return {
      prompt: t('One whole is 10 strips. What decimal do the shaded strips show?', 'Un entier vaut 10 bandes. Quel nombre décimal les bandes ombrées montrent-elles ?'),
      visual: { type: 'blocks', tenths: te, hundredths: 0 },
      answer: r6(te / 10),
      wrong: [[te, t('It looks like the strips were counted as wholes. Each strip is only one tenth.', 'Il semble que les bandes ont été comptées comme des entiers. Chaque bande vaut seulement un dixième.'), 1], [r6(te / 100), t('It looks like the 0 went in the wrong place. A tenth has one digit after the point.', 'Il semble que le 0 est au mauvais endroit. Un dixième a un seul chiffre après la virgule.'), 1]],
      steps: [t('Count the strips. Each strip is one tenth.', 'Compte les bandes. Chaque bande est un dixième.'), bi((f) => f.t(`${te} tenths is ${f.N(te / 10)}.`, `${te} dixièmes font ${f.N(te / 10)}.`))],
      nudge: t('How many strips are there? Each one is a tenth.', 'Combien y a-t-il de bandes ? Chacune est un dixième.'),
      praise: t('Nice, you counted the tenths.', 'Bravo, tu as compté les dixièmes.'),
    };
  }
  const w = randInt(r, 1, 9);
  if (tier === 2) {
    const x = r6(w + te / 10);
    return {
      prompt: t(`Mia ran ${w} whole laps and ${te} tenths of a lap. How many laps is that? Write it as a decimal.`, `Mia a couru ${w} tours complets et ${te} dixièmes de tour. Combien de tours est-ce ? Écris-le en nombre décimal.`),
      answer: x,
      wrong: [[r6(w + te / 100), t('It looks like the tenths were put in the hundredths place. Tenths come right after the point.', 'Il semble que les dixièmes ont été mis à la position des centièmes. Les dixièmes viennent juste après la virgule.'), 1], [Number(`${w}${te}`), t('It looks like the point was left out. The point separates the wholes from the tenths.', 'Il semble que la virgule a été oubliée. La virgule sépare les entiers des dixièmes.'), 1]],
      steps: [t('The wholes go before the point.', 'Les entiers vont avant la virgule.'), t('The tenths go right after the point.', 'Les dixièmes vont juste après la virgule.'), bi((f) => f.t(`That is ${f.N(x)} laps.`, `Cela fait ${f.N(x)} tours.`))],
      nudge: t('Wholes go before the point. Tenths go after it.', 'Les entiers vont avant la virgule. Les dixièmes vont après.'),
      praise: t('Nice, you put the tenths after the point.', 'Bravo, tu as mis les dixièmes après la virgule.'),
    };
  }
  const x = r6(w + te / 10);
  return {
    prompt: bi((f) => f.t(`How many tenths are in ${f.N(x)}?`, `Combien y a-t-il de dixièmes dans ${f.N(x)} ?`)),
    answer: w * 10 + te,
    wrong: [[te, t('It looks like only the tenths digit was counted. Each whole is 10 tenths too.', 'Il semble que seul le chiffre des dixièmes a été compté. Chaque entier vaut aussi 10 dixièmes.'), 0], [w + te, t('It looks like the digits were added. Each whole is worth 10 tenths.', 'Il semble que les chiffres ont été additionnés. Chaque entier vaut 10 dixièmes.'), 0]],
    steps: [t('One whole is 10 tenths.', 'Un entier vaut 10 dixièmes.'), bi((f) => f.t(`${w} wholes is ${w * 10} tenths. Add ${te} more tenths: ${w * 10 + te}.`, `${w} entiers valent ${w * 10} dixièmes. Ajoute ${te} dixièmes de plus : ${w * 10 + te}.`))],
    nudge: t('How many tenths make one whole? Use that for the whole numbers first.', 'Combien de dixièmes font un entier ? Sers-toi-en d\'abord pour les entiers.'),
    praise: t('Nice, you counted the wholes in tenths too.', 'Bravo, tu as aussi compté les entiers en dixièmes.'),
  };
});

/** MS.G4.B1.7.b: compare and order decimal tenths */
export const compareTenths4: Generator = (tier, seed) => {
  const r = makeRng(seed);
  if (tier === 3) {
    const vals = new Set<number>();
    while (vals.size < 4) vals.add(r6(randInt(r, 0, 5) + randInt(r, 0, 9) / 10));
    const list = [...vals];
    const idx = list.map((_, i) => i).sort((i, j) => list[i]! - list[j]!);
    return build({
      skill: 'MS.G4.B1.7.b', tier, seed, category: 'TH', format: 'order',
      prompt: t('Put these decimals in order from least to greatest.', 'Place ces nombres décimaux en ordre, du plus petit au plus grand.'),
      options: list.map((v) => bi((f) => f.N(v))),
      answer: { kind: 'order', order: idx },
      steps: [t('Compare the wholes first. If they match, compare the tenths.', 'Compare d\'abord les entiers. S\'ils sont pareils, compare les dixièmes.'), bi((f) => f.t('In order: ', 'En ordre : ') + idx.map((i) => f.N(list[i]!)).join(f.t(', ', ' ; ')))],
      nudge: t('Look at the whole numbers first. Then look at the tenths.', 'Regarde d\'abord les entiers. Regarde ensuite les dixièmes.'),
      stepHint: t('Compare the wholes. If they match, compare the tenths.', 'Compare les entiers. S\'ils sont pareils, compare les dixièmes.'),
      praise: t('Nice, you compared wholes and then tenths.', 'Bravo, tu as comparé les entiers puis les dixièmes.'),
    });
  }
  let a: number, b: number;
  if (tier === 1) { const w = randInt(r, 0, 5); a = r6(w + randInt(r, 0, 4) / 10); b = r6(w + randInt(r, 5, 9) / 10); if (r() < 0.5) [a, b] = [b, a]; }
  else { a = r6(randInt(r, 0, 5) + randInt(r, 0, 9) / 10); b = r6(randInt(r, 0, 5) + randInt(r, 0, 9) / 10); if (r() < 0.15) b = a; }
  const idx = symIdx(a, b);
  return build({
    skill: 'MS.G4.B1.7.b', tier, seed, category: 'KU', format: 'choice',
    prompt: bi((f) => `${f.t('Which symbol makes this true?', 'Quel symbole rend cela vrai ?')} ${f.m(`${f.n(a)} \\ ? \\ ${f.n(b)}`)}`),
    options: symOptions,
    answer: { kind: 'choice', index: idx },
    steps: [t('Compare the whole numbers first.', 'Compare d\'abord les entiers.'), t('If the wholes match, compare the tenths.', 'Si les entiers sont pareils, compare les dixièmes.')],
    nudge: t('Look at the digits before the point first. Then the digits after it.', 'Regarde d\'abord les chiffres avant la virgule. Puis ceux après.'),
    stepHint: t('Compare the wholes first.', 'Compare d\'abord les entiers.'),
    wrong: idx === 2 ? [] : [{ answer: { kind: 'choice', index: idx === 0 ? 1 : 0 }, stepIndex: 0, why: t('It looks like the symbol points the wrong way. The open side faces the greater number.', 'Il semble que le symbole est tourné dans le mauvais sens. Le côté ouvert fait face au plus grand nombre.') }],
    praise: t('Nice, you compared wholes first.', 'Bravo, tu as comparé les entiers d\'abord.'),
  });
};

/** MS.G4.B1.8.a: round a decimal to the nearest whole number */
export const roundDecimal4 = numGen('MS.G4.B1.8.a', (tier, r) => {
  const w = randInt(r, tier === 1 ? 1 : 5, tier === 1 ? 9 : tier === 2 ? 49 : 99);
  const te = tier === 3 ? pick(r, [4, 5, 5, 9]) : randInt(r, 0, 9);
  const x = r6(w + te / 10);
  const answer = te >= 5 ? w + 1 : w;
  return {
    prompt: bi((f) => f.t(`Round ${f.N(x)} to the nearest whole number.`, `Arrondis ${f.N(x)} à l'entier près.`)),
    answer,
    wrong: te >= 5 ? [[w, t('It looks like the tenths were just dropped. 5 tenths or more rounds the whole up.', 'Il semble que les dixièmes ont simplement été enlevés. 5 dixièmes ou plus, on arrondit l\'entier vers le haut.'), 1]] : [[w + 1, t('It looks like the number was rounded up. Less than 5 tenths stays at the whole number.', 'Il semble que le nombre a été arrondi vers le haut. Moins de 5 dixièmes, on reste à l\'entier.'), 1]],
    steps: [bi((f) => f.t(`${f.N(x)} is between ${w} and ${w + 1}.`, `${f.N(x)} est entre ${w} et ${w + 1}.`)), t('Look at the tenths. 5 or more: round up. Less than 5: stay down.', 'Regarde les dixièmes. 5 ou plus : arrondis vers le haut. Moins de 5 : reste en bas.'), bi((f) => f.t(`${f.N(x)} rounds to ${answer}.`, `${f.N(x)} s'arrondit à ${answer}.`))],
    nudge: t('Which two whole numbers is it between? Is it past the halfway mark?', 'Entre quels deux entiers se trouve-t-il ? A-t-il dépassé le milieu ?'),
    stepHint: t('Look at the tenths digit. 5 or more rounds up.', 'Regarde le chiffre des dixièmes. 5 ou plus, on arrondit vers le haut.'),
    praise: t('Nice, you checked the tenths.', 'Bravo, tu as regardé les dixièmes.'),
  };
});

/** MS.G4.B1.9.a: fractions and decimal tenths that are equal */
export const fractionDecimal4: Generator = (tier, seed) => {
  const r = makeRng(seed);
  const n = randInt(r, 1, 9);
  const dec = r6(n / 10);
  const f10 = tex(frac(n, 10));
  if (tier === 2) {
    const ok = bi((f) => f.N(dec));
    const wr: [Text, Text][] = [[bi((f) => f.N(r6(n))), t('It looks like the top number was read as wholes. Tenths are less than 1.', 'Il semble que le nombre du haut a été lu comme des entiers. Les dixièmes sont plus petits que 1.')], [bi((f) => f.N(r6(n / 100))), t('It looks like hundredths were used. The bottom number 10 means tenths.', 'Il semble que des centièmes ont été utilisés. Le nombre du bas, 10, veut dire des dixièmes.')], [bi((f) => f.N(r6(1 + n / 10))), t('It looks like a whole was added. The fraction is less than 1.', 'Il semble qu\'un entier a été ajouté. La fraction est plus petite que 1.')]];
    const all = shuffle(r, [{ o: ok, w: null as Text | null }, ...wr.map(([o, w]) => ({ o, w }))]);
    const why: Record<number, Text> = {};
    all.forEach((x, i) => { if (x.w) why[i] = x.w; });
    return build({
      skill: 'MS.G4.B1.9.a', tier, seed, category: 'KU', format: 'choice',
      prompt: t(`Which decimal is equal to ${f10}?`, `Quel nombre décimal est égal à ${f10} ?`),
      visual: { type: 'blocks', tenths: n, hundredths: 0 },
      options: all.map((x) => x.o), answer: { kind: 'choice', index: all.findIndex((x) => x.w === null) },
      steps: [t('The bottom number 10 means tenths.', 'Le nombre du bas, 10, veut dire des dixièmes.'), bi((f) => f.t(`${n} tenths is written ${f.N(dec)}.`, `${n} dixièmes s'écrivent ${f.N(dec)}.`))],
      nudge: t('Tenths go right after the decimal point.', 'Les dixièmes vont juste après la virgule.'),
      stepHint: t('The bottom number 10 means tenths.', 'Le nombre du bas, 10, veut dire des dixièmes.'),
      wrong: Object.entries(why).map(([i, w]) => ({ answer: { kind: 'choice' as const, index: Number(i) }, why: w, stepIndex: 1 })),
      praise: t('Nice, you matched tenths to the decimal.', 'Bravo, tu as relié les dixièmes au nombre décimal.'),
    });
  }
  if (tier === 3) {
    return build({
      skill: 'MS.G4.B1.9.a', tier, seed, category: 'TH', format: 'fraction',
      prompt: bi((f) => f.t(`Write ${f.N(dec)} as a fraction with 10 on the bottom.`, `Écris ${f.N(dec)} sous forme de fraction avec 10 en bas.`)),
      answer: { kind: 'fraction', n, d: 10 },
      steps: [t('One digit after the point means tenths.', 'Un chiffre après la virgule veut dire des dixièmes.'), t(`${n} tenths is ${tex(frac(n, 10))}.`, `${n} dixièmes s'écrivent ${tex(frac(n, 10))}.`)],
      nudge: t('How many tenths are there? That number goes on top.', 'Combien y a-t-il de dixièmes ? Ce nombre va en haut.'),
      stepHint: t('One digit after the point means the bottom number is 10.', 'Un chiffre après la virgule veut dire que le nombre du bas est 10.'),
      wrong: [{ answer: { kind: 'fraction', n: 10, d: n }, stepIndex: 1, why: t('It looks like the top and bottom were switched. The tenths count goes on top.', 'Il semble que le haut et le bas ont été inversés. Le nombre de dixièmes va en haut.') }],
      praise: t('Nice, you wrote the tenths over 10.', 'Bravo, tu as écrit les dixièmes sur 10.'),
    });
  }
  const optList: Text[] = [t(f10, f10), t(tex(frac(n, 100)), tex(frac(n, 100))), t(tex(frac(10, n)), tex(frac(10, n)))];
  return build({
    skill: 'MS.G4.B1.9.a', tier, seed, category: 'KU', format: 'choice',
    prompt: bi((f) => f.t(`Which fraction is equal to ${f.N(dec)}?`, `Quelle fraction est égale à ${f.N(dec)} ?`)),
    visual: { type: 'blocks', tenths: n, hundredths: 0 },
    options: optList, answer: { kind: 'choice', index: 0 },
    steps: [t('One digit after the point means tenths. The bottom number is 10.', 'Un chiffre après la virgule veut dire des dixièmes. Le nombre du bas est 10.'), t(`${n} tenths is ${tex(frac(n, 10))}.`, `${n} dixièmes s'écrivent ${tex(frac(n, 10))}.`)],
    nudge: t('Count the strips. Each strip is one tenth.', 'Compte les bandes. Chaque bande est un dixième.'),
    stepHint: t('Tenths have 10 on the bottom.', 'Les dixièmes ont 10 en bas.'),
    wrong: [
      { answer: { kind: 'choice', index: 1 }, stepIndex: 1, why: t('It looks like hundredths were used. One digit after the point is tenths, so 10 goes on the bottom.', 'Il semble que des centièmes ont été utilisés. Un chiffre après la virgule, ce sont des dixièmes : 10 va en bas.') },
      { answer: { kind: 'choice', index: 2 }, stepIndex: 1, why: t('It looks like the top and bottom were switched. The number of tenths goes on top.', 'Il semble que le haut et le bas ont été inversés. Le nombre de dixièmes va en haut.') },
    ],
    praise: t('Nice, you matched the decimal to tenths.', 'Bravo, tu as relié le nombre décimal aux dixièmes.'),
  });
};

/** MS.G4.B2.1.a: properties of operations and checking with the inverse */
export const properties4 = numGen('MS.G4.B2.1.a', (tier, r) => {
  if (tier === 1) {
    const a = randInt(r, 3, 9), b = randInt(r, 2, 8), c = 10 - b;
    const answer = a * 10;
    return {
      prompt: bi((f) => `${f.t('Find', 'Trouve')} ${f.m(`${a} \\times ${b} + ${a} \\times ${c}`)}. ${f.t('Hint: the two groups share the same number.', 'Indice : les deux groupes ont le même nombre.')}`),
      answer,
      wrong: [[a * b + c, t('It looks like only the first part was multiplied. Both parts are groups of the same number.', 'Il semble que seule la première partie a été multipliée. Les deux parties sont des groupes du même nombre.'), 0]],
      steps: [t(`${a} groups of ${b} plus ${a} groups of ${c} is ${a} groups of ${b + c}.`, `${a} groupes de ${b} plus ${a} groupes de ${c} font ${a} groupes de ${b + c}.`), bi((f) => f.t(`${f.m(`${a} \\times 10 = ${answer}`)}.`, `${f.m(`${a} \\times 10 = ${answer}`)}.`))],
      nudge: t('Put the two parts together first. How many groups of ' + a + ' is that?', 'Réunis d\'abord les deux parties. Cela fait combien de groupes de ' + a + ' ?'),
      praise: t('Nice, you used the shared factor.', 'Bravo, tu as utilisé le facteur commun.'),
    };
  }
  if (tier === 2) {
    const a = randInt(r, 2, 9), b = randInt(r, 2, 9), c = randInt(r, 2, 9);
    const answer = a + b * c;
    return {
      prompt: bi((f) => `${f.t('Find', 'Trouve')} ${f.m(`${a} + ${b} \\times ${c}`)}. ${f.t('Multiply before you add.', 'Multiplie avant d\'additionner.')}`),
      answer,
      wrong: [[(a + b) * c, t('It looks like the adding was done first. Multiplication comes before addition.', 'Il semble que l\'addition a été faite en premier. La multiplication vient avant l\'addition.'), 0]],
      steps: [bi((f) => f.t(`First: ${f.m(`${b} \\times ${c} = ${b * c}`)}.`, `D'abord : ${f.m(`${b} \\times ${c} = ${b * c}`)}.`)), bi((f) => f.t(`Then: ${f.m(`${a} + ${b * c} = ${answer}`)}.`, `Ensuite : ${f.m(`${a} + ${b * c} = ${answer}`)}.`))],
      nudge: t('Which operation do you do first: multiply or add?', 'Quelle opération fais-tu en premier : multiplier ou additionner ?'),
      praise: t('Nice, you multiplied first.', 'Bravo, tu as multiplié en premier.'),
    };
  }
  const d = randInt(r, 3, 9), q = randInt(r, 4, 12);
  const n = d * q;
  return {
    prompt: bi((f) => `${f.t('Find the missing number:', 'Trouve le nombre manquant :')} ${f.m(`\\square \\div ${d} = ${q}`)}`),
    answer: n,
    wrong: [[q / d === Math.floor(q / d) ? q / d : q - d, t('It looks like the numbers were divided or subtracted. Division is undone by multiplying.', 'Il semble que les nombres ont été divisés ou soustraits. On défait une division en multipliant.'), 0]],
    steps: [t('Multiplication undoes division.', 'La multiplication défait la division.'), bi((f) => f.t(`${f.m(`${q} \\times ${d} = ${n}`)}. Check: ${f.m(`${n} \\div ${d} = ${q}`)}.`, `${f.m(`${q} \\times ${d} = ${n}`)}. Vérifie : ${f.m(`${n} \\div ${d} = ${q}`)}.`))],
    nudge: t('What number, split into equal groups, gives this answer? Use multiplication.', 'Quel nombre, séparé en groupes égaux, donne cette réponse ? Utilise la multiplication.'),
    praise: t('Nice, you used the opposite operation and checked it.', 'Bravo, tu as utilisé l\'opération inverse et tu as vérifié.'),
  };
});

const ICONS = ['apple', 'star', 'dot'] as const;

/** MS.G4.B2.2.a: multiplication facts to 10 x 10 */
export const facts4 = numGen('MS.G4.B2.2.a', (tier, r) => {
  const a = tier === 1 ? randInt(r, 2, 5) : tier === 2 ? randInt(r, 6, 9) : randInt(r, 3, 10);
  const b = tier === 1 ? randInt(r, 2, 10) : tier === 2 ? randInt(r, 2, 9) : randInt(r, 6, 10);
  const answer = a * b;
  return {
    prompt: tier === 1
      ? t(`${a} rows of ${b} dots. How many dots in all?`, `${a} rangées de ${b} points. Combien de points en tout ?`)
      : bi((f) => `${f.t('What is', 'Combien font')} ${f.m(`${a} \\times ${b}`)} ?`),
    visual: tier === 1 ? { type: 'groups', groups: a, per: b, icon: pick(r, ICONS) } : undefined,
    answer,
    wrong: [[a + b, t('It looks like the numbers were added. Multiplying means equal groups.', 'Il semble que les nombres ont été additionnés. Multiplier, c\'est faire des groupes égaux.'), 0], [a * (b + 1), t('It looks like one group too many was counted. Count again: ' + a + ' groups of ' + b + '.', 'Il semble qu\'un groupe de trop a été compté. Compte encore : ' + a + ' groupes de ' + b + '.'), 0], [a * (b - 1), t('It looks like one group too few was counted. Count again: ' + a + ' groups of ' + b + '.', 'Il semble qu\'un groupe de moins a été compté. Compte encore : ' + a + ' groupes de ' + b + '.'), 0]],
    steps: [t(`Think of ${a} equal groups of ${b}.`, `Pense à ${a} groupes égaux de ${b}.`), bi((f) => f.t(`${f.m(`${a} \\times ${b} = ${answer}`)}.`, `${f.m(`${a} \\times ${b} = ${answer}`)}.`))],
    nudge: t('Skip count: count by ' + b + ' a total of ' + a + ' times.', 'Compte par bonds : compte par ' + b + ', ' + a + ' fois.'),
    praise: t('Nice, you know that fact.', 'Bravo, tu connais ce fait.'),
  };
});

/** MS.G4.B2.2.b: related division facts */
export const divFacts4 = numGen('MS.G4.B2.2.b', (tier, r) => {
  const d = tier === 1 ? randInt(r, 2, 5) : randInt(r, 3, 10);
  const q = tier === 1 ? randInt(r, 2, 10) : randInt(r, 3, 10);
  const n = d * q;
  const story = tier === 3;
  return {
    prompt: story
      ? t(`${n} stickers are shared equally by ${d} children. How many stickers does each child get?`, `${n} autocollants sont partagés également entre ${d} enfants. Combien d'autocollants chaque enfant reçoit-il ?`)
      : bi((f) => `${f.t('What is', 'Combien font')} ${f.m(`${n} \\div ${d}`)} ? ${f.t('Think:', 'Pense :')} ${f.m(`${d} \\times \\square = ${n}`)}`),
    answer: q,
    wrong: [[n - d, t('It looks like the numbers were subtracted. Division asks how many equal groups fit.', 'Il semble que les nombres ont été soustraits. La division demande combien de groupes égaux on peut faire.'), 0], [n, t('It looks like the answer is the same as the start. Share it out into ' + d + ' equal groups.', 'Il semble que la réponse est la même qu\'au début. Partage-le en ' + d + ' groupes égaux.'), 0]],
    steps: [bi((f) => f.t(`Use the multiplication fact: ${f.m(`${d} \\times ${q} = ${n}`)}.`, `Utilise le fait de multiplication : ${f.m(`${d} \\times ${q} = ${n}`)}.`)), bi((f) => f.t(`So ${f.m(`${n} \\div ${d} = ${q}`)}.`, `Donc ${f.m(`${n} \\div ${d} = ${q}`)}.`))],
    nudge: t('Which number times ' + d + ' makes ' + n + '?', 'Quel nombre multiplié par ' + d + ' donne ' + n + ' ?'),
    praise: t('Nice, you used a multiplication fact.', 'Bravo, tu as utilisé un fait de multiplication.'),
  };
});

/** MS.G4.B2.3.a: multiply by 10, 100 and 1000; divide by 10 */
export const tenPowers4 = numGen('MS.G4.B2.3.a', (tier, r) => {
  if (tier === 3) {
    const q = randInt(r, 2, 99) * (r() < 0.5 ? 10 : 1);
    const n = q * 10;
    return {
      prompt: bi((f) => `${f.t('What is', 'Combien font')} ${f.m(`${f.n(n)} \\div 10`)} ?`),
      answer: q,
      wrong: [[n / 100, t('It looks like the number was divided by 100. Dividing by 10 moves each digit one place to the right.', 'Il semble que le nombre a été divisé par 100. Diviser par 10 déplace chaque chiffre d\'une position vers la droite.'), 0]].filter((w) => Number.isInteger(w[0] as number)) as [number, Text, number][],
      steps: [t('Dividing by 10 moves each digit one place to the right.', 'Diviser par 10 déplace chaque chiffre d\'une position vers la droite.'), bi((f) => f.t(`${f.N(n)} ÷ 10 = ${f.N(q)}.`, `${f.N(n)} ÷ 10 = ${f.N(q)}.`))],
      nudge: t('Each digit moves to the next smaller place.', 'Chaque chiffre passe à la position plus petite.'),
      praise: t('Nice, you moved the digits one place right.', 'Bravo, tu as déplacé les chiffres d\'une position vers la droite.'),
    };
  }
  const m = tier === 1 ? 10 : pick(r, [100, 1000]);
  const a = randInt(r, 2, 99);
  const answer = a * m;
  const zeros = String(m).length - 1;
  return {
    prompt: bi((f) => `${f.t('What is', 'Combien font')} ${f.m(`${a} \\times ${f.n(m)}`)} ?`),
    answer,
    wrong: [[a * (m / 10), t('It looks like one zero is missing. Count the zeros in ' + m + '.', 'Il semble qu\'il manque un zéro. Compte les zéros de ' + m + '.'), 0], [a * m * 10, t('It looks like one zero too many was added. Count the zeros in ' + m + '.', 'Il semble qu\'un zéro de trop a été ajouté. Compte les zéros de ' + m + '.'), 0]],
    steps: [t(`${m} has ${zeros} zero${zeros > 1 ? 's' : ''}. Each zero moves the digits one place to the left.`, `${m} a ${zeros} zéro${zeros > 1 ? 's' : ''}. Chaque zéro déplace les chiffres d'une position vers la gauche.`), bi((f) => f.t(`${f.m(`${a} \\times ${f.n(m)} = ${f.n(answer)}`)}.`, `${f.m(`${a} \\times ${f.n(m)} = ${f.n(answer)}`)}.`))],
    nudge: t('How many zeros does ' + m + ' have? Move the digits that many places left.', 'Combien de zéros ' + m + ' a-t-il ? Déplace les chiffres d\'autant de positions vers la gauche.'),
    praise: t('Nice, you counted the zeros.', 'Bravo, tu as compté les zéros.'),
  };
});

const tenthOf = (x: number): number => Math.round(x * 10) % 10;
/** The mistake of adding (or subtracting) the wholes and the tenths separately and never regrouping 10 tenths. */
const noRegroup = (a: number, b: number, sub: boolean): [number, Text, number][] => {
  const ta = tenthOf(a), tb = tenthOf(b);
  const crosses = sub ? ta < tb : ta + tb >= 10;
  if (!crosses) return [];
  const whole = sub ? Math.floor(a) - Math.floor(b) : Math.floor(a) + Math.floor(b);
  const tenths = sub ? Math.abs(ta - tb) : (ta + tb) % 10;
  return [[r6(whole + tenths / 10), t('It looks like the tenths were not regrouped. 10 tenths make 1 whole, so a whole must be traded.', 'Il semble que les dixièmes n\'ont pas été regroupés. 10 dixièmes font 1 entier, donc il faut échanger un entier.'), 0]];
};

/** MS.G4.B2.3.b: add and subtract decimal tenths in your head */
export const mentalTenths4 = numGen('MS.G4.B2.3.b', (tier, r) => {
  const sub = tier === 3 ? r() < 0.7 : r() < 0.4;
  let a: number, b: number;
  if (tier === 1) { a = randInt(r, 1, 5); b = randInt(r, 1, 9 - a); } // tenths only, no regrouping
  else if (tier === 2) { a = randInt(r, 11, 39) / 10; b = randInt(r, 1, 9) / 10; }
  else { a = randInt(r, 21, 69) / 10; b = randInt(r, 4, 19) / 10; }
  a = tier === 1 ? a / 10 : a; b = tier === 1 ? b / 10 : b;
  if (sub && a < b) [a, b] = [b, a];
  const answer = r6(sub ? a - b : a + b);
  const op = sub ? '-' : '+';
  return {
    prompt: bi((f) => `${f.t('Work it out in your head:', 'Calcule dans ta tête :')} ${f.m(`${f.n(a)} ${op} ${f.n(b)}`)}`),
    answer,
    wrong: noRegroup(a, b, sub),
    steps: [t('Think in tenths. 10 tenths make 1 whole.', 'Pense en dixièmes. 10 dixièmes font 1 entier.'), bi((f) => f.t(`${f.m(`${f.n(a)} ${op} ${f.n(b)} = ${f.n(answer)}`)}.`, `${f.m(`${f.n(a)} ${op} ${f.n(b)} = ${f.n(answer)}`)}.`))],
    nudge: t('Change both numbers to tenths: for example 1.4 is 14 tenths.', 'Change les deux nombres en dixièmes : par exemple 1,4 vaut 14 dixièmes.'),
    praise: t('Nice, you worked in tenths.', 'Bravo, tu as travaillé en dixièmes.'),
  };
});

/** MS.G4.B2.4.a: add and subtract whole numbers up to 10 000 */
export const addSub4 = numGen('MS.G4.B2.4.a', (tier, r) => {
  const sub = tier === 1 ? r() < 0.5 : tier === 3 ? true : r() < 0.4;
  if (!sub) {
    const a = randInt(r, tier === 1 ? 100 : 1000, tier === 1 ? 600 : 5900), b = randInt(r, tier === 1 ? 100 : 1000, tier === 1 ? 399 : 3900);
    const len = String(a + b).length;
    const answer = a + b;
    return {
      prompt: bi((f) => `${f.t('Find', 'Trouve')} ${f.m(`${f.n(a)} + ${f.n(b)}`)}.`),
      answer,
      wrong: [[digitwise(a, b, len, (x, y) => (x + y) % 10), t('It looks like the tens (or hundreds) that were carried got lost. Regroup when a place adds to 10 or more.', 'Il semble que les dizaines (ou centaines) retenues ont été perdues. Regroupe quand une position fait 10 ou plus.'), 1]],
      steps: [t('Line up the places. Add the ones first, then the tens, the hundreds and the thousands.', 'Aligne les positions. Additionne d\'abord les unités, puis les dizaines, les centaines et les milliers.'), t('When a place adds to 10 or more, regroup: carry 1 to the next place.', 'Quand une position fait 10 ou plus, regroupe : retiens 1 pour la position suivante.'), bi((f) => f.t(`${f.m(`${f.n(a)} + ${f.n(b)} = ${f.n(answer)}`)}.`, `${f.m(`${f.n(a)} + ${f.n(b)} = ${f.n(answer)}`)}.`))],
      nudge: t('Start with the ones. Do any places add to 10 or more?', 'Commence par les unités. Y a-t-il des positions qui font 10 ou plus ?'),
      praise: t('Nice, you regrouped when you needed to.', 'Bravo, tu as regroupé quand il le fallait.'),
    };
  }
  let a = tier === 3 ? pick(r, [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 5000, 6003]) : randInt(r, 300, 900);
  if (tier === 2) a = randInt(r, 2000, 9999);
  const b = randInt(r, tier === 3 ? 101 : 100, Math.max(tier === 3 ? 102 : 101, a - 1 > 3999 ? 3999 : a - 1));
  const answer = a - b;
  const len = String(a).length;
  return {
    prompt: bi((f) => `${f.t('Find', 'Trouve')} ${f.m(`${f.n(a)} - ${f.n(b)}`)}.`),
    answer,
    wrong: [[digitwise(a, b, len, (x, y) => Math.abs(x - y)), t('It looks like the smaller digit was taken from the bigger one in each place. Regroup (borrow) from the next place instead.', 'Il semble que le plus petit chiffre a été soustrait du plus grand dans chaque position. Regroupe plutôt (emprunte) à la position suivante.'), 1]],
    steps: [t('Line up the places. Start with the ones.', 'Aligne les positions. Commence par les unités.'), t('If the top digit is smaller, regroup: borrow 1 from the next place to the left.', 'Si le chiffre du haut est plus petit, regroupe : emprunte 1 à la position de gauche.'), bi((f) => f.t(`${f.m(`${f.n(a)} - ${f.n(b)} = ${f.n(answer)}`)}.`, `${f.m(`${f.n(a)} - ${f.n(b)} = ${f.n(answer)}`)}.`)), ],
    nudge: t('Start with the ones. Is the top digit big enough? If not, regroup.', 'Commence par les unités. Le chiffre du haut est-il assez grand ? Sinon, regroupe.'),
    praise: t('Nice, you regrouped to subtract.', 'Bravo, tu as regroupé pour soustraire.'),
  };
});

/** MS.G4.B2.4.b: add and subtract decimal tenths with an algorithm */
export const addSubTenths4 = numGen('MS.G4.B2.4.b', (tier, r) => {
  const sub = r() < 0.5;
  let a = randInt(r, tier === 1 ? 31 : 121, tier === 1 ? 99 : 599) / 10, b = randInt(r, tier === 1 ? 11 : 31, tier === 1 ? 59 : 489) / 10;
  if (tier === 1) { const ta = Math.round(a * 10) % 10, tb = Math.round(b * 10) % 10; if (sub ? ta < tb : ta + tb >= 10) b = Math.floor(b) + (sub ? ta : 9 - ta) / 10; }
  if (sub && a < b) [a, b] = [b, a];
  if (sub && a === b) a = r6(a + 0.1);
  const answer = r6(sub ? a - b : a + b);
  const op = sub ? '-' : '+';
  const tenthsOnly = (x: number, y: number) => r6(Math.floor(x) + Math.floor(y) + ((Math.round(x * 10) % 10) + (Math.round(y * 10) % 10)) % 10 / 10);
  return {
    prompt: bi((f) => `${f.t('Find', 'Trouve')} ${f.m(`${f.n(a)} ${op} ${f.n(b)}`)}. ${f.t('Line up the decimal points.', 'Aligne les virgules.')}`),
    answer,
    wrong: sub ? [] : [[tenthsOnly(a, b), t('It looks like the tenths carried over to the ones got lost. Regroup 10 tenths as 1 whole.', 'Il semble que les dixièmes retenus pour les unités ont été perdus. Regroupe 10 dixièmes en 1 entier.'), 1]],
    steps: [t('Line up the decimal points so tenths are under tenths.', 'Aligne les virgules pour que les dixièmes soient sous les dixièmes.'), t('Add or subtract the tenths first. Regroup if you need to.', 'Additionne ou soustrais d\'abord les dixièmes. Regroupe au besoin.'), bi((f) => f.t(`${f.m(`${f.n(a)} ${op} ${f.n(b)} = ${f.n(answer)}`)}.`, `${f.m(`${f.n(a)} ${op} ${f.n(b)} = ${f.n(answer)}`)}.`))],
    nudge: t('Write the numbers one above the other with the points lined up.', 'Écris les nombres l\'un sous l\'autre, virgules alignées.'),
    praise: t('Nice, you lined up the decimal points.', 'Bravo, tu as aligné les virgules.'),
  };
});

/** MS.G4.B2.5.a: multiply a two- or three-digit number by a one-digit number (area model) */
export const multiplyArea4 = numGen('MS.G4.B2.5.a', (tier, r) => {
  if (tier === 3) {
    const m = pick(r, [10, 100, 1000]);
    const n = randInt(r, 12, 99);
    const answer = n * m;
    return {
      prompt: bi((f) => f.t(`A box holds ${f.N(n)} pencils. How many pencils are in ${f.N(m)} boxes?`, `Une boîte contient ${f.N(n)} crayons. Combien de crayons y a-t-il dans ${f.N(m)} boîtes ?`)),
      category: 'AP' as const,
      answer,
      wrong: [[n * (m / 10), t('It looks like one zero is missing. Count the zeros in ' + m + '.', 'Il semble qu\'il manque un zéro. Compte les zéros de ' + m + '.'), 0]] as [number, Text, number][],
      steps: [bi((f) => f.t(`Multiply ${f.N(n)} by ${f.N(m)}.`, `Multiplie ${f.N(n)} par ${f.N(m)}.`)), bi((f) => f.t(`Move the digits left by the zeros in ${m}: ${f.N(answer)}.`, `Déplace les chiffres vers la gauche d'autant de zéros que ${m} : ${f.N(answer)}.`))],
      nudge: t('Multiplying by ' + m + ' moves each digit to the left. How many places?', 'Multiplier par ' + m + ' déplace chaque chiffre vers la gauche. De combien de positions ?'),
      praise: t('Nice, you moved the digits to the left.', 'Bravo, tu as déplacé les chiffres vers la gauche.'),
    };
  }
  const d = randInt(r, 3, 9);
  const n = tier === 1 ? randInt(r, 12, 49) : randInt(r, 112, 499);
  const parts = digitsOf(n, String(n).length).map((x, i, arr) => x * 10 ** (arr.length - 1 - i)).filter((x) => x > 0);
  const answer = n * d;
  const partial = parts.map((p) => p * d);
  return {
    prompt: bi((f) => `${f.t('Use an area model to find', 'Utilise un modèle d\'aire pour trouver')} ${f.m(`${n} \\times ${d}`)}.`),
    answer,
    wrong: [[parts.slice(0, -1).reduce((s, p) => s + p * d, 0) + parts[parts.length - 1]!, t('It looks like the last part was not multiplied. Every part of the number gets multiplied by ' + d + '.', 'Il semble que la dernière partie n\'a pas été multipliée. Chaque partie du nombre est multipliée par ' + d + '.'), 1]],
    steps: [t(`Break ${n} into ${parts.join(' + ')}.`, `Sépare ${n} en ${parts.join(' + ')}.`), t(`Multiply each part by ${d}: ${partial.join(' and ')}.`, `Multiplie chaque partie par ${d} : ${partial.join(' et ')}.`), t(`Add the pieces: ${partial.join(' + ')} = ${answer}.`, `Additionne les morceaux : ${partial.join(' + ')} = ${answer}.`)],
    nudge: t('Split the big number into tens and ones (and hundreds). Multiply each piece.', 'Sépare le grand nombre en dizaines et unités (et centaines). Multiplie chaque morceau.'),
    praise: t('Nice, you multiplied each part.', 'Bravo, tu as multiplié chaque partie.'),
  };
});

/** MS.G4.B2.6.a: divide a two- or three-digit number by a one-digit number */
export const divide4 = numGen('MS.G4.B2.6.a', (tier, r) => {
  const d = randInt(r, 2, tier === 1 ? 5 : 9);
  const q = tier === 1 ? randInt(r, 11, 49) : randInt(r, 21, tier === 2 ? 99 : 190);
  const n = q * d;
  return {
    prompt: bi((f) => `${f.t('Find', 'Trouve')} ${f.m(`${f.n(n)} \\div ${d}`)}.`),
    answer: q,
    wrong: [[n - d, t('It looks like the numbers were subtracted. Share the number into ' + d + ' equal groups.', 'Il semble que les nombres ont été soustraits. Partage le nombre en ' + d + ' groupes égaux.'), 0]],
    steps: [t(`Think: ${d} times what number makes ${n}? Split ${n} into parts that ${d} goes into.`, `Pense : ${d} fois quel nombre donne ${n} ? Sépare ${n} en parties dans lesquelles ${d} entre.`), bi((f) => f.t(`${f.m(`${f.n(n)} \\div ${d} = ${q}`)}. Check: ${f.m(`${q} \\times ${d} = ${n}`)}.`, `${f.m(`${f.n(n)} \\div ${d} = ${q}`)}. Vérifie : ${f.m(`${q} \\times ${d} = ${n}`)}.`))],
    nudge: t('Break the number into easy parts, like tens, that ' + d + ' goes into.', 'Sépare le nombre en parties faciles, comme des dizaines, dans lesquelles ' + d + ' entre.'),
    praise: t('Nice, you checked with multiplication.', 'Bravo, tu as vérifié avec la multiplication.'),
  };
});

/** MS.G4.B2.6.b: division with a remainder written as a fraction */
export const divideRemainder4: Generator = (tier, seed) => {
  const r = makeRng(seed);
  const d = tier === 1 ? randInt(r, 2, 5) : randInt(r, 2, 9);
  let q = tier === 3 ? randInt(r, 12, 90) : randInt(r, 2, 15);
  let rem = randInt(r, 1, d - 1);
  const n = q * d + rem;
  q = Math.floor(n / d); rem = n % d;
  const story = tier >= 2;
  return build({
    skill: 'MS.G4.B2.6.b', tier, seed, category: story ? 'AP' : 'KU', format: 'mixed',
    prompt: story
      ? bi((f) => f.t(`${f.N(n)} metres of ribbon are cut into ${d} equal pieces. How long is each piece? Write a mixed number.`, `${f.N(n)} mètres de ruban sont coupés en ${d} morceaux égaux. Quelle est la longueur de chaque morceau ? Écris un nombre fractionnaire.`))
      : bi((f) => `${f.t('Find', 'Trouve')} ${f.m(`${f.n(n)} \\div ${d}`)}. ${f.t('Write the leftover as a fraction.', 'Écris le reste sous forme de fraction.')}`),
    answer: { kind: 'mixed', whole: q, n: rem, d },
    steps: [
      bi((f) => f.t(`${f.m(`${f.n(n)} \\div ${d} = ${q}`)} with ${rem} left over.`, `${f.m(`${f.n(n)} \\div ${d} = ${q}`)}, reste ${rem}.`)),
      t(`Share the leftover ${rem} among ${d}: each gets ${tex(frac(rem, d))}.`, `Partage le reste ${rem} entre ${d} : chacun reçoit ${tex(frac(rem, d))}.`),
      t(`The answer is ${q} and ${tex(frac(rem, d))}.`, `La réponse est ${q} et ${tex(frac(rem, d))}.`),
    ],
    nudge: t('Divide first. What is left over? Put the leftover over the number you divided by.', 'Divise d\'abord. Que reste-t-il ? Mets le reste sur le nombre par lequel tu as divisé.'),
    stepHint: t(`Find how many whole groups of ${d} fit, and what is left.`, `Trouve combien de groupes entiers de ${d} entrent, et ce qui reste.`),
    wrong: q === d ? [] : [{ answer: { kind: 'mixed', whole: q, n: rem, d: q }, stepIndex: 1, why: t('It looks like the leftover was put over the answer. The bottom number is what you divided by.', 'Il semble que le reste a été mis sur la réponse. Le nombre du bas est celui par lequel tu as divisé.') }],
    praise: t('Nice, you shared the leftover.', 'Bravo, tu as partagé le reste.'),
  });
};

/** MS.G4.B2.7.a: repeated addition of a unit fraction is multiplication */
export const unitFractions4: Generator = (tier, seed) => {
  const r = makeRng(seed);
  const d = pick(r, [2, 3, 4, 5, 6, 8, 10]);
  const n = tier === 1 ? randInt(r, 2, 4) : tier === 2 ? randInt(r, 2, d - 1 > 2 ? d - 1 : 3) : randInt(r, d + 1, d + 5);
  const sum = Array.from({ length: n }, () => frac(1, d)).join(' + ');
  if (tier === 1) {
    return build({
      skill: 'MS.G4.B2.7.a', tier, seed, category: 'KU', format: 'number',
      prompt: t(`${tex(`${sum} = \\square \\times ${frac(1, d)}`)} What number goes in the box?`, `${tex(`${sum} = \\square \\times ${frac(1, d)}`)} Quel nombre va dans la case ?`),
      answer: { kind: 'number', value: n },
      steps: [t(`Count how many times ${tex(frac(1, d))} is added.`, `Compte combien de fois ${tex(frac(1, d))} est ajouté.`), t(`It is added ${n} times, so the box is ${n}.`, `Il est ajouté ${n} fois, donc la case vaut ${n}.`)],
      nudge: t('How many fractions are being added?', 'Combien de fractions sont additionnées ?'),
      stepHint: t('Count the fractions in the sum.', 'Compte les fractions de la somme.'),
      wrong: [{ answer: { kind: 'number', value: d }, stepIndex: 0, why: t('It looks like the bottom number was used. Count how many fractions are added instead.', 'Il semble que le nombre du bas a été utilisé. Compte plutôt combien de fractions sont additionnées.') }],
      praise: t('Nice, you counted the repeated fractions.', 'Bravo, tu as compté les fractions répétées.'),
    });
  }
  return build({
    skill: 'MS.G4.B2.7.a', tier, seed, category: 'KU', format: 'fraction',
    prompt: t(`What is ${tex(`${n} \\times ${frac(1, d)}`)}?`, `Combien font ${tex(`${n} \\times ${frac(1, d)}`)} ?`),
    answer: { kind: 'fraction', n, d },
    steps: [t(`${tex(`${n} \\times ${frac(1, d)}`)} means ${tex(frac(1, d))} added ${n} times.`, `${tex(`${n} \\times ${frac(1, d)}`)} veut dire ${tex(frac(1, d))} additionné ${n} fois.`), t(`${n} pieces of size ${tex(frac(1, d))} make ${tex(frac(n, d))}.`, `${n} morceaux de ${tex(frac(1, d))} font ${tex(frac(n, d))}.`)],
    nudge: t('Add the same unit fraction that many times. The bottom number stays the same.', 'Additionne la même fraction unitaire autant de fois. Le nombre du bas reste le même.'),
    stepHint: t('Count the unit fractions. Only the top number changes.', 'Compte les fractions unitaires. Seul le nombre du haut change.'),
    wrong: [{ answer: { kind: 'fraction', n, d: n * d }, stepIndex: 1, why: t('It looks like the bottom numbers were multiplied. The size of the pieces stays the same, so the bottom stays ' + d + '.', 'Il semble que les nombres du bas ont été multipliés. La taille des morceaux reste la même, donc le bas reste ' + d + '.') }],
    praise: t('Nice, the bottom number stayed the same.', 'Bravo, le nombre du bas est resté le même.'),
  });
};

/** MS.G4.B2.8.a: whole-number rates */
export const rates4 = numGen('MS.G4.B2.8.a', (tier, r) => {
  const per = randInt(r, 2, tier === 1 ? 5 : 9);
  const k = randInt(r, 3, tier === 1 ? 6 : 9);
  const answer = per * k;
  if (tier === 3) {
    const unit = randInt(r, 2, 9), have = randInt(r, 2, 4), want = randInt(r, 5, 9);
    const total = unit * have;
    return {
      prompt: bi((f) => f.t(`${have} notebooks cost ${f.D(total)}. Each notebook costs the same. How much do ${want} notebooks cost?`, `${have} cahiers coûtent ${f.D(total)}. Chaque cahier coûte le même prix. Combien coûtent ${want} cahiers ?`)),
      category: 'AP' as const,
      answer: unit * want,
      wrong: [[total + want, t('It looks like the numbers were added. Find the cost of one notebook first.', 'Il semble que les nombres ont été additionnés. Trouve d\'abord le prix d\'un cahier.'), 0]],
      steps: [bi((f) => f.t(`One notebook costs ${f.D(total)} ÷ ${have} = ${f.D(unit)}.`, `Un cahier coûte ${f.D(total)} ÷ ${have} = ${f.D(unit)}.`)), bi((f) => f.t(`${want} notebooks cost ${want} × ${f.D(unit)} = ${f.D(unit * want)}.`, `${want} cahiers coûtent ${want} × ${f.D(unit)} = ${f.D(unit * want)}.`))],
      nudge: t('Find the cost of one notebook first.', 'Trouve d\'abord le prix d\'un cahier.'),
      praise: t('Nice, you found the cost of one first.', 'Bravo, tu as d\'abord trouvé le prix d\'un seul.'),
    };
  }
  return {
    prompt: tier === 1
      ? t(`Each bag has ${per} apples. How many apples are in ${k} bags?`, `Chaque sac contient ${per} pommes. Combien y a-t-il de pommes dans ${k} sacs ?`)
      : t(`A turtle walks ${per} metres each minute. How far does it walk in ${k} minutes?`, `Une tortue marche ${per} mètres par minute. Quelle distance parcourt-elle en ${k} minutes ?`),
    category: 'AP' as const,
    visual: tier === 1 ? { type: 'groups' as const, groups: k, per, icon: 'apple' as const } : undefined,
    answer,
    wrong: [[per + k, t('It looks like the numbers were added. A rate means the same amount, again and again.', 'Il semble que les nombres ont été additionnés. Un taux veut dire la même quantité, encore et encore.'), 0]],
    steps: [t(`Each one is ${per}. Do it ${k} times.`, `Chacun est ${per}. Fais-le ${k} fois.`), bi((f) => f.t(`${f.m(`${k} \\times ${per} = ${answer}`)}.`, `${f.m(`${k} \\times ${per} = ${answer}`)}.`))],
    nudge: t('The same amount happens again and again. Which operation fits?', 'La même quantité revient encore et encore. Quelle opération convient ?'),
    praise: t('Nice, you multiplied the rate.', 'Bravo, tu as multiplié le taux.'),
  };
});

export const GENERATORS_G4: Record<string, Generator> = {
  ...GENERATORS_G4C,
  ...GENERATORS_G4D,
  ...GENERATORS_G4E,
  ...GENERATORS_G4F,
  'MS.G4.B1.1.a': readBlocks4,
  'MS.G4.B1.1.b': composeWhole4,
  'MS.G4.B1.2.a': compareWhole4,
  'MS.G4.B1.3.a': roundWhole4,
  'MS.G4.B1.4.a': nameFraction4,
  'MS.G4.B1.5.a': compareFractions4,
  'MS.G4.B1.6.a': countFractions4,
  'MS.G4.B1.7.a': readTenths4,
  'MS.G4.B1.7.b': compareTenths4,
  'MS.G4.B1.8.a': roundDecimal4,
  'MS.G4.B1.9.a': fractionDecimal4,
  'MS.G4.B2.1.a': properties4,
  'MS.G4.B2.2.a': facts4,
  'MS.G4.B2.2.b': divFacts4,
  'MS.G4.B2.3.a': tenPowers4,
  'MS.G4.B2.3.b': mentalTenths4,
  'MS.G4.B2.4.a': addSub4,
  'MS.G4.B2.4.b': addSubTenths4,
  'MS.G4.B2.5.a': multiplyArea4,
  'MS.G4.B2.6.a': divide4,
  'MS.G4.B2.6.b': divideRemainder4,
  'MS.G4.B2.7.a': unitFractions4,
  'MS.G4.B2.8.a': rates4,
};
