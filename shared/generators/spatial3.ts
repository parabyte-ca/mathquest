// Grade 3 Spatial Sense strand (E): 3D solids and their faces, edges and vertices, composing, congruent faces, movement
// instructions with half- and quarter-turns, perimeter, metric units and benchmarks, capacity, mass, unit counts, clocks and
// timers, and area in square units, cm² and m². Words and numbers only, like Grade 4 Spatial Sense: no drawn shapes yet.
import { pick, randInt, shuffle } from '../rng.js';
import type { Generator, Text } from '../items/types.js';
import { bi, choiceGen, keepWrong as wr, mc, numGen } from './dsl.js';
import { t } from './kit.js';

const cap = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);
const same = (n: number): Text => bi((f) => f.t(`The answer is ${f.N(n)}.`, `La réponse est ${f.N(n)}.`));

/** MS.G3.E1.1.a: faces, edges and vertices of a solid */
interface Solid { en: string; fr: string; f: number; e: number; v: number; tier: number }
const SOLIDS: Solid[] = [
  { en: 'cube', fr: 'cube', f: 6, e: 12, v: 8, tier: 1 },
  { en: 'rectangular prism', fr: 'prisme à base rectangulaire', f: 6, e: 12, v: 8, tier: 1 },
  { en: 'square pyramid', fr: 'pyramide à base carrée', f: 5, e: 8, v: 5, tier: 1 },
  { en: 'triangular prism', fr: 'prisme à base triangulaire', f: 5, e: 9, v: 6, tier: 2 },
  { en: 'triangular pyramid', fr: 'pyramide à base triangulaire', f: 4, e: 6, v: 4, tier: 2 },
  { en: 'pentagonal prism', fr: 'prisme à base pentagonale', f: 7, e: 15, v: 10, tier: 3 },
  { en: 'pentagonal pyramid', fr: 'pyramide à base pentagonale', f: 6, e: 10, v: 6, tier: 3 },
  { en: 'hexagonal prism', fr: 'prisme à base hexagonale', f: 8, e: 18, v: 12, tier: 3 },
  { en: 'hexagonal pyramid', fr: 'pyramide à base hexagonale', f: 7, e: 12, v: 7, tier: 3 },
];
const PARTS: { key: 'f' | 'e' | 'v'; en: string; fr: string; how: [string, string] }[] = [
  { key: 'f', en: 'faces', fr: 'faces', how: ['A face is a flat surface. Count each flat side.', 'Une face est une surface plane. Compte chaque côté plat.'] },
  { key: 'e', en: 'edges', fr: 'arêtes', how: ['An edge is where two faces meet. Count each line where two faces join.', 'Une arête est l\'endroit où deux faces se rencontrent. Compte chaque ligne où deux faces se joignent.'] },
  { key: 'v', en: 'vertices', fr: 'sommets', how: ['A vertex is a corner where edges meet. Count each corner.', 'Un sommet est un coin où des arêtes se rencontrent. Compte chaque coin.'] },
];
export const solids3 = numGen('MS.G3.E1.1.a', (tier, r) => {
  const s = pick(r, SOLIDS.filter((x) => x.tier <= tier && (tier === 1 || x.tier >= tier - 1)));
  const p = pick(r, tier === 1 ? PARTS.filter((x) => x.key !== 'e') : PARTS);
  const ans = s[p.key];
  const other = PARTS.filter((x) => x.key !== p.key).map((x) => s[x.key]);
  return {
    prompt: t(`How many ${p.en} does a ${s.en} have?`, `Combien de ${p.fr} un solide appelé « ${s.fr} » a-t-il ?`),
    answer: ans,
    wrong: wr(ans, [...other.map((o): [number, Text, number] => [o, t('That is the count of a different part. Check which part the question asks about.', 'C\'est le nombre d\'une autre partie. Vérifie quelle partie la question demande.'), 0]), [ans - 1, t('One was missed. Mark each one as you count it.', 'Un a été oublié. Marque chacun au fur et à mesure.'), 0]]),
    steps: [t(p.how[0], p.how[1]), same(ans)],
    nudge: t('Picture the solid. Mark each one as you count it.', 'Imagine le solide. Marque chacun au fur et à mesure.'),
  };
});

/** MS.G3.E1.2.a: the 2D shapes inside a 3D object, and composing solids */
const INSIDE: { en: string; fr: string; shape: [string, string]; n: number; tier: number }[] = [
  { en: 'square pyramid', fr: 'pyramide à base carrée', shape: ['triangles', 'triangles'], n: 4, tier: 1 },
  { en: 'cube', fr: 'cube', shape: ['squares', 'carrés'], n: 6, tier: 1 },
  { en: 'triangular prism', fr: 'prisme à base triangulaire', shape: ['triangles', 'triangles'], n: 2, tier: 1 },
  { en: 'triangular prism', fr: 'prisme à base triangulaire', shape: ['rectangles', 'rectangles'], n: 3, tier: 1 },
  { en: 'triangular pyramid', fr: 'pyramide à base triangulaire', shape: ['triangles', 'triangles'], n: 4, tier: 1 },
  { en: 'pentagonal prism', fr: 'prisme à base pentagonale', shape: ['rectangles', 'rectangles'], n: 5, tier: 2 },
  { en: 'pentagonal prism', fr: 'prisme à base pentagonale', shape: ['pentagons', 'pentagones'], n: 2, tier: 2 },
  { en: 'hexagonal prism', fr: 'prisme à base hexagonale', shape: ['rectangles', 'rectangles'], n: 6, tier: 2 },
  { en: 'hexagonal pyramid', fr: 'pyramide à base hexagonale', shape: ['triangles', 'triangles'], n: 6, tier: 2 },
  { en: 'pentagonal pyramid', fr: 'pyramide à base pentagonale', shape: ['triangles', 'triangles'], n: 5, tier: 2 },
];
export const inside3 = numGen('MS.G3.E1.2.a', (tier, r) => {
  if (tier === 3) {
    const n = randInt(r, 2, 8);
    const ans = 4 * n + 2;
    return {
      prompt: bi((f) => f.t(`${f.N(n)} cubes are joined in a straight row, face to face, to make one long rectangular prism. How many faces does the long prism have?`, `${f.N(n)} cubes sont collés en une rangée droite, face contre face, pour faire un long prisme à base rectangulaire. Combien de faces le long prisme a-t-il ?`)),
      answer: ans,
      wrong: wr(ans, [[6 * n, t('That counts every face of every cube. The faces that are joined together are hidden inside.', 'Cela compte toutes les faces de tous les cubes. Les faces collées ensemble sont cachées à l\'intérieur.'), 0], [6, t('That is the faces of one cube. The long prism has more.', 'Ce sont les faces d\'un seul cube. Le long prisme en a plus.'), 0]]),
      steps: [t('The two ends have 1 face each. Each side of the row has one square face per cube. There are 4 sides.', 'Chaque bout a 1 face. Chaque côté de la rangée a une face carrée par cube. Il y a 4 côtés.'), bi((f) => f.t(`${f.N(4)} × ${f.N(n)} + ${f.N(2)} = ${f.N(ans)}.`, `${f.N(4)} × ${f.N(n)} + ${f.N(2)} = ${f.N(ans)}.`))],
      nudge: t('Which faces are joined and hidden? Count only the faces you can still see.', 'Quelles faces sont collées et cachées ? Compte seulement les faces encore visibles.'),
    };
  }
  const x = pick(r, INSIDE.filter((i) => i.tier === tier));
  return {
    prompt: t(`How many ${x.shape[0]} are the faces of a ${x.en}?`, `Combien de ${x.shape[1]} y a-t-il parmi les faces d'un solide appelé « ${x.fr} » ?`),
    answer: x.n,
    wrong: wr(x.n, [[x.n + 1, t('Count again. Check each face and the shape it is.', 'Compte encore. Vérifie chaque face et sa forme.'), 0], [x.n - 1, t('Count again. A face may have been missed.', 'Compte encore. Une face a peut-être été oubliée.'), 0]]),
    steps: [t('Look at each face and name its shape. Count only the faces with that shape.', 'Regarde chaque face et nomme sa forme. Compte seulement les faces de cette forme.'), same(x.n)],
    nudge: t('Picture the solid. The base is one shape and the sides may be another.', 'Imagine le solide. La base est une forme et les côtés peuvent en être une autre.'),
  };
});

