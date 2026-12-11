// Grade 3 Financial Literacy strand (F): estimating and calculating change for simple cash transactions, with whole-dollar
// amounts and with amounts under one dollar (in cents).
import { pick, randInt, shuffle } from '../rng.js';
import type { Generator, Text } from '../items/types.js';
import { bi, keepWrong as wr, numGen } from './dsl.js';
import { t } from './kit.js';

const ITEMS: [string, string][] = [['pencil case', 'trousse'], ['notebook', 'cahier'], ['book', 'livre'], ['toy', 'jouet'], ['snack', 'collation'], ['sticker book', 'cahier d\'autocollants'], ['eraser', 'gomme à effacer'], ['ruler', 'règle']];
const SMALL: [string, string][] = [['eraser', 'gomme à effacer'], ['pencil', 'crayon'], ['sticker', 'autocollant'], ['bookmark', 'signet'], ['candy', 'bonbon'], ['pencil sharpener', 'taille-crayon']];

/** MS.G3.F1.1.a: change from a bill, whole dollars */
export const change3 = numGen('MS.G3.F1.1.a', (tier, r) => {
  const bill = pick(r, tier === 1 ? [5, 10] : [10, 20]);
  const n = tier === 3 ? 2 : 1;
  const prices = n === 1 ? [randInt(r, 1, bill - 1)] : (() => { const a = randInt(r, 2, Math.floor(bill / 2)), b = randInt(r, 2, bill - a - 1); return [a, b]; })();
  const total = prices.reduce((a, b) => a + b, 0);
  const change = bill - total;
  const names = shuffle(r, ITEMS).slice(0, n);
  return {
    prompt: bi((f) => f.t(`You buy ${names.map((nm, i) => `a ${nm[0]} for ${f.D(prices[i]!)}`).join(' and ')}. You pay with a ${f.D(bill)} bill. How much change do you get, in dollars?`, `Tu achètes ${names.map((nm, i) => `un article (${nm[1]}) à ${f.D(prices[i]!)}`).join(' et ')}. Tu paies avec un billet de ${f.D(bill)}. Combien de monnaie reçois-tu, en dollars ?`)),
    answer: change, category: 'AP',
    wrong: wr(change, [[total, t('That is the cost. The change is what is left from the bill.', 'C\'est le coût. La monnaie est ce qui reste du billet.'), 0], [bill + total, t('Change is what you get back, so subtract the cost from the bill.', 'La monnaie est ce qu\'on te rend : soustrais le coût du billet.'), 1]]),
    steps: [n === 1 ? t('The change is what is left from the bill. Subtract the cost from the bill, or count up from the cost to the bill.', 'La monnaie est ce qui reste du billet. Soustrais le coût du billet, ou compte à partir du coût jusqu\'au billet.') : bi((f) => f.t(`First find the cost: ${prices.map((p) => f.N(p)).join(' + ')} = ${f.D(total)}. Then subtract it from the bill.`, `Trouve d'abord le coût : ${prices.map((p) => f.N(p)).join(' + ')} = ${f.D(total)}. Puis soustrais-le du billet.`)), bi((f) => f.t(`${f.N(bill)} - ${f.N(total)} = ${f.D(change)}.`, `${f.N(bill)} - ${f.N(total)} = ${f.D(change)}.`))],
    nudge: t(n === 1 ? 'How much is left when you take the cost away from the bill?' : 'Add the prices. Then take the total away from the bill.', n === 1 ? 'Combien reste-t-il quand tu enlèves le coût du billet ?' : 'Additionne les prix. Puis enlève le total du billet.'),
  };
});

