#!/usr/bin/env node
/*
 * ALGEBRA I AND ALGEBRA I HONORS · DOL #5 STAAR FORMAT PRACTICE.
 *
 *   node scripts/content/build-algebra1-dol5-staar-formats.mjs
 *
 * Writes teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_STAAR_Format_Practice.json
 * and Algebra1_DOL5_STAAR_Format_Practice_Honors.json. This file is the source
 * of both: edit a question here and run it again.
 * tests/platform/algebra1Dol5StaarFormatPractice.test.mjs fails if a committed
 * file is not exactly what this writes.
 *
 * Why: students take DOL #5 the week of Dec 7, 2026, and STAAR later. The DOL
 * #5 Review (PR #706) asks for typed answers and graphs only. The owner:
 * "Just trying to start getting them used to other formats." This assignment
 * practises the same nine TEKS (docs/plans/2026-12-04-staar-mode-and-dol5-review.md,
 * section 1) in the four formats PR #709 adds (the Answer Formats tool,
 * docs/platform/RESPONSE_FORMATS_TOOL.md), asked the way STAAR asks them
 * (section 2 of the plan): "select TWO" equations or statements, drop-downs
 * that complete a sentence, tiles moved into the boxes of an inequality, a
 * system or a fraction, and a table with one choice per row.
 *
 * Every question uses one of those formats; there is no plain multiple
 * choice and nothing typed. Every distractor is one real mistake, and the
 * question names it: a `misconceptions` entry the student hears on a miss
 * (drop-downs, tiles and multiselect, matched on the exact wrong choice), an
 * `attemptFeedback` line (match tables, whose rows only say which column was
 * chosen), and the worked solution's "Why not the others" step.
 *
 * Every question is an assignment-local Question Family (`generator`), so
 * each student gets their own numbers. The constraints keep every answer a
 * whole number (or a fraction where the question is about one), keep every
 * choice different from every other, and keep every distractor wrong. The
 * family template puts numbers in drop-downs and tile banks from least to
 * greatest and shuffles options, rows and word choices for each version
 * (functions/shared/toolMath/responseFormats/responseFormatsChoiceOrder.mjs),
 * so the right answer is not in the same place for everyone.
 *
 * Answer Formats has no stimulus table or graph yet, so the data a question
 * needs is written in its prompt.
 */
import '../lib/operatorLoadGuard.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { plainMathText } from '../../functions/shared/toolMath/responseFormats/responseFormatsModel.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const DOL5_DIR = 'teacher-import-jsons/algebra1-dol5';
export const REGULAR_FILE = `${DOL5_DIR}/Algebra1_DOL5_STAAR_Format_Practice.json`;
export const HONORS_FILE = `${DOL5_DIR}/Algebra1_DOL5_STAAR_Format_Practice_Honors.json`;
export const README_FILE = `${DOL5_DIR}/README_STAAR_Format_Practice.md`;

/** The four formats, by the studentActions that ask for them. */
export const FORMATS = Object.freeze({
  selectMultiple: 'multiselect',
  chooseFromDropdown: 'drop-downs in a sentence',
  placeTiles: 'tiles into boxes',
  matchTableGrid: 'match table',
});

const teks = (primary, ...secondary) => [
  { framework: 'teks', code: primary, role: 'primary' },
  ...secondary.map((code) => ({ framework: 'teks', code, role: 'secondary' })),
];
const family = { scope: 'assignment' };
const clone = (value) => JSON.parse(JSON.stringify(value));
const usd = (amount) => `$\\$${amount}$`;

/*
 * A label as the grader records it (plainMathText), with its placeholders
 * kept, so a misconception entry written here matches the filled choice.
 */
export const plainTemplate = (label) => {
  const held = [];
  const masked = String(label).replace(/\{\{[^}]+\}\}/g, (match) => { held.push(match); return `§${held.length - 1}§`; });
  return plainMathText(masked).replace(/§(\d+)§/g, (match, index) => held[Number(index)]);
};

/*
 * A multiselect records one part, the chosen labels joined by " | " in the
 * order chosen. A single mistake is one right choice and this wrong one, in
 * either order.
 */
const pairedWith = (options, correctIds, wrongId) => {
  const label = (id) => plainTemplate(options.find((option) => option.id === id).label);
  return correctIds.flatMap((id) => [`${label(id)} | ${label(wrongId)}`, `${label(wrongId)} | ${label(id)}`]);
};
const multiselectMisconceptions = (options, correctIds, messages) => Object.entries(messages)
  .map(([wrongId, message]) => ({ match: pairedWith(options, correctIds, wrongId), message }));

/* ----------------------------------------------------------- the questions */

// 1 · A.2A · tiles · the range of a leaking tank as an inequality
// ([ ] [ ] y [ ] [ ] with reusable tiles). The tank leaks slowly (one gallon
// every few minutes) and is refilled before it is empty, so neither endpoint
// is always the least or the greatest number among the tiles: the minutes can
// be more or fewer than the gallons.
const q01 = {
  questionId: 'dol5-staar-q01',
  standard: 'A.2A',
  alignments: teks('A.2A'),
  studentActions: ['placeTiles'],
  dok: 2,
  difficultyBand: 2,
  prompt: 'A tank holds {{W}} gallons of water. It leaks 1 gallon every {{k}} minutes, and it is refilled when {{R}} gallons are left, after {{T}} minutes. Let $y$ be the number of gallons in the tank $x$ minutes after it starts leaking, until it is refilled. Complete the inequality that describes the range of this situation.',
  tiles: [
    { id: 'zero', label: '$0$' },
    { id: 'left', label: '${{R}}$' },
    { id: 'full', label: '${{W}}$' },
    { id: 'time', label: '${{T}}$' },
    { id: 'rate', label: '${{k}}$' },
    { id: 'le', label: '≤' },
    { id: 'lt', label: '<' },
  ],
  reuseTiles: true,
  lines: ['[[lo]] [[op1]] $y$ [[op2]] [[hi]]'],
  boxes: [
    { id: 'lo', label: 'Least value of y', correctTile: 'left' },
    { id: 'op1', label: 'First symbol', correctTile: 'le' },
    { id: 'op2', label: 'Second symbol', correctTile: 'le' },
    { id: 'hi', label: 'Greatest value of y', correctTile: 'full' },
  ],
  misconceptions: [
    { match: ['0'], message: 'The tank is refilled when {{R}} gallons are left, so it never holds less than {{R}} gallons. The least value of y is {{R}}, not 0.' },
    { match: ['{{T}}'], message: '{{T}} is the number of minutes until the tank is refilled. Minutes are x-values, so {{T}} belongs to the domain. The range is about y, the gallons in the tank.' },
    { match: ['{{k}}'], message: '{{k}} is the number of minutes for each gallon that leaks: a rate, not an amount of water. The range is the amounts of water in the tank.' },
    { match: ['<'], message: 'The tank holds exactly {{W}} gallons at the start and exactly {{R}} gallons when it is refilled. Both amounts happen, so use ≤ at both ends, not <.' },
  ],
  attemptFeedback: [
    'Check that each number in your inequality is an amount of water, not a time or a rate, and that it reads from least to greatest.',
    'The tank is full at the start and holds {{R}} gallons when it is refilled: are both of those amounts included?',
  ],
  hints: [
    'The range is about y: the number of gallons in the tank, not the time.',
    'What is the most water the tank holds? What is the least, just before it is refilled?',
    'The tank holds {{W}} gallons at the start and {{R}} gallons at the end. Both of those amounts happen, so use ≤ at both ends.',
  ],
  scaffold: {
    prompt: 'Let’s back up. In this situation, y stands for…',
    options: ['the gallons of water in the tank', 'the minutes that have passed'],
    correct: 'the gallons of water in the tank',
  },
  solutionReview: {
    headline: '{{R}} ≤ y ≤ {{W}}',
    reasoning: [
      'The range is the set of y-values: the gallons of water in the tank.',
      'At the start (x = 0) the tank holds {{W}} gallons. After {{T}} minutes it holds {{R}} gallons and is refilled. Check: {{W}} − {{T}} ÷ {{k}} = {{R}}.',
      'The amount goes down steadily from {{W}} to {{R}}, so y can be any amount from {{R}} to {{W}}.',
      'Both endpoints happen, so both symbols are ≤: {{R}} ≤ y ≤ {{W}}.',
      'Why not the others: the tank never gets down to 0 gallons. {{T}} is a time, so it belongs to the domain, 0 ≤ x ≤ {{T}}. {{k}} is a rate, not an amount of water. Using < would leave out the full tank and the last {{R}} gallons.',
    ],
    answerSummary: '{{R}} ≤ y ≤ {{W}}',
    commonError: 'Using {{T}} as an endpoint of the range. {{T}} counts minutes, which are x-values, so it belongs to the domain, not the range.',
  },
  generator: {
    parameters: {
      W: { type: 'int', min: 20, max: 60, step: 5 },
      R: { type: 'int', min: 5, max: 50, step: 5 },
      k: { type: 'int', min: 2, max: 4 },
    },
    derived: { T: '(W - R)*k' },
    constraints: ['W - R >= 5', '(W - R)*k != W', '(W - R)*k != R'],
  },
  questionFamily: family,
};

// 2 · A.2C · multiselect · two equations for the line through four points
// (a linear function from values; "Select TWO").
const q02Options = [
  { id: 'a', label: '$f(x) = {{m|coef}}x {{b|signed}}$' },
  { id: 'b', label: '$f(x) = {{m|coef}}(x - 3) {{y3|signed}}$' },
  { id: 'c', label: '$f(x) = {{b|coef}}x {{m|signed}}$' },
  { id: 'd', label: '$f(x) = {{nm|coef}}x {{b|signed}}$' },
  { id: 'e', label: '$f(x) = {{m|coef}}(x + 3) {{y3|signed}}$' },
];
const q02 = {
  questionId: 'dol5-staar-q02',
  standard: 'A.2C',
  alignments: teks('A.2C', 'A.3A'),
  studentActions: ['selectMultiple'],
  dok: 2,
  difficultyBand: 3,
  prompt: 'A linear function $f$ has these values: $f(-2) = {{y1}}$, $f(1) = {{y2}}$, $f(3) = {{y3}}$, and $f(4) = {{y4}}$. Which two equations represent $f$?',
  options: q02Options,
  correctChoices: ['a', 'b'],
  selectCount: 2,
  misconceptions: multiselectMisconceptions(q02Options, ['a', 'b'], {
    c: 'One of your choices switches the slope and the y-intercept. The slope is the rate of change, {{m}}. The y-intercept is f(0) = {{b}}.',
    d: 'One of your choices has the wrong sign on the slope. Subtract the outputs and the inputs in the same order: (f(3) − f(1)) ÷ (3 − 1) = {{m}}.',
    e: 'One of your choices writes x + 3 in point-slope form. With the point (3, {{y3}}), the form is f(x) = m(x − 3) + f(3): subtract the point’s x-value.',
  }),
  attemptFeedback: [
    'Find the slope first, from two of the values, and then check each equation against a value you were given.',
    'Equations in different forms can be the same line. Substitute x = 1 into each choice: it must give {{y2}}.',
  ],
  hints: [
    'The slope is the change in f(x) divided by the change in x. Use f(1) and f(3).',
    'Use the slope and one value to find the y-intercept, f(0). Then look for that line in slope-intercept form.',
    'The other right equation is in point-slope form, f(x) = m(x − 3) + f(3). Check the sign inside the parentheses.',
  ],
  scaffold: {
    prompt: 'Let’s back up. From x = 1 to x = 3, the change in x is…',
    options: ['2', '1'],
    correct: '2',
  },
  solutionReview: {
    headline: 'f(x) = {{m|coef}}x {{b|signed}} and f(x) = {{m|coef}}(x − 3) {{y3|signed}}',
    reasoning: [
      'Slope from x = 1 to x = 3: ({{y3}} − {{y2|paren}}) ÷ (3 − 1) = {{m}}. Check with x = 3 to x = 4: {{y4}} − {{y3|paren}} = {{m}}.',
      'The y-intercept: f(1) = {{y2}}, so f(0) = {{y2}} − {{m|paren}} = {{b}}. In slope-intercept form, f(x) = {{m|coef}}x {{b|signed}}.',
      'In point-slope form with the point (3, {{y3}}): f(x) = {{m|coef}}(x − 3) {{y3|signed}}. Multiplying it out gives the same line.',
      'Why not the others: f(x) = {{b|coef}}x {{m|signed}} switches the slope and the y-intercept. f(x) = {{nm|coef}}x {{b|signed}} has the slope’s sign wrong. f(x) = {{m|coef}}(x + 3) {{y3|signed}} uses x + 3, which is the point (−3, {{y3}}), not (3, {{y3}}).',
    ],
    answerSummary: 'f(x) = {{m|coef}}x {{b|signed}} and f(x) = {{m|coef}}(x − 3) {{y3|signed}}',
    commonError: 'Writing x + 3 in point-slope form for the point (3, {{y3}}). Point-slope form subtracts the point’s x-value: x − 3.',
  },
  generator: {
    parameters: {
      m: { type: 'int', min: -5, max: 5, exclude: [-1, 0, 1] },
      b: { type: 'int', min: -9, max: 9, exclude: [0] },
    },
    derived: { y1: '-2*m + b', y2: 'm + b', y3: '3*m + b', y4: '4*m + b', nm: '-m' },
    constraints: ['m != b', 'y3 != 0'],
  },
  questionFamily: family,
};

