import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { gradeWeeklyGoal } from '../../functions/shared/weeklyPathGrade.mjs';

const require = createRequire(import.meta.url);
const { syncWeeklyPathClassWeek, nextPublishedByStudentId } = require('../../functions/lib/weeklyPathSync.js');

const WEEK = '2026-08-31';
const DUE = Date.parse('2026-09-04T23:59:00Z');
const AFTER = DUE + 36 * 60 * 60 * 1000;

const goalFor = (sessions = 2) => ({
  weekKey: WEEK,
  goalSessions: sessions,
  dueAt: DUE,
  assignmentState: 'assigned',
  sessions: Array.from({ length: sessions }, (_, index) => ({
    slot: index + 1,
    skillId: `s${index + 1}`,
    teksCode: `A.${index + 1}A`,
    purpose: 'current_learning',
    weeklySlotKey: `${index + 1}|s${index + 1}|A.${index + 1}A|current_learning|course|2|3`,
  })),
});

const completion = (goal, slotIndex, accuracy = 1) => ({
  status: 'completed',
  weekKey: goal.weekKey,
  weeklySlotKey: goal.sessions[slotIndex].weeklySlotKey,
  teksCode: goal.sessions[slotIndex].teksCode,
  completedAt: DUE - 1000,
  accuracy,
});

// A recording harness. Every Classroom call this module can make is captured so
// a test asserts on what would actually reach a live course.
const harness = (overrides = {}) => {
  const calls = { created: [], patched: [], returned: [] };
  const deps = {
    findCourseWork: async () => overrides.existingCourseWork ?? null,
    createCourseWork: async (courseId, work) => {
      calls.created.push({ courseId, work });
      return { id: 'cw-1' };
    },
    findSubmission: async ({ googleUserId }) => (
      overrides.submissions === undefined
        ? { id: `sub-${googleUserId}`, assignedGrade: null, draftGrade: null }
        : overrides.submissions[googleUserId] ?? null
    ),
    patchGrade: async (args) => { calls.patched.push(args); return {}; },
    returnSubmission: async (args) => { calls.returned.push(args); return {}; },
    gradeWeeklyGoal,
    ...overrides.deps,
  };
  return { calls, deps };
};

const baseArgs = (overrides = {}) => {
  const goal = overrides.goal || goalFor();
  return {
    classId: 'c1',
    weekKey: WEEK,
    courseId: 'course-1',
    enabled: true,
    maxPoints: 100,
    now: AFTER,
    students: [{ studentId: 'S1', googleUserId: 'g1' }],
    goalsByStudentId: { S1: goal },
    completionsByStudentId: { S1: [completion(goal, 0), completion(goal, 1)] },
    publishedByStudentId: {},
    ...overrides,
    goal: undefined,
  };
};

test('a finished week creates one post and returns one grade per student', async () => {
  const { calls, deps } = harness();
  const report = await syncWeeklyPathClassWeek({ ...baseArgs(), ...deps });

  assert.equal(report.ok, true);
  assert.equal(report.createdCourseWork, true);
  assert.equal(calls.created.length, 1);
  assert.equal(report.published, 1);

  const [patch] = calls.patched;
  assert.equal(patch.courseWorkId, 'cw-1');
  assert.equal(patch.grade, 100);
  // The grade is only visible to the student once the submission is returned.
  assert.equal(calls.returned.length, 1);
});

test('running the job twice does not create a second post or rewrite a grade', async () => {
  // Scheduled jobs are retried, overlap themselves, and get re-run by hand. A
  // second run must be a no-op, not a second post and a second notification.
  const { calls, deps } = harness({ existingCourseWork: { id: 'cw-1' } });
  const args = { ...baseArgs(), publishedByStudentId: { S1: { points: 100 } } };
  const report = await syncWeeklyPathClassWeek({ ...args, ...deps });

  assert.equal(report.createdCourseWork, false);
  assert.equal(calls.created.length, 0);
  assert.equal(calls.patched.length, 0);
  assert.equal(report.results[0].reason, 'this_score_is_already_published');
});

