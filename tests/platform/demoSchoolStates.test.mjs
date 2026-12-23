// THE NEW STUDENT VIEW PREVIEW'S WORK, IN EVERY STATE (docs/preview/README.md;
// tests/browser/teacherWorkflow/demoSchoolStates.js): what the app's own rules
// say of each assignment for Devon Hale, and nothing in it reads as a test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.window = { location: { search: '?demo=1&states=1' } };
const { buildTeacherWorkflowFixture } = await import('../browser/teacherWorkflow/fixture.js');
const { STATES_ASSIGNMENTS, STATES_STUDENT_IDS, STATES_WEEKLY_PATH_STUDENT_ID, addDemoSchoolStates } = await import('../browser/teacherWorkflow/demoSchoolStates.js');
const { DEMO_FORBIDDEN_WORDS } = await import('../browser/teacherWorkflow/demoSchool.js');
delete globalThis.window;
const { collectWeeklyPathSessions } = await import('../../functions/shared/weeklyPathCompletion.mjs');
const { weekKeyFor } = await import('../../functions/shared/weeklyPathGrade.mjs');
const { getAssignmentLifecycle } = await import('../../src/assignmentLifecycle.js');
const { latePassCandidates } = await import('../../src/platform/rewards/latePassCandidates.js');
const { assignmentHasHeldTeacherFeedback } = await import('../../src/app/student/assignmentRuntimeHelpers.js');

const now = Date.parse('2026-12-22T15:00:00.000Z');
const fixture = addDemoSchoolStates({
  moving: {
    lesson: JSON.parse(readFileSync('tests/browser/teacherWorkflow/movingNotesLesson.json', 'utf8')),
    classworkNotes: { on: true, cards: ['A [[solution]] makes the equation true.'] },
  },
  fixture: buildTeacherWorkflowFixture({ now, Timestamp: { fromMillis: (ms) => ({ toMillis: () => ms }) }, params: new URLSearchParams('?demo=1&fullClass=1') }),
  now,
});
const [devon] = STATES_STUDENT_IDS;
const of = (name) => ({ id: STATES_ASSIGNMENTS[name], ...fixture[`assignments/${STATES_ASSIGNMENTS[name]}`] });
const lifecycle = (name) => getAssignmentLifecycle(of(name), now, { studentId: devon });

test('each assignment is in the state it is there to show', () => {
  assert.equal(lifecycle('upcoming').isScheduled, true);
  for (const name of ['toDo', 'late', 'done', 'held']) {
    assert.equal(lifecycle(name).isScheduled, false, name);
    assert.equal(lifecycle(name).isClosed, false, name);
  }
  assert.ok(Date.parse(of('late').dueAt) < now, 'late: past due');
  assert.equal(lifecycle('reopenable').isClosed, true);
  assert.equal(assignmentHasHeldTeacherFeedback(of('held')), true);
  assert.equal(assignmentHasHeldTeacherFeedback(of('done')), false);
});

test('a Late Pass can be offered on the two closed ones, and each student holds two', () => {
  const offered = latePassCandidates({ assignments: Object.keys(STATES_ASSIGNMENTS).map(of), classId: 'c-alg1-p1', classPeriod: 'Period 1', nowValue: now, studentId: devon });
  assert.deepEqual(offered.map((entry) => entry.assignmentId).sort(), [STATES_ASSIGNMENTS.closed, STATES_ASSIGNMENTS.reopenable].sort());
  for (const id of STATES_STUDENT_IDS) {
    const held = Object.values(fixture).filter((entry) => entry?.rewardCode === 'latePass' && entry.studentId === id && entry.status === 'available');
    assert.equal(held.length, 2, id);
  }
});

test('the one to do carries notes, moving examples, every answer format and STAAR mode', () => {
  const { classworkNotes, sections } = of('toDo');
  assert.equal(classworkNotes.on, true);
  const [classwork, practice] = ['classwork', 'practice'].map((role) => sections.find((section) => section.role === role));
  assert.equal(classwork.questions.length, 11);
  assert.equal(practice.presentation, 'staar');
});

test('Period 1 is in class now: its Warm-Up is open, then its exit ticket', () => {
  const [today] = Object.values(fixture['settings/classSchedule'].modifiedSchedules);
  assert.deepEqual(today.periods['Period 1'], today.periods['Period 3']);
  const { warmup, dol, sections, assignedClassIds } = of('toDo');
  assert.deepEqual(sections.map((section) => section.role), ['warmup', 'classwork', 'practice', 'dol']);
  assert.deepEqual([warmup.enabled, dol.enabled], [true, true]);
  // Fifty minutes of class: the exit ticket opens as the Warm-Up closes.
  assert.equal(50 - dol.minutesBeforeEnd, warmup.closeMinutesAfterStart);
  assert.deepEqual(assignedClassIds, ['c-alg1-p1']);
});

test('the one closed for the whole class has a right answer, a wrong one and a blank, with what was typed', () => {
  assert.equal(lifecycle('closed').isClosed, true);
  const work = fixture[`grades/${devon}`].gradesByAssignment[STATES_ASSIGNMENTS.closed];
  assert.deepEqual(Object.values(work).map((record) => record.status), ['correct', 'expired']);
  const typed = Object.entries(fixture).filter(([path]) => path.startsWith(`grades/${devon}/responseInspectionEvidence/`)).map(([, entry]) => entry)
    .filter((entry) => entry.assignmentId === STATES_ASSIGNMENTS.closed);
  assert.equal(typed.length, 2);
});

test('a third student was given three weekly Path sessions and finished two, by the server\'s own rule', () => {
  const weekKey = weekKeyFor(now);
  assert.equal(STATES_STUDENT_IDS.includes(STATES_WEEKLY_PATH_STUDENT_ID), false);
  const given = fixture[`weeklyPathGoalSnapshots/${STATES_WEEKLY_PATH_STUDENT_ID}__${weekKey}`];
  assert.equal(given.sessions.length, 3);
  assert.equal(new Date(given.dueAt).getDay(), 0);
  const sessions = Object.entries(fixture).filter(([path]) => path.startsWith('pathSessions/')).map(([path, data]) => ({ id: path.split('/').pop(), data }));
  assert.ok(sessions.every(({ data }) => data.studentId === STATES_WEEKLY_PATH_STUDENT_ID));
  assert.equal(collectWeeklyPathSessions({ sessions, weekKey }).completions.length, 2);
});

test('nothing a student reads in them says test, sample or the like', () => {
  for (const name of Object.keys(STATES_ASSIGNMENTS)) {
    const { title, sections } = of(name);
    const words = [title, ...sections.flatMap((section) => section.questions.flatMap((question) => [question.prompt, ...(question.hints || [])]))].join(' ');
    assert.doesNotMatch(words, DEMO_FORBIDDEN_WORDS, name);
  }
});