// 3 · A.2I · tiles · build the system from a ticket sale (single-use tiles,
// some tiles are left over: the bags of popcorn are extra).
const q03 = {
  questionId: 'dol5-staar-q03',
  taskType: 'application',
  standard: 'A.2I',
  alignments: teks('A.2I'),
  studentActions: ['placeTiles'],
  dok: 2,
  difficultyBand: 3,
  // Neither night's price is always the higher one, the popcorn count can
  // fall anywhere among the numbers, and the goal can be more or less than
  // the money taken in, so every key moves among the tiles.
  prompt: `The drama club put on its play on Friday and Saturday and sold {{N}} tickets in all, for a total of ${usd('{{T}}')}. Friday tickets cost ${usd('{{a}}')} each, and Saturday tickets cost ${usd('{{s}}')} each. The club also sold {{C}} bags of popcorn, and its goal had been to raise ${usd('{{G}}')}. Let $x$ be the number of Friday tickets sold and $y$ be the number of Saturday tickets sold. Complete the system of equations that can be used to find $x$ and $y$.`,
  tiles: [
    { id: 'count', label: '${{N}}$' },
    { id: 'money', label: '${{T}}$' },
    { id: 'friday', label: '${{a}}$' },
    { id: 'saturday', label: '${{s}}$' },
    { id: 'popcorn', label: '${{C}}$' },
    { id: 'goal', label: '${{G}}$' },
  ],
  reuseTiles: false,
  lines: ['$x + y =$ [[tickets]]', '[[ap]] $x +$ [[sp]] $y =$ [[total]]'],
  boxes: [
    { id: 'tickets', label: 'Number of tickets', correctTile: 'count' },
    { id: 'ap', label: 'Coefficient of x', correctTile: 'friday' },
    { id: 'sp', label: 'Coefficient of y', correctTile: 'saturday' },
    { id: 'total', label: 'Total in dollars', correctTile: 'money' },
  ],
  misconceptions: [
    { match: ['{{C}}'], message: '{{C}} is the number of bags of popcorn, not tickets, so it is not part of the system: the club sold {{N}} tickets.' },
    { match: ['{{s}}'], message: 'x is the number of Friday tickets, so x is multiplied by the Friday price, {{a}}. Each Saturday ticket costs {{s}}, so {{s}} goes with y.' },
    { match: ['{{G}}'], message: '{{G}} dollars was the club’s goal, not the money it took in. The money equation equals the {{T}} dollars the tickets brought in.' },
    { match: ['{{T}}', '{{N}}'], message: 'One equation counts tickets and the other counts dollars. x + y is a number of tickets, so it equals {{N}}. The money equation equals {{T}} dollars.' },
  ],
  attemptFeedback: [
    'Write one equation about the number of tickets and one about the money. Check that each number in an equation is the same kind of quantity.',
    'Not every number in the story belongs in the system.',
  ],
  hints: [
    'One equation counts tickets. Friday tickets plus Saturday tickets is the number sold.',
    'The other equation counts money: (price of a Friday ticket)·x + (price of a Saturday ticket)·y = total dollars.',
    'The bags of popcorn are not tickets: they are not part of either equation.',
  ],
  scaffold: {
    prompt: 'Let’s back up. In the equation x + y = ?, the right side is…',
    options: ['the number of tickets sold', 'the total amount of money'],
    correct: 'the number of tickets sold',
  },
  solutionReview: {
    headline: 'x + y = {{N}} and {{a}}x + {{s}}y = {{T}}',
    reasoning: [
      'Tickets: Friday tickets plus Saturday tickets is the number sold, so x + y = {{N}}.',
      'Money: each Friday ticket brings in {{a}} dollars and each Saturday ticket {{s}} dollars, so {{a}}x + {{s}}y = {{T}}.',
      'The system is x + y = {{N}} and {{a}}x + {{s}}y = {{T}}. (It is solved by x = {{A}} Friday tickets and y = {{S}} Saturday tickets.)',
      'Why not the others: {{C}} is the number of bags of popcorn, not tickets sold. Putting {{s}} with x would mean Friday tickets cost {{s}}. Putting {{T}} in the ticket equation mixes a number of dollars with a number of tickets, and {{G}} dollars was only the goal.',
    ],
    answerSummary: 'x + y = {{N}}; {{a}}x + {{s}}y = {{T}}',
    commonError: 'Using the {{C}} bags of popcorn as the number of tickets. The club sold {{N}} tickets, and that is what x + y counts.',
  },
  generator: {
    parameters: {
      a: { type: 'int', min: 5, max: 12 },
      s: { type: 'int', min: 5, max: 12 },
      A: { type: 'int', min: 20, max: 60, step: 10 },
      S: { type: 'int', min: 25, max: 65, step: 10 },
      C: { type: 'int', min: 30, max: 150, step: 40 },
      G: { type: 'int', min: 300, max: 1500, step: 200 },
    },
    derived: { N: 'A + S', T: 'a*A + s*S' },
    constraints: ['a != s', 'A + S != C', 'a*A + s*S != G'],
  },
  questionFamily: family,
};

// 4 · A.3A · drop-downs · slope from standard form and
// what it says about the line.
const fracLabel = (sign, top, bottom) => `$${sign}\\frac{ {{${top}}} }{ {{${bottom}}} }$`;
const q04 = {
  questionId: 'dol5-staar-q04',
  standard: 'A.3A',
  alignments: teks('A.3A', 'A.3C'),
  studentActions: ['chooseFromDropdown'],
  dok: 2,
  difficultyBand: 2,
  prompt: 'A line has the equation ${{A}}x + {{B}}y = {{C}}$.',
  sentences: [
    'The slope of the line is [[slope]].',
    'From left to right, the line [[direction]].',
  ],
  dropdowns: [
    {
      id: 'slope',
      label: 'The slope',
      options: [
        { id: 'right', label: fracLabel('-', 'A', 'B') },
        { id: 'sign', label: fracLabel('', 'A', 'B') },
        { id: 'flip', label: fracLabel('-', 'B', 'A') },
        { id: 'intercept', label: fracLabel('', 'C', 'B') },
      ],
      correctOption: 'right',
    },
    {
      id: 'direction',
      label: 'How the line goes',
      options: [
        { id: 'rises', label: 'rises' },
        { id: 'falls', label: 'falls' },
        { id: 'flat', label: 'is horizontal' },
      ],
      correctOption: 'falls',
    },
  ],
  misconceptions: [
    { match: [plainTemplate(fracLabel('', 'A', 'B'))], message: 'That slope has the wrong sign. Subtract {{A}}x from both sides before you divide by {{B}}: y = −({{A}}/{{B}})x + {{C}}/{{B}}.' },
    { match: [plainTemplate(fracLabel('-', 'B', 'A'))], message: 'That slope is upside down. Solve for y by dividing by {{B}}, the coefficient of y: the slope is −{{A}}/{{B}}.' },
    { match: [plainTemplate(fracLabel('', 'C', 'B'))], message: '{{C}}/{{B}} is the y-intercept, the constant term once the equation is solved for y. The slope is the coefficient of x.' },
    { match: ['rises'], message: 'Both coefficients are positive, but that does not make the slope positive. Solved for y, the coefficient of x is negative, so the line falls.' },
  ],
  attemptFeedback: [
    'Solve the equation for y first. The slope is the number multiplied by x.',
    'A negative slope falls from left to right. A positive slope rises.',
  ],
  hints: [
    'Get y by itself: subtract {{A}}x from both sides.',
    'Then divide every term by {{B}}.',
    'In y = mx + b the slope is m. Is it positive or negative?',
  ],
  scaffold: {
    prompt: 'Let’s back up. To solve {{A}}x + {{B}}y = {{C}} for y, the first step is to…',
    options: ['subtract {{A}}x from both sides', 'divide both sides by {{A}}'],
    correct: 'subtract {{A}}x from both sides',
  },
  solutionReview: {
    headline: 'The slope is −{{A}}/{{B}}, and the line falls.',
    reasoning: [
      'Subtract {{A}}x from both sides: {{B}}y = −{{A}}x + {{C}}.',
      'Divide every term by {{B}}: y = −({{A}}/{{B}})x + {{C}}/{{B}}.',
      'The slope is the coefficient of x: −{{A}}/{{B}}. It is negative, so the line falls from left to right.',
      'Why not the others: {{A}}/{{B}} forgets the sign from subtracting {{A}}x. −{{B}}/{{A}} divides the wrong way. {{C}}/{{B}} is the y-intercept, not the slope.',
    ],
    answerSummary: 'slope −{{A}}/{{B}}; the line falls',
    commonError: 'Reading the slope as {{A}}/{{B}}. Moving {{A}}x to the other side makes it −{{A}}x, so the slope is negative.',
  },
  generator: {
    parameters: {
      A: { type: 'int', min: 2, max: 9 },
      B: { type: 'int', min: 2, max: 9 },
      C: { type: 'int', min: 2, max: 30 },
    },
    constraints: ['gcd(A, B) == 1', 'A != B', 'gcd(C, B) == 1', 'C != A'],
  },
  questionFamily: family,
};

// 5 · A.3C · match table · zero, intercepts and slope from f(x) = mx + b
// (STAAR's true/false table; partial credit per row, as a 2-point item).
const q05 = {
  questionId: 'dol5-staar-q05',
  standard: 'A.3C',
  alignments: teks('A.3C'),
  studentActions: ['matchTableGrid'],
  dok: 2,
  difficultyBand: 2,
  partialCredit: 'perPart',
  prompt: 'Consider the linear function $f(x) = {{m|coef}}x {{b|signed}}$. Is each statement about $f$ true or false?',
  rowHeader: 'Statement',
  columns: ['True', 'False'],
  rows: [
    { id: 'zero', label: 'The zero of $f$ is ${{z}}$.', correctColumn: 'True' },
    { id: 'yint', label: 'The $y$-intercept of the graph is $(0, {{b}})$.', correctColumn: 'True' },
    { id: 'xflip', label: 'The $x$-intercept of the graph is $(0, {{z}})$.', correctColumn: 'False' },
    { id: 'slope', label: 'The slope of the graph is ${{b}}$.', correctColumn: 'False' },
    { id: 'zeroB', label: 'The zero of $f$ is ${{b}}$.', correctColumn: 'False' },
  ],
  attemptFeedback: [
    'Three mix-ups to check for: the zero is the x-value where f(x) = 0, not the y-intercept; an x-intercept is written (x, 0), with 0 second; and the slope is the number multiplied by x, not the constant.',
    'Test the zero: substitute it for x. Does f(x) come out to 0?',
  ],
  hints: [
    'The y-intercept is where x = 0. In f(x) = mx + b it is (0, b).',
    'The zero is the x-value that makes f(x) = 0. Solve {{m}}x {{b|signed}} = 0.',
    'An x-intercept is a point on the x-axis, so its y-coordinate is 0: (zero, 0).',
  ],
  scaffold: {
    prompt: 'Let’s back up. A zero of f is the value of x that makes…',
    options: ['f(x) = 0', 'x = 0'],
    correct: 'f(x) = 0',
  },
  solutionReview: {
    headline: 'True: the zero is {{z}}, and the y-intercept is (0, {{b}}). The other three are false.',
    reasoning: [
      'y-intercept: f(0) = {{b}}, so the graph crosses the y-axis at (0, {{b}}). True.',
      'Zero: {{m}}x {{b|signed}} = 0 gives {{m}}x = {{nb}}, so x = {{z}}. "The zero is {{z}}" is true, and "the zero is {{b}}" is false: {{b}} is the y-intercept’s value.',
      'The x-intercept is ({{z}}, 0), on the x-axis. (0, {{z}}) is a point on the y-axis, so that statement is false.',
      'The slope is {{m}}, the coefficient of x. {{b}} is the constant term, so "the slope is {{b}}" is false.',
    ],
    answerSummary: 'True, True, False, False, False (zero {{z}}; y-intercept (0, {{b}}))',
    commonError: 'Writing the x-intercept as (0, {{z}}). On the x-axis y is 0, so the x-intercept is ({{z}}, 0).',
  },
  generator: {
    parameters: {
      m: { type: 'int', min: -4, max: 4, exclude: [-1, 0, 1] },
      z: { type: 'int', min: -6, max: 6, exclude: [0] },
    },
    derived: { b: '-m*z', nb: 'm*z' },
    constraints: ['b != m'],
  },
  questionFamily: family,
};

