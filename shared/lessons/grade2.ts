// Grade 2 Number lessons. Very short sentences, one idea at a time. Each can be read aloud.
import type { Text } from '../items/types.js';
import type { Lesson } from './types.js';
import { t } from '../generators/kit.js';

const T = (en: string, fr: string): Text => t(en, fr);

export const GRADE2_LESSONS: Lesson[] = [
  {
    id: 'L.g2.place-value',
    skills: ['MS.G2.B1.1.a', 'MS.G2.B1.1.b', 'MS.G2.B1.2.a', 'MS.G2.B1.4.a', 'MS.G2.B1.5.a'],
    title: T('Tens and ones to 200', 'Les dizaines et les unités jusqu\'à 200'),
    intro: T('A number is made of tens and ones. The place tells how much each digit is worth.', 'Un nombre est fait de dizaines et d\'unités. La position dit ce que vaut chaque chiffre.'),
    definitions: [
      { term: T('Ten', 'Dizaine'), text: T('A rod has 10 small cubes.', 'Une barre a 10 petits cubes.') },
      { term: T('Even and odd', 'Pair et impair'), text: T('Even numbers end in 0, 2, 4, 6 or 8. Odd numbers end in 1, 3, 5, 7 or 9.', 'Les nombres pairs finissent par 0, 2, 4, 6 ou 8. Les nombres impairs finissent par 1, 3, 5, 7 ou 9.') },
    ],
    examples: [
      { title: T('Example 1: tens and ones', 'Exemple 1 : dizaines et unités'), steps: [
        { text: T('Look at 47. The 4 is in the tens place. The 7 is in the ones place.', 'Regarde 47. Le 4 est à la position des dizaines. Le 7 est à la position des unités.') },
        { text: T('47 is 4 tens and 7 ones.', '47, c\'est 4 dizaines et 7 unités.') },
      ] },
      { title: T('Example 2: compare', 'Exemple 2 : comparer'), steps: [
        { text: T('Compare 63 and 58. Look at the tens first: 6 tens is more than 5 tens.', 'Compare 63 et 58. Regarde d\'abord les dizaines : 6 dizaines, c\'est plus que 5 dizaines.') },
        { text: T('So 63 is greater than 58.', 'Donc 63 est plus grand que 58.') },
      ] },
      { title: T('Example 3: skip count', 'Exemple 3 : compter par bonds'), steps: [
        { text: T('Count by 25s: 25, 50, 75, 100.', 'Compte de 25 en 25 : 25, 50, 75, 100.') },
        { text: T('Each number is 25 more than the one before.', 'Chaque nombre a 25 de plus que le précédent.') },
      ] },
    ],
    tryIt: { skill: 'MS.G2.B1.1.a', tier: 1, seed: 3 },
  },
  {
    id: 'L.g2.facts',
    skills: ['MS.G2.B2.2.a', 'MS.G2.B2.2.b', 'MS.G2.B2.1.a', 'MS.G2.B2.5.a', 'MS.G2.B2.6.a'],
    title: T('Facts to 20 and equal groups', 'Les faits jusqu\'à 20 et les groupes égaux'),
    intro: T('Addition and subtraction go together. Equal groups can be added again and again.', 'L\'addition et la soustraction vont ensemble. On peut additionner des groupes égaux encore et encore.'),
    definitions: [
      { term: T('Fact family', 'Famille de faits'), text: T('Numbers that go together, like 7, 8 and 15.', 'Des nombres qui vont ensemble, comme 7, 8 et 15.') },
      { term: T('Equal groups', 'Groupes égaux'), text: T('Groups that each have the same number.', 'Des groupes qui ont chacun le même nombre.') },
    ],
    examples: [
      { title: T('Example 1: make ten', 'Exemple 1 : faire dix'), steps: [
        { text: T('Add 8 + 5. Take 2 from the 5 to make 10 with the 8.', 'Additionne 8 + 5. Prends 2 du 5 pour faire 10 avec le 8.') },
        { text: T('10 + 3 = 13.', '10 + 3 = 13.') },
      ] },
      { title: T('Example 2: fact family', 'Exemple 2 : famille de faits'), steps: [
        { text: T('7 + 8 = 15, so 15 - 7 = 8.', '7 + 8 = 15, donc 15 - 7 = 8.') },
        { text: T('Use the addition fact to find the subtraction.', 'Utilise le fait d\'addition pour trouver la soustraction.') },
      ] },
      { title: T('Example 3: equal groups', 'Exemple 3 : groupes égaux'), steps: [
        { text: T('3 groups of 4: 4 + 4 + 4.', '3 groupes de 4 : 4 + 4 + 4.') },
        { text: T('That makes 12.', 'Cela fait 12.') },
      ] },
    ],
    tryIt: { skill: 'MS.G2.B2.2.a', tier: 1, seed: 3 },
  },
  {
    id: 'L.g2.add-subtract',
    skills: ['MS.G2.B2.3.a', 'MS.G2.B2.4.a', 'MS.G2.B2.4.b', 'MS.G2.B1.3.a', 'MS.G2.B1.6.a', 'MS.G2.B1.7.a'],
    title: T('Add and subtract to 100, and share', 'Additionner et soustraire jusqu\'à 100, et partager'),
    intro: T('Do the tens first, then the ones. Sharing fairly makes equal groups.', 'Fais les dizaines d\'abord, puis les unités. Partager également fait des groupes égaux.'),
    definitions: [
      { term: T('Estimate', 'Estimer'), text: T('A good guess that is close to the real number.', 'Une bonne devinette proche du vrai nombre.') },
      { term: T('Third and sixth', 'Tiers et sixième'), text: T('One third is the same size as two sixths.', 'Un tiers a la même taille que deux sixièmes.') },
    ],
    examples: [
      { title: T('Example 1: add', 'Exemple 1 : additionner'), steps: [
        { text: T('Add 36 + 23. Add the tens: 30 + 20 = 50.', 'Additionne 36 + 23. Additionne les dizaines : 30 + 20 = 50.') },
        { text: T('Add the ones: 6 + 3 = 9. So 50 + 9 = 59.', 'Additionne les unités : 6 + 3 = 9. Donc 50 + 9 = 59.') },
      ] },
      { title: T('Example 2: subtract', 'Exemple 2 : soustraire'), steps: [
        { text: T('Take away 64 - 21. Take away the tens: 64 - 20 = 44.', 'Enlève 64 - 21. Enlève les dizaines : 64 - 20 = 44.') },
        { text: T('Take away the ones: 44 - 1 = 43.', 'Enlève les unités : 44 - 1 = 43.') },
      ] },
      { title: T('Example 3: fair share', 'Exemple 3 : partage équitable'), steps: [
        { text: T('Share 8 cookies among 4 children. Deal one at a time.', 'Partage 8 biscuits entre 4 enfants. Distribue-en un à la fois.') },
        { text: T('Each child gets 2.', 'Chaque enfant en reçoit 2.') },
      ] },
    ],
    tryIt: { skill: 'MS.G2.B2.4.a', tier: 1, seed: 3 },
  },
];
