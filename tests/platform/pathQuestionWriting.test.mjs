/*
 * How a My Math Path question writes its numbers, on every version a student
 * can draw. A template that reads well can still come out wrong on one draw:
 * "x^2-{{r|coef}}x" is "x^2--x" when r is -1, and a key written
 * "sqrt{{k|xshift}}" is "sqrtx" when k is 0, which marks sqrt(x) wrong. A key
 * marked against itself cannot show that, so the inverse question is marked
 * here with the answer a student types.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { effectivePathVariants, generatePathInstanceWithRetries, hasPathGenerator } from '../../functions/shared/pathQuestionGeneration.mjs';
import { issueAsServed, toolWorkFor } from '../../scripts/lib/pathBankAnswerSweep.mjs';

const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const DIR = new URL('../../functions/seeds/pathQuestionBank/', import.meta.url);
const DRAWS = 40;
const NOT_SHOWN = new Set(['id', 'familyId', 'courseId', 'alignmentKeys', 'assessedConstruct', 'generator', 'variants', 'authoring', 'coverageKey']);
const KEYS = new Set(['expected', 'accepted', 'acceptedAnswers', 'expectedEquation']);

const documents = fs.readdirSync(DIR).filter((file) => file.endsWith('_pathQuestionBank_seed.json')).sort()
  .flatMap((file) => JSON.parse(fs.readFileSync(new URL(file, DIR), 'utf8')).documents);
const byId = new Map(documents.map((document) => [document.id, document]));

/** Every string of a question, split into what a student reads and what marks it. */
const strings = (node, isKey = false, out = { read: [], keys: [] }) => {
  if (typeof node === 'string') out[isKey ? 'keys' : 'read'].push(node);
  else if (node && typeof node === 'object') {
    Object.entries(node).forEach(([name, value]) => { if (!NOT_SHOWN.has(name)) strings(value, isKey || KEYS.has(name), out); });
  }
  return out;
};

const DOUBLED_SIGN = /[+\-−]\s*[+\-−]\s*[\dA-Za-z(\\]/;
const GLUED_FUNCTION = /(?:sqrt|cbrt)(?!\s*[([{])/i;

test('the two checks see the faults they are for, and leave good writing alone', () => {
  ['x^2--x=0', '4x^2+-x^2', '-8+-n', '3 - -(x + 2)', '-3+-8=-11'].forEach((text) => assert.match(text, DOUBLED_SIGN));
  ['x^2 - x = 0', '-8 - n', '3-(-2)', '5+(-8)', 'x\\ge -3'].forEach((text) => assert.doesNotMatch(text, DOUBLED_SIGN));
  ['sqrtx+3', 'sqrt x'].forEach((text) => assert.match(text, GLUED_FUNCTION));
  ['sqrt(x)+3', '\\sqrt{x}', '\\sqrt[3]{x}'].forEach((text) => assert.doesNotMatch(text, GLUED_FUNCTION));
});

test('no version of any question shows two signs in a row, and no key runs a root into its letter', () => {
  const found = new Set();
  documents.forEach((document) => effectivePathVariants(document).forEach(({ template }, variant) => {
    const count = hasPathGenerator(template) ? DRAWS : 1;
    for (let draw = 0; draw < count; draw += 1) {
      const question = hasPathGenerator(template)
        ? generatePathInstanceWithRetries(template, `writing|${document.id}|${variant}|${draw}`, 4).question
        : template;
      const { read, keys } = strings(question);
      read.filter((text) => DOUBLED_SIGN.test(text)).forEach((text) => found.add(`${document.id} v${variant}: ${text.slice(0, 160)}`));
      keys.filter((text) => GLUED_FUNCTION.test(text)).forEach((text) => found.add(`${document.id} v${variant} key: ${text}`));
    }
  }));
  assert.deepEqual([...found], []);
});

test('the restricted quadratic inverse marks the answer a student types, at k = 0 as at every other k', async () => {
  const template = effectivePathVariants(byId.get('mm_A2_2B_v2_restricted-quadratic-inverse'))[0].template;
  for (let h = -3; h <= 3; h += 1) {
    for (let k = -3; k <= 3; k += 1) {
      const fixed = structuredClone(template);
      Object.assign(fixed.generator.parameters, { h: { type: 'int', min: h, max: h }, k: { type: 'int', min: k, max: k } });
      const { question } = generatePathInstanceWithRetries(fixed, `inverse|${h}|${k}`, 4);
      // eslint-disable-next-line no-await-in-loop
      const { stored, plan } = await issueAsServed(question);
      const work = toolWorkFor(plan.toolPayload.pathToolId, question).works[0].raw;
      const signed = (value) => (value === 0 ? '' : `${value < 0 ? '-' : '+'}${Math.abs(value)}`);
      const mark = async (typed) => (await mathPath.gradePathToolResponse(stored.privateGrading, { ...work, answers: { ...work.answers, 'inverse-equation': typed } })).isCorrect === true;
      /* eslint-disable no-await-in-loop */
      assert.equal(await mark(`f^-1(x)=sqrt(x${signed(-k)})${signed(h)}`), true, `h=${h} k=${k}: the right inverse`);
      assert.equal(await mark(`f^-1(x)=sqrt(x${signed(-k)})${signed(h + 1)}`), false, `h=${h} k=${k}: moved up by 1`);
      assert.equal(await mark(`f^-1(x)=sqrt(x${signed(1 - k)})${signed(h)}`), false, `h=${h} k=${k}: moved left by 1`);
      assert.equal(await mark(`f^-1(x)=-sqrt(x${signed(-k)})${signed(h)}`), false, `h=${h} k=${k}: the other branch`);
      /* eslint-enable no-await-in-loop */
    }
  }
});
