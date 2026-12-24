/*
 * ALGEBRA I · MODULE 4 · TOPIC 1 — LESSONS 1 AND 2, ONE DAY:
 * PROPERTIES OF INTEGER EXPONENTS (A.11B).
 *
 * The district's Lesson 1 ("Properties of Powers with Integer Exponents",
 * three days in Bluebonnet) teaches the five properties; its Lesson 2
 * ("Analyzing Properties of Powers", two days) reviews the same five: its
 * objectives are "review" and "justify", with error analysis and a graphic
 * organizer of the same rules. They are one lesson here, and one 90-minute
 * class period: Lesson 2's justification and error analysis are Classwork 6
 * and 7, and its "Are they equal?" warm-up is Practice 7. The calendar's
 * second day is free.
 *
 * Gaps first. Bluebonnet starts at the Product Rule. The Warm-Up starts
 * earlier: what an exponent counts (and −3² against (−3)²), counting factors
 * to see why exponents add, and cancelling common factors in a fraction,
 * which is the Quotient Rule and the negative exponent before they have names.
 *
 * Seven Classwork questions, one per move, each opening its own example: the
 * Product of Powers, the Power rules, the Quotient of Powers, zero and negative
 * exponents, a sort that mixes every rule (with a reason for each group),
 * justifying each step of a simplification, and finding and fixing mistakes.
 */
import '../../lib/operatorLoadGuard.mjs';
import { auditedCcmrQuestion, choice, number, simplest, sortBoard } from '../lib/lessonKit.mjs';
import { VARIANT_POLICY, blue, clone, cut, example, exitItem, green, item, purple, slip, teks, tex, withOwnHint } from './shared.mjs';

const T = teks('A.11B');
const TJ = teks('A.11B', 'A.1G');
const FOLDER = 'Algebra I/Module 4/Topic 1/Lessons 1–2';
const POSITIVE = 'Write the answer with positive exponents.';

/* ------------------------------------------------------------ examples */

const EXAMPLES = [
  example({
    id: 'ex-product',
    skill: 'exponents.productOfPowers',
    problem: tex`Simplify $3y^2 \cdot 5y^7$.`,
    steps: [
      [tex`$${blue('3')}y^2 \cdot ${purple('5')}y^7$`, 'Two numbers, two powers of y.'],
      [tex`$(${blue('3')} \cdot ${purple('5')})\,(y^{${blue('2')}} \cdot y^{${purple('7')}})$`, 'Group numbers with numbers, y with y.'],
      [tex`$y^{${blue('2')}} \cdot y^{${purple('7')}} = ${blue(String.raw`y \cdot y`)} \cdot ${purple(String.raw`y \cdot y \cdot y \cdot y \cdot y \cdot y \cdot y`)}$`, '2 factors, then 7 more.'],
      [tex`$15\,y^{${blue('2')} + ${purple('7')}}$`, 'Multiply the numbers. Add the exponents.'],
      [tex`$${green('15y^9')}$`, 'Same base, multiplying: exponents add.'],
    ],
  }),
  example({
    id: 'ex-power',
    skill: 'exponents.powerRules',
    problem: tex`Simplify $(2k^5)^3$.`,
    steps: [
      [tex`$(2k^5)^{${purple('3')}}$`, 'The 3 applies to every factor inside.'],
      [tex`$(2k^5)(2k^5)(2k^5)$`, 'Three factors of 2k⁵.'],
      [tex`$(2 \cdot 2 \cdot 2)\,(k^{${blue('5')}} \cdot k^{${blue('5')}} \cdot k^{${blue('5')}})$`, 'Group the numbers and the powers.'],
      [tex`$2^{${purple('3')}} \cdot k^{${blue('5')} \cdot ${purple('3')}}$`, 'Power of a power: multiply exponents.'],
      [tex`$${green('8k^{15}')}$`, '2³ = 8 and 5 · 3 = 15.'],
    ],
  }),
  example({
    id: 'ex-quotient',
    skill: 'exponents.quotientOfPowers',
    problem: tex`Simplify $\dfrac{24m^9n^4}{6m^3n^4}$.`,
    steps: [
      [tex`$\dfrac{24}{6} \cdot \dfrac{m^{${blue('9')}}}{m^{${purple('3')}}} \cdot \dfrac{n^4}{n^4}$`, 'Split: numbers, m, n.'],
      [tex`$\dfrac{${cut(String.raw`m \cdot m \cdot m`)} \cdot m \cdot m \cdot m \cdot m \cdot m \cdot m}{${cut(String.raw`m \cdot m \cdot m`)}}$`, 'Three m on the bottom cancel three on top.'],
      [tex`$m^{${blue('9')} - ${purple('3')}} = ${green('m^6')}$`, 'Same base, dividing: subtract exponents.'],
      [tex`$\dfrac{${cut('n^4')}}{${cut('n^4')}}$`, 'Anything over itself is 1: n is gone.'],
      [tex`$${green('4m^6')}$`, '24 ÷ 6 = 4.'],
    ],
  }),
  example({
    id: 'ex-negative',
    skill: 'exponents.zeroAndNegative',
    problem: tex`Follow the pattern for powers of 3. Then write $w^{-3}$ with a positive exponent.`,
    steps: [
      [tex`$3^2 = 9 \qquad 3^1 = 3$`, 'Each step down divides by 3.'],
      [tex`$3^0 = \dfrac{3}{3} = ${green('1')}$`, 'One more step down: 3 ÷ 3.'],
      [tex`$3^{-1} = \dfrac{1}{3} \qquad 3^{-2} = \dfrac{1}{9}$`, 'Keep dividing by 3.'],
      [tex`$3^{${purple('-2')}} = \dfrac{1}{3^{${green('2')}}}$`, 'A negative exponent means one over the power.'],
      [tex`$w^{${purple('-3')}} = \dfrac{1}{w^{${green('3')}}}$`, 'Move it to the bottom; the exponent turns positive.'],
    ],
  }),
  example({
    id: 'ex-sort',
    skill: 'exponents.equivalentPowers',
    problem: tex`Which of these equal $y^4$? $\;y \cdot y^3,\;\; (y^2)^2,\;\; y^2 + y^2,\;\; \dfrac{y^8}{y^2}$`,
    steps: [
      [tex`$y^{${blue('1')}} \cdot y^{${purple('3')}} = ${green('y^4')}$`, 'y is y¹: 1 + 3 = 4. Equal.'],
      [tex`$(y^{${blue('2')}})^{${purple('2')}} = ${green('y^4')}$`, '2 · 2 = 4. Equal.'],
      [tex`$y^2 + y^2 = 2y^2$`, 'Adding is like terms, not a power rule. Not equal.'],
      [tex`$\dfrac{y^{${blue('8')}}}{y^{${purple('2')}}} = y^{6}$`, 'Subtract: 8 − 2 = 6. Not equal.'],
    ],
  }),
  example({
    id: 'ex-justify',
    skill: 'exponents.justifySteps',
    problem: tex`Name the property in each step: $\left(\dfrac{12m^7}{4m^3}\right)^2$.`,
    steps: [
      [tex`$\left(${green('3m^4')}\right)^2$`, 'Quotient of Powers: 12 ÷ 4, and 7 − 3.'],
      [tex`$3^{2}\,(m^{4})^{2}$`, 'Power of a Product: square each factor.'],
      [tex`$9m^{${blue('4')} \cdot ${purple('2')}}$`, 'Power of a Power: multiply exponents.'],
      [tex`$${green('9m^8')}$`, 'No zero or negative exponents left.'],
    ],
  }),
  example({
    id: 'ex-errors',
    skill: 'exponents.errorAnalysis',
    problem: tex`Dee wrote $(3p^4)^2 = 6p^8$. Find and fix the mistake.`,
    steps: [
      [tex`$(${blue('3')}p^4)^{${purple('2')}}$`, 'The 2 applies to the 3 and to p⁴.'],
      [tex`$${blue('3')}^{${purple('2')}} = 9, \;\text{not}\; ${cut('6')}$`, 'Dee multiplied 3 · 2 instead of squaring.'],
      [tex`$(p^4)^2 = p^8$`, 'Power of a Power: this part was right.'],
      [tex`$${green('9p^8')}$`, 'The fixed answer.'],
    ],
  }),
];

