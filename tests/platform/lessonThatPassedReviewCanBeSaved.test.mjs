// A LESSON THAT PASSED REVIEW CAN BE SAVED.
//
// Four Algebra I lessons (Module 3, Topic 2, Lessons 1 and 4, and their Honors
// files) said "Ready to create" and then failed on Create & Assign: "Unsupported
// field value: undefined". Each has a graph question whose line comes from its
// question family, so no line is written in the file, and the compiler wrote
// `line: { m: undefined, b: undefined }` for it. Firestore refuses that.
//
// The save here is the real Firestore client's own check of the document,
// which runs before anything is sent: no database and no network is used.

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deleteApp, initializeApp } from 'firebase/app';
import { deleteField, doc, getFirestore, terminate, writeBatch } from 'firebase/firestore';
import {
  assertFirestoreSafeAssignmentPayload, parseAssignmentBlueprintText, validateAssignmentQuestions, withoutEmptyFields,
} from '../../src/assignmentBlueprint.js';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';
import { canonicalV5PersistencePatch } from '../../src/platform/contract/storedAssignmentV5.js';
import { flattenV5Sections } from '../../src/platform/contract/assignmentSchemaV5.js';
import { resolveFamilyQuestionInstance } from '../../functions/shared/questionFamilyInstance.mjs';
import { region } from './helpers/sourceContract.mjs';
import { teacherWorkspaceSource } from './helpers/appScreens.mjs';

const LESSONS = [
  'T2_L1_Solving_Systems_by_Graphing',
  'T2_L1_Solving_Systems_by_Graphing_Honors',
  'T2_L4_Graphing_Inequalities_in_Two_Variables',
  'T2_L4_Graphing_Inequalities_in_Two_Variables_Honors',
];
const lessonText = (name) => readFileSync(`teacher-import-jsons/algebra1-module3/${name}.json`, 'utf8');
const review = (text) => buildAssignmentV5PreflightModel(parseAssignmentBlueprintText(text).assignmentV5);

const app = initializeApp({ projectId: 'demo-save-check', apiKey: 'none' }, 'save-check');
const db = getFirestore(app);
after(async () => { await terminate(db); await deleteApp(app); });
/** Throws what Create & Assign would show if Firestore refuses the document. */
const savedByFirestore = (data) => writeBatch(db).set(doc(db, 'assignments', 'new-lesson'), data);

for (const name of LESSONS) {
  test(`${name}: passes review, and Firestore accepts it`, () => {
    const model = review(lessonText(name));
    assert.equal(model.isValid, true, model.errors.join('\n'));
    assert.doesNotThrow(() => savedByFirestore(canonicalV5PersistencePatch(model.assignmentV5)));
    // Create saves the questions once more validated, in the same sections.
    assert.doesNotThrow(() => savedByFirestore({ questions: validateAssignmentQuestions(flattenV5Sections(model.assignmentV5)) }));
  });
}

const LESSON = LESSONS[0];
const withQuestionTwo = (change) => {
  const lesson = JSON.parse(lessonText(LESSON));
  Object.assign(lesson.sections[0].questions[1], change);
  return JSON.stringify(lesson);
};

test('the family still draws the line, and a line that was written is kept', () => {
  const question = review(lessonText(LESSON)).assignmentV5.sections[0].questions[1];
  assert.equal(question.questionFamily.id, 'linear.graphFromSlopeIntercept');
  assert.equal('line' in question && question.line !== undefined, false, 'no line is written for the family');
  const { question: version, error } = resolveFamilyQuestionInstance({ question, assignmentId: 'lesson', storageIndex: 1, allocation: { seat: 0, variant: 0, index: 0 } });
  assert.ok(!error);
  assert.ok(Number.isFinite(version.line.m) && Number.isFinite(version.line.b), 'a student is asked for a real line');

  assert.deepEqual(review(withQuestionTwo({ m: 3, b: -2 })).assignmentV5.sections[0].questions[1].line, { m: 3, b: -2 });
  assert.deepEqual(review(withQuestionTwo({ m: 0, b: 0 })).assignmentV5.sections[0].questions[1].line, { m: 0, b: 0 });
});

