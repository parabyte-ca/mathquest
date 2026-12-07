// Grade 3 Data strand (D): sorting with Venn diagrams and tree diagrams, frequency tables, pictographs and bar graphs with a
// scale, mode and mean, reading graphs to decide, likelihood words, and predicting whether mean and mode match.
// Words and numbers only, like Grade 4 Data: no drawn graphs yet.
import { pick, randInt, shuffle } from '../rng.js';
import type { Generator, Text } from '../items/types.js';
import { bi, choiceGen, keepWrong as wr, mc, numGen } from './dsl.js';
import { t } from './kit.js';

const same = (n: number): Text => bi((f) => f.t(`The answer is ${f.N(n)}.`, `La réponse est ${f.N(n)}.`));
const ord = (n: number): string => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;
const ordFr = (n: number): string => (n === 1 ? '1re' : `${n}e`);
const pos = (list: [number, Text, number?][]): [number, Text, number?][] => list.filter(([v]) => v >= 0);

/** MS.G3.D1.1.a: sort with a Venn diagram (two attributes) */
const VENN: [[string, string], [string, string]][] = [
  [['play soccer', 'jouent au soccer'], ['swim', 'nagent']],
  [['have a dog', 'ont un chien'], ['have a cat', 'ont un chat']],
  [['like apples', 'aiment les pommes'], ['like bananas', 'aiment les bananes']],
  [['walk to school', 'vont à l\'école à pied'], ['ride a bike', 'vont à l\'école à vélo']],
  [['play piano', 'jouent du piano'], ['play drums', 'jouent de la batterie']],
];
export const venn3 = numGen('MS.G3.D1.1.a', (tier, r) => {
  const [a, b] = pick(r, VENN);
  const onlyA = randInt(r, 2, 8), onlyB = randInt(r, 2, 8), both = randInt(r, 1, 5), neither = randInt(r, 1, 6);
  if (tier === 1) {
    const ans = onlyA + both;
    return {
      prompt: bi((f) => f.t(`A Venn diagram sorts students. ${f.N(onlyA)} students ${a[0]} only, ${f.N(onlyB)} students ${b[0]} only, and ${f.N(both)} students do both (they are in the middle where the circles overlap). How many students ${a[0]} in all?`, `Un diagramme de Venn trie des élèves. ${f.N(onlyA)} élèves ${a[1]} seulement, ${f.N(onlyB)} élèves ${b[1]} seulement, et ${f.N(both)} élèves font les deux (ils sont au milieu, là où les cercles se chevauchent). Combien d'élèves ${a[1]} en tout ?`)),
      answer: ans,
      wrong: wr(ans, [[onlyA, t('That is only the students in the left part. The students in the middle also ' + a[0] + '.', 'Ce sont seulement les élèves de la partie de gauche. Les élèves du milieu le font aussi.'), 0], [onlyA + onlyB + both, t('That counts everyone in the diagram. Only count the circle for this group.', 'Cela compte tout le monde dans le diagramme. Compte seulement le cercle de ce groupe.'), 0]]),
      steps: [t('The whole circle is the part by itself plus the middle part.', 'Le cercle entier est la partie seule plus la partie du milieu.'), bi((f) => f.t(`${f.N(onlyA)} + ${f.N(both)} = ${f.N(ans)}.`, `${f.N(onlyA)} + ${f.N(both)} = ${f.N(ans)}.`))],
      nudge: t('The middle belongs to both circles. Count it with this circle.', 'Le milieu appartient aux deux cercles. Compte-le avec ce cercle.'),
    };
  }
  if (tier === 2) {
    const ans = onlyA + onlyB + both + neither;
    return {
      prompt: bi((f) => f.t(`A Venn diagram sorts a class. ${f.N(onlyA)} students ${a[0]} only, ${f.N(onlyB)} students ${b[0]} only, ${f.N(both)} do both, and ${f.N(neither)} do neither (they are outside both circles). How many students are in the class?`, `Un diagramme de Venn trie une classe. ${f.N(onlyA)} élèves ${a[1]} seulement, ${f.N(onlyB)} élèves ${b[1]} seulement, ${f.N(both)} font les deux et ${f.N(neither)} ne font ni l'un ni l'autre (ils sont à l'extérieur des deux cercles). Combien d'élèves y a-t-il dans la classe ?`)),
      answer: ans,
      wrong: wr(ans, [[onlyA + onlyB + both, t('That leaves out the students outside both circles. They are in the class too.', 'Cela oublie les élèves à l\'extérieur des deux cercles. Ils sont aussi dans la classe.'), 0], [onlyA + onlyB + 2 * both + neither, t('The students in the middle were counted twice. Count them once.', 'Les élèves du milieu ont été comptés deux fois. Compte-les une seule fois.'), 0]]),
      steps: [t('Add the left part, the middle, the right part and the outside.', 'Additionne la partie de gauche, le milieu, la partie de droite et l\'extérieur.'), same(ans)],
      nudge: t('Every student is in exactly one part of the picture. Add all the parts.', 'Chaque élève est dans une seule partie de l\'image. Additionne toutes les parties.'),
    };
  }
  const inA = onlyA + both, inB = onlyB + both, total = onlyA + onlyB + both + neither;
  return {
    prompt: bi((f) => f.t(`${f.N(total)} students are sorted. In all, ${f.N(inA)} students ${a[0]}, ${f.N(inB)} students ${b[0]}, and ${f.N(both)} students do both. How many students do neither?`, `${f.N(total)} élèves sont triés. En tout, ${f.N(inA)} élèves ${a[1]}, ${f.N(inB)} élèves ${b[1]}, et ${f.N(both)} élèves font les deux. Combien d'élèves ne font ni l'un ni l'autre ?`)),
    answer: neither,
    wrong: wr(neither, pos([[total - inA - inB, t('The students who do both were taken away twice. Add the two groups, then take away the overlap once.', 'Les élèves qui font les deux ont été retirés deux fois. Additionne les deux groupes, puis retire le chevauchement une seule fois.'), 0], [total - inA - inB + 2 * both, t('The overlap was added instead of taken away. Check the sign.', 'Le chevauchement a été ajouté au lieu d\'être retiré. Vérifie le signe.'), 1]])),
    steps: [bi((f) => f.t(`First find how many students are in at least one circle: ${f.N(inA)} + ${f.N(inB)} - ${f.N(both)} = ${f.N(inA + inB - both)}. The middle was counted twice, so take it away once.`, `Trouve d'abord combien d'élèves sont dans au moins un cercle : ${f.N(inA)} + ${f.N(inB)} - ${f.N(both)} = ${f.N(inA + inB - both)}. Le milieu a été compté deux fois : retire-le une fois.`)), bi((f) => f.t(`${f.N(total)} - ${f.N(inA + inB - both)} = ${f.N(neither)} students are outside both circles.`, `${f.N(total)} - ${f.N(inA + inB - both)} = ${f.N(neither)} élèves sont à l'extérieur des deux cercles.`))],
    nudge: t('The students in the middle are in both totals. Count them only once.', 'Les élèves du milieu sont dans les deux totaux. Compte-les une seule fois.'),
  };
});