/* ------------------------------------------------------------ Warm-Up */

const warmup = (P) => [
  item({
    id: `${P}-wu-1`,
    alignment: teks('A.11B', 'A.1F'),
    dok: 1,
    band: 1,
    prompt: tex`What an exponent counts. Evaluate $ {{b}}^{ {{n}} } $. Then evaluate $(-{{c}})^2$ and $-{{c}}^2$.`,
    steps: ['Evaluate the first power.', 'Evaluate the power of the negative number.', 'Evaluate the negative of the power.'],
    responses: [
      number('power', '{{b}}^{{n}} =', '{{bn}}'),
      number('negativeBase', '(−{{c}})² =', '{{c2}}'),
      number('negativePower', '−{{c}}² =', '{{nc2}}'),
    ],
    hints: [
      'How many factors of {{b}} does {{b}}^{{n}} have? In −{{c}}², what does the exponent touch?',
      'The exponent counts equal factors. It touches only what is right before it: (−{{c}}) in the first, {{c}} in the second.',
    ],
    slips: [
      slip('power', '{{bxn}}', 'An exponent counts factors. {{b}}^{{n}} is {{n}} factors of {{b}} multiplied together, not {{b}} · {{n}}.'),
      slip('negativePower', '{{c2}}', 'With no parentheses, the exponent touches only {{c}}: −{{c}}² = −({{c}} · {{c}}).'),
    ],
    back: ['5 · 5 · 5 is written…', ['5³', '5 · 3'], '5³'],
    notes: [['Exponent', 'A power counts equal factors: 5³ = 5 · 5 · 5 = 125. The exponent touches only the base right before it.']],
    solution: {
      headline: 'An exponent counts equal factors.',
      reasoning: ['{{b}}^{{n}} is {{n}} factors of {{b}}: {{bn}}.', '(−{{c}})² = (−{{c}})(−{{c}}) = {{c2}}, but −{{c}}² = −({{c}} · {{c}}) = −{{c2}}.'],
      answerSummary: '{{bn}}; {{c2}}; −{{c2}}',
      commonError: 'Multiplying the base by the exponent: {{b}}^{{n}} is not {{b}} · {{n}}.',
    },
    generator: {
      parameters: { b: { type: 'int', min: 2, max: 4 }, n: { type: 'int', min: 3, max: 4 }, c: { type: 'int', min: 3, max: 9 } },
      derived: { bn: 'b^n', bxn: 'b*n', c2: 'c*c', nc2: '0 - c*c' },
      constraints: ['b^n != c*c'],
    },
  }),
  item({
    id: `${P}-wu-2`,
    alignment: T,
    dok: 1,
    band: 1,
    prompt: tex`Count the factors. Write $x^{ {{m}} } \cdot x^{ {{n}} }$ as one long product. How many factors of $x$ are there? Write the product as one power of $x$.`,
    steps: ['Write out each power as factors of x.', 'Count all the factors of x.', 'Write the product as one power.'],
    responses: [
      number('count', 'Factors of x', '{{s}}'),
      simplest('power', 'x^{{m}} · x^{{n}} =', 'x^{{s}}'),
    ],
    hints: [
      'How many factors of x are in x^{{m}}? How many more are in x^{{n}}?',
      'x^{{m}} is {{m}} factors of x and x^{{n}} is {{n}} more. Count them all.',
    ],
    slips: [slip('power', 'x^{{mn}}', 'Count again: {{m}} factors, then {{n}} more, make {{m}} + {{n}}, not {{m}} · {{n}}.')],
    back: ['x · x · x · x is written…', ['x⁴', '4x'], 'x⁴'],
    solution: {
      headline: 'Count every factor.',
      reasoning: ['x^{{m}} · x^{{n}} is {{m}} factors of x, then {{n}} more: {{s}} factors.', 'So x^{{m}} · x^{{n}} = x^{{s}}.'],
      answerSummary: '{{s}}; x^{{s}}',
      commonError: 'Multiplying the exponents: {{m}} · {{n}} counts too many factors.',
    },
    generator: {
      parameters: { m: { type: 'int', min: 2, max: 5 }, n: { type: 'int', min: 3, max: 6 } },
      derived: { s: 'm + n', mn: 'm*n' },
      constraints: ['m != n'],
    },
  }),
  item({
    id: `${P}-wu-3`,
    alignment: T,
    dok: 1,
    band: 2,
    prompt: tex`Cancel common factors. Simplify $\dfrac{ {{a}} \cdot {{a}} \cdot {{a}} \cdot {{a}} }{ {{a}} \cdot {{a}} }$ and $\dfrac{ {{a}} \cdot {{a}} }{ {{a}} \cdot {{a}} \cdot {{a}} \cdot {{a}} }$.`,
    steps: ['Cancel the common factors in the first fraction.', 'Cancel the common factors in the second fraction.'],
    responses: [
      number('more', 'First fraction =', '{{a2}}'),
      number('fewer', 'Second fraction =', '1/{{a2}}'),
    ],
    hints: [
      'How many factors of {{a}} cancel? Where are the ones that are left?',
      'A factor on the top cancels one on the bottom. In the second fraction, the leftover factors are on the bottom.',
    ],
    slips: [slip('fewer', '{{a2}}', 'Here the leftover factors are on the bottom: the answer is 1 over them.')],
    back: ['Simplified, 6/6 is…', ['1', '0'], '1'],
    solution: {
      headline: 'Cancel in pairs; see where the rest are.',
      reasoning: ['Two factors of {{a}} cancel. The first leaves {{a}} · {{a}} = {{a2}} on top.', 'The second leaves {{a}} · {{a}} on the bottom: 1/{{a2}}.'],
      answerSummary: '{{a2}}; 1/{{a2}}',
      commonError: 'Writing {{a2}} for the second fraction: its leftover factors are in the denominator.',
    },
    generator: {
      parameters: { a: { type: 'int', min: 2, max: 15 } },
      derived: { a2: 'a*a' },
    },
  }),
];

/* ----------------------------------------------------------- Classwork */

