#!/usr/bin/env node
/*
 * THE ALGEBRA I AND ALGEBRA I HONORS DOL #5 REVIEW.
 *
 *   node scripts/content/build-algebra1-dol5-review.mjs
 *
 * Writes teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_Review.json and
 * Algebra1_DOL5_Review_Honors.json. This file is the source of both: edit a
 * question here and run it again. tests/platform/algebra1Dol5Review.test.mjs
 * fails if a committed file is not exactly what this writes.
 *
 * The spec is docs/plans/2026-12-04-staar-mode-and-dol5-review.md (PR #704),
 * sections 1, 2, 5 and 6 (run A). The review follows the district DOL #5
 * blueprint, 13 questions:
 *
 *   A.2A 1  A.2C 1  A.2I 2  A.3C 2  A.5A 2  A.5C 2  A.3A 1  A.3F 1  A.3G 1
 *
 * Eleven of them mirror one of the 13 items of the 2026 STAAR Algebra I
 * released test on these TEKS: the same skill, representation and difficulty,
 * with new numbers and new situations, and no STAAR wording. A.3F and A.3G
 * are not on that form, so those two are written from the TEKS. There is no
 * multiple choice: every STAAR multiple-choice item becomes a typed answer,
 * and the graphing item stays a graph.
 *
 * Every question is an assignment-local Question Family (`generator`), so
 * each student gets their own numbers. Each generator's constraints keep the
 * answer clean (whole numbers, or a fraction where STAAR's is one) and the
 * graph readable (points on grid lines, the crossing inside the window).
 *
 * The Honors file is the same 13 questions, except that question 10 asks for
 * the whole solution (x and y) in the systems workspace, then three Honors
 * questions that mirror the other released items on the same TEKS (#44, #40)
 * and add the no-solution case of A.3F.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { plainSolutionText } from './build-algebra1-dol3-honors.mjs';

const bank = createRequire(import.meta.url)('../../functions/lib/ccmrAssignmentBank.js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const DOL5_DIR = 'teacher-import-jsons/algebra1-dol5';
export const REGULAR_FILE = `${DOL5_DIR}/Algebra1_DOL5_Review.json`;
export const HONORS_FILE = `${DOL5_DIR}/Algebra1_DOL5_Review_Honors.json`;

/** The district DOL #5 blueprint: questions per TEKS. */
export const DOL5_BLUEPRINT = Object.freeze({
  'A.2A': 1, 'A.2C': 1, 'A.2I': 2, 'A.3C': 2, 'A.5A': 2, 'A.5C': 2, 'A.3A': 1, 'A.3F': 1, 'A.3G': 1,
});

const teks = (primary, ...secondary) => [
  { framework: 'teks', code: primary, role: 'primary' },
  ...secondary.map((code) => ({ framework: 'teks', code, role: 'secondary' })),
];
const family = { scope: 'assignment' };
const clone = (value) => JSON.parse(JSON.stringify(value));

/* ----------------------------------------------------------- the questions */

