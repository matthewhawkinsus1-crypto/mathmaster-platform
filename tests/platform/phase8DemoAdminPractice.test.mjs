import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDemoSeed } from '../../src/demo/demoExperienceData.js';
import { getAssignmentLifecycle } from '../../src/assignmentLifecycle.js';
import { buildQuestionDraftKey } from '../../src/questionDraftStorage.js';
import { functionsBackendSource, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';
import { appFactorySource } from './helpers/appScreens.mjs';
import { gateFor } from '../../functions/shared/platformRoles.mjs';

const appSource = readFileSync(new URL('../../src/App.jsx', import.meta.url), 'utf8');
const demoSource = readFileSync(new URL('../../src/components/demo/DemoExperience.jsx', import.meta.url), 'utf8');
const adminUiSource = readFileSync(new URL('../../src/SignInAccess.jsx', import.meta.url), 'utf8');
const authServiceSource = readFileSync(new URL('../../src/auth/authService.js', import.meta.url), 'utf8');
const functionsSource = functionsBackendSource();
const modelingServiceSource = readFileSync(new URL('../../src/services/modelingLabService.js', import.meta.url), 'utf8');

test('demo assignments are live question JSON and seeded scores are backed by right/wrong responses', () => {
  const seed = createDemoSeed(new Date('2026-08-08T12:00:00-05:00').getTime());
  assert.equal(seed.assignments.length >= 10, true);
  assert.equal(seed.assignments.every((assignment) => Array.isArray(assignment.questions) && assignment.questions.length >= 5), true);
  for (const student of seed.students.filter((entry) => !entry.isFreshAccount)) {
    for (const [assignmentId, result] of Object.entries(student.assignments)) {
      if (result.score == null) continue;
      const assignment = seed.assignments.find((entry) => entry.id === assignmentId);
      assert.ok(assignment, `${assignmentId} must resolve to live assignment JSON`);
      const responses = Object.values(result.historicalResponses || {});
      assert.equal(responses.length, assignment.questions.length);
      const derived = Math.round((responses.filter((entry) => entry.isCorrect).length / responses.length) * 100);
      assert.equal(result.score, derived, `${student.id}/${assignmentId} score must be derived from seeded misses`);
    }
  }
});

test('blank demo student has a fresh experience and at least one current live assignment waiting', () => {
  const now = new Date('2026-08-08T12:00:00-05:00').getTime();
  const seed = createDemoSeed(now);
  const fresh = seed.students.find((student) => student.id === 'fresh');
  assert.ok(fresh?.isFreshAccount);
  assert.equal(fresh.mathPath.history.length, 0);
  const waiting = Object.keys(fresh.assignments).map((id) => seed.assignments.find((assignment) => assignment.id === id)).filter(Boolean).filter((assignment) => !getAssignmentLifecycle(assignment, now).isClosed);
  assert.equal(waiting.length >= 1, true);
  assert.equal(waiting.every((assignment) => assignment.questions.length >= 5), true);
});

test('demo uses the real question renderer and live client-only Path player instead of a hard-coded showcase equation', () => {
  assert.match(demoSource, /QuestionEngine/);
  assert.match(demoSource, /PathSessionPlayer/);
  assert.match(demoSource, /CLIENT-ONLY DEMO PATH|CLIENT ONLY/);
  assert.match(demoSource, /Start Guided Presentation/);
  assert.match(demoSource, /DEMO TEACHER ACCOUNT/);
  assert.doesNotMatch(demoSource, /pathSessionService|submitPathResponse|startMyMathPathSession/);
});

test('post-deadline assignments become uncredited in-memory practice instead of read-only records', () => {
  const lifecycle = getAssignmentLifecycle({ dueAt: '2026-08-01T23:59:59.999Z', lateDueAt: '2026-08-02T23:59:59.999Z' }, new Date('2026-08-08T12:00:00Z').getTime());
  assert.equal(lifecycle.isClosed, true);
  assert.equal(lifecycle.isPracticeOnly, true);
  assert.equal(lifecycle.creditEligible, false);
  assert.match(appSource, /isPracticeMode = isStudentAssignment && activeLifecycle\.isPracticeOnly/);
  assert.match(appSource, /setPracticeTracker/);
  // The closed-work banner, in the student word list's words (NAV-17).
  // Since the App split (slice 7) the open assignment is drawn by createAssignmentWorkspaceView
  // (src/app/student/assignmentWorkspaceView.jsx), which App calls once: the banner and the draft bucket are its.
  const workspaceView = appFactorySource('createAssignmentWorkspaceView');
  assert.match(workspaceView, /\{CLOSED_WORK\.bannerTitle\}/);
  // Practice Mode is kept apart from graded work by its own DRAFT BUCKET, not
  // by throwing the work away. Discarding it was itself a defect: a student who
  // practised after the deadline and turned the Chromebook off started again
  // from zero. What must stay true is that practice can never land in — or be
  // restored from — the graded workspace the student left behind.
  assert.match(workspaceView, /draftSessionMode = preview \? 'preview' : lifecycle\.isPracticeOnly \? 'post-deadline-practice'/);
  const draftIdentity = { studentId: 'S1042', assignmentId: 'A1', questionIndex: 2, variantIndex: 0 };
  const gradedDraftKey = buildQuestionDraftKey({ ...draftIdentity, sessionMode: 'graded' });
  const practiceDraftKey = buildQuestionDraftKey({ ...draftIdentity, sessionMode: 'post-deadline-practice' });
  assert.notEqual(practiceDraftKey, gradedDraftKey);
  assert.match(practiceDraftKey, /:practice$/);
  assert.match(gradedDraftKey, /:student$/);
  assert.match(modelingServiceSource, /postDuePractice/);
});

test('root Administration remains discoverable to the protected email and server still authorizes every privileged mutation', () => {
  // Discoverability is still keyed to the protected identity — but that identity
  // is now imported from the module the callables enforce rather than repeated
  // as a second literal here, so the browser cannot come to believe in an
  // administrator the server would refuse. See tests/platform/adminAuthority.
  // The Administration entry is the teacher's screen, its own module since G2.
  const teacherWorkspaceSource = readFileSync(new URL('../../src/app/teacher/TeacherWorkspace.jsx', import.meta.url), 'utf8');
  assert.match(teacherWorkspaceSource, /import \{ isRootAdminEmail \} from '\.\.\/\.\.\/\.\.\/functions\/shared\/rolePolicy\.mjs'/);
  assert.match(teacherWorkspaceSource, /const rootAdminUiEligible = user\.isRootAdmin === true\s*\|\| isRootAdminEmail\(user\.email\);/);
  assert.match(teacherWorkspaceSource, /teacherWorkspaceMode === 'administration' && rootAdminUiEligible/);
  assert.match(adminUiSource, /Create Student Account/);
  assert.match(adminUiSource, /setStudentClass/);
  assert.match(authServiceSource, /createStudentAccount/);
  assert.match(authServiceSource, /assignStudentToTeacher/);
  assert.match(authServiceSource, /setStudentClass/);

  // The current Administration UI uses setStudentClass for roster placement.
  // Keep the legacy assignStudentToTeacher callable protected as well so old
  // clients cannot bypass root authorization.
  for (const exportName of ['createStudentAccount', 'assignStudentToTeacher', 'setStudentClass', 'setTeacherAccess', 'permanentlyDeleteStudent']) {
    const block = topLevelDeclaration(functionsSource, `exports.${exportName}`);
// Step 2 of the district-admin plan: each administrator-only callable awaits the gate of its named list (shared/platformRoles.mjs);
// with ROLE_SWITCHES.districtAdminGates off each gate is requireRootAdmin exactly (districtAdminGates.test.mjs).
    assert.match(block, new RegExp(`await ${gateFor(exportName)}\\(request\\)`), `${exportName} must require its administrator's gate`);
  }
});

test('administrator-created class placement is enforced during first-time PIN claim', () => {
  const start = functionsSource.indexOf('exports.studentSignIn');
  const end = functionsSource.indexOf('exports.resetStudentPasscode', start);
  const block = functionsSource.slice(start, end);
  assert.match(block, /joinCodeMatchesRoster\(existingRoster\.data\(\) \|\| \{\}, joinMembership\)/);
  assert.match(block, /classId/);
  assert.match(block, /class code does not match the class assigned/i);
});
