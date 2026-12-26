/*
 * MY MATH PATH: A GROWTH OR DECAY FACTOR WRITTEN AS A FRACTION, OR TO TWO
 * DECIMAL PLACES, IS RIGHT.
 *
 * y = 80(1/2)^t and y = 80(0.50)^t are the same model as the key
 * y = 80(0.5)^t, and were marked wrong. Each box here that takes the factor is drawn, issued and marked as the
 * product does it, with the key, these forms, and wrong answers.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { compiledCourseDocuments, issueAsServed } from '../../scripts/lib/pathBankAnswerSweep.mjs';
import * as generation from '../../functions/shared/pathQuestionGeneration.mjs';

const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const DRAWS = 16;
const FAMILIES = [
  ['algebra1', 'mm_A_9C_v2_context-growth-model', 1, ['answer']],
  ['algebra1', 'mm_A_9C_v2_context-decay-model', 1, ['answer']],
  ['algebra2', 'mm_A2_5B_v2_growth-explicit-and-recursive', 1, ['explicit', 'recursive']],
  ['algebra2', 'mm_A2_5B_v2_decay-explicit-and-recursive', 2, ['explicit', 'recursive']],
  ['algebra2', 'mm_A2_5B_v2_growth-factor-error-repair', 1, ['explicit', 'recursive']],
];
const common = (a, b) => (b ? common(b, a % b) : a);
const lowest = (value) => { const top = Math.round(value * 100); const by = common(top, 100); return [top / by, 100 / by]; };

/** The factor a key holds, and the key with something else written in its place. */
const readKey = (key, box) => {
  const found = box === 'recursive' ? key.match(/^(\w_n=)(\d*\.?\d+)(\w_\(n-1\))$/) : key.match(/^(.*\()(\d*\.?\d+)(\)\^.*)$/);
  assert.ok(found, `unexpected key ${key}`);
  const [, before, factor, after] = found;
  return { factor: Number(factor), put: (text) => `${before}${text}${after}` };
};
const formsOf = (key, box) => {
  const { factor, put } = readKey(key, box);
  const [n, d] = lowest(factor);
  const [rn, rd] = lowest(Math.abs(factor - 1));
  const [sign, other] = factor > 1 ? ['+', '-'] : ['-', '+'];
  if (box === 'recursive') {
    return {
      right: [put(factor.toFixed(2)), put(`(${n}/${d})`), put(`\\frac{${n}}{${d}}`), put(`\\frac{${n}}{${d}}`).replace('(n-1)', '{n-1}'), put(`\\frac{${n}}{${d}}`).replace('_n=', '_{n+1}=').replace('_(n-1)', '_n')],
      wrong: [put((factor + 0.01).toFixed(2)), put(`(${d}/${n})`), put(`\\frac{${d}}{${n}}`), put(`(${rn}/${rd})`), put(`(${n + 1}/${d})`)],
    };
  }
  return {
    right: [put(factor.toFixed(2)), put(`1${sign}${Math.abs(factor - 1).toFixed(2)}`), put(`${n}/${d}`), put(`\\frac{${n}}{${d}}`), put(`1${sign}${rn}/${rd}`), put(`${n}/${d}`).replace(/\s/g, '').replace('(', ' (')],
    wrong: [put((factor + 0.01).toFixed(2)), put(`1${other}${Math.abs(factor - 1).toFixed(2)}`), put(`${d}/${n}`), put(`\\frac{${d}}{${n}}`), put(`1${other}${rn}/${rd}`), put(`${n + 1}/${d}`), ...(rn / rd === n / d ? [] : [put(`${rn}/${rd}`)])],
  };
};

for (const [bank, id, versions, boxes] of FAMILIES) {
  test(`${id}: the factor as a fraction or to two places is right in ${boxes.join(' and ')}`, async () => {
    const { documents, errors } = compiledCourseDocuments(bank);
    assert.deepEqual(errors, []);
    const rows = generation.effectivePathVariants(documents.find((row) => row.id === id));
    assert.equal(rows.length, versions);
    const factors = new Set();
    for (const { template } of rows) {
      for (let index = 0; index < DRAWS; index += 1) {
        const { question } = generation.generatePathInstanceWithRetries({ ...template, variants: undefined }, `fraction-factor-${index}`, 4);
        const { stored, plan } = await issueAsServed(question);
        assert.ok(stored, `not issuable: ${plan?.reason}`);
        for (const box of boxes) {
          const key = String(question.responseFields.find((field) => field.id === box).expected);
          factors.add(readKey(key, box).factor);
          const { right, wrong } = formsOf(key, box);
          const mark = async (typed) => (await mathPath.gradePathToolResponse(stored.privateGrading, { responses: { [box]: typed } }))
            .fieldResults.find((row) => row.id === box)?.isCorrect === true;
          for (const typed of [key, ...right]) assert.equal(await mark(typed), true, `key ${key}: ${typed} is right`);
          for (const typed of wrong) assert.equal(await mark(typed), false, `key ${key}: ${typed} is wrong`);
        }
      }
    }
    assert.ok(factors.size >= 4, `only ${factors.size} factors were drawn`);
  });
}
