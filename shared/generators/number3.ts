// Grade 3 Number strand (B): whole numbers to 1000, fair shares and fractions, multiplication facts of 2, 5 and 10, and addition and subtraction to 1000.
// Written for young readers: short sentences, one idea per question, and a picture wherever one helps.
import { makeRng, pick, randInt, shuffle } from '../rng.js';
import type { Generator, Text } from '../items/types.js';
import { bi, numGen } from './dsl.js';
import { build, frac, t, tex } from './kit.js';

const SYMS = ['<', '>', '='] as const;
const symOptions: Text[] = SYMS.map((s) => t(tex(s), tex(s)));
const symIdx = (a: number, b: number): number => (a < b ? 0 : a > b ? 1 : 2);
const ICONS = ['apple', 'star', 'dot'] as const;
const THINGS: [string, string][] = [['stickers', 'autocollants'], ['marbles', 'billes'], ['cookies', 'biscuits'], ['pencils', 'crayons'], ['shells', 'coquillages'], ['stamps', 'timbres']];

/** MS.G3.B1.1.a: read base-ten blocks (hundreds, tens, ones) */
export const readBlocks3 = numGen('MS.G3.B1.1.a', (tier, r) => {
  const h = randInt(r, 1, tier === 1 ? 4 : 9);
  const te = randInt(r, tier === 1 ? 1 : 0, 9);
  const o = randInt(r, tier === 1 ? 1 : 0, 9);
  const base = h * 100 + te * 10 + o;
  const extra = tier === 3 ? pick(r, [100, 10] as const) : 0;
  const answer = base + (extra && (extra === 100 ? h < 9 : te < 9) ? extra : 0);
  const added = answer - base;
  const extraEn = added === 100 ? 'one more hundred' : 'one more ten';
  const extraFr = added === 100 ? 'une centaine de plus' : 'une dizaine de plus';
  return {
    prompt: added
      ? t(`The blocks show a number. Add ${extraEn}. What is the new number?`, `Les blocs montrent un nombre. Ajoute ${extraFr}. Quel est le nouveau nombre ?`)
      : t('What number do the blocks show?', 'Quel nombre les blocs montrent-ils ?'),
    visual: { type: 'baseTen', thousands: 0, hundreds: h, tens: te, ones: o },
    answer,
    wrong: [
      [h + te + o + (added ? 1 : 0), t('It looks like the blocks were counted one by one. Each kind of block is worth a different amount.', 'Il semble que les blocs ont été comptés un par un. Chaque sorte de bloc vaut une quantité différente.'), 0],
      ...(te && o ? [] : [[Number(`${h}${te}${o}`.replace(/0/g, '')), t('It looks like an empty place was skipped. A place with no blocks still needs a 0.', 'Il semble qu\'une position vide a été sautée. Une position sans bloc a quand même besoin d\'un 0.'), 1] as [number, Text, number]]),
    ],
    steps: [
      t('A flat is 100, a rod is 10 and a small cube is 1.', 'Une plaque vaut 100, une barre vaut 10 et un petit cube vaut 1.'),
      bi((f) => f.t(`${h} hundreds, ${te} tens and ${o} ones make ${f.N(base)}.`, `${h} centaines, ${te} dizaines et ${o} unités font ${f.N(base)}.`)),
      ...(added ? [bi((f) => f.t(`Now add ${f.N(added)}: ${f.N(base)} + ${f.N(added)} = ${f.N(answer)}.`, `Ajoute maintenant ${f.N(added)} : ${f.N(base)} + ${f.N(added)} = ${f.N(answer)}.`))] : []),
    ],
    nudge: t('Count each kind of block, from the biggest to the smallest. What is each kind worth?', 'Compte chaque sorte de bloc, du plus gros au plus petit. Combien vaut chaque sorte ?'),
    stepHint: t('A flat is 100, a rod is 10 and a small cube is 1.', 'Une plaque vaut 100, une barre vaut 10 et un petit cube vaut 1.'),
    praise: t('Nice, you counted each kind of block.', 'Bravo, tu as compté chaque sorte de bloc.'),
  };
});

