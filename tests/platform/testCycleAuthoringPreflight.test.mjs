import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  findSecureAnswerKeyLeaks,
  inspectTestCycleContract,
  preflightTestCycle,
} from '../../functions/shared/testCyclePreflight.mjs';
import { declaresTestCycle } from '../../functions/shared/testCyclePolicy.mjs';
import { buildTestCyclePhaseStatus, resolveTestCycleStage } from '../../functions/shared/testCycleStages.mjs';
import {
  normalizeAssignmentV5,
  validateAssignmentV5,
  V5_SECTION_ROLES,
} from '../../src/platform/contract/assignmentSchemaV5.js';
import { ACTIVITY_POLICIES, ACTIVITY_ROLES } from '../../src/platform/policies/activityPolicies.js';
import { assertCapability, componentSource, region } from './helpers/sourceContract.mjs';
import { teacherActionsForRow } from '../../src/platform/teacher/testCycleTeacherRows.js';
import { appAndTeacherWorkspaceSource, appFactorySource } from './helpers/appScreens.mjs';
import { functionsBackendSource } from './helpers/functionsBackendSource.mjs';

const functionsIndex = functionsBackendSource();
const controls = componentSource('src/components/teacher/TestCycleControls.jsx');
const card = componentSource('src/components/student/TestCycleCard.jsx');
const lessonPreflight = componentSource('src/components/teacher/LessonPreflightModal.jsx');
const app = appAndTeacherWorkspaceSource();

/*
 * WHAT A TEST CYCLE MUST NOT BE ABLE TO PUBLISH, AND HOW A TEACHER ASSIGNS ONE.
 */

const family = (id, { generative = true } = {}) => ({
  id, ...(generative ? { generator: { parameters: { a: { min: 1, max: 9 } } } } : {}),
});
const issuable = (ids) => Object.fromEntries(ids.map((id) => [id, { issuable: true, reason: null }]));

const GOOD_BLUEPRINT = {
  blueprintId: 'unit3',
  targets: [
    { targetId: 't1', alignmentKey: 'texas:A.5A', questionCount: 2, anchor: true, familyIds: ['f1', 'f2', 'f3'] },
    { targetId: 't2', alignmentKey: 'texas:A.7C', questionCount: 2, familyIds: ['g1', 'g2', 'g3'] },
  ],
};
const GOOD_FAMILIES = ['f1', 'f2', 'f3', 'g1', 'g2', 'g3'].map((id) => family(id));
const GOOD_ASSIGNMENT = {
  schemaVersion: 5,
  assignment: { title: 'Unit 3', courseId: 'algebra1' },
  assessmentPolicy: { mode: 'testCycle' },
  testBlueprint: GOOD_BLUEPRINT,
  sections: [
    { role: 'review', questions: [{ questionId: 'r1' }] },
    { role: 'corrections', questions: [{ questionId: 'c1' }] },
  ],
};

const preflight = (overrides = {}) => preflightTestCycle({
  assignment: GOOD_ASSIGNMENT,
  blueprint: GOOD_BLUEPRINT,
  families: GOOD_FAMILIES,
  familyIssuability: issuable(['f1', 'f2', 'f3', 'g1', 'g2', 'g3']),
  ...overrides,
});

test('a well-formed Test Cycle passes preflight', () => {
  const result = preflight();
  assert.deepEqual(result.errors, []);
  assert.equal(result.blocked, false);
  assert.ok(result.checks.every((check) => check.passed), JSON.stringify(result.checks));
});

test('preflight blocks a Test Cycle that cannot issue enough equivalent secure coverage', () => {
  const thin = {
    blueprintId: 'unit3',
    targets: [{ targetId: 't1', alignmentKey: 'texas:A.5A', questionCount: 4, familyIds: ['f1'] }],
  };
  const result = preflight({ blueprint: thin, families: [family('f1')], familyIssuability: issuable(['f1']) });
  assert.equal(result.blocked, true);
  assert.ok(result.errors.some((error) => /distinct approved families/.test(error)));
  assert.equal(result.checks.find((check) => check.id === 'secureTestCoverage').passed, false);
});

