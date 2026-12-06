// Grade 4 Financial Literacy strand (F): ways to pay, the cost of several items and the change, spending, saving, earning,
// investing and donating, the link between spending and saving, and judging a price.
import { pick, randInt, shuffle } from '../rng.js';
import type { Generator, Text } from '../items/types.js';
import { bi, choiceGen, keepWrong as wr, mc, numGen } from './dsl.js';
import { t } from './kit.js';

/** MS.G4.F1.1.a: methods of payment */
const PAY: { q: [string, string]; right: [string, string] }[] = [
  { q: ['You tap a plastic card on a machine and the money comes out of your bank account right away.', 'Tu appuies une carte en plastique sur un appareil et l\'argent sort tout de suite de ton compte de banque.'], right: ['Debit card', 'Carte de débit'] },
  { q: ['You hand over a coin and some bills and get your change back.', 'Tu donnes une pièce et des billets et tu reçois ta monnaie.'], right: ['Cash', 'Argent comptant'] },
  { q: ['You buy now with a card and the bank sends you a bill later.', 'Tu achètes maintenant avec une carte et la banque t\'envoie une facture plus tard.'], right: ['Credit card', 'Carte de crédit'] },
  { q: ['You send money from your bank account to a friend\'s account using email.', 'Tu envoies de l\'argent de ton compte de banque au compte d\'un ami par courriel.'], right: ['E-transfer', 'Virement électronique'] },
  { q: ['You write the amount on a paper slip from your bank and sign it. The person takes it to their bank.', 'Tu écris le montant sur un papier de ta banque et tu le signes. La personne l\'apporte à sa banque.'], right: ['Cheque', 'Chèque'] },
];
const PAY_ALL: [string, string][] = [['Debit card', 'Carte de débit'], ['Cash', 'Argent comptant'], ['Credit card', 'Carte de crédit'], ['E-transfer', 'Virement électronique'], ['Cheque', 'Chèque']];
export const payment4 = choiceGen('MS.G4.F1.1.a', (_tier, r) => {
  const p = pick(r, PAY);
  const m = mc(r, t(...p.right), shuffle(r, PAY_ALL.filter((x) => x[0] !== p.right[0])).slice(0, 3).map((x): [Text, Text] => [t(...x), t('That way of paying works differently. Think about how the money moves.', 'Cette façon de payer fonctionne autrement. Pense à la façon dont l\'argent circule.')]));
  return {
    prompt: t(`${p.q[0]} Which way of paying is this?`, `${p.q[1]} De quelle façon de payer s'agit-il ?`),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('Cash is bills and coins. A debit card takes money from your account at once. A credit card is a loan you pay back later. An e-transfer and a cheque move money between accounts.', 'L\'argent comptant, ce sont des billets et des pièces. Une carte de débit prend l\'argent de ton compte tout de suite. Une carte de crédit est un prêt que tu rembourses plus tard. Un virement et un chèque font passer l\'argent entre des comptes.'), t(`This is ${p.right[0].toLowerCase()}.`, `C'est ${p.right[1].toLowerCase()}.`)],
    nudge: t('When does the money leave, and how does it move?', 'Quand l\'argent part-il, et comment circule-t-il ?'),
  };
});

const ITEMS: [string, string][] = [['pencil case', 'trousse'], ['notebook', 'cahier'], ['book', 'livre'], ['toy', 'jouet'], ['snack', 'collation'], ['sticker book', 'cahier d\'autocollants']];

