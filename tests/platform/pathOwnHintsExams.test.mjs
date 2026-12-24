/*
 * EXAM MY MATH PATH: EACH QUESTION FAMILY HAS A HINT OF ITS OWN.
 *
 * About 700 SAT, ACT and TSIA2 families shared a few sentences that fitted
 * none of them. Each now names its own first move (content fixes, hints for
 * the exam banks). ASVAB is not counted: its few shared hints fit.
 *
 *   - no family is left on a sentence shared by four or more, past the count below
 *   - no hint of a family's own holds its question's answer, on any draw tried here
 *
 * Word limits are checked for the whole platform by `npm run check:writing`.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { effectivePathVariants, generatePathInstanceWithRetries, hasPathGenerator } from '../../functions/shared/pathQuestionGeneration.mjs';
import { hintRevealsAnswer } from '../../functions/shared/pathSolutionSupport.mjs';

/** Families still on a shared sentence. It only goes down. */
const STILL_SHARED = 0;
const DRAWS = 30;

/**
 * The hint holds a number that can equal the answer by chance: a unit fact, or
 * a number the question itself shows. It does not tell the student the answer.
 */
const SAME_NUMBER_BY_CHANCE = new Set([
  'mm_tsia2_gsr_atr_8_v21',
  'mm_tsia2_gsr_mc_1_v21',
  'mm_tsia2_gsr_mc_2_v21',
  'mm_sat_A_2C_5_table_parameter_v21',
  'mm_sat_A_2C_8_standard_form_parameter_from_table_v21',
  'mm_sat_A_2E_8_parallel_x_intercept_v21',
  'mm_sat_A_5A_5_reverse_constant_v21',
  'mm_sat_A_5B_challenge_3_parameter_v21',
]);

const families = ['act', 'tsia2', 'digitalSAT'].flatMap((bank) => (
  JSON.parse(readFileSync(new URL(`../../seed/pathQuestionBank/${bank}_pathQuestionBank_seed.json`, import.meta.url), 'utf8')).documents
)).filter((family) => family.active !== false);
const holders = new Map();
families.forEach((family) => new Set(family.supportHints || []).forEach((hint) => holders.set(hint, (holders.get(hint) || 0) + 1)));
const isShared = (hint) => holders.get(hint) >= 4;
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

test('an exam family has a hint of its own, not a shared sentence', () => {
  const shared = families.filter((family) => !family.supportHints?.length || family.supportHints.every(isShared));
  assert.equal(shared.length, STILL_SHARED, shared.slice(0, 5).map((family) => family.id).join(', '));
});

test('no hint of its own holds the answer to the question', () => {
  const found = [];
  families.filter((family) => !SAME_NUMBER_BY_CHANCE.has(family.id)).forEach((family) => drawsOf(family).forEach((question) => {
    (question.supportHints || []).filter((hint) => !isShared(hint)).forEach((hint) => {
      const answer = answersOf(question).find((value) => hintRevealsAnswer(plain(hint), [value]));
      if (answer) found.push(`${family.id} shows "${hint}", and its answer is ${answer}`);
    });
  }));
  assert.deepEqual([...new Set(found)], []);
});