/** MS.G3.D1.1.b: a tree diagram shows every combination of choices */
const CHOICES: [string, string][][] = [
  [['shirts', 'chandails'], ['pairs of pants', 'pantalons'], ['hats', 'chapeaux']],
  [['kinds of bread', 'sortes de pain'], ['fillings', 'garnitures'], ['sauces', 'sauces']],
  [['flavours of ice cream', 'saveurs de crème glacée'], ['kinds of cone', 'sortes de cornet'], ['toppings', 'garnitures']],
  [['colours of cup', 'couleurs de gobelet'], ['kinds of drink', 'sortes de boisson'], ['straws', 'pailles']],
];
export const tree3 = numGen('MS.G3.D1.1.b', (tier, r) => {
  const s = pick(r, CHOICES);
  const n = tier === 3 ? 3 : 2;
  const counts = Array.from({ length: n }, (_, i) => (tier === 1 ? randInt(r, 2, 3) : tier === 2 ? randInt(r, 2, 5) : i === 2 ? 2 : randInt(r, 2, 3)));
  const ans = counts.reduce((x, y) => x * y, 1);
  const parts = (lang: 0 | 1, f: { N: (x: number) => string }): string => counts.map((c, i) => `${f.N(c)} ${s[i]![lang]}`).join(lang === 0 ? ', ' : ', ');
  return {
    prompt: bi((f) => f.t(`A tree diagram shows every way to combine choices. You choose one of each: ${parts(0, f)}. How many different combinations are there? (How many branches end the tree?)`, `Un diagramme en arbre montre toutes les façons de combiner des choix. Tu choisis un de chaque : ${parts(1, f)}. Combien y a-t-il de combinaisons différentes ? (Combien de branches terminent l'arbre ?)`)),
    answer: ans,
    wrong: wr(ans, [[counts.reduce((x, y) => x + y, 0), t('That adds the choices. Each choice branches again, so multiply.', 'Les choix sont additionnés. Chaque choix se divise encore, alors multiplie.'), 0], ...(n === 3 ? [[counts[0]! * counts[1]!, t('That leaves out the last choice. Multiply by it too.', 'Cela oublie le dernier choix. Multiplie aussi par celui-ci.'), 0] as [number, Text, number]] : [])]),
    steps: [t('Each first choice branches into every second choice. So multiply the numbers of choices.', 'Chaque premier choix se divise en tous les deuxièmes choix. Alors multiplie les nombres de choix.'), bi((f) => f.t(`${counts.map((c) => f.N(c)).join(' × ')} = ${f.N(ans)}.`, `${counts.map((c) => f.N(c)).join(' × ')} = ${f.N(ans)}.`))],
    nudge: t('Picture the tree. How many branches grow from each branch?', 'Imagine l\'arbre. Combien de branches poussent de chaque branche ?'),
  };
});

