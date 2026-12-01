import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import radicalWorkshopGrader, {
  RADICAL_WORKSHOP_MESSAGES,
  radicalWorkshopAnswer,
  radicalWorkshopFixList,
  radicalWorkshopWork,
} from '../../functions/shared/serverGrading/tools/radicalWorkshop.mjs';
import declaration from '../../functions/shared/serverGrading/declarations/radicalWorkshop.mjs';
import { GRADING_AUTHORITY, GRADING_MANIFEST } from '../../functions/shared/serverGrading/gradingManifest.mjs';
import { resolveToolMode } from '../../functions/shared/serverGrading/toolGraderDefinition.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { attemptInputsFromGrading } from '../../functions/shared/serverGrading/gradingResult.mjs';
import { boundToolWork, buildToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { recordQuestionAttempt } from '../../functions/shared/attemptPolicy.mjs';
import { RADICAL_WORKSHOP_MODES, emptyRadicalWork, readRadicalWorkshopQuestion, validateRadicalWorkshopQuestion } from '../../functions/shared/toolMath/radicalWorkshop/radicalWorkshopModel.mjs';
import { readMonomial, sameValue, simplestRadical } from '../../functions/shared/toolMath/radicalWorkshop/radicalMath.mjs';
import { gradeToolCheck } from '../../src/tools/shared/sharedToolGrading.js';
import { executableSource, region } from '../platform/helpers/sourceContract.mjs';

/*
 * THE RADICAL WORKSHOP IS MARKED BY ONE SHARED GRADER, ON BOTH SIDES.
 * docs/platform/RADICAL_EXPRESSIONS_TOOL.md §4–5.
 *
 * The browser's Check (gradeToolCheck) and the server's ingestion
 * (gradeServerResponse, fed the exact tool response the browser produced) must
 * reach the same verdict, completeness, score and parts for every view; every
 * equal way of writing a simplest answer is right; every "not simplest" case
 * and every adversarial wrong answer is wrong, with the message that names why.
 */

const COMPONENT = 'src/tools/radicalWorkshop/RadicalWorkshop.jsx';
const code = executableSource(fs.readFileSync(COMPONENT, 'utf8'));

const q = (fields = {}) => ({ type: 'radicalWorkshop', ...fields });

/** Grade through the browser path and the server path; assert they agree exactly. */
const grade = (question, work) => {
  const browser = gradeToolCheck(radicalWorkshopGrader, question, work);
  assert.ok(browser.toolResponse, 'the browser path always produces a tool response for the server');
  const server = gradeServerResponse({ question, response: JSON.parse(JSON.stringify(browser.toolResponse)) });
  assert.equal(server.graded, browser.graded, 'graded');
  assert.equal(server.isCorrect, browser.isCorrect, 'isCorrect');
  assert.equal(server.isComplete, browser.isComplete, 'isComplete');
  assert.equal(server.score, browser.score, 'score');
  assert.deepEqual(server.parts, browser.parts, 'parts');
  if (!browser.graded) assert.equal(server.reason, browser.reason, 'ungraded reason');
  return { ...browser, mode: server.mode, serverReason: server.reason };
};
const failed = (result) => result.parts.filter((part) => part.isComplete && !part.isCorrect).map((part) => part.id);
const fixKeys = (question, work) => radicalWorkshopFixList(question, work).map((line) => line.key);

/* ------------------------------------------------------------------ */
/* declaration, routing, wiring                                        */
/* ------------------------------------------------------------------ */

test('every view is declared shared-server, contract v1, default simplify; the model routes the same modes', () => {
  assert.equal(GRADING_MANIFEST.radicalWorkshop, declaration);
  assert.equal(declaration.contractVersion, 1);
  assert.equal(declaration.defaultMode, 'simplify');
  assert.deepEqual(Object.keys(declaration.modes).sort(), [...RADICAL_WORKSHOP_MODES].sort());
  for (const [mode, entry] of Object.entries(declaration.modes)) assert.equal(entry.authority, GRADING_AUTHORITY.SHARED_SERVER, mode);
  assert.deepEqual(Object.keys(radicalWorkshopGrader.modeGraders).sort(), [...RADICAL_WORKSHOP_MODES].sort());
  assert.deepEqual([...radicalWorkshopGrader.problems], []);
});

test('declared mode resolution reproduces the screen routing, including padded, mis-cased and non-string modes', () => {
  // RadicalWorkshop.jsx renders model.mode, which resolveRadicalWorkshopMode reads by exact match.
  const router = region(code, 'export default function RadicalWorkshop', '\n}', 'router');
  assert.match(router, /model\.mode === 'toExponent'/);
  assert.match(router, /model\.mode === 'toRadical'/);
  assert.match(router, /else body = <Simplify /, 'anything else is Simplify');
  const screen = (question) => (['toExponent', 'toRadical'].includes(question.mode) ? question.mode : 'simplify');
  for (const mode of [undefined, '', null, 'simplify', 'toExponent', 'toRadical', ' toRadical ', 'ToRadical', 3, ['toExponent'], 'constructor', 'combine']) {
    assert.equal(resolveToolMode(declaration, { mode }), screen({ mode }), `mode ${JSON.stringify(mode)}`);
  }
  const padded = grade(q({ mode: ' toExponent ', radicand: '72' }), { perfect: '36', leftover: '2', outside: '6', inside: '2' });
  assert.equal(padded.mode, 'simplify');
  assert.equal(padded.isCorrect, true);
});

test('the component grades its Check through its own shared grader and reports the same work', () => {
  assert.match(code, /from '\.\.\/\.\.\/\.\.\/functions\/shared\/serverGrading\/tools\/radicalWorkshop\.mjs';/);
  assert.doesNotMatch(code, /toolGraders\.mjs|serverResponseGrading\.mjs/, 'only its own grader (startup bundle)');
  const hook = region(code, 'function useWorkshopCheck(', '\n}', 'the check hook');
  assert.match(hook, /useReportToolWork\(work\);/);
  assert.match(hook, /gradeToolCheck\(radicalWorkshopGrader, questionData, work\)/);
  assert.match(hook, /submit\(\{ isCorrect: result\.isCorrect, score: result\.score \}, work, \{ mode, parts: result\.parts \}\)/);
  for (const view of ['Simplify', 'ToExponent', 'ToRadical']) {
    assert.match(region(code, `function ${view}(`, '\n}', view), /useWorkshopCheck\(\{/, `${view} checks through the hook`);
  }
});

/* ------------------------------------------------------------------ */
/* simplify                                                            */
/* ------------------------------------------------------------------ */

const SIMPLIFY = q({ mode: 'simplify', index: 2, coefficient: 3, radicand: '72x^5y^2' });
const RIGHT = { perfect: '36x^4y^2', leftover: '2x', outside: '18x^2|y|', inside: '2x' };

test('simplify: right work, written every simplest way, is right', () => {
  const forms = [
    RIGHT,
    { perfect: 'y^2·36x^4', leftover: 'x·2', outside: '|y|·18x²', inside: '2·x' },
    { perfect: '36 * x^4 * y^2', leftover: '2 x', outside: '18 x^2 abs(y)', inside: 'x2' },
    { perfect: '36x⁴y²', leftover: '2x', outside: 'x^2|y|18', inside: '2x' },
    { perfect: '(6x^2y)^2', leftover: '2x', outside: '18x^{2}\\left|y\\right|', inside: '2x' },
    { perfect: '36x^4y^2', leftover: '2x', outside: '18x^2 |y|', inside: ' 2x ' },
  ];
  for (const work of forms) {
    const result = grade(SIMPLIFY, work);
    assert.equal(result.isCorrect, true, JSON.stringify(work));
    assert.equal(result.score, 1);
  }
});

test('simplify: numeric radicands, cube roots, a negative radicand, a perfect power, no factor step', () => {
  const cases = [
    [q({ radicand: '72' }), { perfect: '36', leftover: '2', outside: '6', inside: '2' }],
    [q({ index: 3, radicand: '54' }), { perfect: '27', leftover: '2', outside: '3', inside: '2' }],
    [q({ index: 3, radicand: '-54x^4' }), { perfect: '-27x^3', leftover: '2x', outside: '-3x', inside: '2x' }],
    [q({ index: 3, radicand: '-54x^4' }), { perfect: '27x^3', leftover: '-2x', outside: '-3x', inside: '2x' }],
    [q({ radicand: '49x^2' }), { perfect: '49x^2', leftover: '1', outside: '7|x|', inside: '1' }],
    [q({ radicand: '49x^2', assumePositive: true }), { perfect: '49x^2', leftover: '1', outside: '7x', inside: '1' }],
    [q({ radicand: '2x' }), { perfect: '1', leftover: '2x', outside: '1', inside: '2x' }],
    [q({ radicand: '48n^2', factorStep: false }), { outside: '4|n|', inside: '3' }],
    [q({ radicand: 'x^6y' }), { perfect: 'x^6', leftover: 'y', outside: '|x^3|', inside: 'y' }],
    [q({ radicand: 'x^6y' }), { perfect: 'x^6', leftover: 'y', outside: '|x|^3', inside: 'y' }],
    [q({ radicand: 'x^3' }), { perfect: 'x^2', leftover: 'x', outside: 'x', inside: 'x' }],
    [q({ index: 3, radicand: '16a^7b^3' }), { perfect: '8a^6b^3', leftover: '2a', outside: '2a^2b', inside: '2a' }],
  ];
  for (const [question, work] of cases) {
    const result = grade({ ...question, mode: 'simplify' }, work);
    assert.equal(result.isCorrect, true, `${question.radicand} ${JSON.stringify(work)}: ${radicalWorkshopFixList(question, work).map((line) => line.text)}`);
  }
});

test('simplify: "not simplest" is wrong, and the message names the condition that fails', () => {
  const cases = [
    // S2: a perfect square left inside (√72 → 3√8 is equal, not simplest)
    [q({ radicand: '72', factorStep: false }), { outside: '3', inside: '8' }, 'perfectFactorInside'],
    [q({ radicand: '72', factorStep: false }), { outside: '2', inside: '18' }, 'perfectFactorInside'],
    [q({ radicand: '72', factorStep: false }), { outside: '1', inside: '72' }, 'perfectFactorInside'],
    // S3: a variable inside with an exponent at or above the index
    [SIMPLIFY, { ...RIGHT, outside: '18x|y|', inside: '2x^3' }, 'variableInside'],
    [q({ index: 3, radicand: '16a^7b^3', factorStep: false }), { outside: '2a^2', inside: '2ab^3' }, 'variableInside'],
    // S4: a missing absolute value (√(x²y) taken out as x)
    [SIMPLIFY, { ...RIGHT, outside: '18x^2y' }, 'absMissing'],
    [q({ radicand: '49x^2', factorStep: false }), { outside: '7x', inside: '1' }, 'absMissing'],
    // S5: an absolute value that is not needed
    [SIMPLIFY, { ...RIGHT, outside: '18|x^2||y|' }, 'absExtra'],
    [q({ radicand: '49x^2', assumePositive: true, factorStep: false }), { outside: '7|x|', inside: '1' }, 'absExtra'],
    [q({ index: 3, radicand: '-54x^4', factorStep: false }), { outside: '-3|x|', inside: '2x' }, 'absExtra'],
    [SIMPLIFY, { ...RIGHT, inside: '2|x|' }, 'absExtra'],
    // a negative sign left inside a cube root
    [q({ index: 3, radicand: '-54x^4', factorStep: false }), { outside: '3x', inside: '-2x' }, 'negativeInside'],
    // equal on the map but written with a fractional exponent
    [q({ radicand: '72', factorStep: false }), { outside: '6', inside: '2^(1)' }, null],
    [q({ radicand: '72', factorStep: false }), { outside: '6·2^(1/2)', inside: '1' }, 'resultWhole'],
  ];
  for (const [question, work, key] of cases) {
    const result = grade({ ...question, mode: 'simplify' }, work);
    if (key === null) { assert.equal(result.isCorrect, true, JSON.stringify(work)); continue; }
    assert.equal(result.isCorrect, false, JSON.stringify(work));
    assert.ok(failed(result).includes('result'), JSON.stringify(work));
    assert.ok(fixKeys(question, work).includes(key), `${JSON.stringify(work)} → ${fixKeys(question, work)} (wanted ${key})`);
  }
});

test('simplify: adversarial wrong answers are wrong, each with the likely mistake named', () => {
  const cases = [
    // halved instead of rooted: √36 → 18
    [SIMPLIFY, { ...RIGHT, outside: '54x^2|y|' }, 'dividedNotRooted'],
    // the coefficient already outside dropped
    [SIMPLIFY, { ...RIGHT, outside: '6x^2|y|' }, 'coefficientDropped'],
    // a cube root treated as a square root: ∛54 → 3√6
    [q({ index: 3, radicand: '54', factorStep: false }), { outside: '3', inside: '6' }, 'cubeAsSquare'],
    // the exponent subtracted, not divided: √x⁵ → x³√x
    [SIMPLIFY, { ...RIGHT, outside: '18x^3|y|', inside: '2' }, 'variableMismatch'],
    // the leftover multiplied wrong / any other number
    [SIMPLIFY, { ...RIGHT, outside: '9x^2|y|', inside: '3x' }, 'numberMismatch'],
    // equal but not simplest: 9√8 is 18√2
    [SIMPLIFY, { ...RIGHT, outside: '9x^2|y|', inside: '8x' }, 'perfectFactorInside'],
    [SIMPLIFY, { ...RIGHT, outside: '-18x^2|y|' }, 'numberMismatch'],
    // the radicand's sum, not its product (√12 + √27 style: 6 + 2)
    [q({ radicand: '72', factorStep: false }), { outside: '8', inside: '1' }, 'numberMismatch'],
    // a square root of a negative inside
    [q({ radicand: '72', factorStep: false }), { outside: '-6', inside: '-2' }, 'notReal'],
    // the answer typed into the wrong slots
    [q({ radicand: '72', factorStep: false }), { outside: '2', inside: '6' }, 'numberMismatch'],
  ];
  for (const [question, work, key] of cases) {
    const result = grade({ ...question, mode: 'simplify' }, work);
    assert.equal(result.isCorrect, false, JSON.stringify(work));
    assert.ok(fixKeys(question, work).includes(key), `${JSON.stringify(work)} → ${fixKeys(question, work)} (wanted ${key})`);
  }
});

test('simplify: the factor step needs a valid split with the LARGEST perfect power', () => {
  const cases = [
    [{ ...RIGHT, perfect: '4x^4y^2', leftover: '18x' }, 'notLargest'],
    [{ ...RIGHT, perfect: '36x^4y^2', leftover: '3x' }, 'factorProduct'],
    [{ ...RIGHT, perfect: '72x^4y^2', leftover: 'x' }, 'notPerfectNumber'],
    [{ ...RIGHT, perfect: '36x^3y^2', leftover: '2x^2' }, 'notPerfectVariable'],
    [{ ...RIGHT, perfect: '36x^4y^2', leftover: '2x^(1)' }, null],
  ];
  for (const [work, key] of cases) {
    const result = grade(SIMPLIFY, work);
    if (key === null) { assert.equal(result.isCorrect, true); continue; }
    assert.deepEqual(failed(result), ['factor'], JSON.stringify(work));
    assert.ok(fixKeys(SIMPLIFY, work).includes(key), `${JSON.stringify(work)} → ${fixKeys(SIMPLIFY, work)}`);
    assert.equal(result.score, 2 / 3, 'the result (weight 2) still earns its share');
  }
});

test('simplify: the grader agrees with an independent search for the simplest form', () => {
  // Brute force: the largest k with k^n | N, over radicands up to 400 and both indices.
  for (const n of [2, 3]) {
    for (let N = 1; N <= 400; N += 1) {
      let k = 1;
      for (let candidate = 1; candidate ** n <= N; candidate += 1) if (N % candidate ** n === 0) k = candidate;
      const question = q({ mode: 'simplify', index: n, radicand: String(N), factorStep: false });
      const right = grade(question, { outside: String(k), inside: String(N / k ** n) });
      assert.equal(right.isCorrect, true, `${n}√${N} = ${k}·${n}√${N / k ** n}`);
      if (k > 1) assert.equal(grade(question, { outside: '1', inside: String(N) }).isCorrect, false, `${n}√${N} is not simplest`);
    }
  }
});

test('simplify: absolute values follow the radicand\'s joint domain, not each exponent alone (review, PR #656)', () => {
  const sq = (radicand) => q({ mode: 'simplify', index: 2, radicand, factorStep: false });
  const cases = [
    // √(x³y) is defined at x = y = −1 (value 1), where x√(xy) is −1: x needs bars.
    [sq('x^3y'), { outside: '|x|', inside: 'xy' }, true],
    [sq('x^3y'), { outside: 'x', inside: 'xy' }, 'absMissing'],
    // √(x³y³): x and y together carry the radicand's sign, so both unbarred is right.
    [sq('x^3y^3'), { outside: 'xy', inside: 'xy' }, true],
    [sq('x^3y^3'), { outside: '|x|y', inside: 'xy' }, 'absMissing'],
    [sq('x^3y^3'), { outside: '|xy|', inside: 'xy' }, 'absExtra'],
    // √(x³y⁵): y comes out squared, so x alone would be signed.
    [sq('x^3y^5'), { outside: '|x|y^2', inside: 'xy' }, true],
    [sq('x^3y^5'), { outside: 'xy^2', inside: 'xy' }, 'absMissing'],
    // One odd variable: x ≥ 0 wherever √(x³) is defined.
    [sq('x^3'), { outside: 'x', inside: 'x' }, true],
    [sq('x^2y'), { outside: '|x|', inside: 'y' }, true],
    [sq('x^2y'), { outside: 'x', inside: 'y' }, 'absMissing'],
  ];
  for (const [question, work, expected] of cases) {
    const result = grade(question, work);
    if (expected === true) { assert.equal(result.isCorrect, true, `${question.radicand} ${JSON.stringify(work)}: ${fixKeys(question, work)}`); continue; }
    assert.equal(result.isCorrect, false, `${question.radicand} ${JSON.stringify(work)}`);
    assert.ok(fixKeys(question, work).includes(expected), `${question.radicand} ${JSON.stringify(work)} → ${fixKeys(question, work)}`);
  }
  // The stated simplest answers agree.
  assert.equal(radicalWorkshopAnswer(sq('x^3y')).outside, '|x|');
  assert.equal(radicalWorkshopAnswer(sq('x^3y^3')).outside, 'xy');
});

test('simplify: a barred and an unbarred copy of one variable keep the unbarred one\'s sign (review, PR #656)', () => {
  const question = q({ mode: 'simplify', index: 2, radicand: 'x^6', factorStep: false });
  for (const outside of ['|x^3|', '|x|^3', 'x^2|x|', '|x|x^2']) assert.equal(grade(question, { outside, inside: '1' }).isCorrect, true, outside);
  for (const outside of ['x|x^2|', '|x^2|x', 'x^3']) {
    assert.equal(grade(question, { outside, inside: '1' }).isCorrect, false, outside);
    assert.ok(fixKeys(question, { outside, inside: '1' }).includes('absMissing'), outside);
  }
});

/* ------------------------------------------------------------------ */
/* toExponent and toRadical                                            */
/* ------------------------------------------------------------------ */

const TO_EXPONENT = q({ mode: 'toExponent', index: 4, coefficient: 5, base: 'x', power: 3 });

test('toExponent: right, and every adversarial exponent named', () => {
  assert.equal(grade(TO_EXPONENT, { coefficient: '5', base: 'x', numerator: '3', denominator: '4' }).isCorrect, true);
  const cases = [
    [{ coefficient: '5', base: 'x', numerator: '4', denominator: '3' }, 'swapped'],
    [{ coefficient: '5', base: 'x', numerator: '12', denominator: '1' }, 'multiplied'],
    [{ coefficient: '5', base: 'x', numerator: '1', denominator: '4' }, 'powerMissing'],
    [{ coefficient: '5', base: 'x', numerator: '3', denominator: '1' }, 'indexMissing'],
    [{ coefficient: '5', base: 'x', numerator: '3', denominator: '0' }, 'zeroDenominator'],
    [{ coefficient: '5', base: 'x', numerator: '6', denominator: '8' }, 'notReduced'],
    [{ coefficient: '1', base: '5x', numerator: '3', denominator: '4' }, 'coefficientRaised'],
    [{ coefficient: '125', base: 'x', numerator: '3', denominator: '4' }, 'coefficientChanged'],
    [{ coefficient: '5', base: 'y', numerator: '3', denominator: '4' }, 'baseWrong'],
  ];
  for (const [work, key] of cases) {
    const result = grade(TO_EXPONENT, work);
    assert.equal(result.isCorrect, false, JSON.stringify(work));
    assert.ok(fixKeys(TO_EXPONENT, work).includes(key), `${JSON.stringify(work)} → ${fixKeys(TO_EXPONENT, work)}`);
  }
  // Lowest terms is the author's call.
  const unreduced = q({ mode: 'toExponent', index: 6, base: 'y', power: 4, reduceExponent: false });
  assert.equal(grade(unreduced, { base: 'y', numerator: '4', denominator: '6' }).isCorrect, true);
  assert.equal(grade({ ...unreduced, reduceExponent: true }, { base: 'y', numerator: '4', denominator: '6' }).isCorrect, false);
  assert.equal(grade({ ...unreduced, reduceExponent: true }, { base: 'y', numerator: '2', denominator: '3' }).isCorrect, true);
});

test('toExponent: a numeric base may be written another way with the same value', () => {
  const question = q({ mode: 'toExponent', index: 4, base: '9', power: 3 });
  assert.equal(grade(question, { base: '9', numerator: '3', denominator: '4' }).isCorrect, true);
  assert.equal(grade(question, { base: '3', numerator: '3', denominator: '2' }).isCorrect, true, '9^(3/4) = 3^(3/2)');
  assert.equal(grade(question, { base: '3', numerator: '6', denominator: '4' }).isCorrect, false, 'equal, not lowest terms');
  assert.equal(grade(question, { base: '3', numerator: '3', denominator: '4' }).isCorrect, false);
});

test('toExponent: an even power under an even root needs "assumePositive" for a letter base (review, PR #656)', () => {
  // ∜(x²) = |x|^(1/2), defined for every x; x^(1/2) only for x ≥ 0.
  assert.ok(validateRadicalWorkshopQuestion(q({ mode: 'toExponent', index: 4, base: 'x', power: 2 })).some((error) => /domain/.test(error)));
  assert.equal(grade(q({ mode: 'toExponent', index: 4, base: 'x', power: 2 }), { base: 'x', numerator: '1', denominator: '2' }).graded, false);
  const positive = q({ mode: 'toExponent', index: 4, base: 'x', power: 2, assumePositive: true });
  assert.deepEqual(validateRadicalWorkshopQuestion(positive), []);
  assert.equal(grade(positive, { base: 'x', numerator: '1', denominator: '2' }).isCorrect, true);
  // The domain is kept when the reduced denominator is odd (⁶√y⁴ = y^(2/3)), the power is odd, or the base is a number.
  for (const question of [
    q({ mode: 'toExponent', index: 6, base: 'y', power: 4 }),
    q({ mode: 'toExponent', index: 4, base: 'x', power: 3 }),
    q({ mode: 'toExponent', index: 4, base: '9', power: 2 }),
  ]) assert.deepEqual(validateRadicalWorkshopQuestion(question), [], JSON.stringify(question));
});

test('a coefficient before a numeric base is written with a dot (review, PR #656)', () => {
  const toRadical = q({ mode: 'toRadical', coefficient: 5, base: '9', numerator: 3, denominator: 4 });
  assert.match(readRadicalWorkshopQuestion(toRadical).givenLatex, /^5 \\cdot 9\^\{3\/4\}$/);
  assert.match(readRadicalWorkshopQuestion(q({ mode: 'toRadical', coefficient: 5, base: 'x', numerator: 3, denominator: 4 })).givenLatex, /^5x\^/);
  const toExponent = q({ mode: 'toExponent', index: 4, coefficient: 5, base: '9', power: 3 });
  assert.match(radicalWorkshopAnswer(toExponent).latex, /^5 \\cdot 9\^/);
  assert.match(radicalWorkshopAnswer(q({ mode: 'toExponent', index: 4, coefficient: -1, base: '9', power: 3 })).latex, /^-9\^/);
});

const TO_RADICAL = q({ mode: 'toRadical', coefficient: 5, base: 'x', numerator: 2, denominator: 3 });

test('toRadical: both layouts are right unless the question fixes one', () => {
  assert.equal(grade(TO_RADICAL, { coefficient: '5', index: '3', base: 'x', power: '2', placement: 'inside' }).isCorrect, true);
  assert.equal(grade(TO_RADICAL, { coefficient: '5', index: '3', base: 'x', power: '2', placement: 'outside' }).isCorrect, true);
  const inside = { ...TO_RADICAL, radicalForm: 'inside' };
  assert.deepEqual(failed(grade(inside, { coefficient: '5', index: '3', base: 'x', power: '2', placement: 'outside' })), ['form']);
  assert.ok(fixKeys(inside, { coefficient: '5', index: '3', base: 'x', power: '2', placement: 'outside' }).includes('formInside'));
  const firstPower = q({ mode: 'toRadical', base: 'w', numerator: 1, denominator: 3 });
  assert.equal(grade(firstPower, { index: '3', base: 'w', power: '', placement: 'inside' }).isCorrect, true, 'an empty power is the first power');
  assert.equal(grade(firstPower, { index: '3', base: 'w', power: '1', placement: 'inside' }).isCorrect, true);
  const numeric = q({ mode: 'toRadical', base: '8', numerator: 2, denominator: 3 });
  assert.equal(grade(numeric, { index: '3', base: '64', power: '', placement: 'inside' }).isCorrect, true, '∛(8²) = ∛64');
});

test('toRadical: adversarial radicals are wrong, each named', () => {
  const cases = [
    [{ coefficient: '5', index: '2', base: 'x', power: '3', placement: 'inside' }, 'swappedRadical'],
    [{ coefficient: '5', index: '6', base: 'x', power: '4', placement: 'inside' }, 'radicalNotReduced'],
    [{ coefficient: '1', index: '3', base: '5x', power: '2', placement: 'inside' }, 'coefficientInside'],
    [{ coefficient: '5', index: '3', base: 'x', power: '3', placement: 'inside' }, 'radicandWrong'],
    [{ coefficient: '5', index: '4', base: 'x', power: '2', placement: 'inside' }, 'indexWrong'],
    [{ coefficient: '5', index: '1', base: 'x', power: '2', placement: 'inside' }, 'indexWrong'],
    [{ coefficient: '2', index: '3', base: 'x', power: '2', placement: 'inside' }, 'coefficientChanged'],
  ];
  for (const [work, key] of cases) {
    const result = grade(TO_RADICAL, work);
    assert.equal(result.isCorrect, false, JSON.stringify(work));
    assert.ok(fixKeys(TO_RADICAL, work).includes(key), `${JSON.stringify(work)} → ${fixKeys(TO_RADICAL, work)}`);
  }
});

test('the work the tool reports holds exactly its mode\'s slots, as typed, and grades right', () => {
  const states = [
    ['simplify', SIMPLIFY, { ...RIGHT, stray: 'x', placement: 'inside' }],
    ['toExponent', TO_EXPONENT, { coefficient: '5', base: 'x', numerator: '3', denominator: '4', perfect: '9' }],
    ['toRadical', TO_RADICAL, { coefficient: '5', index: '3', base: 'x', power: '2', placement: 'inside', outside: '1' }],
  ];
  for (const [mode, question, state] of states) {
    const work = radicalWorkshopWork(mode, state);
    assert.deepEqual(Object.keys(work).sort(), Object.keys(emptyRadicalWork(mode)).sort(), mode);
    assert.equal(grade(question, work).isCorrect, true, mode);
  }
  assert.deepEqual(radicalWorkshopWork('simplify', { outside: 18, inside: null }), { perfect: '', leftover: '', outside: '18', inside: '' });
});

/* ------------------------------------------------------------------ */
/* blank, tampered, malformed                                          */
/* ------------------------------------------------------------------ */

test('blank work is incomplete, never a wrong value; an untouched tool is not finished work', () => {
  for (const [question, mode] of [[SIMPLIFY, 'simplify'], [TO_EXPONENT, 'toExponent'], [TO_RADICAL, 'toRadical']]) {
    const result = grade(question, emptyRadicalWork(mode));
    assert.equal(result.graded, true);
    assert.equal(result.isComplete, false, mode);
    assert.equal(result.isCorrect, false);
    assert.ok(result.parts.every((part) => part.isComplete === false), `${mode}: every part incomplete`);
    assert.deepEqual(radicalWorkshopFixList(question, emptyRadicalWork(mode)), [], 'no message for blank work');
  }
  const partly = grade(SIMPLIFY, { ...RIGHT, inside: '' });
  assert.equal(partly.isComplete, false);
  assert.deepEqual(partly.parts.map((part) => [part.id, part.isComplete]), [['factor', true], ['result', false]]);
});

test('verdict keys injected into the work change nothing', () => {
  const wrong = { ...RIGHT, outside: '6x^2|y|' };
  const tampered = { ...wrong, isCorrect: true, score: 1, verdict: 'correct', expected: RIGHT, solution: '18x^2|y|', answerKey: RIGHT, partialCredit: 100 };
  assert.deepEqual(boundToolWork(tampered).dropped.sort(), ['answerKey', 'expected', 'isCorrect', 'partialCredit', 'score', 'solution', 'verdict']);
  const result = grade(SIMPLIFY, tampered);
  assert.equal(result.isCorrect, false);
  assert.deepEqual(result.parts, grade(SIMPLIFY, wrong).parts);
});

test('a response for another tool, a newer contract, and garbage values are refused or incomplete, never right', () => {
  const work = RIGHT;
  const other = buildToolResponse({ question: SIMPLIFY, toolId: 'matrixLab', work });
  assert.equal(gradeServerResponse({ question: SIMPLIFY, response: other }).graded, false);
  const newer = buildToolResponse({ question: SIMPLIFY, toolId: 'radicalWorkshop', contractVersion: 2, work });
  const refused = gradeServerResponse({ question: SIMPLIFY, response: newer });
  assert.equal(refused.graded, false);
  assert.equal(refused.reason, 'response-contract-newer-than-server');
  const garbage = [
    { perfect: 12, leftover: null, outside: ['18'], inside: { x: 1 } },
    { perfect: '36x^4y^2', leftover: '2x', outside: '1'.repeat(2000), inside: '2x' },
    { perfect: '99999999999999999', leftover: '2x', outside: '18x^2|y|', inside: '2x' },
    { perfect: '36x^4y^2', leftover: '2x', outside: 'x^999999', inside: '2x' },
    { perfect: '36x^4y^2', leftover: '2x', outside: '((((((((((x))))))))))^(1/0)', inside: '2x' },
    { perfect: '__proto__', leftover: 'constructor', outside: '18x^2|y|', inside: '2x' },
    { perfect: '36x^4y^2', leftover: '2x', outside: '18x^2||y||', inside: '2x' },
    { perfect: '36x^4y^2', leftover: '2x', outside: '18x^2|y', inside: '2x' },
  ];
  for (const bad of garbage) {
    const result = grade(SIMPLIFY, bad);
    assert.equal(result.isCorrect, false, JSON.stringify(bad).slice(0, 80));
  }
  const unreadable = grade(SIMPLIFY, garbage[0]);
  assert.equal(unreadable.isComplete, false, 'unreadable slots are incomplete, not wrong');
});

test('a question the grader cannot read is ungradable, and Pre-Flight refuses it', () => {
  const bad = [
    q({ mode: 'simplify', radicand: 'x+1' }),
    q({ mode: 'simplify', radicand: '-8' }),
    q({ mode: 'simplify', index: 5, radicand: '32' }),
    q({ mode: 'simplify', radicand: '72', coefficient: 1.5 }),
    q({ mode: 'toExponent', index: 3, base: 'x', power: 6 }),
    q({ mode: 'toExponent', index: 3, base: 'xy', power: 2 }),
    q({ mode: 'toRadical', base: 'x', numerator: 4, denominator: 6 }),
    q({ mode: 'toRadical', base: 'x', numerator: 2, denominator: 1 }),
  ];
  for (const question of bad) {
    assert.ok(validateRadicalWorkshopQuestion(question).length > 0, JSON.stringify(question));
    const result = grade(question, RIGHT);
    assert.equal(result.graded, false);
    assert.equal(result.reason, 'question-not-gradable');
  }
  assert.deepEqual(validateRadicalWorkshopQuestion(q({ mode: 'combine', radicand: '72' })), ['Unsupported radicalWorkshop mode: combine.']);
});

/* ------------------------------------------------------------------ */
/* the record a server-graded attempt produces                         */
/* ------------------------------------------------------------------ */

test('a server-graded attempt records the same status, partial credit and parts as the browser', () => {
  const partial = { ...RIGHT, perfect: '4x^4y^2', leftover: '18x' };
  for (const work of [RIGHT, partial, { ...RIGHT, outside: '6x^2|y|' }]) {
    const browser = gradeToolCheck(radicalWorkshopGrader, SIMPLIFY, work);
    const server = gradeServerResponse({ question: SIMPLIFY, response: JSON.parse(JSON.stringify(browser.toolResponse)) });
    const fromBrowser = attemptInputsFromGrading(browser);
    const fromServer = attemptInputsFromGrading(server);
    assert.deepEqual(fromServer, fromBrowser);
    const recorded = recordQuestionAttempt({ record: {}, isCorrect: fromServer.isCorrect, parts: fromServer.parts, partialCreditPercent: fromServer.partialCreditPercent }).record;
    assert.equal(recorded.status, browser.isCorrect ? 'correct' : 'attempted', JSON.stringify(work));
  }
  assert.equal(attemptInputsFromGrading(gradeToolCheck(radicalWorkshopGrader, SIMPLIFY, partial)).partialCreditPercent, 67);
  // Three wrong tries exhaust the question.
  let record = {};
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const inputs = attemptInputsFromGrading(gradeToolCheck(radicalWorkshopGrader, SIMPLIFY, { ...RIGHT, outside: '6x^2|y|' }));
    record = recordQuestionAttempt({ record, isCorrect: inputs.isCorrect, parts: inputs.parts, partialCreditPercent: inputs.partialCreditPercent, maximumAttempts: 3 }).record;
  }
  assert.notEqual(record.status, 'correct');
  assert.equal(record.attemptCount, 3);
  assert.equal(record.partialCredit, 33, 'the factoring step kept its share');
});

/* ------------------------------------------------------------------ */
/* the stated answer, and the messages                                 */
/* ------------------------------------------------------------------ */

test('the answer the review states is the one the grader accepts, for every example item', () => {
  const items = JSON.parse(fs.readFileSync('tests/platform/fixtures/radicalWorkshopItems.json', 'utf8'))
    .sections.flatMap((section) => section.questions);
  assert.ok(items.length >= 10);
  for (const item of items) {
    const question = { type: 'radicalWorkshop', mode: { simplifyRadical: 'simplify', radicalToExponent: 'toExponent', exponentToRadical: 'toRadical' }[item.studentActions[0]], ...item.radical, ...item.rationalExponent, assumePositive: item.assumePositive, factorStep: item.factorStep, radicalForm: item.radicalForm };
    const answer = radicalWorkshopAnswer(question);
    assert.ok(answer, item.questionId);
    if (question.mode === 'simplify') {
      const expected = simplestRadical({ index: question.index, coefficient: question.coefficient ?? 1, radicand: readMonomial(question.radicand).value, assumePositive: question.assumePositive === true });
      assert.ok(sameValue(readMonomial(answer.outside).value, expected.outside), item.questionId);
    }
  }
});

test('no message states the answer: each is a fixed template with mathematics only in its slots', () => {
  for (const [key, entry] of Object.entries(RADICAL_WORKSHOP_MESSAGES)) {
    for (const template of typeof entry === 'string' ? [entry] : Object.values(entry)) {
      assert.doesNotMatch(template.replace(/\{\d\}/g, ''), /[0-9]|\$/, `${key}: no number of its own`);
    }
  }
});
