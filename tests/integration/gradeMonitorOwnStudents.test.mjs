/*
 * THE GRADE PASSBACK MONITOR SHOWS A TEACHER THEIR OWN STUDENTS.
 *
 * A Classroom post is one teacher's column, but a push writes a row on it for
 * every student of the assignment, and an assignment can also be assigned to
 * another teacher's class: that student's row says "not linked to this
 * Classroom course" and carries their grade. The monitor filtered by post, so
 * it listed them (docs/handoffs/lanes/review-teacher-boundaries.md, finding 2).
 * Real callable. Synthetic identities only.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';

import { db, fns, repo, teacherRequest, OTHER_TEACHER_EMAIL, TEACHER_EMAIL } from './testCycleCertificationHarness.mjs';

const { ROOT_ADMIN_EMAIL } = createRequire(import.meta.url)(path.join(repo, 'functions/shared/rolePolicyIdentity.cjs'));
const LESSON = 'monitor-shared-lesson';
const CLASS = { a: 'monitor-class-a', b: 'monitor-class-b' };
const STUDENT = { a: 'MONITOR_STUDENT_A', b: 'MONITOR_STUDENT_B', gone: 'MONITOR_STUDENT_GONE' };
const EMAIL = { a: TEACHER_EMAIL, b: OTHER_TEACHER_EMAIL, root: ROOT_ADMIN_EMAIL };
const written = [];
const put = (path_, data) => { written.push(path_); return db.doc(path_).set(data); };
const listed = async (email) => (await fns.listClassroomGradeSyncs.run(teacherRequest({}, email)));
const students = async (email) => (await listed(email)).syncs.filter((row) => row.assignmentId === LESSON).map((row) => row.studentId).sort();

before(async () => {
  await put(`assignments/${LESSON}`, { title: 'Shared', assignedClassIds: [CLASS.a, CLASS.b] });
  for (const who of ['a', 'b']) {
    await put(`classes/${CLASS[who]}`, { name: who, period: 'Period 1', teacherOfRecord: EMAIL[who], status: 'active' });
    await put(`grades/${STUDENT[who]}`, { classId: CLASS[who], status: 'active' });
  }
  for (const who of ['a', 'b', 'root']) {
    await put(`classroomLinks/monitor-post-${who}`, {
      publicationId: `monitor-post-${who}`, teacherUid: `uid-${EMAIL[who]}`, assignmentId: LESSON, courseId: `course-${who}`, courseworkId: `cw-${who}`, status: 'published', schemaVersion: 3,
    });
    for (const [index, studentId] of Object.values(STUDENT).entries()) {
      await put(`classroomGradeSyncs/monitor-${who}-${studentId}`, {
        publicationId: `monitor-post-${who}`, studentId, assignmentId: LESSON, status: 'skipped-unlinked', grade: 41, updatedAt: new Date(Date.now() - index * 1000),
      });
    }
  }
});
after(() => Promise.all(written.map((path_) => db.doc(path_).delete())));

test('on a shared lesson each teacher sees the rows of the students they teach, and no other', async () => {
  assert.deepEqual(await students(EMAIL.a), [STUDENT.a]);
  assert.deepEqual(await students(EMAIL.b), [STUDENT.b]);
});

test('the root administrator still sees every row of their own posts', async () => {
  assert.deepEqual(await students(EMAIL.root), Object.values(STUDENT).sort());
});

test('a lesson pointed at another class shows its students to nobody who does not teach them', async () => {
  await db.doc(`assignments/${LESSON}`).update({ assignedClassIds: [CLASS.b] });
  assert.deepEqual(await students(EMAIL.b), [STUDENT.b]);
});

test('a student who moves to the other teacher moves with their row, and the count of waiting pushes is of one\'s own', async () => {
  await put('classroomPushQueue/monitor-waiting', { assignmentId: LESSON, studentId: STUDENT.a, status: 'waiting', state: 'waiting', enqueuedAt: new Date(), requestedAt: new Date() });
  const waiting = async (who) => (await listed(EMAIL[who])).pushQueue.waiting;
  assert.deepEqual([await waiting('a'), await waiting('b')], [1, 0]);
  await db.doc(`grades/${STUDENT.a}`).update({ classId: CLASS.b });
  assert.deepEqual(await students(EMAIL.a), []);
  assert.deepEqual(await students(EMAIL.b), [STUDENT.a, STUDENT.b]);
  assert.deepEqual([await waiting('a'), await waiting('b')], [0, 1]);
});

test('a crowd of newer rows of another teacher\'s students do not push one\'s own off the newest 500', async () => {
  await db.doc(`grades/${STUDENT.a}`).update({ classId: CLASS.a });
  const batch = db.batch();
  for (let n = 0; n < 499; n += 1) {
    const ref = db.doc(`classroomGradeSyncs/monitor-crowd-${n}`);
    written.push(ref.path);
    batch.set(ref, { publicationId: 'monitor-post-a', studentId: `CROWD_${n}`, assignmentId: LESSON, status: 'skipped-unlinked', updatedAt: new Date(Date.now() + 60_000) });
  }
  const older = db.doc('classroomGradeSyncs/monitor-older');
  written.push(older.path);
  batch.set(older, { publicationId: 'monitor-post-a', studentId: STUDENT.a, assignmentId: LESSON, status: 'synced', updatedAt: new Date(0) });
  // A student of theirs whose row is read after all of the crowd's: the roster rows are read 300 at a time.
  await put('grades/MONITOR_STUDENT_LATE', { classId: CLASS.a, status: 'active' });
  const last = db.doc('classroomGradeSyncs/monitor-zz-last');
  written.push(last.path);
  batch.set(last, { publicationId: 'monitor-post-a', studentId: 'MONITOR_STUDENT_LATE', assignmentId: LESSON, status: 'synced', updatedAt: new Date(0) });
  await batch.commit();
  assert.deepEqual(await students(EMAIL.a), [STUDENT.a, STUDENT.a, 'MONITOR_STUDENT_LATE']);
});
