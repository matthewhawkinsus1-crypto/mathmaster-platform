/*
 * ALGEBRA I · DISTRICT DOL #5 TEST, REGULAR AND HONORS, IN STAAR MODE, AS A
 * TEACHER IMPORTS THEM.
 *
 * teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_Test.json and its Honors
 * file are written by scripts/content/build-algebra1-dol5-test.mjs. The
 * blueprint is the DOL #5 Review's: 13 questions, in the district order,
 *
 *   A.2A  A.2C  A.2I ×2  A.3C ×2  A.5A ×2  A.5C ×2  A.3A  A.3F  A.3G
 *
 * and test question N assesses what review question N practised, with a new
 * situation. What this holds:
 *   - each committed file is exactly what the builder writes;
 *   - both pass the teacher import's Pre-Flight with no error and no warning,
 *     and the Honors file is ready for an Honors class (its own depth: DOK 3,
 *     find the error, modeling, several representations);
 *   - the blueprint, place by place, on the review's TEKS, and no prompt copied
 *     from the review;
 *   - a test on the STAAR screen: `presentation: "staar"` resolves to the STAAR
 *     screen for its section, and the section is a DOL: one try, no hints, and
 *     feedback after the test is submitted; no question carries hints or a
 *     back-up step, every one has a worked solution and the usual mistake;
 *   - no multiple choice, personalized numbers, every question a family;
 *   - EVERY KEY, for a spread of generated versions of every question: the
 *     answer is worked out HERE from what that version shows the student,
 *     never read back from the key; the server's grader marks it right and
 *     marks plausible wrong answers wrong.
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
  BLUEPRINT_ORDER, DOL5_BLUEPRINT, HONORS_FILE, HONORS_HARDER, REGULAR_FILE, REVIEW_PARALLEL, SECTION_RULES, expectedFileText,
} from '../../scripts/content/build-algebra1-dol5-test.mjs';
import { REGULAR_QUESTIONS as REVIEW_QUESTIONS, DOL5_BLUEPRINT as REVIEW_DOL5_BLUEPRINT } from '../../scripts/content/build-algebra1-dol5-review.mjs';
import { resolveQuestionFamilyDefinition } from '../../functions/shared/questionFamilyInstance.mjs';
import { buildFamilyQuestion, buildParameterSpace, decodeParameterIndex, evaluateFamilyCandidate } from '../../functions/shared/questionFamilyEngine.mjs';
import { gradeServerResponse, gradeToolWork } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { gradeMultiAnswerResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
import * as followThrough from '../../functions/shared/followThrough.mjs';
import { resolveSectionPresentation } from '../../src/platform/staar/staarPresentation.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const load = (file) => {
  const text = read(file);
  return { file, text, raw: JSON.parse(text), ...compileTeacherImport(text) };
};
const REGULAR = load(REGULAR_FILE);
const HONORS = load(HONORS_FILE);
const TESTS = [['regular', REGULAR], ['Honors', HONORS]];

/* ------------------------------------------------- mathematics, done here */

const exact = create(all, { number: 'Fraction' });
const ascii = (text) => String(text).replace(/[−–]/g, '-').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/·/g, '*').replace(/\$/g, '');
const fraction = (value) => exact.fraction(value);
const fractionText = (value) => {
  const f = fraction(value);
  const sign = f.s < 0 && Number(f.n) !== 0 ? '-' : '';
  return Number(f.d) === 1 ? `${sign}${f.n}` : `${sign}${f.n}/${f.d}`;
};
const num = (value) => Number(exact.number(fraction(value)));
const isInt = (value) => Number.isInteger(num(value));
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

