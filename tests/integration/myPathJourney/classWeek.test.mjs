/*
 * MY MATH PATH: ONE CLASS'S WEEK, END TO END (npm run test:my-path-journey:emulator).
 *
 * Nine made-up students of one class do a week of My Path through the real
 * callables (journeyHarness.mjs): one meets the goal, one does half, one never
 * opens My Path, one opens it and does nothing, one is marked absent, one
 * joins mid-week after the teacher raises the goal, one works past the due
 * time, one misses a skill and is sent back to the earlier one, one has
 * accommodations. Every place the week is supposed to show up is read:
 * evidence, mastery by TEKS, the weekly mastery snapshot, the frozen goal,
 * what each reader callable answers, then (the week moved back to be the
 * closed week) what runWeeklyPathClassroomSyncNow and the Monday job
 * publishWeeklyPathGrades send to Google Classroom (stood in).
 *
 * Each check is either RIGHT (held) or a FINDING (today's behaviour, pinned so
 * a fix shows here: docs/plans/2026-12-11-my-path-journey.md, F1...). A fix
 * changes its pin and the doc together.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { standInClaimNotRequired } from '../../platform/helpers/claimNotRequired.mjs';
import { standInDistrictsFromTheList } from '../../platform/helpers/districtsFromTheList.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();
// R7 (knownDistrictsFromRecords on as shipped): the scheduled jobs run here have no district record in this
// file's database, and as shipped a job told no list fails before any pass when the current district has no
// active, valid record. These cases measure their own subject, not which districts are known, so they stand
// knownDistrictsFromRecords in as off, by name: release R7's undo, with every assertion as it was
// (tests/platform/helpers/districtsFromTheList.mjs says where R7 as shipped is measured). Not undone, as above.
standInDistrictsFromTheList();

const h = await import('./journeyHarness.mjs');
const grade = await import('../../../functions/shared/weeklyPathGrade.mjs');

const S = {
  meets: { id: 'jr-meets', googleUserId: 'g-meets' },
  half: { id: 'jr-half', googleUserId: 'g-half' },
  never: { id: 'jr-never-opened', googleUserId: 'g-never' },
  opened: { id: 'jr-opened-only', googleUserId: 'g-opened' },
  absent: { id: 'jr-absent', googleUserId: 'g-absent' },
  joiner: { id: 'jr-joins-midweek', googleUserId: 'g-joiner' },
  late: { id: 'jr-late', googleUserId: 'g-late' },
  retry: { id: 'jr-retry', googleUserId: 'g-retry' },
  accommodated: { id: 'jr-accommodated', googleUserId: 'g-acc', profile: { accommodations: ['extra-attempts', 'extra-time'] } },
  // Not yet linked to a Classroom account when the week's post is made; linked later (F12).
  linkedLater: { id: 'jr-linked-later' },
};
const ALL = Object.values(S);
const ids = (list) => list.map((s) => s.id);
const goals = {};
const runs = {};
let weekKey;
let closed;
let work;
const RIGHT = Array(8).fill(true);
// Two finalized misses (three wrong attempts each), then right answers.
const MISS_TWICE_THEN_RIGHT = [false, false, false, false, false, false, ...Array(16).fill(true)];

test('the live week: every student\'s goal, sessions and evidence, and what each reader answers', async () => {
  await h.emptyProject();
  await h.writeAll(h.classWorld(ALL.filter((s) => s !== S.joiner)));
  // The retry student comes in weak on the prerequisite, so two misses send them back to it.
  await h.writeAll([[`studentMasteryProfiles/${S.retry.id}`, { studentId: S.retry.id, profiles: { [h.PREREQ]: { mastery: { estimate: 40 }, dimensions: { eligibleGradeLevelEvents: 0 } } } }]]);
  for (const s of [S.meets, S.half, S.opened, S.absent, S.late, S.retry, S.accommodated, S.linkedLater]) {
    const frozen = await h.freezeWeek(s.id);
    assert.ok(frozen.goal, `${s.id} froze the week: ${frozen.message || ''}`);
    goals[s.id] = frozen.goal;
  }
  weekKey = goals[S.meets.id].weekKey;
  assert.equal(weekKey, grade.weekKeyFor(Date.now()), 'RIGHT: the frozen week is the current week (Monday, America/Chicago)');

  // Wednesday: the teacher raises the goal from 3 to 4, then a student joins and opens My Path.
  await h.writeAll([['settings/weeklyPathGoals', { byClass: { [h.CLASS_ID]: { sessions: 4, selectionMode: 'automatic', dueDayOfWeek: 0, weekStartsOn: 1 } } }]]);
  await h.writeAll(h.classWorld([S.joiner]).filter(([p]) => p.startsWith('grades/')));
  goals[S.joiner.id] = (await h.freezeWeek(S.joiner.id)).goal;
  assert.equal((await h.freezeWeek(S.meets.id)).goal.goalSessions, 3, 'RIGHT: a week already frozen keeps its goal');
  // FINDING F2: one class, one week, two goals. Those who opened My Path before the change keep 3; the joiner
  // (and anyone opening it later) is frozen at 4, and nothing prorates a mid-week join.
  assert.deepEqual(Object.fromEntries(Object.entries(goals).map(([id, g]) => [id, g.goalSessions])), {
    'jr-meets': 3, 'jr-half': 3, 'jr-opened-only': 3, 'jr-absent': 3, 'jr-late': 3, 'jr-retry': 3, 'jr-accommodated': 3, 'jr-linked-later': 3, 'jr-joins-midweek': 4,
  }, 'FINDING F2 pinned');

  const slot = (id, i) => ({ weekKey, weeklySlotKey: goals[id].sessions[i].weeklySlotKey });
  runs.meets = [];
  for (let i = 0; i < 3; i += 1) runs.meets.push(await h.workSession(S.meets.id, { ...slot(S.meets.id, i), answers: RIGHT }));
  runs.half = [await h.workSession(S.half.id, { ...slot(S.half.id, 0), answers: RIGHT }), await h.workSession(S.half.id, { ...slot(S.half.id, 1), answers: [true, true] })];
  runs.absent = [await h.workSession(S.absent.id, { ...slot(S.absent.id, 0), answers: RIGHT })];
  runs.joiner = [await h.workSession(S.joiner.id, { ...slot(S.joiner.id, 0), answers: RIGHT })];
  runs.late = [];
  for (let i = 0; i < 3; i += 1) runs.late.push(await h.workSession(S.late.id, { ...slot(S.late.id, i), answers: RIGHT }));
  runs.retry = [await h.workSession(S.retry.id, { ...slot(S.retry.id, 0), answers: MISS_TWICE_THEN_RIGHT })];
  runs.accommodated = [];
  for (let i = 0; i < 3; i += 1) runs.accommodated.push(await h.workSession(S.accommodated.id, { ...slot(S.accommodated.id, i), answers: [false, ...RIGHT] }));
  runs.linkedLater = [await h.workSession(S.linkedLater.id, { ...slot(S.linkedLater.id, 0), answers: RIGHT })];

  const statuses = Object.fromEntries(Object.entries(runs).map(([k, list]) => [k, list.map((r) => r.session?.status)]));
  assert.deepEqual(statuses, {
    meets: ['completed', 'completed', 'completed'], half: ['completed', 'active'], absent: ['completed'], joiner: ['completed'],
    late: ['completed', 'completed', 'completed'], retry: ['completed'], accommodated: ['completed', 'completed', 'completed'], linkedLater: ['completed'],
  });
  // RIGHT: the retry student was sent back to the prerequisite and brought forward again.
  assert.deepEqual(runs.retry[0].session.route.map((x) => x.action), ['start', 'supported_retry', 'descend', 'continue', 'bridge', 'complete']);
  // RIGHT (F11, fixed): each route entry names the question just answered, the first one "question 1".
  assert.deepEqual(runs.meets[0].session.route.map((x) => x.at), ['start', 'question 1', 'question 2', 'question 3', 'question 4', 'question 5']);
  // RIGHT: an extra-attempts accommodation gives four attempts (base three); the wrong first try leaves three.
  assert.equal(runs.accommodated[0].results[0].submitted.grading.attemptsRemaining, 3);
  assert.equal(runs.meets[0].results[0].submitted.grading.attemptsRemaining, 2);

  // The absent student is marked absent on the Wednesday.
  const wednesday = new Date(Date.parse(`${weekKey}T12:00:00Z`) + 2 * 86400000).toISOString().slice(0, 10);
  await h.writeAll([[`studentSupportEvents/journey-absent-${wednesday}`, { studentId: S.absent.id, classId: h.CLASS_ID, dateKey: wednesday, kind: 'liveAttendance', evidence: { attendanceMark: 'absent', dateKey: wednesday, markedAt: Date.now() } }]]);

  // RIGHT: the student's own list, the teacher's table and the student's history agree on every count.
  const teacher = await h.asTeacher('getTeacherWeeklyPathCompletions', { classId: h.CLASS_ID, weekKey });
  for (const s of ALL) {
    const mine = await h.asStudent(s.id, 'getMyWeeklyPathCompletions', { weekKey });
    const history = (await h.asStudent(s.id, 'getMyWeeklyPathHistory', {})).weeks[0];
    assert.equal(history.weekKey, weekKey);
    assert.equal(mine.completions.length, (teacher.byStudentId?.[s.id] || []).length, `${s.id}: student and teacher counts`);
    assert.equal(history.completed, mine.completions.length, `${s.id}: history and list`);
  }
  assert.deepEqual(Object.fromEntries(ALL.map((s) => [s.id, (teacher.byStudentId?.[s.id] || []).length])), {
    'jr-meets': 3, 'jr-half': 1, 'jr-never-opened': 0, 'jr-opened-only': 0, 'jr-absent': 1, 'jr-joins-midweek': 1, 'jr-late': 3, 'jr-retry': 1, 'jr-accommodated': 3, 'jr-linked-later': 1,
  });
  // FINDING F1 (part): the teacher's table has no goal for a student who never opened My Path.
  assert.equal(teacher.goalsByStudentId?.[S.never.id], undefined, 'FINDING F1 pinned');

  // RIGHT: every answer is evidence; mastery and this week's mastery snapshot exist for each student who answered.
  for (const s of ALL) {
    const evidence = (await h.db.collection('grades').doc(s.id).collection('evidenceEvents').get()).size;
    const weeks = Object.keys((await h.db.collection('studentMasteryHistory').doc(s.id).get()).data()?.weeks || {});
    const answered = s === S.never || s === S.opened ? 0 : 1;
    assert.equal(evidence > 0, Boolean(answered), `${s.id}: evidence`);
    assert.deepEqual(weeks, answered ? [weekKey] : [], `${s.id}: weekly mastery snapshot`);
  }
  const retryMastery = (await h.db.collection('studentMasteryProfiles').doc(S.retry.id).get()).data().profiles;
  assert.deepEqual([retryMastery[h.SKILL].mastery.estimate, retryMastery[h.PREREQ].mastery.estimate], [33, 100], 'RIGHT: the missed skill reads low, the prerequisite it practised high');
  // RIGHT: the session's independent successes equal the mastery profile's, across both skills.
  assert.equal(runs.retry[0].session.summary.independentSuccesses, retryMastery[h.SKILL].accumulator.independentSuccesses + retryMastery[h.PREREQ].accumulator.independentSuccesses);
  // RIGHT (F7, built behind a switch off as shipped): with the switch off nothing new is written; the session holds
  // no active time (weeksAndBoundaries.test.mjs drives it with the switch on).
  assert.equal(h.pathActiveTime.recordingPathActiveTime(), false);
  const sessionFields = Object.keys(runs.meets[0].session);
  assert.equal(sessionFields.some((field) => /minute|seconds|active(Time|Ms|Seconds|CountedAt)|duration/i.test(field)), false, 'off as shipped: nothing new');
});

test('the closed week, published: who gets which grade in Classroom, and why', async () => {
  // The whole week moves back one week: it is now the closed week the publisher sends.
  assert.ok(await h.moveWeekBack(ids(ALL), 1) > 100);
  closed = grade.closedWeekKeyFor(Date.now());
  assert.equal(closed, grade.shiftWeekKey(weekKey, -1));
  // The late student's third session finished at 06:00 Monday in Texas, after Sunday's due time.
  const lateGoal = (await h.db.collection('weeklyPathGoalSnapshots').doc(`${S.late.id}__${closed}`).get()).data();
  await h.db.collection('pathSessions').doc(runs.late[2].sessionId).update({ completedAt: lateGoal.dueAt + 6 * 3600000 + 1, updatedAt: lateGoal.dueAt + 6 * 3600000 + 1 });

  const first = await h.asTeacher('runWeeklyPathClassroomSyncNow', { classId: h.CLASS_ID, weekKey: closed });
  assert.equal(first.ok, true);
  const outcome = Object.fromEntries(first.results.map((r) => [r.studentId, r.published ? `published ${r.points} (${r.score})` : r.reason]));
  assert.deepEqual(outcome, {
    'jr-meets': 'published 50 (100)',
    'jr-half': 'published 23.34 (46.67)',
    // FINDING F1: never opened My Path, so no frozen goal: no grade at all, where opening it and doing nothing is 0.
    'jr-never-opened': 'no_weekly_goal_for_this_student',
    'jr-opened-only': 'published 0 (0)',
    // RIGHT: marked absent and below 100, so left for the teacher.
    'jr-absent': 'student_was_marked_absent_this_week',
    // FINDING F2: the same one session as jr-half, graded against 4.
    'jr-joins-midweek': 'published 20 (40)',
    // RIGHT: the late session counts toward quality, not completion (2 of 3 on time).
    'jr-late': 'published 36.67 (73.33)',
    // RIGHT: one session done; quality counts the misses.
    'jr-retry': 'published 19.34 (38.67)',
    // RIGHT: accommodations change attempts, not the week's grade.
    'jr-accommodated': 'published 50 (100)',
    'jr-linked-later': 'student_is_not_linked_to_a_classroom_account',
  });
  [work] = h.courseWorkFor(h.COURSE_ID);
  assert.equal(work.maxPoints, h.MAX_POINTS);
  assert.equal(h.classroomGradeOf(work.id, S.never.googleUserId), null);
  assert.equal(h.classroomGradeOf(work.id, S.absent.googleUserId), null);
});

test('a re-run, the Monday job, and a teacher\'s own edit in Classroom', async () => {
  const mark = h.googleCalls.length;
  const second = await h.asTeacher('runWeeklyPathClassroomSyncNow', { classId: h.CLASS_ID, weekKey: closed });
  const writes = h.googleCalls.slice(mark).filter((c) => c.call === 'patchGrade' || c.call === 'returnSubmission');
  // RIGHT (F3, fixed): with Classroom points other than 100 a re-run writes nothing again: what was sent is
  // compared in points with what would be sent.
  assert.equal(writes.length, 0);
  assert.deepEqual(second.results.filter((r) => r.reason === 'this_score_is_already_published').map((r) => r.studentId).sort(),
    ['jr-accommodated', 'jr-half', 'jr-joins-midweek', 'jr-late', 'jr-meets', 'jr-opened-only', 'jr-retry']);

  // RIGHT: the teacher changes the meets student's grade in Classroom; the Monday job leaves it alone.
  h.teacherTypesGrade(work.id, S.meets.googleUserId, 30);
  const before = h.googleCalls.length;
  await h.fns.publishWeeklyPathGrades.run({});
  assert.equal(h.classroomGradeOf(work.id, S.meets.googleUserId).assignedGrade, 30);
  // RIGHT (F3, fixed): the Monday job writes nobody's grade again.
  assert.deepEqual(h.googleCalls.slice(before).filter((c) => c.call === 'patchGrade').map((c) => c.userId).sort(), []);

  // RIGHT (F12, fixed): the teacher grades the unlinked student in Classroom by hand, then the student is linked.
  // MathMaster has never written a grade for them, and a grade is already there: it is the teacher's, and kept.
  h.teacherTypesGrade(work.id, 'g-later', 35);
  await h.db.collection('grades').doc(S.linkedLater.id).update({ googleUserId: 'g-later' });
  const third = await h.asTeacher('runWeeklyPathClassroomSyncNow', { classId: h.CLASS_ID, weekKey: closed });
  assert.equal(third.results.find((r) => r.studentId === S.linkedLater.id).reason, 'a_teacher_already_graded_this_in_classroom');
  assert.equal(h.classroomGradeOf(work.id, 'g-later').assignedGrade, 35);

  // RIGHT (F6, fixed): the Monday job saw the teacher's 30 of 50 and recorded it; the student's history keeps what
  // MathMaster sent (100) and says the teacher has since changed it. It said "classroom" as if 100 still stood.
  const history = (await h.asStudent(S.meets.id, 'getMyWeeklyPathHistory', {})).weeks.find((w) => w.weekKey === closed);
  assert.deepEqual([history.grade, history.gradeSource, history.passing], [100, 'classroomChangedByTeacher', null]);
  const sync = (await h.db.collection('weeklyPathClassroomSyncs').doc(`${h.CLASS_ID}__${closed}`).get()).data();
  assert.equal(Number.isFinite(sync.publishedByStudentId[S.meets.id].teacherChangedAt), true);
  assert.equal(sync.publishedByStudentId[S.meets.id].points, 50, 'what MathMaster sent is kept');
  // RIGHT: for every published student the history shows the score sent, and the absent one MathMaster's own.
  const absentHistory = (await h.asStudent(S.absent.id, 'getMyWeeklyPathHistory', {})).weeks.find((w) => w.weekKey === closed);
  assert.deepEqual([absentHistory.grade, absentHistory.gradeSource], [46.67, 'mathmaster']);
});