/** MS.G3.D1.2.a: collect votes and organize them in a frequency table */
const SETS: [string, string][][] = [
  [['cats', 'chats'], ['dogs', 'chiens'], ['fish', 'poissons'], ['birds', 'oiseaux']],
  [['soccer', 'soccer'], ['hockey', 'hockey'], ['swimming', 'natation'], ['tag', 'tag']],
  [['pizza', 'pizza'], ['tacos', 'tacos'], ['pasta', 'pâtes'], ['soup', 'soupe']],
  [['red', 'rouge'], ['blue', 'bleu'], ['green', 'vert'], ['yellow', 'jaune']],
];
export const frequency3 = numGen('MS.G3.D1.2.a', (tier, r) => {
  const cats = pick(r, SETS).slice(0, tier === 1 ? 3 : 4);
  const counts = tier === 3 ? shuffle(r, [1, 2, 3, 4, 5, 6]).slice(0, 4) : cats.map(() => randInt(r, 2, tier === 1 ? 5 : 6));
  const votes = shuffle(r, cats.flatMap((c, i) => Array.from({ length: counts[i]! }, () => c)));
  const i = randInt(r, 0, cats.length - 1);
  let j = randInt(r, 0, cats.length - 1);
  while (j === i) j = randInt(r, 0, cats.length - 1);
  const hi = counts.indexOf(Math.max(...counts)), lo = counts.indexOf(Math.min(...counts));
  const [ans, qEn, qFr, exEn, exFr]: [number, string, string, string, string] = tier === 1
    ? [counts[i]!, `How many votes did ${cats[i]![0]} get?`, `Combien de votes ${cats[i]![1]} a-t-il obtenus ?`, 'Count the tally for that choice.', 'Compte le pointage de ce choix.']
    : tier === 2
      ? [counts[i]! + counts[j]!, `How many votes did ${cats[i]![0]} and ${cats[j]![0]} get together?`, `Combien de votes ${cats[i]![1]} et ${cats[j]![1]} ont-ils obtenus ensemble ?`, 'Fill in the frequency table, then add the two rows.', 'Remplis le tableau de fréquences, puis additionne les deux lignes.']
      : [counts[hi]! - counts[lo]!, 'How many more votes did the most popular choice get than the least popular choice?', 'Combien de votes de plus le choix le plus populaire a-t-il obtenus que le choix le moins populaire ?', 'Fill in the frequency table, find the biggest and smallest rows, then subtract.', 'Remplis le tableau de fréquences, trouve la plus grande et la plus petite ligne, puis soustrais.'];
  return {
    prompt: t(`Students voted for their favourite. The votes were: ${votes.map((v) => v[0]).join(', ')}. ${qEn}`, `Des élèves ont voté pour leur préféré. Les votes étaient : ${votes.map((v) => v[1]).join(', ')}. ${qFr}`),
    answer: ans,
    wrong: wr(ans, tier === 1 ? [[votes.length, t('That is all the votes. Count only the votes for this choice.', 'Ce sont tous les votes. Compte seulement les votes de ce choix.'), 0], [counts[i]! + 1, t('One vote was counted twice. Cross off each vote as you count it.', 'Un vote a été compté deux fois. Barre chaque vote au fur et à mesure.'), 0]] : tier === 2 ? [[counts[i]!, t('That is only one choice. Add the other one too.', 'C\'est seulement un choix. Ajoute aussi l\'autre.'), 0]] : [[counts[hi]!, t('That is the most popular choice by itself. Subtract the least popular.', 'C\'est le choix le plus populaire seul. Soustrais le moins populaire.'), 1], [votes.length, t('That is all the votes. Subtract the smallest row from the biggest.', 'Ce sont tous les votes. Soustrais la plus petite ligne de la plus grande.'), 1]]),
    steps: [t(exEn, exFr), same(ans)],
    nudge: t('Cross off each vote as you count it, and keep a tally for each choice.', 'Barre chaque vote au fur et à mesure et garde un pointage pour chaque choix.'),
  };
});

/** MS.G3.D1.3.a: pictographs with many-to-one correspondence */
const THINGS: [string, string][] = [['books', 'livres'], ['stickers', 'autocollants'], ['cans of food', 'boîtes de conserve'], ['pencils', 'crayons']];
export const pictograph3 = numGen('MS.G3.D1.3.a', (tier, r) => {
  const th = pick(r, THINGS);
  const k = pick(r, tier === 1 ? [2, 5, 10] : tier === 2 ? [2, 4, 10] : [2, 5, 10]);
  const rooms = ['Room 4', 'Room 7', 'Room 9', 'Room 12'];
  const room = pick(r, rooms);
  const roomFr = room.replace('Room', 'La classe');
  const s = randInt(r, 3, 8);
  if (tier === 3) {
    const total = s * k;
    return {
      prompt: bi((f) => f.t(`You are making a pictograph. Each symbol will stand for ${f.N(k)} ${th[0]}. ${room} collected ${f.N(total)} ${th[0]}. How many symbols do you draw for ${room}?`, `Tu fais un pictogramme. Chaque symbole représentera ${f.N(k)} ${th[1]}. ${roomFr} a recueilli ${f.N(total)} ${th[1]}. Combien de symboles dessines-tu pour ${roomFr.toLowerCase()} ?`)),
      answer: s,
      wrong: wr(s, [[total, t('That is the number of items. One symbol stands for many items, so you need far fewer symbols.', 'C\'est le nombre d\'objets. Un symbole représente plusieurs objets, donc il faut bien moins de symboles.'), 0], [s + 1, t('Check by counting by the key: does your number of symbols reach exactly the total?', 'Vérifie en comptant selon la légende : ton nombre de symboles atteint-il exactement le total ?'), 1]]),
      steps: [t('One symbol stands for the key number. Divide the total by the key.', 'Un symbole représente le nombre de la légende. Divise le total par la légende.'), bi((f) => f.t(`${f.N(total)} ÷ ${f.N(k)} = ${f.N(s)} symbols.`, `${f.N(total)} ÷ ${f.N(k)} = ${f.N(s)} symboles.`))],
      nudge: t('How many groups of the key number fit in the total?', 'Combien de groupes du nombre de la légende entrent dans le total ?'),
    };
  }
  const half = tier === 2;
  const ans = half ? s * k + k / 2 : s * k;
  return {
    prompt: bi((f) => f.t(`A pictograph shows ${th[0]} collected by each class. The key says each symbol stands for ${f.N(k)} ${th[0]}. ${room} has ${f.N(s)} symbols${half ? ' and one half symbol' : ''}. How many ${th[0]} did ${room} collect?`, `Un pictogramme montre les ${th[1]} recueillis par chaque classe. La légende dit que chaque symbole représente ${f.N(k)} ${th[1]}. ${roomFr} a ${f.N(s)} symboles${half ? ' et un demi-symbole' : ''}. Combien de ${th[1]} ${roomFr.toLowerCase()} a-t-elle recueillis ?`)),
    answer: ans,
    wrong: wr(ans, half ? [[s * k, t('A half symbol stands for half of the key number. Add it.', 'Un demi-symbole représente la moitié du nombre de la légende. Ajoute-le.'), 1], [s * k + k, t('A half symbol is only half of the key number, not all of it.', 'Un demi-symbole est seulement la moitié du nombre de la légende, pas tout.'), 1], [s, t('That is the number of symbols. Each symbol stands for more than one.', 'C\'est le nombre de symboles. Chaque symbole en représente plus d\'un.'), 0]] : [[s, t('That is the number of symbols. Each symbol stands for more than one.', 'C\'est le nombre de symboles. Chaque symbole en représente plus d\'un.'), 0], [s + k, t('That adds the key to the number of symbols. Multiply instead.', 'La légende est ajoutée au nombre de symboles. Multiplie plutôt.'), 0]]),
    steps: [t(half ? 'Count by the key for the whole symbols. A half symbol is half of the key number.' : 'Skip count by the key number once for each symbol.', half ? 'Compte selon la légende pour les symboles entiers. Un demi-symbole est la moitié du nombre de la légende.' : 'Compte par bonds du nombre de la légende, une fois pour chaque symbole.'), same(ans)],
    nudge: t('One symbol is not one item. Read the key first.', 'Un symbole n\'est pas un objet. Lis d\'abord la légende.'),
  };
});