test('preflight blocks a Test Cycle with no parallel coverage for a retest', () => {
  const fixed = {
    blueprintId: 'unit3',
    targets: [{ targetId: 't1', alignmentKey: 'texas:A.5A', questionCount: 1, familyIds: ['fixed'] }],
  };
  const result = preflight({
    blueprint: fixed,
    families: [family('fixed', { generative: false })],
    familyIssuability: issuable(['fixed']),
  });
  assert.equal(result.blocked, true);
  assert.ok(result.errors.some((error) => /no parallel coverage/.test(error)));
});

test('preflight blocks a family the server cannot privately grade', () => {
  const result = preflight({
    familyIssuability: { ...issuable(['f1', 'f2', 'f3', 'g1', 'g2']), g3: { issuable: false, reason: 'no_gradable_definition' } },
  });
  assert.equal(result.blocked, true);
  assert.ok(result.errors.some((error) => /cannot be privately graded/.test(error)));
  assert.equal(result.checks.find((check) => check.id === 'privateGrading').passed, false);
});

test('preflight blocks secure stages authored as client-visible questions', () => {
  const leaky = { ...GOOD_ASSIGNMENT, sections: [...GOOD_ASSIGNMENT.sections, { role: 'test', questions: [{ questionId: 'x' }] }] };
  const result = preflight({ assignment: leaky });
  assert.equal(result.blocked, true);
  assert.ok(result.errors.some((error) => /secure exam runtime/.test(error)));
  assert.equal(result.checks.find((check) => check.id === 'stageIsolation').passed, false);
});

test('preflight blocks an answer key serialized into the student-visible blueprint', () => {
  const leaky = {
    ...GOOD_BLUEPRINT,
    targets: [{ ...GOOD_BLUEPRINT.targets[0], sample: { expected: '3/4', accepted: ['0.75'] } }, GOOD_BLUEPRINT.targets[1]],
  };
  const leaks = findSecureAnswerKeyLeaks(leaky);
  assert.ok(leaks.length >= 2, JSON.stringify(leaks));
  const result = preflight({ blueprint: leaky });
  assert.equal(result.blocked, true);
  assert.ok(result.errors.some((error) => /Secure answer material/.test(error)));
});

test('preflight requires a Review section when the policy requires Review', () => {
  const noReview = { ...GOOD_ASSIGNMENT, sections: [{ role: 'corrections', questions: [{ questionId: 'c1' }] }] };
  const result = preflight({ assignment: noReview });
  assert.ok(result.errors.some((error) => /no review section/.test(error)));
});

test('preflight refuses to run on an assignment that is not a Test Cycle', () => {
  const result = preflightTestCycle({ assignment: { sections: [] }, policy: { mode: 'lesson' } });
  assert.equal(result.mode, null);
  assert.ok(result.errors.some((error) => /not a Test Cycle/.test(error)));
});

test('legacy V5 Test Cycle declaration is structural, never inferred from prose', () => {
  const reviewOnly = {
    schemaVersion: 5,
    assignment: { title: 'Unit Review', gradingPurpose: 'test' },
    deliveryPolicy: { sectionGating: 'rolePolicy' },
    sections: [{ role: 'review', questions: [{ questionId: 'r1' }] }],
  };
  assert.equal(declaresTestCycle(reviewOnly), true);
  assert.equal(declaresTestCycle({ title: 'TEST CYCLE: secure Test after Review', instructions: 'Complete Review first.' }), false);
  assert.equal(inspectTestCycleContract(reviewOnly).testResolvable, false);

  const result = preflightTestCycle({ assignment: reviewOnly });
  assert.equal(result.blocked, true);
  assert.ok(result.errors.some((error) => error.startsWith('TEST_CYCLE_TEST_PHASE_MISSING:')));
});

test('ordinary review and non-Test V5 assignments are unaffected', () => {
  for (const assignment of [
    { assignment: { gradingPurpose: 'practice' }, deliveryPolicy: { sectionGating: 'rolePolicy' }, sections: [{ role: 'review' }] },
    { assignment: { gradingPurpose: 'test' }, sections: [{ role: 'test' }] },
  ]) assert.equal(declaresTestCycle(assignment), false);
});

