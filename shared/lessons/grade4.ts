// Grade 4 Number lessons. Short sentences, one idea at a time, and a picture wherever one helps.
import type { Text } from '../items/types.js';
import type { Lesson } from './types.js';
import { frac, t, tex } from '../generators/kit.js';

const T = (en: string, fr: string): Text => t(en, fr);
const f = (n: number, d: number): string => tex(frac(n, d));

export const GRADE4_LESSONS: Lesson[] = [
  {
    id: 'L.g4.place-value',
    skills: ['MS.G4.B1.1.a', 'MS.G4.B1.1.b'],
    title: T('Place value to 10 000', 'La valeur de position jusqu\'à 10 000'),
    intro: T('Every digit has a place. The place tells how much the digit is worth.', 'Chaque chiffre a une position. La position indique ce que vaut le chiffre.'),
    definitions: [
      { term: T('Base-ten blocks', 'Blocs de base dix'), text: T('A big cube is 1 000. A flat is 100. A rod is 10. A small cube is 1.', 'Un gros cube vaut 1 000. Une plaque vaut 100. Une barre vaut 10. Un petit cube vaut 1.'), visual: { type: 'baseTen', thousands: 1, hundreds: 2, tens: 3, ones: 4 } },
      { term: T('Zero as a placeholder', 'Le zéro qui tient la place'), text: T('When a place is empty, write a 0 so the other digits stay in the right places.', 'Quand une position est vide, écris un 0 pour que les autres chiffres restent à la bonne position.') },
    ],
    examples: [
      { title: T('Example 1: read the blocks', 'Exemple 1 : lire les blocs'), steps: [
        { text: T('Count each kind: 2 big cubes, 4 flats, 1 rod and 3 small cubes.', 'Compte chaque sorte : 2 gros cubes, 4 plaques, 1 barre et 3 petits cubes.'), visual: { type: 'baseTen', thousands: 2, hundreds: 4, tens: 1, ones: 3 } },
        { text: T('2 000 + 400 + 10 + 3 = 2 413.', '2 000 + 400 + 10 + 3 = 2 413.') },
      ] },
      { title: T('Example 2: an empty place', 'Exemple 2 : une position vide'), steps: [
        { text: T('Write 5 thousands, 3 tens and 7 ones.', 'Écris 5 milliers, 3 dizaines et 7 unités.'), visual: { type: 'baseTen', thousands: 5, hundreds: 0, tens: 3, ones: 7 } },
        { text: T('There are no hundreds, so write a 0 there: 5 037.', 'Il n\'y a pas de centaines, alors écris un 0 : 5 037.') },
      ] },
    ],
    tryIt: { skill: 'MS.G4.B1.1.a', tier: 1, seed: 5 },
  },
  {
    id: 'L.g4.compare-round',
    skills: ['MS.G4.B1.2.a', 'MS.G4.B1.3.a'],
    title: T('Comparing and rounding whole numbers', 'Comparer et arrondir des nombres entiers'),
    intro: T('Compare from the left. Round by looking at the digit to the right.', 'Compare à partir de la gauche. Arrondis en regardant le chiffre de droite.'),
    definitions: [
      { term: T('Compare', 'Comparer'), text: T('Find the first place where the digits are different. The bigger digit there makes the bigger number.', 'Trouve la première position où les chiffres sont différents. Le plus grand chiffre à cette position donne le plus grand nombre.') },
      { term: T('Round', 'Arrondir'), text: T('Find the nearest ten, hundred or thousand. A 5 or more in the next place rounds up.', 'Trouve la dizaine, la centaine ou le millier le plus proche. Un 5 ou plus à la position suivante, on arrondit vers le haut.') },
    ],
    examples: [
      { title: T('Example 1: compare', 'Exemple 1 : comparer'), steps: [
        { text: T('Compare 4 726 and 4 692. The thousands match.', 'Compare 4 726 et 4 692. Les milliers sont pareils.') },
        { text: T('The hundreds are different: 7 is more than 6. So 4 726 is greater.', 'Les centaines sont différentes : 7 est plus que 6. Donc 4 726 est plus grand.') },
      ] },
      { title: T('Example 2: round to the nearest hundred', 'Exemple 2 : arrondir à la centaine près'), steps: [
        { text: T('Round 3 482. It is between 3 400 and 3 500.', 'Arrondis 3 482. Il est entre 3 400 et 3 500.') },
        { text: T('The tens digit is 8, which is 5 or more. Round up to 3 500.', 'Le chiffre des dizaines est 8, soit 5 ou plus. Arrondis vers le haut à 3 500.') },
      ] },
    ],
    tryIt: { skill: 'MS.G4.B1.3.a', tier: 1, seed: 3 },
  },
  {
    id: 'L.g4.fractions',
    skills: ['MS.G4.B1.4.a', 'MS.G4.B1.5.a', 'MS.G4.B1.6.a'],
    title: T('Fractions from halves to tenths', 'Les fractions, des demis aux dixièmes'),
    intro: T('A fraction names equal parts of a whole.', 'Une fraction nomme des parties égales d\'un tout.'),
    definitions: [
      { term: T('Denominator', 'Dénominateur'), text: T('The bottom number. It tells how many equal parts the whole has.', 'Le nombre du bas. Il indique combien de parties égales le tout a.'), visual: { type: 'fractionBar', n: 0, d: 5 } },
      { term: T('Numerator', 'Numérateur'), text: T('The top number. It tells how many parts you are talking about.', 'Le nombre du haut. Il indique de combien de parties on parle.'), visual: { type: 'fractionBar', n: 3, d: 5 } },
    ],
    examples: [
      { title: T('Example 1: name the shaded part', 'Exemple 1 : nommer la partie ombrée'), steps: [
        { text: T('The bar has 8 equal parts. 3 are shaded.', 'La barre a 8 parties égales. 3 sont ombrées.'), visual: { type: 'fractionBar', n: 3, d: 8 } },
        { text: T(`The fraction is ${f(3, 8)}.`, `La fraction est ${f(3, 8)}.`) },
      ] },
      { title: T('Example 2: compare two fractions', 'Exemple 2 : comparer deux fractions'), steps: [
        { text: T('Both bars are the same size. One third and one fifth.', 'Les deux barres ont la même taille. Un tiers et un cinquième.'), visual: { type: 'fractionBars', bars: [{ n: 1, d: 3 }, { n: 1, d: 5 }] } },
        { text: T(`Fewer parts means bigger parts. So ${tex(`${frac(1, 3)} > ${frac(1, 5)}`)}.`, `Moins de parties veut dire de plus grandes parties. Donc ${tex(`${frac(1, 3)} > ${frac(1, 5)}`)}.`) },
      ] },
      { title: T('Example 3: count by fractions', 'Exemple 3 : compter par fractions'), steps: [
        { text: T(`Count by fourths: ${tex(`${frac(1, 4)},\\ ${frac(2, 4)},\\ ${frac(3, 4)}`)}.`, `Compte par quarts : ${tex(`${frac(1, 4)},\\ ${frac(2, 4)},\\ ${frac(3, 4)}`)}.`) },
        { text: T(`The top number goes up by 1. The next is ${f(4, 4)}, which is one whole.`, `Le nombre du haut augmente de 1. Le suivant est ${f(4, 4)}, soit un entier.`) },
      ] },
    ],
    tryIt: { skill: 'MS.G4.B1.4.a', tier: 1, seed: 8 },
  },
  {
    id: 'L.g4.tenths',
    skills: ['MS.G4.B1.7.a', 'MS.G4.B1.7.b', 'MS.G4.B1.8.a', 'MS.G4.B1.9.a'],
    title: T('Decimal tenths', 'Les dixièmes en notation décimale'),
    intro: T('A tenth is one of ten equal parts. The first digit after the decimal point counts tenths.', 'Un dixième est une des dix parties égales. Le premier chiffre après la virgule compte les dixièmes.'),
    definitions: [
      { term: T('Tenth', 'Dixième'), text: T('One whole has 10 tenths. Three tenths is 0.3 and is also written as a fraction.', 'Un entier a 10 dixièmes. Trois dixièmes s\'écrit 0,3 et aussi sous forme de fraction.'), visual: { type: 'blocks', tenths: 3, hundredths: 0 } },
    ],
    examples: [
      { title: T('Example 1: read and write a tenth', 'Exemple 1 : lire et écrire un dixième'), steps: [
        { text: T('7 strips are shaded. Each strip is one tenth.', '7 bandes sont ombrées. Chaque bande est un dixième.'), visual: { type: 'blocks', tenths: 7, hundredths: 0 } },
        { text: T(`That is 0.7, or ${f(7, 10)}.`, `C'est 0,7, ou ${f(7, 10)}.`) },
      ] },
      { title: T('Example 2: round to the nearest whole', 'Exemple 2 : arrondir à l\'entier près'), steps: [
        { text: T('Round 6.4. It is between 6 and 7.', 'Arrondis 6,4. Il est entre 6 et 7.') },
        { text: T('4 tenths is less than 5, so it rounds down to 6. But 6.5 rounds up to 7.', '4 dixièmes est moins que 5, donc on arrondit vers le bas à 6. Mais 6,5 s\'arrondit à 7.') },
      ] },
    ],
    tryIt: { skill: 'MS.G4.B1.7.a', tier: 1, seed: 4 },
  },
  {
    id: 'L.g4.facts',
    skills: ['MS.G4.B2.2.a', 'MS.G4.B2.2.b', 'MS.G4.B2.1.a'],
    title: T('Multiplication and division facts', 'Les faits de multiplication et de division'),
    intro: T('Multiplication makes equal groups. Division shares them out. They are opposites.', 'La multiplication fait des groupes égaux. La division les partage. Ce sont des opérations inverses.'),
    definitions: [
      { term: T('Array', 'Tableau'), text: T('Rows and columns of equal size. 3 rows of 5 is 15.', 'Des rangées et des colonnes égales. 3 rangées de 5 font 15.'), visual: { type: 'groups', groups: 3, per: 5, icon: 'dot' } },
      { term: T('Related facts', 'Faits liés'), text: T('3 × 5 = 15 and 15 ÷ 5 = 3 use the same numbers.', '3 × 5 = 15 et 15 ÷ 5 = 3 utilisent les mêmes nombres.') },
    ],
    examples: [
      { title: T('Example 1: a multiplication fact', 'Exemple 1 : un fait de multiplication'), steps: [
        { text: T('4 rows of 6 apples.', '4 rangées de 6 pommes.'), visual: { type: 'groups', groups: 4, per: 6, icon: 'apple' } },
        { text: T('4 × 6 = 24.', '4 × 6 = 24.') },
      ] },
      { title: T('Example 2: a related division fact', 'Exemple 2 : un fait de division lié'), steps: [
        { text: T('Find 24 ÷ 6. Think: 6 times what makes 24?', 'Trouve 24 ÷ 6. Pense : 6 fois quoi donne 24 ?') },
        { text: T('6 × 4 = 24, so 24 ÷ 6 = 4.', '6 × 4 = 24, donc 24 ÷ 6 = 4.') },
      ] },
    ],
    tryIt: { skill: 'MS.G4.B2.2.a', tier: 1, seed: 6 },
  },
  {
    id: 'L.g4.mental',
    skills: ['MS.G4.B2.3.a', 'MS.G4.B2.3.b'],
    title: T('Mental math with tens and tenths', 'Le calcul mental avec des dizaines et des dixièmes'),
    intro: T('Digits move left when you multiply by 10, 100 or 1 000. They move right when you divide by 10.', 'Les chiffres se déplacent vers la gauche quand on multiplie par 10, 100 ou 1 000. Ils se déplacent vers la droite quand on divise par 10.'),
    definitions: [
      { term: T('Times 10, 100, 1 000', 'Fois 10, 100, 1 000'), text: T('Count the zeros. Each zero moves every digit one place to the left.', 'Compte les zéros. Chaque zéro déplace chaque chiffre d\'une position vers la gauche.') },
    ],
    examples: [
      { title: T('Example 1: times 100', 'Exemple 1 : fois 100'), steps: [
        { text: T('Find 34 × 100. 100 has two zeros.', 'Trouve 34 × 100. 100 a deux zéros.') },
        { text: T('Move the digits two places left: 3 400.', 'Déplace les chiffres de deux positions vers la gauche : 3 400.') },
      ] },
      { title: T('Example 2: add tenths', 'Exemple 2 : additionner des dixièmes'), steps: [
        { text: T('Find 1.6 + 0.7. Think in tenths: 16 tenths + 7 tenths.', 'Trouve 1,6 + 0,7. Pense en dixièmes : 16 dixièmes + 7 dixièmes.') },
        { text: T('16 + 7 = 23 tenths. That is 2.3.', '16 + 7 = 23 dixièmes. C\'est 2,3.') },
      ] },
    ],
    tryIt: { skill: 'MS.G4.B2.3.a', tier: 1, seed: 2 },
  },
  {
    id: 'L.g4.add-subtract',
    skills: ['MS.G4.B2.4.a', 'MS.G4.B2.4.b'],
    title: T('Adding and subtracting', 'Additionner et soustraire'),
    intro: T('Line up the places. Work from the ones to the biggest place.', 'Aligne les positions. Travaille des unités vers la plus grande position.'),
    definitions: [
      { term: T('Regroup', 'Regrouper'), text: T('When a place has 10 or more, trade 10 of it for 1 of the next place. When you need more, borrow from the next place.', 'Quand une position a 10 ou plus, échange 10 de celle-ci contre 1 de la position suivante. Quand il t\'en faut plus, emprunte à la position suivante.') },
    ],
    examples: [
      { title: T('Example 1: add with regrouping', 'Exemple 1 : additionner avec regroupement'), steps: [
        { text: T('Find 2 786 + 1 458. Ones: 6 + 8 = 14. Write 4, carry 1 ten.', 'Trouve 2 786 + 1 458. Unités : 6 + 8 = 14. Écris 4 et retiens 1 dizaine.') },
        { text: T('Keep going place by place. The sum is 4 244.', 'Continue position par position. La somme est 4 244.') },
      ] },
      { title: T('Example 2: line up the decimal points', 'Exemple 2 : aligner les virgules'), steps: [
        { text: T('Find 12.4 + 5.8. Put the points in a line so tenths are under tenths.', 'Trouve 12,4 + 5,8. Mets les virgules en ligne pour que les dixièmes soient sous les dixièmes.') },
        { text: T('4 + 8 = 12 tenths. Write 2 tenths and carry 1 whole. The sum is 18.2.', '4 + 8 = 12 dixièmes. Écris 2 dixièmes et retiens 1 entier. La somme est 18,2.') },
      ] },
    ],
    tryIt: { skill: 'MS.G4.B2.4.a', tier: 1, seed: 9 },
  },
  {
    id: 'L.g4.multiply-divide',
    skills: ['MS.G4.B2.5.a', 'MS.G4.B2.6.a', 'MS.G4.B2.6.b'],
    title: T('Multiplying and dividing bigger numbers', 'Multiplier et diviser de plus grands nombres'),
    intro: T('Break a big number into easy parts. Do each part. Then put the pieces back together.', 'Sépare un grand nombre en parties faciles. Fais chaque partie. Puis rassemble les morceaux.'),
    definitions: [
      { term: T('Area model', 'Modèle d\'aire'), text: T('Break one number into tens and ones. Multiply each part, then add.', 'Sépare un nombre en dizaines et unités. Multiplie chaque partie, puis additionne.') },
      { term: T('Remainder', 'Reste'), text: T('What is left over after sharing equally. You can share it too, as a fraction.', 'Ce qui reste après un partage égal. Tu peux aussi le partager, sous forme de fraction.') },
    ],
    examples: [
      { title: T('Example 1: multiply', 'Exemple 1 : multiplier'), steps: [
        { text: T('Find 34 × 6. Break 34 into 30 + 4.', 'Trouve 34 × 6. Sépare 34 en 30 + 4.') },
        { text: T('30 × 6 = 180 and 4 × 6 = 24. 180 + 24 = 204.', '30 × 6 = 180 et 4 × 6 = 24. 180 + 24 = 204.') },
      ] },
      { title: T('Example 2: divide', 'Exemple 2 : diviser'), steps: [
        { text: T('Find 84 ÷ 4. Break 84 into 80 + 4.', 'Trouve 84 ÷ 4. Sépare 84 en 80 + 4.') },
        { text: T('80 ÷ 4 = 20 and 4 ÷ 4 = 1. So 84 ÷ 4 = 21.', '80 ÷ 4 = 20 et 4 ÷ 4 = 1. Donc 84 ÷ 4 = 21.') },
      ] },
      { title: T('Example 3: share the remainder', 'Exemple 3 : partager le reste'), steps: [
        { text: T('Find 17 ÷ 4. 4 goes into 17 four times, with 1 left over.', 'Trouve 17 ÷ 4. 4 entre dans 17 quatre fois, reste 1.') },
        { text: T(`Share the 1 left over among 4: ${f(1, 4)}. The answer is 4 and ${f(1, 4)}.`, `Partage le reste 1 entre 4 : ${f(1, 4)}. La réponse est 4 et ${f(1, 4)}.`) },
      ] },
    ],
    tryIt: { skill: 'MS.G4.B2.5.a', tier: 1, seed: 12 },
  },
  {
    id: 'L.g4.unit-fractions-rates',
    skills: ['MS.G4.B2.7.a', 'MS.G4.B2.8.a'],
    title: T('Unit fractions and rates', 'Les fractions unitaires et les taux'),
    intro: T('Adding the same amount again and again is multiplication.', 'Additionner la même quantité encore et encore, c\'est de la multiplication.'),
    definitions: [
      { term: T('Unit fraction', 'Fraction unitaire'), text: T('A fraction with 1 on top, like one fifth.', 'Une fraction avec 1 en haut, comme un cinquième.'), visual: { type: 'fractionBar', n: 1, d: 5 } },
      { term: T('Rate', 'Taux'), text: T('The same amount for each one, like 4 apples in each bag.', 'La même quantité pour chacun, comme 4 pommes dans chaque sac.'), visual: { type: 'groups', groups: 3, per: 4, icon: 'apple' } },
    ],
    examples: [
      { title: T('Example 1: repeated unit fractions', 'Exemple 1 : fractions unitaires répétées'), steps: [
        { text: T(`${tex(`${frac(1, 5)} + ${frac(1, 5)} + ${frac(1, 5)}`)} adds one fifth three times.`, `${tex(`${frac(1, 5)} + ${frac(1, 5)} + ${frac(1, 5)}`)} additionne un cinquième trois fois.`), visual: { type: 'fractionBar', n: 3, d: 5 } },
        { text: T(`That is ${tex(`3 \\times ${frac(1, 5)} = ${frac(3, 5)}`)}.`, `C'est ${tex(`3 \\times ${frac(1, 5)} = ${frac(3, 5)}`)}.`) },
      ] },
      { title: T('Example 2: a rate', 'Exemple 2 : un taux'), steps: [
        { text: T('Each bag has 4 apples. How many in 3 bags?', 'Chaque sac contient 4 pommes. Combien y en a-t-il dans 3 sacs ?'), visual: { type: 'groups', groups: 3, per: 4, icon: 'apple' } },
        { text: T('3 × 4 = 12 apples.', '3 × 4 = 12 pommes.') },
      ] },
    ],
    tryIt: { skill: 'MS.G4.B2.7.a', tier: 1, seed: 7 },
  },
];