/** A linear equation in two letters, read by evaluating its sides: a·u + b·v + c = 0. */
const linearOf = (text, [u, v] = ['x', 'y']) => {
  const [left, right] = ascii(text).replace(/(\d)([a-z(])/g, '$1*$2').split('=');
  const gap = (uValue, vValue) => {
    const scope = { [u]: fraction(uValue), [v]: fraction(vValue) };
    return exact.subtract(fraction(exact.evaluate(left, scope)), fraction(exact.evaluate(right, scope)));
  };
  const c = gap(0, 0);
  return { a: num(exact.subtract(gap(1, 0), c)), b: num(exact.subtract(gap(0, 1), c)), c: num(c) };
};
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
const solveFor = (text, letter) => {
  const { a, c } = linearOf(text, [letter, '_unused']);
  assert.notEqual(a, 0, `${text} has a variable term`);
  return exact.divide(exact.unaryMinus(fraction(c)), fraction(a));
};
const lineThrough = ([x1, y1], [x2, y2]) => {
  const m = exact.divide(exact.subtract(fraction(y2), fraction(y1)), exact.subtract(fraction(x2), fraction(x1)));
  return { m, b: exact.subtract(fraction(y1), exact.multiply(m, fraction(x1))) };
};
const onLine = ({ m, b }, [x, y]) => num(exact.add(exact.multiply(m, fraction(x)), b)) === num(y);
const lineText = (lhs, { m, b }) => {
  const mm = num(m); const bb = num(b);
  const mPart = mm === 1 ? 'x' : mm === -1 ? '-x' : isInt(m) ? `${fractionText(m)}x` : `(${fractionText(m)})x`;
  return `${lhs} = ${mPart}${bb === 0 ? '' : ` ${bb < 0 ? '-' : '+'} ${fractionText(exact.abs(b))}`}`;
};
const match = (re, text, id) => {
  const found = re.exec(ascii(text));
  assert.ok(found, `${id}: ${text}`);
  return found.slice(1);
};
const inWindow = ({ xMin, xMax, yMin, yMax }, [x, y]) => x >= xMin && x <= xMax && y >= yMin && y <= yMax;
const setText = (list) => `{${list.join(', ')}}`;
const tableRows = (question) => question.table.rows;

/* ------------------------------------------------- versions and grading */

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
const expectRight = (id, values, result) => assert.equal(result.isCorrect, true, `${id} ${JSON.stringify(values)}: the key is marked wrong ${failing(result)}`);
const expectWrong = (id, values, result, what) => assert.equal(result.isCorrect, false, `${id} ${JSON.stringify(values)}: ${what} is marked right`);

/* --------------------------------- each key, from what the student sees */

const CHECKS = {};

// Regular 1 · A.2A · the raffle table's domain and range, as sets.
CHECKS['dol5-test-q01'] = (question, values, id) => {
  const rows = tableRows(question).map((row) => [Number(row.x), Number(row.y)]);
  const [price] = match(/raffle tickets for (\d+) each/, question.prompt, id).map(Number);
  rows.forEach(([x, y], i) => {
    assert.equal(y, price * x, `${id}: ${x} tickets cost ${price * x}`);
    if (i) assert.equal(x, rows[i - 1][0] + 1, `${id}: every number of tickets is in the table`);
  });
  const [from, to] = match(/buy from (\d+) to (\d+) tickets/, question.prompt, id).map(Number);
  assert.deepEqual([from, to], [rows[0][0], rows[rows.length - 1][0]], `${id}: the table is every purchase the words allow`);
  const key = { domain: setText(rows.map(([x]) => x)), range: setText(rows.map(([, y]) => y)) };
  expectRight(id, values, fieldsVerdict(question, key));
  expectWrong(id, values, fieldsVerdict(question, { ...key, domain: `${from} <= x <= ${to}` }), 'a continuous domain');
  expectWrong(id, values, fieldsVerdict(question, { domain: key.range, range: key.domain }), 'domain and range swapped');
  expectWrong(id, values, fieldsVerdict(question, { ...key, range: setText(rows.slice(1).map(([, y]) => y)) }), 'a range missing a value');
};

// Regular 2 · A.2C · g through the table's four points.
CHECKS['dol5-test-q02'] = (question, values, id) => {
  const rows = tableRows(question).map((row) => [Number(row.x), Number(row.gx)]);
  const line = lineThrough(rows[0], rows[3]);
  rows.forEach((row) => assert.ok(onLine(line, row), `${id}: (${row}) is on one line`));
  assert.ok(isInt(line.m) && isInt(line.b), `${id}: whole-number slope and intercept`);
  expectRight(id, values, fieldsVerdict(question, { function: lineText('g(x)', line) }));
  expectRight(id, values, fieldsVerdict(question, { function: lineText('y', line) }));
  const unitRate = { m: exact.subtract(fraction(rows[2][1]), fraction(rows[1][1])), b: line.b };
  expectWrong(id, values, fieldsVerdict(question, { function: lineText('g(x)', unitRate) }), 'the change in g(x) not divided by the change in x');
  expectWrong(id, values, fieldsVerdict(question, { function: lineText('g(x)', { m: line.m, b: fraction(rows[0][1]) }) }), 'the first row as the intercept');
};

// Regular 3 and Honors 3 · A.2I · each table's line.
const twoTables = (question, values, id) => {
  const rows = tableRows(question);
  const lines = [['x1', 'y1'], ['x2', 'y2']].map(([xk, yk]) => {
    const points = rows.map((row) => [Number(row[xk]), Number(row[yk])]);
    const line = lineThrough(points[0], points[points.length - 1]);
    points.forEach((point) => assert.ok(onLine(line, point), `${id}: (${point}) is on its line`));
    assert.ok(isInt(line.m) && isInt(line.b) && num(line.m) !== 0, `${id}: whole-number slope and intercept`);
    return { line, firstY: points[0][1] };
  });
  assert.notEqual(num(lines[0].line.b), num(lines[1].line.b), `${id}: two different intercepts`);
  const key = { line1: lineText('y', lines[0].line), line2: lineText('y', lines[1].line) };
  expectRight(id, values, fieldsVerdict(question, key));
  expectWrong(id, values, fieldsVerdict(question, { line1: key.line2, line2: key.line1 }), 'the lines swapped');
  expectWrong(id, values, fieldsVerdict(question, { ...key, line1: lineText('y', { m: lines[0].line.m, b: fraction(lines[0].firstY) }) }), 'Line 1’s first row as its intercept');
};
CHECKS['dol5-test-q03'] = twoTables;
CHECKS['dol5-test-honors-q03'] = (question, values, id) => {
  tableRows(question).forEach((row) => assert.ok(row.x1 !== '0' && row.x2 !== '0', `${id}: no x = 0 row in either table`));
  twoTables(question, values, id);
};

// Regular 4 · A.2I · the two families' purchases.
CHECKS['dol5-test-q04'] = (question, values, id) => {
  const [t1, n1, t2, n2] = match(/paid (\d+) for (\d+) large popcorns and 3 drinks\. The Lee family paid (\d+) for 2 large popcorns and (\d+) drinks/, question.prompt, id).map(Number);
  const key = { garcia: `${n1}x + 3y = ${t1}`, lee: `2x + ${n2}y = ${t2}` };
  const prices = meet(linearOf(key.garcia), linearOf(key.lee));
  assert.ok(prices.type === 'one' && isInt(prices.x) && isInt(prices.y) && num(prices.x) > 0 && num(prices.y) > 0, `${id}: whole-dollar prices`);
  expectRight(id, values, fieldsVerdict(question, key));
  expectRight(id, values, fieldsVerdict(question, { ...key, garcia: `3y + ${n1}x = ${t1}` }));
  expectWrong(id, values, fieldsVerdict(question, { ...key, garcia: `${n1}y + 3x = ${t1}` }), 'the counts on the wrong letters');
  expectWrong(id, values, fieldsVerdict(question, { garcia: key.lee, lee: key.garcia }), 'the families swapped');
};

// Regular 5 · A.3C · the line with a positive fraction slope, from the student's two points.
CHECKS['dol5-test-q05'] = (question, values, id) => {
  const [P, Q, sign, bText] = match(/y = \((\d+)\/(\d+)\)x ([+-]) (\d+)/, question.prompt, id);
  const [p, q] = [Number(P), Number(Q)];
  const b = (sign === '-' ? -1 : 1) * Number(bText);
  assert.equal(gcd(p, q), 1, `${id}: the slope is in simplest form`);
  assert.notEqual(q, 1, `${id}: the slope is a fraction`);
  const points = [[0, b], [q, b + p]];
  points.forEach((point) => assert.ok(inWindow(question.graphBounds, point), `${id}: (${point}) is on the grid`));
  const grade = (work) => toolVerdict('graphing2', question, { points: work });
  expectRight(id, values, grade(points));
  expectRight(id, values, grade([[-q, b - p], [0, b]]));
  expectWrong(id, values, grade([[0, b], [p, b + q]]), 'rise and run swapped');
  expectWrong(id, values, grade([[0, b], [q, b - p]]), 'a negative slope');
};

// Regular 6 · A.3C · both intercepts, read where the drawn line meets the axes.
CHECKS['dol5-test-q06'] = (question, values, id) => {
  const [drawn] = question.graph.functions;
  const m = fraction(drawn.m); const c = fraction(drawn.b);
  const zero = exact.divide(exact.unaryMinus(c), m);
  assert.ok(isInt(c) && isInt(zero), `${id}: both intercepts are on grid lines`);
  assert.ok(inWindow(question.graph, [num(zero), 0]) && inWindow(question.graph, [0, num(c)]), `${id}: both intercepts are in the window`);
  const key = { xIntercept: fractionText(zero), yIntercept: fractionText(c) };
  expectRight(id, values, fieldsVerdict(question, key));
  expectRight(id, values, fieldsVerdict(question, { xIntercept: `(${key.xIntercept}, 0)`, yIntercept: `(0, ${key.yIntercept})` }));
  expectWrong(id, values, fieldsVerdict(question, { xIntercept: key.yIntercept, yIntercept: key.xIntercept }), 'the intercepts swapped');
  expectWrong(id, values, fieldsVerdict(question, { ...key, xIntercept: fractionText(exact.unaryMinus(zero)) }), 'the x-intercept’s sign dropped');
};

// Regular 7 · A.5A · the rectangle's perimeter equation, solved; then its length and width.
CHECKS['dol5-test-q07'] = (question, values, id) => {
  const [k, d, c, P] = match(/AB = (\d+)\(x - (\d+)\) units and width BC = x \+ (\d+) units\. The perimeter of the rectangle is (\d+) units/, question.prompt, id).map(Number);
  const x = solveFor(`2*(${k}*(x - ${d}) + x + ${c}) = ${P}`, 'x');
  assert.ok(isInt(x) && num(x) > d, `${id}: a whole-number x that makes every side positive`);
  const ab = k * (num(x) - d); const bc = num(x) + c;
  assert.ok(ab > bc, `${id}: the length is the longer side`);
  assert.deepEqual(question.figure.sides, { AB: `${k}(x − ${d})`, BC: `x + ${c}` }, `${id}: the drawing shows the prompt's sides`);
  expectRight(id, values, fieldsVerdict(question, { ab, bc }));
  expectWrong(id, values, fieldsVerdict(question, { ab: num(x), bc: num(x) }), 'x as both sides');
  // The perimeter taken as length + width once.
  const once = solveFor(`${k}*(x - ${d}) + x + ${c} = ${P}`, 'x');
  expectWrong(id, values, fieldsVerdict(question, { ab: num(exact.multiply(k, exact.subtract(once, d))), bc: num(exact.add(once, c)) }), 'each side counted once');
};

// Regular 8 · A.5A · a(n − b) = c(n + d), solved.
CHECKS['dol5-test-q08'] = (question, values, id) => {
  const [equation] = match(/equation (.+) true\?/, question.prompt, id);
  const n = solveFor(equation, 'n');
  assert.ok(isInt(n), `${id}: a whole-number solution`);
  expectRight(id, values, fieldsVerdict(question, { n: fractionText(n) }));
  expectWrong(id, values, fieldsVerdict(question, { n: fractionText(exact.unaryMinus(n)) }), 'the sign dropped');
  const [a, b, c, d] = match(/(\d+)\(n - (\d+)\) = (\d+)\(n \+ (\d+)\)/, question.prompt, id).map(Number);
  const firstTermOnly = solveFor(`${a}*n - ${b} = ${c}*n + ${d}`, 'n');
  if (num(firstTermOnly) !== num(n)) expectWrong(id, values, fieldsVerdict(question, { n: fractionText(firstTermOnly) }), 'only the first terms distributed');
};

// Regular 9 · A.5C · the car wash, as a system.
CHECKS['dol5-test-q09'] = (question, values, id) => {
  const [c, a, n, t] = match(/regular wash cost (\d+) and a deluxe wash cost (\d+)\. The team washed (\d+) cars and collected (\d+)/, question.prompt, id).map(Number);
  const washes = meet(linearOf(`x + y = ${n}`), linearOf(`${c}x + ${a}y = ${t}`));
  assert.ok(washes.type === 'one' && isInt(washes.x) && isInt(washes.y) && num(washes.x) > 0 && num(washes.y) > 0, `${id}: whole numbers of washes`);
  expectRight(id, values, fieldsVerdict(question, { deluxe: fractionText(washes.y) }));
  expectWrong(id, values, fieldsVerdict(question, { deluxe: fractionText(washes.x) }), 'the regular washes');
  expectWrong(id, values, fieldsVerdict(question, { deluxe: fractionText(exact.add(washes.y, 1)) }), 'one off');
};

// Regular 10 · A.5C · px − qy = 0 and y = x + k: the value of x, a fraction.
CHECKS['dol5-test-q10'] = (question, values, id) => {
  const [p, q, k] = match(/(\d+)x - (\d+)y = 0 and y = x \+ (\d+)\./, question.prompt, id).map(Number);
  const solution = meet(linearOf(`${p}x - ${q}y = 0`), linearOf(`y = x + ${k}`));
  assert.equal(solution.type, 'one');
  assert.ok(!isInt(solution.x), `${id}: x is a fraction, as on STAAR`);
  expectRight(id, values, fieldsVerdict(question, { x: fractionText(solution.x) }));
  expectWrong(id, values, fieldsVerdict(question, { x: fractionText(solution.y) }), 'the value of y');
  expectWrong(id, values, fieldsVerdict(question, { x: fractionText(exact.unaryMinus(solution.x)) }), 'the sign dropped');
  expectWrong(id, values, fieldsVerdict(question, { x: fractionText(exact.divide(k, p - q)) }), '−q(x + k) distributed as −qx + k');
};

// Regular 11 · A.3A · the slope of Ax − By = C.
CHECKS['dol5-test-q11'] = (question, values, id) => {
  const [equation] = match(/line (.+)\? Write/, question.prompt, id);
  const { a, b } = linearOf(equation);
  const slope = exact.divide(fraction(-a), fraction(b));
  assert.ok(!isInt(slope) && num(slope) > 0, `${id}: a positive fraction slope`);
  expectRight(id, values, fieldsVerdict(question, { slope: fractionText(slope) }));
  expectWrong(id, values, fieldsVerdict(question, { slope: fractionText(exact.unaryMinus(slope)) }), 'the sign of −A/B misread');
  expectWrong(id, values, fieldsVerdict(question, { slope: fractionText(exact.divide(1, slope)) }), 'the reciprocal');
};

// Regular 12 and Honors 12 · A.3F · the system graphed from the student's own points.
const gridPoints = (line, graph) => {
  const m = -line.a / line.b; const k = -line.c / line.b;
  const points = [];
  for (let x = graph.xMin; x <= graph.xMax && points.length < 2; x += 1) {
    const y = m * x + k;
    if (y >= graph.yMin && y <= graph.yMax && Number.isInteger(y)) points.push({ x, y });
  }
  return { points };
};
const graphedSystem = (question, values, id) => {
  assert.equal(question.interaction, 'construct', `${id}: the student draws both lines`);
  question.equationLabels.forEach((label) => assert.ok(question.prompt.includes(label), `${id}: the prompt shows ${label}`));
  const lines = question.equationLabels.map((label) => linearOf(label));
  const solution = meet(...lines);
  assert.equal(solution.type, 'one', `${id}: ${question.equationLabels.join(' and ')}`);
  const construction = lines.map((line) => gridPoints(line, question.graph));
  construction.forEach(({ points }) => assert.equal(points.length, 2, `${id}: each line has two grid points in the window`));
  assert.ok(isInt(solution.x) && isInt(solution.y), `${id}: the crossing is a grid point`);
  assert.ok(inWindow(question.graph, [num(solution.x), num(solution.y)]), `${id}: the crossing is in the window`);
  const work = { construction, classification: 'one', x: fractionText(solution.x), y: fractionText(solution.y) };
  const grade = (overrides) => toolVerdict('systemsWorkspace', question, { ...work, ...overrides });
  expectRight(id, values, grade({}));
  expectWrong(id, values, grade({ x: work.y, y: work.x }), 'the coordinates swapped');
  expectWrong(id, values, grade({ classification: 'none', x: '', y: '' }), '"no solution"');
  expectWrong(id, values, grade({ x: '0', y: String(-lines[0].c / lines[0].b) }), 'a y-intercept as the solution');
  const off = [{ points: [construction[0].points[0], { x: construction[0].points[1].x, y: construction[0].points[1].y + 1 }] }, construction[1]];
  expectWrong(id, values, grade({ construction: off }), 'a line that misses a point');
};
CHECKS['dol5-test-q12'] = graphedSystem;
CHECKS['dol5-test-honors-q12'] = (question, values, id) => {
  const [, standard] = question.equationLabels;
  assert.match(standard, /^\d+x \+ \d+y = -?\d+$/, `${id}: the second line is in standard form`);
  graphedSystem(question, values, id);
};

// Regular 13 · A.3G · where the two gyms' lines cross, estimated within the tolerance.
CHECKS['dol5-test-q13'] = (question, values, id) => {
  const [gymA, gymB] = question.graph.functions;
  assert.deepEqual([gymA.label, gymB.label], ['Gym A', 'Gym B']);
  assert.ok(Number(gymA.b) > Number(gymB.b) && Number(gymB.m) > Number(gymA.m), `${id}: the story matches the lines`);
  const solution = meet(...[gymA, gymB].map((line) => ({ a: Number(line.m), b: -1, c: Number(line.b) })));
  const [x, y] = [num(solution.x), num(solution.y)];
  const { xMin, xMax, yMin, yMax } = question.graph;
  assert.ok(x > xMin + 1 && x < xMax - 1 && y > yMin && y < yMax - 20, `${id}: the crossing is well inside the window`);
  assert.ok(Number.isInteger(x * 2), `${id}: the crossing is on a whole or half month`);
  expectRight(id, values, fieldsVerdict(question, { months: x, dollars: y }));
  expectRight(id, values, fieldsVerdict(question, { months: x + 0.4, dollars: y - 8 }));
  expectWrong(id, values, fieldsVerdict(question, { months: y, dollars: x }), 'the coordinates swapped');
  expectWrong(id, values, fieldsVerdict(question, { months: 0, dollars: Number(gymA.b) }), 'a joining fee');
  expectWrong(id, values, fieldsVerdict(question, { months: x + 1.5, dollars: y }), 'an estimate far off');
};

// Honors 1 · A.2A · the muffin boxes, from words: two sets.
CHECKS['dol5-test-honors-q01'] = (question, values, id) => {
  const [size, lo, hi] = match(/boxes of (\d+)\. A school orders at least (\d+) boxes and at most (\d+) boxes/, question.prompt, id).map(Number);
  const boxes = Array.from({ length: hi - lo + 1 }, (unused, i) => lo + i);
  const key = { domain: setText(boxes), range: setText(boxes.map((box) => size * box)) };
  expectRight(id, values, fieldsVerdict(question, key));
  expectWrong(id, values, fieldsVerdict(question, { ...key, domain: `${lo} <= x <= ${hi}` }), 'a continuous domain');
  expectWrong(id, values, fieldsVerdict(question, { domain: key.range, range: key.domain }), 'domain and range swapped');
  expectWrong(id, values, fieldsVerdict(question, { ...key, range: setText(boxes.map((box) => size + box)) }), 'muffins added instead of multiplied');
};

// Honors 2 · A.2C · the graphed line with a fraction slope.
CHECKS['dol5-test-honors-q02'] = (question, values, id) => {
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

// Honors 4 · A.2I · a price compared with a price, and a purchase.
CHECKS['dol5-test-honors-q04'] = (question, values, id) => {
  const [e, r, t, n] = match(/a calculator costs (\d+) more than (\d+) times the price of a notebook\. Mia paid (\d+) for (\d+) notebooks and 1 calculator/, question.prompt, id).map(Number);
  const key = { price: `y = ${r}x + ${e}`, mia: `${n}x + y = ${t}` };
  const prices = meet(linearOf(key.price), linearOf(key.mia));
  assert.ok(prices.type === 'one' && isInt(prices.x) && num(prices.x) > 0, `${id}: a whole-dollar notebook`);
  expectRight(id, values, fieldsVerdict(question, key));
  expectRight(id, values, fieldsVerdict(question, { ...key, price: `y - ${r}x = ${e}` }));
  expectWrong(id, values, fieldsVerdict(question, { ...key, price: `y = ${r}(x + ${e})` }), '"e more than" added before multiplying');
  expectWrong(id, values, fieldsVerdict(question, { ...key, price: `x = ${r}y + ${e}` }), 'the letters switched');
};

// Honors 5 · A.3C · the standard-form line, through the student's intercepts.
CHECKS['dol5-test-honors-q05'] = (question, values, id) => {
  const [equation] = match(/Graph the line (.+)\. Plot/, question.prompt, id);
  const { a, b, c } = linearOf(equation);
  assert.ok(a > 1 && Math.abs(b) > 1 && gcd(a, gcd(Math.abs(b), Math.abs(c))) === 1, `${id}: standard form, A > 1, |B| > 1, no common factor`);
  const xi = exact.divide(fraction(-c), fraction(a));
  const yi = exact.divide(fraction(-c), fraction(b));
  assert.ok(isInt(xi) && isInt(yi), `${id}: whole-number intercepts`);
  const points = [[num(xi), 0], [0, num(yi)]];
  points.forEach((point) => assert.ok(inWindow(question.graphBounds, point), `${id}: (${point}) is on the grid`));
  const grade = (work) => toolVerdict('graphing2', question, { points: work });
  expectRight(id, values, grade(points));
  expectWrong(id, values, grade([[num(yi), 0], [0, num(xi)]]), 'the intercepts swapped');
  expectWrong(id, values, grade([[0, num(yi)], [1, num(yi) + a]]), 'A read as the slope');
};

// Honors 6 · A.3C · what the drained tank's intercepts mean.
CHECKS['dol5-test-honors-q06'] = (question, values, id) => {
  const [drawn] = question.graph.functions;
  const m = fraction(drawn.m); const w = fraction(drawn.b);
  const empty = exact.divide(exact.unaryMinus(w), m);
  assert.ok(num(m) < 0, `${id}: the water goes down`);
  assert.ok(isInt(empty) && isInt(w), `${id}: both intercepts are whole numbers`);
  const { xMax, yMax, yStep } = question.graph;
  assert.ok(num(empty) < xMax && num(w) < yMax, `${id}: both intercepts are in the window`);
  assert.equal(num(w) % Number(yStep), 0, `${id}: the starting amount is on a labelled grid line`);
  const key = { start: num(w), empty: num(empty) };
  expectRight(id, values, fieldsVerdict(question, key));
  expectWrong(id, values, fieldsVerdict(question, { start: key.empty, empty: key.start }), 'the meanings swapped');
  expectWrong(id, values, fieldsVerdict(question, { ...key, start: num(exact.unaryMinus(m)) }), 'the rate as the starting amount');
};

// Honors 7 · A.5A · the triangle's perimeter equation, solved; then the longest side.
CHECKS['dol5-test-honors-q07'] = (question, values, id) => {
  const [a, d, c, P] = match(/PQ = (\d+)\(x - (\d+)\) units, QR = x \+ (\d+) units and PR = 2x units\. The perimeter of the triangle is (\d+) units/, question.prompt, id).map(Number);
  const x = solveFor(`${a}*(x - ${d}) + x + ${c} + 2*x = ${P}`, 'x');
  assert.ok(isInt(x), `${id}: a whole-number x`);
  const sides = [a * (num(x) - d), num(x) + c, 2 * num(x)];
  const longest = Math.max(...sides);
  sides.forEach((side) => assert.ok(side > 0 && side < P - side, `${id}: a real triangle`));
  assert.equal(sides.filter((side) => side === longest).length, 1, `${id}: one longest side`);
  expectRight(id, values, fieldsVerdict(question, { x: num(x), longest }));
  expectWrong(id, values, fieldsVerdict(question, { x: num(x), longest: num(x) }), 'x as the longest side');
  expectWrong(id, values, fieldsVerdict(question, { x: num(x), longest: sides[1] }), 'QR, the side with the biggest number in its label');
};

// Honors 8 · A.5A · the first wrong step in Ana's work, and the right answer.
CHECKS['dol5-test-honors-q08'] = (question, values, id) => {
  const [equation] = match(/solved the equation (.+)\. The table/, question.prompt, id);
  const x = solveFor(equation, 'x');
  assert.ok(isInt(x), `${id}: a whole-number solution`);
  const steps = tableRows(question).map((row) => ascii(row.work));
  assert.equal(steps.length, 4);
  // The first step whose equation no longer has the original solution is the mistake.
  const solutions = steps.map((step) => solveFor(step, 'x'));
  const first = solutions.findIndex((value) => num(value) !== num(x)) + 1;
  assert.ok(first > 1, `${id}: Ana's first step is right`);
  // Every step after the mistake follows from it, and each step changes the line.
  solutions.slice(first).forEach((value, i) => assert.equal(num(value), num(solutions[first - 1]), `${id}: Step ${first + i + 1} follows from Step ${first}`));
  steps.slice(1).forEach((step, i) => assert.notEqual(step, steps[i], `${id}: Step ${i + 2} changes the line`));
  expectRight(id, values, fieldsVerdict(question, { step: first, x: fractionText(x) }));
  expectWrong(id, values, fieldsVerdict(question, { step: 4, x: fractionText(x) }), 'the last step, where the answer shows');
  expectWrong(id, values, fieldsVerdict(question, { step: first, x: fractionText(solutions[3]) }), 'Ana’s answer');
};

// Honors 9 · A.5C · "k more student tickets than adult tickets", and the money.
CHECKS['dol5-test-honors-q09'] = (question, values, id) => {
  const [s, a, k, t] = match(/student tickets for (\d+) each and adult tickets for (\d+) each\. It sold (\d+) more student tickets than adult tickets and collected (\d+)/, question.prompt, id).map(Number);
  const sold = meet(linearOf(`x - y = ${k}`), linearOf(`${s}x + ${a}y = ${t}`));
  assert.ok(sold.type === 'one' && isInt(sold.x) && isInt(sold.y) && num(sold.y) > 0, `${id}: whole numbers of tickets`);
  expectRight(id, values, fieldsVerdict(question, { adult: fractionText(sold.y) }));
  expectWrong(id, values, fieldsVerdict(question, { adult: fractionText(sold.x) }), 'the student tickets');
  const total = meet(linearOf(`x + y = ${k}`), linearOf(`${s}x + ${a}y = ${t}`));
  if (total.type === 'one') expectWrong(id, values, fieldsVerdict(question, { adult: fractionText(total.y) }), 'k read as the total');
};

// Honors 10 · A.5C · px + qy = r and y = x − k: both values, fractions.
CHECKS['dol5-test-honors-q10'] = (question, values, id) => {
  const [p, q, r, k] = match(/(\d+)x \+ (\d+)y = (\d+) and y = x - (\d+)\./, question.prompt, id).map(Number);
  const solution = meet(linearOf(`${p}x + ${q}y = ${r}`), linearOf(`y = x - ${k}`));
  assert.equal(solution.type, 'one');
  assert.ok(!isInt(solution.x) && !isInt(solution.y), `${id}: both values are fractions`);
  const key = { x: fractionText(solution.x), y: fractionText(solution.y) };
  expectRight(id, values, fieldsVerdict(question, key));
  expectWrong(id, values, fieldsVerdict(question, { x: key.y, y: key.x }), 'x and y swapped');
  const slip = exact.divide(r + k, p + q);
  if (num(slip) !== num(solution.x)) {
    expectWrong(id, values, fieldsVerdict(question, { x: fractionText(slip), y: fractionText(exact.subtract(slip, k)) }), 'q(x − k) distributed as qx − k');
  }
};

// Honors 11 · A.3A · the k that gives kx + By = C its slope.
CHECKS['dol5-test-honors-q11'] = (question, values, id) => {
  const [B, , slopeText] = match(/The line kx \+ (\d+)y = (\d+) has a slope of (-?\d+\/\d+)\./, question.prompt, id);
  const slope = fraction(slopeText);
  const k = exact.multiply(exact.unaryMinus(slope), Number(B));
  assert.ok(isInt(k) && num(k) !== 0, `${id}: a whole-number k`);
  expectRight(id, values, fieldsVerdict(question, { k: fractionText(k) }));
  expectWrong(id, values, fieldsVerdict(question, { k: fractionText(exact.unaryMinus(k)) }), 'the minus sign forgotten');
  expectWrong(id, values, fieldsVerdict(question, { k: fractionText(slope) }), 'the slope itself');
};

// Honors 13 · A.3G · when Company A is cheaper: after the crossing.
CHECKS['dol5-test-honors-q13'] = (question, values, id) => {
  const [companyA, companyB] = question.graph.functions;
  assert.deepEqual([companyA.label, companyB.label], ['Company A', 'Company B']);
  assert.ok(Number(companyA.b) > Number(companyB.b) && Number(companyB.m) > Number(companyA.m), `${id}: the story matches the lines`);
  const solution = meet(...[companyA, companyB].map((line) => ({ a: Number(line.m), b: -1, c: Number(line.b) })));
  const h = num(solution.x);
  assert.ok(Number.isInteger(h) && Number.isInteger(num(solution.y)), `${id}: the lines cross at a grid point, so the graph shows it exactly`);
  const { xMax, yMax, yStep } = question.graph;
  assert.ok(h >= 1 && h <= xMax - 2 && num(solution.y) < yMax, `${id}: the crossing is inside the window, with miles after it`);
  assert.equal(num(solution.y) % Number(yStep), 0, `${id}: the crossing is on a labelled grid line`);
  assert.ok(Number(companyA.m) * (h + 1) + Number(companyA.b) < Number(companyB.m) * (h + 1) + Number(companyB.b), `${id}: A is cheaper after the crossing`);
  expectRight(id, values, fieldsVerdict(question, { miles: `x > ${h}` }));
  expectRight(id, values, fieldsVerdict(question, { miles: `${h} < x` }));
  expectWrong(id, values, fieldsVerdict(question, { miles: `x < ${h}` }), 'the rides where B is cheaper');
  expectWrong(id, values, fieldsVerdict(question, { miles: `x >= ${h}` }), 'the distance where they are equal included');
};

/* -------------------------------------------------------------- the files */

test('each committed file is exactly what the builder writes', () => {
  for (const file of [REGULAR_FILE, HONORS_FILE]) {
    assert.equal(read(file), expectedFileText(file), `${file}: run node scripts/content/build-algebra1-dol5-test.mjs`);
  }
});

test('both files pass the teacher import\'s Pre-Flight with no error and no warning', () => {
  for (const [name, dol] of TESTS) {
    assert.deepEqual(dol.model.errors, [], name);
    assert.deepEqual(dol.model.warnings || [], [], name);
    assert.equal(dol.model.isValid, true, name);
    assert.deepEqual(dol.semantic.errors, [], name);
    assert.deepEqual(dol.semantic.warnings || [], [], name);
    assert.equal(dol.questions.length, dol.raw.sections[0].questions.length, `${name}: every question survives the import`);
  }
});

test('the Honors test is ready for an Honors class on its own: Pre-Flight replaces nothing', () => {
  const verdict = reviewImportForHonors(HONORS.model);
  assert.equal(verdict.ready, true, JSON.stringify(verdict.blockers));
  assert.equal(HONORS.questions.length, 13);
  // Three DOK 3 places: find the error (8), backward from a slope (11), interpret the crossing (13).
  assert.deepEqual(HONORS.raw.sections[0].questions.filter((question) => question.dok >= 3).map((question) => question.questionId),
    ['dol5-test-honors-q08', 'dol5-test-honors-q11', 'dol5-test-honors-q13']);
  assert.deepEqual(Object.keys(HONORS_HARDER), HONORS.raw.sections[0].questions.map((question) => question.questionId), 'every Honors place says how it is harder');
});

test('the DOL #5 blueprint, place by place, on the same TEKS as the review’s questions 1–13', () => {
  assert.deepEqual(DOL5_BLUEPRINT, REVIEW_DOL5_BLUEPRINT, 'the test and the review share one blueprint');
  const counts = BLUEPRINT_ORDER.reduce((tally, code) => ({ ...tally, [code]: (tally[code] || 0) + 1 }), {});
  assert.deepEqual(counts, { ...DOL5_BLUEPRINT });
  for (const [name, dol] of TESTS) {
    const questions = dol.raw.sections[0].questions;
    assert.deepEqual(questions.map((question) => question.standard), BLUEPRINT_ORDER, name);
    questions.forEach((question, index) => {
      const review = REVIEW_QUESTIONS.find((entry) => entry.questionId === REVIEW_PARALLEL[question.questionId]);
      assert.ok(review, `${question.questionId} names its review question`);
      assert.equal(review.questionId, REVIEW_QUESTIONS[index].questionId, `${question.questionId} parallels review question ${index + 1}`);
      assert.equal(question.standard, review.standard, `${question.questionId}: the review’s TEKS`);
      assert.equal(question.alignments[0].code, question.standard);
    });
  }
});

test('nothing is copied from the review: every prompt is a new question', () => {
  const reviewPrompts = new Set(REVIEW_QUESTIONS.map((question) => question.prompt));
  for (const [name, dol] of TESTS) {
    dol.raw.sections[0].questions.forEach((question) => {
      assert.ok(!reviewPrompts.has(question.prompt), `${name} ${question.questionId}: the prompt is the review’s`);
    });
  }
  // Regular and Honors are different questions at every place.
  REGULAR.raw.sections[0].questions.forEach((question, index) => {
    assert.notEqual(question.prompt, HONORS.raw.sections[0].questions[index].prompt, `place ${index + 1}`);
  });
});

test('a test on the STAAR screen: one DOL section, one try, no hints, feedback after the test is submitted', () => {
  for (const [name, dol] of TESTS) {
    assert.equal(dol.raw.presentation, 'staar', `${name}: STAAR mode for the whole file`);
    assert.equal(dol.raw.sections.length, 1, name);
    const [section] = dol.raw.sections;
    // Written out, not read from the builder's SECTION_RULES: a change there must fail here.
    const rules = { role: 'dol', presentation: 'staar', feedbackMode: 'afterAssignmentSubmit', hintsAllowed: false, attemptsAllowed: 1 };
    assert.deepEqual(SECTION_RULES, rules, 'the builder’s section rules');
    Object.entries(rules).forEach(([key, value]) => assert.equal(section[key], value, `${name}: section ${key}`));
    // As the student's workspace decides it, from the stored assignment.
    assert.equal(resolveSectionPresentation(dol.model.assignmentV5, { sectionId: section.id }), 'staar', `${name}: the section is shown on the STAAR screen`);
    assert.equal(resolveSectionPresentation(dol.model.assignmentV5, { role: 'dol' }), 'staar', `${name}: found by its role too`);
    assert.equal(dol.raw.assignment.gradingPurpose, 'test', name);
    assert.equal(dol.raw.variantPolicy.mode, 'personalized', name);
    assert.equal(dol.raw.variantPolicy.sectionModes.dol, 'personalized', name);
    // The calculator is the platform's DOL default: no question widens it.
    assert.equal(dol.raw.toolPolicy, undefined, name);
    dol.raw.sections[0].questions.forEach((question) => assert.equal(question.calculatorPolicy, undefined, `${question.questionId}: no calculator of its own`));
  }
});

test('every question: its own numbers, no hints or back-up step, a worked solution and the usual mistake, equal weight', () => {
  for (const [name, dol] of TESTS) {
    dol.raw.sections[0].questions.forEach((question) => {
      const id = `${name} ${question.questionId}`;
      assert.deepEqual(question.questionFamily, { scope: 'assignment' }, id);
      assert.ok(question.generator?.parameters && Object.keys(question.generator.parameters).length, `${id}: a generator`);
      assert.equal(question.hints, undefined, `${id}: no hints on a test`);
      assert.equal(question.scaffold, undefined, `${id}: no back-up step on a test`);
      assert.equal(question.example, undefined, `${id}: no example on a test`);
      assert.equal(question.questionWeight, 1, id);
      const review = question.solutionReview;
      assert.ok(review?.headline && review.answerSummary, `${id}: a headline and an answer`);
      assert.ok(Array.isArray(review.reasoning) && review.reasoning.length >= 2, `${id}: worked steps`);
      assert.ok(review.commonError, `${id}: the usual mistake`);
    });
  }
});

test('no multiple choice, and the answers come in several formats', () => {
  for (const [name, dol] of TESTS) {
    const types = new Set(dol.questions.map((question) => question.type));
    assert.ok(![...types].some((type) => /choice|mcq/i.test(type)), `${name}: ${[...types]}`);
    dol.raw.sections[0].questions.forEach((question) => {
      assert.equal(question.choices, undefined, `${question.questionId}: no choices`);
      assert.equal(question.options, undefined, `${question.questionId}: no options`);
    });
    const tools = new Set(dol.questions.map((question) => question.type));
    assert.ok(tools.size >= 3, `${name}: typed answers, a graphed line and a graphed system (${[...tools]})`);
  }
});

for (const [name, dol] of TESTS) {
  test(`${name}: every key, worked out from what each version shows, is marked right; plausible mistakes are marked wrong`, () => {
    dol.questions.forEach((question) => {
      const check = CHECKS[question.questionId];
      assert.ok(check, `${question.questionId} has a key check`);
      versionsOf(question).forEach(({ values, question: version }) => check(version, values, question.questionId));
    });
  });
}

// What a student reads, in every version: the slips the review's audit found.
const READS_WRONG = [
  ['a coefficient of 1 ("1y", "1x + 5y")', /(?<![\d./,])1(?=[a-z]\b)/],
  ['"+ -" ("2k + -10")', /\+\s*[-−]\s*\d/],
  ['a zero term ("y = -x + 0", "5x + 0")', /[a-z)]\s*[+−-]\s*0(?![.\d/])/],
  ['a negative denominator ("−2/-7", "2/-1")', /\/\s*[-−]\d/],
  ['a fraction coefficient without parentheses ("-1/2x")', /\d\/\d+[a-z]\b/],
  ['dollars with one decimal place ("$17.5")', /\$\d+\.\d(?!\d)/],
  ['a multiplier of 1 ("1(-2)")', /(?<![\d./])[-−]?1\((?=[-−\d])/],
  ['a double space ("2x  and")', / {2}/],
  ['a placeholder left in', /\{\{|\}\}(?!\})/],
];
const readable = (version) => JSON.stringify([version.prompt, version.table, version.equationLabels, version.solutionReview, version.answerFields?.map((field) => [field.label, field.answer]), version.figure]);

for (const [name, dol] of TESTS) {
  test(`${name}: no version of any question reads "1y", "+ -", "+ 0", "−2/-7", "-1/2x", "$17.5", "1(-2)", a double space or a raw placeholder`, () => {
    dol.questions.forEach((question) => {
      versionsOf(question, 1500).forEach(({ values, question: version }) => {
        const text = readable(version);
        READS_WRONG.forEach(([what, pattern]) => assert.doesNotMatch(text, pattern, `${question.questionId} ${JSON.stringify(values)}: ${what}`));
      });
    });
  });
}

test('every question gives a class of 32 their own version', () => {
  for (const [name, dol] of TESTS) {
    dol.questions.forEach((question) => {
      assert.ok(versionsOf(question, 40).length >= 32, `${name} ${question.questionId}: at least 32 versions`);
    });
  }
});
