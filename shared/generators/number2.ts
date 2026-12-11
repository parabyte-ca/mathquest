// Grade 2 Number strand (B): whole numbers to 200, fair shares, facts to 20, and addition and subtraction to 100.
// Written for children who are just learning to read: very short sentences, one idea per question, a picture wherever one helps.
import { pick, randInt, shuffle } from '../rng.js';
import type { Generator, Text } from '../items/types.js';
import { bi, choiceGen, keepWrong as wr, mc, numGen } from './dsl.js';
import { t, tex } from './kit.js';

const THINGS: [string, string, string, string][] = [['apples', 'pommes', 'apple', 'pomme'], ['stickers', 'autocollants', 'sticker', 'autocollant'], ['marbles', 'billes', 'marble', 'bille'], ['cookies', 'biscuits', 'cookie', 'biscuit'], ['shells', 'coquillages', 'shell', 'coquillage'], ['stars', 'étoiles', 'star', 'étoile']];
const symOptions: Text[] = ['<', '>', '='].map((s) => t(tex(s), tex(s)));

/** MS.G2.B1.1.a: read base-ten blocks to 200 */
export const readBlocks2 = numGen('MS.G2.B1.1.a', (tier, r) => {
  const h = tier === 1 ? 0 : randInt(r, 0, 1);
  const te = randInt(r, h ? 0 : 1, h ? 9 : 9);
  const o = randInt(r, tier === 1 ? 1 : 0, 9);
  const v = h * 100 + te * 10 + o;
  const total = Math.min(v, 200);
  return {
    prompt: t('What number do the blocks show?', 'Quel nombre les blocs montrent-ils ?'),
    visual: { type: 'baseTen', thousands: 0, hundreds: total >= 100 ? 1 : 0, tens: Math.floor((total % 100) / 10), ones: total % 10 },
    answer: total,
    wrong: wr(total, [[(total >= 100 ? 1 : 0) + Math.floor((total % 100) / 10) + (total % 10), t('The blocks were counted one by one. A rod is 10 and a flat is 100.', 'Les blocs ont été comptés un par un. Une barre vaut 10 et une plaque vaut 100.'), 1]]),
    steps: [t('A flat is 100. A rod is 10. A small cube is 1.', 'Une plaque vaut 100. Une barre vaut 10. Un petit cube vaut 1.'), bi((f) => f.t(`Count the flats, then the rods, then the cubes: ${f.N(total)}.`, `Compte les plaques, puis les barres, puis les cubes : ${f.N(total)}.`))],
    nudge: t('Count the rods by tens. Then count the small cubes.', 'Compte les barres par dizaines. Puis compte les petits cubes.'),
  };
});

/** MS.G2.B1.1.b: tens and ones of a number */
export const tensOnes2 = numGen('MS.G2.B1.1.b', (tier, r) => {
  const v = randInt(r, tier === 1 ? 11 : 21, tier === 3 ? 199 : 99);
  const ask = tier === 1 ? 'tens' : pick(r, ['tens', 'ones'] as const);
  const tens = Math.floor((v % 100) / 10);
  const ones = v % 10;
  const h = Math.floor(v / 100);
  const ans = ask === 'tens' ? tens : ones;
  const lead = h ? `${h} hundred and ` : '';
  return {
    prompt: bi((f) => f.t(`The number is ${f.N(v)}. How many ${ask} are in the ${ask} place?`, `Le nombre est ${f.N(v)}. Combien y a-t-il de ${ask === 'tens' ? 'dizaines' : 'unités'} à la position des ${ask === 'tens' ? 'dizaines' : 'unités'} ?`)),
    answer: ans,
    wrong: wr(ans, [[ask === 'tens' ? ones : tens, t('The two places were swapped. The tens place is next to the hundreds.', 'Les deux positions ont été échangées. Les dizaines sont à côté des centaines.'), 0], [v, t('That is the whole number. Look at one place only.', 'C\'est le nombre entier. Regarde une seule position.'), 0]]),
    steps: [bi((f) => f.t(`${lead}${tens} tens and ${ones} ones make ${f.N(v)}.`, `${h ? `${h} centaine et ` : ''}${tens} dizaines et ${ones} unités font ${f.N(v)}.`)), bi((f) => f.t(`The ${ask} place has ${f.N(ans)}.`, `La position des ${ask === 'tens' ? 'dizaines' : 'unités'} a ${f.N(ans)}.`))],
    nudge: t('The last digit is the ones. The digit before it is the tens.', 'Le dernier chiffre, ce sont les unités. Celui d\'avant, ce sont les dizaines.'),
  };
});

