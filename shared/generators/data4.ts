// Grade 4 Data strand (D): kinds of data, frequency tables, stem-and-leaf plots, choosing a graph, mean, median and mode,
// reading a multiple-bar graph (given as a table), and likelihood. Words and numbers only, like Grade 5 Data.
// Not built yet: making an infographic (D1.4) and testing predictions about mean, median and mode (D2.2).
import { pick, randInt, shuffle } from '../rng.js';
import type { Generator, Text } from '../items/types.js';
import { bi, choiceGen, keepWrong as wr, mc, numGen } from './dsl.js';
import { t } from './kit.js';

const CATS: [string, string][][] = [
  [['cats', 'chats'], ['dogs', 'chiens'], ['fish', 'poissons'], ['birds', 'oiseaux']],
  [['soccer', 'soccer'], ['hockey', 'hockey'], ['swimming', 'natation'], ['tag', 'tag']],
  [['pizza', 'pizza'], ['tacos', 'tacos'], ['pasta', 'pâtes'], ['soup', 'soupe']],
];
const set = (r: () => number): [string, string][] => pick(r, CATS);

/** MS.G4.D1.1.a: qualitative (words, kinds) or quantitative (numbers) data */
const KINDS: { q: [string, string]; quant: boolean }[] = [
  { q: ['the favourite colours of the class', 'les couleurs préférées de la classe'], quant: false },
  { q: ['the number of pets each student has', 'le nombre d\'animaux de chaque élève'], quant: true },
  { q: ['the heights of the students in centimetres', 'la taille des élèves en centimètres'], quant: true },
  { q: ['the kinds of lunch students bring', 'les sortes de dîner que les élèves apportent'], quant: false },
  { q: ['how many minutes each student reads', 'combien de minutes chaque élève lit'], quant: true },
  { q: ['the names of the students\' favourite books', 'les titres des livres préférés des élèves'], quant: false },
  { q: ['the number of goals scored in each game', 'le nombre de buts marqués à chaque partie'], quant: true },
  { q: ['the type of weather each day this week (sunny, rainy...)', 'le temps de chaque jour cette semaine (soleil, pluie...)'], quant: false },
];
export const dataKind4 = choiceGen('MS.G4.D1.1.a', (_tier, r) => {
  const k = pick(r, KINDS);
  const right = k.quant ? t('Quantitative (numbers)', 'Quantitative (des nombres)') : t('Qualitative (kinds or words)', 'Qualitative (des sortes ou des mots)');
  const wrong = k.quant ? t('Qualitative (kinds or words)', 'Qualitative (des sortes ou des mots)') : t('Quantitative (numbers)', 'Quantitative (des nombres)');
  const m = mc(r, right, [[wrong, k.quant ? t('Numbers you can count or measure are quantitative.', 'Les nombres qu\'on peut compter ou mesurer sont quantitatifs.') : t('Kinds, names and descriptions are qualitative, even when we count how many of each.', 'Les sortes, les noms et les descriptions sont qualitatifs, même quand on compte combien il y en a de chaque.')]]);
  return {
    prompt: t(`You collect data about ${k.q[0]}. What kind of data is it?`, `Tu recueilles des données sur ${k.q[1]}. Quel genre de données est-ce ?`),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('Qualitative data describes kinds or words. Quantitative data is numbers you count or measure.', 'Les données qualitatives décrivent des sortes ou des mots. Les données quantitatives sont des nombres qu\'on compte ou qu\'on mesure.'), t(k.quant ? 'This data is numbers, so it is quantitative.' : 'This data is kinds or words, so it is qualitative.', k.quant ? 'Ces données sont des nombres : elles sont quantitatives.' : 'Ces données sont des sortes ou des mots : elles sont qualitatives.')],
    nudge: t('Are the answers numbers, or kinds and words?', 'Les réponses sont-elles des nombres, ou des sortes et des mots ?'),
  };
});

