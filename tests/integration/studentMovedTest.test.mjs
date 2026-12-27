/*
 * A STUDENT WHO CHANGES TEACHER WITH A TEST UNFINISHED OR NOT RELEASED.
 *
 * Their teacher now may open and change that student's Test, and only that
 * student's. The teacher they had no longer sees it, names them or changes it,
 * and can still release the Test to the whole class. The proctor monitor and a
 * Live Challenge's names follow the same rule. Real callables; made-up people.
 */
import test, { after, afterEach, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';

import { certAssignment, certFamilies } from '../fixtures/testCycleCertificationFixture.mjs';
import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import {
  db, fns, refusal, repo, teacherRequest, OTHER_TEACHER_EMAIL, TEACHER_EMAIL,
} from './testCycleCertificationHarness.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { seedCurrentDistrictRecord } from './support/currentDistrictRecord.mjs';

const CLASS_A = 'movedtest-class-a';
const CLASS_B = 'movedtest-class-b';
const CLASS_NOT_ON_IT = 'movedtest-class-not-on-it'; // the Test's teacher teaches it too; the Test is not for it
const CLASSES = { [CLASS_A]: TEACHER_EMAIL, [CLASS_B]: OTHER_TEACHER_EMAIL, [CLASS_NOT_ON_IT]: TEACHER_EMAIL };
const STAYS = 'MOVEDTEST_STAYS';
const MOVED = 'MOVEDTEST_MOVED';
const OF_B = 'MOVEDTEST_OF_B';
const NOT_STARTED = 'MOVEDTEST_NOT_STARTED';
const NOT_GIVEN_IT = 'MOVEDTEST_NOT_GIVEN_IT';
const STUDENTS = [STAYS, MOVED, OF_B, NOT_STARTED, NOT_GIVEN_IT];
const TEST = 'movedtest-test';
const ROOM = 'movedtest-room';
// This suite's own copy of the made-up question families: the suites share one emulator.
const PREFIX = 'movedtest_';
const recordPath = (id) => `testCycleRecords/${TEST}__${id}`;
const sessionId = (id) => `movedtest-session-${id}`;
const practiceId = (id) => `movedtest-practice-${id}`;
const asA = (data) => teacherRequest({ assignmentId: TEST, ...data });
const asB = (data) => teacherRequest({ assignmentId: TEST, ...data }, OTHER_TEACHER_EMAIL);
const asAdmin = (data) => {
  const request = teacherRequest({ assignmentId: TEST, ...data }, ROOT_ADMIN_EMAIL);
  Object.assign(request.auth.token, { rootAdmin: true, admin: true, email_verified: true });
  return request;
};
const refused = async (call, pattern = /another teacher now/) => {
  const error = await refusal(call);
  assert.equal(error?.code, 'permission-denied', error?.message || 'it was allowed');
  assert.match(error.message, pattern);
};
const read = async (id) => (await db.doc(recordPath(id)).get()).data();
const roster = (id, classId) => db.doc(`grades/${id}`).set({
  firstName: 'Made', lastName: `Up ${id}`, classId, classPeriod: 'Period 1', assignedTeacherEmail: CLASSES[classId], status: 'active', gradesByAssignment: {},
});
const record = (id, classId, extra = {}) => db.doc(recordPath(id)).set({
  assignmentId: TEST, studentId: id, classId, openedInClassId: classId,
  test: { examSessionId: sessionId(id), state: 'submitted', attempt: 1, answeredQuestions: 1, totalQuestions: 1, submittedAt: Date.now() }, ...extra,
});
const session = (id, extra = {}) => db.doc(`examSessions/${sessionId(id)}`).set({
  examSessionId: sessionId(id), studentId: id, classId: CLASS_A, classPeriod: 'Period 1', examType: 'courseTest', title: 'Made-up Test',
  status: 'submitted', requiredQuestions: 1, timeLimitSeconds: null, addedTimeSeconds: 0, feedbackReleased: false, violationCount: 0,
  summary: { completedQuestions: 1, correctQuestions: 0 }, responses: {}, usedQuestionIds: [], createdBy: `uid-${TEACHER_EMAIL}`, submittedAt: Date.now(),
  courseTest: { assignmentId: TEST, cycleStage: 'test', attempt: 1, recordId: `${TEST}__${id}` }, issuancePlan: { entries: [] }, ...extra,
});
const practice = (id) => db.doc(`examSessions/${practiceId(id)}`).set({
  examSessionId: practiceId(id), studentId: id, classPeriod: 'Period 1', examType: 'act', title: 'Made-up practice', status: 'in_progress', startedAt: Date.now(),
  requiredQuestions: 2, timeLimitSeconds: 3600, addedTimeSeconds: 0, feedbackReleased: false, violationCount: 0, summary: {}, responses: {},
  usedQuestionIds: [], createdBy: `uid-${TEACHER_EMAIL}`,
});
const listed = async (request) => new Set((await fns.listProctorExamSessions.run(request)).sessions.map((row) => row.examSessionId));

// The scheduled job runs for the districts the records name (release R7).
before(() => seedCurrentDistrictRecord(db));
before(() => Promise.all(certFamilies({ prefix: PREFIX }).map((family) => db.doc(`pathQuestionBank/${family.id}`).set(family))));
after(() => Promise.all(certFamilies({ prefix: PREFIX }).map((family) => db.doc(`pathQuestionBank/${family.id}`).delete())));
beforeEach(async () => {
  for (const [id, teacherOfRecord] of Object.entries(CLASSES)) {
    // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
    await db.doc(`classes/${id}`).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: id, period: 'Period 1', course: 'algebra1', teacherOfRecord, status: 'active' });
  }
  await db.doc(`assignments/${TEST}`).set(certAssignment({ classIds: [CLASS_A], prefix: PREFIX, assignmentId: TEST }));
  await roster(STAYS, CLASS_A);
  await roster(MOVED, CLASS_B);
  await roster(OF_B, CLASS_B);
  for (const id of [STAYS, MOVED]) { await record(id, CLASS_A); await session(id); }
});
afterEach(async () => {
  const operations = await db.collection('testCycleOperations').where('assignmentId', '==', TEST).get();
  const sessions = await db.collection('examSessions').where('studentId', 'in', STUDENTS).get();
  await Promise.all([
    ...sessions.docs.map((doc) => doc.ref.path),
    ...Object.keys(CLASSES).map((id) => `classes/${id}`), `assignments/${TEST}`, `liveChallengeRooms/${ROOM}`,
    ...STUDENTS.flatMap((id) => [`grades/${id}`, recordPath(id), `examSessions/${sessionId(id)}`, `examSessions/${practiceId(id)}`, `liveChallengePrivate/${ROOM}/players/${id}`]),
    ...operations.docs.map((doc) => doc.ref.path),
  ].map((where) => db.recursiveDelete(db.doc(where))));
});