/** MS.G2.B1.2.a: compare numbers to 200 */
export const compare2 = choiceGen('MS.G2.B1.2.a', (tier, r) => {
  const max = tier === 1 ? 50 : tier === 2 ? 100 : 200;
  const a = randInt(r, 10, max);
  const b = tier === 3 && r() < 0.5 ? a + pick(r, [-10, -1, 1, 10]) : randInt(r, 10, max);
  const right = a < b ? 0 : a > b ? 1 : 2;
  const wrongs: [Text, Text][] = [0, 1, 2].filter((i) => i !== right).map((i) => [symOptions[i]!, t('Look at the tens first, then the ones. The bigger number is the wide end of the sign.', 'Regarde d\'abord les dizaines, puis les unités. Le plus grand nombre est du côté ouvert du signe.')]);
  const m = mc(r, symOptions[right]!, wrongs);
  return {
    prompt: bi((f) => f.t(`Which sign goes in the blank? ${f.m(`${a} \\ \\underline{\\quad} \\ ${b}`)}`, `Quel signe va dans l'espace ? ${f.m(`${a} \\ \\underline{\\quad} \\ ${b}`)}`)),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('Compare the tens first. If they match, compare the ones.', 'Compare d\'abord les dizaines. Si elles sont pareilles, compare les unités.'), bi((f) => f.t(`${f.m(`${a} ${['<', '>', '='][right]} ${b}`)}.`, `${f.m(`${a} ${['<', '>', '='][right]} ${b}`)}.`))],
    nudge: t('Which number is bigger? Start with the tens.', 'Quel nombre est le plus grand ? Commence par les dizaines.'),
  };
});

/** MS.G2.B1.3.a: estimate a collection, then check by counting */
export const estimate2 = choiceGen('MS.G2.B1.3.a', (tier, r) => {
  const per = pick(r, [5, 10] as const);
  const groups = randInt(r, 2, tier === 1 ? 5 : tier === 2 ? 10 : 15);
  const real = per * groups;
  const th = pick(r, THINGS);
  const right = bi((f) => f.t(`about ${f.N(real)}`, `environ ${f.N(real)}`));
  const wrongs: [Text, Text][] = shuffle(r, [real / 2, real * 2, real + 40, Math.max(per, real - 40)]).filter((x) => x !== real && x > 0).slice(0, 3).map((x) => [bi((f) => f.t(`about ${f.N(x)}`, `environ ${f.N(x)}`)), t('Use the small group to guess. How many small groups fit in the whole pile?', 'Utilise le petit groupe pour deviner. Combien de petits groupes entrent dans tout le tas ?')]);
  const m = mc(r, right, wrongs);
  return {
    prompt: bi((f) => f.t(`A small group has ${f.N(per)} ${th[0]}. The whole pile is about ${f.N(groups)} of those groups. About how many ${th[0]} are in the pile?`, `Un petit groupe a ${f.N(per)} ${th[1]}. Tout le tas fait environ ${f.N(groups)} de ces groupes. Environ combien de ${th[1]} y a-t-il dans le tas ?`)),
    options: m.options, correct: m.correct, why: m.why, category: 'AP',
    steps: [t('Find how many groups of the small group fit in the pile.', 'Trouve combien de fois le petit groupe entre dans le tas.'), bi((f) => f.t(`${groups} groups of ${per} is about ${f.N(real)}.`, `${groups} groupes de ${per}, c'est environ ${f.N(real)}.`))],
    nudge: t('Count by the size of the small group.', 'Compte selon la taille du petit groupe.'),
  };
});

