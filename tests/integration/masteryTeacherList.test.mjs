/*
 * EVERY KIND OF ANSWER LEAVES THE STUDENT'S TEACHER ON THEIR MASTERY RECORD.
 *
 * The TEKS dashboard finds mastery profiles by `authorizedTeacherEmails`
 * (src/platform/mastery/teacherServerMasteryReads.js), and the mastery trigger
 * copied that list from whichever event it was applying. An assignment answer's
 * event carries none, so one assignment answer emptied the list on the profile
 * and the weekly history, and the student left the dashboard without a word
 * (docs/handoffs/lanes/review-rules-reads.md, finding 2).
 *
 * This drives the REAL ingestStudentSubmissions callable, and gives each
 * event it writes to the REAL mastery trigger. Run through
 * npm run test:challenge-finish. Synthetic identities only.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { DISTRICT_FIELD, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const { db, fns, studentRequest } = await import('./canonicalPersistenceHarness.mjs');
const { buildSubmissionEnvelope } = await import('../../functions/shared/submissionEnvelope.mjs');
const { emptyQuestionRecord } = await import('../../functions/shared/attemptPolicy.mjs');

const PREFIX = 'masterylist';
const CLASS_A = `${PREFIX}-class-a`;
const CLASS_B = `${PREFIX}-class-b`;
const ASSIGNMENT_ID = `${PREFIX}-assignment`;
const TEACHER_A = 'mastery.list.a@example.test';
const TEACHER_B = 'mastery.list.b@example.test';
const SKILL = 'A.5A';
const QUESTION = {
  questionId: `${PREFIX}-q0`, id: `${PREFIX}-q0`, type: 'literal', activityRole: 'classwork',
  prompt: 'Find y.', solveFor: 'y', acceptedAnswers: ['9'], teks: [SKILL],
};
const id = (name) => `${PREFIX}-${name}`;
const STUDENTS = ['path-first', 'only-assignment', 'emptied', 'moved', 'no-class', 'gone'].map(id);

const student = (classId, teacher) => ({
  classId, classPeriod: 'Period 1', assignedTeacherEmail: teacher, status: 'active', gradesByAssignment: {},
  assignmentActivity: { [ASSIGNMENT_ID]: { totalTimeSeconds: 1800 } },
});

before(async () => {
  // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
  const record = (teacher) => ({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: 'Synthetic', course: 'algebra1', courseLevel: 'standard', period: 'Period 1', teacherOfRecord: teacher, status: 'active' });
  await db.collection('classes').doc(CLASS_A).set(record(TEACHER_A));
  await db.collection('classes').doc(CLASS_B).set(record(TEACHER_B));
  await db.collection('assignments').doc(ASSIGNMENT_ID).set({
    title: 'Mastery list (synthetic)', assignedClassIds: [CLASS_A, CLASS_B],
    releaseAt: new Date(Date.now() - 86_400_000).toISOString(), dueAt: new Date(Date.now() + 86_400_000).toISOString(),
    schemaVersion: 5, sections: [{ id: `${PREFIX}-classwork`, role: 'classwork', title: 'Classwork', questions: [QUESTION] }],
    sectionAccess: { classwork: { defaultState: 'open', overridesByClassId: {} } },
  });
  for (const studentId of STUDENTS.slice(0, 3)) {
    // eslint-disable-next-line no-await-in-loop
    await db.collection('grades').doc(studentId).set(student(CLASS_A, TEACHER_A));
  }
  // Its row names no teacher, only the class does: the class answers, as it does for a My Math Path answer.
  await db.collection('grades').doc(id('emptied')).set(student(CLASS_A, null));
  await db.collection('grades').doc(id('moved')).set(student(CLASS_B, TEACHER_B));
  await db.collection('grades').doc(id('no-class')).set({ status: 'active' });
});

after(async () => {
  for (const studentId of STUDENTS) {
    // eslint-disable-next-line no-await-in-loop
    await db.recursiveDelete(db.collection('grades').doc(studentId));
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(['studentMasteryProfiles', 'studentMasteryHistory'].map((name) => db.collection(name).doc(studentId).delete()));
  }
  for (const name of ['masteryEvidenceApplications', 'studentSubmissionReceipts']) {
    // eslint-disable-next-line no-await-in-loop
    const found = await db.collection(name).where('studentId', 'in', STUDENTS).get();
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(found.docs.map((entry) => entry.ref.delete()));
  }
  await db.collection('assignments').doc(ASSIGNMENT_ID).delete();
  await Promise.all([CLASS_A, CLASS_B].map((classId) => db.collection('classes').doc(classId).delete()));
});

/** The real trigger, given the event as Firestore stored it. */
const applyEvent = async (studentId, eventId) => fns.updateMyMathPathMasteryFromEvidence.run({
  params: { studentId, eventId },
  data: await db.collection('grades').doc(studentId).collection('evidenceEvents').doc(eventId).get(),
});

/** A finalized My Math Path answer's event, carrying the list submitPathResponse stamps on it. */
const pathAnswer = async (studentId, eventId, fields) => {
  await db.collection('grades').doc(studentId).collection('evidenceEvents').doc(eventId).set({
    eventKey: `${studentId}-${eventId}`, studentId, occurredAt: Date.now(), masteryEvidenceKeys: [`texas:${SKILL}`],
    questionSnapshot: { questionInstanceId: `${studentId}-${eventId}`, dok: 2 }, source: { kind: 'myMathPath', activityRole: 'practice' },
    performance: { score: 1, isCorrect: true, attemptNumber: 1, status: 'finalized', isMathematicallyIndependent: true },
    supportUsage: { isMathematicallyIndependent: true },
    ...fields,
  });
  await applyEvent(studentId, eventId);
};