// 6 · A.3C · multiselect · the intercepts of a line in standard form.
const q06Options = [
  { id: 'a', label: 'The $x$-intercept is $({{p}}, 0)$.' },
  { id: 'b', label: 'The $y$-intercept is $(0, {{q}})$.' },
  { id: 'c', label: 'The $x$-intercept is $(0, {{p}})$.' },
  { id: 'd', label: 'The $y$-intercept is $(0, {{C}})$.' },
  { id: 'e', label: 'The $x$-intercept is $({{q}}, 0)$.' },
];
const q06 = {
  questionId: 'dol5-staar-q06',
  standard: 'A.3C',
  alignments: teks('A.3C'),
  studentActions: ['selectMultiple'],
  dok: 2,
  difficultyBand: 3,
  prompt: 'A line has the equation ${{A|coef}}x {{B|signed}}y = {{C}}$. Which two statements about the line are true?',
  options: q06Options,
  correctChoices: ['a', 'b'],
  selectCount: 2,
  misconceptions: multiselectMisconceptions(q06Options, ['a', 'b'], {
    c: 'One of your choices writes the x-intercept as (0, {{p}}). A point on the x-axis has y = 0, so the x-intercept is ({{p}}, 0).',
    d: 'One of your choices stops at {{B}}y = {{C}}. Divide by {{B}} to finish: y = {{q}}, so the y-intercept is (0, {{q}}).',
    e: 'One of your choices mixes up the intercepts. Set y = 0 to find the x-intercept and x = 0 to find the y-intercept.',
  }),
  attemptFeedback: [
    'For the x-intercept, set y = 0 and solve. For the y-intercept, set x = 0 and solve.',
    'An x-intercept is written (x, 0) and a y-intercept is written (0, y).',
  ],
  hints: [
    'The x-intercept is where y = 0. Substitute 0 for y and solve for x.',
    'The y-intercept is where x = 0. Substitute 0 for x and solve for y.',
    'With x = 0 the equation is {{B}}y = {{C}}. Divide both sides by {{B}}.',
  ],
  scaffold: {
    prompt: 'Let’s back up. To find the x-intercept, substitute…',
    options: ['y = 0', 'x = 0'],
    correct: 'y = 0',
  },
  solutionReview: {
    headline: 'The x-intercept is ({{p}}, 0) and the y-intercept is (0, {{q}}).',
    reasoning: [
      'x-intercept: set y = 0. Then {{A}}x = {{C}}, so x = {{p}}. The point is ({{p}}, 0).',
      'y-intercept: set x = 0. Then {{B}}y = {{C}}, so y = {{q}}. The point is (0, {{q}}).',
      'Why not the others: (0, {{p}}) puts the x-intercept on the y-axis. (0, {{C}}) forgets to divide by {{B}}. ({{q}}, 0) uses the y-intercept’s value for the x-intercept.',
    ],
    answerSummary: 'x-intercept ({{p}}, 0); y-intercept (0, {{q}})',
    commonError: 'Stopping at {{B}}y = {{C}} and calling (0, {{C}}) the y-intercept. Divide by {{B}}: y = {{q}}.',
  },
  generator: {
    parameters: {
      p: { type: 'int', min: -9, max: 9, exclude: [-1, 0, 1] },
      q: { type: 'int', min: 2, max: 9 },
    },
    derived: { g: 'gcd(p, q)', A: 'q / gcd(p, q)', B: 'p / gcd(p, q)', C: 'p*q / gcd(p, q)' },
    constraints: ['p != q', 'abs(p) / gcd(p, q) != 1'],
  },
  questionFamily: family,
};

// 7 · A.5A · drop-down · variables on both sides with the distributive
// property. q stays at most 8 on purpose (review on #712): keep it so.
const q07 = {
  questionId: 'dol5-staar-q07',
  standard: 'A.5A',
  alignments: teks('A.5A'),
  studentActions: ['chooseFromDropdown'],
  dok: 2,
  difficultyBand: 3,
  // c is a − 1 or a + 1, so the x-term left after collecting is x or −x and
  // the solution is positive or negative: with the drop-down's numbers in
  // order, the key is not always the least (or the greatest) choice.
  prompt: 'Solve the equation ${{a}}(x + {{p}}) = {{c}}(x + {{q}})$.',
  sentence: 'The solution is $x =$ [[solution]].',
  dropdowns: [{
    id: 'solution',
    label: 'The solution',
    options: [
      { id: 'right', label: '${{x0}}$' },
      { id: 'firstOnly', label: '${{w1}}$' },
      { id: 'addAp', label: '${{w2}}$' },
      { id: 'sign', label: '${{w3}}$' },
    ],
    correctOption: 'right',
  }],
  misconceptions: [
    { match: ['{{w1}}'], message: 'That answer multiplies only the x by {{a}} and by {{c}}. The distributive property multiplies every term in the parentheses: {{a}}(x + {{p}}) = {{a}}x + {{ap}}.' },
    { match: ['{{w2}}'], message: 'That answer adds {{ap}} to the other side. To move +{{ap}}, subtract {{ap}} from both sides: {{d|coef}}x = {{cq}} − {{ap}}.' },
    { match: ['{{w3}}'], message: 'That is the opposite of the solution. Check each sign as you collect the terms, and when the x-term is −x, multiply both sides by −1.' },
  ],
  attemptFeedback: [
    'Distribute on both sides first, and keep track of every sign.',
    'Check your answer: substitute it into both sides. They must be equal.',
  ],
  hints: [
    'Use the distributive property on both sides: {{a}}(x + {{p}}) and {{c}}(x + {{q}}).',
    '{{a}}x + {{ap}} = {{c}}x + {{cq}}. Subtract {{c}}x from both sides, then subtract {{ap}} from both sides.',
    'You get {{d|coef}}x = {{rhs}}. If the x-term is −x, multiply both sides by −1.',
  ],
  scaffold: {
    prompt: 'Let’s back up. {{a}}(x + {{p}}) is the same as…',
    options: ['{{a}}x + {{ap}}', '{{a}}x + {{p}}'],
    correct: '{{a}}x + {{ap}}',
  },
  solutionReview: {
    headline: 'x = {{x0}}',
    reasoning: [
      'Distribute: {{a}}x + {{ap}} = {{c}}x + {{cq}}.',
      'Subtract {{c}}x from both sides: {{d|coef}}x + {{ap}} = {{cq}}.',
      'Subtract {{ap}} from both sides: {{d|coef}}x = {{cq}} − {{ap}} = {{rhs}}, so x = {{x0}}.',
      'Check: {{a}}({{x0}} + {{p}}) = {{lhs}} and {{c}}({{x0}} + {{q}}) = {{lhs}}.',
      'Why not the others: {{w1}} comes from multiplying only x. {{w2}} comes from adding {{ap}} instead of subtracting it. {{w3}} has the wrong sign.',
    ],
    answerSummary: 'x = {{x0}}',
    commonError: 'Multiplying only the x: {{a}}x + {{p}} = {{c}}x + {{q}} gives x = {{w1}}. Multiply every term in the parentheses.',
  },
  generator: {
    parameters: {
      a: { type: 'int', min: 3, max: 7 },
      d: { type: 'choice', values: [-1, 1] },
      p: { type: 'int', min: 1, max: 9 },
      q: { type: 'int', min: 1, max: 9 },
    },
    derived: {
      c: 'a - d', ap: 'a*p', cq: '(a - d)*q', rhs: '(a - d)*q - a*p',
      x0: 'd*((a - d)*q - a*p)', w1: 'd*(q - p)', w2: 'd*((a - d)*q + a*p)', w3: '-d*((a - d)*q - a*p)',
      lhs: 'a*(d*((a - d)*q - a*p) + p)',
    },
    constraints: [
      '(a - d)*q - a*p != 0', 'q != p',
      'd*(q - p) != d*((a - d)*q - a*p)', 'd*(q - p) != -d*((a - d)*q - a*p)', 'd*(q - p) != d*((a - d)*q + a*p)',
    ],
  },
  questionFamily: family,
};

// 8 · A.5A · tiles · a rectangle's perimeter (two side lengths into two
// boxes; single-use tiles).
const q08 = {
  questionId: 'dol5-staar-q08',
  taskType: 'application',
  standard: 'A.5A',
  alignments: teks('A.5A'),
  studentActions: ['placeTiles'],
  dok: 2,
  difficultyBand: 3,
  // Either side can be the longer one, so the two keys do not always sit
  // in the same two places among the tiles (numbers are shown in order).
  prompt: 'A rectangular dog run has two sides that meet at a corner: one side is $x$ feet long, and the other is ${{n}}(x - {{d}})$ feet long. The fence around the dog run is {{S}} feet long. How long is each of those two sides?',
  tiles: [
    { id: 'x', label: '${{x0}}$' },
    { id: 'len', label: '${{L}}$' },
    { id: 'noN', label: '${{w1}}$' },
    { id: 'firstOnly', label: '${{w2}}$' },
    { id: 'half', label: '${{H}}$' },
    { id: 'perimeter', label: '${{S}}$' },
  ],
  reuseTiles: false,
  lines: ['The side $x$ is [[width]] feet.', 'The side ${{n}}(x - {{d}})$ is [[length]] feet.'],
  boxes: [
    { id: 'width', label: 'The side x, in feet', correctTile: 'x' },
    { id: 'length', label: 'The other side, in feet', correctTile: 'len' },
  ],
  misconceptions: [
    { match: ['{{w1}}'], message: '{{w1}} is x − {{d}}. The other side is {{n}}(x − {{d}}), so multiply by {{n}}.' },
    { match: ['{{w2}}'], message: '{{w2}} is {{n}}x − {{d}}. Multiply {{n}} by both terms in the parentheses: {{n}}({{x0}} − {{d}}).' },
    { match: ['{{H}}'], message: '{{H}} is the two sides added together, half of the fence. Each box asks for one side.' },
    { match: ['{{S}}'], message: '{{S}} feet is the whole fence, all four sides. Each box asks for one side.' },
  ],
  attemptFeedback: [
    'Write an equation: the four sides add up to the length of the fence. Solve it for x, then use x to find each side.',
    'The first side is x itself. The other side is {{n}}(x − {{d}}): substitute your x and multiply.',
  ],
  hints: [
    'A rectangle has two sides of each length: 2x + 2 · {{n}}(x − {{d}}) = {{S}}.',
    'Distribute and combine like terms: {{n2}}x − {{nd2}} = {{S}}.',
    'Solve for x. One side is x, and the other is {{n}}(x − {{d}}).',
  ],
  scaffold: {
    prompt: 'Let’s back up. The fence goes around the dog run, so its length is…',
    options: ['the sum of all four sides', 'the width times the length'],
    correct: 'the sum of all four sides',
  },
  solutionReview: {
    headline: 'The sides are {{x0}} feet and {{L}} feet',
    reasoning: [
      'The four sides add to the fence: 2x + 2 · {{n}}(x − {{d}}) = {{S}}.',
      'Distribute: 2x + {{n2a}}x − {{nd2}} = {{S}}, so {{n2}}x − {{nd2}} = {{S}}.',
      'Add {{nd2}} to both sides: {{n2}}x = {{Snd}}, so x = {{x0}}. The side x is {{x0}} feet.',
      'The other side = {{n}}({{x0}} − {{d}}) = {{n}}({{w1}}) = {{L}} feet. Check: 2 · {{x0}} + 2 · {{L}} = {{S}}.',
      'Why not the others: {{w1}} forgets to multiply by {{n}}. {{w2}} multiplies only x by {{n}}. {{H}} is the two sides together, and {{S}} is the whole fence.',
    ],
    answerSummary: 'x side {{x0}} feet; other side {{L}} feet',
    commonError: 'Stopping at x − {{d}} = {{w1}} for the other side. That side is {{n}}(x − {{d}}), so it is {{n}} · {{w1}} = {{L}}.',
  },
  generator: {
    parameters: {
      n: { type: 'int', min: 2, max: 3 },
      d: { type: 'int', min: 1, max: 8 },
      x0: { type: 'int', min: 4, max: 20 },
    },
    derived: {
      L: 'n*(x0 - d)', S: '2*(x0 + n*(x0 - d))', H: 'x0 + n*(x0 - d)', w1: 'x0 - d', w2: 'n*x0 - d',
      n2: '2*n + 2', n2a: '2*n', nd2: '2*n*d', Snd: '2*(x0 + n*(x0 - d)) + 2*n*d',
    },
    constraints: [
      'x0 > d', 'n*(x0 - d) != x0', 'x0 != n*x0 - d', 'n*x0 - d != x0 + n*(x0 - d)',
    ],
  },
  questionFamily: family,
};

