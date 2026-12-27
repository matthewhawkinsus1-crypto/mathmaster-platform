/*
 * ALGEBRA I · MODULE 4 · TOPIC 1 — LESSON 4, ONE DAY:
 * REWRITING SQUARE ROOTS (A.11A).
 *
 * From the district's Lesson 4 slides (one 45-minute session; with the
 * Warm-Up, Practice and Exit Ticket it fills the 90-minute period): perfect
 * squares and estimating, Isaiah's √20 = 10, Avery's √(4 · 5) = √4 · √5 and
 * the Product Property, extracting perfect squares (√50, 3√20), prime
 * factorization (√126, √600), the Quotient Property (√(15/64), √(48/25),
 * √(81/10²)), and Talk the Talk's "simplest form or not" (√45, √81, √600).
 *
 * Gaps first. The Warm-Up starts before Bluebonnet does: the perfect squares
 * themselves, the largest perfect-square factor of a number, and which two
 * whole numbers a square root lies between.
 *
 * Seven Classwork questions; the two that simplify a single radical are built
 * in the Radical Workshop, which asks for the perfect square and the leftover
 * before the answer, so the factoring is the student's own work.
 *
 * The colour code (shared.mjs): the perfect square, which comes out, in green;
 * the leftover, which stays under the root, in purple; a pair that leaves the
 * root, struck through in red.
 */
import '../../lib/operatorLoadGuard.mjs';
import { auditedCcmrQuestion, choice, number, simplest, sortBoard } from '../lib/lessonKit.mjs';
import { VARIANT_POLICY, blue, clone, cut, example, exitItem, green, item, purple, slip, teks, tex, withOwnHint } from './shared.mjs';

const T = teks('A.11A');
const TR = teks('A.11A', 'A.1F');
// The Warm-Up's perfect squares and estimates are Grade 8's (8.2B), the gap it closes.
const PREREQ = teks('8.2B', 'A.11A');
const FOLDER = 'Algebra I/Module 4/Topic 1/Lesson 4';

/* ------------------------------------------------------------ examples */

const EXAMPLES = [
  example({
    id: 'ex-estimate',
    skill: 'radicals.estimate',
    problem: tex`Between which two whole numbers is $\sqrt{50}$?`,
    steps: [
      [tex`$${blue('49')} < 50 < ${purple('64')}$`, 'The perfect squares on each side of 50.'],
      [tex`$\sqrt{${blue('49')}} < \sqrt{50} < \sqrt{${purple('64')}}$`, 'Take the square root of each.'],
      [tex`$${green('7')} < \sqrt{50} < ${green('8')}$`, '√49 = 7 and √64 = 8.'],
      [tex`$\sqrt{50} \ne ${cut('25')}$`, 'A square root undoes squaring, not halving.'],
    ],
  }),
  example({
    id: 'ex-product-root',
    skill: 'radicals.productProperty',
    problem: tex`Multiply $\sqrt{6} \cdot \sqrt{10}$ and simplify.`,
    steps: [
      [tex`$\sqrt{6} \cdot \sqrt{10} = \sqrt{6 \cdot 10}$`, 'Product Property: one root of the product.'],
      [tex`$\sqrt{60}$`, '6 · 10 = 60.'],
      [tex`$\sqrt{${green('4')} \cdot ${purple('15')}}$`, '4 is a perfect square factor of 60.'],
      [tex`$\sqrt{${green('4')}} \cdot \sqrt{${purple('15')}} = ${green('2')}\sqrt{${purple('15')}}$`, 'Split again: √4 = 2.'],
    ],
  }),
  example({
    id: 'ex-extract',
    skill: 'radicals.extractPerfectSquare',
    problem: tex`Simplify $\sqrt{72}$.`,
    steps: [
      [tex`$72 = ${green('36')} \cdot ${purple('2')}$`, '36 is the largest perfect square factor.'],
      [tex`$\sqrt{${green('36')} \cdot ${purple('2')}}$`, 'Rewrite the radicand.'],
      [tex`$\sqrt{${green('36')}} \cdot \sqrt{${purple('2')}}$`, 'Product Property: split the root.'],
      [tex`$${green('6')}\sqrt{${purple('2')}}$`, 'The perfect square comes out; 2 stays in.'],
    ],
  }),
  example({
    id: 'ex-coefficient',
    skill: 'radicals.withCoefficient',
    problem: tex`Simplify $5\sqrt{12}$.`,
    steps: [
      [tex`$5\sqrt{${green('4')} \cdot ${purple('3')}}$`, '12 = 4 · 3, with 4 a perfect square.'],
      [tex`$5 \cdot ${green('2')}\sqrt{${purple('3')}}$`, '√4 = 2 comes out.'],
      [tex`$${blue('5')} \cdot ${green('2')} = 10$`, 'Multiply what is outside the root.'],
      [tex`$${green('10')}\sqrt{${purple('3')}}$`, '3 has no perfect square factor: done.'],
    ],
  }),
  example({
    id: 'ex-primes',
    skill: 'radicals.primeFactorization',
    problem: tex`Simplify $\sqrt{180}$ with prime factors.`,
    steps: [
      [tex`$180 = 2 \cdot 2 \cdot 3 \cdot 3 \cdot 5$`, 'Break 180 into primes.'],
      [tex`$\sqrt{${green('2 \\cdot 2')} \cdot ${green('3 \\cdot 3')} \cdot ${purple('5')}}$`, 'Find the pairs.'],
      [tex`$\sqrt{${cut('2 \\cdot 2')} \cdot ${cut('3 \\cdot 3')} \cdot ${purple('5')}}$`, 'Each pair leaves the root as one number.'],
      [tex`$${green('2 \\cdot 3')}\sqrt{${purple('5')}}$`, 'One 2 and one 3 come out.'],
      [tex`$${green('6')}\sqrt{${purple('5')}}$`, 'Multiply what came out.'],
    ],
  }),
  example({
    id: 'ex-quotient-root',
    skill: 'radicals.quotientProperty',
    problem: tex`Simplify $\sqrt{\dfrac{50}{9}}$.`,
    steps: [
      [tex`$\dfrac{\sqrt{50}}{\sqrt{9}}$`, 'Quotient Property: root of the top over root of the bottom.'],
      [tex`$\dfrac{\sqrt{50}}{${green('3')}}$`, '9 is a perfect square: √9 = 3.'],
      [tex`$\dfrac{\sqrt{${green('25')} \cdot ${purple('2')}}}{3}$`, '50 = 25 · 2.'],
      [tex`$\dfrac{${green('5')}\sqrt{${purple('2')}}}{3}$`, '√25 = 5 comes out.'],
    ],
  }),
  example({
    id: 'ex-simplest',
    skill: 'radicals.simplestForm',
    problem: tex`Is each in simplest form? $\;\sqrt{42},\;\; \sqrt{28},\;\; 4\sqrt{3}$`,
    steps: [
      [tex`$42 = 2 \cdot 3 \cdot 7$`, 'No prime twice: no perfect square factor.'],
      [tex`$\sqrt{42}\ \ ${green('\\text{simplest}')}$`, 'Nothing can come out.'],
      [tex`$\sqrt{28} = \sqrt{${green('4')} \cdot ${purple('7')}} = 2\sqrt{7}$`, '4 is a factor: not simplest.'],
      [tex`$4\sqrt{3}\ \ ${green('\\text{simplest}')}$`, '3 has no perfect square factor.'],
    ],
  }),
];

