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
  {
    id: 'L.g4.patterns',
    skills: ['MS.G4.C1.1.a', 'MS.G4.C1.2.a', 'MS.G4.C1.3.a', 'MS.G4.C1.4.a'],
    title: T('Patterns and rules', 'Les suites et les règles'),
    intro: T('A pattern follows a rule. Find the rule and you can find any term.', 'Une suite suit une règle. Trouve la règle et tu peux trouver n\'importe quel terme.'),
    definitions: [
      { term: T('Repeating pattern', 'Suite répétitive'), text: T('A group of numbers that repeats, like 2, 5, 2, 5, 2, 5.', 'Un groupe de nombres qui se répète, comme 2, 5, 2, 5, 2, 5.') },
      { term: T('Growing pattern', 'Suite croissante'), text: T('The numbers go up by the same amount each time, like 3, 7, 11, 15.', 'Les nombres augmentent de la même quantité chaque fois, comme 3, 7, 11, 15.') },
      { term: T('Pattern rule', 'Règle de la suite'), text: T('What happens from one term to the next, like "add 4".', 'Ce qui se passe d\'un terme au suivant, comme « ajoute 4 ».') },
    ],
    examples: [
      { title: T('Example 1: find the rule', 'Exemple 1 : trouver la règle'), steps: [
        { text: T('Look at 3, 7, 11, 15. Each term is 4 more than the one before.', 'Regarde 3, 7, 11, 15. Chaque terme a 4 de plus que le précédent.') },
        { text: T('The rule is "add 4". The next term is 15 + 4 = 19.', 'La règle est « ajoute 4 ». Le terme suivant est 15 + 4 = 19.') },
      ] },
      { title: T('Example 2: a far term', 'Exemple 2 : un terme éloigné'), steps: [
        { text: T('The pattern starts at 3 and adds 4. What is term 6?', 'La suite commence à 3 et ajoute 4. Quel est le terme 6 ?') },
        { text: T('Term 6 is 5 jumps from the start: 3 + 5 × 4 = 23.', 'Le terme 6 est à 5 écarts du départ : 3 + 5 × 4 = 23.') },
      ] },
      { title: T('Example 3: tenths', 'Exemple 3 : les dixièmes'), steps: [
        { text: T('0.2, 0.5, 0.8, 1.1 goes up by 0.3 each time.', '0,2, 0,5, 0,8, 1,1 augmente de 0,3 chaque fois.') },
        { text: T('The next term is 1.1 + 0.3 = 1.4.', 'Le terme suivant est 1,1 + 0,3 = 1,4.') },
      ] },
    ],
    tryIt: { skill: 'MS.G4.C1.1.a', tier: 1, seed: 4 },
  },
  {
    id: 'L.g4.equations',
    skills: ['MS.G4.C2.1.a', 'MS.G4.C2.2.a', 'MS.G4.C2.2.b', 'MS.G4.C2.3.a'],
    title: T('Equations and inequalities', 'Les équations et les inéquations'),
    intro: T('An equation is like a balance. Both sides must be equal.', 'Une équation est comme une balance. Les deux côtés doivent être égaux.'),
    definitions: [
      { term: T('Variable', 'Variable'), text: T('A letter or a box that stands for a number we do not know yet.', 'Une lettre ou une case qui représente un nombre qu\'on ne connaît pas encore.') },
      { term: T('Inequality', 'Inéquation'), text: T('A statement with <, > instead of =. Many numbers can make it true.', 'Un énoncé avec <, > au lieu de =. Plusieurs nombres peuvent le rendre vrai.') },
    ],
    examples: [
      { title: T('Example 1: solve', 'Exemple 1 : résoudre'), steps: [
        { text: T('n + 8 = 20. Use the opposite: subtract 8 from both sides.', 'n + 8 = 20. Utilise l\'inverse : soustrais 8 des deux côtés.') },
        { text: T('n = 20 − 8 = 12.', 'n = 20 − 8 = 12.') },
      ] },
      { title: T('Example 2: check', 'Exemple 2 : vérifier'), steps: [
        { text: T('Put 12 back in: 12 + 8 = 20. It works.', 'Remets 12 : 12 + 8 = 20. Ça fonctionne.') },
      ] },
      { title: T('Example 3: an inequality', 'Exemple 3 : une inéquation'), steps: [
        { text: T('n + 5 < 12. Try n = 4: 9 < 12 is true. Try n = 8: 13 < 12 is false.', 'n + 5 < 12. Essaie n = 4 : 9 < 12 est vrai. Essaie n = 8 : 13 < 12 est faux.') },
      ] },
    ],
    tryIt: { skill: 'MS.G4.C2.2.a', tier: 1, seed: 6 },
  },
  {
    id: 'L.g4.data',
    skills: ['MS.G4.D1.1.a', 'MS.G4.D1.2.a', 'MS.G4.D1.2.b', 'MS.G4.D1.3.a', 'MS.G4.D1.6.a'],
    title: T('Collecting and reading data', 'Recueillir et lire des données'),
    intro: T('Data tells a story. Tables and graphs help us read it.', 'Les données racontent une histoire. Les tableaux et les diagrammes nous aident à la lire.'),
    definitions: [
      { term: T('Qualitative and quantitative', 'Qualitatif et quantitatif'), text: T('Qualitative data is kinds or words, like favourite colours. Quantitative data is numbers, like heights.', 'Les données qualitatives sont des sortes ou des mots, comme les couleurs préférées. Les données quantitatives sont des nombres, comme les tailles.') },
      { term: T('Frequency table', 'Tableau de fréquences'), text: T('A table that shows how many times each choice happened.', 'Un tableau qui montre combien de fois chaque choix est arrivé.') },
      { term: T('Stem-and-leaf plot', 'Diagramme à tiges et feuilles'), text: T('The stem is the tens and the leaf is the ones. 2 | 4 means 24.', 'La tige est les dizaines et la feuille est les unités. 2 | 4 veut dire 24.') },
      { term: T('Multiple-bar graph', 'Diagramme à bandes multiples'), text: T('A bar graph with two or more bars for each choice, to compare sets side by side.', 'Un diagramme à bandes avec deux bandes ou plus pour chaque choix, pour comparer des ensembles côte à côte.') },
    ],
    examples: [
      { title: T('Example 1: a frequency table', 'Exemple 1 : un tableau de fréquences'), steps: [
        { text: T('Cats 6, dogs 9, fish 3. How many students in all?', 'Chats 6, chiens 9, poissons 3. Combien d\'élèves en tout ?') },
        { text: T('6 + 9 + 3 = 18 students.', '6 + 9 + 3 = 18 élèves.') },
      ] },
      { title: T('Example 2: a stem-and-leaf plot', 'Exemple 2 : un diagramme à tiges et feuilles'), steps: [
        { text: T('1 | 2 5; 2 | 0 3 3 means 12, 15, 20, 23, 23.', '1 | 2 5; 2 | 0 3 3 veut dire 12, 15, 20, 23, 23.') },
        { text: T('There are 5 leaves, so 5 values. The greatest is 23.', 'Il y a 5 feuilles, donc 5 valeurs. La plus grande est 23.') },
      ] },
    ],
    tryIt: { skill: 'MS.G4.D1.2.a', tier: 1, seed: 3 },
  },
  {
    id: 'L.g4.centre-chance',
    skills: ['MS.G4.D1.5.a', 'MS.G4.D2.1.a'],
    title: T('Mean, median, mode and chance', 'Moyenne, médiane, mode et chance'),
    intro: T('The mean, median and mode each tell us about the middle of a data set. Chance words tell us how likely something is.', 'La moyenne, la médiane et le mode nous renseignent sur le milieu d\'un ensemble de données. Les mots de chance disent à quel point quelque chose est probable.'),
    definitions: [
      { term: T('Mode', 'Mode'), text: T('The number that shows up most often.', 'Le nombre qui revient le plus souvent.') },
      { term: T('Median', 'Médiane'), text: T('Put the numbers in order. The median is the one in the middle.', 'Mets les nombres en ordre. La médiane est celui du milieu.') },
      { term: T('Mean', 'Moyenne'), text: T('Add the numbers and share the total equally: divide by how many there are.', 'Additionne les nombres et partage le total également : divise par combien il y en a.') },
      { term: T('Likelihood', 'Probabilité'), text: T('Impossible, unlikely, equally likely, likely, certain. On a probability line they go from left to right.', 'Impossible, peu probable, également probable, probable, certain. Sur une ligne de probabilité, ils vont de gauche à droite.') },
    ],
    examples: [
      { title: T('Example 1: median and mean', 'Exemple 1 : médiane et moyenne'), steps: [
        { text: T('Data: 4, 9, 6, 7, 9. In order: 4, 6, 7, 9, 9. The median is 7 and the mode is 9.', 'Données : 4, 9, 6, 7, 9. En ordre : 4, 6, 7, 9, 9. La médiane est 7 et le mode est 9.') },
        { text: T('The mean: 4 + 6 + 7 + 9 + 9 = 35, and 35 ÷ 5 = 7.', 'La moyenne : 4 + 6 + 7 + 9 + 9 = 35, et 35 ÷ 5 = 7.') },
      ] },
      { title: T('Example 2: chance', 'Exemple 2 : la chance'), steps: [
        { text: T('A bag has 2 red and 6 blue marbles. Taking red is unlikely: there are fewer red than blue.', 'Un sac contient 2 billes rouges et 6 bleues. Prendre une rouge est peu probable : il y a moins de rouges que de bleues.') },
      ] },
    ],
    tryIt: { skill: 'MS.G4.D1.5.a', tier: 1, seed: 2 },
  },
  {
    id: 'L.g4.space',
    skills: ['MS.G4.E1.1.a', 'MS.G4.E1.2.a', 'MS.G4.E1.2.b', 'MS.G4.E1.3.a', 'MS.G4.E2.4.a'],
    title: T('Shapes, grids and angles', 'Les formes, les grilles et les angles'),
    intro: T('A grid tells exactly where a point is. Slides and flips move shapes around.', 'Une grille dit exactement où est un point. Les glissements et les réflexions déplacent les formes.'),
    definitions: [
      { term: T('Rectangle', 'Rectangle'), text: T('A shape with 4 right angles. Opposite sides are parallel and equal. A rectangle that is not a square has 2 lines of symmetry.', 'Une forme avec 4 angles droits. Les côtés opposés sont parallèles et égaux. Un rectangle qui n\'est pas un carré a 2 axes de symétrie.') },
      { term: T('Coordinates', 'Coordonnées'), text: T('Two numbers (across, up) that name a point on a grid.', 'Deux nombres (vers la droite, vers le haut) qui désignent un point sur une grille.'), visual: { type: 'plane', size: 6, points: [{ x: 3, y: 2 }] } },
      { term: T('Angles', 'Angles'), text: T('Acute is less than 90°. Right is 90°. Obtuse is between 90° and 180°. Straight is 180°.', 'Aigu est moins de 90°. Droit est 90°. Obtus est entre 90° et 180°. Plat est 180°.'), visual: { type: 'protractor', angle: 120 } },
    ],
    examples: [
      { title: T('Example 1: slide a point', 'Exemple 1 : glisser un point'), steps: [
        { text: T('A point is at (2, 3). Slide it 4 right and 1 up.', 'Un point est à (2, 3). Glisse-le de 4 vers la droite et de 1 vers le haut.'), visual: { type: 'plane', size: 8, points: [{ x: 2, y: 3 }] } },
        { text: T('Right adds to the first number: 2 + 4 = 6. Up adds to the second: 3 + 1 = 4. The new point is (6, 4).', 'Vers la droite ajoute au premier nombre : 2 + 4 = 6. Vers le haut ajoute au second : 3 + 1 = 4. Le nouveau point est (6, 4).') },
      ] },
      { title: T('Example 2: reflect a point', 'Exemple 2 : réfléchir un point'), steps: [
        { text: T('Reflect (3, 5) in the vertical line x = 5. The point is 2 left of the line.', 'Réfléchis (3, 5) par rapport à la droite verticale x = 5. Le point est à 2 à gauche de la droite.') },
        { text: T('The reflection is 2 right of the line: x = 7. The new point is (7, 5).', 'Le point réfléchi est à 2 à droite de la droite : x = 7. Le nouveau point est (7, 5).') },
      ] },
    ],
    tryIt: { skill: 'MS.G4.E1.2.a', tier: 1, seed: 3 },
  },
  {
    id: 'L.g4.measure',
    skills: ['MS.G4.E2.1.a', 'MS.G4.E2.2.a', 'MS.G4.E2.3.a', 'MS.G4.E2.5.a', 'MS.G4.E2.6.a'],
    title: T('Measuring: units, time and area', 'Mesurer : unités, temps et aire'),
    intro: T('Kilo means 1 000 times bigger. Milli means 1 000 times smaller. Area counts the squares inside.', 'Kilo veut dire 1 000 fois plus grand. Milli veut dire 1 000 fois plus petit. L\'aire compte les carrés à l\'intérieur.'),
    definitions: [
      { term: T('Metric units', 'Unités métriques'), text: T('1 kg = 1 000 g and 1 L = 1 000 mL.', '1 kg = 1 000 g et 1 L = 1 000 mL.') },
      { term: T('Elapsed time', 'Temps écoulé'), text: T('How much time passes from a start to an end. Jump to the next whole hour, then on.', 'Le temps qui passe d\'un début à une fin. Saute jusqu\'à l\'heure pile suivante, puis continue.') },
      { term: T('Area of a rectangle', 'Aire d\'un rectangle'), text: T('Rows times columns. Area = length × width.', 'Rangées fois colonnes. Aire = longueur × largeur.'), visual: { type: 'areaModel', rows: 3, cols: 5, shaded: 15 } },
    ],
    examples: [
      { title: T('Example 1: kilograms to grams', 'Exemple 1 : des kilogrammes aux grammes'), steps: [
        { text: T('How many grams in 3 kg? 1 kg is 1 000 g.', 'Combien de grammes dans 3 kg ? 1 kg vaut 1 000 g.') },
        { text: T('3 × 1 000 = 3 000 g.', '3 × 1 000 = 3 000 g.') },
      ] },
      { title: T('Example 2: a missing side', 'Exemple 2 : un côté manquant'), steps: [
        { text: T('A rectangle has an area of 24 square cm and a width of 4 cm. What is its length?', 'Un rectangle a une aire de 24 cm carrés et une largeur de 4 cm. Quelle est sa longueur ?'), visual: { type: 'areaModel', rows: 4, cols: 6, shaded: 24 } },
        { text: T('Area = length × width, so divide: 24 ÷ 4 = 6 cm.', 'Aire = longueur × largeur, donc divise : 24 ÷ 4 = 6 cm.') },
      ] },
    ],
    tryIt: { skill: 'MS.G4.E2.1.a', tier: 1, seed: 4 },
  },
  {
    id: 'L.g4.pay',
    skills: ['MS.G4.F1.1.a', 'MS.G4.F1.2.a', 'MS.G4.F1.2.b'],
    title: T('Paying, totals and change', 'Payer, totaux et monnaie'),
    intro: T('There are many ways to pay. Add the prices to find the total, then take it from your money to find the change.', 'Il y a beaucoup de façons de payer. Additionne les prix pour trouver le total, puis enlève-le de ton argent pour trouver la monnaie.'),
    definitions: [
      { term: T('Ways to pay', 'Façons de payer'), text: T('Cash, debit card, credit card, e-transfer and cheque. A debit card takes money from your account at once. A credit card is a loan you pay back later.', 'Argent comptant, carte de débit, carte de crédit, virement électronique et chèque. Une carte de débit prend l\'argent de ton compte tout de suite. Une carte de crédit est un prêt que tu rembourses plus tard.') },
      { term: T('Change', 'Monnaie'), text: T('The money you get back when you pay with more than the cost.', 'L\'argent qu\'on te rend quand tu paies plus que le coût.') },
    ],
    examples: [
      { title: T('Example 1: a total', 'Exemple 1 : un total'), steps: [
        { text: T('A book costs 7 dollars and a pencil case costs 5 dollars. How much in all?', 'Un livre coûte 7 dollars et une trousse coûte 5 dollars. Combien en tout ?') },
        { text: T('7 dollars plus 5 dollars is 12 dollars.', '7 dollars + 5 dollars = 12 dollars.') },
      ] },
      { title: T('Example 2: change', 'Exemple 2 : la monnaie'), steps: [
        { text: T('You pay 12 dollars with a 20-dollar bill.', 'Tu paies 12 dollars avec un billet de 20 dollars.') },
        { text: T('20 dollars minus 12 dollars leaves 8 dollars in change.', '20 dollars − 12 dollars = 8 dollars de monnaie.') },
      ] },
    ],
    tryIt: { skill: 'MS.G4.F1.2.a', tier: 1, seed: 3 },
  },
  {
    id: 'L.g4.saving',
    skills: ['MS.G4.F1.3.a', 'MS.G4.F1.4.a', 'MS.G4.F1.5.a'],
    title: T('Earning, saving, spending and good prices', 'Gagner, épargner, dépenser et bons prix'),
    intro: T('Money comes in, and money goes out. What you do with it is a choice.', 'L\'argent entre et l\'argent sort. Ce que tu en fais est un choix.'),
    definitions: [
      { term: T('Earn, save, spend, donate, invest', 'Gagner, épargner, dépenser, donner, investir'), text: T('Earning brings money in. Saving keeps it for later. Spending buys something now. Donating gives it away. Investing tries to make it grow.', 'Gagner fait entrer de l\'argent. Épargner le garde pour plus tard. Dépenser achète quelque chose maintenant. Donner le donne. Investir essaie de le faire grandir.') },
      { term: T('Reasonable price', 'Prix raisonnable'), text: T('To judge a price, find the cost of one and compare.', 'Pour juger un prix, trouve le coût d\'un seul et compare.') },
    ],
    examples: [
      { title: T('Example 1: saving', 'Exemple 1 : épargner'), steps: [
        { text: T('You earn 20 dollars and spend 5 dollars. You can save 20 dollars − 5 dollars = 15 dollars.', 'Tu gagnes 20 dollars et tu dépenses 5 dollars. Tu peux épargner 20 dollars − 5 dollars = 15 dollars.') },
        { text: T('To save 60 dollars at 15 dollars a week takes 60 ÷ 15 = 4 weeks.', 'Pour épargner 60 dollars à 15 dollars par semaine, il faut 60 ÷ 15 = 4 semaines.') },
      ] },
      { title: T('Example 2: a good price', 'Exemple 2 : un bon prix'), steps: [
        { text: T('A pack of 4 pencils costs 8 dollars, so one pencil is 8 dollars ÷ 4 = 2 dollars. Compare it to 3 dollars for one pencil alone.', 'Un paquet de 4 crayons coûte 8 dollars, donc un crayon coûte 8 dollars ÷ 4 = 2 dollars. Compare avec 3 dollars pour un crayon seul.') },
      ] },
    ],
    tryIt: { skill: 'MS.G4.F1.3.a', tier: 1, seed: 2 },
  },
];
