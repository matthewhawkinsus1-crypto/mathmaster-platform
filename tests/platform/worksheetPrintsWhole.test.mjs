/*
 * A QUESTION PRINTS WHOLE.
 *
 * Over every question of every lesson in teacher-import-jsons/, for two made-up
 * viewers: what the screen asks and offers is on the student sheet, in the
 * screen's own order. What the sheet must never say is worksheetPrintsNoAnswer.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildAssignmentWorksheetModel, PRINT_OUTPUT_MODES, printableQuestionFromResolved } from '../../src/platform/resources/assignmentWorksheetPdfModel.js';
import { printedParts } from '../../src/platform/resources/assignmentWorksheetParts.js';
import { buildTeacherAssignmentWorksheetModel } from '../../src/platform/resources/teacherAssignmentWorksheetExport.js';
import { choiceOptionsForField, choiceSeed } from '../../src/platform/interaction/choiceOptions.js';
import { executableSource } from './helpers/sourceContract.mjs';
import { fileURLToPath } from 'node:url';
import { everyQuestionIn } from './helpers/builtInWorksheetQuestions.mjs';

const everyQuestion = everyQuestionIn(...['../../teacher-import-jsons', '../fixtures/lessons'].map((folder) => fileURLToPath(new URL(folder, import.meta.url))));
const ofKind = (type) => everyQuestion.filter(({ question }) => question.type === type);

// What the student's screen shows for one part. MultiAnswerGrader.jsx cannot be
// loaded outside a browser build, so its own line is written out here, and the
// first test holds that it is still that line. When the screen's order changes,
// that test goes red until the sheet is shown to follow it.
const choicesOnScreen = (question, field) => choiceOptionsForField(field, choiceSeed(question.questionId || question.prompt, field.id));

test('the screen still orders a part\'s choices by the line the sheet is compared with', () => {
  const screen = executableSource(readFileSync(new URL('../../src/MultiAnswerGrader.jsx', import.meta.url), 'utf8'));
  const orders = screen.match(/choiceOptionsForField\(field, [^\n]*/g);
  assert.deepEqual(orders, ['choiceOptionsForField(field, choiceSeed(question.questionId || question.prompt, field.id));']);
  assert.match(screen, /\{choiceOptions \? \(\s*<ChoiceFieldOptions[\s\S]*?options=\{choiceOptions\}/);
});

test('a question answered in parts prints every part: its label, and its choices as the same viewer\'s screen orders them', () => {
  const asked = ofKind('multiAnswer');
  assert.ok(asked.length >= 2 * 965, `${asked.length} questions in parts`);
  let choices = 0;
  asked.forEach(({ question, where }) => {
    const { parts } = printableQuestionFromResolved(question, { partsOf: printedParts });
    assert.equal(parts.length, question.answerFields.length, where);
    question.answerFields.forEach((field, index) => {
      const part = parts[index];
      assert.ok(part.label.text, where);
      assert.doesNotMatch(part.label.text, /\{[a-z]\w*\}(?![^$]*\$)/i, `${where}: a name in braces`);
      if (!field.followThrough) assert.equal(part.label.text, String(field.label).trim(), where);
      const onScreen = choicesOnScreen(question, field);
      assert.deepEqual(part.choices?.map((choice) => choice.text), onScreen?.map(String), where);
      assert.deepEqual(part.choices?.map((choice) => choice.label), onScreen?.map((_, place) => 'ABCDEFGH'[place]), where);
      if (part.choices) choices += 1;
    });
  });
  assert.ok(choices >= 2 * 802, `${choices} parts with choices`);
});

test('parts are lettered, but not over letters or steps their author wrote, nor a part alone', () => {
  const marksOf = (...labels) => printedParts({ type: 'multiAnswer', prompt: 'P', answerFields: labels.map((label, index) => ({ id: `f${index}`, label, answer: '1' })) }).parts.map((part) => part.mark);
  assert.deepEqual(marksOf('Slope', 'y-intercept', 'A point on it'), ['a.', 'b.', 'c.']);
  for (const own of [['a. The inequality', 'b. The total'], ['(2^(1/2))^6 =', '(a) Which is larger?'], ['Step 1: divide', 'Step 2: check'], ['1. First', '2. Second'], ['Only one']]) {
    assert.deepEqual(marksOf(...own), own.map(() => undefined), own[0]);
  }
  // Mathematics that only looks marked, and words that begin with the letter a.
  assert.deepEqual(marksOf('a =', 'b ='), ['a.', 'b.']);
  assert.deepEqual(marksOf('A line through (0, 0)', '(x + 1)(x − 2) ='), ['a.', 'b.']);
});

test('a part that builds on an earlier one says so in words, never as a name in braces', () => {
  const { parts } = printedParts({ type: 'multiAnswer', prompt: 'A line.', answerFields: [
    { id: 'm', label: 'Slope', answer: '3' },
    { id: 'b', label: 'Using {m}, find the y-intercept', answer: '2', followThrough: { from: ['m'], rule: 'lineThroughPoint' } },
  ] });
  assert.deepEqual(parts.map((part) => part.label.text), ['Slope', 'Using your slope, find the y-intercept']);
});

test('the student\'s export and the teacher\'s both print the parts, and a question with none is as before', async () => {
  const questions = [
    { type: 'multiAnswer', prompt: 'Describe the line.', answerFields: [{ id: 'way', label: 'It…', type: 'choice', options: ['rises', 'falls', 'is flat'], answer: 'rises' }] },
    { type: 'algebra', prompt: 'Solve x + 1 = 2.' },
  ];
  const assignment = { id: 'a', schemaVersion: 5, sections: [{ id: 's', role: 'practice', questions }] };
  const models = [await buildAssignmentWorksheetModel({ entries: questions.map((question) => ({ question })) })];
  for (const outputMode of Object.values(PRINT_OUTPUT_MODES)) {
    models.push(await buildTeacherAssignmentWorksheetModel({ assignment, student: { id: 'made-up' }, outputMode }, async (asked) => asked.map(() => ['an answer'])));
  }
  assert.equal(models.length, 4);
  models.forEach((model) => {
    const [inParts, plain] = model.sections[0].questions;
    assert.deepEqual(inParts.parts.map((part) => [part.label.text, part.choices.map((choice) => choice.text).sort()]), [['It…', ['falls', 'is flat', 'rises']]]);
    assert.equal('parts' in plain, false);
  });
});