/** MS.G2.B1.4.a: count by 20s, 25s and 50s */
export const skipCount2 = numGen('MS.G2.B1.4.a', (tier, r) => {
  const step = tier === 1 ? pick(r, [20, 25, 50] as const) : pick(r, [20, 25, 50] as const);
  const start = step * randInt(r, 0, tier === 3 ? 3 : 2);
  const seq = Array.from({ length: 4 }, (_, i) => start + step * i);
  const ans = start + step * 4;
  if (ans > 200) { seq.length = 0; }
  const s0 = ans > 200 ? 0 : start;
  const s = Array.from({ length: 4 }, (_, i) => s0 + step * i);
  const a = s0 + step * 4;
  return {
    prompt: bi((f) => f.t(`Count by ${f.N(step)}s: ${s.map((x) => f.N(x)).join(', ')}, ... What number comes next?`, `Compte par bonds de ${f.N(step)} : ${s.map((x) => f.N(x)).join(', ')}, ... Quel nombre vient ensuite ?`)),
    answer: a,
    wrong: wr(a, [[a - step + 10, t('That jumps by 10. Look at how much the numbers grow each time.', 'Ça saute de 10. Regarde de combien les nombres grandissent chaque fois.'), 0], [a + step, t('That skips one number. Add the jump just once.', 'Ça saute un nombre. Ajoute le saut une seule fois.'), 0]]),
    steps: [bi((f) => f.t(`Each number grows by ${f.N(step)}.`, `Chaque nombre grandit de ${f.N(step)}.`)), bi((f) => f.t(`${f.N(s[3]!)} + ${f.N(step)} = ${f.N(a)}.`, `${f.N(s[3]!)} + ${f.N(step)} = ${f.N(a)}.`))],
    nudge: t('How much bigger is each number than the one before?', 'De combien chaque nombre est-il plus grand que le précédent ?'),
  };
});

/** MS.G2.B1.5.a: even or odd */
export const evenOdd2 = choiceGen('MS.G2.B1.5.a', (tier, r) => {
  const n = randInt(r, tier === 1 ? 2 : 10, tier === 1 ? 20 : tier === 2 ? 99 : 199);
  const even = n % 2 === 0;
  const E = t('even', 'pair'), O = t('odd', 'impair');
  const m = mc(r, even ? E : O, [[even ? O : E, even ? t('Even numbers can be shared into 2 equal groups with none left. This one can.', 'On peut partager un nombre pair en 2 groupes égaux sans reste. Celui-ci le peut.') : t('This number leaves 1 over when shared into 2 groups. That makes it odd.', 'Ce nombre laisse 1 de reste quand on le partage en 2 groupes. Il est donc impair.')]]);
  return {
    prompt: bi((f) => f.t(`Is ${f.N(n)} even or odd?`, `${f.N(n)} est-il pair ou impair ?`)),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('Look at the last digit. Even numbers end in 0, 2, 4, 6 or 8.', 'Regarde le dernier chiffre. Les nombres pairs finissent par 0, 2, 4, 6 ou 8.'), bi((f) => f.t(`${f.N(n)} ends in ${n % 10}, so it is ${even ? 'even' : 'odd'}.`, `${f.N(n)} finit par ${n % 10}, donc il est ${even ? 'pair' : 'impair'}.`))],
    nudge: t('Look at the last digit. Can you make pairs with nothing left over?', 'Regarde le dernier chiffre. Peux-tu faire des paires sans reste ?'),
  };
});

/** MS.G2.B1.6.a: fair share of up to 10 items among 2, 3, 4 or 6 sharers */
export const fairShare2 = numGen('MS.G2.B1.6.a', (tier, r) => {
  const sharers = pick(r, tier === 1 ? [2, 3] as const : [2, 3, 4, 6] as const);
  const each = randInt(r, 1, Math.max(1, Math.floor(10 / sharers)));
  const left = tier === 3 && sharers < 6 ? randInt(r, 1, sharers - 1) : 0;
  const items = Math.min(10, each * sharers + left);
  const eachReal = Math.floor(items / sharers);
  const leftReal = items - eachReal * sharers;
  const th = pick(r, THINGS);
  const askLeft = tier === 3 && leftReal > 0 && r() < 0.5;
  const ans = askLeft ? leftReal : eachReal;
  return {
    prompt: bi((f) => f.t(`${f.N(items)} ${th[0]} are shared fairly by ${f.N(sharers)} children.${leftReal ? ' Give each child as many as you can.' : ''} ${askLeft ? 'How many are left over?' : 'How many does each child get?'}`, `${f.N(items)} ${th[1]} sont partagés également entre ${f.N(sharers)} enfants.${leftReal ? ' Donne le plus possible à chaque enfant.' : ''} ${askLeft ? 'Combien en reste-t-il ?' : 'Combien chaque enfant en reçoit-il ?'}`)),
    answer: ans, category: 'AP',
    wrong: wr(ans, [[askLeft ? eachReal : leftReal, t('That answers the other question.', 'Ça répond à l\'autre question.'), 0], [items, t('That is the whole pile. Share it out.', 'C\'est tout le tas. Partage-le.'), 0]]),
    steps: [t('Deal them out one at a time to each child.', 'Distribue-les un à la fois à chaque enfant.'), bi((f) => f.t(`Each child gets ${f.N(eachReal)}${leftReal ? ` and ${f.N(leftReal)} are left over` : ''}.`, `Chaque enfant en reçoit ${f.N(eachReal)}${leftReal ? ` et il en reste ${f.N(leftReal)}` : ''}.`))],
    nudge: t('Give one to each child again and again. How many rounds can you do?', 'Donues-en un à chaque enfant, encore et encore. Combien de tours peux-tu faire ?'.replace('Donues','Donnes')),
  };
});

