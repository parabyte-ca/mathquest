// Grade 4 Spatial Sense strand (E): rectangles, coordinates, translations and reflections, metric units, elapsed time, angles,
// and the area of a rectangle.
import { pick, randInt, shuffle } from '../rng.js';
import type { Generator, Text } from '../items/types.js';
import { bi, choiceGen, keepWrong as wr, mc, numGen } from './dsl.js';
import { t } from './kit.js';

/** MS.G4.E1.1.a: properties of rectangles */
export const rectangleFacts4 = numGen('MS.G4.E1.1.a', (tier, r) => {
  const kind = tier === 1 ? pick(r, [0, 1, 3, 5]) : randInt(r, 0, 5);
  const long = randInt(r, 5, 12), short = randInt(r, 2, long - 2);
  const facts: { en: string; fr: string; ans: number; wrong: number; ex: Text }[] = [
    { en: 'How many right angles does a rectangle have?', fr: 'Combien d\'angles droits un rectangle a-t-il ?', ans: 4, wrong: 2, ex: t('Every corner of a rectangle is a right angle, and a rectangle has 4 corners.', 'Chaque coin d\'un rectangle est un angle droit, et un rectangle a 4 coins.') },
    { en: 'How many pairs of parallel sides does a rectangle have?', fr: 'Combien de paires de côtés parallèles un rectangle a-t-il ?', ans: 2, wrong: 4, ex: t('The two long sides are parallel and the two short sides are parallel. That is 2 pairs.', 'Les deux longs côtés sont parallèles et les deux courts côtés sont parallèles. Cela fait 2 paires.') },
    { en: 'A rectangle is not a square. How many lines of symmetry does it have?', fr: 'Un rectangle n\'est pas un carré. Combien d\'axes de symétrie a-t-il ?', ans: 2, wrong: 4, ex: t('You can fold it in half the long way or the short way. A diagonal fold does not match, so there are 2.', 'On peut le plier en deux dans le sens de la longueur ou de la largeur. Un pli en diagonale ne tombe pas pile : il y en a 2.') },
    { en: `A rectangle is ${long} cm long and ${short} cm wide. How many of its sides are ${long} cm long?`, fr: `Un rectangle mesure ${long} cm de longueur et ${short} cm de largeur. Combien de ses côtés mesurent ${long} cm ?`, ans: 2, wrong: 1, ex: t('Opposite sides of a rectangle are equal, so the long side shows up twice.', 'Les côtés opposés d\'un rectangle sont égaux : le long côté revient deux fois.') },
    { en: 'A square is a special rectangle. How many lines of symmetry does it have?', fr: 'Un carré est un rectangle spécial. Combien d\'axes de symétrie a-t-il ?', ans: 4, wrong: 2, ex: t('A square folds in half 4 ways: across, up and down, and along both diagonals.', 'Un carré se plie en deux de 4 façons : en largeur, en hauteur et le long des deux diagonales.') },
    { en: `A rectangle is ${long} cm long and ${short} cm wide. What is the length of its other long side, in cm?`, fr: `Un rectangle mesure ${long} cm de longueur et ${short} cm de largeur. Quelle est la longueur de son autre long côté, en cm ?`, ans: long, wrong: short, ex: t('Opposite sides of a rectangle are equal, so the other long side is the same length.', 'Les côtés opposés d\'un rectangle sont égaux : l\'autre long côté a la même longueur.') },
  ];
  const f = facts[kind]!;
  return {
    prompt: t(f.en, f.fr), answer: f.ans,
    wrong: wr(f.ans, [[f.wrong, t('Picture the shape and count again, one at a time.', 'Imagine la forme et compte encore, un à la fois.'), 0]]),
    steps: [f.ex, bi((fm) => fm.t(`The answer is ${fm.N(f.ans)}.`, `La réponse est ${fm.N(f.ans)}.`))],
    nudge: t('Picture a rectangle. Count the corners, sides or ways to fold it.', 'Imagine un rectangle. Compte les coins, les côtés ou les façons de le plier.'),
  };
});

