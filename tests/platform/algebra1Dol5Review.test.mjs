/*
 * ALGEBRA I · DISTRICT DOL #5 REVIEW, REGULAR AND HONORS, AS A TEACHER
 * IMPORTS THEM.
 *
 * teacher-import-jsons/algebra1-dol5/ holds the review students do before
 * DOL #5 (week of Dec 7–11, 2026). Both files are written by
 * scripts/content/build-algebra1-dol5-review.mjs; the spec is
 * docs/plans/2026-12-04-staar-mode-and-dol5-review.md, run A. The regular
 * review follows the district blueprint question for question:
 *
 *   A.2A  A.2C  A.2I ×2  A.3C ×2  A.5A ×2  A.5C ×2  A.3A  A.3F  A.3G
 *
 * and mirrors the 2026 STAAR released items on those TEKS with new numbers,
 * with no multiple choice. Every question generates its own numbers for each
 * student.
 *
 * What this holds:
 *   - each committed file is exactly what the builder writes;
 *   - both pass the teacher import's Pre-Flight with no error and no warning
 *     and hide none of their hints; for an Honors class Pre-Flight replaces
 *     nothing in the Honors file;
 *   - the blueprint counts, the section's feedback rules, personalized
 *     variants, no multiple choice anywhere, several answer formats, and no
 *     field the current contract does not have (no `presentation` yet);
 *   - every question has three hints, a "Let's back up" step, a worked
 *     solution with steps and the usual mistake;
 *   - EVERY KEY, for a spread of generated versions of every question: the
 *     answer is worked out HERE from what that version shows the student (the
 *     table, the graph, the equations, the numbers of the story), never read
 *     back from the key; the server's grader marks it right, and marks two
 *     plausible wrong answers wrong. Each version's graph is checked readable:
 *     the points a student plots are grid points inside the window.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { all, create } from 'mathjs';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { reviewImportForHonors } from '../../scripts/lib/honorsImportReview.mjs';
import {
  DOL5_BLUEPRINT, HONORS_CCMR_DOCUMENTS, HONORS_FILE, REGULAR_FILE, RELEASED_ITEM, expectedFileText,
} from '../../scripts/content/build-algebra1-dol5-review.mjs';
import { isFamilyBackedQuestion, resolveQuestionFamilyDefinition } from '../../functions/shared/questionFamilyInstance.mjs';
import { buildFamilyQuestion, buildParameterSpace, decodeParameterIndex, evaluateFamilyCandidate } from '../../functions/shared/questionFamilyEngine.mjs';
import { gradeServerResponse, gradeToolWork, serverResponseGradingSupport } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { deliveredQuestionForGrading } from '../../functions/shared/serverGrading/deliveredQuestion.mjs';
import { gradeComposedWorkflowWork } from '../../functions/shared/serverGrading/questionGraders/composedWorkflow.mjs';
import { gradeMultiAnswerResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
import * as followThrough from '../../functions/shared/followThrough.mjs';
import { backUpStepFor, backUpStepWritten } from '../../src/platform/supports/feedback/backUpStep.js';
import { auditAssignmentSolutionReviews, hasAuthoredCommonError, workedSolutionDepth } from '../../src/platform/preflight/solutionReviewPreflight.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const load = (file) => {
  const text = read(file);
  return { file, text, raw: JSON.parse(text), ...compileTeacherImport(text) };
};
const REGULAR = load(REGULAR_FILE);
const HONORS = load(HONORS_FILE);
const REVIEWS = [['regular', REGULAR], ['Honors', HONORS]];

/* ------------------------------------------------- mathematics, done here */

const exact = create(all, { number: 'Fraction' });
const ascii = (text) => String(text).replace(/[−–]/g, '-').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/·/g, '*').replace(/\$/g, '');
const fraction = (value) => exact.fraction(value);
/** A rational as a student types it: 7, -3, 5/2. */
const fractionText = (value) => {
  const f = fraction(value);
  const sign = f.s < 0 && Number(f.n) !== 0 ? '-' : '';
  return Number(f.d) === 1 ? `${sign}${f.n}` : `${sign}${f.n}/${f.d}`;
};
const num = (value) => Number(exact.number(fraction(value)));