/** MS.G2.B1.7.a: one third and two sixths of the same whole are equal */
export const thirdsSixths2 = numGen('MS.G2.B1.7.a', (tier, r) => {
  const th = pick(r, [['pizza', 'pizza'], ['sandwich', 'sandwich'], ['ribbon', 'ruban'], ['pie', 'tarte'], ['cake', 'gâteau'], ['bar', 'barre']] as const);
  const k = tier === 1 ? 1 : randInt(r, 1, 3);
  const ask = tier === 3 && r() < 0.5 ? 'thirds' : 'sixths';
  const ans = ask === 'sixths' ? 2 * k : k;
  return {
    prompt: ask === 'sixths'
      ? bi((f) => f.t(`A ${th[0]} is cut into ${f.N(6)} equal pieces. ${k} ${k === 1 ? 'third' : 'thirds'} of it is the same as how many pieces?`, `Un(e) ${th[1]} est coupé(e) en ${f.N(6)} parts égales. ${k} ${k === 1 ? 'tiers' : 'tiers'} est égal à combien de parts ?`))
      : bi((f) => f.t(`A ${th[0]} is cut into ${f.N(6)} equal pieces. ${2 * k} ${2 * k === 1 ? 'sixth' : 'sixths'} of it is the same as how many thirds?`, `Un(e) ${th[1]} est coupé(e) en ${f.N(6)} parts égales. ${2 * k} sixièmes est égal à combien de tiers ?`)),
    answer: ans, visual: { type: 'fractionBar', n: ask === 'sixths' ? 2 * k : 2 * k, d: 6, label: false },
    wrong: wr(ans, [[ans * 3, t('Two sixths make one third. Count the pieces again.', 'Deux sixièmes font un tiers. Recompte les parts.'), 0], [ans + 1, t('Check how many sixths fit in one third.', 'Vérifie combien de sixièmes entrent dans un tiers.'), 0]]),
    steps: [t('One third is the same size as two sixths.', 'Un tiers a la même taille que deux sixièmes.'), bi((f) => f.t(`So the answer is ${f.N(ans)}.`, `La réponse est donc ${f.N(ans)}.`))],
    nudge: t('Two sixths cover the same part as one third.', 'Deux sixièmes couvrent la même partie qu\'un tiers.'),
  };
});

/** MS.G2.B2.1.a: related addition and subtraction (fact families) */
export const family2 = numGen('MS.G2.B2.1.a', (tier, r) => {
  const total = randInt(r, 8, tier === 1 ? 12 : 20);
  const a = randInt(r, 2, total - 2);
  const b = total - a;
  const form = tier === 1 ? 0 : randInt(r, 0, 2);
  const [text, ans] = form === 0 ? [`${a} + ${b} = ${total}. So ${total} − ${a} = ?`, b] : form === 1 ? [`${a} + ? = ${total}`, b] : [`${total} − ? = ${a}`, b];
  return {
    prompt: bi((f) => f.t(`Use the fact family. ${f.m(text.replace(/ So .*/, '').replace('?', '\\square'))}${form === 0 ? ` ${f.m(`${total} - ${a} = \\square`)}` : ''} What number goes in the box?`, `Utilise la famille de faits. ${f.m(text.replace(/ So .*/, '').replace('?', '\\square'))}${form === 0 ? ` ${f.m(`${total} - ${a} = \\square`)}` : ''} Quel nombre va dans la case ?`)),
    answer: ans,
    wrong: wr(ans, [[total, t('That is the total. Use the family: the two parts make the total.', 'C\'est le total. Utilise la famille : les deux parties font le total.'), 0], [total + a, t('Add and subtract go together. Think of the missing part.', 'L\'addition et la soustraction vont ensemble. Pense à la partie manquante.'), 0]]),
    steps: [bi((f) => f.t(`The family is ${f.N(a)}, ${f.N(b)} and ${f.N(total)}.`, `La famille est ${f.N(a)}, ${f.N(b)} et ${f.N(total)}.`)), bi((f) => f.t(`The missing part is ${f.N(total)} - ${f.N(a)} = ${f.N(b)}.`, `La partie manquante est ${f.N(total)} - ${f.N(a)} = ${f.N(b)}.`))],
    nudge: t('Two parts make the whole. Which part is missing?', 'Deux parties font le tout. Quelle partie manque ?'),
  };
});