/** MS.G4.E1.2.a: read coordinates of a point */
export const readPoint4 = numGen('MS.G4.E1.2.a', (tier, r) => {
  const max = tier === 1 ? 5 : 8;
  const x = randInt(r, 1, max);
  let y = randInt(r, 1, max);
  if (x === y) y = y === max ? 1 : y + 1;
  const askX = r() < 0.5;
  return {
    prompt: askX ? t('Look at the point on the grid. What is its first number (how far across)?', 'Regarde le point sur la grille. Quel est son premier nombre (de combien vers la droite) ?') : t('Look at the point on the grid. What is its second number (how far up)?', 'Regarde le point sur la grille. Quel est son deuxième nombre (de combien vers le haut) ?'),
    visual: { type: 'plane', size: max + 1, points: [{ x, y }] },
    answer: askX ? x : y,
    wrong: wr(askX ? x : y, [[askX ? y : x, t('That is the other number. The first number is across, the second is up.', 'C\'est l\'autre nombre. Le premier nombre est vers la droite, le deuxième vers le haut.'), 0]]),
    steps: [t('Start at the origin. The first number tells how far to go across. The second tells how far to go up.', 'Pars de l\'origine. Le premier nombre dit de combien aller vers la droite. Le deuxième dit de combien monter.'), bi((f) => f.t(`The point is at (${f.N(x)}, ${f.N(y)}).`, `Le point est à (${f.N(x)}, ${f.N(y)}).`))],
    nudge: t('Count across from the origin first, then up.', 'Compte d\'abord vers la droite à partir de l\'origine, puis vers le haut.'),
  };
});

/** MS.G4.E1.2.b: translate a point (slide it) and give a coordinate of the new point */
export const translatePoint4 = numGen('MS.G4.E1.2.b', (tier, r) => {
  const x = randInt(r, 1, 5), y = randInt(r, 1, 5);
  const dx = randInt(r, 1, 4), dy = randInt(r, 1, 4);
  const askX = r() < 0.5;
  const moveEn = tier === 1 ? `${dx} right` : `${dx} right and ${dy} up`;
  const moveFr = tier === 1 ? `${dx} vers la droite` : `${dx} vers la droite et ${dy} vers le haut`;
  const nx = x + dx, ny = tier === 1 ? y : y + dy;
  return {
    prompt: bi((f) => f.t(`A point is at (${f.N(x)}, ${f.N(y)}). It slides ${moveEn}. What is the ${askX ? 'first' : 'second'} number of its new position?`, `Un point est à (${f.N(x)}, ${f.N(y)}). Il glisse de ${moveFr}. Quel est le ${askX ? 'premier' : 'deuxième'} nombre de sa nouvelle position ?`)),
    answer: askX ? nx : ny,
    wrong: wr(askX ? nx : ny, [[askX ? x - dx : y - dy, t('The slide goes the other way. Right adds to the first number and up adds to the second.', 'Le glissement va dans l\'autre sens. Vers la droite ajoute au premier nombre et vers le haut ajoute au deuxième.'), 0], [askX ? ny : nx, t('That is the other number of the new point.', 'C\'est l\'autre nombre du nouveau point.'), 0]]),
    steps: [t('Sliding right changes only the first number. Sliding up changes only the second number.', 'Glisser vers la droite change seulement le premier nombre. Glisser vers le haut change seulement le deuxième.'), bi((f) => f.t(`The new point is (${f.N(nx)}, ${f.N(ny)}).`, `Le nouveau point est (${f.N(nx)}, ${f.N(ny)}).`))],
    nudge: t('Which number changes when you slide right? Which when you slide up?', 'Quel nombre change quand on glisse vers la droite ? Et vers le haut ?'),
  };
});