test('a second run changes nothing when the post is not out of 100 points', async () => {
  // Classroom holds points. A full week on a 50-point post is 50 points; the second run must see
  // that 50 is what it would write again, not compare the 50 points with the score of 100.
  const first = harness({ existingCourseWork: { id: 'cw-1' } });
  const report = await syncWeeklyPathClassWeek({ ...baseArgs({ maxPoints: 50 }), ...first.deps });
  assert.equal(first.calls.patched.length, 1);
  assert.equal(first.calls.patched[0].grade, 50);
  const published = Object.fromEntries(report.results.filter((row) => row.published).map((row) => [row.studentId, { points: row.points }]));
  assert.deepEqual(published, { S1: { points: 50 } });

  const second = harness({ existingCourseWork: { id: 'cw-1' } });
  const again = await syncWeeklyPathClassWeek({ ...baseArgs({ maxPoints: 50, publishedByStudentId: published }), ...second.deps });
  assert.equal(second.calls.patched.length, 0, 'no second write of the same points');
  assert.equal(second.calls.returned.length, 0, 'the submission is not returned a second time');
  assert.equal(again.results[0].reason, 'this_score_is_already_published');
});

test('a teacher grade change in Classroom is never overwritten', async () => {
  const { calls, deps } = harness({
    existingCourseWork: { id: 'cw-1' },
    submissions: { g1: { id: 'sub-g1', assignedGrade: 95, draftGrade: 95 } },
  });
  // We last published 100; Classroom now says 95, so a human changed it.
  const args = { ...baseArgs(), publishedByStudentId: { S1: { points: 100 } } };
  const report = await syncWeeklyPathClassWeek({ ...args, ...deps });

  assert.equal(calls.patched.length, 0);
  assert.equal(report.results[0].reason, 'a_teacher_already_changed_this_grade_in_classroom');
});

test('a grade the teacher typed before MathMaster ever wrote one is never overwritten (F12)', async () => {
  // The post exists (made for the class), this student was not written to yet (no record of ours), and Classroom
  // already holds a grade: the teacher's. docs/plans/2026-12-11-my-path-journey.md, F12.
  for (const typed of [72, 0]) {
    const { calls, deps } = harness({
      existingCourseWork: { id: 'cw-1' },
      submissions: { g1: { id: 'sub-g1', assignedGrade: typed, draftGrade: typed } },
    });
    const report = await syncWeeklyPathClassWeek({ ...baseArgs(), publishedByStudentId: {}, ...deps });
    assert.equal(calls.patched.length, 0, `a typed ${typed} is kept`);
    assert.equal(calls.returned.length, 0);
    assert.equal(report.results[0].reason, 'a_teacher_already_graded_this_in_classroom');
  }
  // A draft grade alone counts too; an empty submission is ours to grade.
  const draftOnly = harness({ existingCourseWork: { id: 'cw-1' }, submissions: { g1: { id: 'sub-g1', draftGrade: 60 } } });
  assert.equal((await syncWeeklyPathClassWeek({ ...baseArgs(), ...draftOnly.deps })).results[0].reason, 'a_teacher_already_graded_this_in_classroom');
  const empty = harness({ existingCourseWork: { id: 'cw-1' }, submissions: { g1: { id: 'sub-g1' } } });
  assert.equal((await syncWeeklyPathClassWeek({ ...baseArgs(), ...empty.deps })).published, 1);
});

test('nothing publishes until the class is switched on', async () => {
  const { calls, deps } = harness();
  const report = await syncWeeklyPathClassWeek({ ...baseArgs({ enabled: false }), ...deps });

  assert.equal(calls.patched.length, 0);
  assert.equal(report.results[0].reason, 'automatic_publishing_not_enabled_for_this_class');
});