test('a secure Test reference distinguishes presence from server resolution', () => {
  const assignment = {
    assessmentPolicy: { mode: 'testCycle' },
    secureTestReference: { manifestId: 'manifest-unit-3' },
    sections: [{ role: 'review' }],
  };
  const present = inspectTestCycleContract(assignment);
  assert.equal(present.secureReferencePresent, true);
  assert.equal(present.secureReferenceResolved, false);
  assert.equal(present.testResolvable, false);
  const missing = preflightTestCycle({ assignment });
  assert.equal(missing.blocked, true);
  assert.ok(missing.errors.some((error) => error.startsWith('TEST_CYCLE_SECURE_MANIFEST_NOT_FOUND:')));
  assert.equal(missing.checks.find((check) => check.id === 'testPhaseResolvable').passed, false);

  const contract = inspectTestCycleContract(assignment, { secureReferenceResolved: true });
  assert.equal(contract.secureReferenceResolved, true);
  assert.equal(contract.testResolvable, true);
  assert.equal(contract.resolution, 'secureTestReference');
  assert.deepEqual(Object.keys(contract.phases.test).sort(), ['configured', 'secure']);
  assert.equal(JSON.stringify(contract).includes('question'), false);
  assert.equal(JSON.stringify(contract).includes('answer'), false);
});

test('the exact Review-only V5 incident is recognized, blocked, and routed fail-closed', () => {
  const incident = {
    schemaVersion: 5,
    assignment: { title: 'Algebra I Test Cycle', courseId: 'algebra1', gradingPurpose: 'test' },
    provenance: { templateId: 'test-cycle-v5', templateVersion: 1 },
    deliveryPolicy: { sectionGating: 'rolePolicy' },
    sections: [{ id: 'review', role: 'review', questions: [{ questionId: 'review-1' }] }],
  };
  assert.equal(declaresTestCycle(incident), true);
  const v5 = validateAssignmentV5(incident).errors;
  assert.ok(v5.some((error) => error.startsWith('TEST_CYCLE_TEST_PHASE_MISSING:')));
  const cycle = preflightTestCycle({ assignment: incident });
  assert.equal(cycle.blocked, true);
  assert.equal(resolveTestCycleStage({ policy: null, record: {}, reviewProgress: { complete: true } }), null);
  // Since the App split, createStudentNavigation owns startAssignment, the one
  // door into an assignment; App builds it once (appFactorySource holds the seam).
  const startAssignment = region(
    appFactorySource('createStudentNavigation'),
    'const startAssignment = (assignmentId', 'const assignmentQuestions', 'startAssignment',
  );
  assert.match(startAssignment, /isTestCycleAssignment\(assignmentData\) && !cycleStage/);
  assert.match(functionsIndex, /diagnosticCode: "TEST_CYCLE_TEST_PHASE_MISSING"/);
});

test('authoritative manifest preflight runs before assignment save and Classroom publication', () => {
  assert.match(app, /if \(isTestCycleAssignment\(assignmentV5\)\)[\s\S]*preflightTestCycleCandidate/);
  assert.match(app, /authoritative\.preflight\?\.blocked/);
  const publication = region(functionsIndex, 'async function publishAssignmentBatch(', 'exports.publishAssignmentToClassrooms', 'Classroom publication');
  assert.match(publication, /loadTestCycleAssignment\(db, assignmentId, \{ allowInvalid: true \}\)/);
  assert.match(publication, /cyclePreflight\.blocked/);
  const candidate = region(functionsIndex, 'exports.preflightTestCycleCandidate = onCall(', '/**\n * The student\'s single card.', 'candidate preflight');
  assert.match(candidate, /resolveSecureTestBlueprint/);
  assert.match(candidate, /runTestCyclePreflight/);
});

