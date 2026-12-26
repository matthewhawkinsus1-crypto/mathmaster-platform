/*
 * ALGEBRA II HONORS — UNIT TEST: POLYNOMIALS, RADICALS & RATIONAL EXPONENTS.
 *
 *   teacher-import-jsons/algebra2-polynomials-radicals-honors/
 *     6_Unit_Test_Polynomials_Radicals_Honors.json          the import
 *   functions/seeds/secureAssessments/
 *     algebra2_honors_polynomials_radicals_test.json         the secure bank
 *   scripts/content/build-algebra2-honors-polynomials-radicals-test.mjs
 *                                                          writes both
 *
 * A Test Cycle: a 19-task review, then a 15-question secure Test, Corrections
 * and a Retest that the server issues from the blueprint's 32 families. What is
 * held here:
 *
 *   - the committed files are exactly what the builder writes;
 *   - every key of every version (2,909 of them) is re-derived from the
 *     prompt with plain arithmetic (./helpers/plainMathReader.mjs), never with
 *     a grader's own reader;
 *   - the secure grader accepts every key, and refuses the expanded polynomial
 *     in a "factor completely" box and the unsimplified expression in a
 *     "simplest form" box (functions/lib/mathPath.js, form equivalences);
 *   - no hint, feedback line or misconception message gives the answer, and a
 *     misconception's match is a wrong answer;
 *   - the server's own Test Cycle preflight passes with the families resolved
 *     the way a fresh install resolves them (the bundled seed);
 *   - a Test is issued from the blueprint, varied across a class, with no key
 *     in what a student receives; a failing student gets Corrections from a
 *     parallel family and a Retest that does not reuse a seen version;
 *   - the review's keys grade correctly and its wrong forms do not.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { ASSIGNMENT_PATH, BANK_PATH, OUTPUTS } from '../../scripts/content/build-algebra2-honors-polynomials-radicals-test.mjs';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { gradeMultiAnswerResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
// Also registers the factoredForm and simplestRadicalForm comparators, as the server does.
import { gradeToolWork } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { polynomialLongDivide } from '../../functions/shared/toolMath/polynomialWorkshop/polynomialMath.mjs';
import { hintRevealsAnswer, buildPrivateSupport, buildAttemptSupportPayload } from '../../functions/shared/pathSolutionSupport.mjs';
import { buildSecureIssuancePlan, planRequiresLiveGeneration } from '../../functions/shared/testCycleIssuance.mjs';
import { buildPerformanceProfile, buildCorrectionPlan } from '../../functions/shared/testCycleCorrections.mjs';
import { buildRetestBlueprint } from '../../functions/shared/testCycleRetest.mjs';
import { TEST_ON_HOLD } from '../../functions/shared/heldSecureQuestions.mjs';
import { close, read, SCOPES, segmentsOf } from './helpers/plainMathReader.mjs';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const mathPath = require('../../functions/lib/mathPath.js');
const common = require('../../functions/functionsCommon.js');
const testCycleLib = require('../../functions/lib/testCycle');

const assignmentText = fs.readFileSync(path.join(ROOT, ASSIGNMENT_PATH), 'utf8');
const raw = JSON.parse(assignmentText);
const bank = JSON.parse(fs.readFileSync(path.join(ROOT, BANK_PATH), 'utf8'));
const families = bank.documents;
const byId = new Map(families.map((family) => [family.id, family]));

/* ------------------------------------------------------------ plain arithmetic */

const fn = (tex) => read(tex);
const at = (tex, scope) => fn(tex)(scope);
const field = (version, id) => version.responseFields.find((entry) => entry.id === id)?.expected;
const setOf = (key) => String(key).replace(/^\{|\}$/g, '').split(',').map((entry) => at(entry, {}));
const rhs = (segment) => segment.split('=').slice(1).join('=');
const polynomialIn = (version) => rhs(segmentsOf(version.prompt).find((segment) => /^P\(x\)\s*=/.test(segment)));
/** r for a monic linear factor written x − r. */
const rootOf = (linear) => -at(linear, { x: 0 });
// Points at which two expressions in x must agree: mixed signs, never a root.
const XS = [-2.7, -1.3, 0.6, 1.9, 3.4];
const sameInX = (left, right) => XS.every((x) => close(left(x), right(x)));
// Every letter positive (SCOPES), and also with x and a negative.
const MIXED = [...SCOPES, ...SCOPES.map((scope) => ({ ...scope, x: -scope.x, a: -scope.a }))];
const sameEverywhere = (left, right, scopes = SCOPES) => scopes.every((scope) => close(fn(left)(scope), fn(right)(scope)));

/**
 * The real solutions of one equation, found without the key: scanned for a
 * sign change or an exact zero on a fine grid wide enough for every candidate.
 */
const scanSolutions = (equation, span) => {
  const [left, right] = equation.split('=').map(fn);
  const f = (x) => left({ x }) - right({ x });
  const found = [];
  let previous = null;
  for (let step = -span * 20; step <= span * 20; step += 1) {
    const x = step / 20;
    const value = f(x);
    if (!Number.isFinite(value)) { previous = null; continue; }
    if (Math.abs(value) < 1e-9) found.push(x);
    else if (previous && Math.sign(previous.value) !== Math.sign(value) && Math.abs(previous.value) > 1e-9) found.push((previous.x + x) / 2);
    previous = { x, value };
  }
  return { f, found };
};

const solvesExactly = (f, x) => Math.abs(f(x)) < 1e-7;

