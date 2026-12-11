// Grade 3 Number lessons. Short sentences, one idea at a time, and a picture wherever one helps.
import type { Text } from '../items/types.js';
import type { Lesson } from './types.js';
import { frac, t, tex } from '../generators/kit.js';

const T = (en: string, fr: string): Text => t(en, fr);
const f = (n: number, d: number): string => tex(frac(n, d));

export const GRADE3_LESSONS: Lesson[] = [
  {
    id: 'L.g3.place-value',
    skills: ['MS.G3.B1.1.a', 'MS.G3.B1.1.b', 'MS.G3.B1.5.a', 'MS.G3.B1.4.a'],
    title: T('Place value to 1000', 'La valeur de position jusqu\'à 1 000'),
    intro: T('Every digit has a place. The place tells how much the digit is worth.', 'Chaque chiffre a une position. La position indique ce que vaut le chiffre.'),
    definitions: [
      { term: T('Base-ten blocks', 'Blocs de base dix'), text: T('A flat is 100. A rod is 10. A small cube is 1.', 'Une plaque vaut 100. Une barre vaut 10. Un petit cube vaut 1.'), visual: { type: 'baseTen', thousands: 0, hundreds: 2, tens: 3, ones: 4 } },
      { term: T('Zero as a placeholder', 'Le zéro qui tient la place'), text: T('When a place is empty, write a 0 so the other digits stay in the right places.', 'Quand une position est vide, écris un 0 pour que les autres chiffres restent à la bonne position.') },
      { term: T('Skip counting', 'Compter par bonds'), text: T('Count by 50s, 100s or 200s by adding the same jump each time.', 'Compte par bonds de 50, de 100 ou de 200 en ajoutant le même bond chaque fois.') },
    ],
    examples: [
      { title: T('Example 1: read the blocks', 'Exemple 1 : lire les blocs'), steps: [
        { text: T('Count each kind: 3 flats, 4 rods and 2 small cubes.', 'Compte chaque sorte : 3 plaques, 4 barres et 2 petits cubes.'), visual: { type: 'baseTen', thousands: 0, hundreds: 3, tens: 4, ones: 2 } },
        { text: T('300 + 40 + 2 = 342.', '300 + 40 + 2 = 342.') },
      ] },
      { title: T('Example 2: an empty place', 'Exemple 2 : une position vide'), steps: [
        { text: T('Write 5 hundreds and 7 ones.', 'Écris 5 centaines et 7 unités.'), visual: { type: 'baseTen', thousands: 0, hundreds: 5, tens: 0, ones: 7 } },
        { text: T('There are no tens, so write a 0 there: 507.', 'Il n\'y a pas de dizaines, alors écris un 0 : 507.') },
      ] },
      { title: T('Example 3: count by 50', 'Exemple 3 : compter par bonds de 50'), steps: [
        { text: T('Count: 150, 200, 250, and then?', 'Compte : 150, 200, 250, et ensuite ?') },
        { text: T('The jump is 50, so the next number is 250 + 50 = 300.', 'Le bond est de 50, donc le nombre suivant est 250 + 50 = 300.') },
      ] },
    ],
    tryIt: { skill: 'MS.G3.B1.1.a', tier: 1, seed: 5 },
  },
  {
    id: 'L.g3.compare-round',
    skills: ['MS.G3.B1.2.a', 'MS.G3.B1.3.a'],
    title: T('Comparing and rounding numbers', 'Comparer et arrondir des nombres'),
    intro: T('Compare from the left. Round by looking at the digit to the right.', 'Compare à partir de la gauche. Arrondis en regardant le chiffre de droite.'),
    definitions: [
      { term: T('Compare', 'Comparer'), text: T('Find the first place where the digits are different. The bigger digit there makes the bigger number.', 'Trouve la première position où les chiffres sont différents. Le plus grand chiffre à cette position donne le plus grand nombre.') },
      { term: T('Round', 'Arrondir'), text: T('Find the nearest ten or hundred. A 5 or more in the next place rounds up.', 'Trouve la dizaine ou la centaine la plus proche. Un 5 ou plus à la position suivante, on arrondit vers le haut.') },
    ],
    examples: [
      { title: T('Example 1: compare', 'Exemple 1 : comparer'), steps: [
        { text: T('Compare 457 and 463. Both have 4 hundreds.', 'Compare 457 et 463. Les deux ont 4 centaines.') },
        { text: T('The tens are different: 5 is less than 6, so 457 is less than 463.', 'Les dizaines sont différentes : 5 est plus petit que 6, donc 457 est plus petit que 463.') },
      ] },
      { title: T('Example 2: round', 'Exemple 2 : arrondir'), steps: [
        { text: T('Round 276 to the nearest ten. It is between 270 and 280.', 'Arrondis 276 à la dizaine près. Il est entre 270 et 280.') },
        { text: T('The ones digit is 6, which is 5 or more, so round up to 280.', 'Le chiffre des unités est 6, soit 5 ou plus, alors arrondis vers le haut : 280.') },
      ] },
    ],
    tryIt: { skill: 'MS.G3.B1.3.a', tier: 1, seed: 4 },
  },
  {
    id: 'L.g3.facts',
    skills: ['MS.G3.B2.6.a', 'MS.G3.B2.2.a', 'MS.G3.B2.2.b', 'MS.G3.B2.1.a', 'MS.G3.B2.6.b', 'MS.G3.B2.9.a'],
    title: T('Multiplying and dividing: 2, 5 and 10', 'Multiplier et diviser : 2, 5 et 10'),
    intro: T('Multiplying is equal groups. Dividing is sharing into equal groups. They undo each other.', 'Multiplier, c\'est faire des groupes égaux. Diviser, c\'est partager en groupes égaux. Les deux se défont.'),
    definitions: [
      { term: T('Array', 'Tableau'), text: T('An array has equal rows. Rows times the number in each row is the total.', 'Un tableau a des rangées égales. Le nombre de rangées fois le nombre dans chaque rangée donne le total.'), visual: { type: 'groups', groups: 3, per: 5, icon: 'dot' } },
      { term: T('Related facts', 'Faits liés'), text: T('A multiplication fact and a division fact use the same three numbers.', 'Un fait de multiplication et un fait de division utilisent les trois mêmes nombres.') },
      { term: T('Ratio 1 to 5', 'Rapport de 1 à 5'), text: T('A ratio of 1 to 5 means 5 for every 1. To scale up, multiply by 5.', 'Un rapport de 1 à 5 veut dire 5 pour chaque 1. Pour agrandir, multiplie par 5.') },
    ],
    examples: [
      { title: T('Example 1: an array', 'Exemple 1 : un tableau'), steps: [
        { text: T('There are 4 rows of 5 dots.', 'Il y a 4 rangées de 5 points.'), visual: { type: 'groups', groups: 4, per: 5, icon: 'star' } },
        { text: T('Count by 5, four times: 5, 10, 15, 20. So 4 × 5 = 20.', 'Compte par bonds de 5, quatre fois : 5, 10, 15, 20. Donc 4 × 5 = 20.') },
      ] },
      { title: T('Example 2: related facts', 'Exemple 2 : faits liés'), steps: [
        { text: T('You know 2 × 7 = 14.', 'Tu sais que 2 × 7 = 14.') },
        { text: T('So 14 ÷ 2 = 7, because division undoes multiplication.', 'Donc 14 ÷ 2 = 7, parce que la division défait la multiplication.') },
      ] },
      { title: T('Example 3: a ratio', 'Exemple 3 : un rapport'), steps: [
        { text: T('Each hand has 5 fingers. How many fingers on 4 hands?', 'Chaque main a 5 doigts. Combien de doigts sur 4 mains ?') },
        { text: T('Scale up: 4 × 5 = 20 fingers.', 'Agrandis : 4 × 5 = 20 doigts.') },
      ] },
    ],
    tryIt: { skill: 'MS.G3.B2.2.a', tier: 1, seed: 3 },
  },
  {
    id: 'L.g3.mental',
    skills: ['MS.G3.B2.3.a', 'MS.G3.B2.3.b'],
    title: T('Adding and subtracting in your head', 'Additionner et soustraire dans ta tête'),
    intro: T('Use place value and friendly numbers. Estimating tells you if an answer makes sense.', 'Utilise la valeur de position et des nombres faciles. Estimer te dit si une réponse est raisonnable.'),
    definitions: [
      { term: T('Friendly number', 'Nombre facile'), text: T('A number like 100 or 200 is easy to add. Use it, then fix the small difference.', 'Un nombre comme 100 ou 200 est facile à additionner. Utilise-le, puis corrige la petite différence.') },
      { term: T('Estimate', 'Estimer'), text: T('Round each number first, then add or subtract the rounded numbers.', 'Arrondis d\'abord chaque nombre, puis additionne ou soustrais les nombres arrondis.') },
    ],
    examples: [
      { title: T('Example 1: a friendly number', 'Exemple 1 : un nombre facile'), steps: [
        { text: T('Find 245 + 99. Think 245 + 100 = 345.', 'Trouve 245 + 99. Pense 245 + 100 = 345.') },
        { text: T('You added 1 too many, so take 1 away: 344.', 'Tu as ajouté 1 de trop, alors enlève 1 : 344.') },
      ] },
      { title: T('Example 2: estimate', 'Exemple 2 : estimer'), steps: [
        { text: T('Estimate 389 + 212 by rounding to the nearest hundred.', 'Estime 389 + 212 en arrondissant à la centaine près.') },
        { text: T('389 rounds to 400 and 212 rounds to 200. 400 + 200 = 600.', '389 s\'arrondit à 400 et 212 s\'arrondit à 200. 400 + 200 = 600.') },
      ] },
    ],
    tryIt: { skill: 'MS.G3.B2.3.a', tier: 2, seed: 2 },
  },
  {
    id: 'L.g3.add-subtract',
    skills: ['MS.G3.B2.4.a', 'MS.G3.B2.5.a', 'MS.G3.B2.5.b'],
    title: T('Adding and subtracting to 1000', 'Additionner et soustraire jusqu\'à 1 000'),
    intro: T('Line up the places. Work from the ones. Regroup when you need to.', 'Aligne les positions. Travaille à partir des unités. Regroupe au besoin.'),
    definitions: [
      { term: T('Regroup', 'Regrouper'), text: T('Trade 10 ones for 1 ten, or 1 ten for 10 ones. The number stays the same.', 'Échange 10 unités contre 1 dizaine, ou 1 dizaine contre 10 unités. Le nombre reste le même.'), visual: { type: 'baseTen', thousands: 0, hundreds: 0, tens: 2, ones: 13 } },
    ],
    examples: [
      { title: T('Example 1: add with regrouping', 'Exemple 1 : additionner en regroupant'), steps: [
        { text: T('Find 268 + 175. Ones: 8 + 5 = 13. Write 3 and regroup 1 ten.', 'Trouve 268 + 175. Unités : 8 + 5 = 13. Écris 3 et regroupe 1 dizaine.') },
        { text: T('Tens: 6 + 7 + 1 = 14. Write 4 and regroup 1 hundred. Hundreds: 2 + 1 + 1 = 4. So 268 + 175 = 443.', 'Dizaines : 6 + 7 + 1 = 14. Écris 4 et regroupe 1 centaine. Centaines : 2 + 1 + 1 = 4. Donc 268 + 175 = 443.') },
      ] },
      { title: T('Example 2: subtract with regrouping', 'Exemple 2 : soustraire en regroupant'), steps: [
        { text: T('Find 503 − 178. Ones: 3 is less than 8, so regroup. 500 becomes 4 hundreds and 10 tens.', 'Trouve 503 − 178. Unités : 3 est plus petit que 8, alors regroupe. 500 devient 4 centaines et 10 dizaines.') },
        { text: T('Keep regrouping, then subtract each place. 503 − 178 = 325.', 'Continue de regrouper, puis soustrais chaque position. 503 − 178 = 325.') },
      ] },
    ],
    tryIt: { skill: 'MS.G3.B2.5.a', tier: 1, seed: 6 },
  },
  {
    id: 'L.g3.shares-fractions',
    skills: ['MS.G3.B1.6.a', 'MS.G3.B1.7.a', 'MS.G3.B2.7.a', 'MS.G3.B2.8.a'],
    title: T('Fair shares and fractions', 'Partages équitables et fractions'),
    intro: T('Share fairly into equal parts. A fraction names the parts.', 'Partage équitablement en parties égales. Une fraction nomme les parties.'),
    definitions: [
      { term: T('Fair share', 'Partage équitable'), text: T('Each person gets the same amount. Deal the items out one at a time.', 'Chaque personne reçoit la même quantité. Distribue les objets un à un.') },
      { term: T('Unit fraction', 'Fraction unitaire'), text: T(`A unit fraction has 1 on top, like ${f(1, 4)}. ${f(3, 4)} is ${f(1, 4)} added 3 times.`, `Une fraction unitaire a 1 en haut, comme ${f(1, 4)}. ${f(3, 4)} est ${f(1, 4)} additionné 3 fois.`) },
      { term: T('Equivalent fractions', 'Fractions équivalentes'), text: T(`Two fractions can name the same amount, like ${f(1, 2)} and ${f(2, 4)}. Multiply the top and the bottom by the same number.`, `Deux fractions peuvent nommer la même quantité, comme ${f(1, 2)} et ${f(2, 4)}. Multiplie le haut et le bas par le même nombre.`) },
    ],
    examples: [
      { title: T('Example 1: a fair share', 'Exemple 1 : un partage équitable'), steps: [
        { text: T('Share 12 stickers equally among 4 children.', 'Partage 12 autocollants également entre 4 enfants.') },
        { text: T('12 ÷ 4 = 3. Each child gets 3.', '12 ÷ 4 = 3. Chaque enfant en reçoit 3.') },
      ] },
      { title: T('Example 2: a fraction of a group', 'Exemple 2 : une fraction d\'un groupe'), steps: [
        { text: T('Find one third of 12. Share 12 into 3 equal groups.', 'Trouve le tiers de 12. Partage 12 en 3 groupes égaux.') },
        { text: T('12 ÷ 3 = 4. One third of 12 is 4.', '12 ÷ 3 = 4. Le tiers de 12 est 4.') },
      ] },
      { title: T('Example 3: equivalent fractions', 'Exemple 3 : fractions équivalentes'), steps: [
        { text: T(`Find the missing number: ${tex(`${frac(1, 2)} = ${frac('\\square', 8)}`)}`, `Trouve le nombre manquant : ${tex(`${frac(1, 2)} = ${frac('\\square', 8)}`)}`) },
        { text: T('The bottom went from 2 to 8, which is times 4. So the top is 1 × 4 = 4.', 'Le bas est passé de 2 à 8, soit fois 4. Donc le haut est 1 × 4 = 4.') },
      ] },
    ],
    tryIt: { skill: 'MS.G3.B1.6.a', tier: 1, seed: 3 },
  },
  {
    id: 'L.g3.patterns',
    skills: ['MS.G3.C1.1.a', 'MS.G3.C1.1.b', 'MS.G3.C1.2.a', 'MS.G3.C1.3.a', 'MS.G3.C1.3.b', 'MS.G3.C1.4.a'],
    title: T('Patterns and rules', 'Les suites et les règles'),
    intro: T('A pattern follows a rule. Find what repeats, or what changes each time, and you can keep it going.', 'Une suite suit une règle. Trouve ce qui se répète, ou ce qui change chaque fois, et tu peux la continuer.'),
    definitions: [
      { term: T('Repeating pattern', 'Suite répétitive'), text: T('A part that repeats again and again, like red, blue, red, blue, red, blue.', 'Une partie qui se répète encore et encore, comme rouge, bleu, rouge, bleu, rouge, bleu.') },
      { term: T('Pattern rule', 'Règle de la suite'), text: T('What happens from one number to the next, like "add 5" or "subtract 10".', 'Ce qui se passe d\'un nombre au suivant, comme « ajoute 5 » ou « soustrais 10 ».') },
    ],
    examples: [
      { title: T('Example 1: a far term', 'Exemple 1 : un terme éloigné'), steps: [
        { text: T('The pattern is red, blue, green, red, blue, green. What colour is the 8th term?', 'La suite est rouge, bleu, vert, rouge, bleu, vert. De quelle couleur est le 8e terme ?') },
        { text: T('The part that repeats has 3 colours. Terms 7, 8, 9 are red, blue, green, so the 8th is blue.', 'La partie qui se répète a 3 couleurs. Les termes 7, 8, 9 sont rouge, bleu, vert, donc le 8e est bleu.') },
      ] },
      { title: T('Example 2: find the rule', 'Exemple 2 : trouver la règle'), steps: [
        { text: T('Look at 15, 20, 25, 30. Each number is 5 more than the one before.', 'Regarde 15, 20, 25, 30. Chaque nombre a 5 de plus que le précédent.') },
        { text: T('The rule is "add 5". The next number is 30 + 5 = 35.', 'La règle est « ajoute 5 ». Le nombre suivant est 30 + 5 = 35.') },
      ] },
      { title: T('Example 3: colours to numbers', 'Exemple 3 : des couleurs aux nombres'), steps: [
        { text: T('Write red as 1 and blue as 2. The pattern red, blue, red, blue becomes 1, 2, 1, 2.', 'Écris rouge comme 1 et bleu comme 2. La suite rouge, bleu, rouge, bleu devient 1, 2, 1, 2.') },
        { text: T('Odd terms are 1 and even terms are 2, so the 7th term is 1.', 'Les termes impairs sont 1 et les termes pairs sont 2, donc le 7e terme est 1.') },
      ] },
    ],
    tryIt: { skill: 'MS.G3.C1.3.b', tier: 1, seed: 4 },
  },
  {
    id: 'L.g3.equations',
    skills: ['MS.G3.C2.1.a', 'MS.G3.C2.2.a', 'MS.G3.C2.3.a'],
    title: T('Letters, equal and balanced', 'Des lettres, de l\'égalité et de l\'équilibre'),
    intro: T('A letter can stand for a number. Both sides of an equal sign must have the same value.', 'Une lettre peut représenter un nombre. Les deux côtés d\'un signe égal doivent avoir la même valeur.'),
    definitions: [
      { term: T('Variable', 'Variable'), text: T('A letter that stands for a number, like n in n + 3 = 10.', 'Une lettre qui représente un nombre, comme n dans n + 3 = 10.') },
      { term: T('Equal expressions', 'Expressions égales'), text: T('Different expressions can have the same value. 3 + 4 and 5 + 2 are both 7.', 'Des expressions différentes peuvent avoir la même valeur. 3 + 4 et 5 + 2 font toutes les deux 7.') },
    ],
    examples: [
      { title: T('Example 1: find the letter', 'Exemple 1 : trouver la lettre'), steps: [
        { text: T('n + 8 = 20. What number is n?', 'n + 8 = 20. Quel nombre est n ?') },
        { text: T('Use the opposite operation: 20 − 8 = 12, so n is 12.', 'Utilise l\'opération inverse : 20 − 8 = 12, donc n vaut 12.') },
      ] },
      { title: T('Example 2: equal expressions', 'Exemple 2 : expressions égales'), steps: [
        { text: T('Is 3 × 4 equal to 2 × 6?', 'Est-ce que 3 × 4 est égal à 2 × 6 ?') },
        { text: T('3 × 4 = 12 and 2 × 6 = 12, so yes, they are equal.', '3 × 4 = 12 et 2 × 6 = 12, donc oui, elles sont égales.') },
      ] },
      { title: T('Example 3: keep it balanced', 'Exemple 3 : garder l\'équilibre'), steps: [
        { text: T('150 + □ = 100 + 200. Find the total of the right side: 100 + 200 = 300.', '150 + □ = 100 + 200. Trouve le total du côté droit : 100 + 200 = 300.') },
        { text: T('The left side must make 300 too: 300 − 150 = 150.', 'Le côté gauche doit aussi faire 300 : 300 − 150 = 150.') },
      ] },
    ],
    tryIt: { skill: 'MS.G3.C2.1.a', tier: 1, seed: 3 },
  },
  {
    id: 'L.g3.data',
    skills: ['MS.G3.D1.1.a', 'MS.G3.D1.1.b', 'MS.G3.D1.2.a', 'MS.G3.D1.3.a', 'MS.G3.D1.3.b', 'MS.G3.D1.4.a', 'MS.G3.D1.4.b', 'MS.G3.D1.5.a', 'MS.G3.D2.1.a', 'MS.G3.D2.2.a'],
    title: T('Data, graphs and chance', 'Les données, les graphiques et le hasard'),
    intro: T('Sort data, show it in tables and graphs, find the mode and the mean, and say how likely things are.', 'Trie des données, montre-les dans des tableaux et des graphiques, trouve le mode et la moyenne, et dis quelle est la probabilité des événements.'),
    definitions: [
      { term: T('Mode', 'Mode'), text: T('The value that shows up the most. A set can have more than one mode.', 'La valeur qui apparaît le plus souvent. Un ensemble peut avoir plus d\'un mode.') },
      { term: T('Mean', 'Moyenne'), text: T('The amount each one gets when everything is put together and shared equally.', 'La quantité que chacun reçoit quand on met tout ensemble et qu\'on partage également.') },
      { term: T('Key or scale', 'Légende ou échelle'), text: T('On a pictograph, one symbol can stand for many. On a bar graph, the gridlines can count by 2s, 5s or 10s.', 'Sur un pictogramme, un symbole peut en représenter plusieurs. Sur un diagramme à bandes, les lignes peuvent compter par 2, 5 ou 10.') },
    ],
    examples: [
      { title: T('Example 1: read a pictograph', 'Exemple 1 : lire un pictogramme'), steps: [
        { text: T('Each symbol stands for 5 books. A class has 6 symbols. How many books?', 'Chaque symbole représente 5 livres. Une classe a 6 symboles. Combien de livres ?') },
        { text: T('Skip count by 5, six times: 6 × 5 = 30 books.', 'Compte par bonds de 5, six fois : 6 × 5 = 30 livres.') },
      ] },
      { title: T('Example 2: the mean', 'Exemple 2 : la moyenne'), steps: [
        { text: T('Four friends have 3, 5, 7 and 5 stickers. Put them together: 3 + 5 + 7 + 5 = 20.', 'Quatre amis ont 3, 5, 7 et 5 autocollants. Mets-les ensemble : 3 + 5 + 7 + 5 = 20.') },
        { text: T('Share equally: 20 ÷ 4 = 5. The mean is 5. The mode is also 5, because it shows up twice.', 'Partage également : 20 ÷ 4 = 5. La moyenne est 5. Le mode est aussi 5, parce qu\'il apparaît deux fois.') },
      ] },
      { title: T('Example 3: how likely?', 'Exemple 3 : quelle probabilité ?'), steps: [
        { text: T('A bag has 8 red cubes and 2 blue cubes. How likely is a red cube?', 'Un sac contient 8 cubes rouges et 2 cubes bleus. Quelle est la probabilité d\'obtenir un cube rouge ?') },
        { text: T('Most of the cubes are red, so it is likely. If all were red it would be certain.', 'La plupart des cubes sont rouges : c\'est probable. Si tous étaient rouges, ce serait certain.') },
      ] },
    ],
    tryIt: { skill: 'MS.G3.D1.4.b', tier: 1, seed: 3 },
  },
  {
    id: 'L.g3.solids',
    skills: ['MS.G3.E1.1.a', 'MS.G3.E1.2.a', 'MS.G3.E1.3.a', 'MS.G3.E1.4.a', 'MS.G3.E1.4.b'],
    title: T('Solids, faces and turns', 'Les solides, les faces et les virages'),
    intro: T('Solids have faces, edges and vertices. You can also give directions with turns and distances.', 'Les solides ont des faces, des arêtes et des sommets. Tu peux aussi donner des directives avec des virages et des distances.'),
    definitions: [
      { term: T('Face, edge, vertex', 'Face, arête, sommet'), text: T('A face is a flat side. An edge is where two faces meet. A vertex is a corner.', 'Une face est un côté plat. Une arête est l\'endroit où deux faces se rencontrent. Un sommet est un coin.') },
      { term: T('Congruent', 'Isométrique'), text: T('The same size and the same shape.', 'De même taille et de même forme.') },
      { term: T('Quarter-turn and half-turn', 'Quart de tour et demi-tour'), text: T('A quarter-turn is a turn to the next direction. A half-turn is two quarter-turns, so you face the opposite way.', 'Un quart de tour te tourne vers la direction suivante. Un demi-tour, ce sont deux quarts de tour : tu fais face à l\'opposé.') },
    ],
    examples: [
      { title: T('Example 1: a cube', 'Exemple 1 : un cube'), steps: [
        { text: T('How many faces, edges and vertices does a cube have?', 'Combien de faces, d\'arêtes et de sommets un cube a-t-il ?') },
        { text: T('6 square faces, 12 edges and 8 vertices.', '6 faces carrées, 12 arêtes et 8 sommets.') },
      ] },
      { title: T('Example 2: turns', 'Exemple 2 : des virages'), steps: [
        { text: T('You face north and make a half-turn, then a quarter-turn clockwise.', 'Tu fais face au nord et tu fais un demi-tour, puis un quart de tour dans le sens horaire.') },
        { text: T('A half-turn faces south. A quarter-turn clockwise from south faces west.', 'Un demi-tour te tourne vers le sud. Un quart de tour dans le sens horaire depuis le sud te tourne vers l\'ouest.') },
      ] },
    ],
    tryIt: { skill: 'MS.G3.E1.1.a', tier: 1, seed: 3 },
  },
  {
    id: 'L.g3.measure',
    skills: ['MS.G3.E2.1.a', 'MS.G3.E2.2.a', 'MS.G3.E2.2.b', 'MS.G3.E2.3.a', 'MS.G3.E2.3.b', 'MS.G3.E2.4.a', 'MS.G3.E2.5.a', 'MS.G3.E2.6.a'],
    title: T('Measuring length, capacity, mass and time', 'Mesurer la longueur, la capacité, la masse et le temps'),
    intro: T('Pick a sensible unit, know how units relate, and remember that a bigger unit gives a smaller count.', 'Choisis une unité raisonnable, sache comment les unités sont reliées et rappelle-toi qu\'une plus grande unité donne un plus petit compte.'),
    definitions: [
      { term: T('Perimeter', 'Périmètre'), text: T('The distance all the way around a shape.', 'La distance tout autour d\'une forme.') },
      { term: T('Metric units', 'Unités métriques'), text: T('10 mm = 1 cm, 100 cm = 1 m, 1000 m = 1 km.', '10 mm = 1 cm, 100 cm = 1 m, 1000 m = 1 km.') },
    ],
    examples: [
      { title: T('Example 1: perimeter', 'Exemple 1 : le périmètre'), steps: [
        { text: T('A rectangle is 8 cm long and 3 cm wide. Add all four sides.', 'Un rectangle mesure 8 cm de longueur et 3 cm de largeur. Additionne les quatre côtés.') },
        { text: T('8 + 3 + 8 + 3 = 22 cm.', '8 + 3 + 8 + 3 = 22 cm.') },
      ] },
      { title: T('Example 2: change units', 'Exemple 2 : changer d\'unités'), steps: [
        { text: T('How many cm are in 4 m? One metre is 100 cm.', 'Combien y a-t-il de cm dans 4 m ? Un mètre fait 100 cm.') },
        { text: T('4 × 100 = 400 cm.', '4 × 100 = 400 cm.') },
      ] },
      { title: T('Example 3: time', 'Exemple 3 : le temps'), steps: [
        { text: T('A movie starts at 1:35 and ends at 2:30. Jump to 2:00 first: that is 25 minutes.', 'Un film commence à 1:35 et se termine à 2:30. Saute d\'abord à 2:00 : cela fait 25 minutes.') },
        { text: T('Then add 30 more minutes: 25 + 30 = 55 minutes.', 'Puis ajoute 30 minutes : 25 + 30 = 55 minutes.') },
      ] },
    ],
    tryIt: { skill: 'MS.G3.E2.2.a', tier: 1, seed: 3 },
  },
  {
    id: 'L.g3.area',
    skills: ['MS.G3.E2.7.a', 'MS.G3.E2.8.a', 'MS.G3.E2.9.a', 'MS.G3.E2.9.b'],
    title: T('Area', 'L\'aire'),
    intro: T('Area is how much surface a shape covers. Count square units with no gaps and no overlaps.', 'L\'aire est la quantité de surface qu\'une forme couvre. Compte des unités carrées sans espaces ni chevauchements.'),
    definitions: [
      { term: T('Area', 'Aire'), text: T('The number of square units that cover a surface.', 'Le nombre d\'unités carrées qui couvrent une surface.') },
      { term: T('cm² and m²', 'cm² et m²'), text: T('A square centimetre is about a fingernail. A square metre is about a big doormat.', 'Un centimètre carré a environ la taille d\'un ongle. Un mètre carré a environ la taille d\'un grand paillasson.') },
    ],
    examples: [
      { title: T('Example 1: rectangle', 'Exemple 1 : un rectangle'), steps: [
        { text: T('A rectangle is 6 cm by 4 cm. There are 4 rows of 6 squares.', 'Un rectangle mesure 6 cm sur 4 cm. Il y a 4 rangées de 6 carrés.') },
        { text: T('6 × 4 = 24 cm².', '6 × 4 = 24 cm².') },
      ] },
      { title: T('Example 2: rearranging', 'Exemple 2 : réarranger'), steps: [
        { text: T('Cut a shape of 12 tiles in two and slide the pieces together.', 'Coupe une forme de 12 tuiles en deux et assemble les morceaux autrement.') },
        { text: T('Nothing was added or lost, so the area is still 12 tiles.', 'Rien n\'a été ajouté ni perdu : l\'aire est toujours de 12 tuiles.') },
      ] },
    ],
    tryIt: { skill: 'MS.G3.E2.9.a', tier: 1, seed: 3 },
  },
  {
    id: 'L.g3.money',
    skills: ['MS.G3.F1.1.a', 'MS.G3.F1.1.b', 'MS.G3.F1.1.c', 'MS.G3.F1.1.d'],
    title: T('Change and money', 'La monnaie et l\'argent'),
    intro: T('Change is the money you get back when you pay with more than the cost. Subtract the cost from what you paid, or count up from the cost.', 'La monnaie est l\'argent qu\'on te rend quand tu paies plus que le coût. Soustrais le coût de ce que tu as payé, ou compte à partir du coût.'),
    definitions: [
      { term: T('Change', 'Monnaie'), text: T('What you get back: the amount you paid minus the cost.', 'Ce qu\'on te rend : le montant payé moins le coût.') },
      { term: T('Cent', 'Cent'), text: T('There are 100 cents in one dollar.', 'Il y a 100 cents dans un dollar.') },
    ],
    examples: [
      { title: T('Example 1: dollars', 'Exemple 1 : les dollars'), steps: [
        { text: T('A book costs 7 dollars. You pay with a 10 dollar bill.', 'Un livre coûte 7 dollars. Tu paies avec un billet de 10 dollars.') },
        { text: T('Count up from 7 to 10: that is 3 dollars of change.', 'Compte de 7 à 10 : cela fait 3 dollars de monnaie.') },
      ] },
      { title: T('Example 2: cents', 'Exemple 2 : les cents'), steps: [
        { text: T('A pencil costs 65 cents. You pay with 100 cents.', 'Un crayon coûte 65 cents. Tu paies avec 100 cents.') },
        { text: T('Count up from 65 to 100: 5 to get to 70, then 30 more. The change is 35 cents.', 'Compte de 65 à 100 : 5 pour aller à 70, puis 30 de plus. La monnaie est de 35 cents.') },
      ] },
      { title: T('Example 3: estimate', 'Exemple 3 : estimer'), steps: [
        { text: T('Round 38 cents to 40 cents and 21 cents to 20 cents. The cost is about 60 cents.', 'Arrondis 38 cents à 40 cents et 21 cents à 20 cents. Le coût est d\'environ 60 cents.') },
        { text: T('100 - 60 = 40, so the change is about 40 cents.', '100 - 60 = 40, donc la monnaie est d\'environ 40 cents.') },
      ] },
    ],
    tryIt: { skill: 'MS.G3.F1.1.a', tier: 1, seed: 3 },
  },
];