/** MS.G4.D1.2.a: read a frequency table */
export const frequency4 = numGen('MS.G4.D1.2.a', (tier, r) => {
  const cats = set(r);
  const counts = cats.map(() => randInt(r, 2, tier === 1 ? 9 : 15));
  const kind = tier === 1 ? 0 : randInt(r, 0, 2);
  const i = randInt(r, 0, 3);
  let j = randInt(r, 0, 3);
  while (j === i) j = randInt(r, 0, 3);
  if (kind === 2 && counts[i] === counts[j]) counts[j] = counts[j]! + 1;
  const table = (f: { N: (x: number) => string }, fr: boolean): string => cats.map((c, k) => `${fr ? c[1] : c[0]}: ${f.N(counts[k]!)}`).join('; ');
  const total = counts.reduce((a, b) => a + b, 0);
  const [ans, qEn, qFr, ex]: [number, string, string, string] = kind === 0
    ? [counts[i]!, `How many chose ${cats[i]![0]}?`, `Combien ont choisi ${cats[i]![1]} ?`, 'Find the row for that choice and read its number.']
    : kind === 1
      ? [total, 'How many students were asked in all?', 'Combien d\'élèves ont-ils été interrogés en tout ?', 'Add up all the rows.']
      : [Math.abs(counts[i]! - counts[j]!), `How many more chose the more popular of ${cats[i]![0]} and ${cats[j]![0]}?`, `Combien de plus ont choisi le choix le plus populaire entre ${cats[i]![1]} et ${cats[j]![1]} ?`, 'Subtract the smaller number from the bigger one.'];
  return {
    prompt: bi((f) => f.t(`A frequency table shows how many students chose each. ${table(f, false)}. ${qEn}`, `Un tableau de fréquences montre combien d'élèves ont choisi chaque option. ${table(f, true)}. ${qFr}`)),
    answer: ans,
    wrong: wr(ans, kind === 0 ? [[total, t('That is the total of all the rows. Read only the row asked about.', 'C\'est le total de toutes les lignes. Lis seulement la ligne demandée.'), 0]] : kind === 1 ? [[Math.max(...counts), t('That is just the biggest row. Add all the rows.', 'C\'est seulement la plus grande ligne. Additionne toutes les lignes.'), 0]] : [[counts[i]! + counts[j]!, t('That adds the two numbers. "How many more" means subtract.', 'Les deux nombres sont additionnés. « Combien de plus » veut dire soustraire.'), 0]]),
    steps: [t(ex, kind === 0 ? 'Trouve la ligne de ce choix et lis son nombre.' : kind === 1 ? 'Additionne toutes les lignes.' : 'Soustrais le plus petit nombre du plus grand.'), bi((f) => f.t(`The answer is ${f.N(ans)}.`, `La réponse est ${f.N(ans)}.`))],
    nudge: t('Look at the table. Which rows do you need?', 'Regarde le tableau. De quelles lignes as-tu besoin ?'),
  };
});

/** MS.G4.D1.2.b: read a stem-and-leaf plot */
export const stemLeaf4 = numGen('MS.G4.D1.2.b', (tier, r) => {
  const stems = tier === 1 ? [1, 2, 3] : [1, 2, 3, 4];
  const rows = stems.map(() => Array.from({ length: randInt(r, 2, 4) }, () => randInt(r, 0, 9)).sort((a, b) => a - b));
  const values = rows.flatMap((lv, k) => lv.map((l) => stems[k]! * 10 + l));
  const kind = tier === 1 ? 0 : randInt(r, 0, 2);
  const plot = (f: { n: (x: number) => string; m: (x: string) => string }): string => f.m(stems.map((s, k) => `${f.n(s)} \\mid ${rows[k]!.map((l) => f.n(l)).join('\\ ')}`).join(';\\quad '));
  const [ans, qEn, qFr, exEn, exFr]: [number, string, string, string, string] = kind === 0
    ? [values.length, 'How many values are in the plot?', 'Combien y a-t-il de valeurs dans le diagramme ?', 'Each leaf is one value. Count all the leaves.', 'Chaque feuille est une valeur. Compte toutes les feuilles.']
    : kind === 1
      ? [Math.max(...values), 'What is the greatest value?', 'Quelle est la plus grande valeur ?', 'Take the last stem and its biggest leaf.', 'Prends la dernière tige et sa plus grande feuille.']
      : [Math.max(...values) - Math.min(...values), 'What is the difference between the greatest and the least value?', 'Quelle est la différence entre la plus grande et la plus petite valeur ?', 'Find the greatest and least values, then subtract.', 'Trouve la plus grande et la plus petite valeur, puis soustrais.'];
  return {
    prompt: bi((f) => f.t(`In a stem-and-leaf plot, the stem is the tens and the leaf is the ones. For example, 2 | 4 means 24. Here is a plot: ${plot(f)}. ${qEn}`, `Dans un diagramme à tiges et feuilles, la tige est les dizaines et la feuille est les unités. Par exemple, 2 | 4 veut dire 24. Voici un diagramme : ${plot(f)}. ${qFr}`)),
    answer: ans,
    wrong: wr(ans, kind === 0 ? [[stems.length, t('That counts the stems. Count the leaves instead.', 'Ce sont les tiges qui sont comptées. Compte plutôt les feuilles.'), 0]] : kind === 1 ? [[Math.max(...stems), t('That is only the stem. Add the leaf to get the whole value.', 'C\'est seulement la tige. Ajoute la feuille pour avoir toute la valeur.'), 0]] : [[Math.max(...values), t('That is the greatest value, not the difference.', 'C\'est la plus grande valeur, pas la différence.'), 0]]),
    steps: [t(exEn, exFr), bi((f) => f.t(`The answer is ${f.N(ans)}.`, `La réponse est ${f.N(ans)}.`))],
    nudge: t('A stem and a leaf together make one value.', 'Une tige et une feuille ensemble font une valeur.'),
  };
});