const classwork = (P) => [
  item({
    id: `${P}-cw-1`,
    alignment: T,
    skill: 'a1m4t1.exponents.productOfPowers',
    dok: 2,
    band: 2,
    prompt: tex`Product of Powers. Simplify (a) $x^4 \cdot x^6$, (b) $2a^8 \cdot 2a^6$ and (c) $-3c \cdot 5c^3 \cdot 2c^9$. Then decide (d): is $2^2 + 2^3 = 2^5$?`,
    steps: ['Simplify (a).', 'Simplify (b): multiply the numbers, add the exponents.', 'Simplify (c).', 'Decide whether (d) is true.'],
    responses: [
      simplest('a', '(a)', 'x^10'),
      simplest('b', '(b)', '4a^14'),
      simplest('c', '(c)', '-30c^13'),
      choice('d', '(d) Is 2² + 2³ = 2⁵?', [
        'No: 2² + 2³ = 12 and 2⁵ = 32. Exponents add only when powers multiply.',
        'Yes: the bases are the same, so adding the powers adds the exponents.',
        'Yes: 2 + 3 = 5, and a sum of powers of 2 is a power of 2 too.',
        'No: adding powers multiplies the exponents, so 2² + 2³ = 2⁶.',
      ], 'No: 2² + 2³ = 12 and 2⁵ = 32. Exponents add only when powers multiply.'),
    ],
    hints: [
      'Which parts multiply, and which parts add?',
      'Multiply the numbers in front. Keep the base and add its exponents. A letter with no exponent has exponent 1.',
      'In (c): −3 · 5 · 2 = −30, and 1 + 3 + 9 = 13.',
    ],
    slips: [
      slip('a', 'x^24', 'Multiplying powers adds the exponents: 4 + 6.'),
      slip('b', '4a^48', 'Multiply the numbers, but add the exponents: 8 + 6.'),
      slip('c', '-30c^12', 'c is c¹: count its exponent too.'),
    ],
    back: ['y² · y³ means…', ['y · y · y · y · y', 'y · y · y · y · y · y'], 'y · y · y · y · y'],
    notes: [
      ['Product of Powers', 'Same base, multiplying: keep the base, add the exponents. aᵐ · aⁿ = aᵐ⁺ⁿ'],
      ['Numbers in front', 'Coefficients multiply: 3y² · 5y⁷ = 15y⁹. Adding powers is not a power rule: 2² + 2³ ≠ 2⁵.'],
    ],
    example: 'ex-product',
    solution: {
      headline: 'Multiply the numbers; add the exponents.',
      reasoning: ['(a) 4 + 6 = 10: x¹⁰. (b) 2 · 2 = 4 and 8 + 6 = 14: 4a¹⁴.', '(c) −3 · 5 · 2 = −30 and 1 + 3 + 9 = 13: −30c¹³.', '(d) 2² + 2³ = 4 + 8 = 12, but 2⁵ = 32: not equal.'],
      answerSummary: 'x¹⁰; 4a¹⁴; −30c¹³; no',
      commonError: 'Adding only the exponents you can see: a letter with no exponent has exponent 1, and it counts too.',
    },
  }),
  item({
    id: `${P}-cw-2`,
    alignment: T,
    skill: 'a1m4t1.exponents.powerRules',
    dok: 2,
    band: 3,
    prompt: tex`Power of a Power and Power of a Product. Simplify (a) $(y^3)^4$, (b) $(3d^2)^3$ and (c) $(-2m^4n)^3$. Then (d): Cy wrote $(g^2h^4)^3 = g^6h^7$. What went wrong?`,
    steps: ['Simplify (a): multiply the exponents.', 'Simplify (b): raise every factor.', 'Simplify (c): watch the sign.', 'Find Cy’s mistake.'],
    responses: [
      simplest('a', '(a)', 'y^12'),
      simplest('b', '(b)', '27d^6'),
      simplest('c', '(c)', '-8m^12n^3'),
      choice('d', '(d) Cy’s mistake', [
        'He added 4 + 3 for h. A power of a power multiplies: h¹².',
        'He multiplied 2 · 3 for g. A power of a power adds: g⁵.',
        'Nothing: g⁶h⁷ is right, since only g’s exponent is cubed.',
        'He forgot a number in front. Cubing puts a 3 in front: 3g⁶.',
      ], 'He added 4 + 3 for h. A power of a power multiplies: h¹².'),
    ],
    hints: [
      'What does the outside exponent do to each factor inside the parentheses?',
      'Raise every factor, numbers too, and multiply each exponent by the outside one.',
      'In (c): (−2)³ = −8, (m⁴)³ = m¹², n³.',
    ],
    slips: [
      slip('a', 'y^7', 'A power of a power multiplies: (y³)⁴ is four factors of y³.'),
      slip('b', '3d^6', 'The outside 3 applies to every factor inside, the number 3 too: 3³ = 27.'),
      slip('b', '9d^6', '3³ = 3 · 3 · 3 = 27.'),
      slip('c', '8m^12n^3', 'An odd power of a negative number is negative: (−2)³ = −8.'),
      slip('c', '-8m^12n', 'n is n¹: cubing it gives n³.'),
    ],
    back: ['(y³)² means…', ['y³ · y³', 'y³ · 2'], 'y³ · y³'],
    notes: [
      ['Power of a Power', 'Multiply the exponents: (aᵐ)ⁿ = aᵐⁿ.'],
      ['Power of a Product', 'Raise every factor: (ab)ⁿ = aⁿbⁿ. (2k⁵)³ = 8k¹⁵.'],
    ],
    example: 'ex-power',
    solution: {
      headline: 'Every factor inside; multiply exponents.',
      reasoning: ['(a) 3 · 4 = 12: y¹². (b) 3³ = 27 and 2 · 3 = 6: 27d⁶.', '(c) (−2)³ = −8, 4 · 3 = 12, n³: −8m¹²n³.', '(d) (h⁴)³ = h¹², not h⁷: Cy added.'],
      answerSummary: 'y¹²; 27d⁶; −8m¹²n³; he added the exponents for h',
      commonError: 'Raising only the variable: the outside exponent applies to the number in front too.',
    },
  }),
  item({
    id: `${P}-cw-3`,
    alignment: T,
    skill: 'a1m4t1.exponents.quotientOfPowers',
    dok: 2,
    band: 2,
    prompt: tex`Quotient of Powers. Simplify (a) $\dfrac{9^5}{9^2}$ as a power of 9, (b) $\dfrac{x^8}{x^6}$, (c) $\dfrac{30h^8}{15h^2}$ and (d) $\dfrac{35i^7j^3}{7i^2j^3}$.`,
    steps: ['Simplify (a).', 'Simplify (b).', 'Simplify (c): divide the numbers, subtract the exponents.', 'Simplify (d): see what happens to j.'],
    responses: [
      // A choice (Q30d; the owner, 2026-12-19): typed as an expression, the
      // box took 729, 9^5/9^2 and 3^6 as right, since no form rule says "a
      // power of 9". A number box for the exponent would be 3, which the
      // back-up step below offers.
      choice('a', '(a) as a power of 9', ['9^3', '9^7', '9^10', '1^3'], '9^3'),
      simplest('b', '(b)', 'x^2'),
      simplest('c', '(c)', '2h^6'),
      simplest('d', '(d)', '5i^5'),
    ],
    hints: [
      'How many factors on the bottom cancel factors on the top?',
      'Same base, dividing: subtract the bottom exponent from the top one. Numbers in front divide.',
      'In (d), j³ ÷ j³ = 1: the j cancels completely.',
    ],
    slips: [
      slip('c', '15h^6', 'Divide the numbers: 30 ÷ 15, not 30 − 15.'),
      slip('c', '2h^4', 'Subtract the exponents: 8 − 2 = 6.'),
      slip('d', '5i^5j', 'j³ ÷ j³ = 1: the j cancels completely.'),
      slip('b', 'x^14', 'Dividing powers subtracts the exponents: 8 − 6.'),
    ],
    back: ['x⁵ ÷ x² leaves how many factors of x?', ['3', '7'], '3'],
    notes: [['Quotient of Powers', 'Same base, dividing: keep the base, subtract the exponents. aᵐ / aⁿ = aᵐ⁻ⁿ. Anything over itself is 1.']],
    example: 'ex-quotient',
    solution: {
      headline: 'Cancel common factors: subtract exponents.',
      reasoning: ['(a) 5 − 2 = 3: 9³. (b) 8 − 6 = 2: x².', '(c) 30 ÷ 15 = 2 and 8 − 2 = 6: 2h⁶.', '(d) 35 ÷ 7 = 5, 7 − 2 = 5, and j³/j³ = 1: 5i⁵.'],
      answerSummary: '9³; x²; 2h⁶; 5i⁵',
      commonError: 'Subtracting the numbers in front: numbers in front divide; only the exponents subtract.',
    },
  }),
  item({
    id: `${P}-cw-4`,
    alignment: T,
    skill: 'a1m4t1.exponents.zeroAndNegative',
    dok: 2,
    band: 3,
    prompt: tex`Zero and Negative Exponents. Each step down divides by 2: $2^3 = 8,\; 2^2 = 4,\; 2^1 = 2$. Keep going to find (a) $2^{-3}$. Then simplify (b) $7a^0$, and write (c) $p^{-5}$ and (d) $\dfrac{1}{x^{-4}}$ with positive exponents.`,
    steps: ['Continue the pattern to find (a).', 'Simplify (b): what does the exponent touch?', 'Rewrite (c) with a positive exponent.', 'Rewrite (d) with a positive exponent.'],
    responses: [
      number('a', '(a) 2⁻³ =', '1/8'),
      simplest('b', '(b) 7a⁰ =', '7'),
      simplest('c', '(c) p⁻⁵ =', '1/p^5'),
      simplest('d', '(d) 1/x⁻⁴ =', 'x^4'),
    ],
    hints: [
      'What is 2 ÷ 2? What do you get if you keep dividing by 2?',
      'Any nonzero base to the 0 is 1. A negative exponent means one over the power, so it moves across the fraction bar.',
      'In (b), the exponent 0 touches only a, not the number in front.',
    ],
    slips: [
      slip('a', '-8', 'A negative exponent is not a negative number: 2⁻³ = 1/2³.'),
      slip('b', '1', 'The exponent 0 touches only a: 7a⁰ = 7 · 1.'),
      slip('b', '0', 'a⁰ = 1, not 0, so 7a⁰ = 7 · 1.'),
      slip('c', '-p^5', 'A negative exponent is not a negative number: p⁻⁵ = 1/p⁵.'),
      slip('d', '1/x^4', 'x⁻⁴ on the bottom moves to the top, and its exponent turns positive.'),
    ],
    back: ['Following the pattern, 2 ÷ 2 =', ['1', '0'], '1'],
    notes: [
      ['Zero Exponent', 'a⁰ = 1 for any a ≠ 0: one step below a¹ divides a by itself.'],
      ['Negative Exponent', 'a⁻ⁿ = 1/aⁿ and 1/a⁻ⁿ = aⁿ: move it across the fraction bar and the exponent turns positive.'],
    ],
    example: 'ex-negative',
    solution: {
      headline: 'Keep dividing: zero gives 1, negative gives one over.',
      reasoning: ['(a) 2⁰ = 1, 2⁻¹ = 1/2, 2⁻² = 1/4, 2⁻³ = 1/8.', '(b) 7a⁰ = 7 · 1 = 7. (c) p⁻⁵ = 1/p⁵.', '(d) 1/x⁻⁴ = x⁴: the power moves to the top.'],
      answerSummary: '1/8; 7; 1/p⁵; x⁴',
      commonError: 'Reading a negative exponent as a negative number: it means one over the power.',
    },
  }),
  item({
    id: `${P}-cw-5`,
    alignment: TJ,
    skill: 'a1m4t1.exponents.equivalentPowers',
    actions: ['sortIntoCategories'],
    requireRationale: true,
    dok: 2,
    band: 3,
    prompt: 'Which equal x⁶? Sort each expression, x ≠ 0. Give a reason for each group.',
    steps: ['Simplify each card with the rules.', 'Sort it: equal to x⁶, or not.', 'Give a reason for each group.'],
    ...sortBoard([
      { id: 'equal', label: 'Equal to x⁶', cards: [['p1', '(x²)³'], ['p2', 'x⁸ · x⁻²'], ['p3', 'x¹² / x⁶'], ['p4', 'x⁶ · x⁰'], ['p5', '1 / x⁻⁶'], ['p6', '(x⁻³)⁻²']] },
      { id: 'notEqual', label: 'Not equal to x⁶', cards: [['n1', 'x² · x³'], ['n2', 'x³ + x³'], ['n3', 'x¹² / x²'], ['n4', '(x⁻²)³']] },
    ], ['n2', 'p1', 'p5', 'n3', 'p2', 'n1', 'p6', 'p4', 'n4', 'p3']),
    hints: [
      'For each card: is it multiplying, dividing, raising a power, or adding?',
      'Multiply: add exponents. Divide: subtract. Power of a power: multiply. A plus sign is no power rule at all.',
      'x³ + x³ = 2x³, and (x⁻²)³ = x⁻⁶.',
    ],
    back: ['x¹² / x² equals…', ['x¹⁰', 'x⁶'], 'x¹⁰'],
    example: 'ex-sort',
    solution: {
      headline: 'Simplify each card first.',
      reasoning: ['(x²)³, x⁸ · x⁻², x¹²/x⁶, x⁶ · x⁰, 1/x⁻⁶ and (x⁻³)⁻² each simplify to x⁶.', 'x² · x³ = x⁵, x³ + x³ = 2x³, x¹²/x² = x¹⁰ and (x⁻²)³ = x⁻⁶: not x⁶.'],
      commonError: 'Dividing exponents: x¹² / x² is x¹⁰, not x⁶.',
    },
  }),
  item({
    id: `${P}-cw-6`,
    alignment: TJ,
    skill: 'a1m4t1.exponents.justifySteps',
    dok: 3,
    band: 3,
    prompt: tex`Justify each step. Ana simplified $\left(\dfrac{6a^5b^{-2}}{3a^2}\right)^2$. Step 1: $\left(2a^3b^{-2}\right)^2$. Step 2: $4a^6b^{-4}$. Name the property she used in each step, then finish with positive exponents.`,
    steps: ['Name the property in Step 1.', 'Name the property in Step 2.', 'Write the final answer with positive exponents.'],
    responses: [
      choice('step1', 'Step 1 uses', ['Quotient of Powers', 'Product of Powers', 'Power of a Power', 'Zero Exponent'], 'Quotient of Powers'),
      choice('step2', 'Step 2 uses', ['Power of a Product', 'Quotient of Powers', 'Product of Powers', 'Zero Exponent'], 'Power of a Product'),
      simplest('final', 'Final answer', '4a^6/b^4'),
    ],
    hints: [
      'In Step 1, what happened to 6/3 and to a⁵/a²?',
      'Step 1 divides; Step 2 squares every factor. What is left that is not allowed in simplest form?',
      'b⁻⁴ = 1/b⁴: move it to the bottom.',
    ],
    slips: [slip('final', '4a^6b^4', 'b⁻⁴ is not b⁴: a negative exponent moves the power to the bottom.')],
    back: ['Which property says (y²)³ = y⁶?', ['Power of a Power', 'Product of Powers'], 'Power of a Power'],
    notes: [['Simplest form', 'No base repeated, no powers of powers, and no zero or negative exponents.']],
    example: 'ex-justify',
    solution: {
      headline: 'One property per step.',
      reasoning: ['Step 1: 6 ÷ 3 = 2 and a⁵/a² = a³ (Quotient of Powers).', 'Step 2: square every factor, 2² = 4, (a³)² = a⁶, (b⁻²)² = b⁻⁴ (Power of a Product).', 'Step 3: b⁻⁴ = 1/b⁴, so the answer is 4a⁶/b⁴ (Negative Exponent).'],
      answerSummary: 'Quotient of Powers; Power of a Product; 4a⁶/b⁴',
      commonError: 'Stopping at 4a⁶b⁻⁴: simplest form has no negative exponents.',
    },
  }),
  item({
    id: `${P}-cw-7`,
    alignment: TJ,
    skill: 'a1m4t1.exponents.errorAnalysis',
    dok: 3,
    band: 3,
    prompt: tex`Find and fix. Each student made one mistake. Ana: $(a^5b^7)(a^2b) = a^7b^7$. Ben: $\dfrac{16x^5}{4x} = 12x^4$. Cy: $(-2y^3)^3 = 8y^9$. Write each correct answer, then name Ben’s mistake.`,
    steps: ['Simplify Ana’s expression correctly.', 'Simplify Ben’s expression correctly.', 'Simplify Cy’s expression correctly.', 'Name Ben’s mistake.'],
    responses: [
      simplest('ana', 'Ana’s, corrected', 'a^7b^8'),
      simplest('ben', 'Ben’s, corrected', '4x^4'),
      simplest('cy', 'Cy’s, corrected', '-8y^9'),
      choice('benWhy', 'Ben’s mistake', [
        'He subtracted the numbers in front; they divide.',
        'He subtracted the exponents; dividing powers adds them.',
        'He forgot that x is x¹, so its exponent stays 5.',
        'He subtracted the numbers; they should multiply.',
      ], 'He subtracted the numbers in front; they divide.'),
    ],
    hints: [
      'For each student, which rule did they use, and which part did they get wrong?',
      'Ana: what is the exponent of b in a²b? Ben: what happens to 16 and 4? Cy: what is (−2)³?',
    ],
    slips: [
      slip('ana', 'a^7b^7', 'b is b¹: 7 + 1 = 8.'),
      slip('ben', '12x^4', 'The numbers in front divide: 16 ÷ 4.'),
      slip('cy', '8y^9', 'An odd power of a negative number is negative: (−2)³ = −8.'),
    ],
    back: ['In a²b, the exponent of b is…', ['1', '0'], '1'],
    example: 'ex-errors',
    solution: {
      headline: 'Find the rule each one broke.',
      reasoning: ['Ana: b is b¹, so b⁷ · b = b⁸: a⁷b⁸.', 'Ben: 16 ÷ 4 = 4, not 16 − 4: 4x⁴.', 'Cy: (−2)³ = −8: −8y⁹.'],
      answerSummary: 'a⁷b⁸; 4x⁴; −8y⁹; he subtracted the numbers in front',
      commonError: 'Dropping the sign of a cubed negative number: an odd power of a negative number is negative.',
    },
  }),
];