/** One independent check per family: what its prompt says, worked again. */
const CHECKS = {
  factor(version) {
    const [polynomial] = segmentsOf(version.prompt);
    assert.ok(sameEverywhere(field(version, 'answer'), polynomial), 'the factored key equals the polynomial');
    assert.ok((field(version, 'answer').match(/\(/g) || []).length >= 2, 'the key is a product');
  },
  synthetic(version, { stateValue }) {
    const segments = segmentsOf(version.prompt);
    const P = fn(rhs(segments[0]));
    const r = rootOf(segments[1]);
    const Q = fn(field(version, 'quotient'));
    const R = Number(field(version, 'remainder'));
    assert.ok(sameInX((x) => P({ x }), (x) => (x - r) * Q({ x }) + R), 'P = (x − r)Q + R');
    assert.ok(close(P({ x: r }), R), 'the remainder is P(r)');
    if (stateValue) assert.ok(close(Number(field(version, 'value')), P({ x: r })));
    else assert.equal(field(version, 'factor'), R === 0 ? 'yes' : 'no', 'keyed by the option\'s id');
  },
  factorFindK(version) {
    const segments = segmentsOf(version.prompt);
    const k = Number(field(version, 'k'));
    const P = fn(polynomialIn(version));
    const r = rootOf(segments[1]);
    const Q = fn(field(version, 'quotient'));
    assert.ok(close(P({ x: r, k }), 0), 'x − r is a factor');
    assert.ok(sameInX((x) => P({ x, k }), (x) => (x - r) * Q({ x })), 'P = (x − r) · the quadratic factor');
  },
  remainderFindK(version) {
    const segments = segmentsOf(version.prompt);
    const k = Number(field(version, 'k'));
    const r = rootOf(segments[1]);
    assert.ok(close(fn(polynomialIn(version))({ x: r, k }), at(segments[2], {})), 'P(r) is the stated remainder');
  },
  factorCubic(version) {
    const P = fn(polynomialIn(version));
    const factoredKey = fn(field(version, 'factored'));
    const zeros = setOf(field(version, 'zeros'));
    assert.ok(sameInX((x) => P({ x }), (x) => factoredKey({ x })), 'the factored key equals P');
    zeros.forEach((zero) => assert.ok(close(P({ x: zero }), 0), `P(${zero}) = 0`));
    // Every zero: a cubic has at most three, so three distinct ones are all of them.
    assert.equal(new Set(zeros).size, 3);
    const given = segmentsOf(version.prompt)[0];
    if (/^x [+-] \d+$/.test(given)) assert.ok(close(P({ x: rootOf(given) }), 0), 'the given factor is a factor');
  },
  longDivision(version) {
    const [dividend, divisor] = segmentsOf(version.prompt).map(fn);
    const Q = fn(field(version, 'quotient'));
    const R = fn(field(version, 'remainder'));
    assert.ok(sameInX((x) => dividend({ x }), (x) => divisor({ x }) * Q({ x }) + R({ x })), 'dividend = divisor · Q + R');
    // The remainder's degree is below the divisor's: a second difference
    // of zero for a quadratic divisor, a constant for a linear one.
    const divisorIsQuadratic = Math.abs(divisor({ x: 1 }) - 2 * divisor({ x: 0 }) + divisor({ x: -1 })) > 1e-9;
    const secondDifference = R({ x: 1 }) - 2 * R({ x: 0 }) + R({ x: -1 });
    const firstDifference = R({ x: 1 }) - R({ x: 0 });
    assert.ok(close(secondDifference, 0) && (divisorIsQuadratic || close(firstDifference, 0)), 'the remainder has a lower degree than the divisor');
  },
  twoConditions(version) {
    const segments = segmentsOf(version.prompt);
    const a = Number(field(version, 'a'));
    const b = Number(field(version, 'b'));
    const P = (x) => fn(rhs(segments[0]))({ x, a, b });
    assert.ok(close(P(rootOf(segments[1])), 0), 'the factor');
    assert.ok(close(P(rootOf(segments[3])), at(segments[2], {})), 'the remainder');
  },
  buildPolynomial(version) {
    const segments = segmentsOf(version.prompt);
    const zeros = segments.slice(0, 3).map((segment) => at(segment, {}));
    const [, y0] = segments[3].replace(/[()]/g, '').split(',').map((part) => at(part, {}));
    const lead = Number(field(version, 'a'));
    const standard = fn(field(version, 'standard'));
    assert.ok(sameInX((x) => standard({ x }), (x) => lead * zeros.reduce((product, zero) => product * (x - zero), 1)), 'a(x − r)(x − s)(x − t)');
    assert.ok(close(standard({ x: 0 }), y0), 'through the given point');
    assert.ok(!/\(/.test(field(version, 'standard')), 'standard form, not factored');
  },
  equal(version, { segment = 0, scopes = SCOPES } = {}) {
    const segments = segmentsOf(version.prompt);
    const source = segment === 'last' ? segments.at(-1) : segments[segment];
    assert.ok(sameEverywhere(field(version, version.responseFields[0].id), source, scopes), `${field(version, version.responseFields[0].id)} = ${source}`);
  },
  equation(version, { candidates = false, single = false } = {}) {
    const equation = segmentsOf(version.prompt).find((segment) => segment.includes('='));
    const solutions = single ? [Number(field(version, 'x'))] : setOf(field(version, 'solutions'));
    const candidateList = candidates ? setOf(field(version, 'candidates')) : solutions;
    const span = Math.max(60, ...candidateList.map((value) => 2 * Math.abs(value)));
    const { f, found } = scanSolutions(equation, span);
    solutions.forEach((x) => assert.ok(solvesExactly(f, x), `${x} solves ${equation}`));
    candidateList.filter((x) => !solutions.includes(x)).forEach((x) => assert.ok(!solvesExactly(f, x), `${x} is extraneous in ${equation}`));
    solutions.forEach((x) => assert.ok(candidateList.includes(x), 'every solution is a candidate'));
    // Nothing else solves it: every root the scan finds is a listed solution.
    found.forEach((x) => assert.ok(solutions.some((s) => Math.abs(s - x) <= 0.05), `${equation} also has a solution near ${x}`));
    assert.ok(found.length >= 1, `${equation}: the scan found its solution`);
  },
};

const PLAN = {
  a2h_pr_gcf_cubes: ['factor'],
  a2h_pr_binomial_cubes: ['factor'],
  a2h_pr_quadratic_form: ['factor'],
  a2h_pr_quadratic_form_ac: ['factor'],
  a2h_pr_grouping: ['factor'],
  a2h_pr_synthetic_quartic: ['synthetic', { stateValue: false }],
  a2h_pr_synthetic_cubic: ['synthetic', { stateValue: true }],
  a2h_pr_factor_find_k: ['factorFindK'],
  a2h_pr_remainder_find_k: ['remainderFindK'],
  a2h_pr_given_factor: ['factorCubic'],
  a2h_pr_rational_root_cubic: ['factorCubic'],
  a2h_pr_long_division_quadratic: ['longDivision'],
  a2h_pr_long_division_linear: ['longDivision'],
  a2h_pr_two_conditions: ['twoConditions'],
  a2h_pr_build_polynomial: ['buildPolynomial'],
  // x may be negative: the absolute value is part of the key.
  a2h_pr_sqrt_variables: ['equal', { scopes: SCOPES.flatMap((scope) => [scope, { ...scope, x: -scope.x }]) }],
  a2h_pr_odd_root_variables: ['equal', { scopes: MIXED }],
  a2h_pr_rationalize_binomial: ['equal'],
  a2h_pr_rationalize_ratio: ['equal'],
  a2h_pr_cube_root_denominator: ['equal'],
  a2h_pr_multiply_radicals: ['equal'],
  a2h_pr_square_radical_binomial: ['equal'],
  a2h_pr_evaluate_rational_exponent: ['equal'],
  a2h_pr_monomial_rational_power: ['equal'],
  a2h_pr_product_of_radicals: ['equal', { segment: 'last' }],
  a2h_pr_quotient_or_nested_radicals: ['equal', { segment: 'last' }],
  a2h_pr_sqrt_equation_check: ['equation', { candidates: true }],
  a2h_pr_two_radical_equation: ['equation', { candidates: true }],
  a2h_pr_even_power_rational_equation: ['equation'],
  a2h_pr_even_root_rational_equation: ['equation'],
  a2h_pr_cube_root_equation: ['equation', { single: true }],
  a2h_pr_cube_root_equation_forms: ['equation'],
};

/* ----------------------------------------------------------------------- tests */

test('the committed import and bank are exactly what the builder writes', () => {
  for (const [relative, content] of OUTPUTS()) {
    assert.equal(fs.readFileSync(path.join(ROOT, relative), 'utf8'), content, `${relative} is stale: run node scripts/content/build-algebra2-honors-polynomials-radicals-test.mjs`);
  }
});

test('the blueprint: 15 one-question targets, each with parallel families from this bank only', () => {
  const { targets } = raw.testBlueprint;
  assert.equal(targets.length, 15);
  assert.equal(targets.reduce((sum, target) => sum + target.questionCount, 0), 15);
  const named = targets.flatMap((target) => target.familyIds);
  assert.deepEqual([...named].sort(), families.map((family) => family.id).sort());
  for (const target of targets) {
    assert.ok(target.familyIds.length >= 2, `${target.targetId}: a parallel family for Corrections and the Retest`);
    for (const id of target.familyIds) {
      const family = byId.get(id);
      assert.ok(family.alignmentKeys.includes(target.alignmentKey) || target.alignmentKey === 'texas:A2.7D', `${id} is aligned to ${target.alignmentKey}`);
      assert.equal(family.dok, target.dok, `${id} has the target's DOK`);
    }
  }
  assert.deepEqual(targets.filter((target) => target.anchor).map((target) => target.targetId).length, 5);
  assert.deepEqual(raw.sections.map((section) => section.role), ['review']);
  assert.deepEqual(raw.assessmentPolicy, {
    mode: 'testCycle', passingScore: 70, review: { required: true, minimumMastery: 80 }, corrections: { requiredForRetest: true }, retest: { maxRecordedGrade: 70 },
  });
});

test('every family is approved, generative and large enough for a class', () => {
  for (const family of families) {
    assert.equal(family.validated, true);
    assert.equal(family.active, true);
    assert.ok(family.variants.length >= 24 && family.variants.length <= 96, `${family.id}: ${family.variants.length}`);
    assert.equal(new Set(family.variants.map((variant) => variant.prompt)).size, family.variants.length, `${family.id}: a repeated version`);
    assert.ok(PLAN[family.id], `${family.id} has an independent check`);
  }
});

test('every key of every version equals what its prompt asks, worked with plain arithmetic', () => {
  let checked = 0;
  for (const family of families) {
    const [name, options] = PLAN[family.id];
    family.variants.forEach((version, index) => {
      try {
        CHECKS[name](version, options || {});
      } catch (error) {
        error.message = `${family.id} #${index} (${version.prompt}): ${error.message}`;
        throw error;
      }
      checked += 1;
    });
  }
  assert.equal(checked, 2909);
});

test('a key that holds only for positive letters has a prompt that says so', () => {
  // An even root of a power drops an absolute value only when the letters are
  // positive: (4x⁻²y²)^(−1/2) is 1/2 at x = −1, y = 1, and x/(2y) is −1/2.
  const signs = SCOPES.map((scope) => ({ ...scope, x: -scope.x, y: -scope.y }));
  let assumed = 0;
  for (const family of families) {
    for (const version of family.variants) {
      for (const box of version.responseFields.filter((entry) => entry.inputProfile === 'expression' && /[xy]/.test(entry.expected) && !/=/.test(entry.expected))) {
        if (!version.prompt.startsWith('Simplify')) continue;
        const source = segmentsOf(version.prompt)[0];
        if (!/[xy]/.test(source) || source.includes('=')) continue;
        if (sameEverywhere(box.expected, source, signs)) continue;
        assert.match(version.prompt, /Assume \$x > 0\$|\$y \\ge 0\$/, `${family.id}: ${version.prompt} → ${box.expected} differs for negative letters`);
        assumed += 1;
      }
    }
  }
  assert.ok(assumed >= 118, `${assumed} versions rely on a stated assumption`);
  const task = raw.sections[0].questions.find((question) => question.questionId === 'a2h-prt-review-12');
  assert.match(task.prompt, /Assume \$x > 0\$ and \$y > 0\$/, '(16x⁻⁸y⁴)^(3/4) is 8|y|³/x⁶ for any y');
});

test('the secure grader accepts every key and refuses the unfactored or unsimplified form', async () => {
  const generation = await mathPath.pathGeneration();
  let refused = 0;
  for (const family of families) {
    for (const { template } of generation.effectivePathVariants(family)) {
      const question = { ...template, id: family.id };
      const grading = mathPath.privateGradingDefinition(question);
      // A choice is answered with the id the server sends for the option, never with the stored key.
      const sent = mathPath.buildSanitizedQuestion(question, { questionInstanceId: 'key' });
      const right = Object.fromEntries(question.responseFields.map((entry, index) => [entry.id, entry.choices
        ? sent.responseFields[index].choices[entry.choices.findIndex((choice) => choice.id === entry.expected)]?.id
        : entry.expected]));
      const verdict = await mathPath.gradeResponse(grading, { responses: right });
      assert.equal(verdict.isCorrect, true, `${family.id}: ${question.prompt} → ${JSON.stringify(right)}`);
      for (const box of question.responseFields.filter((entry) => ['factoredForm', 'simplestRadicalForm'].includes(entry.equivalence))) {
        // What the prompt shows, typed back: the polynomial before factoring,
        // or the expression before simplifying. Same value, wrong form.
        const segments = segmentsOf(question.prompt);
        const source = segments.some((segment) => /^P\(x\)\s*=/.test(segment))
          ? polynomialIn(question)
          : PLAN[family.id][1]?.segment === 'last' ? segments.at(-1) : segments[0];
        const typed = source.replace(/\^\{(-?\d+)\}/g, '^$1').replace(/\s+/g, '');
        // eslint-disable-next-line no-await-in-loop
        const wrongForm = await mathPath.gradeResponse(grading, { responses: { ...right, [box.id]: typed } });
        assert.equal(wrongForm.isCorrect, false, `${family.id}: "${typed}" is the question, not its answer`);
        refused += 1;
      }
    }
  }
  assert.equal(refused, 1469, 'every factored and simplest-form box of every version');
});

test('the form equivalences hold in the secure grader (functions/lib/mathPath.js)', async () => {
  const grade = async (box, typed) => {
    const question = { id: 'form', questionType: 'response', prompt: 'p', responseFields: [{ id: 'a', label: 'A', inputProfile: 'expression', ...box }] };
    return (await mathPath.gradeResponse(mathPath.privateGradingDefinition(question), { responses: { a: typed } })).isCorrect;
  };
  const factoredBox = { expected: '(x+2)(x^2-2x+4)', equivalence: 'factoredForm' };
  assert.equal(await grade(factoredBox, '(2+x)(x^2-2x+4)'), true, 'factors in another order');
  assert.equal(await grade(factoredBox, '(x^2-2x+4)(x+2)'), true);
  assert.equal(await grade(factoredBox, 'x^3+8'), false, 'expanded');
  const gcfBox = { expected: '3x(x-2)(x^2+2x+4)', equivalence: 'factoredForm' };
  assert.equal(await grade(gcfBox, 'x(3x-6)(x^2+2x+4)'), false, 'the GCF not taken out');
  const radicalBox = { expected: '\\frac{3+\\sqrt{5}}{2}', equivalence: 'simplestRadicalForm' };
  assert.equal(await grade(radicalBox, "\\frac{\\sqrt{5}+3}{2}"), true, "terms in another order");
  assert.equal(await grade(radicalBox, '\\frac{6+2\\sqrt{5}}{4}'), false, 'not reduced');
  const absoluteBox = { expected: '3|x|y^2\\sqrt{2y}', equivalence: 'simplestRadicalForm' };
  assert.equal(await grade(absoluteBox, '3xy^2\\sqrt{2y}'), false, 'the absolute value left out');
  const exponentBox = { expected: 'x^{7/6}', equivalence: 'simplestRadicalForm' };
  assert.equal(await grade(exponentBox, 'x^{14/12}'), false, 'the exponent not in lowest terms');
});

test('supports teach without telling: hints, feedback and misconception messages never state the key', async () => {
  for (const family of families) {
    for (const version of family.variants) {
      const keys = version.responseFields.map((entry) => entry.expected);
      const support = buildPrivateSupport(version);
      assert.equal(support.supportHints.length, version.supportHints.length, `${family.id}: a hint was cut`);
      assert.ok(support.supportHints.length >= 2 && support.attemptFeedback.length >= 2);
      assert.deepEqual(support.solutionReview.reasoning, version.solutionReview.reasoning, `${family.id}: a worked step was clamped`);
      assert.equal(support.solutionReview.headline, version.solutionReview.headline);
      for (const line of [...version.supportHints, ...version.attemptFeedback, ...(version.misconceptions || []).map((entry) => entry.message)]) {
        assert.equal(hintRevealsAnswer(line, keys), false, `${family.id}: "${line}" gives ${keys.join(', ')}`);
      }
      // The second miss earns a hint; the worked solution waits for the close.
      const second = buildAttemptSupportPayload({ support, attemptNumber: 2, attemptsAllowed: 3 });
      assert.equal(second.support.hint, version.supportHints[0]);
      assert.equal(second.solutionReview, null);
      assert.ok(buildAttemptSupportPayload({ support, attemptNumber: 3, attemptsAllowed: 3, questionFinalized: true }).solutionReview.reasoning.length >= 2);
    }
  }
  // A misconception's match is a wrong answer, and its message is what the student sees for it.
  for (const family of families) {
    for (const version of family.variants.filter((entry) => entry.misconceptions?.length)) {
      const grading = mathPath.privateGradingDefinition({ ...version, id: family.id });
      const box = version.responseFields[0];
      for (const { match, message } of version.misconceptions) {
        for (const typed of match) {
          // eslint-disable-next-line no-await-in-loop
          const verdict = await mathPath.gradeResponse(grading, { responses: { [box.id]: typed } });
          assert.equal(verdict.isCorrect, false, `${family.id}: the misconception "${typed}" is graded right`);
          const shown = buildAttemptSupportPayload({ support: buildPrivateSupport(version), attemptNumber: 1, responsePayload: { responses: { [box.id]: typed } } });
          assert.equal(shown.feedback.message, message);
        }
      }
    }
  }
});

test('the server preflight finds one thing against it, the hold on published questions, resolving the families as a fresh install does (the bundled seed)', async () => {
  const parsed = parseAssignmentBlueprintText(assignmentText);
  const assignment = parsed.assignmentV5;
  const shared = await testCycleLib.shared();
  const policy = shared.policy.normalizeTestCyclePolicy(assignment.assessmentPolicy);
  const blueprint = shared.blueprint.normalizeTestBlueprint(assignment.testBlueprint);
  // An empty Firestore: every family must come from functions/seeds/secureAssessments.
  const db = { collection: () => ({ doc: (id) => ({ id }) }), getAll: async (...refs) => refs.map((ref) => ({ id: ref.id, exists: false, data: () => null })) };
  const { families: resolved, result } = await common.runTestCyclePreflight(db, { assignment, policy, blueprint, shared });
  assert.equal(resolved.length, 32);
  // On hold until its questions have new numbers (the owner, 23 December 2026).
  assert.equal(result.blocked, true);
  assert.deepEqual(result.errors, [TEST_ON_HOLD]);
  assert.deepEqual(result.warnings, []);
  assert.ok(result.checks.every((check) => check.passed), JSON.stringify(result.checks.filter((check) => !check.passed)));
});

test('the import keeps its Test Cycle and its review, and puts no secure key in the assignment', () => {
  const parsed = parseAssignmentBlueprintText(assignmentText);
  assert.equal(parsed.assignmentV5.assessmentPolicy.mode, 'testCycle');
  assert.equal(parsed.assignmentV5.testBlueprint.targets.length, 15);
  // The one warning says what the policy intends: Corrections come from each
  // student's own misses, not from an authored section.
  assert.deepEqual(parsed.warnings, ["Corrections gate the retest but no corrections section was authored; corrections will be generated entirely from the student's failed evidence."]);
  assert.doesNotMatch(assignmentText, /a2h_pr_[a-z_]+"\s*:\s*\{|"expected"\s*:|"variants"\s*:/);
});

test('a class gets varied Tests with no key in what a student receives', async () => {
  const blueprint = raw.testBlueprint;
  const generation = await mathPath.pathGeneration();
  const forms = new Set();
  for (let index = 0; index < 35; index += 1) {
    const input = { blueprint, families, assignmentId: 'a2h-unit-test', studentId: `student-${index}`, stage: 'test', attempt: 1 };
    const plan = buildSecureIssuancePlan(input);
    assert.equal(plan.entries.length, 15);
    assert.deepEqual(plan, buildSecureIssuancePlan(input), 'issuance is deterministic');
    assert.deepEqual(plan.entries.map((entry) => entry.targetId), blueprint.targets.map((target) => target.targetId), 'one question per target');
    const prompts = plan.entries.map((entry) => generation.generatePathInstance(byId.get(entry.familyId), entry.seedKey).question.prompt);
    forms.add(prompts.join('\n'));
  }
  assert.equal(forms.size, 35, 'every student in a class of 35 gets a different Test');
  for (const family of families) {
    const { question } = generation.generatePathInstance(generation.effectivePathVariants(family)[0].template, 'public-check');
    const publicQuestion = mathPath.buildSanitizedQuestion({ ...question, id: family.id });
    assert.doesNotMatch(JSON.stringify(publicQuestion), /"(?:expected|accepted|variants|generator|privateMath|grading|solutionReview|supportHints|attemptFeedback|misconceptions)"\s*:/, family.id);
  }
});

test('a failing student gets Corrections from a parallel family, then a Retest with no seen version', () => {
  const blueprint = raw.testBlueprint;
  const testPlan = buildSecureIssuancePlan({ blueprint, families, assignmentId: 'a2h-unit-test', studentId: 'student-low', stage: 'test', attempt: 1 });
  // Right on the first eight targets, wrong on the last seven: 53%.
  const responses = testPlan.entries.map((entry, index) => ({
    targetId: entry.targetId, familyId: entry.familyId, questionInstanceId: entry.seedKey, isCorrect: index < 8, score: index < 8 ? 1 : 0,
  }));
  const profile = buildPerformanceProfile({ blueprint, responses });
  assert.equal(profile.overallScore, 53);
  const corrections = buildCorrectionPlan({ blueprint, profile, policy: raw.assessmentPolicy, assignmentId: 'a2h-unit-test', studentId: 'student-low' });
  assert.ok(corrections, 'Corrections are due below 70');
  assert.equal(corrections.targets.length, 7);
  for (const target of corrections.targets) {
    const seen = responses.find((entry) => entry.targetId === target.targetId).familyId;
    // Practice on a family the student has not met (every target has two or three).
    assert.ok(target.practiceFamilyIds.length >= 1 && !target.practiceFamilyIds.includes(seen), `${target.targetId}: ${target.practiceFamilyIds} after ${seen}`);
    assert.deepEqual(target.forbiddenInstanceIds, [responses.find((entry) => entry.targetId === target.targetId).questionInstanceId]);
    assert.equal(target.replaysSecureItem, false);
  }
  assert.equal(corrections.gradeImpact, 'none');
  assert.equal(buildCorrectionPlan({ blueprint, profile: buildPerformanceProfile({ blueprint, responses: responses.map((entry) => ({ ...entry, isCorrect: true, score: 1 })) }), policy: raw.assessmentPolicy }), null, 'no Corrections for a passing Test');

  // The Retest, issued the way functions/testCycleFunctions.js issues it.
  const generated = buildRetestBlueprint({ blueprint, profile, policy: raw.assessmentPolicy });
  assert.ok(generated.audit.targetedQuestionCount > generated.audit.anchorQuestionCount, JSON.stringify(generated.audit));
  assert.ok(generated.audit.anchorQuestionCount >= 1);
  const retestPlan = buildSecureIssuancePlan({
    blueprint: generated.blueprint, families, assignmentId: 'a2h-unit-test', studentId: 'student-low', stage: 'retest', attempt: 1,
    avoidFamilyIds: generated.audit.avoidFamilyIds,
    avoidInstanceIds: generated.audit.avoidInstanceIds,
  });
  assert.equal(planRequiresLiveGeneration(retestPlan), false);
  assert.equal(retestPlan.entries.length, generated.audit.questionCount);
  const missedFamilies = new Set(responses.filter((entry) => !entry.isCorrect).map((entry) => entry.familyId));
  const targeted = new Set(generated.audit.targetedTargetIds);
  let retargeted = 0;
  for (const entry of retestPlan.entries) {
    assert.equal(testPlan.entries.some((original) => original.seedKey === entry.seedKey), false, 'no Test version is reused');
    const source = generated.blueprint.targets.find((target) => target.targetId === entry.targetId);
    if (targeted.has(source?.sourceTargetId)) {
      assert.equal(missedFamilies.has(entry.familyId), false, `${entry.targetId}: retested on a parallel family`);
      retargeted += 1;
    }
  }
  assert.equal(retargeted, generated.audit.targetedQuestionCount, 'every targeted Retest question was checked');
});

test('the review: 19 staged tasks, one or more per Test target and a modeling task, whose keys grade right and whose wrong forms do not', () => {
  const compiled = compileTeacherImport(assignmentText);
  assert.equal(compiled.questions.length, 19);
  const standards = new Set(raw.sections[0].questions.map((question) => question.standard));
  for (const target of raw.testBlueprint.targets) assert.ok(standards.has(target.alignmentKey.replace('texas:', '')), `${target.targetId} is reviewed`);
  for (const question of raw.sections[0].questions) {
    assert.equal(question.hints.length, 3, question.questionId);
    assert.ok(question.solutionReview.reasoning.length >= 2 && question.solutionReview.commonError, question.questionId);
    if (question.responses) assert.ok(question.scaffold, `${question.questionId}: a back-up step`);
  }
  const wrongForms = {
    'a2h-prt-review-2': { complete: ['2x(27x^3-8)', '54x^4-16x', '2x(3x-2)(9x^2-6x+4)'] },
    'a2h-prt-review-3': { complete: ['(x^2-9)(x^2+4)'], inU: ['u^2-5u-36'] },
    'a2h-prt-review-4': { complete: ['(2x+3)(x^2-9)'] },
    'a2h-prt-review-6': { complete: ['(x+3)(x^2-4)'] },
    'a2h-prt-review-7': { complete: ['(x-3)(2x^2+x-1)'], zeros: ['{-1, 3}'], candidates: ['{±1, ±3}'] },
    'a2h-prt-review-9': { even: ['6x^3y^2√(2y)'], odd: ['-a^2b∛(54a)'] },
    'a2h-prt-review-10': { ratio: ['(22+12√3)/26'], cube: ['6∛2/2'] },
    'a2h-prt-review-11': { square: ['9-12√2+8'] },
    'a2h-prt-review-12': { monomial: ['8x^-6y^3'], value: ['-9/4'] },
    'a2h-prt-review-13': { product: ['x^(34/24)'] },
    'a2h-prt-review-15': { evenNumerator: ['{28}'] },
    'a2h-prt-review-14': { solutionsA: ['{2, 9}'] },
    'a2h-prt-review-17': { standard: ['2(x+2)(x-1)(x-3)'], zeros: ['{1, 3}'] },
    'a2h-prt-review-18': { times: ['2'] },
  };
  let wrong = 0;
  for (const question of compiled.questions.filter((entry) => entry.type === 'multiAnswer')) {
    const right = Object.fromEntries(question.answerFields.map((entry) => [entry.id, String(entry.answer)]));
    const graded = gradeMultiAnswerResponse(question, right);
    assert.equal(graded.isCorrect, true, `${question.questionId}: ${JSON.stringify(graded.parts.filter((part) => !part.isCorrect))}`);
    for (const [id, values] of Object.entries(wrongForms[question.questionId] || {})) {
      for (const value of values) {
        assert.equal(gradeMultiAnswerResponse(question, { ...right, [id]: value }).isCorrect, false, `${question.questionId}.${id}: "${value}"`);
        wrong += 1;
      }
    }
    for (const box of question.answerFields.filter((entry) => entry.type === 'choice')) assert.ok(box.options.length >= 3, `${question.questionId}.${box.id}: not a coin flip`);
  }
  assert.equal(wrong, 23);
});

test('the review keys are the mathematics of their prompts', () => {
  const tasks = Object.fromEntries(raw.sections[0].questions.map((question) => [question.questionId.replace('a2h-prt-review-', ''), question]));
  const key = (n, id) => tasks[n].responses.find((entry) => entry.id === id).answer;
  const same = (left, right, scopes = SCOPES) => sameEverywhere(left, right, scopes);
  assert.ok(same(key(2, 'complete'), '54x^4-16x'));
  assert.ok(same(key(3, 'complete'), 'x^4-5x^2-36'));
  assert.ok(same(key(4, 'complete'), '2x^3+3x^2-18x-27'));
  assert.ok(same(key(6, 'complete'), 'x^3+3x^2-4x-12'));
  assert.ok(close(2 * 8 + Number(key(6, 'kRemainder')) * 4 - 6 + 5, 11));
  assert.ok(same(key(7, 'complete'), '2x^3-5x^2-4x+3'));
  assert.ok(same(key(9, 'even'), 'sqrt(72x^6y^5)', SCOPES.flatMap((scope) => [scope, { ...scope, x: -scope.x }])));
  assert.ok(same(key(9, 'odd'), 'cbrt(-54a^7b^3)', MIXED));
  assert.ok(same(key(10, 'ratio'), '(2+√3)/(4-√3)'));
  assert.ok(same(key(10, 'cube'), '6/∛4'));
  assert.ok(same(key(11, 'product'), '(2√3-√5)(√3+4√5)'));
  assert.ok(same(key(11, 'square'), '(3-2√2)^2'));
  assert.ok(close(at(key(12, 'value'), {}), (8 / 27) ** (-2 / 3)));
  assert.ok(same(key(12, 'monomial'), '(16x^(-8)y^4)^(3/4)'));
  assert.ok(same(key(13, 'product'), '∛(x^2)∜(x^3)'));
  assert.ok(same(key(13, 'quotient'), '∜(x^3)/∛x'));
  const solved = (equation, set) => {
    const solutions = setOf(set);
    const { f, found } = scanSolutions(equation, 80);
    return solutions.every((x) => solvesExactly(f, x)) && found.every((x) => solutions.some((s) => Math.abs(s - x) <= 0.05));
  };
  assert.ok(solved('√(x+7)+5=x', key(14, 'solutionsA')));
  assert.ok(solved('√(x+5)-√x=1', key(14, 'solutionsB')));
  assert.ok(solved('2(x-1)^(2/3)-5=13', key(15, 'evenNumerator')));
  assert.ok(solved('(2x+1)^(3/2)=27', key(15, 'evenRoot')));
  assert.ok(solved('∛(2x-5)+4=1', `{${key(16, 'single')}}`));
  assert.ok(solved('∛(x^2+4)=∛(5x-2)', key(16, 'pair')));
  const [a, b] = [Number(key(17, 'a')), Number(key(17, 'b'))];
  assert.ok(close(1 + a + b - 6, 0) && close(-8 + 4 * a - 2 * b - 6, -12));
  // (b) is read from its table: the standard form takes every value the table shows.
  const table = tasks[17].table.rows;
  table.forEach(({ x, qx }) => assert.ok(close(at(key(17, 'standard'), { x }), qx), `Q(${x}) = ${qx}`));
  assert.deepEqual(setOf(key(17, 'zeros')), table.filter((row) => row.qx === 0).map((row) => row.x));
  assert.ok(close(at(key(17, 'standard'), { x: 1e3 }) / 1e9, Number(key(17, 'leading'))) || Math.abs(at(key(17, 'standard'), { x: 1e3 }) / 1e9 - Number(key(17, 'leading'))) < 0.01);
  // The model s = √(24d): forward, backward, and the square law.
  assert.equal(Math.sqrt(24 * 150), Number(key(18, 'speed')));
  assert.equal(Math.sqrt(24 * Number(key(18, 'skid'))), 36);
  assert.equal(Number(key(18, 'times')), (Number(key(18, 'speed')) * 2) ** 2 / 24 / 150);
  // The justification box's right option is the substitution that fails.
  const justify = tasks[14].responses.find((entry) => entry.id === 'justifyA');
  assert.ok(justify.answer.includes(`√${2 + 7} + 5 = ${Math.sqrt(9) + 5}`));
});

test('the review divides on the Polynomial Workshop: its polynomials are the prompt\'s, and the tool grades the work', () => {
  const compiled = compileTeacherImport(assignmentText);
  const tools = compiled.questions.filter((question) => question.type === 'polynomialWorkshop');
  assert.deepEqual(tools.map((question) => [question.questionId, question.mode]), [
    ['a2h-prt-review-5', 'synthetic'], ['a2h-prt-review-8', 'division'], ['a2h-prt-review-8b', 'division'],
  ]);
  const text = (coefficients) => coefficients.map((value, index) => {
    const degree = coefficients.length - 1 - index;
    if (value === 0) return '';
    const size = Math.abs(value);
    return `${value < 0 ? '-' : '+'}${degree > 0 && size === 1 ? '' : size}${degree === 0 ? '' : degree === 1 ? 'x' : `x^${degree}`}`;
  }).join('').replace(/^\+/, '') || '0';
  const valueOf = (coefficients, x) => coefficients.reduce((total, c) => total * x + c, 0);
  for (const question of tools) {
    // The dividend (and divisor) the tool divides is the one the prompt shows.
    // The dividend is the first polynomial of degree two or more; the divisor follows it.
    const segments = segmentsOf(question.prompt).map((segment) => segment.replace(/^P\(x\)\s*=\s*/, ''));
    const at0 = segments.findIndex((segment) => /x\^/.test(segment));
    const [dividend, divisor] = [segments[at0], segments[at0 + 1]];
    XS.forEach((x) => assert.ok(close(at(dividend, { x }), valueOf(question.dividend, x)), `${question.questionId}: dividend`));
    if (question.mode === 'synthetic') {
      const r = Number(question.candidateRoot);
      const bottom = [question.dividend[0]];
      const middle = [];
      for (let index = 1; index < question.dividend.length; index += 1) {
        middle.push(r * bottom[index - 1]);
        bottom.push(question.dividend[index] + middle[index - 1]);
      }
      assert.deepEqual(bottom, [2, -1, -3, 0, -4], 'the bottom row the worked solution shows');
      const answers = { value: String(bottom.at(-1)), quotient: text(bottom.slice(0, -1)), factorChoice: 'no' };
      const table = { root: String(r), top: question.dividend.map(String), middle: middle.map(String), bottom: bottom.map(String) };
      assert.equal(gradeToolWork({ toolId: 'polynomialWorkshop', question, work: { ...table, ...answers } }).isCorrect, true);
      assert.equal(gradeToolWork({ toolId: 'polynomialWorkshop', question, work: { ...table, ...answers, factorChoice: 'yes' } }).isCorrect, false, 'P(3) is not 0');
    } else {
      XS.forEach((x) => assert.ok(close(at(divisor, { x }), valueOf(question.divisor, x)), `${question.questionId}: divisor`));
      const { quotient, remainder } = polynomialLongDivide(question.dividend, question.divisor);
      // The worked solution's answer is the tool's.
      const summary = question.solutionReview.answerSummary.replace(/−/g, '-').replace(/²/g, '^2').replace(/\s+/g, '');
      assert.ok(summary.includes(`Quotient${text(quotient)}`) && summary.endsWith(`remainder${text(remainder)}`), `${question.questionId}: ${summary}`);
      const work = { quotient: quotient.join(', '), remainder: remainder.join(', ') };
      assert.equal(gradeToolWork({ toolId: 'polynomialWorkshop', question, work }).isCorrect, true, question.questionId);
      assert.equal(gradeToolWork({ toolId: 'polynomialWorkshop', question, work: { ...work, quotient: [quotient[0] + 1, ...quotient.slice(1)].join(', ') } }).isCorrect, false);
    }
  }
});

/* ------------------------------------------------- audit, 2026-12-05 */

// A worked solution is read by a student in Corrections and after the
// teacher releases worked solutions: "x − -1/2", "1y³" and "1x = −1" were in
// 91 versions. Checked over every version's solution and feedback text.
test('no worked solution or feedback line writes "− -n", a coefficient of 1, or "1x"', async () => {
  const generation = await mathPath.pathGeneration();
  const problems = [];
  for (const family of families) {
    for (const { template } of generation.effectivePathVariants(family)) {
      const text = JSON.stringify([template.solutionReview, template.attemptFeedback, template.supportHints]);
      const found = text.match(/[−-]\s*-\d|(?:^|[^\d.\w])1[a-z]/);
      if (found) problems.push(`${family.id}: "${found[0]}" in ${template.prompt}`);
    }
  }
  assert.deepEqual([...new Set(problems)].slice(0, 5), []);
});

// The boxes are labelled "P(x) in standard form" and "Q(x) in standard form":
// a student who writes the function's name in front is right.
test('a standard-form box takes "P(x) = …" or "Q(x) = …", and still refuses a wrong polynomial written that way', async () => {
  const generation = await mathPath.pathGeneration();
  let checked = 0;
  for (const { template } of generation.effectivePathVariants(byId.get('a2h_pr_build_polynomial'))) {
    const grading = mathPath.privateGradingDefinition({ ...template, id: 'a2h_pr_build_polynomial' });
    const right = Object.fromEntries(template.responseFields.map((entry) => [entry.id, entry.expected]));
    const key = right.standard;
    // eslint-disable-next-line no-await-in-loop
    assert.equal((await mathPath.gradeResponse(grading, { responses: { ...right, standard: `P(x) = ${key}` } })).isCorrect, true, key);
    const negated = key.startsWith('-') ? key.slice(1) : `-${key}`;
    // eslint-disable-next-line no-await-in-loop
    assert.equal((await mathPath.gradeResponse(grading, { responses: { ...right, standard: `P(x) = ${negated}` } })).isCorrect, false, negated);
    checked += 1;
  }
  assert.equal(checked, 96);
  const compiled = compileTeacherImport(assignmentText);
  const review17 = compiled.questions.find((question) => question.questionId === 'a2h-prt-review-17');
  const right17 = Object.fromEntries(review17.answerFields.map((entry) => [entry.id, String(entry.answer)]));
  assert.equal(gradeMultiAnswerResponse(review17, { ...right17, standard: 'Q(x) = 2x^3 - 4x^2 - 10x + 12' }).isCorrect, true);
  assert.equal(gradeMultiAnswerResponse(review17, { ...right17, standard: 'Q(x) = 2x^3 - 4x^2 - 10x - 12' }).isCorrect, false);
});

// "P(−2), in terms of k" asks for a value, not a form: 4(k − 3) is 4k − 12.
test('review 6 takes P(−2) and Q(2) in any equivalent form, and refuses a wrong one', () => {
  const compiled = compileTeacherImport(assignmentText);
  const review6 = compiled.questions.find((question) => question.questionId === 'a2h-prt-review-6');
  const right = Object.fromEntries(review6.answerFields.map((entry) => [entry.id, String(entry.answer)]));
  const verdict = (id, typed) => gradeMultiAnswerResponse(review6, { ...right, [id]: typed }).isCorrect;
  assert.equal(verdict('pAtR', '4(k-3)'), true);
  assert.equal(verdict('pAtR', '-12+4k'), true);
  assert.equal(verdict('pAtR', '4k+12'), false);
  assert.equal(verdict('pAtR', '4(k+3)'), false);
  assert.equal(verdict('qAtR', '15+4k'), true);
  assert.equal(verdict('qAtR', '4k-15'), false);
});