/* ------------------------------------------------------------ Warm-Up */

const warmup = (P) => [
  item({
    id: `${P}-wu-1`,
    alignment: PREREQ,
    dok: 1,
    band: 1,
    prompt: tex`Perfect squares. Evaluate $\sqrt{ {{s2}} }$ and $ {{t}}^2 $.`,
    steps: ['Find the number that, squared, gives the radicand.', 'Square the second number.'],
    responses: [number('root', '√{{s2}} =', '{{s}}'), number('square', '{{t}}² =', '{{t2}}', { gradingMode: 'simplestRadicalForm' })],
    hints: ['What number times itself gives {{s2}}?', 'Squaring means a number times itself, not times 2.'],
    slips: [
      slip('root', '{{half}}', 'A square root undoes squaring, not doubling: what number times itself is {{s2}}?'),
      slip('square', '{{tt}}', 'Squaring is {{t}} · {{t}}, not {{t}} · 2.'),
    ],
    back: ['√49 is…', ['the number that, times itself, gives 49', 'half of 49'], 'the number that, times itself, gives 49'],
    notes: [['Perfect squares', '1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, … Each is a whole number times itself.']],
    solution: {
      headline: 'Squares and square roots undo each other.',
      reasoning: ['{{s}} · {{s}} = {{s2}}, so √{{s2}} = {{s}}.', '{{t}}² = {{t}} · {{t}} = {{t2}}.'],
      answerSummary: '{{s}}; {{t2}}',
      commonError: 'Halving instead of taking the square root: half of {{s2}} squared is not {{s2}}.',
    },
    generator: {
      parameters: { s: { type: 'int', min: 4, max: 13 }, t: { type: 'int', min: 4, max: 15 } },
      derived: { s2: 's*s', half: 's*s/2', t2: 't*t', tt: '2*t' },
      constraints: ['s != t', 's*s != 2*t', 's != 2*t'],
    },
  }),
  item({
    id: `${P}-wu-2`,
    alignment: T,
    dok: 1,
    band: 2,
    prompt: tex`Largest perfect-square factor. Which perfect square is the largest factor of $ {{N}} $? What is left when you divide $ {{N}} $ by it?`,
    steps: ['List perfect squares that divide the number.', 'Choose the largest one.', 'Divide to find what is left.'],
    responses: [number('square', 'Largest perfect-square factor', '{{k2}}'), number('left', 'What is left', '{{m}}')],
    hints: ['Try 4, 9, 16, 25, 36: which of them divide {{N}}?', 'Take the largest perfect square that divides evenly.'],
    slips: [slip('square', '4', 'Divide out the largest perfect square, not just any one.')],
    back: ['A perfect square is…', ['a whole number times itself', 'a whole number times 2'], 'a whole number times itself'],
    solution: {
      headline: 'The largest perfect square that divides.',
      reasoning: ['{{N}} = {{k2}} · {{m}}, and {{k2}} = {{k}}².', '{{m}} has no perfect-square factor but 1.'],
      answerSummary: '{{k2}}; {{m}}',
      commonError: 'Stopping at the first perfect square that divides: look for the largest one.',
    },
    generator: {
      parameters: { k: { type: 'int', min: 3, max: 7 }, m: { type: 'choice', values: [2, 3, 5, 6, 7] } },
      derived: { k2: 'k*k', N: 'k*k*m' },
    },
  }),
  item({
    id: `${P}-wu-3`,
    alignment: PREREQ,
    dok: 1,
    band: 2,
    prompt: tex`Estimate. $\sqrt{ {{n}} }$ lies between which two consecutive whole numbers?`,
    steps: ['Find the perfect squares just below and just above the number.', 'Take their square roots.'],
    responses: [number('lower', 'Lower whole number', '{{s}}'), number('upper', 'Upper whole number', '{{s1}}')],
    hints: ['Which perfect square is just below {{n}}? Which is just above?', 'Take the square root of each of those perfect squares.'],
    back: ['√200 is between…', ['14 and 15', '100 and 101'], '14 and 15'],
    solution: {
      headline: 'Trap it between perfect squares.',
      reasoning: ['{{sq}} < {{n}} < {{sq1}}.', 'So {{s}} < √{{n}} < {{s1}}.'],
      answerSummary: '{{s}} and {{s1}}',
      commonError: 'Halving the radicand: a square root undoes squaring.',
    },
    generator: {
      parameters: { s: { type: 'int', min: 3, max: 12 }, d: { type: 'int', min: 1, max: 6 } },
      derived: { n: 's*s + d', s1: 's + 1', sq: 's*s', sq1: '(s+1)*(s+1)' },
      constraints: ['d <= 2*s'],
    },
  }),
];