/* ------------------------------------------------------------ Practice */

const practiceRegular = (P) => [
  item({
    id: `${P}-pr-1`,
    alignment: T,
    dok: 1,
    band: 2,
    prompt: tex`Simplify $ {{a}}x^{ {{m}} } \cdot {{b}}x^{ {{n}} } $.`,
    steps: ['Multiply the numbers in front.', 'Add the exponents of x.'],
    responses: [simplest('simplified', 'Simplified', '{{ab}}x^{{s}}')],
    hints: ['Which parts multiply, and which parts add?', 'Multiply {{a}} · {{b}}; add {{m}} + {{n}}.'],
    slips: [
      slip('simplified', '{{ab}}x^{{mn}}', 'Multiplying powers adds the exponents.'),
      slip('simplified', '{{apb}}x^{{s}}', 'The numbers in front multiply: {{a}} · {{b}}.'),
    ],
    back: ['x² · x⁴ equals…', ['x⁶', 'x⁸'], 'x⁶'],
    example: 'ex-product',
    solution: {
      headline: 'Multiply the numbers; add the exponents.',
      reasoning: ['{{a}} · {{b}} = {{ab}}.', '{{m}} + {{n}} = {{s}}, so the product is {{ab}}x^{{s}}.'],
      answerSummary: '{{ab}}x^{{s}}',
      commonError: 'Multiplying the exponents: {{m}} · {{n}} instead of {{m}} + {{n}}.',
    },
    generator: {
      parameters: { a: { type: 'int', min: 2, max: 7 }, b: { type: 'int', min: 2, max: 7 }, m: { type: 'int', min: 2, max: 8 }, n: { type: 'int', min: 3, max: 8 } },
      derived: { ab: 'a*b', apb: 'a + b', s: 'm + n', mn: 'm*n' },
      constraints: ['a != b', 'm != n'],
    },
  }),
  item({
    id: `${P}-pr-2`,
    alignment: T,
    dok: 1,
    band: 2,
    prompt: tex`Simplify $({{a}}y^{ {{m}} })^{ {{k}} }$.`,
    steps: ['Raise the number in front to the power.', 'Multiply the exponents of y.'],
    responses: [simplest('simplified', 'Simplified', '{{ak}}y^{{mk}}')],
    hints: ['What does the outside exponent do to each factor inside?', 'Raise {{a}} to the {{k}}; multiply {{m}} · {{k}}.'],
    slips: [
      slip('simplified', '{{a}}y^{{mk}}', 'The outside exponent applies to the number in front too.'),
      slip('simplified', '{{ak}}y^{{mpk}}', 'A power of a power multiplies the exponents.'),
    ],
    back: ['(y²)³ equals…', ['y⁶', 'y⁵'], 'y⁶'],
    example: 'ex-power',
    solution: {
      headline: 'Raise every factor; multiply exponents.',
      reasoning: ['{{a}}^{{k}} = {{ak}}.', '{{m}} · {{k}} = {{mk}}, so the answer is {{ak}}y^{{mk}}.'],
      answerSummary: '{{ak}}y^{{mk}}',
      commonError: 'Leaving {{a}} unraised: the exponent applies to every factor inside.',
    },
    generator: {
      parameters: { a: { type: 'int', min: 2, max: 5 }, m: { type: 'int', min: 2, max: 6 }, k: { type: 'int', min: 2, max: 3 } },
      derived: { ak: 'a^k', mk: 'm*k', mpk: 'm + k' },
      constraints: ['m != k'],
    },
  }),
  item({
    id: `${P}-pr-3`,
    alignment: T,
    dok: 2,
    band: 2,
    prompt: tex`Simplify $\dfrac{ {{p}}a^{ {{m}} }b^{ {{n}} } }{ {{q}}a^{ {{k}} }b^{ {{n}} } }$.`,
    steps: ['Divide the numbers in front.', 'Subtract the exponents of a.', 'Decide what happens to b.'],
    responses: [simplest('simplified', 'Simplified', '{{c}}a^{{d}}')],
    hints: ['What do the numbers, the a’s and the b’s each simplify to?', 'Divide {{p}} ÷ {{q}}; subtract {{m}} − {{k}}; b^{{n}} ÷ b^{{n}} = 1.'],
    slips: [slip('simplified', '{{c}}a^{{d}}b', 'b^{{n}} ÷ b^{{n}} = 1: b cancels completely.')],
    back: ['b⁴ ÷ b⁴ equals…', ['1', 'b'], '1'],
    example: 'ex-quotient',
    solution: {
      headline: 'Divide the numbers; subtract the exponents.',
      reasoning: ['{{p}} ÷ {{q}} = {{c}} and {{m}} − {{k}} = {{d}}.', 'b^{{n}} ÷ b^{{n}} = 1, so the answer is {{c}}a^{{d}}.'],
      answerSummary: '{{c}}a^{{d}}',
      commonError: 'Leaving a b in the answer: b^{{n}} over b^{{n}} is 1.',
    },
    generator: {
      parameters: { q: { type: 'int', min: 2, max: 6 }, c: { type: 'int', min: 2, max: 6 }, k: { type: 'int', min: 2, max: 4 }, d: { type: 'int', min: 2, max: 6 }, n: { type: 'int', min: 2, max: 7 } },
      derived: { p: 'q*c', m: 'k + d' },
    },
  }),
  item({
    id: `${P}-pr-4`,
    alignment: T,
    dok: 2,
    band: 2,
    prompt: tex`Simplify $x^{ {{m}} } \cdot x^{ -{{n}} }$. Then evaluate $ {{b}}^{-2} $. ${POSITIVE}`,
    steps: ['Add the exponents of x.', 'Write the result with a positive exponent.', 'Evaluate the negative power.'],
    responses: [
      simplest('product', 'x^{{m}} · x^(−{{n}}) =', '1/x^{{d}}'),
      number('power', '{{b}}^(−2) =', '1/{{b2}}'),
    ],
    hints: ['What is {{m}} + (−{{n}})?', 'A negative exponent means one over the power: the power moves to the denominator.'],
    slips: [
      slip('product', 'x^{{d}}', 'The sum {{m}} + (−{{n}}) is negative, so the power goes to the bottom.'),
      slip('power', '-{{b2}}', 'A negative exponent is not a negative number: it means one over the power.'),
    ],
    back: ['x⁻² equals…', ['1/x²', '−x²'], '1/x²'],
    example: 'ex-negative',
    solution: {
      headline: 'Add the exponents, then rewrite the negative one.',
      reasoning: ['{{m}} + (−{{n}}) = −{{d}}, and x^(−{{d}}) = 1/x^{{d}}.', '{{b}}^(−2) = 1/{{b}}² = 1/{{b2}}.'],
      answerSummary: '1/x^{{d}}; 1/{{b2}}',
      commonError: 'Writing −{{b2}}: a negative exponent is not a negative number.',
    },
    generator: {
      parameters: { m: { type: 'int', min: 2, max: 5 }, d: { type: 'int', min: 2, max: 5 }, b: { type: 'int', min: 3, max: 9 } },
      derived: { n: 'm + d', b2: 'b*b' },
    },
  }),
  item({
    id: `${P}-pr-5`,
    alignment: TJ,
    dok: 2,
    band: 3,
    prompt: tex`Find each missing exponent. (a) $x^{ {{m}} } \cdot x^{\square} = x^{ {{t}} }$ (b) $\left(y^{\square}\right)^{ {{k}} } = y^{ {{kq}} }$`,
    steps: ['For (a), decide what adds to the given exponent.', 'For (b), decide what multiplies to the given exponent.'],
    responses: [
      number('a', '(a) missing exponent', '{{u}}'),
      number('b', '(b) missing exponent', '{{q}}'),
    ],
    hints: ['Which rule is each one: multiplying powers, or a power of a power?', '(a): {{m}} + ? = {{t}}. (b): ? · {{k}} = {{kq}}.'],
    slips: [slip('a', '{{wrong}}', 'Multiplying powers adds exponents: {{m}} + ? = {{t}}.')],
    back: ['x² · x⁵ = x⁷ because…', ['2 + 5 = 7', '2 · 5 = 7'], '2 + 5 = 7'],
    example: 'ex-power',
    solution: {
      headline: 'Undo the rule.',
      reasoning: ['(a) {{m}} + {{u}} = {{t}}.', '(b) {{q}} · {{k}} = {{kq}}.'],
      answerSummary: '{{u}}; {{q}}',
      commonError: 'Using the wrong rule: a product adds exponents, a power of a power multiplies them.',
    },
    generator: {
      parameters: { m: { type: 'int', min: 2, max: 7 }, u: { type: 'int', min: 2, max: 9 }, q: { type: 'int', min: 2, max: 6 }, k: { type: 'int', min: 2, max: 5 } },
      derived: { t: 'm + u', kq: 'k*q', wrong: 't - m + 1' },
      constraints: ['u != q', 't % m != 0 || t / m != u'],
    },
  }),
  item({
    id: `${P}-pr-6`,
    alignment: teks('A.11B', 'A.1A'),
    taskType: 'application',
    dok: 2,
    band: 2,
    prompt: tex`Application. A rectangle is $ {{a}}x^{ {{m}} } $ units long and $ {{b}}x^{ {{n}} } $ units wide. Write its area. A cube has edges $ {{c}}y^{ {{k}} } $ units long. Write its volume.`,
    steps: ['Multiply length by width.', 'Cube the edge length.'],
    responses: [
      simplest('area', 'Area (square units)', '{{ab}}x^{{s}}'),
      simplest('volume', 'Volume (cubic units)', '{{c3}}y^{{k3}}'),
    ],
    hints: ['Area is length times width. Volume of a cube is the edge cubed.', 'Product of Powers for the area; Power of a Product for the volume.'],
    slips: [slip('volume', '{{c}}y^{{k3}}', 'Cube every factor of the edge, the number too.')],
    back: ['The volume of a cube with edge e is…', ['e³', '3e'], 'e³'],
    example: 'ex-power',
    solution: {
      headline: 'Area multiplies; volume cubes.',
      reasoning: ['Area: {{a}}x^{{m}} · {{b}}x^{{n}} = {{ab}}x^{{s}}.', 'Volume: ({{c}}y^{{k}})³ = {{c3}}y^{{k3}}.'],
      answerSummary: '{{ab}}x^{{s}}; {{c3}}y^{{k3}}',
      commonError: 'Cubing only the variable: ({{c}}y^{{k}})³ has {{c}}³ = {{c3}} in front.',
    },
    generator: {
      parameters: { a: { type: 'int', min: 2, max: 6 }, b: { type: 'int', min: 2, max: 6 }, m: { type: 'int', min: 2, max: 5 }, n: { type: 'int', min: 2, max: 4 }, c: { type: 'int', min: 2, max: 4 }, k: { type: 'int', min: 2, max: 4 } },
      derived: { ab: 'a*b', s: 'm + n', c3: 'c^3', k3: '3*k' },
      constraints: ['a != b', 'm != n'],
    },
  }),
  item({
    id: `${P}-pr-7`,
    alignment: TJ,
    dok: 2,
    band: 2,
    prompt: tex`Are they equal? Complete the table of powers of {{b}}: each row down divides by {{b}}. Then write $ {{b}}^{ -{{n}} } $ as a fraction, and decide which expression equals $ {{b}}^{ {{n}} } $.`,
    table: {
      columns: [{ key: 'x', label: 'x' }, { key: 'power', label: '{{b}}ˣ' }],
      rows: [{ x: '2', power: '{{b2}}' }, { x: '1', power: '{{b}}' }, { x: '0', power: '?' }, { x: '−1', power: '?' }],
    },
    steps: ['Keep dividing by the base to fill the table.', 'Write the power with the negative exponent as a fraction.', 'Decide which expression is equal.'],
    responses: [
      number('zero', '{{b}}⁰ =', '1'),
      number('minusOne', '{{b}}⁻¹ =', '1/{{b}}'),
      simplest('fraction', '{{b}}^(−{{n}}) as a fraction', '1/{{bn}}', { answerForm: 'fraction' }),
      choice('equal', 'Which equals {{b}}^{{n}}?', ['1/{{b}}^(−{{n}})', '{{b}}^(−{{n}})', '−{{b}}^{{n}}', '1/{{b}}^{{n}}'], '1/{{b}}^(−{{n}})'),
    ],
    hints: ['What is {{b}} ÷ {{b}}? Keep dividing by {{b}}.', 'A negative exponent means one over the power; one over a negative power is the positive power.'],
    slips: [
      slip('zero', '0', '{{b}} ÷ {{b}} = 1, not 0.'),
      slip('minusOne', '-{{b}}', 'A negative exponent is not a negative number: {{b}}⁻¹ = 1/{{b}}.'),
    ],
    back: ['A negative exponent means…', ['one over the power', 'a negative number'], 'one over the power'],
    // No example: ex-negative shows 3⁰ = 1, and 1 is this item's first answer.
    solution: {
      headline: 'Keep dividing by the base.',
      reasoning: ['{{b}}⁰ = {{b}} ÷ {{b}} = 1 and {{b}}⁻¹ = 1/{{b}}.', '{{b}}^(−{{n}}) = 1/{{b}}^{{n}} = 1/{{bn}}, and 1/{{b}}^(−{{n}}) = {{b}}^{{n}}: the power crosses the fraction bar and turns positive.'],
      answerSummary: '1; 1/{{b}}; 1/{{bn}}; 1/{{b}}^(−{{n}})',
      commonError: 'Reading {{b}}^(−{{n}}) as −{{bn}}.',
    },
    generator: {
      parameters: { b: { type: 'int', min: 2, max: 12 }, n: { type: 'int', min: 2, max: 4 } },
      derived: { b2: 'b*b', bn: 'b^n' },
    },
  }),
  item({
    id: `${P}-pr-8`,
    alignment: TJ,
    dok: 3,
    band: 3,
    prompt: tex`Use more than one property. Simplify $\dfrac{(2x^3)^2 \cdot x^{-1}}{8x^4}$. ${POSITIVE}`,
    steps: ['Simplify the power of a product.', 'Multiply the powers in the numerator.', 'Divide by the denominator.'],
    responses: [simplest('simplified', 'Simplified', 'x/2', { acceptedAnswers: ['0.5x'] })],
    hints: ['Which part do you simplify first?', '(2x³)² = 4x⁶, then 4x⁶ · x⁻¹ = 4x⁵.', '4x⁵ / 8x⁴: divide the numbers and subtract the exponents.'],
    slips: [slip('simplified', '2x', '4 ÷ 8 is one half, not 2.')],
    back: ['(2x³)² equals…', ['4x⁶', '2x⁶'], '4x⁶'],
    example: 'ex-justify',
    solution: {
      headline: 'One property at a time.',
      reasoning: ['(2x³)² = 4x⁶ and 4x⁶ · x⁻¹ = 4x⁵.', '4x⁵ / 8x⁴ = (4/8)x¹ = x/2.'],
      answerSummary: 'x/2',
      commonError: 'Writing 2x: the 8 is in the denominator, so 4/8 = 1/2.',
    },
  }),
];

