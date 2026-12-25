// AN EXIT TICKET WHOSE TIMING IS OFF HAS NO CLOSING TIME OF ITS OWN.
//
// The student's page showed none, but the server's rule never asked: at the
// usual close before the bell an answer the student had only chosen was handed
// in, marked, and the exit ticket's grade for the day was made final.
process.env.TZ = 'America/Chicago';

import test from 'node:test';
import assert from 'node:assert/strict';

import { getDOLState } from '../../src/assignmentLifecycle.js';
import { buildResponseCheckpointAction } from '../../src/platform/performance/responseCheckpoint.js';
import { buildDolClose, buildDolExtension, buildDolWindowOpening } from '../../src/platform/assessment/assessmentRecovery.js';
import { decideCheckpointFinalization } from '../../functions/shared/responseCheckpointFinalizer.mjs';
import { ORIGINAL_OPPORTUNITY, resolveOriginalOpportunity } from '../../functions/shared/sectionRecoveryEligibility.mjs';
import { resolveAuthoritativeClose } from '../../functions/shared/sectionDeadline.mjs';

const DAY = '2026-09-14';
const WHO = { classId: 'class-a', classPeriod: 'Period 3' };
// 10:00 to 10:50: the usual close is 10:45.
const schedule = {
  version: 2,
  daySchedules: { A: { periods: { 'Period 3': { enabled: true, start: '10:00', end: '10:50' } } } },
  weeklyDayTypes: { 1: 'A' }, dayTypeOverrides: { [DAY]: 'A' }, modifiedSchedules: {},
};
const at = (time, day = DAY) => new Date(`${day}T${time}:00`).getTime();
const clock = (ms) => new Date(ms).toLocaleString('en-US', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const question = (id, activityRole) => ({ questionId: id, type: 'orderedPair', activityRole, prompt: 'Where do the lines meet?', solution: [2, 5] });
const lesson = (dol) => ({
  id: 'A1', schemaVersion: 5, assignedClassIds: ['class-a'], dueAt: '2026-09-18', lateDueAt: '2026-09-18',
  dol: { instructionDate: DAY, ...dol },
  sections: [
    { id: 's-classwork', role: 'classwork', questions: [question('cw-1', 'classwork')] },
    { id: 's-dol', role: 'dol', questions: [question('dol-1', 'dol'), question('dol-2', 'dol')] },
  ],
});
const OFF = lesson({ enabled: false });
const closeOf = (assignment, nowValue, activityRole = 'dol') => resolveAuthoritativeClose({ assignment, activityRole, schedule, ...WHO, nowValue });

// What the student chose at 10:42 and did not submit, as the browser saves it.
const chosen = (assignment) => ({
  ...buildResponseCheckpointAction({
    identity: { studentId: 'S1', assignmentId: 'A1', questionIndex: 1, questionId: 'dol-1', variantIndex: 0, generationKey: 'A1|S1|1|variant:0' },
    question: assignment.sections[1].questions[0], activityRole: 'dol', answerState: { isComplete: true, responseKey: '(1,1)', parts: [] },
    revision: 1, finalizeAt: new Date(at('10:45')).toISOString(), finalizationReason: 'dol-close', finalizationContext: WHO, previousTotalAttempts: 0, capturedAt: at('10:42'),
  }).payload,
  classId: 'class-a', serverAcknowledgedAt: new Date(at('10:42')), status: 'active',
});
const minuteJob = (assignment, now) => decideCheckpointFinalization({
  checkpoint: chosen(assignment), assignment, gradeDocument: { studentId: 'S1', ...WHO, gradesByAssignment: {} }, gradeDocumentId: 'S1',
  question: assignment.sections[1].questions[0], schedule, classPeriod: WHO.classPeriod, now,
});

test('timing off: an answer the student only chose is not handed in at the usual close, but when the lesson closes', () => {
  const after = minuteJob(OFF, at('10:46'));
  assert.equal(after.action, 'reschedule', 'even one saved with the old closing time');
  assert.equal(after.finalizeAt, closeOf(OFF, at('10:46'), 'classwork').closesAtMs, 'when Classwork closes');
  assert.equal(clock(after.finalizeAt), '9/18, 11:59 PM');
  assert.equal(minuteJob(OFF, at('00:01', '2026-09-19')).action, 'finalize', 'then it is, as Classwork is');
});

test('timing off: the server says what the student\'s page says, all day', () => {
  for (const time of ['09:00', '10:20', '10:46', '15:00']) {
    assert.equal(getDOLState({ assignment: OFF, schedule, ...WHO, nowValue: new Date(at(time)) }).status, 'unavailable', `${time}: the page shows no window`);
    const close = closeOf(OFF, at(time));
    assert.equal(close.reason, 'assignment-final-deadline', time);
    assert.equal(clock(close.closesAtMs), '9/18, 11:59 PM', time);
  }
  // So Recovery does not call it closed while the student can still answer.
  assert.equal(resolveOriginalOpportunity({ assignment: OFF, section: 'dol', schedule, ...WHO, studentId: 'S1', nowValue: at('10:46') }).status, ORIGINAL_OPPORTUNITY.OPEN);
});

test('timing on, or never set: closed at the usual time, as before', () => {
  for (const [name, assignment] of [['on', lesson({ enabled: true })], ['never set', lesson({})]]) {
    assert.equal(clock(closeOf(assignment, at('10:46')).closesAtMs), '9/14, 10:45 AM', name);
    assert.equal(closeOf(assignment, at('10:46')).reason, 'dol-close', name);
    assert.equal(minuteJob(assignment, at('10:46')).action, 'finalize', name);
  }
});

test('a teacher\'s own close, early opening, reopening or added time still sets the close, on a lesson whose timing was off', () => {
  const pressed = (dol) => ({ ...OFF, dol });
  const how = { assignment: OFF, classId: 'class-a', dateKey: DAY };
  const closed = pressed(buildDolClose({ ...how, now: at('10:30') }).dol);
  assert.deepEqual([clock(closeOf(closed, at('10:31')).closesAtMs), closeOf(closed, at('10:31')).reason], ['9/14, 10:30 AM', 'teacher-dol-close']);
  const early = pressed(buildDolWindowOpening({ ...how, recovery: false, now: at('10:10') }).dol);
  assert.deepEqual([clock(closeOf(early, at('10:11')).closesAtMs), closeOf(early, at('10:11')).reason], ['9/14, 10:20 AM', 'dol-close']);
  const reopened = pressed(buildDolWindowOpening({ ...how, recovery: true, now: at('11:30') }).dol);
  assert.deepEqual([clock(closeOf(reopened, at('11:31')).closesAtMs), closeOf(reopened, at('11:31')).reason], ['9/14, 11:40 AM', 'teacher-dol-recovery-close']);
  const longer = pressed(buildDolExtension({ ...how, currentEndsAtMs: at('10:45'), minutes: 3, now: at('10:40') }).dol);
  assert.deepEqual([clock(closeOf(longer, at('10:46')).closesAtMs), closeOf(longer, at('10:46')).reason], ['9/14, 10:48 AM', 'teacher-dol-recovery-close']);
  for (const { dol } of [closed, early, reopened, longer]) assert.equal(dol.enabled, true, 'each turns the timing on, so "off" is always the later choice');
  // Turned off again after a close, or after a reopening: no window, on the page or here.
  for (const [name, { dol }, time] of [['closed', closed, '10:46'], ['reopened', reopened, '11:41']]) {
    const offAgain = pressed({ ...dol, enabled: false });
    assert.equal(getDOLState({ assignment: offAgain, schedule, ...WHO, nowValue: new Date(at(time)) }).status, 'unavailable', name);
    assert.equal(closeOf(offAgain, at(time)).reason, 'assignment-final-deadline', name);
  }
});