/** MS.G3.E1.3.a: faces that are congruent (same shape and size) */
export const congruent3 = numGen('MS.G3.E1.3.a', (tier, r) => {
  const vals = shuffle(r, [2, 3, 4, 5, 6, 7, 8, 9]);
  let l: number, w: number, h: number;
  if (tier === 1) { const cube = r() < 0.5; l = vals[0]!; w = cube ? l : vals[1]!; h = cube ? l : vals[2]!; }
  else if (tier === 2) { l = vals[0]!; w = l; h = vals[1]!; }
  else { const k = randInt(r, 0, 2); l = vals[0]!; w = k === 0 ? l : vals[1]!; h = k === 1 ? l : vals[2]!; if (k === 2) w = vals[1]!; }
  const faces = [[l, w], [l, w], [l, h], [l, h], [w, h], [w, h]].map(([a, b]) => `${Math.min(a!, b!)}x${Math.max(a!, b!)}`);
  const pickKind = tier === 1 ? 0 : tier === 2 ? pick(r, [0, 2]) : randInt(r, 0, 2);
  const names: [string, string][] = [['top', 'dessus'], ['front', 'devant'], ['side', 'côté']];
  const target = faces[pickKind * 2]!;
  const ans = faces.filter((x) => x === target).length;
  return {
    prompt: bi((f) => f.t(`A rectangular prism is ${f.N(l)} cm long, ${f.N(w)} cm wide and ${f.N(h)} cm tall. The top face is ${f.N(l)} cm by ${f.N(w)} cm, the front face is ${f.N(l)} cm by ${f.N(h)} cm, and the side face is ${f.N(w)} cm by ${f.N(h)} cm. How many of its 6 faces are congruent to the ${names[pickKind]![0]} face (the same size and shape), counting the ${names[pickKind]![0]} face itself?`, `Un prisme à base rectangulaire mesure ${f.N(l)} cm de longueur, ${f.N(w)} cm de largeur et ${f.N(h)} cm de hauteur. La face du dessus mesure ${f.N(l)} cm sur ${f.N(w)} cm, celle du devant ${f.N(l)} cm sur ${f.N(h)} cm et celle du côté ${f.N(w)} cm sur ${f.N(h)} cm. Combien de ses 6 faces sont isométriques à la face du ${names[pickKind]![1]} (même taille et même forme), en comptant la face du ${names[pickKind]![1]} elle-même ?`)),
    answer: ans,
    wrong: wr(ans, [[1, t('Opposite faces are always congruent, so there are at least 2.', 'Les faces opposées sont toujours isométriques, donc il y en a au moins 2.'), 0], [2, t('Check the other faces too. Some may have the same two side lengths.', 'Vérifie aussi les autres faces. Certaines ont peut-être les deux mêmes longueurs de côtés.'), 0], [4, t('Check each pair of opposite faces. Do they have the same two side lengths?', 'Vérifie chaque paire de faces opposées. Ont-elles les deux mêmes longueurs de côtés ?'), 0], [6, t('Only a cube has all 6 faces congruent. Compare the side lengths.', 'Seul un cube a ses 6 faces isométriques. Compare les longueurs des côtés.'), 0]]),
    steps: [t('Faces are congruent when they have the same two side lengths. Opposite faces are always congruent. Compare the three pairs.', 'Des faces sont isométriques quand elles ont les deux mêmes longueurs de côtés. Les faces opposées sont toujours isométriques. Compare les trois paires.'), same(ans)],
    nudge: t('Write the two side lengths of each pair of faces. Which pairs match?', 'Écris les deux longueurs de côtés de chaque paire de faces. Lesquelles sont pareilles ?'),
  };
});

/** MS.G3.E1.4.a: where do you face after the turns? */
const DIRS: [string, string][] = [['north', 'le nord'], ['east', 'l\'est'], ['south', 'le sud'], ['west', 'l\'ouest']];
const FACE_FR = ['au nord', 'à l\'est', 'au sud', 'à l\'ouest'];
export const turns3 = choiceGen('MS.G3.E1.4.a', (tier, r) => {
  let d = randInt(r, 0, 3);
  const start = d;
  const n = tier;
  const stepsEn: string[] = [], stepsFr: string[] = [];
  const turnsEn: string[] = [], turnsFr: string[] = [];
  for (let i = 0; i < n; i++) {
    const k = pick(r, [1, 2, 3]); // quarter-turns clockwise
    d = (d + k) % 4;
    const [a, b] = k === 1 ? ['a quarter-turn clockwise', 'un quart de tour dans le sens horaire'] : k === 2 ? ['a half-turn', 'un demi-tour'] : ['a quarter-turn counterclockwise', 'un quart de tour dans le sens antihoraire'];
    turnsEn.push(a); turnsFr.push(b);
    stepsEn.push(`After ${a} you face ${DIRS[d]![0]}.`); stepsFr.push(`Après ${b}, tu fais face ${FACE_FR[d]}.`);
  }
  const m = mc(r, t(DIRS[d]![0], DIRS[d]![1]), DIRS.filter((_, i) => i !== d).map(([a, b]): [Text, Text] => [t(a, b), t('Do the turns one at a time. Clockwise goes north, east, south, west.', 'Fais les virages un à la fois. Le sens horaire va du nord à l\'est, au sud, puis à l\'ouest.')]));
  return {
    prompt: t(`You face ${DIRS[start]![0]}. You make ${turnsEn.join(', then ')}. Which direction do you face now?`, `Tu fais face ${FACE_FR[start]}. Tu fais ${turnsFr.join(', puis ')}. Maintenant, tu fais face à quelle direction ?`),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t(stepsEn.join(' '), stepsFr.join(' ')), t(`You face ${DIRS[d]![0]}.`, `Tu fais face ${FACE_FR[d]}.`)],
    nudge: t('Turn one move at a time. A half-turn is two quarter-turns.', 'Fais un virage à la fois. Un demi-tour, ce sont deux quarts de tour.'),
  };
});

/** MS.G3.E1.4.b: distances in multistep movement instructions */
export const route3 = numGen('MS.G3.E1.4.b', (tier, r) => {
  if (tier === 3) {
    const a = randInt(r, 6, 15), b = randInt(r, 2, a - 1);
    const ans = a - b;
    return {
      prompt: bi((f) => f.t(`You walk ${f.N(a)} m forward. You make a half-turn and walk ${f.N(b)} m. How far are you from where you started?`, `Tu avances de ${f.N(a)} m. Tu fais un demi-tour et tu marches ${f.N(b)} m. À quelle distance es-tu de ton point de départ ?`)),
      answer: ans,
      wrong: wr(ans, [[a + b, t('A half-turn sends you back the way you came, so you get closer to the start.', 'Un demi-tour te ramène vers ton point de départ : tu t\'en rapproches.'), 0]]),
      steps: [t('After the half-turn you walk back toward the start, so subtract.', 'Après le demi-tour, tu reviens vers ton point de départ : soustrais.'), bi((f) => f.t(`${f.N(a)} - ${f.N(b)} = ${f.N(ans)} m.`, `${f.N(a)} - ${f.N(b)} = ${f.N(ans)} m.`))],
      nudge: t('Which way are you walking after the half-turn?', 'Dans quel sens marches-tu après le demi-tour ?'),
    };
  }
  const k = tier === 1 ? 2 : randInt(r, 3, 4);
  const legs = Array.from({ length: k }, () => randInt(r, 2, 9));
  const ans = legs.reduce((x, y) => x + y, 0);
  const turn = (): [string, string] => pick(r, [['a quarter-turn right', 'un quart de tour à droite'], ['a quarter-turn left', 'un quart de tour à gauche']] as [string, string][]);
  const partsEn = legs.map((x, i) => (i === legs.length - 1 ? `walk ${x} m` : `walk ${x} m, then make ${turn()[0]}`));
  const partsFr = legs.map((x, i) => (i === legs.length - 1 ? `marche ${x} m` : `marche ${x} m, puis fais ${turn()[1]}`));
  return {
    prompt: t(`Follow these directions: ${partsEn.join(', then ')}. How many metres do you walk in all?`, `Suis ces directives : ${partsFr.join(', puis ')}. Combien de mètres marches-tu en tout ?`),
    answer: ans,
    wrong: wr(ans, [[ans - legs[0]!, t('One of the walks was left out. Add every walk.', 'Une des marches a été oubliée. Additionne chaque marche.'), 0]]),
    steps: [t('Turns do not add distance. Add only the walks.', 'Les virages n\'ajoutent pas de distance. Additionne seulement les marches.'), same(ans)],
    nudge: t('Which parts of the directions are distances?', 'Quelles parties des directives sont des distances ?'),
  };
});