test('a graph question with no family and no line is still refused in review', () => {
  for (const written of [{}, { m: 3 }, { b: 2 }]) {
    const model = review(withQuestionTwo({ questionFamily: undefined, prompt: 'Graph y = 3x − 2.', ...written }));
    assert.equal(model.isValid, false);
    assert.match(model.errors.join('\n'), /Question 2 \(graphing2\) is invalid: slopeIntercept mode requires finite line m and b values/);
  }
});

test('an empty field is left out of what is saved; dates and Firestore values are not touched', () => {
  const createdAt = new Date(0);
  const remove = deleteField();
  const payload = { title: 'Lesson', folder: undefined, createdAt, remove, sections: [{ questions: [{ a: undefined, b: null, c: 0, d: '', e: { f: undefined } }] }] };
  const saved = withoutEmptyFields(payload);
  assert.deepEqual(saved, { title: 'Lesson', createdAt, remove, sections: [{ questions: [{ b: null, c: 0, d: '', e: {} }] }] });
  assert.equal(saved.createdAt, createdAt);
  assert.equal(saved.remove, remove);
  assert.throws(() => savedByFirestore({ sections: payload.sections }), /Unsupported field value: undefined/);
  assert.doesNotThrow(() => savedByFirestore({ sections: saved.sections, createdAt }));
});

test('a question that cannot be saved is named as review names it', () => {
  const lesson = (bad) => ({ sections: [
    { title: 'Warm-Up', questions: [{ prompt: 'One' }, { prompt: 'Two' }] },
    { role: 'practice', questions: [{ prompt: 'Three', ...bad }] },
  ] });
  assert.throws(() => assertFirestoreSafeAssignmentPayload(lesson({ table: { rows: [[1, 2]] } })), /^Error: Question 3 \(practice\) cannot be saved\. .*sections\[1\]\.questions\[0\]\.table\.rows\[0\]/);
  assert.throws(() => assertFirestoreSafeAssignmentPayload(lesson({ choices: ['a', undefined] })), /^Error: Question 3 \(practice\) cannot be saved\. A list in it has an empty place/);
  assert.throws(() => assertFirestoreSafeAssignmentPayload({ notes: [[1]] }), /^Error: This assignment cannot be saved\./);
  assert.doesNotThrow(() => assertFirestoreSafeAssignmentPayload(lesson({ empty: undefined })));
});

test('Create and Edit Setup save without empty fields, and a failure stays in the open review', () => {
  const source = teacherWorkspaceSource();
  const create = region(source, 'const handleCreateAssignment = async', 'const updateExistingAssignmentFromReview', 'create');
  assert.match(create, /assertFirestoreSafeAssignmentPayload\(payload\);\s*return \{ assignmentRef, payload: withoutEmptyFields\(payload\), privateLabWrites, classSteps \};/);
  const failure = create.slice(create.lastIndexOf('} else {'));
  assert.match(failure, /throw Object\.assign\(new Error\([\s\S]*Nothing was created[\s\S]*saveTitle: 'Could not create assignment'/);
  assert.doesNotMatch(failure, /toastError/, 'not a notice that leaves by itself');
  const edit = region(source, 'const updateExistingAssignmentFromReview = async', 'const confirmAssignmentPreflight', 'edit setup');
  assert.match(edit, /const persistence = withoutEmptyFields\(canonicalV5PersistencePatch\(model\.assignmentV5\)\);/);
  const confirm = region(source, 'const confirmAssignmentPreflight = async', 'const saveQuestionEditor', 'confirm');
  assert.match(confirm, /const saveProblem = \{ title: error\.saveTitle \|\|/);
});