/** MS.G3.F1.1.b: change from one dollar, in cents */
export const cents3 = numGen('MS.G3.F1.1.b', (tier, r) => {
  const step = tier === 1 ? 10 : 5;
  const n = tier === 3 ? 2 : 1;
  const prices = n === 1 ? [step * randInt(r, 1, 100 / step - 1)] : (() => { const a = 5 * randInt(r, 2, 8), b = 5 * randInt(r, 2, Math.floor((95 - a) / 5)); return [a, b]; })();
  const total = prices.reduce((a, b) => a + b, 0);
  const change = 100 - total;
  const names = shuffle(r, SMALL).slice(0, n);
  return {
    prompt: bi((f) => f.t(`You pay with a ${f.D(1)} coin (that is ${f.N(100)} cents) for ${names.map((nm, i) => `a ${nm[0]} that costs ${f.N(prices[i]!)} cents`).join(' and ')}. How many cents of change do you get?`, `Tu paies avec une pièce de ${f.D(1)} (c'est ${f.N(100)} cents) pour ${names.map((nm, i) => `un article (${nm[1]}) qui coûte ${f.N(prices[i]!)} cents`).join(' et ')}. Combien de cents de monnaie reçois-tu ?`)),
    answer: change, category: 'AP',
    wrong: wr(change, [[total, t('That is the cost. The change is what is left from 100 cents.', 'C\'est le coût. La monnaie est ce qui reste de 100 cents.'), 0], [100 + total, t('Change is what you get back, so subtract the cost from 100 cents.', 'La monnaie est ce qu\'on te rend : soustrais le coût de 100 cents.'), 1]]),
    steps: [n === 1 ? t('A dollar is 100 cents. Subtract the cost from 100, or count up from the cost to 100.', 'Un dollar vaut 100 cents. Soustrais le coût de 100, ou compte à partir du coût jusqu\'à 100.') : bi((f) => f.t(`First find the cost: ${prices.map((p) => f.N(p)).join(' + ')} = ${f.N(total)} cents. Then subtract it from 100.`, `Trouve d'abord le coût : ${prices.map((p) => f.N(p)).join(' + ')} = ${f.N(total)} cents. Puis soustrais-le de 100.`)), bi((f) => f.t(`${f.N(100)} - ${f.N(total)} = ${f.N(change)} cents.`, `${f.N(100)} - ${f.N(total)} = ${f.N(change)} cents.`))],
    nudge: t('One dollar is 100 cents. Count up from the cost to 100, using tens and fives.', 'Un dollar vaut 100 cents. Compte à partir du coût jusqu\'à 100, par dizaines et par cinq.'),
  };
});

/** MS.G3.F1.1.d: do you have enough? how much more do you need */
export const enough3 = numGen('MS.G3.F1.1.d', (tier, r) => {
  const n = tier === 1 ? 1 : tier === 2 ? 2 : 3;
  const have = randInt(r, 5, tier === 3 ? 25 : 15);
  const prices = Array.from({ length: n }, () => randInt(r, 2, 12));
  let total = prices.reduce((a, b) => a + b, 0);
  if (total <= have) { prices[0] = prices[0]! + (have - total) + randInt(r, 1, 6); total = prices.reduce((a, b) => a + b, 0); }
  const need = total - have;
  const names = shuffle(r, ITEMS).slice(0, n);
  return {
    prompt: bi((f) => f.t(`You have ${f.D(have)}. You want to buy ${names.map((nm, i) => `a ${nm[0]} for ${f.D(prices[i]!)}`).join(', ')}. You do not have enough. How many more dollars do you need?`, `Tu as ${f.D(have)}. Tu veux acheter ${names.map((nm, i) => `un article (${nm[1]}) à ${f.D(prices[i]!)}`).join(', ')}. Tu n'as pas assez d'argent. Combien de dollars de plus te faut-il ?`)),
    answer: need, category: 'AP',
    wrong: wr(need, [[total, t('That is the whole cost. You already have some of the money.', 'C\'est tout le coût. Tu as déjà une partie de l\'argent.'), 1], [have + total, t('You need the difference between the cost and what you have, so subtract.', 'Il te faut la différence entre le coût et ce que tu as : soustrais.'), 1]]),
    steps: [bi((f) => f.t(n === 1 ? `The cost is ${f.D(total)}.` : `Find the total cost: ${prices.map((p) => f.N(p)).join(' + ')} = ${f.D(total)}.`, n === 1 ? `Le coût est de ${f.D(total)}.` : `Trouve le coût total : ${prices.map((p) => f.N(p)).join(' + ')} = ${f.D(total)}.`)), bi((f) => f.t(`${f.N(total)} - ${f.N(have)} = ${f.D(need)} more.`, `${f.N(total)} - ${f.N(have)} = ${f.D(need)} de plus.`))],
    nudge: t('Find the total cost. Then see how far your money is from it.', 'Trouve le coût total. Puis vois ce qu\'il manque à ton argent pour l\'atteindre.'),
  };
});