/** MS.G3.E2.1.a: perimeter */
export const perimeter3 = numGen('MS.G3.E2.1.a', (tier, r) => {
  if (tier === 1) {
    const sides = Array.from({ length: pick(r, [3, 4, 5]) }, () => randInt(r, 2, 12));
    const ans = sides.reduce((a, b) => a + b, 0);
    return {
      prompt: bi((f) => f.t(`A polygon has sides of ${sides.map((s) => `${f.N(s)} cm`).join(', ')}. What is its perimeter in cm?`, `Un polygone a des côtés de ${sides.map((s) => `${f.N(s)} cm`).join(', ')}. Quel est son périmètre en cm ?`)),
      answer: ans,
      wrong: wr(ans, [[ans - sides[0]!, t('One side was left out. The perimeter is the distance all the way around.', 'Un côté a été oublié. Le périmètre est la distance tout autour.'), 0]]),
      steps: [t('The perimeter is the distance around. Add all the sides.', 'Le périmètre est la distance tout autour. Additionne tous les côtés.'), same(ans)],
      nudge: t('Add the length of every side.', 'Additionne la longueur de chaque côté.'),
    };
  }
  const l = randInt(r, 4, 20), w = randInt(r, 2, l - 1);
  if (tier === 2) {
    const ans = 2 * (l + w);
    return {
      prompt: bi((f) => f.t(`A rectangle is ${f.N(l)} cm long and ${f.N(w)} cm wide. What is its perimeter in cm?`, `Un rectangle mesure ${f.N(l)} cm de longueur et ${f.N(w)} cm de largeur. Quel est son périmètre en cm ?`)),
      answer: ans,
      wrong: wr(ans, [[l + w, t('That is only two sides. A rectangle has four sides.', 'Ce sont seulement deux côtés. Un rectangle a quatre côtés.'), 0], [l * w, t('That multiplies, which gives area. Add the sides for the perimeter.', 'Cela multiplie, ce qui donne l\'aire. Additionne les côtés pour le périmètre.'), 0]]),
      steps: [t('A rectangle has two long sides and two short sides. Add all four.', 'Un rectangle a deux longs côtés et deux courts côtés. Additionne les quatre.'), bi((f) => f.t(`${f.N(l)} + ${f.N(w)} + ${f.N(l)} + ${f.N(w)} = ${f.N(ans)}.`, `${f.N(l)} + ${f.N(w)} + ${f.N(l)} + ${f.N(w)} = ${f.N(ans)}.`))],
      nudge: t('A rectangle has four sides. Two are the same length, and the other two match each other.', 'Un rectangle a quatre côtés. Deux ont la même longueur, et les deux autres sont pareils.'),
    };
  }
  const p = 2 * (l + w);
  return {
    prompt: bi((f) => f.t(`A rectangle has a perimeter of ${f.N(p)} cm. It is ${f.N(l)} cm long. How wide is it, in cm?`, `Un rectangle a un périmètre de ${f.N(p)} cm. Il mesure ${f.N(l)} cm de longueur. Quelle est sa largeur, en cm ?`)),
    answer: w,
    wrong: wr(w, [[p - l, t('That takes away only one long side. Take away both long sides, then share what is left between the two short sides.', 'Un seul long côté est retiré. Retire les deux longs côtés, puis partage le reste entre les deux courts côtés.'), 1], [p / 2, t('That is a long side plus a short side. Take away the long side.', 'C\'est un long côté plus un court côté. Retire le long côté.'), 1]]),
    steps: [bi((f) => f.t(`Both long sides are ${f.N(2 * l)} cm in all. The two short sides share ${f.N(p)} - ${f.N(2 * l)} = ${f.N(p - 2 * l)} cm.`, `Les deux longs côtés font ${f.N(2 * l)} cm en tout. Les deux courts côtés se partagent ${f.N(p)} - ${f.N(2 * l)} = ${f.N(p - 2 * l)} cm.`)), bi((f) => f.t(`One short side is ${f.N(p - 2 * l)} ÷ 2 = ${f.N(w)} cm.`, `Un court côté mesure ${f.N(p - 2 * l)} ÷ 2 = ${f.N(w)} cm.`))],
    nudge: t('Take away the two long sides first. What is left is for the two short sides.', 'Retire d\'abord les deux longs côtés. Ce qui reste est pour les deux courts côtés.'),
  };
});

/** MS.G3.E2.2.a: relationships among mm, cm, m and km */
export const units3 = numGen('MS.G3.E2.2.a', (tier, r) => {
  type Rel = { big: [string, string]; small: [string, string]; per: number };
  const CM_MM: Rel = { big: ['cm', 'cm'], small: ['mm', 'mm'], per: 10 };
  const M_CM: Rel = { big: ['m', 'm'], small: ['cm', 'cm'], per: 100 };
  const KM_M: Rel = { big: ['km', 'km'], small: ['m', 'm'], per: 1000 };
  const rel = tier === 1 ? pick(r, [CM_MM, M_CM]) : pick(r, [CM_MM, M_CM, KM_M]);
  const k = randInt(r, 2, tier === 1 ? 9 : 12);
  const toSmall = tier !== 3;
  const ans = toSmall ? k * rel.per : k;
  const given = toSmall ? k : k * rel.per;
  const [from, to] = toSmall ? [rel.big, rel.small] : [rel.small, rel.big];
  return {
    prompt: bi((f) => f.t(`How many ${to[0]} are the same as ${f.N(given)} ${from[0]}?`, `Combien de ${to[1]} correspondent à ${f.N(given)} ${from[1]} ?`)),
    answer: ans,
    wrong: wr(ans, [[toSmall ? k + rel.per : given / rel.per, t('Look at the sizes of the units. There are many small units in one big unit.', 'Regarde la taille des unités. Il y a beaucoup de petites unités dans une grande unité.'), 0], [k * rel.per * 10, t('Check how many small units fit in one big unit.', 'Vérifie combien de petites unités entrent dans une grande unité.'), 0], [rel.per, t('That is how many small units are in ONE big unit. Use the number you were given.', 'C\'est le nombre de petites unités dans UNE grande unité. Utilise le nombre donné.'), 0]]),
    steps: [bi((f) => f.t(`1 ${rel.big[0]} = ${f.N(rel.per)} ${rel.small[0]}. ${toSmall ? 'Multiply' : 'Divide'} by ${f.N(rel.per)}.`, `1 ${rel.big[1]} = ${f.N(rel.per)} ${rel.small[1]}. ${toSmall ? 'Multiplie' : 'Divise'} par ${f.N(rel.per)}.`)), same(ans)],
    nudge: t('How many small units make one big unit? Going to smaller units, multiply. Going to bigger units, divide.', 'Combien de petites unités font une grande unité ? Pour aller vers de plus petites unités, multiplie. Vers de plus grandes, divise.'),
  };
});

