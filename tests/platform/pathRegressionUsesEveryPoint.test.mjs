// "Use ALL the data": four Algebra I regression families refuse the line
// through only the first and last points, and take the least-squares line
// (the content-quality check, 2026-12-22, row M47). Without tolerances of
// their own the families had the lab's typed-fit defaults (slope 0.2 or 12%,
// intercept 0.8, prediction 8%), wide enough to take the very line that
// error-two-points exists to correct.
//
// EVERY version is graded, not a sample: each value of each parameter of the
// template, through the server's own issue and grading functions. The two lines
// are worked out here from the points the item shows.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { buildSimilarWorkedExample } from '../../src/platform/supports/workedExample/similarProblem.js';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');
const parsed = require('../../functions/seeds/pathQuestionBank/algebra1_pathQuestionBank_seed.json');
const documents = Array.isArray(parsed) ? parsed : parsed.documents || parsed.items || parsed.questions;

const FAMILIES = ['noisy', 'interpolation', 'context-extrapolation', 'error-two-points']
  .map((name) => `mm_A_4C_v2_linear-regression-${name}`);

/** One template per authored variant (or the family itself), each version of it pinned. */
const everyVersion = (template) => (template.variants?.length ? template.variants : [{}]).flatMap((variant) => {
  const { variants: unused, ...base } = template;
  const one = { ...base, ...variant };
  return Object.entries(one.generator.parameters).reduce((rows, [name, { type, min, max }]) => {
    assert.equal(type, 'int', `${one.id}: ${name} is a range of whole numbers`);
    return rows.flatMap((row) => Array.from({ length: max - min + 1 }, (_, step) => ({ ...row, [name]: { type, min: min + step, max: min + step } })));
  }, [{}]).map((parameters) => ({ ...one, generator: { ...one.generator, parameters } }));
});

const leastSquares = (points) => {
  const n = points.length;
  const [mx, my] = [0, 1].map((at) => points.reduce((sum, point) => sum + point[at], 0) / n);
  const m = points.reduce((sum, [x, y]) => sum + (x - mx) * (y - my), 0) / points.reduce((sum, [x]) => sum + (x - mx) ** 2, 0);
  return { m, b: my - m * mx };
};
const throughEnds = (points) => {
  const [[x0, y0], [x1, y1]] = [points[0], points.at(-1)];
  const m = (y1 - y0) / (x1 - x0);
  return { m, b: y0 - m * x0 };
};
const tenth = (value) => Number(value.toFixed(1));
const hundredth = (value) => Number(value.toFixed(2));

for (const id of FAMILIES) {
  test(`${id}: every version refuses the two-point line and takes the regression line`, async () => {
    const template = documents.find((document) => document.id === id);
    assert.ok(template, `${id} is in the bank`);
    const versions = everyVersion(template);
    assert.ok(versions.length >= 80, `${versions.length} versions`);
    for (const version of versions) {
      const { question } = await mathPath.instantiateQuestion(version, 'one');
      assert.ok(question, `${id} draws ${JSON.stringify(version.generator.parameters)}`);
      const plan = await mathPath.buildIssuePlan(question);
      assert.ok(plan.issuable, plan.reason);
      const points = question.points.map((point) => (Array.isArray(point) ? point : [point.x, point.y]).map(Number));
      const x = Number(question.predictionX);
      const xs = points.map(([value]) => value);
      const predictionType = x < Math.min(...xs) || x > Math.max(...xs) ? 'extrapolation' : 'interpolation';
      const grade = ({ m, b }, y = m * x + b) => mathPath.gradePathToolResponse(plan.privateGrading, {
        raw: { m: String(m), b: String(b), predictionX: String(x), predictionY: String(y), predictionType },
      });
      const at = `${id} ${JSON.stringify(points)}`;
      const fitted = leastSquares(points);
      const ends = throughEnds(points);
      assert.ok(Math.abs(fitted.m - ends.m) > 0.09 || Math.abs(fitted.b - ends.b) > 0.09, `the two lines differ: ${at}`);

      const wrong = await grade(ends);
      assert.equal(wrong.isCorrect, false, `the line through the first and last points: ${at}`);
      assert.equal(wrong.parts.fit, false, `the fit itself is refused: ${at}`);

      assert.equal((await grade(fitted)).isCorrect, true, `the regression line: ${at}`);
      // Each of the three settings on its own: one number off, the others right.
      const y = fitted.m * x + fitted.b;
      assert.equal((await grade({ m: fitted.m + 0.1, b: fitted.b }, y)).parts.fit, false, `slope 0.1 off: ${at}`);
      assert.equal((await grade({ m: fitted.m, b: fitted.b + 0.1 }, y)).parts.fit, false, `intercept 0.1 off: ${at}`);
      assert.equal((await grade(fitted, y + 0.3)).parts.prediction, false, `prediction 0.3 off: ${at}`);
      // As a student writes it: coefficients to the hundredth, and to the tenth
      // where the calculator shows no more; the prediction to the tenth.
      const rounded = { m: hundredth(fitted.m), b: hundredth(fitted.b) };
      assert.equal((await grade(rounded)).isCorrect, true, `to the hundredth: ${at}`);
      assert.equal((await grade(rounded, tenth(rounded.m * x + rounded.b))).isCorrect, true, `prediction to the tenth: ${at}`);
      if (points.length === 5) assert.equal((await grade({ m: tenth(fitted.m), b: tenth(fitted.b) })).isCorrect, true, `to the tenth: ${at}`);
    }
  });
}

// The tolerances also decide which worked examples may stand beside a question:
// one whose answer states a number the question accepts is withheld. Narrower
// tolerances withhold fewer, so each example shown is held to the server's marking.
test('no number in a worked example\'s answer is accepted as an answer to the question beside it', async () => {
  let shown = 0;
  for (const id of FAMILIES) {
    const template = documents.find((document) => document.id === id);
    for (let draw = 0; draw < 60; draw += 1) {
      const { question } = await mathPath.instantiateQuestion(template, `similar-fraction|${id}|${draw}`);
      const { privateGrading } = await mathPath.buildIssuePlan(question);
      const points = question.points.map((point) => (Array.isArray(point) ? point : [point.x, point.y]).map(Number));
      const x = Number(question.predictionX);
      const { m, b } = leastSquares(points);
      const xs = points.map(([value]) => value);
      const predictionType = x < Math.min(...xs) || x > Math.max(...xs) ? 'extrapolation' : 'interpolation';
      const partsOf = async (raw) => (await mathPath.gradePathToolResponse(privateGrading, {
        raw: { m: String(m), b: String(b), predictionX: String(x), predictionY: String(m * x + b), predictionType, ...raw },
      })).parts;
      const right = await partsOf({});
      assert.ok(right.fit && right.prediction, `${id} draw ${draw}: the question's own answers are accepted`);
      const numbers = new Set();
      for (let seed = 1; seed <= 5; seed += 1) {
        const example = buildSimilarWorkedExample(question, { seed });
        assert.ok(example, `${id} draw ${draw} seed ${seed}: an example`);
        shown += 1;
        for (const [found] of example.answer.matchAll(/\d+(?:\.\d+)?/g)) [found, `-${found}`].forEach((number) => numbers.add(number));
      }
      for (const number of numbers) {
        const at = `${id} draw ${draw}: ${number}`;
        assert.equal((await partsOf({ m: number })).fit, false, `${at} as the slope`);
        assert.equal((await partsOf({ b: number })).fit, false, `${at} as the intercept`);
        assert.equal((await partsOf({ predictionY: number })).prediction, false, `${at} as the prediction`);
      }
    }
  }
  assert.equal(shown, 1200);
});