// 9 · A.5C · match table · which ordered pairs are solutions of the system
// (the table STAAR uses: "In the solution set / Not in the solution set").
const q09 = {
  questionId: 'dol5-staar-q09',
  standard: 'A.5C',
  alignments: teks('A.5C'),
  studentActions: ['matchTableGrid'],
  dok: 2,
  difficultyBand: 3,
  prompt: 'Consider this system of equations: $y = {{m1|coef}}x {{b1|signed}}$ and ${{A|coef}}x {{B|signed}}y = {{C}}$. Is each ordered pair in the solution set of the system?',
  rowHeader: 'Ordered pair',
  columns: ['In the solution set', 'Not in the solution set'],
  rows: [
    { id: 'both', label: '$({{x0}}, {{y0}})$', correctColumn: 'In the solution set' },
    { id: 'swapped', label: '$({{y0}}, {{x0}})$', correctColumn: 'Not in the solution set' },
    { id: 'line1', label: '$({{px}}, {{py}})$', correctColumn: 'Not in the solution set' },
    { id: 'line2', label: '$({{qx}}, {{qy}})$', correctColumn: 'Not in the solution set' },
  ],
  attemptFeedback: [
    'A solution of a system makes BOTH equations true. A point that works in only one equation is not in the solution set.',
    'Substitute the first number for x and the second for y. Switching them gives a different point.',
  ],
  hints: [
    'Test each ordered pair in the first equation, then in the second.',
    'A pair is in the solution set only if it makes both equations true.',
    'Two lines with different slopes cross at exactly one point, so exactly one pair can be in the solution set.',
  ],
  scaffold: {
    prompt: 'Let’s back up. An ordered pair is a solution of a system when it makes…',
    options: ['both equations true', 'at least one equation true'],
    correct: 'both equations true',
  },
  solutionReview: {
    headline: 'Only ({{x0}}, {{y0}}) is in the solution set.',
    reasoning: [
      '({{x0}}, {{y0}}): first equation {{m1}}·{{x0|paren}} {{b1|signed}} = {{y0}} ✓; second {{A}}·{{x0|paren}} {{B|signed}}·{{y0|paren}} = {{C}} ✓. In the solution set.',
      '({{px}}, {{py}}) makes the first equation true but not the second, so it is not a solution of the system.',
      '({{qx}}, {{qy}}) makes the second equation true but not the first, so it is not a solution of the system.',
      '({{y0}}, {{x0}}) switches x and y. It is a different point, and it is not on both lines.',
    ],
    answerSummary: 'In: ({{x0}}, {{y0}}); not in: the other three',
    commonError: 'Choosing a point after testing only one equation. ({{px}}, {{py}}) is on the first line but not the second, so it is not a solution of the system.',
  },
  generator: {
    parameters: {
      x0: { type: 'int', min: -5, max: 5 },
      y0: { type: 'int', min: -5, max: 5 },
      m1: { type: 'int', min: -3, max: 3, exclude: [0] },
      A: { type: 'int', min: 1, max: 4 },
      B: { type: 'int', min: -4, max: 4, exclude: [-1, 0, 1] },
    },
    derived: {
      b1: 'y0 - m1*x0', C: 'A*x0 + B*y0', px: 'x0 + 1', py: 'y0 + m1', qx: 'x0 + B', qy: 'y0 - A',
    },
    constraints: [
      'x0 != y0', 'A + m1*B != 0', 'gcd(A, B) == 1', 'y0 - m1*x0 != 0', 'C != 0',
      // The switched pair is never one of the other rows.
      'y0 != x0 + 1 || x0 != y0 + m1', 'y0 != x0 + B || x0 != y0 - A',
    ],
  },
  questionFamily: family,
};

// 10 · A.5C · drop-downs · a real-world system (two prices,
// a number of items and a total).
const q10 = {
  questionId: 'dol5-staar-q10',
  taskType: 'application',
  standard: 'A.5C',
  alignments: teks('A.5C', 'A.2I'),
  studentActions: ['chooseFromDropdown'],
  dok: 2,
  difficultyBand: 3,
  prompt: `A bakery sold {{N}} pies and cakes in all, for a total of ${usd('{{T}}')}. Each pie costs ${usd('{{p}}')} and each cake costs ${usd('{{c}}')}. How many of each did the bakery sell?`,
  sentence: 'The bakery sold [[pies]] pies and [[cakes]] cakes.',
  dropdowns: [
    {
      id: 'pies',
      label: 'Number of pies',
      options: [{ id: 'right', label: '${{P}}$' }, { id: 'swap', label: '${{K}}$' }, { id: 'total', label: '${{N}}$' }, { id: 'half', label: '${{H}}$' }],
      correctOption: 'right',
    },
    {
      id: 'cakes',
      label: 'Number of cakes',
      options: [{ id: 'right', label: '${{K}}$' }, { id: 'swap', label: '${{P}}$' }, { id: 'total', label: '${{N}}$' }, { id: 'half', label: '${{H}}$' }],
      correctOption: 'right',
    },
  ],
  misconceptions: [
    { match: ['{{P}}', '{{K}}'], message: 'Those are the right two numbers in the wrong places. Check: {{P}} pies at {{p}} dollars and {{K}} cakes at {{c}} dollars make {{T}} dollars.' },
    { match: ['{{N}}'], message: '{{N}} is the number of pies and cakes together. Each drop-down asks for one kind.' },
    { match: ['{{H}}'], message: 'Splitting {{N}} in half assumes the bakery sold the same number of each. Check the money: it does not make {{T}} dollars.' },
  ],
  attemptFeedback: [
    'Write two equations: one for the number of items, one for the money. Then solve the system.',
    'Check your numbers in BOTH equations: they must add to {{N}} and make {{T}} dollars.',
  ],
  hints: [
    'Let x be the number of pies and y the number of cakes. Then x + y = {{N}}.',
    'The money equation is {{p}}x + {{c}}y = {{T}}.',
    'Solve the first equation for y and substitute it into the second.',
  ],
  scaffold: {
    prompt: 'Let’s back up. If x is the number of pies and y is the number of cakes, then x + y equals…',
    options: ['{{N}}', '{{T}}'],
    correct: '{{N}}',
  },
  solutionReview: {
    headline: '{{P}} pies and {{K}} cakes',
    reasoning: [
      'Let x be the pies and y the cakes: x + y = {{N}} and {{p}}x + {{c}}y = {{T}}.',
      'From the first equation, y = {{N}} − x. Substitute: {{p}}x + {{c}}({{N}} − x) = {{T}}.',
      'So {{cN}} − {{dc}}x = {{T}}, which gives {{dc}}x = {{dT}} and x = {{P}}. Then y = {{N}} − {{P}} = {{K}}.',
      'Check: {{p}}·{{P}} + {{c}}·{{K}} = {{T}} ✓.',
      'Why not the others: switching {{P}} and {{K}} gives the wrong amount of money. {{N}} is the total of both kinds. {{H}} assumes equal numbers of each.',
    ],
    answerSummary: '{{P}} pies; {{K}} cakes',
    commonError: 'Switching the two numbers. Check the money equation: {{P}} pies at {{p}} dollars each and {{K}} cakes at {{c}} dollars each make {{T}} dollars.',
  },
  generator: {
    parameters: {
      p: { type: 'int', min: 9, max: 15 },
      c: { type: 'int', min: 16, max: 25 },
      P: { type: 'int', min: 4, max: 20 },
      H: { type: 'int', min: 6, max: 18 },
    },
    derived: { K: '2*H - P', N: '2*H', T: 'p*P + c*(2*H - P)', cN: '2*c*H', dc: 'c - p', dT: '(c - p)*P' },
    constraints: ['2*H - P >= 4', 'P != 2*H - P', 'H != P'],
  },
  questionFamily: family,
};

// 11 · A.2I · multiselect · the two equations of a system from two purchases
// ("Select TWO").
const q11Options = [
  { id: 'a', label: '${{w1}}x + y = {{T1}}$' },
  { id: 'b', label: '${{w2}}x + {{b2}}y = {{T2}}$' },
  { id: 'c', label: '$x + {{w1}}y = {{T1}}$' },
  { id: 'd', label: '${{w2}}x + {{b2}}y = {{T1}}$' },
  { id: 'e', label: '${{b2}}x + {{w2}}y = {{T2}}$' },
];
const q11 = {
  questionId: 'dol5-staar-q11',
  taskType: 'application',
  standard: 'A.2I',
  alignments: teks('A.2I'),
  studentActions: ['selectMultiple'],
  dok: 2,
  difficultyBand: 3,
  prompt: `Rosa bought {{w1}} notebooks and 1 binder for ${usd('{{T1}}')}. Sam bought {{w2}} notebooks and {{b2}} binders for ${usd('{{T2}}')}. Let $x$ be the price of one notebook and $y$ be the price of one binder, in dollars. Which two equations make a system that can be used to find $x$ and $y$?`,
  options: q11Options,
  correctChoices: ['a', 'b'],
  selectCount: 2,
  misconceptions: multiselectMisconceptions(q11Options, ['a', 'b'], {
    c: 'One of your choices multiplies y by {{w1}}. Rosa bought {{w1}} notebooks, and x is the price of a notebook, so it is {{w1}}x.',
    d: 'One of your choices puts Rosa’s total, {{T1}}, in Sam’s equation. Each equation uses that person’s own total.',
    e: 'One of your choices switches Sam’s numbers of items. He bought {{w2}} notebooks (x) and {{b2}} binders (y).',
  }),
  attemptFeedback: [
    'Write one equation for each person: (number of notebooks)·x + (number of binders)·y = what that person paid.',
    'Check each choice: is each count multiplied by the right price, and is the total that person’s own?',
  ],
  hints: [
    'Each person’s purchase gives one equation.',
    'Rosa: {{w1}} notebooks at x dollars and 1 binder at y dollars cost {{T1}} dollars.',
    'Sam: {{w2}} notebooks at x dollars and {{b2}} binders at y dollars cost {{T2}} dollars.',
  ],
  scaffold: {
    prompt: 'Let’s back up. Rosa’s {{w1}} notebooks cost…',
    options: ['{{w1}}x dollars', '{{w1}}y dollars'],
    correct: '{{w1}}x dollars',
  },
  solutionReview: {
    headline: '{{w1}}x + y = {{T1}} and {{w2}}x + {{b2}}y = {{T2}}',
    reasoning: [
      'Rosa: {{w1}} notebooks cost {{w1}}x and 1 binder costs y, so {{w1}}x + y = {{T1}}.',
      'Sam: {{w2}} notebooks cost {{w2}}x and {{b2}} binders cost {{b2}}y, so {{w2}}x + {{b2}}y = {{T2}}.',
      '(The system is solved by x = {{x}} and y = {{y}}: a notebook costs {{x}} dollars and a binder {{y}} dollars.)',
      'Why not the others: x + {{w1}}y = {{T1}} puts Rosa’s notebooks on the binder price. {{w2}}x + {{b2}}y = {{T1}} uses Rosa’s total for Sam. {{b2}}x + {{w2}}y = {{T2}} switches Sam’s counts.',
    ],
    answerSummary: '{{w1}}x + y = {{T1}}; {{w2}}x + {{b2}}y = {{T2}}',
    commonError: 'Multiplying the wrong variable by a count: {{w1}} notebooks cost {{w1}}x, because x is the price of a notebook.',
  },
  generator: {
    parameters: {
      x: { type: 'int', min: 3, max: 9 },
      y: { type: 'int', min: 5, max: 15 },
      w1: { type: 'int', min: 4, max: 9 },
      w2: { type: 'int', min: 2, max: 8 },
      b2: { type: 'int', min: 2, max: 4 },
    },
    derived: { T1: 'w1*x + y', T2: 'w2*x + b2*y' },
    constraints: [
      'w1 != w2', 'w2 != b2', 'x != y', 'w1*x + y != w2*x + b2*y',
      'x + w1*y != w1*x + y', 'b2*x + w2*y != w2*x + b2*y', 'w2*x + b2*y != w1*x + y',
    ],
  },
  questionFamily: family,
};