/** MS.G3.E2.2.b: benchmarks, choosing a sensible unit or measurement */
const BENCH: { en: string; fr: string; val: number; unit: string }[] = [
  { en: 'the width of your fingernail', fr: 'la largeur de ton ongle', val: 10, unit: 'mm' },
  { en: 'the thickness of a coin', fr: 'l\'épaisseur d\'une pièce de monnaie', val: 2, unit: 'mm' },
  { en: 'the length of an ant', fr: 'la longueur d\'une fourmi', val: 5, unit: 'mm' },
  { en: 'the length of a pencil', fr: 'la longueur d\'un crayon', val: 15, unit: 'cm' },
  { en: 'the height of a mug', fr: 'la hauteur d\'une tasse', val: 10, unit: 'cm' },
  { en: 'the width of your hand', fr: 'la largeur de ta main', val: 8, unit: 'cm' },
  { en: 'the height of a door', fr: 'la hauteur d\'une porte', val: 2, unit: 'm' },
  { en: 'the length of a school hallway', fr: 'la longueur d\'un corridor d\'école', val: 30, unit: 'm' },
  { en: 'the length of a school bus', fr: 'la longueur d\'un autobus scolaire', val: 12, unit: 'm' },
  { en: 'the distance from your home to a town 20 minutes away by car', fr: 'la distance entre ta maison et une ville à 20 minutes en voiture', val: 20, unit: 'km' },
  { en: 'the length of a long bike path along a river', fr: 'la longueur d\'une longue piste cyclable le long d\'une rivière', val: 15, unit: 'km' },
];
const UNITS = ['mm', 'cm', 'm', 'km'];
export const benchmark3 = choiceGen('MS.G3.E2.2.b', (tier, r) => {
  const b = pick(r, tier === 1 ? BENCH.filter((x) => x.unit === 'cm' || x.unit === 'm') : BENCH);
  const why = t('Think of a benchmark: a fingernail is about 1 cm wide, a door about 2 m tall, and a 15-minute walk is about 1 km.', 'Pense à un repère : un ongle mesure environ 1 cm de large, une porte environ 2 m de haut et une marche de 15 minutes fait environ 1 km.');
  if (tier === 3) {
    const m = mc(r, t(`${b.val} ${b.unit}`, `${b.val} ${b.unit}`), shuffle(r, UNITS.filter((u) => u !== b.unit)).slice(0, 3).map((u): [Text, Text] => [t(`${b.val} ${u}`, `${b.val} ${u}`), why]));
    return {
      prompt: t(`Which is the most sensible measure for ${b.en}?`, `Quelle est la mesure la plus raisonnable pour ${b.fr} ?`),
      options: m.options, correct: m.correct, why: m.why,
      steps: [t('Compare with a benchmark you know: about 1 cm is a fingernail, 1 m is a big step, 1 km is a 15-minute walk.', 'Compare avec un repère que tu connais : environ 1 cm, c\'est un ongle ; 1 m, c\'est un grand pas ; 1 km, c\'est une marche de 15 minutes.'), t(`The best measure is ${b.val} ${b.unit}.`, `La meilleure mesure est ${b.val} ${b.unit}.`)],
      nudge: t('Imagine each length next to something you know.', 'Imagine chaque longueur à côté de quelque chose que tu connais.'),
    };
  }
  const pool = tier === 1 ? ['cm', 'm'] : UNITS;
  const m = mc(r, t(b.unit, b.unit), pool.filter((u) => u !== b.unit).map((u): [Text, Text] => [t(u, u), why]));
  return {
    prompt: t(`Which unit is best to measure ${b.en}?`, `Quelle unité est la meilleure pour mesurer ${b.fr} ?`),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('Use small units for small things and big units for long distances. A fingernail is about 1 cm, a door is about 2 m, and 1 km is a short walk.', 'Utilise de petites unités pour les petites choses et de grandes unités pour les longues distances. Un ongle fait environ 1 cm, une porte environ 2 m et 1 km, c\'est une courte marche.'), t(`The best unit is ${b.unit}.`, `La meilleure unité est ${b.unit}.`)],
    nudge: t('Is it tiny, small, as big as a room, or very far?', 'Est-ce minuscule, petit, grand comme une pièce ou très loin ?'),
  };
});

/** MS.G3.E2.3.a: how measuring mistakes change a capacity count */
const CAP: { en: string; fr: string; right: number }[] = [
  { en: 'You fill each scoop only halfway, then count the scoops it takes to fill a jug.', fr: 'Tu remplis chaque mesure seulement à moitié, puis tu comptes combien il en faut pour remplir un pot.', right: 0 },
  { en: 'You heap each scoop so it is overflowing, then count the scoops it takes to fill a jug.', fr: 'Tu remplis chaque mesure à ras bord et plus encore, puis tu comptes combien il en faut pour remplir un pot.', right: 1 },
  { en: 'You use a bigger scoop than your friend to fill the same jug.', fr: 'Tu utilises une plus grande mesure que ton ami pour remplir le même pot.', right: 1 },
  { en: 'You use a smaller scoop than your friend to fill the same jug.', fr: 'Tu utilises une plus petite mesure que ton ami pour remplir le même pot.', right: 0 },
  { en: 'You spill some water from every scoop on the way to the jug, then count the scoops it takes to fill the jug.', fr: 'Tu renverses un peu d\'eau de chaque mesure en allant vers le pot, puis tu comptes combien de mesures il faut pour remplir le pot.', right: 0 },
  { en: 'You use a big cup, not a small cup, to fill the same pail.', fr: 'Tu utilises une grande tasse plutôt qu\'une petite tasse pour remplir le même seau.', right: 1 },
  { en: 'You use the same scoop as your friend and fill it exactly to the line every time.', fr: 'Tu utilises la même mesure que ton ami et tu la remplis exactement jusqu\'à la ligne chaque fois.', right: 2 },
];
const CAP_OPTS: [string, string][] = [['Your count will be too high.', 'Ton compte sera trop élevé.'], ['Your count will be too low.', 'Ton compte sera trop bas.'], ['Your count will be the same.', 'Ton compte sera le même.']];
export const capacityEffects3 = choiceGen('MS.G3.E2.3.a', (_tier, r) => {
  const c = pick(r, CAP);
  const right = c.right;
  const m = mc(r, t(...CAP_OPTS[right]!), CAP_OPTS.filter((_, i) => i !== right).map(([a, b]): [Text, Text] => [t(a, b), t('Think about how much each scoop holds. Less in each scoop means more scoops are needed.', 'Pense à la quantité que contient chaque mesure. Moins dans chaque mesure veut dire plus de mesures.')]));
  return {
    prompt: t(`${c.en} What happens to your count?`, `${c.fr} Qu'arrive-t-il à ton compte ?`),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('The jug holds the same amount every time. If each scoop holds less, you need more scoops. If each scoop holds more, you need fewer.', 'Le pot contient toujours la même quantité. Si chaque mesure contient moins, il en faut plus. Si chaque mesure contient plus, il en faut moins.'), t(`The answer is: ${CAP_OPTS[right]![0].toLowerCase()}`, `La réponse est : ${CAP_OPTS[right]![1].toLowerCase()}`)],
    nudge: t('Does each scoop hold more or less than a full, level scoop?', 'Chaque mesure contient-elle plus ou moins qu\'une mesure pleine et rase ?'),
  };
});