/** MS.G3.D1.3.b: read a bar graph with a scale */
export const barScale3 = numGen('MS.G3.D1.3.b', (tier, r) => {
  const day = pick(r, [['Monday', 'lundi'], ['Tuesday', 'mardi'], ['Wednesday', 'mercredi'], ['Thursday', 'jeudi'], ['Friday', 'vendredi']] as [string, string][]);
  if (tier === 1 || tier === 2) {
    const s = tier === 1 ? pick(r, [2, 5, 10]) : pick(r, [2, 4, 10, 20]);
    const k = randInt(r, 2, 8);
    const half = tier === 2;
    const ans = half ? k * s + s / 2 : k * s;
    return {
      prompt: bi((f) => f.t(`A bar graph has gridlines that count by ${f.N(s)}: ${f.N(0)}, ${f.N(s)}, ${f.N(2 * s)}, and so on. The bar for ${day[0]} ${half ? `stops halfway between the ${ord(k)} and the ${ord(k + 1)} gridlines above zero` : `reaches the ${ord(k)} gridline above zero`}. What number does the bar show?`, `Un diagramme à bandes a des lignes de quadrillage qui comptent par ${f.N(s)} : ${f.N(0)}, ${f.N(s)}, ${f.N(2 * s)}, et ainsi de suite. La bande de ${day[1]} ${half ? `s'arrête à mi-chemin entre la ${ordFr(k)} et la ${ordFr(k + 1)} ligne au-dessus de zéro` : `atteint la ${ordFr(k)} ligne au-dessus de zéro`}. Quel nombre la bande montre-t-elle ?`)),
      answer: ans,
      wrong: wr(ans, half ? [[k * s, t('The bar goes past that gridline. It stops halfway to the next one.', 'La bande dépasse cette ligne. Elle s\'arrête à mi-chemin de la suivante.'), 1], [(k + 1) * s, t('The bar stops halfway, not at the next gridline.', 'La bande s\'arrête à mi-chemin, pas à la ligne suivante.'), 1], [k, t('That is the gridline number. Count by the scale.', 'C\'est le numéro de la ligne. Compte selon l\'échelle.'), 0]] : [[k, t('That is the gridline number. Count by the scale.', 'C\'est le numéro de la ligne. Compte selon l\'échelle.'), 0], [(k + 1) * s, t('The bar stops one gridline sooner.', 'La bande s\'arrête une ligne plus tôt.'), 0]]),
      steps: [t(half ? 'Skip count by the scale up to the lower gridline, then add half of one step.' : 'Skip count by the scale, one count for each gridline.', half ? 'Compte par bonds de l\'échelle jusqu\'à la ligne du bas, puis ajoute la moitié d\'un bond.' : 'Compte par bonds de l\'échelle, un bond pour chaque ligne.'), same(ans)],
      nudge: t('The gridlines do not count by ones. What is the scale?', 'Les lignes ne comptent pas par un. Quelle est l\'échelle ?'),
    };
  }
  const s = pick(r, [5, 10, 20, 25, 50]);
  const k1 = randInt(r, 5, 9);
  let k2 = randInt(r, 1, 4);
  if (k2 === k1) k2 += 1;
  const ans = Math.abs(k1 - k2) * s;
  return {
    prompt: bi((f) => f.t(`A bar graph has gridlines that count by ${f.N(s)}. The bar for ${day[0]} reaches the ${ord(k1)} gridline above zero. The bar for the next day reaches the ${ord(k2)} gridline. How many more does the taller bar show than the shorter bar?`, `Un diagramme à bandes a des lignes de quadrillage qui comptent par ${f.N(s)}. La bande de ${day[1]} atteint la ${ordFr(k1)} ligne au-dessus de zéro. La bande du jour suivant atteint la ${ordFr(k2)} ligne. Combien de plus la bande la plus haute montre-t-elle que la plus basse ?`)),
    answer: ans,
    wrong: wr(ans, [[Math.abs(k1 - k2), t('That is the number of gridlines between the bars. Count by the scale.', 'C\'est le nombre de lignes entre les bandes. Compte selon l\'échelle.'), 0], [(k1 + k2) * s, t('That adds the two bars. "How many more" means subtract.', 'Les deux bandes sont additionnées. « Combien de plus » veut dire soustraire.'), 1]]),
    steps: [bi((f) => f.t(`The bars are ${f.N(k1 * s)} and ${f.N(k2 * s)}. Subtract the smaller from the bigger.`, `Les bandes montrent ${f.N(k1 * s)} et ${f.N(k2 * s)}. Soustrais la plus petite de la plus grande.`)), same(ans)],
    nudge: t('Turn each bar into a number first, using the scale.', 'Transforme d\'abord chaque bande en nombre, avec l\'échelle.'),
  };
});

/** Counts of each value in a list */
const tally = (xs: number[]): Map<number, number> => { const c = new Map<number, number>(); xs.forEach((x) => c.set(x, (c.get(x) ?? 0) + 1)); return c; };
const modesOf = (xs: number[]): number[] => { const c = tally(xs); const top = Math.max(...c.values()); return [...c].filter(([, v]) => v === top).map(([k]) => k).sort((a, b) => a - b); };
const showList = (f: { m: (s: string) => string; n: (x: number) => string }, xs: number[]): string => f.m(xs.map((x) => f.n(x)).join(',\\ '));

/** A list of numbers with one mode (three times) or two modes (three times each); every other value shows up at most twice. */
const modeList = (r: () => number, lo: number, hi: number, modes: 1 | 2, extra: number): number[] => {
  const pool = shuffle(r, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i));
  const ms = pool.slice(0, modes);
  const rest = pool.slice(modes, modes + extra);
  const xs = [...ms.flatMap((m) => [m, m, m]), ...rest.flatMap((x, i) => (i % 2 === 0 ? [x, x] : [x]))];
  return shuffle(r, xs);
};

/** MS.G3.D1.4.a: the mode(s) */
export const mode3 = numGen('MS.G3.D1.4.a', (tier, r) => {
  if (tier === 3) {
    const two = r() < 0.5;
    const xs = modeList(r, 1, 12, two ? 2 : 1, two ? 2 : 3);
    const ans = two ? 2 : 1;
    return {
      prompt: bi((f) => f.t(`Here is a data set: ${showList(f, xs)}. A set can have one mode, more than one mode, or (if every value shows up once) no mode. How many modes does this set have?`, `Voici un ensemble de données : ${showList(f, xs)}. Un ensemble peut avoir un mode, plusieurs modes ou (si chaque valeur n'apparaît qu'une fois) aucun mode. Combien de modes cet ensemble a-t-il ?`)),
      answer: ans,
      wrong: wr(ans, [[two ? 1 : 2, t('Count how many times each value shows up. Is the top count shared?', 'Compte combien de fois chaque valeur apparaît. Le plus grand compte est-il partagé ?'), 0], [3, t('That is how many times the mode shows up, not how many modes there are.', 'C\'est le nombre de fois que le mode apparaît, pas le nombre de modes.'), 0]]),
      steps: [t('Count how many times each value shows up. The mode is the value that shows up the most. If two values tie for the most, there are two modes.', 'Compte combien de fois chaque valeur apparaît. Le mode est la valeur qui apparaît le plus. Si deux valeurs sont à égalité, il y a deux modes.'), same(ans)],
      nudge: t('Which values show up the most times? Is it one value or more?', 'Quelles valeurs apparaissent le plus souvent ? Est-ce une valeur ou plus ?'),
    };
  }
  const xs = tier === 1 ? modeList(r, 1, 12, 1, 3) : modeList(r, 10, 60, 1, 4);
  const [m] = modesOf(xs);
  const second = [...tally(xs)].filter(([k, v]) => k !== m && v === 2).map(([k]) => k)[0];
  return {
    prompt: bi((f) => f.t(`Here is a data set: ${showList(f, xs)}. What is the mode?`, `Voici un ensemble de données : ${showList(f, xs)}. Quel est le mode ?`)),
    answer: m!,
    wrong: wr(m!, [[Math.max(...xs), t('That is the greatest number, not the one that shows up most.', 'C\'est le plus grand nombre, pas celui qui apparaît le plus.'), 0], ...(second !== undefined ? [[second, t('That one shows up twice, but another number shows up more often.', 'Celui-ci apparaît deux fois, mais un autre nombre apparaît plus souvent.'), 0] as [number, Text, number]] : []), [3, t('That is how many times the mode shows up. The mode is the number itself.', 'C\'est le nombre de fois que le mode apparaît. Le mode est le nombre lui-même.'), 1]]),
    steps: [t('Count how many times each number shows up. The mode is the number that shows up the most.', 'Compte combien de fois chaque nombre apparaît. Le mode est le nombre qui apparaît le plus.'), same(m!)],
    nudge: t('Sort the numbers into order. Equal numbers will sit side by side.', 'Mets les nombres en ordre. Les nombres égaux seront côte à côte.'),
  };
});

/** MS.G3.D1.4.b: the mean as equal sharing */
export const mean3 = numGen('MS.G3.D1.4.b', (tier, r) => {
  const n = tier === 1 ? 4 : 5;
  let xs: number[] = [];
  let mean = 0;
  for (let tries = 0; tries < 200; tries++) {
    mean = randInt(r, tier === 1 ? 3 : 5, tier === 1 ? 9 : 15);
    const devs = Array.from({ length: n - 1 }, () => randInt(r, -4, 4));
    devs.push(-devs.reduce((a, b) => a + b, 0));
    xs = devs.map((d) => mean + d);
    if (xs.every((x) => x >= 1 && x <= 30) && new Set(xs).size >= 3) break;
  }
  const total = xs.reduce((a, b) => a + b, 0);
  const things = pick(r, [['stickers', 'autocollants'], ['marbles', 'billes'], ['cards', 'cartes']] as [string, string][]);
  if (tier === 3) {
    const shown = xs.slice(0, n - 1);
    const ans = xs[n - 1]!;
    return {
      prompt: bi((f) => f.t(`${f.N(n)} friends have a mean of ${f.N(mean)} ${things[0]} each. Four of them have ${showList(f, shown)}. How many does the fifth friend have?`, `${f.N(n)} amis ont une moyenne de ${f.N(mean)} ${things[1]} chacun. Quatre d'entre eux ont ${showList(f, shown)}. Combien le cinquième ami en a-t-il ?`)),
      answer: ans,
      wrong: wr(ans, pos([[mean, t('That is the mean, not the missing number. The mean tells you the total when shared equally.', 'C\'est la moyenne, pas le nombre manquant. La moyenne donne le total quand on partage également.'), 0], [total, t('That is the total for all five. Take away the four you know.', 'C\'est le total des cinq. Retire les quatre que tu connais.'), 1]])),
      steps: [bi((f) => f.t(`If the mean is ${f.N(mean)} for ${f.N(n)} friends, the total is ${f.N(n)} × ${f.N(mean)} = ${f.N(total)}.`, `Si la moyenne est ${f.N(mean)} pour ${f.N(n)} amis, le total est ${f.N(n)} × ${f.N(mean)} = ${f.N(total)}.`)), bi((f) => f.t(`${f.N(total)} - ${f.N(shown.reduce((a, b) => a + b, 0))} = ${f.N(ans)}.`, `${f.N(total)} - ${f.N(shown.reduce((a, b) => a + b, 0))} = ${f.N(ans)}.`))],
      nudge: t('Work out the total first: the mean times the number of friends.', 'Trouve d\'abord le total : la moyenne fois le nombre d\'amis.'),
    };
  }
  return {
    prompt: bi((f) => f.t(`${f.N(n)} friends have ${showList(f, xs)} ${things[0]}. They put them all together and share them equally. How many does each friend get? (That number is the mean.)`, `${f.N(n)} amis ont ${showList(f, xs)} ${things[1]}. Ils les mettent tous ensemble et les partagent également. Combien chaque ami en reçoit-il ? (Ce nombre est la moyenne.)`)),
    answer: mean,
    wrong: wr(mean, [[total, t('That is the total. Share it equally among the friends.', 'C\'est le total. Partage-le également entre les amis.'), 1], [Math.max(...xs), t('That is the greatest number, not the equal share.', 'C\'est le plus grand nombre, pas le partage égal.'), 0]]),
    steps: [bi((f) => f.t(`Put them all together: the total is ${f.N(total)}.`, `Mets-les ensemble : le total est ${f.N(total)}.`)), bi((f) => f.t(`Share equally: ${f.N(total)} ÷ ${f.N(n)} = ${f.N(mean)}.`, `Partage également : ${f.N(total)} ÷ ${f.N(n)} = ${f.N(mean)}.`))],
    nudge: t('Add everything first. Then share the total equally.', 'Additionne tout d\'abord. Puis partage le total également.'),
  };
});

/** MS.G3.D1.5.a: read a bar graph (as numbers) and make a decision */
const BARS: [string, string][][] = [
  [['Monday', 'lundi'], ['Tuesday', 'mardi'], ['Wednesday', 'mercredi']],
  [['Room 4', 'la classe 4'], ['Room 7', 'la classe 7'], ['Room 9', 'la classe 9']],
  [['the library', 'la bibliothèque'], ['the gym', 'le gymnase'], ['the garden', 'le jardin']],
];
export const analyse3 = numGen('MS.G3.D1.5.a', (tier, r) => {
  const bars = pick(r, BARS);
  const s = pick(r, tier === 1 ? [5, 10] : [2, 5, 10, 20]);
  const ks = shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 3);
  const vals = ks.map((k) => k * s);
  const total = vals.reduce((a, b) => a + b, 0);
  const read = (f: { N: (x: number) => string }, fr: boolean): string => bars.map((b, i) => `${fr ? b[1] : b[0]}: ${f.N(vals[i]!)}`).join('; ');
  const intro = (f: { N: (x: number) => string; t: (a: string, b: string) => string }): string => f.t(`A bar graph shows cans collected. Its gridlines count by ${f.N(s)}. The bars show ${read(f, false)}.`, `Un diagramme à bandes montre des boîtes de conserve recueillies. Ses lignes comptent par ${f.N(s)}. Les bandes montrent ${read(f, true)}.`);
  if (tier === 1) {
    const hi = vals.indexOf(Math.max(...vals)), lo = vals.indexOf(Math.min(...vals));
    const ans = vals[hi]! - vals[lo]!;
    return {
      prompt: bi((f) => `${intro(f)} ${f.t(`How many more cans does ${bars[hi]![0]} have than ${bars[lo]![0]}?`, `Combien de boîtes de plus ${bars[hi]![1]} a-t-elle que ${bars[lo]![1]} ?`)}`),
      answer: ans,
      wrong: wr(ans, [[vals[hi]! + vals[lo]!, t('That adds the two bars. "How many more" means subtract.', 'Les deux bandes sont additionnées. « Combien de plus » veut dire soustraire.'), 1], [Math.abs(ks[hi]! - ks[lo]!), t('That is the number of gridlines between the bars. Use the scale.', 'C\'est le nombre de lignes entre les bandes. Utilise l\'échelle.'), 0]]),
      steps: [t('Find the two bars and subtract the smaller from the bigger.', 'Trouve les deux bandes et soustrais la plus petite de la plus grande.'), same(ans)],
      nudge: t('Which bars are you comparing? Subtract.', 'Quelles bandes compares-tu ? Soustrais.'),
    };
  }
  if (tier === 2) {
    return {
      prompt: bi((f) => `${intro(f)} ${f.t('How many cans were collected in all?', 'Combien de boîtes ont été recueillies en tout ?')}`),
      answer: total,
      wrong: wr(total, [[Math.max(...vals), t('That is only the tallest bar. Add all the bars.', 'C\'est seulement la bande la plus haute. Additionne toutes les bandes.'), 0], [ks.reduce((a, b) => a + b, 0), t('That adds the gridline numbers. Use the scale first.', 'Ce sont les numéros de lignes qui sont additionnés. Utilise d\'abord l\'échelle.'), 0]]),
      steps: [t('Read each bar using the scale, then add them.', 'Lis chaque bande avec l\'échelle, puis additionne-les.'), same(total)],
      nudge: t('Add all three bars.', 'Additionne les trois bandes.'),
    };
  }
  const goal = total + s * randInt(r, 2, 6);
  const ans = goal - total;
  return {
    prompt: bi((f) => `${intro(f)} ${f.t(`The class goal is ${f.N(goal)} cans. How many more cans does the class need to reach the goal?`, `L'objectif de la classe est de ${f.N(goal)} boîtes. Combien de boîtes de plus la classe doit-elle recueillir pour atteindre l'objectif ?`)}`),
    answer: ans,
    wrong: wr(ans, [[total, t('That is how many were collected. Find how far that is from the goal.', 'C\'est ce qui a été recueilli. Trouve ce qui manque pour atteindre l\'objectif.'), 1], [goal + total, t('That adds the goal to the total. Subtract instead.', 'L\'objectif est ajouté au total. Soustrais plutôt.'), 1]]),
    steps: [bi((f) => f.t(`First find how many were collected: ${f.N(total)}.`, `Trouve d'abord combien ont été recueillies : ${f.N(total)}.`)), bi((f) => f.t(`${f.N(goal)} - ${f.N(total)} = ${f.N(ans)}.`, `${f.N(goal)} - ${f.N(total)} = ${f.N(ans)}.`))],
    nudge: t('Add the bars to find what you have. Then see how far that is from the goal.', 'Additionne les bandes pour savoir ce que tu as. Puis vois ce qu\'il manque pour atteindre l\'objectif.'),
  };
});