test('student card renders the locked and ready UX without eagerly mounting secure runtime', () => {
  assert.match(card, /aria-label="Test Cycle phases"/);
  assert.match(card, /data-test-cycle-phase=\{phase\.id\}/);
  assert.match(card, /\{phase\.reason &&/);
  assert.match(card, /Test unlocked — your Review is complete\./);
  assert.match(card, /\{card\.actionLabel\}/);
  // SecureExamContainer is behind an explicit local mode transition, not the
  // initial card render or phase metadata.
  assert.match(card, /if \(mode === 'secure' && card\.examSessionId\)/);
  assert.match(card, /if \(stageIsSecure\(card\.stage\)\) return setMode\('secure'\)/);
});

test('teacher Preview uses the canonical phase projection and isolated simulation', () => {
  assert.match(lessonPreflight, /buildTestCyclePhaseStatus/);
  assert.match(lessonPreflight, /resolveTestCycleStage/);
  assert.match(lessonPreflight, /Simulate Review complete/);
  assert.match(lessonPreflight, /does not create or update student Test Cycle records/);
  assert.match(lessonPreflight, /secure questions are not loaded/);
  assert.match(lessonPreflight, /preflightTestCycleCandidate\(\{ assignment: effectiveAssignmentV5/);
  assert.match(lessonPreflight, /serverCyclePreflight\?\.loading === false && serverCyclePreflight\.blocked !== true/);
});

test('the complete phase strip remains visible while the server-authorized action changes', () => {
  const policy = { mode: 'testCycle' };
  const record = { review: { required: true }, test: { examSessionId: 'exam-1', state: 'assigned' } };
  const lockedState = resolveTestCycleStage({ policy, record, reviewProgress: { total: 4, attempted: 2, complete: false } });
  const locked = buildTestCyclePhaseStatus({ state: lockedState, record });
  assert.deepEqual(locked.map((phase) => phase.id), ['review', 'test', 'corrections', 'retest']);
  assert.equal(locked.find((phase) => phase.id === 'test').status, 'locked');
  assert.match(locked.find((phase) => phase.id === 'test').reason, /Complete Review/);

  const readyState = resolveTestCycleStage({ policy, record, reviewProgress: { total: 4, attempted: 4, complete: true } });
  const ready = buildTestCyclePhaseStatus({ state: readyState, record });
  assert.equal(ready.find((phase) => phase.id === 'review').status, 'completed');
  assert.equal(ready.find((phase) => phase.id === 'test').status, 'ready');
  assert.equal(readyState.actionLabel, 'Start Test');
});

/* --- the V5 authoring contract -------------------------------------------- */

test('V5 carries the two instructional Test Cycle roles and not the secure ones', () => {
  assert.ok(V5_SECTION_ROLES.includes('review'));
  assert.ok(V5_SECTION_ROLES.includes('corrections'));
  // Both earn zero assessment points — the secure Test and Retest carry the
  // grade, and a review that counted would let a student raise a test grade
  // without taking a test.
  assert.equal(ACTIVITY_POLICIES[ACTIVITY_ROLES.REVIEW].grading.pointsPossible, 0);
  assert.equal(ACTIVITY_POLICIES[ACTIVITY_ROLES.CORRECTIONS].grading.pointsPossible, 0);
  assert.equal(ACTIVITY_POLICIES[ACTIVITY_ROLES.REVIEW].hintsAllowed, true);
  assert.equal(ACTIVITY_POLICIES[ACTIVITY_ROLES.CORRECTIONS].hintsAllowed, true);
});

test('a Test Cycle assignment normalizes its policy and blueprint, and validates', () => {
  const normalized = normalizeAssignmentV5(GOOD_ASSIGNMENT);
  assert.equal(normalized.assessmentPolicy.mode, 'testCycle');
  assert.equal(normalized.assessmentPolicy.passingScore, 70);
  assert.equal(normalized.assessmentPolicy.retest.maxRecordedGrade, 70);
  assert.equal(normalized.assessmentPolicy.retest.targetedWeakShare, 0.7);
  assert.equal(normalized.testBlueprint.totalQuestions, 4);
  assert.deepEqual(validateAssignmentV5(normalized).errors, []);
});

test('an ordinary assignment gains no assessment fields at all', () => {
  const plain = normalizeAssignmentV5({
    schemaVersion: 5,
    assignment: { title: 'Lesson', courseId: 'algebra1' },
    sections: [{ role: 'classwork', questions: [{ questionId: 'q1' }] }],
  });
  assert.equal('assessmentPolicy' in plain, false);
  assert.equal('testBlueprint' in plain, false);
});

test('V5 validation refuses a Test Cycle with a Test section or no blueprint', () => {
  const withTestSection = normalizeAssignmentV5({ ...GOOD_ASSIGNMENT, sections: [{ role: 'test', questions: [{ questionId: 'x' }] }] });
  const errors = validateAssignmentV5(withTestSection).errors;
  assert.ok(errors.some((error) => /cannot contain a "test" section/.test(error)));

  const noBlueprint = normalizeAssignmentV5({ ...GOOD_ASSIGNMENT, testBlueprint: null });
  assert.ok(validateAssignmentV5(noBlueprint).errors.some((error) => /requires a testBlueprint/.test(error)));

  const noFamilies = normalizeAssignmentV5({
    ...GOOD_ASSIGNMENT,
    testBlueprint: { blueprintId: 'b', targets: [{ targetId: 't', alignmentKey: 'texas:A.5A', questionCount: 1 }] },
  });
  assert.ok(validateAssignmentV5(noFamilies).errors.some((error) => /no approved generator family/.test(error)));
});

/* --- batch assignment ------------------------------------------------------ */

test('a teacher assigns a whole class in one action, not one session at a time', () => {
  const assign = region(
    functionsIndex,
    'exports.assignTestCycleSessions = onCall(',
    'exports.preflightTestCycleAssignment',
    'assignTestCycleSessions',
  );
  // A class, or a chosen set of students — never a single studentId argument.
  assert.match(assign, /where\("classId", "==", classId\)/);
  assert.match(assign, /studentIds/);
  assert.match(assign, /for \(const \[studentId, studentData\] of eligible\)/);
  // Each student gets their own plan and their own session, through the one
  // opener the class-wide operation also uses (so the two cannot drift).
  assert.match(assign, /await openTestSessionForStudent\(\s*db,/);
  const opener = region(
    functionsIndex,
    'async function openTestSessionForStudent(',
    'async function ensureMissedTestRetestSession(',
    'openTestSessionForStudent',
  );
  assert.match(opener, /buildSecureIssuancePlan/);
  // Built and written INSIDE the record's transaction, so a double click reuses
  // the first session instead of minting a second Test for the same student.
  assert.match(opener, /mutateTestCycleRecord\(db, \{/);
  assert.match(opener, /if \(record\.test\.examSessionId\) return \{ value: \{ reused: true \} \};/);
  assert.match(opener, /buildCourseTestSession\(db, \{/);
  assert.match(opener, /transaction\.set\(ref, (?:districtStamp\(ref, )?session\)/);
  // And the whole batch is refused if preflight is blocked.
  assert.match(assign, /if \(preflight\.blocked\)/);
});

test('the teacher screen offers the class-wide action and the override controls', () => {
  assertCapability(
    controls,
    [/assignTestCycleSessions/],
    'the teacher must be able to open secure sessions for the class.',
  );
  assertCapability(controls, [/Open secure Test sessions for this class/, /Open secure \$\{noun\} sessions for this class/], 'the class-wide action must be offered.');
  // Every override is still offered — each in the state where it applies,
  // instead of eight buttons on every row whatever the student's stage.
  const offered = new Set([
    { stage: 'corrections', test: { state: 'released', examSessionId: 't' }, retest: { state: 'none' }, teacherControls: { requireCorrections: true } },
    { stage: 'retestReady', test: { state: 'released', examSessionId: 't' }, retest: { state: 'none' }, teacherControls: { correctionsWaived: true } },
    { stage: 'passed', test: { state: 'released', examSessionId: 't' }, retest: { state: 'none' }, teacherControls: {} },
    { stage: 'retest', test: { state: 'released', examSessionId: 't' }, retest: { state: 'inProgress', examSessionId: 'r' }, teacherControls: {} },
  ].flatMap((row) => teacherActionsForRow(row).map((item) => item.action).filter(Boolean)));
  for (const action of ['waiveCorrections', 'unlockRetest', 'disableRetest', 'requireCorrections', 'resetSecureSession']) {
    assert.ok(offered.has(action), `${action} must be an offered teacher control`);
  }
  assertCapability(controls, [/teacherActionsForRow\(row\)/, /teacherActionsForRow\(row, \{ external \}\)/], 'the panel must offer the row-appropriate controls.');
  // Preflight is shown before the assign button, not after a failed attempt.
  assert.match(controls, /Cannot be assigned securely yet/);
});