/** MS.G3.E2.3.b: compare and combine capacities counted in non-standard units */
export const capacityCount3 = numGen('MS.G3.E2.3.b', (tier, r) => {
  const unit = pick(r, [['scoops', 'mesures'], ['cups', 'tasses'], ['small glasses', 'petits verres']] as [string, string][]);
  if (tier === 1) {
    const total = randInt(r, 8, 20), have = randInt(r, 2, total - 2);
    const ans = total - have;
    return {
      prompt: bi((f) => f.t(`A jug holds ${f.N(total)} ${unit[0]} of water when it is full. It already has ${f.N(have)} ${unit[0]}. How many more ${unit[0]} fill it?`, `Un pot contient ${f.N(total)} ${unit[1]} d'eau quand il est plein. Il en a déjà ${f.N(have)}. Combien de ${unit[1]} de plus faut-il pour le remplir ?`)),
      answer: ans,
      wrong: wr(ans, [[total + have, t('Adding goes past full. Find how much room is left.', 'Additionner dépasse le plein. Trouve la place qui reste.'), 0]]),
      steps: [t('Subtract what is already in from the full amount.', 'Soustrais ce qu\'il y a déjà de la quantité pleine.'), same(ans)],
      nudge: t('How much room is left in the jug?', 'Combien de place reste-t-il dans le pot ?'),
    };
  }
  if (tier === 2) {
    const a = randInt(r, 5, 15), b = a + randInt(r, 2, 9);
    const ans = b - a;
    return {
      prompt: bi((f) => f.t(`Jug A holds ${f.N(a)} ${unit[0]}. Jug B holds ${f.N(b)} ${unit[0]} of the same size. How many more ${unit[0]} does Jug B hold than Jug A?`, `Le pot A contient ${f.N(a)} ${unit[1]}. Le pot B contient ${f.N(b)} ${unit[1]} de la même taille. Combien de ${unit[1]} de plus le pot B contient-il que le pot A ?`)),
      answer: ans,
      wrong: wr(ans, [[a + b, t('That adds the two jugs. "How many more" means subtract.', 'Les deux pots sont additionnés. « Combien de plus » veut dire soustraire.'), 0]]),
      steps: [t('Subtract the smaller count from the bigger count.', 'Soustrais le plus petit nombre du plus grand.'), same(ans)],
      nudge: t('Which jug holds more? Find the difference.', 'Quel pot contient le plus ? Trouve la différence.'),
    };
  }
  const per = randInt(r, 2, 5), n = randInt(r, 2, 4), left = randInt(r, 2, 8);
  const total = per * n + left;
  return {
    prompt: bi((f) => f.t(`A pitcher holds ${f.N(total)} ${unit[0]}. You pour ${f.N(n)} glasses of ${f.N(per)} ${unit[0]} each. How many ${unit[0]} are left in the pitcher?`, `Une cruche contient ${f.N(total)} ${unit[1]}. Tu verses ${f.N(n)} verres de ${f.N(per)} ${unit[1]} chacun. Combien de ${unit[1]} reste-t-il dans la cruche ?`)),
    answer: left,
    wrong: wr(left, [[total - per, t('That takes away only one glass. You poured several glasses.', 'Un seul verre est retiré. Tu as versé plusieurs verres.'), 0], [per * n, t('That is how much you poured. Subtract it from the total.', 'C\'est ce que tu as versé. Soustrais-le du total.'), 1]]),
    steps: [bi((f) => f.t(`You poured ${f.N(n)} × ${f.N(per)} = ${f.N(n * per)}.`, `Tu as versé ${f.N(n)} × ${f.N(per)} = ${f.N(n * per)}.`)), bi((f) => f.t(`${f.N(total)} - ${f.N(n * per)} = ${f.N(left)}.`, `${f.N(total)} - ${f.N(n * per)} = ${f.N(left)}.`))],
    nudge: t('Find how much you poured in all first.', 'Trouve d\'abord combien tu as versé en tout.'),
  };
});

/** MS.G3.E2.4.a: mass with a pan balance */
export const balance3 = numGen('MS.G3.E2.4.a', (tier, r) => {
  const small = pick(r, [['marbles', 'billes'], ['cubes', 'cubes'], ['paper clips', 'trombones']] as [string, string][]);
  const big = pick(r, [['block', 'bloc'], ['apple', 'pomme'], ['toy car', 'petite voiture']] as [string, string][]);
  if (tier === 1) {
    const per = randInt(r, 3, 9), n = randInt(r, 2, 6);
    const ans = per * n;
    return {
      prompt: bi((f) => f.t(`On a pan balance, 1 ${big[0]} balances ${f.N(per)} ${small[0]}. How many ${small[0]} balance ${f.N(n)} ${big[0]}s?`, `Sur une balance à plateaux, 1 ${big[1]} s'équilibre avec ${f.N(per)} ${small[1]}. Combien de ${small[1]} s'équilibrent avec ${f.N(n)} ${big[1]}s ?`)),
      answer: ans,
      wrong: wr(ans, [[per + n, t('Each one balances the same number, so multiply, not add.', 'Chacun s\'équilibre avec le même nombre : multiplie, n\'additionne pas.'), 0]]),
      steps: [t('Each one balances the same number of small objects. Multiply.', 'Chacun s\'équilibre avec le même nombre de petits objets. Multiplie.'), same(ans)],
      nudge: t('How many small objects for each big one? Use equal groups.', 'Combien de petits objets pour chaque gros objet ? Utilise des groupes égaux.'),
    };
  }
  if (tier === 2) {
    const per = randInt(r, 2, 6), n = randInt(r, 3, 6);
    const total = per * n;
    return {
      prompt: bi((f) => f.t(`A pan balance is level. One pan has 1 ${big[0]}. The other pan has ${f.N(total)} ${small[0]}. A smaller object balances ${f.N(per)} ${small[0]}. How many of the smaller objects balance the ${big[0]}?`, `Une balance à plateaux est à l'équilibre. Un plateau a 1 ${big[1]}. L'autre plateau a ${f.N(total)} ${small[1]}. Un objet plus petit s'équilibre avec ${f.N(per)} ${small[1]}. Combien de ces objets plus petits s'équilibrent avec le ${big[1]} ?`)),
      answer: n,
      wrong: wr(n, [[total, t('That is the number of small objects. Find how many groups of the smaller object fit.', 'C\'est le nombre de petits objets. Trouve combien de groupes du plus petit objet entrent.'), 0], [total - per, t('That subtracts. Share the total into equal groups instead.', 'Cela soustrait. Partage plutôt le total en groupes égaux.'), 0]]),
      steps: [t('Share the total into equal groups, one group for each smaller object.', 'Partage le total en groupes égaux, un groupe pour chaque petit objet.'), bi((f) => f.t(`${f.N(total)} ÷ ${f.N(per)} = ${f.N(n)}.`, `${f.N(total)} ÷ ${f.N(per)} = ${f.N(n)}.`))],
      nudge: t('How many groups of the small number fit in the total?', 'Combien de groupes du petit nombre entrent dans le total ?'),
    };
  }
  const blockMass = randInt(r, 3, 9), loose = randInt(r, 2, 6);
  return {
    prompt: bi((f) => f.t(`A pan balance is level. The left pan has 1 ${big[0]} and ${f.N(loose)} ${small[0]}. The right pan has ${f.N(blockMass + loose)} ${small[0]}. How many ${small[0]} does the ${big[0]} balance by itself?`, `Une balance à plateaux est à l'équilibre. Le plateau de gauche a 1 ${big[1]} et ${f.N(loose)} ${small[1]}. Le plateau de droite a ${f.N(blockMass + loose)} ${small[1]}. Avec combien de ${small[1]} le ${big[1]} s'équilibre-t-il à lui seul ?`)),
    answer: blockMass,
    wrong: wr(blockMass, [[blockMass + loose, t('That is the whole right pan. Take away the ones that are also on the left.', 'C\'est tout le plateau de droite. Retire ceux qui sont aussi à gauche.'), 0], [blockMass + 2 * loose, t('Take away the loose ones from the right pan, do not add.', 'Retire les objets seuls du plateau de droite, n\'ajoute pas.'), 0]]),
    steps: [t('Take the same loose objects off both pans. The balance stays level.', 'Retire les mêmes objets seuls des deux plateaux. La balance reste à l\'équilibre.'), bi((f) => f.t(`${f.N(blockMass + loose)} - ${f.N(loose)} = ${f.N(blockMass)}.`, `${f.N(blockMass + loose)} - ${f.N(loose)} = ${f.N(blockMass)}.`))],
    nudge: t('Remove the same number of objects from both pans.', 'Retire le même nombre d\'objets des deux plateaux.'),
  };
});

