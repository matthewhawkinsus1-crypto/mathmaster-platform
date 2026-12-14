/*
 * MY MATH PATH OVER WEEKS: late work after Monday's publish, several weeks of
 * growth with a winter break, and the week's edges (npm run
 * test:my-path-journey:emulator).
 *
 * Earlier weeks are this week's records made by the real callables and moved
 * back whole (journeyHarness.mjs moveWeekBack); the week's edges are the pure
 * functions the callables use, called at chosen dates (weekKeyFor, dueAtFor,
 * closedWeekKeyFor, masteryHistoryWeekKey, weeklyCompletionWindow,
 * gradeWeeklyGoal, compareMasteryGrowth). No clock is faked. RIGHT is held;
 * FINDING is today's behaviour pinned (docs/plans/2026-12-11-my-path-journey.md).
 */
import test from 'node:test';
import assert from 'node:assert/strict';

const h = await import('./journeyHarness.mjs');
const grade = await import('../../../functions/shared/weeklyPathGrade.mjs');
const history = await import('../../../functions/shared/masteryHistory.mjs');
const completion = await import('../../../functions/shared/weeklyPathCompletion.mjs');
const goalLib = await import('../../../src/platform/path/weeklyPathGoal.js');
const growthView = await import('../../../src/platform/mastery/progressPresentation.js');

const half = { id: 'jw-half', googleUserId: 'g-half' };
const long = { id: 'jw-long' };

test('late work finished after Monday\'s publish moves no number: the teacher\'s table, Classroom and the student\'s history agree', async () => {
  await h.emptyProject();
  await h.writeAll(h.classWorld([half, long]));
  const goal = (await h.freezeWeek(half.id)).goal;
  const slot = (i) => ({ weekKey: goal.weekKey, weeklySlotKey: goal.sessions[i].weeklySlotKey });
  await h.workSession(half.id, { ...slot(0), answers: Array(8).fill(true) });
  const open = await h.workSession(half.id, { ...slot(1), answers: [true, true] });
  await h.moveWeekBack([half.id], 1);
  const closed = grade.closedWeekKeyFor(Date.now());
  const first = await h.asTeacher('runWeeklyPathClassroomSyncNow', { classId: h.CLASS_ID, weekKey: closed });
  assert.deepEqual(first.results.filter((r) => r.studentId === half.id).map((r) => [r.points, r.score]), [[23.34, 46.67]]);
  // Monday 10:00 in Texas (after the 07:00 publish, inside the week's completion window): the open session is
  // finished, badly.
  const finish = await h.workSession(half.id, { weekKey: closed, weeklySlotKey: goal.sessions[1].weeklySlotKey, answers: [false, false, false, false, false, false, ...Array(30).fill(true)] });
  assert.equal(finish.sessionId, open.sessionId, 'RIGHT: the open slot session is resumed, not doubled');
  assert.equal(finish.session.status, 'completed');
  const mondayTen = Date.parse(`${grade.shiftWeekKey(closed, 1)}T16:00:00Z`);
  const window = completion.weeklyCompletionWindow(closed);
  assert.ok(mondayTen > (await h.db.collection('weeklyPathGoalSnapshots').doc(`${half.id}__${closed}`).get()).data().dueAt && mondayTen < window.end);
  await h.db.collection('pathSessions').doc(finish.sessionId).update({ completedAt: mondayTen, updatedAt: mondayTen });

  const teacher = await h.asTeacher('getTeacherWeeklyPathCompletions', { classId: h.CLASS_ID, weekKey: closed });
  // The teacher's table as the browser builds it, with the moment the server gives it for the week.
  const [panel] = goalLib.buildTeacherWeeklyView([{ studentId: half.id, goal: teacher.goalsByStudentId[half.id], completions: teacher.byStudentId[half.id], gradedAsOf: teacher.gradedAsOfByStudentId[half.id] }], { now: Date.now() });
  const studentHistory = (await h.asStudent(half.id, 'getMyWeeklyPathHistory', {})).weeks.find((w) => w.weekKey === closed);
  const [work] = h.courseWorkFor(h.COURSE_ID);
  // RIGHT (F5, fixed; the owner, 2026-12-11): one number for one student and week. The week was graded as of its
  // publish; the session finished at 10:00 Monday is in no number, and the student is told it came after. It read
  // 42.67 in the teacher's table (the late session's quality counted there and nowhere else).
  assert.deepEqual({ panel: panel.grade, history: [studentHistory.grade, studentHistory.gradeSource, studentHistory.lateCompletions, studentHistory.finishedAfterGrading], classroom: h.classroomGradeOf(work.id, half.googleUserId).assignedGrade },
    { panel: 46.67, history: [46.67, 'classroom', 0, 1], classroom: 23.34 });
  assert.equal(teacher.gradedAsOfByStudentId[half.id], first.results.find((r) => r.studentId === half.id).gradedAsOf, 'the moment the teacher\'s table uses is the one the publisher recorded');
});

