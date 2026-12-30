// EXTRA TIME A TEACHER GIVES ONE STUDENT, AGAINST REAL FIRESTORE.
//
// HOW TO RUN:
//   firebase emulators:exec --only firestore --project mathmaster-teacher-extension \
//     --config tests/browser/emulator/firebase.json \
//     "node --import ./tests/integration/support/emulatorTransactions.mjs --test tests/integration/teacherExtension.test.mjs"
// (`npm run test:challenge-finish` globs tests/integration/*.test.mjs and runs
// this file too.)
//
// The teacher of record picks a date; the REAL `setStudentAssignmentControls`
// callable (`{ kind: 'teacherExtension', lateDueAtMs }`) moves that student's
// own final cutoff, and the REAL ingestion then accepts their work on a
// closed assignment for credit — even when the student already opened the
// worked solutions, which only refuses a Late Pass. A classmate stays closed.
// The date is refused when it is in the past, too far away, or not later
// than the student's current cutoff, and nobody else may give it.
//
// Every id here starts with `tex-`: integration files share one emulator and
// run in parallel.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { db, fns, refusal, studentRequest, teacherRequest } from './canonicalPersistenceHarness.mjs';
import {
  ASSIGNMENT_OVERRIDE_EVENTS_COLLECTION,
  STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION,
  studentAssignmentOverrideId,
} from '../../functions/shared/studentAssignmentOverrides.mjs';
import { MAX_TEACHER_EXTENSION_DAYS } from '../../functions/shared/teacherExtension.mjs';
import { assignmentFinalCloseAt } from '../../functions/shared/sectionDeadline.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { standInClaimNotRequired } from '../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const P = 'tex-';
const TEACHER_A = 'tex.teacher.a@example.com';
const TEACHER_B = 'tex.teacher.b@example.com';
const CLASS_A = `${P}class-a`;
const CLASS_B = `${P}class-b`;
const LOCKED = `${P}locked`; // opened the solutions; a Late Pass is refused
const CLASSMATE = `${P}classmate`;
const OTHER = `${P}other`; // another teacher's class
const CLOSED = `${P}closed`;
const DAY = 86_400_000;
const NOW = Date.now();

const question = (index, accepted) => ({
  questionId: `${CLOSED}-q${index}`,
  id: `${CLOSED}-q${index}`,
  type: 'literal',
  activityRole: 'classwork',
  prompt: `Question ${index}`,
  solveFor: 'y',
  acceptedAnswers: [accepted],
});

const closedAssignment = () => ({
  title: 'Closed make-up',
  assignedClassIds: [CLASS_A],
  schemaVersion: 5,
  releaseAt: new Date(NOW - 5 * DAY).toISOString(),
  dueAt: new Date(NOW - 3 * DAY).toISOString(),
  lateDueAt: new Date(NOW - 2 * DAY).toISOString(),
  sections: [
    { id: `${CLOSED}-cw`, role: 'classwork', title: 'Classwork', questions: [question(0, '2x+1'), question(1, 'x+5')] },
  ],
  sectionAccess: { classwork: { defaultState: 'open', overridesByClassId: {} } },
});

const envelope = ({ actionId, questionIndex, value }) => ({
  schemaVersion: 1,
  actionId,
  kind: 'ordinarySubmission',
  assignmentId: CLOSED,
  questionIndex,
  questionId: `${CLOSED}-q${questionIndex}`,
  variantIndex: 0,
  activityRole: 'classwork',
  capturedAt: Date.now(),
  previousTotalAttempts: 0,
  record: { totalAttempts: 1, attemptCount: 1, status: 'attempted' },
  response: { kind: 'scalar', type: 'literal', value, fields: [] },
  capturedSectionAccess: null,
  hasClassworkGrade: true,
  hasDolGrade: false,
});