test('a below-full week for a student marked absent is left for the teacher (TT03)', async () => {
  // Monday's run must not send the family of a student who was out sick a low
  // weekly grade before their teacher has looked at it.
  const goal = goalFor();
  const students = [{ studentId: 'S1', googleUserId: 'g1' }, { studentId: 'S2', googleUserId: 'g2' }];
  const halfDone = { goalsByStudentId: { S1: goal, S2: goal }, completionsByStudentId: { S1: [completion(goal, 0)], S2: [completion(goal, 0)] } };

  const { calls, deps } = harness();
  const report = await syncWeeklyPathClassWeek({ ...baseArgs({ students, ...halfDone, absentStudentIds: ['S1'] }), ...deps });
  const byStudent = Object.fromEntries(report.results.map((entry) => [entry.studentId, entry]));
  assert.equal(byStudent.S1.published, false);
  assert.equal(byStudent.S1.reason, 'student_was_marked_absent_this_week');
  assert.equal(byStudent.S2.published, true, 'a student who was there is graded as before');
  assert.deepEqual(calls.patched.map((patch) => patch.submissionId), ['sub-g2']);

  // A full week cannot mislead anyone, so it still posts.
  const full = harness();
  const fullReport = await syncWeeklyPathClassWeek({ ...baseArgs({ absentStudentIds: ['S1'] }), ...full.deps });
  assert.equal(fullReport.results[0].published, true);
  assert.equal(full.calls.patched[0].grade, 100);
});

test('who was marked absent: the newest mark for a day governs, and any absence counts (TT03)', async () => {
  const { studentsMarkedAbsent } = await import('../../functions/shared/attendanceDay.mjs');
  const { weekDateKeys } = await import('../../functions/shared/weeklyPathCompletion.mjs');
  const dateKeys = weekDateKeys(WEEK);
  assert.deepEqual([dateKeys[0], dateKeys[6]], ['2026-08-31', '2026-09-06']);
  const live = (studentId, dateKey, attendanceMark, at) => ({
    kind: 'liveAttendance', studentId, classId: 'c1', dateKey, evidence: { dateKey, attendanceMark, markedAt: at },
  });
  const history = (studentId, dateKey, mark, at) => ({
    kind: 'attendanceHistory', studentId, classId: 'c1', dateKey, evidence: { dateKey, mark, correctedAt: at },
  });
  const supportEvents = [
    history('excused', '2026-09-01', 'excused', 1),
    history('unexcused', '2026-09-02', 'unexcused', 1),
    live('quick', '2026-09-03', 'absent', 1),
    live('late', '2026-09-03', 'late', 1),
    live('corrected', '2026-09-01', 'absent', 1),
    history('corrected', '2026-09-01', 'present', 2),
    live('lastWeek', '2026-08-28', 'absent', 1),
    { kind: 'incident', studentId: 'note', classId: 'c1', dateKey: '2026-09-01', evidence: { dateKey: '2026-09-01' } },
  ];
  const absent = studentsMarkedAbsent({ supportEvents, classId: 'c1', dateKeys });
  assert.deepEqual([...absent].sort(), ['excused', 'quick', 'unexcused']);
  assert.equal(studentsMarkedAbsent({ supportEvents, classId: 'c2', dateKeys }).size, 0);
});

test('a week still in progress publishes nothing', async () => {
  // Publishing mid-week would tell a parent a student is failing a week they
  // still have days left to finish.
  const { calls, deps } = harness();
  const report = await syncWeeklyPathClassWeek({ ...baseArgs({ now: DUE - 1000 }), ...deps });

  assert.equal(calls.patched.length, 0);
  assert.equal(report.results[0].reason, 'the_week_is_not_over_yet');
});