/** MS.G3.E2.5.a: different-sized units give different counts */
export const unitCounts3 = numGen('MS.G3.E2.5.a', (tier, r) => {
  const per = randInt(r, 2, 6), n = randInt(r, 3, 9);
  const total = per * n;
  const th = pick(r, [['a desk', 'un bureau'], ['a shelf', 'une étagère'], ['a bench', 'un banc']] as [string, string][]);
  if (tier === 1) {
    return {
      prompt: bi((f) => f.t(`${cap(th[0])} is ${f.N(total)} small cubes long. One rod is as long as ${f.N(per)} small cubes. How many rods long is it?`, `${cap(th[1])} mesure ${f.N(total)} petits cubes de longueur. Une tige est aussi longue que ${f.N(per)} petits cubes. Combien de tiges de longueur mesure-t-il ?`)),
      answer: n,
      wrong: wr(n, [[total, t('That is the count in the small cubes. A bigger unit gives a smaller count.', 'C\'est le compte en petits cubes. Une plus grande unité donne un plus petit compte.'), 0], [total - per, t('Share the length into rods: divide, do not subtract.', 'Partage la longueur en tiges : divise, ne soustrais pas.'), 0]]),
      steps: [t('Each rod covers several small cubes. Divide the number of cubes by the number in one rod.', 'Chaque tige couvre plusieurs petits cubes. Divise le nombre de cubes par le nombre dans une tige.'), bi((f) => f.t(`${f.N(total)} ÷ ${f.N(per)} = ${f.N(n)}.`, `${f.N(total)} ÷ ${f.N(per)} = ${f.N(n)}.`))],
      nudge: t('A bigger unit means you need fewer of them.', 'Une plus grande unité veut dire qu\'il en faut moins.'),
    };
  }
  if (tier === 2) {
    return {
      prompt: bi((f) => f.t(`${cap(th[0])} is ${f.N(n)} rods long. One rod is as long as ${f.N(per)} small cubes. How many small cubes long is it?`, `${cap(th[1])} mesure ${f.N(n)} tiges de longueur. Une tige est aussi longue que ${f.N(per)} petits cubes. Combien de petits cubes de longueur mesure-t-il ?`)),
      answer: total,
      wrong: wr(total, [[n + per, t('Each rod is several cubes, so multiply, do not add.', 'Chaque tige vaut plusieurs cubes : multiplie, n\'additionne pas.'), 0]]),
      steps: [t('Each rod is the same length as several small cubes. Multiply.', 'Chaque tige est aussi longue que plusieurs petits cubes. Multiplie.'), same(total)],
      nudge: t('A smaller unit means you need more of them.', 'Une plus petite unité veut dire qu\'il en faut plus.'),
    };
  }
  const ans = total - n;
  return {
    prompt: bi((f) => f.t(`${cap(th[0])} is ${f.N(total)} small cubes long. One rod is as long as ${f.N(per)} small cubes. How many more small cubes than rods does it take to measure the length?`, `${cap(th[1])} mesure ${f.N(total)} petits cubes de longueur. Une tige est aussi longue que ${f.N(per)} petits cubes. Combien de petits cubes de plus que de tiges faut-il pour mesurer la longueur ?`)),
    answer: ans,
    wrong: wr(ans, [[n, t('That is the number of rods. You need the difference between the two counts.', 'C\'est le nombre de tiges. Il faut la différence entre les deux comptes.'), 1], [total + n, t('That adds the two counts. "How many more" means subtract.', 'Les deux comptes sont additionnés. « Combien de plus » veut dire soustraire.'), 1]]),
    steps: [bi((f) => f.t(`In rods: ${f.N(total)} ÷ ${f.N(per)} = ${f.N(n)}. The length itself does not change.`, `En tiges : ${f.N(total)} ÷ ${f.N(per)} = ${f.N(n)}. La longueur elle-même ne change pas.`)), bi((f) => f.t(`${f.N(total)} - ${f.N(n)} = ${f.N(ans)}.`, `${f.N(total)} - ${f.N(n)} = ${f.N(ans)}.`))],
    nudge: t('Find the count in rods first. Then compare the two counts.', 'Trouve d\'abord le compte en tiges. Puis compare les deux comptes.'),
  };
});

/** MS.G3.E2.6.a: clocks, timers, minutes and seconds */
const clock = (h: number, m: number): string => `${h}:${String(m).padStart(2, '0')}`;
export const time3 = numGen('MS.G3.E2.6.a', (tier, r) => {
  if (tier === 1) {
    const h = randInt(r, 1, 11), m1 = pick(r, [5, 10, 15, 20, 25]), m2 = m1 + pick(r, [10, 15, 20, 25, 30]);
    const ans = m2 - m1;
    return {
      prompt: bi((f) => f.t(`A digital clock shows ${clock(h, m1)}. How many minutes later does it show ${clock(h, m2)}?`, `Une horloge numérique indique ${clock(h, m1)}. Combien de minutes plus tard indique-t-elle ${clock(h, m2)} ?`)),
      answer: ans,
      wrong: wr(ans, [[m2 + m1, t('That adds the minutes. Find how many minutes passed between the two times.', 'Les minutes sont additionnées. Trouve combien de minutes se sont écoulées entre les deux heures.'), 0]]),
      steps: [t('The hour stays the same, so subtract the minutes.', 'L\'heure reste la même : soustrais les minutes.'), same(ans)],
      nudge: t('Only the minutes change. How far did the minute number move?', 'Seules les minutes changent. De combien le nombre de minutes a-t-il avancé ?'),
    };
  }
  if (tier === 2) {
    const h = randInt(r, 1, 10), m1 = pick(r, [35, 40, 45, 50, 55]), add = randInt(r, 70 - m1, 90 - m1);
    const end = m1 + add - 60;
    const ans = add;
    return {
      prompt: bi((f) => f.t(`A movie starts at ${clock(h, m1)} and ends at ${clock(h + 1, end)}. How many minutes long is the movie?`, `Un film commence à ${clock(h, m1)} et se termine à ${clock(h + 1, end)}. Combien de minutes dure le film ?`)),
      answer: ans,
      wrong: wr(ans, [[60 - m1 + end + 60, t('Only one hour passes between these times, not two.', 'Il s\'écoule une seule heure entre ces heures, pas deux.'), 0], [Math.abs(end - m1), t('Count up to the next hour first, then add the minutes after it.', 'Compte d\'abord jusqu\'à l\'heure suivante, puis ajoute les minutes après.'), 0]]),
      steps: [bi((f) => f.t(`From ${clock(h, m1)} to ${clock(h + 1, 0)} is ${f.N(60 - m1)} minutes. Then ${f.N(end)} more minutes.`, `De ${clock(h, m1)} à ${clock(h + 1, 0)}, il y a ${f.N(60 - m1)} minutes. Puis ${f.N(end)} minutes de plus.`)), bi((f) => f.t(`${f.N(60 - m1)} + ${f.N(end)} = ${f.N(ans)} minutes.`, `${f.N(60 - m1)} + ${f.N(end)} = ${f.N(ans)} minutes.`))],
      nudge: t('Jump to the next hour first. Then add the rest.', 'Saute d\'abord à l\'heure suivante. Puis ajoute le reste.'),
    };
  }
  const kind = randInt(r, 0, 2);
  const [qEn, qFr, ans, ex]: [string, string, number, [string, string]] = kind === 0
    ? (() => { const m = randInt(r, 2, 9); return [`A timer is set for ${m} minutes. How many seconds is that?`, `Une minuterie est réglée à ${m} minutes. Combien cela fait-il de secondes ?`, m * 60, ['There are 60 seconds in a minute. Multiply by 60.', 'Il y a 60 secondes dans une minute. Multiplie par 60.']] as [string, string, number, [string, string]]; })()
    : kind === 1
      ? (() => { const m = randInt(r, 2, 8); return [`A song lasts ${m * 60} seconds. How many minutes is that?`, `Une chanson dure ${m * 60} secondes. Combien cela fait-il de minutes ?`, m, ['There are 60 seconds in a minute. Divide by 60.', 'Il y a 60 secondes dans une minute. Divise par 60.']] as [string, string, number, [string, string]]; })()
      : (() => { const h = randInt(r, 1, 3), m = pick(r, [10, 15, 20, 30, 40, 45]); return [`A hike takes ${h} hour${h > 1 ? 's' : ''} and ${m} minutes. How many minutes is that in all?`, `Une randonnée dure ${h} heure${h > 1 ? 's' : ''} et ${m} minutes. Combien cela fait-il de minutes en tout ?`, h * 60 + m, ['There are 60 minutes in an hour. Change the hours to minutes, then add.', 'Il y a 60 minutes dans une heure. Change les heures en minutes, puis ajoute.']] as [string, string, number, [string, string]]; })();
  return {
    prompt: t(qEn, qFr),
    answer: ans,
    wrong: wr(ans, [[kind === 1 ? ans * 60 : kind === 0 ? ans / 60 : ans - 60 + 1, t('Check whether you should multiply or divide by 60.', 'Vérifie si tu dois multiplier ou diviser par 60.'), 0]]),
    steps: [t(ex[0], ex[1]), same(ans)],
    nudge: t('How many seconds are in a minute? How many minutes in an hour?', 'Combien y a-t-il de secondes dans une minute ? De minutes dans une heure ?'),
  };
});