/** MS.G4.D1.3.a: choose the best graph for the data */
const GRAPHS: { need: [string, string]; right: [string, string] }[] = [
  { need: ['compare how many students in Grade 3 and in Grade 4 chose each pet', 'comparer combien d\'élèves de 3e et de 4e année ont choisi chaque animal'], right: ['Multiple-bar graph', 'Diagramme à bandes multiples'] },
  { need: ['show how many students chose each of four fruits', 'montrer combien d\'élèves ont choisi chacun de quatre fruits'], right: ['Bar graph', 'Diagramme à bandes'] },
  { need: ['show every test mark and which marks are in the 70s, 80s and 90s', 'montrer chaque note et lesquelles sont dans les 70, 80 et 90'], right: ['Stem-and-leaf plot', 'Diagramme à tiges et feuilles'] },
  { need: ['compare the sales of two stores in each month', 'comparer les ventes de deux magasins pour chaque mois'], right: ['Multiple-bar graph', 'Diagramme à bandes multiples'] },
];
const ALL_GRAPHS: [string, string][] = [['Multiple-bar graph', 'Diagramme à bandes multiples'], ['Bar graph', 'Diagramme à bandes'], ['Stem-and-leaf plot', 'Diagramme à tiges et feuilles']];
export const bestGraph4 = choiceGen('MS.G4.D1.3.a', (_tier, r) => {
  const g = pick(r, GRAPHS);
  const m = mc(r, t(...g.right), ALL_GRAPHS.filter((x) => x[0] !== g.right[0]).map((x): [Text, Text] => [t(...x), t('That graph does not show this data as clearly. Think about what has to be compared.', 'Ce diagramme ne montre pas ces données aussi clairement. Pense à ce qu\'il faut comparer.')]));
  return {
    prompt: t(`You want to ${g.need[0]}. Which graph is best?`, `Tu veux ${g.need[1]}. Quel diagramme est le meilleur ?`),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('A bar graph compares one set. A multiple-bar graph compares two or more sets side by side. A stem-and-leaf plot shows every value.', 'Un diagramme à bandes compare un ensemble. Un diagramme à bandes multiples compare deux ensembles ou plus côte à côte. Un diagramme à tiges et feuilles montre chaque valeur.'), t(`The best choice is the ${g.right[0].toLowerCase()}.`, `Le meilleur choix est le ${g.right[1].toLowerCase()}.`)],
    nudge: t('Do you compare one set, two sets, or show every value?', 'Compares-tu un ensemble, deux ensembles, ou montres-tu chaque valeur ?'),
  };
});

