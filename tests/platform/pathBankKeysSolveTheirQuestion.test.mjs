// ASVAB families whose key was wrong, or not the only right choice, in every version a student could get
// (the content-quality check, 2026-12-22: M90 and M91). Each is drawn
// through the server's own issue and grading functions and solved again here
// from the words and numbers the student reads, never from the template.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');
const documentsOf = (bank) => {
  const parsed = require(`../../functions/seeds/pathQuestionBank/${bank}_pathQuestionBank_seed.json`);
  return Array.isArray(parsed) ? parsed : parsed.documents || parsed.items || parsed.questions;
};

const SEEDS = 120;
/** Every different item in SEEDS draws: { prompt, options: [{ label, right }], review }. */
const issued = async (bank, id) => {
  const template = documentsOf(bank).find((document) => document.id === id);
  assert.ok(template, `${id} is in the ${bank} bank`);
  const seen = new Map();
  for (let seat = 0; seat < SEEDS; seat += 1) {
    const { question } = await mathPath.instantiateQuestion(template, `seat-${seat}`);
    assert.ok(question, `${id} draws at seat ${seat}`);
    const plan = await mathPath.buildIssuePlan(question);
    assert.ok(plan.issuable, `${id}: ${plan.reason}`);
    const shown = mathPath.buildSanitizedQuestion(question, { questionInstanceId: `item-${seat}` });
    const field = shown.responseFields[0];
    const choices = field.choices?.length ? field.choices : shown.choices;
    const options = [];
    for (const choice of choices) {
      const result = await mathPath.gradeResponse(plan.privateGrading, { responses: { [field.id]: choice.id } });
      options.push({ label: choice.label, right: result.isCorrect === true });
    }
    seen.set(JSON.stringify([shown.prompt, options]), { prompt: shown.prompt, options, review: question.solutionReview });
  }
  const items = [...seen.values()];
  assert.ok(items.length >= 25, `${id}: only ${items.length} different items in ${SEEDS} draws`);
  return items;
};

/** The server accepts exactly the options `isTrue` holds for, and there is one. */
const acceptsOnlyTheTruth = (item, isTrue) => {
  const truths = item.options.filter((option) => isTrue(option.label)).map((option) => option.label);
  const accepted = item.options.filter((option) => option.right).map((option) => option.label);
  assert.equal(truths.length, 1, `exactly one true option: ${item.prompt} ${JSON.stringify(item.options)}`);
  assert.deepEqual(accepted, truths, `the server accepts the true option: ${item.prompt}`);
};

const integer = (label) => {
  const match = /^\$(-?\d+)\$$/.exec(label);
  assert.ok(match, `an integer option: ${label}`);
  return Number(match[1]);
};

test('ASVAB 8.8C, solve across a bracket: the key is the number that solves the printed equation', async () => {
  for (const item of await issued('asvab', 'mm_asvab_mk_8_8C_solve_across_a_bracket')) {
    const [, a, b, c, d] = /^Solve \$(\d+)x \+ (\d+) = (\d+)\(x - (\d+)\)\$\.$/.exec(item.prompt).map(Number);
    acceptsOnlyTheTruth(item, (label) => a * integer(label) + b === c * (integer(label) - d));
    assert.equal(new Set(item.options.map((option) => option.label)).size, 4, 'four different options');
    // The answer the solution prints is the same number.
    const x = (b + c * d) / (c - a);
    assert.equal(item.review.answerSummary, `$x = ${x}$.`);
  }
});

test('ASVAB 6.2D, least of four negatives: the key is the smallest of the four values', async () => {
  const value = (label) => {
    const fraction = /^\$-\\frac\{(\d+)\}\{(\d+)\}\$$/.exec(label);
    return fraction ? -Number(fraction[1]) / Number(fraction[2]) : integer(label);
  };
  for (const item of await issued('asvab', 'mm_asvab_mk_6_2D_least_of_four_negatives')) {
    const least = Math.min(...item.options.map((option) => value(option.label)));
    acceptsOnlyTheTruth(item, (label) => value(label) === least);
    // "-F is a little below -a": the solution's own sentence is true.
    const [, fraction, whole] = /^(\$-\\frac\{\d+\}\{\d+\}\$) is a little below (\$-\d+\$)\.$/.exec(item.review.reasoning[0]);
    assert.ok(value(fraction) < value(whole), item.review.reasoning[0]);
  }
});

test('ASVAB 7.10C, situation for a two-step equation: only the marked story leads to the printed equation', async () => {
  const money = String.raw`\$\\\$(\d+)\$`;
  // Each story as the equation it leads to, [each, once, total]: each * x + once = total.
  // A story with no unknown that is multiplied, or one not listed here, has none.
  const stories = [
    [`^A repair costs ${money} to come out plus ${money} an hour, and the bill came to ${money}\\. How many hours were worked\\?$`, ([once, each, total]) => [each, once, total]],
    [`^A repair bill of ${money} was cut by ${money} and then split into ${money} payments\\. How many payments\\?$`, ([total, once, each]) => [each, once, total]],
    [`^A repair bill of ${money} was raised by ${money} and then split into ${money} payments\\. How many payments\\?$`, ([total, once, each]) => [each, -once, total]],
    [`^A repair costs ${money} an hour for (\\d+) hours\\. What is the bill\\?$`, () => null],
  ].map(([pattern, read]) => [new RegExp(pattern), read]);
  const equationOf = (label) => {
    const story = stories.find(([pattern]) => pattern.test(label));
    assert.ok(story, `a story this test can read: ${label}`);
    return JSON.stringify(story[1](story[0].exec(label).slice(1).map(Number)));
  };
  for (const item of await issued('asvab', 'mm_asvab_ar_7_10C_situation_for_a_two_step_equation')) {
    const printed = /^Which situation is described by \$(\d+)x \+ (\d+) = (\d+)\$\?$/.exec(item.prompt).slice(1).map(Number);
    acceptsOnlyTheTruth(item, (label) => equationOf(label) === JSON.stringify(printed));
  }
});