const honorsAdditions = (H) => [
  item({
    id: `${H}-prh-1`,
    alignment: TJ,
    dok: 3,
    band: 4,
    prompt: tex`Honors. Find $n$: $\dfrac{2^n \cdot 2^{ {{a}} }}{2^{ -{{b}} }} = 2^{ {{t}} }$.`,
    steps: ['Simplify the numerator as one power of 2.', 'Divide by 2 to the negative power.', 'Set the exponents equal and solve for n.'],
    responses: [number('n', 'n =', '{{n}}')],
    hints: ['Write the left side as one power of 2. What is its exponent, in terms of n?', 'Dividing by 2^(−{{b}}) subtracts −{{b}}, which adds {{b}}: n + {{a}} + {{b}}.'],
    slips: [slip('n', '{{w}}', 'Subtracting a negative exponent adds it: n + {{a}} − (−{{b}}).')],
    back: ['2⁵ ÷ 2⁻² equals…', ['2⁷', '2³'], '2⁷'],
    example: 'ex-quotient',
    solution: {
      headline: 'Match the exponents.',
      reasoning: ['The left side is 2^(n + {{a}} − (−{{b}})) = 2^(n + {{a}} + {{b}}).', 'n + {{ab}} = {{t}}, so n = {{n}}.'],
      answerSummary: 'n = {{n}}',
      commonError: 'Subtracting {{b}} instead of adding it: dividing by a negative exponent adds.',
    },
    generator: {
      parameters: { a: { type: 'int', min: 2, max: 6 }, b: { type: 'int', min: 2, max: 5 }, n: { type: 'int', min: 2, max: 9 } },
      derived: { t: 'n + a + b', ab: 'a + b', w: 'n + 2*b' },
    },
  }),
  item({
    id: `${H}-prh-2`,
    alignment: TJ,
    dok: 3,
    band: 4,
    prompt: tex`Honors. Simplify $\dfrac{(-3x^2y^4)^3}{(9x^3y^{-2})^2}$. ${POSITIVE}`,
    steps: ['Simplify the numerator.', 'Simplify the denominator.', 'Divide, and write the result with positive exponents.'],
    responses: [
      simplest('numerator', 'Numerator', '-27x^6y^12'),
      simplest('simplified', 'Simplified', '-y^16/3'),
    ],
    hints: ['What do the numerator and the denominator each simplify to?', 'Numerator: −27x⁶y¹². Denominator: 81x⁶y⁻⁴.', 'Dividing y¹² by y⁻⁴ subtracts −4.'],
    slips: [slip('simplified', '-y^8/3', 'y¹² ÷ y⁻⁴ = y^(12 − (−4)) = y¹⁶.')],
    back: ['(9x³)² equals…', ['81x⁶', '18x⁶'], '81x⁶'],
    example: 'ex-justify',
    solution: {
      headline: 'Top, bottom, then divide.',
      reasoning: ['(−3x²y⁴)³ = −27x⁶y¹² and (9x³y⁻²)² = 81x⁶y⁻⁴.', '−27/81 = −1/3, x⁶/x⁶ = 1 and y¹²/y⁻⁴ = y¹⁶: −y¹⁶/3.'],
      answerSummary: '−27x⁶y¹²; −y¹⁶/3',
      commonError: 'Subtracting 12 − 4: dividing by y⁻⁴ adds 4.',
    },
  }),
  item({
    id: `${H}-prh-3`,
    alignment: TJ,
    dok: 3,
    band: 4,
    prompt: tex`Honors. Kai says $(a + b)^{-1} = a^{-1} + b^{-1}$ for all nonzero $a$, $b$ and $a + b$. Test $a = 2$ and $b = 3$. Is Kai right?`,
    steps: ['Evaluate the left side for a = 2 and b = 3.', 'Evaluate the right side.', 'Decide whether Kai is right.'],
    responses: [
      number('left', '(2 + 3)⁻¹ =', '1/5'),
      number('right', '2⁻¹ + 3⁻¹ =', '5/6'),
      choice('verdict', 'Is Kai right?', [
        'No: one pair of values with different results proves the statement false.',
        'Yes: the exponent −1 applies to each term, as it does to each factor.',
        'Yes, but only when a and b are whole numbers; fractions break the rule.',
        'No: negative exponents cannot be added, so neither side has a value.',
      ], 'No: one pair of values with different results proves the statement false.'),
    ],
    hints: ['What is 5⁻¹? What are 2⁻¹ and 3⁻¹?', 'Add 1/2 + 1/3 with a common denominator.'],
    slips: [slip('right', '1/5', 'Add the fractions: 1/2 + 1/3 = 3/6 + 2/6.')],
    back: ['2⁻¹ equals…', ['1/2', '−2'], '1/2'],
    example: 'ex-negative',
    solution: {
      headline: 'One counterexample is enough.',
      reasoning: ['(2 + 3)⁻¹ = 5⁻¹ = 1/5.', '2⁻¹ + 3⁻¹ = 1/2 + 1/3 = 5/6. Different, so Kai is wrong.'],
      answerSummary: '1/5; 5/6; no',
      commonError: 'Spreading an exponent over a sum: the power rules are for products and quotients only.',
    },
  }),
  withOwnHint('Write (x^p)^q as one power first. Dividing by x^k subtracts k: what must k be so the exponents match?', auditedCcmrQuestion({
    documentId: 'mm_sat_A_11B_challenge_2_missing_exponent_parameter_v21',
    questionId: `${H}-prh-4`,
    scaffold: { prompt: 'Let’s back up. (x²)³ equals…', options: ['x⁶', 'x⁵'], correct: 'x⁶' },
    commonError: 'Adding the exponents in (x^p)^q instead of multiplying them, or adding k instead of subtracting it.',
    optionRationales: {
      answer: [
        'Right: (x^{{p}})^{{q}} = x^({{p}}·{{q}}), and dividing by x^k subtracts k.',
        'This subtracts in the wrong order: {{p}}·{{q}} − k must equal {{r}}.',
        'This leaves out the division by x^k.',
        'This adds k. Dividing by x^k subtracts k from the exponent.',
      ],
    },
  })),
  withOwnHint('What does a power of a power do to the exponents?', auditedCcmrQuestion({
    documentId: 'mm_sat_A_11B_2_power_exponent_law_v21',
    questionId: `${H}-prh-5`,
    scaffold: { prompt: 'Let’s back up. (x²)³ means…', options: ['x² · x² · x²', 'x² · 3'], correct: 'x² · x² · x²' },
    commonError: 'Adding the exponents of a power of a power: (x^a)^b multiplies them.',
    optionRationales: {
      answer: [
        'Right: a power of a power multiplies the exponents.',
        'This adds the exponents. A power of a power multiplies them.',
        'This multiplies by one factor too many: there are {{b}} factors of x^{{a}}, not {{b}} + 1.',
        'This squares the inside exponent. The outside exponent is {{b}}.',
      ],
    },
  })),
];

