/*
 * EVERY ATTEMPT'S ANSWER ON ASSIGNMENTS (capture C1), against the Firestore
 * emulator, through the real callables.
 *
 * 1. OFF IS BYTE FOR BYTE TODAY'S. The same work (a wrong answer, a right
 *    answer, a teacher's grade decision) is run twice from the same start:
 *    once with this code as shipped, and once with the answer history writer
 *    replaced by functions that do nothing, which is exactly the code before
 *    the capture (its only change to these callables is to call the writer
 *    after their own transaction). Every document of the student and every
 *    answer the callables gave must be identical, apart from clock values.
 *    The capture's switch is ON in the database for the whole of it: with
 *    district stamping off (as shipped before R1), nothing is captured anyway.
 * 2. Stamping on, the switch still off: nothing is written.
 * 3. Stamping on and the switch on: each attempt's answer is kept, the first
 *    one first, with its district; the teacher's decision beside it.
 * 4. setStudentDataCaptureSwitch: root administrator only, and turning a
 *    capture on is refused while stamping is off.
 */
import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { standInClaimNotRequired, standInOver } from '../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured). Every switch a case here
// stands in is stood in over that (standInOver), so "as shipped" in this file is as release R2 shipped.
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const { db, fns, repo, studentRequest, teacherRequest, refusal } = await import('./canonicalPersistenceHarness.mjs');
const require = createRequire(import.meta.url);
const store = require(path.join(repo, 'functions/lib/studentAnswerHistoryStore.js'));

const PREFIX = 'answerhistory';
const CLASS_ID = `${PREFIX}-class`;
const ASSIGNMENT_ID = `${PREFIX}-assignment`;
const TEACHER_EMAIL = 'answer.history.teacher@example.com';
const STUDENT = `${PREFIX}-student`;
const QUESTION = {
  questionId: `${PREFIX}-q0`, id: `${PREFIX}-q0`, type: 'literal', activityRole: 'classwork',
  prompt: 'Find y.', solveFor: 'y', acceptedAnswers: ['9'], teks: ['A.5A'],
};
const FLAG = db.collection('platformFlags').doc('studentDataCapture');
const HISTORY = db.collection('studentAnswerHistory');

const seed = async () => {
  await db.recursiveDelete(db.collection('grades').doc(STUDENT));
  for (const name of ['studentSubmissionReceipts', 'studentAnswerHistory']) {
    // eslint-disable-next-line no-await-in-loop
    const found = await db.collection(name).where('studentId', '==', STUDENT).get();
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(found.docs.map((entry) => entry.ref.delete()));
  }
  await db.collection('classes').doc(CLASS_ID).set({
    // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
    [DISTRICT_FIELD]: resolveDistrictProfile().id,
    name: 'Answer history — Period 1', course: 'algebra1', courseLevel: 'standard',
    period: 'Period 1', teacherOfRecord: TEACHER_EMAIL, status: 'active',
  });
  await db.collection('assignments').doc(ASSIGNMENT_ID).set({
    title: 'Answer history (synthetic)', assignedClassIds: [CLASS_ID],
    releaseAt: new Date(Date.now() - 86_400_000).toISOString(), dueAt: new Date(Date.now() + 86_400_000).toISOString(),
    schemaVersion: 5,
    sections: [{ id: `${PREFIX}-classwork`, role: 'classwork', title: 'Classwork', questions: [QUESTION] }],
    sectionAccess: { classwork: { defaultState: 'open', overridesByClassId: {} } },
  });
  await db.collection('grades').doc(STUDENT).set({
    displayName: STUDENT, classId: CLASS_ID, classPeriod: 'Period 1',
    assignedTeacherEmail: TEACHER_EMAIL, status: 'active', gradesByAssignment: {},
    assignmentActivity: { [ASSIGNMENT_ID]: { totalTimeSeconds: 1800 } },
  });
};

const envelope = (n, value, previousTotalAttempts) => ({
  schemaVersion: 1, actionId: `${PREFIX}-action-${n}`, kind: 'ordinarySubmission',
  assignmentId: ASSIGNMENT_ID, questionIndex: 0, questionId: QUESTION.questionId, variantIndex: 0,
  activityRole: 'classwork', capturedAt: Date.parse('2026-12-01T15:00:00Z') + n * 60_000, previousTotalAttempts,
  record: { totalAttempts: previousTotalAttempts + 1, attemptCount: previousTotalAttempts + 1, status: 'attempted' },
  response: { kind: 'opaque', type: 'literal', value, fields: [] },
  hasClassworkGrade: true, hasDolGrade: false,
});

