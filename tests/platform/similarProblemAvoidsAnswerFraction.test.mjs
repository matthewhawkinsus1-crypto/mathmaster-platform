/*
 * A worked sibling beside a regression question must not state that question's
 * answer. The leak check (hintRevealsAnswer) reads an answer such as 4.9 also as
 * its simplest fraction, 49/10, and searches for it as plain text. So it finds
 * 49/10 inside b = 2349/107. No student can read 4.9 there: it is a match inside
 * a longer number, not a leak. But the family's guard did not know the fraction
 * spelling, so whether supportFamily_dataAndModels.test.mjs met such a sibling
 * depended on which one the search happened to stop at.
 *
 * Every item here is a fixed draw (`similar-fraction|<family>|0` to `|59`) of
 * the six regression families in the Algebra I and II Path banks, each with
 * sibling seeds 1 to 5: 1,800 siblings. The answer is fitted here, from the
 * question's own points, with whole-number sums.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hintRevealsAnswer } from '../../functions/shared/pathSolutionSupport.mjs';
import { generatePathInstanceWithRetries } from '../../functions/shared/pathQuestionGeneration.mjs';
import { buildSimilarWorkedExample } from '../../src/platform/supports/workedExample/similarProblem.js';

const DRAWS = 60;
const SEEDS = 5;
const families = ['algebra1', 'algebra2'].flatMap((course) => JSON.parse(readFileSync(new URL(`../../functions/seeds/pathQuestionBank/${course}_pathQuestionBank_seed.json`, import.meta.url), 'utf8')).documents)
  .filter((family) => /_v2_linear-regression-/.test(family.id));

/** The slope, intercept and prediction of the least-squares line. */
const answersOf = (question) => {
  const points = question.points || question.sourceData;
  const [xs, ys] = [0, 1].map((at) => points.map((point) => Number(Array.isArray(point) ? point[at] : point[at ? 'y' : 'x'])));
  const total = (values) => values.reduce((sum, value) => sum + value, 0);
  const n = points.length;
  const slope = (n * total(xs.map((x, i) => x * ys[i])) - total(xs) * total(ys)) / (n * total(xs.map((x) => x * x)) - total(xs) ** 2);
  const intercept = (total(ys) - slope * total(xs)) / n;
  const at = Number(question.predictionX);
  return [slope, intercept, ...(Number.isFinite(at) ? [slope * at + intercept] : [])];
};
/** 4.9 → "49/10"; nothing for a whole number or a value with no short fraction. */
const fractionOf = (value) => {
  for (let below = 1; below <= 100; below += 1) {
    const above = Math.round(value * below);
    if (Math.abs(above / below - value) < 1e-9) return below === 1 ? [] : [`${above}/${below}`];
  }
  return [];
};

test('no worked sibling of a regression question matches the fraction spelling of its answer', () => {
  assert.equal(families.length, 6, families.map((family) => family.id).join(', '));
  const matched = [];
  const seen = { siblings: 0, withheld: 0, withFraction: 0 };
  for (const family of families) {
    for (let draw = 0; draw < DRAWS; draw += 1) {
      const { question } = generatePathInstanceWithRetries(family, `similar-fraction|${family.id}|${draw}`);
      const fractions = answersOf(question).flatMap(fractionOf);
      if (fractions.length) seen.withFraction += 1;
      for (let seed = 1; seed <= SEEDS; seed += 1) {
        seen.siblings += 1;
        const sibling = buildSimilarWorkedExample(question, { seed });
        if (!sibling) { seen.withheld += 1; continue; }
        const shown = [sibling.prompt, ...sibling.steps, sibling.answer].find((part) => hintRevealsAnswer(part, fractions));
        if (shown) matched.push(`${family.id} draw ${draw} seed ${seed}: ${fractions.join(', ')} in "${shown}"`);
      }
    }
  }
  assert.deepEqual(matched.slice(0, 5), [], `${matched.length} siblings match`);
  // 40 before the four Algebra I regression families got tolerances of their own
  // (docs/plans/switch-ledger/notes/path-bank-regression-tolerance.md). A sibling
  // is withheld when its answer states a number this question would accept. Four
  // questions accept fewer numbers now, so their 20 siblings are safe to show. The
  // 20 left are four questions of the clean family, whose settings did not change.
  assert.deepEqual(seen, { siblings: 1800, withheld: 20, withFraction: 240 });
});

test('nor the fraction spelling of an intercept or a prediction', () => {
  // The bank's own matches are all on the slope. Raising every point of a line by
  // tenths leaves the slope alone and gives the other two answers a fraction.
  const matched = [];
  let siblings = 0;
  for (const family of families) {
    for (let draw = 0; draw < 6; draw += 1) {
      const { question: drawn } = generatePathInstanceWithRetries(family, `similar-fraction|${family.id}|${draw}`);
      for (const tenths of [3, 15, 29]) {
        const key = drawn.points ? 'points' : 'sourceData';
        const lift = (y) => Number((Number(y) + tenths / 10).toFixed(1));
        const question = { ...drawn, [key]: drawn[key].map((point) => (Array.isArray(point) ? [point[0], lift(point[1])] : { ...point, y: lift(point.y) })) };
        const [slope, ...others] = answersOf(question);
        const fractions = others.flatMap(fractionOf).filter((fraction) => !fractionOf(slope).includes(fraction));
        for (let seed = 1; seed <= SEEDS; seed += 1) {
          siblings += 1;
          const sibling = buildSimilarWorkedExample(question, { seed });
          const shown = sibling && [sibling.prompt, ...sibling.steps, sibling.answer].find((part) => hintRevealsAnswer(part, fractions));
          if (shown) matched.push(`${family.id} draw ${draw} +${tenths / 10} seed ${seed}: ${fractions.join(', ')} in "${shown}"`);
        }
      }
    }
  }
  assert.equal(siblings, 540);
  assert.deepEqual(matched.slice(0, 5), [], `${matched.length} siblings match`);
});