const ONE_STUDENT = {
  getTeacherTestCyclePlans: {},
  teacherTestCycleAction: { action: 'waiveReview' },
  adjustTestCycleGrade: { clear: true },
  setTestCycleReducedItems: { excusedSlotIds: [] },
  updateTestCycleAvailability: { action: 'setStudentFollowUpClose', closesAt: null },
};

test('one student\'s Test: their teacher now, never the one they had', async () => {
  for (const [name, data] of Object.entries(ONE_STUDENT)) {
    const before = JSON.stringify(await read(MOVED));
    await refused(fns[name].run(asA({ studentId: MOVED, ...data })));
    assert.equal(JSON.stringify(await read(MOVED)), before, `${name} changed something for the former teacher`);
    const answers = [await refusal(fns[name].run(asB({ studentId: MOVED, ...data }))), await refusal(fns[name].run(asA({ studentId: STAYS, ...data }))), await refusal(fns[name].run(asAdmin({ studentId: MOVED, ...data })))];
    answers.forEach((error) => assert.notEqual(error?.code, 'permission-denied', `${name}: ${error?.message}`));
  }
  assert.equal((await read(MOVED)).teacherControls.reviewWaived, true, 'the action really ran for the teacher they have now');
});

test('that opens one student to the new teacher, and nothing else of the Test', async () => {
  const theirs = /teacher of record|do not teach/;
  for (const [name, data] of Object.entries(ONE_STUDENT)) await refused(fns[name].run(asB({ studentId: STAYS, ...data })), theirs);
  // Their own student with no record on this Test is not on it.
  await refused(fns.teacherTestCycleAction.run(asB({ studentId: OF_B, action: 'waiveReview' })), theirs);
  assert.equal(await read(OF_B), undefined);
  await refused(fns.updateTestCycleAvailability.run(asB({ studentId: MOVED, action: 'setTestPolicy', policy: 'anytime' })), theirs);
  await refused(fns.releaseTestCycleResults.run(asB({ studentIds: [MOVED] })), theirs);
  await refused(fns.listTeacherTestCycleRecords.run(asB()), theirs);
  await refused(fns.releaseTestCycleAnswers.run(asB({ stage: 'test' })), theirs);
});

