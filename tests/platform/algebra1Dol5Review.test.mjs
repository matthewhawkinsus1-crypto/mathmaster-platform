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
 *   - twice the blueprint counts; for each TEKS no two questions share an
 *     angle, nor an answer type (read from the compiled question) together
 *     with a representation; the regular file covers the first angles of the
 *     owner's list and the Honors file all of them;
 *   - the section's feedback rules, personalized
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
  DOL5_ANGLES, DOL5_BLUEPRINT, HONORS_CCMR_DOCUMENTS, HONORS_FILE, QUESTION_ANGLE, REGULAR_FILE, RELEASED_ITEM,
  REPRESENTATIONS, REVIEW_BLUEPRINT, expectedFileText,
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

// 12 and 25 · A.3F · the system graphed from the student's own points.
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
CHECKS['dol5-review-q25'] = graphedSystem('none');

// 13 · A.3G · where the two pricing plans' lines cross, estimated within the tolerance.
CHECKS['dol5-review-q13'] = (question, values, id) => {
  const lines = question.graph.functions.map((line) => ({ a: Number(line.m), b: -1, c: Number(line.b) }));
  assert.equal(lines.length, 2, `${id}: two lines on the graph`);
  const solution = meet(...lines);
  assert.equal(solution.type, 'one');
  const [x, y] = [num(solution.x), num(solution.y)];
  const { xMin, xMax, yMin, yMax } = question.graph;
  assert.ok(x > xMin + 1 && x < xMax - 1 && y > yMin && y < yMax - 10, `${id}: the crossing is well inside the window`);
  assert.ok(Number.isInteger(x * 2), `${id}: the crossing is on a whole or half month`);
  // Plan A has the higher fee and Plan B the higher monthly charge, as the prompt says.
  const [planA, planB] = question.graph.functions;
  assert.deepEqual([planA.label, planB.label], ['Plan A', 'Plan B']);
  assert.ok(Number(planA.b) > Number(planB.b) && Number(planB.m) > Number(planA.m), `${id}: the story matches the lines`);
  expectRight(id, values, fieldsVerdict(question, { months: x, dollars: y }));
  expectRight(id, values, fieldsVerdict(question, { months: x + 0.4, dollars: y - 4 }));
  expectWrong(id, values, fieldsVerdict(question, { months: y, dollars: x }), 'the coordinates swapped');
  expectWrong(id, values, fieldsVerdict(question, { months: 0, dollars: Number(planA.b) }), 'a sign-up fee');
  expectWrong(id, values, fieldsVerdict(question, { months: x + 1.5, dollars: y }), 'an estimate far off');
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

// 14 · A.2A · the reasonable domain and range of the reading graph.
CHECKS['dol5-review-q14'] = (question, values, id) => {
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

// 15 · A.2C · the line through two (miles, cost) points: a decimal rate.
CHECKS['dol5-review-q15'] = (question, values, id) => {
  const story = /A trip of (\d+) miles costs \$(\d+), and a trip of (\d+) miles costs \$(\d+)/.exec(question.prompt);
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

// Honors 32 · A.3A (audited SAT item) · the k that gives kx + By = C its slope.
CHECKS['dol5-honors-q32'] = (question, values, id) => {
  const [, B, , m] = /\$kx\+(-?\d+)y=(-?\d+)\$ has slope (-?\d+)/.exec(question.prompt) || [];
  assert.ok(B, `${id}: ${question.prompt}`);
  const k = -Number(m) * Number(B);
  const [field] = question.answerFields;
  expectRight(id, values, fieldsVerdict(question, { [field.id]: k }));
  expectWrong(id, values, fieldsVerdict(question, { [field.id]: -k }), 'the minus sign forgotten');
  expectWrong(id, values, fieldsVerdict(question, { [field.id]: Number(m) }), 'the slope itself');
};

/* ---------------------------------- the second pass and the Honors angles */

const match = (re, text, id) => {
  const found = re.exec(ascii(text));
  assert.ok(found, `${id}: ${text}`);
  return found.slice(1);
};
const inWindow = ({ xMin, xMax, yMin, yMax }, [x, y]) => x >= xMin && x <= xMax && y >= yMin && y <= yMax;
const setText = (list) => `{${list.join(', ')}}`;

// 16 · A.2I · two drawn lines become two equations.
CHECKS['dol5-review-q16'] = (question, values, id) => {
  const drawn = question.graph.functions;
  assert.equal(drawn.length, 2, `${id}: two lines on the graph`);
  const lines = drawn.map((line) => ({ m: fraction(line.m), b: fraction(line.b) }));
  lines.forEach((line) => {
    assert.ok(isInt(line.m) && isInt(line.b), `${id}: whole-number slope and intercept`);
    [[0, num(line.b)], [1, num(line.m) + num(line.b)]].forEach((point) => assert.ok(inWindow(question.graph, point), `${id}: (${point}) is on the grid`));
  });
  // The prompt tells them apart: Line 1 rises and Line 2 falls.
  assert.ok(num(lines[0].m) > 0 && num(lines[1].m) < 0, `${id}: Line 1 rises and Line 2 falls`);
  const key = { line1: lineText('y', lines[0]), line2: lineText('y', lines[1]) };
  expectRight(id, values, fieldsVerdict(question, key));
  expectWrong(id, values, fieldsVerdict(question, { line1: key.line2, line2: key.line1 }), 'the lines swapped');
  expectWrong(id, values, fieldsVerdict(question, { ...key, line2: lineText('y', { m: exact.unaryMinus(lines[1].m), b: lines[1].b }) }), 'a positive slope for the falling line');
};

// 17 · A.2I · a count of tickets and a total of dollars become two equations.
CHECKS['dol5-review-q17'] = (question, values, id) => {
  const [s, a, n, t] = match(/cost \$?(\d+) each, and adult tickets cost \$?(\d+) each\. The play sold (\d+) tickets in all, for a total of \$?(\d+)/, question.prompt, id).map(Number);
  const key = { count: `x + y = ${n}`, money: `${s}x + ${a}y = ${t}` };
  const sold = meet(linearOf(key.count), linearOf(key.money));
  assert.ok(sold.type === 'one' && isInt(sold.x) && isInt(sold.y) && num(sold.x) > 0 && num(sold.y) > 0, `${id}: whole numbers of tickets`);
  expectRight(id, values, fieldsVerdict(question, key));
  expectRight(id, values, fieldsVerdict(question, { ...key, count: `y = ${n} - x` }));
  expectWrong(id, values, fieldsVerdict(question, { ...key, count: `x + y = ${t}` }), 'the dollars as the count');
  expectWrong(id, values, fieldsVerdict(question, { ...key, money: `${a}x + ${s}y = ${t}` }), 'the prices on the wrong letters');
};

// 18 · A.3C · both intercepts of a standard-form line, as points.
CHECKS['dol5-review-q18'] = (question, values, id) => {
  const [equation] = match(/the line (.+)\? Write/, question.prompt, id);
  const { a, b, c } = linearOf(equation);
  assert.ok(a > 0 && Number.isInteger(a) && Number.isInteger(b) && gcd(Math.abs(a), Math.abs(b)) === 1, `${id}: standard form, A > 0, no common factor`);
  const xi = exact.divide(fraction(-c), fraction(a));
  const yi = exact.divide(fraction(-c), fraction(b));
  assert.ok(isInt(xi) && isInt(yi) && num(xi) !== 0 && num(yi) !== 0, `${id}: whole-number intercepts`);
  const key = { xIntercept: `(${fractionText(xi)}, 0)`, yIntercept: `(0, ${fractionText(yi)})` };
  expectRight(id, values, fieldsVerdict(question, key));
  expectWrong(id, values, fieldsVerdict(question, { ...key, xIntercept: `(0, ${fractionText(xi)})` }), 'the x-intercept with its coordinates switched');
  expectWrong(id, values, fieldsVerdict(question, { xIntercept: `(${fractionText(yi)}, 0)`, yIntercept: `(0, ${fractionText(xi)})` }), 'divided by the wrong coefficients');
};

// 19 · A.3C · what each intercept of the draining pool means.
CHECKS['dol5-review-q19'] = (question, values, id) => {
  const [r, w] = match(/y = -(\d+)x \+ (\d+) gives/, question.prompt, id).map(Number);
  const line = { m: fraction(-r), b: fraction(w) };
  const empty = exact.divide(exact.unaryMinus(line.b), line.m);
  assert.ok(isInt(empty) && num(empty) > 0, `${id}: the pool empties after a whole number of minutes`);
  const key = { start: w, empty: num(empty) };
  expectRight(id, values, fieldsVerdict(question, key));
  expectWrong(id, values, fieldsVerdict(question, { ...key, start: r }), 'the rate as the starting amount');
  expectWrong(id, values, fieldsVerdict(question, { start: key.empty, empty: key.start }), 'the two meanings swapped');
};

// 20 · A.5A · (p/q)x + r = s − x, solved: a fraction.
CHECKS['dol5-review-q20'] = (question, values, id) => {
  const [p, q, r, s] = match(/equation \((\d+)\/(\d+)\)x \+ (\d+) = (\d+) - x true/, question.prompt, id).map(Number);
  const x = solveFor(`(${p}/${q})*x + ${r} = ${s} - x`, 'x');
  assert.ok(!isInt(x), `${id}: the answer is a fraction`);
  expectRight(id, values, fieldsVerdict(question, { x: fractionText(x) }));
  expectWrong(id, values, fieldsVerdict(question, { x: fractionText(solveFor(`(${p}/${q})*x + ${r} = ${s}`, 'x')) }), 'the −x forgotten');
  expectWrong(id, values, fieldsVerdict(question, { x: fractionText(exact.divide(1, x)) }), 'the reciprocal');
};

// 21 · A.5A · Kai's worked solution: its one mistake, and the right answer.
CHECKS['dol5-review-q21'] = (question, values, id) => {
  const [a, d, c, e] = match(/solved the equation (\d+)\(x - (\d+)\) = (\d+)x \+ (\d+)\./, question.prompt, id).map(Number);
  const x = solveFor(`${a}*(x - ${d}) = ${c}*x + ${e}`, 'x');
  assert.ok(isInt(x), `${id}: a whole-number solution`);
  // Kai's work: Step 1 drops the distribution; every later step follows from it correctly.
  const steps = tableRows(question).map((row) => ascii(row.work));
  assert.equal(steps.length, 4);
  const kai = solveFor(steps[0].replace(/(\d)x/g, '$1*x'), 'x');
  assert.equal(steps[0], `${a}x - ${d} = ${c}x + ${e}`, `${id}: Step 1 is the slip`);
  steps.slice(1).forEach((step, i) => {
    const [left, right] = step.split('=').map((side) => side.trim());
    const later = solveFor(`${left.replace(/(\d)x/g, '$1*x')} = ${right}`, 'x');
    assert.equal(num(later), num(kai), `${id}: Step ${i + 2} follows from Step 1`);
    assert.notEqual(step, steps[i], `${id}: Step ${i + 2} changes the line`);
  });
  assert.equal(steps[3], `x = ${fractionText(kai)}`);
  assert.notEqual(num(kai), num(x), `${id}: Kai's answer is wrong`);
  expectRight(id, values, fieldsVerdict(question, { x: fractionText(x) }));
  expectWrong(id, values, fieldsVerdict(question, { x: fractionText(kai) }), 'Kai’s answer');
  expectWrong(id, values, fieldsVerdict(question, { x: fractionText(exact.unaryMinus(x)) }), 'the sign dropped');
};

// 22 · A.5C · elimination: the y-terms cancel when the equations are added.
const systemPair = (question, id, re) => {
  const [first, second] = match(re, question.prompt, id).map((equation) => equation.replace(/(\d)([xy])/g, '$1*$2'));
  const solution = meet(linearOf(first), linearOf(second));
  assert.equal(solution.type, 'one', `${id}: one solution`);
  assert.ok(isInt(solution.x) && isInt(solution.y), `${id}: a whole-number solution`);
  return solution;
};
const orderedPairChecks = (question, values, id, solution, fieldId) => {
  const [x, y] = [fractionText(solution.x), fractionText(solution.y)];
  expectRight(id, values, fieldsVerdict(question, { [fieldId]: `(${x}, ${y})` }));
  expectWrong(id, values, fieldsVerdict(question, { [fieldId]: `(${y}, ${x})` }), 'the coordinates swapped');
  // The bank's versions can have y = 0, where a sign slip changes nothing: then y is one off.
  const slipped = num(solution.y) === 0 ? exact.add(solution.y, 1) : exact.unaryMinus(solution.y);
  expectWrong(id, values, fieldsVerdict(question, { [fieldId]: `(${x}, ${fractionText(slipped)})` }), 'y with the wrong sign (or one off)');
};
CHECKS['dol5-review-q22'] = (question, values, id) => {
  const solution = systemPair(question, id, /system of equations (.+) and (.+)\. Write/);
  assert.notEqual(num(solution.x), num(solution.y), `${id}: swapping the coordinates is a different point`);
  orderedPairChecks(question, values, id, solution, 'solution');
};

// 23 · A.5C · the k that puts the given solution on the first line.
CHECKS['dol5-review-q23'] = (question, values, id) => {
  const [b, r1, c, r2, x, y] = match(/system kx \+ (\d+)y = (-?\d+) and (\d+)x - y = (-?\d+) is \((-?\d+), (-?\d+)\)/, question.prompt, id).map(Number);
  assert.equal(c * x - y, r2, `${id}: the point is on the second line`);
  const k = solveFor(`k*${x} + ${b}*${y} = ${r1}`, 'k');
  assert.ok(isInt(k), `${id}: a whole-number k`);
  // With this k the system has exactly the stated solution.
  const solution = meet(linearOf(`${num(k)}*x + ${b}*y = ${r1}`), linearOf(`${c}*x - y = ${r2}`));
  assert.ok(solution.type === 'one' && num(solution.x) === x && num(solution.y) === y, `${id}: the stated solution`);
  expectRight(id, values, fieldsVerdict(question, { k: fractionText(k) }));
  expectWrong(id, values, fieldsVerdict(question, { k: fractionText(exact.unaryMinus(k)) }), 'the sign dropped');
  expectWrong(id, values, fieldsVerdict(question, { k: fractionText(solveFor(`k*${y} + ${b}*${x} = ${r1}`, 'k')) }), 'the coordinates in the wrong places');
};

// 24 · A.3A · the slope of the table's line: a fraction.
CHECKS['dol5-review-q24'] = (question, values, id) => {
  const rows = tableRows(question).map((row) => [Number(row.x), Number(row.y)]);
  const line = lineThrough(rows[0], rows[3]);
  rows.forEach((row) => assert.ok(onLine(line, row), `${id}: (${row}) is on one line`));
  assert.ok(!isInt(line.m), `${id}: the slope is a fraction`);
  expectRight(id, values, fieldsVerdict(question, { slope: fractionText(line.m) }));
  expectWrong(id, values, fieldsVerdict(question, { slope: fractionText(exact.divide(1, line.m)) }), 'run over rise');
  expectWrong(id, values, fieldsVerdict(question, { slope: fractionText(exact.unaryMinus(line.m)) }), 'the sign dropped');
};

// 26 · A.3G · from the crossing of the savings lines: when Jordan is ahead.
CHECKS['dol5-review-q26'] = (question, values, id) => {
  const [maria, jordan] = question.graph.functions;
  assert.deepEqual([maria.label, jordan.label], ['Maria', 'Jordan']);
  assert.ok(Number(maria.b) > Number(jordan.b) && Number(jordan.m) > Number(maria.m), `${id}: the story matches the lines`);
  const solution = meet(...[maria, jordan].map((line) => ({ a: Number(line.m), b: -1, c: Number(line.b) })));
  const h = num(solution.x);
  assert.ok(Number.isInteger(h), `${id}: the lines cross on a whole week, so the graph shows it exactly`);
  const { xMax, yMax } = question.graph;
  assert.ok(h >= 1 && h <= xMax - 2 && num(solution.y) < yMax, `${id}: the crossing is inside the window, with weeks after it`);
  // Jordan is ahead after the crossing, not before.
  assert.ok(Number(jordan.m) * (h + 1) + Number(jordan.b) > Number(maria.m) * (h + 1) + Number(maria.b));
  expectRight(id, values, fieldsVerdict(question, { weeks: `x > ${h}` }));
  expectRight(id, values, fieldsVerdict(question, { weeks: `${h} < x` }));
  expectWrong(id, values, fieldsVerdict(question, { weeks: `x < ${h}` }), 'the weeks when Maria is ahead');
  expectWrong(id, values, fieldsVerdict(question, { weeks: `x >= ${h}` }), 'the week they are equal included');
};

// Honors 22 · A.5C (audited SAT item) · elimination when neither variable cancels yet.
CHECKS['dol5-honors-q22'] = (question, values, id) => {
  const solution = systemPair(question, id, /the system (.+) and (.+)\?$/);
  const [field] = question.answerFields;
  if (num(solution.x) === num(solution.y)) {
    expectRight(id, values, fieldsVerdict(question, { [field.id]: `(${fractionText(solution.x)}, ${fractionText(solution.y)})` }));
    expectWrong(id, values, fieldsVerdict(question, { [field.id]: `(${fractionText(solution.x)}, ${fractionText(exact.add(solution.y, 1))})` }), 'y off by one');
    expectWrong(id, values, fieldsVerdict(question, { [field.id]: `(${fractionText(exact.unaryMinus(solution.x))}, ${fractionText(solution.y)})` }), 'x with the wrong sign');
    return;
  }
  orderedPairChecks(question, values, id, solution, field.id);
};

// Honors 27 · A.2A · a falling segment with an open left end and a closed right end.
CHECKS['dol5-honors-q27'] = (question, values, id) => {
  const spec = question.functionSpec || question.function;
  const m = Number(spec.m); const b = Number(spec.b);
  const { min, max, minClosed, maxClosed } = spec.domain;
  assert.deepEqual([minClosed, maxClosed], [false, true], `${id}: open on the left, closed on the right`);
  assert.ok(m < 0, `${id}: the segment falls`);
  const [x1, x2] = [Number(min), Number(max)];
  const [yOpen, yClosed] = [m * x1 + b, m * x2 + b];
  [[x1, yOpen], [x2, yClosed]].forEach((point) => assert.ok(inWindow(question.graph, point) && point.every(Number.isInteger), `${id}: (${point}) is a grid point in the window`));
  const key = { domain: `${x1} < x <= ${x2}`, range: `${yClosed} <= y < ${yOpen}` };
  const grade = (responses) => gradeComposedWorkflowWork(question, { responses });
  expectRight(id, values, grade(key));
  expectWrong(id, values, grade({ ...key, range: `${yClosed} < y <= ${yOpen}` }), 'the domain’s symbols copied into the range');
  expectWrong(id, values, grade({ ...key, domain: `${x1} <= x <= ${x2}` }), 'the open end included');
};

// Honors 28 · A.2A · a count of boxes is discrete (a set); gallons are continuous (an inequality).
CHECKS['dol5-honors-q28'] = (question, values, id) => {
  const [lo, hi] = match(/at least (\d+) boxes and at most (\d+) boxes/, question.prompt, id).map(Number);
  const [g] = match(/holds (\d+) gallons/, question.prompt, id).map(Number);
  assert.ok(hi > lo, `${id}: a range of boxes`);
  const boxes = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const key = { boxes: setText(boxes), gallons: `0 <= x <= ${g}` };
  expectRight(id, values, fieldsVerdict(question, key));
  expectWrong(id, values, fieldsVerdict(question, { ...key, boxes: `${lo} <= x <= ${hi}` }), 'a continuous domain for the boxes');
  expectWrong(id, values, fieldsVerdict(question, { ...key, boxes: setText(boxes.slice(0, -1)) }), 'a box count left out');
  expectWrong(id, values, fieldsVerdict(question, { ...key, gallons: `0 < x <= ${g}` }), 'an empty tank left out');
};

// Honors 29 · A.2C · the equation of a drawn line with a fraction slope.
CHECKS['dol5-honors-q29'] = (question, values, id) => {
  const [drawn] = question.graph.functions;
  const line = { m: fraction(drawn.m), b: fraction(drawn.b) };
  assert.ok(!isInt(line.m) && isInt(line.b), `${id}: a fraction slope and a whole-number intercept`);
  const run = Number(line.m.d);
  const second = [run, num(exact.add(exact.multiply(line.m, run), line.b))];
  [[0, num(line.b)], second].forEach((point) => assert.ok(inWindow(question.graph, point) && Number.isInteger(point[1]), `${id}: (${point}) is a grid point in the window`));
  expectRight(id, values, fieldsVerdict(question, { line: lineText('y', line) }));
  expectWrong(id, values, fieldsVerdict(question, { line: lineText('y', { m: exact.divide(1, line.m), b: line.b }) }), 'run over rise');
  expectWrong(id, values, fieldsVerdict(question, { line: lineText('y', { m: exact.unaryMinus(line.m), b: line.b }) }), 'the sign dropped');
};

// Honors 30 · A.2C · the line through a point with a given slope, in standard form.
CHECKS['dol5-honors-q30'] = (question, values, id) => {
  const [p, q, x1, y1] = match(/slope of -(\d+)\/(\d+) and passes through the point \((-?\d+), (-?\d+)\)/, question.prompt, id).map(Number);
  const m = exact.divide(fraction(-p), fraction(q));
  const b = exact.subtract(fraction(y1), exact.multiply(m, fraction(x1)));
  // Standard form with A > 0 and integers: clear the denominator of the slope.
  const C = p * x1 + q * y1;
  const key = `${p}x + ${q}y = ${C}`;
  const keyLine = linearOf(key);
  assert.ok(num(exact.divide(fraction(-keyLine.a), fraction(keyLine.b))) === num(m) && keyLine.a * x1 + keyLine.b * y1 + keyLine.c === 0, `${id}: the key has the slope and passes through the point`);
  assert.equal(gcd(p, q), 1, `${id}: A and B have no common factor`);
  // The prompt asks for standard form: the slope-intercept form of the same line is not it.
  expectWrong(id, values, fieldsVerdict(question, { line: lineText('y', { m, b }) }), 'slope-intercept form');
  expectRight(id, values, fieldsVerdict(question, { line: key }));
  expectWrong(id, values, fieldsVerdict(question, { line: `${p}x - ${q}y = ${p * x1 - q * y1}` }), 'the slope’s sign dropped');
  expectWrong(id, values, fieldsVerdict(question, { line: `${p}x + ${q}y = ${p * y1 + q * x1}` }), 'the point’s coordinates switched');
};

// Honors 31 · A.3A (audited SAT item) · the slope through two points with negative coordinates.
CHECKS['dol5-honors-q31'] = (question, values, id) => {
  const [x1, y1, x2, y2] = match(/through \(\$?(-?\d+),(-?\d+)\)\$? and \$?\((-?\d+),(-?\d+)\)/, question.prompt.replace(/\$/g, ''), id).map(Number);
  assert.ok(x1 < 0 && y1 < 0, `${id}: the first point has negative coordinates`);
  const { m } = lineThrough([x1, y1], [x2, y2]);
  const [field] = question.answerFields;
  expectRight(id, values, fieldsVerdict(question, { [field.id]: fractionText(m) }));
  // The usual slips, in order; the bank's slope can be ±1, where some of them change nothing.
  const slips = [
    ['the sign flipped', exact.unaryMinus(m)],
    ['run over rise', y2 === y1 ? null : exact.divide(fraction(x2 - x1), fraction(y2 - y1))],
    ['the change in y alone', fraction(y2 - y1)],
    ['one off', exact.add(m, 1)],
  ].filter(([, value]) => value !== null && num(value) !== num(m)).slice(0, 2);
  assert.equal(slips.length, 2, `${id}: two slips to try`);
  slips.forEach(([what, value]) => expectWrong(id, values, fieldsVerdict(question, { [field.id]: fractionText(value) }), what));
};

// Honors 33 · A.5A (audited SAT item) · when two companies charge the same.
CHECKS['dol5-honors-q33'] = (question, values, id) => {
  const [baseA, rateA, baseB, rateB] = match(/Company A charges (\d+) dollars plus (\d+) dollars per hour.+Company B charges (\d+) dollars plus (\d+) dollars per hour/, question.prompt, id).map(Number);
  const h = solveFor(`${baseA} + ${rateA}*h = ${baseB} + ${rateB}*h`, 'h');
  assert.ok(isInt(h) && num(h) > 0, `${id}: a whole number of hours`);
  const [field] = question.answerFields;
  expectRight(id, values, fieldsVerdict(question, { [field.id]: fractionText(h) }));
  // The bank's rates can differ by 1, where the difference of the fees IS the answer.
  const slips = [
    ['the difference of the fees', baseB - baseA],
    ['the difference of the rates', rateA - rateB],
    ['one off', num(h) + 1],
  ].filter(([, value]) => value !== num(h)).slice(0, 2);
  slips.forEach(([what, value]) => expectWrong(id, values, fieldsVerdict(question, { [field.id]: value }), what));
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

test('for an Honors class, Pre-Flight keeps every question of the Honors file: its five SAT items meet the CCMR share', () => {
  const verdict = reviewImportForHonors(HONORS.model);
  assert.equal(verdict.ready, true, JSON.stringify(verdict.blockers));
  // About 15% of Practice: round(0.15 × 33) = 5.
  assert.equal(verdict.targetCount, Math.round(HONORS.questions.length * 0.15));
  assert.equal(verdict.sourcedCount, verdict.targetCount);
  assert.equal(HONORS_CCMR_DOCUMENTS.length, verdict.targetCount);
  const ids = HONORS.questions.map((question) => question.questionId);
  // The audited items are in the file, so Pre-Flight replaces nothing.
  assert.deepEqual(HONORS_CCMR_DOCUMENTS.map((reference) => reference.questionId).filter((id) => ids.includes(id)), HONORS_CCMR_DOCUMENTS.map((reference) => reference.questionId));
  HONORS_CCMR_DOCUMENTS.forEach((reference) => {
    const question = HONORS.questions.find((candidate) => candidate.questionId === reference.questionId);
    assert.equal(question.ccmrSource?.documentId, reference.documentId);
    assert.equal(question.assessmentItemFormat, 'studentProducedResponse', `${reference.documentId} is typed, not multiple choice`);
    assert.equal(question.standard, reference.teks, `${reference.documentId} is on ${reference.teks}`);
  });
});

test('the regular review is the DOL #5 blueprint twice; the Honors review has at least that on the same nine TEKS', () => {
  const counts = (review) => {
    const out = {};
    review.questions.forEach((question) => {
      const primary = question.alignments.filter((alignment) => alignment.framework === 'teks' && alignment.role === 'primary');
      assert.equal(primary.length, 1, `${question.questionId} has one primary TEKS`);
      out[primary[0].code] = (out[primary[0].code] || 0) + 1;
    });
    return out;
  };
  // The district blueprint itself: 13 questions.
  assert.deepEqual(DOL5_BLUEPRINT, { 'A.2A': 1, 'A.2C': 1, 'A.2I': 2, 'A.3C': 2, 'A.5A': 2, 'A.5C': 2, 'A.3A': 1, 'A.3F': 1, 'A.3G': 1 });
  assert.deepEqual(REVIEW_BLUEPRINT, { 'A.2A': 2, 'A.2C': 2, 'A.2I': 4, 'A.3C': 4, 'A.5A': 4, 'A.5C': 4, 'A.3A': 2, 'A.3F': 2, 'A.3G': 2 });
  assert.deepEqual(counts(REGULAR), REVIEW_BLUEPRINT);
  assert.equal(REGULAR.questions.length, 26);
  // Questions 1–13 and 14–26 each follow the blueprint once, in its order.
  const order = REGULAR.questions.map((question) => question.standard);
  assert.deepEqual(order.slice(13), order.slice(0, 13));
  const honors = counts(HONORS);
  assert.deepEqual(Object.keys(honors).sort(), Object.keys(DOL5_BLUEPRINT).sort(), 'the same nine TEKS');
  Object.entries(REVIEW_BLUEPRINT).forEach(([code, n]) => assert.ok(honors[code] >= n, `${code}: at least the review's ${n}`));
  assert.ok(HONORS.questions.length >= 31 && HONORS.questions.length <= 34, `about 32 Honors questions: ${HONORS.questions.length}`);
  // Every place of the regular file is the same TEKS in the Honors file.
  REGULAR.questions.forEach((question, index) => assert.equal(HONORS.questions[index].standard, question.standard, `place ${index + 1}`));
});

/** The answer type a student meets, read from the compiled question (not from the builder's tags). */
const answerTypeOf = (question) => {
  if (question.type === 'graphing2') return 'graph a line';
  if (question.type === 'systemsWorkspace') return question.mode === 'linear' ? 'graph a system' : 'solve a system';
  if (question.type === 'functionCharacteristics') return 'inequality';
  const kinds = (question.answerFields || []).map((field) => {
    if (field.type === 'set' || field.inputProfile === 'set') return 'set';
    if (field.inputProfile === 'number') return String(field.answer).includes('/') ? 'fraction' : 'number';
    if (field.inputProfile === 'orderedPair') return 'ordered pair';
    return field.inputProfile;
  });
  assert.ok(kinds.length, `${question.questionId}: an answer type`);
  return [...new Set(kinds)].sort().join(' and ');
};

test('every question on a TEKS comes at it from a different angle: no two share an angle, or an answer type with a representation', () => {
  const angleIds = Object.fromEntries(Object.entries(DOL5_ANGLES).map(([code, angles]) => [code, angles.map((angle) => angle.id)]));
  assert.deepEqual(Object.keys(DOL5_ANGLES).sort(), Object.keys(DOL5_BLUEPRINT).sort());
  for (const [name, review] of REVIEWS) {
    const byTeks = {};
    review.questions.forEach((question) => {
      const tag = QUESTION_ANGLE[question.questionId];
      assert.ok(tag, `${name} ${question.questionId} has an angle`);
      assert.ok(angleIds[question.standard].includes(tag.angle), `${question.questionId}: ${tag.angle} is an angle of ${question.standard}`);
      assert.ok(REPRESENTATIONS.includes(tag.representation), `${question.questionId}: ${tag.representation} is a representation`);
      (byTeks[question.standard] ||= []).push({ id: question.questionId, angle: tag.angle, pair: `${answerTypeOf(question)} | ${tag.representation}` });
    });
    Object.entries(byTeks).forEach(([code, list]) => {
      const seen = (key) => {
        const out = {};
        list.forEach((entry) => { (out[entry[key]] ||= []).push(entry.id); });
        Object.entries(out).forEach(([value, ids]) => assert.equal(ids.length, 1, `${name} ${code}: ${ids.join(' and ')} share ${key === 'pair' ? 'answer type and representation' : 'angle'} "${value}"`));
      };
      seen('angle');
      seen('pair');
      // The regular file takes the first angles of the owner's list; the Honors file takes them all.
      const covered = list.map((entry) => entry.angle).sort();
      const expected = DOL5_ANGLES[code].filter((angle) => name === 'Honors' || !angle.honors).map((angle) => angle.id).sort();
      assert.deepEqual(covered, expected, `${name} ${code}: the angles covered`);
      if (name === 'regular') assert.deepEqual(expected, angleIds[code].slice(0, REVIEW_BLUEPRINT[code]), `${code}: the first ${REVIEW_BLUEPRINT[code]} angles are the regular ones`);
    });
  }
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
  ['set', 'equation', 'number', 'orderedPair', 'inequality', 'graph a line', 'graph a system', 'solve a system'].forEach((format) => assert.ok(formats.has(format), `${format} is used`));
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

/* ---------------------------------- what every version reads (audit, 2026-12-05) */

// The audit of 2026-12-05 generated 200 versions of every question and read
// what each one shows. These are the slips it found; each rule names one.
// Up to 1,500 versions of each question, spread across its parameters (every
// version when it has fewer, as 43 of the 59 do): a slip that needs q = 1 or
// b = 0 shows up on one draw in five or ten.
const READS_WRONG = [
  ['a coefficient of 1 ("1y", "1x + 5y")', /(?<![\d./,])1(?=[a-z]\b)/],
  ['"+ -" ("2k + -10")', /\+\s*[-−]\s*\d/],
  ['a zero term ("y = -x + 0", "5x + 0")', /[a-z)]\s*[+−-]\s*0(?![.\d/])/],
  ['a negative denominator ("−2/-7", "2/-1")', /\/\s*[-−]\d/],
  ['a fraction coefficient without parentheses ("-1/2x")', /\d\/\d+[a-z]\b/],
  ['dollars with one decimal place ("$17.5")', /\$\d+\.\d(?!\d)/],
  ['"a" before a number read with a vowel ("a 80-mile")', /\b[aA] (8|11|18|8\d|80\d|11\d)\b/],
  ['a multiplier of 1 ("1(-2)")', /(?<![\d./])[-−]?1\((?=[-−\d])/],
];
const readable = (version) => JSON.stringify([version.prompt, version.table, version.equationLabels, version.equations, version.hints, version.scaffold, version.solutionReview, version.answerFields?.map((field) => field.answer), version.figure]);
const everyVersion = (question) => versionsOf(question, 1500);

for (const [name, review] of REVIEWS) {
  test(`${name}: no version of any question reads "1y", "+ -", "+ 0", "−2/-7", "-1/2x", "$17.5", "a 80" or "1(-2)"`, () => {
    review.questions.forEach((question) => {
      everyVersion(question).forEach(({ values, question: version }) => {
        const text = readable(version);
        READS_WRONG.forEach(([what, pattern]) => assert.doesNotMatch(text, pattern, `${question.questionId} ${JSON.stringify(values)}: ${what}`));
      });
    });
  });
}

test('q10 and Honors 10: the usual mistake is a different expression from the right one', () => {
  for (const [, review] of REVIEWS) {
    review.questions.filter((question) => question.questionId.endsWith('q10')).forEach((question) => {
      everyVersion(question).forEach(({ values, question: version }) => {
        // "Distributing q(x − k) as qx − k … so it is qx − qk": the two must differ.
        const [, wrong, right] = /as (.+?)\. The .+ so it is (.+?)\.$/.exec(version.solutionReview.commonError) || [];
        assert.ok(wrong && right, version.solutionReview.commonError);
        assert.notEqual(wrong, right, `${question.questionId} ${JSON.stringify(values)}: ${version.solutionReview.commonError}`);
      });
    });
  }
});

test('q14: every version starts on a labelled grid line, so the range can be read exactly', () => {
  const question = REGULAR.questions.find((entry) => entry.questionId === 'dol5-review-q14');
  everyVersion(question).forEach(({ values, question: version }) => {
    const spec = version.functionSpec || version.function;
    const pages = Number(spec.b); const hours = Number(spec.domain.max);
    const { yStep, yMax, xMax } = version.graph;
    assert.ok(Number(yStep) > 0, `${JSON.stringify(values)}: the y grid has a labelled step`);
    assert.equal(pages % Number(yStep), 0, `${JSON.stringify(values)}: ${pages} pages is on a labelled line (every ${yStep})`);
    assert.ok(pages < Number(yMax) && hours < Number(xMax), `${JSON.stringify(values)}: both ends are inside the window`);
    assert.ok(pages >= 0.75 * Number(yMax), `${JSON.stringify(values)}: the segment fills the window (${pages} of ${yMax})`);
  });
});

test('q07 draws the triangle with each student\'s own numbers, as the prompt states them', () => {
  for (const [, review] of REVIEWS) {
    const question = review.questions.find((entry) => entry.questionId === 'dol5-review-q07');
    assert.equal(question.type, 'multiAnswer', 'a typed-answer question, which draws figures');
    everyVersion(question).forEach(({ values, question: version }) => {
      const { figure } = version;
      assert.equal(figure?.type, 'triangle');
      assert.deepEqual(figure.vertices, ['J', 'K', 'L']);
      assert.equal(String(figure.sides.KL), String(values.c));
      assert.equal(figure.sides.JL, `${values.k}(x − ${values.d})`);
      assert.match(version.prompt, new RegExp(`KL = ${values.c} units and JL = ${values.k}\\(x − ${values.d}\\) units`));
      assert.match(figure.accessibleDescription, new RegExp(`KL is labeled ${values.c}, and side JL is labeled ${values.k}\\(x − ${values.d}\\)`));
    });
  }
});
