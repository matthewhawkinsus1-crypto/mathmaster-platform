/*
 * A SECURE TEST ON HOLD CANNOT BE GIVEN (the owner, 23 December 2026; functions/shared/heldSecureQuestions.mjs).
 *
 * HOW TO RUN:  npm run test:challenge-finish   (Firestore emulator; every tests/integration file)
 *
 * The real Cloud Functions against a real Firestore. For each file of secure questions in the repository: every way a teacher can
 * give a Test drawn from it is refused with the one sentence, and writes nothing; and no student starts one already given, or its
 * Retest. One already started is finished. When every version has new numbers, all of it opens and nobody has to switch anything.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

import { TEST_ON_HOLD, TEST_ON_HOLD_STUDENT } from '../../functions/shared/heldSecureQuestions.mjs';
import { TEST_AVAILABILITY_POLICY } from '../../functions/shared/testCycleAvailability.mjs';
import { certAssessmentPolicy, certAssignment } from '../fixtures/testCycleCertificationFixture.mjs';
import { db, fns, readRecord, refusal, studentRequest, teacherRequest, TEACHER_EMAIL } from './testCycleCertificationHarness.mjs';
import { bankHolds, givenBeforeTheHold, publishedSecureFiles, withNewNumbers } from './support/testGivenBeforeTheHold.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

// This file's own namespace (CI08): every integration file shares one emulator.
const CLASS_ID = 'hold-class';
const STUDENT = 'HOLD_STUDENT';
const OTHER_CLASS = 'hold-class-2';
const OTHER_STUDENT = 'HOLD_STUDENT_2';
const HOUR = 60 * 60 * 1000;
const files = publishedSecureFiles().map((families, index) => ({ families, assignmentId: `hold-assignment-${index}`, plainId: `hold-plain-${index}` }));

const blueprintOf = (families, id) => ({
  blueprintId: id, version: 1, title: 'Hold', courseId: families[0].courseId, timeLimitSeconds: 3600,
  targets: families.map((family, index) => ({
    targetId: `t${index}`, alignmentKey: family.alignmentKeys[0], label: `Target ${index + 1}`, dok: family.dok, difficultyBand: family.difficultyBand,
    representation: family.representation, questionCount: 1, anchor: index === 0, familyIds: [family.id],
  })),
});
const assignmentOf = ({ families, assignmentId }) => ({
  ...certAssignment({ classIds: [CLASS_ID], assignmentId, prefix: 'hold_' }),
  title: 'Hold',
  assessmentPolicy: { ...certAssessmentPolicy(), retest: { ...certAssessmentPolicy().retest, questionCount: families.length } },
  testBlueprint: blueprintOf(families, assignmentId),
});
const onHold = async (call, where) => {
  const error = await refusal(call);
  assert.equal(error?.code, 'failed-precondition', where);
  assert.ok(error.message.endsWith(TEST_ON_HOLD), `${where}: ${error.message}`);
};
const availability = (assignmentId, data) => fns.updateTestCycleAvailability.run(teacherRequest({ assignmentId, classId: CLASS_ID, ...data }));
const audience = (assignmentId, data) => fns.updateTestCycleAudience.run(teacherRequest({ assignmentId, ...data }));
const readAssignment = async (assignmentId) => (await db.collection('assignments').doc(assignmentId).get()).data();
const sessionsOf = async (assignmentId) => (await db.collection('examSessions').where('courseTest.assignmentId', '==', assignmentId).get()).docs;
const day = (ahead) => new Date(Date.now() + ahead * 24 * HOUR).toISOString().slice(0, 10);

/** Every teacher's action that opens a Test to students who could not start it. */
const openings = () => {
  const window = { opensAt: Date.now() - HOUR, closesAt: Date.now() + HOUR };
  return [
    { action: 'setClassTestDay', dateKey: day(2) }, { action: 'setTestDayForClasses', fromDateKey: day(2) }, { action: 'reopenClassWindow', ...window },
    { action: 'clearClassWindows' }, { action: 'reopenStudentTest', studentId: STUDENT, ...window }, { action: 'setTestPolicy', policy: TEST_AVAILABILITY_POLICY.ALWAYS_OPEN },
  ];
};

