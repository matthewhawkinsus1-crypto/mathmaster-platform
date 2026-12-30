/*
 * WHILE A TEST IS ON HOLD, A STUDENT WHO NEVER BEGAN IT GETS NO CORRECTIONS QUESTION (functions/shared/heldSecureQuestions.mjs).
 *
 * HOW TO RUN:  npm run test:challenge-finish   (Firestore emulator; every tests/integration file)
 *
 * A teacher can submit the Test of a student who never started it, and release it. Corrections then open, and their questions
 * come from the Test's own. The real Cloud Functions against a real Firestore, for each file of secure questions in the repository.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

import { CORRECTIONS_ON_HOLD_STUDENT } from '../../functions/shared/heldSecureQuestions.mjs';
import { certAssessmentPolicy, certAssignment } from '../fixtures/testCycleCertificationFixture.mjs';
import { db, fns, readCorrectionPlan, readRecord, refusal, studentRequest, teacherRequest, TEACHER_EMAIL } from './testCycleCertificationHarness.mjs';
import { bankHolds, givenBeforeTheHold, publishedSecureFiles, withNewNumbers } from './support/testGivenBeforeTheHold.mjs';

// This file's own namespace (CI08): every integration file shares one emulator.
const CLASS_ID = 'hold-corrections-class';
const BEGAN = 'HOLD_CORRECTIONS_BEGAN';
const NEVER = 'HOLD_CORRECTIONS_NEVER';
const files = publishedSecureFiles().map((families, index) => ({ families, assignmentId: `hold-corrections-${index}` }));

const assignmentOf = ({ families, assignmentId }) => ({
  ...certAssignment({ classIds: [CLASS_ID], assignmentId, prefix: 'hold_corrections_' }),
  title: 'Hold',
  assessmentPolicy: { ...certAssessmentPolicy(), retest: { ...certAssessmentPolicy().retest, questionCount: families.length } },
  testBlueprint: {
    blueprintId: assignmentId, version: 1, title: 'Hold', courseId: families[0].courseId, timeLimitSeconds: 3600,
    targets: families.map((family, index) => ({
      targetId: `t${index}`, alignmentKey: family.alignmentKeys[0], label: `Target ${index + 1}`, dok: family.dok, difficultyBand: family.difficultyBand,
      representation: family.representation, questionCount: 1, anchor: index === 0, familyIds: [family.id],
    })),
  },
});
const sessionsOf = async (assignmentId) => (await db.collection('examSessions').where('courseTest.assignmentId', '==', assignmentId).get()).docs;

before(async () => {
  await db.collection('classes').doc(CLASS_ID).set({ name: 'Hold', course: 'algebra1', courseLevel: 'standard', period: 'Period 5', teacherOfRecord: TEACHER_EMAIL, status: 'active' });
  await Promise.all([BEGAN, NEVER].map((student) => db.collection('grades').doc(student).set({
    displayName: student, classId: CLASS_ID, classPeriod: 'Period 5', assignedTeacherEmail: TEACHER_EMAIL, status: 'active',
    gradesByAssignment: Object.fromEntries(files.map(({ assignmentId }) => [assignmentId, { 0: { status: 'correct' }, 1: { status: 'correct' } }])),
  })));
  await Promise.all(files.map((file) => db.collection('assignments').doc(file.assignmentId).set(assignmentOf(file))));
});

after(async () => {
  for (const { assignmentId } of files) {
    // eslint-disable-next-line no-await-in-loop
    await Promise.allSettled([
      ...(await sessionsOf(assignmentId)).map((session) => db.recursiveDelete(session.ref)),
      ...['testCycleRecords', 'testCycleCorrectionPlans', 'testCycleRetestPlans'].flatMap((collection) => [BEGAN, NEVER].map((student) => db.collection(collection).doc(`${assignmentId}__${student}`).delete())),
      db.collection('assignments').doc(assignmentId).delete(),
    ]);
  }
  await Promise.allSettled([db.collection('classes').doc(CLASS_ID).delete(), ...[BEGAN, NEVER].map((id) => db.recursiveDelete(db.collection('grades').doc(id)))]);
});

files.forEach(({ assignmentId, families }, number) => {
  const beforeTheHold = (act) => givenBeforeTheHold(db, families.map(({ id }) => id), act);
  const card = (student, data = {}) => fns.getStudentTestCycle.run(studentRequest(student, { assignmentId, ...data }));
  const targetOf = async (student) => (await readCorrectionPlan(assignmentId, student)).plan.targets[0].correctionId;
  const ask = async (student) => fns.issueTestCycleCorrectionQuestion.run(studentRequest(student, { assignmentId, correctionId: await targetOf(student) }));
  const sessionOf = async (student) => (await readRecord(assignmentId, student)).test.examSessionId;
  const proctor = (examSessionId, action) => fns.proctorExamAction.run(teacherRequest({ examSessionId, action }));
  const submittedByTheTeacher = async (student) => {
    const examSessionId = await sessionOf(student);
    await proctor(examSessionId, 'forceSubmit');
    await proctor(examSessionId, 'releaseFeedback');
    return examSessionId;
  };
  const refusedWith = async (student, where) => {
    const error = await refusal(ask(student));
    assert.deepEqual([error?.code, error?.message], ['failed-precondition', CORRECTIONS_ON_HOLD_STUDENT], where);
  };

  test(`question file ${number + 1}: Corrections go on for a student who began the Test, and wait for one who never did`, async () => {
    await beforeTheHold(() => fns.assignTestCycleSessions.run(teacherRequest({ assignmentId, classId: CLASS_ID })));
    const examSessionId = await sessionOf(BEGAN);
    await beforeTheHold(() => fns.startSecureExamSession.run(studentRequest(BEGAN, { examSessionId })));
    await fns.finalizeSecureExam.run(studentRequest(BEGAN, { examSessionId }));
    await proctor(examSessionId, 'releaseFeedback');
    const neverStarted = await submittedByTheTeacher(NEVER);

    // The student who began: Corrections as before.
    const open = await card(BEGAN);
    assert.deepEqual([open.stage, open.canEnter], ['corrections', true]);
    assert.ok(open.corrections.targets.length > 0);
    assert.ok((await ask(BEGAN)).questionInstance);

    // The student who never did: the card says so, in the list of Tests too, and no question is made.
    for (const look of [{}, { preview: true }]) {
      // eslint-disable-next-line no-await-in-loop
      const { stage, canEnter, actionLabel, detail, corrections } = await card(NEVER, look);
      assert.deepEqual([stage, canEnter, actionLabel, detail, corrections], ['corrections', false, 'On hold', CORRECTIONS_ON_HOLD_STUDENT, null]);
    }
    await refusedWith(NEVER, 'a new question');
    assert.deepEqual((await readCorrectionPlan(assignmentId, NEVER)).activeQuestions || {}, {});

    // Nor do their results show one.
    const { review } = await fns.getStudentSecureExamReview.run(studentRequest(NEVER, { examSessionId: neverStarted }));
    assert.deepEqual(review.items, []);

    // A question opened before the hold is not shown again either.
    assert.ok((await beforeTheHold(() => ask(NEVER))).questionInstance);
    assert.equal(Object.keys((await readCorrectionPlan(assignmentId, NEVER)).activeQuestions).length, 1);
    await refusedWith(NEVER, 'a question already open');
  });

  test(`question file ${number + 1}: a Test begun, then replaced by the teacher, was still begun`, async () => {
    await beforeTheHold(() => fns.teacherTestCycleAction.run(teacherRequest({ assignmentId, studentId: BEGAN, action: 'resetSecureSession', stage: 'test' })));
    const replaced = await submittedByTheTeacher(BEGAN);
    assert.ok(!((await db.collection('examSessions').doc(replaced).get()).data().startedAt > 0), 'the new one was never started');
    assert.equal((await card(BEGAN)).canEnter, true);
    assert.ok((await ask(BEGAN)).questionInstance);
  });

  test(`question file ${number + 1}: a start in another Test does not count, and new numbers open Corrections`, async () => {
    const elsewhere = db.collection('examSessions').doc(`hold-corrections-elsewhere-${number}`);
    await elsewhere.set({ examSessionId: elsewhere.id, studentId: NEVER, status: 'submitted', startedAt: Date.now(), courseTest: { assignmentId: 'hold-corrections-another', cycleStage: 'test' } });
    try {
      await refusedWith(NEVER, 'after a start in another Test');
      const undo = bankHolds(db, families.map(withNewNumbers));
      try {
        assert.equal((await card(NEVER)).canEnter, true);
        assert.ok((await ask(NEVER)).questionInstance);
      } finally { undo(); }
    } finally { await elsewhere.delete(); }
  });
});