/* ----------------------------------------------------------- Classwork */

const classwork = (P) => [
  item({
    id: `${P}-cw-1`,
    alignment: teks('A.11A', 'A.1C'),
    skill: 'a1m4t1.radicals.estimate',
    dok: 2,
    band: 2,
    prompt: tex`Isaiah says $\sqrt{20} = 10$, because $20 \div 2 = 10$. (a) Between which two whole numbers is $\sqrt{20}$? (b) What is wrong with Isaiah’s idea?`,
    steps: ['Find the perfect squares on each side of the radicand.', 'Take their square roots.', 'Decide what is wrong with Isaiah’s idea.'],
    responses: [
      number('lower', '(a) Lower whole number', '4'),
      number('upper', '(a) Upper whole number', '5'),
      choice('wrong', '(b) Isaiah’s mistake', [
        'A square root undoes squaring: 10² = 100, not 20.',
        'He should have divided by 4, not 2: √20 = 20 ÷ 4 = 5.',
        'Nothing is wrong: half of 20 is 10, so √20 = 10.',
        'He should have multiplied instead: √20 = 20 · 2.',
      ], 'A square root undoes squaring: 10² = 100, not 20.'),
    ],
    hints: ['Which perfect squares are just below and just above 20?', 'Check Isaiah: does his answer, times itself, give 20?'],
    back: ['√36 is…', ['6', '18'], '6'],
    notes: [['Square root', '√a is the nonnegative number that, times itself, gives a. Check by squaring.']],
    example: 'ex-estimate',
    solution: {
      headline: 'Check a square root by squaring.',
      reasoning: ['16 < 20 < 25, so 4 < √20 < 5.', '10 · 10 = 100, not 20: halving does not undo squaring.'],
      answerSummary: '4 and 5; a square root undoes squaring',
      commonError: 'Halving the radicand: a square root undoes squaring, not doubling.',
    },
  }),
  item({
    id: `${P}-cw-2`,
    alignment: TR,
    skill: 'a1m4t1.radicals.productProperty',
    dok: 2,
    band: 2,
    prompt: tex`Product Property. Avery wrote $\sqrt{20} = \sqrt{4 \cdot 5} = \sqrt{4} \cdot \sqrt{5}$. Use the same idea: find (a) $\sqrt{4} \cdot \sqrt{25}$, (b) $\sqrt{3} \cdot \sqrt{12}$ and (c) $\sqrt{15} \cdot \sqrt{5}$ in simplest form. (d) Which rule is true for all nonnegative $a$ and $b$?`,
    steps: ['Multiply the roots in (a).', 'Multiply under one root in (b).', 'Multiply under one root in (c), then simplify.', 'Choose the rule.'],
    responses: [
      number('a', '(a)', '10'),
      number('b', '(b)', '6'),
      simplest('c', '(c)', '5√3'),
      choice('rule', '(d) The rule', ['√(ab) = √a · √b', '√(a + b) = √a + √b', '√(ab) = a · √b', '√a · √b = √(a + b)'], '√(ab) = √a · √b'),
    ],
    hints: [
      'Can you put the two radicands under one root and multiply?',
      'In (b) and (c), multiply the radicands first. Is the product a perfect square, or does it have one as a factor?',
      'In (c), 15 · 5 = 75 = 25 · 3.',
    ],
    slips: [slip('c', '√75', 'Simplify: 75 has a perfect square factor.')],
    back: ['√4 · √9 equals…', ['√36', '√13'], '√36'],
    notes: [['Product Property', '√(ab) = √a · √b for a, b ≥ 0. Use it both ways: to multiply roots, and to split a root.']],
    example: 'ex-product-root',
    solution: {
      headline: 'One root of the product.',
      reasoning: ['(a) √4 · √25 = 2 · 5 = 10.', '(b) √3 · √12 = √36 = 6.', '(c) √15 · √5 = √75 = √(25 · 3) = 5√3. (d) √(ab) = √a · √b.'],
      answerSummary: '10; 6; 5√3; √(ab) = √a · √b',
      commonError: 'Splitting a root over a sum: the Product Property is for multiplying, never for adding.',
    },
  }),
  item({
    id: `${P}-cw-3`,
    alignment: T,
    skill: 'a1m4t1.radicals.extractPerfectSquare',
    actions: ['simplifyRadical'],
    dok: 2,
    band: 2,
    prompt: tex`Extract the perfect square. Simplify $\sqrt{50}$: write the radicand as a perfect square times what is left, then simplify.`,
    steps: ['Write the radicand as the largest perfect square times what is left.', 'Take the square root of the perfect square.', 'Write the simplified radical.'],
    radical: { index: 2, coefficient: 1, radicand: '50' },
    factorStep: true,
    hints: ['Which perfect squares divide 50: 4, 9, 16, 25?', 'The perfect square comes out of the root; what is left stays in.'],
    back: ['√25 is…', ['5', '12.5'], '5'],
    notes: [['Simplest form', 'No perfect-square factor (other than 1) is left under the root.']],
    example: 'ex-extract',
    solution: {
      headline: 'Perfect square out, the rest stays in.',
      reasoning: ['50 = 25 · 2.', '√50 = √25 · √2 = 5√2.'],
      answerSummary: '5√2',
      commonError: 'Picking a perfect square that is not a factor: it must divide the radicand exactly.',
    },
  }),
  item({
    id: `${P}-cw-4`,
    alignment: T,
    skill: 'a1m4t1.radicals.withCoefficient',
    actions: ['simplifyRadical'],
    dok: 2,
    band: 3,
    prompt: tex`A number in front. Simplify $3\sqrt{20}$: factor the radicand, take out the perfect square, and multiply it by the number in front.`,
    steps: ['Write the radicand as a perfect square times what is left.', 'Take the perfect square out of the root.', 'Multiply by the number in front.'],
    radical: { index: 2, coefficient: 3, radicand: '20' },
    factorStep: true,
    hints: ['Which perfect square divides 20?', 'What comes out of the root multiplies the number already in front.'],
    back: ['3 · 2√5 equals…', ['6√5', '5√5'], '6√5'],
    example: 'ex-coefficient',
    solution: {
      headline: 'Out of the root, then multiply.',
      reasoning: ['20 = 4 · 5, so √20 = 2√5.', '3 · 2√5 = 6√5.'],
      answerSummary: '6√5',
      commonError: 'Leaving the number in front alone: what comes out of the root multiplies it.',
    },
  }),
  item({
    id: `${P}-cw-5`,
    alignment: teks('A.11A', 'A.1E'),
    skill: 'a1m4t1.radicals.primeFactorization',
    dok: 2,
    band: 3,
    prompt: tex`Prime factorization. $126 = 2 \cdot 3^{\square} \cdot 7$. Find the missing exponent, then simplify $\sqrt{126}$ and $\sqrt{600}$ by pairing prime factors.`,
    steps: ['Break the first radicand into primes.', 'Pair equal primes and bring one of each pair out.', 'Do the same for the second radicand.'],
    responses: [
      number('exponent', 'Missing exponent', '2'),
      simplest('first', '√126 =', '3√14'),
      simplest('second', '√600 =', '10√6'),
    ],
    hints: ['Divide 126 by its smallest prime, then by the next prime as many times as you can.', 'Each pair of equal primes comes out as one number. Which primes pair up in 600?'],
    slips: [
      slip('second', '2√150', '150 still has a perfect-square factor: keep pairing.'),
      slip('second', '5√24', '24 still has a perfect-square factor: keep pairing.'),
    ],
    back: ['In √(5 · 5 · 2), the pair 5 · 5…', ['comes out as 5', 'comes out as 25'], 'comes out as 5'],
    notes: [['Pairs', 'Under a square root, each pair of equal primes comes out as one number. Unpaired primes stay in.']],
    example: 'ex-primes',
    solution: {
      headline: 'Pairs come out.',
      reasoning: ['126 = 2 · 3 · 3 · 7: the pair of 3s comes out, so √126 = 3√14.', '600 = 2 · 2 · 2 · 3 · 5 · 5: a pair of 2s and a pair of 5s come out, so √600 = 2 · 5 √(2 · 3) = 10√6.'],
      answerSummary: '2; 3√14; 10√6',
      commonError: 'Stopping too soon: what is left under the root may still have a pair of equal primes.',
    },
  }),
  item({
    id: `${P}-cw-6`,
    alignment: T,
    skill: 'a1m4t1.radicals.quotientProperty',
    dok: 2,
    band: 3,
    prompt: tex`Quotient Property. Simplify (a) $\sqrt{\dfrac{15}{64}}$, (b) $\sqrt{\dfrac{48}{25}}$ and (c) $\sqrt{\dfrac{81}{10^2}}$.`,
    steps: ['Split each root over the numerator and the denominator.', 'Simplify the root of each denominator.', 'Simplify each numerator.'],
    responses: [
      simplest('a', '(a)', '√15/8'),
      simplest('b', '(b)', '4√3/5'),
      number('c', '(c)', '9/10'),
    ],
    hints: ['Can you take the root of the top and the bottom separately?', 'The denominators are perfect squares. In (b), 48 = 16 · 3.'],
    slips: [
      slip('b', '√48/5', 'Simplify the numerator: 48 has a perfect-square factor.'),
      slip('c', '81/100', 'Take the square root of the top and of the bottom.'),
    ],
    back: ['√(9/4) equals…', ['3/2', '9/2'], '3/2'],
    notes: [['Quotient Property', '√(a/b) = √a / √b for a ≥ 0 and b > 0.']],
    example: 'ex-quotient-root',
    solution: {
      headline: 'Root of the top over root of the bottom.',
      reasoning: ['(a) √15 / √64 = √15/8.', '(b) √48 / √25 = 4√3/5, because 48 = 16 · 3.', '(c) √81 / √(10²) = 9/10.'],
      answerSummary: '√15/8; 4√3/5; 9/10',
      commonError: 'Taking the root of only the bottom: the root covers the whole fraction.',
    },
  }),
  item({
    id: `${P}-cw-7`,
    alignment: TR,
    skill: 'a1m4t1.radicals.simplestForm',
    actions: ['sortIntoCategories'],
    requireRationale: true,
    dok: 2,
    band: 3,
    prompt: 'Talk the Talk: simplest form or not? Sort each radical. Give a reason for each group.',
    steps: ['Look for a perfect-square factor in each radicand.', 'Sort each radical.', 'Give a reason for each group.'],
    ...sortBoard([
      { id: 'simplest', label: 'In simplest form', cards: [['s1', '√35'], ['s2', '5√3'], ['s3', '2√7'], ['s4', '√30']] },
      { id: 'notSimplest', label: 'Can be simplified', cards: [['n1', '√45'], ['n2', '√81'], ['n3', '√24'], ['n4', '3√8'], ['n5', '√(1/4)']] },
    ], ['n1', 's1', 'n3', 's4', 'n2', 's2', 'n5', 's3', 'n4']),
    hints: [
      'For each card: does the radicand have a factor of 4, 9, 16, 25, …?',
      'A perfect square under the root, or a fraction under the root, can still be simplified.',
      '√45 = 3√5 and 3√8 = 6√2.',
    ],
    back: ['Can √18 be simplified?', ['Yes: 18 = 9 · 2', 'No: 18 is not a perfect square'], 'Yes: 18 = 9 · 2'],
    example: 'ex-simplest',
    solution: {
      headline: 'Look for a perfect-square factor.',
      reasoning: ['√35, 5√3, 2√7 and √30: no radicand has a perfect-square factor other than 1.', '√45 = 3√5, √81 = 9, √24 = 2√6, 3√8 = 6√2, √(1/4) = 1/2: each can be simplified.'],
      commonError: 'Calling a radical simplest because its radicand is not a perfect square: it may still have a perfect-square factor.',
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
    prompt: tex`Simplify $\sqrt{ {{N}} }$.`,
    steps: ['Find the largest perfect-square factor.', 'Take it out of the root.'],
    responses: [simplest('simplified', 'Simplified', '{{k}}√{{m}}')],
    hints: ['Which perfect squares divide {{N}}?', 'Use the largest perfect square that divides evenly.'],
    slips: [slip('simplified', '{{j}}√{{mm}}', 'Not simplest yet: the radicand still has a perfect-square factor.')],
    back: ['A perfect square comes out of the root as…', ['its square root', 'itself'], 'its square root'],
    example: 'ex-extract',
    solution: {
      headline: 'Largest perfect square out.',
      reasoning: ['{{N}} = {{k2}} · {{m}}.', '√{{N}} = √{{k2}} · √{{m}} = {{k}}√{{m}}.'],
      answerSummary: '{{k}}√{{m}}',
      commonError: 'Using a smaller perfect square and stopping: the radicand left still has a perfect-square factor.',
    },
    generator: {
      parameters: { j: { type: 'int', min: 2, max: 3 }, h: { type: 'int', min: 2, max: 4 }, m: { type: 'choice', values: [2, 3, 5, 6, 7, 10, 11] } },
      derived: { k: 'j*h', k2: 'j*j*h*h', N: 'j*j*h*h*m', mm: 'h*h*m' },
      constraints: ['j <= h'],
    },
  }),
  item({
    id: `${P}-pr-2`,
    alignment: T,
    dok: 1,
    band: 2,
    prompt: tex`Simplify $ {{c}}\sqrt{ {{N}} } $.`,
    steps: ['Take the perfect square out of the root.', 'Multiply by the number in front.'],
    responses: [simplest('simplified', 'Simplified', '{{ck}}√{{m}}')],
    hints: ['What comes out of √{{N}}?', 'Multiply what comes out by {{c}}.'],
    slips: [slip('simplified', '{{k}}√{{m}}', 'Multiply by the number in front, {{c}}, too.')],
    back: ['What comes out of the root…', ['multiplies the number in front', 'is added to the number in front'], 'multiplies the number in front'],
    example: 'ex-coefficient',
    solution: {
      headline: 'Out, then multiply.',
      reasoning: ['√{{N}} = {{k}}√{{m}}.', '{{c}} · {{k}}√{{m}} = {{ck}}√{{m}}.'],
      answerSummary: '{{ck}}√{{m}}',
      commonError: 'Forgetting the number already in front of the root.',
    },
    generator: {
      parameters: { c: { type: 'int', min: 2, max: 5 }, k: { type: 'int', min: 2, max: 6 }, m: { type: 'choice', values: [2, 3, 5, 6, 7] } },
      derived: { N: 'k*k*m', ck: 'c*k' },
      constraints: ['c != k'],
    },
  }),
  item({
    id: `${P}-pr-3`,
    alignment: TR,
    dok: 2,
    band: 2,
    prompt: tex`Multiply, then simplify. (a) $\sqrt{ {{m}} } \cdot \sqrt{ {{km}} }$ (b) $\sqrt{ {{e}} } \cdot \sqrt{ {{f}} }$`,
    steps: ['Multiply under one root in (a).', 'Multiply under one root in (b), then simplify.'],
    responses: [number('a', '(a)', '{{p}}'), simplest('b', '(b)', '2√{{gh}}')],
    hints: ['Put the radicands under one root and multiply.', 'In (a) the product is a perfect square. In (b) look for a factor of 4.'],
    slips: [slip('b', '√{{ef}}', 'Simplify: {{ef}} has a perfect-square factor.')],
    back: ['√a · √b equals…', ['√(a · b)', '√(a + b)'], '√(a · b)'],
    example: 'ex-product-root',
    solution: {
      headline: 'One root, then simplify.',
      reasoning: ['(a) √({{m}} · {{km}}) = √{{p2}} = {{p}}.', '(b) √({{e}} · {{f}}) = √{{ef}} = √(4 · {{gh}}) = 2√{{gh}}.'],
      answerSummary: '{{p}}; 2√{{gh}}',
      commonError: 'Adding the radicands instead of multiplying them.',
    },
    generator: {
      parameters: { m: { type: 'choice', values: [2, 3, 5, 6, 7] }, k: { type: 'int', min: 2, max: 5 }, g: { type: 'choice', values: [3, 5, 7] }, h: { type: 'choice', values: [3, 5, 7] } },
      derived: { km: 'k*k*m', p: 'k*m', p2: 'k*k*m*m', e: '2*g', f: '2*h', ef: '4*g*h', gh: 'g*h' },
      constraints: ['g != h'],
    },
  }),
  item({
    id: `${P}-pr-4`,
    alignment: T,
    dok: 2,
    band: 3,
    prompt: tex`Simplify $\sqrt{\dfrac{ {{top}} }{ {{d2}} }}$.`,
    steps: ['Split the root over the numerator and the denominator.', 'Simplify each root.'],
    responses: [simplest('simplified', 'Simplified', '{{k}}√{{m}}/{{d}}')],
    hints: ['Take the root of the top and of the bottom separately.', 'The bottom is a perfect square. The top has a perfect-square factor.'],
    slips: [slip('simplified', '√{{top}}/{{d}}', 'Simplify the numerator too: it has a perfect-square factor.')],
    back: ['√(1/9) equals…', ['1/3', '1/9'], '1/3'],
    example: 'ex-quotient-root',
    solution: {
      headline: 'Split, then simplify each part.',
      reasoning: ['√{{top}} / √{{d2}} = √{{top}} / {{d}}.', '√{{top}} = {{k}}√{{m}}, so the result is {{k}}√{{m}}/{{d}}.'],
      answerSummary: '{{k}}√{{m}}/{{d}}',
      commonError: 'Leaving a perfect-square factor in the numerator.',
    },
    generator: {
      parameters: { k: { type: 'int', min: 2, max: 5 }, d: { type: 'int', min: 3, max: 9 }, m: { type: 'choice', values: [2, 3, 5, 7] } },
      derived: { top: 'k*k*m', d2: 'd*d' },
      constraints: ['gcd(k, d) == 1'],
    },
  }),
  item({
    id: `${P}-pr-5`,
    alignment: T,
    actions: ['simplifyRadical'],
    dok: 2,
    band: 2,
    prompt: tex`Simplify $\sqrt{98}$ in the Radical Workshop.`,
    steps: ['Write the radicand as a perfect square times what is left.', 'Take the perfect square out of the root.'],
    radical: { index: 2, coefficient: 1, radicand: '98' },
    factorStep: true,
    hints: ['Which perfect square divides 98?', '98 = 49 · 2.'],
    back: ['√49 is…', ['7', '24.5'], '7'],
    example: 'ex-extract',
    solution: {
      headline: 'Perfect square out.',
      reasoning: ['98 = 49 · 2.', '√98 = 7√2.'],
      answerSummary: '7√2',
      commonError: 'Halving 98: a square root is not half.',
    },
  }),
  item({
    id: `${P}-pr-6`,
    alignment: teks('A.11A', 'A.1A'),
    taskType: 'application',
    dok: 2,
    band: 2,
    prompt: tex`Application. A square garden has an area of $ {{A}} $ square feet. Find the exact length of one side in simplest form, and the two whole numbers of feet it lies between.`,
    steps: ['Write the side as the square root of the area.', 'Simplify the root.', 'Estimate it between whole numbers.'],
    responses: [
      simplest('side', 'Side (feet)', '{{k}}√{{m}}'),
      number('lower', 'Lower whole number', '{{lo}}'),
      number('upper', 'Upper whole number', '{{hi}}'),
    ],
    hints: ['The side of a square is the square root of its area.', 'Which perfect squares are just below and just above {{A}}?'],
    back: ['The side of a square is…', ['the square root of its area', 'its area divided by 4'], 'the square root of its area'],
    example: 'ex-extract',
    solution: {
      headline: 'Side = √area.',
      reasoning: ['Side = √{{A}} = √({{k2}} · {{m}}) = {{k}}√{{m}} feet.', '{{lo2}} < {{A}} < {{hi2}}, so the side is between {{lo}} and {{hi}} feet.'],
      answerSummary: '{{k}}√{{m}}; {{lo}} and {{hi}}',
      commonError: 'Dividing the area by 4: the side of a square is the square root of its area.',
    },
    generator: {
      parameters: { k: { type: 'int', min: 2, max: 9 }, m: { type: 'choice', values: [2, 3, 5, 6, 7, 10, 11] } },
      derived: { k2: 'k*k', A: 'k*k*m', lo: 'floor(sqrt(k*k*m))', hi: 'floor(sqrt(k*k*m)) + 1', lo2: 'floor(sqrt(k*k*m))^2', hi2: '(floor(sqrt(k*k*m)) + 1)^2' },
    },
  }),
];

const honorsAdditions = (H) => [
  item({
    id: `${H}-prh-1`,
    alignment: TR,
    dok: 3,
    band: 4,
    prompt: tex`Honors. Find the smallest positive whole number $n$ that makes $\sqrt{ {{c}}n }$ a whole number. Then find that whole number.`,
    steps: ['Factor the number under the root.', 'Decide what n must supply to make a perfect square.', 'Evaluate the root.'],
    responses: [number('n', 'n =', '{{m}}'), number('value', 'The whole number', '{{km}}')],
    hints: ['Write {{c}} as a perfect square times what is left.', 'The leftover needs a partner to make a perfect square.'],
    slips: [slip('n', '{{c}}', 'That works, but a smaller n does too: only the leftover factor needs a partner.')],
    back: ['To make a perfect square times a leftover into a perfect square, multiply by…', ['the leftover', 'the perfect square'], 'the leftover'],
    example: 'ex-primes',
    solution: {
      headline: 'Give the leftover its pair.',
      reasoning: ['{{c}} = {{k2}} · {{m}}, and {{m}} has no perfect-square factor.', 'n = {{m}} gives {{k2}} · {{m}}² = ({{km}})², so √({{c}} · {{m}}) = {{km}}.'],
      answerSummary: 'n = {{m}}; {{km}}',
      commonError: 'Choosing n = {{c}}: it works, but it is not the smallest.',
    },
    generator: {
      parameters: { k: { type: 'int', min: 2, max: 7 }, m: { type: 'choice', values: [2, 3, 5, 6, 7, 10] } },
      derived: { k2: 'k*k', c: 'k*k*m', km: 'k*m' },
    },
  }),
  item({
    id: `${H}-prh-2`,
    alignment: TR,
    dok: 3,
    band: 4,
    prompt: tex`Honors. Without a calculator, which is larger: $3\sqrt{5}$ or $2\sqrt{11}$? Write each as one square root $\sqrt{N}$, then compare.`,
    steps: ['Move the number in front under the root for the first.', 'Do the same for the second.', 'Compare the radicands.'],
    responses: [
      number('first', '3√5 = √N with N =', '45'),
      number('second', '2√11 = √N with N =', '44'),
      choice('larger', 'Which is larger?', ['3√5, because 45 > 44', '2√11, because 11 > 5', '2√11, because 22 > 15', 'They are equal'], '3√5, because 45 > 44'),
    ],
    hints: ['3 = √9. How can you write 3√5 as one root?', 'Square the number in front and multiply it under the root.'],
    slips: [slip('first', '15', 'The 3 goes under the root as 3² = 9: 9 · 5.')],
    back: ['2√3 written as one root is…', ['√12', '√6'], '√12'],
    example: 'ex-coefficient',
    solution: {
      headline: 'Compare under one root.',
      reasoning: ['3√5 = √9 · √5 = √45 and 2√11 = √4 · √11 = √44.', '45 > 44, so 3√5 is larger.'],
      answerSummary: '45; 44; 3√5',
      commonError: 'Comparing the numbers in front, or the radicands, alone: they must be compared together.',
    },
  }),
  item({
    id: `${H}-prh-3`,
    alignment: teks('A.11A', 'A.1A'),
    taskType: 'application',
    dok: 3,
    band: 4,
    prompt: tex`Honors. A rectangle is $\sqrt{50}$ cm long and $\sqrt{8}$ cm wide. Complete the table with each side in simplest form, then find the rectangle’s exact area and exact perimeter.`,
    table: {
      columns: [{ key: 'side', label: 'Side' }, { key: 'exact', label: 'Length (cm)' }, { key: 'simplest', label: 'Simplest form' }],
      rows: [{ side: 'Length', exact: '√50', simplest: '?' }, { side: 'Width', exact: '√8', simplest: '?' }],
    },
    steps: ['Simplify each side.', 'Multiply the sides for the area.', 'Add all four sides for the perimeter.'],
    responses: [
      simplest('length', 'Length in simplest form', '5√2'),
      simplest('width', 'Width in simplest form', '2√2'),
      number('area', 'Area (cm²)', '20'),
      simplest('perimeter', 'Perimeter (cm)', '14√2'),
    ],
    hints: ['Area: one root of the product. Is it a perfect square?', 'Perimeter: simplify each side first. √50 and √8 both have √2 left over.'],
    slips: [slip('perimeter', '2√58', 'You cannot add radicands. Simplify each side, then add like radicals.')],
    back: ['3√2 + 4√2 equals…', ['7√2', '7√4'], '7√2'],
    example: 'ex-product-root',
    solution: {
      headline: 'Multiply for area; simplify, then add for perimeter.',
      reasoning: ['Area = √50 · √8 = √400 = 20 cm².', '√50 = 5√2 and √8 = 2√2, so the perimeter is 2(5√2 + 2√2) = 14√2 cm.'],
      answerSummary: '20 cm²; 14√2 cm',
      commonError: 'Adding radicands, √50 + √8 = √58: only like radicals add, by their coefficients.',
    },
  }),
  withOwnHint('Simplify each radical first. Both have the same number left under the root: what do you multiply?', auditedCcmrQuestion({
    documentId: 'mm_sat_A_11A_challenge_2_radical-product-shared-core_v21',
    questionId: `${H}-prh-4`,
    scaffold: { prompt: 'Let’s back up. √5 · √5 equals…', options: ['5', '25'], correct: '5' },
    commonError: 'Forgetting that √m · √m = m, or squaring it again.',
    optionRationales: {
      answer: [
        'Right: √{{rad1}} · √{{rad2}} = {{a}}√{{m}} · {{b}}√{{m}} = {{a}} · {{b}} · {{m}}.',
        'This drops the √{{m}} · √{{m}} = {{m}}: it multiplies only {{a}} · {{b}}.',
        'This multiplies {{m}} in twice: √{{m}} · √{{m}} is {{m}}, not {{m}}².',
        'This is the first radicand, {{rad1}}: no square root was taken.',
      ],
    },
  })),
  withOwnHint('Simplify each radical to a number times √m. How do like radicals add?', auditedCcmrQuestion({
    documentId: 'mm_sat_A_11A_challenge_3_radical-coefficient-parameter_v21',
    questionId: `${H}-prh-5`,
    scaffold: { prompt: 'Let’s back up. 2√3 + 5√3 equals…', options: ['7√3', '7√6'], correct: '7√3' },
    commonError: 'Adding the radicands instead of simplifying and adding coefficients.',
    optionRationales: {
      answer: [
        'Right: √{{rad1}} = {{a}}√{{m}} and √{{rad2}} = {{b}}√{{m}}, so k = {{a}} + {{b}}.',
        'This subtracts: the problem adds the two radicals.',
        'This multiplies the coefficients: like radicals add their coefficients.',
        'This doubles the first coefficient: the second radical is {{b}}√{{m}}, not {{a}}√{{m}}.',
      ],
    },
  })),
];

/* ------------------------------------------------------- Exit Ticket */

const dol = (P) => [
  exitItem({
    id: `${P}-dol-1`,
    alignment: T,
    dok: 1,
    band: 2,
    prompt: tex`Simplify $\sqrt{ {{N}} }$.`,
    steps: ['Find the largest perfect-square factor.', 'Take it out of the root.'],
    responses: [simplest('simplified', 'Simplified', '{{k}}√{{m}}')],
    solution: {
      headline: 'Largest perfect square out.',
      reasoning: ['{{N}} = {{k2}} · {{m}}.', '√{{N}} = {{k}}√{{m}}.'],
      answerSummary: '{{k}}√{{m}}',
      commonError: 'Leaving a perfect-square factor under the root.',
    },
    generator: {
      parameters: { k: { type: 'int', min: 2, max: 9 }, m: { type: 'choice', values: [2, 3, 5, 6, 7] } },
      derived: { k2: 'k*k', N: 'k*k*m' },
    },
  }),
  exitItem({
    id: `${P}-dol-2`,
    alignment: T,
    dok: 2,
    band: 2,
    prompt: tex`Multiply and simplify $\sqrt{ {{u}} } \cdot \sqrt{ {{v}} }$.`,
    steps: ['Multiply under one root.', 'Simplify the root.'],
    responses: [simplest('simplified', 'Simplified', '{{c}}√{{gh}}')],
    solution: {
      headline: 'One root, then simplify.',
      reasoning: ['√({{u}} · {{v}}) = √{{uv}}.', '{{uv}} = {{c2}} · {{gh}}, so the result is {{c}}√{{gh}}.'],
      answerSummary: '{{c}}√{{gh}}',
      commonError: 'Adding the radicands instead of multiplying.',
    },
    generator: {
      parameters: { c: { type: 'choice', values: [2, 3, 5] }, g: { type: 'choice', values: [2, 3, 5, 7, 11] }, h: { type: 'choice', values: [2, 3, 5, 7, 11] } },
      derived: { u: 'c*g', v: 'c*h', uv: 'c*c*g*h', c2: 'c*c', gh: 'g*h' },
      constraints: ['g != h', 'c != g', 'c != h'],
    },
  }),
  exitItem({
    id: `${P}-dol-3`,
    alignment: T,
    dok: 2,
    band: 2,
    prompt: tex`Simplify $\sqrt{\dfrac{ {{top}} }{ {{d2}} }}$.`,
    steps: ['Split the root over the numerator and the denominator.', 'Simplify each root.'],
    responses: [simplest('simplified', 'Simplified', '{{k}}√{{m}}/{{d}}')],
    solution: {
      headline: 'Split, then simplify.',
      reasoning: ['√{{top}} / √{{d2}} = √{{top}} / {{d}}.', '√{{top}} = {{k}}√{{m}}.'],
      answerSummary: '{{k}}√{{m}}/{{d}}',
      commonError: 'Leaving a perfect-square factor in the numerator.',
    },
    generator: {
      parameters: { k: { type: 'int', min: 2, max: 5 }, d: { type: 'int', min: 3, max: 9 }, m: { type: 'choice', values: [2, 3, 5, 7] } },
      derived: { top: 'k*k*m', d2: 'd*d' },
      constraints: ['gcd(k, d) == 1'],
    },
  }),
];

/* ------------------------------------------------------------ the files */

const assignment = (honors) => ({
  title: `Rewriting Square Roots${honors ? ' Honors' : ''} (M4 T1 L4)`,
  courseId: 'algebra1',
  folder: FOLDER,
  instructionalPurpose: 'lesson',
  gradingPurpose: 'classwork',
  essentialQuestion: 'How can you rewrite a square root so that no perfect square is left under the root?',
  instructions: 'Rewriting square roots, in one class period. Each new kind of question opens a short worked example first: in the colour code, green is the perfect square that comes out of the root, purple is what stays in, and red marks a pair that leaves. Build the simplifying steps in the Radical Workshop when a question opens it. You have 3 tries on each Warm-Up, Classwork and Practice question, with hints. Write every answer in simplest form. The Exit Ticket is one try with no hints.',
  teacherNotes: `Algebra I Module 4 Topic 1 Lesson 4 (TEKS A.11A), one 45-minute session in the slides; with the Warm-Up, Practice and Exit Ticket it fills the 90-minute period. Warm-Up closes the gaps Bluebonnet assumes: the perfect squares, the largest perfect-square factor of a number, and which whole numbers a square root lies between. Classwork follows the slides: Isaiah's √20 = 10, Avery's Product Property, extracting perfect squares (√50 and 3√20 in the Radical Workshop, which asks for the perfect square and the leftover before the answer), prime factorization (√126, √600), the Quotient Property, and Talk the Talk's simplest-form sort. Each Classwork question opens its own colour-coded worked example. Answers are graded in simplest form: √75 is not accepted for 5√3.${honors ? ' Honors version: the same lesson with three DOK 3 items in Practice (the smallest n that makes √(cn) whole, comparing 3√5 and 2√11 without a calculator, and a rectangle\'s exact area and perimeter) and two audited Digital SAT items from the CCMR bank, so it is ready as written.' : ''} Pacing: Warm-Up 10, Classwork 50, Practice 20, Exit Ticket 10 minutes. Warm-Up and Exit Ticket are generated per student and back Recovery.`,
});

const P = 'm4t1l4';
const H = 'm4t1l4h';

const lesson = (honors) => {
  const prefix = honors ? H : P;
  return {
    schemaVersion: 5,
    assignment: assignment(honors),
    variantPolicy: clone(VARIANT_POLICY),
    lessonSupports: { examples: clone(EXAMPLES) },
    sections: [
      { id: 'warmup', role: 'warmup', title: 'Warm-Up — Perfect Squares and Estimating', recommendedMinutes: 10, questions: warmup(prefix) },
      { id: 'classwork', role: 'classwork', title: 'Classwork — Rewriting Square Roots', recommendedMinutes: 50, questions: classwork(prefix) },
      { id: 'practice', role: 'practice', title: honors ? 'Practice — Simplifying Square Roots, with Honors Extension and College-Readiness' : 'Practice — Simplifying Square Roots', recommendedMinutes: 20, questions: honors ? [...practiceRegular(prefix), ...honorsAdditions(prefix)] : practiceRegular(prefix) },
      { id: 'dol', role: 'dol', title: 'Exit Ticket (DOL) — Rewriting Square Roots', recommendedMinutes: 10, questions: dol(prefix) },
    ],
  };
};

export const L4_REGULAR = {
  file: 'teacher-import-jsons/algebra1-module4/T1_L4_Rewriting_Square_Roots.json',
  lesson: lesson(false),
};

export const L4_HONORS = {
  file: 'teacher-import-jsons/algebra1-module4/T1_L4_Rewriting_Square_Roots_Honors.json',
  lesson: lesson(true),
};