// 12 · A.3F · match table · how many solutions each system has, from its
// lines (three columns; partial credit per row).
const q12 = {
  questionId: 'dol5-staar-q12',
  standard: 'A.3F',
  alignments: teks('A.3F', 'A.5C'),
  studentActions: ['matchTableGrid'],
  dok: 3,
  difficultyBand: 3,
  partialCredit: 'perPart',
  prompt: 'Think about the graphs of the two equations in each system. How many solutions does each system have?',
  rowHeader: 'System',
  // Short headings: three long ones do not fit a 390-px phone.
  columns: ['One', 'None', 'Infinitely many'],
  rows: [
    { id: 'parallel', label: '$y = {{m|coef}}x {{b1|signed}}$ and $y = {{m|coef}}x {{b2|signed}}$', correctColumn: 'None' },
    { id: 'same', label: '$y = {{m|coef}}x {{b1|signed}}$ and ${{nkm|coef}}x + {{k}}y = {{kb1}}$', correctColumn: 'Infinitely many' },
    { id: 'cross', label: '$y = {{m|coef}}x {{b1|signed}}$ and $y = {{nm|coef}}x {{b1|signed}}$', correctColumn: 'One' },
    { id: 'axes', label: '$y = {{s}}$ and $x = {{t}}$', correctColumn: 'One' },
  ],
  attemptFeedback: [
    'Compare the slopes first. Different slopes: the lines cross once. The same slope: compare the y-intercepts too.',
    'Two equations that look different can be the same line: solve each one for y before you decide. A horizontal line and a vertical line always cross.',
  ],
  hints: [
    'Write each equation in y = mx + b form so you can see its slope and y-intercept.',
    'Same slope and different y-intercepts: parallel lines, no solution. Same slope and same y-intercept: the same line, infinitely many solutions.',
    'Lines with different slopes cross at exactly one point. y = {{s}} is horizontal and x = {{t}} is vertical.',
  ],
  scaffold: {
    prompt: 'Let’s back up. Two lines with the same slope and different y-intercepts are…',
    options: ['parallel', 'the same line'],
    correct: 'parallel',
  },
  solutionReview: {
    headline: 'No solution; infinitely many; one solution; one solution.',
    reasoning: [
      'y = {{m|coef}}x {{b1|signed}} and y = {{m|coef}}x {{b2|signed}}: the same slope and different y-intercepts. The lines are parallel, so there is no solution.',
      '{{nkm|coef}}x + {{k}}y = {{kb1}}: divide every term by {{k}} and solve for y. It is y = {{m|coef}}x {{b1|signed}}, the same line as the first equation, so there are infinitely many solutions.',
      'y = {{m|coef}}x {{b1|signed}} and y = {{nm|coef}}x {{b1|signed}}: different slopes, so the lines cross once, at (0, {{b1}}). One solution.',
      'y = {{s}} is a horizontal line and x = {{t}} is a vertical line. They cross once, at ({{t}}, {{s}}). One solution.',
      'Why not the others: the same y-intercept does not make the same line when the slopes differ, and equations that look different can still be the same line.',
    ],
    answerSummary: 'no solution; infinitely many solutions; one solution; one solution',
    commonError: 'Deciding from how the equations look. Solved for y, {{nkm|coef}}x + {{k}}y = {{kb1}} is y = {{m|coef}}x {{b1|signed}}: the same line, so infinitely many solutions.',
  },
  generator: {
    parameters: {
      m: { type: 'int', min: -4, max: 4, exclude: [0] },
      b1: { type: 'int', min: -6, max: 6, exclude: [0] },
      b2: { type: 'int', min: -6, max: 6, exclude: [0] },
      k: { type: 'int', min: 2, max: 4 },
      s: { type: 'int', min: -6, max: 6, exclude: [0] },
      t: { type: 'int', min: -6, max: 6, exclude: [0] },
    },
    derived: { nkm: '-k*m', kb1: 'k*b1', nm: '-m' },
    constraints: ['b1 != b2', 's != t'],
  },
  questionFamily: family,
};

// 13 · A.3G · drop-downs · estimating where two cost graphs meet, and which
// plan is cheaper after that.
const q13 = {
  questionId: 'dol5-staar-q13',
  taskType: 'application',
  standard: 'A.3G',
  alignments: teks('A.3G', 'A.3F'),
  studentActions: ['chooseFromDropdown'],
  dok: 3,
  difficultyBand: 3,
  prompt: `Two phone plans charge a starting fee plus a cost per month. Plan A costs ${usd('{{F1}}')} to start plus ${usd('{{r1}}')} per month. Plan B costs ${usd('{{F2}}')} to start plus ${usd('{{r2}}')} per month. Dev graphs the total cost, $y$ dollars, of each plan after $x$ months on the same coordinate grid.`,
  sentences: [
    'The two graphs intersect at about [[cross]].',
    'After that point, [[cheaper]] costs less.',
  ],
  dropdowns: [
    {
      id: 'cross',
      label: 'Where the graphs meet',
      options: [
        { id: 'right', label: '$({{xs}}, {{ys}})$' },
        { id: 'swap', label: '$({{ys}}, {{xs}})$' },
        { id: 'start', label: '$(0, {{F1}})$' },
        { id: 'fees', label: '$({{fd}}, {{yfd}})$' },
      ],
      correctOption: 'right',
    },
    {
      id: 'cheaper',
      label: 'The plan that costs less',
      options: [{ id: 'a', label: 'Plan A' }, { id: 'b', label: 'Plan B' }],
      correctOption: 'b',
    },
  ],
  misconceptions: [
    { match: [plainTemplate('$({{ys}}, {{xs}})$')], message: 'That point has x and y switched. x is the number of months and y is the cost, so the point is (months, dollars).' },
    { match: [plainTemplate('$(0, {{F1}})$')], message: '(0, {{F1}}) is where Plan A’s graph starts, its y-intercept. The graphs meet where both plans cost the same.' },
    { match: [plainTemplate('$({{fd}}, {{yfd}})$')], message: '{{fd}} is the difference in the starting fees. Plan A catches up by {{dr}} dollars a month, so divide: {{fd}} ÷ {{dr}} = {{xs}} months.' },
    { match: ['Plan A'], message: 'Plan A starts cheaper, but its graph is steeper ({{r1}} dollars a month against {{r2}}). After the graphs cross, the less steep line, Plan B, is lower.' },
  ],
  attemptFeedback: [
    'The graphs meet where the two plans cost the same. Write each plan as y = (cost per month)x + (starting fee).',
    'After the crossing, the line with the smaller slope is lower, so that plan costs less.',
  ],
  hints: [
    'Plan A: y = {{r1}}x + {{F1}}. Plan B: y = {{r2}}x + {{F2}}.',
    'Plan B starts {{fd}} dollars higher, and Plan A costs {{dr}} dollars more each month. How many months until they are equal?',
    'After the lines cross, the line with the smaller slope is lower.',
  ],
  scaffold: {
    prompt: 'Let’s back up. Where the two graphs intersect, the two plans…',
    options: ['cost the same', 'start at the same fee'],
    correct: 'cost the same',
  },
  solutionReview: {
    headline: 'The graphs intersect at ({{xs}}, {{ys}}). After that, Plan B costs less.',
    reasoning: [
      'Plan A: y = {{r1}}x + {{F1}}. Plan B: y = {{r2}}x + {{F2}}.',
      'Plan B starts {{fd}} dollars higher, and Plan A costs {{dr}} more each month, so they are equal after {{fd}} ÷ {{dr}} = {{xs}} months.',
      'Each plan then costs {{r1}}·{{xs}} + {{F1}} = {{ys}} dollars. On the graph, the lines meet at ({{xs}}, {{ys}}).',
      'After {{xs}} months, Plan B’s line is less steep, so it is lower: Plan B costs less.',
      'Why not the others: ({{ys}}, {{xs}}) switches x and y. (0, {{F1}}) is Plan A’s starting fee. ({{fd}}, {{yfd}}) uses the difference in fees without dividing by the difference in monthly cost.',
    ],
    answerSummary: '({{xs}}, {{ys}}); Plan B',
    commonError: 'Choosing Plan A because its starting fee is lower. Plan A’s line is steeper, so after the lines cross, Plan B is cheaper.',
  },
  generator: {
    parameters: {
      r1: { type: 'int', min: 8, max: 14 },
      dr: { type: 'int', min: 2, max: 5 },
      xs: { type: 'int', min: 3, max: 10 },
      F1: { type: 'int', min: 10, max: 40, step: 5 },
    },
    derived: { r2: 'r1 - dr', F2: 'F1 + dr*xs', ys: 'F1 + r1*xs', fd: 'dr*xs', yfd: 'F1 + r1*dr*xs' },
    constraints: ['F1 + r1*xs != xs'],
  },
  questionFamily: family,
};

// 14 · A.3A · tiles · slope from two points, built as a stacked fraction.
const q14 = {
  questionId: 'dol5-staar-q14',
  standard: 'A.3A',
  alignments: teks('A.3A'),
  studentActions: ['placeTiles'],
  dok: 2,
  difficultyBand: 2,
  prompt: 'A line passes through the points $({{x1}}, {{y1}})$ and $({{x2}}, {{y2}})$. What is the slope of the line?',
  tiles: [
    { id: 'rise', label: '${{dy}}$' },
    { id: 'run', label: '${{dx}}$' },
    { id: 'runFlip', label: '${{ndx}}$' },
    { id: 'ySum', label: '${{sy}}$' },
    { id: 'xSum', label: '${{sx}}$' },
  ],
  reuseTiles: false,
  lines: ['slope $=$ [[frac:num/den]]'],
  boxes: [
    { id: 'num', label: 'Numerator', correctTile: 'rise' },
    { id: 'den', label: 'Denominator', correctTile: 'run' },
  ],
  misconceptions: [
    { match: ['{{dy}}'], message: 'The change in y goes on top. Slope is rise over run: (change in y) ÷ (change in x).' },
    { match: ['{{ndx}}'], message: 'Subtract in the same order on the top and the bottom. With y₂ − y₁ = {{dy}} on top, the bottom is x₂ − x₁ = {{dx}}.' },
    { match: ['{{sy}}', '{{sx}}'], message: 'Slope uses differences, not sums: subtract the coordinates.' },
  ],
  attemptFeedback: [
    'Slope = (y₂ − y₁) ÷ (x₂ − x₁). Subtract the coordinates in the same order on the top and the bottom.',
    'The change in y goes on top.',
  ],
  hints: [
    'Slope = (change in y) ÷ (change in x).',
    'Change in y: {{y2}} − {{y1|paren}}. Change in x: {{x2}} − {{x1|paren}}.',
    'Start with the same point on the top and the bottom.',
  ],
  scaffold: {
    prompt: 'Let’s back up. The slope of a line is…',
    options: ['change in y ÷ change in x', 'change in x ÷ change in y'],
    correct: 'change in y ÷ change in x',
  },
  solutionReview: {
    headline: 'slope = {{dy}}/{{dx}}',
    reasoning: [
      'Change in y: {{y2}} − {{y1|paren}} = {{dy}}.',
      'Change in x, in the same order: {{x2}} − {{x1|paren}} = {{dx}}.',
      'Slope = {{dy}}/{{dx}}.',
      'Why not the others: {{dx}} on top is run over rise. {{ndx}} on the bottom subtracts the x-values in the other order. {{sy}} and {{sx}} add the coordinates instead of subtracting.',
    ],
    answerSummary: 'slope = {{dy}}/{{dx}}',
    commonError: 'Putting the change in x on top. Slope is the change in y over the change in x: {{dy}}/{{dx}}.',
  },
  generator: {
    parameters: {
      x1: { type: 'int', min: -6, max: 6 },
      y1: { type: 'int', min: -6, max: 6 },
      dx: { type: 'int', min: 2, max: 7 },
      dy: { type: 'int', min: -7, max: 7, exclude: [0] },
    },
    derived: { x2: 'x1 + dx', y2: 'y1 + dy', ndx: '-dx', sy: '2*y1 + dy', sx: '2*x1 + dx' },
    constraints: [
      'gcd(dx, dy) == 1', 'abs(dy) != dx', 'x1 + dx <= 9', 'abs(y1 + dy) <= 9',
      '2*y1 + dy != dy', '2*y1 + dy != dx', '2*y1 + dy != -dx', '2*x1 + dx != dy', '2*x1 + dx != dx', '2*x1 + dx != -dx',
      '2*y1 + dy != 2*x1 + dx',
      // No other two tiles make the slope too (4 over −3 is −4/3): a student
      // with that fraction would be marked wrong for a right value.
      'dx*dx != dy*(2*y1 + dy)', 'dx*dx != dy*(2*x1 + dx)', '-dx*dx != dy*(2*y1 + dy)', '-dx*dx != dy*(2*x1 + dx)',
      '2*y1 + dy != -dy', '2*x1 + dx != -dy', '(2*y1 + dy)*dx != dy*(2*x1 + dx)', '(2*x1 + dx)*dx != dy*(2*y1 + dy)',
    ],
  },
  questionFamily: family,
};