test('a teacher\'s own student the Test was never given to is refused, and gets no record of it', async () => {
  await roster(NOT_GIVEN_IT, CLASS_NOT_ON_IT);
  await roster(NOT_STARTED, CLASS_A);
  // A record is itself what lets a student in, so none of these may write one.
  const written = async (id) => {
    const found = await Promise.all(['testCycleRecords', 'testCycleCorrectionPlans', 'testCycleRetestPlans', 'examSessions', 'testCycleOperations']
      .map((name) => db.collection(name).where('studentId', '==', id).get()));
    return found.flatMap((answer) => answer.docs.map((doc) => doc.ref.path));
  };
  const calls = [...Object.entries(ONE_STUDENT), ['updateTestCycleAvailability', { action: 'reopenStudentTest', opensAt: Date.now(), closesAt: Date.now() + 3600000 }]];
  for (const [name, data] of calls) {
    const label = `${name} ${data.action || ''}`;
    for (const as of [asA, asAdmin]) await refused(fns[name].run(as({ studentId: NOT_GIVEN_IT, ...data })), /^That student is not assigned this Test Cycle\.$/);
    assert.deepEqual(await written(NOT_GIVEN_IT), [], `${label} wrote something`);
    // The same call for a student of a class the Test is for, with no record yet either.
    await db.recursiveDelete(db.doc(recordPath(NOT_STARTED)));
    const error = await refusal(fns[name].run(asA({ studentId: NOT_STARTED, ...data })));
    assert.equal(error, null, `${label}: ${error?.message}`);
  }
  await fns.teacherTestCycleAction.run(asA({ studentId: NOT_STARTED, action: 'waiveReview' }));
  assert.equal((await read(NOT_STARTED)).teacherControls.reviewWaived, true, 'the action really ran for the student who is on it');
});

test('releasing to the class reaches the student who moved and does not name them', async () => {
  await refused(fns.releaseTestCycleResults.run(asA({ studentIds: [MOVED] })));
  assert.equal((await db.doc(`examSessions/${sessionId(MOVED)}`).get()).data().feedbackReleased, false);
  const answer = await fns.releaseTestCycleResults.run(asA({}));
  assert.equal(answer.released, 2, JSON.stringify(answer));
  assert.deepEqual(answer.releasedStudentIds, [STAYS]);
  assert.doesNotMatch(JSON.stringify(answer), new RegExp(MOVED));
  assert.equal((await read(MOVED)).test.state, 'released');
});

test('nor is a student who moved named when their release does not go through', async () => {
  await db.doc(`examSessions/${sessionId(MOVED)}`).delete();
  const answer = await fns.releaseTestCycleResults.run(asA({}));
  assert.deepEqual(answer.releasedStudentIds, [STAYS]);
  assert.deepEqual(answer.skipped, []);
});

test('the proctor monitor lists and acts for the teacher a student has now, whatever class the Test names and whoever set it', async () => {
  await session(MOVED, { status: 'in_progress', startedAt: Date.now(), timeLimitSeconds: 3600 });
  await practice(MOVED);
  await practice(STAYS);
  const [a, b, admin] = [await listed(asA()), await listed(asB()), await listed(asAdmin())];
  for (const id of [sessionId(MOVED), practiceId(MOVED)]) {
    assert.equal(a.has(id), false, `the former teacher still sees ${id}`);
    assert.equal(b.has(id), true, `the teacher now does not see ${id}`);
    assert.equal(admin.has(id), true);
    await refused(fns.proctorExamAction.run(asA({ examSessionId: id, action: 'lock' })), /teacher now/);
    const answer = await fns.proctorExamAction.run(asB({ examSessionId: id, action: 'extendTime', minutes: 5 }));
    assert.equal(answer.session.addedTimeSeconds ?? 300, 300);
    assert.equal((await db.doc(`examSessions/${id}`).get()).data().addedTimeSeconds, 300);
  }
  assert.equal(a.has(sessionId(STAYS)) && a.has(practiceId(STAYS)), true);
  assert.equal(b.has(sessionId(STAYS)) || b.has(practiceId(STAYS)), false);
});