/** The work: a wrong answer, the right one, and the teacher grants full credit. Returns every answer the callables gave. */
const work = async () => {
  const answers = [];
  answers.push(await fns.ingestStudentSubmissions.run(studentRequest(STUDENT, { submissions: [envelope(1, '7', 0)] })));
  answers.push(await fns.ingestStudentSubmissions.run(studentRequest(STUDENT, { submissions: [envelope(2, '9', 1)] })));
  answers.push(await fns.overrideStudentResponseGrade.run(teacherRequest({
    studentId: STUDENT, assignmentId: ASSIGNMENT_ID, questionIndex: 0, action: 'grantFullCredit',
    reason: 'Correct response was incorrectly graded', note: 'Equivalent form.',
  }, TEACHER_EMAIL)).catch((error) => ({ refused: error.code })));
  return answers;
};

// Clock values differ between two runs; everything else must not.
const CLOCK_KEYS = /(At|Ms|At_ms|Time|time|timestamp)$/;
const withoutClocks = (value, key = '') => {
  if (value === null || value === undefined) return value;
  if (typeof value?.toMillis === 'function' || value instanceof Date) return '<time>';
  if (typeof value === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(value)) return '<time>';
  if (typeof value === 'number' && CLOCK_KEYS.test(key)) return '<time>';
  if (Array.isArray(value)) return value.map((entry) => withoutClocks(entry));
  if (typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((name) => [name, withoutClocks(value[name], name)]));
  }
  return value;
};
// An id Firestore made up (20 random characters) differs between two runs; such
// documents are named by their content's order instead. Every other id is kept.
const AUTO_ID = /^[A-Za-z0-9]{20}$/;
const byId = (docs) => {
  const named = docs.filter((entry) => !AUTO_ID.test(entry.id)).map((entry) => [entry.id, entry.data()]);
  const made = docs.filter((entry) => AUTO_ID.test(entry.id))
    .map((entry) => JSON.stringify(withoutClocks(entry.data()))).sort()
    .map((text, index) => [`made-up-id-${index}`, JSON.parse(text)]);
  return Object.fromEntries([...named, ...made]);
};
const everythingOfTheStudent = async () => {
  const out = {};
  const grade = db.collection('grades').doc(STUDENT);
  out.grade = (await grade.get()).data();
  for (const sub of await grade.listCollections()) {
    // eslint-disable-next-line no-await-in-loop
    out[sub.id] = byId((await sub.get()).docs);
  }
  for (const name of ['studentSubmissionReceipts', 'studentAnswerHistory']) {
    // eslint-disable-next-line no-await-in-loop
    out[name] = byId((await db.collection(name).where('studentId', '==', STUDENT).get()).docs);
  }
  return withoutClocks(out);
};

const REAL = {
  recordAssignmentAttempt: store.recordAssignmentAttempt,
  recordRecoveryAttempts: store.recordRecoveryAttempts,
  recordAssignmentOverride: store.recordAssignmentOverride,
};
const replaceWriterWithNothing = () => {
  store.recordAssignmentAttempt = async () => 'stubbed';
  store.recordRecoveryAttempts = async () => 'stubbed';
  store.recordAssignmentOverride = async () => 'stubbed';
};
const restoreWriter = () => Object.assign(store, REAL);

before(async () => {
  await FLAG.set({ assignmentAnswerHistory: true, pathAnswerHistory: true });
});

after(async () => {
  restoreWriter();
  await seed();
  await db.recursiveDelete(db.collection('grades').doc(STUDENT));
  await db.collection('assignments').doc(ASSIGNMENT_ID).delete();
  await db.collection('classes').doc(CLASS_ID).delete();
  await FLAG.delete();
});

// Stamping (stampNewWrites) has shipped on since release R1, so "stamping off" is named here, as
// tests/platform/studentAnswerHistory.test.mjs does.
const STAMPING_OFF = Object.freeze({ stampNewWrites: false });

test('stamping off (as shipped before R1), the switch on in the database: every document and every answer is exactly what the code before the capture gives', async () => {
  const restoreTenancy = standInOver(STAMPING_OFF);
  let shippedAnswers;
  let shipped;
  let before;
  let beforeAnswers;
  try {
    store.resetCaptureSwitchCache();
    await seed();
    shippedAnswers = withoutClocks(await work());
    shipped = await everythingOfTheStudent();

    await seed();
    replaceWriterWithNothing();
    try {
      beforeAnswers = withoutClocks(await work());
      before = await everythingOfTheStudent();
    } finally {
      restoreWriter();
    }
  } finally {
    restoreTenancy();
    store.resetCaptureSwitchCache();
  }
  assert.ok(Object.keys(shipped.grade.gradesByAssignment[ASSIGNMENT_ID]).length > 0, 'the work was recorded');
  assert.ok(!shippedAnswers[2]?.refused, `the teacher's decision was accepted: ${JSON.stringify(shippedAnswers[2])}`);
  assert.deepEqual(shippedAnswers, beforeAnswers, 'every answer the callables gave is the same');
  assert.deepEqual(shipped, before, 'every document of the student is the same');
  assert.deepEqual(shipped.studentAnswerHistory, {}, 'no history is written');
});