/* ------------------------------------------------- Honors: harder versions */

// H1 · A.2A · tiles · domain AND range. The leak starts some minutes after
// noon and x counts minutes after noon, so the domain does not start at 0;
// the tank is refilled before it is empty, so the range does not either.
const q01Honors = {
  questionId: 'dol5-staar-q01-honors',
  standard: 'A.2A',
  alignments: teks('A.2A'),
  studentActions: ['placeTiles'],
  dok: 3,
  difficultyBand: 4,
  partialCredit: 'perPart',
  prompt: 'At noon a tank holds {{W}} gallons of water. At {{s}} minutes after noon, a valve is opened, and the tank loses 1 gallon every {{k}} minutes. The valve is closed {{T}} minutes later, when {{R}} gallons are left. Let $y$ be the number of gallons in the tank $x$ minutes after noon, while the valve is open. Complete the domain and the range of this situation.',
  tiles: [
    { id: 'zero', label: '$0$' },
    { id: 'open', label: '${{s}}$' },
    { id: 'close', label: '${{e}}$' },
    { id: 'time', label: '${{T}}$' },
    { id: 'left', label: '${{R}}$' },
    { id: 'full', label: '${{W}}$' },
    { id: 'rate', label: '${{k}}$' },
    { id: 'le', label: '≤' },
    { id: 'lt', label: '<' },
  ],
  reuseTiles: true,
  lines: ['Domain: [[d1]] [[d2]] $x$ [[d3]] [[d4]]', 'Range: [[r1]] [[r2]] $y$ [[r3]] [[r4]]'],
  boxes: [
    { id: 'd1', label: 'Least value of x', correctTile: 'open' },
    { id: 'd2', label: 'Domain, first symbol', correctTile: 'le' },
    { id: 'd3', label: 'Domain, second symbol', correctTile: 'le' },
    { id: 'd4', label: 'Greatest value of x', correctTile: 'close' },
    { id: 'r1', label: 'Least value of y', correctTile: 'left' },
    { id: 'r2', label: 'Range, first symbol', correctTile: 'le' },
    { id: 'r3', label: 'Range, second symbol', correctTile: 'le' },
    { id: 'r4', label: 'Greatest value of y', correctTile: 'full' },
  ],
  misconceptions: [
    { match: ['0'], message: '0 is not a value in this situation: x counts minutes after noon and the valve opens at {{s}} minutes, and the tank never holds less than {{R}} gallons.' },
    { match: ['{{T}}'], message: '{{T}} is how long the valve is open, not a time after noon. The valve opens at {{s}} minutes after noon, so it closes at {{s}} + {{T}} = {{e}} minutes after noon.' },
    { match: ['{{k}}'], message: '{{k}} is the number of minutes for each gallon: a rate. It is not a time after noon or an amount of water.' },
    { match: ['{{W}}', '{{R}}'], message: 'That is an amount of water, a y-value: it belongs in the range. The domain is about x, the minutes after noon.' },
    { match: ['{{s}}', '{{e}}'], message: 'That is a time, an x-value: the valve is open from {{s}} to {{e}} minutes after noon. It belongs in the domain. The range is about y, the gallons.' },
    { match: ['<'], message: 'Every endpoint happens: the valve opens at {{s}} minutes with {{W}} gallons and closes at {{e}} minutes with {{R}} gallons. Use ≤ at each end.' },
  ],
  attemptFeedback: [
    'The domain is about x, the minutes after noon while the valve is open. The range is about y, the gallons in the tank.',
    'x counts from noon, and the valve opens {{s}} minutes after noon: when does it close?',
  ],
  hints: [
    'The domain is the x-values: the minutes after noon while the valve is open. When does it open, and when does it close?',
    'The valve is open for {{T}} minutes, starting {{s}} minutes after noon, so it closes at {{s}} + {{T}} minutes after noon.',
    'The range is the y-values: the water goes from {{W}} gallons down to {{R}} gallons. Every endpoint happens, so use ≤.',
  ],
  scaffold: {
    prompt: 'Let’s back up. In this situation, x stands for…',
    options: ['the minutes after noon', 'the minutes since the valve opened'],
    correct: 'the minutes after noon',
  },
  solutionReview: {
    headline: 'Domain {{s}} ≤ x ≤ {{e}}; range {{R}} ≤ y ≤ {{W}}',
    reasoning: [
      'x is the time after noon while the valve is open: it opens at {{s}} minutes and closes {{T}} minutes later, at {{s}} + {{T}} = {{e}}. Domain: {{s}} ≤ x ≤ {{e}}.',
      'y is the water in the tank: {{W}} gallons when the valve opens, then down to {{R}} gallons when it closes. Range: {{R}} ≤ y ≤ {{W}}.',
      'Check: losing 1 gallon every {{k}} minutes for {{T}} minutes loses {{T}} ÷ {{k}} gallons, and {{W}} − {{T}} ÷ {{k}} = {{R}}.',
      'Every endpoint happens, so every symbol is ≤.',
      'Why not the others: x does not start at 0, because the valve opens at {{s}} minutes after noon, and {{T}} is how long it is open, not when it closes. {{k}} is a rate. 0 gallons never happens.',
    ],
    answerSummary: '{{s}} ≤ x ≤ {{e}}; {{R}} ≤ y ≤ {{W}}',
    commonError: 'Starting the domain at 0 and ending it at {{T}}. x counts minutes after noon, so the valve is open from {{s}} to {{e}}.',
  },
  generator: {
    parameters: {
      W: { type: 'int', min: 20, max: 60, step: 5 },
      R: { type: 'int', min: 5, max: 50, step: 5 },
      k: { type: 'int', min: 2, max: 4 },
      s: { type: 'int', min: 5, max: 30, step: 5 },
    },
    derived: { T: '(W - R)*k', e: 's + (W - R)*k' },
    constraints: [
      'W - R >= 5', 's != R', 's != W', '(W - R)*k != W', '(W - R)*k != R', '(W - R)*k != s',
      's + (W - R)*k != W', 's + (W - R)*k != R',
    ],
  },
  questionFamily: family,
};

// H4 · A.3A · drop-downs · slope of Ax − By = C (positive: the line rises).
const q04Honors = {
  ...clone(q04),
  questionId: 'dol5-staar-q04-honors',
  difficultyBand: 3,
  prompt: 'A line has the equation ${{A}}x - {{B}}y = {{C}}$.',
  dropdowns: [
    {
      id: 'slope',
      label: 'The slope',
      options: [
        { id: 'right', label: fracLabel('', 'A', 'B') },
        { id: 'sign', label: fracLabel('-', 'A', 'B') },
        { id: 'flip', label: fracLabel('', 'B', 'A') },
        { id: 'intercept', label: fracLabel('-', 'C', 'B') },
      ],
      correctOption: 'right',
    },
    clone(q04.dropdowns[1]),
  ],
  misconceptions: [
    { match: [plainTemplate(fracLabel('-', 'A', 'B'))], message: 'That slope has the wrong sign. Dividing by −{{B}} changes the sign of the x-term: −{{B}}y = −{{A}}x + {{C}}, so y = ({{A}}/{{B}})x − {{C}}/{{B}}.' },
    { match: [plainTemplate(fracLabel('', 'B', 'A'))], message: 'That slope is upside down. Solve for y by dividing by −{{B}}, the coefficient of y.' },
    { match: [plainTemplate(fracLabel('-', 'C', 'B'))], message: '−{{C}}/{{B}} is the y-intercept, the constant term once the equation is solved for y. The slope is the coefficient of x.' },
    { match: ['falls'], message: 'Solved for y, the coefficient of x is {{A}}/{{B}}, which is positive, so the line rises.' },
  ],
  hints: [
    'Get the y-term by itself: subtract {{A}}x from both sides.',
    'Then divide every term by −{{B}}. Dividing by a negative changes every sign.',
    'In y = mx + b the slope is m. Is it positive or negative?',
  ],
  scaffold: {
    prompt: 'Let’s back up. After subtracting {{A}}x, you divide both sides by…',
    options: ['−{{B}}', '{{B}}'],
    correct: '−{{B}}',
  },
  solutionReview: {
    headline: 'The slope is {{A}}/{{B}}, and the line rises.',
    reasoning: [
      'Subtract {{A}}x from both sides: −{{B}}y = −{{A}}x + {{C}}.',
      'Divide every term by −{{B}}: y = ({{A}}/{{B}})x − {{C}}/{{B}}.',
      'The slope is {{A}}/{{B}}. It is positive, so the line rises from left to right.',
      'Why not the others: −{{A}}/{{B}} forgets that dividing by −{{B}} changes the sign. {{B}}/{{A}} divides the wrong way. −{{C}}/{{B}} is the y-intercept.',
    ],
    answerSummary: 'slope {{A}}/{{B}}; the line rises',
    commonError: 'Reading the slope as −{{A}}/{{B}} from the minus sign in front of y. Dividing −{{A}}x by −{{B}} makes it positive: the slope is {{A}}/{{B}}.',
  },
};
q04Honors.dropdowns[1].correctOption = 'rises';

// H7 · A.5A · drop-down · variables on both sides, where x has a coefficient
// to divide by at the end.
const q07Honors = {
  questionId: 'dol5-staar-q07-honors',
  standard: 'A.5A',
  alignments: teks('A.5A'),
  studentActions: ['chooseFromDropdown'],
  dok: 2,
  difficultyBand: 4,
  prompt: 'Solve the equation ${{a}}(x - {{p}}) = {{c}}(x + {{q}})$.',
  sentence: 'The solution is $x =$ [[solution]].',
  dropdowns: [{
    id: 'solution',
    label: 'The solution',
    options: [
      { id: 'right', label: '${{x0}}$' },
      { id: 'firstOnly', label: '${{w1}}$' },
      { id: 'sign', label: '${{w2}}$' },
      { id: 'negP', label: '${{w3}}$' },
    ],
    correctOption: 'right',
  }],
  misconceptions: [
    { match: ['{{w1}}'], message: 'That answer multiplies only the x by {{a}} and by {{c}}. Multiply every term in the parentheses: {{a}}(x − {{p}}) = {{a}}x − {{ap}}.' },
    { match: ['{{w2}}'], message: 'That is the opposite of the solution. When you move −{{ap}} to the other side, add it: {{g}}x = {{cq}} + {{ap}}.' },
    { match: ['{{w3}}'], message: 'That answer comes from {{a}}(x − {{p}}) = {{a}}x + {{ap}}. Multiplying {{a}} by −{{p}} gives −{{ap}}.' },
  ],
  attemptFeedback: [
    'Distribute on both sides first, and keep track of every sign.',
    'Check your answer: substitute it into both sides. They must be equal.',
  ],
  hints: [
    'Use the distributive property on both sides.',
    '{{a}}x − {{ap}} = {{c}}x + {{cq}}. Subtract {{c}}x from both sides, then add {{ap}} to both sides.',
    'You get {{g}}x = {{rhs}}. Divide both sides by {{g}}.',
  ],
  scaffold: {
    prompt: 'Let’s back up. {{a}}(x − {{p}}) is the same as…',
    options: ['{{a}}x − {{ap}}', '{{a}}x − {{p}}'],
    correct: '{{a}}x − {{ap}}',
  },
  solutionReview: {
    headline: 'x = {{x0}}',
    reasoning: [
      'Distribute: {{a}}x − {{ap}} = {{c}}x + {{cq}}.',
      'Subtract {{c}}x from both sides: {{g}}x − {{ap}} = {{cq}}.',
      'Add {{ap}} to both sides: {{g}}x = {{rhs}}. Divide by {{g}}: x = {{x0}}.',
      'Check: {{a}}({{x0}} − {{p}}) = {{lhs}} and {{c}}({{x0}} + {{q}}) = {{lhs}}.',
      'Why not the others: {{w1}} comes from multiplying only x. {{w2}} has the wrong sign. {{w3}} comes from writing {{a}}·(−{{p}}) as +{{ap}}.',
    ],
    answerSummary: 'x = {{x0}}',
    commonError: 'Multiplying only the x: {{a}}x − {{p}} = {{c}}x + {{q}} gives x = {{w1}}. Multiply every term in the parentheses.',
  },
  generator: {
    parameters: {
      c: { type: 'int', min: 2, max: 7 },
      // a − c is g: 2 or 3, or −2 or −3, so the solution is positive or
      // negative and the key is not always the greatest choice.
      g: { type: 'choice', values: [-3, -2, 2, 3] },
      p: { type: 'int', min: 1, max: 12 },
      q: { type: 'int', min: 1, max: 12 },
    },
    derived: {
      a: 'c + g', ap: '(c + g)*p', cq: 'c*q', rhs: 'c*q + (c + g)*p',
      x0: '(c*q + (c + g)*p) / g', w1: '(p + q) / g', w2: '-(c*q + (c + g)*p) / g', w3: '(c*q - (c + g)*p) / g',
      lhs: '(c + g)*((c*q + (c + g)*p) / g - p)',
    },
    constraints: [
      '(c*q + (c + g)*p) % g == 0', '(p + q) % g == 0', '(c*q - (c + g)*p) % g == 0',
      '(p + q) / g != (c*q - (c + g)*p) / g', '(c*q - (c + g)*p) != 0', 'c + g >= 2',
    ],
  },
  questionFamily: family,
};