test('an unreleased Test of a student who moved is listed for their teacher now beyond the monitor\'s first 200', async () => {
  const batch = db.batch();
  const ids = Array.from({ length: 205 }, (_, index) => `AA-movedtest-fill-${String(index).padStart(3, '0')}`);
  ids.forEach((id) => batch.set(db.doc(`examSessions/${id}`), { examSessionId: id, studentId: 'nobody', examType: 'courseTest', classId: 'none' }));
  await batch.commit();
  try {
    assert.equal((await listed(asB({ examType: 'courseTest' }))).has(sessionId(MOVED)), true);
    await db.doc(`examSessions/${sessionId(MOVED)}`).update({ feedbackReleased: true });
    assert.equal((await listed(asA({ examType: 'courseTest' }))).has(sessionId(MOVED)), false, 'found by the class, still not the former teacher\'s');
  } finally {
    const clear = db.batch();
    ids.forEach((id) => clear.delete(db.doc(`examSessions/${id}`)));
    await clear.commit();
  }
});

test('the Test\'s table shows the students the teacher has now, and still counts everyone a release reaches', async () => {
  const table = await fns.listTeacherTestCycleRecords.run(asA());
  assert.deepEqual(table.rows.map((row) => row.studentId), [STAYS]);
  assert.equal(table.audience.studentCount, 1);
  assert.equal(table.readyToRelease.test, 2, 'releasing to the class reaches both');
  assert.doesNotMatch(JSON.stringify(table), new RegExp(MOVED));
  assert.deepEqual((await fns.listTeacherTestCycleRecords.run(asAdmin())).rows.map((row) => row.studentId).sort(), [MOVED, STAYS].sort());
  // Added by the administrator from another teacher's class: on this Test by a decision made now.
  await db.doc(recordPath(MOVED)).update({ openedInClassId: CLASS_B, classId: CLASS_B, audience: { individual: true, withClassId: CLASS_A, addedBy: ROOT_ADMIN_EMAIL, classTeacher: OTHER_TEACHER_EMAIL } });
  assert.deepEqual((await fns.listTeacherTestCycleRecords.run(asA())).rows.map((row) => row.studentId).sort(), [MOVED, STAYS].sort());
});

test('a student who moved and is still testing is a number to the class\'s teacher, who can still release the answers', async () => {
  const testing = { examSessionId: sessionId(MOVED), state: 'inProgress', attempt: 1, answeredQuestions: 0, totalQuestions: 1 };
  await db.doc(recordPath(MOVED)).update({ test: testing });
  await db.doc(recordPath(STAYS)).update({ test: { ...testing, examSessionId: sessionId(STAYS) } });
  const held = async (request) => (await fns.listTeacherTestCycleRecords.run(request)).answersRelease.test;
  const mine = await held(asA());
  assert.deepEqual([mine.stillTestingIds, mine.stillTestingMoved, mine.stillTesting, mine.confirmKeys.length], [[STAYS], 1, 2, 1]);
  assert.doesNotMatch(JSON.stringify(mine), new RegExp(MOVED));
  const all = await held(asAdmin());
  assert.deepEqual([all.stillTestingIds.length, all.stillTestingMoved, all.confirmKeys.length], [2, 0, 2]);

  const release = (data) => fns.releaseTestCycleAnswers.run(asA({ stage: 'test', confirmed: mine.confirmKeys, ...data }));
  const untold = await refusal(release({}));
  assert.equal(untold?.code, 'failed-precondition');
  assert.match(untold.message, /^1 student who has another teacher now is still testing\./);
  const unnamed = await refusal(release({ confirmed: [], confirmedMoved: 5 }));
  assert.match(unnamed?.message || '', /1 student who is still testing was not on the list/, 'a number never stands in for a student who is theirs');
  assert.equal((await release({ confirmedMoved: 1 })).covered, 2);
  assert.equal((await held(asA())).released, true);
  await db.doc(`testCycleAnswerReleases/${TEST}`).delete();
});

