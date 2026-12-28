import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { appAndTeacherWorkspaceSource, teacherWorkspaceSource } from './helpers/appScreens.mjs';

const app = appAndTeacherWorkspaceSource();
const modal = fs.readFileSync('src/components/teacher/LessonPreflightModal.jsx', 'utf8');
// The teacher's screen (the assignment menu, the Pre-Flight mount) left App
// for its own module in G2; the handlers it calls stay in App.
const teacherWorkspace = teacherWorkspaceSource();

test('assignment menu exposes one no-code setup editor', () => {
  assert.match(teacherWorkspace, /Review \/ Edit Setup/);
  assert.match(teacherWorkspace, /beginEditAssignmentSetup\(assignment\)/);
  assert.match(app, /prepareStoredAssignmentForReuse\(assignment, \{ resetAssignmentKey: false \}\)/);
  const start = app.indexOf('const beginEditAssignmentSetup');
  // The end anchor is the next function the teacher workspace declares. (The old one left App.jsx with the App split, and a missing anchor silently widens the region to the end of the file.)
  const end = app.indexOf('const beginAssignLibraryAssignment', start);
  assert.ok(start > 0 && end > start, 'the setup editor entry was found');
  assert.doesNotMatch(app.slice(start, end), /readAssignmentJson\(/);
  assert.match(app, /mode:\s*'update'[\s\S]{0,220}existingAssignmentId:\s*assignment\.id/);
});

test('existing setup review reuses the same reviewed Assignment V5 model internally', () => {
  assert.match(teacherWorkspace, /reviewMode=\{assignmentPreflight\.mode \|\| 'create'\}/);
  assert.match(modal, /reviewMode = 'create'/);
  assert.match(modal, /buildPreflightReviewedAssignmentV5/);
  // The reviewed V5 object is the model's input (first argument); an options
  // bag may follow (it carries the class size for Pre-Flight's uniqueness check).
  assert.match(modal, /buildAssignmentV5PreflightModel\(reviewedAssignmentV5[,)]/);
});

test('update mode uses teacher-facing save language', () => {
  assert.match(modal, /Review assignment setup/);
  assert.match(modal, /Save Setup/);
  assert.match(modal, /Updates this assignment after the same MathMaster checks used when it was created/);
  assert.doesNotMatch(modal, /Back to JSON/);
});

test('setup save validates canonical assignment before Firestore update', () => {
  assert.match(app, /updateExistingAssignmentFromReview/);
  assert.match(app, /const model = buildAssignmentV5PreflightModel\(assignmentV5\)/);
  assert.match(app, /This setup cannot be saved until MathMaster’s assignment checks are clean/);
  assert.match(app, /canonicalV5PersistencePatch\(model\.assignmentV5\)/);
});

test('reviewed policy and output fields persist on existing assignment save', () => {
  const start = app.indexOf('const updateExistingAssignmentFromReview');
  const end = app.indexOf('const confirmAssignmentPreflight', start);
  const block = app.slice(start, end);
  assert.match(block, /\.\.\.persistence/);
  assert.match(block, /sectionAccess:/);
  assert.match(block, /guidedNotesBySection:/);
  assert.match(block, /publicationSettings:/);
  // The whole reviewed patch is written; its `dol` as the fields this edit
  // changed (classDolFieldPatch), never the tab's whole map — which would
  // carry students' DOL grants with it (platform/assessment/dolAttemptGrantClient.js).
  assert.match(block, /const \{ dol: editedDol, \.\.\.patchWithoutDol \} = patch;/);
  // Between the two, only this: when the save adds more classes than one save carries, the first of them
  // (the rest follow in their own saves, assignmentClassSaves.js). Within the limit it adds nothing.
  assert.match(block, /await updateDoc\(doc\(db, 'assignments', existing\.id\), \{\s*\.\.\.patchWithoutDol,\s*\.\.\.\(classSteps\.length > 1 && \{ assignedClassIds: classSteps\[0\], assignedClassPeriods: periodsOfClassIds\(classSteps\[0\], classes\) \}\),\s*\.\.\.classDolFieldPatch\(existing\.dol, editedDol, \{ deleteValue: deleteField\(\) \}\),\s*\}\)/);
});

test('library template cannot be silently assigned through setup editing', () => {
  assert.match(app, /if \(isLibraryAssignment\(existing\) && assignedClassIds\.length\)/);
  assert.match(app, /This is a reusable library template/);
});

test('existing setup preserves Standard and Honors destination identity', () => {
  assert.match(app, /const changesDestination = targetGroups\.length > 1/);
  assert.match(app, /destination-specific Standard\/Honors version/);
});

test('existing student evidence blocks historical policy or audience rewrites', () => {
  // Asked of the server, never read off this screen's gradeless roster; the
  // rules, and that an untouched save passes, are run in setupEditGuard.test.mjs.
  assert.doesNotMatch(app, /const hasStudentData = allStudents\.some/);
  assert.match(app, /hasStudentData = await lessonHasStudentWork\(\{ assignmentId: existing\.id, loaded: allStudents, ask: askEveryStudentForWork \}\);/);
  assert.match(app, /if \(hasStudentData\) throw new Error\(setupHeldMessage\(heldChanges\)\);/);
  assert.ok(app.indexOf('throw new Error(setupHeldMessage(heldChanges))') < app.indexOf('...patchWithoutDol,'), 'refused before anything is written');
});

test('safe existing updates preserve Classroom due-date synchronization', () => {
  assert.match(app, /Classroom sync after assignment setup edit failed/);
  assert.match(app, /updateAssignmentClassroomPublications\(\{ assignmentId: existing\.id \}\)/);
});

console.log('assignmentExistingSetupEditor.test.mjs: all assertions passed');