/** MS.G4.E1.3.a: reflect a point in a vertical or horizontal mirror line */
export const reflectPoint4 = numGen('MS.G4.E1.3.a', (tier, r) => {
  const line = randInt(r, 4, 6);
  const vertical = tier === 1 ? true : r() < 0.5;
  const dist = randInt(r, 1, 3);
  const a = line - dist, b = randInt(r, 1, 8);
  const [px, py] = vertical ? [a, b] : [b, a];
  const askX = vertical;
  const ans = line + dist;
  return {
    prompt: bi((f) => f.t(`A point at (${f.N(px)}, ${f.N(py)}) is reflected in the ${vertical ? 'vertical' : 'horizontal'} line ${vertical ? 'x' : 'y'} = ${f.N(line)}. What is the ${askX ? 'first' : 'second'} number of the reflected point?`, `Un point à (${f.N(px)}, ${f.N(py)}) est réfléchi par rapport à la droite ${vertical ? 'verticale' : 'horizontale'} ${vertical ? 'x' : 'y'} = ${f.N(line)}. Quel est le ${askX ? 'premier' : 'deuxième'} nombre du point réfléchi ?`)),
    answer: ans,
    wrong: wr(ans, [[a, t('That is where the point started. A reflection puts it on the other side of the line.', 'C\'est là où le point était au départ. Une réflexion le met de l\'autre côté de la droite.'), 0], [line - dist - 1, t('The reflected point is the same distance from the line as the original, but on the other side.', 'Le point réfléchi est à la même distance de la droite que l\'original, mais de l\'autre côté.'), 0]]),
    steps: [bi((f) => f.t(`The point is ${f.N(dist)} away from the line ${f.N(line)}.`, `Le point est à ${f.N(dist)} de la droite ${f.N(line)}.`)), bi((f) => f.t(`The reflection is ${f.N(dist)} on the other side: ${f.N(line)} + ${f.N(dist)} = ${f.N(ans)}.`, `Le point réfléchi est à ${f.N(dist)} de l'autre côté : ${f.N(line)} + ${f.N(dist)} = ${f.N(ans)}.`))],
    nudge: t('How far is the point from the mirror line? The reflection is just as far on the other side.', 'À quelle distance le point est-il de la droite miroir ? Le point réfléchi est à la même distance de l\'autre côté.'),
  };
});

/** MS.G4.E2.1.a: grams and kilograms, litres and millilitres */
export const metricConvert4 = numGen('MS.G4.E2.1.a', (tier, r) => {
  const mass = r() < 0.5;
  const toSmall = tier === 1 ? true : r() < 0.5;
  const n = randInt(r, tier === 1 ? 1 : 2, 9);
  const big = tier === 3 && toSmall && r() < 0.5 ? n + 0.5 : n;
  const bigU = mass ? 'kg' : 'L';
  const smallEn = mass ? 'grams' : 'millilitres', smallFr = mass ? 'grammes' : 'millilitres';
  const bigEn = mass ? 'kilograms' : 'litres', bigFr = mass ? 'kilogrammes' : 'litres';
  const ans = toSmall ? big * 1000 : n;
  const given = toSmall ? big : n * 1000;
  const unitStep = t(`1 ${mass ? 'kilogram is 1 000 grams' : 'litre is 1 000 millilitres'}.`, `1 ${mass ? 'kilogramme vaut 1 000 grammes' : 'litre vaut 1 000 millilitres'}.`);
  return {
    prompt: bi((f) => toSmall ? f.t(`How many ${smallEn} are in ${f.N(big)} ${bigU}?`, `Combien y a-t-il de ${smallFr} dans ${f.N(big)} ${bigU} ?`) : f.t(`How many ${bigEn} are in ${f.N(given)} ${mass ? 'g' : 'mL'}?`, `Combien y a-t-il de ${bigFr} dans ${f.N(given)} ${mass ? 'g' : 'mL'} ?`)),
    answer: ans,
    wrong: wr(ans, toSmall ? [[big * 100, t('1 kilogram or 1 litre is 1 000 of the small unit, not 100.', '1 kilogramme ou 1 litre vaut 1 000 de la petite unité, pas 100.'), 0], [big * 10, t('1 kilogram or 1 litre is 1 000 of the small unit, not 10.', '1 kilogramme ou 1 litre vaut 1 000 de la petite unité, pas 10.'), 0]] : [[given * 1000, t('Going from the small unit to the big unit gives fewer, so divide by 1 000.', 'Passer de la petite unité à la grande donne moins : divise par 1 000.'), 0], [given / 100, t('1 000 small units make 1 big unit, so divide by 1 000.', '1 000 petites unités font 1 grande unité : divise par 1 000.'), 0]]),
    steps: [unitStep, bi((f) => toSmall ? f.t(`${f.N(big)} × ${f.N(1000)} = ${f.N(ans)}.`, `${f.N(big)} × ${f.N(1000)} = ${f.N(ans)}.`) : f.t(`${f.N(given)} ÷ ${f.N(1000)} = ${f.N(ans)}.`, `${f.N(given)} ÷ ${f.N(1000)} = ${f.N(ans)}.`))],
    nudge: t(toSmall ? 'How many small units are in one big unit? Multiply by that.' : 'How many small units make one big unit? Divide by that.', toSmall ? 'Combien de petites unités y a-t-il dans une grande ? Multiplie par ce nombre.' : 'Combien de petites unités font une grande ? Divise par ce nombre.'),
  };
});