test('several weeks of practice and a two-week winter break: what "this week vs 4 weeks ago" shows', async () => {
  // Weeks 5, 4 and 1 ago and this week practised; 3 and 2 ago a break. Each move takes all of the student's records
  // back, so the moves are the gaps between the weeks (5→4: 1, 4→1: 3, 1→0: 1).
  for (const [gap, answers] of [[1, [false, false, false, ...Array(8).fill(true)]], [3, Array(6).fill(true)], [1, Array(6).fill(true)]]) {
    await h.workSession(long.id, { answers });
    await h.moveWeekBack([long.id], gap);
  }
  await h.workSession(long.id, { answers: Array(6).fill(true) });
  const now = Date.now();
  const thisWeek = grade.weekKeyFor(now);
  const doc = (await h.db.collection('studentMasteryHistory').doc(long.id).get()).data();
  // RIGHT: one snapshot per week practised, none for the break, each kept.
  assert.deepEqual(Object.keys(doc.weeks).sort(), [-5, -4, -1, 0].map((n) => grade.shiftWeekKey(thisWeek, n)));
  assert.deepEqual(Object.values(doc.weeks).map((w) => w.skills[h.SKILL][0]).sort((a, b) => a - b), [80, 90, 93, 95]);
  // RIGHT: this week is compared with the snapshot standing four weeks ago.
  const growth = history.compareMasteryGrowth({ history: doc, now });
  assert.deepEqual([growth.baselineWeekKey, growth.baselineKind, growth.sameSkills.before, growth.sameSkills.after, growth.noRecentPractice],
    [grade.shiftWeekKey(thisWeek, -4), 'weeksAgo', 90, 95, false]);
  assert.equal(growthView.describeGrowthForStudent({ history: doc, now }).title, 'This week vs 4 weeks ago');
  // FINDING F8: during the break (two weeks ago, a Wednesday), with nothing practised that week or the week before,
  // the student is shown the last week they practised AS "this week", against their first week, with no "no recent
  // practice" note (noRecentPractice is only for a newest snapshot at or before four weeks back).
  const breakNow = Date.parse(`${grade.shiftWeekKey(thisWeek, -2)}T18:00:00Z`);
  const asOfBreak = { ...doc, weeks: Object.fromEntries(Object.entries(doc.weeks).filter(([k]) => k <= grade.weekKeyFor(breakNow))) };
  const during = history.compareMasteryGrowth({ history: asOfBreak, now: breakNow });
  assert.deepEqual([during.latestWeekKey, during.baselineKind, during.noRecentPractice], [grade.shiftWeekKey(thisWeek, -4), 'firstWeek', false], 'FINDING F8 pinned');
  assert.match(growthView.describeGrowthForStudent({ history: asOfBreak, now: breakNow }).title, /^This week vs the week of /);
});

