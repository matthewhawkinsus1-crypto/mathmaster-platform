// THE CARDS THAT TELL AN AI HOW TO WRITE EACH ACTION (slice A3 of docs/plans/2026-12-22-built-in-ai-design.md).
//
// A card is a promise: write this, and MathMaster builds it and marks it. So every example here goes through the real
// import, once for each action on its card, and a right and a wrong answer go through the real marking. The right answers
// are worked out by hand in fixtures/authoringCardWork.mjs. With AUTHORING_CARDS off, the AI's instructions do not change.
import test from 'node:test';
import assert from 'node:assert/strict';

import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { ACTION_CARDS, AUTHORING_CARDS } from '../../src/platform/contract/authoringCards.js';
import { ACTION_CARDS_SECTION, CONTRACT_SLICES, authoringContractSections, buildAuthoringContract, buildContractSlice } from '../../src/platform/contract/authoringContract.js';
import { AUTHORING_INTENT_V5_ACTIONS } from '../../src/platform/contract/authoringIntentV5.js';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';
import { deliveredQuestionForGrading } from '../../functions/shared/serverGrading/deliveredQuestion.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { buildToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { CARD_WORK, MARKED_WRONGLY_TODAY } from './fixtures/authoringCardWork.mjs';
import { ACTIONS_NOT_LISTED, ACTIONS_ONLY_LISTED } from './fixtures/authoringSheetGaps.mjs';

const COURSES = ['grade6', 'grade7', 'grade8', 'algebra1', 'algebra2'];
const STANDARD = { grade6: '6.4B', grade7: '7.4A', grade8: '8.4B', algebra1: 'A.3C', algebra2: 'A2.7E' };
const DAY = new Date(0);
const sheet = (courseId, cards) => buildAuthoringContract({ courseId, generatedAt: DAY, cards });
const everyAction = ACTION_CARDS.flatMap((card) => card.actions.map((action) => ({ card, action })));