test('truncated weekly data refuses the whole run rather than publishing low grades', async () => {
  // A partial read produces grades that are quietly too low, which is exactly
  // the kind of wrong number nobody reports as a bug.
  const { calls, deps } = harness();
  const report = await syncWeeklyPathClassWeek({ ...baseArgs({ truncated: true }), ...deps });

  assert.equal(report.ok, false);
  assert.equal(report.reason, 'weekly_completion_data_was_truncated');
  assert.equal(calls.created.length, 0);
  assert.equal(calls.patched.length, 0);
});

test('a student with no goal or no Classroom link is skipped with a reason', async () => {
  const { calls, deps } = harness({ submissions: { g1: { id: 'sub-g1' } } });
  const goal = goalFor();
  const report = await syncWeeklyPathClassWeek({
    ...baseArgs({ goal }),
    students: [
      { studentId: 'S1', googleUserId: 'g1' },
      { studentId: 'S2', googleUserId: 'g2' },
      { studentId: 'S3' },
    ],
    goalsByStudentId: { S1: goal, S3: goal },
    completionsByStudentId: { S1: [completion(goal, 0), completion(goal, 1)] },
    ...deps,
  });

  const byId = Object.fromEntries(report.results.map((entry) => [entry.studentId, entry]));
  assert.equal(byId.S1.published, true);
  assert.equal(byId.S2.reason, 'no_weekly_goal_for_this_student');
  assert.equal(byId.S3.reason, 'student_is_not_linked_to_a_classroom_account');
  assert.equal(calls.patched.length, 1);
});

test('one student whose write fails does not cost the rest of the class their grade', async () => {
  const failing = harness();
  failing.deps.patchGrade = async (args) => {
    if (args.submissionId === 'sub-g1') throw new Error('Classroom said no');
    failing.calls.patched.push(args);
    return {};
  };
  const goal = goalFor();
  const report = await syncWeeklyPathClassWeek({
    ...baseArgs({ goal }),
    students: [{ studentId: 'S1', googleUserId: 'g1' }, { studentId: 'S2', googleUserId: 'g2' }],
    goalsByStudentId: { S1: goal, S2: goal },
    completionsByStudentId: {
      S1: [completion(goal, 0), completion(goal, 1)],
      S2: [completion(goal, 0), completion(goal, 1)],
    },
    ...failing.deps,
  });

  const byId = Object.fromEntries(report.results.map((entry) => [entry.studentId, entry]));
  assert.equal(byId.S1.reason, 'classroom_rejected_the_grade_write');
  assert.equal(byId.S2.published, true);
  assert.equal(report.published, 1);
});

test('a grade that reached Classroom without its return is ours: the next run finishes the return, and does not call it the teacher\'s', async () => {
  // First run: the grade is written, then Classroom refuses the return.
  const first = harness();
  first.deps.returnSubmission = async () => { throw new Error('Classroom did not answer'); };
  const goal = goalFor();
  const firstReport = await syncWeeklyPathClassWeek({ ...baseArgs({ goal }), ...first.deps });
  const [failed] = firstReport.results;
  assert.equal(failed.published, false);
  assert.equal(failed.reason, 'classroom_took_the_grade_but_not_the_return');
  assert.equal(failed.gradeWritten, true);
  assert.equal(first.calls.patched.length, 1);

  // What the caller keeps: our own write, marked as waiting for its return.
  const kept = nextPublishedByStudentId({}, firstReport.results, 1765500000000);
  assert.equal(kept.S1.returnPending, true);
  assert.deepEqual([kept.S1.points, kept.S1.score, kept.S1.at], [failed.points, failed.score, 1765500000000]);

  // Second run: Classroom shows our grade as a draft. It is returned, not written again, and not left as "the teacher's".
  const second = harness({ submissions: { g1: { id: 'sub-g1', assignedGrade: null, draftGrade: failed.points } } });
  const secondReport = await syncWeeklyPathClassWeek({ ...baseArgs({ goal }), publishedByStudentId: kept, ...second.deps });
  const [resumed] = secondReport.results;
  assert.equal(resumed.published, true);
  assert.equal(resumed.points, failed.points);
  assert.equal(second.calls.patched.length, 0, 'the grade is not written a second time');
  assert.equal(second.calls.returned.length, 1, 'the return is finished');
  const after = nextPublishedByStudentId(kept, secondReport.results, 1765500600000);
  assert.equal(Object.hasOwn(after.S1, 'returnPending'), false, 'the record no longer waits for a return');

  // A third run changes nothing.
  const third = harness({ submissions: { g1: { id: 'sub-g1', assignedGrade: failed.points, draftGrade: failed.points } } });
  const thirdReport = await syncWeeklyPathClassWeek({ ...baseArgs({ goal }), publishedByStudentId: after, ...third.deps });
  assert.equal(thirdReport.results[0].reason, 'this_score_is_already_published');
  assert.equal(third.calls.patched.length + third.calls.returned.length, 0);
});