/* ------------------------------------------------------- Exit Ticket */

const dol = (P) => [
  exitItem({
    id: `${P}-dol-1`,
    alignment: T,
    dok: 2,
    band: 2,
    prompt: tex`Simplify $({{a}}x^{ {{m}} })^2 \cdot x^{ {{n}} }$.`,
    steps: ['Simplify the power of a product.', 'Multiply by the last power.'],
    responses: [simplest('simplified', 'Simplified', '{{a2}}x^{{t}}')],
    slips: [slip('simplified', '{{a}}x^{{t}}', 'The exponent 2 applies to {{a}} too.')],
    solution: {
      headline: 'Power of a product, then product of powers.',
      reasoning: ['({{a}}x^{{m}})² = {{a2}}x^{{m2}}.', '{{a2}}x^{{m2}} · x^{{n}} = {{a2}}x^{{t}}.'],
      answerSummary: '{{a2}}x^{{t}}',
      commonError: 'Leaving {{a}} unsquared.',
    },
    generator: {
      parameters: { a: { type: 'int', min: 2, max: 6 }, m: { type: 'int', min: 2, max: 5 }, n: { type: 'int', min: 2, max: 6 } },
      derived: { a2: 'a*a', m2: '2*m', t: '2*m + n' },
    },
  }),
  exitItem({
    id: `${P}-dol-2`,
    alignment: T,
    dok: 2,
    band: 2,
    prompt: tex`Simplify $\dfrac{ {{p}}y^{ {{m}} } }{ {{q}}y^{ {{n}} } }$. Write the answer with a positive exponent.`,
    steps: ['Divide the numbers in front.', 'Subtract the exponents.', 'Rewrite a negative exponent.'],
    responses: [simplest('simplified', 'Simplified', '{{c}}/y^{{d}}')],
    slips: [slip('simplified', '{{c}}y^{{d}}', '{{m}} − {{n}} is negative: the power belongs in the denominator.')],
    solution: {
      headline: 'Subtract, then rewrite the negative exponent.',
      reasoning: ['{{p}} ÷ {{q}} = {{c}} and {{m}} − {{n}} = −{{d}}.', '{{c}}y^(−{{d}}) = {{c}}/y^{{d}}.'],
      answerSummary: '{{c}}/y^{{d}}',
      commonError: 'Leaving a negative exponent, or moving the {{c}} to the bottom with the power.',
    },
    generator: {
      parameters: { q: { type: 'int', min: 2, max: 5 }, c: { type: 'int', min: 2, max: 6 }, m: { type: 'int', min: 2, max: 5 }, d: { type: 'int', min: 2, max: 5 } },
      derived: { p: 'q*c', n: 'm + d' },
    },
  }),
  exitItem({
    id: `${P}-dol-3`,
    alignment: T,
    dok: 1,
    band: 2,
    prompt: tex`Evaluate $ {{b}}^{-2} $ and $ {{c}}x^0 $ for $x \ne 0$.`,
    steps: ['Evaluate the negative power.', 'Evaluate the zero power: what does the exponent touch?'],
    responses: [
      number('negative', '{{b}}^(−2) =', '1/{{b2}}'),
      number('zero', '{{c}}x⁰ =', '{{c}}', { gradingMode: 'simplestRadicalForm' }),
    ],
    slips: [slip('zero', '1', 'The exponent 0 touches only x: {{c}} · 1.')],
    solution: {
      headline: 'One over the power; a⁰ = 1.',
      reasoning: ['{{b}}^(−2) = 1/{{b}}² = 1/{{b2}}.', '{{c}}x⁰ = {{c}} · 1 = {{c}}.'],
      answerSummary: '1/{{b2}}; {{c}}',
      commonError: 'Writing −{{b2}}, or 1 for {{c}}x⁰.',
    },
    generator: {
      parameters: { b: { type: 'int', min: 2, max: 9 }, c: { type: 'int', min: 2, max: 9 } },
      derived: { b2: 'b*b' },
    },
  }),
];