// 1 · A.2A · mirrors released item 23 (a payment table; the domain is a set).
const q01 = {
  questionId: 'dol5-review-q01',
  standard: 'A.2A',
  alignments: teks('A.2A'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'Dana is paying for a used bike in equal monthly payments. The table shows the amount she still owes, y, after x payments. The function shows every payment until the bike is paid off. What is the domain of the function? What is the range? Write each one as a set, such as {1, 2, 3}.',
  table: {
    columns: [{ key: 'x', label: 'Payments made, x' }, { key: 'y', label: 'Amount owed ($), y' }],
    rows: [
      { x: '0', y: '{{owe0}}' },
      { x: '1', y: '{{owe1}}' },
      { x: '2', y: '{{owe2}}' },
      { x: '3', y: '{{owe3}}' },
      { x: '4', y: '{{p}}' },
      { x: '5', y: '0' },
    ],
  },
  responses: [
    { id: 'domain', label: 'Domain', answer: '{0, 1, 2, 3, 4, 5}', type: 'set', toolProfile: 'set' },
    { id: 'range', label: 'Range', answer: '{0, {{p}}, {{owe3}}, {{owe2}}, {{owe1}}, {{owe0}}}', type: 'set', toolProfile: 'set' },
  ],
  hints: [
    'The domain is the set of x-values: here, the numbers of payments Dana can make.',
    'Dana makes whole payments, so the domain is a list of whole numbers, not every number in an interval. Write it in braces.',
    'The range is the set of y-values: every amount owed in the table, from the start to the last payment.',
  ],
  scaffold: {
    prompt: 'Let’s back up. In this table, the domain is the set of…',
    options: ['numbers of payments made', 'amounts Dana still owes'],
    correct: 'numbers of payments made',
  },
  solutionReview: {
    headline: 'Domain {0, 1, 2, 3, 4, 5}; range {0, {{p}}, {{owe3}}, {{owe2}}, {{owe1}}, {{owe0}}}.',
    reasoning: [
      'The x-values are the numbers of payments made: 0, 1, 2, 3, 4 and 5. Dana cannot make part of a payment, so these are the only x-values.',
      'Domain: {0, 1, 2, 3, 4, 5}.',
      'The y-values are the amounts owed: {{owe0}}, {{owe1}}, {{owe2}}, {{owe3}}, {{p}} and 0.',
      'Range: {0, {{p}}, {{owe3}}, {{owe2}}, {{owe1}}, {{owe0}}}.',
    ],
    answerSummary: 'domain {0, 1, 2, 3, 4, 5}; range {0, {{p}}, {{owe3}}, {{owe2}}, {{owe1}}, {{owe0}}}',
    commonError: 'Writing the domain as 0 ≤ x ≤ 5. That would include 2.5 payments; the function is discrete, so the domain is only the whole numbers in the table.',
  },
  generator: {
    parameters: { p: { type: 'int', min: 12, max: 60 } },
    derived: { owe3: '2*p', owe2: '3*p', owe1: '4*p', owe0: '5*p' },
  },
  questionFamily: family,
};

// 2 · A.2C · mirrors released item 29 (four points of a linear function in a table).
const q02 = {
  questionId: 'dol5-review-q02',
  standard: 'A.2C',
  alignments: teks('A.2C', 'A.3A'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'The table shows some values of the linear function f. What is the function? Write it in the form f(x) = mx + b.',
  table: {
    columns: [{ key: 'x', label: 'x' }, { key: 'fx', label: 'f(x)' }],
    rows: [
      { x: '-3', fx: '{{y1}}' },
      { x: '-1', fx: '{{y2}}' },
      { x: '2', fx: '{{y3}}' },
      { x: '4', fx: '{{y4}}' },
    ],
  },
  responses: [
    {
      id: 'function',
      label: 'The function f',
      answer: 'f(x) = {{m|coef}}x {{b|signed}}',
      acceptedAnswers: ['f(x) = {{m|coef}}x {{b|signed}}', 'y = {{m|coef}}x {{b|signed}}', '{{m|coef}}x {{b|signed}}'],
      inputProfile: 'equation',
      equivalence: 'polynomialRelation',
    },
  ],
  hints: [
    'The slope is the change in f(x) divided by the change in x. Use any two rows.',
    'The x-values do not go up by 1, so divide by the change in x. Check the slope with a second pair of rows.',
    'Put the slope and one row into y = mx + b, and solve for b.',
  ],
  scaffold: {
    prompt: 'Let’s back up. From x = −1 to x = 2, the change in x is…',
    options: ['3', '1'],
    correct: '3',
  },
  solutionReview: {
    headline: 'f(x) = {{m|coef}}x {{b|signed}}',
    reasoning: [
      'Slope from the rows x = −1 and x = 2: ({{y3}} − {{y2|paren}}) ÷ (2 − (−1)) = {{dy}} ÷ 3 = {{m}}.',
      'Check with x = 2 and x = 4: ({{y4}} − {{y3|paren}}) ÷ 2 = {{m}}. The rate is constant.',
      'Use the row x = 2: {{y3}} = {{m}}(2) + b, so b = {{b}}.',
      'f(x) = {{m|coef}}x {{b|signed}}.',
    ],
    answerSummary: 'f(x) = {{m|coef}}x {{b|signed}}',
    commonError: 'Dividing the change in f(x) by 1 because the rows look like steps. The x-values jump by 2 or 3, so divide by the change in x.',
  },
  generator: {
    parameters: {
      m: { type: 'int', min: -5, max: 5, exclude: [-1, 0, 1] },
      b: { type: 'int', min: -9, max: 9, exclude: [0] },
    },
    derived: { y1: '-3*m + b', y2: '-m + b', y3: '2*m + b', y4: '4*m + b', dy: '3*m' },
  },
  questionFamily: family,
};

// 3 · A.2I · mirrors released item 7 (two tables of points; the system they make).
const q03 = {
  questionId: 'dol5-review-q03',
  standard: 'A.2I',
  alignments: teks('A.2I', 'A.2C'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'The table shows some points on Line 1 and some points on Line 2. What system of equations represents Line 1 and Line 2? Write each equation in the form y = mx + b.',
  table: {
    columns: [
      { key: 'x1', label: 'Line 1: x' }, { key: 'y1', label: 'Line 1: y' },
      { key: 'x2', label: 'Line 2: x' }, { key: 'y2', label: 'Line 2: y' },
    ],
    rows: [
      { x1: '-2', y1: '{{a1}}', x2: '-1', y2: '{{c1}}' },
      { x1: '0', y1: '{{b1}}', x2: '1', y2: '{{c2}}' },
      { x1: '2', y1: '{{a3}}', x2: '3', y2: '{{c3}}' },
      { x1: '4', y1: '{{a4}}', x2: '5', y2: '{{c4}}' },
    ],
  },
  responses: [
    { id: 'line1', label: 'Line 1', answer: 'y = {{m1|coef}}x {{b1|signed}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
    { id: 'line2', label: 'Line 2', answer: 'y = {{m2|coef}}x {{b2|signed}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
  ],
  hints: [
    'Work on one line at a time. For each line, find the slope from two of its rows: change in y ÷ change in x.',
    'Line 1’s table has a row where x = 0. That row gives its y-intercept.',
    'Line 2’s table has no x = 0 row. Put its slope and one of its points into y = mx + b and solve for b.',
  ],
  scaffold: {
    prompt: 'Let’s back up. The y-intercept of a line is its y-value when…',
    options: ['x = 0', 'x = 1'],
    correct: 'x = 0',
  },
  solutionReview: {
    headline: 'y = {{m1|coef}}x {{b1|signed}} and y = {{m2|coef}}x {{b2|signed}}',
    reasoning: [
      'Line 1: from (0, {{b1}}) to (2, {{a3}}), y changes by {{d1}} while x changes by 2, so the slope is {{m1}}. The row (0, {{b1}}) gives b = {{b1}}.',
      'Line 1 is y = {{m1|coef}}x {{b1|signed}}.',
      'Line 2: from (1, {{c2}}) to (3, {{c3}}), y changes by {{d2}} while x changes by 2, so the slope is {{m2}}.',
      'Use (1, {{c2}}): {{c2}} = {{m2}}(1) + b, so b = {{b2}}. Line 2 is y = {{m2|coef}}x {{b2|signed}}.',
    ],
    answerSummary: 'y = {{m1|coef}}x {{b1|signed}}; y = {{m2|coef}}x {{b2|signed}}',
    commonError: 'Using the first y-value in Line 2’s table as its y-intercept. That row is at x = −1, not x = 0.',
  },
  generator: {
    parameters: {
      m1: { type: 'int', min: -4, max: -1 },
      b1: { type: 'int', min: -6, max: 6, exclude: [0] },
      m2: { type: 'int', min: 1, max: 4 },
      b2: { type: 'int', min: -6, max: 6, exclude: [0] },
    },
    derived: {
      a1: '-2*m1 + b1', a3: '2*m1 + b1', a4: '4*m1 + b1',
      c1: '-m2 + b2', c2: 'm2 + b2', c3: '3*m2 + b2', c4: '5*m2 + b2',
      d1: '2*m1', d2: '2*m2',
    },
    constraints: ['b1 != b2'],
  },
  questionFamily: family,
};

// 4 · A.2I · mirrors released item 50 (two purchases; the system that models them).
const q04 = {
  questionId: 'dol5-review-q04',
  taskType: 'application',
  standard: 'A.2I',
  alignments: teks('A.2I'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'A school store sells notebooks for the same price each and binders for the same price each. Ana paid ${{t1}} for {{n1}} notebooks and 1 binder. Ben paid ${{t2}} for {{n2}} notebooks and 2 binders. Let x be the price of one notebook and y be the price of one binder, in dollars. What system of equations can be used to find the price of each item?',
  responses: [
    { id: 'ana', label: 'Equation for Ana’s purchase', answer: '{{n1}}x + y = {{t1}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
    { id: 'ben', label: 'Equation for Ben’s purchase', answer: '{{n2}}x + 2y = {{t2}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
  ],
  hints: [
    'Write one equation for each person’s purchase.',
    'The cost of several notebooks is the number of notebooks times x. The cost of the binders is the number of binders times y.',
    'Add the notebook cost and the binder cost, and set the sum equal to what that person paid.',
  ],
  scaffold: {
    prompt: 'Let’s back up. The cost of 3 notebooks at x dollars each is…',
    options: ['3x', 'x + 3'],
    correct: '3x',
  },
  solutionReview: {
    headline: '{{n1}}x + y = {{t1}} and {{n2}}x + 2y = {{t2}}',
    reasoning: [
      'Ana: {{n1}} notebooks cost {{n1}}x and 1 binder costs y. Together they cost ${{t1}}, so {{n1}}x + y = {{t1}}.',
      'Ben: {{n2}} notebooks cost {{n2}}x and 2 binders cost 2y. Together they cost ${{t2}}, so {{n2}}x + 2y = {{t2}}.',
      'The system is {{n1}}x + y = {{t1}} and {{n2}}x + 2y = {{t2}}. (Its solution is x = {{px}} and y = {{py}}.)',
    ],
    answerSummary: '{{n1}}x + y = {{t1}}; {{n2}}x + 2y = {{t2}}',
    commonError: 'Putting the numbers of items on the wrong letters, such as {{n1}}y + x. The letter x is the notebook price, so it goes with the number of notebooks.',
  },
  generator: {
    parameters: {
      n1: { type: 'int', min: 6, max: 9 },
      n2: { type: 'int', min: 3, max: 5 },
      px: { type: 'int', min: 2, max: 6 },
      py: { type: 'int', min: 4, max: 12 },
    },
    derived: { t1: 'n1*px + py', t2: 'n2*px + 2*py' },
    constraints: ['px != py'],
  },
  questionFamily: family,
};

// 5 · A.3C · mirrors released item 9 (graph a line with a fraction slope by choosing two points).
const q05 = {
  questionId: 'dol5-review-q05',
  standard: 'A.3C',
  alignments: teks('A.3C', 'A.3A'),
  studentActions: ['constructLine'],
  dok: 2,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'Graph the line y = −({{p}}/{{q}})x {{b|signed}}. Plot two points on the line. A line will connect the points.',
  mode: 'slopeIntercept',
  line: { m: '{{m}}', b: '{{b}}' },
  graphBounds: { xMin: -10, xMax: 10, yMin: -10, yMax: 10 },
  hints: [
    'Start at the y-intercept, the constant term. Plot that point on the y-axis.',
    'The slope is a fraction: the top number is the rise and the bottom number is the run. The slope is negative, so the line goes down.',
    'From the y-intercept, go down by the top number and right by the bottom number. Plot that point.',
  ],
  scaffold: {
    prompt: 'Let’s back up. A slope of −2/3 means…',
    options: ['down 2, right 3', 'down 3, right 2'],
    correct: 'down 2, right 3',
  },
  solutionReview: {
    headline: 'The line through (0, {{b}}) and ({{q}}, {{y2}}).',
    reasoning: [
      'The y-intercept is {{b}}, so plot (0, {{b}}).',
      'The slope is −{{p}}/{{q}}: from (0, {{b}}), go down {{p}} and right {{q}} to ({{q}}, {{y2}}).',
      'Check: −({{p}}/{{q}})({{q}}) {{b|signed}} = {{y2}}. The line through the two points is the graph.',
    ],
    answerSummary: 'through (0, {{b}}) and ({{q}}, {{y2}})',
    commonError: 'Going down {{q}} and right {{p}}. The top number of the slope is the rise and the bottom number is the run.',
  },
  generator: {
    parameters: {
      p: { type: 'int', min: 1, max: 4 },
      q: { type: 'int', min: 2, max: 5 },
      b: { type: 'int', min: -4, max: 5, exclude: [0] },
    },
    derived: { m: '-p/q', y2: 'b - p' },
    constraints: ['p < q', 'gcd(p, q) == 1'],
  },
  questionFamily: family,
};

// 6 · A.3C · mirrors released item 49 (read the y-intercept of a graphed line), with its zero.
const q06 = {
  questionId: 'dol5-review-q06',
  standard: 'A.3C',
  alignments: teks('A.3C'),
  studentActions: ['readGraph', 'multipleResponses'],
  dok: 2,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'The graph of a linear function is shown. What is the y-intercept of the graph? What is the zero of the function?',
  graph: {
    xMin: -8, xMax: 8, yMin: -8, yMax: 8,
    functions: [{ type: 'line', m: '{{m}}', b: '{{c}}' }],
  },
  responses: [
    { id: 'yIntercept', label: 'y-intercept', answer: '{{c}}', acceptedAnswers: ['{{c}}', '(0, {{c}})'], inputProfile: 'number' },
    { id: 'zero', label: 'Zero of the function', answer: '{{a}}', inputProfile: 'number' },
  ],
  hints: [
    'The y-intercept is where the line crosses the y-axis, the vertical axis.',
    'The zero is the x-value that makes the function equal 0: where the line crosses the x-axis.',
    'Follow each grid line to the axis to read the numbers.',
  ],
  scaffold: {
    prompt: 'Let’s back up. The zero of a function is where its graph crosses the…',
    options: ['x-axis', 'y-axis'],
    correct: 'x-axis',
  },
  solutionReview: {
    headline: 'y-intercept {{c}}; zero {{a}}.',
    reasoning: [
      'The line crosses the y-axis at (0, {{c}}), so the y-intercept is {{c}}.',
      'The line crosses the x-axis at ({{a}}, 0). There the function’s value is 0, so the zero is {{a}}.',
    ],
    answerSummary: 'y-intercept {{c}}; zero {{a}}',
    commonError: 'Swapping the two: the y-intercept is on the y-axis (vertical), and the zero is on the x-axis (horizontal).',
  },
  generator: {
    parameters: {
      a: { type: 'int', min: -6, max: 6, exclude: [-1, 0, 1] },
      c: { type: 'int', min: -6, max: 6, exclude: [0] },
    },
    derived: { m: '-c/a' },
    constraints: ['a != c', 'a != -c'],
  },
  questionFamily: family,
};

// 7 · A.5A · mirrors released item 17 (a perimeter with the distributive property).
const q07 = {
  questionId: 'dol5-review-q07',
  standard: 'A.5A',
  alignments: teks('A.5A'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'Triangle JKL has side lengths JK = x units, KL = {{c}} units and JL = {{k}}(x − {{d}}) units. The perimeter of the triangle is {{n}}x units. What are the lengths of JK and JL?',
  responses: [
    { id: 'jk', label: 'JK (units)', answer: '{{x}}', inputProfile: 'number' },
    { id: 'jl', label: 'JL (units)', answer: '{{jl}}', inputProfile: 'number' },
  ],
  hints: [
    'The perimeter is the sum of the three sides. Write an equation: the sum of the sides equals {{n}}x.',
    'Use the distributive property on {{k}}(x − {{d}}). Multiply {{k}} by both terms.',
    'Solve for x. Then put x into JK and JL to find their lengths.',
  ],
  scaffold: {
    prompt: 'Let’s back up. {{k}}(x − {{d}}) is equal to…',
    options: ['{{k}}x − {{kd}}', '{{k}}x − {{d}}'],
    correct: '{{k}}x − {{kd}}',
  },
  solutionReview: {
    headline: 'JK = {{x}} units and JL = {{jl}} units.',
    reasoning: [
      'Add the sides: x + {{c}} + {{k}}(x − {{d}}) = {{n}}x.',
      'Distribute: x + {{c}} + {{k}}x − {{kd}} = {{n}}x, so {{k1}}x + {{x}} = {{n}}x.',
      'Subtract {{k1}}x from both sides: {{x}} = x. So x = {{x}}.',
      'JK = x = {{x}} units. JL = {{k}}({{x}} − {{d}}) = {{k}}({{xd}}) = {{jl}} units.',
    ],
    answerSummary: 'JK = {{x}}; JL = {{jl}}',
    commonError: 'Giving x = {{x}} as the length of JL. After you find x, put it into JL’s expression: {{k}}({{x}} − {{d}}).',
  },
  generator: {
    parameters: {
      k: { type: 'int', min: 2, max: 4 },
      d: { type: 'int', min: 1, max: 4 },
      x: { type: 'int', min: 6, max: 14 },
    },
    derived: {
      n: 'k + 2', kd: 'k*d', k1: 'k + 1', c: 'x + k*d', xd: 'x - d', jl: 'k*(x - d)',
    },
    constraints: [
      // A real triangle: each side is shorter than the other two together.
      'x + k*(x - d) > x + k*d',
      'x + (x + k*d) > k*(x - d)',
    ],
  },
  questionFamily: family,
};

// 8 · A.5A · mirrors released item 36 (variables on both sides, distributive property).
const q08 = {
  questionId: 'dol5-review-q08',
  standard: 'A.5A',
  alignments: teks('A.5A'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'What value of w makes the equation {{a}}(w + {{b}}) = {{c}}(w − {{d}}) true?',
  responses: [
    { id: 'w', label: 'w =', answer: '{{w}}', inputProfile: 'number' },
  ],
  hints: [
    'Use the distributive property on both sides first.',
    'Get the w-terms on one side: subtract the smaller w-term from both sides.',
    'Then get the numbers on the other side, and divide if w still has a coefficient. Check your value in the original equation.',
  ],
  scaffold: {
    prompt: 'Let’s back up. {{a}}(w + {{b}}) is equal to…',
    options: ['{{a}}w + {{ab}}', '{{a}}w + {{b}}'],
    correct: '{{a}}w + {{ab}}',
  },
  solutionReview: {
    headline: 'w = {{w}}',
    reasoning: [
      'Distribute: {{a}}w + {{ab}} = {{c}}w − {{cd}}.',
      'Subtract {{c}}w from both sides: {{ac|coef}}w + {{ab}} = −{{cd}}.',
      'Subtract {{ab}} from both sides: {{ac|coef}}w = {{rhs}}.',
      'w = {{w}}. Check: {{a}}({{w}} + {{b}}) = {{left}} and {{c}}({{w}} − {{d}}) = {{left}}.',
    ],
    answerSummary: 'w = {{w}}',
    commonError: 'Multiplying only the first term: {{a}}(w + {{b}}) is {{a}}w + {{ab}}, not {{a}}w + {{b}}.',
  },
  generator: {
    parameters: {
      a: { type: 'int', min: 2, max: 6 },
      s: { type: 'int', min: -1, max: 1, exclude: [0] },
      b: { type: 'int', min: 1, max: 6 },
      d: { type: 'int', min: 2, max: 9 },
    },
    derived: {
      c: 'a + s', ab: 'a*b', cd: '(a + s)*d', ac: '-s', rhs: '-(a + s)*d - a*b', w: '(a*b + (a + s)*d)*s', left: 'a*((a*b + (a + s)*d)*s + b)',
    },
    constraints: ['a + s >= 2', 'b != d'],
  },
  questionFamily: family,
};

// 9 · A.5C · mirrors released item 3 (two prices, a total count and a total cost).
const q09 = {
  questionId: 'dol5-review-q09',
  taskType: 'application',
  standard: 'A.5C',
  alignments: teks('A.5C', 'A.2I'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'A theater club ordered youth T-shirts for ${{c}} each and adult T-shirts for ${{a}} each. The club ordered {{n}} T-shirts and paid ${{t}} in all. How many adult T-shirts did the club order?',
  responses: [
    { id: 'adult', label: 'Adult T-shirts', answer: '{{ad}}', inputProfile: 'number' },
  ],
  hints: [
    'Let x be the number of youth shirts and y the number of adult shirts. One equation counts the shirts; the other counts the dollars.',
    'The shirts: x + y = {{n}}. The dollars: {{c}}x + {{a}}y = {{t}}.',
    'Solve the first equation for x, substitute into the second, and solve for y.',
  ],
  scaffold: {
    prompt: 'Let’s back up. If x youth shirts cost ${{c}} each, they cost…',
    options: ['{{c}}x dollars', 'x + {{c}} dollars'],
    correct: '{{c}}x dollars',
  },
  solutionReview: {
    headline: 'The club ordered {{ad}} adult T-shirts.',
    reasoning: [
      'Let x be youth shirts and y be adult shirts: x + y = {{n}} and {{c}}x + {{a}}y = {{t}}.',
      'From the first equation, x = {{n}} − y. Substitute: {{c}}({{n}} − y) + {{a}}y = {{t}}.',
      'Distribute and combine: {{cn}} + {{g}}y = {{t}}, so {{g}}y = {{gy}} and y = {{ad}}.',
      'Check: {{yo}} youth shirts and {{ad}} adult shirts make {{n}} shirts, and {{c}}({{yo}}) + {{a}}({{ad}}) = {{t}}.',
    ],
    answerSummary: '{{ad}} adult T-shirts',
    commonError: 'Giving the number of youth shirts, {{yo}}. The question asks for the adult shirts, the y in the system.',
  },
  generator: {
    parameters: {
      c: { type: 'int', min: 10, max: 16 },
      g: { type: 'int', min: 2, max: 6 },
      n: { type: 'int', min: 10, max: 18 },
      ad: { type: 'int', min: 3, max: 9 },
    },
    derived: { a: 'c + g', t: 'c*n + g*ad', cn: 'c*n', gy: 'g*ad', yo: 'n - ad' },
    constraints: ['n - ad >= 3', 'n - ad != ad'],
  },
  questionFamily: family,
};

// 10 · A.5C · mirrors released item 38 (a system whose solution is a fraction; the value of x).
const q10 = {
  questionId: 'dol5-review-q10',
  standard: 'A.5C',
  alignments: teks('A.5C'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'Look at this system of equations: {{p}}x + {{q}}y = 0 and y = x − {{k}}. What is the value of x in the solution of the system? Write it as a fraction.',
  responses: [
    { id: 'x', label: 'x =', answer: '{{xn}}/{{xd}}', inputProfile: 'number' },
  ],
  hints: [
    'The second equation is already solved for y. Substitute x − {{k}} for y in the first equation.',
    'Use the distributive property, then combine the x-terms.',
    'Solve for x. The answer is a fraction; write it in simplest form.',
  ],
  scaffold: {
    prompt: 'Let’s back up. Substituting y = x − {{k}} into {{p}}x + {{q}}y = 0 gives…',
    options: ['{{p}}x + {{q}}(x − {{k}}) = 0', '{{p}}(x − {{k}}) + {{q}}y = 0'],
    correct: '{{p}}x + {{q}}(x − {{k}}) = 0',
  },
  solutionReview: {
    headline: 'x = {{xn}}/{{xd}}',
    reasoning: [
      'Substitute x − {{k}} for y: {{p}}x + {{q}}(x − {{k}}) = 0.',
      'Distribute: {{p}}x + {{q|coef}}x − {{qk}} = 0, so {{pq}}x − {{qk}} = 0.',
      'Add {{qk}} to both sides: {{pq}}x = {{qk}}. Divide by {{pq}} and simplify: x = {{xn}}/{{xd}}.',
    ],
    answerSummary: 'x = {{xn}}/{{xd}}',
    commonError: 'Distributing {{q}}(x − {{k}}) as {{q}}x − {{k}}. The {{q}} multiplies both terms, so it is {{q}}x − {{qk}}.',
  },
  generator: {
    parameters: {
      p: { type: 'int', min: 2, max: 8 },
      q: { type: 'int', min: 1, max: 5 },
      k: { type: 'int', min: 1, max: 4 },
    },
    derived: {
      pq: 'p + q', qk: 'q*k', xn: 'q*k/gcd(q*k, p + q)', xd: '(p + q)/gcd(q*k, p + q)',
    },
    constraints: ['xd != 1', 'p != q'],
  },
  questionFamily: family,
};

// 11 · A.3A · mirrors released item 24 (slope of an equation in standard form).
const q11 = {
  questionId: 'dol5-review-q11',
  standard: 'A.3A',
  alignments: teks('A.3A'),
  studentActions: ['multipleResponses'],
  dok: 1,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'What is the slope of the line {{A}}x {{B|signed}}y = {{C}}? Write it as a fraction in simplest form.',
  responses: [
    { id: 'slope', label: 'Slope', answer: '{{sn}}/{{sd}}', inputProfile: 'number' },
  ],
  hints: [
    'Solve the equation for y, so it is in the form y = mx + b.',
    'Move the x-term to the other side first. Then divide every term by the number in front of y.',
    'In y = mx + b, the slope is m, the number multiplied by x. Keep its sign.',
  ],
  scaffold: {
    prompt: 'Let’s back up. To find the slope of Ax + By = C, first…',
    options: ['solve it for y', 'read the number in front of x'],
    correct: 'solve it for y',
  },
  solutionReview: {
    headline: 'The slope is {{sn}}/{{sd}}.',
    reasoning: [
      'Subtract {{A}}x from both sides: {{B}}y = −{{A}}x + {{C}}.',
      'Divide every term by {{B}}: y = (−{{A}}/{{B}})x + {{C}}/{{B}}.',
      'The slope is the coefficient of x: −{{A}}/{{B}} = {{sn}}/{{sd}}. (Its formula, m = −A/B, gives the same value.)',
    ],
    answerSummary: 'slope {{sn}}/{{sd}}',
    commonError: 'Reading {{A}} as the slope. In standard form the number in front of x is not the slope: solve for y first.',
  },
  generator: {
    parameters: {
      A: { type: 'int', min: 2, max: 9 },
      B: { type: 'int', min: -7, max: 7, exclude: [-1, 0, 1] },
      C: { type: 'int', min: 3, max: 24 },
    },
    derived: { sn: '-A*sign(B)', sd: 'abs(B)' },
    constraints: ['gcd(A, B) == 1'],
  },
  questionFamily: family,
};

// 12 · A.3F · from the TEKS: graph a system and determine its solution.
const q12 = {
  questionId: 'dol5-review-q12',
  standard: 'A.3F',
  alignments: teks('A.3F', 'A.5C'),
  studentActions: ['graphSystem'],
  dok: 2,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'Graph the system of equations y = {{m1|coef}}x {{b1|signed}} and y = {{m2|coef}}x {{b2|signed}}. Then tell how many solutions the system has, and give the solution.',
  system: { m1: '{{m1}}', b1: '{{b1}}', m2: '{{m2}}', b2: '{{b2}}' },
  graph: { xMin: -10, xMax: 10, yMin: -10, yMax: 10 },
  interaction: 'construct',
  equationLabels: ['y = {{m1|coef}}x {{b1|signed}}', 'y = {{m2|coef}}x {{b2|signed}}'],
  hints: [
    'Graph each line from two points. Its y-intercept is the easiest first point.',
    'Use each slope as rise over run to find a second point on that line.',
    'The solution is the point where the two lines cross. Write its x-coordinate first.',
  ],
  scaffold: {
    prompt: 'Let’s back up. The solution of a system of two lines is the point where the lines…',
    options: ['cross', 'cross the y-axis'],
    correct: 'cross',
  },
  solutionReview: {
    headline: 'One solution: ({{x0}}, {{y0}}).',
    reasoning: [
      'Graph y = {{m1|coef}}x {{b1|signed}} through (0, {{b1}}) and (1, {{p1}}).',
      'Graph y = {{m2|coef}}x {{b2|signed}} through (0, {{b2}}) and (1, {{p2}}).',
      'The slopes are different, so the lines cross once: at ({{x0}}, {{y0}}).',
      'Check: {{m1}}({{x0}}) {{b1|signed}} = {{y0}} and {{m2}}({{x0}}) {{b2|signed}} = {{y0}}.',
    ],
    answerSummary: '({{x0}}, {{y0}})',
    commonError: 'Writing the crossing point with its coordinates switched. The x-coordinate (left or right) comes first.',
  },
  generator: {
    parameters: {
      m1: { type: 'int', min: -3, max: 3, exclude: [0] },
      m2: { type: 'int', min: -3, max: 3, exclude: [0] },
      x0: { type: 'int', min: -4, max: 4 },
      y0: { type: 'int', min: -5, max: 5 },
    },
    derived: { b1: 'y0 - m1*x0', b2: 'y0 - m2*x0', p1: 'y0 - m1*x0 + m1', p2: 'y0 - m2*x0 + m2' },
    constraints: [
      'm1 > m2',
      'abs(y0 - m1*x0) <= 8',
      'abs(y0 - m2*x0) <= 8',
      'y0 - m1*x0 != y0 - m2*x0',
      'x0 != y0',
    ],
  },
  questionFamily: family,
};

// 13 · A.3G · from the TEKS: estimate a real-world solution from a graph.
const q13 = {
  questionId: 'dol5-review-q13',
  taskType: 'application',
  standard: 'A.3G',
  alignments: teks('A.3G', 'A.3F'),
  studentActions: ['readGraph', 'multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'Maria and Jordan are each saving money. The graph shows the total amount each one has saved, y dollars, after x weeks. Maria starts with more money, and Jordan saves more each week. Use the graph to estimate the solution of the system: when have they saved the same amount, and about how much is it?',
  graph: {
    xMin: 0, xMax: 12, yMin: 0, yMax: 160, xStep: 1, yStep: 10,
    xAxisLabel: 'Time', xAxisUnit: 'weeks', yAxisLabel: 'Amount saved', yAxisUnit: 'dollars',
    functions: [
      { type: 'line', m: '{{rm}}', b: '{{sm}}', label: 'Maria' },
      { type: 'line', m: '{{rj}}', b: '{{sj}}', label: 'Jordan' },
    ],
  },
  responses: [
    { id: 'weeks', label: 'About how many weeks (x)?', answer: '{{xs}}', inputProfile: 'number', numericTolerance: 0.5 },
    { id: 'dollars', label: 'About how many dollars (y)?', answer: '{{ys}}', inputProfile: 'number', numericTolerance: 5 },
  ],
  hints: [
    'Each line shows one person’s savings. The solution of the system is where the two lines cross.',
    'From the crossing point, follow straight down to the x-axis to read the weeks.',
    'From the crossing point, follow straight across to the y-axis to read the dollars. An estimate close to the crossing is fine.',
  ],
  scaffold: {
    prompt: 'Let’s back up. Maria and Jordan have saved the same amount where the two lines…',
    options: ['cross', 'start'],
    correct: 'cross',
  },
  solutionReview: {
    headline: 'They have about ${{ys}} each after about {{xs}} weeks.',
    reasoning: [
      'Maria’s line starts at ${{sm}} and rises ${{rm}} each week: y = {{rm}}x + {{sm}}. Jordan’s starts at ${{sj}} and rises ${{rj}} each week: y = {{rj}}x + {{sj}}.',
      'The lines cross at about ({{xs}}, {{ys}}).',
      'Check with the equations: {{rm}}({{xs}}) + {{sm}} = {{ys}} and {{rj}}({{xs}}) + {{sj}} = {{ys}}.',
      'After about {{xs}} weeks they have both saved about ${{ys}}. An answer within half a week and $5 of this is a good estimate.',
    ],
    answerSummary: 'about ({{xs}}, {{ys}})',
    commonError: 'Reading where a line crosses the y-axis. That is a starting amount, not the solution; the solution is where the two lines cross each other.',
  },
  generator: {
    parameters: {
      rm: { type: 'int', min: 3, max: 6 },
      gap: { type: 'choice', values: [2, 4] },
      sj: { type: 'int', min: 0, max: 20, step: 5 },
      h: { type: 'int', min: 7, max: 19 },
    },
    derived: {
      rj: 'rm + gap', xs: 'h/2', sm: 'sj + gap*h/2', ys: '(rm + gap)*h/2 + sj',
    },
    constraints: ['(rm + gap)*h/2 + sj <= 130'],
  },
  questionFamily: family,
};

/* --------------------------------------------------- the Honors questions */

// Honors 10 · A.5C · item 38 again, solved for both x and y in the systems workspace.
const q10Honors = {
  questionId: 'dol5-honors-q10',
  standard: 'A.5C',
  alignments: teks('A.5C'),
  studentActions: ['solveSystem'],
  dok: 2,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'Solve the system {{p}}x + {{q}}y = 0 and y = x − {{k}} by substitution. Both values are fractions. Check your solution in both equations.',
  equations: ['{{p}}x + {{q}}y = 0', 'y = x - {{k}}'],
  variables: ['x', 'y'],
  method: 'substitution',
  requireVerification: true,
  hints: q10.hints.slice(0, 2).concat(['Solve for x, then put x into y = x − {{k}} to find y. Subtract with a common denominator.']),
  scaffold: q10.scaffold,
  solutionReview: {
    headline: 'x = {{xn}}/{{xd}} and y = {{yn}}/{{xd}}',
    reasoning: [
      ...q10.solutionReview.reasoning,
      'Find y: y = {{xn}}/{{xd}} − {{k}} = {{xn}}/{{xd}} − {{kd}}/{{xd}} = {{yn}}/{{xd}}.',
      'Check: {{p}}({{xn}}/{{xd}}) + {{q}}({{yn}}/{{xd}}) = 0, and {{yn}}/{{xd}} = {{xn}}/{{xd}} − {{k}}.',
    ],
    answerSummary: '({{xn}}/{{xd}}, {{yn}}/{{xd}})',
    commonError: q10.solutionReview.commonError,
  },
  generator: {
    parameters: q10.generator.parameters,
    derived: { ...q10.generator.derived, kd: 'k*(p + q)/gcd(q*k, p + q)', yn: '(q*k - k*(p + q))/gcd(q*k, p + q)' },
    constraints: q10.generator.constraints,
  },
  questionFamily: family,
};

// Honors 14 · A.2A · mirrors released item 44 (a graph of a real situation; range and domain).
const h14 = {
  questionId: 'dol5-honors-q14',
  standard: 'A.2A',
  alignments: teks('A.2A'),
  studentActions: ['readGraph', 'analyzeDomain', 'analyzeRange'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'Luis is reading a novel at a steady pace. The graph shows the number of pages he has left to read, y, after x hours of reading, from when he starts until he finishes the book. What are the reasonable domain and range for this situation? Write each one as an inequality.',
  function: { family: 'linear', m: '{{m}}', b: '{{N}}', domain: { min: 0, max: '{{H}}', minClosed: true, maxClosed: true } },
  graph: {
    xMin: -1, xMax: 18, yMin: -40, yMax: 680,
    xAxisLabel: 'Time reading', xAxisUnit: 'hours', yAxisLabel: 'Pages left', yAxisUnit: 'pages',
    accessibleDescription: 'A line segment that falls from left to right. It starts at a closed dot on the vertical axis and ends at a closed dot on the horizontal axis. The horizontal axis is time reading in hours, and the vertical axis is pages left.',
  },
  correctDomain: '0 <= x <= {{H}}',
  correctRange: '0 <= y <= {{N}}',
  notation: 'inequality',
  hints: [
    'The domain is the x-values the graph covers: the hours from the start to the end of the segment.',
    'The range is the y-values the graph covers: from the lowest point of the segment to the highest.',
    'Both ends are closed dots, so both end values are included: use ≤. Write the smaller number on the left.',
  ],
  scaffold: {
    prompt: 'Let’s back up. The range of this graph is the set of…',
    options: ['pages left', 'hours of reading'],
    correct: 'pages left',
  },
  solutionReview: {
    headline: 'Domain 0 ≤ x ≤ {{H}}; range 0 ≤ y ≤ {{N}}.',
    reasoning: [
      'The segment starts at x = 0 and ends at x = {{H}}, and both dots are closed: 0 ≤ x ≤ {{H}}.',
      'Its highest point is y = {{N}} (the whole book) and its lowest is y = 0 (finished): 0 ≤ y ≤ {{N}}.',
    ],
    answerSummary: 'domain 0 ≤ x ≤ {{H}}; range 0 ≤ y ≤ {{N}}',
    commonError: 'Writing the range as {{N}} ≤ y ≤ 0, in the order the graph is drawn. An inequality goes from the smaller number to the larger: 0 ≤ y ≤ {{N}}.',
  },
  generator: {
    parameters: {
      H: { type: 'int', min: 8, max: 16, step: 2 },
      r: { type: 'int', min: 10, max: 40, step: 5 },
    },
    derived: { N: 'H*r', m: '-r' },
    constraints: ['H*r <= 640'],
  },
  questionFamily: family,
};

// Honors 15 · A.2C · mirrors released item 40 (two trips and their costs; a decimal rate).
const h15 = {
  questionId: 'dol5-honors-q15',
  taskType: 'application',
  standard: 'A.2C',
  alignments: teks('A.2C', 'A.3A'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'A company rents scooters for a flat fee plus a charge for each mile. The total cost is a linear function of the miles driven. A {{d1}}-mile trip costs ${{c1}}, and a {{d2}}-mile trip costs ${{c2}}. Which equation gives the total cost, y, in dollars, of a trip of x miles?',
  responses: [
    { id: 'cost', label: 'Equation for the total cost', answer: 'y = {{r}}x + {{f}}', acceptedAnswers: ['y = {{r}}x + {{f}}', '{{r}}x + {{f}}'], inputProfile: 'equation', equivalence: 'polynomialRelation' },
  ],
  hints: [
    'The two trips are two points: (miles, cost). Use them to find the slope, the cost for each mile.',
    'Slope = change in cost ÷ change in miles. It can be a decimal.',
    'Put the slope and one trip into y = mx + b to find b, the flat fee.',
  ],
  scaffold: {
    prompt: 'Let’s back up. In this situation, the slope is the…',
    options: ['cost for each mile', 'flat fee'],
    correct: 'cost for each mile',
  },
  solutionReview: {
    headline: 'y = {{r}}x + {{f}}',
    reasoning: [
      'The points are ({{d1}}, {{c1}}) and ({{d2}}, {{c2}}).',
      'Slope: ({{c2}} − {{c1}}) ÷ ({{d2}} − {{d1}}) = {{dc}} ÷ {{dd}} = {{r}} dollars per mile.',
      'Use ({{d1}}, {{c1}}): {{c1}} = {{r}}({{d1}}) + b = {{rd1}} + b, so b = {{f}}.',
      'y = {{r}}x + {{f}}: a ${{f}} fee plus ${{r}} for each mile.',
    ],
    answerSummary: 'y = {{r}}x + {{f}}',
    commonError: 'Dividing the cost of one trip by its miles, {{c1}} ÷ {{d1}}. That mixes in the flat fee; the rate comes from the change between the two trips.',
  },
  generator: {
    parameters: {
      r: { type: 'choice', values: [0.25, 0.5, 0.75, 1.25, 1.5] },
      f: { type: 'int', min: 10, max: 40, step: 5 },
      d1: { type: 'int', min: 12, max: 40, step: 4 },
      d2: { type: 'int', min: 80, max: 160, step: 20 },
    },
    derived: { c1: 'r*d1 + f', c2: 'r*d2 + f', dc: 'r*(d2 - d1)', dd: 'd2 - d1', rd1: 'r*d1' },
  },
  questionFamily: family,
};

// Honors 16 · A.3F · from the TEKS: a system whose graph shows no solution, one line in standard form.
const h16 = {
  questionId: 'dol5-honors-q16',
  standard: 'A.3F',
  alignments: teks('A.3F', 'A.3A'),
  studentActions: ['graphSystem'],
  dok: 3,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'Graph the system of equations y = {{m|coef}}x {{b1|signed}} and {{A}}x + {{k}}y = {{C}}. Then tell how many solutions the system has. If it has exactly one, give it.',
  system: { m1: '{{m}}', b1: '{{b1}}', m2: '{{m}}', b2: '{{b2}}' },
  graph: { xMin: -10, xMax: 10, yMin: -10, yMax: 10 },
  interaction: 'construct',
  equationLabels: ['y = {{m|coef}}x {{b1|signed}}', '{{A}}x + {{k}}y = {{C}}'],
  hints: [
    'Solve the second equation for y, so both are in the form y = mx + b. Then graph each line.',
    'Compare the two slopes and the two y-intercepts.',
    'A solution is a point on both lines. Do these lines ever share a point?',
  ],
  scaffold: {
    prompt: 'Let’s back up. Two lines with the same slope and different y-intercepts are…',
    options: ['parallel', 'the same line'],
    correct: 'parallel',
  },
  solutionReview: {
    headline: 'No solution: the lines are parallel.',
    reasoning: [
      'Solve {{A}}x + {{k}}y = {{C}} for y: {{k}}y = {{mA}}x {{C|signed}}, then divide every term by {{k}}: y = {{m|coef}}x {{b2|signed}}.',
      'Graph y = {{m|coef}}x {{b1|signed}} through (0, {{b1}}) and y = {{m|coef}}x {{b2|signed}} through (0, {{b2}}).',
      'Both lines have slope {{m}}, but their y-intercepts are different ({{b1}} and {{b2}}), so they are parallel.',
      'Parallel lines never cross, so the system has no solution.',
    ],
    answerSummary: 'no solution',
    commonError: 'Reading {{A}} as the slope of the second line. Solve for y first: its slope is {{m}}, the same as the first line’s.',
  },
  generator: {
    parameters: {
      m: { type: 'int', min: -3, max: 3, exclude: [0] },
      k: { type: 'int', min: 2, max: 3 },
      b1: { type: 'int', min: -6, max: 6 },
      b2: { type: 'int', min: -6, max: 6 },
    },
    derived: { A: '-m*k', C: 'b2*k', mA: 'm*k' },
    constraints: ['b1 != b2'],
  },
  questionFamily: family,
};

/*
 * Honors 8 and 11 · two audited CCMR items from MathMaster's Digital SAT bank,
 * each a harder version of the regular question in the same place: variables
 * on both sides with a term outside the parentheses (item 36, A.5A), and the
 * unknown coefficient of a standard-form line with a given slope (item 24,
 * A.3A). Both are student-produced responses: no choices.
 *
 * Why they are written into the file: for an Honors class Pre-Flight makes
 * about 15% of Practice audited CCMR items, replacing questions from the end
 * when the file has too few. Without these two it replaced question 13 (A.3G)
 * and question 15 with two multiple-choice SAT items. With them, the target is
 * met and nothing is replaced. As in the DOL #3 Honors review
 * (build-algebra1-dol3-honors.mjs), the bank's prompt, answer, generator and
 * provenance are kept, and the supports every question here has are added.
 */
export const HONORS_CCMR_DOCUMENTS = Object.freeze([
  {
    framework: 'digitalSAT',
    documentId: 'mm_sat_A_5A_challenge_1_nested_both_sides_v21',
    questionId: 'dol5-honors-q08',
    teks: 'A.5A',
    scaffold: {
      prompt: 'Let’s back up. 3(x − 2) + 4 is equal to…',
      options: ['3x − 2', '3x − 6 + 4'],
      correct: '3x − 6 + 4',
    },
    commonError: 'Multiplying only the first term in the parentheses. The number outside multiplies both terms; the number after the parentheses is added once, after you distribute.',
  },
  {
    framework: 'digitalSAT',
    documentId: 'mm_sat_A_3A_challenge_1_parameter-from-slope_v21',
    questionId: 'dol5-honors-q11',
    teks: 'A.3A',
    scaffold: {
      prompt: 'Let’s back up. Solved for y, the line 2x + 5y = 10 has slope…',
      options: ['−2/5', '2/5'],
      correct: '−2/5',
    },
  },
]);
const loadBankDocument = ({ framework, documentId }) => {
  const payload = JSON.parse(readFileSync(path.join(ROOT, 'functions/seeds/pathQuestionBank', bank.FRAMEWORK_FILES[framework]), 'utf8'));
  const document = (payload?.items || payload?.documents || []).find((entry) => entry?.id === documentId);
  if (!document) throw new Error(`The audited ${framework} bank has no item ${documentId}.`);
  return document;
};
// A stacked fraction in a bank solution, \frac{a}{b} (its parts may be
// placeholders such as {{B}}), read as a/b, the way this review writes one.
const PART = '((?:\\{\\{[A-Za-z0-9_|]+\\}\\}|[^{}])*)';
const FRACTION = new RegExp(`\\\\frac\\{${PART}\\}\\{${PART}\\}`, 'g');
const plainLine = (text) => plainSolutionText(String(text).replace(FRACTION, '$1/$2').replace(/-\s*(\w+)\/(\{\{\w+\}\})/g, '−$1/$2'));

/** The audited item as the bank converts it for a Practice place, with this review's supports (as DOL #3 does). */
const honorsCcmrQuestion = (reference) => {
  const intent = bank.bankDocumentToV5Intent(loadBankDocument(reference), { activityRole: 'practice' });
  delete intent.activityRole;
  delete intent.questionId;
  const solutionReview = Object.fromEntries(Object.entries(intent.solutionReview || {}).map(([key, value]) => (
    [key, Array.isArray(value) ? value.map(plainLine) : plainLine(value)]
  )));
  if (!solutionReview.commonError) {
    if (!reference.commonError) throw new Error(`${reference.documentId} names no usual mistake; write one.`);
    solutionReview.commonError = reference.commonError;
  }
  // Outside the prompt, $…$ reaches the student as markup: the bank's support lines are written plain too.
  ['supportHints', 'attemptFeedback'].forEach((key) => { if (Array.isArray(intent[key])) intent[key] = intent[key].map(plainLine); });
  return {
    questionId: reference.questionId,
    ...clone(intent),
    solutionReview,
    scaffold: clone(reference.scaffold),
    questionFamily: { scope: 'assignment' },
    questionWeight: 1,
  };
};
const [h08, h11] = HONORS_CCMR_DOCUMENTS.map(honorsCcmrQuestion);
// The bank's worked solution for the A.5A item is one line; the steps a student
// takes are added after it, as support, in the bank's own letters.
h08.solutionReview.reasoning = [
  ...h08.solutionReview.reasoning,
  'Distribute {{a}} to both terms in the parentheses, then combine the constant terms on the left side.',
  'Subtract {{d}}x from both sides so the x-terms are on one side, and move the constants to the other side.',
  'Divide by the coefficient of x: x = {{x}}. Check it in the original equation: both sides must be equal.',
];
h08.hints = [
  'Use the distributive property first: {{a}} multiplies both terms in the parentheses.',
  'Combine the numbers on the left side. Then get the x-terms on one side of the equation.',
  'Get the numbers on the other side, and divide by the coefficient of x. Check your value.',
];
h11.hints = [
  'Solve kx + {{B}}y = {{C}} for y, keeping k as a letter.',
  'After you subtract kx and divide by {{B}}, the slope is the coefficient of x. Write it in terms of k.',
  'Set that slope equal to {{m}} and solve for k.',
];

/* ---------------------------------------------------------------- the files */

export const REGULAR_QUESTIONS = Object.freeze([q01, q02, q03, q04, q05, q06, q07, q08, q09, q10, q11, q12, q13]);
export const HONORS_QUESTIONS = Object.freeze([q01, q02, q03, q04, q05, q06, q07, h08, q09, q10Honors, h11, q12, q13, h14, h15, h16]);

/** Which released STAAR item (2026 Algebra I) each question mirrors; null when written from the TEKS. */
export const RELEASED_ITEM = Object.freeze({
  'dol5-review-q01': 23, 'dol5-review-q02': 29, 'dol5-review-q03': 7, 'dol5-review-q04': 50,
  'dol5-review-q05': 9, 'dol5-review-q06': 49, 'dol5-review-q07': 17, 'dol5-review-q08': 36,
  'dol5-review-q09': 3, 'dol5-review-q10': 38, 'dol5-review-q11': 24, 'dol5-review-q12': null,
  'dol5-review-q13': null, 'dol5-honors-q08': 36, 'dol5-honors-q10': 38, 'dol5-honors-q11': 24, 'dol5-honors-q14': 44, 'dol5-honors-q15': 40,
  'dol5-honors-q16': null,
});

const VARIANTS = { mode: 'personalized', sectionModes: { practice: 'personalized' }, avoidRecentTemplates: true, avoidDuplicateParameters: true };
const SECTION = { role: 'practice', feedbackMode: 'immediate', hintsAllowed: true, attemptsAllowed: 3 };

export const buildRegular = () => ({
  schemaVersion: 5,
  assignment: {
    title: 'Algebra I — DOL #5 Review',
    courseId: 'algebra1',
    folder: 'Algebra I/DOL Reviews',
    instructionalPurpose: 'review',
    gradingPurpose: 'practice',
    instructions: 'Review for District DOL #5. Its 13 questions follow the DOL #5 blueprint, one for each question on the test, and they are written like STAAR questions: tables, graphs and situations, with no multiple choice. You type each answer or build it on a graph. Every student gets their own numbers. You have 3 tries on each question, and hints are there when you need them.',
  },
  variantPolicy: clone(VARIANTS),
  sections: [{
    id: 'dol5-review-practice',
    title: 'DOL #5 Review — Practice',
    recommendedMinutes: 75,
    ...SECTION,
    questions: clone(REGULAR_QUESTIONS),
  }],
});

export const buildHonors = () => ({
  schemaVersion: 5,
  assignment: {
    title: 'Algebra I Honors — DOL #5 Review',
    courseId: 'algebra1',
    folder: 'Algebra I/DOL Reviews',
    instructionalPurpose: 'review',
    gradingPurpose: 'practice',
    instructions: 'Review for District DOL #5. Questions 1–13 follow the DOL #5 blueprint, one for each question on the test, and they are written like STAAR questions, with no multiple choice. Questions 8, 10 and 11 are harder versions of the same skills (8 and 11 are SAT questions). Questions 14–16 go further: the range of a real situation from its graph, a cost equation with a decimal rate, and a system with no solution. Every student gets their own numbers. You have 3 tries on each question, and hints are there when you need them.',
  },
  variantPolicy: clone(VARIANTS),
  sections: [{
    id: 'dol5-honors-review-practice',
    title: 'DOL #5 Review — Honors Practice',
    recommendedMinutes: 95,
    ...SECTION,
    questions: clone(HONORS_QUESTIONS),
  }],
});

export const fileText = (assignment) => `${JSON.stringify(assignment, null, 2)}\n`;
export const expectedFileText = (file) => fileText(file === HONORS_FILE ? buildHonors() : buildRegular());

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  mkdirSync(path.join(ROOT, DOL5_DIR), { recursive: true });
  for (const file of [REGULAR_FILE, HONORS_FILE]) {
    writeFileSync(path.join(ROOT, file), expectedFileText(file));
    console.log(`Wrote ${file}`);
  }
}