before(async () => {
  for (const [classId, student, period] of [[CLASS_ID, STUDENT, 'Period 3'], [OTHER_CLASS, OTHER_STUDENT, 'Period 4']]) {
    // eslint-disable-next-line no-await-in-loop
    // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
    await db.collection('classes').doc(classId).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: 'Hold', course: 'algebra1', courseLevel: 'standard', period, teacherOfRecord: TEACHER_EMAIL, status: 'active' });
    // eslint-disable-next-line no-await-in-loop
    await db.collection('grades').doc(student).set({ displayName: student, classId, classPeriod: period, assignedTeacherEmail: TEACHER_EMAIL, status: 'active', gradesByAssignment: {} });
  }
  await Promise.all(files.map((file) => db.collection('assignments').doc(file.assignmentId).set(assignmentOf(file))));
});

after(async () => {
  for (const { assignmentId, plainId } of files) {
    // eslint-disable-next-line no-await-in-loop
    await Promise.allSettled([
      ...(await sessionsOf(assignmentId)).map((session) => db.recursiveDelete(session.ref)),
      ...['testCycleRecords', 'testCycleCorrectionPlans', 'testCycleRetestPlans'].flatMap((collection) => [STUDENT, OTHER_STUDENT].map((student) => db.collection(collection).doc(`${assignmentId}__${student}`).delete())),
      db.collection('testCycleOperations').doc(`${assignmentId}__hold-operation-1`).delete(),
      db.collection('assignments').doc(assignmentId).delete(), db.collection('assignments').doc(plainId).delete(),
    ]);
  }
  await Promise.allSettled([CLASS_ID, OTHER_CLASS].map((id) => db.collection('classes').doc(id).delete()).concat([STUDENT, OTHER_STUDENT].map((id) => db.recursiveDelete(db.collection('grades').doc(id)))));
});