const build = (card, action, example = card.example, courseId = (card.courses || COURSES).at(-1)) => {
  const parsed = parseAssignmentBlueprintText(JSON.stringify({
    schemaVersion: 5,
    assignment: { title: 'Cards', courseId, instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
    sections: [{ role: 'classwork', title: 'Classwork', questions: [{
      primaryStandard: STANDARD[courseId], dok: 2, difficultyBand: 2, studentActions: [...(card.with || []), action], ...example,
    }] }],
  }));
  return { parsed, question: deliveredQuestionForGrading(parsed.questions[0]) };
};

const responseFor = (question, work) => {
  if (work.tool) return buildToolResponse({ question, toolId: question.type === 'graphAnalysis' ? 'graphWorkspace' : question.type, contractVersion: 1, work: work.tool });
  if (work.steps) return buildToolResponse({ question, toolId: 'composedWorkflow', contractVersion: 1, work: { responses: work.steps } });
  if (work.fields) return { kind: 'fields', fields: Object.entries(work.fields).map(([id, value]) => ({ id, value })) };
  return { value: work.value };
};
const mark = (question, work) => {
  const { graded, isCorrect, reason } = gradeServerResponse({ question, response: responseFor(question, work) });
  return { graded, isCorrect, reason: reason || null };
};

test('every action the instructions only list, or leave out, has a card; and no action has two', () => {
  const carded = everyAction.map(({ action }) => action);
  assert.deepEqual(carded.filter((action, index) => carded.indexOf(action) !== index), [], 'one card for each action');
  assert.deepEqual([...carded].sort(), [...ACTIONS_ONLY_LISTED, ...ACTIONS_NOT_LISTED.TO_SAY].sort());
  assert.deepEqual(Object.keys(CARD_WORK).sort(), [...carded].sort(), 'and student work for each');
});

test('every example is a real question: the import and Pre-Flight have nothing against it, in every course it suits', () => {
  for (const { card, action } of everyAction) {
    for (const courseId of card.courses || COURSES) {
      const { parsed } = build(card, action, card.example, courseId);
      const preflight = buildAssignmentV5PreflightModel(parsed.assignmentV5, { isNewAssignment: true });
      const said = [...(parsed.errors || []), ...(preflight.errors || [])].map((entry) => entry?.message || entry);
      assert.deepEqual(said, [], `${action} in ${courseId}`);
    }
  }
});

test('MathMaster marks a right answer right and a wrong answer wrong', () => {
  for (const { card, action } of everyAction) {
    const work = CARD_WORK[action];
    const { question } = build(card, action);
    if (work.onDevice) {
      assert.match(mark(question, { value: '1' }).reason, /^not-server-gradable:/, `${action} is still marked elsewhere: ${work.onDevice}`);
      continue;
    }
    const right = mark(question, work.right);
    const wrong = mark(question, work.wrong);
    if (MARKED_WRONGLY_TODAY[action]) {
      assert.notEqual(right.isCorrect, true, `${action} is marked correctly now: take it out of MARKED_WRONGLY_TODAY`);
      continue;
    }
    assert.deepEqual(right, { graded: true, isCorrect: true, reason: null }, `${action}, the right answer`);
    assert.equal(wrong.graded, true, `${action}, the wrong answer is marked`);
    assert.equal(wrong.isCorrect, false, `${action}, the wrong answer`);
  }
});

/** Every number inside the example's mathematics, with a copy of the example in which only that number is one more. */
const oneNumberChanged = (example) => {
  const found = [];
  const walk = (value, path) => {
    if (typeof value === 'number') found.push(path);
    else if (value && typeof value === 'object') Object.entries(value).forEach(([key, inner]) => walk(inner, [...path, key]));
  };
  walk(example, []);
  return found.map((path) => {
    const copy = structuredClone(example);
    const holder = path.slice(0, -1).reduce((at, key) => at[key], copy);
    holder[path.at(-1)] += 1;
    return { path: path.join('.'), copy };
  });
};

test('no number in an example is dropped on the way in: change one, and the question changes', () => {
  for (const card of ACTION_CARDS) {
    const before = card.actions.map((action) => JSON.stringify(build(card, action).question));
    for (const { path, copy } of oneNumberChanged(card.example)) {
      const changes = card.actions.some((action, index) => {
        try { return JSON.stringify(build(card, action, copy).question) !== before[index]; } catch { return true; } // Refused: it was read.
      });
      assert.ok(changes, `${card.actions[0]}: the import does nothing with ${path}`);
    }
  }
});

test('with the switch off, the instructions have no cards', () => {
  assert.equal(AUTHORING_CARDS, false);
  for (const courseId of [null, ...COURSES]) {
    const off = buildAuthoringContract({ courseId, generatedAt: DAY });
    assert.equal(off, sheet(courseId, false));
    assert.doesNotMatch(off, new RegExp(ACTION_CARDS_SECTION));
    assert.ok(off.includes(`## Common studentActions\n${AUTHORING_INTENT_V5_ACTIONS.join(', ')}\n\n## Supports`), 'the list is the compiler\'s own, whole');
  }
  assert.ok(!authoringContractSections().includes(ACTION_CARDS_SECTION));
});

test('with the switch on, only the cards and the list of names are different', () => {
  for (const courseId of [null, ...COURSES]) {
    const on = sheet(courseId, true);
    const [head, rest] = on.split(`## ${ACTION_CARDS_SECTION}\n`);
    const tail = rest.slice(rest.indexOf('\n## ') + 1);
    const names = head.slice(head.indexOf('## Common studentActions\n') + '## Common studentActions\n'.length).trim();
    assert.equal(head.replace(names, AUTHORING_INTENT_V5_ACTIONS.join(', ')) + tail, sheet(courseId, false), String(courseId));
  }
});

test('a course is told only about the actions that suit it, and every action it is told about is explained', () => {
  for (const courseId of COURSES) {
    const on = sheet(courseId, true);
    const names = on.split('## Common studentActions\n')[1].split('\n')[0].split(', ');
    const section = on.split(`## ${ACTION_CARDS_SECTION}\n`)[1].split('\n## ')[0];
    for (const { card, action } of everyAction) {
      const suits = !card.courses || card.courses.includes(courseId);
      assert.equal(names.includes(action), suits, `${action} in ${courseId}`);
      assert.equal(section.includes(`\`${action}\``), suits, `${action} in ${courseId}`);
    }
    const elsewhere = on.replace(names.join(', '), '');
    assert.deepEqual(names.filter((name) => !new RegExp(`\\b${name}\\b`).test(elsewhere)), [], `${courseId}: named and never explained`);
  }
});

test('the instructions stay small enough to paste', () => {
  // Letters in the longest sheet, with room for a few more cards. Past this, split the cards instead of raising the number.
  for (const [courseId, most] of [['grade6', 125_000], ['grade7', 125_000], ['grade8', 125_000], ['algebra1', 130_000], ['algebra2', 130_000]]) {
    const { length } = sheet(courseId, true);
    assert.ok(length <= most, `${courseId}: ${length} letters, and the most is ${most}`);
  }
});

test('a request to repair one question does not carry the cards', () => {
  for (const sections of Object.values(CONTRACT_SLICES)) {
    assert.ok(!sections.includes(ACTION_CARDS_SECTION));
    assert.doesNotMatch(buildContractSlice({ sections, courseId: 'algebra1' }), new RegExp(ACTION_CARDS_SECTION));
  }
});

test('the words on the cards are short', () => {
  for (const card of ACTION_CARDS) {
    for (const text of [card.does, card.example.prompt]) {
      for (const sentence of text.split(/(?<=[.?!])\s+/)) {
        assert.ok(sentence.split(/\s+/).length <= 20, `${card.actions[0]}: "${sentence}"`);
      }
    }
  }
});
