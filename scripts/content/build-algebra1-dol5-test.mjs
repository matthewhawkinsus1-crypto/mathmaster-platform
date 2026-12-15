#!/usr/bin/env node
/*
 * THE ALGEBRA I AND ALGEBRA I HONORS DOL #5 TEST, IN STAAR MODE.
 *
 *   node scripts/content/build-algebra1-dol5-test.mjs
 *
 * Writes teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_Test.json and
 * Algebra1_DOL5_Test_Honors.json. This file is the source of both: edit a
 * question here and run it again. tests/platform/algebra1Dol5Test.test.mjs
 * fails if a committed file is not exactly what this writes.
 *
 * The blueprint is the DOL #5 Review's (build-algebra1-dol5-review.mjs): the
 * district DOL #5 blueprint of 13 questions, in its order,
 *
 *   A.2A 1  A.2C 1  A.2I 2  A.3C 2  A.5A 2  A.5C 2  A.3A 1  A.3F 1  A.3G 1
 *
 * Test question N assesses what Review question N practised: the same TEKS,
 * the same angle and the same kind of answer, with a new situation and its
 * own numbers (REVIEW_PARALLEL). Nothing is copied from the review, so a
 * student who memorised a review answer has nothing to reuse.
 *
 * The test is one DOL section shown on the STAAR test screen
 * (`presentation: "staar"`, src/platform/staar/staarPresentation.js): one
 * question per page, Back/Next, Mark for Review, the end-of-test review page,
 * the STAAR toolbar and the Algebra I reference sheet. STAAR mode is a
 * presentation only; the section's own rules make it a test: one try, no
 * hints, and feedback after the student submits the whole test.
 *
 * There is no multiple choice: every answer is typed or built on a graph, as
 * in the review. Every question is an assignment-local Question Family, so
 * every student gets their own numbers.
 *
 * The Honors test keeps the 13 places and the 13 TEKS, and every place is a
 * harder version of the same skill (HONORS_HARDER says how). Three are DOK 3
 * (8: find the error; 11: work backward from a slope; 13: interpret the
 * crossing), so the Honors file meets the Honors depth rule on its own.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const DOL5_DIR = 'teacher-import-jsons/algebra1-dol5';
export const REGULAR_FILE = `${DOL5_DIR}/Algebra1_DOL5_Test.json`;
export const HONORS_FILE = `${DOL5_DIR}/Algebra1_DOL5_Test_Honors.json`;

/** The district DOL #5 blueprint: questions per TEKS (the review's DOL5_BLUEPRINT). */
export const DOL5_BLUEPRINT = Object.freeze({
  'A.2A': 1, 'A.2C': 1, 'A.2I': 2, 'A.3C': 2, 'A.5A': 2, 'A.5C': 2, 'A.3A': 1, 'A.3F': 1, 'A.3G': 1,
});
/** The TEKS of each place, 1–13, in blueprint order (the review's questions 1–13). */
export const BLUEPRINT_ORDER = Object.freeze([
  'A.2A', 'A.2C', 'A.2I', 'A.2I', 'A.3C', 'A.3C', 'A.5A', 'A.5A', 'A.5C', 'A.5C', 'A.3A', 'A.3F', 'A.3G',
]);

const teks = (primary, ...secondary) => [
  { framework: 'teks', code: primary, role: 'primary' },
  ...secondary.map((code) => ({ framework: 'teks', code, role: 'secondary' })),
];
const family = { scope: 'assignment' };
const clone = (value) => JSON.parse(JSON.stringify(value));

/* ------------------------------------------------- the regular questions */

