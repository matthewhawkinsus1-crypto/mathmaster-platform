#!/usr/bin/env node
/*
 * BUILDS THE ALGEBRA II HONORS POLYNOMIALS & RADICALS UNIT TEST.
 *
 *   node scripts/content/build-algebra2-honors-polynomials-radicals-test.mjs
 *
 * writes two files, and nothing else:
 *
 *   teacher-import-jsons/algebra2-polynomials-radicals-honors/
 *     6_Unit_Test_Polynomials_Radicals_Honors.json
 *       The teacher import: a Test Cycle assignment (assessmentPolicy +
 *       testBlueprint) with a review section. The Test, Corrections and the
 *       Retest are NOT sections: the server issues them from the blueprint.
 *
 *   functions/seeds/secureAssessments/algebra2_honors_polynomials_radicals_test.json
 *       The server-only bank the blueprint draws from: 32 families, each with
 *       its own worked versions (keys, hints, feedback, worked solutions). It
 *       ships with Cloud Functions and is never sent to a browser.
 *
 * Pass --check to compare instead of writing (exit 1 if either file is stale).
 */
import '../lib/operatorLoadGuard.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { POLYNOMIAL_FAMILIES } from './algebra2HonorsPolyRadicalsTest/polynomialFamilies.mjs';
import { RADICAL_FAMILIES } from './algebra2HonorsPolyRadicalsTest/radicalFamilies.mjs';
import { REVIEW_SECTION } from './algebra2HonorsPolyRadicalsTest/review.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const ASSIGNMENT_PATH = 'teacher-import-jsons/algebra2-polynomials-radicals-honors/6_Unit_Test_Polynomials_Radicals_Honors.json';
export const BANK_PATH = 'functions/seeds/secureAssessments/algebra2_honors_polynomials_radicals_test.json';

/*
 * The blueprint: fifteen targets, one Test question each, in the order the unit
 * taught them. Each target names two or three parallel families, so the Retest
 * and Corrections draw a question of the same kind that is not the one the
 * student saw. Anchors are the five skills every Retest re-checks.
 */
const TARGETS = [
  ['cubes', 'Factor a sum or difference of cubes', 'A2.7E', 2, 3, true, ['a2h_pr_gcf_cubes', 'a2h_pr_binomial_cubes']],
  ['quadform-grouping', 'Factor in quadratic form or by grouping', 'A2.7E', 2, 3, false, ['a2h_pr_quadratic_form', 'a2h_pr_quadratic_form_ac', 'a2h_pr_grouping']],
  ['synthetic', 'Synthetic division and the Remainder Theorem', 'A2.7C', 2, 3, true, ['a2h_pr_synthetic_quartic', 'a2h_pr_synthetic_cubic']],
  ['find-k', 'Find k from the Factor or Remainder Theorem', 'A2.7D', 2, 3, false, ['a2h_pr_factor_find_k', 'a2h_pr_remainder_find_k']],
  ['factor-cubic', 'Factor a cubic from a known factor or rational root', 'A2.7E', 2, 3, false, ['a2h_pr_given_factor', 'a2h_pr_rational_root_cubic']],
  ['long-division', 'Polynomial long division', 'A2.7C', 2, 3, false, ['a2h_pr_long_division_quadratic', 'a2h_pr_long_division_linear']],
  ['radical-variables', 'Simplify radicals with variables', 'A2.7G', 2, 3, true, ['a2h_pr_sqrt_variables', 'a2h_pr_odd_root_variables']],
  ['rationalize', 'Rationalize a denominator', 'A2.7G', 2, 3, false, ['a2h_pr_rationalize_binomial', 'a2h_pr_rationalize_ratio', 'a2h_pr_cube_root_denominator']],
  ['multiply-radicals', 'Multiply radical expressions', 'A2.7G', 2, 3, false, ['a2h_pr_multiply_radicals', 'a2h_pr_square_radical_binomial']],
  ['rational-exponents', 'Evaluate and simplify rational exponents', 'A2.7G', 2, 3, true, ['a2h_pr_evaluate_rational_exponent', 'a2h_pr_monomial_rational_power']],
  ['single-power', 'Radicals as a single rational power', 'A2.7G', 2, 3, false, ['a2h_pr_product_of_radicals', 'a2h_pr_quotient_or_nested_radicals']],
  ['square-root-equations', 'Solve square root equations; extraneous solutions', 'A2.7H', 2, 3, true, ['a2h_pr_sqrt_equation_check', 'a2h_pr_two_radical_equation']],
  ['rational-exponent-equations', 'Solve equations with rational exponents', 'A2.7H', 2, 3, false, ['a2h_pr_even_power_rational_equation', 'a2h_pr_even_root_rational_equation']],
  ['cube-root-equations', 'Solve cube root equations', 'A2.6B', 2, 3, false, ['a2h_pr_cube_root_equation', 'a2h_pr_cube_root_equation_forms']],
  ['reasoning', 'Reason with the Factor and Remainder Theorems', 'A2.7D', 3, 4, false, ['a2h_pr_two_conditions', 'a2h_pr_build_polynomial']],
];