/** MS.G3.F1.1.c: estimate the change by rounding prices to the nearest 10 cents */
export const estimate3 = numGen('MS.G3.F1.1.c', (tier, r) => {
  const n = tier === 1 ? 1 : 2;
  const names = shuffle(r, SMALL).slice(0, n);
  let prices: number[] = [];
  for (let i = 0; i < 200; i++) {
    prices = Array.from({ length: n }, () => randInt(r, 11, tier === 3 ? 49 : 89));
    const rounded = prices.map((p) => Math.round(p / 10) * 10);
    if (prices.every((p) => p % 10 !== 0) && rounded.reduce((a, b) => a + b, 0) <= 90) break;
  }
  const rounded = prices.map((p) => Math.round(p / 10) * 10);
  const estTotal = rounded.reduce((a, b) => a + b, 0);
  const exact = 100 - prices.reduce((a, b) => a + b, 0);
  const ans = 100 - estTotal;
  return {
    prompt: bi((f) => f.t(`You pay with a ${f.D(1)} coin (${f.N(100)} cents) for ${names.map((nm, i) => `a ${nm[0]} that costs ${f.N(prices[i]!)} cents`).join(' and ')}. Round each price to the nearest ${f.N(10)} cents to estimate the change. About how many cents of change do you get?`, `Tu paies avec une pièce de ${f.D(1)} (${f.N(100)} cents) pour ${names.map((nm, i) => `un article (${nm[1]}) qui coûte ${f.N(prices[i]!)} cents`).join(' et ')}. Arrondis chaque prix au multiple de ${f.N(10)} cents le plus proche pour estimer la monnaie. À peu près combien de cents de monnaie reçois-tu ?`)),
    answer: ans, category: 'AP',
    wrong: wr(ans, [[exact, t('That is the exact change. The question asks you to round each price first.', 'C\'est la monnaie exacte. La question te demande d\'arrondir d\'abord chaque prix.'), 0], [estTotal, t('That is the estimated cost. Subtract it from 100 to get the change.', 'C\'est le coût estimé. Soustrais-le de 100 pour avoir la monnaie.'), 1]]),
    steps: [bi((f) => f.t(`Round each price to the nearest ten: ${prices.map((p, i) => `${f.N(p)} → ${f.N(rounded[i]!)}`).join(', ')}. The estimated cost is ${f.N(estTotal)} cents.`, `Arrondis chaque prix à la dizaine près : ${prices.map((p, i) => `${f.N(p)} → ${f.N(rounded[i]!)}`).join(', ')}. Le coût estimé est de ${f.N(estTotal)} cents.`)), bi((f) => f.t(`${f.N(100)} - ${f.N(estTotal)} = ${f.N(ans)} cents.`, `${f.N(100)} - ${f.N(estTotal)} = ${f.N(ans)} cents.`))],
    nudge: t('Round each price to the nearest ten cents first. Then take the total away from 100.', 'Arrondis d\'abord chaque prix à la dizaine de cents près. Puis enlève le total de 100.'),
  };
});

export const GENERATORS_G3F: Record<string, Generator> = {
  'MS.G3.F1.1.a': change3,
  'MS.G3.F1.1.b': cents3,
  'MS.G3.F1.1.c': estimate3,
  'MS.G3.F1.1.d': enough3,
};
