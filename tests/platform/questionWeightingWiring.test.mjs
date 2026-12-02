import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { assignmentQuestionEditorSource } from './helpers/splitComponentSource.mjs';
import { appAndTeacherWorkspaceSource } from './helpers/appScreens.mjs';
import { functionsBackendSource } from './helpers/functionsBackendSource.mjs';

const app = appAndTeacherWorkspaceSource();
const editor = assignmentQuestionEditorSource();
const engine = fs.readFileSync('src/QuestionEngine.jsx', 'utf8');
const functionsIndex = functionsBackendSource();

test('teacher editor exposes per-question weight and live recalculation confirmation', () => {
  assert.match(editor, /Grade weight for Question/);
  assert.match(editor, /Suggest ×/);
  assert.match(editor, /Recalculate live grades using/);
  assert.match(editor, /questionWeight/);
});

test('live weight changes preserve trackers and signal Classroom reconciliation', () => {
  assert.match(app, /const weightChanges =/);
  assert.match(app, /source: 'question-weight-change'/);
  assert.match(app, /classroomReleaseSignals/);
  assert.match(app, /normalizeQuestionWeight\(liveQuestion\)/);
});

test('app and server both use weighted assignment scoring', () => {
  // calculateGrade also passes a Practice Pass waiver through; the weighted
  // split is still the one source of the number.
  // ...and the student's own required items (supportProfile: a
  // reduced-item-count accommodation), never a second denominator.
  assert.match(app, /return splitGrade\(\{ tracker: assignmentTracker, assignment: assignmentData(, practicePassRedeemed)?(, supportProfile)? \}\)\.score \?\? 0/);
  assert.match(functionsIndex, /weightedQuestionTotals/);
  assert.match(functionsIndex, /runtimeQuestionsFromAssignment\(assignment\)/);
});

test('students are told when a question counts more than standard weight', () => {
  // Said beside the grade, not above the work (2026-12-02): in the assignment's overview and the phone's status
  // panel, and in the question's Notes. Never as a chip in the page with the question.
  const workspace = fs.readFileSync('src/app/student/assignmentWorkspaceView.jsx', 'utf8');
  assert.match(workspace, /const currentQuestionWeight = normalizeQuestionWeight\(questions\[currentQuestionIndex\]\);/);
  assert.match(workspace, /const questionWeightLine = currentQuestionWeight !== 1\s*\? `This question counts \$\{currentQuestionWeight\} times a standard-weight question/);
  assert.equal((workspace.match(/\{questionWeightLine && <span data-grade-weight=""/g) || []).length, 2, 'the overview and the status panel');
  assert.match(engine, /times a standard-weight question/);
  assert.match(engine, /data-notes-about=""[\s\S]{0,400}questionGradeWeight !== 1 \? <p data-grade-weight=""/);
  assert.doesNotMatch(engine, /Grade weight ×/);
});


test('live weight recalculation opportunistically upgrades old coarse workflow partial credit', () => {
  assert.match(app, /repairAssignmentTrackerForGranularWorkflowCredit/);
  assert.match(app, /questionIndices: weightChanges\.map/);
});
