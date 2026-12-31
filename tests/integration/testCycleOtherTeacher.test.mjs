/*
 * A TEST CYCLE AND A TEACHER WHO TEACHES NONE OF ITS CLASSES.
 *
 * Who manages a Test is read from the assignment's own `assignedClassIds`,
 * which a teacher's browser may write, and then from the Test's records, which
 * only the server writes (functions/lib/testCycleOwner.js;
 * docs/handoffs/lanes/review-teacher-boundaries.md, finding 1). The class list
 * is changed here directly, as if no rule had stopped it. Real callables.
 * Synthetic identities only.
 */
import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';

import { certAssignment, certAssessmentPolicy } from '../fixtures/testCycleCertificationFixture.mjs';
import {
  db, fns, readGradeDoc, refusal, repo, teacherRequest, OTHER_TEACHER_EMAIL, TEACHER_EMAIL,
} from './testCycleCertificationHarness.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const { Timestamp } = createRequire(path.join(repo, 'functions/package.json'))('firebase-admin/firestore');
const CLASS_A = 'otherteacher-class-a';
const CLASS_A2 = 'otherteacher-class-a2';
const CLASS_B = 'otherteacher-class-b';
const CLASSES = { [CLASS_A]: TEACHER_EMAIL, [CLASS_A2]: TEACHER_EMAIL, [CLASS_B]: OTHER_TEACHER_EMAIL };
const STUDENT = 'OTHERTEACHER_STUDENT';
const STUDENT_B = 'OTHERTEACHER_STUDENT_B';
const STUDENT_A2 = 'OTHERTEACHER_STUDENT_A2';
const TEST = 'otherteacher-test';
const recordOf = (studentId) => `testCycleRecords/${TEST}__${studentId}`;
const asA = (data) => teacherRequest({ assignmentId: TEST, ...data });
const asB = (data) => teacherRequest({ assignmentId: TEST, ...data }, OTHER_TEACHER_EMAIL);
const assignTo = (...assignedClassIds) => db.doc(`assignments/${TEST}`).update({ assignedClassIds });
const refused = async (call) => {
  const error = await refusal(call);
  assert.equal(error?.code, 'permission-denied', error?.message || 'it was allowed');
  return error;
};
const student = (id, classId) => db.doc(`grades/${id}`).set({
  firstName: 'Made', lastName: `Up ${id}`, classId, classPeriod: 'Period 1', assignedTeacherEmail: CLASSES[classId], status: 'active', gradesByAssignment: {},
});
const record = (studentId, classId) => db.doc(recordOf(studentId)).set({ assignmentId: TEST, studentId, ...(classId ? { classId } : {}) });

beforeEach(async () => {
  for (const [id, teacherOfRecord] of Object.entries(CLASSES)) {
    // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
    await db.doc(`classes/${id}`).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: id, period: 'Period 1', course: 'algebra1', teacherOfRecord, status: 'active' });
  }
  await student(STUDENT, CLASS_A);
  await student(STUDENT_B, CLASS_B);
  await db.doc(`assignments/${TEST}`).set({ ...certAssignment(), id: TEST, assessmentPolicy: certAssessmentPolicy(), assignedClassIds: [CLASS_A] });
  await record(STUDENT, CLASS_A);
});
afterEach(() => Promise.all([
  ...Object.keys(CLASSES).map((id) => `classes/${id}`), `grades/${STUDENT}`, `grades/${STUDENT_B}`,
  `assignments/${TEST}`, recordOf(STUDENT), recordOf(STUDENT_B), recordOf(STUDENT_A2), `grades/${STUDENT_A2}`, 'adminAuditLog/before', 'adminAuditLog/handed',
].map((path) => db.doc(path).delete())));

test('a teacher of none of the Test\'s classes is refused its records and grades', async () => {
  await refused(fns.listTeacherTestCycleRecords.run(asB()));
  await refused(fns.adjustTestCycleGrade.run(asB({ studentId: STUDENT, source: 'manual', grade: 12, note: 'made up' })));
});

