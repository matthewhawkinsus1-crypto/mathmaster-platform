/*
 * A CHECK'S ANSWERS WAIT FOR THE TEACHER, AGAINST THE REAL HANDLERS
 * (docs/plans/2026-12-11-pilot-results-report-design.md, slice 4b; decided
 * by the owner 2026-12-11).
 *
 * HOW TO RUN:  npm run test:challenge-finish   (every tests/integration suite)
 *
 * The pilot's start and end checks are two test cycles on one blueprint. The
 * start check's correct answers and worked solutions would give away the end
 * check's question families, and today they open BY THEMSELVES once nobody on
 * the roster is left to sit the Test. With the options set through the real
 * updateTestCyclePolicy (district switch pilotReport on):
 *
 *   - two students; one finishes: held (as today); both finish: still held,
 *     where an ordinary test cycle's open by themselves; the teacher releases
 *     them: open;
 *   - a student below passing gets no Corrections and no Retest (followUp
 *     "none"), and her grade reaches no gradebook (gradebook "none");
 *   - with the switch off (as shipped) the options are refused.
 *
 * Ids are prefixed `tcah` because the integration suites share one emulator.
 */

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

import { CERT_WRONG_ANSWER, certAnswerFromPrompt, certAssessmentPolicy, certBlueprint, certFamilies } from '../fixtures/testCycleCertificationFixture.mjs';
import { TEACHER_EMAIL, db, fns, readGradeDoc, refusal, sitSecureExam, studentRequest, teacherRequest } from './testCycleCertificationHarness.mjs';
import { standInDistrictFeaturesForTest } from '../../functions/shared/districtFeatureGate.mjs';

const PREFIX = 'tcah_';
const CLASS = 'tcah-class';
const PERIOD = 'TCAH Period 1';
const CHECK = `${PREFIX}check`;
const ORDINARY = `${PREFIX}ordinary`;
const ADA = 'TCAH_ADA';
const BEN = 'TCAH_BEN';

const families = () => certFamilies().map((family) => ({ ...family, id: family.id.replace(/^cert_/, PREFIX), familyId: String(family.familyId).replace(/^cert_/, PREFIX) }));
const blueprint = () => {
  const base = certBlueprint();
  return { ...base, blueprintId: `${PREFIX}blueprint`, targets: base.targets.map((target) => ({ ...target, familyIds: (target.familyIds || []).map((id) => id.replace(/^cert_/, PREFIX)) })) };
};
const assignmentDoc = (id) => ({
  id, schemaVersion: 5, title: `TCAH ${id}`, courseId: 'algebra1', assignedClassIds: [CLASS],
  dueAt: '2099-01-01T00:00:00.000Z', lateDueAt: '2099-01-08T00:00:00.000Z',
  assignment: { title: `TCAH ${id}`, courseId: 'algebra1' },
  assessmentPolicy: { ...certAssessmentPolicy(), review: { ...(certAssessmentPolicy().review || {}), required: false } },
  testBlueprint: blueprint(),
  sections: [{ id: 'review', role: 'review', title: 'Review', questions: [{ questionId: `${PREFIX}review_1`, type: 'response', prompt: 'Review 1' }] }],
});
const listing = (assignmentId) => fns.listTeacherTestCycleRecords.run(teacherRequest({ assignmentId }));
// The class's sessions open once per assignment; each student's id is kept for their sitting.
const sessions = new Map();
const sit = async (assignmentId, studentId, correctCount) => {
  if (!sessions.has(assignmentId)) {
    const opened = await fns.assignTestCycleSessions.run(teacherRequest({ assignmentId, classId: CLASS }));
    sessions.set(assignmentId, new Map(opened.students.map((row) => [row.studentId, row.examSessionId])));
  }
  const examSessionId = sessions.get(assignmentId).get(studentId);
  assert.ok(examSessionId, `a session for ${studentId}`);
  await sitSecureExam({ studentId, examSessionId, correctCount, total: 25, answerFromPrompt: certAnswerFromPrompt, wrongAnswer: CERT_WRONG_ANSWER });
  await fns.finalizeSecureExam.run(studentRequest(studentId, { examSessionId }));
};

before(async () => {
  await Promise.all(families().map(({ id, ...fields }) => db.collection('pathQuestionBank').doc(id).set(fields)));
  await db.collection('classes').doc(CLASS).set({ name: 'TCAH Period 1', course: 'algebra1', courseLevel: 'standard', period: PERIOD, teacherOfRecord: TEACHER_EMAIL, status: 'active' });
  await Promise.all([ADA, BEN].map((studentId) => db.collection('grades').doc(studentId).set({
    displayName: `${studentId.toLowerCase()} learner`, classId: CLASS, classPeriod: PERIOD, assignedTeacherEmail: TEACHER_EMAIL, status: 'active', gradesByAssignment: {},
  })));
  await Promise.all([CHECK, ORDINARY].map((id) => db.collection('assignments').doc(id).set(assignmentDoc(id))));
});