/** MS.G4.F1.2.a: the cost of several items in whole dollars */
export const totalCost4 = numGen('MS.G4.F1.2.a', (tier, r) => {
  const n = tier === 1 ? 2 : tier === 2 ? 3 : 4;
  const prices = Array.from({ length: n }, () => randInt(r, 2, tier === 1 ? 9 : 15));
  const total = prices.reduce((a, b) => a + b, 0);
  const names = shuffle(r, ITEMS).slice(0, n);
  const round = prices.map((p) => Math.round(p / 5) * 5).reduce((a, b) => a + b, 0);
  return {
    prompt: bi((f) => f.t(`You buy these items: ${names.map((nm, i) => `${nm[0]} ${f.D(prices[i]!)}`).join(', ')}. There is no tax. How much do you pay in all, in dollars?`, `Tu achètes ces articles : ${names.map((nm, i) => `${nm[1]} ${f.D(prices[i]!)}`).join(', ')}. Il n'y a pas de taxe. Combien paies-tu en tout, en dollars ?`)),
    answer: total, category: 'AP',
    wrong: wr(total, [[prices[0]! * n, t('That uses the first price for every item. Add each price.', 'Cela utilise le premier prix pour chaque article. Additionne chaque prix.'), 0], [round === total ? total + 1 : round, t('That rounds the prices. Add the exact prices.', 'Cela arrondit les prix. Additionne les prix exacts.'), 0]]),
    steps: [t('Add the prices of all the items.', 'Additionne les prix de tous les articles.'), bi((f) => f.t(`${prices.map((p) => f.N(p)).join(' + ')} = ${f.D(total)}.`, `${prices.map((p) => f.N(p)).join(' + ')} = ${f.D(total)}.`))],
    nudge: t('Add up all the prices. Use mental math: make tens first.', 'Additionne tous les prix. Utilise le calcul mental : fais d\'abord des dizaines.'),
  };
});

/** MS.G4.F1.2.b: the change from a bill */
export const change4 = numGen('MS.G4.F1.2.b', (tier, r) => {
  const bill = pick(r, tier === 1 ? [10, 20] : [20, 50]);
  const n = tier === 3 ? 3 : 2;
  const prices = Array.from({ length: n }, () => randInt(r, 2, Math.floor((bill - 2) / n)));
  const total = prices.reduce((a, b) => a + b, 0);
  const change = bill - total;
  return {
    prompt: bi((f) => f.t(`You pay for items that cost ${prices.map((p) => f.D(p)).join(' and ')} with a ${f.D(bill)} bill. How much change do you get, in dollars?`, `Tu paies des articles de ${prices.map((p) => f.D(p)).join(' et ')} avec un billet de ${f.D(bill)}. Combien de monnaie reçois-tu, en dollars ?`)),
    answer: change, category: 'AP',
    wrong: wr(change, [[total, t('That is the cost. The change is what is left from the bill.', 'C\'est le coût. La monnaie est ce qui reste du billet.'), 0], [bill + total, t('Change is what you get back, so subtract the cost from the bill.', 'La monnaie est ce qu\'on te rend : soustrais le coût du billet.'), 1]]),
    steps: [bi((f) => f.t(`First find the cost: ${prices.map((p) => f.N(p)).join(' + ')} = ${f.N(total)}.`, `Trouve d'abord le coût : ${prices.map((p) => f.N(p)).join(' + ')} = ${f.N(total)}.`)), bi((f) => f.t(`Then subtract from the bill: ${f.N(bill)} − ${f.N(total)} = ${f.D(change)}.`, `Puis soustrais du billet : ${f.N(bill)} − ${f.N(total)} = ${f.D(change)}.`))],
    nudge: t('Add the prices. Then take the total away from the bill.', 'Additionne les prix. Puis enlève le total du billet.'),
  };
});