test('the week\'s edges: Sunday midnight in Texas, the 2027 clock change, work across midnight', () => {
  const at = (iso) => Date.parse(iso);
  const edge = (ms) => ({
    weekKey: grade.weekKeyFor(ms),
    closed: grade.closedWeekKeyFor(ms),
    dueAt: new Date(goalLib.dueAtFor(ms, { dueDayOfWeek: 0, weekStartsOn: 1 })).toISOString(),
    masteryWeek: history.masteryHistoryWeekKey({ weeks: {}, occurredAt: ms, now: ms + 1 }),
  });
  // RIGHT: the week turns over at Monday 00:00 in Texas, and every place agrees which week a moment is in.
  assert.deepEqual(edge(at('2026-12-14T05:59:59Z')), { weekKey: '2026-12-07', closed: '2026-11-30', dueAt: '2026-12-14T05:59:59.999Z', masteryWeek: '2026-12-07' });
  assert.deepEqual(edge(at('2026-12-14T06:00:00Z')), { weekKey: '2026-12-14', closed: '2026-12-07', dueAt: '2026-12-21T05:59:59.999Z', masteryWeek: '2026-12-14' });
  // RIGHT: Monday 8 March 2027 is an ordinary week start; the clock changes Sunday 14 March 2027 at 02:00 in
  // Texas, inside the week of 8 March, whose due time follows it (23:59 CDT = 04:59Z, not 05:59Z).
  assert.deepEqual(edge(at('2027-03-08T06:00:00Z')).weekKey, '2027-03-08');
  for (const iso of ['2027-03-14T07:59:00Z', '2027-03-14T08:00:00Z', '2027-03-15T04:59:00Z']) {
    assert.deepEqual(edge(at(iso)), { weekKey: '2027-03-08', closed: '2027-03-01', dueAt: '2027-03-15T04:59:59.999Z', masteryWeek: '2027-03-08' }, iso);
  }
  assert.deepEqual(edge(at('2027-03-15T05:00:00Z')).weekKey, '2027-03-15');
  // RIGHT: the completion window (UTC midnight of the week key, eight days) holds the whole Texas week either side
  // of the change, with Monday's late work.
  const window = completion.weeklyCompletionWindow('2027-03-08');
  assert.ok(window.start <= at('2027-03-08T05:00:00Z') && window.end >= at('2027-03-15T04:59:59Z'));
  // RIGHT: a session finished at 00:10 Monday is late for the week before: completion 0 of 1, quality kept.
  const sunday = at('2026-12-14T05:59:59Z');
  const goal = { weekKey: '2026-12-07', dueAt: goalLib.dueAtFor(sunday, { dueDayOfWeek: 0, weekStartsOn: 1 }), goalSessions: 1, sessions: [{ slot: 1, weeklySlotKey: 'k1', teksCode: 'A.5A' }] };
  const graded = grade.gradeWeeklyGoal({ goal, completions: [{ status: 'completed', weekKey: '2026-12-07', weeklySlotKey: 'k1', teksCode: 'A.5A', completedAt: at('2026-12-14T06:10:00Z'), accuracy: 1 }], now: at('2026-12-14T07:00:00Z') });
  assert.deepEqual([graded.grade, graded.progress.completedOnTime, graded.progress.lateCompletions], [20, 0, 1]);
});

test('a class whose week starts on Sunday: its students\' weeks are published and have a history (F9)', async () => {
  // No screen sets a Sunday start today (normalizeWeeklyGoalConfig defaults to Monday): proven here only.
  await h.emptyProject();
  const sunday = { id: 'jw-sunday', googleUserId: 'g-sunday' };
  await h.writeAll(h.classWorld([sunday]));
  await h.writeAll([['settings/weeklyPathGoals', { byClass: { [h.CLASS_ID]: { sessions: 3, selectionMode: 'automatic', dueDayOfWeek: 6, weekStartsOn: 0 } } }]]);
  const goal = (await h.freezeWeek(sunday.id)).goal;
  assert.equal(goal.weekKey, grade.weekKeyFor(Date.now(), 0), 'the week is frozen under its Sunday key');
  assert.equal(new Date(`${goal.weekKey}T00:00:00Z`).getUTCDay(), 0);
  for (let i = 0; i < 3; i += 1) await h.workSession(sunday.id, { weekKey: goal.weekKey, weeklySlotKey: goal.sessions[i].weeklySlotKey, answers: Array(8).fill(true) });
  await h.moveWeekBack([sunday.id], 1);
  const closed = grade.closedWeekKeyFor(Date.now(), 0);
  // RIGHT (F9, fixed): sync now accepts the Sunday-start class's closed week and publishes it; it refused it, and
  // the Monday job looked for a Monday week no student had.
  const run = await h.asTeacher('runWeeklyPathClassroomSyncNow', { classId: h.CLASS_ID, weekKey: closed });
  assert.deepEqual(run.results?.map((r) => [r.studentId, r.published, r.points]), [[sunday.id, true, 50]], JSON.stringify(run));
  assert.equal((await h.asTeacher('runWeeklyPathClassroomSyncNow', { classId: h.CLASS_ID, weekKey: grade.closedWeekKeyFor(Date.now()) })).refused, 'failed-precondition', 'the Monday key is not this class\'s week');
  const history = await h.asStudent(sunday.id, 'getMyWeeklyPathHistory', {});
  assert.equal(history.currentWeekKey, grade.weekKeyFor(Date.now(), 0));
  const week = history.weeks.find((w) => w.weekKey === closed);
  assert.deepEqual([week.hasGoal, week.completed, week.grade, week.gradeSource], [true, 3, 100, 'classroom']);
});

