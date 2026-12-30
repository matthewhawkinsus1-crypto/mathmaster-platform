// A SECURE TEST IS ON HOLD WHILE ITS QUESTIONS ARE THE PUBLISHED ONES (functions/shared/heldSecureQuestions.mjs).
// The questions here are made up. The real ones are only counted, never shown.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readdirSync, readFileSync } from 'node:fs';

import { cardOffersAStart, cardOnHold, TEST_ON_HOLD, isPublishedQuestion, publishedQuestionIndex, testHoldMessage, TEST_ON_HOLD_STUDENT, CORRECTIONS_ON_HOLD_STUDENT } from '../../functions/shared/heldSecureQuestions.mjs';
import { SESSION_STATE } from '../../functions/shared/testCycleRecord.mjs';
import { TEST_CYCLE_STAGE } from '../../functions/shared/testCycleStages.mjs';

const require = createRequire(import.meta.url);
const version = (a, b, rest = {}) => ({ prompt: `Add ${a} and ${b}.`, responseFields: [{ id: 'sum', label: 'Sum', expected: String(a + b) }], ...rest });
const family = (id, ...variants) => ({ id, familyId: `made-up:${id}`, questionType: 'multiAnswer', variants });
const published = [family('one', version(2, 3), version(4, 5)), { id: 'plain', ...version(7, 8) }];
const index = publishedQuestionIndex(published);
const held = (question) => isPublishedQuestion(question, index);

test('a published question is held, however the database gives it back', () => {
  for (const question of published) assert.equal(held(question), true);
  // The database does not keep the order of the fields.
  const turned = (value) => (Array.isArray(value) ? value.map(turned) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).reverse().map(([key, inner]) => [key, turned(inner)])) : value);
  const picture = family('graph', { ...version(1, 2), stimulus: { a: 1, b: { c: 2, d: 3 } } });
  const copy = { ...turned(picture), id: 'copy' };
  assert.equal(isPublishedQuestion(copy, publishedQuestionIndex([picture])), true);
});

test('new numbers free it; other words do not, and one old version is enough to hold it', () => {
  assert.equal(held(family('one', version(12, 3), version(14, 5))), false);
  assert.equal(held(family('one', { ...version(2, 3), prompt: 'Find the sum of 2 and 3.' })), true);
  assert.equal(held(family('one', { ...version(2, 3), solutionReview: { headline: 'Changed 99' } })), true);
  assert.equal(held(family('one', version(12, 3), version(4, 5))), true);
  assert.equal(held({ id: 'plain', ...version(7, 9) }), false);
  // A minus is a new number.
  const signed = (value) => family('sign', { prompt: `Plot ${value}.`, responseFields: [{ expected: 'done' }] });
  const signs = publishedQuestionIndex([signed('−2')]);
  assert.equal(isPublishedQuestion(signed('2'), signs), false);
  assert.equal(isPublishedQuestion(signed('the point -2'), signs), true, 'either way of writing a minus');
});

test('a copy under another name is held; a question that only shares its numbers is not', () => {
  assert.equal(held(family('copy', version(2, 3))), true);
  assert.equal(held(family('copy', { ...version(2, 3), prompt: 'Add  2 and\n3.' })), true);
  assert.equal(held(family('other', { ...version(2, 3), prompt: 'Ana has 2 pens and buys 3. How many now?' })), false);
  // The same prompt over another picture, another answer or other choices is another question.
  const graph = (points, expected = '4', choices) => family('g', { prompt: 'Read the graph.', stimulus: { points }, responseFields: [{ expected, choices }] });
  const graphs = publishedQuestionIndex([graph([1, 2])]);
  const asCopy = (question) => isPublishedQuestion({ ...question, id: 'h' }, graphs);
  assert.equal(asCopy(graph([1, 2])), true);
  for (const other of [graph([1, 3]), graph([1, 2], '5'), graph([1, 2], '4', ['4', '6'])]) assert.equal(asCopy(other), false);
});

