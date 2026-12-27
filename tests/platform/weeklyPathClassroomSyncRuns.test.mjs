// THE WEEKLY PATH → GOOGLE CLASSROOM SYNC, RUN (functions/mathPathFunctions.js
// runWeeklyPathClassroomSync, behind runWeeklyPathClassroomSyncNow and the
// Monday publishWeeklyPathGrades). The module as written, through the real
// firebase-functions providers, wrapped and as it was
// (tests/platform/helpers/wrappedFunctionsProof.mjs), with Google's API
// replaced by a stand-in that records every call and answers with an id.
//
// Until this fix the helper called classroomLib.getClassroomClient on
// functionsCommon's lazy loader (classroomLib is a function: classroomLib()),
// and every run for a class linked to a course threw "is not a function"
// before it reached Google.
//
// The owner (2026-12-10): publishing from the coming week only. Each Monday
// the week that just closed is published, so the first grades appear the
// Monday after the release, for the week of the release; earlier weeks are
// never sent, by the job or by "sync now". Only the preview may look at any
// week, and it writes nothing.

import test from 'node:test';
import assert from 'node:assert/strict';

import { documentDb } from './helpers/wrappedFunctionsHarness.mjs';
import { CALLERS, CURRENT, callerRequest, compareCase, stateAfter, uidOf } from './helpers/wrappedFunctionsProof.mjs';
import { scheduledPublishAt } from '../../functions/shared/weeklyPathGrade.mjs';
import { standInJobWalksNotScopedAndClaimNotRequired } from './helpers/jobWalksNotScoped.mjs';
import { standInDistrictsFromTheList } from './helpers/districtsFromTheList.mjs';

// R7 (knownDistrictsFromRecords on as shipped): nothing here holds a district's record, and these cases measure
// their own subject, not which districts are known: knownDistrictsFromRecords is stood in as off, by name, and
// every assertion is as it was (tests/platform/helpers/districtsFromTheList.mjs says where R7 as shipped is
// measured).
test.after(standInDistrictsFromTheList());

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// R6 (scopeJobWalks on as shipped): these cases measure a job's walk as it was before R6 (its queries, fields
// and pages, over records that name no district, the job's body often called outside any district's pass), not
// the scope: scopeJobWalks is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/jobWalksNotScoped.mjs says where R6 as shipped is measured).
test.after(standInJobWalksNotScopedAndClaimNotRequired());

// Monday 2026-11-30, 07:00 in Chicago: the week of 2026-11-23 has just closed;
// the week of 2026-11-30 is open; 2026-11-16 is an earlier week.
const MONDAY = Date.parse('2026-11-30T13:00:00.000Z');
const CLOSED = '2026-11-23';
const EARLIER = '2026-11-16';
const OPEN = '2026-11-30';
const TEACHER = 'teacher@example.com';
const googleCalls = [];
/** Google's API, any call: recorded, answered with an id and the student's submission. */
const google = (path = []) => new Proxy(function stub() {}, {
  get: (target, key) => (key === 'then' ? undefined : google([...path, String(key)])),
  apply: (target, self, args) => {
    googleCalls.push([path.join('.'), structuredClone(args[0] ?? null)]);
    return Promise.resolve({ data: { id: `google-${googleCalls.length}`, studentSubmissions: [{ id: 'submission-ada', userId: 'g-ada', state: 'CREATED' }] } });
  },
});
const MATH_PATH = {
  file: 'mathPathFunctions.js',
  nowMs: MONDAY,
  fresh: true,
  load: { standIns: { './lib/classroom': (real) => ({ ...real, getClassroomClient: async (teacherUid) => { googleCalls.push(['getClassroomClient', teacherUid]); return google(); } }) } },
};
const week = (weekKey, dueAt) => ({
  [`weeklyPathGoalSnapshots/u-ada__${weekKey}`]: {
    studentId: 'u-ada', classId: 'c1', weekKey, dueAt: Date.parse(dueAt), goalSessions: 1, requestedSessions: 1,
    sessions: [{ slot: 1, teksCode: 'A.2A', weeklySlotKey: 'k1', status: 'notStarted' }],
  },
});
const BASE = Object.freeze({
  'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER, course: 'algebra1' },
  'grades/u-ada': { classId: 'c1', firstName: 'Ada', lastName: 'Lovelace', assignedTeacherEmail: TEACHER, course: 'algebra1', googleUserId: 'g-ada' },
  ...week(EARLIER, '2026-11-21T05:59:00.000Z'),
  ...week(CLOSED, '2026-11-28T05:59:00.000Z'),
  ...week(OPEN, '2026-12-05T05:59:00.000Z'),
});
const GOOGLE_WRITE = /\.(create|patch|return)$/;