test('a class-wide action leaves a student who moved as they are, and its account does not name them', async () => {
  await db.doc(recordPath(MOVED)).update({ audience: { individual: true, withClassId: CLASS_A, addedBy: TEACHER_EMAIL } });
  const everyone = await fns.runTestCycleBulkAction.run(asA({ action: 'waiveReview', operationId: 'movedtest-everyone', scope: { kind: 'all' } }));
  assert.deepEqual(everyone.results.map((entry) => entry.studentId), [STAYS]);
  assert.equal(everyone.counts.total, 1);
  const picked = await fns.runTestCycleBulkAction.run(asA({ action: 'waiveReview', operationId: 'movedtest-picked', scope: { kind: 'students', studentIds: [MOVED, STAYS, 'MOVEDTEST_NOBODY'] } }));
  assert.equal(picked.counts.notEligible, 2);
  assert.deepEqual(picked.notEligible.map((entry) => entry.studentId), ['MOVEDTEST_NOBODY'], 'an id that was never on the Test is still accounted for');
  assert.notEqual((await read(MOVED)).teacherControls?.reviewWaived, true);
  const stored = await fns.getTestCycleOperation.run(asA({ operationId: 'movedtest-picked' }));
  const [listedOperation] = (await fns.listTeacherTestCycleRecords.run(asA())).operations;
  for (const view of [picked, stored, listedOperation]) assert.doesNotMatch(JSON.stringify(view), new RegExp(MOVED));
  assert.match(JSON.stringify(await fns.getTestCycleOperation.run(asAdmin({ operationId: 'movedtest-picked' }))), new RegExp(MOVED));
});

test('a teacher who added a student to their Test does not keep them when they move; the administrator\'s choice stands', async () => {
  const added = (addedBy, classId) => record(MOVED, classId, { audience: { individual: true, withClassId: CLASS_A, addedBy, classTeacher: CLASSES[classId] } });
  const act = () => fns.teacherTestCycleAction.run(asA({ studentId: MOVED, action: 'waiveReview' }));
  await added(TEACHER_EMAIL, CLASS_A);
  await refused(act());
  await added(TEACHER_EMAIL, CLASS_B);
  await refused(act());
  await added(ROOT_ADMIN_EMAIL, CLASS_A);
  await refused(act());
  await added(ROOT_ADMIN_EMAIL, CLASS_B);
  assert.equal((await act()).success, true);
});

