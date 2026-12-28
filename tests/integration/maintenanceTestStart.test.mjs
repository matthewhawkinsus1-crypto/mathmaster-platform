/*
 * A TEST'S CLOCK DOES NOT START MINUTES BEFORE MATHMASTER CLOSES
 * (docs/plans/2026-12-28-maintenance-mode.md; functions/lib/maintenance.js).
 *
 * HOW TO RUN:  npm run test:challenge-finish   (Firestore emulator; every tests/integration file)
 *
 * The real Cloud Functions against a real Firestore, with the flag's record
 * stood in: in the last 15 minutes a Test not begun is refused and stays not
 * begun; one already begun goes on; closed, neither is answered; open again,
 * the first one starts. Nor does a paused Test's clock start again then, by the
 * proctor's unlock or by opening its assignment, nor a Test get time that runs
 * into the closing.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { db, fns, refusal, studentRequest, teacherRequest, TEACHER_EMAIL } from './testCycleCertificationHarness.mjs';

const require = createRequire(import.meta.url);
const { standInMaintenanceForTest } = require('../../functions/lib/maintenance.js');

const CLASS_ID = 'maintenance-class';
const STUDENTS = ['MAINTENANCE_STUDENT_1', 'MAINTENANCE_STUDENT_2'];
const MINUTE = 60_000;
const at = (ms) => ({ toMillis: () => ms });
const sessions = [];
let restore = null;

/** The hold on, with a closing `minutes` from now. */
const closingIn = (minutes) => {
  restore?.();
  const closes = Date.now() + minutes * MINUTE;
  const flag = { closed: true, kind: 'release', setAt: at(closes - 120 * MINUTE), noticeFrom: at(closes - 60 * MINUTE), closesAt: at(closes), reopensAt: at(closes + 60 * MINUTE), confirmedAt: at(closes - 5 * MINUTE) };
  restore = standInMaintenanceForTest({ read: async (where) => (where === 'platformFlags/maintenance' ? flag : null) });
};
const statusOf = async (id) => (await db.collection('examSessions').doc(id).get()).data().status;
const start = (index) => fns.startSecureExamSession.run(studentRequest(STUDENTS[index], { examSessionId: sessions[index] }));

before(async () => {
  const district = { [DISTRICT_FIELD]: resolveDistrictProfile().id };
  await db.collection('classes').doc(CLASS_ID).set({ ...district, name: 'Maintenance', course: 'algebra1', courseLevel: 'standard', period: 'Period 5', teacherOfRecord: TEACHER_EMAIL, status: 'active' });
  for (const student of STUDENTS) {
    // eslint-disable-next-line no-await-in-loop
    await db.collection('grades').doc(student).set({ ...district, displayName: student, classId: CLASS_ID, classPeriod: 'Period 5', assignedTeacherEmail: TEACHER_EMAIL, status: 'active', gradesByAssignment: {} });
    // eslint-disable-next-line no-await-in-loop
    sessions.push((await fns.createSecureExamSession.run(teacherRequest({ studentId: student, examType: 'act', questionCount: 2 }))).session.examSessionId);
  }
});
after(async () => {
  restore?.();
  await Promise.allSettled([...sessions.map((id) => db.recursiveDelete(db.collection('examSessions').doc(id))), ...STUDENTS.map((id) => db.recursiveDelete(db.collection('grades').doc(id))), db.collection('classes').doc(CLASS_ID).delete()]);
});

test('in the last minutes a Test not begun does not begin, and one already begun goes on', async () => {
  assert.equal((await start(1)).session.status, 'in_progress');

  closingIn(10);
  const refused = await refusal(start(0));
  assert.equal(refused?.code, 'unavailable');
  assert.match(refused.message, /so a Test cannot start now/);
  assert.equal(await statusOf(sessions[0]), 'not_started');
  assert.equal((await start(1)).session.status, 'in_progress');

  closingIn(-1);
  assert.equal((await refusal(start(0)))?.code, 'unavailable');
  assert.equal((await refusal(start(1)))?.code, 'unavailable');

  closingIn(30);
  assert.equal((await start(0)).session.status, 'in_progress', 'earlier than the last 15 minutes nothing changes');
});

const proctor = (id, action, more = {}) => fns.proctorExamAction.run(teacherRequest({ examSessionId: id, action, ...more }));
const sessionOf = async (id) => (await db.collection('examSessions').doc(id).get()).data();