/** MS.G3.E2.7.a: compare areas by covering, decomposing and recomposing */
export const compareArea3 = numGen('MS.G3.E2.7.a', (tier, r) => {
  if (tier === 1) {
    const a = randInt(r, 6, 24);
    return {
      prompt: bi((f) => f.t(`A shape covers ${f.N(a)} square tiles. You cut it into two pieces and fit the pieces together in a new shape, with no gaps and no overlaps. How many square tiles does the new shape cover?`, `Une forme couvre ${f.N(a)} tuiles carrées. Tu la coupes en deux morceaux et tu assembles les morceaux en une nouvelle forme, sans espaces ni chevauchements. Combien de tuiles carrées la nouvelle forme couvre-t-elle ?`)),
      answer: a,
      wrong: wr(a, [[a * 2, t('Cutting does not make more area. The pieces together are the same size as before.', 'Couper ne crée pas plus d\'aire. Les morceaux ensemble ont la même taille qu\'avant.'), 0], [a / 2, t('Each piece is half, but together they are the whole thing again.', 'Chaque morceau est une moitié, mais ensemble ils refont le tout.'), 0]]),
      steps: [t('Cutting and moving pieces does not change the area, as long as nothing is lost or overlaps.', 'Couper et déplacer des morceaux ne change pas l\'aire, tant que rien ne se perd ni ne se chevauche.'), same(a)],
      nudge: t('Is anything added or taken away? Or only moved?', 'Ajoute-t-on ou retire-t-on quelque chose ? Ou le déplace-t-on seulement ?'),
    };
  }
  if (tier === 2) {
    const rows = randInt(r, 3, 6), cols = randInt(r, 4, 8);
    const x = randInt(r, 2, 4), y = randInt(r, 2, 4), p = randInt(r, 2, 4), q = randInt(r, 1, 3);
    const A = rows * cols, B = x * y + p * q;
    return {
      prompt: bi((f) => f.t(`Shape A is a rectangle of tiles with ${f.N(rows)} rows of ${f.N(cols)}. Shape B is made of two rectangles of tiles: one with ${f.N(x)} rows of ${f.N(y)}, and one with ${f.N(p)} rows of ${f.N(q)}. How many more tiles does the bigger shape cover than the smaller shape? (If they are equal, the answer is ${f.N(0)}.)`, `La forme A est un rectangle de tuiles avec ${f.N(rows)} rangées de ${f.N(cols)}. La forme B est faite de deux rectangles de tuiles : un avec ${f.N(x)} rangées de ${f.N(y)}, et un avec ${f.N(p)} rangées de ${f.N(q)}. Combien de tuiles de plus la plus grande forme couvre-t-elle que la plus petite ? (Si elles sont égales, la réponse est ${f.N(0)}.)`)),
      answer: Math.abs(A - B),
      wrong: wr(Math.abs(A - B), [[A, t('That is the area of Shape A only. Find both areas and compare.', 'C\'est seulement l\'aire de la forme A. Trouve les deux aires et compare.'), 0], [B, t('That is the area of Shape B only. Find both areas and compare.', 'C\'est seulement l\'aire de la forme B. Trouve les deux aires et compare.'), 0], [A + B, t('That adds the two areas. "How many more" means subtract.', 'Les deux aires sont additionnées. « Combien de plus » veut dire soustraire.'), 1]]),
      steps: [bi((f) => f.t(`Shape A: ${f.N(rows)} × ${f.N(cols)} = ${f.N(A)} tiles. Shape B: ${f.N(x)} × ${f.N(y)} + ${f.N(p)} × ${f.N(q)} = ${f.N(B)} tiles.`, `Forme A : ${f.N(rows)} × ${f.N(cols)} = ${f.N(A)} tuiles. Forme B : ${f.N(x)} × ${f.N(y)} + ${f.N(p)} × ${f.N(q)} = ${f.N(B)} tuiles.`)), bi((f) => f.t(`The difference is ${f.N(Math.abs(A - B))}.`, `La différence est ${f.N(Math.abs(A - B))}.`))],
      nudge: t('Find the number of tiles in each shape first. Then compare.', 'Trouve d\'abord le nombre de tuiles de chaque forme. Puis compare.'),
    };
  }
  const a = randInt(r, 2, 6), b = randInt(r, 3, 9);
  const area = a * b;
  const divs = [2, 3, 4, 6, 8, 9, 12].filter((d) => area % d === 0 && d !== a && d !== b && area / d <= 24);
  const c = divs.length ? pick(r, divs) : 1;
  const ans = area / c;
  return {
    prompt: bi((f) => f.t(`Rectangle A has ${f.N(a)} rows of ${f.N(b)} tiles. Rectangle B has the same area but only ${f.N(c)} rows. How many tiles are in each row of Rectangle B?`, `Le rectangle A a ${f.N(a)} rangées de ${f.N(b)} tuiles. Le rectangle B a la même aire mais seulement ${f.N(c)} rangées. Combien y a-t-il de tuiles dans chaque rangée du rectangle B ?`)),
    answer: ans,
    wrong: wr(ans, [[b, t('That is the row length of Rectangle A. Rectangle B has a different number of rows.', 'C\'est la longueur des rangées du rectangle A. Le rectangle B a un nombre de rangées différent.'), 1], [area, t('That is the whole area. Share it among the rows.', 'C\'est toute l\'aire. Partage-la entre les rangées.'), 1]]),
    steps: [bi((f) => f.t(`Rectangle A covers ${f.N(a)} × ${f.N(b)} = ${f.N(area)} tiles. Rectangle B covers the same.`, `Le rectangle A couvre ${f.N(a)} × ${f.N(b)} = ${f.N(area)} tuiles. Le rectangle B couvre autant.`)), bi((f) => f.t(`${f.N(area)} ÷ ${f.N(c)} = ${f.N(ans)} tiles in each row.`, `${f.N(area)} ÷ ${f.N(c)} = ${f.N(ans)} tuiles dans chaque rangée.`))],
    nudge: t('Find the area of A. B must cover the same number of tiles.', 'Trouve l\'aire de A. B doit couvrir le même nombre de tuiles.'),
  };
});

/** MS.G3.E2.8.a: gaps and overlaps when measuring area with tiles */
const AREAGAP: { en: string; fr: string; right: number }[] = [
  { en: 'You cover a table top with square tiles and leave small gaps between the tiles.', fr: 'Tu couvres le dessus d\'une table avec des tuiles carrées en laissant de petits espaces entre les tuiles.', right: 1 },
  { en: 'You cover a table top with square tiles and let the tiles overlap each other.', fr: 'Tu couvres le dessus d\'une table avec des tuiles carrées en laissant les tuiles se chevaucher.', right: 0 },
  { en: 'You cover a poster with sticky notes and leave gaps between them.', fr: 'Tu couvres une affiche avec des papillons adhésifs en laissant des espaces entre eux.', right: 1 },
  { en: 'You cover a rug with paper squares and overlap many of them.', fr: 'Tu couvres un tapis avec des carrés de papier en en chevauchant beaucoup.', right: 0 },
  { en: 'You cover a desk with square tiles and spread them out so there are gaps between them.', fr: 'Tu couvres un bureau avec des tuiles carrées et tu les espaces pour laisser des vides entre elles.', right: 1 },
  { en: 'You cover a floor with paper squares and stack some squares on top of each other.', fr: 'Tu couvres un plancher avec des carrés de papier et tu empiles certains carrés les uns sur les autres.', right: 0 },
  { en: 'You cover a table top with square tiles that fit edge to edge, with no gaps and no overlaps.', fr: 'Tu couvres le dessus d\'une table avec des tuiles carrées bord à bord, sans espaces ni chevauchements.', right: 2 },
];
const GAP_OPTS: [string, string][] = [['Your count of tiles will be too high.', 'Ton nombre de tuiles sera trop élevé.'], ['Your count of tiles will be too low.', 'Ton nombre de tuiles sera trop bas.'], ['Your count of tiles will be the same.', 'Ton nombre de tuiles sera le même.']];
export const areaGaps3 = choiceGen('MS.G3.E2.8.a', (_tier, r) => {
  const c = pick(r, AREAGAP);
  const right = c.right;
  const m = mc(r, t(...GAP_OPTS[right]!), GAP_OPTS.filter((_, i) => i !== right).map(([a, b]): [Text, Text] => [t(a, b), t('Picture it. Overlapping tiles cover the same spot twice. Gaps use up space without a tile.', 'Imagine-le. Des tuiles qui se chevauchent couvrent deux fois le même endroit. Les espaces prennent de la place sans tuile.')]));
  return {
    prompt: t(`${c.en} What happens to your count?`, `${c.fr} Qu'arrive-t-il à ton compte ?`),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('A good measure covers the surface with no gaps and no overlaps. Overlaps use extra tiles. Gaps leave space that needs no tile.', 'Une bonne mesure couvre la surface sans espaces ni chevauchements. Les chevauchements utilisent des tuiles de trop. Les espaces laissent de la place sans tuile.'), t(`The answer is: ${GAP_OPTS[right]![0].toLowerCase()}`, `La réponse est : ${GAP_OPTS[right]![1].toLowerCase()}`)],
    nudge: t('Do the tiles use up extra space, or leave space empty?', 'Les tuiles utilisent-elles de la place en trop, ou laissent-elles de la place vide ?'),
  };
});

