/*
 * ALGEBRA MY MATH PATH: EACH QUESTION FAMILY HAS A HINT OF ITS OWN.
 *
 * In Algebra I, 79 families shared twelve sentences such as "Name what each
 * number represents, then choose the operation or relationship that connects
 * them." In Algebra II, 34 families had no hint at all. Each now names its own
 * first move (content fixes, hints for Algebra).
 *
 *   - no hint is shared by four families or more
 *   - every version of every family has a hint
 *   - no hint holds its question's answer, on any draw tried here
 *   - every hint written here is inside the writing standard
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { effectivePathVariants, generatePathInstanceWithRetries, hasPathGenerator } from '../../functions/shared/pathQuestionGeneration.mjs';
import { hintRevealsAnswer } from '../../functions/shared/pathSolutionSupport.mjs';
import { faultInWords, writingFaults } from '../../scripts/lib/writingStandard.mjs';

const DRAWS = 30;

const families = ['algebra1', 'algebra2'].flatMap((course) => (
  JSON.parse(readFileSync(new URL(`../../seed/pathQuestionBank/${course}_pathQuestionBank_seed.json`, import.meta.url), 'utf8')).documents
));
/** The families this patch gave a hint; older hints are not judged here. */
const WRITTEN_HERE = new Set([
  'mm_A_3B_v2_unit-rate',
  'mm_A_3B_v2_distance-rate',
  'mm_A_3B_v2_recover-change',
  'mm_A_3D_v2_graph-solid-above',
  'mm_A_3D_v2_graph-dashed-below',
  'mm_A_3D_v2_graph-solid-below',
  'mm_A_3D_v2_graph-dashed-above',
  'mm_A_3E_v2_vertical-shift',
  'mm_A_3E_v2_vertical-stretch',
  'mm_A_3E_v2_context-shift',
  'mm_A_3E_v2_reflection-slope',
  'mm_A_3E_v2_recover-shift',
  'mm_A_3F_v2_workspace-solve',
  'mm_A_3F_v2_substitution',
  'mm_A_3F_v2_context-system',
  'mm_A_3F_v2_recover-intercept',
  'mm_A_3G_v2_pricing-estimate',
  'mm_A_3G_v2_savings-estimate',
  'mm_A_3G_v2_transport-estimate',
  'mm_A_3G_v2_error-read-intersection',
  'mm_A_3G_v2_graph-then-verify',
  'mm_A_3H_v2_system-solid-overlap',
  'mm_A_3H_v2_system-dashed-overlap',
  'mm_A_3H_v2_system-mixed-boundaries',
  'mm_A_3H_v2_system-context-feasible-region',
  'mm_A_3H_v2_system-error-no-overlap',
  'mm_A_4B_v2_confounder-season',
  'mm_A_4B_v2_random-assignment',
  'mm_A_4B_v2_observational-limit',
  'mm_A_4B_v2_headline-error',
  'mm_A_4B_v2_improve-evidence',
  'mm_A_4C_v2_linear-regression-clean',
  'mm_A_4C_v2_linear-regression-noisy',
  'mm_A_4C_v2_linear-regression-interpolation',
  'mm_A_4C_v2_linear-regression-context-extrapolation',
  'mm_A_4C_v2_linear-regression-error-two-points',
  'mm_A_5A_v2_balance-workspace',
  'mm_A_5A_v2_two-step',
  'mm_A_5A_v2_context-equation',
  'mm_A_5A_v2_reverse-constant',
  'mm_A_5C_v2_systems-workspace',
  'mm_A_5C_v2_substitution-system',
  'mm_A_5C_v2_context-system',
  'mm_A_5C_v2_recover-second-intercept',
  'mm_A_7B_v2_zeros-from-factors',
  'mm_A_7B_v2_factor-from-zeros',
  'mm_A_7B_v2_context-roots',
  'mm_A_7B_v2_check-factor',
  'mm_A_7B_v2_missing-root-from-sum',
  'mm_A_7C_v2_transform-graph',
  'mm_A_7C_v2_horizontal-shift',
  'mm_A_7C_v2_vertical-context',
  'mm_A_7C_v2_reflection',
  'mm_A_7C_v2_recover-shift',
  'mm_A_8B_v2_quadratic-regression-upward',
  'mm_A_8B_v2_quadratic-regression-downward',
  'mm_A_8B_v2_quadratic-regression-interpolation',
  'mm_A_8B_v2_quadratic-regression-context-projectile',
  'mm_A_8B_v2_quadratic-regression-error-linear-fit',
  'mm_A_9B_v2_growth-rate',
  'mm_A_9B_v2_initial-value',
  'mm_A_9B_v2_decay-percent',
  'mm_A_9B_v2_growth-factor',
  'mm_A_9B_v2_recover-start',
  'mm_A_9E_v2_exponential-regression-growth',
  'mm_A_9E_v2_exponential-regression-decay',
  'mm_A_9E_v2_exponential-regression-interpolation',
  'mm_A_9E_v2_exponential-regression-context-decay',
  'mm_A_9E_v2_exponential-regression-error-linear',
  'mm_A_12B_v2_evaluate-linear',
  'mm_A_12B_v2_evaluate-quadratic',
  'mm_A_12B_v2_fare-context',
  'mm_A_12B_v2_composition-input-shift',
  'mm_A_12B_v2_evaluate-negative-input',
  'mm_A_12E_v2_solve-linear-literal',
  'mm_A_12E_v2_solve-product-literal',
  'mm_A_12E_v2_temperature-style',
  'mm_A_12E_v2_solve-area-height',
  'mm_A_12E_v2_factor-target-variable',
  'mm_A2_6C_v2_combined-effects',
  'mm_A2_6C_v2_negative-b-point-map',
  'mm_A2_6C_v2_graph-horizontal-stretch',
  'mm_A2_6C_v2_reverse-sequence',
  'mm_A2_6C_v2_negative-b-error',
  'mm_A2_6D_v2_distance-context',
  'mm_A2_6D_v2_pair-midpoint-reverse',
  'mm_A2_6D_v2_linear-reading-deviation',
  'mm_A2_6D_v2_scaled-equation-from-two-solutions',
  'mm_A2_6D_v2_missing-absolute-error-repair',
  'mm_A2_6E_v2_two-case-complete',
  'mm_A2_6E_v2_scaled-linear-inside',
  'mm_A2_6E_v2_zero-distance-one-solution',
  'mm_A2_6E_v2_context-two-times',
  'mm_A2_6E_v2_negative-isolated-error',
  'mm_A2_6F_v2_negative-outside-and-interval',
  'mm_A2_6F_v2_strict-or-two-rays',
  'mm_A2_6F_v2_negative-bound-contrast',
  'mm_A2_6F_v2_context-linear-tolerance',
  'mm_A2_6F_v2_and-or-error-repair',
  'mm_A2_6G_v2_combined-symbolic-effects',
  'mm_A2_6G_v2_negative-b-point-map',
  'mm_A2_6G_v2_graph-horizontal-stretch',
  'mm_A2_6G_v2_reverse-specified-sequence',
  'mm_A2_6G_v2_inside-factor-error',
  'mm_A2_6H_v2_combined-work-equation',
  'mm_A2_6H_v2_average-speed-equation',
  'mm_A2_6H_v2_round-trip-current-equation',
  'mm_A2_6H_v2_dilution-equation',
  'mm_A2_6H_v2_opposing-rates-error-repair',
  'mm_A2_8C_v2_prediction-model-variants',
  'mm_A2_8C_v2_decision-model-variants',
  'mm_A2_8C_v2_critical-judgment-model-variants',
  'mm_A2_8C_v2_interpolation-extrapolation-model-variants',
]);
const written = families.filter((family) => WRITTEN_HERE.has(family.id));
const plain = (value) => String(value ?? '').replace(/[$\\{}]/g, '').replace(/−/g, '-').trim();