const give = (studentIds, lateDueAtMs, { teacher = TEACHER_A, classId = CLASS_A } = {}) => fns.setStudentAssignmentControls.run(teacherRequest({
  assignmentId: CLOSED, classId, studentIds, change: { kind: 'teacherExtension', lateDueAtMs },
}, teacher));
const ingest = async (studentId, submissions) => (await fns.ingestStudentSubmissions.run(studentRequest(studentId, { submissions }))).receipts;
const readOverride = async (studentId) => (await db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION)
  .doc(studentAssignmentOverrideId(studentId, CLOSED)).get()).data() || null;
const readRecord = async (studentId, index) => ((await db.collection('grades').doc(studentId).get()).data()?.gradesByAssignment?.[CLOSED]?.[String(index)]) || {};
const events = async (studentId) => (await db.collection('grades').doc(studentId)
  .collection(ASSIGNMENT_OVERRIDE_EVENTS_COLLECTION).get()).docs.map((doc) => doc.data());

const teardown = async () => {
  for (const name of ['assignments', 'classes', STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION, 'studentSubmissionReceipts', 'studentResponseCheckpoints']) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await db.collection(name).get();
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(snapshot.docs
      .filter((doc) => doc.id.startsWith(P) || doc.id.includes(`:${P}`) || String(doc.data()?.studentId || '').startsWith(P) || String(doc.data()?.assignmentId || '').startsWith(P))
      .map((doc) => doc.ref.delete()));
  }
  for (const id of [LOCKED, CLASSMATE, OTHER]) {
    // eslint-disable-next-line no-await-in-loop
    await db.recursiveDelete(db.collection('grades').doc(id)).catch(() => {});
  }
};

before(async () => {
  await teardown();
  // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
  await db.collection('classes').doc(CLASS_A).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: 'TEX Period 1', period: 'Period 1', teacherOfRecord: TEACHER_A, status: 'active', course: 'algebra1' });
  await db.collection('classes').doc(CLASS_B).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: 'TEX Period 2', period: 'Period 2', teacherOfRecord: TEACHER_B, status: 'active', course: 'algebra1' });
  for (const [id, classId, teacher] of [[LOCKED, CLASS_A, TEACHER_A], [CLASSMATE, CLASS_A, TEACHER_A], [OTHER, CLASS_B, TEACHER_B]]) {
    // eslint-disable-next-line no-await-in-loop
    await db.collection('grades').doc(id).set({
      displayName: id, classId, classPeriod: classId === CLASS_A ? 'Period 1' : 'Period 2',
      assignedTeacherEmail: teacher, status: 'active', gradesByAssignment: {},
      assignmentActivity: { [CLOSED]: { totalTimeSeconds: 1800 } },
    });
  }
  // The student opened the worked solutions after the close: the record that
  // refuses a Late Pass on this assignment (latePassStore.mjs).
  await db.collection('grades').doc(LOCKED).collection('reviewMyWorkOpens').doc(CLOSED)
    .set({ assignmentId: CLOSED, firstOpenedAt: new Date(NOW - DAY).toISOString() });
  await db.collection('assignments').doc(CLOSED).set(closedAssignment());
});

after(async () => {
  await teardown();
});

test('1. before: the closed assignment refuses the work', async () => {
  const [refused] = await ingest(LOCKED, [envelope({ actionId: `${P}before-q0`, questionIndex: 0, value: '2x+1' })]);
  assert.equal(refused.disposition, 'permanently-invalid', JSON.stringify(refused));
  assert.match(String(refused.reason), /closed/);
});

test('2. the date is refused when it has passed, is too far away, or is not later than the current cutoff', async () => {
  for (const [label, ms, pattern] of [
    ['passed', NOW - 60_000, /already passed/],
    ['too far', NOW + (MAX_TEACHER_EXTENSION_DAYS + 1) * DAY, new RegExp(`${MAX_TEACHER_EXTENSION_DAYS} days`)],
    ['missing', undefined, /Choose the new deadline/],
  ]) {
    // eslint-disable-next-line no-await-in-loop
    const refused = await refusal(give([LOCKED], ms));
    assert.equal(refused?.code, 'invalid-argument', label);
    assert.match(refused.message, pattern, label);
  }
  assert.equal(await readOverride(LOCKED), null, 'nothing was written');
});

