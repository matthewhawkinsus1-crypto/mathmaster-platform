// EXIT TICKET TIMING THAT NOBODY SET (audit four on ROW-405).
//
// An older lesson can carry no `dol.enabled` at all. The server and the
// student's timer read that as ON. Assignment Review showed it as off, and
// saving anything there stored `false`: "timing off", which no teacher chose.
// The real screen is driven in tests/browser/teacherWorkflow/exitTicketTimingNeverSet.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';

import { exitTicketTimingSaved, exitTicketTimingShown } from '../../src/platform/assessment/exitTicketTimingSetting.js';
import { classDolFieldPatch } from '../../src/platform/assessment/dolAttemptGrantClient.js';
import { getDOLState } from '../../src/assignmentLifecycle.js';
import { resolveAuthoritativeClose } from '../../functions/shared/sectionDeadline.mjs';

const DAY = '2026-09-14';
const NOW = new Date(`${DAY}T10:20:00`).getTime();
const WHO = { classId: 'class-a', classPeriod: 'Period 3' };
const lesson = (dol, more = {}) => ({
  id: 'made-up', schemaVersion: 5, title: 'Made-up lesson', releaseAt: `${DAY}T12:00:00.000Z`, dueAt: '2026-09-18T04:59:00.000Z', lateDueAt: '2026-09-20T04:59:00.000Z',
  sections: [{ id: 'exit', role: 'dol', title: 'DOL', questions: [{ questionId: 'q1', activityRole: 'dol', type: 'literal', prompt: 'Solve 2y = 6 for y.', solveFor: 'y', acceptedAnswers: ['3'] }] }],
  dol, ...more,
});
// Review's own save, as updateExistingAssignmentFromReview joins it.
const saveUntouched = (assignment, hasExitTicket = true, ticked = exitTicketTimingShown(assignment, hasExitTicket).dolEnabled) => {
  const shown = exitTicketTimingShown(assignment, hasExitTicket);
  return classDolFieldPatch(assignment.dol, {
    ...(assignment.dol || {}),
    ...exitTicketTimingSaved(assignment.dol, { hasExitTicket, ticked }),
    ...(shown.dolInstructionDate ? { instructionDate: shown.dolInstructionDate } : {}),
  }, { deleteValue: 'DELETE' });
};
const schedule = {
  version: 2,
  daySchedules: { A: { periods: { 'Period 3': { enabled: true, start: '10:00', end: '10:50' } } } },
  weeklyDayTypes: { 1: 'A' }, dayTypeOverrides: { [DAY]: 'A' }, modifiedSchedules: {},
};
const closeOf = (assignment) => resolveAuthoritativeClose({ assignment, activityRole: 'dol', schedule, ...WHO, nowValue: NOW });

test('a setting nobody chose is shown as on, and saving the review leaves it unset', () => {
  for (const dol of [undefined, {}, { enabled: null }, { enabled: undefined, minutesBeforeEnd: 10 }]) {
    assert.equal(exitTicketTimingShown(lesson(dol), true).dolEnabled, true, JSON.stringify(dol));
    assert.ok(!('dol.enabled' in saveUntouched(lesson(dol))), `nothing is written for ${JSON.stringify(dol)}`);
    // No exit ticket: nothing to time, and still no choice to store.
    assert.equal(exitTicketTimingShown(lesson(dol), false).dolEnabled, false);
    assert.ok(!('dol.enabled' in saveUntouched(lesson(dol), false)));
  }
});

test('a teacher\'s choice is stored, and a stored choice is kept', () => {
  assert.equal(saveUntouched(lesson({}), true, false)['dol.enabled'], false, 'unticking is a choice');
  assert.equal(saveUntouched(lesson({ enabled: false }), true, true)['dol.enabled'], true, 'ticking is a choice');
  assert.equal(saveUntouched(lesson({ enabled: true }), true, false)['dol.enabled'], false);
  for (const enabled of [true, false]) {
    assert.equal(exitTicketTimingShown(lesson({ enabled }), true).dolEnabled, enabled);
    assert.ok(!('dol.enabled' in saveUntouched(lesson({ enabled }))), 'a save that changes nothing writes nothing');
  }
});

test('"never set" is on for the server and the student, so the save changes no close', () => {
  const unset = lesson({ minutesBeforeEnd: 10 });
  assert.equal(closeOf(unset).reason, 'dol-close');
  assert.deepEqual(closeOf(unset), closeOf(lesson({ minutesBeforeEnd: 10, enabled: true })), 'the server reads never set as on');
  assert.equal(getDOLState({ assignment: unset, schedule, ...WHO, nowValue: NOW }).enabled, true);
});

test('a never-set lesson with no exit ticket day keeps the day its timer uses, not today', () => {
  assert.equal(exitTicketTimingShown(lesson({}), true).dolInstructionDate, DAY);
  assert.equal(exitTicketTimingShown(lesson({ instructionDate: '2026-09-15' }), true).dolInstructionDate, '2026-09-15');
  assert.equal(exitTicketTimingShown(lesson({ enabled: false }), true).dolInstructionDate, '', 'a lesson with a stored choice opens as before');
});
