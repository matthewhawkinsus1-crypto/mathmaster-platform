/*
 * A WARM-UP A TEACHER OPENED AGAIN AFTER THE ASSIGNMENT CLOSED.
 *
 * HOW TO RUN: npm run test:callable-boundaries:emulator
 *
 * Signed-in students send answers to the real ingestStudentSubmissions. The
 * window is the one the teacher's control wrote on the assignment.
 * The rule at unit speed: tests/platform/reopenedWarmupWindow.test.mjs.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { DISTRICT_FIELD } from '../../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';

const { db, shutdown, signedIn } = await import('./callableHost.mjs');
const { buildSubmissionEnvelope } = await import('../../../functions/shared/submissionEnvelope.mjs');
const { SCHOOL_TIME_ZONE, applyWarmupTeacherControl } = await import('../../../functions/shared/sectionDeadline.mjs');
const { zonedDateKey } = await import('../../../functions/shared/instructionalCalendar.mjs');

const HOUR = 3_600_000;
const now = Date.now();
const closedAt = now - 48 * HOUR;
const ASSIGNMENT_ID = 'reopened-warmup-assignment';
const LATER_ID = 'reopened-warmup-later-day';
const ROLES = ['warmup', 'classwork'];
const callers = {};
const idOf = (name) => `reopened-warmup-${name}`;
const classOf = (name) => `reopened-warmup-class-${name}`;

const send = async (name, { role = 'warmup', assignmentId = ASSIGNMENT_ID, capturedAt = now } = {}) => {
  const { receipts } = await callers[name].call('ingestStudentSubmissions', { submissions: [buildSubmissionEnvelope({
    actionId: `${name}-${assignmentId}-${role}-${capturedAt}`, kind: 'ordinarySubmission', studentId: idOf(name), assignmentId,
    questionIndex: ROLES.indexOf(role), questionId: `q-${role}`, activityRole: role, capturedAt, previousTotalAttempts: 0, record: null,
    response: { kind: 'scalar', type: 'literal', value: '2x+1', fields: [] },
    timedSectionAccess: { role: 'warmup', status: 'active', teacherTimerScheduled: true, endsAt: new Date(now + HOUR).toISOString() },
  })] });
  return receipts.map((receipt) => [receipt.disposition, receipt.reason]);
};
const recordOf = async (name, role, assignmentId = ASSIGNMENT_ID) => (
  (await db.collection('grades').doc(idOf(name)).get()).data().gradesByAssignment?.[assignmentId]?.[String(ROLES.indexOf(role))]);

before(async () => {
  const { warmup } = applyWarmupTeacherControl({
    assignment: {}, classId: classOf('open'), action: 'reopen', nowMs: now, dateKey: zonedDateKey(now, SCHOOL_TIME_ZONE), windowEndMs: now + HOUR,
  });
  for (const id of [ASSIGNMENT_ID, LATER_ID]) {
    await db.collection('assignments').doc(id).set({
      title: id, assignedClassIds: [classOf('open'), classOf('closed')], schemaVersion: 5, warmup,
      releaseAt: new Date(closedAt - 72 * HOUR).toISOString(), dueAt: new Date(closedAt).toISOString(), lateDueAt: new Date(closedAt).toISOString(),
      sections: ROLES.map((role) => ({ id: `s-${role}`, role, title: role, questions: [{
        questionId: `q-${role}`, id: `q-${role}`, type: 'literal', activityRole: role, prompt: 'Solve for y.', solveFor: 'y', acceptedAnswers: ['2x+1'],
      }] })),
    });
  }
  for (const [name, inClass] of [['open', 'open'], ['closed', 'closed'], ['second', 'open']]) {
    const email = `reopened.warmup.${name}@district-one.test`;
    // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
    await db.collection('classes').doc(classOf(inClass)).set({
      [DISTRICT_FIELD]: resolveDistrictProfile().id,
      name: inClass, course: 'algebra1', courseLevel: 'standard', period: 'Period 2', teacherOfRecord: 'reopened.warmup.teacher@district-one.test', status: 'active',
    });
    await db.collection('grades').doc(idOf(name)).set({ displayName: name, classId: classOf(inClass), classPeriod: 'Period 2', assignedTeacherEmail: 'reopened.warmup.teacher@district-one.test', status: 'active' });
    await db.collection('studentDirectory').doc(email).set({ studentId: idOf(name) });
    callers[name] = await signedIn({ label: idOf(name), email });
  }
});
after(shutdown);

const CLOSED = [['permanently-invalid', 'assignment-closed-at-capture']];

test('the Warm-Up the teacher opened again counts', async () => {
  assert.deepEqual(await send('open'), [['accepted', null]]);
  assert.equal((await recordOf('open', 'warmup')).status, 'correct');
});

test('the rest of the assignment stays closed', async () => {
  assert.deepEqual(await send('open', { role: 'classwork' }), CLOSED);
  assert.equal(await recordOf('open', 'classwork'), undefined);
});

test('a class whose teacher did not open it stays closed', async () => {
  assert.deepEqual(await send('closed'), CLOSED);
  assert.equal(await recordOf('closed', 'warmup'), undefined);
});

test('answered just after the teacher closed it again, or made its timer shorter: kept, not marked and not dropped', async () => {
  const ref = db.collection('assignments').doc(ASSIGNMENT_ID);
  const { warmup } = (await ref.get()).data();
  const control = (action, over) => applyWarmupTeacherControl({
    assignment: { warmup }, classId: classOf('open'), action, nowMs: now - 60_000, dateKey: zonedDateKey(now - 60_000, SCHOOL_TIME_ZONE), windowEndMs: now + HOUR, ...over,
  }).warmup;
  for (const [step, changed] of [['close', control('close')], ['timer', control('timer', { timerClosesAtMs: now - 30_000 })]]) {
    await ref.update({ warmup: changed });
    assert.deepEqual(await send('second', { capturedAt: now - 1_000 }), [['needs-review', 'section-close-time-unknown']], step);
    assert.deepEqual(await send('closed', { capturedAt: now - (step === 'close' ? 2_000 : 3_000) }), CLOSED, 'a class that was never opened again');
  }
  assert.equal(await recordOf('second', 'warmup'), undefined);
  assert.deepEqual(await send('second', { capturedAt: now - 40_000 }), [['accepted', null]], 'inside the shorter timer');
});

test('work from an earlier day than the latest reopening is kept, not marked and not dropped', async () => {
  assert.deepEqual(await send('open', { assignmentId: LATER_ID, capturedAt: now - 24 * HOUR }), [['needs-review', 'section-close-time-unknown']]);
  assert.equal(await recordOf('open', 'warmup', LATER_ID), undefined);
});