test('a Test with any held question is held, in one plain sentence; every other Test is not', () => {
  const fresh = family('new', version(40, 2));
  assert.equal(testHoldMessage([fresh, published[0]], index), TEST_ON_HOLD);
  assert.equal(testHoldMessage([fresh], index), null);
  assert.equal(testHoldMessage([], index), null);
  assert.match(TEST_ON_HOLD, /^This Test is on hold until its questions have new numbers/);
  for (const words of [TEST_ON_HOLD, TEST_ON_HOLD_STUDENT, CORRECTIONS_ON_HOLD_STUDENT]) words.split(/(?<=\.)\s/).forEach((sentence) => assert.ok(sentence.split(' ').length <= 25, sentence));
  // A student is not told why: it would send them looking for the questions.
  for (const words of [TEST_ON_HOLD_STUDENT, CORRECTIONS_ON_HOLD_STUDENT]) assert.doesNotMatch(words, /number|question|seen|publish/i);
});

test('the server compares with every secure question file in the repository', () => {
  const folder = new URL('../../functions/seeds/secureAssessments/', import.meta.url);
  const files = readdirSync(folder).filter((name) => name.endsWith('.json'));
  const source = readFileSync(new URL('../../functions/functionsCommon.js', import.meta.url), 'utf8');
  const list = /const publishedSecureSeeds = \(\) => \[([\s\S]*?)\];/.exec(source)[1];
  assert.deepEqual([...list.matchAll(/secureAssessments\/([^"]+)"/g)].map(([, name]) => name).sort(), files.sort());
  const documents = files.flatMap((name) => require(`../../functions/seeds/secureAssessments/${name}`).documents);
  const real = publishedQuestionIndex(documents);
  assert.equal(documents.filter((question) => isPublishedQuestion(question, real)).length, documents.length);
});

test('no question anyone may practice is held', () => {
  const folder = new URL('../../functions/seeds/', import.meta.url);
  const files = (name) => require(`../../functions/seeds/secureAssessments/${name}`).documents;
  const real = publishedQuestionIndex(readdirSync(new URL('secureAssessments/', folder)).flatMap(files));
  const banks = readdirSync(new URL('pathQuestionBank/', folder)).filter((name) => name.endsWith('.json'));
  assert.ok(banks.length);
  for (const name of banks) {
    const seed = JSON.parse(readFileSync(new URL(`pathQuestionBank/${name}`, folder), 'utf8'));
    const questions = seed.documents || seed.questions || (Array.isArray(seed) ? seed : []);
    assert.deepEqual(questions.filter((question) => isPublishedQuestion(question, real)).map(({ id }) => id), [], name);
  }
});

test('the card: a Test or Retest not started is on hold; one under way, and every other stage, is as it was', () => {
  const offers = (stage, test, retest) => cardOffersAStart({ stage }, { test: { state: test }, retest: { state: retest } });
  assert.equal(offers(TEST_CYCLE_STAGE.TEST, SESSION_STATE.ASSIGNED, SESSION_STATE.NONE), true);
  assert.equal(offers(TEST_CYCLE_STAGE.TEST, SESSION_STATE.NONE, SESSION_STATE.NONE), true);
  assert.equal(offers(TEST_CYCLE_STAGE.TEST, SESSION_STATE.IN_PROGRESS, SESSION_STATE.NONE), false);
  for (const stage of [TEST_CYCLE_STAGE.RETEST, TEST_CYCLE_STAGE.RETEST_READY]) assert.equal(offers(stage, SESSION_STATE.RELEASED, SESSION_STATE.ASSIGNED), true);
  assert.equal(offers(TEST_CYCLE_STAGE.RETEST, SESSION_STATE.RELEASED, SESSION_STATE.IN_PROGRESS), false);
  const others = Object.values(TEST_CYCLE_STAGE).filter((stage) => !['test', 'retest', 'retestReady'].includes(stage));
  assert.ok(others.length >= 7);
  for (const stage of others) assert.equal(offers(stage, SESSION_STATE.ASSIGNED, SESSION_STATE.ASSIGNED), false, stage);
  assert.deepEqual(cardOnHold({ stage: 'test', canEnter: true, actionLabel: 'Start Test', detail: 'Go', grade: 1 }), { stage: 'test', canEnter: false, actionLabel: 'On hold', detail: TEST_ON_HOLD_STUDENT, grade: 1 });
});