/** One right answer to the assignment, through the server, then its event through the trigger. */
const assignmentAnswer = async (studentId) => {
  const envelope = buildSubmissionEnvelope({
    actionId: `${studentId}-action`, studentId, assignmentId: ASSIGNMENT_ID, questionIndex: 0, questionId: QUESTION.questionId,
    variantIndex: 0, activityRole: 'classwork', capturedAt: Date.now(), hasClassworkGrade: true,
    kind: 'ordinarySubmission', previousTotalAttempts: 0, record: { ...emptyQuestionRecord(), totalAttempts: 1, attemptCount: 1 },
    response: { kind: 'opaque', type: 'literal', value: '9', fields: [] },
  });
  const { receipts } = await fns.ingestStudentSubmissions.run(studentRequest(studentId, { submissions: [envelope] }));
  assert.equal(receipts[0].disposition, 'accepted', receipts[0].reason);
  const events = await db.collection('grades').doc(studentId).collection('evidenceEvents').where('source.kind', '==', 'assignment').get();
  assert.equal(events.size, 1, 'the answer wrote one event');
  assert.equal(events.docs[0].data().authorizedTeacherEmails, undefined, 'and, as today, it names no teacher');
  await applyEvent(studentId, events.docs[0].id);
};

const lists = async (studentId) => Promise.all(['studentMasteryProfiles', 'studentMasteryHistory'].map(async (name) => {
  const data = (await db.collection(name).doc(studentId).get()).data() || {};
  assert.ok(name === 'studentMasteryHistory' || data.profiles?.[SKILL], 'the answer reached the record');
  return { emails: data.authorizedTeacherEmails, classId: data.classId, originTeacherEmail: data.originTeacherEmail };
}));
/** What the TEKS dashboard asks. */
const dashboardFinds = async (teacher, studentId) => {
  const found = await db.collection('studentMasteryProfiles').where('authorizedTeacherEmails', 'array-contains', teacher).get();
  return found.docs.some((entry) => entry.id === studentId);
};
const both = (value) => [value, value];

test('a Path answer, then an assignment answer: the teacher keeps the student', async () => {
  const studentId = id('path-first');
  const context = { classId: CLASS_A, originClassId: CLASS_A, originTeacherEmail: TEACHER_A, authorizedTeacherEmails: [TEACHER_A] };
  await pathAnswer(studentId, 'path-1', context);
  assert.equal(await dashboardFinds(TEACHER_A, studentId), true);
  await assignmentAnswer(studentId);
  assert.deepEqual(await lists(studentId), both({ emails: [TEACHER_A], classId: CLASS_A, originTeacherEmail: TEACHER_A }));
  assert.equal(await dashboardFinds(TEACHER_A, studentId), true);
});

test('a student with only assignment work is on their teacher\'s dashboard too', async () => {
  const studentId = id('only-assignment');
  await assignmentAnswer(studentId);
  assert.deepEqual(await lists(studentId), both({ emails: [TEACHER_A], classId: CLASS_A, originTeacherEmail: TEACHER_A }));
  assert.equal(await dashboardFinds(TEACHER_A, studentId), true);
  assert.equal(await dashboardFinds(TEACHER_B, studentId), false);
});

test('a record already emptied names the teacher again at the student\'s next answer', async () => {
  const studentId = id('emptied');
  const emptied = { classId: null, originClassId: null, originTeacherEmail: null, authorizedTeacherEmails: [] };
  await db.collection('studentMasteryProfiles').doc(studentId).set({ studentId, profiles: {}, ...emptied });
  await db.collection('studentMasteryHistory').doc(studentId).set({ studentId, weeks: {}, ...emptied });
  // R2 refuses an answer from a student whose row names no teacher (studentRecordFromClass), so the answer is one
  // from before it: R2's two switches are off for this case.
  const restore = standInDistrictTenancyForTest({ issueDistrictClaim: false, requestDistrictFromAccount: false });
  try {
    await assignmentAnswer(studentId);
  } finally {
    restore();
  }
  assert.deepEqual(await lists(studentId), both({ emails: [TEACHER_A], classId: CLASS_A, originTeacherEmail: TEACHER_A }));
});

test('after a move, only the new teacher: whoever the stored record or a late answer still names', async () => {
  const studentId = id('moved');
  const former = { classId: CLASS_A, originClassId: CLASS_A, originTeacherEmail: TEACHER_A, authorizedTeacherEmails: [TEACHER_A] };
  const now = both({ emails: [TEACHER_B], classId: CLASS_B, originTeacherEmail: TEACHER_A });
  // A record the move did not reach, then an answer that names nobody.
  await db.collection('studentMasteryProfiles').doc(studentId).set({ studentId, profiles: {}, ...former });
  await assignmentAnswer(studentId);
  assert.deepEqual(await lists(studentId), now);
  // An answer given before the move, whose event reaches the trigger after it.
  await pathAnswer(studentId, 'before-the-move', former);
  assert.deepEqual(await lists(studentId), now);
  assert.equal(await dashboardFinds(TEACHER_A, studentId), false);
  assert.equal(await dashboardFinds(TEACHER_B, studentId), true);
});

test('nobody is guessed: no class and no teacher, or no roster row, names no one', async () => {
  for (const studentId of [id('no-class'), id('gone')]) {
    // eslint-disable-next-line no-await-in-loop
    await pathAnswer(studentId, 'silent', {});
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(await lists(studentId), both({ emails: [], classId: null, originTeacherEmail: null }));
  }
});