/** MS.G3.B1.1.b: write a number from its parts, holding an empty place with 0 */
export const composeWhole3 = numGen('MS.G3.B1.1.b', (tier, r) => {
  const names = [['hundreds', 'centaines'], ['tens', 'dizaines'], ['ones', 'unités']] as const;
  const digits = [randInt(r, 1, 9), randInt(r, 0, 9), randInt(r, 0, 9)];
  if (tier >= 2) digits[randInt(r, 1, 2)] = 0;
  if (tier === 3) digits[2] = 0;
  const value = digits[0]! * 100 + digits[1]! * 10 + digits[2]!;
  const parts = digits.map((d, i) => (d ? ([d, names[i]![0], names[i]![1]] as [number, string, string]) : null)).filter((x): x is [number, string, string] => x !== null);
  const noZero = Number(digits.filter((d) => d !== 0).join(''));
  if (tier === 3 && r() < 0.5) {
    const tens = Math.floor(value / 10);
    return {
      prompt: bi((f) => f.t(`How many tens are in ${f.N(value)}?`, `Combien y a-t-il de dizaines dans ${f.N(value)} ?`)),
      answer: tens,
      wrong: [[Math.floor(value / 100), t('It looks like hundreds were counted. A ten is smaller than a hundred, so there are more of them.', 'Il semble que des centaines ont été comptées. Une dizaine est plus petite qu\'une centaine, donc il y en a plus.'), 0]],
      steps: [bi((f) => f.t(`10 tens make 1 hundred. Divide ${f.N(value)} by 10.`, `10 dizaines font 1 centaine. Divise ${f.N(value)} par 10.`)), bi((f) => f.t(`${f.N(value)} ÷ 10 = ${tens}.`, `${f.N(value)} ÷ 10 = ${tens}.`))],
      nudge: t('How many tens make one hundred? Use that to count.', 'Combien de dizaines font une centaine ? Sers-toi-en pour compter.'),
      praise: t('Nice, you used 10 as the unit.', 'Bravo, tu as utilisé 10 comme unité.'),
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
    stepHint: t('Write the parts from hundreds to ones. Put a 0 where a place is missing.', 'Écris les parties des centaines aux unités. Mets un 0 là où une position manque.'),
    praise: t('Nice, you held the empty place with a 0.', 'Bravo, tu as tenu la position vide avec un 0.'),
  };
});

/** MS.G3.B1.2.a: compare and order whole numbers to 1000 */
export const compareWhole3: Generator = (tier, seed) => {
  const r = makeRng(seed);
  if (tier === 3) {
    const base = randInt(r, 1, 8) * 100;
    const vals = new Set<number>();
    while (vals.size < 4) vals.add(base + randInt(r, 0, 9) * 10 + randInt(r, 0, 9));
    const list = [...vals];
    const idx = list.map((_, i) => i).sort((i, j) => list[i]! - list[j]!);
    return build({
      skill: 'MS.G3.B1.2.a', tier, seed, category: 'TH', format: 'order',
      prompt: t('Put these numbers in order from least to greatest.', 'Place ces nombres en ordre, du plus petit au plus grand.'),
      options: list.map((v) => bi((f) => f.N(v))),
      answer: { kind: 'order', order: idx },
      steps: [t('The hundreds match, so compare the tens. If they match, compare the ones.', 'Les centaines sont pareilles, alors compare les dizaines. Si elles sont pareilles, compare les unités.'), bi((f) => f.t('In order: ', 'En ordre : ') + idx.map((i) => f.N(list[i]!)).join(f.t(', ', ' ; ')))],
      nudge: t('Compare from the left. When the digits match, move to the next place.', 'Compare à partir de la gauche. Quand les chiffres sont pareils, passe à la position suivante.'),
      stepHint: t('Find the first place where the numbers are different.', 'Trouve la première position où les nombres sont différents.'),
      praise: t('Nice, you compared place by place.', 'Bravo, tu as comparé position par position.'),
    });
  }
  let a: number, b: number;
  if (tier === 1) { a = randInt(r, 100, 999); do { b = randInt(r, 100, 999); } while (Math.floor(a / 100) === Math.floor(b / 100)); }
  else { a = randInt(r, 1, 9) * 100 + randInt(r, 0, 99); b = a + pick(r, [-1, 1]) * randInt(r, 1, 40); if (r() < 0.15) b = a; }
  const idx = symIdx(a, b);
  return build({
    skill: 'MS.G3.B1.2.a', tier, seed, category: 'KU', format: 'choice',
    prompt: bi((f) => `${f.t('Which symbol makes this true?', 'Quel symbole rend cela vrai ?')} ${f.m(`${f.n(a)} \\ ? \\ ${f.n(b)}`)}`),
    options: symOptions,
    answer: { kind: 'choice', index: idx },
    steps: [t('Line the digits up by place. Start at the hundreds.', 'Aligne les chiffres par position. Commence par les centaines.'), t('The first place where the digits are different shows which number is greater.', 'La première position où les chiffres sont différents montre quel nombre est le plus grand.')],
    nudge: t('Compare the digits from the left. Where are they first different?', 'Compare les chiffres à partir de la gauche. Où sont-ils d\'abord différents ?'),
    stepHint: t('Start with the hundreds.', 'Commence par les centaines.'),
    wrong: idx === 2 ? [] : [{ answer: { kind: 'choice', index: idx === 0 ? 1 : 0 }, stepIndex: 1, why: t('It looks like the symbol points the wrong way. The open side of the symbol faces the greater number.', 'Il semble que le symbole est tourné dans le mauvais sens. Le côté ouvert du symbole fait face au plus grand nombre.') }],
    praise: t('Nice, you found the first place that is different.', 'Bravo, tu as trouvé la première position différente.'),
  });
};

/** MS.G3.B1.3.a: round to the nearest ten or hundred */
export const round3 = numGen('MS.G3.B1.3.a', (tier, r) => {
  const unit = tier === 1 ? 10 : tier === 2 ? 100 : pick(r, [10, 100] as const);
  const names = unit === 10 ? ['ten', 'dizaine', 'à la dizaine près'] : ['hundred', 'centaine', 'à la centaine près'];
  const n = randInt(r, 1, 9) * 100 + randInt(r, 0, 9) * 10 + randInt(r, 0, 9);
  const x = r() < 0.25 ? Math.floor(n / unit) * unit + unit / 2 : n;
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

/** MS.G3.B1.4.a: count to 1000, including by 50s, 100s and 200s */
export const skipCount3 = numGen('MS.G3.B1.4.a', (tier, r) => {
  const step = tier === 1 ? pick(r, [50, 100] as const) : pick(r, [50, 100, 200] as const);
  const start = tier === 1 ? randInt(r, 0, 4) * step : randInt(r, 0, 5) * 50;
  const len = 5;
  const seq = Array.from({ length: len }, (_, i) => start + i * step);
  const gap = tier === 1 ? len - 1 : randInt(r, 1, len - 1);
  const answer = seq[gap]!;
  return {
    prompt: bi((f) => `${f.t('What number is missing?', 'Quel nombre manque ?')} ${f.m(seq.map((v, i) => (i === gap ? '\\square' : f.n(v))).join(',\\ '))}`),
    answer,
    wrong: [[answer + step, t('It looks like the count jumped too far. Check how much the numbers go up each time.', 'Il semble que le compte a sauté trop loin. Vérifie de combien les nombres montent chaque fois.'), 0], [answer - step / 2, t('It looks like the jump was cut in half. Use the same jump each time.', 'Il semble que le bond a été coupé en deux. Utilise le même bond chaque fois.'), 0]],
    steps: [
      bi((f) => f.t(`Look at two numbers next to each other: ${f.N(seq[0]!)} to ${f.N(seq[1]!)} is a jump of ${f.N(step)}.`, `Regarde deux nombres côte à côte : de ${f.N(seq[0]!)} à ${f.N(seq[1]!)}, c'est un bond de ${f.N(step)}.`)),
      bi((f) => f.t(`Add ${f.N(step)} to the number before the gap: ${f.N(seq[gap - 1]!)} + ${f.N(step)} = ${f.N(answer)}.`, `Ajoute ${f.N(step)} au nombre avant le trou : ${f.N(seq[gap - 1]!)} + ${f.N(step)} = ${f.N(answer)}.`)),
    ],
    nudge: t('How much does the count go up each time?', 'De combien le compte monte-t-il chaque fois ?'),
    stepHint: t('Find the jump between two numbers that are next to each other.', 'Trouve le bond entre deux nombres côte à côte.'),
    praise: t('Nice, you found the jump.', 'Bravo, tu as trouvé le bond.'),
  };
});

/** MS.G3.B1.5.a: place value of a digit */
export const placeValue3 = numGen('MS.G3.B1.5.a', (tier, r) => {
  const d = [randInt(r, 1, 9), randInt(r, 1, 9), randInt(r, 1, 9)];
  const n = d[0]! * 100 + d[1]! * 10 + d[2]!;
  const pos = tier === 1 ? pick(r, [0, 2] as const) : randInt(r, 0, 2);
  const unit = [100, 10, 1][pos]!;
  const names = [['hundreds', 'centaines'], ['tens', 'dizaines'], ['ones', 'unités']][pos]!;
  const value = d[pos]! * unit;
  if (tier === 3 && r() < 0.5) {
    const k = randInt(r, 2, 9);
    const big = k * 100 + d[1]! * 10 + d[2]!;
    return {
      prompt: bi((f) => f.t(`Which number has ${k} hundreds, ${d[1]} tens and ${d[2]} ones: ${f.N(big)} or ${f.N(Number(`${d[1]}${k}${d[2]}`))}? Type the right one.`, `Quel nombre a ${k} centaines, ${d[1]} dizaines et ${d[2]} unités : ${f.N(big)} ou ${f.N(Number(`${d[1]}${k}${d[2]}`))} ? Écris le bon.`)),
      answer: big,
      wrong: [[Number(`${d[1]}${k}${d[2]}`), t('It looks like the digits were put in the wrong places. The hundreds come first.', 'Il semble que les chiffres ont été mis aux mauvaises positions. Les centaines viennent d\'abord.'), 0]],
      steps: [t('Write the hundreds digit first, then the tens digit, then the ones digit.', 'Écris d\'abord le chiffre des centaines, puis celui des dizaines, puis celui des unités.'), bi((f) => f.t(`The number is ${f.N(big)}.`, `Le nombre est ${f.N(big)}.`))],
      nudge: t('Which digit goes in the hundreds place?', 'Quel chiffre va à la position des centaines ?'),
      praise: t('Nice, every digit went in its place.', 'Bravo, chaque chiffre est à sa place.'),
    };
  }
  return {
    prompt: bi((f) => f.t(`In ${f.N(n)}, what is the value of the digit ${d[pos]} (in the ${names[0]} place)?`, `Dans ${f.N(n)}, quelle est la valeur du chiffre ${d[pos]} (à la position des ${names[1]}) ?`)),
    answer: value,
    wrong: [[d[pos]!, t('It looks like the digit was used on its own. A digit is worth more in a bigger place.', 'Il semble que le chiffre a été utilisé seul. Un chiffre vaut plus dans une plus grande position.'), 0]],
    steps: [t(`The digit is in the ${names[0]} place, so it counts in ${names[0]}.`, `Le chiffre est à la position des ${names[1]}, donc il compte en ${names[1]}.`), bi((f) => f.t(`${d[pos]} ${names[0]} = ${f.N(value)}.`, `${d[pos]} ${names[1]} = ${f.N(value)}.`))],
    nudge: t('Which place is the digit in? That tells you what each one is worth.', 'À quelle position est le chiffre ? Cela te dit ce que vaut chacun.'),
    praise: t('Nice, you used the place to find the value.', 'Bravo, tu as utilisé la position pour trouver la valeur.'),
  };
});

/** MS.G3.B1.6.a: fair shares of up to 20 items */
export const fairShare3 = numGen('MS.G3.B1.6.a', (tier, r) => {
  const sharers = tier === 1 ? pick(r, [2, 4, 5] as const) : pick(r, [2, 3, 4, 5, 6, 8, 10] as const);
  const each = randInt(r, 1, Math.max(1, Math.floor(20 / sharers)));
  const total = sharers * each;
  const th = pick(r, THINGS);
  if (tier === 3 && r() < 0.5) {
    const left = randInt(r, 1, sharers - 1);
    const all = total + left;
    if (all <= 20) {
      return {
        prompt: t(`${all} ${th[0]} are shared equally among ${sharers} children. How many does each child get?`, `${all} ${th[1]} sont partagés également entre ${sharers} enfants. Combien chaque enfant en reçoit-il ?`),
        answer: each,
        wrong: [[each + 1, t('It looks like the leftovers were shared too. Leftovers that cannot be shared equally stay out.', 'Il semble que les restes ont aussi été partagés. Les restes qui ne peuvent pas être partagés également restent de côté.'), 1], [left, t('It looks like the leftover was given as the answer. Find how many each child gets, not how many are left.', 'Il semble que le reste a été donné comme réponse. Trouve combien chaque enfant en reçoit, pas combien il en reste.'), 1]],
        steps: [t(`Deal them out one at a time to ${sharers} children.`, `Distribue-les un à un à ${sharers} enfants.`), t(`Each child gets ${each}. ${left} ${left === 1 ? 'is' : 'are'} left over.`, `Chaque enfant en reçoit ${each}. Il en reste ${left}.`)],
        nudge: t('Deal them out one by one. How many does each child get before there are not enough left?', 'Distribue-les un par un. Combien chaque enfant en reçoit-il avant qu\'il n\'en reste pas assez ?'),
        praise: t('Nice, you dealt them out fairly.', 'Bravo, tu les as distribués équitablement.'),
      };
    }
  }
  return {
    prompt: t(`${total} ${th[0]} are shared equally among ${sharers} children. How many does each child get?`, `${total} ${th[1]} sont partagés également entre ${sharers} enfants. Combien chaque enfant en reçoit-il ?`),
    visual: tier === 1 ? { type: 'groups', groups: sharers, per: each, icon: pick(r, ICONS) } : undefined,
    answer: each,
    wrong: [[total - sharers, t('It looks like the numbers were subtracted. Sharing fairly means making equal groups.', 'Il semble que les nombres ont été soustraits. Partager équitablement, c\'est faire des groupes égaux.'), 0], [sharers, t('It looks like the number of children was the answer. Find how many each child gets.', 'Il semble que le nombre d\'enfants a été donné comme réponse. Trouve combien chaque enfant en reçoit.'), 0]],
    steps: [t(`Share ${total} equally into ${sharers} groups.`, `Partage ${total} également en ${sharers} groupes.`), bi((f) => f.t(`${f.m(`${total} \\div ${sharers} = ${each}`)}. Each child gets ${each}.`, `${f.m(`${total} \\div ${sharers} = ${each}`)}. Chaque enfant en reçoit ${each}.`))],
    nudge: t('Deal them out one at a time. How many does each child get?', 'Distribue-les un à un. Combien chaque enfant en reçoit-il ?'),
    praise: t('Nice, you shared fairly.', 'Bravo, tu as partagé équitablement.'),
  };
});

const FAIR_PAIRS: [number, number][] = [[1, 2], [1, 3], [2, 3], [1, 5], [2, 5], [3, 4], [1, 4], [3, 5]];

/** MS.G3.B1.7.a: equivalent fractions from fair shares (halves/fourths/eighths, thirds/sixths, fifths/tenths) */
export const equivalent3 = numGen('MS.G3.B1.7.a', (tier, r) => {
  const families: [number, number[]][] = [[2, [4, 8]], [4, [8]], [3, [6]], [5, [10]]];
  const [d, bigs] = pick(r, families);
  const D = pick(r, bigs);
  const k = D / d;
  const n = d === 2 ? 1 : d === 3 ? pick(r, [1, 2] as const) : d === 4 ? pick(r, [1, 3] as const) : pick(r, [1, 2, 3, 4] as const);
  const N = n * k;
  const wrong: [number, Text, number][] = [[n + (D - d), t('It looks like the same amount was added to the top and the bottom. Multiply both by the same number instead.', 'Il semble que la même quantité a été ajoutée en haut et en bas. Multiplie plutôt les deux par le même nombre.'), 1], [n * D, t('It looks like the top was multiplied by the new bottom number. Multiply the top by the number the bottom was multiplied by.', 'Il semble que le haut a été multiplié par le nouveau nombre du bas. Multiplie le haut par le nombre par lequel le bas a été multiplié.'), 1]];
  if (tier === 3) {
    return {
      prompt: t(`${tex(`${frac(N, D)} = ${frac(n, '\\square')}`)} What number goes in the box?`, `${tex(`${frac(N, D)} = ${frac(n, '\\square')}`)} Quel nombre va dans la case ?`),
      answer: d,
      wrong: [[D - d, t('It looks like the bottoms were subtracted. Divide the bottom by the same number that the top was divided by.', 'Il semble que les nombres du bas ont été soustraits. Divise le bas par le même nombre que celui par lequel le haut a été divisé.'), 1]],
      steps: [t(`The top went from ${N} to ${n}. That is dividing by ${k}.`, `Le haut est passé de ${N} à ${n}. C'est une division par ${k}.`), t(`Divide the bottom the same way: ${D} ÷ ${k} = ${d}.`, `Divise le bas de la même façon : ${D} ÷ ${k} = ${d}.`)],
      nudge: t('What was the top divided by? Do the same to the bottom.', 'Par quoi le haut a-t-il été divisé ? Fais la même chose au bas.'),
      praise: t('Nice, you divided top and bottom by the same number.', 'Bravo, tu as divisé le haut et le bas par le même nombre.'),
    };
  }
  return {
    prompt: t(`${tex(`${frac(n, d)} = ${frac('\\square', D)}`)} What number goes in the box?`, `${tex(`${frac(n, d)} = ${frac('\\square', D)}`)} Quel nombre va dans la case ?`),
    answer: N,
    wrong,
    steps: [t(`The bottom went from ${d} to ${D}. That is times ${k}.`, `Le bas est passé de ${d} à ${D}. C'est fois ${k}.`), t(`Multiply the top the same way: ${n} × ${k} = ${N}.`, `Multiplie le haut de la même façon : ${n} × ${k} = ${N}.`)],
    nudge: t('What was the bottom multiplied by? Do the same to the top.', 'Par quoi le bas a-t-il été multiplié ? Fais la même chose au haut.'),
    praise: t('Nice, you multiplied top and bottom by the same number.', 'Bravo, tu as multiplié le haut et le bas par le même nombre.'),
  };
});

/** MS.G3.B2.1.a: the link between multiplication and division */
export const inverse3 = numGen('MS.G3.B2.1.a', (tier, r) => {
  const a = pick(r, tier === 1 ? [2, 5, 10] : [2, 3, 4, 5, 6, 10]);
  const b = randInt(r, 2, tier === 1 ? 6 : 10);
  const p = a * b;
  if (tier === 3) {
    return {
      prompt: bi((f) => f.t(`${f.m(`${a} \\times ${b} = ${p}`)}. So what is ${f.m(`${p} \\div ${a}`)}?`, `${f.m(`${a} \\times ${b} = ${p}`)}. Alors, combien font ${f.m(`${p} \\div ${a}`)} ?`)),
      answer: b,
      wrong: [[p, t('It looks like the product was the answer. Dividing undoes multiplying, so you get a factor.', 'Il semble que le produit a été donné comme réponse. Diviser défait multiplier, donc on obtient un facteur.'), 1], [a, t('It looks like the other factor was used. Divide by ' + a + ', so the answer is the other factor.', 'Il semble que l\'autre facteur a été utilisé. Divise par ' + a + ' : la réponse est l\'autre facteur.'), 1]],
      steps: [t('Division undoes multiplication.', 'La division défait la multiplication.'), bi((f) => f.t(`${f.m(`${p} \\div ${a} = ${b}`)} because ${f.m(`${a} \\times ${b} = ${p}`)}.`, `${f.m(`${p} \\div ${a} = ${b}`)} parce que ${f.m(`${a} \\times ${b} = ${p}`)}.`))],
      nudge: t('Use the multiplication fact. Which factor is left?', 'Utilise le fait de multiplication. Quel facteur reste ?'),
      praise: t('Nice, you used the related fact.', 'Bravo, tu as utilisé le fait lié.'),
    };
  }
  return {
    prompt: bi((f) => `${f.m(`${a} \\times \\square = ${p}`)} ${f.t('What number goes in the box?', 'Quel nombre va dans la case ?')}`),
    answer: b,
    wrong: [[p - a, t('It looks like the numbers were subtracted. Ask: ' + a + ' times what makes ' + p + '?', 'Il semble que les nombres ont été soustraits. Demande-toi : ' + a + ' fois combien font ' + p + ' ?'), 0], [p / a + 1, t('It looks like the count is one too many. Check by multiplying.', 'Il semble que le compte est trop grand de un. Vérifie en multipliant.'), 1]],
    steps: [bi((f) => f.t(`Divide to find the missing factor: ${f.m(`${p} \\div ${a}`)}.`, `Divise pour trouver le facteur manquant : ${f.m(`${p} \\div ${a}`)}.`)), bi((f) => f.t(`${f.m(`${a} \\times ${b} = ${p}`)}, so the box is ${b}.`, `${f.m(`${a} \\times ${b} = ${p}`)}, donc la case vaut ${b}.`))],
    nudge: t('Which number times ' + a + ' makes ' + p + '?', 'Quel nombre multiplié par ' + a + ' donne ' + p + ' ?'),
    praise: t('Nice, you checked with the other operation.', 'Bravo, tu as vérifié avec l\'autre opération.'),
  };
});

/** MS.G3.B2.2.a: multiplication facts of 2, 5 and 10 */
export const facts3 = numGen('MS.G3.B2.2.a', (tier, r) => {
  const a = pick(r, tier === 1 ? [2, 10] : [2, 5, 10]);
  const b = randInt(r, tier === 1 ? 2 : 3, tier === 3 ? 10 : 9);
  const answer = a * b;
  return {
    prompt: tier === 1
      ? t(`${b} groups of ${a} dots. How many dots in all?`, `${b} groupes de ${a} points. Combien de points en tout ?`)
      : bi((f) => `${f.t('What is', 'Combien font')} ${f.m(`${a} \\times ${b}`)} ?`),
    visual: tier === 1 ? { type: 'groups', groups: b, per: a, icon: pick(r, ICONS) } : undefined,
    answer,
    wrong: [[a + b, t('It looks like the numbers were added. Multiplying means equal groups.', 'Il semble que les nombres ont été additionnés. Multiplier, c\'est faire des groupes égaux.'), 0], [answer + a, t('It looks like one group too many was counted. Count again: ' + b + ' groups of ' + a + '.', 'Il semble qu\'un groupe de trop a été compté. Compte encore : ' + b + ' groupes de ' + a + '.'), 0], [answer - a, t('It looks like one group too few was counted. Count again: ' + b + ' groups of ' + a + '.', 'Il semble qu\'un groupe de moins a été compté. Compte encore : ' + b + ' groupes de ' + a + '.'), 0]],
    steps: [t(`Skip count by ${a}, ${b} times.`, `Compte par bonds de ${a}, ${b} fois.`), bi((f) => f.t(`${f.m(`${a} \\times ${b} = ${answer}`)}.`, `${f.m(`${a} \\times ${b} = ${answer}`)}.`))],
    nudge: t('Skip count: count by ' + a + ' a total of ' + b + ' times.', 'Compte par bonds : compte par ' + a + ', ' + b + ' fois.'),
    praise: t('Nice, you know that fact.', 'Bravo, tu connais ce fait.'),
  };
});

/** MS.G3.B2.2.b: related division facts of 2, 5 and 10 */
export const divFacts3 = numGen('MS.G3.B2.2.b', (tier, r) => {
  const d = pick(r, tier === 1 ? [2, 10] : [2, 5, 10]);
  const q = randInt(r, 2, tier === 1 ? 6 : 10);
  const n = d * q;
  const th = pick(r, THINGS);
  return {
    prompt: tier === 3
      ? t(`${n} ${th[0]} are put into groups of ${d}. How many groups are there?`, `${n} ${th[1]} sont placés en groupes de ${d}. Combien y a-t-il de groupes ?`)
      : bi((f) => `${f.t('What is', 'Combien font')} ${f.m(`${n} \\div ${d}`)} ? ${f.t('Think:', 'Pense :')} ${f.m(`${d} \\times \\square = ${n}`)}`),
    answer: q,
    wrong: [[n - d, t('It looks like the numbers were subtracted. Division asks how many equal groups fit.', 'Il semble que les nombres ont été soustraits. La division demande combien de groupes égaux on peut faire.'), 0], [n, t('It looks like the answer is the same as the start. Share it out into groups of ' + d + '.', 'Il semble que la réponse est la même qu\'au début. Fais des groupes de ' + d + '.'), 0]],
    steps: [bi((f) => f.t(`Use the multiplication fact: ${f.m(`${d} \\times ${q} = ${n}`)}.`, `Utilise le fait de multiplication : ${f.m(`${d} \\times ${q} = ${n}`)}.`)), bi((f) => f.t(`So ${f.m(`${n} \\div ${d} = ${q}`)}.`, `Donc ${f.m(`${n} \\div ${d} = ${q}`)}.`))],
    nudge: t('Which number times ' + d + ' makes ' + n + '?', 'Quel nombre multiplié par ' + d + ' donne ' + n + ' ?'),
    praise: t('Nice, you used a multiplication fact.', 'Bravo, tu as utilisé un fait de multiplication.'),
  };
});

/** MS.G3.B2.3.a: mental addition and subtraction within 1000 */
export const mental3 = numGen('MS.G3.B2.3.a', (tier, r) => {
  const sub = r() < 0.4;
  if (tier === 1) {
    const a = randInt(r, 1, 8) * 100 + randInt(r, 0, 9) * 10;
    const b = randInt(r, 1, 9) * 10;
    const ans = sub ? a - b : a + b;
    return {
      prompt: bi((f) => `${f.t('Find', 'Trouve')} ${f.m(`${f.n(a)} ${sub ? '-' : '+'} ${f.n(b)}`)}.`),
      answer: ans,
      wrong: [[sub ? a + b : a - b, t('It looks like the wrong operation was used. Check the sign.', 'Il semble que la mauvaise opération a été utilisée. Vérifie le signe.'), 0]],
      steps: [t('Only the tens change. Think of tens: add or take away tens.', 'Seules les dizaines changent. Pense en dizaines : ajoute ou enlève des dizaines.'), bi((f) => f.t(`${f.m(`${f.n(a)} ${sub ? '-' : '+'} ${f.n(b)} = ${f.n(ans)}`)}.`, `${f.m(`${f.n(a)} ${sub ? '-' : '+'} ${f.n(b)} = ${f.n(ans)}`)}.`))],
      nudge: t('Which place changes? Work with only that place.', 'Quelle position change ? Travaille seulement avec cette position.'),
      praise: t('Nice, you used place value.', 'Bravo, tu as utilisé la valeur de position.'),
    };
  }
  if (tier === 2) {
    const a = randInt(r, 120, 640), near = pick(r, [99, 98, 101, 102, 199, 299] as const);
    const ans = a + near;
    const hundred = Math.round(near / 100) * 100;
    return {
      prompt: bi((f) => `${f.t('Find', 'Trouve')} ${f.m(`${f.n(a)} + ${f.n(near)}`)}. ${f.t('Think of a friendly number.', 'Pense à un nombre facile.')}`),
      answer: ans,
      wrong: [[a + hundred, t('It looks like the friendly number was used without fixing it. Add or take away the small difference.', 'Il semble que le nombre facile a été utilisé sans correction. Ajoute ou enlève la petite différence.'), 1]],
      steps: [bi((f) => f.t(`${f.N(near)} is close to ${f.N(hundred)}. Add ${f.N(hundred)}: ${f.N(a)} + ${f.N(hundred)} = ${f.N(a + hundred)}.`, `${f.N(near)} est près de ${f.N(hundred)}. Ajoute ${f.N(hundred)} : ${f.N(a)} + ${f.N(hundred)} = ${f.N(a + hundred)}.`)), bi((f) => f.t(`Fix the difference of ${f.N(Math.abs(near - hundred))}: ${f.N(a + hundred)} ${near > hundred ? '+' : '-'} ${f.N(Math.abs(near - hundred))} = ${f.N(ans)}.`, `Corrige la différence de ${f.N(Math.abs(near - hundred))} : ${f.N(a + hundred)} ${near > hundred ? '+' : '-'} ${f.N(Math.abs(near - hundred))} = ${f.N(ans)}.`))],
      nudge: t('Which friendly number is close? Use it, then fix the small difference.', 'Quel nombre facile est proche ? Utilise-le, puis corrige la petite différence.'),
      praise: t('Nice, you used a friendly number.', 'Bravo, tu as utilisé un nombre facile.'),
    };
  }
  const a = randInt(r, 250, 750), b = randInt(r, 120, 249);
  const ans = sub ? a - b : a + b;
  return {
    prompt: bi((f) => `${f.t('Find', 'Trouve')} ${f.m(`${f.n(a)} ${sub ? '-' : '+'} ${f.n(b)}`)} ${f.t('in your head.', 'dans ta tête.')}`),
    answer: ans,
    wrong: [[sub ? a + b : a - b, t('It looks like the wrong operation was used. Check the sign.', 'Il semble que la mauvaise opération a été utilisée. Vérifie le signe.'), 0]],
    steps: [t('Break the second number into hundreds, tens and ones.', 'Décompose le deuxième nombre en centaines, dizaines et unités.'), t(`${sub ? 'Take away' : 'Add'} the hundreds, then the tens, then the ones.`, `${sub ? 'Enlève' : 'Ajoute'} les centaines, puis les dizaines, puis les unités.`), bi((f) => f.t(`${f.m(`${f.n(a)} ${sub ? '-' : '+'} ${f.n(b)} = ${f.n(ans)}`)}.`, `${f.m(`${f.n(a)} ${sub ? '-' : '+'} ${f.n(b)} = ${f.n(ans)}`)}.`))],
    nudge: t('Break the second number into parts and add or take away one part at a time.', 'Décompose le deuxième nombre en parties et ajoute ou enlève une partie à la fois.'),
    praise: t('Nice, you worked one place at a time.', 'Bravo, tu as travaillé une position à la fois.'),
  };
});

/** MS.G3.B2.3.b: estimate a sum or difference by rounding */
export const estimate3 = numGen('MS.G3.B2.3.b', (tier, r) => {
  const sub = r() < 0.4;
  const unit = tier === 1 ? 10 : 100;
  const a = randInt(r, 210, 890), b = randInt(r, 110, Math.max(120, Math.min(a - 60, 480)));
  const ra = Math.round(a / unit) * unit, rb = Math.round(b / unit) * unit;
  const ans = sub ? ra - rb : ra + rb;
  const unitEn = unit === 10 ? 'ten' : 'hundred', unitFr = unit === 10 ? 'dizaine' : 'centaine';
  return {
    prompt: bi((f) => f.t(`Estimate ${f.m(`${f.n(a)} ${sub ? '-' : '+'} ${f.n(b)}`)} by rounding each number to the nearest ${unitEn}.`, `Estime ${f.m(`${f.n(a)} ${sub ? '-' : '+'} ${f.n(b)}`)} en arrondissant chaque nombre à la ${unitFr} près.`)),
    answer: ans,
    wrong: [[sub ? a - b : a + b, t('It looks like the exact answer was found. Round first, then add or subtract.', 'Il semble que la réponse exacte a été trouvée. Arrondis d\'abord, puis additionne ou soustrais.'), 0]],
    steps: [bi((f) => f.t(`${f.N(a)} rounds to ${f.N(ra)} and ${f.N(b)} rounds to ${f.N(rb)}.`, `${f.N(a)} s'arrondit à ${f.N(ra)} et ${f.N(b)} s'arrondit à ${f.N(rb)}.`)), bi((f) => f.t(`${f.N(ra)} ${sub ? '-' : '+'} ${f.N(rb)} = ${f.N(ans)}.`, `${f.N(ra)} ${sub ? '-' : '+'} ${f.N(rb)} = ${f.N(ans)}.`))],
    nudge: t('Round each number first. Then do the easy sum.', 'Arrondis d\'abord chaque nombre. Puis fais le calcul facile.'),
    praise: t('Nice, you rounded first.', 'Bravo, tu as arrondi d\'abord.'),
  };
});

/** MS.G3.B2.4.a: connect the add and subtract algorithms to place-value tools (regrouping) */
export const regroup3 = numGen('MS.G3.B2.4.a', (tier, r) => {
  if (tier === 1) {
    const o = randInt(r, 10, 19), te = randInt(r, 1, 6);
    return {
      prompt: t(`You have ${te} tens and ${o} ones. Regroup 10 ones as 1 ten. How many ones are left?`, `Tu as ${te} dizaines et ${o} unités. Regroupe 10 unités en 1 dizaine. Combien d'unités restent ?`),
      visual: { type: 'baseTen', thousands: 0, hundreds: 0, tens: te, ones: o },
      answer: o - 10,
      wrong: [[o, t('It looks like nothing was regrouped. Trade 10 ones for 1 ten.', 'Il semble que rien n\'a été regroupé. Échange 10 unités contre 1 dizaine.'), 0], [o + 10, t('It looks like 10 ones were added. Regrouping takes 10 ones away and makes 1 ten.', 'Il semble que 10 unités ont été ajoutées. Regrouper enlève 10 unités et fait 1 dizaine.'), 0]],
      steps: [t('10 ones make 1 ten, so trade 10 ones for 1 ten.', '10 unités font 1 dizaine, alors échange 10 unités contre 1 dizaine.'), t(`${o} − 10 = ${o - 10} ones are left.`, `${o} − 10 = ${o - 10} unités restent.`)],
      nudge: t('Take 10 ones away. How many ones are left?', 'Enlève 10 unités. Combien d\'unités restent ?'),
      praise: t('Nice, you traded 10 ones for 1 ten.', 'Bravo, tu as échangé 10 unités contre 1 dizaine.'),
    };
  }
  if (tier === 2) {
    const u1 = randInt(r, 3, 9), u2 = randInt(r, 10 - u1, 9);
    const x = randInt(r, 1, 6) * 10 + u1, y = randInt(r, 1, 2) * 10 + u2;
    const ans = x + y;
    return {
      prompt: bi((f) => `${f.t('Find', 'Trouve')} ${f.m(`${f.n(x)} + ${f.n(y)}`)}. ${f.t('Regroup the ones.', 'Regroupe les unités.')}`),
      answer: ans,
      wrong: [[Math.floor(x / 10) * 10 + Math.floor(y / 10) * 10 + ((u1 + u2) % 10), t('It looks like the ten that was regrouped got lost. Add it to the tens.', 'Il semble que la dizaine regroupée a été perdue. Ajoute-la aux dizaines.'), 1]],
      steps: [t('Add the ones. If you get 10 or more, trade 10 ones for 1 ten.', 'Additionne les unités. Si tu obtiens 10 ou plus, échange 10 unités contre 1 dizaine.'), t('Add the tens, including the ten you made.', 'Additionne les dizaines, y compris la dizaine que tu as faite.'), bi((f) => f.t(`${f.m(`${f.n(x)} + ${f.n(y)} = ${f.n(ans)}`)}.`, `${f.m(`${f.n(x)} + ${f.n(y)} = ${f.n(ans)}`)}.`))],
      nudge: t('Start with the ones. Do they make 10 or more?', 'Commence par les unités. Font-elles 10 ou plus ?'),
      praise: t('Nice, you regrouped.', 'Bravo, tu as regroupé.'),
    };
  }
  const bo = randInt(r, 3, 9), ao = randInt(r, 0, bo - 1);
  const T = randInt(r, 4, 9) * 10 + ao, B = randInt(r, 1, 3) * 10 + bo;
  const ans = T - B;
  return {
    prompt: bi((f) => `${f.t('Find', 'Trouve')} ${f.m(`${f.n(T)} - ${f.n(B)}`)}. ${f.t('Regroup if you need to.', 'Regroupe au besoin.')}`),
    answer: ans,
    wrong: [[Math.floor(T / 10) * 10 - Math.floor(B / 10) * 10 + (bo - ao), t('It looks like the smaller digit was taken from the bigger one in each place. Regroup (borrow) from the next place instead.', 'Il semble que le plus petit chiffre a été soustrait du plus grand dans chaque position. Regroupe plutôt (emprunte) à la position suivante.'), 1]],
    steps: [t('Look at the ones. If the top digit is smaller, trade 1 ten for 10 ones.', 'Regarde les unités. Si le chiffre du haut est plus petit, échange 1 dizaine contre 10 unités.'), t('Subtract the ones, then the tens.', 'Soustrais les unités, puis les dizaines.'), bi((f) => f.t(`${f.m(`${f.n(T)} - ${f.n(B)} = ${f.n(ans)}`)}.`, `${f.m(`${f.n(T)} - ${f.n(B)} = ${f.n(ans)}`)}.`))],
    nudge: t('Start with the ones. Is the top digit big enough?', 'Commence par les unités. Le chiffre du haut est-il assez grand ?'),
    praise: t('Nice, you regrouped to subtract.', 'Bravo, tu as regroupé pour soustraire.'),
  };
});

const digitwise = (a: number, b: number, op: (x: number, y: number) => number): number => {
  const len = Math.max(String(a).length, String(b).length);
  const da = String(a).padStart(len, '0').split('').map(Number), db = String(b).padStart(len, '0').split('').map(Number);
  return Number(da.map((x, i) => op(x, db[i]!)).join(''));
};

/** MS.G3.B2.5.a: add whole numbers with totals up to 1000 */
export const add3 = numGen('MS.G3.B2.5.a', (tier, r) => {
  const a = randInt(r, tier === 1 ? 100 : 150, tier === 1 ? 450 : 650);
  const b = randInt(r, tier === 1 ? 100 : 120, Math.min(tier === 1 ? 400 : 899, 999 - a));
  const ans = a + b;
  const story = tier === 3;
  return {
    prompt: story
      ? bi((f) => f.t(`A school collects ${f.N(a)} cans in May and ${f.N(b)} cans in June. How many cans is that in all?`, `Une école ramasse ${f.N(a)} conserves en mai et ${f.N(b)} conserves en juin. Combien de conserves cela fait-il en tout ?`))
      : bi((f) => `${f.t('Find', 'Trouve')} ${f.m(`${f.n(a)} + ${f.n(b)}`)}.`),
    answer: ans,
    wrong: [[digitwise(a, b, (x, y) => (x + y) % 10), t('It looks like the tens (or hundreds) that were carried got lost. Regroup when a place adds to 10 or more.', 'Il semble que les dizaines (ou centaines) retenues ont été perdues. Regroupe quand une position fait 10 ou plus.'), 1]],
    steps: [t('Line up the places. Add the ones first, then the tens, then the hundreds.', 'Aligne les positions. Additionne d\'abord les unités, puis les dizaines, puis les centaines.'), t('When a place adds to 10 or more, regroup: carry 1 to the next place.', 'Quand une position fait 10 ou plus, regroupe : retiens 1 pour la position suivante.'), bi((f) => f.t(`${f.m(`${f.n(a)} + ${f.n(b)} = ${f.n(ans)}`)}.`, `${f.m(`${f.n(a)} + ${f.n(b)} = ${f.n(ans)}`)}.`))],
    nudge: t('Start with the ones. Do any places add to 10 or more?', 'Commence par les unités. Y a-t-il des positions qui font 10 ou plus ?'),
    praise: t('Nice, you regrouped when you needed to.', 'Bravo, tu as regroupé quand il le fallait.'),
  };
});

/** MS.G3.B2.5.b: subtract whole numbers up to 1000 */
export const sub3 = numGen('MS.G3.B2.5.b', (tier, r) => {
  const a = randInt(r, tier === 1 ? 300 : 400, 999);
  const b = randInt(r, 110, tier === 1 ? 280 : a - 60);
  const ans = a - b;
  const story = tier === 3;
  return {
    prompt: story
      ? bi((f) => f.t(`A bus trip is ${f.N(a)} kilometres. After ${f.N(b)} kilometres, how many kilometres are left?`, `Un voyage en autobus fait ${f.N(a)} kilomètres. Après ${f.N(b)} kilomètres, combien de kilomètres reste-t-il ?`))
      : bi((f) => `${f.t('Find', 'Trouve')} ${f.m(`${f.n(a)} - ${f.n(b)}`)}.`),
    answer: ans,
    wrong: [[digitwise(a, b, (x, y) => Math.abs(x - y)), t('It looks like the smaller digit was taken from the bigger one in each place. Regroup (borrow) from the next place instead.', 'Il semble que le plus petit chiffre a été soustrait du plus grand dans chaque position. Regroupe plutôt (emprunte) à la position suivante.'), 1]],
    steps: [t('Line up the places. Start with the ones.', 'Aligne les positions. Commence par les unités.'), t('If the top digit is smaller, regroup: borrow 1 from the next place to the left.', 'Si le chiffre du haut est plus petit, regroupe : emprunte 1 à la position de gauche.'), bi((f) => f.t(`${f.m(`${f.n(a)} - ${f.n(b)} = ${f.n(ans)}`)}.`, `${f.m(`${f.n(a)} - ${f.n(b)} = ${f.n(ans)}`)}.`))],
    nudge: t('Start with the ones. Is the top digit big enough? If not, regroup.', 'Commence par les unités. Le chiffre du haut est-il assez grand ? Sinon, regroupe.'),
    praise: t('Nice, you regrouped to subtract.', 'Bravo, tu as regroupé pour soustraire.'),
  };
});

/** MS.G3.B2.6.a: multiplication with arrays, up to 10 x 10 */
export const arrays3 = numGen('MS.G3.B2.6.a', (tier, r) => {
  const rows = randInt(r, 2, tier === 1 ? 5 : 10), cols = randInt(r, 2, tier === 1 ? 6 : 10);
  const ans = rows * cols;
  return {
    prompt: tier === 3
      ? t(`Chairs are set in ${rows} rows. Each row has ${cols} chairs. How many chairs are there?`, `Des chaises sont placées en ${rows} rangées. Chaque rangée a ${cols} chaises. Combien y a-t-il de chaises ?`)
      : t(`An array has ${rows} rows of ${cols} dots. How many dots are there in all?`, `Un tableau a ${rows} rangées de ${cols} points. Combien y a-t-il de points en tout ?`),
    visual: tier === 1 ? { type: 'groups', groups: rows, per: cols, icon: pick(r, ICONS) } : undefined,
    answer: ans,
    wrong: [[rows + cols, t('It looks like the rows and columns were added. An array is equal rows, so multiply.', 'Il semble que les rangées et les colonnes ont été additionnées. Un tableau a des rangées égales, alors multiplie.'), 0]],
    steps: [t(`Each row has ${cols}. There are ${rows} rows.`, `Chaque rangée a ${cols}. Il y a ${rows} rangées.`), bi((f) => f.t(`${f.m(`${rows} \\times ${cols} = ${ans}`)}.`, `${f.m(`${rows} \\times ${cols} = ${ans}`)}.`))],
    nudge: t('Count one row. Then count the same amount for every row.', 'Compte une rangée. Puis compte la même quantité pour chaque rangée.'),
    praise: t('Nice, you used the array.', 'Bravo, tu as utilisé le tableau.'),
  };
});

/** MS.G3.B2.6.b: division up to 100 / 10 with equal groups */
export const arrayDivide3 = numGen('MS.G3.B2.6.b', (tier, r) => {
  const per = randInt(r, 2, tier === 1 ? 5 : 10), groups = randInt(r, 2, tier === 1 ? 6 : 10);
  const total = per * groups;
  const th = pick(r, THINGS);
  return {
    prompt: tier === 1
      ? t(`${total} dots are in ${groups} equal rows. How many dots are in each row?`, `${total} points sont dans ${groups} rangées égales. Combien y a-t-il de points dans chaque rangée ?`)
      : t(`${total} ${th[0]} are put in equal groups of ${per}. How many groups are there?`, `${total} ${th[1]} sont mis en groupes égaux de ${per}. Combien y a-t-il de groupes ?`),
    visual: tier === 1 ? { type: 'groups', groups, per, icon: pick(r, ICONS) } : undefined,
    answer: tier === 1 ? per : groups,
    wrong: [[total - (tier === 1 ? groups : per), t('It looks like the numbers were subtracted. Division is sharing or grouping equally.', 'Il semble que les nombres ont été soustraits. La division, c\'est partager ou regrouper également.'), 0]],
    steps: [t('Use division: the total divided by the size of each group (or the number of groups).', 'Utilise la division : le total divisé par la taille de chaque groupe (ou le nombre de groupes).'), bi((f) => f.t(`${f.m(`${total} \\div ${tier === 1 ? groups : per} = ${tier === 1 ? per : groups}`)}.`, `${f.m(`${total} \\div ${tier === 1 ? groups : per} = ${tier === 1 ? per : groups}`)}.`))],
    nudge: t('Think of the multiplication fact that goes with it.', 'Pense au fait de multiplication qui va avec.'),
    praise: t('Nice, you used equal groups.', 'Bravo, tu as utilisé des groupes égaux.'),
  };
});

/** MS.G3.B2.7.a: groups of one half, one fourth and one third */
export const fractionOf3 = numGen('MS.G3.B2.7.a', (tier, r) => {
  const d = tier === 1 ? pick(r, [2, 4] as const) : pick(r, [2, 3, 4] as const);
  const each = randInt(r, 2, tier === 3 ? 9 : 6);
  const total = d * each;
  const nameEn = d === 2 ? 'one half' : d === 3 ? 'one third' : 'one fourth', nameFr = d === 2 ? 'la moitié' : d === 3 ? 'le tiers' : 'le quart';
  const th = pick(r, THINGS);
  return {
    prompt: tier === 3
      ? t(`There are ${total} ${th[0]}. Maya takes ${nameEn} of them. How many does Maya take?`, `Il y a ${total} ${th[1]}. Maya prend ${nameFr} d'entre eux. Combien Maya en prend-elle ?`)
      : t(`What is ${nameEn} of ${total}?`, `Combien est ${nameFr} de ${total} ?`),
    answer: each,
    wrong: [[total - each, t('It looks like the part that is left was found. Find the size of one equal part.', 'Il semble que la partie qui reste a été trouvée. Trouve la taille d\'une partie égale.'), 1], [total / (d === 2 ? 1 : 1) - d, t('It looks like the number of parts was taken away. Share into ' + d + ' equal parts instead.', 'Il semble que le nombre de parties a été enlevé. Partage plutôt en ' + d + ' parties égales.'), 0]],
    steps: [t(`Share ${total} into ${d} equal groups.`, `Partage ${total} en ${d} groupes égaux.`), bi((f) => f.t(`${f.m(`${total} \\div ${d} = ${each}`)}. ${nameEn[0]!.toUpperCase()}${nameEn.slice(1)} of ${total} is ${each}.`, `${f.m(`${total} \\div ${d} = ${each}`)}. ${nameFr[0]!.toUpperCase()}${nameFr.slice(1)} de ${total} est ${each}.`))],
    nudge: t(`Share the amount into ${d} equal groups. How many are in one group?`, `Partage la quantité en ${d} groupes égaux. Combien y en a-t-il dans un groupe ?`),
    praise: t('Nice, you shared into equal groups.', 'Bravo, tu as partagé en groupes égaux.'),
  };
});

/** MS.G3.B2.8.a: a fraction as repeated addition of its unit fraction */
export const unitFractions3: Generator = (tier, seed) => {
  const r = makeRng(seed);
  const d = pick(r, [2, 3, 4, 5, 6, 8, 10]);
  const n = randInt(r, 2, Math.min(d - 1, tier === 1 ? 4 : 7));
  if (tier === 1) {
    const sum = Array.from({ length: n }, () => frac(1, d)).join(' + ');
    return build({
      skill: 'MS.G3.B2.8.a', tier, seed, category: 'KU', format: 'number',
      prompt: t(`${tex(`${sum} = ${frac('\\square', d)}`)} What number goes in the box?`, `${tex(`${sum} = ${frac('\\square', d)}`)} Quel nombre va dans la case ?`),
      answer: { kind: 'number', value: n },
      steps: [t(`Count how many times ${tex(frac(1, d))} is added.`, `Compte combien de fois ${tex(frac(1, d))} est ajouté.`), t(`It is added ${n} times, so the top number is ${n}.`, `Il est ajouté ${n} fois, donc le nombre du haut est ${n}.`)],
      nudge: t('How many fractions are being added?', 'Combien de fractions sont additionnées ?'),
      stepHint: t('Count the fractions in the sum.', 'Compte les fractions de la somme.'),
      wrong: [{ answer: { kind: 'number', value: d }, stepIndex: 0, why: t('It looks like the bottom number was used. Count how many fractions are added instead.', 'Il semble que le nombre du bas a été utilisé. Compte plutôt combien de fractions sont additionnées.') }],
      praise: t('Nice, you counted the repeated fractions.', 'Bravo, tu as compté les fractions répétées.'),
    });
  }
  if (tier === 2) {
    return build({
      skill: 'MS.G3.B2.8.a', tier, seed, category: 'KU', format: 'number',
      prompt: t(`${tex(frac(n, d))} is made of unit fractions ${tex(frac(1, d))}. How many of them are added to make ${tex(frac(n, d))}?`, `${tex(frac(n, d))} est fait de fractions unitaires ${tex(frac(1, d))}. Combien en faut-il pour faire ${tex(frac(n, d))} ?`),
      answer: { kind: 'number', value: n },
      steps: [t('The top number tells how many unit fractions are added.', 'Le nombre du haut dit combien de fractions unitaires sont additionnées.'), t(`The top number is ${n}, so ${n} of them.`, `Le nombre du haut est ${n}, donc ${n}.`)],
      nudge: t('Look at the top number. What does it count?', 'Regarde le nombre du haut. Que compte-t-il ?'),
      stepHint: t('The top number counts the unit fractions.', 'Le nombre du haut compte les fractions unitaires.'),
      wrong: [{ answer: { kind: 'number', value: d }, stepIndex: 0, why: t('It looks like the bottom number was used. The bottom tells the size of each piece, not how many are added.', 'Il semble que le nombre du bas a été utilisé. Le bas dit la taille de chaque morceau, pas combien sont additionnés.') }],
      praise: t('Nice, the top number counts the pieces.', 'Bravo, le nombre du haut compte les morceaux.'),
    });
  }
  return build({
    skill: 'MS.G3.B2.8.a', tier, seed, category: 'KU', format: 'fraction',
    prompt: t(`What is ${tex(`${n} \\times ${frac(1, d)}`)}?`, `Combien font ${tex(`${n} \\times ${frac(1, d)}`)} ?`),
    answer: { kind: 'fraction', n, d },
    steps: [t(`${tex(`${n} \\times ${frac(1, d)}`)} means ${tex(frac(1, d))} added ${n} times.`, `${tex(`${n} \\times ${frac(1, d)}`)} veut dire ${tex(frac(1, d))} additionné ${n} fois.`), t(`${n} pieces of size ${tex(frac(1, d))} make ${tex(frac(n, d))}.`, `${n} morceaux de ${tex(frac(1, d))} font ${tex(frac(n, d))}.`)],
    nudge: t('Add the same unit fraction that many times. The bottom number stays the same.', 'Additionne la même fraction unitaire autant de fois. Le nombre du bas reste le même.'),
    stepHint: t('Count the unit fractions. Only the top number changes.', 'Compte les fractions unitaires. Seul le nombre du haut change.'),
    wrong: [{ answer: { kind: 'fraction', n, d: n * d }, stepIndex: 1, why: t('It looks like the bottom numbers were multiplied. The size of the pieces stays the same, so the bottom stays ' + d + '.', 'Il semble que les nombres du bas ont été multipliés. La taille des morceaux reste la même, donc le bas reste ' + d + '.') }],
    praise: t('Nice, the bottom number stayed the same.', 'Bravo, le nombre du bas est resté le même.'),
  });
};

/** MS.G3.B2.9.a: the ratios 1 to 2, 1 to 5 and 1 to 10 */
export const ratio3 = numGen('MS.G3.B2.9.a', (tier, r) => {
  const per = pick(r, tier === 1 ? [2, 10] : [2, 5, 10]);
  const k = randInt(r, 3, tier === 3 ? 9 : 6);
  const ans = per * k;
  const things: [string, string, string, string][] = [['bike', 'wheels', 'vélo', 'roues'], ['hand', 'fingers', 'main', 'doigts'], ['box', 'pencils', 'boîte', 'crayons'], ['plant', 'leaves', 'plante', 'feuilles']];
  const [s1, s2, f1, f2] = pick(r, things);
  const ratioEn = `1 to ${per}`;
  if (tier === 3) {
    const have = randInt(r, 2, 4);
    return {
      prompt: t(`The ratio of ${s1}s to ${s2} is ${ratioEn}. How many ${s1}s have ${have * per} ${s2}?`, `Le rapport entre les ${f1}s et les ${f2} est de ${ratioEn}. Combien de ${f1}s ont ${have * per} ${f2} ?`),
      answer: have,
      wrong: [[have * per - per, t('It looks like the numbers were subtracted. Each ' + s1 + ' has ' + per + ' ' + s2 + '. Divide to find how many ' + s1 + 's.', 'Il semble que les nombres ont été soustraits. Chaque ' + f1 + ' a ' + per + ' ' + f2 + '. Divise pour trouver combien de ' + f1 + 's.'), 1]],
      steps: [t(`Each ${s1} goes with ${per} ${s2}.`, `Chaque ${f1} va avec ${per} ${f2}.`), bi((f) => f.t(`${f.m(`${have * per} \\div ${per} = ${have}`)}.`, `${f.m(`${have * per} \\div ${per} = ${have}`)}.`))],
      nudge: t('How many ' + s2 + ' go with 1 ' + s1 + '? Divide to find how many ' + s1 + 's.', 'Combien de ' + f2 + ' vont avec 1 ' + f1 + ' ? Divise pour trouver combien de ' + f1 + 's.'),
      praise: t('Nice, you used the ratio.', 'Bravo, tu as utilisé le rapport.'),
    };
  }
  return {
    prompt: t(`The ratio of ${s1}s to ${s2} is ${ratioEn}. How many ${s2} are there for ${k} ${s1}s?`, `Le rapport entre les ${f1}s et les ${f2} est de ${ratioEn}. Combien y a-t-il de ${f2} pour ${k} ${f1}s ?`),
    answer: ans,
    wrong: [[k + per, t('It looks like the numbers were added. Scale up: multiply by ' + per + ' for each one.', 'Il semble que les nombres ont été additionnés. Agrandis : multiplie par ' + per + ' pour chacun.'), 1]],
    steps: [t(`For 1 ${s1} there are ${per} ${s2}.`, `Pour 1 ${f1}, il y a ${per} ${f2}.`), bi((f) => f.t(`For ${k} ${s1}s: ${f.m(`${k} \\times ${per} = ${ans}`)}.`, `Pour ${k} ${f1}s : ${f.m(`${k} \\times ${per} = ${ans}`)}.`))],
    nudge: t('How many ' + s2 + ' go with 1 ' + s1 + '? Do it ' + k + ' times.', 'Combien de ' + f2 + ' vont avec 1 ' + f1 + ' ? Fais-le ' + k + ' fois.'),
    praise: t('Nice, you scaled it up.', 'Bravo, tu as agrandi.'),
  };
});

export const GENERATORS_G3B: Record<string, Generator> = {
  'MS.G3.B1.1.a': readBlocks3,
  'MS.G3.B1.1.b': composeWhole3,
  'MS.G3.B1.2.a': compareWhole3,
  'MS.G3.B1.3.a': round3,
  'MS.G3.B1.4.a': skipCount3,
  'MS.G3.B1.5.a': placeValue3,
  'MS.G3.B1.6.a': fairShare3,
  'MS.G3.B1.7.a': equivalent3,
  'MS.G3.B2.1.a': inverse3,
  'MS.G3.B2.2.a': facts3,
  'MS.G3.B2.2.b': divFacts3,
  'MS.G3.B2.3.a': mental3,
  'MS.G3.B2.3.b': estimate3,
  'MS.G3.B2.4.a': regroup3,
  'MS.G3.B2.5.a': add3,
  'MS.G3.B2.5.b': sub3,
  'MS.G3.B2.6.a': arrays3,
  'MS.G3.B2.6.b': arrayDivide3,
  'MS.G3.B2.7.a': fractionOf3,
  'MS.G3.B2.8.a': unitFractions3,
  'MS.G3.B2.9.a': ratio3,
};