/** The class with publishing turned on by its teacher, and linked to a Classroom course. */
const linkedClass = async () => {
  const on = await stateAfter(MATH_PATH, 'setWeeklyPathClassroomSync', { data: { classId: 'c1', enabled: true, maxPoints: 100 }, auth: CALLERS.teacher }, BASE);
  assert.ok(on.outcome.answered);
  return { ...on.seed, 'classroomCourseMappings/m1': { classId: 'c1', courseId: 'course-1', teacherUid: uidOf('teacher') } };
};
const syncNow = (linked, weekKey, dryRun) => {
  googleCalls.length = 0;
  const name = 'runWeeklyPathClassroomSyncNow';
  return compareCase(MATH_PATH, name, { data: { classId: 'c1', weekKey, dryRun }, auth: CALLERS.teacher, rawRequest: { headers: {} } }, () => documentDb(linked), callerRequest(name, CALLERS.teacher), `${name}, ${weekKey}, dryRun ${dryRun}`, { extra: () => googleCalls.splice(0) });
};

test('sync now publishes the week that has just closed: its course work, the grade posted and returned, the run recorded', async () => {
  const synced = await syncNow(await linkedClass(), CLOSED, false);
  assert.equal(synced.outcome.answered.ok, true);
  assert.equal(synced.outcome.answered.createdCourseWork, true);
  // Graded as of the Monday job's time for the week, 07:00 in Texas (F5, docs/plans/2026-12-11-my-path-journey.md).
  assert.deepEqual(synced.outcome.answered.results, [{ studentId: 'u-ada', published: true, score: 0, points: 0, courseWorkId: 'google-3', gradedAsOf: scheduledPublishAt(CLOSED) }]);
  assert.equal(new Date(scheduledPublishAt(CLOSED)).toISOString(), '2026-11-30T13:00:00.000Z');
  assert.deepEqual(synced.extra.slice(0, 3).map(([call]) => call), ['getClassroomClient', 'courses.courseWork.list', 'courses.courseWork.create']);
  const created = synced.extra.find(([call]) => call === 'courses.courseWork.create')[1];
  assert.equal(created.courseId, 'course-1');
  assert.match(created.requestBody.title, /week of Nov 23/);
  assert.ok(synced.extra.some(([call]) => /studentSubmissions\.patch$/.test(call)), 'the grade is patched');
  assert.ok(synced.extra.some(([call]) => /studentSubmissions\.return$/.test(call)), 'and returned');
  const record = synced.after.find(([path]) => path === `weeklyPathClassroomSyncs/c1__${CLOSED}`);
  assert.ok(record, 'the run is recorded');
  assert.equal(record[1].lastPublishedCount, 1);
});

test('sync now refuses an earlier week and the open week: nothing written, nothing sent to Google', async () => {
  const linked = await linkedClass();
  const before = documentDb(linked).dump();
  for (const weekKey of [EARLIER, OPEN]) {
    // eslint-disable-next-line no-await-in-loop
    const refused = await syncNow(linked, weekKey, false);
    assert.equal(refused.outcome.failed?.code, 'failed-precondition', weekKey);
    assert.match(refused.outcome.failed.message, /only for the week that has just closed/);
    assert.deepEqual(refused.after, before, `${weekKey}: nothing written`);
    assert.deepEqual(refused.extra, [], `${weekKey}: Google not even asked`);
    assert.equal(refused.wrote, false);
  }
});

test('the preview looks at any week, an earlier one included, and writes nothing anywhere', async () => {
  const linked = await linkedClass();
  for (const weekKey of [EARLIER, CLOSED, OPEN]) {
    // eslint-disable-next-line no-await-in-loop
    const preview = await syncNow(linked, weekKey, true);
    assert.equal(preview.outcome.answered.ok, true, weekKey);
    assert.equal(preview.outcome.answered.dryRun, true, weekKey);
    assert.equal(preview.wrote, false, `${weekKey}: nothing written`);
    assert.deepEqual(preview.extra.filter(([call]) => GOOGLE_WRITE.test(call)), [], `${weekKey}: no Google write`);
    assert.deepEqual(preview.extra.map(([call]) => call), ['getClassroomClient', 'courses.courseWork.list'], weekKey);
  }
});

test('the Monday job publishes the week that just closed and no other', async () => {
  const linked = await linkedClass();
  googleCalls.length = 0;
  const name = 'publishWeeklyPathGrades';
  const ran = await compareCase(MATH_PATH, name, { scheduleTime: '2026-11-30T13:00:00.000Z' }, () => documentDb(linked), { district: CURRENT, name, unknownDistrict: false }, `${name}, a linked class`, { extra: () => googleCalls.splice(0) });
  assert.equal(ran.outcome.failed, undefined);
  const created = ran.extra.filter(([call]) => call === 'courses.courseWork.create').map(([, request]) => request.requestBody.title);
  assert.equal(created.length, 1);
  assert.match(created[0], /week of Nov 23/);
  assert.deepEqual(ran.after.map(([path]) => path).filter((path) => path.startsWith('weeklyPathClassroomSyncs/')), [`weeklyPathClassroomSyncs/c1__${CLOSED}`]);
});