/** MS.G4.F1.3.a: spending, saving, earning, investing and donating */
const MONEY: { q: [string, string]; right: [string, string] }[] = [
  { q: ['You mow a neighbour\'s lawn and get {D10}.', 'Tu tonds le gazon d\'un voisin et tu reçois {D10}.'], right: ['Earning', 'Gagner'] },
  { q: ['You put {D5} in a jar to buy a bike later.', 'Tu mets {D5} dans un pot pour acheter un vélo plus tard.'], right: ['Saving', 'Épargner'] },
  { q: ['You buy a snack at the store.', 'Tu achètes une collation au magasin.'], right: ['Spending', 'Dépenser'] },
  { q: ['You give {D3} to the food bank.', 'Tu donnes {D3} à la banque alimentaire.'], right: ['Donating', 'Donner'] },
  { q: ['You buy a share in a company hoping it will grow in value.', 'Tu achètes une part d\'une entreprise en espérant qu\'elle prenne de la valeur.'], right: ['Investing', 'Investir'] },
];
const MONEY_ALL: [string, string][] = [['Earning', 'Gagner'], ['Saving', 'Épargner'], ['Spending', 'Dépenser'], ['Donating', 'Donner'], ['Investing', 'Investir']];
export const moneyWords4 = choiceGen('MS.G4.F1.3.a', (_tier, r) => {
  const p = pick(r, MONEY);
  const m = mc(r, t(...p.right), shuffle(r, MONEY_ALL.filter((x) => x[0] !== p.right[0])).slice(0, 3).map((x): [Text, Text] => [t(...x), t('Look at what happens to the money: does it come in, get kept, go out for something, get given away, or grow?', 'Regarde ce qui arrive à l\'argent : entre-t-il, est-il gardé, sort-il pour acheter, est-il donné ou grandit-il ?')]));
  return {
    prompt: bi((f) => { const fx = (x: string) => x.replace(/\{D(\d+)\}/g, (_m, n) => f.D(Number(n))); return f.t(`${fx(p.q[0])} What is this?`, `${fx(p.q[1])} De quoi s'agit-il ?`); }),
    options: m.options, correct: m.correct, why: m.why,
    steps: [t('Earning brings money in. Saving keeps it for later. Spending buys something now. Donating gives it away. Investing tries to make it grow.', 'Gagner fait entrer de l\'argent. Épargner le garde pour plus tard. Dépenser achète quelque chose maintenant. Donner le donne. Investir essaie de le faire grandir.'), t(`This is ${p.right[0].toLowerCase()}.`, `C'est ${p.right[1].toLowerCase()}.`)],
    nudge: t('Does the money come in, get kept, go out, get given, or grow?', 'L\'argent entre-t-il, est-il gardé, sort-il, est-il donné ou grandit-il ?'),
  };
});

/** MS.G4.F1.4.a: the link between spending and saving */
export const spendSave4 = numGen('MS.G4.F1.4.a', (tier, r) => {
  const earned = randInt(r, 4, 12) * 5;
  const spent = randInt(r, 1, earned / 5 - 1) * 5;
  const saved = earned - spent;
  if (tier === 1) {
    return {
      prompt: bi((f) => f.t(`You earn ${f.D(earned)} and spend ${f.D(spent)}. How much can you save, in dollars?`, `Tu gagnes ${f.D(earned)} et tu dépenses ${f.D(spent)}. Combien peux-tu épargner, en dollars ?`)),
      answer: saved, category: 'AP',
      wrong: wr(saved, [[earned + spent, t('Spending lowers what you can save. Subtract it.', 'Dépenser diminue ce que tu peux épargner. Soustrais-le.'), 1]]),
      steps: [t('What you save is what you earn minus what you spend.', 'Ce que tu épargnes, c\'est ce que tu gagnes moins ce que tu dépenses.'), bi((f) => f.t(`${f.N(earned)} − ${f.N(spent)} = ${f.D(saved)}.`, `${f.N(earned)} − ${f.N(spent)} = ${f.D(saved)}.`))],
      nudge: t('Take what you spend away from what you earn.', 'Enlève ce que tu dépenses de ce que tu gagnes.'),
    };
  }
  const goal = saved * randInt(r, 2, 5);
  const weeks = goal / saved;
  return {
    prompt: bi((f) => f.t(`Each week you earn ${f.D(earned)} and spend ${f.D(spent)}. You save the rest to buy a game that costs ${f.D(goal)}. How many weeks will it take?`, `Chaque semaine, tu gagnes ${f.D(earned)} et tu dépenses ${f.D(spent)}. Tu épargnes le reste pour acheter un jeu qui coûte ${f.D(goal)}. Combien de semaines faudra-t-il ?`)),
    answer: weeks, category: 'AP',
    wrong: wr(weeks, [[goal / earned, t('That uses what you earn, but you do not save all of it. Find what is left after spending.', 'Cela utilise ce que tu gagnes, mais tu n\'épargnes pas tout. Trouve ce qui reste après les dépenses.'), 0], [saved, t('That is how much you save in one week. Divide the price by it.', 'C\'est ce que tu épargnes en une semaine. Divise le prix par ce montant.'), 1]]),
    steps: [bi((f) => f.t(`You save ${f.N(earned)} − ${f.N(spent)} = ${f.D(saved)} each week.`, `Tu épargnes ${f.N(earned)} − ${f.N(spent)} = ${f.D(saved)} chaque semaine.`)), bi((f) => f.t(`${f.N(goal)} ÷ ${f.N(saved)} = ${f.N(weeks)} weeks.`, `${f.N(goal)} ÷ ${f.N(saved)} = ${f.N(weeks)} semaines.`))],
    nudge: t('First find how much you save in one week. Then see how many weeks reach the price.', 'Trouve d\'abord ce que tu épargnes en une semaine. Puis vois combien de semaines atteignent le prix.'),
  };
});

