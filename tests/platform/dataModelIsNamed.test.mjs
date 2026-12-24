/*
 * DATA-MODEL-IS-NAMED (owner decision Q238): Pre-Flight will not publish a data
 * question marked by a model family that its author never named. Only the
 * author is asked: a question already with students is marked as before.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import dataModelingGrader from '../../functions/shared/serverGrading/tools/dataModelingLab.mjs';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';
import { DATA_MODELING_MODES } from '../../functions/shared/toolMath/dataModeling/dataModelingPlan.mjs';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { prepareStoredAssignmentForReuse } from '../../src/platform/assignments/libraryAssignmentReuse.js';
import { storedAssignmentToV5 } from '../../src/platform/contract/storedAssignmentV5.js';
import { auditAssignmentDataModelNames, dataModelIsUnnamed, questionsThatMustNameTheirModel } from '../../src/platform/preflight/dataModelNamePreflight.js';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';

const POINTS = [[1, 2.1], [2, 3.9], [3, 6.2], [4, 8.3], [5, 9.8], [6, 12.4]];
const lesson = (fields = {}, studentActions = ['analyzeData']) => ({
  schemaVersion: 5,
  assignment: { title: 'P', courseId: 'algebra2' },
  sections: [{ role: 'classwork', title: 'C', questions: [{ prompt: 'Which model?', primaryStandard: 'A2.8A', studentActions, data: { points: POINTS }, ...fields }] }],
});
const preflight = (...args) => buildAssignmentV5PreflightModel(parseAssignmentBlueprintText(JSON.stringify(lesson(...args))).assignmentV5 || lesson(...args), { isNewAssignment: true });
const asks = (model) => model.errors.filter((message) => /expectedModel/.test(message));

test('Pre-Flight blocks publishing until the model is named, says so in plain words, and is then satisfied', () => {
  for (const [fields, actions] of [[{}, ['analyzeData']], [{ mode: 'modelCompare' }, ['analyzeData']], [{ predictionX: 8 }, ['predictFromModel']]]) {
    const asked = preflight(fields, actions);
    assert.equal(asked.isValid, false);
    assert.deepEqual(asks(asked), ['Question 1 asks students to use a model for the data, but does not say which model is right. Add `expectedModel`: "linear", "quadratic", "exponential" or "squareRoot". Without it, the closest fit is marked right, and that is almost always a quadratic.']);
    // The teacher is taken to the question itself.
    assert.equal(asked.diagnostics.find((entry) => /expectedModel/.test(entry.message)).questionIndex, 0);
    assert.deepEqual(asks(preflight({ ...fields, expectedModel: 'linear' }, actions)), [], 'named, and kept by the import');
  }
});

test('exactly the modes marked by an unnamed family are asked', () => {
  const asked = DATA_MODELING_MODES.filter((mode) => dataModelIsUnnamed({ type: 'dataModelingLab', mode, points: POINTS, predictionX: 8 }));
  assert.deepEqual(asked, ['full', 'prediction', 'modelCompare']);
  // Checked against the grader: only there does the named family change a mark.
  const work = { slope: 2, intercept: 0, a: 1, b: 1, c: 1, base: 2, h: 0, k: 0, r: 0.9, direction: 'positive', strength: 'strong', causation: 'association', modelChoice: 'linear', predictionX: 12, predictionY: 24.4, predictionType: 'extrapolation' };
  const marks = (mode, expectedModel) => JSON.stringify(gradeWorkWithGrader({ grader: dataModelingGrader, question: { type: 'dataModelingLab', mode, points: POINTS, predictionX: 8, predictionTolerance: 0.3, expectedModel }, work }).parts);
  DATA_MODELING_MODES.forEach((mode) => assert.equal(marks(mode, 'linear') !== marks(mode, 'quadratic'), asked.includes(mode), mode));
});

test('a named, excluded or other question is not asked about, and a name the lab does not know is no name', () => {
  const question = { type: 'dataModelingLab', points: POINTS };
  assert.equal(dataModelIsUnnamed({ toolId: 'dataModelingLab', points: POINTS }), true, 'a workspace that holds the lab');
  assert.equal(dataModelIsUnnamed({ ...question, expectedModel: 'cubic' }), true);
  for (const expectedModel of ['linear', 'quadratic', 'exponential', 'squareRoot']) assert.equal(dataModelIsUnnamed({ ...question, expectedModel }), false);
  assert.equal(dataModelIsUnnamed({ type: 'multiAnswer' }), false);
  const unasked = auditAssignmentDataModelNames([question]);
  assert.deepEqual([unasked.errors.length, unasked.warnings.length], [0, 1], 'a warning, unless a name is required');
  assert.deepEqual(auditAssignmentDataModelNames([{ ...question, teacherExcluded: true }], { required: true }).errors, []);
  assert.equal(auditAssignmentDataModelNames([{ ...question, teacherExcluded: true }], { deliveredOnly: false, required: true }).errors.length, 1);
});

test('a question already with students, with no model named, is marked as before', () => {
  const grade = (modelChoice) => gradeWorkWithGrader({ grader: dataModelingGrader, question: { type: 'dataModelingLab', mode: 'modelCompare', points: POINTS }, work: { modelChoice } });
  assert.deepEqual([grade('quadratic').isCorrect, grade('linear').isCorrect], [true, false]);
});

test('no committed lesson is stopped', () => {
  let questions = 0;
  for (const file of execSync('git ls-files "teacher-import-jsons/*.json" "docs/assignments/*.json"', { cwd: new URL('../..', import.meta.url) }).toString().trim().split('\n')) {
    const source = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
    if (!Array.isArray(JSON.parse(source).sections)) continue;
    const compiled = parseAssignmentBlueprintText(source).questions;
    questions += compiled.length;
    assert.deepEqual(auditAssignmentDataModelNames(compiled), { errors: [], warnings: [] }, file);
  }
  assert.ok(questions > 500, `${questions} questions`);
});

/** A saved assignment: question 1 is any question, question 2 names no model. */
const saved = () => {
  const source = lesson({ mode: 'modelCompare' });
  source.sections[0].questions.unshift({ prompt: 'What is 2 + 2?', primaryStandard: 'A2.8A', studentActions: ['enterAnswer'], answerFields: [{ id: 'a', label: 'Sum', answer: '4' }] });
  const { questions, assignmentV5 } = parseAssignmentBlueprintText(JSON.stringify(source));
  return { ...assignmentV5, id: 'a1', title: 'P', questions: questions.map((question, index) => ({ ...question, questionId: `q${index + 1}` })) };
};
const asks2 = (model) => [asks(model).length, model.warnings.filter((message) => /expectedModel/.test(message)).length];