/** MS.G2.B2.2.a: addition facts to 20 */
export const addFacts2 = numGen('MS.G2.B2.2.a', (tier, r) => {
  const a = randInt(r, tier === 1 ? 1 : 3, tier === 1 ? 9 : 12);
  const b = tier === 3 && r() < 0.5 ? a + pick(r, [-1, 1]) : randInt(r, tier === 1 ? 1 : 3, tier === 1 ? 9 : 9);
  const s = a + b;
  return {
    prompt: bi((f) => f.t(`Add. ${f.m(`${a} + ${b} = \\square`)}`, `Additionne. ${f.m(`${a} + ${b} = \\square`)}`)),
    answer: s,
    wrong: wr(s, [[s + 1, t('Close. Count on again from the bigger number.', 'Presque. Recompte à partir du plus grand nombre.'), 0], [s - 1, t('Close. Count on again from the bigger number.', 'Presque. Recompte à partir du plus grand nombre.'), 0], [Math.abs(a - b), t('That subtracts. This is an addition.', 'C\'est une soustraction. Ici, c\'est une addition.'), 0]]),
    steps: [t('Start at the bigger number and count on. Or make 10 first.', 'Commence au plus grand nombre et compte en avançant. Ou fais 10 d\'abord.'), bi((f) => f.t(`${f.N(a)} + ${f.N(b)} = ${f.N(s)}.`, `${f.N(a)} + ${f.N(b)} = ${f.N(s)}.`))],
    nudge: t('Try making 10 first, or use a double you know.', 'Essaie de faire 10 d\'abord, ou utilise un double que tu connais.'),
  };
});

/** MS.G2.B2.2.b: subtraction facts to 20 */
export const subFacts2 = numGen('MS.G2.B2.2.b', (tier, r) => {
  const total = randInt(r, tier === 1 ? 6 : 10, tier === 1 ? 12 : 20);
  const b = randInt(r, 1, Math.min(9, total - 1));
  const d = total - b;
  return {
    prompt: bi((f) => f.t(`Subtract. ${f.m(`${total} - ${b} = \\square`)}`, `Soustrais. ${f.m(`${total} - ${b} = \\square`)}`)),
    answer: d,
    wrong: wr(d, [[d + 1, t('Close. Count back again, or think of the addition fact.', 'Presque. Recompte à reculons, ou pense au fait d\'addition.'), 0], [d - 1, t('Close. Count back again, or think of the addition fact.', 'Presque. Recompte à reculons, ou pense au fait d\'addition.'), 0], [total + b, t('That adds. This is a subtraction.', 'C\'est une addition. Ici, c\'est une soustraction.'), 0]]),
    steps: [bi((f) => f.t(`Think: ${f.N(b)} + ? = ${f.N(total)}.`, `Pense : ${f.N(b)} + ? = ${f.N(total)}.`)), bi((f) => f.t(`${f.N(total)} - ${f.N(b)} = ${f.N(d)}.`, `${f.N(total)} - ${f.N(b)} = ${f.N(d)}.`))],
    nudge: t('Use the addition fact that goes with it.', 'Utilise le fait d\'addition qui va avec.'),
  };
});