test('3. only the class\'s teacher of record may give it, and only to their own students', async () => {
  const lateDueAtMs = NOW + 2 * DAY;
  assert.equal((await refusal(give([LOCKED], lateDueAtMs, { teacher: TEACHER_B })))?.code, 'permission-denied');
  assert.equal((await refusal(fns.setStudentAssignmentControls.run(studentRequest(LOCKED, {
    assignmentId: CLOSED, classId: CLASS_A, studentIds: [LOCKED], change: { kind: 'teacherExtension', lateDueAtMs },
  }))))?.code, 'permission-denied');
  // All or nothing: a student of another class in the same request.
  assert.ok(await refusal(give([LOCKED, OTHER], lateDueAtMs)));
  assert.equal(await readOverride(LOCKED), null);
});

test('4. the teacher gives extra time: the student\'s own cutoff moves, the attendance stub is untouched, the history names the teacher', async () => {
  const lateDueAtMs = NOW + 2 * DAY;
  const result = await give([LOCKED], lateDueAtMs);
  assert.equal(result.kind, 'teacherExtension');
  assert.deepEqual(result.students.map((row) => [row.studentId, row.lateDueAt]), [[LOCKED, new Date(lateDueAtMs).toISOString()]]);

  const record = await readOverride(LOCKED);
  assert.equal(record.lateDueAt, new Date(lateDueAtMs).toISOString());
  assert.equal(record.extension ?? null, null, 'not an attendance extension: attendance never offers to shorten it');
  assert.equal(record.reopened ?? false, false);
  const assignment = (await db.collection('assignments').doc(CLOSED).get()).data();
  assert.equal(assignmentFinalCloseAt({ id: CLOSED, ...assignment }, null, LOCKED, null, { privateOverride: record }), lateDueAtMs);
  assert.equal(assignmentFinalCloseAt({ id: CLOSED, ...assignment }, null, CLASSMATE, null, { privateOverride: null }), Date.parse(closedAssignment().lateDueAt));

  const history = await events(LOCKED);
  assert.equal(history.length, 1);
  assert.equal(history[0].kind, 'teacherExtension');
  assert.equal(history[0].actorEmail, TEACHER_A);
  assert.equal(history[0].reason, 'teacher-extension');
});

test('5. the work now counts for that student, though they opened the solutions; the classmate stays closed', async () => {
  const [accepted] = await ingest(LOCKED, [envelope({ actionId: `${P}after-q0`, questionIndex: 0, value: '2x+1' })]);
  assert.equal(accepted.disposition, 'accepted', JSON.stringify(accepted));
  assert.equal((await readRecord(LOCKED, 0)).status, 'correct');
  const [classmate] = await ingest(CLASSMATE, [envelope({ actionId: `${P}classmate-q0`, questionIndex: 0, value: '2x+1' })]);
  assert.equal(classmate.disposition, 'permanently-invalid');
  assert.equal((await readRecord(CLASSMATE, 0)).status, undefined, 'no credit was recorded');
});

test('6. never shorter: a date on or before the current cutoff is refused; a later one moves it again', async () => {
  const current = Date.parse((await readOverride(LOCKED)).lateDueAt);
  for (const ms of [current, current - DAY / 2]) {
    // eslint-disable-next-line no-await-in-loop
    const refused = await refusal(give([LOCKED], ms));
    assert.equal(refused?.code, 'failed-precondition');
    assert.match(refused.message, /later than the current deadline/);
  }
  assert.equal(Date.parse((await readOverride(LOCKED)).lateDueAt), current, 'unchanged');
  const later = current + DAY;
  await give([LOCKED], later);
  const record = await readOverride(LOCKED);
  assert.equal(Date.parse(record.lateDueAt), later);
  assert.equal(record.revision, 2);
  assert.equal((await events(LOCKED)).length, 2);
});