/* ------------------------------------------------------------ the files */

const assignment = (honors) => ({
  title: `Properties of Integer Exponents${honors ? ' Honors' : ''} (M4 T1 L1–2)`,
  courseId: 'algebra1',
  folder: FOLDER,
  instructionalPurpose: 'lesson',
  gradingPurpose: 'classwork',
  essentialQuestion: 'How do the properties of exponents let you rewrite a product, a quotient or a power as one simpler power?',
  instructions: 'The five properties of exponents, in one class period. Each new kind of question opens a short worked example first: watch the colours — blue and purple are the exponents you combine, red is what cancels, green is the result. You have 3 tries on each Warm-Up, Classwork and Practice question, with hints. Write every answer with positive exponents. The Exit Ticket is one try with no hints.',
  teacherNotes: `Algebra I Module 4 Topic 1, Lessons 1 and 2 merged into one 90-minute lesson (TEKS A.11B). Lesson 2 ("Analyzing Properties of Powers") reviews the five properties Lesson 1 teaches; its justification and error analysis are Classwork 6 and 7 here and its "Are they equal?" is Practice 7, so the calendar's second day is free. Warm-Up closes the gaps Bluebonnet assumes: what an exponent counts (and −3² against (−3)²), counting factors to see why exponents add, and cancelling common factors (the Quotient Rule and negative exponents before they have names). Each Classwork question opens its own colour-coded worked example in the notes player. Answers are graded in simplest form: an unsimplified answer, or one with a negative exponent, is not accepted.${honors ? ' Honors version: the same lesson with three DOK 3 items in Practice (a missing exponent, a two-level quotient, and a counterexample to (a + b)⁻¹ = a⁻¹ + b⁻¹) and two audited Digital SAT items from the CCMR bank, so it is ready as written.' : ''} Pacing: Warm-Up 10, Classwork 50, Practice 20, Exit Ticket 10 minutes. Warm-Up and Exit Ticket are generated per student and back Recovery.`,
});

