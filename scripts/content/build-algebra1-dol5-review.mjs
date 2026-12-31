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
 * sections 1, 2, 5 and 6 (run A), expanded on the owner's direction of
 * 2026-12-04: twice as many questions as the DOL ("over prepared, not
 * under"), and each TEKS approached differently, not just with other numbers.
 * The district DOL #5 blueprint has 13 questions:
 *
 *   A.2A 1  A.2C 1  A.2I 2  A.3C 2  A.5A 2  A.5C 2  A.3A 1  A.3F 1  A.3G 1
 *
 * The regular review is that blueprint twice, 26 questions: questions 1–13
 * follow it once, and questions 14–26 follow it again from new angles. Every
 * question on a TEKS comes at it from a different angle than the others on
 * that TEKS (DOL5_ANGLES, the owner's list, and QUESTION_ANGLE below).
 *
 * Questions mirror the 13 items of the 2026 STAAR Algebra I released test on
 * these TEKS (RELEASED_ITEM): the same skill, representation and difficulty,
 * with new numbers and new situations, and no STAAR wording. The rest are
 * written from the TEKS and the angle list. There is no multiple choice:
 * every answer is typed or built on a graph.
 *
 * Every question is an assignment-local Question Family (`generator`), so
 * each student gets their own numbers. Each generator's constraints keep the
 * answer clean (whole numbers, or a fraction where the angle calls for one)
 * and the graph readable (points on grid lines, the crossing inside the
 * window).
 *
 * The Honors file is the same 26 places, except three harder versions of the
 * same angle (8, 10, 22), then seven Honors questions on the harder angles
 * (27–33). Five of its questions are audited SAT items (HONORS_CCMR_DOCUMENTS).
 */
import '../lib/operatorLoadGuard.mjs';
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
      // A correct y = mx + b names the same line; the owner accepts it (review of #706, 2026-12-05).
      acceptedAnswers: ['f(x) = {{m|coef}}x {{b|signed}}', 'y = {{m|coef}}x {{b|signed}}'],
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
    { id: 'line1', label: 'Line 1', answer: 'y = {{m1|coef}}x {{b1|term}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
    { id: 'line2', label: 'Line 2', answer: 'y = {{m2|coef}}x {{b2|term}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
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
    headline: 'y = {{m1|coef}}x {{b1|term}} and y = {{m2|coef}}x {{b2|term}}',
    reasoning: [
      'Line 1: from (0, {{b1}}) to (2, {{a3}}), y changes by {{d1}} while x changes by 2, so the slope is {{m1}}. The row (0, {{b1}}) gives b = {{b1}}.',
      'Line 1 is y = {{m1|coef}}x {{b1|term}}.',
      'Line 2: from (1, {{c2}}) to (3, {{c3}}), y changes by {{d2}} while x changes by 2, so the slope is {{m2}}.',
      'Use (1, {{c2}}): {{c2}} = {{m2|coef}}(1) + b, so b = {{b2}}. Line 2 is y = {{m2|coef}}x {{b2|term}}.',
    ],
    answerSummary: 'y = {{m1|coef}}x {{b1|term}}; y = {{m2|coef}}x {{b2|term}}',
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
  // The drawing STAAR item 17 shows (#710's `figure`, its "For #706" JSON). Its
  // labels use this question's own parameters, so each student's triangle shows
  // that student's numbers.
  figure: {
    type: 'triangle',
    vertices: ['J', 'K', 'L'],
    sides: { JK: 'x', KL: '{{c}}', JL: '{{k}}(x − {{d}})' },
    notToScale: true,
    accessibleDescription: 'Triangle JKL. Side JK is labeled x, side KL is labeled {{c}}, and side JL is labeled {{k}}(x − {{d}}). All lengths are in units.',
  },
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
    { id: 'x', label: 'x =', answer: '{{xn}}/{{xd}}', inputProfile: 'number', answerForm: 'fraction' },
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
      // From 2: at q = 1 the system read "2x + 1y = 0", and the usual mistake,
      // "distributing 1(x − 1) as 1x − 1", is the right answer.
      q: { type: 'int', min: 2, max: 5 },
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
    { id: 'slope', label: 'Slope', answer: '{{sn}}/{{sd}}', inputProfile: 'number', answerForm: 'fraction' },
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
      'Divide every term by {{B|paren}}: y = (−{{A}} ÷ {{B|paren}})x + {{C}} ÷ {{B|paren}}.',
      'The slope is the coefficient of x: −{{A}} ÷ {{B|paren}} = {{sn}}/{{sd}}. (Its formula, m = −A/B, gives the same value.)',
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
  prompt: 'Graph the system of equations y = {{m1|coef}}x {{b1|term}} and y = {{m2|coef}}x {{b2|term}}. Then tell how many solutions the system has, and give the solution.',
  system: { m1: '{{m1}}', b1: '{{b1}}', m2: '{{m2}}', b2: '{{b2}}' },
  graph: { xMin: -10, xMax: 10, yMin: -10, yMax: 10 },
  interaction: 'construct',
  equationLabels: ['y = {{m1|coef}}x {{b1|term}}', 'y = {{m2|coef}}x {{b2|term}}'],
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
      'Graph y = {{m1|coef}}x {{b1|term}} through (0, {{b1}}) and (1, {{p1}}).',
      'Graph y = {{m2|coef}}x {{b2|term}} through (0, {{b2}}) and (1, {{p2}}).',
      'The slopes are different, so the lines cross once: at ({{x0}}, {{y0}}).',
      'Check: {{m1|coef}}({{x0}}) {{b1|term}} = {{y0}} and {{m2|coef}}({{x0}}) {{b2|term}} = {{y0}}.',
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

// 13 · A.3G · angle 1 · from the TEKS: estimate where two pricing plans cost the same.
const q13 = {
  questionId: 'dol5-review-q13',
  taskType: 'application',
  standard: 'A.3G',
  alignments: teks('A.3G', 'A.3F'),
  studentActions: ['readGraph', 'multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'A recreation center rents lockers on two plans. Plan A has a higher sign-up fee and a lower monthly charge. Plan B has a lower sign-up fee and a higher monthly charge. The graph shows the total cost of each plan, y dollars, after x months. Use the graph to estimate the solution of the system: after about how many months do the two plans cost the same, and about how much is that cost?',
  graph: {
    xMin: 0, xMax: 12, yMin: 0, yMax: 160, xStep: 1, yStep: 10,
    xAxisLabel: 'Time', xAxisUnit: 'months', yAxisLabel: 'Total cost', yAxisUnit: 'dollars',
    functions: [
      { type: 'line', m: '{{rm}}', b: '{{sm}}', label: 'Plan A' },
      { type: 'line', m: '{{rj}}', b: '{{sj}}', label: 'Plan B' },
    ],
  },
  responses: [
    { id: 'months', label: 'About how many months (x)?', answer: '{{xs}}', inputProfile: 'number', numericTolerance: 0.5 },
    { id: 'dollars', label: 'About how many dollars (y)?', answer: '{{ys}}', inputProfile: 'number', numericTolerance: 5 },
  ],
  hints: [
    'Each line shows the total cost of one plan. The solution of the system is where the two lines cross.',
    'From the crossing point, follow straight down to the x-axis to read the months.',
    'From the crossing point, follow straight across to the y-axis to read the dollars. An estimate close to the crossing is fine.',
  ],
  scaffold: {
    prompt: 'Let’s back up. The two plans cost the same where the two lines…',
    options: ['cross', 'start'],
    correct: 'cross',
  },
  solutionReview: {
    headline: 'Both plans cost about {{ys}} dollars after about {{xs}} months.',
    reasoning: [
      'Plan A’s line starts at ${{sm}} and rises ${{rm}} each month: y = {{rm}}x + {{sm}}. Plan B’s line is y = {{rj}}x {{sj|term}} (it starts at ${{sj}} and rises ${{rj}} each month).',
      'The lines cross at about ({{xs}}, {{ys}}).',
      'Check with the equations: {{rm}}({{xs}}) + {{sm}} = {{ys}} and {{rj}}({{xs}}) {{sj|term}} = {{ys}}.',
      'After about {{xs}} months both plans cost about {{ys}} dollars. An answer within half a month and $5 of this is a good estimate.',
    ],
    answerSummary: 'about ({{xs}}, {{ys}})',
    commonError: 'Reading where a line crosses the y-axis. That is a sign-up fee, not the solution; the solution is where the two lines cross each other.',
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

// 14 · A.2A · angle 2 · mirrors released item 44 (a graph of a real situation; range and domain).
const q14 = {
  questionId: 'dol5-review-q14',
  standard: 'A.2A',
  alignments: teks('A.2A'),
  studentActions: ['readGraph', 'analyzeDomain', 'analyzeRange'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'Luis is reading a novel at a steady pace. The graph shows the number of pages he has left to read, y, after x hours of reading, from when he starts until he finishes the book. What are the reasonable domain and range for this situation? Write each one as an inequality.',
  function: { family: 'linear', m: '{{m}}', b: '{{N}}', domain: { min: 0, max: '{{H}}', minClosed: true, maxClosed: true } },
  // The window and the y grid follow this student's numbers: a labelled line
  // every 2r pages, so the start, N = H·r = (H/2)·2r, is on a labelled line and
  // can be read exactly. (A fixed 0–680 window with lines every 100 drew
  // N = 210 between 200 and 300, and the exact range could not be read.)
  graph: {
    xMin: -1, xMax: '{{xTop}}', yMin: '{{yBottom}}', yMax: '{{yTop}}', xStep: 1, yStep: '{{yStep}}',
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
    derived: { N: 'H*r', m: '-r', yStep: '2*r', yTop: 'H*r + 2*r', yBottom: '-r', xTop: 'H + 2' },
    constraints: ['H*r <= 640'],
  },
  questionFamily: family,
};

// 15 · A.2C · angle 2 · mirrors released item 40 (two trips and their costs; a decimal rate).
const q15 = {
  questionId: 'dol5-review-q15',
  taskType: 'application',
  standard: 'A.2C',
  alignments: teks('A.2C', 'A.3A'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'A company rents scooters for a flat fee plus a charge for each mile. The total cost is a linear function of the miles driven. A trip of {{d1}} miles costs ${{c1}}, and a trip of {{d2}} miles costs ${{c2}}. Which equation gives the total cost, y, in dollars, of a trip of x miles?',
  responses: [
    { id: 'cost', label: 'Equation for the total cost', answer: 'y = {{r}}x + {{f}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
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
      'y = {{r}}x + {{f}}: a {{f}}-dollar fee plus {{r}} dollars for each mile.',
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

// 25 · A.3F · angle 2 · from the TEKS: a system whose graph shows no solution, one line in standard form.
const q25 = {
  questionId: 'dol5-review-q25',
  standard: 'A.3F',
  alignments: teks('A.3F', 'A.3A'),
  studentActions: ['graphSystem'],
  dok: 3,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'Graph the system of equations y = {{m|coef}}x {{b1|term}} and {{A}}x + {{k}}y = {{C}}. Then tell how many solutions the system has. If it has exactly one, give it.',
  system: { m1: '{{m}}', b1: '{{b1}}', m2: '{{m}}', b2: '{{b2}}' },
  graph: { xMin: -10, xMax: 10, yMin: -10, yMax: 10 },
  interaction: 'construct',
  equationLabels: ['y = {{m|coef}}x {{b1|term}}', '{{A}}x + {{k}}y = {{C}}'],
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
      'Solve {{A}}x + {{k}}y = {{C}} for y: {{k}}y = {{mA}}x {{C|term}}, then divide every term by {{k}}: y = {{m|coef}}x {{b2|term}}.',
      'Graph y = {{m|coef}}x {{b1|term}} through (0, {{b1}}) and y = {{m|coef}}x {{b2|term}} through (0, {{b2}}).',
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

/* ------------------------------------------- the second pass: new angles */

// 16 · A.2I · angle 3 · a system from a graph of two lines.
const q16 = {
  questionId: 'dol5-review-q16',
  standard: 'A.2I',
  alignments: teks('A.2I', 'A.2C'),
  studentActions: ['readGraph', 'multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'The graph shows two lines. Line 1 rises from left to right, and Line 2 falls from left to right. What system of equations do the two lines represent? Write each equation in the form y = mx + b.',
  graph: {
    xMin: -10, xMax: 10, yMin: -10, yMax: 10,
    functions: [
      { type: 'line', m: '{{m1}}', b: '{{b1}}', label: 'Line 1' },
      { type: 'line', m: '{{m2}}', b: '{{b2}}', label: 'Line 2' },
    ],
  },
  responses: [
    { id: 'line1', label: 'Line 1 (rises)', answer: 'y = {{m1|coef}}x {{b1|term}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
    { id: 'line2', label: 'Line 2 (falls)', answer: 'y = {{m2|coef}}x {{b2|term}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
  ],
  hints: [
    'Work on one line at a time. Its y-intercept is where it crosses the y-axis.',
    'From the y-intercept, move right 1 grid unit and count how far up or down you go to get back to the line. That is the slope.',
    'A line that falls from left to right has a negative slope. Write each line as y = mx + b.',
  ],
  scaffold: {
    prompt: 'Let’s back up. A line that falls from left to right has a slope that is…',
    options: ['negative', 'positive'],
    correct: 'negative',
  },
  solutionReview: {
    headline: 'y = {{m1|coef}}x {{b1|term}} and y = {{m2|coef}}x {{b2|term}}',
    reasoning: [
      'Line 1 crosses the y-axis at (0, {{b1}}). From there, 1 unit right and {{m1}} up reaches (1, {{p1}}), so its slope is {{m1}}.',
      'Line 1 is y = {{m1|coef}}x {{b1|term}}.',
      'Line 2 crosses the y-axis at (0, {{b2}}). From there, 1 unit right and {{am2}} down reaches (1, {{p2}}), so its slope is {{m2}}.',
      'Line 2 is y = {{m2|coef}}x {{b2|term}}. Together they make the system.',
    ],
    answerSummary: 'y = {{m1|coef}}x {{b1|term}}; y = {{m2|coef}}x {{b2|term}}',
    commonError: 'Giving the falling line a positive slope. When a line goes down as you move right, its slope is negative.',
  },
  generator: {
    parameters: {
      m1: { type: 'int', min: 1, max: 3 },
      b1: { type: 'int', min: -6, max: 6, exclude: [0] },
      m2: { type: 'int', min: -3, max: -1 },
      b2: { type: 'int', min: -6, max: 6, exclude: [0] },
    },
    derived: { p1: 'm1 + b1', p2: 'm2 + b2', am2: '-m2' },
    constraints: ['b1 != b2'],
  },
  questionFamily: family,
};

// 17 · A.2I · angle 4 · a system from words: a total count and a total value.
const q17 = {
  questionId: 'dol5-review-q17',
  taskType: 'application',
  standard: 'A.2I',
  alignments: teks('A.2I'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'Student tickets to the school play cost ${{s}} each, and adult tickets cost ${{a}} each. The play sold {{n}} tickets in all, for a total of ${{t}}. Let x be the number of student tickets and y be the number of adult tickets. What system of equations can be used to find how many of each kind were sold?',
  responses: [
    { id: 'count', label: 'Equation for the number of tickets', answer: 'x + y = {{n}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
    { id: 'money', label: 'Equation for the money collected', answer: '{{s}}x + {{a}}y = {{t}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
  ],
  hints: [
    'One equation counts tickets. The other counts dollars.',
    'Tickets: the student tickets plus the adult tickets make all {{n}} tickets.',
    'Dollars: each student ticket brings in ${{s}} and each adult ticket brings in ${{a}}. Multiply each price by its number of tickets.',
  ],
  scaffold: {
    prompt: 'Let’s back up. The money from x student tickets at ${{s}} each is…',
    options: ['{{s}}x dollars', 'x + {{s}} dollars'],
    correct: '{{s}}x dollars',
  },
  solutionReview: {
    headline: 'x + y = {{n}} and {{s}}x + {{a}}y = {{t}}',
    reasoning: [
      'Count the tickets: x student tickets and y adult tickets make {{n}} tickets, so x + y = {{n}}.',
      'Count the dollars: x tickets at ${{s}} bring in {{s}}x, and y tickets at ${{a}} bring in {{a}}y. Together that is ${{t}}, so {{s}}x + {{a}}y = {{t}}.',
      'The system is x + y = {{n}} and {{s}}x + {{a}}y = {{t}}. (Its solution is x = {{x}} and y = {{y}}.)',
    ],
    answerSummary: 'x + y = {{n}}; {{s}}x + {{a}}y = {{t}}',
    commonError: 'Writing x + y = {{t}}. The total number of tickets is {{n}}; ${{t}} is money, so it belongs in the price equation.',
  },
  generator: {
    parameters: {
      s: { type: 'int', min: 3, max: 6 },
      g: { type: 'int', min: 2, max: 5 },
      x: { type: 'int', min: 40, max: 120, step: 5 },
      y: { type: 'int', min: 20, max: 90, step: 5 },
    },
    derived: { a: 's + g', n: 'x + y', t: 's*x + (s + g)*y' },
    constraints: ['x != y'],
  },
  questionFamily: family,
};

// 18 · A.3C · angle 3 · the intercepts (the zero) of a line in standard form.
const q18 = {
  questionId: 'dol5-review-q18',
  standard: 'A.3C',
  alignments: teks('A.3C'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'What are the x-intercept and the y-intercept of the line {{A}}x {{B|signed}}y = {{C}}? Write each one as an ordered pair.',
  responses: [
    { id: 'xIntercept', label: 'x-intercept (x, y)', answer: '({{xi}}, 0)', inputProfile: 'orderedPair', answerFormat: 'orderedPair' },
    { id: 'yIntercept', label: 'y-intercept (x, y)', answer: '(0, {{yi}})', inputProfile: 'orderedPair', answerFormat: 'orderedPair' },
  ],
  hints: [
    'On the x-axis, y is 0. Put 0 in for y and solve for x.',
    'On the y-axis, x is 0. Put 0 in for x and solve for y.',
    'Write each intercept as a point: the x-intercept is (x, 0) and the y-intercept is (0, y).',
  ],
  scaffold: {
    prompt: 'Let’s back up. To find the x-intercept, replace…',
    options: ['y with 0', 'x with 0'],
    correct: 'y with 0',
  },
  solutionReview: {
    headline: 'x-intercept ({{xi}}, 0); y-intercept (0, {{yi}}).',
    reasoning: [
      'x-intercept: let y = 0. Then {{A}}x = {{C}}, so x = {{C}} ÷ {{A}} = {{xi}}. The point is ({{xi}}, 0).',
      'y-intercept: let x = 0. Then {{B}}y = {{C}}, so y = {{C}} ÷ {{B|paren}} = {{yi}}. The point is (0, {{yi}}).',
      'The zero of the function is {{xi}}, the x-value where the graph crosses the x-axis.',
    ],
    answerSummary: '({{xi}}, 0) and (0, {{yi}})',
    commonError: 'Dividing by the wrong coefficient. For the x-intercept y is 0, so divide {{C}} by the number in front of x, {{A}}.',
  },
  generator: {
    parameters: {
      xi: { type: 'int', min: -6, max: 6, exclude: [-1, 0, 1] },
      yi: { type: 'int', min: -6, max: 6, exclude: [-1, 0, 1] },
    },
    // Ax + By = C through (xi, 0) and (0, yi), with A > 0 and no common factor.
    derived: { A: 'abs(yi)', B: 'xi*sign(yi)', C: 'abs(yi)*xi' },
    constraints: ['gcd(abs(xi), abs(yi)) == 1', 'abs(xi) != abs(yi)'],
  },
  questionFamily: family,
};

// 19 · A.3C · angle 4 · what the intercepts mean in a real situation.
const q19 = {
  questionId: 'dol5-review-q19',
  taskType: 'application',
  standard: 'A.3C',
  alignments: teks('A.3C', 'A.2A'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'A pool is being drained at a steady rate. The function y = −{{r}}x + {{w}} gives the number of gallons of water left in the pool, y, after x minutes. Complete each sentence to say what the intercepts mean.',
  responses: [
    { id: 'start', label: 'The y-intercept means the pool starts with ___ gallons.', answer: '{{w}}', inputProfile: 'number' },
    { id: 'empty', label: 'The x-intercept means the pool is empty after ___ minutes.', answer: '{{e}}', inputProfile: 'number' },
  ],
  hints: [
    'The y-intercept is the value of y when x = 0: the water in the pool before any time has passed.',
    'The x-intercept is the value of x when y = 0: the time when no water is left.',
    'Set y = 0 in the equation and solve for x.',
  ],
  scaffold: {
    prompt: 'Let’s back up. The pool is empty when…',
    options: ['y = 0', 'x = 0'],
    correct: 'y = 0',
  },
  solutionReview: {
    headline: 'The pool starts with {{w}} gallons and is empty after {{e}} minutes.',
    reasoning: [
      'y-intercept: when x = 0, y = −{{r}}(0) + {{w}} = {{w}}. Before any draining, the pool holds {{w}} gallons.',
      'x-intercept: when y = 0, 0 = −{{r}}x + {{w}}, so {{r}}x = {{w}} and x = {{e}}.',
      'After {{e}} minutes there is no water left: the pool is empty.',
    ],
    answerSummary: '{{w}} gallons; {{e}} minutes',
    commonError: 'Giving the rate, {{r}} gallons a minute, as the starting amount. The starting amount is the constant term, {{w}}.',
  },
  generator: {
    parameters: {
      r: { type: 'int', min: 15, max: 60, step: 5 },
      e: { type: 'int', min: 20, max: 90, step: 5 },
    },
    derived: { w: 'r*e' },
  },
  questionFamily: family,
};

// 20 · A.5A · angle 3 · fraction coefficients, variables on both sides; a fraction answer.
const q20 = {
  questionId: 'dol5-review-q20',
  standard: 'A.5A',
  alignments: teks('A.5A'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'What value of x makes the equation ({{p}}/{{q}})x + {{r}} = {{s}} − x true? Write it as a fraction in simplest form.',
  responses: [
    { id: 'x', label: 'x =', answer: '{{xn}}/{{xd}}', inputProfile: 'number', answerForm: 'fraction' },
  ],
  hints: [
    'Get the x-terms on one side: add x to both sides.',
    'To clear the fraction, multiply every term on both sides by {{q}}.',
    'Then get the numbers on the other side and divide. Write the answer as a fraction in simplest form.',
  ],
  scaffold: {
    prompt: 'Let’s back up. Multiplying ({{p}}/{{q}})x by {{q}} gives…',
    options: ['{{p|coef}}x', '{{pq}}x'],
    correct: '{{p|coef}}x',
  },
  solutionReview: {
    headline: 'x = {{xn}}/{{xd}}',
    reasoning: [
      'Multiply every term by {{q}}: {{p|coef}}x + {{qr}} = {{qs}} − {{q}}x.',
      'Add {{q}}x to both sides: {{pq}}x + {{qr}} = {{qs}}.',
      'Subtract {{qr}} from both sides: {{pq}}x = {{num}}.',
      'Divide both sides by {{pq}}: x = {{num}}/{{pq}}. In simplest form, x = {{xn}}/{{xd}}.',
    ],
    answerSummary: 'x = {{xn}}/{{xd}}',
    commonError: 'Multiplying only the fraction term by {{q}}. Every term on both sides must be multiplied, or the equation changes.',
  },
  generator: {
    parameters: {
      p: { type: 'int', min: 1, max: 4 },
      q: { type: 'int', min: 2, max: 5 },
      r: { type: 'int', min: 1, max: 9 },
      d: { type: 'int', min: 1, max: 9 },
    },
    derived: {
      s: 'r + d', pq: 'p + q', qr: 'q*r', qs: 'q*(r + d)', num: 'q*d',
      xn: 'q*d/gcd(q*d, p + q)', xd: '(p + q)/gcd(q*d, p + q)',
    },
    constraints: ['p < q', 'gcd(p, q) == 1', '(p + q)/gcd(q*d, p + q) != 1'],
  },
  questionFamily: family,
};

// 21 · A.5A · angle 4 · find the error in a worked solution, then solve it correctly.
const q21 = {
  questionId: 'dol5-review-q21',
  standard: 'A.5A',
  alignments: teks('A.5A'),
  studentActions: ['multipleResponses'],
  dok: 3,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'Kai solved the equation {{a}}(x − {{d}}) = {{c}}x + {{e}}. The table shows Kai’s work. Kai made one mistake, so Kai’s answer is wrong. Find the mistake. What is the correct solution?',
  table: {
    columns: [{ key: 'step', label: 'Step' }, { key: 'work', label: 'Kai’s work' }],
    rows: [
      { step: '1', work: '{{a}}x − {{d}} = {{c}}x + {{e}}' },
      { step: '2', work: '{{g|coef}}x − {{d}} = {{e}}' },
      { step: '3', work: '{{g|coef}}x = {{ed}}' },
      { step: '4', work: 'x = {{xk}}' },
    ],
  },
  responses: [
    { id: 'x', label: 'The correct solution: x =', answer: '{{x}}', inputProfile: 'number' },
  ],
  hints: [
    'Check each step against the one before it. Start with Step 1: is {{a}}(x − {{d}}) really {{a}}x − {{d}}?',
    'The number outside the parentheses multiplies both terms inside, so {{a}}(x − {{d}}) = {{a}}x − {{ad}}.',
    'Solve again from the corrected Step 1: get the x-terms on one side and the numbers on the other.',
  ],
  scaffold: {
    prompt: 'Let’s back up. {{a}}(x − {{d}}) is equal to…',
    options: ['{{a}}x − {{ad}}', '{{a}}x − {{d}}'],
    correct: '{{a}}x − {{ad}}',
  },
  solutionReview: {
    headline: 'The mistake is in Step 1. The correct solution is x = {{x}}.',
    reasoning: [
      'Step 1 is wrong: {{a}}(x − {{d}}) = {{a}}x − {{ad}}, not {{a}}x − {{d}}.',
      'Correct Step 1: {{a}}x − {{ad}} = {{c}}x + {{e}}.',
      'Subtract {{c}}x from both sides: {{g|coef}}x − {{ad}} = {{e}}. Add {{ad}} to both sides: {{g|coef}}x = {{ead}}.',
      'x = {{x}}. Check: {{a}}({{x}} − {{d}}) = {{chk}} and {{c}}({{x}}) + {{e}} = {{chk}}.',
    ],
    answerSummary: 'x = {{x}}',
    commonError: 'Giving Kai’s answer, {{xk}}, or fixing a later step. The first wrong step is Step 1, and every step after it carries that mistake.',
  },
  generator: {
    parameters: {
      a: { type: 'int', min: 4, max: 7 },
      // The x-coefficient after Step 2 is 2 or 3, so every step changes the line.
      g: { type: 'int', min: 2, max: 3 },
      d: { type: 'int', min: 2, max: 6 },
      e: { type: 'int', min: 1, max: 12 },
    },
    derived: {
      c: 'a - g', ad: 'a*d', ed: 'e + d', ead: 'e + a*d', x: '(e + a*d)/g', xk: '(e + d)/g', chk: 'a*((e + a*d)/g - d)',
    },
    constraints: ['(e + a*d) % g == 0', '(e + d) % g == 0', 'a - g >= 2'],
  },
  questionFamily: family,
};

// 22 · A.5C · angle 3 · elimination from standard form; the solution as an ordered pair.
const q22 = {
  questionId: 'dol5-review-q22',
  standard: 'A.5C',
  alignments: teks('A.5C'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'Solve the system of equations {{a}}x + {{b}}y = {{r1}} and {{c|coef}}x − {{b}}y = {{r2}}. Write the solution as an ordered pair (x, y).',
  responses: [
    { id: 'solution', label: 'Solution (x, y)', answer: '({{x}}, {{y}})', inputProfile: 'orderedPair', answerFormat: 'orderedPair' },
  ],
  hints: [
    'The y-terms are +{{b}}y and −{{b}}y. Adding the two equations makes them cancel.',
    'Add the equations: ({{a}} + {{c}})x = {{r1}} + {{r2|paren}}. Solve for x.',
    'Put your x-value into either equation and solve for y. Write the answer as (x, y).',
  ],
  scaffold: {
    prompt: 'Let’s back up. Adding {{b}}y and −{{b}}y gives…',
    options: ['0', '{{b2}}y'],
    correct: '0',
  },
  solutionReview: {
    headline: '({{x}}, {{y}})',
    reasoning: [
      'Add the two equations. The y-terms cancel: {{ac}}x = {{rs}}.',
      'Divide by {{ac}}: x = {{x}}.',
      'Put x = {{x}} into the first equation: {{a}}({{x}}) + {{b}}y = {{r1}}, so {{b}}y = {{by}} and y = {{y}}.',
      'Check in the second equation: {{c|coef}}({{x}}) − {{b}}({{y}}) = {{r2}}. The solution is ({{x}}, {{y}}).',
    ],
    answerSummary: '({{x}}, {{y}})',
    commonError: 'Subtracting the equations instead of adding them. Subtracting doubles the y-terms ({{b2}}y) instead of cancelling them.',
  },
  generator: {
    parameters: {
      a: { type: 'int', min: 2, max: 5 },
      c: { type: 'int', min: 1, max: 4 },
      b: { type: 'int', min: 2, max: 5 },
      x: { type: 'int', min: -6, max: 6, exclude: [0] },
      y: { type: 'int', min: -6, max: 6, exclude: [0] },
    },
    derived: { r1: 'a*x + b*y', r2: 'c*x - b*y', ac: 'a + c', rs: '(a + c)*x', by: 'b*y', b2: '2*b' },
    constraints: ['x != y', 'a != c', 'a*x + b*y != 0', 'c*x - b*y != 0'],
  },
  questionFamily: family,
};

// 23 · A.5C · angle 4 · the missing coefficient that gives the system a known solution.
const q23 = {
  questionId: 'dol5-review-q23',
  standard: 'A.5C',
  alignments: teks('A.5C'),
  studentActions: ['multipleResponses'],
  dok: 3,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'The solution of the system kx + {{b}}y = {{r1}} and {{c}}x − y = {{r2}} is ({{x}}, {{y}}). What is the value of k?',
  responses: [
    { id: 'k', label: 'k =', answer: '{{k}}', inputProfile: 'number' },
  ],
  hints: [
    'The solution is a point on both lines, so x = {{x}} and y = {{y}} make both equations true.',
    'Put x = {{x}} and y = {{y}} into the equation that has k.',
    'Simplify, then solve that equation for k. Check the point in the other equation too.',
  ],
  scaffold: {
    prompt: 'Let’s back up. Putting the solution into kx + {{b}}y = {{r1}} gives…',
    options: ['k({{x}}) + {{b}}({{y}}) = {{r1}}', 'k({{y}}) + {{b}}({{x}}) = {{r1}}'],
    correct: 'k({{x}}) + {{b}}({{y}}) = {{r1}}',
  },
  solutionReview: {
    headline: 'k = {{k}}',
    reasoning: [
      'Check the point in the second equation: {{c}}({{x}}) − ({{y}}) = {{r2}}. It is on that line.',
      'Put x = {{x}} and y = {{y}} into the first equation: k({{x}}) + {{b}}({{y}}) = {{r1}}.',
      'Simplify: {{x}}k {{by|term}} = {{r1}}, so {{x}}k = {{kx}}.',
      'Divide by {{x}}: k = {{k}}.',
    ],
    answerSummary: 'k = {{k}}',
    commonError: 'Putting the coordinates in the wrong places. In ({{x}}, {{y}}), x = {{x}} goes with k and y = {{y}} goes with {{b}}.',
  },
  generator: {
    parameters: {
      k: { type: 'int', min: -6, max: 7, exclude: [-1, 0, 1] },
      b: { type: 'int', min: 2, max: 5 },
      c: { type: 'int', min: 2, max: 4 },
      x: { type: 'int', min: 2, max: 6 },
      y: { type: 'int', min: -5, max: 6, exclude: [0] },
    },
    derived: { r1: 'k*x + b*y', r2: 'c*x - y', by: 'b*y', kx: 'k*x' },
    // k + b·c = 0 would make the two lines parallel: no solution at all.
    constraints: ['x != y', 'x != abs(y)', 'k != b', 'k + b*c != 0'],
  },
  questionFamily: family,
};

// 24 · A.3A · angle 2 · the slope from a table; a fraction.
const q24 = {
  questionId: 'dol5-review-q24',
  standard: 'A.3A',
  alignments: teks('A.3A'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'The table shows some points on a line. What is the slope of the line? Write it as a fraction in simplest form.',
  table: {
    columns: [{ key: 'x', label: 'x' }, { key: 'y', label: 'y' }],
    rows: [
      { x: '{{x1}}', y: '{{y1}}' },
      { x: '{{x2}}', y: '{{y2}}' },
      { x: '{{x3}}', y: '{{y3}}' },
      { x: '{{x4}}', y: '{{y4}}' },
    ],
  },
  responses: [
    { id: 'slope', label: 'Slope', answer: '{{sp}}/{{q}}', inputProfile: 'number', answerForm: 'fraction' },
  ],
  hints: [
    'Slope is the change in y divided by the change in x. Use any two rows.',
    'Here x goes up by {{q}} from one row to the next. Find how much y changes over the same rows.',
    'Put the change in y on top and the change in x on the bottom. Keep the sign.',
  ],
  scaffold: {
    prompt: 'Let’s back up. Slope is…',
    options: ['change in y ÷ change in x', 'change in x ÷ change in y'],
    correct: 'change in y ÷ change in x',
  },
  solutionReview: {
    headline: 'The slope is {{sp}}/{{q}}.',
    reasoning: [
      'From the first row to the second, x changes by {{x2}} − {{x1|paren}} = {{q}}.',
      'Over the same rows, y changes by {{y2}} − {{y1|paren}} = {{sp}}.',
      'Slope = {{sp}} ÷ {{q}} = {{sp}}/{{q}}. The other rows give the same rate.',
    ],
    answerSummary: 'slope {{sp}}/{{q}}',
    commonError: 'Dividing the change in x by the change in y, which gives {{q}} ÷ {{sp|paren}}. The change in y goes on top.',
  },
  generator: {
    parameters: {
      p: { type: 'int', min: 1, max: 5 },
      s: { type: 'choice', values: [-1, 1] },
      q: { type: 'int', min: 2, max: 4 },
      x1: { type: 'int', min: -6, max: -1 },
      y1: { type: 'int', min: -8, max: 8 },
    },
    derived: {
      sp: 's*p', x2: 'x1 + q', x3: 'x1 + 2*q', x4: 'x1 + 3*q',
      y2: 'y1 + s*p', y3: 'y1 + 2*s*p', y4: 'y1 + 3*s*p',
    },
    constraints: ['gcd(p, q) == 1', 'p != q'],
  },
  questionFamily: family,
};

// 26 · A.3G · angle 2 · interpret the crossing of two savings lines: when one is ahead.
const q26 = {
  questionId: 'dol5-review-q26',
  taskType: 'application',
  standard: 'A.3G',
  alignments: teks('A.3G', 'A.3F'),
  studentActions: ['readGraph', 'multipleResponses'],
  dok: 3,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'Maria and Jordan are each saving money. The graph shows the total amount each one has saved, y dollars, after x weeks. Maria starts with more money, and Jordan saves more each week. Use the graph: for what numbers of weeks, x, has Jordan saved more money than Maria? Write an inequality.',
  graph: {
    xMin: 0, xMax: 12, yMin: 0, yMax: 160, xStep: 1, yStep: 10,
    xAxisLabel: 'Time', xAxisUnit: 'weeks', yAxisLabel: 'Amount saved', yAxisUnit: 'dollars',
    functions: [
      { type: 'line', m: '{{rm}}', b: '{{sm}}', label: 'Maria' },
      { type: 'line', m: '{{rj}}', b: '{{sj}}', label: 'Jordan' },
    ],
  },
  responses: [
    // The prompt names both axes (y dollars, x weeks), so the box would show an
    // example in x and y; the answer is in x alone, so it says so instead.
    { id: 'weeks', label: 'Jordan has saved more when…', answer: 'x > {{h}}', inputProfile: 'inequality', placeholder: 'an inequality in x' },
  ],
  hints: [
    'The two lines cross where Maria and Jordan have saved the same amount. Read the number of weeks there.',
    'Before the crossing, Maria’s line is higher. After it, Jordan’s line is higher.',
    'At the crossing they have the same amount, so that week is not included: use > or <, not ≥ or ≤.',
  ],
  scaffold: {
    prompt: 'Let’s back up. Jordan has saved more than Maria where Jordan’s line is…',
    options: ['above Maria’s line', 'below Maria’s line'],
    correct: 'above Maria’s line',
  },
  solutionReview: {
    headline: 'x > {{h}}: after {{h}} weeks, Jordan has saved more.',
    reasoning: [
      'The lines cross at ({{h}}, {{y0}}): after {{h}} weeks, both have saved ${{y0}}.',
      'Before week {{h}}, Maria’s line is above Jordan’s. After week {{h}}, Jordan’s line is above Maria’s, because Jordan saves more each week.',
      'At exactly {{h}} weeks they are equal, so Jordan has saved more only when x > {{h}}.',
      'Check with the equations: at x = {{h1}}, Maria has {{rm}}({{h1}}) + {{sm}} = {{ym}} and Jordan has {{rj}}({{h1}}) {{sj|term}} = {{yj}}.',
    ],
    answerSummary: 'x > {{h}}',
    commonError: 'Writing x < {{h}}. Before the crossing Maria is ahead; Jordan’s faster saving puts Jordan ahead only after the lines cross.',
  },
  generator: {
    parameters: {
      rm: { type: 'int', min: 3, max: 6 },
      gap: { type: 'choice', values: [2, 3, 5] },
      sj: { type: 'int', min: 0, max: 20, step: 5 },
      h: { type: 'int', min: 3, max: 9 },
    },
    derived: {
      rj: 'rm + gap', sm: 'sj + gap*h', y0: '(rm + gap)*h + sj', h1: 'h + 1', ym: 'rm*(h + 1) + sj + gap*h', yj: '(rm + gap)*(h + 1) + sj',
    },
    constraints: ['(rm + gap)*(h + 2) + sj <= 150', 'sj + gap*h <= 60'],
  },
  questionFamily: family,
};

/* ------------------------------------------- the Honors-only new angles */

// Honors 27 · A.2A · angle 3 · a graphed segment with one open and one closed end.
const h27 = {
  questionId: 'dol5-honors-q27',
  standard: 'A.2A',
  alignments: teks('A.2A'),
  studentActions: ['readGraph', 'analyzeDomain', 'analyzeRange'],
  dok: 2,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'The graph shows a linear function. Its left end is an open circle and its right end is a closed dot. What are the domain and the range of the function? Write each one as an inequality.',
  function: { family: 'linear', m: '{{m}}', b: '{{b}}', domain: { min: '{{x1}}', max: '{{x2}}', minClosed: false, maxClosed: true } },
  graph: {
    xMin: -10, xMax: 10, yMin: -10, yMax: 10,
    accessibleDescription: 'A line segment on a coordinate grid that falls from left to right. Its left end is an open circle and its right end is a closed dot.',
  },
  correctDomain: '{{x1}} < x <= {{x2}}',
  correctRange: '{{yc}} <= y < {{yo}}',
  notation: 'inequality',
  hints: [
    'The domain is the x-values the segment covers, from its left end to its right end.',
    'An open circle means that end is not included (use <). A closed dot means it is included (use ≤).',
    'For the range, find the lowest and highest y-values. The line falls, so the highest y-value is at the left end: the open one.',
  ],
  scaffold: {
    prompt: 'Let’s back up. An open circle at an end of the graph means that point is…',
    options: ['not included', 'included'],
    correct: 'not included',
  },
  solutionReview: {
    headline: 'Domain {{x1}} < x ≤ {{x2}}; range {{yc}} ≤ y < {{yo}}.',
    reasoning: [
      'The segment runs from x = {{x1}} (open circle) to x = {{x2}} (closed dot): {{x1}} < x ≤ {{x2}}.',
      'The line falls. Its highest point is the open circle at y = {{yo}}, which is not included. Its lowest point is the closed dot at y = {{yc}}, which is included.',
      'Write the range from the smaller value to the larger: {{yc}} ≤ y < {{yo}}.',
    ],
    answerSummary: 'domain {{x1}} < x ≤ {{x2}}; range {{yc}} ≤ y < {{yo}}',
    commonError: 'Copying the domain’s symbols into the range, {{yc}} < y ≤ {{yo}}. The line falls, so the open circle gives the larger y-value: the < goes on the right.',
  },
  generator: {
    parameters: {
      m: { type: 'int', min: -3, max: -1 },
      b: { type: 'int', min: -3, max: 3 },
      x1: { type: 'int', min: -5, max: -1 },
      x2: { type: 'int', min: 1, max: 5 },
    },
    derived: { yo: 'm*x1 + b', yc: 'm*x2 + b' },
    constraints: ['m*x1 + b <= 9', 'm*x2 + b >= -9'],
  },
  questionFamily: family,
};

// Honors 28 · A.2A · angle 4 · from words: decide discrete or continuous, and write the reasonable domain.
const h28 = {
  questionId: 'dol5-honors-q28',
  taskType: 'application',
  standard: 'A.2A',
  alignments: teks('A.2A'),
  studentActions: ['multipleResponses'],
  dok: 3,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'Situation A: Kim buys muffins in boxes. She will buy at least {{lo}} boxes and at most {{hi}} boxes. The function gives her total cost for x boxes. Situation B: a car’s gas tank holds {{g}} gallons. The function gives how far the car can drive on x gallons of gas in the tank. Decide whether each domain is discrete or continuous. Then write each reasonable domain: a set for a discrete domain, an inequality for a continuous one.',
  responses: [
    { id: 'boxes', label: 'Situation A: reasonable domain', answer: '{ {{lo}}, {{l1}}, {{l2}}, {{hi}} }', type: 'set', toolProfile: 'set' },
    { id: 'gallons', label: 'Situation B: reasonable domain', answer: '0 <= x <= {{g}}', inputProfile: 'inequality' },
  ],
  hints: [
    'Ask: can x be a part, such as 2.5? Kim cannot buy half a box, but a tank can hold 2.5 gallons.',
    'A discrete domain is a list of separate values: write it as a set in braces. A continuous domain includes every number between its ends: write it as an inequality.',
    'Use the limits in the words: Kim buys from {{lo}} to {{hi}} boxes; the tank holds from 0 to {{g}} gallons.',
  ],
  scaffold: {
    prompt: 'Let’s back up. The number of boxes Kim buys is…',
    options: ['discrete: only whole numbers', 'continuous: any number in between'],
    correct: 'discrete: only whole numbers',
  },
  solutionReview: {
    headline: 'A is discrete: { {{lo}}, {{l1}}, {{l2}}, {{hi}} }. B is continuous: 0 ≤ x ≤ {{g}}.',
    reasoning: [
      'Situation A: Kim buys whole boxes, from {{lo}} to {{hi}}. Only those whole numbers make sense, so the domain is discrete.',
      'Write it as a set, listing every whole number from {{lo}} to {{hi}}: { {{lo}}, {{l1}}, {{l2}}, {{hi}} }.',
      'Situation B: the tank can hold any amount from empty, 0 gallons, to full, {{g}} gallons, including parts of a gallon. The domain is continuous.',
      'Write it as an inequality: 0 ≤ x ≤ {{g}}.',
    ],
    answerSummary: 'A: { {{lo}}, {{l1}}, {{l2}}, {{hi}} }; B: 0 ≤ x ≤ {{g}}',
    commonError: 'Writing {{lo}} ≤ x ≤ {{hi}} for the boxes. That includes {{lo}}.5 boxes; a count of boxes is discrete, so list the whole numbers as a set.',
  },
  generator: {
    parameters: {
      lo: { type: 'int', min: 2, max: 6 },
      g: { type: 'int', min: 12, max: 20 },
    },
    derived: { l1: 'lo + 1', l2: 'lo + 2', hi: 'lo + 3' },
  },
  questionFamily: family,
};

// Honors 29 · A.2C · angle 3 · the equation of a graphed line with a fraction slope.
const h29 = {
  questionId: 'dol5-honors-q29',
  standard: 'A.2C',
  alignments: teks('A.2C', 'A.3A'),
  studentActions: ['readGraph', 'multipleResponses'],
  dok: 2,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'The graph of a linear function is shown. What is the equation of the line? Write it in the form y = mx + b.',
  graph: {
    xMin: -10, xMax: 10, yMin: -10, yMax: 10,
    functions: [{ type: 'line', m: '{{m}}', b: '{{b}}' }],
  },
  responses: [
    { id: 'line', label: 'Equation of the line', answer: 'y = ({{sp}}/{{q}})x {{b|signed}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
  ],
  hints: [
    'Read the y-intercept where the line crosses the y-axis. That is b.',
    'Find a second point where the line crosses grid lines exactly. Count the rise and the run from the y-intercept to that point.',
    'The slope is rise ÷ run. It is a fraction here; keep its sign.',
  ],
  scaffold: {
    prompt: 'Let’s back up. From (0, 1) to (3, 3), the rise and run give a slope of…',
    options: ['2/3', '3/2'],
    correct: '2/3',
  },
  solutionReview: {
    headline: 'y = ({{sp}}/{{q}})x {{b|signed}}',
    reasoning: [
      'The line crosses the y-axis at (0, {{b}}), so b = {{b}}.',
      'It also passes through the grid point ({{q}}, {{y2}}). From (0, {{b}}) to ({{q}}, {{y2}}), the rise is {{sp}} and the run is {{q}}.',
      'The slope is {{sp}}/{{q}}.',
      'The equation is y = ({{sp}}/{{q}})x {{b|signed}}.',
    ],
    answerSummary: 'y = ({{sp}}/{{q}})x {{b|signed}}',
    commonError: 'Writing the slope as run over rise, {{q}} ÷ {{sp|paren}}. The slope is the rise (up or down) over the run (across).',
  },
  generator: {
    parameters: {
      p: { type: 'int', min: 1, max: 4 },
      q: { type: 'int', min: 2, max: 5 },
      s: { type: 'choice', values: [-1, 1] },
      b: { type: 'int', min: -4, max: 4, exclude: [0] },
    },
    derived: { sp: 's*p', m: 's*p/q', y2: 'b + s*p' },
    constraints: ['gcd(p, q) == 1', 'p != q'],
  },
  questionFamily: family,
};

// Honors 30 · A.2C · angle 4 · from a slope and a point, in standard form.
const h30 = {
  questionId: 'dol5-honors-q30',
  standard: 'A.2C',
  alignments: teks('A.2C', 'A.3A'),
  studentActions: ['multipleResponses'],
  dok: 3,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'A line has a slope of −{{p}}/{{q}} and passes through the point ({{x1}}, {{y1}}). Write an equation of the line in standard form, Ax + By = C, where A, B and C are integers and A is positive.',
  responses: [
    { id: 'line', label: 'Equation in standard form', answer: '{{p|coef}}x + {{q}}y = {{C}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
  ],
  hints: [
    'Start with point-slope form: y − y₁ = m(x − x₁), using the point and the slope.',
    'Multiply both sides by {{q}} to clear the fraction.',
    'Move the x-term to the left side and the numbers to the right side, so it looks like Ax + By = C with A positive.',
  ],
  scaffold: {
    prompt: 'Let’s back up. Point-slope form for slope m through (x₁, y₁) is…',
    options: ['y − y₁ = m(x − x₁)', 'y − x₁ = m(x − y₁)'],
    correct: 'y − y₁ = m(x − x₁)',
  },
  solutionReview: {
    headline: '{{p|coef}}x + {{q}}y = {{C}}',
    reasoning: [
      'Point-slope form: y − {{y1|paren}} = −({{p}}/{{q}})(x − {{x1|paren}}).',
      'Multiply both sides by {{q}}: {{q}}(y − {{y1|paren}}) = −{{p}}(x − {{x1|paren}}), so {{q}}y {{qy1|term}} = −{{p|coef}}x {{px1|term}}.',
      'Add {{p|coef}}x to both sides and move the number: {{p|coef}}x + {{q}}y = {{C}}.',
      'Check the point: {{p|coef}}({{x1}}) + {{q}}({{y1}}) = {{C}}.',
    ],
    answerSummary: '{{p|coef}}x + {{q}}y = {{C}}',
    commonError: 'Dropping the minus sign of the slope, which gives {{p|coef}}x − {{q}}y. A negative slope in standard form has A and B with the same sign.',
  },
  generator: {
    parameters: {
      p: { type: 'int', min: 1, max: 4 },
      q: { type: 'int', min: 2, max: 5 },
      x1: { type: 'int', min: -5, max: 5, exclude: [0] },
      y1: { type: 'int', min: -5, max: 5, exclude: [0] },
    },
    derived: { C: 'p*x1 + q*y1', qy1: '-q*y1', px1: 'p*x1' },
    constraints: ['gcd(p, q) == 1', 'p != q', 'p*x1 + q*y1 != 0', 'x1 != y1'],
  },
  questionFamily: family,
};

/*
 * Five audited CCMR items from MathMaster's Digital SAT bank. Each is a harder
 * version of a regular question or a harder angle on the same TEKS, and each
 * is a student-produced response: no choices.
 *
 *   Honors 8   A.5A  variables on both sides with a term outside the parentheses (item 36, harder)
 *   Honors 22  A.5C  elimination when neither variable cancels yet (place 22, harder)
 *   Honors 31  A.3A  the slope from two points, with negative coordinates (A.3A angle 3)
 *   Honors 32  A.3A  the unknown coefficient of a standard-form line with a given slope (item 24, reversed)
 *   Honors 33  A.5A  when two rental companies charge the same (an equation from words)
 *
 * Why they are written into the file: for an Honors class Pre-Flight makes
 * about 15% of Practice audited CCMR items (round(0.15 × 33) = 5), replacing
 * questions from the end when the file has too few, and the replacements can
 * be multiple-choice SAT items. With these five, the target is met and nothing
 * is replaced. As in the DOL #3 Honors review (build-algebra1-dol3-honors.mjs),
 * the bank's prompt, answer, generator and provenance are kept, and the
 * supports every question here has are added.
 */
export const HONORS_CCMR_DOCUMENTS = Object.freeze([
  {
    framework: 'digitalSAT',
    documentId: 'mm_sat_A_5A_challenge_1_nested_both_sides_v21',
    questionId: 'dol5-honors-q08',
    teks: 'A.5A',
    scaffold: {
      prompt: 'Let’s back up. 3(x − 2) + 4 is equal to…',
      // The other choice is the usual slip, distributing to the first term only;
      // it must not be an equal expression (3x − 2 IS 3x − 6 + 4).
      options: ['3x − 2 + 4', '3x − 6 + 4'],
      correct: '3x − 6 + 4',
    },
    commonError: 'Multiplying only the first term in the parentheses. The number outside multiplies both terms; the number after the parentheses is added once, after you distribute.',
  },
  {
    framework: 'digitalSAT',
    documentId: 'mm_sat_A_5C_2_elimination_pair_v21',
    questionId: 'dol5-honors-q22',
    teks: 'A.5C',
    scaffold: {
      prompt: 'Let’s back up. To eliminate x from 2x + 3y = 12 and 5x + 4y = 23, multiply the first equation by 5 and the second by…',
      options: ['2', '5'],
      correct: '2',
    },
    commonError: 'Multiplying only one side of an equation, or only some of its terms. When you scale an equation to eliminate a variable, multiply every term on both sides.',
  },
  {
    framework: 'digitalSAT',
    documentId: 'mm_sat_A_3A_1_slope-two-points_v21',
    questionId: 'dol5-honors-q31',
    teks: 'A.3A',
    scaffold: {
      prompt: 'Let’s back up. From (−2, 5) to (1, −4), the change in y is…',
      options: ['−9', '−1'],
      correct: '−9',
    },
  },
  {
    framework: 'digitalSAT',
    documentId: 'mm_sat_A_3A_challenge_1_parameter-from-slope_v21',
    questionId: 'dol5-honors-q32',
    teks: 'A.3A',
    scaffold: {
      prompt: 'Let’s back up. Solved for y, the line 2x + 5y = 10 has slope…',
      options: ['−2/5', '2/5'],
      correct: '−2/5',
    },
  },
  {
    framework: 'digitalSAT',
    documentId: 'mm_sat_A_5A_challenge_2_equal_cost_v21',
    questionId: 'dol5-honors-q33',
    teks: 'A.5A',
    scaffold: {
      prompt: 'Let’s back up. A charge of $20 plus $7 per hour, for h hours, is…',
      options: ['20 + 7h', '27h'],
      correct: '20 + 7h',
    },
    commonError: 'Setting the hourly rates equal, or the fees equal. The companies charge the same when their whole totals, fee plus hourly charge, are equal.',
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
// A part that is itself a sum or difference, such as {{y2}}-{{y1}}, keeps its
// parentheses: (44 − 8)/(9 − 3), not 44 − 8/9 − 3.
const fractionPart = (part) => (/^-?[^+-]+$/.test(part.trim()) ? part : `(${part})`);
const plainLine = (text) => plainSolutionText(String(text).replace(FRACTION, (_, top, bottom) => `${fractionPart(top)}/${fractionPart(bottom)}`).replace(/-\s*(\w+)\/(\{\{\w+\}\})/g, '−$1/$2'));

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
const [h08, h22, h31, h32, h33] = HONORS_CCMR_DOCUMENTS.map(honorsCcmrQuestion);
// A.3A angle 3 is two points WITH negative coordinates: the bank's first point
// can be anywhere from x = −6 to 3, so this review keeps it in quadrant III.
h31.generator = { ...h31.generator, constraints: [...(h31.generator.constraints || []), 'x1 < 0', 'y1 < 0'] };
// Where a bank's worked solution is one line, the steps a student takes are
// added after it, as support, in the bank's own letters.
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
// The bank's note for this item is about how it was generated, not how to solve
// it; the worked steps replace it.
h22.solutionReview.headline = 'The solution is ({{x}}, {{y}}).';
h22.solutionReview.reasoning = [
  'Make the x-terms match: multiplying the first equation by {{c}} and the second by {{a}} gives both the same x-coefficient. (If they already match, go straight to the next step.)',
  'Subtract one equation from the other. The x-terms cancel, leaving an equation in y alone. Solve it: y = {{y}}.',
  'Put y = {{y}} into the first equation, {{a}}x + {{b}}y = {{r1}}, and solve for x: x = {{x}}.',
  'Check ({{x}}, {{y}}) in the second equation: {{c}}({{x}}) + {{d}}({{y}}) = {{r2}}.',
];
h22.solutionReview.answerSummary = '({{x}}, {{y}})';
h22.hints = [
  'Look at the coefficients. If the x-terms do not match yet, multiply one or both equations by a number so they do.',
  'Subtract the equations so the x-terms cancel. Solve the equation that is left for y.',
  'Put y into one of the original equations to find x. Write the answer as (x, y).',
];
h31.hints = [
  'Slope is the change in y divided by the change in x.',
  'Subtract in the same order for both: second y minus first y, and second x minus first x.',
  'Watch the negative signs: subtracting a negative number is adding.',
];
h32.hints = [
  'Solve kx + {{B}}y = {{C}} for y, keeping k as a letter.',
  'After you subtract kx and divide by {{B}}, the slope is the coefficient of x. Write it in terms of k.',
  'Set that slope equal to {{m}} and solve for k.',
];
h33.solutionReview.reasoning = [
  ...h33.solutionReview.reasoning,
  'Company A’s total for h hours is {{baseA}} + {{rateA}}h. Company B’s total is {{baseB}} + {{rateB}}h.',
  'Set them equal: {{baseA}} + {{rateA}}h = {{baseB}} + {{rateB}}h. Subtract {{rateB}}h and {{baseA}} from both sides.',
  'Divide by the difference of the rates to find h = {{hours}}. Check: both companies charge the same for {{hours}} hours.',
];
h33.hints = [
  'Write an expression for each company’s total charge for h hours: the fee plus the rate times h.',
  'The charges are the same when the two expressions are equal. Write that equation.',
  'Get the h-terms on one side and the numbers on the other, then divide.',
];

/* ---------------------------------------------------------------- the files */

export const REGULAR_QUESTIONS = Object.freeze([
  // Part 1: one question for each DOL #5 question, in blueprint order.
  q01, q02, q03, q04, q05, q06, q07, q08, q09, q10, q11, q12, q13,
  // Part 2: the blueprint again, each TEKS from a new angle.
  q14, q15, q16, q17, q18, q19, q20, q21, q22, q23, q24, q25, q26,
]);
export const HONORS_QUESTIONS = Object.freeze([
  q01, q02, q03, q04, q05, q06, q07, h08, q09, q10Honors, q11, q12, q13,
  q14, q15, q16, q17, q18, q19, q20, q21, h22, q23, q24, q25, q26,
  // Honors: the harder angles.
  h27, h28, h29, h30, h31, h32, h33,
]);

/** Questions per TEKS in the review: twice the DOL #5 blueprint. */
export const REVIEW_BLUEPRINT = Object.freeze(Object.fromEntries(Object.entries(DOL5_BLUEPRINT).map(([code, n]) => [code, 2 * n])));

/*
 * THE ANGLES. Every question on a TEKS comes at it from a different angle
 * than the others on that TEKS in the same file: a different representation,
 * direction, context or thinking demand (the owner, 2026-12-04). The angles are
 * the owner's list, in its order; the regular file takes the first
 * REVIEW_BLUEPRINT[code] of each, the Honors file takes all of them, and
 * `honors: true` marks an angle only Honors gets.
 */
export const DOL5_ANGLES = Object.freeze({
  'A.2A': [
    { id: 'A.2A-1', text: 'Discrete domain as a set, from a table of a real situation' },
    { id: 'A.2A-2', text: 'Continuous range as an inequality, from a graph of a real situation' },
    { id: 'A.2A-3', text: 'Domain and range of a graphed segment with an open and a closed end', honors: true },
    { id: 'A.2A-4', text: 'Decide discrete or continuous from words, and write the reasonable domain', honors: true },
  ],
  'A.2C': [
    { id: 'A.2C-1', text: 'From a table whose x-values skip' },
    { id: 'A.2C-2', text: 'From words with two data points (a flat fee plus a rate)' },
    { id: 'A.2C-3', text: 'From a graph with a fraction slope', honors: true },
    { id: 'A.2C-4', text: 'From a slope and a point, in standard form', honors: true },
  ],
  'A.2I': [
    { id: 'A.2I-1', text: 'From two tables' },
    { id: 'A.2I-2', text: 'From words: two purchases of the same two items' },
    { id: 'A.2I-3', text: 'From a graph of two lines' },
    { id: 'A.2I-4', text: 'From words: a total count and a total value' },
  ],
  'A.3A': [
    { id: 'A.3A-1', text: 'From Ax + By = C' },
    { id: 'A.3A-2', text: 'From a table' },
    { id: 'A.3A-3', text: 'From two points with negative coordinates', honors: true },
    { id: 'A.3A-4', text: 'Backward: the coefficient that gives a standard-form line its slope', honors: true },
  ],
  'A.3C': [
    { id: 'A.3C-1', text: 'Graph y = mx + b with a fraction slope' },
    { id: 'A.3C-2', text: 'Read the y-intercept (and the zero) from a graph' },
    { id: 'A.3C-3', text: 'The x-intercept (zero) from standard form' },
    { id: 'A.3C-4', text: 'What the intercepts mean in a real situation' },
  ],
  'A.3F': [
    { id: 'A.3F-1', text: 'Graph two lines and state the intersection' },
    { id: 'A.3F-2', text: 'Parallel lines: no solution' },
  ],
  'A.3G': [
    { id: 'A.3G-1', text: 'Estimate where two pricing plans cost the same, within a tolerance' },
    { id: 'A.3G-2', text: 'Interpret the crossing: when one is ahead after that point' },
  ],
  'A.5A': [
    { id: 'A.5A-1', text: 'Distributive property with variables on both sides' },
    { id: 'A.5A-2', text: 'Geometry: a perimeter' },
    { id: 'A.5A-3', text: 'Fraction coefficients' },
    { id: 'A.5A-4', text: 'Find the error in a worked solution, then solve it' },
    { id: 'A.5A-5', text: 'An equation from words: when two companies charge the same', honors: true },
  ],
  'A.5C': [
    { id: 'A.5C-1', text: 'Word problem: a count plus a value' },
    { id: 'A.5C-2', text: 'Substitution giving a fraction' },
    { id: 'A.5C-3', text: 'Elimination from standard form' },
    { id: 'A.5C-4', text: 'The missing coefficient that gives the system a known solution' },
  ],
});

/** What the student is given, for each question: one of REPRESENTATIONS. */
export const REPRESENTATIONS = Object.freeze([
  'table', 'two tables', 'graph', 'graph of a situation', 'words', 'words: a count and a value',
  'equation', 'equations', 'standard-form equation', 'standard-form equations', 'two points', 'point and slope',
  'geometry figure', 'worked solution',
]);

/** Each question's angle (an id from DOL5_ANGLES) and representation. A harder Honors version keeps its angle. */
export const QUESTION_ANGLE = Object.freeze({
  'dol5-review-q01': { angle: 'A.2A-1', representation: 'table' },
  'dol5-review-q02': { angle: 'A.2C-1', representation: 'table' },
  'dol5-review-q03': { angle: 'A.2I-1', representation: 'two tables' },
  'dol5-review-q04': { angle: 'A.2I-2', representation: 'words' },
  'dol5-review-q05': { angle: 'A.3C-1', representation: 'equation' },
  'dol5-review-q06': { angle: 'A.3C-2', representation: 'graph' },
  'dol5-review-q07': { angle: 'A.5A-2', representation: 'geometry figure' },
  'dol5-review-q08': { angle: 'A.5A-1', representation: 'equation' },
  'dol5-review-q09': { angle: 'A.5C-1', representation: 'words: a count and a value' },
  'dol5-review-q10': { angle: 'A.5C-2', representation: 'equations' },
  'dol5-review-q11': { angle: 'A.3A-1', representation: 'standard-form equation' },
  'dol5-review-q12': { angle: 'A.3F-1', representation: 'equations' },
  'dol5-review-q13': { angle: 'A.3G-1', representation: 'graph of a situation' },
  'dol5-review-q14': { angle: 'A.2A-2', representation: 'graph of a situation' },
  'dol5-review-q15': { angle: 'A.2C-2', representation: 'words' },
  'dol5-review-q16': { angle: 'A.2I-3', representation: 'graph' },
  'dol5-review-q17': { angle: 'A.2I-4', representation: 'words: a count and a value' },
  'dol5-review-q18': { angle: 'A.3C-3', representation: 'standard-form equation' },
  'dol5-review-q19': { angle: 'A.3C-4', representation: 'words' },
  'dol5-review-q20': { angle: 'A.5A-3', representation: 'equation' },
  'dol5-review-q21': { angle: 'A.5A-4', representation: 'worked solution' },
  'dol5-review-q22': { angle: 'A.5C-3', representation: 'standard-form equations' },
  'dol5-review-q23': { angle: 'A.5C-4', representation: 'equations' },
  'dol5-review-q24': { angle: 'A.3A-2', representation: 'table' },
  'dol5-review-q25': { angle: 'A.3F-2', representation: 'standard-form equation' },
  'dol5-review-q26': { angle: 'A.3G-2', representation: 'graph of a situation' },
  'dol5-honors-q08': { angle: 'A.5A-1', representation: 'equation' },
  'dol5-honors-q10': { angle: 'A.5C-2', representation: 'equations' },
  'dol5-honors-q22': { angle: 'A.5C-3', representation: 'standard-form equations' },
  'dol5-honors-q27': { angle: 'A.2A-3', representation: 'graph' },
  'dol5-honors-q28': { angle: 'A.2A-4', representation: 'words' },
  'dol5-honors-q29': { angle: 'A.2C-3', representation: 'graph' },
  'dol5-honors-q30': { angle: 'A.2C-4', representation: 'point and slope' },
  'dol5-honors-q31': { angle: 'A.3A-3', representation: 'two points' },
  'dol5-honors-q32': { angle: 'A.3A-4', representation: 'standard-form equation' },
  'dol5-honors-q33': { angle: 'A.5A-5', representation: 'words' },
});

/** Which released STAAR item (2026 Algebra I) each question mirrors; null when written from the TEKS and the angle list. */
export const RELEASED_ITEM = Object.freeze({
  'dol5-review-q01': 23, 'dol5-review-q02': 29, 'dol5-review-q03': 7, 'dol5-review-q04': 50,
  'dol5-review-q05': 9, 'dol5-review-q06': 49, 'dol5-review-q07': 17, 'dol5-review-q08': 36,
  'dol5-review-q09': 3, 'dol5-review-q10': 38, 'dol5-review-q11': 24, 'dol5-review-q12': null,
  'dol5-review-q13': null, 'dol5-review-q14': 44, 'dol5-review-q15': 40, 'dol5-review-q16': null,
  'dol5-review-q17': null, 'dol5-review-q18': null, 'dol5-review-q19': null, 'dol5-review-q20': null,
  'dol5-review-q21': null, 'dol5-review-q22': null, 'dol5-review-q23': null, 'dol5-review-q24': null,
  'dol5-review-q25': null, 'dol5-review-q26': null,
  'dol5-honors-q08': 36, 'dol5-honors-q10': 38, 'dol5-honors-q22': null, 'dol5-honors-q27': null,
  'dol5-honors-q28': null, 'dol5-honors-q29': null, 'dol5-honors-q30': null, 'dol5-honors-q31': null,
  'dol5-honors-q32': 24, 'dol5-honors-q33': null,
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
    instructions: 'Review for District DOL #5. It has 26 questions, twice as many as the DOL: questions 1–13 follow the DOL #5 blueprint, one for each question on the test, and questions 14–26 cover the same skills again from a different angle (a graph instead of a table, working backward, finding a mistake). They are written like STAAR questions, with no multiple choice. You type each answer or build it on a graph. Every student gets their own numbers. You have 3 tries on each question, and hints are there when you need them. You do not have to finish in one sitting: work on it over several days.',
  },
  variantPolicy: clone(VARIANTS),
  sections: [{
    id: 'dol5-review-practice',
    title: 'DOL #5 Review — Practice',
    recommendedMinutes: 150,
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
    instructions: 'Review for District DOL #5. It has 33 questions. Questions 1–13 follow the DOL #5 blueprint, one for each question on the test, and questions 14–26 cover the same skills again from a different angle. Questions 8, 10 and 22 are harder versions of the same skills. Questions 27–33 go further: open and closed endpoints, discrete or continuous, an equation from a graph or from a slope and a point, slope from two points or backward from standard form, and an equation from a cost comparison. Questions 8, 22, 31, 32 and 33 are SAT questions. They are written like STAAR questions, with no multiple choice. Every student gets their own numbers. You have 3 tries on each question, and hints are there when you need them. You do not have to finish in one sitting: work on it over several days.',
  },
  variantPolicy: clone(VARIANTS),
  sections: [{
    id: 'dol5-honors-review-practice',
    title: 'DOL #5 Review — Honors Practice',
    recommendedMinutes: 195,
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