export const buildBank = () => {
  const documents = [...Object.values(POLYNOMIAL_FAMILIES), ...Object.values(RADICAL_FAMILIES)].map((make) => make());
  const ids = new Set(documents.map((document) => document.id));
  if (ids.size !== documents.length) throw new Error('Two families share an id.');
  const named = TARGETS.flatMap((target) => target[6]);
  const unused = [...ids].filter((id) => !named.includes(id));
  const absent = named.filter((id) => !ids.has(id));
  if (unused.length || absent.length) throw new Error(`Blueprint and bank disagree. Not in the blueprint: ${unused}. Not in the bank: ${absent}.`);
  return {
    schemaVersion: 1,
    targetCollection: 'pathQuestionBank',
    courseId: 'algebra2',
    generatedBy: 'scripts/content/build-algebra2-honors-polynomials-radicals-test.mjs',
    documents,
  };
};

export const buildAssignment = () => ({
  schemaVersion: 5,
  assignment: {
    title: 'Algebra II Honors — Unit Test: Polynomials, Radicals & Rational Exponents',
    courseId: 'algebra2',
    folder: 'Algebra II Honors/Polynomials & Radicals',
    instructionalPurpose: 'review',
    gradingPurpose: 'test',
    essentialQuestion: 'How do the structure of a polynomial and the properties of exponents decide how I factor, divide, simplify and solve?',
    instructions: 'Work through every review task and earn at least 80% to unlock the Test. The Test has 15 questions. Every student gets their own version, and you may use a scientific calculator. There are no hints on the Test. If your released Test score is below 70, do your Corrections, then take the Retest. A Retest can raise your grade to at most 70 and never lowers it.',
    teacherNotes: 'Unit test over this folder (lessons 1–5): factoring (A2.7E), synthetic and long division with the Remainder and Factor Theorems (A2.7C, A2.7D), radical expressions and rational exponents (A2.7G), and radical, rational-exponent and cube-root equations (A2.7H, A2.4F, A2.4G, A2.6B). Review: 19 tasks, one or more per Test target plus a modeling task (divisions on the Polynomial Workshop), each worked in stages with three hints, a back-up step and a worked solution; 80% review mastery unlocks the Test. Test: 15 secure questions issued by the server, one per target, a separate version for each student, with no hints and a scientific calculator. Take-home: leave the Test day unset and the Test stays open. A student who is absent simply takes it later, as the original Test, with no cap. Corrections: generated for each student who scores below 70 once you release the Test, using parallel questions on the standards they missed, with feedback, hints from the second miss and a worked solution; they are required before the Retest. Retest (make-up): 70% targeted at missed standards and 30% anchor skills; recorded grade = max(Test, min(Retest, 70)). The families need the Cloud Functions deploy that ships functions/seeds/secureAssessments/algebra2_honors_polynomials_radicals_test.json; see this folder’s README.',
  },
  variantPolicy: { mode: 'personalized' },
  assessmentPolicy: {
    mode: 'testCycle',
    passingScore: 70,
    review: { required: true, minimumMastery: 80 },
    corrections: { requiredForRetest: true },
    retest: { maxRecordedGrade: 70 },
  },
  testBlueprint: {
    blueprintId: 'algebra2-honors-polynomials-radicals-unit-test-v1',
    version: 1,
    title: 'Algebra II Honors Unit Test — Polynomials, Radicals & Rational Exponents',
    courseId: 'algebra2',
    calculatorMode: 'scientific',
    targets: TARGETS.map(([id, label, standard, dok, band, anchor, familyIds]) => ({
      targetId: `a2h-pr-${id}`,
      label,
      alignmentKey: `texas:${standard}`,
      dok,
      difficultyBand: band,
      representation: 'symbolic',
      questionCount: 1,
      weight: 1,
      anchor,
      familyIds,
    })),
  },
  sections: [REVIEW_SECTION],
});

const text = (value) => `${JSON.stringify(value, null, 2)}\n`;

export const OUTPUTS = () => [[ASSIGNMENT_PATH, text(buildAssignment())], [BANK_PATH, text(buildBank())]];

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  let stale = 0;
  for (const [relative, content] of OUTPUTS()) {
    const file = path.join(ROOT, relative);
    if (check) {
      let current = null;
      try { current = readFileSync(file, 'utf8'); } catch { /* missing */ }
      if (current !== content) { stale += 1; console.error(`stale: ${relative}`); }
    } else {
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, content);
      console.log(`wrote ${relative}`);
    }
  }
  if (stale) process.exit(1);
}