test('an assignment already saved is warned, not stopped: a repair to one question is not refused for another', () => {
  const assignment = saved();
  const edited = assignment.questions.map((question, index) => (index === 0 ? { ...question, prompt: 'What is 2 + 3?' } : question));
  const judge = (questions, live) => buildAssignmentV5PreflightModel(storedAssignmentToV5(assignment, { questions }), {
    modelNamesRequired: questionsThatMustNameTheirModel(assignment.questions, questions, { live }),
  });
  for (const live of [true, false]) {
    const model = judge(edited, live);
    assert.deepEqual([model.isValid, ...asks2(model)], [true, 0, 1], model.errors.join('; '));
  }
  // The question being changed has to name it; with student work it cannot, so there it is warned.
  const changed = assignment.questions.map((question, index) => (index === 1 ? { ...question, prompt: 'Which model is best?' } : question));
  assert.deepEqual(asks2(judge(changed, false)), [1, 0]);
  assert.deepEqual(asks2(judge(changed, true)), [0, 1]);
  // One being added has to, live or not.
  const added = [...assignment.questions, { ...assignment.questions[1], questionId: 'q3' }];
  assert.deepEqual(asks2(judge(added, true)), [1, 1]);
  // Used again, or its dates changed: warned. New: stopped.
  assert.ok(prepareStoredAssignmentForReuse(assignment).warnings.some((message) => /expectedModel/.test(message)));
  assert.deepEqual(asks2(buildAssignmentV5PreflightModel(storedAssignmentToV5(assignment))), [0, 1]);
  assert.deepEqual(asks2(buildAssignmentV5PreflightModel(storedAssignmentToV5(assignment), { isNewAssignment: true })), [1, 0]);
});

test('every way a new assignment is made asks for the name, and the editor asks it of what it changes', () => {
  const read = (file) => readFileSync(new URL(`../../src/${file}`, import.meta.url), 'utf8');
  const actions = read('app/teacher/workspaceAssignmentActions.js');
  assert.match(actions, /PreflightModel\(result\.parsed\.assignmentV5, \{ modelNamesRequired: true \}\)/, 'intake');
  assert.match(actions, /PreflightModel\(reviewedCandidate, \{ modelNamesRequired: assignmentPreflight\?\.authoredNow === true \}\)/, 'create');
  assert.match(actions, /const modelNamesRequired = questionsThatMustNameTheirModel\(\n\s+normalizeAssignmentQuestions\(getStoredAssignmentQuestions\(questionEditorAssignment\)\), normalizedQuestions, \{ live \},/, 'the editor\'s Save');
  assert.match(read('AssignmentQuestionEditorBase.jsx'), /modelNamesRequired: liveRepair \? \[\] : \[nextQuestion\.questionId\]/, 'a replacement');
  assert.match(read('components/teacher/LessonPreflightModal.jsx'), /isNewAssignment: newAssignmentRules \}/, 'Review');
  const draft = read('platform/preflight/incompleteAssignmentDraft.js');
  assert.equal(draft.match(/buildAssignmentV5PreflightModel\(canonical/g).length, draft.match(/modelNamesRequired: true/g).length, 'an Incomplete draft');
});