/** MS.G4.D1.5.a: mode, median and mean */
export const centre4 = numGen('MS.G4.D1.5.a', (tier, r) => {
  const kind = tier;
  const n = kind === 2 ? pick(r, [5, 7]) : 5;
  let xs: number[];
  if (kind === 1) { const mode = randInt(r, 1, 9); const others = shuffle(r, [10, 11, 12, 13, 14, 15]).slice(0, 2); xs = shuffle(r, [mode, mode, mode, ...others]); }
  else if (kind === 2) xs = Array.from({ length: n }, () => randInt(r, 1, 20));
  else { const mean = randInt(r, 4, 12); const dev = [-3, -1, 0, 1, 3]; xs = shuffle(r, dev.map((d) => mean + d)); }
  const sorted = [...xs].sort((a, b) => a - b);
  const mode = (() => { const c = new Map<number, number>(); xs.forEach((x) => c.set(x, (c.get(x) ?? 0) + 1)); let best = xs[0]!; let bc = 0; c.forEach((v, k) => { if (v > bc) { bc = v; best = k; } }); return best; })();
  const median = sorted[(sorted.length - 1) / 2]!;
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  const ans = kind === 1 ? mode : kind === 2 ? median : mean;
  const word: [string, string] = kind === 1 ? ['mode (the number that shows up most)', 'mode (le nombre qui revient le plus)'] : kind === 2 ? ['median (the middle number when they are in order)', 'médiane (le nombre du milieu quand ils sont en ordre)'] : ['mean (the total shared out equally)', 'moyenne (le total partagé également)'];
  return {
    prompt: bi((f) => f.t(`Here is a data set: ${f.m(xs.map((x) => f.n(x)).join(',\\ '))}. What is the ${word[0]}?`, `Voici un ensemble de données : ${f.m(xs.map((x) => f.n(x)).join(',\\ '))}. Quelle est la ${word[1]} ?`)),
    answer: ans,
    wrong: wr(ans, kind === 2 ? [[xs[(xs.length - 1) / 2]!, t('That is the middle of the list as written, but you must put the numbers in order first.', 'C\'est le milieu de la liste telle qu\'écrite, mais il faut d\'abord mettre les nombres en ordre.'), 0]] : kind === 3 ? [[sorted[2]!, t('That is the median, not the mean. For the mean, add everything and share equally.', 'C\'est la médiane, pas la moyenne. Pour la moyenne, additionne tout et partage également.'), 0]] : [[Math.max(...xs), t('That is the greatest number, not the one that shows up most.', 'C\'est le plus grand nombre, pas celui qui revient le plus.'), 0]]),
    steps: [t(kind === 1 ? 'Count how many times each number shows up. The most frequent one is the mode.' : kind === 2 ? 'Put the numbers in order from least to greatest. The middle one is the median.' : 'Add all the numbers, then divide by how many there are.', kind === 1 ? 'Compte combien de fois chaque nombre revient. Le plus fréquent est le mode.' : kind === 2 ? 'Mets les nombres en ordre du plus petit au plus grand. Celui du milieu est la médiane.' : 'Additionne tous les nombres, puis divise par combien il y en a.'), bi((f) => f.t(`The answer is ${f.N(ans)}.`, `La réponse est ${f.N(ans)}.`))],
    nudge: t(kind === 1 ? 'Which number appears the most times?' : kind === 2 ? 'Put the numbers in order first. Which one is in the middle?' : 'Add them up first. Then share the total equally.', kind === 1 ? 'Quel nombre apparaît le plus souvent ?' : kind === 2 ? 'Mets d\'abord les nombres en ordre. Lequel est au milieu ?' : 'Additionne-les d\'abord. Puis partage le total également.'),
  };
});

/** MS.G4.D1.6.a: read a multiple-bar graph (given as the two bars of each pair) and draw a conclusion */
export const multiBar4 = numGen('MS.G4.D1.6.a', (tier, r) => {
  const cats = set(r).slice(0, 3);
  const a = cats.map(() => randInt(r, 2, 14));
  const b = cats.map(() => randInt(r, 2, 14));
  const i = randInt(r, 0, 2);
  const kind = tier === 1 ? 0 : randInt(r, 0, 1);
  const show = (f: { N: (x: number) => string }, fr: boolean): string => cats.map((c, k) => `${fr ? c[1] : c[0]}: Grade 3 ${f.N(a[k]!)}, Grade 4 ${f.N(b[k]!)}`.replace(/Grade (\d)/g, (_m, g) => (fr ? `${g}e année` : `Grade ${g}`))).join('; ');
  const ans = kind === 0 ? Math.abs(a[i]! - b[i]!) : a.reduce((x, y) => x + y, 0) + b.reduce((x, y) => x + y, 0);
  return {
    prompt: bi((f) => f.t(`A multiple-bar graph has two bars for each choice. ${show(f, false)}. ${kind === 0 ? `What is the difference between the Grade 3 bar and the Grade 4 bar for ${cats[i]![0]}?` : 'How many students are shown on the whole graph?'}`, `Un diagramme à bandes multiples a deux bandes pour chaque choix. ${show(f, true)}. ${kind === 0 ? `Quelle est la différence entre la bande de 3e année et celle de 4e année pour ${cats[i]![1]} ?` : 'Combien d\'élèves sont montrés sur tout le diagramme ?'}`)),
    answer: ans,
    wrong: wr(ans, kind === 0 ? [[a[i]! + b[i]!, t('That adds the two bars. A difference means subtract.', 'Les deux bandes sont additionnées. Une différence veut dire soustraire.'), 0]] : [[a.reduce((x, y) => x + y, 0), t('That is only the Grade 3 bars. Add the Grade 4 bars as well.', 'Ce sont seulement les bandes de 3e année. Ajoute aussi celles de 4e année.'), 0]]),
    steps: [t(kind === 0 ? 'Find the two bars for that choice and subtract the smaller from the bigger.' : 'Add every bar on the graph.', kind === 0 ? 'Trouve les deux bandes de ce choix et soustrais la plus petite de la plus grande.' : 'Additionne toutes les bandes du diagramme.'), bi((f) => f.t(`The answer is ${f.N(ans)}.`, `La réponse est ${f.N(ans)}.`))],
    nudge: t('Read the two bars that go together.', 'Lis les deux bandes qui vont ensemble.'),
  };
});