/** MS.G4.E2.2.a: metric prefixes and choosing a unit */
const UNITS: { q: [string, string]; right: [string, string]; wrong: [string, string][] }[] = [
  { q: ['the length of a pencil', 'la longueur d\'un crayon'], right: ['centimetres', 'centimètres'], wrong: [['kilometres', 'kilomètres'], ['millilitres', 'millilitres']] },
  { q: ['the distance between two towns', 'la distance entre deux villes'], right: ['kilometres', 'kilomètres'], wrong: [['centimetres', 'centimètres'], ['grams', 'grammes']] },
  { q: ['the mass of a bag of potatoes', 'la masse d\'un sac de pommes de terre'], right: ['kilograms', 'kilogrammes'], wrong: [['grams', 'grammes'], ['litres', 'litres']] },
  { q: ['the amount of medicine in a spoon', 'la quantité de médicament dans une cuillère'], right: ['millilitres', 'millilitres'], wrong: [['litres', 'litres'], ['kilograms', 'kilogrammes']] },
  { q: ['the amount of water in a bathtub', 'la quantité d\'eau dans une baignoire'], right: ['litres', 'litres'], wrong: [['millilitres', 'millilitres'], ['centimetres', 'centimètres']] },
];
export const chooseUnit4 = choiceGen('MS.G4.E2.2.a', (_tier, r) => {
  const u = pick(r, UNITS);
  const m = mc(r, t(...u.right), u.wrong.map((w): [Text, Text] => [t(...w), t('That unit is the wrong size or the wrong kind of measure for this. Kilo means 1 000 times bigger, milli means 1 000 times smaller, and centi means 100 times smaller.', 'Cette unité n\'est pas de la bonne taille ou du bon genre de mesure. Kilo veut dire 1 000 fois plus grand, milli 1 000 fois plus petit et centi 100 fois plus petit.')]));
  return {
    prompt: t(`Which unit is best for measuring ${u.q[0]}?`, `Quelle unité est la meilleure pour mesurer ${u.q[1]} ?`),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('Length uses metres, mass uses grams and capacity uses litres. Kilo is big and milli is small.', 'La longueur utilise le mètre, la masse le gramme et la capacité le litre. Kilo est grand et milli est petit.'), t(`The best unit is ${u.right[0]}.`, `La meilleure unité est le ${u.right[1]}.`)],
    nudge: t('Is it length, mass or capacity? Then think about how big it is.', 'Est-ce une longueur, une masse ou une capacité ? Puis pense à sa grandeur.'),
  };
});