const P = 'm4t1l1';
const H = 'm4t1l1h';

const lesson = (honors) => {
  const prefix = honors ? H : P;
  return {
    schemaVersion: 5,
    assignment: assignment(honors),
    variantPolicy: clone(VARIANT_POLICY),
    lessonSupports: { examples: clone(EXAMPLES) },
    sections: [
      { id: 'warmup', role: 'warmup', title: 'Warm-Up — What an Exponent Counts', recommendedMinutes: 10, questions: warmup(prefix) },
      { id: 'classwork', role: 'classwork', title: 'Classwork — The Properties of Integer Exponents', recommendedMinutes: 50, questions: classwork(prefix) },
      { id: 'practice', role: 'practice', title: honors ? 'Practice — Properties of Exponents, with Honors Extension and College-Readiness' : 'Practice — Properties of Exponents', recommendedMinutes: 20, questions: honors ? [...practiceRegular(prefix), ...honorsAdditions(prefix)] : practiceRegular(prefix) },
      { id: 'dol', role: 'dol', title: 'Exit Ticket (DOL) — Properties of Exponents', recommendedMinutes: 10, questions: dol(prefix) },
    ],
  };
};

export const L1_REGULAR = {
  file: 'teacher-import-jsons/algebra1-module4/T1_L1-2_Properties_of_Integer_Exponents.json',
  lesson: lesson(false),
};

export const L1_HONORS = {
  file: 'teacher-import-jsons/algebra1-module4/T1_L1-2_Properties_of_Integer_Exponents_Honors.json',
  lesson: lesson(true),
};
