/*
 * AN UNTOUCHED TOOL ON A SECURE TEST IS "UNANSWERED", AND NO SCORE MOVES.
 *
 * functions/lib/testBlankAnswer.js: on as shipped. Every tool a secure Test
 * can carry is opened for real, left alone, and finalized the way a Test is,
 * with the switch off and on. Between the two only the `unanswered` label, the
 * answered count and the tool work kept with the response may differ.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { TOOL_GRADING_DECLARATIONS } from '../../functions/shared/serverGrading/gradingManifest.mjs';
import { BLANK_OPENING_SCENES } from './fixtures/blankOpeningScenes.mjs';
import { openToolDraftRenderer } from './helpers/toolDraftRender.mjs';

const require = createRequire(import.meta.url);
const { TEST_BLANK_ANSWER_SWITCHES, standInTestBlankAnswerSwitchesForTest, testsUseToolBlankRule } = require('../../functions/lib/testBlankAnswer.js');
const secureItems = require('../../functions/lib/secureItems.js');
const secureExamItems = require('../../functions/lib/secureExamItems.js');
const secureExam = require('../../functions/lib/secureExam.js');

let renderer;
let recorded;
before(async () => {
  renderer = await openToolDraftRenderer({ cacheName: 'secure-test-blank' });
  recorded = JSON.parse(await readFile(new URL('./fixtures/toolDraftValidRecords.json', import.meta.url), 'utf8')).scenes;
});
after(() => renderer?.close());

const copy = (value) => JSON.parse(JSON.stringify(value));
const scenes = () => [
  ...renderer.scenes,
  ...BLANK_OPENING_SCENES.map((question) => ({ prompt: 'Prompt.', ...question, questionId: question.id, toolId: question.type })),
];

/** One Test item holding `work`, closed the way every finalize closes it. */
const finalize = async (question, work, useToolRule) => {
  const id = 'qi_1';
  const item = secureItems.storableItem({
    questionInstanceId: id, prompt: question.prompt || 'Prompt.', type: question.type, pathToolId: question.type, bankQuestionId: 'bank',
    privateGrading: { pathToolId: question.type, definition: copy(question) },
  });
  const session = {
    examType: 'courseTest', requiredQuestions: 1, responses: {}, usedQuestionIds: [],
    navigation: { version: 1, cursor: 0, itemOrder: [id], items: { [id]: { state: 'open', slotId: 's1', position: 1 } } },
  };
  const putBack = standInTestBlankAnswerSwitchesForTest({ useToolRule });
  try {
    const next = await secureExamItems.finalizeOpenItems(session, new Map([[id, { item, draftResponse: { responsePayload: { responses: {}, rawJson: JSON.stringify(work) } } }]]), 1_800_000_000_000);
    return { response: next.responses[id], summary: next.summary, review: secureExam.publicReview({ ...next, feedbackReleased: true, status: 'submitted' }) };
  } finally { putBack(); }
};
const gradingOf = ({ grading }) => ({ score: grading.score, isCorrect: grading.isCorrect });

test('on as shipped', () => {
  assert.deepEqual(TEST_BLANK_ANSWER_SWITCHES, { useToolRule: true });
  assert.equal(testsUseToolBlankRule(), true);
});

test('GENERATED: every tool a Test can carry, left untouched: the score is the same off and on, and only the label and the count differ', async () => {
  const certified = new Set();
  const labelMoved = new Set();
  for (const scene of scenes()) {
    const verdict = await secureItems.certifyItem(scene, {}).catch(() => null);
    if (!verdict?.compatible) continue;
    const work = (await renderer.open(scene)).works[0];
    if (!work) continue;
    certified.add(scene.type);
    const off = await finalize(scene, work, false);
    const on = await finalize(scene, work, true);
    assert.deepEqual(gradingOf(on.response), gradingOf(off.response), `${scene.id}: the score`);
    assert.deepEqual(gradingOf(on.response), { score: 0, isCorrect: false }, `${scene.id}: untouched is worth 0`);
    // A miss read into work nobody did would steer Corrections.
    assert.equal(off.response.grading.misconceptionEvidence, undefined, `${scene.id}: no mistake was read into it, so Corrections plans the same`);
    assert.equal(on.response.unanswered, true, `${scene.id}: unanswered`);
    assert.deepEqual(on.summary, { completedQuestions: 0, correctQuestions: 0 });
    if (off.response.unanswered !== true) labelMoved.add(scene.type);
    const strip = ({ unanswered, finalizedFromAutosave, responsePayload, ...rest }) => rest;
    assert.deepEqual(strip(on.response), strip(off.response), `${scene.id}: nothing else in the record moves`);
    assert.equal(on.review.correctQuestions, off.review.correctQuestions);
  }
  assert.deepEqual([...certified].sort(), ['dataModelingLab', 'graphing2', 'intervalNumberLine', 'regressionCalculator', 'relationMapping', 'systemsWorkspace']);
  assert.deepEqual([...labelMoved].sort(), ['dataModelingLab', 'relationMapping', 'systemsWorkspace'], 'the tools whose untouched work holds a value of their own (a field\'s id, a fitted line, a counter)');
});

test('GENERATED: a student\'s work on a Test keeps its score, and is never unanswered while it earns any credit', async () => {
  let credited = 0;
  for (const scene of scenes().filter(({ type }) => TOOL_GRADING_DECLARATIONS[type])) {
    if (!recorded[scene.id]?.length || !(await secureItems.certifyItem(scene, {}).catch(() => null))?.compatible) continue;
    for (const record of recorded[scene.id]) {
      const work = (await renderer.open(scene, { record })).works.at(-1);
      if (!work) continue;
      const off = await finalize(scene, work, false);
      const on = await finalize(scene, work, true);
      assert.deepEqual(gradingOf(on.response), gradingOf(off.response), `${scene.id}: the score`);
      if (off.response.grading.score > 0) { credited += 1; assert.notEqual(on.response.unanswered, true, scene.id); }
    }
  }
  assert.ok(credited > 5, `${credited} credited works were held`);
});

test('work the rule calls blank but a grader pays for stays an answer (no tool does this today)', async () => {
  const item = secureItems.storableItem({ pathToolId: 'intervalNumberLine', privateGrading: { pathToolId: 'intervalNumberLine', definition: {} } });
  const payload = { responses: {}, rawJson: JSON.stringify({ intervals: [], notation: '' }) };
  const putBack = standInTestBlankAnswerSwitchesForTest({ useToolRule: true });
  try {
    const pays = (score, isCorrect = false) => secureItems.savedWorkIsAnswer(item, payload, { grade: async () => ({ score, isCorrect }) });
    assert.deepEqual([await pays(0), await pays(0.25), await pays(1, true)], [false, true, true]);
  } finally { putBack(); }
});