test('a student the administrator added from a class the teacher had then is not theirs once that class is handed over', async () => {
  const CLASS_C = 'movedtest-class-c';
  const mine = async () => (await fns.listTeacherTestCycleRecords.run(asA())).rows.map((row) => row.studentId).sort();
  const act = () => fns.teacherTestCycleAction.run(asA({ studentId: MOVED, action: 'waiveReview' }));
  const classC = (teacherOfRecord) => db.doc(`classes/${CLASS_C}`).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: CLASS_C, period: 'Period 3', course: 'algebra1', teacherOfRecord, status: 'active' });
  const add = async () => {
    await db.doc(recordPath(MOVED)).delete();
    await db.doc(`grades/${MOVED}`).set({ firstName: 'Made', lastName: 'Up Moved', classId: CLASS_C, assignedTeacherEmail: 'set-below', status: 'active', gradesByAssignment: {} });
    const result = await fns.updateTestCycleAudience.run(asAdmin({ addStudentIds: [MOVED], sitsWithClassId: CLASS_A }));
    assert.equal(result.counts.studentsAdded, 1);
  };
  try {
    // From teacher A's other class, handed to teacher B afterwards.
    await classC(TEACHER_EMAIL);
    await add();
    assert.equal((await read(MOVED)).audience.classTeacher, TEACHER_EMAIL);
    assert.deepEqual(await mine(), [MOVED, STAYS].sort(), 'while they teach the student');
    await classC(OTHER_TEACHER_EMAIL);
    assert.deepEqual(await mine(), [STAYS]);
    await refused(act());

    // From teacher B's class: the administrator chose to give this teacher the student.
    await add();
    assert.equal((await read(MOVED)).audience.classTeacher, OTHER_TEACHER_EMAIL);
    assert.deepEqual(await mine(), [MOVED, STAYS].sort());
    // Kept when the record is written again, and no answer about the Test says who.
    await db.doc(recordPath(MOVED)).update({ 'audience.taughtSince': ['third.teacher@example.test'] });
    const acted = await act();
    assert.equal(acted.success, true);
    const table = await fns.listTeacherTestCycleRecords.run(asA());
    // The row names its class's teacher, as the server writes it: R2 refuses the student's own request otherwise.
    await db.doc(`grades/${MOVED}`).update({ assignedTeacherEmail: OTHER_TEACHER_EMAIL });
    const own = await fns.getStudentTestCycle.run({ auth: { uid: `student:${MOVED}`, token: { role: 'student', studentId: MOVED } }, data: { assignmentId: TEST }, rawRequest: { headers: {} } });
    for (const answer of [acted, table, own]) assert.doesNotMatch(JSON.stringify(answer), new RegExp(`classTeacher|taughtSince|${OTHER_TEACHER_EMAIL}|third.teacher@example.test`));
    assert.equal((await read(MOVED)).audience.classTeacher, OTHER_TEACHER_EMAIL);

    // The student joins this teacher's class, then leaves it: a former teacher keeps nothing.
    await db.doc(recordPath(MOVED)).update({ 'audience.taughtSince': [] });
    const others = await read(MOVED);
    const moveTo = (classId) => fns.setStudentClass.run(asAdmin({ studentId: MOVED, classId }));
    await moveTo(CLASS_A);
    assert.deepEqual((await read(MOVED)).audience, { ...others.audience, taughtSince: [TEACHER_EMAIL] });
    assert.deepEqual(await mine(), [MOVED, STAYS].sort(), 'while they teach the student');
    assert.equal((await act()).success, true);
    await moveTo(CLASS_B);
    assert.deepEqual((await read(MOVED)).audience.taughtSince, [TEACHER_EMAIL], 'kept when the record is written again');
    assert.deepEqual(await mine(), [STAYS]);
    await refused(act());
    // The move is long done, and their teacher now saves the Test: the note is in what is saved.
    await db.doc(`accessMoves/${MOVED}`).delete();
    assert.equal((await fns.teacherTestCycleAction.run(asB({ studentId: MOVED, action: 'waiveReview' }))).success, true, 'their teacher now');
    assert.deepEqual((await read(MOVED)).audience.taughtSince, [TEACHER_EMAIL]);
    assert.deepEqual(await mine(), [STAYS]);
    await refused(act());

    // With this teacher only until the next move, and no pass ran in between: the job still says so.
    await add();
    await moveTo(CLASS_B);
    const { commitRosterMove, runAccessMove } = createRequire(import.meta.url)(path.join(repo, 'functions/lib/accessMoves.js'));
    const row = db.doc(`grades/${MOVED}`);
    await commitRosterMove(db, row, { classId: CLASS_A, assignedTeacherEmail: TEACHER_EMAIL }, { teacher: TEACHER_EMAIL });
    await commitRosterMove(db, row, { classId: CLASS_B, assignedTeacherEmail: OTHER_TEACHER_EMAIL }, { teacher: OTHER_TEACHER_EMAIL });
    assert.deepEqual((await db.doc(`accessMoves/${MOVED}`).get()).data().taughtBy.toSorted(), [OTHER_TEACHER_EMAIL, TEACHER_EMAIL].sort());
    assert.equal((await runAccessMove(db, MOVED, { rewrite: () => ({}) })).outcome, 'rewritten', 'the job is there for the pass that follows');
    await db.doc(`accessMoves/${MOVED}`).update({ nextAtMs: 0 });
    await fns.finishAccessMoves.run({});
    assert.deepEqual((await read(MOVED)).audience.taughtSince, [TEACHER_EMAIL]);
    assert.deepEqual(await mine(), [STAYS]);
    await db.doc(`accessMoves/${MOVED}`).delete();

    // A move to a third teacher, never this one's student: the administrator's decision stands.
    await add();
    await db.doc('classes/movedtest-class-d').set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: 'D', period: 'Period 4', course: 'algebra1', teacherOfRecord: 'third.teacher@example.test', status: 'active' });
    await moveTo('movedtest-class-d');
    assert.deepEqual((await read(MOVED)).audience.taughtSince, ['third.teacher@example.test']);
    assert.deepEqual(await mine(), [MOVED, STAYS].sort());

    // A record that does not say who taught them when they were added: no exception.
    await db.doc(recordPath(MOVED)).update({ audience: { individual: true, withClassId: CLASS_A, addedBy: ROOT_ADMIN_EMAIL, addedAt: Date.now() } });
    assert.deepEqual(await mine(), [STAYS]);
  } finally {
    await Promise.all([`classes/${CLASS_C}`, 'classes/movedtest-class-d', `accessMoves/${MOVED}`].map((where) => db.doc(where).delete()));
  }
});

