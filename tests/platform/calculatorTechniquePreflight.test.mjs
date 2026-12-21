/*
 * PRE-FLIGHT FOR CALCULATOR TECHNIQUE ITEMS — WITH THE SWITCH ON
 * (src/platform/preflight/calculatorTechniquePreflight.js).
 *
 * Blocking: Algebra I only; Learn on Warm-Up, Classwork and Practice, Show on
 * Practice only (never a DOL, a quiz or a test); never on a Test Cycle or with
 * an assessment context; only where a student is actually given the graphing
 * calculator; the model routine passes every stage and the right number alone
 * does not. And the calculator rule is never overridden: the item cannot give
 * a calculator where the rule takes it away (grades 6 and 7, D2).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.__CALCULATOR_TECHNIQUES__ = true;
globalThis.__COURSE_CALCULATOR_RULE__ = true;

const { auditAssignmentCalculatorTechniques, calculatorTechniqueQuestionErrors } = await import('../../src/platform/preflight/calculatorTechniquePreflight.js');
const { buildAssignmentV5PreflightModel } = await import('../../src/platform/preflight/assignmentV5PreflightModel.js');
const { resolveCalculatorPolicy, CALCULATOR_MODES } = await import('../../src/platform/policies/calculatorPolicy.js');
const { getEffectiveActivityPolicy } = await import('../../functions/shared/activityPolicies.mjs');

const ITEM = Object.freeze({
  type: 'calculatorTechnique',
  toolId: 'calculatorTechnique',
  calculatorPolicy: 'graphing',
  prompt: 'A phone plan charges $15 plus $0.40 per GB. The bill was $55. How many GB?',
  calculatorTechnique: { id: 'solveByGraphingEachSide', mode: 'learn', equation: '0.4x + 15 = 55', units: 'GB' },
});
const ALGEBRA_I = { courseId: 'algebra1', toolPolicy: { calculator: 'inherit' } };
const errorsFor = (question, assignment = ALGEBRA_I) => calculatorTechniqueQuestionErrors(question, { assignment, questionNumber: 1 });
const at = (role, extra = {}) => ({ ...ITEM, activityRole: role, ...extra });
const show = (role) => at(role, { calculatorTechnique: { ...ITEM.calculatorTechnique, mode: 'show' } });

test('a well-formed Learn item on Classwork, Warm-Up or Practice is ready', () => {
  ['classwork', 'warmup', 'practice'].forEach((role) => assert.deepEqual(errorsFor(at(role)), [], role));
});

test('Learn is never on a DOL, a quiz or a test', () => {
  ['dol', 'quiz', 'test'].forEach((role) => {
    assert.match(errorsFor(at(role)).join(' '), /Learn-mode technique item in a (DOL|Quiz|Test) section/, role);
  });
});

test('Show is on Practice only, at first (D7)', () => {
  assert.deepEqual(errorsFor(show('practice')), []);
  ['classwork', 'warmup', 'dol', 'quiz', 'test'].forEach((role) => {
    assert.match(errorsFor(show(role)).join(' '), /Show mode is given on Practice only/, role);
  });
});

test('Algebra I only', () => {
  assert.match(errorsFor(at('classwork'), { ...ALGEBRA_I, courseId: 'algebra2' }).join(' '), /for Algebra I only/);
  assert.match(errorsFor(at('classwork'), { ...ALGEBRA_I, courseId: 'grade7' }).join(' '), /for Algebra I only/);
});

test('never on a secure test: a Test Cycle, or an assessment context', async () => {
  const { TEST_CYCLE_MODE } = await import('../../functions/shared/testCyclePolicy.mjs');
  const testCycle = { ...ALGEBRA_I, assessmentPolicy: { mode: TEST_CYCLE_MODE } };
  assert.match(errorsFor(at('practice'), testCycle).join(' '), /on a Test Cycle\. Technique items are never on a secure test/);
  assert.match(errorsFor(at('practice', { assessmentContext: { mode: 'graphing', examStyle: true } })).join(' '), /with an assessment context\. Technique items are never on a secure test/);
});

test('only where the student is actually given the graphing calculator, as the student\'s screen resolves it', () => {
  // On ordinary work the question's own setting wins over the lesson's (calculatorPolicy.js, unchanged):
  // the item's "graphing" is what the student gets, even in a lesson set to none.
  assert.deepEqual(errorsFor(at('classwork'), { courseId: 'algebra1', toolPolicy: { calculator: 'none' } }), []);
  // On a quiz the lesson's setting may only narrow it: there the student would get none.
  assert.match(errorsFor(at('quiz'), { courseId: 'algebra1', toolPolicy: { calculator: 'none' } }).join(' '), /would not get the graphing calculator/);
});

test('the item check comes first: an item that does not read says why', () => {
  assert.match(errorsFor(at('classwork', { calculatorPolicy: 'basic' })).join(' '), /^Question 1: .*must offer the graphing calculator/);
  assert.match(errorsFor(at('classwork', { calculatorTechnique: { id: 'nope' } })).join(' '), /Unknown calculator technique: nope/);
  assert.match(errorsFor({ ...at('classwork'), type: 'numeric', toolId: undefined }).join(' '), /is not a calculator technique item/);
});

test('D2: the item never overrides the calculator rule (grades 6 and 7 get none without an accommodation)', () => {
  const spec = at('practice');
  const policy = (extra = {}) => resolveCalculatorPolicy({ questionSpec: spec, activityPolicy: getEffectiveActivityPolicy('practice'), course: 'grade7', ...extra });
  assert.equal(policy().available, false);
  assert.equal(policy().mode, CALCULATOR_MODES.NONE);
  assert.equal(policy().source, 'courseRule');
  assert.equal(resolveCalculatorPolicy({ questionSpec: spec, activityPolicy: getEffectiveActivityPolicy('practice'), course: 'grade6' }).available, false);
  // A documented calculator accommodation is the one way past it, as for any item.
  const accommodated = policy({ studentSupportProfile: { accommodations: ['calculator-graphing'] } });
  assert.equal(accommodated.available, true, 'the accommodation path is the existing one, unchanged');
  assert.notEqual(accommodated.source, 'courseRule');
  // In Algebra I the item's own setting gives the graphing calculator.
  const algebra = resolveCalculatorPolicy({ questionSpec: spec, activityPolicy: getEffectiveActivityPolicy('practice'), course: 'algebra1' });
  assert.equal(algebra.mode, CALCULATOR_MODES.GRAPHING);
});

test('crossings (the gray points G1 reads) show on practice and classwork, and never under an assessment context', () => {
  const spec = at('practice');
  const hints = (role, assessmentContext = null) => resolveCalculatorPolicy({ questionSpec: spec, activityPolicy: getEffectiveActivityPolicy(role), assessmentContext }).solutionHintsAllowed;
  assert.equal(hints('practice'), true);
  assert.equal(hints('classwork'), true);
  assert.equal(hints('practice', { mode: 'graphing', forceAvailable: true }), false);
  ['dol', 'quiz', 'test'].forEach((role) => assert.equal(hints(role), false, role));
});

const assignmentWith = (sections, toolPolicy = { calculator: 'inherit' }) => ({
  schemaVersion: 5,
  assignment: { title: 'Solve by graphing each side', courseId: 'algebra1', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
  variantPolicy: { mode: 'shared' },
  toolPolicy,
  sections: sections.map(([role, questions]) => ({
    id: role,
    role,
    title: role,
    questions: questions.map((question, index) => ({ questionId: `${role}-${index + 1}`, dok: 2, alignments: [{ framework: 'teks', code: 'A.5A', role: 'primary', evidenceLevel: 'assessed' }], ...question })),
  })),
});

test('Pre-Flight blocks an assignment with a technique item it cannot give, and names it', () => {
  const ready = buildAssignmentV5PreflightModel(assignmentWith([['classwork', [ITEM]]]));
  assert.deepEqual(ready.errors.filter((error) => /technique|graphing calculator/i.test(error)), [], ready.errors.join(' | '));
  const blocked = buildAssignmentV5PreflightModel(assignmentWith([['classwork', [ITEM]], ['dol', [ITEM]]]));
  assert.equal(blocked.isValid, false);
  assert.ok(blocked.errors.some((error) => error.startsWith('Question 2 is a Learn-mode technique item in a DOL section')), blocked.errors.join(' | '));
  assert.ok(blocked.diagnostics.some((diagnostic) => diagnostic.source === 'calculatorTechnique' || /technique/.test(JSON.stringify(diagnostic))));
});

test('an excluded technique item is not judged for delivery', () => {
  const { errors } = auditAssignmentCalculatorTechniques(ALGEBRA_I, [at('dol', { teacherExcluded: true })]);
  assert.deepEqual(errors, []);
});