/** MS.G3.D2.1.a: impossible, unlikely, equally likely, likely, certain */
const WORDS: [string, string][] = [['impossible', 'impossible'], ['unlikely', 'peu probable'], ['equally likely', 'également probable'], ['likely', 'probable'], ['certain', 'certain']];
const EVENTS: { en: string; fr: string; idx: number }[] = [
  { en: 'You roll a number cube (1 to 6) and get a 7.', fr: 'Tu lances un dé (1 à 6) et tu obtiens un 7.', idx: 0 },
  { en: 'A spinner with only blue sections lands on red.', fr: 'Une roulette avec seulement des sections bleues s\'arrête sur le rouge.', idx: 0 },
  { en: 'You pick a green cube from a bag that has only red cubes.', fr: 'Tu prends un cube vert dans un sac qui ne contient que des cubes rouges.', idx: 0 },
  { en: 'The sun rises in the west tomorrow morning.', fr: 'Le soleil se lève à l\'ouest demain matin.', idx: 0 },
  { en: 'You roll a number cube (1 to 6) and get a number less than 7.', fr: 'Tu lances un dé (1 à 6) et tu obtiens un nombre plus petit que 7.', idx: 4 },
  { en: 'You pick a red cube from a bag that has only red cubes.', fr: 'Tu prends un cube rouge dans un sac qui ne contient que des cubes rouges.', idx: 4 },
  { en: 'Tomorrow is the day after today.', fr: 'Demain est le jour après aujourd\'hui.', idx: 4 },
  { en: 'A spinner with only yellow sections lands on yellow.', fr: 'Une roulette avec seulement des sections jaunes s\'arrête sur le jaune.', idx: 4 },
  { en: 'A coin lands on heads.', fr: 'Une pièce de monnaie tombe sur pile.', idx: 2 },
  { en: 'You roll an even number on a number cube (1 to 6).', fr: 'Tu obtiens un nombre pair avec un dé (1 à 6).', idx: 2 },
  { en: 'You pick a red cube from a bag with 4 red cubes and 4 blue cubes.', fr: 'Tu prends un cube rouge dans un sac qui contient 4 cubes rouges et 4 cubes bleus.', idx: 2 },
  { en: 'A spinner with 2 red and 2 blue equal sections lands on red.', fr: 'Une roulette avec 2 sections rouges et 2 sections bleues égales s\'arrête sur le rouge.', idx: 2 },
  { en: 'You roll a 6 on a number cube (1 to 6).', fr: 'Tu obtiens un 6 avec un dé (1 à 6).', idx: 1 },
  { en: 'You pick a red cube from a bag with 1 red cube and 9 blue cubes.', fr: 'Tu prends un cube rouge dans un sac qui contient 1 cube rouge et 9 cubes bleus.', idx: 1 },
  { en: 'You win a draw where only 1 of 20 tickets is a winner.', fr: 'Tu gagnes un tirage où seulement 1 billet sur 20 est gagnant.', idx: 1 },
  { en: 'You roll a number less than 6 on a number cube (1 to 6).', fr: 'Tu obtiens un nombre plus petit que 6 avec un dé (1 à 6).', idx: 3 },
  { en: 'You pick a red cube from a bag with 8 red cubes and 2 blue cubes.', fr: 'Tu prends un cube rouge dans un sac qui contient 8 cubes rouges et 2 cubes bleus.', idx: 3 },
  { en: 'It is cold outside in Ontario in January.', fr: 'Il fait froid dehors en Ontario en janvier.', idx: 3 },
];
export const likelihood3 = choiceGen('MS.G3.D2.1.a', (tier, r) => {
  let en: string, fr: string, idx: number;
  if (tier === 3) {
    const n = pick(r, [8, 10]);
    const red = pick(r, n === 8 ? [0, 1, 2, 4, 6, 7, 8] : [0, 1, 2, 5, 8, 9, 10]);
    idx = red === 0 ? 0 : red === n ? 4 : 2 * red === n ? 2 : red / n < 0.5 ? 1 : 3;
    en = `A spinner has ${n} equal sections. ${red} of them are red and the rest are blue. How likely is it to land on red?`;
    fr = `Une roulette a ${n} sections égales. ${red} d'entre elles sont rouges et les autres sont bleues. Quelle est la probabilité qu'elle s'arrête sur le rouge ?`;
  } else {
    const pool = tier === 1 ? EVENTS.filter((e) => e.idx === 0 || e.idx === 2 || e.idx === 4) : EVENTS;
    const e = pick(r, pool);
    en = `How likely is this? ${e.en}`;
    fr = `Quelle est la probabilité de cet événement ? ${e.fr}`;
    idx = e.idx;
  }
  const m = mc(r, t(WORDS[idx]![0], WORDS[idx]![1]), shuffle(r, WORDS.filter((_, i) => i !== idx)).slice(0, 3).map(([a, b]): [Text, Text] => [t(a, b), t('Think about how many of the possible results are the one you want. All of them is certain, none is impossible, half is equally likely.', 'Pense à combien de résultats possibles sont celui que tu veux. Tous : certain. Aucun : impossible. La moitié : également probable.')]));
  return {
    prompt: t(en, fr),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('Compare the results you want with all the possible results. None is impossible, a few is unlikely, half is equally likely, most is likely, all is certain.', 'Compare les résultats que tu veux avec tous les résultats possibles. Aucun : impossible. Peu : peu probable. La moitié : également probable. La plupart : probable. Tous : certain.'), t(`The answer is ${WORDS[idx]![0]}.`, `La réponse est ${WORDS[idx]![1]}.`)],
    nudge: t('How many of the possible results are the one you want: none, a few, half, most or all?', 'Combien de résultats possibles sont celui que tu veux : aucun, peu, la moitié, la plupart ou tous ?'),
  };
});