test('stamping on, the switch off: nothing is written', async () => {
  const restore = standInOver({ stampNewWrites: true });
  try {
    store.resetCaptureSwitchCache();
    await FLAG.set({ assignmentAnswerHistory: false, pathAnswerHistory: false });
    await seed();
    await work();
    assert.equal((await HISTORY.where('studentId', '==', STUDENT).get()).size, 0);
  } finally {
    restore();
    store.resetCaptureSwitchCache();
    await FLAG.set({ assignmentAnswerHistory: true, pathAnswerHistory: true });
  }
});

test('stamping and the switch on: both attempts are kept, the wrong one first, with the district, and the teacher\'s decision beside them', async () => {
  const restore = standInOver({ stampNewWrites: true });
  try {
    store.resetCaptureSwitchCache();
    await seed();
    const answers = await work();
    assert.ok(!answers[2]?.refused);
    const found = await HISTORY.where('studentId', '==', STUDENT).get();
    assert.deepEqual(found.docs.map((entry) => entry.id), [`${STUDENT}__${ASSIGNMENT_ID}__q0__v0`]);
    const record = found.docs[0].data();
    assert.equal(typeof record.district, 'string', 'stamped at its first write');
    assert.equal(record.kind, 'assignment');
    assert.equal(record.questionId, QUESTION.questionId);
    assert.deepEqual(record.attempts.map((entry) => [entry.attemptNumber, entry.isCorrect, JSON.parse(entry.response).value, entry.source]), [
      [1, false, '7', 'submission'],
      [2, true, '9', 'submission'],
    ]);
    assert.equal(record.overrides.length, 1);
    assert.match(record.overrides[0].kind, /^response-grade:grantFullCredit$/);
    // The same delivery again (a device retrying) adds nothing.
    await fns.ingestStudentSubmissions.run(studentRequest(STUDENT, { submissions: [envelope(2, '9', 1)] }));
    assert.equal((await found.docs[0].ref.get()).data().attempts.length, 2);
  } finally {
    restore();
    store.resetCaptureSwitchCache();
  }
});

const rootRequest = (data) => ({
  auth: { uid: 'uid-root', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } },
  data,
  rawRequest: { headers: {} },
});

test('setStudentDataCaptureSwitch: only the root administrator; ON refused while stamping is off; OFF always allowed', async () => {
  const earlier = await db.collection('adminAuditLog').where('target', '==', 'assignmentAnswerHistory').get();
  await Promise.all(earlier.docs.map((entry) => entry.ref.delete()));
  await FLAG.set({ assignmentAnswerHistory: true, pathAnswerHistory: true });
  // Stamping off is named (it has shipped on since R1), for the part of this test that needs it off.
  const restoreOff = standInOver(STAMPING_OFF);
  try {
    assert.equal((await refusal(fns.setStudentDataCaptureSwitch.run(teacherRequest({ capture: 'assignmentAnswerHistory', on: false }, TEACHER_EMAIL))))?.code, 'permission-denied');
    const off = await fns.setStudentDataCaptureSwitch.run(rootRequest({ capture: 'assignmentAnswerHistory', on: false }));
    assert.deepEqual(off, { capture: 'assignmentAnswerHistory', on: false, changed: true, switches: { assignmentAnswerHistory: false, pathAnswerHistory: true } });
    const refused = await refusal(fns.setStudentDataCaptureSwitch.run(rootRequest({ capture: 'assignmentAnswerHistory', on: true })));
    assert.equal(refused?.code, 'failed-precondition');
    assert.match(refused.message, /stamping is off/i);
    assert.equal((await FLAG.get()).data().assignmentAnswerHistory, false, 'nothing was changed');
    assert.equal((await refusal(fns.setStudentDataCaptureSwitch.run(rootRequest({ capture: 'everything', on: false }))))?.code, 'invalid-argument');
  } finally {
    restoreOff();
  }
  const restore = standInOver({ stampNewWrites: true });
  try {
    const on = await fns.setStudentDataCaptureSwitch.run(rootRequest({ capture: 'assignmentAnswerHistory', on: true }));
    assert.equal(on.changed, true);
    assert.equal((await FLAG.get()).data().assignmentAnswerHistory, true);
  } finally {
    restore();
  }
  const audit = await db.collection('adminAuditLog').where('target', '==', 'assignmentAnswerHistory').get();
  assert.deepEqual(audit.docs.map((entry) => entry.data().action).sort(), [
    'student_data_capture_switch_changed', 'student_data_capture_switch_changed', 'student_data_capture_switch_refused',
  ]);
});