/** MS.G3.E2.9.a: area in cm² and m² */
export const area3 = numGen('MS.G3.E2.9.a', (tier, r) => {
  const unit = tier === 2 ? 'm' : 'cm';
  const l = randInt(r, 3, tier === 2 ? 9 : 12), w = randInt(r, 2, l);
  const sq = unit === 'm' ? 'm²' : 'cm²';
  const sqEn = unit === 'm' ? 'square metres' : 'square centimetres';
  const sqFr = unit === 'm' ? 'mètres carrés' : 'centimètres carrés';
  if (tier === 3) {
    const l2 = randInt(r, 2, 6), w2 = randInt(r, 2, 6), l3 = randInt(r, 2, 6), w3 = randInt(r, 2, 6);
    const ans = l2 * w2 + l3 * w3;
    return {
      prompt: bi((f) => f.t(`A shape is made of two rectangles that do not overlap. One is ${f.N(l2)} cm by ${f.N(w2)} cm. The other is ${f.N(l3)} cm by ${f.N(w3)} cm. What is the area of the whole shape in cm²?`, `Une forme est faite de deux rectangles qui ne se chevauchent pas. L'un mesure ${f.N(l2)} cm sur ${f.N(w2)} cm. L'autre mesure ${f.N(l3)} cm sur ${f.N(w3)} cm. Quelle est l'aire de toute la forme en cm² ?`)),
      answer: ans,
      wrong: wr(ans, [[2 * (l2 + w2) + 2 * (l3 + w3), t('That adds the perimeters. Area counts square units inside the shape.', 'Ce sont les périmètres qui sont additionnés. L\'aire compte les unités carrées à l\'intérieur de la forme.'), 0], [l2 * w2, t('That is only one rectangle. Add the area of the other one.', 'C\'est seulement un rectangle. Ajoute l\'aire de l\'autre.'), 1]]),
      steps: [bi((f) => f.t(`Find each area: ${f.N(l2)} × ${f.N(w2)} = ${f.N(l2 * w2)} and ${f.N(l3)} × ${f.N(w3)} = ${f.N(l3 * w3)}.`, `Trouve chaque aire : ${f.N(l2)} × ${f.N(w2)} = ${f.N(l2 * w2)} et ${f.N(l3)} × ${f.N(w3)} = ${f.N(l3 * w3)}.`)), bi((f) => f.t(`Add them: ${f.N(ans)} cm².`, `Additionne-les : ${f.N(ans)} cm².`))],
      nudge: t('Find the area of each rectangle first. Then add.', 'Trouve d\'abord l\'aire de chaque rectangle. Puis additionne.'),
    };
  }
  const ans = l * w;
  return {
    prompt: bi((f) => f.t(`A rectangle is ${f.N(l)} ${unit} long and ${f.N(w)} ${unit} wide. What is its area in ${sqEn} (${sq})?`, `Un rectangle mesure ${f.N(l)} ${unit} de longueur et ${f.N(w)} ${unit} de largeur. Quelle est son aire en ${sqFr} (${sq}) ?`)),
    answer: ans,
    wrong: wr(ans, [[2 * (l + w), t('That is the perimeter. Area is the number of square units that cover the inside: multiply the length and the width.', 'C\'est le périmètre. L\'aire est le nombre d\'unités carrées qui couvrent l\'intérieur : multiplie la longueur et la largeur.'), 0], [l + w, t('Multiply the length and the width. Adding does not count the squares inside.', 'Multiplie la longueur et la largeur. Additionner ne compte pas les carrés à l\'intérieur.'), 0]]),
    steps: [t('Picture rows of square units. Multiply the number of rows by the number in each row.', 'Imagine des rangées d\'unités carrées. Multiplie le nombre de rangées par le nombre dans chaque rangée.'), bi((f) => f.t(`${f.N(l)} × ${f.N(w)} = ${f.N(ans)} ${sq}.`, `${f.N(l)} × ${f.N(w)} = ${f.N(ans)} ${sq}.`))],
    nudge: t('How many square units fit in a row? How many rows are there?', 'Combien d\'unités carrées entrent dans une rangée ? Combien y a-t-il de rangées ?'),
  };
});

/** MS.G3.E2.9.b: choose cm² or m² */
const AREAS: { en: string; fr: string; unit: string }[] = [
  { en: 'a postage stamp', fr: 'un timbre-poste', unit: 'cm²' },
  { en: 'the cover of a book', fr: 'la couverture d\'un livre', unit: 'cm²' },
  { en: 'a phone screen', fr: 'l\'écran d\'un téléphone', unit: 'cm²' },
  { en: 'a sticker', fr: 'un autocollant', unit: 'cm²' },
  { en: 'a classroom floor', fr: 'le plancher d\'une salle de classe', unit: 'm²' },
  { en: 'a basketball court', fr: 'un terrain de basketball', unit: 'm²' },
  { en: 'a garden', fr: 'un jardin', unit: 'm²' },
  { en: 'a school gym floor', fr: 'le plancher du gymnase de l\'école', unit: 'm²' },
];
export const areaUnit3 = choiceGen('MS.G3.E2.9.b', (tier, r) => {
  const a = pick(r, AREAS);
  const why = t('A square centimetre is about the size of a fingernail. A square metre is about the size of a big doormat or a small table. Pick the unit that fits the size.', 'Un centimètre carré a environ la taille d\'un ongle. Un mètre carré a environ la taille d\'un grand paillasson ou d\'une petite table. Choisis l\'unité qui convient à la taille.');
  const pool = tier === 1 ? ['cm²', 'm²'] : ['cm²', 'm²', 'cm', 'm'];
  const m = mc(r, t(a.unit, a.unit), pool.filter((u) => u !== a.unit).map((u): [Text, Text] => [t(u, u), u === 'cm' || u === 'm' ? t('Those units measure length. Area needs square units.', 'Ces unités mesurent une longueur. L\'aire demande des unités carrées.') : why]));
  return {
    prompt: t(`Which unit is best to measure the area of ${a.en}?`, `Quelle unité est la meilleure pour mesurer l'aire de ${a.fr} ?`),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('Area uses square units. Use cm² for small surfaces and m² for big surfaces like floors.', 'L\'aire utilise des unités carrées. Utilise des cm² pour les petites surfaces et des m² pour les grandes surfaces comme des planchers.'), t(`The best unit is ${a.unit}.`, `La meilleure unité est ${a.unit}.`)],
    nudge: t('Is it a small surface you can hold, or a big surface you can walk on?', 'Est-ce une petite surface que tu peux tenir, ou une grande surface sur laquelle tu peux marcher ?'),
  };
});

export const GENERATORS_G3E: Record<string, Generator> = {
  'MS.G3.E1.1.a': solids3,
  'MS.G3.E1.2.a': inside3,
  'MS.G3.E1.3.a': congruent3,
  'MS.G3.E1.4.a': turns3,
  'MS.G3.E1.4.b': route3,
  'MS.G3.E2.1.a': perimeter3,
  'MS.G3.E2.2.a': units3,
  'MS.G3.E2.2.b': benchmark3,
  'MS.G3.E2.3.a': capacityEffects3,
  'MS.G3.E2.3.b': capacityCount3,
  'MS.G3.E2.4.a': balance3,
  'MS.G3.E2.5.a': unitCounts3,
  'MS.G3.E2.6.a': time3,
  'MS.G3.E2.7.a': compareArea3,
  'MS.G3.E2.8.a': areaGaps3,
  'MS.G3.E2.9.a': area3,
  'MS.G3.E2.9.b': areaUnit3,
};