test('active time with its switch OFF, as shipped: the browser sends seconds, and the server stores and returns none of them (F7; the lead, 2026-12-12)', async () => {
  // The browser's half of active time (usePathActiveSeconds, MyMathPathProductionContainer, pathSessionService) runs
  // whatever the switch says: it counts and sends. The switch-off ledger boxes it (c) on this test's word. With the
  // switch off, nothing of what is sent is kept on the session, nor returned by any read.
  await h.emptyProject();
  const sender = { id: 'jw-sends-seconds' };
  await h.writeAll(h.classWorld([sender]));
  assert.equal(h.pathActiveTime.recordingPathActiveTime(), false, 'off as shipped');
  const goal = (await h.freezeWeek(sender.id)).goal;
  const ACTIVE = /activeSeconds|activeCountedAt/;
  const work = await h.workSession(sender.id, { weekKey: goal.weekKey, weeklySlotKey: goal.sessions[0].weeklySlotKey, answers: Array(8).fill(true), activeSecondsPerAnswer: 600 });
  assert.ok(work.results.length > 0 && work.results.every((r) => r.submitted && !r.submitted.refused), 'every answer accepted');
  assert.equal(work.session.status, 'completed');
  // Stored: nothing on the session.
  assert.equal(ACTIVE.test(JSON.stringify(work.session)), false, JSON.stringify(Object.keys(work.session)));
  // Returned: nothing in any answer's reply, the student's week, the teacher's rows or the history.
  assert.equal(ACTIVE.test(JSON.stringify(work.results)), false);
  const mine = await h.asStudent(sender.id, 'getMyWeeklyPathCompletions', { weekKey: goal.weekKey });
  assert.equal(mine.completions.length, 1);
  assert.equal(ACTIVE.test(JSON.stringify(mine)), false);
  const teacher = await h.asTeacher('getTeacherWeeklyPathCompletions', { classId: h.CLASS_ID, weekKey: goal.weekKey });
  assert.equal(teacher.byStudentId[sender.id].length, 1);
  assert.equal(ACTIVE.test(JSON.stringify(teacher)), false);
  const history = await h.asStudent(sender.id, 'getMyWeeklyPathHistory', {});
  assert.ok(history.weeks.some((w) => w.weekKey === goal.weekKey));
  assert.equal(ACTIVE.test(JSON.stringify(history)), false);
});

/** How far ahead a count is dated so that the next answer, whenever it arrives, finds no wall clock since it. */
const DATED_AHEAD = 10 * 60000;

test('active time on My Path, with its switch on: counted per session and per week, bounded by the wall clock (F7)', async () => {
  await h.emptyProject();
  const active = { id: 'jw-active' };
  await h.writeAll(h.classWorld([active]));
  const putBack = h.pathActiveTime.standInPathActiveTimeSwitchesForTest({ record: true });
  try {
    const goal = (await h.freezeWeek(active.id)).goal;
    const startedAgo = (ms) => async (sessionId) => { await h.db.collection('pathSessions').doc(sessionId).update({ createdAt: Date.now() - ms }); };
    // Every answer after the first is counted from an instant dated after it arrives: the wall clock since the last
    // count is nothing, exactly, however slow the runner (DATED_AHEAD is far beyond one answer's round trip).
    const nothingSinceLastCount = async (sessionId) => { await h.db.collection('pathSessions').doc(sessionId).update({ activeCountedAt: Date.now() + DATED_AHEAD }); };
    // A session started ten minutes ago: the first answer claims 30 seconds, kept; the wall clock allows the next
    // answers nothing more.
    const honest = await h.workSession(active.id, { weekKey: goal.weekKey, weeklySlotKey: goal.sessions[0].weeklySlotKey, answers: Array(8).fill(true), activeSecondsPerAnswer: 30, beforeAnswers: startedAgo(10 * 60000), afterAnswer: nothingSinceLastCount });
    assert.ok(honest.results.length > 1, 'more than one answer was counted');
    assert.equal(honest.session.activeSeconds, 30);
    assert.ok(Number.isFinite(honest.session.activeCountedAt));
    // A forged claim on a session started two hours ago: the first answer is held to fifteen minutes.
    const forged = await h.workSession(active.id, { weekKey: goal.weekKey, weeklySlotKey: goal.sessions[1].weeklySlotKey, answers: Array(8).fill(true), activeSecondsPerAnswer: 999999, beforeAnswers: startedAgo(2 * 3600000), afterAnswer: nothingSinceLastCount });
    assert.equal(forged.session.activeSeconds, 900);
    // Per session in the weekly lists, and per week in the history.
    const mine = await h.asStudent(active.id, 'getMyWeeklyPathCompletions', { weekKey: goal.weekKey });
    assert.deepEqual(mine.completions.map((c) => c.activeSeconds).sort((a, b) => a - b), [30, 900]);
    const teacher = await h.asTeacher('getTeacherWeeklyPathCompletions', { classId: h.CLASS_ID, weekKey: goal.weekKey });
    assert.deepEqual(teacher.byStudentId[active.id].map((c) => c.activeSeconds).sort((a, b) => a - b), [30, 900]);
    const week = (await h.asStudent(active.id, 'getMyWeeklyPathHistory', {})).weeks.find((w) => w.weekKey === goal.weekKey);
    assert.equal(week.activeSeconds, 930);
    // A repeated submission adds nothing: the same answer sent twice.
    const again = await h.asStudent(active.id, 'submitPathResponse', { sessionId: honest.sessionId, questionInstanceId: 'any', submissionId: honest.results[0].submitted.submissionId, responsePayload: { responses: {} }, activeSeconds: 500 });
    assert.equal(again.refused ?? null, null);
    assert.equal((await h.db.collection('pathSessions').doc(honest.sessionId).get()).data().activeSeconds, 30);
  } finally {
    putBack();
  }
});

