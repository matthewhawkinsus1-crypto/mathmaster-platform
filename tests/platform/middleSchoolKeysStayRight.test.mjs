/*
 * Two choice questions, one in Grade 6 and one in Grade 7, whose right option is
 * worked out here from the printed words, never from the key or an option's id.
 * Every option is then pressed as a student presses it, by the id the server
 * sent, and the server's own grader has to take the right one and no other.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { evaluate } from 'mathjs';
import { effectivePathVariants, generatePathInstanceWithRetries } from '../../functions/shared/pathQuestionGeneration.mjs';
import { issueAsServed } from '../../scripts/lib/pathBankAnswerSweep.mjs';

const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const DRAWS = 40;

/** Every different version that the draws give, by its prompt. */
const versionsOf = (grade, id) => {
  const file = new URL(`../../functions/seeds/pathQuestionBank/${grade}_pathQuestionBank_seed.json`, import.meta.url);
  const document = JSON.parse(fs.readFileSync(file, 'utf8')).documents.find((row) => row.id === id);
  assert.ok(document, `${id} is in the ${grade} bank`);
  const versions = new Map();
  for (const { template } of effectivePathVariants(document)) {
    for (let index = 0; index < DRAWS; index += 1) {
      const { question } = generatePathInstanceWithRetries(template, `keys-stay-right-${index}`, 4);
      versions.set(JSON.stringify([question.prompt, question.choices]), question);
    }
  }
  return [...versions.values()];
};

/** The labels a student sees, and those the server marks right. */
const pressEvery = async (question) => {
  const { stored, served, plan } = await issueAsServed(question);
  assert.ok(stored, `not issuable: ${plan?.reason}`);
  const box = question.responseFields[0].id;
  const offered = served.responseFields.find((row) => row.id === box).choices || served.choices;
  const right = [];
  for (const choice of offered) {
    // eslint-disable-next-line no-await-in-loop
    const marked = await mathPath.gradePathToolResponse(stored.privateGrading, { responses: { [box]: String(choice.id) } });
    if (marked.isCorrect === true) right.push(choice.label);
  }
  return { labels: offered.map((choice) => choice.label), right };
};

const holds = async (question, isRight) => {
  const { labels, right } = await pressEvery(question);
  const worked = labels.filter((label) => isRight(label));
  assert.equal(worked.length, 1, `one option answers the question as printed: ${question.prompt} ${JSON.stringify(labels)}`);
  assert.deepEqual(right, worked, question.prompt);
  return worked[0];
};

/** Whether the results of an activity differ from one to the next. */
const resultsVary = (activity) => {
  if (/^Recording the number of sides on \$\d+\$ identical squares$/.test(activity)) return false;
  if (/^(Measuring the heights of \$\d+\$ students|Timing \$\d+\$ runners in a race)$/.test(activity)) return true;
  return assert.fail(`say here whether the results of this activity vary: ${activity}`);
};
/** Whether a prompt asks for data that vary. Its last sentence is read whole, so a rewording is decided here. */
const asksForVaryingData = (prompt) => {
  if (/ Which activity would give data with no variability\?$/.test(prompt)) return false;
  if (/ Which activity would give data with variability\?$/.test(prompt)) return true;
  return assert.fail(`say here which kind of data this prompt wants: ${prompt}`);
};

test('Grade 6, data with or without variability: the option marked right is the one the prompt asks for', async () => {
  const versions = versionsOf('grade6', 'mm_gen_6_6_13B_deterministic-vs-data');
  assert.ok(versions.length >= 10, `${versions.length} versions`);
  for (const question of versions) {
    const wanted = asksForVaryingData(question.prompt);
    // eslint-disable-next-line no-await-in-loop
    await holds(question, (label) => resultsVary(label) === wanted);
  }
});

/** What an expression is worth as printed: 86 is eighty-six, not 8 times 6. */
const worth = (label) => evaluate(label
  .replace(/\$/g, '')
  .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))')
  .replace(/\\cdot|\\times/g, '*'));

test('Grade 7, a rectangle and a triangle: the option marked right is worth the area of the figure', async () => {
  assert.equal(worth('$8\\cdot6+\\frac{ 6\\cdot6 }{2}$'), 66);
  assert.equal(worth('$310+(82)/2$'), 351);
  const versions = versionsOf('grade7', 'mm_gen_7_7_9C_decomposition-choice');
  assert.ok(versions.length >= 30, `${versions.length} versions`);
  for (const question of versions) {
    // The sentence is read whole: a triangle cut out, or another shape, has another area.
    const figure = question.prompt.match(/^A figure is made of a rectangle, (\d+) by (\d+), and an attached triangle with base (\d+) and height (\d+)\. Which expression correctly models its area\?$/);
    assert.ok(figure, `say here what this figure's area is: ${question.prompt}`);
    const [width, height, base, tall] = figure.slice(1).map(Number);
    // eslint-disable-next-line no-await-in-loop
    const right = await holds(question, (label) => worth(label) === width * height + (base * tall) / 2);
    assert.equal(question.solutionReview.answerSummary, right, 'the solution shows the same expression');
  }
});