/* ------------------------------------------------- Honors: four more */

// H15 · A.2A · match table · the reasonable domain of a discrete situation.
const q15 = {
  questionId: 'dol5-staar-q15',
  taskType: 'application',
  standard: 'A.2A',
  alignments: teks('A.2A'),
  studentActions: ['matchTableGrid'],
  dok: 3,
  difficultyBand: 4,
  prompt: `A class rents one bus for a field trip. The bus holds {{N}} students, and each student who goes pays ${usd('{{c}}')}. The function $y = {{c}}x$ gives the total amount collected, $y$ dollars, when $x$ students go on the trip. Is each value in the reasonable domain of this function?`,
  rowHeader: 'Value of x',
  columns: ['In the reasonable domain', 'Not in the reasonable domain'],
  rows: [
    { id: 'mid', label: '${{h}}$', correctColumn: 'In the reasonable domain' },
    { id: 'full', label: '${{N}}$', correctColumn: 'In the reasonable domain' },
    { id: 'half', label: '${{h}}.5$', correctColumn: 'Not in the reasonable domain' },
    { id: 'over', label: '${{N1}}$', correctColumn: 'Not in the reasonable domain' },
    { id: 'money', label: '${{cN}}$', correctColumn: 'Not in the reasonable domain' },
  ],
  attemptFeedback: [
    'x counts students, so it must be a whole number from 0 up to the number of seats. Three mix-ups to check for: part of a student, more students than seats, and a y-value (dollars) in place of an x-value.',
    'Test each value: could exactly that many students go on this one bus?',
  ],
  hints: [
    'The domain is the set of x-values: the numbers of students who could go.',
    'You cannot have part of a student, so x is a whole number.',
    'The bus holds {{N}} students, so x cannot be more than {{N}}.',
  ],
  scaffold: {
    prompt: 'Let’s back up. In this function, x stands for…',
    options: ['the number of students who go', 'the dollars collected'],
    correct: 'the number of students who go',
  },
  solutionReview: {
    headline: 'In the reasonable domain: {{h}} and {{N}}. Not: {{h}}.5, {{N1}} and {{cN}}.',
    reasoning: [
      'x counts students on one bus, so the reasonable domain is the whole numbers from 0 to {{N}}: {0, 1, 2, …, {{N}}}.',
      '{{h}} and {{N}} are whole numbers from 0 to {{N}}, so they are in the domain.',
      '{{h}}.5 is not a whole number: no one can send half a student. {{N1}} is more than the bus holds.',
      '{{cN}} is the money collected from a full bus, {{c}}·{{N}}. It is a y-value, in the range, not a number of students.',
    ],
    answerSummary: 'in: {{h}}, {{N}}; not in: {{h}}.5, {{N1}}, {{cN}}',
    commonError: 'Counting {{h}}.5 as in the domain. x counts students, so it must be a whole number: the function is discrete.',
  },
  generator: {
    parameters: {
      N: { type: 'int', min: 24, max: 56, step: 4 },
      c: { type: 'int', min: 6, max: 15 },
      h: { type: 'int', min: 5, max: 20 },
    },
    derived: { N1: 'N + 1', cN: 'c*N' },
    constraints: ['h < N'],
  },
  questionFamily: family,
};

// H16 · A.2C · tiles · an equation from a verbal description with two data
// points (a plumber's fee and hourly rate).
const q16 = {
  questionId: 'dol5-staar-q16',
  taskType: 'application',
  standard: 'A.2C',
  alignments: teks('A.2C', 'A.3A'),
  studentActions: ['placeTiles'],
  dok: 3,
  difficultyBand: 4,
  prompt: `A plumber charges a fixed fee for each visit plus a cost for each hour of work. A job that takes {{d1}} hours costs ${usd('{{C1}}')}, and a job that takes {{d2}} hours costs ${usd('{{C2}}')}. Complete the equation for the cost, $y$ dollars, of a job that takes $x$ hours.`,
  tiles: [
    { id: 'rate', label: '${{m}}$' },
    { id: 'fee', label: '${{b}}$' },
    { id: 'average', label: '${{avg}}$' },
    { id: 'first', label: '${{C1}}$' },
    { id: 'change', label: '${{dC}}$' },
  ],
  reuseTiles: false,
  lines: ['$y =$ [[slope]] $x +$ [[intercept]]'],
  boxes: [
    { id: 'slope', label: 'Cost per hour', correctTile: 'rate' },
    { id: 'intercept', label: 'Fixed fee', correctTile: 'fee' },
  ],
  misconceptions: [
    { match: ['{{avg}}'], message: '{{avg}} is {{C1}} ÷ {{d1}}, which spreads the fixed fee over the hours. The cost per hour is the change in cost ÷ the change in hours.' },
    { match: ['{{dC}}'], message: '{{dC}} dollars is the change in cost over {{j}} more hours. Divide by {{j}} to get the cost for one hour.' },
    { match: ['{{C1}}'], message: '{{C1}} is the cost for {{d1}} hours. The fixed fee is the cost for 0 hours: {{C1}} − {{m}}·{{d1}}.' },
  ],
  attemptFeedback: [
    'The cost per hour is the slope: (change in cost) ÷ (change in hours). The fixed fee is the cost for 0 hours.',
    'Check your equation with both jobs: {{d1}} hours must cost {{C1}} dollars and {{d2}} hours {{C2}} dollars.',
  ],
  hints: [
    'The two jobs are two points: ({{d1}}, {{C1}}) and ({{d2}}, {{C2}}).',
    'The slope is ({{C2}} − {{C1}}) ÷ ({{d2}} − {{d1}}).',
    'Use the slope and one point to find the y-intercept, the fixed fee.',
  ],
  scaffold: {
    prompt: 'Let’s back up. The cost per hour is…',
    options: ['the change in cost ÷ the change in hours', 'the total cost ÷ the number of hours'],
    correct: 'the change in cost ÷ the change in hours',
  },
  solutionReview: {
    headline: 'y = {{m}}x + {{b}}',
    reasoning: [
      'Slope: ({{C2}} − {{C1}}) ÷ ({{d2}} − {{d1}}) = {{dC}} ÷ {{j}} = {{m}} dollars per hour.',
      'Fixed fee: {{C1}} = {{m}}·{{d1}} + b, so b = {{C1}} − {{md1}} = {{b}}.',
      'y = {{m}}x + {{b}}. Check: {{m}}·{{d2}} + {{b}} = {{C2}} ✓.',
      'Why not the others: {{avg}} divides one total by its hours, which spreads the fee into the rate. {{dC}} is the change in cost before dividing by {{j}} hours. {{C1}} is the cost of {{d1}} hours, not of 0 hours.',
    ],
    answerSummary: 'y = {{m}}x + {{b}}',
    commonError: 'Using {{C1}} ÷ {{d1}} = {{avg}} as the cost per hour. That total includes the fixed fee, so use the change in cost ÷ the change in hours.',
  },
  generator: {
    parameters: {
      m: { type: 'int', min: 3, max: 9 },
      k: { type: 'int', min: 2, max: 5 },
      d1: { type: 'int', min: 2, max: 5 },
      j: { type: 'int', min: 2, max: 4 },
    },
    derived: {
      b: 'k*d1', d2: 'd1 + j', C1: 'k*d1 + m*d1', C2: 'k*d1 + m*(d1 + j)', avg: 'm + k', dC: 'm*j', md1: 'm*d1',
    },
    constraints: ['k*d1 != m', 'k*d1 != m + k', 'k*d1 != m*j', 'm + k != m*j', 'k*d1 + m*d1 != m*j'],
  },
  questionFamily: family,
};

// H17 · A.5C · multiselect · the correct steps of substitution.
const q17Options = [
  { id: 'a', label: '${{a}}x + {{b}}({{m|coef}}x {{k|signed}}) = {{c}}$' },
  { id: 'b', label: '${{s|coef}}x {{bk|signed}} = {{c}}$' },
  { id: 'c', label: '${{s|coef}}x {{k|signed}} = {{c}}$' },
  { id: 'd', label: '${{a}}({{m|coef}}x {{k|signed}}) + {{b}}y = {{c}}$' },
  { id: 'e', label: '${{s|coef}}x {{nbk|signed}} = {{c}}$' },
];
const q17 = {
  questionId: 'dol5-staar-q17',
  standard: 'A.5C',
  alignments: teks('A.5C'),
  studentActions: ['selectMultiple'],
  dok: 3,
  difficultyBand: 4,
  prompt: 'Ana solves this system of equations by substitution: ${{a}}x + {{b}}y = {{c}}$ and $y = {{m|coef}}x {{k|signed}}$. Which two equations could be correct steps in her work?',
  options: q17Options,
  correctChoices: ['a', 'b'],
  selectCount: 2,
  misconceptions: multiselectMisconceptions(q17Options, ['a', 'b'], {
    c: 'One of your choices multiplies only {{m}}x by {{b}}. The {{b}} multiplies both terms: {{b}}({{m|coef}}x {{k|signed}}) = {{bm}}x {{bk|signed}}.',
    d: 'One of your choices puts {{m|coef}}x {{k|signed}} in place of x. That expression equals y, so it replaces y.',
    e: 'One of your choices has the wrong sign on the constant: {{b}}·({{k}}) = {{bk}}.',
  }),
  attemptFeedback: [
    'Substitution replaces y with what y equals, then multiplies it out. Check what is replaced, and check every product and sign.',
    'Multiply out each choice yourself: {{b}}({{m|coef}}x {{k|signed}}) = ?',
  ],
  hints: [
    'The second equation says what y equals. Replace y in the first equation with that expression.',
    'Use parentheses: {{b}}y becomes {{b}}({{m|coef}}x {{k|signed}}).',
    'Distribute the {{b}} to both terms, then combine the x-terms.',
  ],
  scaffold: {
    prompt: 'Let’s back up. In substitution, {{m|coef}}x {{k|signed}} replaces…',
    options: ['y', 'x'],
    correct: 'y',
  },
  solutionReview: {
    headline: '{{a}}x + {{b}}({{m|coef}}x {{k|signed}}) = {{c}} and {{s|coef}}x {{bk|signed}} = {{c}}',
    reasoning: [
      'y = {{m|coef}}x {{k|signed}}, so replace y in the first equation: {{a}}x + {{b}}({{m|coef}}x {{k|signed}}) = {{c}}.',
      'Distribute: {{a}}x {{bm|signed}}x {{bk|signed}} = {{c}}.',
      'Combine the x-terms: {{s|coef}}x {{bk|signed}} = {{c}}.',
      'Why not the others: {{s|coef}}x {{k|signed}} = {{c}} multiplies only {{m}}x by {{b}}. {{a}}({{m|coef}}x {{k|signed}}) + {{b}}y = {{c}} replaces x instead of y. {{s|coef}}x {{nbk|signed}} = {{c}} has the wrong sign on {{bk}}.',
    ],
    answerSummary: '{{a}}x + {{b}}({{m|coef}}x {{k|signed}}) = {{c}}; {{s|coef}}x {{bk|signed}} = {{c}}',
    commonError: 'Multiplying only the x-term by {{b}}. {{b}}({{m|coef}}x {{k|signed}}) = {{bm}}x {{bk|signed}}: the {{b}} multiplies both terms.',
  },
  generator: {
    parameters: {
      a: { type: 'int', min: 2, max: 7 },
      b: { type: 'int', min: 2, max: 5 },
      m: { type: 'int', min: -4, max: 4, exclude: [0] },
      k: { type: 'int', min: -7, max: 7, exclude: [0] },
      c: { type: 'int', min: -20, max: 20, exclude: [0] },
    },
    derived: { s: 'a + b*m', bk: 'b*k', nbk: '-b*k', bm: 'b*m' },
    constraints: ['a + b*m != 0', 'a != b'],
  },
  questionFamily: family,
};