/** A data set whose mean (a whole number) matches its mode, or does not. Every set has one clear mode. */
const matchSet = (r: () => number, n: 5 | 7, match: boolean): number[] => {
  if (match) {
    const m = randInt(r, 4, 9);
    const pairs = n === 5 ? 1 : 2;
    const xs = [m, m, m];
    for (let i = 0; i < pairs; i++) { const d = randInt(r, 1, 3); xs.push(m - d, m + d); }
    return shuffle(r, xs);
  }
  for (let tries = 0; tries < 400; tries++) {
    const xs = Array.from({ length: n }, () => randInt(r, 1, 12));
    const modes = modesOf(xs);
    const c = tally(xs);
    const sum = xs.reduce((a, b) => a + b, 0);
    if (modes.length === 1 && c.get(modes[0]!)! >= 2 && sum % n === 0 && sum / n !== modes[0]) return xs;
  }
  return n === 5 ? [2, 2, 2, 6, 3] : [1, 1, 1, 4, 6, 7, 8];
};
const meanOf = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;

/** MS.G3.D2.2.a: predict whether the mean and the mode will match */
export const predict3 = choiceGen('MS.G3.D2.2.a', (tier, r) => {
  const n = tier === 3 ? 7 : 5;
  const noWhy = t('Work out both the mean (share equally) and the mode (most often) before you decide.', 'Trouve la moyenne (partage égal) et le mode (le plus souvent) avant de décider.');
  if (tier === 2) {
    const ma = r() < 0.5, mb = r() < 0.5;
    const A = matchSet(r, 5, ma), B = matchSet(r, 5, mb);
    const idx = ma && mb ? 2 : ma ? 0 : mb ? 1 : 3;
    const opts: [string, string][] = [['Set A only', 'L\'ensemble A seulement'], ['Set B only', 'L\'ensemble B seulement'], ['Both sets', 'Les deux ensembles'], ['Neither set', 'Aucun des deux ensembles']];
    const m = mc(r, t(opts[idx]![0], opts[idx]![1]), opts.filter((_, i) => i !== idx).map(([a, b]): [Text, Text] => [t(a, b), noWhy]));
    return {
      prompt: bi((f) => f.t(`Set A is ${showList(f, A)}. Set B is ${showList(f, B)}. In which set are the mean and the mode the same number?`, `L'ensemble A est ${showList(f, A)}. L'ensemble B est ${showList(f, B)}. Dans quel ensemble la moyenne et le mode sont-ils le même nombre ?`)),
      options: m.options, correct: m.correct, why: m.why,
      steps: [bi((f) => f.t(`Set A: mean ${f.N(meanOf(A))}, mode ${f.N(modesOf(A)[0]!)}. Set B: mean ${f.N(meanOf(B))}, mode ${f.N(modesOf(B)[0]!)}.`, `Ensemble A : moyenne ${f.N(meanOf(A))}, mode ${f.N(modesOf(A)[0]!)}. Ensemble B : moyenne ${f.N(meanOf(B))}, mode ${f.N(modesOf(B)[0]!)}.`)), t(`The answer is: ${opts[idx]![0].toLowerCase()}.`, `La réponse est : ${opts[idx]![1].toLowerCase()}.`)],
      nudge: t('Find the mean and the mode of each set, one set at a time.', 'Trouve la moyenne et le mode de chaque ensemble, un ensemble à la fois.'),
    };
  }
  const match = r() < 0.5;
  const xs = matchSet(r, n as 5 | 7, match);
  const mean = meanOf(xs), mode = modesOf(xs)[0]!;
  const yes: [string, string] = ['Yes, they are the same number', 'Oui, c\'est le même nombre'];
  const no: [string, string] = ['No, they are different numbers', 'Non, ce sont des nombres différents'];
  const m = mc(r, t(...(match ? yes : no)), [[t(...(match ? no : yes)), noWhy]]);
  return {
    prompt: bi((f) => f.t(`Here is a data set: ${showList(f, xs)}. Predict: will the mean and the mode be the same number? Then check.`, `Voici un ensemble de données : ${showList(f, xs)}. Prédis : la moyenne et le mode seront-ils le même nombre ? Puis vérifie.`)),
    options: m.options, correct: m.correct, why: m.why,
    steps: [bi((f) => f.t(`The mean is ${f.N(sum(xs))} ÷ ${f.N(xs.length)} = ${f.N(mean)}. The mode is ${f.N(mode)}.`, `La moyenne est ${f.N(sum(xs))} ÷ ${f.N(xs.length)} = ${f.N(mean)}. Le mode est ${f.N(mode)}.`)), t(match ? 'They are the same number.' : 'They are different numbers.', match ? 'C\'est le même nombre.' : 'Ce sont des nombres différents.')],
    nudge: t('Find the mean by sharing equally, and the mode by counting. Compare them.', 'Trouve la moyenne par partage égal et le mode en comptant. Compare-les.'),
  };
});
const sum = (xs: number[]): number => xs.reduce((a, b) => a + b, 0);

export const GENERATORS_G3D: Record<string, Generator> = {
  'MS.G3.D1.1.a': venn3,
  'MS.G3.D1.1.b': tree3,
  'MS.G3.D1.2.a': frequency3,
  'MS.G3.D1.3.a': pictograph3,
  'MS.G3.D1.3.b': barScale3,
  'MS.G3.D1.4.a': mode3,
  'MS.G3.D1.4.b': mean3,
  'MS.G3.D1.5.a': analyse3,
  'MS.G3.D2.1.a': likelihood3,
  'MS.G3.D2.2.a': predict3,
};