test('opening Test sessions for named students leaves out one who moved', async () => {
  await db.doc(recordPath(MOVED)).set({ assignmentId: TEST, studentId: MOVED, classId: CLASS_A, audience: { individual: true, addedBy: TEACHER_EMAIL } });
  await db.doc(`grades/${MOVED}`).update({ [`testCycleGrades.${TEST}`]: { individuallyAssigned: true } });
  await db.doc(recordPath(STAYS)).delete();
  assert.equal((await fns.assignTestCycleSessions.run(asA({ studentIds: [STAYS, MOVED] }))).createdSessions, 1);
  assert.equal((await read(MOVED)).test?.examSessionId, undefined);
  const error = await refusal(fns.assignTestCycleSessions.run(asA({ studentIds: [MOVED] })));
  assert.equal(error?.code, 'failed-precondition');
  assert.match(error.message, /No eligible students/);
});

test('a Live Challenge\'s host is given real names only of students they teach now', async () => {
  await db.doc(`liveChallengeRooms/${ROOM}`).set({ teacherEmail: TEACHER_EMAIL, classId: CLASS_A, status: 'running' });
  for (const id of [STAYS, MOVED]) {
    await db.doc(`liveChallengePrivate/${ROOM}/players/${id}`).set({ studentId: id, playerKey: `key-${id}`, alias: `Hawk ${id === STAYS ? 1 : 2}`, joined: true });
  }
  const names = async (request) => Object.fromEntries((await fns.getLiveChallengeHostRoster.run(request)).players.map((player) => [player.playerKey, [player.name, player.alias]]));
  const a = await names(asA({ roomId: ROOM }));
  assert.match(a[`key-${STAYS}`][0], /Made/);
  assert.deepEqual(a[`key-${MOVED}`], ['', 'Hawk 2']);
  assert.match((await names(asAdmin({ roomId: ROOM })))[`key-${MOVED}`][0], /Made/);
});

test('a finished Live Challenge\'s report leaves out a student who moved; the class totals and the stored report stay', async () => {
  await db.doc(`liveChallengeRooms/${ROOM}`).set({ teacherEmail: TEACHER_EMAIL, classId: CLASS_A, status: 'finished' });
  const where = db.doc(`liveChallengeReports/${ROOM}`);
  const ask = async (request) => (await fns.getLiveChallengeHostRoster.run(request)).report;
  const asking = (as) => as({ roomId: ROOM, report: true });
  try {
    assert.equal(await ask(asking(asA)), null, 'not written yet');
    const row = (studentId) => ({ studentId, alias: `Game name of ${studentId}`, joined: true, score: 1 });
    const stored = {
      roomId: ROOM, teacherEmail: TEACHER_EMAIL, classId: CLASS_A, status: 'finished', finishedAt: new Date(1000), createdAt: new Date(1000),
      studentIds: [STAYS, MOVED], playedCount: 2, eligibleCount: 2, classAccuracyPercent: 50,
      players: [row(STAYS), row(MOVED)], neverJoined: [row(MOVED)], lineGraph: { accuracyPercent: 50, players: [row(MOVED), row(STAYS)] },
    };
    await where.set(stored);
    const mine = await ask(asking(asA));
    assert.doesNotMatch(JSON.stringify(mine), new RegExp(MOVED));
    assert.deepEqual([mine.players, mine.neverJoined, mine.lineGraph.players].map((rows) => rows.map((entry) => entry.studentId)), [[STAYS], [], [STAYS]]);
    assert.deepEqual([mine.playedCount, mine.classAccuracyPercent, mine.finishedAt], [2, 50, 1000]);
    assert.equal((await ask(asking(asAdmin))).players.length, 2);
    assert.equal((await where.get()).data().players.length, 2);
    assert.equal((await refusal(fns.getLiveChallengeHostRoster.run(asking(asB))))?.code, 'permission-denied');
  } finally {
    await where.delete();
  }
});
