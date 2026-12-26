import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { appAndTeacherWorkspaceSource } from './helpers/appScreens.mjs';

const modal = fs.readFileSync('src/components/teacher/LessonPreflightModal.jsx', 'utf8');
const app = appAndTeacherWorkspaceSource();

test('Assignment Review groups validation blockers by exact question', () => {
  assert.match(modal, /groupQuestionPreflightIssues\(validationErrors, previewQuestions\)/);
  assert.match(modal, /Questions MathMaster can target directly/);
  assert.match(modal, /Question \{issue\.questionNumber\}/);
});

test('question-specific blocker exposes a plain-language AI repair action', () => {
  assert.match(modal, /Repair with AI/);
  assert.match(modal, /Anything else you want the AI to know\?/);
  assert.match(modal, /Copy AI Repair Request/);
  assert.match(modal, /Paste AI Replacement/);
});

test('repair request automatically includes MathMaster blockers plus optional teacher note', () => {
  assert.match(modal, /MathMaster found these blockers for this question/);
  assert.match(modal, /Teacher note:/);
  assert.match(modal, /buildQuestionRepairRequest/);
});

test('pasted replacement is checked before becoming the working assignment', () => {
  assert.match(modal, /parseQuestionRepairResponse\(raw\)/);
  assert.match(modal, /replaceQuestionAtFlatIndex/);
  assert.match(modal, /buildAssignmentV5PreflightModel\(candidate, \{ modelNamesRequired: newAssignmentRules \}\)/);
  assert.match(modal, /The replacement still has blockers/);
  assert.match(modal, /newlyIntroducedPreflightErrors/);
  assert.match(modal, /The replacement introduced a new assignment blocker/);
  assert.match(modal, /setWorkingAssignmentV5\(candidateModel\.assignmentV5\)/);
});

test('reviewed assignment is rebuilt from repaired working content', () => {
  assert.match(modal, /useState\(\(\) => assignmentV5\)/);
  assert.match(modal, /buildPreflightReviewedAssignmentV5\(workingAssignmentV5, draft\)/);
});

test('representation audit follows repaired live questions instead of stale imported questions', () => {
  assert.match(modal, /<RepresentationAudit questions=\{previewQuestions\}/);
});

test('existing assignments with student evidence disable targeted question rewriting in review', () => {
  // Locked as it opens; unlocked only when the server says no student has work.
  assert.doesNotMatch(app, /allowQuestionRepair:\s*!allStudents\.some/);
  assert.match(fs.readFileSync('src/app/teacher/TeacherWorkspace.jsx', 'utf8'), /allowQuestionRepair: false,\s*questionLock: 'checking',/);
  assert.match(fs.readFileSync('src/app/teacher/workspaceAssignmentActions.js', 'utf8'), /allowQuestionRepair: questionLock === 'open'/);
  // Passed to the Pre-Flight modal by the teacher's screen (its own module since G2).
  assert.match(fs.readFileSync('src/app/teacher/TeacherWorkspace.jsx', 'utf8'), /allowQuestionRepair=\{assignmentPreflight\.allowQuestionRepair !== false\}/);
  assert.match(modal, /allowQuestionRepair = true/);
  assert.match(modal, /disabled=\{!allowQuestionRepair\}/);
  assert.match(modal, /Student records already exist, so question content is locked/);
});

test('save handler independently blocks reviewed question-content changes after student evidence exists', () => {
  // The comparison itself is run, question by question, in setupEditGuard.test.mjs.
  const guard = fs.readFileSync('src/platform/preflight/setupEditGuard.js', 'utf8');
  assert.match(guard, /same\(flattenV5Sections\(untouched\), flattenV5Sections\(reviewedV5\)\) \? \[\] : \['questions'\]/);
  assert.match(app, /reviewedV5: model\.assignmentV5,/);
  assert.match(app, /if \(hasStudentData\) throw new Error\(setupHeldMessage\(heldChanges\)\);/);
});

console.log('assignmentReviewTargetedRepair.test.mjs: all assertions passed');