/** What the student would type, or the words of the right choice. */
const answersOf = (question) => (question.responseFields || []).flatMap((field) => {
  const choices = [...(question.choices || []), ...(field.choices || [])];
  const right = choices.find((choice) => choice.id === field.expected);
  return right ? [right.label] : [field.expected, ...(field.accepted || []), ...(field.acceptedAnswers || [])];
}).map(plain).filter(Boolean);

const drawsOf = (family) => effectivePathVariants(family).flatMap(({ template }) => (
  hasPathGenerator(template)
    ? Array.from({ length: DRAWS }, (_, seed) => generatePathInstanceWithRetries(template, `own-hint-${seed}`, 4)?.question).filter(Boolean)
    : [template]
));

test('no hint is shared by four Algebra families or more', () => {
  const holders = new Map();
  families.forEach((family) => new Set(family.supportHints || []).forEach((hint) => holders.set(hint, [...(holders.get(hint) || []), family.id])));
  assert.deepEqual([...holders].filter(([, ids]) => ids.length >= 4), []);
});

test('every version of every Algebra family has a hint', () => {
  const without = families.filter((family) => effectivePathVariants(family).some(({ template }) => !template.supportHints?.length));
  assert.deepEqual(without.map((family) => family.id), []);
});

test('no hint written here holds the answer to its question', () => {
  const found = [];
  assert.equal(written.length, WRITTEN_HERE.size);
  written.forEach((family) => drawsOf(family).forEach((question) => {
    question.supportHints.filter((hint) => family.supportHints.includes(hint)).forEach((hint) => {
      const answer = answersOf(question).find((value) => hintRevealsAnswer(plain(hint), [value]));
      if (answer) found.push(`${family.id} shows "${hint}", and its answer is ${answer}`);
    });
  }));
  assert.deepEqual([...new Set(found)], []);
});

test("every hint written here is inside the writing standard", () => {
  const long = written.flatMap((family) => family.supportHints.flatMap((hint) => (
    writingFaults('hint', hint).map((fault) => `${family.id}: ${faultInWords(fault)}: ${hint}`)
  )));
  assert.deepEqual(long, []);
});