test('a teacher who changes the grade while its return is still waiting is left alone', async () => {
  const goal = goalFor();
  const waiting = { S1: { points: 100, score: 100, at: 1765500000000, returnPending: true } };
  const run = harness({ submissions: { g1: { id: 'sub-g1', assignedGrade: null, draftGrade: 60 } } });
  const report = await syncWeeklyPathClassWeek({ ...baseArgs({ goal }), publishedByStudentId: waiting, ...run.deps });
  assert.equal(report.results[0].reason, 'a_teacher_already_changed_this_grade_in_classroom');
  assert.equal(run.calls.patched.length + run.calls.returned.length, 0);
});

test('a grade already in Classroom with nothing of ours recorded is still the teacher\'s', async () => {
  const goal = goalFor();
  const run = harness({ submissions: { g1: { id: 'sub-g1', assignedGrade: null, draftGrade: 35 } } });
  const report = await syncWeeklyPathClassWeek({ ...baseArgs({ goal }), ...run.deps });
  assert.equal(report.results[0].reason, 'a_teacher_already_graded_this_in_classroom');
  assert.equal(run.calls.patched.length + run.calls.returned.length, 0);
});

test('a dry run reports what it would do and writes nothing', async () => {
  const { calls, deps } = harness({ existingCourseWork: { id: 'cw-1' } });
  const report = await syncWeeklyPathClassWeek({ ...baseArgs({ dryRun: true }), ...deps });

  assert.equal(calls.patched.length, 0);
  assert.equal(calls.returned.length, 0);
  assert.equal(report.results[0].reason, 'dry_run');
  assert.equal(report.results[0].points, 100);
});

test('an unlinked class or malformed identity refuses before touching Classroom', async () => {
  const { calls, deps } = harness();
  const unlinked = await syncWeeklyPathClassWeek({ ...baseArgs({ courseId: '' }), ...deps });
  assert.equal(unlinked.ok, false);
  assert.match(unlinked.reason, /not_linked_to_a_google_classroom_course/);

  const anonymous = await syncWeeklyPathClassWeek({ ...baseArgs({ classId: '' }), ...deps });
  assert.equal(anonymous.ok, false);
  assert.equal(anonymous.reason, 'incomplete_class_week_identity');
  assert.equal(calls.created.length, 0);
});

test('a partly finished week publishes the real partial grade, not a zero', async () => {
  const { calls, deps } = harness();
  const goal = goalFor(2);
  const report = await syncWeeklyPathClassWeek({
    ...baseArgs({ goal }),
    completionsByStudentId: { S1: [completion(goal, 0)] },
    ...deps,
  });

  const [patch] = calls.patched;
  assert.ok(patch.grade > 0 && patch.grade < 100, `expected a real partial grade, got ${patch.grade}`);
  assert.equal(report.published, 1);
});

// F1 and F2 (decision 65; the owner, 2026-12-12).
const { classWeekGoal } = await import('../../functions/shared/weeklyPathClassGoal.mjs');
const classGoal = { ...classWeekGoal({ config: { sessions: 2 }, weekKey: WEEK }), dueAt: DUE };

