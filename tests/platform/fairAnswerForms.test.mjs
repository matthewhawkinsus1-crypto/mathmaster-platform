// FAIR FORMS THE AUDITS FOUND REFUSED, DECIDED ONE BY ONE (audits of #702,
// #714 and #706, 2026-12-05).
//
//   1. `0.5x` for x/2, and `1/2x` against `(1/2)x`. A box that compares value
//      (an expression or equation box) takes the exact decimal, and reads
//      `1/2x` as (1/2)x like `(1/2)x`; this was already so and is pinned here.
//      A box that asks for SIMPLEST FORM (gradingMode simplestRadicalForm, the
//      "Simplify" boxes) keeps its rule: a decimal only as a lone number.
//      Decided: not loosened.
//   2. A unit typed in a box whose label already shows it (`15 feet` in
//      "(feet)", `60 mph` in "in miles per hour", `960 bacteria` in "Bacteria
//      after 5 hours"). Loosened: functions/shared/fieldUnits.mjs.
//   3. A mixed number `1 1/4` where a number is expected. Fields already read
//      it as 5/4 (GR13); the tools' number reader did not, so a Sequence
//      Explorer term of 1 1/4 was refused. Loosened, in
//      toolMath.parseNumericAnswer. A question that asks for an IMPROPER
//      FRACTION now refuses a mixed number (improperFractionPolicy.mjs).
//   4. `1/11^2` for "11^(−2) as a fraction". Decided: left refused (see the
//      test).
//
// Every loosened rule is asked of every field grader: the assignment grader
// on the device (gradeMultiAnswerResponse), the real server grader
// (gradeServerResponse), Path and Live Challenge (mathPath.gradeResponse on a
// private grading built as issue builds it), a secure test
// (secureItems.gradeItem) and the teacher's simulation (gradeFieldResponse).
// Beside every right form, the wrong answers a student plausibly types — a
// sign error, the reciprocal, a dropped factor, a wrong unit — stay wrong.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { matchesFieldAnswer } from '../../functions/shared/answerUtils.mjs';
import { gradeMultiAnswerResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { buildToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { parseNumericAnswer } from '../../functions/shared/toolMath/shared/toolMath.mjs';
import { fieldUnits, answerWithoutFieldUnit, withFieldUnitGrading } from '../../functions/shared/fieldUnits.mjs';
import { asksForImproperFraction, withImproperFractionGrading } from '../../functions/shared/improperFractionPolicy.mjs';
import { buildFieldGradingDefinition } from '../../functions/shared/legacyFieldGrading.mjs';
import { withLineFormGrading } from '../../functions/shared/lineFormPolicy.mjs';
import { gradeFieldResponse } from '../../src/platform/simulation/teacherPathRuntime.js';
import '../../functions/shared/formSpecificFieldGrading.mjs';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');
const secureItems = require('../../functions/lib/secureItems.js');

/**
 * Every field grader's verdict on one typed answer, for a one-field question
 * with this prompt: { assignment, server, path, secure, simulation }.
 */
const verdicts = async (sent, { prompt = 'Answer the question.', ...field }) => {
  const answerField = { id: 'answer', label: 'Answer', ...field };
  const assignmentQuestion = { questionId: 'fair-forms', type: 'multiAnswer', prompt, answerFields: [answerField] };
  const server = gradeServerResponse({ question: assignmentQuestion, response: { kind: 'fields', fields: [{ id: 'answer', value: sent }] } });
  // Path, a test and Live Challenge store the grading at issue (buildIssuePlan).
  const pathQuestion = { prompt, responseFields: [answerField] };
  const plan = await mathPath.buildIssuePlan(pathQuestion);
  assert.equal(plan.issuable, true, 'the question issues');
  const path = await mathPath.gradeResponse(plan.privateGrading, { responses: { answer: sent } });
  const secure = await secureItems.gradeItem(plan.privateGrading, { responses: { answer: sent } });
  const simulated = withImproperFractionGrading(pathQuestion, withFieldUnitGrading(pathQuestion, withLineFormGrading(pathQuestion, buildFieldGradingDefinition(pathQuestion))));
  return {
    // The assignment grader on the device (the server's is `server`).
    assignment: gradeMultiAnswerResponse(assignmentQuestion, { answer: sent }).isCorrect === true,
    server: server.isCorrect === true,
    path: path.isCorrect === true,
    secure: secure.isCorrect === true,
    simulation: gradeFieldResponse(simulated, { responses: { answer: sent } }).isCorrect === true,
  };
};
const ALL = (value) => ({ assignment: value, server: value, path: value, secure: value, simulation: value });
const assertAll = async (sent, field, expected) => {
  assert.deepEqual(await verdicts(sent, field), ALL(expected), `${JSON.stringify(sent)} for ${field.answer} (${field.label || 'Answer'}): ${expected ? 'right' : 'wrong'}`);
};

/* ---------------------------------------------------------------------------
 * 1. 0.5x for x/2; 1/2x and (1/2)x.
 * ------------------------------------------------------------------------- */

test('1. an expression box takes 0.5x for x/2, and reads 1/2x as (1/2)x', async () => {
  for (const field of [
    { answer: 'x/2', inputProfile: 'expression', answerFormat: 'expression' },
    { answer: '(1/2)x', inputProfile: 'expression', answerFormat: 'expression' },
    { answer: 'x/2', inputProfile: 'expression', gradingMode: 'equivalentExpression' },
  ]) {
    for (const right of ['0.5x', '.5x', '1/2x', '(1/2)x', '\\frac12x', '\\frac{x}{2}', 'x/2', '0.5\\cdot x']) await assertAll(right, field, true);
    // A sign error, the reciprocal, a dropped factor, a rounded third.
    for (const wrong of ['-0.5x', '2x', '0.5', 'x', '0.5x^2', '1/(2x)', '5x', '0.05x']) await assertAll(wrong, field, false);
  }
  // An equation box too: y = 0.5x + 3 is the key's line, y = 2x + 3 is not.
  const line = { answer: 'y=(1/2)x+3', inputProfile: 'equation', answerFormat: 'equation' };
  for (const right of ['y=0.5x+3', 'y=1/2x+3', 'y=\\frac12x+3']) await assertAll(right, line, true);
  for (const wrong of ['y=2x+3', 'y=-0.5x+3', 'y=0.5x-3', 'y=0.5+3']) await assertAll(wrong, line, false);
});

test('1. a "Simplify" box (simplest form) keeps refusing 0.5x: decided, not loosened', async () => {
  // L1 pr-8 on #702: "Simplify (2x³)²·x⁻¹ / 8x⁴. Write the answer with
  // positive exponents." — its box, as the teacher import compiles it.
  const simplify = { label: 'Simplified', answer: 'x/2', inputProfile: 'expression', gradingMode: 'simplestRadicalForm', answerFormat: 'expression', prompt: 'Use more than one property. Simplify $\\dfrac{(2x^3)^2 \\cdot x^{-1}}{8x^4}$. Write the answer with positive exponents.' };
  for (const right of ['x/2', '1/2x', '(1/2)x', '\\frac{x}{2}']) assert.equal((await verdicts(right, simplify)).server, true, right);
  assert.equal((await verdicts('0.5x', simplify)).server, false, '0.5x in a simplest-form box');
  for (const wrong of ['2x', '-x/2', 'x^2/2', '2x^6x^{-1}/(8x^4)']) assert.equal((await verdicts(wrong, simplify)).server, false, wrong);
});

/* ---------------------------------------------------------------------------
 * 2. A unit the label already shows.
 * ------------------------------------------------------------------------- */

// The real boxes, as the teacher import compiles them.
const BOUNCE = { label: 'Height after 3 bounces (feet)', answer: 15, inputProfile: 'number', answerFormat: 'number' }; // #702 L3 pr-5
const ROPE = { label: 'Length after 7 cuts (feet, nearest thousandth)', answer: '0.078125', numericTolerance: 0.001, inputProfile: 'number', answerFormat: 'number' }; // #702 L3 cw-5
const BACTERIA = { label: 'Bacteria after 5 hours', answer: 960, inputProfile: 'number', answerFormat: 'number' }; // #702 L3 pr-4
const SPEED = { label: '(a) Speed, in miles per hour', answer: '60', inputProfile: 'number', answerFormat: 'number' }; // #714 review 18
const SKID = { label: '(b) Length of the skid, in feet', answer: '54', inputProfile: 'number', answerFormat: 'number' }; // #714 review 18
const TIMES = { label: '(c) The skid is this many times as long', answer: '4', inputProfile: 'number', answerFormat: 'number' }; // #714 review 18

test('2. the label\'s unit is read from a bracket, from "in …", or from the thing counted, and from nothing else', () => {
  assert.deepEqual(fieldUnits(BOUNCE), ['feet']);
  assert.deepEqual(fieldUnits(ROPE), ['feet']);
  assert.deepEqual(fieldUnits(BACTERIA), ['bacteria']);
  assert.deepEqual(fieldUnits(SPEED), ['miles per hour']);
  assert.deepEqual(fieldUnits(SKID), ['feet']);
  assert.deepEqual(fieldUnits(TIMES), []);
  assert.deepEqual(fieldUnits({ label: 'Area (square units)' }), ['square units']);
  assert.deepEqual(fieldUnits({ label: 'Number of students' }), ['students']);
  assert.deepEqual(fieldUnits({ label: 'Cost', unit: 'dollars' }), ['dollars']);
  // A part marker is not a unit; "in terms of k" names none; a word that is
  // not a unit names none.
  assert.deepEqual(fieldUnits({ label: '(g) How many?' }), []);
  assert.deepEqual(fieldUnits({ label: 'P(−2), in terms of k' }), []);
  assert.deepEqual(fieldUnits({ label: 'Height after 3 bounces' }), []);
  assert.deepEqual(fieldUnits({ label: 'x^2 · x^4 =' }), []);
});

test('2. a number box takes its label\'s unit in any obvious spelling, and grades the number as before', async () => {
  for (const right of ['15 feet', '15 ft', '15ft', '15 foot', '15\\text{ ft}', '15\\ \\mathrm{ft}', '15 FT']) await assertAll(right, BOUNCE, true);
  for (const right of ['0.078 ft', '0.078 feet']) await assertAll(right, ROPE, true);
  for (const right of ['960 bacteria', '960bacteria', '960 Bacteria']) await assertAll(right, BACTERIA, true);
  for (const right of ['60 mph', '60mph', '60 mi/h', '60 miles per hour', '60\\text{ mph}']) await assertAll(right, SPEED, true);
  for (const right of ['54 feet', '54 ft']) await assertAll(right, SKID, true);
  await assertAll('4 square units', { label: 'Area (square units)', answer: '4', inputProfile: 'number' }, true);
  await assertAll('4 units^2', { label: 'Area (square units)', answer: '4', inputProfile: 'number' }, true);
  // And the bare number, as before.
  for (const [sent, field] of [['15', BOUNCE], ['960', BACTERIA], ['60', SPEED]]) await assertAll(sent, field, true);
});

test('2. a different unit, a wrong number with the right unit, a sign error and a unit in a box with none stay wrong', async () => {
  // Another unit.
  for (const wrong of ['15 in', '15 inches', '15 m', '15 yd', '15 mph']) await assertAll(wrong, BOUNCE, false);
  for (const wrong of ['60 km/h', '60 kph', '60 ft', '60 feet per second']) await assertAll(wrong, SPEED, false);
  for (const wrong of ['54 mph', '54 in']) await assertAll(wrong, SKID, false);
  await assertAll('960 hours', BACTERIA, false);
  await assertAll('4 units', { label: 'Area (square units)', answer: '4', inputProfile: 'number' }, false);
  await assertAll('4 cubic units', { label: 'Area (square units)', answer: '4', inputProfile: 'number' }, false);
  // The right unit on a wrong number: a sign error, the next bounce, the reciprocal, a dropped factor.
  for (const wrong of ['-15 ft', '30 feet', '7.5 feet', '1/15 ft', '120 feet']) await assertAll(wrong, BOUNCE, false);
  for (const wrong of ['480 bacteria', '-960 bacteria', '30 bacteria', '1920 bacteria']) await assertAll(wrong, BACTERIA, false);
  for (const wrong of ['600 mph', '-60 mph', '6 mph']) await assertAll(wrong, SPEED, false);
  await assertAll('0.08 ft', ROPE, false);
  // No unit on the label: none is taken.
  await assertAll('4 times', TIMES, false);
  await assertAll('4 ft', TIMES, false);
});

test('2. a unit is taken off only a number key, so letters in an expression are never read as a unit', () => {
  const expression = { label: 'Length (ft)', answer: '3x', inputProfile: 'expression' };
  assert.equal(answerWithoutFieldUnit('3x ft', expression), null);
  assert.equal(matchesFieldAnswer('3 ft', { label: 'Length (ft)', answer: '3t', inputProfile: 'expression' }), false, '3 ft is not 3·f·t');
  // An expression key takes no unit, even one that would leave its value.
  assert.equal(answerWithoutFieldUnit('2^{x} ft', { label: 'Length (ft)', answer: '2^x', inputProfile: 'expression' }), null);
  assert.equal(matchesFieldAnswer('2^{x} ft', { label: 'Length (ft)', answer: '2^x', inputProfile: 'expression' }), false);
  assert.equal(answerWithoutFieldUnit('15 feet', BOUNCE), '15');
  assert.equal(answerWithoutFieldUnit('1 1/4 ft', { label: 'Length (ft)', answer: '5/4' }), '1 1/4', 'the number is left exactly as typed');
});

test('2. an item issued before this keeps the grading it was issued with', async () => {
  // Its stored private grading has no `units`: nothing is read from a label it does not keep.
  const stored = mathPath.privateGradingDefinition({ responseFields: [{ id: 'answer', ...SPEED }] });
  assert.equal(stored.fields[0].units, undefined);
  assert.equal((await mathPath.gradeResponse(stored, { responses: { answer: '60 mph' } })).isCorrect, false);
  assert.equal((await mathPath.gradeResponse(stored, { responses: { answer: '60' } })).isCorrect, true);
});

/* ---------------------------------------------------------------------------
 * 3. Mixed numbers.
 * ------------------------------------------------------------------------- */

test('3. a number box reads 1 1/4 as 5/4: never as 1·(1/4), never as 11/4', async () => {
  const term = { label: 'a₅ =', answer: '5/4', inputProfile: 'number', answerFormat: 'number' };
  for (const right of ['1 1/4', '1\\frac{1}{4}', '1\\frac14', '5/4', '1.25']) await assertAll(right, term, true);
  // 1·(1/4), 11/4, the reciprocal, a sign error, the fraction part alone.
  for (const wrong of ['1/4', '11/4', '4/5', '-1 1/4', '1 4/1', '2 1/4']) await assertAll(wrong, term, false);
  await assertAll('1 1/4', { label: 'Answer', answer: '1/4', inputProfile: 'number' }, false);
  await assertAll('1 1/4', { label: 'Answer', answer: '11/4', inputProfile: 'number' }, false);
});

test('3. where the question asks for an improper fraction, a mixed number is refused and the improper fraction taken', async () => {
  const improper = { prompt: 'Write $1\\frac{1}{4}$ as an improper fraction.', label: 'Answer', answer: '5/4', inputProfile: 'number', answerFormat: 'number' };
  for (const wrong of ['1 1/4', '1\\frac{1}{4}', '11/4', '4/5', '-5/4']) await assertAll(wrong, improper, false);
  for (const right of ['5/4', '\\frac{5}{4}']) await assertAll(right, improper, true);
  // From the box's own label too.
  await assertAll('1 1/4', { label: 'As an improper fraction', answer: '5/4', inputProfile: 'number' }, false);
  // A key written as a mixed number asks for one: never refused this way.
  assert.equal(asksForImproperFraction({ prompt: 'Write 5/4 as a mixed number, not an improper fraction.' }, { answer: '1 1/4' }), false);
  // Every other number box is unchanged.
  assert.equal(asksForImproperFraction({ prompt: 'Find the 5th term.' }, { label: 'a₅ =', answer: '5/4' }), false);
});

// The Sequence Explorer (audit of #702: a term of 1 1/4 was refused). Its
// verdict comes from the shared tool grader, through the real server grader.
const explorer = {
  type: 'sequenceExplorer',
  mode: 'analyze',
  sequence: { kind: 'geometric', first: 20, ratio: 0.5 },
  targetN: 5,
  questionId: 'mixed-number-term',
};
const termVerdict = (termAnswer, changeAnswer = '1/2') => {
  const response = buildToolResponse({ question: explorer, toolId: 'sequenceExplorer', work: { kindAnswer: 'geometric', changeAnswer, termAnswer } });
  const parts = gradeServerResponse({ question: explorer, response }).parts;
  return { term: parts.find((part) => part.id === 'term').isCorrect, change: parts.find((part) => part.id === 'change').isCorrect };
};

test('3. a Sequence Explorer term takes 1 1/4 for 5/4 (a₅ = 20 · (1/2)⁴), and refuses 11/4, 1/4 and a sign error', () => {
  for (const right of ['1 1/4', '1\\frac{1}{4}', '1\\frac14', '5/4', '1.25', ' 1 1/4 ']) assert.equal(termVerdict(right).term, true, right);
  for (const wrong of ['11/4', '1/4', '-1 1/4', '1 1/2', '2 1/2', '4/5', '1 5/4', '1.5 1/4']) assert.equal(termVerdict(wrong).term, false, wrong);
  // The ratio box reads the same way: 0.5, 1/2; not 2 (the reciprocal).
  assert.equal(termVerdict('1.25', '0.5').change, true);
  assert.equal(termVerdict('1.25', '2').change, false);
});

test('3. the tools\' number reader: a mixed number needs its space or the editor\'s fraction, and a proper fraction part', () => {
  assert.equal(parseNumericAnswer('1 1/4'), 1.25);
  assert.equal(parseNumericAnswer('-2 3/8'), -2.375);
  assert.equal(parseNumericAnswer('11/4'), 2.75);
  for (const unread of ['1 5/4', '1 0/4', '1 1/0', '1 1/4x', '12 345']) assert.equal(parseNumericAnswer(unread), null, unread);
});

/* ---------------------------------------------------------------------------
 * 4. 1/11^2 for "11^(−2) as a fraction": left refused.
 * ------------------------------------------------------------------------- */

test('4. "write 11^(−2) as a fraction" takes 1/121 and keeps refusing 1/11^2: decided, not loosened', async () => {
  // L1 pr-7 on #702 (the Honors file draws b = 11, n = 2). The box is graded
  // in simplest form, and the question builds a table of powers by dividing
  // by the base: 1, 1/11, then 1/121. The number IS the fraction it asks for;
  // 1/11² is the step before it, as 2³ is before 8. Accepting it here would
  // mean taking any unevaluated power in a simplest-form box.
  const fraction = {
    prompt: 'Are they equal? Complete the table of powers of 11: each row down divides by 11. Then write $ 11^{ -2 } $ as a fraction, and decide which expression equals $ 11^{ 2 } $.',
    label: '11^(−2) as a fraction', answer: '1/121', inputProfile: 'expression', gradingMode: 'simplestRadicalForm', answerFormat: 'expression',
  };
  assert.equal((await verdicts('1/121', fraction)).server, true);
  assert.equal((await verdicts('\\frac{1}{121}', fraction)).server, true);
  for (const refused of ['1/11^2', '\\frac{1}{11^2}', '11^{-2}', '121', '-1/121', '-121', '1/22', '2/121']) {
    assert.equal((await verdicts(refused, fraction)).server, false, refused);
  }
});