test('and is still refused when its class list names a class of theirs', async () => {
  await assignTo(CLASS_B);
  const error = await refused(fns.listTeacherTestCycleRecords.run(asB()));
  assert.match(error.message, /students in a class you do not teach/);
  for (const [name, data] of Object.entries({
    adjustTestCycleGrade: { studentId: STUDENT, source: 'manual', grade: 12, note: 'made up' },
    getTeacherTestCyclePlans: { studentId: STUDENT },
    teacherTestCycleAction: { studentId: STUDENT, action: 'waiveReview' },
    releaseTestCycleResults: { stage: 'test' },
    releaseTestCycleAnswers: { stage: 'test' },
    updateTestCyclePolicy: { policy: { passingScore: 1 } },
    updateTestCycleAudience: { addStudentIds: [STUDENT_B] },
    updateTestCycleAvailability: { action: 'openTestNow', classId: CLASS_B },
    previewTestCycleSecureItems: {},
    manageAssignmentLifecycle: { action: 'archive' },
  })) {
    assert.match((await refused(fns[name].run(asB(data)))).message, /students in a class you do not teach/, name);
  }
  assert.equal((await readGradeDoc(STUDENT)).testCycleGrades?.[TEST], undefined);
  assert.equal((await db.doc(`assignments/${TEST}`).get()).data().archived, undefined);
});

test('nor does their own student sitting it make it theirs', async () => {
  await assignTo(CLASS_B);
  await record(STUDENT_B, CLASS_B);
  await refused(fns.listTeacherTestCycleRecords.run(asB()));
});

test('nor a record that names no class: the student\'s own class says whose it is', async () => {
  await record(STUDENT, null);
  await assignTo(CLASS_B);
  await refused(fns.listTeacherTestCycleRecords.run(asB()));
  await assignTo(CLASS_A);
  assert.equal((await fns.listTeacherTestCycleRecords.run(asA())).success, true);
});

test('its own teacher keeps it: given back, moved between their classes, or with a student since moved away', async () => {
  await assignTo(CLASS_B);
  await record(STUDENT_B, CLASS_B);
  await assignTo(CLASS_A);
  assert.equal((await fns.listTeacherTestCycleRecords.run(asA())).success, true, 'given back');
  await assignTo(CLASS_A2);
  assert.equal((await fns.listTeacherTestCycleRecords.run(asA())).success, true, 'another class of theirs');
  await student(STUDENT, CLASS_B);
  await assignTo(CLASS_A);
  assert.equal((await fns.listTeacherTestCycleRecords.run(asA())).success, true, 'the student moved');
});

test('a class handed to another teacher takes its Test along; a deleted class says nothing', async () => {
  await db.doc(`classes/${CLASS_A}`).update({ teacherOfRecord: OTHER_TEACHER_EMAIL });
  assert.equal((await fns.listTeacherTestCycleRecords.run(asB())).success, true);
  await refused(fns.listTeacherTestCycleRecords.run(asA()));
  await db.doc(`classes/${CLASS_A}`).delete();
  await assignTo(CLASS_A2);
  assert.equal((await fns.listTeacherTestCycleRecords.run(asA())).success, true);
});

// One of teacher A's two classes, handed to teacher B: what saveClass (accountsFunctions.js) leaves.
const HOUR = 60 * 60 * 1000;
const teacherLogged = (id, teacherOfRecord, atMs) => db.doc(`adminAuditLog/${id}`).set({
  action: 'class_updated', target: CLASS_A, details: { teacherOfRecord }, createdAt: Timestamp.fromMillis(atMs),
});
const handOver = async ({ at = Date.now() + HOUR } = {}) => {
  await teacherLogged('before', TEACHER_EMAIL, Date.now() - 24 * HOUR);
  await teacherLogged('handed', OTHER_TEACHER_EMAIL, at);
  await db.doc(`classes/${CLASS_A}`).update({ teacherOfRecord: OTHER_TEACHER_EMAIL });
};