/** MS.G4.E2.3.a: elapsed time in hours and minutes */
export const elapsed4 = numGen('MS.G4.E2.3.a', (tier, r) => {
  const startH = randInt(r, 1, 8);
  const startM = pick(r, tier === 1 ? [0, 30] : [0, 15, 30, 45]);
  const durH = randInt(r, 0, 2);
  const durM = tier === 1 ? pick(r, [30, 60]) : pick(r, [15, 30, 45]);
  const dur = durH * 60 + durM;
  const endTotal = startH * 60 + startM + dur;
  const endH = Math.floor(endTotal / 60), endM = endTotal % 60;
  const hh = (h: number): number => ((h - 1) % 12) + 1;
  const clock = (h: number, m: number): string => `${hh(h)}:${String(m).padStart(2, '0')}`;
  return {
    prompt: t(`A movie starts at ${clock(startH, startM)} and ends at ${clock(endH, endM)}. How many minutes does it last?`, `Un film commence à ${clock(startH, startM)} et finit à ${clock(endH, endM)}. Pendant combien de minutes dure-t-il ?`),
    answer: dur,
    wrong: wr(dur, [[Math.abs(endH - startH) * 100 + Math.abs(endM - startM), t('Hours and minutes can not be subtracted like regular numbers. Count from the start time to the next hour, then on to the end time.', 'On ne peut pas soustraire les heures et les minutes comme des nombres ordinaires. Compte de l\'heure de début jusqu\'à l\'heure suivante, puis jusqu\'à l\'heure de fin.'), 0]]),
    steps: [t('Count the time in jumps: first to a whole hour, then on to the end time.', 'Compte le temps par sauts : d\'abord jusqu\'à l\'heure pile, puis jusqu\'à l\'heure de fin.'), t(`From ${clock(startH, startM)} to ${clock(endH, endM)} is ${dur} minutes.`, `De ${clock(startH, startM)} à ${clock(endH, endM)}, il y a ${dur} minutes.`)],
    nudge: t('Jump to the next whole hour first. Remember that 1 hour is 60 minutes.', 'Saute d\'abord jusqu\'à l\'heure pile suivante. Rappelle-toi que 1 heure vaut 60 minutes.'),
  };
});

/** MS.G4.E2.4.a: classify angles as right, straight, acute or obtuse */
export const classifyAngle4 = choiceGen('MS.G4.E2.4.a', (tier, r) => {
  const kinds: { en: string; fr: string; angles: number[] }[] = [
    { en: 'acute', fr: 'aigu', angles: [20, 30, 40, 55, 70, 80] },
    { en: 'right', fr: 'droit', angles: [90] },
    { en: 'obtuse', fr: 'obtus', angles: [100, 115, 130, 145, 160] },
    { en: 'straight', fr: 'plat', angles: [180] },
  ];
  const pool = tier === 1 ? kinds.slice(0, 3) : kinds;
  const k = pick(r, pool);
  const a = pick(r, k.angles);
  const m = mc(r, t(k.en, k.fr), shuffle(r, pool.filter((x) => x !== k)).slice(0, 3).map((x): [Text, Text] => [t(x.en, x.fr), t('Compare the angle to a right angle (a square corner). Smaller is acute, bigger is obtuse, and a straight line is straight.', 'Compare l\'angle à un angle droit (un coin carré). Plus petit est aigu, plus grand est obtus, et une ligne droite est plate.')]));
  return {
    prompt: t('What kind of angle is shown?', 'Quel genre d\'angle est montré ?'),
    visual: { type: 'protractor', angle: a },
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('A right angle is 90°, like a square corner. Acute is smaller than 90°. Obtuse is bigger than 90° but smaller than 180°. Straight is 180°.', 'Un angle droit mesure 90°, comme un coin carré. Aigu est plus petit que 90°. Obtus est plus grand que 90° mais plus petit que 180°. Plat mesure 180°.'), t(`This angle is ${k.en}.`, `Cet angle est ${k.fr}.`)],
    nudge: t('Is it smaller than, equal to or bigger than a square corner?', 'Est-il plus petit, égal ou plus grand qu\'un coin carré ?'),
  };
});

