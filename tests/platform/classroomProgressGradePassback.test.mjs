import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { appFactorySeam, appFactorySource, appHookSource, appSurfaceSource } from './helpers/appScreens.mjs';
import { functionsBackendSource, topLevelDeclaration, topLevelDeclarationsBetween } from './helpers/functionsBackendSource.mjs';

const require = createRequire(import.meta.url);
const {
  runtimeIncludedQuestionIndices,
  runtimeIncludedQuestionCount,
} = require('../../functions/lib/assignmentRuntime.js');

const read = (path) => fs.readFileSync(path, 'utf8');

test('server grade denominator excludes teacher-excluded V5 questions like the browser does', () => {
  const assignment = {
    schemaVersion: 5,
    sections: [{
      id: 'practice',
      role: 'practice',
      questions: [
        { prompt: 'A' },
        { prompt: 'B', teacherExcluded: true },
        { prompt: 'C' },
      ],
    }],
  };
  assert.deepEqual(runtimeIncludedQuestionIndices(assignment), [0, 2]);
  assert.equal(runtimeIncludedQuestionCount(assignment), 2);
});

test('Classroom sync no longer waits for total assignment completion', () => {
  const src = functionsBackendSource();
  const start = src.indexOf('exports.syncGradeToClassroom = onDocumentWritten');
  const end = src.indexOf('// Quiz/Test grade writes happen', start);
  assert.ok(start >= 0 && end > start);
  const sync = src.slice(start, end);

  assert.match(sync, /runtimeIncludedQuestionIndices\(assignment\)/);
  assert.match(sync, /runtimeQuestionsFromAssignment\(assignment\)/);
  // Progress is graded over the included indices, with the canonical tracker
  // and the authoritative overrides. Both now pass through the Practice-based
  // Recovery projection first (a completed Recovery rescores its section in
  // this same grade), so the assertion binds the call to the projection's
  // outputs AND binds the projection to the canonical inputs.
  assert.match(
    sync,
    /assignmentGradeProgress\(\s*recoveredInputs\.tracker,\s*questionIndices,\s*questions,\s*recoveredInputs\.overrides,?\s*\)/,
  );
  assert.match(
    sync,
    /projectRecoveredGradeInputs\(\{[\s\S]*?tracker: assignmentTracker,[\s\S]*?overrides: authoritativeOverrides,[\s\S]*?\}\)/,
  );
  assert.match(
    src,
    /function assignmentGradeProgress\([\s\S]*assignmentTracker,[\s\S]*questionIndices,[\s\S]*questions = \[\],[\s\S]*authoritativeOverrides = \{\},[\s\S]*\)/,
  );
  assert.match(src, /weightedQuestionTotals\(\{/);
  assert.match(sync, /resolveClassroomGradeStage/);
  assert.doesNotMatch(sync, /isAssignmentComplete/);
  assert.match(sync, /progress\.grade/);
});

test('progress passback uses quarter checkpoints, then due and final checkpoints', () => {
  const src = functionsBackendSource();
  assert.match(src, /Math\.ceil\(indices\.length \* 0\.25\)/);
  assert.match(src, /Math\.floor\(percentAttempted \/ 25\) \* 25/);
  assert.match(src, /"progress"/);
  assert.match(src, /"late-progress"/);
  assert.match(src, /"due-checkpoint"/);
  assert.match(src, /"final-deadline"/);
  assert.match(src, /"final-complete"/);
});

test('scheduled due/final checkpoints wake only published Classroom assignments and are idempotent', () => {
  const src = functionsBackendSource();
  const scheduler = topLevelDeclaration(src, 'exports.queueClassroomGradeCheckpoints');

  assert.match(scheduler, /schedule: "every 5 minutes"/);
  // The assignments come from the published Classroom links (every page of
  // them, lib/classroomCheckpointScan.js), and only the ones those links name
  // are read, by reference: no capped scan of the assignments collection.
  // (With scopeJobWalks on, the pass's own district too: the jobs design, decision 1; tests/integration/districtJobs.)
  assert.match(scheduler, /classroomCheckpointScan\.scanPublishedLinks\(db, \{\s*filters: \[\["status", "published"\], \["gradePassbackEnabled", true\], \.\.\.\(walkDistrict \? \[\["district", walkDistrict\]\] : \[\]\)\],/);
  assert.match(scheduler, /gradePassbackEnabled !== false/);
  assert.match(scheduler, /reason: "due-checkpoint"/);
  assert.match(scheduler, /reason: "final-deadline"/);
  assert.match(scheduler, /reason: "initial-reconcile"/);
  assert.match(scheduler, /reconcileVersion/);
  assert.match(scheduler, /classroomCheckpointScan\.getAllInBatches\(\s*db,\s*classroomAssignmentIds\.map\(\(assignmentId\) => db\.doc\(`assignments\/\$\{assignmentId\}`\)\),/);
  assert.doesNotMatch(scheduler, /collection\("assignments"\)\.limit\(500\)/);
  assert.match(scheduler, /CLASSROOM_GRADE_CHECKPOINT_LOOKBACK_MS/);
  assert.match(scheduler, /state\.dueAt !== dueAt\.toISOString\(\)/);
  assert.match(scheduler, /state\.finalDueAt !== lateDueAt\.toISOString\(\)/);
});

test('successful Google writes create a student-visible receipt and audit the stage', () => {
  const src = functionsBackendSource();
  const start = src.indexOf('exports.syncGradeToClassroom = onDocumentWritten');
  const end = src.indexOf('// Quiz/Test grade writes happen', start);
  const sync = src.slice(start, end);

  assert.match(sync, /classroomSyncStatusByAssignment/);
  assert.match(sync, /notificationId/);
  assert.match(sync, /attempted: progress\.attempted/);
  assert.match(sync, /creditOnAttempted: progress\.creditOnAttempted/);
  assert.match(sync, /isFinal/);
  assert.match(sync, /studentVisible/);
  assert.match(sync, /returnedToStudent/);
  assert.match(sync, /successfulCourses/);
});

test('same-stage grade changes are resynced after a timed section is reopened or extended', () => {
  const src = functionsBackendSource();
  const start = src.indexOf('exports.syncGradeToClassroom = onDocumentWritten');
  const end = src.indexOf('// Quiz/Test grade writes happen', start);
  const sync = src.slice(start, end);

  assert.match(sync, /Number\(priorAudit\.grade\) === Number\(grade\)/);
  assert.doesNotMatch(sync, /!isTestCycleAssignment \|\| Number\(priorAudit\.grade\) === Number\(grade\)/);
  assert.match(sync, /teacher reopens\/extends a timed section/);
});

test('Classroom point values are scaled from MathMaster percent when max points is not 100', () => {
  const src = functionsBackendSource();
  const start = src.indexOf('exports.syncGradeToClassroom = onDocumentWritten');
  const end = src.indexOf('// Quiz/Test grade writes happen', start);
  const sync = src.slice(start, end);
  assert.match(sync, /const maxPoints =/);
  assert.match(sync, /const classroomGrade = Math\.round\(\(grade \/ 100\) \* maxPoints \* 100\) \/ 100/);
  assert.match(sync, /grade: classroomGrade/);
  assert.match(sync, /classroomGrade/);
});

test('Google progress checkpoints stay draft-only until MathMaster intentionally releases the grade', () => {
  const src = read('functions/lib/classroom.js');
  // Patching the grade, and returning the submission after it: the two declarations, by name.
  const patchAndReturn = topLevelDeclarationsBetween(src, 'function patchGrade', 'function returnSubmission');
  assert.deepEqual(patchAndReturn.map(({ name }) => name), ['function patchGrade', 'function returnSubmission']);
  const patch = patchAndReturn.map(({ text }) => text).join('\n');
  assert.match(patch, /assignToStudent = true/);
  assert.match(patch, /updateMask: assignToStudent \? "assignedGrade,draftGrade" : "draftGrade"/);
  assert.match(patch, /if \(assignToStudent\) requestBody\.assignedGrade = grade/);
  assert.match(patch, /draftGrade: grade/);
  assert.match(patch, /async function returnSubmission/);
  assert.match(patch, /studentSubmissions\.return/);
});

test('due, completed, final, assessment-release and late grades are returned to the student', () => {
  const src = functionsBackendSource();
  // One rule for both triggers: the whole-assignment trigger takes the lib's
  // (classroomReleasePolicyOneRule.test.mjs).
  assert.match(src, /const \{[^}]*\bclassroomGradeReleasePolicy\b[^}]*\} = require\("\.\/lib\/classroomGradeRuntime"\);/);
  const { classroomGradeReleasePolicy } = require('../../functions/lib/classroomGradeRuntime.js');
  for (const stage of ['due-checkpoint', 'final-complete', 'final-deadline', 'assessment-release', 'late-progress-50']) {
    const policy = classroomGradeReleasePolicy({ stage, assignment: {}, nowValue: Date.now() });
    assert.deepEqual([policy.assignToStudent, policy.shouldReturn], [true, true], `${stage} is assigned and returned`);
  }
  // Progress before the due date stays a teacher's draft.
  const draft = classroomGradeReleasePolicy({ stage: 'progress-50', assignment: {}, nowValue: Date.now() });
  assert.deepEqual([draft.assignToStudent, draft.shouldReturn], [false, false]);
  assert.match(src, /returnSubmission/);
  assert.match(src, /submissionState = "RETURNED"/);
});

test('student UI watches confirmed Classroom receipts and labels progress versus final', () => {
  const app = read('src/App.jsx');
  const dashboard = read('src/components/student/StudentDashboardView.jsx');

  assert.match(app, /classroomSyncStatusByAssignment/);
  // A teacher draft is invisible to the student in Classroom: no toast and no
  // draft/checkpoint wording anywhere a student reads.
  // Refused in App, the teacher workspace and every hook App calls.
  assert.doesNotMatch(executableSource(appSurfaceSource()), /Progress checkpoint saved to Google Classroom|Classroom teacher draft|DUE-DATE CHECKPOINT/);
  // Since the App split the receipt toasts are useStudentGradeDocument's, on
  // its grade document listener; App hands it its own toast, the receipt map's
  // setter and the record of receipts already announced.
  const gradeDocument = appHookSource('useStudentGradeDocument');
  const gradeDocumentCall = region(app, 'useStudentGradeDocument({', '});', "App's call of the grade document hook");
  for (const input of ['user', 'toastSuccess', 'setClassroomSyncStatusByAssignment', 'classroomSyncNoticeRef', 'assignmentsRef']) {
    assert.match(gradeDocumentCall, new RegExp(`[{,\\s]${input}[,\\s}]`), input);
  }
  const receipts = region(gradeDocument, "doc(db, 'grades', user.id),", "(error) => console.error('Could not watch Google Classroom grade receipts:', error),", 'the Classroom receipt listener');
  assert.match(receipts, /const next = snapshot\.data\(\)\?\.classroomSyncStatusByAssignment \|\| \{\};/);
  assert.match(receipts, /toastSuccess\(\s*'Updated grade released to Google Classroom'/);
  assert.match(receipts, /toastSuccess\(\s*'Final grade sent to Google Classroom'/);
  assert.match(receipts, /toastSuccess\(\s*'Due-date grade sent to Google Classroom'/);
  // Since the App split (slice 7), createAssignmentWorkspaceView draws the
  // open assignment's header, the Classroom receipt line with it; App hands
  // it the receipts the listener above keeps.
  assert.ok(appFactorySeam('createAssignmentWorkspaceView').parameters.includes('classroomSyncStatusByAssignment'), 'App hands the workspace view the receipts');
  const workspaceView = appFactorySource('createAssignmentWorkspaceView');
  assert.match(workspaceView, /Google Classroom shows/);
  assert.match(workspaceView, /classroomReceiptGrade != null && classroomReceiptStudentVisible && \(/);
  // Home is the student's quick view: it labels the live number plainly
  // ("Grade so far") and repeats a Classroom receipt only when the student can
  // see that grade in Google Classroom. The teacher-draft / checkpoint
  // vocabulary lives on App's result surfaces above, not on Home's cards.
  const card = region(dashboard, 'const renderAssignmentCard = (entry) => {', '\n  const nothingElseToDo', 'Home assignment card');
  assert.match(card, /describeClassroomReceipt\(/);
  assert.match(card, /showClassroomGrade = [^;]*receipt\.studentVisible/);
  assert.match(card, /\{showClassroomGrade && \([\s\S]*?Google Classroom shows \{receipt\.grade\}%/);
  assert.match(card, /'Grade so far'/);
  assert.doesNotMatch(executableSource(card), /Classroom teacher draft|checkpoint|if stopped now/i);
});

test('teacher assessment release and manual retry carry explicit passback reasons', () => {
  const src = functionsBackendSource();
  assert.match(src, /reason: "assessment-release"/);
  assert.match(src, /reason: "manual-retry"/);
});
