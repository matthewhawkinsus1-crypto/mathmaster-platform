/*
 * A WARM-UP A TEACHER OPENED AGAIN, READ FROM THE ASSIGNMENT.
 *
 * Work past the assignment's close counts in a Warm-Up the teacher opened
 * again. When that was is on the assignment (sectionDeadline.mjs
 * teacherHadWarmupOpenAt), written by the teacher's own control.
 * Signed in, through the real callable:
 * tests/integration/callableBoundaries/reopenedWarmup.test.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import { applyWarmupTeacherControl, teacherHadWarmupOpenAt } from '../../functions/shared/sectionDeadline.mjs';
import { decideSubmissionIngestion } from '../../functions/shared/submissionIngestion.mjs';
import { buildSubmissionEnvelope, normalizeSubmissionEnvelope } from '../../functions/shared/submissionEnvelope.mjs';

const MINUTE = 60_000;
const at = (clock, day = '2026-10-06') => Date.parse(`${day}T${clock}:00-05:00`);
const use = (assignment, action, nowMs, { classId = 'c1', ...over } = {}) => ({
  ...assignment,
  ...(({ warmup }) => ({ warmup }))(applyWarmupTeacherControl({
    assignment, classId, action, nowMs, dateKey: new Date(nowMs - 5 * 60 * MINUTE).toISOString().slice(0, 10), windowEndMs: nowMs + 50 * MINUTE, ...over,
  })),
});
const open = (assignment, atMs, classId = 'c1') => teacherHadWarmupOpenAt({ assignment, classId, atMs });

test('the window is the teacher\'s, for their class, on its day, up to its end', () => {
  const reopened = use({}, 'reopen', at('09:00'));
  assert.equal(open(reopened, at('09:05')), true);
  assert.equal(open(reopened, at('09:50')), true, 'the last moment');
  assert.equal(open(reopened, at('09:51')), null, 'after its end the same day: not known, so not dropped');
  assert.equal(open(reopened, at('09:05'), 'c2'), false, 'another class');
  assert.equal(open(reopened, at('09:05', '2026-10-07')), false, 'another day');
  for (const none of [{}, null, { warmup: { autoCloseByClassId: { c1: { closesAt: 'soon' } } } }]) assert.equal(open(none, at('09:05')), false);
  assert.equal(open(reopened, null), false);
  assert.equal(teacherHadWarmupOpenAt({ assignment: reopened, atMs: at('09:05') }), false, 'no class');
});

test('work from before the teacher closed it again is still inside the window', () => {
  const closed = use(use({}, 'reopen', at('09:00')), 'close', at('09:20'));
  assert.equal(open(closed, at('09:10')), true);
  assert.equal(open(closed, at('09:21')), null, 'a device that had not heard of the close');
  assert.equal(open(closed, at('09:21'), 'c2'), false, 'another class');
  assert.equal(open(closed, at('09:21', '2026-10-07')), false, 'another day');
});

test('a timer made shorter is the same: work after its new end is not known', () => {
  const shorter = use(use({}, 'reopen', at('09:00')), 'timer', at('09:10'), { timerMinutes: 5 });
  assert.deepEqual(['09:12', '09:15', '09:16'].map((clock) => open(shorter, at(clock))), [true, true, null]);
});

test('once the teacher has used the control on a later day, an earlier day is not known', () => {
  for (const action of ['reopen', 'timer', 'close']) {
    assert.equal(open(use(use({}, 'reopen', at('09:00')), action, at('09:00', '2026-10-07')), at('09:10')), null, action);
  }
});

const decide = ({ activityRole = 'warmup', role = activityRole, teacherHadWarmupOpen, timer = true, closed = true }) => {
  const capturedAt = at('09:10');
  const decision = decideSubmissionIngestion({
    envelope: normalizeSubmissionEnvelope(buildSubmissionEnvelope({
      actionId: 'a', kind: 'ordinarySubmission', studentId: 's', assignmentId: 'w', questionIndex: 0, questionId: 'q', activityRole: role, capturedAt,
      record: null, response: { kind: 'scalar', type: 'literal', value: 'x', fields: [] },
      timedSectionAccess: { role: 'warmup', status: 'active', teacherTimerScheduled: timer, endsAt: new Date(at('09:50')).toISOString() },
    })),
    assignmentExists: true, gradeRecordExists: true, authorizedForClass: true, assignmentClosedAtCapture: closed,
    question: { questionId: 'q', type: 'literal', activityRole }, teacherHadWarmupOpen, now: capturedAt + MINUTE,
  });
  return [decision.disposition, decision.reason];
};
const CLOSED = ['permanently-invalid', 'assignment-closed-at-capture'];

test('past the close, a Warm-Up counts when both the device and the assignment say it was open', () => {
  assert.deepEqual(decide({ teacherHadWarmupOpen: true }), ['accepted', null]);
  assert.deepEqual(decide({ teacherHadWarmupOpen: false }), CLOSED);
  assert.deepEqual(decide({}), CLOSED, 'a caller that does not say');
  assert.deepEqual(decide({ teacherHadWarmupOpen: true, timer: false }), CLOSED);
  assert.deepEqual(decide({ teacherHadWarmupOpen: null }), ['needs-review', 'section-close-time-unknown'], 'kept, never dropped');
  assert.deepEqual(decide({ teacherHadWarmupOpen: null, timer: false }), CLOSED);
});

test('only a Warm-Up question has that window', () => {
  for (const activityRole of ['classwork', 'practice', 'dol']) {
    assert.deepEqual(decide({ activityRole, teacherHadWarmupOpen: true }), CLOSED, activityRole);
    assert.deepEqual(decide({ activityRole, role: 'warmup', teacherHadWarmupOpen: true }), CLOSED, `${activityRole}, named a Warm-Up`);
  }
});

test('before the assignment closes, nothing about a Warm-Up changes', () => {
  assert.deepEqual(decide({ teacherHadWarmupOpen: false, closed: false }), ['accepted', null]);
  assert.deepEqual(decide({ teacherHadWarmupOpen: null, closed: false }), ['accepted', null]);
});