/** MS.G2.B2.3.a: mental addition and subtraction with totals to 50 */
export const mental2 = numGen('MS.G2.B2.3.a', (tier, r) => {
  const add = r() < 0.5;
  const top = tier === 1 ? 30 : 50;
  const a = randInt(r, 5, tier === 1 ? 20 : 40);
  const b = tier === 1 ? pick(r, [10, 20, 5]) : randInt(r, 3, top - a);
  const sum = a + b;
  const [x, y] = add ? [a, b] : [sum, b];
  const ans = add ? sum : a;
  return {
    prompt: bi((f) => f.t(`Do it in your head. ${f.m(`${x} ${add ? '+' : '-'} ${y} = \\square`)}`, `Fais-le dans ta tête. ${f.m(`${x} ${add ? '+' : '-'} ${y} = \\square`)}`)),
    answer: ans,
    wrong: wr(ans, [[add ? x - y : x + y, t('That used the wrong operation. Read the sign.', 'Ce n\'est pas la bonne opération. Lis le signe.'), 0], [ans + 10, t('Check the tens. Add or take away the tens first.', 'Vérifie les dizaines. Ajoute ou enlève les dizaines d\'abord.'), 0], [ans - 10, t('Check the tens. Add or take away the tens first.', 'Vérifie les dizaines. Ajoute ou enlève les dizaines d\'abord.'), 0]]),
    steps: [t('Split the second number into tens and ones. Do the tens first.', 'Sépare le deuxième nombre en dizaines et en unités. Fais les dizaines d\'abord.'), bi((f) => f.t(`${f.N(x)} ${add ? '+' : '-'} ${f.N(y)} = ${f.N(ans)}.`, `${f.N(x)} ${add ? '+' : '-'} ${f.N(y)} = ${f.N(ans)}.`))],
    nudge: t('Jump by tens on a number line in your head.', 'Saute par dizaines sur une droite numérique dans ta tête.'),
  };
});

/** MS.G2.B2.4.a: add within 100 (stories) */
export const add2 = numGen('MS.G2.B2.4.a', (tier, r) => {
  const th = pick(r, THINGS);
  const a = randInt(r, 10, tier === 1 ? 40 : 60);
  const b = randInt(r, 5, Math.min(tier === 1 ? 30 : 40, 100 - a));
  const s = a + b;
  return {
    prompt: bi((f) => f.t(`Sam has ${f.N(a)} ${th[0]}. Pat gives Sam ${f.N(b)} more. How many ${th[0]} does Sam have now?`, `Sam a ${f.N(a)} ${th[1]}. Pat donne ${f.N(b)} de plus à Sam. Combien de ${th[1]} Sam a-t-il maintenant ?`)),
    answer: s, category: 'AP',
    wrong: wr(s, [[a - b, t('Pat gave more, so there are more now. Add.', 'Pat en a donné, donc il y en a plus. Additionne.'), 0], [a + b + 10, t('Check the tens when you add.', 'Vérifie les dizaines quand tu additionnes.'), 1], [s - 10, t('Check the tens when you add.', 'Vérifie les dizaines quand tu additionnes.'), 1]]),
    steps: [t('More are added, so add.', 'On en ajoute, donc on additionne.'), bi((f) => f.t(`${f.N(a)} + ${f.N(b)} = ${f.N(s)}.`, `${f.N(a)} + ${f.N(b)} = ${f.N(s)}.`))],
    nudge: t('Is the number going up or down? Which sign is that?', 'Le nombre monte-t-il ou descend-il ? Quel signe est-ce ?'),
  };
});

/** MS.G2.B2.4.b: subtract within 100 (stories) */
export const sub2 = numGen('MS.G2.B2.4.b', (tier, r) => {
  const th = pick(r, THINGS);
  const a = randInt(r, 30, tier === 1 ? 60 : 100);
  const b = randInt(r, 5, Math.min(tier === 1 ? 25 : 45, a - 5));
  const d = a - b;
  return {
    prompt: bi((f) => f.t(`There are ${f.N(a)} ${th[0]}. ${f.N(b)} are taken away. How many ${th[0]} are left?`, `Il y a ${f.N(a)} ${th[1]}. On en enlève ${f.N(b)}. Combien en reste-t-il ?`)),
    answer: d, category: 'AP',
    wrong: wr(d, [[a + b, t('Some were taken away, so there are fewer. Subtract.', 'On en a enlevé, donc il y en a moins. Soustrais.'), 0], [d + 10, t('Check the tens when you subtract.', 'Vérifie les dizaines quand tu soustrais.'), 1], [d - 10, t('Check the tens when you subtract.', 'Vérifie les dizaines quand tu soustrais.'), 1]]),
    steps: [t('Some are taken away, so subtract.', 'On en enlève, donc on soustrait.'), bi((f) => f.t(`${f.N(a)} - ${f.N(b)} = ${f.N(d)}.`, `${f.N(a)} - ${f.N(b)} = ${f.N(d)}.`))],
    nudge: t('Will there be more or fewer? Which sign is that?', 'Y en aura-t-il plus ou moins ? Quel signe est-ce ?'),
  };
});