/** A linear equation in two letters, read by evaluating its sides: a·u + b·v + c = 0. */
const linearOf = (text, [u, v] = ['x', 'y']) => {
  const [left, right] = ascii(text).split('=');
  const gap = (uValue, vValue) => {
    const scope = { [u]: fraction(uValue), [v]: fraction(vValue) };
    return exact.subtract(fraction(exact.evaluate(left, scope)), fraction(exact.evaluate(right, scope)));
  };
  const c = gap(0, 0);
  return { a: num(exact.subtract(gap(1, 0), c)), b: num(exact.subtract(gap(0, 1), c)), c: num(c) };
};
/** Where two lines meet, exactly, or the kind of system they make. */
const meet = (p, q) => {
  const d = exact.subtract(exact.multiply(fraction(p.a), fraction(q.b)), exact.multiply(fraction(q.a), fraction(p.b)));
  if (num(d) !== 0) {
    return {
      type: 'one',
      x: exact.divide(exact.subtract(exact.multiply(fraction(p.b), fraction(q.c)), exact.multiply(fraction(q.b), fraction(p.c))), d),
      y: exact.divide(exact.subtract(exact.multiply(fraction(q.a), fraction(p.c)), exact.multiply(fraction(p.a), fraction(q.c))), d),
    };
  }
  return { type: p.a * q.c === q.a * p.c && p.b * q.c === q.b * p.c ? 'infinite' : 'none' };
};
/** The one solution of a linear equation in one letter. */
const solveFor = (text, letter) => {
  const { a, c } = linearOf(text, [letter, '_unused']);
  assert.notEqual(a, 0, `${text} has a variable term`);
  return exact.divide(exact.unaryMinus(fraction(c)), fraction(a));
};
/** The line through two points: slope and y-intercept, exactly. */
const lineThrough = ([x1, y1], [x2, y2]) => {
  const m = exact.divide(exact.subtract(fraction(y2), fraction(y1)), exact.subtract(fraction(x2), fraction(x1)));
  return { m, b: exact.subtract(fraction(y1), exact.multiply(m, fraction(x1))) };
};
const onLine = ({ m, b }, [x, y]) => num(exact.add(exact.multiply(m, fraction(x)), b)) === num(y);
const lineText = (lhs, { m, b }) => {
  const mm = num(m); const bb = num(b);
  const mPart = mm === 1 ? 'x' : mm === -1 ? '-x' : `${fractionText(m)}x`;
  return `${lhs} = ${mPart}${bb === 0 ? '' : ` ${bb < 0 ? '-' : '+'} ${fractionText(exact.abs(b))}`}`;
};
const isInt = (value) => Number.isInteger(num(value));

/* ------------------------------------------------- versions and grading */

// Versions of a family question, spread across its parameter space: a step
// coprime with the space's size reaches every tuple before repeating (as the
// Algebra II Honors DOL #2 review test does).
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const VERSIONS_PER_QUESTION = 24;
const versionsOf = (question, limit = VERSIONS_PER_QUESTION) => {
  const definition = resolveQuestionFamilyDefinition(question, { slotKey: `test|${question.questionId}` });
  assert.ok(!definition.error, `${question.questionId}: ${definition.error}`);
  const space = buildParameterSpace(definition.family, definition.constraintValues);
  let step = Math.max(1, Math.round(space.size * 0.6180339887));
  while (gcd(step, space.size) !== 1) step += 1;
  const versions = [];
  for (let k = 0; k < space.size && versions.length < limit; k += 1) {
    const candidate = evaluateFamilyCandidate(definition.family, definition.constraintValues, decodeParameterIndex(space, (k * step) % space.size));
    if (!candidate.valid) continue;
    versions.push({
      values: candidate.instance.values,
      question: buildFamilyQuestion({ family: definition.family, instance: candidate.instance, constraintValues: definition.constraintValues, authored: question, tool: definition.tool }),
    });
  }
  assert.ok(versions.length >= Math.min(limit, 10), `${question.questionId}: ${versions.length} versions`);
  return versions;
};

const failing = (result) => JSON.stringify((result.parts || []).filter((part) => !part.isCorrect).map((part) => part.id || part.label));
/** Typed boxes: the server's verdict, which must agree with the browser's. */
const fieldsVerdict = (question, answers) => {
  const server = gradeServerResponse({ question, response: { kind: 'fields', fields: Object.entries(answers).map(([id, value]) => ({ id, value: String(value) })) } });
  const browser = gradeMultiAnswerResponse(question, Object.fromEntries(Object.entries(answers).map(([id, value]) => [id, String(value)])), { followThrough });
  assert.equal(server.isCorrect, browser.isCorrect, `${question.questionId}: the server and the screen agree on ${JSON.stringify(answers)}`);
  return server;
};
const toolVerdict = (toolId, question, work) => {
  const browser = gradeToolWork({ toolId, question, work });
  const server = gradeServerResponse({ question, response: JSON.parse(JSON.stringify(browser.toolResponse)) });
  assert.equal(server.isCorrect, browser.isCorrect, `${question.questionId}: the server and the screen agree`);
  return server;
};

/**
 * Each question's key, worked out from what one version shows the student,
 * and two plausible wrong answers. `grade(answer)` returns the server's result.
 */
const CHECKS = {};
const expectRight = (id, values, result) => assert.equal(result.isCorrect, true, `${id} ${JSON.stringify(values)}: the key is marked wrong ${failing(result)}`);
const expectWrong = (id, values, result, what) => assert.equal(result.isCorrect, false, `${id} ${JSON.stringify(values)}: ${what} is marked right`);

const tableRows = (question) => question.table.rows;