/** MS.G4.F1.5.a: is the price reasonable? Compare the cost of one item */
export const goodPrice4 = numGen('MS.G4.F1.5.a', (tier, r) => {
  const per = randInt(r, 2, tier === 1 ? 5 : 9);
  const count = randInt(r, 3, 6);
  const pack = per * count;
  const single = per + randInt(r, 1, 2);
  return {
    prompt: bi((f) => f.t(`A pack of ${f.N(count)} pencils costs ${f.D(pack)}. Pencils sold one at a time cost ${f.D(single)} each. How much do you save on each pencil by buying the pack, in dollars?`, `Un paquet de ${f.N(count)} crayons coûte ${f.D(pack)}. Les crayons vendus à l'unité coûtent ${f.D(single)} chacun. Combien économises-tu sur chaque crayon en achetant le paquet, en dollars ?`)),
    answer: single - per, category: 'AP',
    wrong: wr(single - per, [[pack - single, t('That compares the whole pack with one pencil. Find the cost of one pencil in the pack first.', 'Cela compare tout le paquet à un crayon. Trouve d\'abord le coût d\'un crayon du paquet.'), 0], [per, t('That is the cost of one pencil in the pack. Compare it with the single price.', 'C\'est le coût d\'un crayon du paquet. Compare-le au prix à l\'unité.'), 1]]),
    steps: [bi((f) => f.t(`One pencil in the pack costs ${f.N(pack)} ÷ ${f.N(count)} = ${f.D(per)}.`, `Un crayon du paquet coûte ${f.N(pack)} ÷ ${f.N(count)} = ${f.D(per)}.`)), bi((f) => f.t(`${f.D(single)} − ${f.N(per)} = ${f.N(single - per)} saved on each pencil.`, `${f.D(single)} − ${f.N(per)} = ${f.N(single - per)} économisés par crayon.`))],
    nudge: t('Find the cost of one pencil in the pack. Then compare it with the price of one pencil on its own.', 'Trouve le coût d\'un crayon du paquet. Puis compare-le au prix d\'un crayon seul.'),
  };
});

export const GENERATORS_G4F: Record<string, Generator> = {
  'MS.G4.F1.1.a': payment4,
  'MS.G4.F1.2.a': totalCost4,
  'MS.G4.F1.2.b': change4,
  'MS.G4.F1.3.a': moneyWords4,
  'MS.G4.F1.4.a': spendSave4,
  'MS.G4.F1.5.a': goodPrice4,
};