/** MS.G2.B2.5.a: multiplication as repeated equal groups */
export const groups2 = numGen('MS.G2.B2.5.a', (tier, r) => {
  const per = tier === 1 ? pick(r, [2, 5, 10] as const) : randInt(r, 2, 6);
  const groups = randInt(r, 2, tier === 3 ? 6 : 4);
  const total = per * groups;
  const icon = pick(r, ['apple', 'star', 'dot'] as const);
  return {
    prompt: bi((f) => f.t(`There are ${f.N(groups)} equal groups with ${f.N(per)} in each group. How many are there in all?`, `Il y a ${f.N(groups)} groupes égaux de ${f.N(per)}. Combien y en a-t-il en tout ?`)),
    visual: { type: 'groups', groups, per, icon },
    answer: total,
    wrong: wr(total, [[groups + per, t('That adds the two numbers. Add the group size again and again.', 'Ça additionne les deux nombres. Ajoute la taille du groupe encore et encore.'), 0], [total + per, t('One group too many was counted.', 'Un groupe de trop a été compté.'), 1]]),
    steps: [bi((f) => f.t(`Add the groups: ${Array.from({ length: groups }, () => f.N(per)).join(' + ')}.`, `Additionne les groupes : ${Array.from({ length: groups }, () => f.N(per)).join(' + ')}.`)), bi((f) => f.t(`That makes ${f.N(total)}.`, `Cela fait ${f.N(total)}.`))],
    nudge: t('Count by the size of one group.', 'Compte selon la taille d\'un groupe.'),
  };
});

/** MS.G2.B2.6.a: division as equal sharing of up to 12 items */
export const share2 = numGen('MS.G2.B2.6.a', (tier, r) => {
  const sharers = pick(r, tier === 1 ? [2, 3] as const : [2, 3, 4, 6] as const);
  const each = randInt(r, 1, Math.floor(12 / sharers));
  const items = each * sharers;
  const th = pick(r, THINGS);
  return {
    prompt: bi((f) => f.t(`${f.N(items)} ${th[0]} are shared equally among ${f.N(sharers)} children. How many does each child get?`, `${f.N(items)} ${th[1]} sont partagés également entre ${f.N(sharers)} enfants. Combien chaque enfant en reçoit-il ?`)),
    visual: { type: 'groups', groups: sharers, per: each, icon: 'dot' },
    answer: each, category: 'AP',
    wrong: wr(each, [[items - sharers, t('Share them out. Each child gets the same number.', 'Partage-les. Chaque enfant en reçoit autant.'), 0], [sharers, t('That is the number of children. How many does each get?', 'C\'est le nombre d\'enfants. Combien chacun en reçoit-il ?'), 0]]),
    steps: [t('Deal them out one at a time until none are left.', 'Distribue-les un à la fois jusqu\'à ce qu\'il n\'en reste plus.'), bi((f) => f.t(`Each child gets ${f.N(each)}.`, `Chaque enfant en reçoit ${f.N(each)}.`))],
    nudge: t('Make equal groups. How many are in each?', 'Fais des groupes égaux. Combien y en a-t-il dans chacun ?'),
  };
});

export const GENERATORS_G2B: Record<string, Generator> = {
  'MS.G2.B1.1.a': readBlocks2,
  'MS.G2.B1.1.b': tensOnes2,
  'MS.G2.B1.2.a': compare2,
  'MS.G2.B1.3.a': estimate2,
  'MS.G2.B1.4.a': skipCount2,
  'MS.G2.B1.5.a': evenOdd2,
  'MS.G2.B1.6.a': fairShare2,
  'MS.G2.B1.7.a': thirdsSixths2,
  'MS.G2.B2.1.a': family2,
  'MS.G2.B2.2.a': addFacts2,
  'MS.G2.B2.2.b': subFacts2,
  'MS.G2.B2.3.a': mental2,
  'MS.G2.B2.4.a': add2,
  'MS.G2.B2.4.b': sub2,
  'MS.G2.B2.5.a': groups2,
  'MS.G2.B2.6.a': share2,
};
