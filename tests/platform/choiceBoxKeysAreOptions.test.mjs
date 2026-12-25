/*
 * EVERY CHOICE BOX CAN BE ANSWERED: exactly one of its options is right.
 *
 * On the Algebra II Honors unit test, "Is x + 3 a factor of P(x)?" was keyed
 * "No", the label, where the server compares the option's id, "no". Both options
 * were marked wrong in all 96 versions, so a student with everything right
 * scored two thirds. The bank's own test sent the key back as it is stored, and
 * the stored key does equal itself.
 *
 * So nothing here sends a key. Every option of every choice box is pressed as a
 * student presses it: the id the server sent, through its own issue and grading
 * path (buildIssuePlan, buildSanitizedQuestion, storableItem, gradeIssuedItem).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { effectivePathVariants } from '../../functions/shared/pathQuestionGeneration.mjs';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');
const secureItems = require('../../functions/lib/secureItems.js');

const banksIn = (folder) => {
  const at = new URL(`../../functions/seeds/${folder}/`, import.meta.url);
  return readdirSync(at).filter((name) => name.endsWith('.json')).sort()
    .map((name) => ({ name, questions: (JSON.parse(readFileSync(new URL(name, at), 'utf8')).documents || []).filter((question) => question.active !== false) }))
    .filter(({ questions }) => questions.length);
};
const documentsIn = (folder) => banksIn(folder).flatMap(({ questions }) => questions);
const issue = async (template) => {
  const { question, reason } = await mathPath.instantiateQuestion({ ...template, variants: undefined }, 'choice-keys');
  assert.ok(question, `${template.id}: ${reason}`);
  const plan = await mathPath.buildIssuePlan(question);
  assert.equal(plan.issuable, true, `${template.id}: ${plan.reason}`);
  return {
    question,
    sent: mathPath.buildSanitizedQuestion(question, { questionInstanceId: 'one', toolPayload: plan.toolPayload }),
    item: secureItems.storableItem({ ...question, privateGrading: plan.privateGrading, ...(plan.toolPayload || {}) }),
    markedByTool: !plan.privateGrading.fields,
  };
};
const press = (item, responses) => secureItems.gradeIssuedItem(item, { responses });
const optionsOf = (sent, index) => (sent.responseFields[index].choices?.length ? sent.responseFields[index].choices : sent.choices || []);

/*
 * How many choice boxes each bank holds, every version counted, on main with #959.
 * Exact on purpose: a box lost from a bank, or one this test passes over, is red
 * here. When you change a bank and mean to, change its one line.
 */
const CHOICE_BOXES = {
  'algebra1_district_dol2.json': 576,
  'algebra2_honors_polynomials_radicals_test.json': 96,
  'act_pathQuestionBank_seed.json': 136,
  'algebra1_pathQuestionBank_seed.json': 109,
  'algebra2_pathQuestionBank_seed.json': 209,
  'asvab_pathQuestionBank_seed.json': 1176,
  'digitalSAT_pathQuestionBank_seed.json': 497,
  'grade6_pathQuestionBank_seed.json': 88,
  'grade7_pathQuestionBank_seed.json': 80,
  'grade8_pathQuestionBank_seed.json': 104,
  'tsia2_pathQuestionBank_seed.json': 200,
};

const FACTOR_FAMILY = 'a2h_pr_synthetic_quartic';

test('"is it a factor?": a fully right answer scores 1 in every version, and the other option does not', async () => {
  const family = documentsIn('secureAssessments').find((question) => question.id === FACTOR_FAMILY);
  assert.equal(family.familyVersion, 2);
  const pressed = { Yes: 0, No: 0 };
  for (const { template } of effectivePathVariants(family)) {
    const { question, sent, item } = await issue(template);
    const at = question.responseFields.findIndex((field) => field.id === 'factor');
    const typed = Object.fromEntries(question.responseFields.filter((field) => field.id !== 'factor').map((field) => [field.id, field.expected]));
    // The Factor Theorem, from the remainder: never from the stored key.
    const [right, wrong] = Number(typed.remainder) === 0 ? ['Yes', 'No'] : ['No', 'Yes'];
    const idOf = (label) => optionsOf(sent, at).find((option) => option.label === label).id;
    const whole = await press(item, { ...typed, factor: idOf(right) });
    assert.equal(whole.isCorrect, true, `${question.prompt}: ${right}`);
    assert.equal(whole.score, 1, question.prompt);
    const other = await press(item, { ...typed, factor: idOf(wrong) });
    assert.equal(other.isCorrect, false, `${question.prompt}: ${wrong}`);
    assert.equal(other.parts.find((part) => part.id === 'factor').isCorrect, false);
    pressed[right] += 1;
  }
  assert.equal(pressed.Yes + pressed.No, 96);
  assert.ok(pressed.Yes > 0 && pressed.No > 0, JSON.stringify(pressed));
});

test('an item issued before the change keeps the grading it was issued with', async () => {
  const family = documentsIn('secureAssessments').find((question) => question.id === FACTOR_FAMILY);
  const { template } = effectivePathVariants(family)[0];
  const label = (field) => (field.id === 'factor' ? { ...field, expected: field.choices.find((choice) => choice.id === field.expected).label } : field);
  const { question, sent, item } = await issue({ ...template, familyVersion: 1, responseFields: template.responseFields.map(label) });
  const at = question.responseFields.findIndex((field) => field.id === 'factor');
  for (const option of optionsOf(sent, at)) {
    const graded = await press(item, { factor: option.id });
    assert.equal(graded.parts.find((part) => part.id === 'factor').isCorrect, false, option.label);
  }
});

test('in the secure tests and every bank, each choice box has exactly one right option', async () => {
  const wrong = [];
  const unmarked = [];
  const pressed = {};
  const banks = [...banksIn('secureAssessments'), ...banksIn('pathQuestionBank')];
  for (const { name: bank, question } of banks.flatMap(({ name, questions }) => questions.map((question) => ({ name, question })))) {
    pressed[bank] ??= 0;
    for (const { template, variantIndex } of effectivePathVariants(question)) {
      const isChoice = (field) => field.inputProfile === 'choice' || field.choices?.length;
      if (!(template.responseFields || []).some(isChoice)) continue;
      const { question: issued, sent, item, markedByTool } = await issue(template);
      for (const [index, field] of issued.responseFields.entries()) {
        const options = isChoice(field) ? optionsOf(sent, index) : [];
        if (!options.length) continue;
        const name = `${question.id} version ${variantIndex ?? 0} ${field.id}`;
        if (markedByTool) { unmarked.push(name); continue; }
        pressed[bank] += 1;
        let right = 0;
        for (const option of options) {
          const graded = await press(item, { [field.id]: option.id });
          if (graded.parts.find((part) => part.id === field.id)?.isCorrect) right += 1;
        }
        if (right !== 1) wrong.push(`${name}: ${right} right options`);
      }
    }
  }
  assert.deepEqual(wrong.slice(0, 5), [], `${wrong.length} boxes`);
  assert.deepEqual(pressed, CHOICE_BOXES);
  // A tool marks its question whole, so a choice box beside it would not be marked at all. There is none.
  assert.deepEqual(unmarked, []);
});