// 1 · A.2A · parallels review 1 (discrete domain and range from a table, as sets).
const t01 = {
  questionId: 'dol5-test-q01',
  standard: 'A.2A',
  alignments: teks('A.2A'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'The art club sells raffle tickets for ${{p}} each. Each person may buy from {{x1}} to {{x5}} tickets. The table shows the total cost, y, of buying x tickets, for every number of tickets a person can buy. What is the domain of the function? What is the range? Write each one as a set, such as {1, 2, 3}.',
  table: {
    columns: [{ key: 'x', label: 'Tickets bought, x' }, { key: 'y', label: 'Total cost ($), y' }],
    rows: [
      { x: '{{x1}}', y: '{{c1}}' },
      { x: '{{x2}}', y: '{{c2}}' },
      { x: '{{x3}}', y: '{{c3}}' },
      { x: '{{x4}}', y: '{{c4}}' },
      { x: '{{x5}}', y: '{{c5}}' },
    ],
  },
  responses: [
    { id: 'domain', label: 'Domain', answer: '{{{x1}}, {{x2}}, {{x3}}, {{x4}}, {{x5}}}', type: 'set', toolProfile: 'set' },
    { id: 'range', label: 'Range', answer: '{{{c1}}, {{c2}}, {{c3}}, {{c4}}, {{c5}}}', type: 'set', toolProfile: 'set' },
  ],
  solutionReview: {
    headline: 'Domain {{{x1}}, {{x2}}, {{x3}}, {{x4}}, {{x5}}}; range {{{c1}}, {{c2}}, {{c3}}, {{c4}}, {{c5}}}.',
    reasoning: [
      'The x-values are the numbers of tickets a person can buy: {{x1}}, {{x2}}, {{x3}}, {{x4}} and {{x5}}. Nobody buys part of a ticket, so these are the only x-values.',
      'Domain: {{{x1}}, {{x2}}, {{x3}}, {{x4}}, {{x5}}}.',
      'The y-values are the total costs in the table: {{c1}}, {{c2}}, {{c3}}, {{c4}} and {{c5}}.',
      'Range: {{{c1}}, {{c2}}, {{c3}}, {{c4}}, {{c5}}}.',
    ],
    answerSummary: 'domain {{{x1}}, {{x2}}, {{x3}}, {{x4}}, {{x5}}}; range {{{c1}}, {{c2}}, {{c3}}, {{c4}}, {{c5}}}',
    commonError: 'Writing the domain as {{x1}} ≤ x ≤ {{x5}}. That would include {{x1}}.5 tickets; the function is discrete, so the domain is only the whole numbers in the table.',
  },
  generator: {
    parameters: {
      p: { type: 'int', min: 2, max: 20 },
      x1: { type: 'int', min: 1, max: 3 },
    },
    derived: {
      x2: 'x1 + 1', x3: 'x1 + 2', x4: 'x1 + 3', x5: 'x1 + 4',
      c1: 'p*x1', c2: 'p*(x1 + 1)', c3: 'p*(x1 + 2)', c4: 'p*(x1 + 3)', c5: 'p*(x1 + 4)',
    },
  },
  questionFamily: family,
};

// 2 · A.2C · parallels review 2 (a linear function from a table whose x-values skip).
const t02 = {
  questionId: 'dol5-test-q02',
  standard: 'A.2C',
  alignments: teks('A.2C', 'A.3A'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'The table shows some values of the linear function g. What is the function? Write it in the form g(x) = mx + b.',
  table: {
    columns: [{ key: 'x', label: 'x' }, { key: 'gx', label: 'g(x)' }],
    rows: [
      { x: '-5', gx: '{{y1}}' },
      { x: '-2', gx: '{{y2}}' },
      { x: '1', gx: '{{y3}}' },
      { x: '3', gx: '{{y4}}' },
    ],
  },
  responses: [
    {
      id: 'function',
      label: 'The function g',
      answer: 'g(x) = {{m|coef}}x {{b|signed}}',
      // As in the review: a correct y = mx + b names the same line.
      acceptedAnswers: ['g(x) = {{m|coef}}x {{b|signed}}', 'y = {{m|coef}}x {{b|signed}}'],
      inputProfile: 'equation',
      equivalence: 'polynomialRelation',
    },
  ],
  solutionReview: {
    headline: 'g(x) = {{m|coef}}x {{b|signed}}',
    reasoning: [
      'Slope from the rows x = −2 and x = 1: ({{y3}} − {{y2|paren}}) ÷ (1 − (−2)) = {{dy}} ÷ 3 = {{m}}.',
      'Check with x = 1 and x = 3: ({{y4}} − {{y3|paren}}) ÷ 2 = {{m}}. The rate is constant.',
      'Use the row x = 1: {{y3}} = {{m}}(1) + b, so b = {{b}}.',
      'g(x) = {{m|coef}}x {{b|signed}}.',
    ],
    answerSummary: 'g(x) = {{m|coef}}x {{b|signed}}',
    commonError: 'Dividing the change in g(x) by 1 because the rows look like steps. The x-values jump by 3 or 2, so divide by the change in x.',
  },
  generator: {
    parameters: {
      m: { type: 'int', min: -5, max: 5, exclude: [-1, 0, 1] },
      b: { type: 'int', min: -9, max: 9, exclude: [0] },
    },
    derived: { y1: '-5*m + b', y2: '-2*m + b', y3: 'm + b', y4: '3*m + b', dy: '3*m' },
  },
  questionFamily: family,
};

// 3 · A.2I · parallels review 3 (a system from two tables; here Line 2 has the x = 0 row).
const t03 = {
  questionId: 'dol5-test-q03',
  standard: 'A.2I',
  alignments: teks('A.2I', 'A.2C'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'Line 1 and Line 2 are graphs of linear functions. The table shows four points on each line. Which system of equations is represented by Line 1 and Line 2? Write each equation in the form y = mx + b.',
  table: {
    columns: [
      { key: 'x1', label: 'Line 1: x' }, { key: 'y1', label: 'Line 1: y' },
      { key: 'x2', label: 'Line 2: x' }, { key: 'y2', label: 'Line 2: y' },
    ],
    rows: [
      { x1: '-3', y1: '{{a1}}', x2: '-2', y2: '{{c1}}' },
      { x1: '-1', y1: '{{a2}}', x2: '0', y2: '{{b2}}' },
      { x1: '1', y1: '{{a3}}', x2: '2', y2: '{{c3}}' },
      { x1: '3', y1: '{{a4}}', x2: '4', y2: '{{c4}}' },
    ],
  },
  responses: [
    { id: 'line1', label: 'Line 1', answer: 'y = {{m1|coef}}x {{b1|term}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
    { id: 'line2', label: 'Line 2', answer: 'y = {{m2|coef}}x {{b2|term}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
  ],
  solutionReview: {
    headline: 'y = {{m1|coef}}x {{b1|term}} and y = {{m2|coef}}x {{b2|term}}',
    reasoning: [
      'Line 1: from (−1, {{a2}}) to (1, {{a3}}), y changes by {{d1}} while x changes by 2, so the slope is {{m1}}.',
      'Line 1 has no row at x = 0. Use (1, {{a3}}): {{a3}} = {{m1|coef}}(1) + b, so b = {{b1}}. Line 1 is y = {{m1|coef}}x {{b1|term}}.',
      'Line 2: from (0, {{b2}}) to (2, {{c3}}), y changes by {{d2}} while x changes by 2, so the slope is {{m2}}. The row (0, {{b2}}) gives b = {{b2}}.',
      'Line 2 is y = {{m2|coef}}x {{b2|term}}.',
    ],
    answerSummary: 'y = {{m1|coef}}x {{b1|term}}; y = {{m2|coef}}x {{b2|term}}',
    commonError: 'Using the first y-value in Line 1’s table as its y-intercept. That row is at x = −3, not x = 0.',
  },
  generator: {
    parameters: {
      m1: { type: 'int', min: 1, max: 4 },
      b1: { type: 'int', min: -6, max: 6, exclude: [0] },
      m2: { type: 'int', min: -4, max: -1 },
      b2: { type: 'int', min: -6, max: 6, exclude: [0] },
    },
    derived: {
      a1: '-3*m1 + b1', a2: '-m1 + b1', a3: 'm1 + b1', a4: '3*m1 + b1',
      c1: '-2*m2 + b2', c3: '2*m2 + b2', c4: '4*m2 + b2',
      d1: '2*m1', d2: '2*m2',
    },
    constraints: ['b1 != b2'],
  },
  questionFamily: family,
};

// 4 · A.2I · parallels review 4 (two purchases of the same two items; write the system).
const t04 = {
  questionId: 'dol5-test-q04',
  taskType: 'application',
  standard: 'A.2I',
  alignments: teks('A.2I'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'A movie theater sells large popcorns for the same price each and drinks for the same price each. The Garcia family paid ${{t1}} for {{n1}} large popcorns and 3 drinks. The Lee family paid ${{t2}} for 2 large popcorns and {{n2}} drinks. Let x be the price of one large popcorn and y be the price of one drink, in dollars. What system of equations can be used to find the price of each item?',
  responses: [
    { id: 'garcia', label: 'Equation for the Garcia family’s purchase', answer: '{{n1}}x + 3y = {{t1}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
    { id: 'lee', label: 'Equation for the Lee family’s purchase', answer: '2x + {{n2}}y = {{t2}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
  ],
  solutionReview: {
    headline: '{{n1}}x + 3y = {{t1}} and 2x + {{n2}}y = {{t2}}',
    reasoning: [
      'Garcia family: {{n1}} popcorns cost {{n1}}x and 3 drinks cost 3y. Together they cost ${{t1}}, so {{n1}}x + 3y = {{t1}}.',
      'Lee family: 2 popcorns cost 2x and {{n2}} drinks cost {{n2}}y. Together they cost ${{t2}}, so 2x + {{n2}}y = {{t2}}.',
      'The system is {{n1}}x + 3y = {{t1}} and 2x + {{n2}}y = {{t2}}. (Its solution is x = {{px}} and y = {{py}}.)',
    ],
    answerSummary: '{{n1}}x + 3y = {{t1}}; 2x + {{n2}}y = {{t2}}',
    commonError: 'Putting the numbers of items on the wrong letters, such as {{n1}}y + 3x. The letter x is the popcorn price, so it goes with the number of popcorns.',
  },
  generator: {
    parameters: {
      n1: { type: 'int', min: 4, max: 6 },
      n2: { type: 'int', min: 4, max: 6 },
      px: { type: 'int', min: 5, max: 9 },
      py: { type: 'int', min: 2, max: 5 },
    },
    derived: { t1: 'n1*px + 3*py', t2: '2*px + n2*py' },
  },
  questionFamily: family,
};

// 5 · A.3C · parallels review 5 (graph y = mx + b with a fraction slope; here the slope is positive).
const t05 = {
  questionId: 'dol5-test-q05',
  standard: 'A.3C',
  alignments: teks('A.3C', 'A.3A'),
  studentActions: ['constructLine'],
  dok: 2,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'Graph the line y = ({{p}}/{{q}})x {{b|signed}}. Plot two points on the line. A line will connect the points.',
  mode: 'slopeIntercept',
  line: { m: '{{m}}', b: '{{b}}' },
  graphBounds: { xMin: -10, xMax: 10, yMin: -10, yMax: 10 },
  solutionReview: {
    headline: 'The line through (0, {{b}}) and ({{q}}, {{y2}}).',
    reasoning: [
      'The y-intercept is {{b}}, so plot (0, {{b}}).',
      'The slope is {{p}}/{{q}}: from (0, {{b}}), go up {{p}} and right {{q}} to ({{q}}, {{y2}}).',
      'Check: ({{p}}/{{q}})({{q}}) {{b|signed}} = {{y2}}. The line through the two points is the graph.',
    ],
    answerSummary: 'through (0, {{b}}) and ({{q}}, {{y2}})',
    commonError: 'Going up {{q}} and right {{p}}. The top number of the slope is the rise and the bottom number is the run.',
  },
  generator: {
    parameters: {
      p: { type: 'int', min: 1, max: 5 },
      q: { type: 'int', min: 2, max: 5 },
      b: { type: 'int', min: -7, max: 4, exclude: [0] },
    },
    derived: { m: 'p/q', y2: 'b + p' },
    constraints: ['p != q', 'gcd(p, q) == 1'],
  },
  questionFamily: family,
};

// 6 · A.3C · parallels review 6 (read the intercepts of a graphed line).
const t06 = {
  questionId: 'dol5-test-q06',
  standard: 'A.3C',
  alignments: teks('A.3C'),
  studentActions: ['readGraph', 'multipleResponses'],
  dok: 2,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'The graph of a linear function is shown. What is the x-intercept of the graph? What is the y-intercept of the graph?',
  graph: {
    xMin: -8, xMax: 8, yMin: -8, yMax: 8,
    functions: [{ type: 'line', m: '{{m}}', b: '{{c}}' }],
  },
  responses: [
    // Each box asks for one number, and says which: a one-try test leaves no doubt about the form.
    // (A point form would need ( , ) that a phone's number pad does not have: withheldVerdictKeypad.test.mjs.)
    { id: 'xIntercept', label: 'x-intercept: the line crosses the x-axis at x =', answer: '{{a}}', inputProfile: 'number' },
    { id: 'yIntercept', label: 'y-intercept: the line crosses the y-axis at y =', answer: '{{c}}', inputProfile: 'number' },
  ],
  solutionReview: {
    headline: 'x-intercept {{a}}; y-intercept {{c}}.',
    reasoning: [
      'The line crosses the x-axis, the horizontal axis, at ({{a}}, 0). The x-intercept is {{a}}.',
      'The line crosses the y-axis, the vertical axis, at (0, {{c}}). The y-intercept is {{c}}.',
    ],
    answerSummary: 'x-intercept {{a}}; y-intercept {{c}}',
    commonError: 'Swapping the two: the x-intercept is on the x-axis (horizontal), and the y-intercept is on the y-axis (vertical).',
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

// 7 · A.5A · parallels review 7 (a perimeter equation with the distributive property; here a rectangle).
const t07 = {
  questionId: 'dol5-test-q07',
  standard: 'A.5A',
  alignments: teks('A.5A'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'Rectangle ABCD has length AB = {{k}}(x − {{d}}) units and width BC = x + {{c}} units. The perimeter of the rectangle is {{P}} units. What are the length and the width of the rectangle?',
  figure: {
    type: 'rectangle',
    vertices: ['A', 'B', 'C', 'D'],
    sides: { AB: '{{k}}(x − {{d}})', BC: 'x + {{c}}' },
    notToScale: true,
    accessibleDescription: 'Rectangle ABCD. Side AB is labeled {{k}}(x − {{d}}) and side BC is labeled x + {{c}}. All lengths are in units.',
  },
  responses: [
    { id: 'ab', label: 'Length AB (units)', answer: '{{ab}}', inputProfile: 'number' },
    { id: 'bc', label: 'Width BC (units)', answer: '{{bc}}', inputProfile: 'number' },
  ],
  solutionReview: {
    headline: 'AB = {{ab}} units and BC = {{bc}} units.',
    reasoning: [
      'The perimeter of a rectangle is 2 × (length + width): 2[{{k}}(x − {{d}}) + x + {{c}}] = {{P}}.',
      'Divide both sides by 2: {{k}}(x − {{d}}) + x + {{c}} = {{half}}.',
      'Distribute and combine: {{k}}x − {{kd}} + x + {{c}} = {{half}}, so {{k1}}x {{cmkd|term}} = {{half}}, and {{k1}}x = {{k1x}}. So x = {{x}}.',
      'AB = {{k}}({{x}} − {{d}}) = {{ab}} units, and BC = {{x}} + {{c}} = {{bc}} units. Check: 2({{ab}} + {{bc}}) = {{P}}.',
    ],
    answerSummary: 'AB = {{ab}}; BC = {{bc}}',
    commonError: 'Giving x = {{x}} as a side length, or adding the two sides only once. Each side appears twice in the perimeter, and after you find x, put it into each side’s expression.',
  },
  generator: {
    parameters: {
      k: { type: 'int', min: 2, max: 4 },
      d: { type: 'int', min: 1, max: 4 },
      c: { type: 'int', min: 1, max: 6 },
      x: { type: 'int', min: 6, max: 14 },
    },
    derived: {
      ab: 'k*(x - d)', bc: 'x + c', P: '2*(k*(x - d) + x + c)', half: 'k*(x - d) + x + c',
      kd: 'k*d', k1: 'k + 1', cmkd: 'c - k*d', k1x: '(k + 1)*x',
    },
    // The length is the longer side, as its name says.
    // c ≠ kd keeps a constant term in the combined equation (no "4x  = 56").
    constraints: ['k*(x - d) > x + c', 'c != k*d'],
  },
  questionFamily: family,
};

// 8 · A.5A · parallels review 8 (distributive property, variables on both sides).
const t08 = {
  questionId: 'dol5-test-q08',
  standard: 'A.5A',
  alignments: teks('A.5A'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'What value of n makes the equation {{a}}(n − {{b}}) = {{c}}(n + {{d}}) true?',
  responses: [
    { id: 'n', label: 'n =', answer: '{{n}}', inputProfile: 'number' },
  ],
  solutionReview: {
    headline: 'n = {{n}}',
    reasoning: [
      'Distribute: {{a}}n − {{ab}} = {{c}}n + {{cd}}.',
      'Subtract {{c}}n from both sides: {{ac|coef}}n − {{ab}} = {{cd}}.',
      'Add {{ab}} to both sides: {{ac|coef}}n = {{abcd}}.',
      'n = {{n}}. Check: {{a}}({{n}} − {{b}}) = {{left}} and {{c}}({{n}} + {{d}}) = {{left}}.',
    ],
    answerSummary: 'n = {{n}}',
    commonError: 'Multiplying only the first term: {{a}}(n − {{b}}) is {{a}}n − {{ab}}, not {{a}}n − {{b}}.',
  },
  generator: {
    parameters: {
      a: { type: 'int', min: 2, max: 6 },
      s: { type: 'int', min: -1, max: 1, exclude: [0] },
      b: { type: 'int', min: 1, max: 5 },
      d: { type: 'int', min: 1, max: 6 },
    },
    derived: {
      c: 'a + s', ab: 'a*b', cd: '(a + s)*d', ac: '-s', abcd: 'a*b + (a + s)*d',
      n: '-s*(a*b + (a + s)*d)', left: 'a*(-s*(a*b + (a + s)*d) - b)',
    },
    constraints: ['a + s >= 2', 'b != d'],
  },
  questionFamily: family,
};

// 9 · A.5C · parallels review 9 (a count and a value; solve the system for one unknown).
const t09 = {
  questionId: 'dol5-test-q09',
  taskType: 'application',
  standard: 'A.5C',
  alignments: teks('A.5C', 'A.2I'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'The soccer team held a car wash. A regular wash cost ${{c}} and a deluxe wash cost ${{a}}. The team washed {{n}} cars and collected ${{t}} in all. How many deluxe washes did the team do?',
  responses: [
    { id: 'deluxe', label: 'Deluxe washes', answer: '{{dl}}', inputProfile: 'number' },
  ],
  solutionReview: {
    headline: 'The team did {{dl}} deluxe washes.',
    reasoning: [
      'Let x be the regular washes and y be the deluxe washes: x + y = {{n}} and {{c}}x + {{a}}y = {{t}}.',
      'From the first equation, x = {{n}} − y. Substitute: {{c}}({{n}} − y) + {{a}}y = {{t}}.',
      'Distribute and combine: {{cn}} + {{g}}y = {{t}}, so {{g}}y = {{gy}} and y = {{dl}}.',
      'Check: {{rg}} regular washes and {{dl}} deluxe washes make {{n}} cars, and {{c}}({{rg}}) + {{a}}({{dl}}) = {{t}}.',
    ],
    answerSummary: '{{dl}} deluxe washes',
    commonError: 'Giving the number of regular washes, {{rg}}. The question asks for the deluxe washes, the y in the system.',
  },
  generator: {
    parameters: {
      c: { type: 'int', min: 5, max: 10 },
      g: { type: 'int', min: 2, max: 6 },
      n: { type: 'int', min: 20, max: 40 },
      dl: { type: 'int', min: 5, max: 15 },
    },
    derived: { a: 'c + g', t: 'c*n + g*dl', cn: 'c*n', gy: 'g*dl', rg: 'n - dl' },
    constraints: ['n - dl >= 5', 'n - dl != dl'],
  },
  questionFamily: family,
};

// 10 · A.5C · parallels review 10 (substitution; the value of x is a fraction).
const t10 = {
  questionId: 'dol5-test-q10',
  standard: 'A.5C',
  alignments: teks('A.5C'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'Look at this system of equations: {{p}}x − {{q}}y = 0 and y = x + {{k}}. What is the value of x in the solution of the system? Write it as a fraction.',
  responses: [
    { id: 'x', label: 'x =', answer: '{{xn}}/{{xd}}', inputProfile: 'number' },
  ],
  solutionReview: {
    headline: 'x = {{xn}}/{{xd}}',
    reasoning: [
      'Substitute x + {{k}} for y: {{p}}x − {{q}}(x + {{k}}) = 0.',
      'Distribute: {{p}}x − {{q|coef}}x − {{qk}} = 0, so {{pq|coef}}x − {{qk}} = 0.',
      'Add {{qk}} to both sides: {{pq|coef}}x = {{qk}}. Divide by {{pq}} and simplify: x = {{xn}}/{{xd}}.',
    ],
    answerSummary: 'x = {{xn}}/{{xd}}',
    commonError: 'Distributing −{{q}}(x + {{k}}) as −{{q}}x + {{k}}. The −{{q}} multiplies both terms, so it is −{{q}}x − {{qk}}.',
  },
  generator: {
    parameters: {
      p: { type: 'int', min: 3, max: 9 },
      q: { type: 'int', min: 2, max: 8 },
      k: { type: 'int', min: 1, max: 5 },
    },
    derived: {
      pq: 'p - q', qk: 'q*k', xn: 'q*k/gcd(q*k, p - q)', xd: '(p - q)/gcd(q*k, p - q)',
    },
    constraints: ['p > q', 'xd != 1'],
  },
  questionFamily: family,
};

// 11 · A.3A · parallels review 11 (the slope of Ax + By = C; here the slope is positive).
const t11 = {
  questionId: 'dol5-test-q11',
  standard: 'A.3A',
  alignments: teks('A.3A'),
  studentActions: ['multipleResponses'],
  dok: 1,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'What is the slope of the line {{A}}x − {{B}}y = {{C}}? Write it as a fraction in simplest form.',
  responses: [
    { id: 'slope', label: 'Slope', answer: '{{A}}/{{B}}', inputProfile: 'number' },
  ],
  solutionReview: {
    headline: 'The slope is {{A}}/{{B}}.',
    reasoning: [
      'Subtract {{A}}x from both sides: −{{B}}y = −{{A}}x {{C|signed}}.',
      'Divide every term by −{{B}}: y = ({{A}}/{{B}})x {{Cb|signed}}.',
      'The slope is the coefficient of x: {{A}}/{{B}}. (The formula m = −A/B gives −{{A}}/(−{{B}}), the same value.)',
    ],
    answerSummary: 'slope {{A}}/{{B}}',
    commonError: 'Giving −{{A}}/{{B}}. Dividing by −{{B}} changes the sign of the x-term too, so the slope is positive.',
  },
  generator: {
    parameters: {
      A: { type: 'int', min: 2, max: 9 },
      B: { type: 'int', min: 2, max: 9 },
      C: { type: 'int', min: -24, max: 24, exclude: [0] },
    },
    derived: { Cb: '-C/B' },
    constraints: ['gcd(A, B) == 1', 'C % B == 0'],
  },
  questionFamily: family,
};

// 12 · A.3F · parallels review 12 (graph two lines and give the one solution; here one rises, one falls).
const t12 = {
  questionId: 'dol5-test-q12',
  standard: 'A.3F',
  alignments: teks('A.3F', 'A.5C'),
  studentActions: ['graphSystem'],
  dok: 2,
  difficultyBand: 2,
  questionWeight: 1,
  prompt: 'Graph both equations of the system y = {{m1|coef}}x {{b1|term}} and y = {{m2|coef}}x {{b2|term}} on the grid. How many solutions does the system have? What is the solution?',
  system: { m1: '{{m1}}', b1: '{{b1}}', m2: '{{m2}}', b2: '{{b2}}' },
  graph: { xMin: -10, xMax: 10, yMin: -10, yMax: 10 },
  interaction: 'construct',
  equationLabels: ['y = {{m1|coef}}x {{b1|term}}', 'y = {{m2|coef}}x {{b2|term}}'],
  solutionReview: {
    headline: 'One solution: ({{x0}}, {{y0}}).',
    reasoning: [
      'Graph y = {{m1|coef}}x {{b1|term}} through (0, {{b1}}) and (1, {{p1}}).',
      'Graph y = {{m2|coef}}x {{b2|term}} through (0, {{b2}}) and (1, {{p2}}).',
      'One line rises and the other falls, so they cross exactly once: at ({{x0}}, {{y0}}).',
      'Check: {{m1|coef}}({{x0}}) {{b1|term}} = {{y0}} and {{m2|coef}}({{x0}}) {{b2|term}} = {{y0}}.',
    ],
    answerSummary: '({{x0}}, {{y0}})',
    commonError: 'Giving a y-intercept as the solution. The solution is the point where the two lines cross each other, not where a line crosses the y-axis.',
  },
  generator: {
    parameters: {
      m1: { type: 'int', min: 1, max: 3 },
      m2: { type: 'int', min: -3, max: -1 },
      x0: { type: 'int', min: -4, max: 4, exclude: [0] },
      y0: { type: 'int', min: -5, max: 5 },
    },
    derived: { b1: 'y0 - m1*x0', b2: 'y0 - m2*x0', p1: 'y0 - m1*x0 + m1', p2: 'y0 - m2*x0 + m2' },
    constraints: [
      'abs(y0 - m1*x0) <= 8',
      'abs(y0 - m2*x0) <= 8',
      // Neither line passes through the origin: each equation shows its y-intercept.
      'y0 - m1*x0 != 0',
      'y0 - m2*x0 != 0',
      'x0 != y0',
    ],
  },
  questionFamily: family,
};

// 13 · A.3G · parallels review 13 (estimate where two pricing plans cost the same, from their graph).
const t13 = {
  questionId: 'dol5-test-q13',
  taskType: 'application',
  standard: 'A.3G',
  alignments: teks('A.3G', 'A.3F'),
  studentActions: ['readGraph', 'multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'Two gyms charge a joining fee plus a monthly fee. Gym A has a higher joining fee and a lower monthly fee. Gym B has a lower joining fee and a higher monthly fee. The graph shows the total cost at each gym, y dollars, after x months. Use the graph to estimate the solution of the system: after about how many months do the two gyms cost the same, and about how much is that cost?',
  graph: {
    xMin: 0, xMax: 12, yMin: 0, yMax: 400, xStep: 1, yStep: 20,
    xAxisLabel: 'Time', xAxisUnit: 'months', yAxisLabel: 'Total cost', yAxisUnit: 'dollars',
    functions: [
      { type: 'line', m: '{{ra}}', b: '{{fa}}', label: 'Gym A' },
      { type: 'line', m: '{{rb}}', b: '{{fb}}', label: 'Gym B' },
    ],
  },
  responses: [
    { id: 'months', label: 'About how many months (x)?', answer: '{{xs}}', inputProfile: 'number', numericTolerance: 0.5 },
    { id: 'dollars', label: 'About how many dollars (y)?', answer: '{{ys}}', inputProfile: 'number', numericTolerance: 10 },
  ],
  solutionReview: {
    headline: 'Both gyms cost about {{ys}} dollars after about {{xs}} months.',
    reasoning: [
      'Gym A’s line starts at ${{fa}} and rises ${{ra}} each month: y = {{ra}}x + {{fa}}. Gym B’s line is y = {{rb}}x {{fb|term}} (it starts at ${{fb}} and rises ${{rb}} each month).',
      'The lines cross at about ({{xs}}, {{ys}}).',
      'Check with the equations: {{ra}}({{xs}}) + {{fa}} = {{ys}} and {{rb}}({{xs}}) {{fb|term}} = {{ys}}.',
      'After about {{xs}} months both gyms cost about {{ys}} dollars. An answer within half a month and $10 of this is a good estimate.',
    ],
    answerSummary: 'about ({{xs}}, {{ys}})',
    commonError: 'Reading where a line crosses the y-axis. That is a joining fee, not the solution; the solution is where the two lines cross each other.',
  },
  generator: {
    parameters: {
      ra: { type: 'int', min: 10, max: 20, step: 5 },
      gap: { type: 'choice', values: [10, 20] },
      fb: { type: 'int', min: 10, max: 40, step: 10 },
      h: { type: 'int', min: 5, max: 18 },
    },
    derived: {
      rb: 'ra + gap', xs: 'h/2', fa: 'fb + gap*h/2', ys: '(ra + gap)*h/2 + fb',
    },
    constraints: ['(ra + gap)*h/2 + fb <= 340'],
  },
  questionFamily: family,
};

/* -------------------------------------------- the Honors questions (harder) */

// Honors 1 · A.2A · from words, with no table: the student builds both sets.
const h01 = {
  questionId: 'dol5-test-honors-q01',
  taskType: 'application',
  standard: 'A.2A',
  alignments: teks('A.2A'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'A bakery sells muffins only in boxes of {{b}}. A school orders at least {{lo}} boxes and at most {{hi}} boxes. The function gives the number of muffins, y, in x boxes. What are the reasonable domain and range of the function? Write each one as a set.',
  responses: [
    { id: 'domain', label: 'Domain', answer: '{{{lo}}, {{l1}}, {{l2}}, {{hi}}}', type: 'set', toolProfile: 'set' },
    { id: 'range', label: 'Range', answer: '{{{m0}}, {{m1}}, {{m2}}, {{m3}}}', type: 'set', toolProfile: 'set' },
  ],
  solutionReview: {
    headline: 'Domain {{{lo}}, {{l1}}, {{l2}}, {{hi}}}; range {{{m0}}, {{m1}}, {{m2}}, {{m3}}}.',
    reasoning: [
      'The school orders whole boxes, from {{lo}} to {{hi}}, so x can only be {{lo}}, {{l1}}, {{l2}} or {{hi}}. The function is discrete.',
      'Domain: {{{lo}}, {{l1}}, {{l2}}, {{hi}}}.',
      'Each box holds {{b}} muffins, so y = {{b}}x: {{b}}({{lo}}) = {{m0}}, {{b}}({{l1}}) = {{m1}}, {{b}}({{l2}}) = {{m2}} and {{b}}({{hi}}) = {{m3}}.',
      'Range: {{{m0}}, {{m1}}, {{m2}}, {{m3}}}.',
    ],
    answerSummary: 'domain {{{lo}}, {{l1}}, {{l2}}, {{hi}}}; range {{{m0}}, {{m1}}, {{m2}}, {{m3}}}',
    commonError: 'Writing {{lo}} ≤ x ≤ {{hi}}. That includes part of a box; a count of boxes is discrete, so list the whole numbers as a set.',
  },
  generator: {
    parameters: {
      b: { type: 'int', min: 4, max: 12 },
      lo: { type: 'int', min: 2, max: 6 },
    },
    derived: { l1: 'lo + 1', l2: 'lo + 2', hi: 'lo + 3', m0: 'b*lo', m1: 'b*(lo + 1)', m2: 'b*(lo + 2)', m3: 'b*(lo + 3)' },
  },
  questionFamily: family,
};

// Honors 2 · A.2C · from a graph with a fraction slope (the review's Honors 29 angle).
const h02 = {
  questionId: 'dol5-test-honors-q02',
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
      p: { type: 'int', min: 1, max: 5 },
      q: { type: 'int', min: 2, max: 5 },
      s: { type: 'choice', values: [-1, 1] },
      b: { type: 'int', min: -5, max: 5, exclude: [0] },
    },
    derived: { sp: 's*p', m: 's*p/q', y2: 'b + s*p' },
    constraints: ['gcd(p, q) == 1', 'p != q', 'abs(b + s*p) <= 9'],
  },
  questionFamily: family,
};

// Honors 3 · A.2I · two tables, neither with an x = 0 row: both y-intercepts are worked out.
const h03 = {
  questionId: 'dol5-test-honors-q03',
  standard: 'A.2I',
  alignments: teks('A.2I', 'A.2C'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'The table shows four points on Line 1 and four points on Line 2. Neither table includes x = 0. Write the system of equations that Line 1 and Line 2 represent, each in the form y = mx + b.',
  table: {
    columns: [
      { key: 'x1', label: 'Line 1: x' }, { key: 'y1', label: 'Line 1: y' },
      { key: 'x2', label: 'Line 2: x' }, { key: 'y2', label: 'Line 2: y' },
    ],
    rows: [
      { x1: '-3', y1: '{{a1}}', x2: '-4', y2: '{{c1}}' },
      { x1: '-1', y1: '{{a2}}', x2: '-1', y2: '{{c2}}' },
      { x1: '1', y1: '{{a3}}', x2: '2', y2: '{{c3}}' },
      { x1: '3', y1: '{{a4}}', x2: '5', y2: '{{c4}}' },
    ],
  },
  responses: [
    { id: 'line1', label: 'Line 1', answer: 'y = {{m1|coef}}x {{b1|term}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
    { id: 'line2', label: 'Line 2', answer: 'y = {{m2|coef}}x {{b2|term}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
  ],
  solutionReview: {
    headline: 'y = {{m1|coef}}x {{b1|term}} and y = {{m2|coef}}x {{b2|term}}',
    reasoning: [
      'Line 1: from (−1, {{a2}}) to (1, {{a3}}), y changes by {{d1}} while x changes by 2, so the slope is {{m1}}.',
      'Use (1, {{a3}}): {{a3}} = {{m1|coef}}(1) + b, so b = {{b1}}. Line 1 is y = {{m1|coef}}x {{b1|term}}.',
      'Line 2: from (−1, {{c2}}) to (2, {{c3}}), y changes by {{d2}} while x changes by 3, so the slope is {{m2}}.',
      'Use (2, {{c3}}): {{c3}} = {{m2|coef}}(2) + b, so b = {{b2}}. Line 2 is y = {{m2|coef}}x {{b2|term}}.',
    ],
    answerSummary: 'y = {{m1|coef}}x {{b1|term}}; y = {{m2|coef}}x {{b2|term}}',
    commonError: 'Dividing Line 2’s change in y by 1. Its x-values go up by 3, so divide the change in y by 3.',
  },
  generator: {
    parameters: {
      m1: { type: 'int', min: -4, max: 4, exclude: [0] },
      b1: { type: 'int', min: -6, max: 6, exclude: [0] },
      m2: { type: 'int', min: -3, max: 3, exclude: [0] },
      b2: { type: 'int', min: -6, max: 6, exclude: [0] },
    },
    derived: {
      a1: '-3*m1 + b1', a2: '-m1 + b1', a3: 'm1 + b1', a4: '3*m1 + b1',
      c1: '-4*m2 + b2', c2: '-m2 + b2', c3: '2*m2 + b2', c4: '5*m2 + b2',
      d1: '2*m1', d2: '3*m2',
    },
    constraints: ['m1 != m2', 'b1 != b2'],
  },
  questionFamily: family,
};

// Honors 4 · A.2I · words: one price is described from the other, plus a purchase.
const h04 = {
  questionId: 'dol5-test-honors-q04',
  taskType: 'application',
  standard: 'A.2I',
  alignments: teks('A.2I'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'At a school store, a calculator costs ${{e}} more than {{r}} times the price of a notebook. Mia paid ${{t}} for {{n}} notebooks and 1 calculator. Let x be the price of one notebook and y be the price of one calculator, in dollars. What system of equations can be used to find the price of each item?',
  responses: [
    { id: 'price', label: 'Equation that compares the prices', answer: 'y = {{r}}x + {{e}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
    { id: 'mia', label: 'Equation for Mia’s purchase', answer: '{{n}}x + y = {{t}}', inputProfile: 'equation', equivalence: 'polynomialRelation' },
  ],
  solutionReview: {
    headline: 'y = {{r}}x + {{e}} and {{n}}x + y = {{t}}',
    reasoning: [
      '"{{r}} times the price of a notebook" is {{r}}x, and "${{e}} more than" that adds {{e}}: y = {{r}}x + {{e}}.',
      'Mia: {{n}} notebooks cost {{n}}x and 1 calculator costs y. Together they cost ${{t}}, so {{n}}x + y = {{t}}.',
      'The system is y = {{r}}x + {{e}} and {{n}}x + y = {{t}}. (Its solution is x = {{px}} and y = {{py}}.)',
    ],
    answerSummary: 'y = {{r}}x + {{e}}; {{n}}x + y = {{t}}',
    commonError: 'Writing y = {{r}}(x + {{e}}). The {{e}} dollars are added after multiplying the notebook price by {{r}}, not before.',
  },
  generator: {
    parameters: {
      px: { type: 'int', min: 2, max: 5 },
      r: { type: 'int', min: 2, max: 4 },
      e: { type: 'int', min: 1, max: 6 },
      n: { type: 'int', min: 3, max: 6 },
    },
    derived: { py: 'r*px + e', t: 'n*px + r*px + e' },
    constraints: ['n != r'],
  },
  questionFamily: family,
};

// Honors 5 · A.3C · graph a line given in standard form (slope and intercepts worked out first).
const h05 = {
  questionId: 'dol5-test-honors-q05',
  standard: 'A.3C',
  alignments: teks('A.3C', 'A.3A'),
  studentActions: ['constructLine'],
  dok: 2,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'Graph the line {{A}}x {{B|signed}}y = {{C}}. Plot two points on the line. A line will connect the points.',
  mode: 'slopeIntercept',
  line: { m: '{{m}}', b: '{{v}}' },
  graphBounds: { xMin: -10, xMax: 10, yMin: -10, yMax: 10 },
  solutionReview: {
    headline: 'The line through ({{u}}, 0) and (0, {{v}}).',
    reasoning: [
      'Find the x-intercept: let y = 0, so {{A}}x = {{C}} and x = {{u}}. Plot ({{u}}, 0).',
      'Find the y-intercept: let x = 0, so {{B}}y = {{C}} and y = {{v}}. Plot (0, {{v}}).',
      'The line through the two intercepts is the graph. (Its slope is {{mn}}/{{md}}.)',
    ],
    answerSummary: 'through ({{u}}, 0) and (0, {{v}})',
    commonError: 'Plotting ({{v}}, 0) and (0, {{u}}). Setting y = 0 gives the x-intercept, and setting x = 0 gives the y-intercept.',
  },
  generator: {
    parameters: {
      u: { type: 'int', min: -6, max: 6, exclude: [-1, 0, 1] },
      v: { type: 'int', min: -6, max: 6, exclude: [-1, 0, 1] },
    },
    derived: {
      // v·x + u·y = u·v, scaled to lowest terms with A positive.
      A: 'abs(v)/gcd(u, v)', B: 'sign(v)*u/gcd(u, v)', C: 'sign(v)*u*v/gcd(u, v)',
      m: '-v/u', mn: '-v*sign(u)/gcd(u, v)', md: 'abs(u)/gcd(u, v)',
    },
    // Neither intercept divides the other, so no coefficient reduces to 1 ("1y").
    constraints: ['abs(u) % abs(v) != 0', 'abs(v) % abs(u) != 0'],
  },
  questionFamily: family,
};

// Honors 6 · A.3C · the intercepts of a graphed situation, and what each one means.
const h06 = {
  questionId: 'dol5-test-honors-q06',
  taskType: 'application',
  standard: 'A.3C',
  alignments: teks('A.3C', 'A.2A'),
  studentActions: ['readGraph', 'multipleResponses'],
  dok: 2,
  difficultyBand: 3,
  questionWeight: 1,
  prompt: 'A water tank is drained at a steady rate. The graph shows the number of gallons of water left in the tank, y, after x minutes. Use the intercepts of the graph to complete each sentence.',
  graph: {
    xMin: 0, xMax: 14, yMin: 0, yMax: 320, xStep: 1, yStep: 20,
    xAxisLabel: 'Time', xAxisUnit: 'minutes', yAxisLabel: 'Water left', yAxisUnit: 'gallons',
    functions: [{ type: 'line', m: '{{m}}', b: '{{w}}' }],
  },
  responses: [
    { id: 'start', label: 'The y-intercept means the tank starts with ___ gallons.', answer: '{{w}}', inputProfile: 'number' },
    { id: 'empty', label: 'The x-intercept means the tank is empty after ___ minutes.', answer: '{{e}}', inputProfile: 'number' },
  ],
  solutionReview: {
    headline: 'The tank starts with {{w}} gallons and is empty after {{e}} minutes.',
    reasoning: [
      'The y-intercept is where the line meets the y-axis, at x = 0 minutes: (0, {{w}}). Before any draining, the tank holds {{w}} gallons.',
      'The x-intercept is where the line meets the x-axis, where y = 0 gallons: ({{e}}, 0). After {{e}} minutes no water is left.',
    ],
    answerSummary: '{{w}} gallons; {{e}} minutes',
    commonError: 'Swapping the meanings. The y-intercept is an amount of water (at 0 minutes); the x-intercept is a time (at 0 gallons).',
  },
  generator: {
    parameters: {
      w: { type: 'int', min: 100, max: 300, step: 20 },
      e: { type: 'int', min: 4, max: 12 },
    },
    derived: { m: '-w/e' },
  },
  questionFamily: family,
};

// Honors 7 · A.5A · a triangle whose three sides are all expressions; the perimeter is a number.
const h07 = {
  questionId: 'dol5-test-honors-q07',
  standard: 'A.5A',
  alignments: teks('A.5A'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'Triangle PQR has side lengths PQ = {{a}}(x − {{d}}) units, QR = x + {{c}} units and PR = 2x units. The perimeter of the triangle is {{P}} units. What is the value of x? What is the length of the longest side?',
  figure: {
    type: 'triangle',
    vertices: ['P', 'Q', 'R'],
    sides: { PQ: '{{a}}(x − {{d}})', QR: 'x + {{c}}', PR: '2x' },
    notToScale: true,
    accessibleDescription: 'Triangle PQR. Side PQ is labeled {{a}}(x − {{d}}), side QR is labeled x + {{c}}, and side PR is labeled 2x. All lengths are in units.',
  },
  responses: [
    { id: 'x', label: 'x =', answer: '{{x}}', inputProfile: 'number' },
    { id: 'longest', label: 'Longest side (units)', answer: '{{pq}}', inputProfile: 'number' },
  ],
  solutionReview: {
    headline: 'x = {{x}}; the longest side, PQ, is {{pq}} units.',
    reasoning: [
      'Add the sides: {{a}}(x − {{d}}) + (x + {{c}}) + 2x = {{P}}.',
      'Distribute and combine: {{a}}x − {{ad}} + x + {{c}} + 2x = {{P}}, so {{a3}}x {{cmad|term}} = {{P}}.',
      'Solve: {{a3}}x = {{a3x}}, so x = {{x}}.',
      'The sides are PQ = {{a}}({{x}} − {{d}}) = {{pq}}, QR = {{x}} + {{c}} = {{qr}} and PR = 2({{x}}) = {{pr}}. The longest is PQ, {{pq}} units.',
    ],
    answerSummary: 'x = {{x}}; longest side {{pq}}',
    commonError: 'Stopping at x = {{x}}, or choosing the side with the biggest number in its label. Put x into every side’s expression, then compare the lengths.',
  },
  generator: {
    parameters: {
      a: { type: 'int', min: 3, max: 5 },
      d: { type: 'int', min: 1, max: 4 },
      c: { type: 'int', min: 2, max: 9 },
      x: { type: 'int', min: 5, max: 12 },
    },
    derived: {
      pq: 'a*(x - d)', qr: 'x + c', pr: '2*x', P: 'a*(x - d) + x + c + 2*x',
      ad: 'a*d', a3: 'a + 3', cmad: 'c - a*d', a3x: '(a + 3)*x',
    },
    constraints: [
      // PQ is the longest side, by a clear margin, and the triangle is real.
      'a*(x - d) > x + c + 1',
      'a*(x - d) > 2*x + 1',
      'a*(x - d) < x + c + 2*x',
      // A constant term is left after combining (no "6x  = 66").
      'c != a*d',
    ],
  },
  questionFamily: family,
};

// Honors 8 · A.5A · DOK 3 · find the error in a worked solution, then solve it correctly.
const h08 = {
  questionId: 'dol5-test-honors-q08',
  standard: 'A.5A',
  alignments: teks('A.5A'),
  studentActions: ['multipleResponses'],
  dok: 3,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'Ana solved the equation {{a}}(x + {{b}}) = {{c}}x − {{e}}. The table shows Ana’s work. Ana made one mistake, so her answer is wrong. Find the error: in which step did Ana make her mistake? Then find the correct solution.',
  table: {
    columns: [{ key: 'step', label: 'Step' }, { key: 'work', label: 'Ana’s work' }],
    rows: [
      { step: '1', work: '{{a}}x + {{ab}} = {{c}}x − {{e}}' },
      { step: '2', work: '{{ab}} = {{g}}x − {{e}}' },
      { step: '3', work: '{{abme}} = {{g}}x' },
      { step: '4', work: '{{xw}} = x' },
    ],
  },
  responses: [
    { id: 'step', label: 'Ana’s mistake is in Step', answer: '3', inputProfile: 'number' },
    { id: 'x', label: 'The correct solution: x =', answer: '{{x}}', inputProfile: 'number' },
  ],
  solutionReview: {
    headline: 'The mistake is in Step 3. The correct solution is x = {{x}}.',
    reasoning: [
      'Step 1 is right: {{a}}(x + {{b}}) = {{a}}x + {{ab}}.',
      'Step 2 is right: subtracting {{a}}x from both sides gives {{ab}} = {{g}}x − {{e}}.',
      'Step 3 is wrong: to undo − {{e}}, add {{e}} to both sides. {{ab}} + {{e}} = {{g}}x, so {{abpe}} = {{g}}x (Ana subtracted {{e}}).',
      'Divide by {{g}}: x = {{x}}. Check: {{a}}({{x}} + {{b}}) = {{chk}} and {{c}}({{x}}) − {{e}} = {{chk}}.',
    ],
    answerSummary: 'Step 3; x = {{x}}',
    commonError: 'Choosing Step 4 because the answer is wrong there. Step 4 divides correctly; the first wrong step is Step 3, and Step 4 carries its mistake.',
  },
  generator: {
    parameters: {
      a: { type: 'int', min: 2, max: 5 },
      g: { type: 'int', min: 2, max: 3 },
      b: { type: 'int', min: 1, max: 6 },
      e: { type: 'int', min: 1, max: 12 },
    },
    derived: {
      c: 'a + g', ab: 'a*b', abme: 'a*b - e', abpe: 'a*b + e', x: '(a*b + e)/g', xw: '(a*b - e)/g',
      chk: 'a*((a*b + e)/g + b)',
    },
    constraints: ['(a*b + e) % g == 0', '(a*b - e) % g == 0', 'a*b != e'],
  },
  questionFamily: family,
};

// Honors 9 · A.5C · a count described by a difference ("k more than"), and a value.
const h09 = {
  questionId: 'dol5-test-honors-q09',
  taskType: 'application',
  standard: 'A.5C',
  alignments: teks('A.5C', 'A.2I'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'A theater sold student tickets for ${{s}} each and adult tickets for ${{a}} each. It sold {{k}} more student tickets than adult tickets and collected ${{t}} in all. How many adult tickets did the theater sell?',
  responses: [
    { id: 'adult', label: 'Adult tickets', answer: '{{ad}}', inputProfile: 'number' },
  ],
  solutionReview: {
    headline: 'The theater sold {{ad}} adult tickets.',
    reasoning: [
      'Let x be student tickets and y be adult tickets: x = y + {{k}} and {{s}}x + {{a}}y = {{t}}.',
      'Substitute y + {{k}} for x: {{s}}(y + {{k}}) + {{a}}y = {{t}}.',
      'Distribute and combine: {{sa}}y + {{sk}} = {{t}}, so {{sa}}y = {{rest}} and y = {{ad}}.',
      'Check: {{st}} student tickets is {{k}} more than {{ad}}, and {{s}}({{st}}) + {{a}}({{ad}}) = {{t}}.',
    ],
    answerSummary: '{{ad}} adult tickets',
    commonError: 'Writing x + y = {{k}}. The {{k}} is the difference between the counts, x − y = {{k}}, not their total.',
  },
  generator: {
    parameters: {
      s: { type: 'int', min: 5, max: 9 },
      g: { type: 'int', min: 2, max: 6 },
      ad: { type: 'int', min: 10, max: 30 },
      k: { type: 'int', min: 3, max: 12 },
    },
    derived: { a: 's + g', st: 'ad + k', t: 's*(ad + k) + (s + g)*ad', sa: '2*s + g', sk: 's*k', rest: '(2*s + g)*ad' },
  },
  questionFamily: family,
};

// Honors 10 · A.5C · substitution with a nonzero constant; both x and y are fractions.
const h10 = {
  questionId: 'dol5-test-honors-q10',
  standard: 'A.5C',
  alignments: teks('A.5C'),
  studentActions: ['multipleResponses'],
  dok: 2,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'Look at this system of equations: {{p}}x + {{q}}y = {{r}} and y = x − {{k}}. What is the solution of the system? Write each value as a fraction in simplest form.',
  responses: [
    { id: 'x', label: 'x =', answer: '{{xn}}/{{xd}}', inputProfile: 'number' },
    { id: 'y', label: 'y =', answer: '{{yn}}/{{yd}}', inputProfile: 'number' },
  ],
  solutionReview: {
    headline: 'x = {{xn}}/{{xd}} and y = {{yn}}/{{yd}}',
    reasoning: [
      'Substitute x − {{k}} for y: {{p}}x + {{q}}(x − {{k}}) = {{r}}.',
      'Distribute and combine: {{p}}x + {{q}}x − {{qk}} = {{r}}, so {{pq}}x = {{rqk}} and x = {{xn}}/{{xd}}.',
      'Find y: y = x − {{k}} = {{rqk}}/{{pq}} − {{kpq}}/{{pq}} = {{rpk}}/{{pq}} = {{yn}}/{{yd}}.',
      'Check in the first equation: {{p}}({{xn}}/{{xd}}) + {{q}}({{yn}}/{{yd}}) = {{r}}.',
    ],
    answerSummary: '({{xn}}/{{xd}}, {{yn}}/{{yd}})',
    commonError: 'Distributing {{q}}(x − {{k}}) as {{q}}x − {{k}}. The {{q}} multiplies both terms, so it is {{q}}x − {{qk}}.',
  },
  generator: {
    parameters: {
      p: { type: 'int', min: 2, max: 7 },
      q: { type: 'int', min: 2, max: 5 },
      k: { type: 'int', min: 1, max: 4 },
      r: { type: 'int', min: 1, max: 9 },
    },
    derived: {
      pq: 'p + q', qk: 'q*k', rqk: 'r + q*k', kpq: 'k*(p + q)', rpk: 'r - p*k',
      xn: '(r + q*k)/gcd(r + q*k, p + q)', xd: '(p + q)/gcd(r + q*k, p + q)',
      yn: '(r - p*k)/gcd(r - p*k, p + q)', yd: '(p + q)/gcd(r - p*k, p + q)',
    },
    constraints: ['p != q', 'r != p*k', 'xd != 1', 'yd != 1'],
  },
  questionFamily: family,
};

// Honors 11 · A.3A · DOK 3 · backward: the coefficient that gives a standard-form line its slope.
const h11 = {
  questionId: 'dol5-test-honors-q11',
  standard: 'A.3A',
  alignments: teks('A.3A'),
  studentActions: ['multipleResponses'],
  dok: 3,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'The line kx + {{B}}y = {{C}} has a slope of {{sn}}/{{sd}}. What is the value of k?',
  responses: [
    { id: 'k', label: 'k =', answer: '{{k}}', inputProfile: 'number' },
  ],
  solutionReview: {
    headline: 'k = {{k}}',
    reasoning: [
      'Solve for y: {{B}}y = −kx + {{C}}, so y = (−k/{{B}})x + {{C}}/{{B}}.',
      'The slope is −k/{{B}}. Set it equal to the given slope: −k/{{B}} = {{sn}}/{{sd}}.',
      'Multiply both sides by −{{B}}: k = −{{B}}({{sn}}/{{sd}}) = {{k}}.',
      'Check: the line {{k|coef}}x + {{B}}y = {{C}} has slope −{{k|paren}}/{{B}} = {{sn}}/{{sd}}.',
    ],
    answerSummary: 'k = {{k}}',
    commonError: 'Forgetting the minus sign: in Ax + By = C the slope is −A/B, so k = {{wrong}} gives the slope with the wrong sign.',
  },
  generator: {
    parameters: {
      sn: { type: 'int', min: -5, max: 5, exclude: [0] },
      sd: { type: 'int', min: 2, max: 4 },
      t: { type: 'int', min: 1, max: 3 },
      C: { type: 'int', min: 2, max: 20 },
    },
    derived: { B: 'sd*t', k: '-sn*t', wrong: 'sn*t' },
    constraints: ['gcd(sn, sd) == 1', 'sd*t <= 9'],
  },
  questionFamily: family,
};

// Honors 12 · A.3F · graph a system with one line in standard form; it has one solution.
const h12 = {
  questionId: 'dol5-test-honors-q12',
  standard: 'A.3F',
  alignments: teks('A.3F', 'A.3A'),
  studentActions: ['graphSystem'],
  dok: 2,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'Graph the system of equations y = {{m1|coef}}x {{b1|term}} and {{A}}x + {{K}}y = {{C}}. Then tell how many solutions the system has, and give the solution.',
  system: { m1: '{{m1}}', b1: '{{b1}}', m2: '{{m2}}', b2: '{{b2}}' },
  graph: { xMin: -10, xMax: 10, yMin: -10, yMax: 10 },
  interaction: 'construct',
  equationLabels: ['y = {{m1|coef}}x {{b1|term}}', '{{A}}x + {{K}}y = {{C}}'],
  solutionReview: {
    headline: 'One solution: ({{x0}}, {{y0}}).',
    reasoning: [
      'Solve {{A}}x + {{K}}y = {{C}} for y: {{K}}y = {{mA|coef}}x {{C|term}}, then divide every term by {{K}}: y = {{m2|coef}}x {{b2|term}}.',
      'Graph y = {{m1|coef}}x {{b1|term}} through (0, {{b1}}), and y = {{m2|coef}}x {{b2|term}} through (0, {{b2}}).',
      'The slopes are different ({{m1}} and {{m2}}), so the lines cross once: at ({{x0}}, {{y0}}).',
      'Check: {{m1|coef}}({{x0}}) {{b1|term}} = {{y0}} and {{A}}({{x0}}) + {{K}}({{y0}}) = {{C}}.',
    ],
    answerSummary: '({{x0}}, {{y0}})',
    commonError: 'Reading {{A}} as the slope of the second line. Solve for y first: its slope is {{m2}}.',
  },
  generator: {
    parameters: {
      m1: { type: 'int', min: -3, max: 3, exclude: [0] },
      m2: { type: 'int', min: -3, max: 3, exclude: [0] },
      K: { type: 'int', min: 2, max: 3 },
      x0: { type: 'int', min: -4, max: 4 },
      y0: { type: 'int', min: -5, max: 5 },
    },
    derived: {
      b1: 'y0 - m1*x0', b2: 'y0 - m2*x0', A: '-m2*K', C: '(y0 - m2*x0)*K', mA: 'm2*K',
    },
    constraints: [
      'm1 != m2',
      'm2 < 0',
      'abs(y0 - m1*x0) <= 8',
      'abs(y0 - m2*x0) <= 8',
      'y0 - m1*x0 != y0 - m2*x0',
      'y0 - m1*x0 != 0',
      'y0 - m2*x0 != 0',
      'x0 != y0',
    ],
  },
  questionFamily: family,
};

// Honors 13 · A.3G · DOK 3 · interpret the crossing: when the plan with the higher fee becomes cheaper.
const h13 = {
  questionId: 'dol5-test-honors-q13',
  taskType: 'application',
  standard: 'A.3G',
  alignments: teks('A.3G', 'A.3F'),
  studentActions: ['readGraph', 'multipleResponses'],
  dok: 3,
  difficultyBand: 4,
  questionWeight: 1,
  prompt: 'Two taxi companies charge a pickup fee plus a charge for each mile. Company A has a higher pickup fee and a lower charge per mile. The graph shows the total cost of a ride with each company, y dollars, for a ride of x miles. Use the graph: for what numbers of miles, x, is a ride with Company A cheaper than a ride with Company B? Write an inequality.',
  graph: {
    xMin: 0, xMax: 12, yMin: 0, yMax: 40, xStep: 1, yStep: 2,
    xAxisLabel: 'Distance', xAxisUnit: 'miles', yAxisLabel: 'Total cost', yAxisUnit: 'dollars',
    functions: [
      { type: 'line', m: '{{ra}}', b: '{{fa}}', label: 'Company A' },
      { type: 'line', m: '{{rb}}', b: '{{fb}}', label: 'Company B' },
    ],
  },
  responses: [
    { id: 'miles', label: 'A ride with Company A is cheaper when…', answer: 'x > {{h}}', inputProfile: 'inequality', placeholder: 'an inequality in x' },
  ],
  solutionReview: {
    headline: 'x > {{h}}: for rides longer than {{h}} miles, Company A is cheaper.',
    reasoning: [
      'The lines cross at ({{h}}, {{y0}}): a {{h}}-mile ride costs ${{y0}} with either company.',
      'Before the crossing, Company A’s line is above Company B’s: A’s higher pickup fee makes short rides cost more.',
      'After the crossing, Company A’s line is below Company B’s, because A charges less for each mile. At exactly {{h}} miles they cost the same, so A is cheaper only when x > {{h}}.',
      'Check one ride past the crossing: for {{h1}} miles, Company A charges {{fa}} + {{h1}} × {{ra}} = {{ya}} dollars and Company B charges {{fb}} + {{h1}} × {{rb}} = {{yb}} dollars.',
    ],
    answerSummary: 'x > {{h}}',
    commonError: 'Writing x < {{h}}. Company A’s line starts higher, so A is cheaper only after the lines cross: for rides longer than {{h}} miles.',
  },
  generator: {
    parameters: {
      ra: { type: 'int', min: 1, max: 2 },
      gap: { type: 'int', min: 1, max: 2 },
      fb: { type: 'int', min: 2, max: 6 },
      h: { type: 'int', min: 3, max: 8 },
    },
    derived: {
      rb: 'ra + gap', fa: 'fb + gap*h', y0: '(ra + gap)*h + fb', h1: 'h + 1',
      ya: 'ra*(h + 1) + fb + gap*h', yb: '(ra + gap)*(h + 1) + fb',
    },
    // The crossing is on a labelled grid line (every $2), so it reads exactly.
    constraints: ['(ra + gap)*(h + 2) + fb <= 36', 'fb + gap*h <= 24', '((ra + gap)*h + fb) % 2 == 0'],
  },
  questionFamily: family,
};

/* ---------------------------------------------------------------- the files */

export const REGULAR_QUESTIONS = Object.freeze([t01, t02, t03, t04, t05, t06, t07, t08, t09, t10, t11, t12, t13]);
export const HONORS_QUESTIONS = Object.freeze([h01, h02, h03, h04, h05, h06, h07, h08, h09, h10, h11, h12, h13]);

/** Which DOL #5 Review question each test question parallels: the same place in the blueprint. */
export const REVIEW_PARALLEL = Object.freeze(Object.fromEntries([
  ...REGULAR_QUESTIONS.map((question, index) => [question.questionId, `dol5-review-q${String(index + 1).padStart(2, '0')}`]),
  ...HONORS_QUESTIONS.map((question, index) => [question.questionId, `dol5-review-q${String(index + 1).padStart(2, '0')}`]),
]));

/** How each Honors place is harder than the regular one at the same place. */
export const HONORS_HARDER = Object.freeze({
  'dol5-test-honors-q01': 'from words, with no table: the student builds both sets',
  'dol5-test-honors-q02': 'the equation from a graph with a fraction slope',
  'dol5-test-honors-q03': 'neither table has an x = 0 row, and Line 2’s x-values go up by 3',
  'dol5-test-honors-q04': 'one equation compares the two prices ("$e more than r times")',
  'dol5-test-honors-q05': 'the line to graph is given in standard form',
  'dol5-test-honors-q06': 'the intercepts of a graphed situation, and what each one means',
  'dol5-test-honors-q07': 'all three sides are expressions; find x, then compare the sides',
  'dol5-test-honors-q08': 'find the error in a worked solution (DOK 3), then solve it',
  'dol5-test-honors-q09': 'the counts are related by a difference, not a total',
  'dol5-test-honors-q10': 'a nonzero constant: both x and y are fractions',
  'dol5-test-honors-q11': 'backward from a slope to the coefficient of x (DOK 3)',
  'dol5-test-honors-q12': 'one line of the system is in standard form',
  'dol5-test-honors-q13': 'interpret the crossing as an inequality (DOK 3)',
});

const VARIANTS = { mode: 'personalized', sectionModes: { dol: 'personalized' }, avoidRecentTemplates: true, avoidDuplicateParameters: true };
/*
 * A test, shown on the STAAR screen: one try, no hints, and right/wrong and
 * the worked solutions only after the student submits the test. STAAR mode
 * changes the screen, not these rules (owner decision 3, PR #704).
 */
export const SECTION_RULES = Object.freeze({
  role: 'dol', presentation: 'staar', feedbackMode: 'afterAssignmentSubmit', hintsAllowed: false, attemptsAllowed: 1,
});
const INSTRUCTIONS = (count, extra = '') => `District DOL #5. This test has ${count} questions, one for each question on the DOL #5 blueprint. It is shown like the STAAR test: one question on each page, with Back and Next, Mark for Review, the STAAR tools and the Algebra I reference materials. There is no multiple choice: you type each answer or build it on a graph.${extra} Every student gets their own numbers. You have one try on each question and there are no hints. Press Submit on each question to save your answer before you move on. You will see your results after you submit the test.`;

export const buildRegular = () => ({
  schemaVersion: 5,
  assignment: {
    title: 'Algebra I — DOL #5 Test',
    courseId: 'algebra1',
    folder: 'Algebra I/DOL Tests',
    instructionalPurpose: 'assessment',
    gradingPurpose: 'test',
    instructions: INSTRUCTIONS(REGULAR_QUESTIONS.length),
  },
  presentation: 'staar',
  variantPolicy: clone(VARIANTS),
  sections: [{
    id: 'dol5-test',
    title: 'DOL #5 Test',
    recommendedMinutes: 60,
    ...SECTION_RULES,
    questions: clone(REGULAR_QUESTIONS),
  }],
});

export const buildHonors = () => ({
  schemaVersion: 5,
  assignment: {
    title: 'Algebra I Honors — DOL #5 Test',
    courseId: 'algebra1',
    folder: 'Algebra I/DOL Tests',
    instructionalPurpose: 'assessment',
    gradingPurpose: 'test',
    instructions: INSTRUCTIONS(HONORS_QUESTIONS.length, ' The questions cover the same skills as the regular DOL #5, at Honors depth.'),
  },
  presentation: 'staar',
  variantPolicy: clone(VARIANTS),
  sections: [{
    id: 'dol5-honors-test',
    title: 'DOL #5 Test — Honors',
    recommendedMinutes: 70,
    ...SECTION_RULES,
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