test('a forging browser cannot add active time it did not have (F7; the lead, 2026-12-11)', async () => {
  await h.emptyProject();
  const forger = { id: 'jw-forger' };
  await h.writeAll(h.classWorld([forger]));
  const putBack = h.pathActiveTime.standInPathActiveTimeSwitchesForTest({ record: true });
  try {
    const goal = (await h.freezeWeek(forger.id)).goal;
    const slot = (i) => ({ weekKey: goal.weekKey, weeklySlotKey: goal.sessions[i].weeklySlotKey });
    const startedAgo = (ms) => async (sessionId) => { await h.db.collection('pathSessions').doc(sessionId).update({ createdAt: Date.now() - ms }); };
    const seconds = async (sessionId) => (await h.db.collection('pathSessions').doc(sessionId).get()).data().activeSeconds;
    // As in the test above: every answer after the first is counted from an instant dated after it arrives.
    const nothingSinceLastCount = async (sessionId) => { await h.db.collection('pathSessions').doc(sessionId).update({ activeCountedAt: Date.now() + DATED_AHEAD }); };
    // Claims ten hours on a session started an hour ago: held to fifteen minutes, then nothing more.
    const tenHours = await h.workSession(forger.id, { ...slot(0), answers: Array(8).fill(true), activeSecondsPerAnswer: 36000, beforeAnswers: startedAgo(3600000), afterAnswer: nothingSinceLastCount });
    assert.ok(tenHours.results.length > 1, 'more than one answer was counted');
    assert.equal(tenHours.session.activeSeconds, 900);
    // Claims ten hours on a session started forty seconds ago: held to the real wall clock, read from the session's
    // own instants (the start the test dated, the first count the server stamped), so exact on any runner.
    const counted = {};
    const recent = await h.workSession(forger.id, {
      ...slot(1), answers: Array(8).fill(true), activeSecondsPerAnswer: 36000, beforeAnswers: startedAgo(40000),
      afterAnswer: async (sessionId, index) => {
        if (index === 0) Object.assign(counted, (await h.db.collection('pathSessions').doc(sessionId).get()).data());
        await nothingSinceLastCount(sessionId);
      },
    });
    const wallClock = Math.floor((counted.activeCountedAt - counted.createdAt) / 1000);
    assert.ok(wallClock >= 40 && wallClock < 900, `the wall clock, not the claim or the cap, holds it (${wallClock} s)`);
    assert.equal(counted.activeSeconds, wallClock);
    assert.equal(recent.session.activeSeconds, wallClock);
    // Claims a negative number: nothing.
    const negative = await h.workSession(forger.id, { ...slot(2), answers: Array(8).fill(true), activeSecondsPerAnswer: -500, beforeAnswers: startedAgo(600000) });
    assert.equal(negative.session.activeSeconds, 0);
    // Repeats an accepted submission with a new claim: nothing added.
    const repeat = await h.asStudent(forger.id, 'submitPathResponse', { sessionId: tenHours.sessionId, questionInstanceId: 'any', submissionId: tenHours.results[0].submitted.submissionId, responsePayload: { responses: {} }, activeSeconds: 36000 });
    assert.equal(repeat.refused ?? null, null);
    assert.equal(await seconds(tenHours.sessionId), 900);
    // Claims after the session completed: refused (no open question), nothing added.
    await h.db.collection('pathSessions').doc(tenHours.sessionId).update({ activeCountedAt: Date.now() - 3600000 });
    const after = await h.asStudent(forger.id, 'submitPathResponse', { sessionId: tenHours.sessionId, questionInstanceId: 'any', submissionId: 'forged-after-completion', responsePayload: { responses: {} }, activeSeconds: 36000 });
    assert.equal(after.refused, 'failed-precondition');
    assert.equal(await seconds(tenHours.sessionId), 900);
  } finally {
    putBack();
  }
});
