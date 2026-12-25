/*
 * NO STUDENT WORKSHEET PRINTS AN ANSWER, A KEY, A HINT OR A SOLUTION.
 *
 * Held over every question of every lesson in teacher-import-jsons/ and of our
 * own test lessons (tests/fixtures/lessons), brought in by the platform's own
 * importer and resolved by the worksheet's own builder, for two made-up viewers
 * (a Question Family gives each its own numbers).
 *
 *  1. The sheet does not depend on the key: a question with every key field
 *     taken out prints exactly the same sheet.
 *  2. A "Given" line says only what the student is given: what the question's
 *     own words say, or what that kind of question shows on the screen.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { teacherWorksheetEntries } from '../../src/platform/resources/teacherAssignmentWorksheetExport.js';
import { assignmentWorksheetModel, printableQuestionFromResolved } from '../../src/platform/resources/assignmentWorksheetPdfModel.js';
import { printedParts } from '../../src/platform/resources/assignmentWorksheetParts.js';
import { printedModels } from '../../src/platform/resources/assignmentWorksheetModels.js';
import { printedCards } from '../../src/platform/resources/assignmentWorksheetCards.js';
import { withShuffledSortCards } from '../../src/platform/workflow/sortCardOrder.js';
import { printedWorkspaces } from '../../src/platform/resources/assignmentWorksheetWorkspaces.js';
import { executableSource } from './helpers/sourceContract.mjs';
import { auditWorksheetPrintQuestion } from '../../src/platform/preflight/worksheetPrintPreflight.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const files = ['teacher-import-jsons', 'tests/fixtures/lessons'].flatMap((folder) => (
  readdirSync(path.join(root, folder), { recursive: true }).filter((name) => name.endsWith('.json')).sort().map((name) => path.join(folder, name))
));

const everyQuestion = files.flatMap((name) => {
  const { assignmentV5 } = parseAssignmentBlueprintText(readFileSync(path.join(root, name), 'utf8'));
  return ['made-up-viewer-one', 'made-up-viewer-two'].flatMap((id) => (
    teacherWorksheetEntries({ assignment: { id: path.basename(name, '.json'), ...assignmentV5 }, student: { id } })
      .printableEntries.map(({ question, sourceIndex }) => ({ question, where: `${name} question ${question.questionId || sourceIndex} for ${id}` }))
  ));
});

// Every field that holds an answer, a key, a hint or a solution, wherever it sits.
const KEY_FIELD = /^(answers?|accepted\w*|expected\w*|correct\w*|grading|solution\w*|exactSolution|workedSolution|generatedAnswer|tableAnswers|validSchemes|intervals|scaffold|guidedNotes|example|hints?|attemptFeedback|misconceptions?|optionRationales|directionSteps|numericTolerance|predictionTolerance|teacherNotes)$/;
// A field that is the key only in one kind of question: a number line's
// inequality is its key in words, and a line to graph is the graph itself.
const KEY_IN_KIND = {
  intervalNumberLine: ['inequalityText', 'inequality'],
  graphing2: ['line', 'orientation', 'value', 'slope'],
  transformationsLab: ['function', 'target'],
};
const isKeyField = (key, owner) => KEY_FIELD.test(key) || Boolean(KEY_IN_KIND[owner.type]?.includes(key));
// These work the answer out from the mathematics they give, so some hold no key.
const KEY_IS_WORKED_OUT = new Set(['relationMapping', 'graphAnalysis', 'inverseCompositionLab', 'polynomialWorkshop', 'matrixLab']);
const withoutKey = (value, removed) => {
  if (Array.isArray(value)) return value.map((entry) => withoutKey(entry, removed));
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).flatMap(([key, entry]) => {
    if (isKeyField(key, value)) { removed.push(key); return []; }
    return [[key, withoutKey(entry, removed)]];
  }));
};

test('every built-in lesson is read', () => {
  assert.ok(files.length >= 57, `${files.length} lesson files`);
  assert.ok(everyQuestion.length >= 2 * 1729, `${everyQuestion.length} questions`);
});

// The screen settles the order of a sort's cards before anything is drawn. It
// keeps the written order where any of the question's words, its worked
// solution's too, name a card by number, so the order is settled first here.
const asOnScreen = (question) => {
  const { workflow, ...rest } = withShuffledSortCards(question);
  return workflow ? { ...rest, workflow: workflow.map((stage) => ({ ...stage, cardOrder: 'shuffled' })) } : question;
};

test('a student sheet is the same with the whole key taken out of the question', () => {
  const leaks = [];
  const noKey = [];
  everyQuestion.forEach(({ question: written, where }) => {
    const question = asOnScreen(written);
    const removed = [];
    const blind = withoutKey(question, removed);
    if (!removed.length && !KEY_IS_WORKED_OUT.has(question.type)) noKey.push(where);
    try {
      // A transformation question's screen draws its function or target, so the sheet does (worksheetGivesRoomToDraw.test.mjs holds which).
      const whole = { partsOf: (asked) => ({ ...printedParts(asked), ...printedCards(asked), ...printedModels(asked) }), ...(question.type === 'transformationsLab' ? {} : { workspacesOf: printedWorkspaces }) };
      assert.deepEqual(printableQuestionFromResolved(question, whole), printableQuestionFromResolved(blind, whole));
    } catch {
      leaks.push(where);
    }
  });
  assert.deepEqual(leaks, []);
  assert.deepEqual(noKey, [], 'each of these must hold a key field for this test to take out');
});

// The kinds of question whose tool draws its equations or inequality on the
// screen, so the sheet states them whether or not the words do.
const SHOWN_ON_SCREEN = new Set(['stepAlgebra', 'systemsWorkspace', 'matrixLab']);
const plain = (text) => String(text ?? '')
  .replace(/[−–]/g, '-').replace(/\\le(?:q)?(?![a-z])/g, '≤').replace(/\\ge(?:q)?(?![a-z])/g, '≥')
  .replace(/\\left|\\right/g, '').replace(/[\s$\\{}*]/g, '').toLowerCase();

test('a "Given" box says each relation once, and calls an inequality one', () => {
  let inequalities = 0;
  everyQuestion.forEach(({ question, where }) => {
    const givens = printableQuestionFromResolved(question).givens.map((line) => /^([A-Za-z]+(?: \d+)?): (.*)$/.exec(line)?.slice(1) || ['', line]);
    assert.equal(new Set(givens.map(([, relation]) => plain(relation))).size, givens.length, `${where}: ${givens.join(' | ')}`);
    givens.forEach(([name, relation]) => {
      if (/^Equation$|^Inequality$/.test(name)) assert.equal(name === 'Inequality', /[<>≤≥]/.test(plain(relation)), `${where}: ${name}: ${relation}`);
      if (name === 'Inequality') inequalities += 1;
    });
  });
  assert.ok(inequalities >= 2 * 42, `${inequalities} inequalities`);
});

test('a "Given" line says only what the student is given', () => {
  const unsaid = [];
  everyQuestion.forEach(({ question, where }) => {
    const sheet = printableQuestionFromResolved(question);
    if (SHOWN_ON_SCREEN.has(question.type) && question.showEquations !== false) return;
    const said = plain(`${sheet.prompt} ${sheet.directions} ${sheet.scenario}`);
    sheet.givens.forEach((line) => {
      if (!said.includes(plain(line.replace(/^[A-Za-z]+( \d+)?: /, '')))) unsaid.push(`${where}: ${line}`);
    });
  });
  assert.deepEqual(unsaid, []);
});

test('a number line question that leaves its inequality to the student still passes the print check', () => {
  const numberLines = everyQuestion.filter(({ question }) => question.type === 'intervalNumberLine' && question.inequalityText);
  assert.ok(numberLines.length >= 2 * 17, `${numberLines.length} number line questions with an inequality`);
  numberLines.forEach(({ question, where }) => assert.deepEqual(auditWorksheetPrintQuestion(question).errors, [], where));
  // An inequality to solve is still printed, and still required by the check.
  const solve = { type: 'stepAlgebra', prompt: 'Solve the inequality.', inequalityText: '2x + 1 < 7' };
  assert.deepEqual(printableQuestionFromResolved(solve).givens, ['Inequality: $2x + 1 < 7$']);
  // The sheet always prints that line, so no question can show the check still
  // asks for it: only its own words can.
  const check = executableSource(readFileSync(new URL('../../src/platform/preflight/worksheetPrintPreflight.js', import.meta.url), 'utf8'));
  assert.match(check, /\|\| \(clean\(question\.inequalityText \|\| question\.inequality\) && !isNumberLineType\(/);
});

test('a finished student sheet holds no answer and no solution line, whatever its questions hold', () => {
  const question = { type: 'algebra', prompt: 'Solve.', expected: 'ANSWER', workedSolution: ['SOLUTION'], solutionReview: { answerSummary: 'ANSWER', reasoning: ['SOLUTION'] } };
  const sheet = (outputMode) => JSON.stringify(assignmentWorksheetModel({ entries: [{ question }], outputMode }));
  assert.doesNotMatch(sheet('student'), /ANSWER|SOLUTION|answerLines|solutionLines/);
  assert.match(sheet('teacher'), /ANSWER.*SOLUTION/);
});