after(async () => {
  const cleanup = [];
  for (const assignmentId of [CHECK, ORDINARY]) {
    // eslint-disable-next-line no-await-in-loop
    const sessions = await db.collection('examSessions').where('courseTest.assignmentId', '==', assignmentId).get();
    cleanup.push(
      db.collection('assignments').doc(assignmentId).delete(),
      db.collection('testCycleAnswerReleases').doc(assignmentId).delete(),
      ...sessions.docs.map((doc) => doc.ref.delete()),
      ...[ADA, BEN].flatMap((studentId) => ['testCycleRecords', 'testCycleCorrectionPlans', 'testCycleRetestPlans'].map((name) => db.collection(name).doc(`${assignmentId}__${studentId}`).delete())),
    );
  }
  await Promise.allSettled([
    ...cleanup,
    ...families().map((family) => db.collection('pathQuestionBank').doc(family.id).delete()),
    db.collection('classes').doc(CLASS).delete(),
    ...[ADA, BEN].map((studentId) => db.collection('grades').doc(studentId).delete()),
  ]);
});

test('switch off (as shipped): the check\'s options are refused and nothing is stored', async () => {
  for (const policy of [{ answersHold: 'teacher' }, { followUp: 'none' }, { gradebook: 'none' }]) {
    // eslint-disable-next-line no-await-in-loop
    const refused = await refusal(fns.updateTestCyclePolicy.run(teacherRequest({ assignmentId: CHECK, policy })));
    assert.equal(refused.code, 'failed-precondition', JSON.stringify(policy));
  }
  const stored = (await db.collection('assignments').doc(CHECK).get()).data().assessmentPolicy;
  assert.ok(!('answersHold' in stored) && !('followUp' in stored) && !('gradebook' in stored));
});

test('two students: the check\'s answers stay closed after both finish, until the teacher releases them; an ordinary test cycle\'s open by themselves', async () => {
  const restore = standInDistrictFeaturesForTest({ pilotReport: true });
  try {
    const set = await fns.updateTestCyclePolicy.run(teacherRequest({ assignmentId: CHECK, policy: { answersHold: 'teacher', followUp: 'none', gradebook: 'none' } }));
    assert.equal(set.changed, true);
    const stored = (await db.collection('assignments').doc(CHECK).get()).data().assessmentPolicy;
    assert.deepEqual([stored.answersHold, stored.followUp, stored.gradebook], ['teacher', 'none', 'none']);

    // One finishes: held on both, as today.
    await sit(CHECK, ADA, 13);
    await sit(ORDINARY, ADA, 13);
    assert.equal((await listing(CHECK)).answersRelease.test.released, false);
    assert.equal((await listing(ORDINARY)).answersRelease.test.released, false);

    // Both finish: the ordinary one opens by itself; the check does not.
    await sit(CHECK, BEN, 20);
    await sit(ORDINARY, BEN, 20);
    assert.equal((await listing(ORDINARY)).answersRelease.test.released, true, 'an ordinary test cycle: open once nobody is left to sit it');
    const held = (await listing(CHECK)).answersRelease.test;
    assert.equal(held.released, false, 'the check: still closed');
    assert.equal(held.stillTesting, 0, 'nobody is left to sit it');

    // Results released: the answers stay closed.
    await fns.releaseTestCycleResults.run(teacherRequest({ assignmentId: CHECK, stage: 'test', studentIds: [ADA, BEN] }));
    assert.equal((await listing(CHECK)).answersRelease.test.released, false, 'releasing results does not open the answers');

    // Ada is below passing: no Corrections, no Retest. Her score is on her card and on no grade document.
    const card = await fns.getStudentTestCycle.run(studentRequest(ADA, { assignmentId: CHECK }));
    assert.equal(card.stage, 'retestClosed', 'no Corrections and no Retest: the cycle is closed for her');
    assert.match(String(card.detail), /52%/);
    const projection = (await readGradeDoc(ADA)).testCycleGrades?.[CHECK];
    assert.equal(projection?.recordedGrade, null);
    assert.equal(projection?.originalTestGrade, null);
    assert.equal(projection?.gradebook, 'none');

    // The teacher releases the answers: open.
    const { confirmKeys } = (await listing(CHECK)).answersRelease.test;
    await fns.releaseTestCycleAnswers.run(teacherRequest({ assignmentId: CHECK, stage: 'test', confirmed: confirmKeys }));
    assert.equal((await listing(CHECK)).answersRelease.test.released, true, 'open on the teacher\'s release');
  } finally {
    restore();
  }
});