/** MS.G4.E2.5.a: area of a rectangle from an array of rows and columns */
export const arrayArea4 = numGen('MS.G4.E2.5.a', (tier, r) => {
  const rows = randInt(r, 2, tier === 1 ? 5 : 7), cols = randInt(r, 2, tier === 1 ? 6 : 9);
  const area = rows * cols;
  return {
    prompt: tier === 1 ? t('Each small square is 1 square unit. How many square units cover the rectangle?', 'Chaque petit carré vaut 1 unité carrée. Combien d\'unités carrées couvrent le rectangle ?') : t(`A rectangle is made of ${rows} rows of ${cols} squares. Each square is 1 square centimetre. What is its area in square centimetres?`, `Un rectangle est fait de ${rows} rangées de ${cols} carrés. Chaque carré fait 1 centimètre carré. Quelle est son aire en centimètres carrés ?`),
    visual: { type: 'areaModel', rows, cols, shaded: area },
    answer: area,
    wrong: wr(area, [[rows + cols, t('That adds the rows and columns. Area is rows times columns.', 'Les rangées et les colonnes sont additionnées. L\'aire est rangées fois colonnes.'), 0], [2 * (rows + cols), t('That is the distance around (perimeter). Area counts the squares inside.', 'C\'est la distance autour (périmètre). L\'aire compte les carrés à l\'intérieur.'), 0]]),
    steps: [bi((f) => f.t(`There are ${f.N(rows)} rows with ${f.N(cols)} squares in each row.`, `Il y a ${f.N(rows)} rangées de ${f.N(cols)} carrés chacune.`)), bi((f) => f.t(`${f.N(rows)} × ${f.N(cols)} = ${f.N(area)}.`, `${f.N(rows)} × ${f.N(cols)} = ${f.N(area)}.`))],
    nudge: t('Count the rows and the squares in each row, then multiply.', 'Compte les rangées et les carrés de chaque rangée, puis multiplie.'),
  };
});

/** MS.G4.E2.6.a: find an unknown side from the area and the other side */
export const unknownSide4 = numGen('MS.G4.E2.6.a', (tier, r) => {
  const a = randInt(r, 2, tier === 1 ? 6 : 9), b = randInt(r, 2, tier === 1 ? 8 : 12);
  const area = a * b;
  const [known, unknownIsLength] = [a, r() < 0.5];
  return {
    prompt: bi((f) => f.t(`A rectangle has an area of ${f.N(area)} square centimetres. Its ${unknownIsLength ? 'width' : 'length'} is ${f.N(known)} cm. What is its ${unknownIsLength ? 'length' : 'width'} in cm?`, `Un rectangle a une aire de ${f.N(area)} centimètres carrés. Sa ${unknownIsLength ? 'largeur' : 'longueur'} est de ${f.N(known)} cm. Quelle est sa ${unknownIsLength ? 'longueur' : 'largeur'} en cm ?`)),
    answer: b,
    wrong: wr(b, [[area - known, t('That subtracts. Area = length × width, so divide the area by the side you know.', 'Cela soustrait. Aire = longueur × largeur : divise l\'aire par le côté que tu connais.'), 0], [area + known, t('Area = length × width, so divide the area by the side you know.', 'Aire = longueur × largeur : divise l\'aire par le côté que tu connais.'), 0]]),
    steps: [t('Area = length × width. To find a missing side, divide the area by the side you know.', 'Aire = longueur × largeur. Pour trouver un côté manquant, divise l\'aire par le côté connu.'), bi((f) => f.t(`${f.N(area)} ÷ ${f.N(known)} = ${f.N(b)}.`, `${f.N(area)} ÷ ${f.N(known)} = ${f.N(b)}.`))],
    nudge: t('What number times the known side gives the area?', 'Quel nombre multiplié par le côté connu donne l\'aire ?'),
  };
});

export const GENERATORS_G4E: Record<string, Generator> = {
  'MS.G4.E1.1.a': rectangleFacts4,
  'MS.G4.E1.2.a': readPoint4,
  'MS.G4.E1.2.b': translatePoint4,
  'MS.G4.E1.3.a': reflectPoint4,
  'MS.G4.E2.1.a': metricConvert4,
  'MS.G4.E2.2.a': chooseUnit4,
  'MS.G4.E2.3.a': elapsed4,
  'MS.G4.E2.4.a': classifyAngle4,
  'MS.G4.E2.5.a': arrayArea4,
  'MS.G4.E2.6.a': unknownSide4,
};