/** MS.G4.D2.1.a: the five likelihood words and a probability line */
const LIKELY: { en: string; fr: string }[] = [
  { en: 'impossible', fr: 'impossible' }, { en: 'unlikely', fr: 'peu probable' }, { en: 'equally likely', fr: 'également probable' }, { en: 'likely', fr: 'probable' }, { en: 'certain', fr: 'certain' },
];
export const likelihood4 = choiceGen('MS.G4.D2.1.a', (tier, r) => {
  const bag = (red: number, blue: number): { en: string; fr: string; idx: number } => {
    const idx = red === 0 ? 0 : blue === 0 ? 4 : red === blue ? 2 : red < blue ? 1 : 3;
    return { en: `A bag has ${red} red marble${red === 1 ? '' : 's'} and ${blue} blue marble${blue === 1 ? '' : 's'}. You take one without looking. How likely is it to be red?`, fr: `Un sac contient ${red} bille${red === 1 ? '' : 's'} rouge${red === 1 ? '' : 's'} et ${blue} bille${blue === 1 ? '' : 's'} bleue${blue === 1 ? '' : 's'}. Tu en prends une sans regarder. Quelle est la probabilité qu\'elle soit rouge ?`, idx };
  };
  const total = randInt(r, 6, 10);
  const pickIdx = tier === 1 ? pick(r, [0, 4, 2]) : randInt(r, 0, 4);
  const few = randInt(r, 1, 3), many = few + randInt(r, 2, 6);
  const [red, finalBlue] = pickIdx === 0 ? [0, total] : pickIdx === 4 ? [total, 0] : pickIdx === 2 ? [few, few] : pickIdx === 1 ? [few, many] : [many, few];
  const b = bag(red, finalBlue);
  const m = mc(r, t(LIKELY[b.idx]!.en, LIKELY[b.idx]!.fr), shuffle(r, LIKELY.filter((_, i) => i !== b.idx)).slice(0, 3).map((x): [Text, Text] => [t(x.en, x.fr), t('Compare the number of red marbles to the number of blue marbles. More red means more likely.', 'Compare le nombre de billes rouges au nombre de billes bleues. Plus de rouges veut dire plus probable.')]));
  return {
    prompt: t(b.en, b.fr),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('On a probability line, impossible is at the left end and certain is at the right end. Equally likely is in the middle.', 'Sur une ligne de probabilité, impossible est à l\'extrémité gauche et certain à l\'extrémité droite. Également probable est au milieu.'), t(`Here the answer is ${LIKELY[b.idx]!.en}.`, `Ici, la réponse est ${LIKELY[b.idx]!.fr}.`)],
    nudge: t('Are there no red marbles, only red, the same number, fewer or more?', 'N\'y a-t-il aucune bille rouge, seulement des rouges, le même nombre, moins ou plus ?'),
  };
});

export const GENERATORS_G4D: Record<string, Generator> = {
  'MS.G4.D1.1.a': dataKind4,
  'MS.G4.D1.2.a': frequency4,
  'MS.G4.D1.2.b': stemLeaf4,
  'MS.G4.D1.3.a': bestGraph4,
  'MS.G4.D1.5.a': centre4,
  'MS.G4.D1.6.a': multiBar4,
  'MS.G4.D2.1.a': likelihood4,
};
