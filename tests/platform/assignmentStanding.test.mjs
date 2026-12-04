/*
 * WHERE AN ASSIGNMENT STANDS, AND WHAT IT CAN STILL EARN.
 *
 * Home and the Assignments list now say of every assignment, in the same
 * words, what a student most needs to know when looking for their work: is it
 * late, is it due today, and can it still earn credit — and until when
 * (src/platform/student/assignmentStanding.js). These pin that:
 *
 *   it reads the dashboard's own answer (`entry.standing`: late, due today,
 *     finished, closed, excused) and decides no deadline of its own;
 *   late work says it still earns credit and its last day; closed work never
 *     has a line about credit beside its grade;
 *   reopened work is said in the owner's words, first, and never while
 *     nothing is reopened;
 *   the three counts are what the three filters show.
 *
 * Dates are the app's own formatter's: nothing pins a clock.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { ENTRY_STANDING } from '../../src/studentDashboardModel.js';
import {
  ATTENTION,
  ATTENTION_HINT,
  ATTENTION_LABEL,
  ATTENTION_ORDER,
  STANDING,
  countAttention,
  describeAssignmentStanding,
  needsAttention,
} from '../../src/platform/student/assignmentStanding.js';
import { normalizeMyTeamsGrades, reopenedWorkByAssignment } from '../../src/platform/student/myTeamsGrades.js';
import { formatWhenDateTime, formatWhenTime } from '../../src/platform/student/studentWhen.js';
import { TEAMS_FIXTURE_NOW, buildMyTeamsGradesFixture } from './fixtures/myTeamsGrades.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const NOW = new Date(2026, 11, 2, 10, 30);
const at = (day, hour = 23, minute = 59) => new Date(2026, 11, day, hour, minute);
// A dashboard entry, as buildStudentDashboardModel hands one out: where it
// stands (decided there, once) and its lifecycle's dates for this student.
// (studentWorkAttention.test.mjs runs the real dashboard over a real term.)
const entry = ({ standing = STANDING.DUE_LATER, dueAt = at(4), lateDueAt = at(8), ...rest } = {}) => ({
  standing,
  lifecycle: { dueAt, lateDueAt },
  ...rest,
});
const LATE = { standing: STANDING.LATE_OR_MISSING };
const TODAY = { standing: STANDING.DUE_TODAY };
const FINISHED = { standing: STANDING.FINISHED };
const CLOSED = { standing: STANDING.CLOSED };
const EXCUSED = { standing: STANDING.EXCUSED };
const standingOf = (input, extra = {}) => describeAssignmentStanding({ entry: entry(input), nowValue: NOW, ...extra });
const RECOVERY = [{ assignmentId: 'a1', section: 'dol', action: 'practice' }];
const REOPENED = reopenedWorkByAssignment(normalizeMyTeamsGrades(buildMyTeamsGradesFixture()), { now: new Date(TEAMS_FIXTURE_NOW) })['a-slope-lesson'];

test('where an assignment stands is the dashboard\'s answer, never worked out again', () => {
  for (const standing of Object.values(STANDING)) assert.equal(standingOf({ standing }).standing, standing);
  // The two lists are the same six words.
  assert.deepEqual(STANDING, ENTRY_STANDING);
  // Nothing to go on is the quietest of the six, never "late" and never a crash.
  assert.deepEqual(describeAssignmentStanding(), { standing: STANDING.DUE_LATER, secondChance: false, line: null, tone: 'neutral' });
  assert.equal(standingOf({ standing: 'somethingNew' }).standing, STANDING.DUE_LATER);
  assert.equal(describeAssignmentStanding({ entry: { lifecycle: { isLate: true } } }).standing, STANDING.DUE_LATER, 'a lifecycle flag is not read here: the dashboard decided');
});

test('it decides no deadline of its own', () => {
  const source = executableSource(readFileSync(new URL('../../src/platform/student/assignmentStanding.js', import.meta.url), 'utf8'));
  // Late, closed, finished and excused are the dashboard's; no date is compared to now to decide one.
  assert.doesNotMatch(source, /getAssignmentLifecycle|isLate|isPracticeOnly|[<>]=?\s*now\b|\bnow\s*[<>]|[<>]=?\s*(due|lastDay)\b|\b(due|lastDay)\s*[<>]/);
  assert.match(source, /const standing = STANDINGS\.has\(entry\.standing\) \? entry\.standing : STANDING\.DUE_LATER;/);
  // It needs nothing of the dashboard's code: its words load with the screens that show them.
  assert.doesNotMatch(source, /^import [^;]*studentDashboardModel[^;]*;$/m);
});

test('late work says it still earns credit, and until when', () => {
  const late = standingOf(LATE);
  assert.equal(late.line, `Late — still earns credit until ${formatWhenDateTime(at(8), { now: NOW })}`);
  assert.equal(late.tone, 'warning');
  assert.equal(late.secondChance, false);
  // No last day on record: it is still open and still counts.
  assert.equal(standingOf({ ...LATE, lateDueAt: null }).line, 'Late — still earns credit');
});

test('work due today says when; work due later and finished work add nothing to their due date', () => {
  const today = standingOf({ ...TODAY, dueAt: at(2) });
  assert.equal(today.line, `Due today at ${formatWhenTime(at(2))}`);
  assert.equal(today.tone, 'primary');
  // "Due today" by the dashboard's rule, with a due date that is not today's: no invented time.
  assert.equal(standingOf({ ...TODAY, dueAt: at(3) }).line, 'Due today');
  assert.equal(standingOf({ ...TODAY, dueAt: null }).line, 'Due today');
  assert.deepEqual(standingOf({}), { standing: STANDING.DUE_LATER, secondChance: false, line: null, tone: 'neutral' });
  assert.deepEqual(standingOf(FINISHED), { standing: STANDING.FINISHED, secondChance: false, line: null, tone: 'neutral' });
});

test('closed work never has a line about credit beside its grade, and excused work has none at all', () => {
  // "No credit" beside a real grade reads as "you earned none" (studentWords.js).
  assert.deepEqual(standingOf(CLOSED), { standing: STANDING.CLOSED, secondChance: false, line: null, tone: 'neutral' });
  const excused = standingOf(EXCUSED, { recovery: RECOVERY, reopened: REOPENED });
  assert.deepEqual(excused, { standing: STANDING.EXCUSED, secondChance: false, line: null, tone: 'neutral' });
});

test('a Recovery on finished or closed work is a second chance; on open work the due date still leads', () => {
  const finished = standingOf(FINISHED, { recovery: RECOVERY });
  assert.deepEqual(finished, { standing: STANDING.FINISHED, secondChance: true, line: 'A second try is open', tone: 'success' });
  assert.equal(standingOf(CLOSED, { recovery: RECOVERY }).line, 'A second try is open');
  // Still open and late: the lesson's own deadline is what to act on first.
  const late = standingOf(LATE, { recovery: RECOVERY });
  assert.equal(late.secondChance, true);
  assert.match(late.line, /^Late — still earns credit until /);
  assert.equal(late.tone, 'warning');
});

test('reopened work is said first, in the owner\'s words — and nothing is said of it while nothing is reopened', () => {
  assert.match(REOPENED[0].line, /^Reopened: earn up to 50 until Fri, Dec 11$/);
  // Closed, late or finished: the reopen line replaces what would promise the wrong credit.
  for (const input of [CLOSED, LATE, FINISHED, TODAY]) {
    const standing = standingOf(input, { reopened: REOPENED });
    assert.equal(standing.line, 'Reopened: earn up to 50 until Fri, Dec 11', JSON.stringify(input));
    assert.equal(standing.secondChance, true);
    assert.equal(standing.tone, 'success');
  }
  // Over a Recovery too: the reopen has the nearer end.
  assert.equal(standingOf(FINISHED, { reopened: REOPENED, recovery: RECOVERY }).line, 'Reopened: earn up to 50 until Fri, Dec 11');
  // The window closed (or the callable not wired): no map entry, no word of it.
  const closedWindow = reopenedWorkByAssignment(normalizeMyTeamsGrades(buildMyTeamsGradesFixture({ reopenWindow: false })));
  assert.deepEqual(closedWindow, {});
  for (const reopened of [undefined, null, [], closedWindow['a-slope-lesson']]) {
    const standing = standingOf(CLOSED, { reopened });
    assert.equal(standing.secondChance, false);
    assert.equal(standing.line, null);
    assert.doesNotMatch(JSON.stringify(standing), /[Rr]eopened/);
  }
});

test('the three counts are the three questions, and each counts what its filter shows', () => {
  const standings = [
    standingOf(LATE),
    standingOf(LATE, { recovery: RECOVERY }),
    standingOf(TODAY),
    standingOf({}),
    standingOf(FINISHED),
    standingOf(FINISHED, { recovery: RECOVERY }),
    standingOf(CLOSED, { reopened: REOPENED }),
    standingOf(CLOSED),
    standingOf(EXCUSED, { recovery: RECOVERY }),
  ];
  assert.deepEqual(countAttention(standings), { lateOrMissing: 2, dueToday: 1, secondChance: 3 });
  for (const attention of ATTENTION_ORDER) {
    assert.equal(standings.filter((standing) => needsAttention(standing, attention)).length, countAttention(standings)[attention], attention);
    assert.ok(ATTENTION_LABEL[attention] && ATTENTION_HINT[attention], attention);
  }
  // Late work with a Recovery answers two questions, and is counted under each.
  assert.ok(needsAttention(standings[1], ATTENTION.LATE_OR_MISSING) && needsAttention(standings[1], ATTENTION.SECOND_CHANCE));
  // Excused work answers none.
  assert.ok(ATTENTION_ORDER.every((attention) => !needsAttention(standings[8], attention)));
  assert.deepEqual(ATTENTION_ORDER, ['lateOrMissing', 'dueToday', 'secondChance'], 'most pressing first');
  assert.deepEqual(countAttention(), { lateOrMissing: 0, dueToday: 0, secondChance: 0 });
  assert.equal(needsAttention(null, ATTENTION.DUE_TODAY), false);
});