// H18 · A.3G · tiles · where a filling tank and a draining tank meet.
const q18 = {
  questionId: 'dol5-staar-q18',
  taskType: 'application',
  standard: 'A.3G',
  alignments: teks('A.3G', 'A.5C'),
  studentActions: ['placeTiles'],
  dok: 3,
  difficultyBand: 4,
  prompt: 'Tank A holds {{A0}} gallons of water and drains at {{ra}} gallons per minute. At the same time, Tank B holds {{B0}} gallons and fills at {{rb}} gallons per minute. Kai graphs the gallons of water, $y$, in each tank after $x$ minutes on the same coordinate grid and finds where the graphs intersect.',
  tiles: [
    { id: 'time', label: '${{xs}}$' },
    // The rate the gap closes is sometimes less than the minutes and
    // sometimes more, so the minutes are not always the first tile.
    { id: 'closing', label: '${{rs}}$' },
    { id: 'amount', label: '${{ys}}$' },
    { id: 'gap', label: '${{dW}}$' },
    { id: 'startA', label: '${{A0}}$' },
    { id: 'startB', label: '${{B0}}$' },
  ],
  reuseTiles: false,
  lines: ['The tanks hold the same amount after [[minutes]] minutes, when each holds [[gallons]] gallons.'],
  boxes: [
    { id: 'minutes', label: 'Minutes', correctTile: 'time' },
    { id: 'gallons', label: 'Gallons', correctTile: 'amount' },
  ],
  misconceptions: [
    { match: ['{{ys}}'], message: 'The intersection point is (minutes, gallons). {{ys}} is the y-value, the gallons; the minutes are the x-value.' },
    { match: ['{{dW}}'], message: '{{dW}} gallons is the gap between the tanks at the start. The gap closes by {{ra}} + {{rb}} = {{rs}} gallons a minute, so divide: {{dW}} ÷ {{rs}} = {{xs}}.' },
    { match: ['{{rs}}'], message: '{{rs}} is how many gallons the gap closes each minute, {{ra}} + {{rb}}. It is a rate, not a number of minutes or gallons: divide the {{dW}}-gallon gap by it.' },
    { match: ['{{A0}}', '{{B0}}'], message: 'That is where one graph starts, its y-intercept. The graphs meet where both tanks hold the same amount.' },
  ],
  attemptFeedback: [
    'Write each tank as y = (rate)x + (start). Tank A’s rate is negative because it drains.',
    'The intersection is (minutes, gallons): the x-value goes in the first box and the y-value in the second.',
  ],
  hints: [
    'Tank A: y = −{{ra}}x + {{A0}}. Tank B: y = {{rb}}x + {{B0}}.',
    'Set the two expressions equal: −{{ra}}x + {{A0}} = {{rb}}x + {{B0}}.',
    'Solve for x, then substitute it into either equation to find y.',
  ],
  scaffold: {
    prompt: 'Let’s back up. Tank A drains, so the slope of its graph is…',
    options: ['negative', 'positive'],
    correct: 'negative',
  },
  solutionReview: {
    headline: 'After {{xs}} minutes, when each tank holds {{ys}} gallons.',
    reasoning: [
      'Tank A: y = −{{ra}}x + {{A0}}. Tank B: y = {{rb}}x + {{B0}}.',
      'The graphs intersect where −{{ra}}x + {{A0}} = {{rb}}x + {{B0}}: {{dW}} = {{rs}}x, so x = {{xs}}.',
      'y = {{rb}}·{{xs}} + {{B0}} = {{ys}}. Check Tank A: {{A0}} − {{ra}}·{{xs}} = {{ys}} ✓. The intersection is ({{xs}}, {{ys}}).',
      'Why not the others: {{dW}} is the starting gap before dividing by {{rs}}, and {{rs}} is the rate the gap closes. {{A0}} and {{B0}} are where the graphs start. Switching {{xs}} and {{ys}} mixes up minutes and gallons.',
    ],
    answerSummary: '{{xs}} minutes; {{ys}} gallons',
    commonError: 'Stopping at the {{dW}}-gallon gap. Each minute the gap closes by {{rs}} gallons, so the tanks match after {{dW}} ÷ {{rs}} = {{xs}} minutes.',
  },
  generator: {
    parameters: {
      ra: { type: 'int', min: 2, max: 6 },
      rb: { type: 'int', min: 1, max: 5 },
      xs: { type: 'int', min: 4, max: 15 },
      B0: { type: 'int', min: 20, max: 80, step: 5 },
    },
    derived: { rs: 'ra + rb', dW: '(ra + rb)*xs', A0: 'B0 + (ra + rb)*xs', ys: 'B0 + rb*xs' },
    constraints: ['(ra + rb)*xs != B0', '(ra + rb)*xs != B0 + rb*xs', 'xs != B0', 'ra + rb != xs'],
  },
  questionFamily: family,
};

/* ----------------------------------------------------------- the files */

export const REGULAR_QUESTIONS = Object.freeze([q01, q02, q03, q04, q05, q06, q07, q08, q09, q10, q11, q12, q13, q14]);
export const HONORS_QUESTIONS = Object.freeze([
  q01Honors, q02, q03, q04Honors, q05, q06, q07Honors, q08, q09, q10, q11, q12, q13, q14, q15, q16, q17, q18,
]);

const VARIANTS = {
  mode: 'personalized',
  sectionModes: { practice: 'personalized' },
  avoidRecentTemplates: true,
  avoidDuplicateParameters: true,
};
const SECTION = {
  role: 'practice',
  feedbackMode: 'immediate',
  hintsAllowed: true,
  attemptsAllowed: 3,
};

const FORMAT_SENTENCE = 'Every question uses a STAAR answer format other than typing: select the correct answers, choose from drop-down menus, move tiles into boxes, or complete a table with one choice in each row.';

export const buildRegular = () => ({
  schemaVersion: 5,
  assignment: {
    title: 'Algebra I — DOL #5 STAAR Format Practice',
    courseId: 'algebra1',
    folder: 'Algebra I/DOL Reviews',
    instructionalPurpose: 'review',
    gradingPurpose: 'practice',
    instructions: `Practice for DOL #5 and STAAR. ${FORMAT_SENTENCE} The 14 questions cover the same skills as the DOL #5 Review. Every student gets their own numbers. You have 3 tries on each question, hints are there when you need them, and a worked solution shows at the end.`,
  },
  variantPolicy: clone(VARIANTS),
  sections: [{
    id: 'dol5-staar-practice',
    title: 'DOL #5 STAAR Formats — Practice',
    recommendedMinutes: 60,
    ...SECTION,
    questions: clone(REGULAR_QUESTIONS),
  }],
});

export const buildHonors = () => ({
  schemaVersion: 5,
  assignment: {
    title: 'Algebra I Honors — DOL #5 STAAR Format Practice',
    courseId: 'algebra1',
    folder: 'Algebra I/DOL Reviews',
    instructionalPurpose: 'review',
    gradingPurpose: 'practice',
    instructions: `Practice for DOL #5 and STAAR. ${FORMAT_SENTENCE} The 18 questions cover the same skills as the DOL #5 Review. Questions 1, 4 and 7 are harder versions, and questions 15–18 go further: a reasonable domain, an equation from two rentals, the steps of substitution, and where two tanks meet. Every student gets their own numbers. You have 3 tries on each question, hints are there when you need them, and a worked solution shows at the end.`,
  },
  variantPolicy: clone(VARIANTS),
  sections: [{
    id: 'dol5-staar-practice',
    title: 'DOL #5 STAAR Formats — Practice',
    recommendedMinutes: 75,
    ...SECTION,
    questions: clone(HONORS_QUESTIONS),
  }],
});

/** Number · TEKS · format, for the README and the PR. */
export const questionTable = (questions) => questions.map((question, index) => ({
  number: index + 1,
  questionId: question.questionId,
  teks: question.standard,
  format: FORMATS[question.studentActions[0]],
}));

const tableMarkdown = (questions) => [
  '| # | TEKS | Format | Question id |',
  '|---|---|---|---|',
  ...questionTable(questions).map((row) => `| ${row.number} | ${row.teks} | ${row.format} | \`${row.questionId}\` |`),
].join('\n');

export const buildReadme = () => `# DOL #5 STAAR Format Practice (Algebra I and Algebra I Honors)

Written by \`scripts/content/build-algebra1-dol5-staar-formats.mjs\`. Do not edit
this file or the two JSON files by hand: edit the builder and run it again.

## What it is

Practice on the nine DOL #5 TEKS (A.2A, A.2C, A.2I, A.3A, A.3C, A.3F, A.3G,
A.5A, A.5C) in STAAR's answer formats other than typing, so students meet
the formats before DOL #5 (week of Dec 7, 2026) and STAAR:

- **multiselect**: "Select TWO correct answers";
- **drop-downs in a sentence**: choose from each menu to complete the statement;
- **tiles into boxes**: move numbers and symbols into an inequality, a system
  or a fraction;
- **match table**: one choice in each row (true/false, in or not in the
  solution set, number of solutions).

Every question uses one of these formats; there is no plain multiple choice
and nothing typed. Each format appears at least three times, across the
TEKS. Every wrong choice is one real mistake, and the question names it when
a student makes it. Every student gets their own numbers. Numbers in a
drop-down or a tile bank are listed least to greatest, as on STAAR, and the
wrong choices fall on both sides of the right one, so the right answer is
not in the same place for everyone. One Practice
section: immediate feedback, hints, 3 tries, and a worked solution with a
"Watch out" line.

- \`Algebra1_DOL5_STAAR_Format_Practice.json\`: 14 questions.
- \`Algebra1_DOL5_STAAR_Format_Practice_Honors.json\`: 18 questions (questions 1,
  4 and 7 are harder versions; 15–18 are extra).

For an Honors class, Review follows the platform's Honors rule and puts three
audited SAT items (typed answers) in place of questions 10, 11 and 14. Every
format is still used at least three times. The teacher sees the swap in
Review.

## Needs PR #709 first

The four formats are the **Answer Formats** tool (\`responseFormats\`) from
PR #709. **Deploy #709 before importing either file.** On a build without it,
Pre-Flight does not know these questions.

## Pairs with the DOL #5 Review

The DOL #5 Review (PR #706: \`Algebra1_DOL5_Review.json\` and its Honors file)
practises the same TEKS with typed answers and graphs. This assignment is
the other half: the same skills in STAAR's other formats. Assign it after
the Review, or alongside it.

## Regular

${tableMarkdown(REGULAR_QUESTIONS)}

## Honors

${tableMarkdown(HONORS_QUESTIONS)}
`;

export const expectedFileText = (build) => `${JSON.stringify(build(), null, 2)}\n`;

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  mkdirSync(path.join(ROOT, DOL5_DIR), { recursive: true });
  writeFileSync(path.join(ROOT, REGULAR_FILE), expectedFileText(buildRegular));
  writeFileSync(path.join(ROOT, HONORS_FILE), expectedFileText(buildHonors));
  writeFileSync(path.join(ROOT, README_FILE), buildReadme());
  console.log(`wrote ${REGULAR_FILE}, ${HONORS_FILE} and ${README_FILE}`);
}
