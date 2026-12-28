/*
 * A TEST'S CLOCK DOES NOT START MINUTES BEFORE MATHMASTER CLOSES
 * (docs/plans/2026-12-28-maintenance-mode.md; functions/lib/maintenance.js).
 *
 * HOW TO RUN:  npm run test:challenge-finish   (Firestore emulator; every tests/integration file)
 *
 * The real Cloud Functions against a real Firestore, with the flag's record
 * stood in: in the last 15 minutes a Test not begun is refused and stays not
 * begun; one already begun goes on; closed, neither is answered; open again,
 * the first one starts.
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