// 1 · A.2A · the domain and range of the payment table, as sets.
CHECKS['dol5-review-q01'] = (question, values, id) => {
  const rows = tableRows(question).map((row) => [Number(row.x), Number(row.y)]);
  rows.forEach(([, y]) => assert.ok(Number.isInteger(y) && y >= 0, `${id}: whole-dollar amounts`));
  // Equal payments to 0: the table is linear and ends paid off.
  const line = lineThrough(rows[0], rows[1]);
  rows.forEach((row) => assert.ok(onLine(line, row), `${id}: equal payments`));
  assert.equal(rows[rows.length - 1][1], 0, `${id}: the last payment pays it off`);
  const set = (list) => `{${[...new Set(list)].sort((p, q) => p - q).join(', ')}}`;
  const key = { domain: set(rows.map(([x]) => x)), range: set(rows.map(([, y]) => y)) };
  expectRight(id, values, fieldsVerdict(question, key));
  expectWrong(id, values, fieldsVerdict(question, { ...key, domain: `0 <= x <= ${rows[rows.length - 1][0]}` }), 'a continuous domain');
  expectWrong(id, values, fieldsVerdict(question, { ...key, range: set(rows.slice(0, -1).map(([, y]) => y)) }), 'a range without 0');
  expectWrong(id, values, fieldsVerdict(question, { domain: key.range, range: key.domain }), 'domain and range swapped');
};

// 2 · A.2C · the function through the table's four points.
CHECKS['dol5-review-q02'] = (question, values, id) => {
  const rows = tableRows(question).map((row) => [Number(row.x), Number(row.fx)]);
  const line = lineThrough(rows[0], rows[3]);
  rows.forEach((row) => assert.ok(onLine(line, row), `${id}: (${row}) is on one line`));
  assert.ok(isInt(line.m) && isInt(line.b), `${id}: whole-number slope and intercept`);
  const key = lineText('f(x)', line);
  expectRight(id, values, fieldsVerdict(question, { function: key }));
  // The usual slip: the change in f(x) between two rows, not divided by the change in x.
  const unitRate = { m: exact.subtract(fraction(rows[2][1]), fraction(rows[1][1])), b: line.b };
  expectWrong(id, values, fieldsVerdict(question, { function: lineText('f(x)', unitRate) }), 'Δf(x) as the slope');
  expectWrong(id, values, fieldsVerdict(question, { function: lineText('f(x)', { m: line.m, b: fraction(rows[0][1]) }) }), 'the first f(x) as the intercept');
};

// 3 · A.2I · Line 1 and Line 2 from their own rows.
CHECKS['dol5-review-q03'] = (question, values, id) => {
  const rows = tableRows(question);
  const lineOf = (xKey, yKey) => {
    const points = rows.map((row) => [Number(row[xKey]), Number(row[yKey])]);
    const line = lineThrough(points[0], points[3]);
    points.forEach((point) => assert.ok(onLine(line, point), `${id}: (${point}) is on its line`));
    assert.ok(isInt(line.m) && isInt(line.b), `${id}: whole-number slope and intercept`);
    return { line, points };
  };
  const one = lineOf('x1', 'y1');
  const two = lineOf('x2', 'y2');
  assert.notDeepEqual([num(one.line.m), num(one.line.b)], [num(two.line.m), num(two.line.b)], `${id}: two different lines`);
  const key = { line1: lineText('y', one.line), line2: lineText('y', two.line) };
  expectRight(id, values, fieldsVerdict(question, key));
  expectWrong(id, values, fieldsVerdict(question, { line1: key.line2, line2: key.line1 }), 'the lines swapped');
  expectWrong(id, values, fieldsVerdict(question, { ...key, line2: lineText('y', { m: two.line.m, b: fraction(two.points[0][1]) }) }), 'Line 2’s first y-value as its intercept');
};

// 4 · A.2I · the two purchases become two equations.
CHECKS['dol5-review-q04'] = (question, values, id) => {
  const story = /paid \$(\d+) for (\d+) notebooks and 1 binder\. Ben paid \$(\d+) for (\d+) notebooks and 2 binders/.exec(question.prompt);
  assert.ok(story, `${id}: ${question.prompt}`);
  const [t1, n1, t2, n2] = story.slice(1).map(Number);
  const key = { ana: `${n1}x + y = ${t1}`, ben: `${n2}x + 2y = ${t2}` };
  // The system has one solution, in whole dollars.
  const prices = meet(linearOf(key.ana), linearOf(key.ben));
  assert.ok(prices.type === 'one' && isInt(prices.x) && isInt(prices.y) && num(prices.x) > 0 && num(prices.y) > 0, `${id}: whole-dollar prices`);
  expectRight(id, values, fieldsVerdict(question, key));
  expectRight(id, values, fieldsVerdict(question, { ...key, ana: `y = ${t1} - ${n1}x` }));
  expectWrong(id, values, fieldsVerdict(question, { ...key, ana: `x + ${n1}y = ${t1}` }), 'the counts on the wrong letters');
  expectWrong(id, values, fieldsVerdict(question, { ...key, ben: `${n2}x + y = ${t2}` }), 'one binder for Ben');
};