test('in the last minutes a paused Test is not resumed, and no time is added that runs into the closing', async () => {
  closingIn(60);
  const id = sessions[1];
  await db.collection('examSessions').doc(id).update({ timeLimitSeconds: 300, startedAt: Date.now() });
  await proctor(id, 'lock');
  closingIn(12);
  const refused = await refusal(proctor(id, 'unlock'));
  assert.equal(refused?.code, 'unavailable');
  assert.match(refused.message, /so a paused Test cannot start now/);
  assert.deepEqual([(await sessionOf(id)).status, (await sessionOf(id)).teacherPause.holds], ['locked_proctor', ['proctor']]);
  // Its clock is stopped: time for later may be given now.
  assert.equal((await proctor(id, 'extendTime', { minutes: 1 })).success, true);

  closingIn(60);
  await proctor(id, 'unlock');
  closingIn(14);
  assert.equal((await proctor(id, 'extendTime', { minutes: 1 })).success, true, 'it still ends before the closing');
  const late = await refusal(proctor(id, 'extendTime', { minutes: 6 }));
  assert.equal(late?.code, 'unavailable');
  // It would end a minute before the closing, but a Test may be handed in for two minutes after its time.
  assert.match(late.message, /so the added time cannot start now/);
  assert.equal((await sessionOf(id)).addedTimeSeconds, 120);
  // Pausing, and unlocking one the student's own screen locked (its clock never stopped), go on.
  await db.collection('examSessions').doc(id).update({ status: 'locked_integrity' });
  assert.equal((await proctor(id, 'unlock')).session.status, 'in_progress');
  assert.equal((await proctor(id, 'lock')).session.status, 'locked_proctor');
  // Any time may be added while its clock is stopped; and one pause of two may be lifted, for the other still stops it.
  assert.equal((await proctor(id, 'extendTime', { minutes: 60 })).success, true);
  await db.collection('examSessions').doc(id).update({ 'teacherPause.holds': ['proctor', 'assignment'] });
  assert.equal((await proctor(id, 'unlock')).success, true);
  assert.deepEqual((await sessionOf(id)).teacherPause.holds, ['assignment']);
});

test('in the last minutes an assignment whose paused Test would go on is not opened again; any other is', async () => {
  const [held, plain] = ['maintenance-test-assignment', 'maintenance-plain-assignment'].map((id) => db.collection('assignments').doc(id));
  const district = { [DISTRICT_FIELD]: resolveDistrictProfile().id };
  const manage = (ref, action) => fns.manageAssignmentLifecycle.run(teacherRequest({ assignmentId: ref.id, action }));
  try {
    closingIn(60);
    for (const ref of [held, plain]) {
      // eslint-disable-next-line no-await-in-loop
      await ref.set({ ...district, title: ref.id, assignedClassIds: [CLASS_ID], teacherOfRecord: TEACHER_EMAIL, createdBy: TEACHER_EMAIL });
    }
    const id = sessions[0];
    await db.collection('examSessions').doc(id).update({ courseTest: { assignmentId: held.id } });
    for (const [close, open, field] of [['archive', 'unarchive', 'archived'], ['unpublish', 'publish', 'unpublished']]) {
      closingIn(60);
      // eslint-disable-next-line no-await-in-loop
      await Promise.all([manage(held, close), manage(plain, close)]);
      // eslint-disable-next-line no-await-in-loop
      assert.deepEqual((await sessionOf(id)).teacherPause.holds, ['assignment']);
      closingIn(10);
      // eslint-disable-next-line no-await-in-loop
      const refused = await refusal(manage(held, open));
      assert.equal(refused?.code, 'unavailable', open);
      assert.match(refused.message, /so a paused Test cannot start now/);
      // eslint-disable-next-line no-await-in-loop
      assert.deepEqual([(await held.get()).data()[field], (await sessionOf(id)).teacherPause.holds], [true, ['assignment']], 'nothing written');
      // eslint-disable-next-line no-await-in-loop
      assert.equal((await manage(plain, open)).success, true, 'one with no Test under way opens as on any day');
      closingIn(60);
      // eslint-disable-next-line no-await-in-loop
      assert.equal((await manage(held, open)).success, true);
      // eslint-disable-next-line no-await-in-loop
      assert.deepEqual((await sessionOf(id)).teacherPause.holds, []);
    }
    // Archived and unpublished: taking away one of the two starts nothing.
    await manage(held, 'archive');
    await manage(held, 'unpublish');
    closingIn(10);
    assert.equal((await manage(held, 'unarchive')).success, true);
    assert.deepEqual((await sessionOf(id)).teacherPause.holds, ['assignment']);
    // A Test whose clock was never stopped is not started again by it.
    await db.collection('examSessions').doc(id).update({ teacherPause: null });
    assert.equal((await manage(held, 'publish')).success, true);
  } finally {
    await Promise.allSettled([held.delete(), plain.delete()]);
  }
});