test('F1: a student who never opened My Path is graded zero sessions done against the class\'s goal for the week', async () => {
  const { calls, deps } = harness();
  const args = baseArgs({
    students: [{ studentId: 'S1', googleUserId: 'g1' }, { studentId: 'S_NEVER', googleUserId: 'g-never' }],
    classGoal,
  });
  const report = await syncWeeklyPathClassWeek({ ...args, ...deps });
  const never = report.results.find((entry) => entry.studentId === 'S_NEVER');
  assert.deepEqual([never.published, never.score, never.points], [true, 0, 0]);
  assert.deepEqual(calls.patched.map((call) => [call.submissionId, call.grade]), [['sub-g1', 100], ['sub-g-never', 0]]);
});

test('F1: a class with no goal that week: no grade, as before', async () => {
  const { calls, deps } = harness();
  const args = baseArgs({ students: [{ studentId: 'S_NEVER', googleUserId: 'g-never' }], goalsByStudentId: {}, classGoal: null });
  const report = await syncWeeklyPathClassWeek({ ...args, ...deps });
  assert.equal(report.results[0].reason, 'no_weekly_goal_for_this_student');
  assert.equal(calls.patched.length, 0);
});

test('F1: marked absent and never opened: left for the teacher, as an absent student who opened it is', async () => {
  const { calls, deps } = harness();
  const args = baseArgs({ students: [{ studentId: 'S_NEVER', googleUserId: 'g-never' }], goalsByStudentId: {}, classGoal, absentStudentIds: ['S_NEVER'] });
  const report = await syncWeeklyPathClassWeek({ ...args, ...deps });
  assert.equal(report.results[0].reason, 'student_was_marked_absent_this_week');
  assert.equal(calls.patched.length, 0);
});

test('F1: a never-opened student whose 0 was written but not returned is ours: the return is finished, nothing written again', async () => {
  const { calls, deps } = harness({ submissions: { 'g-never': { id: 'sub-g-never', assignedGrade: 0, draftGrade: null } } });
  const args = baseArgs({
    students: [{ studentId: 'S_NEVER', googleUserId: 'g-never' }],
    goalsByStudentId: {},
    classGoal,
    publishedByStudentId: { S_NEVER: { points: 0, score: 0, at: AFTER - 1000, returnPending: true } },
  });
  const report = await syncWeeklyPathClassWeek({ ...args, ...deps });
  assert.equal(report.results[0].published, true);
  assert.equal(calls.patched.length, 0);
  assert.equal(calls.returned.length, 1);
});

test('F2: a student who joined the class during the week is not graded for it, goal or not', async () => {
  const { calls, deps } = harness();
  const args = baseArgs({
    students: [{ studentId: 'S1', googleUserId: 'g1' }, { studentId: 'S_NEVER', googleUserId: 'g-never' }],
    classGoal,
    joinedThisWeekIds: ['S1', 'S_NEVER'],
  });
  const report = await syncWeeklyPathClassWeek({ ...args, ...deps });
  assert.deepEqual(report.results.map((entry) => [entry.studentId, entry.reason]), [
    ['S1', 'student_joined_this_class_during_this_week'],
    ['S_NEVER', 'student_joined_this_class_during_this_week'],
  ]);
  assert.equal(calls.patched.length, 0);
});

test('F1: a class where nobody opened My Path still gets its post, naming the class\'s goal, and every student a 0', async () => {
  const { calls, deps } = harness();
  const args = baseArgs({ students: [{ studentId: 'S_NEVER', googleUserId: 'g-never' }], goalsByStudentId: {}, completionsByStudentId: {}, classGoal });
  const report = await syncWeeklyPathClassWeek({ ...args, ...deps });
  assert.equal(report.ok, true);
  assert.equal(calls.created.length, 1);
  assert.match(JSON.stringify(calls.created[0].work), /2/);
  assert.deepEqual(calls.patched.map((call) => call.grade), [0]);
});