test('a Test given to two of a teacher\'s classes stays theirs when one class is handed over and taken off', async () => {
  await student(STUDENT_A2, CLASS_A2);
  await record(STUDENT_A2, CLASS_A2);
  await handOver();
  await assignTo(CLASS_A2);
  assert.equal((await fns.listTeacherTestCycleRecords.run(asA())).success, true);
});

test('but not a Test whose first work was done under the new teacher, nor one their remaining class never took', async () => {
  await handOver();
  await assignTo(CLASS_A2);
  await refused(fns.listTeacherTestCycleRecords.run(asA()));
  await record(STUDENT_A2, CLASS_A2);
  await handOver({ at: Date.now() - HOUR });
  await refused(fns.listTeacherTestCycleRecords.run(asA()));
});

test('a record the teacher made before the student began does not cost them the Test when that student moves', async () => {
  await record(STUDENT, null);
  await student(STUDENT_A2, CLASS_A);
  await record(STUDENT_A2, CLASS_A);
  await student(STUDENT, CLASS_B);
  assert.equal((await fns.listTeacherTestCycleRecords.run(asA())).success, true);
  await assignTo(CLASS_B);
  await refused(fns.listTeacherTestCycleRecords.run(asB()));
});

test('and saving such an old record after the move does not name the student\'s new class on it', async () => {
  await record(STUDENT, null);
  await student(STUDENT_A2, CLASS_A);
  await record(STUDENT_A2, CLASS_A);
  await student(STUDENT, CLASS_B);
  await fns.teacherTestCycleAction.run(asB({ studentId: STUDENT, action: 'waiveReview' }));
  const saved = (await db.doc(recordOf(STUDENT)).get()).data();
  assert.ok(saved.stage, 'the action did save the record');
  assert.equal(saved.openedInClassId, undefined);
  assert.equal((await fns.listTeacherTestCycleRecords.run(asA())).success, true, 'still their Test');
  await assignTo(CLASS_B);
  await refused(fns.listTeacherTestCycleRecords.run(asB()));
});

test('a record that already names its class keeps that one through a save after the move', async () => {
  await student(STUDENT, CLASS_B);
  await fns.teacherTestCycleAction.run(asB({ studentId: STUDENT, action: 'waiveReview' }));
  assert.equal((await db.doc(recordOf(STUDENT)).get()).data().openedInClassId, CLASS_A);
});

test('and from now on such a record says which class the student was in, for good', async () => {
  await db.doc(recordOf(STUDENT)).delete();
  await fns.teacherTestCycleAction.run(asA({ studentId: STUDENT, action: 'waiveReview' }));
  assert.equal((await db.doc(recordOf(STUDENT)).get()).data().openedInClassId, CLASS_A);
  await student(STUDENT, CLASS_B);
  await fns.teacherTestCycleAction.run(teacherRequest({ assignmentId: TEST, studentId: STUDENT, action: 'waiveReview' }, ROOT_ADMIN_EMAIL)).catch(() => {});
  assert.equal((await db.doc(recordOf(STUDENT)).get()).data().openedInClassId, CLASS_A);
  assert.equal((await fns.listTeacherTestCycleRecords.run(asA())).success, true);
  await assignTo(CLASS_B);
  await refused(fns.listTeacherTestCycleRecords.run(asB()));
});

test('a Test whose classes were all taken off is archived by its own teacher, not by another', async () => {
  await assignTo();
  await refused(fns.manageAssignmentLifecycle.run(asB({ action: 'archive' })));
  assert.equal((await db.doc(`assignments/${TEST}`).get()).data().archived, undefined);
  await fns.manageAssignmentLifecycle.run(asA({ action: 'archive' }));
  assert.equal((await db.doc(`assignments/${TEST}`).get()).data().archived, true);
});

test('with no record yet the class list decides, and the root administrator is never asked', async () => {
  await db.doc(recordOf(STUDENT)).delete();
  await assignTo(CLASS_B);
  assert.equal((await fns.listTeacherTestCycleRecords.run(asB())).success, true);
  await record(STUDENT, CLASS_A);
  assert.equal((await fns.listTeacherTestCycleRecords.run(teacherRequest({ assignmentId: TEST }, ROOT_ADMIN_EMAIL))).success, true);
});
