/*
 * A question that names a property of numbers is marked by that property.
 * mm_gen_6_6_7D_identity-inverse asked for the multiplicative inverse property
 * while its choices, its key and its solution were about the additive one, so no
 * choice was right. Each statement is read here by its shape and by its values,
 * not by its choice id, in every question of every bank that asks this way.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { effectivePathVariants, generatePathInstanceWithRetries, hasPathGenerator } from '../../functions/shared/pathQuestionGeneration.mjs';
import { issueAsServed } from '../../scripts/lib/pathBankAnswerSweep.mjs';

const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const DIR = new URL('../../functions/seeds/pathQuestionBank/', import.meta.url);
const NAMES = ['additive inverse', 'multiplicative inverse', 'identity', 'commutative', 'associative', 'distributive'];
const named = (text) => NAMES.filter((name) => String(text).toLowerCase().includes(name) && /propert/i.test(text));

/** The property an equation such as "7+(-7)=0" or "3+x=x+3" shows, or null. */
const shownBy = (label) => {
  const text = String(label).replace(/[$\s]/g, '').replace(/\\cdot|\\times/g, '*').replace(/\\d?frac\{1\}\{(\w+)\}/g, '(1/$1)').replace(/−/g, '-');
  const [left, right, extra] = text.split('=');
  if (right === undefined || extra !== undefined) return null;
  if (right === '0') { const [, a, b] = left.match(/^(\w+)\+\(-(\w+)\)$/) || []; return a && a === b ? 'additive inverse' : null; }
  if (right === '1') { const [, a, b] = left.match(/^(\w+)\*\(1\/(\w+)\)$/) || []; return a && a === b ? 'multiplicative inverse' : null; }
  if (left === `${right}+0` || left === `${right}*1`) return 'identity';
  const flat = (side) => side.replace(/[()]/g, '');
  if (/\(/.test(text) && flat(left) === flat(right) && left !== right) return 'associative';
  const [, a, sign, b] = left.match(/^(\w+)([+*])(\w+)$/) || [];
  return a && right === `${b}${sign}${a}` ? 'commutative' : null;
};

const rows = fs.readdirSync(DIR).filter((file) => file.endsWith('_pathQuestionBank_seed.json')).sort()
  .flatMap((file) => JSON.parse(fs.readFileSync(new URL(file, DIR), 'utf8')).documents)
  .flatMap((document) => effectivePathVariants(document).map(({ template }) => ({ id: document.id, template })));
const draws = (template) => (hasPathGenerator(template)
  ? Array.from({ length: 30 }, (unused, index) => generatePathInstanceWithRetries(template, `property-${index}`, 4).question)
  : [template]);
const choicesOf = (question) => question.responseFields?.[0]?.choices || question.choices || [];
const asksForStatement = ({ template }) => named(template.prompt).length === 1 && choicesOf(template).length > 0;
const asksForName = ({ template }) => /propert/i.test(template.prompt) && !named(template.prompt).length && choicesOf(template).some((row) => named(row.label).length);
const markedRight = async (question) => {
  const { stored, served } = await issueAsServed(question);
  const field = question.responseFields[0];
  const offered = served.responseFields.find((row) => row.id === field.id).choices || served.choices;
  const right = [];
  for (const choice of offered) {
    // eslint-disable-next-line no-await-in-loop
    const marked = await mathPath.gradePathToolResponse(stored.privateGrading, { responses: { [field.id]: String(choice.id) } });
    if (marked.isCorrect === true) right.push(String(choice.label));
  }
  return right;
};

test('the reader tells the properties apart', () => {
  const cases = { '$7+(-7)=0$': 'additive inverse', '$7\\cdot\\frac{1}{7}=1$': 'multiplicative inverse', '$7+0=7$': 'identity', '$7+x=x+7$': 'commutative', '$(2+3)+x=2+(3+x)$': 'associative', '$7+(-6)=0$': null, '$7+x=7$': null };
  for (const [label, name] of Object.entries(cases)) assert.equal(shownBy(label), name, label);
});

test('a question that asks for a property has one statement that shows it, and that one is marked right', async () => {
  const asked = rows.filter(asksForStatement);
  assert.ok(asked.some((row) => row.id === 'mm_gen_6_6_7D_identity-inverse'));
  for (const { id, template } of asked) {
    for (const question of draws(template)) {
      const [name] = named(question.prompt);
      const right = choicesOf(question).map((row) => String(row.label)).filter((label) => shownBy(label) === name);
      assert.equal(right.length, 1, `${id}: ${question.prompt}`);
      // eslint-disable-next-line no-await-in-loop
      assert.deepEqual(await markedRight(question), right, id);
      assert.equal(question.solutionReview.answerSummary, right[0], id);
    }
  }
});

test('a question that asks which property an equation shows is marked by that property', async () => {
  const asked = rows.filter(asksForName);
  assert.deepEqual(asked.map((row) => row.id).sort(), ['mm_asvab_mk_6_7D_which_property_regroups', 'mm_gen_6_6_7D_associative', 'mm_gen_6_6_7D_commutative']);
  for (const { id, template } of asked) {
    for (const question of draws(template)) {
      const math = [...question.prompt.matchAll(/\$([^$]+)\$/g)].map((match) => match[1]).join('=');
      // eslint-disable-next-line no-await-in-loop
      const right = await markedRight(question);
      assert.equal(right.length, 1, id);
      assert.deepEqual(named(right[0]), [shownBy(math)], `${id}: ${question.prompt}`);
    }
  }
});