files.forEach((file, number) => {
  const { assignmentId, plainId, families } = file;
  const name = `question file ${number + 1}`;

  test(`${name}: every way to give the Test is refused, and nothing is written`, async () => {
    const assignment = assignmentOf(file);
    const { preflight } = await fns.preflightTestCycleCandidate.run(teacherRequest({ assignment }));
    assert.equal(preflight.blocked, true);
    assert.deepEqual(preflight.errors, [TEST_ON_HOLD], 'the hold is the only thing against it');
    // The callers that refuse say the first error, so the hold comes first.
    const missing = { ...assignment.testBlueprint.targets[0], targetId: 'missing', familyIds: ['hold_no_such_family'] };
    const broken = { ...assignment, testBlueprint: { ...assignment.testBlueprint, targets: [...assignment.testBlueprint.targets, missing] } };
    const both = (await fns.preflightTestCycleCandidate.run(teacherRequest({ assignment: broken }))).preflight.errors;
    assert.ok(both.length > 1);
    assert.equal(both[0], TEST_ON_HOLD);
    assert.equal((await fns.preflightTestCycleAssignment.run(teacherRequest({ assignmentId }))).preflight.errors[0], TEST_ON_HOLD);

    await onHold(fns.assignTestCycleSessions.run(teacherRequest({ assignmentId, classId: CLASS_ID })), 'open for a class');
    await onHold(fns.assignTestCycleSessions.run(teacherRequest({ assignmentId, studentIds: [STUDENT] })), 'open for one student');
    await onHold(fns.runTestCycleBulkAction.run(teacherRequest({ assignmentId, action: 'openTestSessions', operationId: 'hold-operation-1', scope: { kind: 'class', classId: CLASS_ID } })), 'open for everyone');

    const { assessmentPolicy, testBlueprint, ...plain } = assignment;
    await db.collection('assignments').doc(plainId).set({ ...plain, id: plainId });
    await onHold(fns.attachTestCycleContract.run(teacherRequest({ assignmentId: plainId, assessmentPolicy, testBlueprint })), 'put on another assignment');
    assert.equal((await readAssignment(plainId)).testBlueprint, undefined);

    const before = await readAssignment(assignmentId);
    for (const opening of openings()) await onHold(availability(assignmentId, opening), opening.action); // eslint-disable-line no-await-in-loop
    // A student added once the window has closed would be given the Retest at once.
    await onHold(audience(assignmentId, { addClassIds: [OTHER_CLASS] }), 'add a class');
    await onHold(audience(assignmentId, { addStudentIds: [OTHER_STUDENT], sitsWithClassId: CLASS_ID }), 'add a student');
    assert.equal((await db.collection('testCycleRecords').doc(`${assignmentId}__${OTHER_STUDENT}`).get()).exists, false);
    assert.equal((await audience(assignmentId, { addClassIds: [CLASS_ID], addStudentIds: [STUDENT] })).success, true, 'nothing new to add');
    assert.deepEqual(await readAssignment(assignmentId), before);
    assert.equal((await sessionsOf(assignmentId)).length, 0);
    assert.equal((await db.collection('testCycleRecords').doc(`${assignmentId}__${STUDENT}`).get()).exists, false);
  });

  test(`${name}: a Test already given is not started; one already started is finished, and its results stay open`, async () => {
    const before = (act) => givenBeforeTheHold(db, families.map(({ id }) => id), act);
    const card = (student) => fns.getStudentTestCycle.run(studentRequest(student, { assignmentId }));
    const start = (student, examSessionId) => fns.startSecureExamSession.run(studentRequest(student, { examSessionId }));
    const blocked = async (student, stage, where) => {
      const { canEnter, detail, actionLabel, ...rest } = await card(student);
      assert.deepEqual([rest.stage, canEnter, detail, actionLabel], [stage, false, TEST_ON_HOLD_STUDENT, 'On hold'], where);
    };
    const setWindows = async (opensAt, closesAt) => {
      const window = [{ id: 'w1', mode: 'custom', opensAt, closesAt }];
      const { testAvailability } = await readAssignment(assignmentId);
      await db.collection('assignments').doc(assignmentId).update({ assignedClassIds: [CLASS_ID, OTHER_CLASS], testAvailability: { ...testAvailability, policy: TEST_AVAILABILITY_POLICY.CLASS_TIME, classWindows: { [CLASS_ID]: window, [OTHER_CLASS]: window } } });
    };
    await availability(assignmentId, { action: 'setTestPolicy', policy: TEST_AVAILABILITY_POLICY.CLASS_TIME });
    await setWindows(Date.now() - HOUR, Date.now() + HOUR);
    for (const [classId, student] of [[CLASS_ID, STUDENT], [OTHER_CLASS, OTHER_STUDENT]]) {
      // eslint-disable-next-line no-await-in-loop
      await before(() => fns.assignTestCycleSessions.run(teacherRequest({ assignmentId, classId })));
      // eslint-disable-next-line no-await-in-loop
      await db.collection('grades').doc(student).set({ gradesByAssignment: { [assignmentId]: { 0: { status: 'correct' }, 1: { status: 'correct' } } } }, { merge: true });
    }
    const { examSessionId } = (await readRecord(assignmentId, STUDENT)).test;
    const other = (await readRecord(assignmentId, OTHER_STUDENT)).test.examSessionId;

    // Its time is now, and it was set before the hold. Nobody starts it.
    await blocked(STUDENT, 'test', 'the card');
    const refused = await refusal(start(STUDENT, examSessionId));
    assert.deepEqual([refused?.code, refused?.message], ['failed-precondition', TEST_ON_HOLD_STUDENT]);
    assert.equal((await db.collection('examSessions').doc(examSessionId).get()).data().status, 'not_started');

    // One student started before the hold: they go on.
    await before(() => start(STUDENT, examSessionId));
    assert.equal((await card(STUDENT)).canEnter, true);
    await start(STUDENT, examSessionId);
    assert.ok((await fns.issueSecureExamQuestion.run(studentRequest(STUDENT, { examSessionId, position: 0 }))).questionInstance);

    // More time while it is open; not on a window that has closed, or has yet to open.
    const more = () => availability(assignmentId, { action: 'extendClassWindow', windowId: 'w1', closesAt: Date.now() + 3 * HOUR });
    await more();
    await setWindows(Date.now() + HOUR, Date.now() + 2 * HOUR);
    await onHold(more(), 'more time before it opens');
    await blocked(OTHER_STUDENT, 'test', 'before the day');
    await setWindows(Date.now() - 2 * HOUR, Date.now() - HOUR);
    await onHold(more(), 'more time after it closed');
    await availability(assignmentId, { action: 'setFollowUpClose', mode: 'none' });

    // The other student has missed it, or has joined the class since. No Retest is made, by them or by a teacher.
    await blocked(OTHER_STUDENT, 'retestReady', 'the Test missed');
    const teacher = (studentId, action, stage) => fns.teacherTestCycleAction.run(teacherRequest({ assignmentId, studentId, action, stage }));
    await teacher(OTHER_STUDENT, 'waiveReview');
    await onHold(teacher(OTHER_STUDENT, 'unlockRetest'), 'unlock the Retest');
    await onHold(teacher(STUDENT, 'resetSecureSession', 'test'), 'a new Test for the student');
    await onHold(teacher(STUDENT, 'resetSecureSession', 'retest'), 'a new Retest for the student');
    assert.equal((await readRecord(assignmentId, OTHER_STUDENT)).retest.examSessionId, null);
    assert.equal((await readRecord(assignmentId, STUDENT)).test.examSessionId, examSessionId);

    // A Retest made before the hold is not started either.
    await before(() => card(OTHER_STUDENT));
    const retest = (await readRecord(assignmentId, OTHER_STUDENT)).retest.examSessionId;
    assert.ok(retest && retest !== other);
    await blocked(OTHER_STUDENT, 'retest', 'the Retest');
    assert.equal((await refusal(start(OTHER_STUDENT, retest)))?.message, TEST_ON_HOLD_STUDENT);

    // Finished, failed and released: the results open, the Corrections are waived, and no Retest is made.
    await fns.finalizeSecureExam.run(studentRequest(STUDENT, { examSessionId }));
    await fns.proctorExamAction.run(teacherRequest({ examSessionId, action: 'releaseFeedback' }));
    await teacher(STUDENT, 'waiveCorrections');
    await blocked(STUDENT, 'retestReady', 'after Corrections');
    assert.equal((await readRecord(assignmentId, STUDENT)).retest.examSessionId, null);

    // Archived by mistake: it comes back, the results open again, and it still gives nobody a question.
    for (const action of ['archive', 'unarchive', 'unpublish', 'publish']) {
      // eslint-disable-next-line no-await-in-loop
      assert.equal((await fns.manageAssignmentLifecycle.run(teacherRequest({ assignmentId, action }))).success, true, action);
    }
    assert.equal((await card(STUDENT)).testReviewExamSessionId, examSessionId);
    assert.ok((await fns.getStudentSecureExamReview.run(studentRequest(STUDENT, { examSessionId }))).success);
    await blocked(OTHER_STUDENT, 'retest', 'after it came back');
  });

  test(`${name}: one version with its old numbers holds the Test; new numbers in all of them free it`, async () => {
    const fresh = families.map(withNewNumbers);
    const old = { ...fresh[0], variants: [...fresh[0].variants.slice(1), families[0].variants[0]] };
    const errors = async () => (await fns.preflightTestCycleAssignment.run(teacherRequest({ assignmentId }))).preflight.errors;
    let undo = bankHolds(db, [old, ...fresh.slice(1)]);
    try { assert.deepEqual(await errors(), [TEST_ON_HOLD]); } finally { undo(); }
    undo = bankHolds(db, fresh);
    try {
      assert.deepEqual(await errors(), []);
      const card = () => fns.getStudentTestCycle.run(studentRequest(STUDENT, { assignmentId }));
      const noRetest = async (where) => assert.equal((await readRecord(assignmentId, STUDENT)).retest.examSessionId, null, where);
      // The student's list of Tests only looks, and makes nothing. Nor does a card opened after the closing time.
      await fns.getStudentTestCycle.run(studentRequest(STUDENT, { assignmentId, preview: true }));
      await noRetest('the list');
      const { testAvailability } = await readAssignment(assignmentId);
      const homeWindow = (followUp) => db.collection('assignments').doc(assignmentId).update({ testAvailability: { ...testAvailability, followUp } });
      await homeWindow({ mode: 'custom', closesAt: Date.now() - HOUR });
      assert.equal((await card()).canEnter, false);
      await noRetest('after the closing time');
      await homeWindow(testAvailability.followUp);
      // The Retest the hold kept from being made is made when the student opens the card, once, and every open card shows it.
      const cards = await Promise.all([1, 2, 3, 4, 5].map(card));
      assert.deepEqual(cards.map(({ stage, canEnter }) => [stage, canEnter]), cards.map(() => ['retest', true]));
      assert.equal(new Set(cards.map(({ examSessionId }) => examSessionId)).size, 1);
      const [open] = cards;
      await fns.startSecureExamSession.run(studentRequest(STUDENT, { examSessionId: open.examSessionId }));
      await availability(assignmentId, openings()[2]);
      await fns.teacherTestCycleAction.run(teacherRequest({ assignmentId, studentId: STUDENT, action: 'resetSecureSession', stage: 'test' }));
      assert.equal((await readRecord(assignmentId, STUDENT)).test.attempt, 2);
      await db.collection('assignments').doc(assignmentId).update({ assignedClassIds: [CLASS_ID] });
      const { classes } = await audience(assignmentId, { addClassIds: [OTHER_CLASS] });
      assert.equal(classes[0].outcome, 'added');
    } finally { undo(); }
  });
});