// 5 · A.3C · the line y = −(p/q)x + b, graphed from two points.
CHECKS['dol5-review-q05'] = (question, values, id) => {
  const [, p, q, sign, bText] = /y = −\((\d+)\/(\d+)\)x ([+-]) (\d+)/.exec(ascii(question.prompt).replace(/-\(/, '−(')) || [];
  assert.ok(p, `${id}: ${question.prompt}`);
  const b = (sign === '-' ? -1 : 1) * Number(bText);
  const [P, Q] = [Number(p), Number(q)];
  assert.equal(gcd(P, Q), 1, `${id}: the slope is in simplest form`);
  const points = [[0, b], [Q, b - P]];
  const { xMin, xMax, yMin, yMax } = question.graphBounds || question.graph || { xMin: -10, xMax: 10, yMin: -10, yMax: 10 };
  points.forEach(([x, y]) => assert.ok(x >= xMin && x <= xMax && y >= yMin && y <= yMax, `${id}: (${x}, ${y}) is on the grid`));
  const grade = (work) => toolVerdict('graphing2', question, { points: work });
  expectRight(id, values, grade(points));
  expectRight(id, values, grade([[-Q, b + P], [0, b]]));
  expectWrong(id, values, grade([[0, b], [P, b - Q]]), 'rise and run swapped');
  expectWrong(id, values, grade([[0, b], [Q, b + P]]), 'a positive slope');
};

// 6 · A.3C · the y-intercept and the zero, read where the drawn line meets the axes.
CHECKS['dol5-review-q06'] = (question, values, id) => {
  const [drawn] = question.graph.functions;
  const m = fraction(drawn.m); const c = fraction(drawn.b);
  const zero = exact.divide(exact.unaryMinus(c), m);
  assert.ok(isInt(c) && isInt(zero), `${id}: both intercepts are on grid lines`);
  const { xMin, xMax, yMin, yMax } = question.graph;
  assert.ok(num(zero) > xMin && num(zero) < xMax && num(c) > yMin && num(c) < yMax, `${id}: both intercepts are in the window`);
  const key = { yIntercept: fractionText(c), zero: fractionText(zero) };
  expectRight(id, values, fieldsVerdict(question, key));
  expectRight(id, values, fieldsVerdict(question, { ...key, yIntercept: `(0, ${fractionText(c)})` }));
  expectWrong(id, values, fieldsVerdict(question, { yIntercept: key.zero, zero: key.yIntercept }), 'the intercepts swapped');
  expectWrong(id, values, fieldsVerdict(question, { ...key, zero: fractionText(exact.unaryMinus(zero)) }), 'the zero’s sign dropped');
};

// 7 · A.5A · the triangle's perimeter equation, solved; then the two sides.
CHECKS['dol5-review-q07'] = (question, values, id) => {
  const story = /KL = (\d+) units and JL = (\d+)\(x − (\d+)\) units\. The perimeter of the triangle is (\d+)x units/.exec(question.prompt);
  assert.ok(story, `${id}: ${question.prompt}`);
  const [c, k, d, n] = story.slice(1).map(Number);
  const x = solveFor(`x + ${c} + ${k}*(x - ${d}) = ${n}*x`, 'x');
  assert.ok(isInt(x) && num(x) > 0, `${id}: a whole-number x`);
  const sides = [num(x), c, k * (num(x) - d)];
  sides.forEach((side, i) => assert.ok(side > 0 && side < sides.reduce((s, t) => s + t, 0) - side, `${id}: side ${i + 1} makes a real triangle`));
  const key = { jk: sides[0], jl: sides[2] };
  expectRight(id, values, fieldsVerdict(question, key));
  expectWrong(id, values, fieldsVerdict(question, { jk: key.jk, jl: key.jk }), 'x given as JL');
  expectWrong(id, values, fieldsVerdict(question, { jk: key.jk, jl: k * num(x) - d }), 'only the first term distributed');
};

// 8 · A.5A · a(w + b) = c(w − d), solved.
CHECKS['dol5-review-q08'] = (question, values, id) => {
  const [, equation] = /equation (.+) true\?/.exec(question.prompt) || [];
  assert.ok(equation, `${id}: ${question.prompt}`);
  const w = solveFor(ascii(equation).replace(/(\d)\(/g, '$1*('), 'w');
  assert.ok(isInt(w), `${id}: a whole-number solution`);
  expectRight(id, values, fieldsVerdict(question, { w: fractionText(w) }));
  expectWrong(id, values, fieldsVerdict(question, { w: fractionText(exact.unaryMinus(w)) }), 'the sign dropped');
  expectWrong(id, values, fieldsVerdict(question, { w: fractionText(exact.add(w, 1)) }), 'one off');
};

// 9 · A.5C · the T-shirt order, as a system.
CHECKS['dol5-review-q09'] = (question, values, id) => {
  const story = /youth T-shirts for \$(\d+) each and adult T-shirts for \$(\d+) each\. The club ordered (\d+) T-shirts and paid \$(\d+)/.exec(question.prompt);
  assert.ok(story, `${id}: ${question.prompt}`);
  const [c, a, n, t] = story.slice(1).map(Number);
  const order = meet(linearOf(`x + y = ${n}`), linearOf(`${c}x + ${a}y = ${t}`));
  assert.ok(order.type === 'one' && isInt(order.x) && isInt(order.y) && num(order.x) > 0 && num(order.y) > 0, `${id}: whole numbers of shirts`);
  expectRight(id, values, fieldsVerdict(question, { adult: fractionText(order.y) }));
  expectWrong(id, values, fieldsVerdict(question, { adult: fractionText(order.x) }), 'the youth shirts');
  expectWrong(id, values, fieldsVerdict(question, { adult: fractionText(exact.add(order.y, 1)) }), 'one off');
};

// 10 · A.5C · px + qy = 0 and y = x − k: the value of x, a fraction.
const fractionSystem = (question) => {
  const [first, second] = [...ascii(question.prompt).matchAll(/(\d+x \+ \d+y = 0|y = x - \d+)/g)].map((match) => match[1]);
  assert.ok(first && second, question.prompt);
  return meet(linearOf(first), linearOf(second));
};
CHECKS['dol5-review-q10'] = (question, values, id) => {
  const solution = fractionSystem(question);
  assert.equal(solution.type, 'one');
  assert.ok(!isInt(solution.x), `${id}: x is a fraction, as on STAAR`);
  expectRight(id, values, fieldsVerdict(question, { x: fractionText(solution.x) }));
  expectWrong(id, values, fieldsVerdict(question, { x: fractionText(solution.y) }), 'the value of y');
  expectWrong(id, values, fieldsVerdict(question, { x: fractionText(exact.unaryMinus(solution.x)) }), 'the sign dropped');
};

// 11 · A.3A · the slope of Ax + By = C.
CHECKS['dol5-review-q11'] = (question, values, id) => {
  const [, equation] = /line (.+)\? Write/.exec(ascii(question.prompt)) || [];
  const { a, b } = linearOf(equation);
  const slope = exact.divide(fraction(-a), fraction(b));
  assert.ok(!isInt(slope), `${id}: the slope is a fraction, as on STAAR`);
  expectRight(id, values, fieldsVerdict(question, { slope: fractionText(slope) }));
  expectWrong(id, values, fieldsVerdict(question, { slope: fractionText(exact.unaryMinus(slope)) }), 'the sign dropped');
  expectWrong(id, values, fieldsVerdict(question, { slope: fractionText(exact.divide(fraction(b), fraction(-a))) }), 'the reciprocal');
};

// 12 and Honors 16 · A.3F · the system graphed from the student's own points.
const gridPoints = (line, graph) => {
  const m = -line.a / line.b; const k = -line.c / line.b;
  const points = [];
  for (let x = graph.xMin; x <= graph.xMax && points.length < 2; x += 1) {
    const y = m * x + k;
    if (y >= graph.yMin && y <= graph.yMax && Number.isInteger(y)) points.push({ x, y });
  }
  return { points };
};
const graphedSystem = (expectedType) => (question, values, id) => {
  assert.equal(question.interaction, 'construct', `${id}: the student draws both lines`);
  question.equationLabels.forEach((label) => assert.ok(question.prompt.includes(label), `${id}: the prompt shows ${label}`));
  const lines = question.equationLabels.map((label) => linearOf(label));
  const solution = meet(...lines);
  assert.equal(solution.type, expectedType, `${id}: ${question.equationLabels.join(' and ')}`);
  const construction = lines.map((line) => gridPoints(line, question.graph));
  construction.forEach(({ points }) => assert.equal(points.length, 2, `${id}: each line has two grid points in the window`));
  const one = solution.type === 'one';
  const work = { construction, classification: solution.type, x: one ? fractionText(solution.x) : '', y: one ? fractionText(solution.y) : '' };
  const grade = (overrides) => toolVerdict('systemsWorkspace', question, { ...work, ...overrides });
  expectRight(id, values, grade({}));
  if (one) {
    assert.ok(isInt(solution.x) && isInt(solution.y), `${id}: the crossing is a grid point`);
    const { xMin, xMax, yMin, yMax } = question.graph;
    assert.ok(num(solution.x) > xMin && num(solution.x) < xMax && num(solution.y) > yMin && num(solution.y) < yMax, `${id}: the crossing is in the window`);
    expectWrong(id, values, grade({ x: work.y, y: work.x }), 'the coordinates swapped');
    expectWrong(id, values, grade({ classification: 'none', x: '', y: '' }), '"no solution"');
  } else {
    expectWrong(id, values, grade({ classification: 'one', x: '0', y: String(-lines[0].c / lines[0].b) }), 'a y-intercept as the solution');
    expectWrong(id, values, grade({ classification: 'infinite' }), '"infinitely many"');
  }
  const off = [{ points: [construction[0].points[0], { x: construction[0].points[1].x, y: construction[0].points[1].y + 1 }] }, construction[1]];
  expectWrong(id, values, grade({ construction: off }), 'a line that misses a point');
};
CHECKS['dol5-review-q12'] = graphedSystem('one');
CHECKS['dol5-honors-q16'] = graphedSystem('none');

// 13 · A.3G · the crossing of the two savings lines, estimated within the tolerance.
CHECKS['dol5-review-q13'] = (question, values, id) => {
  const lines = question.graph.functions.map((line) => ({ a: Number(line.m), b: -1, c: Number(line.b) }));
  assert.equal(lines.length, 2, `${id}: two lines on the graph`);
  const solution = meet(...lines);
  assert.equal(solution.type, 'one');
  const [x, y] = [num(solution.x), num(solution.y)];
  const { xMin, xMax, yMin, yMax } = question.graph;
  assert.ok(x > xMin + 1 && x < xMax - 1 && y > yMin && y < yMax - 10, `${id}: the crossing is well inside the window`);
  assert.ok(Number.isInteger(x * 2), `${id}: the crossing is on a whole or half week`);
  // Maria starts higher and Jordan saves more each week, as the prompt says.
  const [maria, jordan] = question.graph.functions;
  assert.ok(Number(maria.b) > Number(jordan.b) && Number(jordan.m) > Number(maria.m), `${id}: the story matches the lines`);
  expectRight(id, values, fieldsVerdict(question, { weeks: x, dollars: y }));
  expectRight(id, values, fieldsVerdict(question, { weeks: x + 0.4, dollars: y - 4 }));
  expectWrong(id, values, fieldsVerdict(question, { weeks: y, dollars: x }), 'the coordinates swapped');
  expectWrong(id, values, fieldsVerdict(question, { weeks: 0, dollars: Number(maria.b) }), 'a starting amount');
  expectWrong(id, values, fieldsVerdict(question, { weeks: x + 1.5, dollars: y }), 'an estimate far off');
};

// Honors 10 · A.5C · the same system, solved for x and y by substitution.
CHECKS['dol5-honors-q10'] = (question, values, id) => {
  const [first, second] = question.equations;
  const solution = meet(linearOf(first), linearOf(second));
  assert.equal(solution.type, 'one');
  assert.ok(!isInt(solution.x) && !isInt(solution.y), `${id}: both values are fractions`);
  assert.deepEqual([num(fractionSystem(question).x), num(fractionSystem(question).y)], [num(solution.x), num(solution.y)], `${id}: the prompt shows the tool's system`);
  const sides = (equation, at) => {
    const [left, right] = ascii(equation).split('=');
    const scope = { x: fraction(at.x), y: fraction(at.y) };
    return { left: fractionText(exact.evaluate(left, scope)), right: fractionText(exact.evaluate(right, scope)) };
  };
  const work = (at) => ({
    dimension: 2,
    method: 'substitution',
    // The workspace sends the values its embedded solve reached, as numbers.
    values: { x: num(at.x), y: num(at.y) },
    verification: { E1: sides(first, at), E2: sides(second, at) },
    reducedStatement: null,
    specialCase: { statementTruth: '', solutionCount: '', classification: '' },
  });
  expectRight(id, values, toolVerdict('systemsWorkspace', question, work(solution)));
  expectWrong(id, values, toolVerdict('systemsWorkspace', question, work({ x: solution.y, y: solution.x })), 'x and y swapped');
  expectWrong(id, values, toolVerdict('systemsWorkspace', question, work({ x: solution.x, y: exact.unaryMinus(solution.y) })), 'y with the wrong sign');
};

// Honors 14 · A.2A · the reasonable domain and range of the reading graph.
CHECKS['dol5-honors-q14'] = (question, values, id) => {
  const spec = question.functionSpec || question.function || question.graph?.functions?.[0];
  assert.ok(spec, `${id}: the graph's line`);
  const m = Number(spec.m); const b = Number(spec.b);
  const hours = Number(spec.domain.max);
  assert.equal(Number(spec.domain.min), 0);
  assert.equal(m * hours + b, 0, `${id}: the book is finished at the end of the graph`);
  const { yMax, xMax } = question.graph;
  assert.ok(b < yMax && hours < xMax, `${id}: the segment is inside the window`);
  const key = { domain: `0 <= x <= ${hours}`, range: `0 <= y <= ${b}` };
  const grade = (responses) => gradeComposedWorkflowWork(question, { responses });
  expectRight(id, values, grade(key));
  expectWrong(id, values, grade({ ...key, range: `${b} <= y <= 0` }), 'the range written as the graph is drawn');
  expectWrong(id, values, grade({ ...key, domain: `0 < x < ${hours}` }), 'closed ends written open');
};

// Honors 15 · A.2C · the line through two (miles, cost) points: a decimal rate.
CHECKS['dol5-honors-q15'] = (question, values, id) => {
  const story = /A (\d+)-mile trip costs \$(\d+), and a (\d+)-mile trip costs \$(\d+)/.exec(question.prompt);
  assert.ok(story, `${id}: ${question.prompt}`);
  const [d1, c1, d2, c2] = story.slice(1).map(Number);
  const line = lineThrough([d1, c1], [d2, c2]);
  assert.ok(isInt(line.b) && num(line.b) > 0 && !isInt(line.m), `${id}: a whole-dollar fee and a decimal rate`);
  const rate = String(num(line.m));
  const key = `y = ${rate}x + ${num(line.b)}`;
  expectRight(id, values, fieldsVerdict(question, { cost: key }));
  expectWrong(id, values, fieldsVerdict(question, { cost: `y = ${num(line.b)}x + ${rate}` }), 'the fee and the rate swapped');
  expectWrong(id, values, fieldsVerdict(question, { cost: `y = ${c1 / d1}x` }), 'one trip’s cost per mile');
};

// Honors 8 · A.5A (audited SAT item) · a(x + b) + c = dx + e, solved.
CHECKS['dol5-honors-q08'] = (question, values, id) => {
  const [, equation] = /\$(.+)\$/.exec(question.prompt) || [];
  const x = solveFor(ascii(equation).replace(/(\d)\(/g, '$1*(').replace(/(\d)x/g, '$1*x'), 'x');
  const [field] = question.answerFields;
  expectRight(id, values, fieldsVerdict(question, { [field.id]: fractionText(x) }));
  expectWrong(id, values, fieldsVerdict(question, { [field.id]: fractionText(exact.add(x, 1)) }), 'one off');
  expectWrong(id, values, fieldsVerdict(question, { [field.id]: fractionText(num(x) === 0 ? -2 : exact.unaryMinus(x)) }), 'a sign slip');
};

// Honors 11 · A.3A (audited SAT item) · the k that gives kx + By = C its slope.
CHECKS['dol5-honors-q11'] = (question, values, id) => {
  const [, B, , m] = /\$kx\+(-?\d+)y=(-?\d+)\$ has slope (-?\d+)/.exec(question.prompt) || [];
  assert.ok(B, `${id}: ${question.prompt}`);
  const k = -Number(m) * Number(B);
  const [field] = question.answerFields;
  expectRight(id, values, fieldsVerdict(question, { [field.id]: k }));
  expectWrong(id, values, fieldsVerdict(question, { [field.id]: -k }), 'the minus sign forgotten');
  expectWrong(id, values, fieldsVerdict(question, { [field.id]: Number(m) }), 'the slope itself');
};

/* -------------------------------------------------------------- the files */

test('each committed file is exactly what the builder writes', () => {
  for (const file of [REGULAR_FILE, HONORS_FILE]) {
    assert.equal(read(file), expectedFileText(file), `${file}: run node scripts/content/build-algebra1-dol5-review.mjs`);
  }
});

test('both files pass the teacher import\'s Pre-Flight with no error and no warning, and hide none of their hints', () => {
  for (const [name, review] of REVIEWS) {
    assert.deepEqual(review.model.errors, [], name);
    assert.deepEqual(review.model.warnings || [], [], name);
    assert.equal(review.model.isValid, true, name);
    assert.deepEqual(review.semantic.errors, [], name);
    assert.deepEqual(review.semantic.warnings || [], [], name);
    assert.deepEqual(review.model.hiddenHints?.warnings || [], [], name);
    assert.deepEqual(review.model.hintAnswers?.warnings || [], [], name);
    assert.equal(review.questions.length, review.raw.sections[0].questions.length, `${name}: every question survives the import`);
  }
});

test('for an Honors class, Pre-Flight keeps every question of the Honors file: its two SAT items meet the CCMR share', () => {
  const verdict = reviewImportForHonors(HONORS.model);
  assert.equal(verdict.ready, true, JSON.stringify(verdict.blockers));
  assert.equal(verdict.sourcedCount, verdict.targetCount);
  const ids = HONORS.questions.map((question) => question.questionId);
  // The two audited items are in the file, so Pre-Flight replaces nothing.
  assert.deepEqual(HONORS_CCMR_DOCUMENTS.map((reference) => reference.questionId).filter((id) => ids.includes(id)), HONORS_CCMR_DOCUMENTS.map((reference) => reference.questionId));
  HONORS_CCMR_DOCUMENTS.forEach((reference) => {
    const question = HONORS.questions.find((candidate) => candidate.questionId === reference.questionId);
    assert.equal(question.ccmrSource?.documentId, reference.documentId);
    assert.equal(question.assessmentItemFormat, 'studentProducedResponse', `${reference.documentId} is typed, not multiple choice`);
  });
});

test('the regular review follows the DOL #5 blueprint; the Honors review keeps the same nine TEKS', () => {
  const counts = (review) => {
    const out = {};
    review.questions.forEach((question) => {
      const primary = question.alignments.filter((alignment) => alignment.framework === 'teks' && alignment.role === 'primary');
      assert.equal(primary.length, 1, `${question.questionId} has one primary TEKS`);
      out[primary[0].code] = (out[primary[0].code] || 0) + 1;
    });
    return out;
  };
  assert.deepEqual(counts(REGULAR), DOL5_BLUEPRINT);
  assert.equal(REGULAR.questions.length, 13);
  const honors = counts(HONORS);
  assert.deepEqual(Object.keys(honors).sort(), Object.keys(DOL5_BLUEPRINT).sort(), 'the same nine TEKS');
  Object.entries(DOL5_BLUEPRINT).forEach(([code, n]) => assert.ok(honors[code] >= n, `${code}: at least the blueprint's ${n}`));
  assert.equal(HONORS.questions.length, 16);
  // Every blueprint place of the Honors file covers the same TEKS as the regular one.
  REGULAR.questions.forEach((question, index) => assert.equal(HONORS.questions[index].standard, question.standard, `place ${index + 1}`));
});

test('one Practice section: immediate feedback, hints, 3 tries, personalized numbers, all questions equal', () => {
  for (const [name, review] of REVIEWS) {
    assert.equal(review.raw.assignment.courseId, 'algebra1');
    assert.equal(review.raw.sections.length, 1, name);
    const [practice] = review.raw.sections;
    assert.deepEqual([practice.role, practice.feedbackMode, practice.hintsAllowed, practice.attemptsAllowed], ['practice', 'immediate', true, 3], name);
    assert.deepEqual([review.raw.variantPolicy.mode, review.raw.variantPolicy.sectionModes.practice], ['personalized', 'personalized'], name);
    review.questions.forEach((question) => {
      assert.equal(Number(question.questionWeight), 1, `${question.questionId} is worth one question`);
      assert.ok(isFamilyBackedQuestion(question), `${question.questionId} gives each student their own numbers`);
    });
    // STAAR mode is a later PR: no presentation field yet.
    assert.ok(!/"presentation"/.test(review.text), `${name}: no presentation field`);
  }
});

test('no multiple choice anywhere, and the answers come in several formats', () => {
  const formats = new Set();
  for (const [name, review] of REVIEWS) {
    review.questions.forEach((question) => {
      assert.notEqual(question.assessmentItemFormat, 'multipleChoice', `${name} ${question.questionId}`);
      (question.answerFields || []).forEach((field) => {
        assert.ok(!['choice', 'multipleChoice', 'select'].includes(field.type) && field.inputProfile !== 'choice' && !field.options, `${name} ${question.questionId}.${field.id} is not a choice`);
        formats.add(field.type === 'set' ? 'set' : field.inputProfile);
      });
      if (question.type === 'graphing2') formats.add('graph a line');
      if (question.type === 'systemsWorkspace') formats.add(question.mode === 'linear' ? 'graph a system' : 'solve a system');
      if (question.type === 'functionCharacteristics') formats.add('inequality');
    });
  }
  ['set', 'equation', 'number', 'graph a line', 'graph a system', 'solve a system', 'inequality'].forEach((format) => assert.ok(formats.has(format), `${format} is used`));
});

test('every question carries three hints, a "Let\'s back up" step, a worked solution with steps and the usual mistake', () => {
  for (const [name, review] of REVIEWS) {
    assert.deepEqual(auditAssignmentSolutionReviews(review.questions).warnings, [], name);
    review.questions.forEach((question) => {
      assert.equal(question.hints.length, 3, `${question.questionId} hints`);
      const step = backUpStepFor(question);
      assert.ok(backUpStepWritten(step), `${question.questionId} has a back-up step (${step.source})`);
      assert.equal(step.options.length, 2, question.questionId);
      assert.ok(step.options.includes(step.correct), question.questionId);
      // A back-up step whose other option equals the right one would reject correct algebra.
      if (question.questionId === 'dol5-honors-q08') {
        const value = (expression) => num(exact.evaluate(ascii(expression).replace(/(\d)\(/g, '$1*(').replace(/(\d)x/g, '$1*x'), { x: fraction(7) }));
        const [other] = step.options.filter((option) => option !== step.correct);
        assert.notEqual(value(other), value(step.correct), `${question.questionId}: the back-up step's other option is really wrong`);
      }
      assert.equal(workedSolutionDepth(question), 'steps', `${question.questionId} shows steps`);
      assert.ok(hasAuthoredCommonError(question), `${question.questionId} names the usual mistake`);
    });
  }
});

test('each question says which released STAAR item it mirrors; A.3F and A.3G are written from the TEKS', () => {
  const ids = new Set([...REGULAR.questions, ...HONORS.questions].map((question) => question.questionId));
  assert.deepEqual([...ids].sort(), Object.keys(RELEASED_ITEM).sort());
  const mirrored = new Set(Object.values(RELEASED_ITEM).filter(Boolean));
  // The 13 released items on these TEKS (plan, section 2).
  assert.deepEqual([...mirrored].sort((a, b) => a - b), [3, 7, 9, 17, 23, 24, 29, 36, 38, 40, 44, 49, 50]);
  [...REGULAR.questions, ...HONORS.questions].filter((question) => ['A.3F', 'A.3G'].includes(question.standard))
    .forEach((question) => assert.equal(RELEASED_ITEM[question.questionId], null, question.questionId));
});

/* ---------------------------------------------- every key, every version */

for (const [name, review] of REVIEWS) {
  test(`${name}: every key, for ${VERSIONS_PER_QUESTION} versions of each question, is worked out from what the student sees and graded right by the server; two wrong answers are graded wrong`, () => {
    review.questions.forEach((question) => {
      const check = CHECKS[question.questionId];
      assert.ok(check, `${question.questionId} has a check`);
      const versions = versionsOf(question);
      const shown = new Set(versions.map(({ question: version }) => JSON.stringify([version.prompt, version.table, version.graph, version.functionSpec, version.equationLabels])));
      assert.ok(shown.size >= Math.min(versions.length, 10), `${question.questionId}: the versions differ`);
      versions.forEach(({ values, question: version }) => {
        const support = serverResponseGradingSupport(deliveredQuestionForGrading(version));
        assert.equal(support.supported, true, `${question.questionId}: the server grades it (${support.reason})`);
        // No placeholder survives into what the student reads.
        assert.doesNotMatch(JSON.stringify([version.prompt, version.table, version.graph, version.functionSpec, version.system, version.equations, version.equationLabels, version.answerFields, version.hints, version.solutionReview, version.scaffold]), /\{\{/, `${question.questionId} ${JSON.stringify(values)}`);
        check(version, values, question.questionId);
      });
    });
  });
}
