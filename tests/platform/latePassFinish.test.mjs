// LP2: "I'm done with this Late Pass" (owner, 2026-12-18, "Build finishLatePass";
// docs/plans/2026-12-18-five-classroom-faults.md, section 2).
//
// finishLatePass({ assignmentId }): the signed-in student ends their own open
// window now. One transaction: the use (windowEndsAt = now, finishedEarlyAt,
// originalWindowEndsAt), the override (lateDueAt = now, change latePassFinished),
// the shared copy while it is mirrored, the staff history line. After it, the
// Google Classroom return is queued at once and the old pending final retired.
// Behind LATE_PASS_FINISH, false as shipped: off, it refuses before any read.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import {
  LATE_PASS_FINISH as STORE_SWITCH,
  LATE_PASS_POLICIES_COLLECTION,
  LATE_PASS_USES_COLLECTION,
  describeLatePassUseForTeacher,
  describeLatePassUsesForTeacher,
  finishLatePass,
  latePassUseId,
  latePassUsesAsFacts,
  latePassWindowOpen,
  spendLatePass,
  undoLatePassUse,
} from '../../functions/shared/latePassStore.mjs';
import { LATE_PASS_FINISH, LATE_PASS_FINISH_CONFIRM, latePassUsesThisWeek } from '../../functions/shared/latePass.mjs';
import {
  LATE_PASS_FINISHED_CHANGE,
  OVERRIDE_CHANGE,
  latePassMarkerFor,
  planStudentAbsorption,
  resolveStudentDeadlines,
  resolveStudentOverride,
  studentAssignmentOverrideId,
} from '../../functions/shared/studentAssignmentOverrides.mjs';
import { describeLatePassUses } from '../../src/platform/rewards/teacherRewardsModel.js';
import { finishLatePassErrorMessage } from '../../src/platform/rewards/latePassCandidates.js';
import { memoryDb } from './helpers/latePassMemoryDb.mjs';
import { installMinimalDom } from './helpers/minimalDom.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { topLevelDeclaration } from './helpers/functionsBackendSource.mjs';

const require = createRequire(import.meta.url);
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const HOUR = 3_600_000;
const NOW = Date.parse('2026-12-09T16:00:00Z'); // Wed 10:00 am Chicago
const DONE = NOW + 2 * HOUR; // two hours into the window
const TEACHER = 'teacher@school.org';
const me = { email: TEACHER };

const LESSON = {
  title: 'Lesson 4.3',
  assignedClassIds: ['c1'],
  dueAt: '2026-12-07T23:59:00-06:00',
  gradingPeriod: { id: 'mp3' },
  questions: [{ activityRole: 'warmup' }, { activityRole: 'classwork' }, { activityRole: 'practice' }, { activityRole: 'dol' }],
};
const assess = ({ assignment }) => ({
  assignedToClass: (assignment.assignedClassIds || []).includes('c1'),
  isAssessment: false,
  indicesByRole: { warmup: [0], classwork: [1], practice: [2], dol: [3] },
  manuallyClosedRoles: [],
});
const pass = (id) => ({
  grantId: id, rewardCode: 'latePass', category: 'pass', studentId: 's1', classId: 'c1', status: 'available',
  expiresAt: '2027-03-13T05:59:59.999Z', awardedAt: '2026-12-07T15:00:00.000Z', history: [], authorizedTeacherEmails: [TEACHER],
});
const GRADES = { a1: { 1: { attemptCount: 1, totalAttempts: 1, partialCredit: 40, bestPartialCredit: 40, status: 'partial' } } };
const world = (extra = {}) => ({
  'grades/s1': { classId: 'c1', assignedTeacherEmail: TEACHER, gradesByAssignment: structuredClone(GRADES) },
  'grades/s2': { classId: 'c1', assignedTeacherEmail: TEACHER, gradesByAssignment: {} },
  'classes/c1': { teacherOfRecord: TEACHER, status: 'active' },
  'settings/gradingPeriods': { periods: [{ id: 'mp3', order: 3 }], currentPeriodId: 'mp3' },
  'assignments/a1': LESSON,
  'assignments/a2': { ...LESSON, title: 'Lesson 4.4' },
  'rewardGrants/lp1': pass('lp1'),
  'rewardGrants/lp2': pass('lp2'),
  'rewardGrants/lp3': pass('lp3'),
  ...extra,
});
const use = (db, assignmentId = 'a1', options = {}) => spendLatePass(db, { studentId: 's1', assignmentId, assess, nowMs: NOW, ...options });
const finish = (db, options = {}) => finishLatePass(db, { studentId: 's1', assignmentId: 'a1', nowMs: DONE, enabled: true, ...options });
const useIdOf = (assignmentId = 'a1', studentId = 's1') => latePassUseId({ studentId, classId: 'c1', assignmentId });
const useDoc = (db, assignmentId = 'a1') => db.store.get(`${LATE_PASS_USES_COLLECTION}/${useIdOf(assignmentId)}`);
const overrideOf = (db, assignmentId = 'a1') => db.store.get(`studentAssignmentOverrides/${studentAssignmentOverrideId('s1', assignmentId)}`) || null;
const finalCloseOf = (db, assignmentId = 'a1', assignment = db.store.get(`assignments/${assignmentId}`)) => {
  const override = resolveStudentOverride({ assignment, studentId: 's1', privateOverride: overrideOf(db, assignmentId) });
  return resolveStudentDeadlines({ assignment, override }).finalCloseAtMs;
};
const snapshot = (db) => JSON.stringify([...db.store].sort(([a], [b]) => a.localeCompare(b)));
const rejectsCode = (promise, code, reason = null) => assert.rejects(promise, (error) => error.code === code && (reason === null || error.detail?.reason === reason), `${code}${reason ? ` ${reason}` : ''}`);
const events = (db) => [...db.store].filter(([path]) => path.startsWith('grades/s1/assignmentOverrideEvents/')).map(([, data]) => data);

/* ---------------------------------------------------------- the switch */

test('the switch is off as shipped, in the rules and in the store the callable reads', () => {
  assert.equal(LATE_PASS_FINISH, false);
  assert.equal(STORE_SWITCH, false);
  assert.deepEqual(LATE_PASS_FINISH_CONFIRM, {
    question: "End your Late Pass now? What you finished counts. Classwork and Practice close again, and you can't reopen this one.",
    confirm: 'End my Late Pass',
    cancel: 'Keep working',
  });
});

test('off: the store refuses before it reads anything, and writes nothing', async () => {
  const db = memoryDb(world());
  await use(db);
  const before = snapshot(db);
  const reads = db.log.reads;
  await rejectsCode(finishLatePass(db, { studentId: 's1', assignmentId: 'a1', nowMs: DONE }), 'failed-precondition', 'switched-off');
  await rejectsCode(finishLatePass(db, {}), 'failed-precondition', 'switched-off');
  assert.equal(db.log.reads, reads, 'not one read');
  assert.equal(snapshot(db), before);
});

test('off: the callable refuses every caller before anything is read: student, teacher, administrator, nobody', async () => {
  const functions = require('../../functions/rewardsFunctions.js');
  const callers = [
    { auth: { uid: 'u1', token: { role: 'student', studentId: 's1', email: 's1@school.org', email_verified: true } } },
    { auth: { uid: 't1', token: { role: 'teacher', email: TEACHER, email_verified: true } } },
    { auth: { uid: 'r1', token: { role: 'teacher', admin: true, email: 'root@school.org', email_verified: true } } },
    {},
  ];
  for (const caller of callers) {
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(functions.finishLatePass.run({ ...caller, data: { assignmentId: 'a1' } }),
      (error) => error.code === 'failed-precondition' && error.details?.reason === 'switched-off');
  }
});

test('the callable hands its body the store, the real student check and Firestore lazily, and nothing else', () => {
  const body = executableSource(topLevelDeclaration(read('functions/rewardsFunctions.js'), 'exports.finishLatePass'));
  assert.match(body, /withCallerDistrict\("finishLatePass"/);
  assert.match(body, /const \{ runFinishLatePass \} = require\("\.\/lib\/latePassFinishReturn"\);/);
  assert.match(body, /store: await latePassStore\(\),\s*db: getFirestore,\s*requireStudent,\s*HttpsError,\s*translateError: translateLatePassError,/);
  assert.doesNotMatch(body, /studentId/, 'the callable itself names no student');
});

/* The callable's body, driven with the switch on (a fake store), with the real student check. */
const { HttpsError } = createRequire(new URL('../../functions/index.js', import.meta.url))('firebase-functions/v2/https');
const { requireStudent: realRequireStudent } = require('../../functions/functionsCommon.js');
const drive = (request, { store: storeOverrides = {}, returnFinished = async () => ({ queued: true }) } = {}) => {
  const calls = { store: [], returned: [], db: 0 };
  const store = {
    LATE_PASS_FINISH: true,
    finishLatePass: async (db, args) => { calls.store.push(args); return { outcome: 'finished', replay: false, useId: 'u', finishedAt: 'x', windowEndsAt: 'x', lateDueAt: 'x' }; },
    ...storeOverrides,
  };
  const run = finishReturnModule.runFinishLatePass(request, {
    store,
    db: () => { calls.db += 1; return { fake: true }; },
    requireStudent: realRequireStudent,
    HttpsError,
    translateError: (error) => error,
    returnFinished: async (db, args) => { calls.returned.push(args); return returnFinished(db, args); },
  });
  return { run, calls };
};
const finishReturnModule = require('../../functions/lib/latePassFinishReturn.js');
const STUDENT_TOKEN = { uid: 'u1', token: { role: 'student', studentId: 's1', email: 's1@school.org', email_verified: true } };

test('on: the student is only ever the one on the verified token, never one the request names', async () => {
  const { run, calls } = drive({ auth: STUDENT_TOKEN, data: { assignmentId: 'a1', studentId: 'someone-else', uid: 'x' } });
  const answer = await run;
  assert.deepEqual(calls.store, [{ studentId: 's1', assignmentId: 'a1' }]);
  assert.deepEqual(calls.returned, [{ assignmentId: 'a1', studentId: 's1' }]);
  assert.equal(answer.classroomReturnQueued, true);
});

test('on: a teacher, an administrator, a student claim with no id and nobody are refused before the store or Firestore', async () => {
  const callers = [
    [{ auth: { uid: 't1', token: { role: 'teacher', email: TEACHER, email_verified: true } } }, 'permission-denied'],
    [{ auth: { uid: 'r1', token: { role: 'teacher', admin: true, email: 'root@school.org' } } }, 'permission-denied'],
    [{ auth: { uid: 'x', token: { role: 'student' } } }, 'permission-denied'],
    [{}, 'unauthenticated'],
  ];
  for (const [caller, code] of callers) {
    const { run, calls } = drive({ ...caller, data: { assignmentId: 'a1', studentId: 's1' } });
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(run, (error) => error.code === code, code);
    assert.deepEqual([calls.store.length, calls.db, calls.returned.length], [0, 0, 0]);
  }
});

test('on: no assignment is refused before Firestore; a replay is answered as the store gives it, with no Classroom return', async () => {
  const empty = drive({ auth: STUDENT_TOKEN, data: {} });
  await assert.rejects(empty.run, (error) => error.code === 'invalid-argument');
  assert.equal(empty.calls.db, 0);
  const replay = drive({ auth: STUDENT_TOKEN, data: { assignmentId: 'a1' } }, {
    store: { finishLatePass: async () => ({ outcome: 'alreadyFinished', replay: true, useId: 'u', finishedAt: 'x' }) },
  });
  assert.deepEqual(await replay.run, { outcome: 'alreadyFinished', replay: true, useId: 'u', finishedAt: 'x' });
  assert.equal(replay.calls.returned.length, 0);
});

test('off: the body refuses before the student check, the store or Firestore', async () => {
  const { run, calls } = drive({ auth: STUDENT_TOKEN, data: { assignmentId: 'a1' } }, { store: { LATE_PASS_FINISH: false } });
  await assert.rejects(run, (error) => error.code === 'failed-precondition' && error.details?.reason === 'switched-off');
  assert.deepEqual([calls.store.length, calls.db], [0, 0]);
});

test('a teacher or an administrator is refused by the student check the callable uses (requireStudent)', () => {
  const { requireStudent } = require('../../functions/functionsCommon.js');
  assert.throws(() => requireStudent({ auth: { uid: 't1', token: { role: 'teacher', email: TEACHER } } }), (error) => error.code === 'permission-denied');
  assert.throws(() => requireStudent({ auth: { uid: 'r1', token: { role: 'teacher', admin: true } } }), (error) => error.code === 'permission-denied');
  assert.throws(() => requireStudent({ auth: { uid: 'x', token: { role: 'student' } } }), (error) => error.code === 'permission-denied', 'a student claim with no student id');
  assert.throws(() => requireStudent({}), (error) => error.code === 'unauthenticated');
  assert.deepEqual(requireStudent({ auth: { uid: 'u1', token: { role: 'student', studentId: 's1' } } }), { uid: 'u1', studentId: 's1' });
});

/* ------------------------------------------------- one transaction, as named */

test('on: the window ends now; the use, the override, the history and the shared copy, in one commit', async () => {
  const db = memoryDb(world());
  await use(db);
  const used = useDoc(db);
  const gradesBefore = JSON.stringify(db.store.get('grades/s1'));
  const grantsBefore = JSON.stringify([...db.store].filter(([path]) => path.startsWith('rewardGrants/')));
  assert.ok(finalCloseOf(db) > DONE, 'open before');

  const answer = await finish(db);
  const at = new Date(DONE).toISOString();
  assert.deepEqual(answer, { outcome: 'finished', replay: false, useId: useIdOf(), finishedAt: at, windowEndsAt: at, lateDueAt: at });

  const stored = useDoc(db);
  assert.deepEqual(
    [stored.status, stored.windowEndsAt, stored.finishedEarlyAt, stored.originalWindowEndsAt, stored.usedAt, stored.grantId],
    ['redeemed', at, at, used.windowEndsAt, used.usedAt, used.grantId],
  );
  assert.equal(latePassWindowOpen(stored, DONE), false);

  const override = overrideOf(db);
  assert.equal(override.lateDueAt, at);
  assert.equal(override.source, `change:${LATE_PASS_FINISHED_CHANGE}`);
  assert.equal('latePass' in override, false, 'the Late Pass marker drops: the cutoff is no longer what the pass set');
  assert.equal(override.extension ?? null, null, 'the attendance stub is not touched');
  assert.equal(finalCloseOf(db), DONE, 'closed from now');

  const history = events(db);
  assert.deepEqual(history.map((event) => event.kind), ['latePass', LATE_PASS_FINISHED_CHANGE]);
  assert.equal(history[1].actorRole, 'student');

  // The shared copy agrees (mirrored while sharedRetired is false).
  assert.equal(db.store.get('assignments/a1').studentOverrides.s1.lateDueAt, at);

  assert.equal(JSON.stringify(db.store.get('grades/s1')), gradesBefore, 'the score is not touched');
  assert.equal(JSON.stringify([...db.store].filter(([path]) => path.startsWith('rewardGrants/'))), grantsBefore, 'no pass comes back');
});

test('the new change kind writes the cutoff as given, earlier or not, and stays out of the teacher\'s first-load object', () => {
  assert.equal(LATE_PASS_FINISHED_CHANGE, 'latePassFinished');
  assert.equal(Object.values(OVERRIDE_CHANGE).includes(LATE_PASS_FINISHED_CHANGE), false);
  assert.equal(latePassMarkerFor({ lateDueAt: '2026-12-10T16:00:00.000Z', cutoffBefore: null }, '2026-12-09T18:00:00.000Z'), null);
});

test('with the shared copy retired, the finish deletes the student\'s shared entry instead of mirroring it', async () => {
  const db = memoryDb(world({ 'platformFlags/assignmentOverrideStorage': { sharedRetired: true } }));
  await use(db);
  assert.equal(db.store.get('assignments/a1').studentOverrides?.s1, undefined, 'nothing shared after the use either');
  await finish(db);
  assert.equal(db.store.get('assignments/a1').studentOverrides?.s1, undefined);
  assert.equal(finalCloseOf(db), DONE);
});

test('when the cutoff before the pass is still ahead, the finish keeps it (later than now), not now', async () => {
  const db = memoryDb(world());
  await use(db);
  const path = `${LATE_PASS_USES_COLLECTION}/${useIdOf()}`;
  const ahead = new Date(DONE + 5 * HOUR).toISOString();
  db.store.set(path, { ...db.store.get(path), cutoffBefore: ahead });
  const answer = await finish(db);
  assert.equal(answer.lateDueAt, ahead);
  assert.equal(overrideOf(db).lateDueAt, ahead);
  assert.equal(answer.windowEndsAt, new Date(DONE).toISOString(), 'the window itself still ends now');
  // And one in the past gives way to now.
  const past = memoryDb(world());
  await use(past);
  const pastPath = `${LATE_PASS_USES_COLLECTION}/${useIdOf()}`;
  past.store.set(pastPath, { ...past.store.get(pastPath), cutoffBefore: new Date(DONE - HOUR).toISOString() });
  assert.equal((await finish(past)).lateDueAt, new Date(DONE).toISOString());
});

test('a second press, a second tab or a retry writes nothing', async () => {
  const db = memoryDb(world());
  await use(db);
  await finish(db);
  const before = snapshot(db);
  const again = await finish(db, { nowMs: DONE + 1000 });
  assert.deepEqual(again, { outcome: 'alreadyFinished', replay: true, useId: useIdOf(), finishedAt: new Date(DONE).toISOString() });
  assert.equal(snapshot(db), before);
});

test('refused, and nothing written: no use, a window that ended, an undone use, another student, no student record', async () => {
  const none = memoryDb(world());
  await rejectsCode(finish(none), 'not-found', 'no-use');

  const ended = memoryDb(world());
  await use(ended);
  let before = snapshot(ended);
  await rejectsCode(finish(ended, { nowMs: NOW + 25 * HOUR }), 'failed-precondition', 'not-open');
  assert.equal(snapshot(ended), before);

  const undone = memoryDb(world());
  const { useId } = await use(undone);
  await undoLatePassUse(undone, { useId, reason: 'Wrong one', teacher: me, nowMs: NOW + HOUR });
  before = snapshot(undone);
  await rejectsCode(finish(undone), 'failed-precondition', 'not-open');
  assert.equal(snapshot(undone), before);

  // Another student of the same class cannot end s1's window: s2 has no use of their own here.
  const other = memoryDb(world());
  await use(other);
  before = snapshot(other);
  await rejectsCode(finish(other, { studentId: 's2' }), 'not-found', 'no-use');
  assert.equal(snapshot(other), before);
  assert.equal(latePassWindowOpen(useDoc(other), DONE), true, 's1\'s window still open');

  await rejectsCode(finish(memoryDb(world()), { studentId: 'nobody' }), 'not-found');
  await rejectsCode(finish(memoryDb(world()), { studentId: '' }), 'permission-denied');
  await rejectsCode(finish(memoryDb(world()), { assignmentId: '' }), 'invalid-argument');
});

test('a use stored under another student id or class is not the caller\'s to end', async () => {
  const db = memoryDb(world());
  await use(db);
  const path = `${LATE_PASS_USES_COLLECTION}/${useIdOf()}`;
  db.store.set(path, { ...db.store.get(path), studentId: 'someone-else' });
  await rejectsCode(finish(db), 'not-found', 'no-use');
});

test('allowed always: a student at 100 may end it too', async () => {
  const full = world();
  full['grades/s1'].gradesByAssignment.a1 = { 1: { status: 'correct', bestPartialCredit: 100, partialCredit: 100, attemptCount: 1 } };
  const db = memoryDb(full);
  await use(db);
  const gradesBefore = JSON.stringify(db.store.get('grades/s1'));
  assert.equal((await finish(db)).outcome, 'finished');
  assert.equal(JSON.stringify(db.store.get('grades/s1')), gradesBefore);
});

/* ---------------------------------------------- what it does to the limits */

test('"one open at a time" frees at once; the weekly count is unchanged (a use counts by when it started)', async () => {
  const db = memoryDb(world());
  await use(db);
  const blocked = await use(db, 'a2', { check: true, nowMs: DONE });
  assert.deepEqual([blocked.allowed, blocked.reason], [false, 'window-open']);
  const weekBefore = latePassUsesThisWeek(latePassUsesAsFacts([useDoc(db)]), DONE);
  await finish(db);
  assert.equal(latePassUsesThisWeek(latePassUsesAsFacts([useDoc(db)]), DONE + 1), weekBefore);
  const freed = await use(db, 'a2', { check: true, nowMs: DONE + 1 });
  assert.equal(freed.allowed, true);
});

test('with the default of one per assignment, the same work cannot take another pass after "I\'m done"', async () => {
  const db = memoryDb(world());
  await use(db);
  await finish(db);
  const again = await use(db, 'a1', { check: true, nowMs: DONE + HOUR });
  assert.deepEqual([again.allowed, again.reason], [false, 'already-used']);
});

test('at 2 per assignment (the lead\'s ruling): a finished use stands and counts as one; the second pass may be used later; a third is refused', async () => {
  const db = memoryDb(world({ [`${LATE_PASS_POLICIES_COLLECTION}/c1`]: { classId: 'c1', enabled: true, openAtOnce: 1, perWeek: 4, perAssignment: 2 } }));
  await use(db);
  await finish(db);
  const second = await use(db, 'a1', { nowMs: DONE + HOUR });
  assert.equal(second.outcome, 'used');
  const stored = useDoc(db);
  assert.equal(stored.finishedEarlyAt, undefined, 'the new use starts fresh');
  assert.deepEqual(
    [stored.previousUses[0].status, stored.previousUses[0].finishedEarlyAt, stored.previousUses[0].windowEndsAt],
    ['redeemed', new Date(DONE).toISOString(), new Date(DONE).toISOString()],
    'the finished use is kept, with when it ended',
  );
  const third = await use(db, 'a1', { check: true, nowMs: DONE + 26 * HOUR });
  assert.deepEqual([third.allowed, third.reason], [false, 'already-used']);
});

test('the teacher may still undo a finished use: the pass comes back as before', async () => {
  const db = memoryDb(world());
  const { useId } = await use(db);
  await finish(db);
  const undone = await undoLatePassUse(db, { useId, reason: 'Ended by mistake', teacher: me, nowMs: DONE + HOUR });
  assert.equal(undone.outcome, 'undone');
  assert.equal(db.store.get(`rewardGrants/${undone.restoredGrantId}`).status, 'available');
});

/* --------------------------------------------------- the old-tab case, bounded */

test('the old-tab case: a stale shared write reopens the work no later than originalWindowEndsAt, and the score is unchanged', async () => {
  const db = memoryDb(world());
  await use(db);
  const originalEnd = Date.parse(useDoc(db).windowEndsAt);
  await finish(db);
  const gradesBefore = JSON.stringify(db.store.get('grades/s1'));
  assert.equal(Date.parse(useDoc(db).originalWindowEndsAt), originalEnd);

  // A teacher's tab from before this release saves the per-student settings it
  // last read: the shared copy as it was during the window, the old end.
  const assignment = structuredClone(db.store.get('assignments/a1'));
  assignment.studentOverrides.s1.lateDueAt = new Date(originalEnd).toISOString();
  db.store.set('assignments/a1', assignment);

  // Every reader's merge, and the absorber that turns it into a private write.
  const reopenedUntil = finalCloseOf(db, 'a1', assignment);
  assert.ok(reopenedUntil > DONE, 'the case is real: the stale write reopens it');
  assert.ok(reopenedUntil <= originalEnd, 'bounded: never past the old window\'s end');
  const absorbed = planStudentAbsorption({ assignmentId: 'a1', assignment, studentId: 's1', existingPrivate: overrideOf(db), authorization: { classId: 'c1', authorizedTeacherEmails: [TEACHER] } });
  assert.ok(Date.parse(absorbed.merged.lateDueAt) <= originalEnd);
  assert.equal(JSON.stringify(db.store.get('grades/s1')), gradesBefore, 'the score is not touched');
  // The use still says when the student ended it, for the teacher to see.
  assert.equal(useDoc(db).finishedEarlyAt, new Date(DONE).toISOString());
});

test('with the shared copy mirrored, the merge after a finish has nothing later to pick', async () => {
  const db = memoryDb(world());
  await use(db);
  await finish(db);
  assert.equal(finalCloseOf(db), DONE);
  const merged = resolveStudentOverride({ assignment: db.store.get('assignments/a1'), studentId: 's1', privateOverride: overrideOf(db) });
  assert.equal(Date.parse(merged.lateDueAt), DONE);
});

/* ---------------------------------------------------------- the teacher's read */

test('the teacher\'s read carries finishedEarlyAt only when the student ended it early, and says so', async () => {
  const db = memoryDb(world());
  await use(db);
  assert.equal('finishedEarlyAt' in describeLatePassUseForTeacher(useDoc(db), null, DONE), false, 'no new field on today\'s entries');
  await finish(db);
  const described = describeLatePassUsesForTeacher(useDoc(db), db.store.get('grades/s1'), DONE + HOUR);
  assert.equal(described.length, 1);
  assert.equal(described[0].finishedEarlyAt, new Date(DONE).toISOString());
  assert.notEqual(described[0].state, 'open');
  const [row] = describeLatePassUses(described, DONE + HOUR);
  assert.equal(row.finishedEarlyLabel, 'The student ended it early, Wed 12:00 pm.');
  assert.equal(describeLatePassUses([{ ...described[0], finishedEarlyAt: undefined }], DONE + HOUR)[0].finishedEarlyLabel, null);
});

/* ---------------------------------------------------------------- the browser */

// The open windows (LatePassOpenWindows.jsx), really mounted, with LATE_PASS_FINISH as shipped or forced on for the test:
// the JSX is compiled by Vite's SSR loader with React left to node, so the component and the test share one React.
const withOpenWindows = async ({ switchOn }, run) => {
  const { createServer } = await import('vite');
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const turnOn = { name: 'late-pass-finish-on', enforce: 'pre', transform: (code, id) => (id.endsWith('/functions/shared/latePass.mjs') ? code.replace(/(export const LATE_PASS_FINISH = )\w+;/, `$1${switchOn};`) : null) };
  const server = await createServer({ configFile: false, root, logLevel: 'error', appType: 'custom', plugins: [turnOn], server: { middlewareMode: true, hmr: false, watch: null } });
  const restoreDom = installMinimalDom({});
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const React = (await import('react')).default;
  const container = document.createElement('div');
  const mounted = (await import('react-dom/client')).createRoot(container);
  try {
    const { default: LatePassOpenWindows } = await server.ssrLoadModule('/src/components/student/rewards/LatePassOpenWindows.jsx');
    const elements = (node) => node.childNodes.flatMap((child) => (child.nodeType === 1 ? [child, ...elements(child)] : []));
    await run({
      container,
      draw: (props) => React.act(async () => { mounted.render(React.createElement(LatePassOpenWindows, props)); }),
      buttons: () => elements(container).filter((node) => node.localName === 'button').map((node) => node.textContent),
      alert: () => elements(container).find((node) => node.getAttribute('role') === 'alert')?.textContent || null,
      press: (words) => React.act(async () => {
        const node = elements(container).find((each) => each.localName === 'button' && each.textContent === words);
        await node[Object.keys(node).find((key) => key.startsWith('__reactProps$'))].onClick();
      }),
    });
  } finally {
    await React.act(async () => { mounted.unmount(); });
    restoreDom();
    await server.close();
  }
};
const OPEN_WINDOWS = [{ assignmentId: 'a1', title: 'Lesson 4.3', hoursLeft: 5, endsWords: 'Wed 3:00 pm' }, { assignmentId: 'a2', title: 'Lesson 4.4', hoursLeft: 1, endsWords: 'Wed 11:00 am' }];

test('My Rewards: an open Late Pass says what is open and until when; as shipped it has no button to end it', async () => {
  await withOpenWindows({ switchOn: LATE_PASS_FINISH }, async ({ draw, container, buttons }) => {
    await draw({ windows: OPEN_WINDOWS, onFinish: async () => {} });
    assert.match(container.textContent, /Open: Lesson 4\.3\. 5 hours left\. Finish by Wed 3:00 pm\..*Open: Lesson 4\.4\. Less than 1 hour left\. Finish by Wed 11:00 am\./);
    assert.equal(LATE_PASS_FINISH, false);
    assert.deepEqual(buttons(), []);
  });
});

test('My Rewards: with the switch on, the button asks first in the owner\'s words, ends that one pass, and says so when it could not', async () => {
  const { question, confirm, cancel } = LATE_PASS_FINISH_CONFIRM;
  await withOpenWindows({ switchOn: true }, async ({ draw, container, buttons, press, alert }) => {
    const ended = [];
    let refreshed = 0;
    let fail = false;
    const props = { windows: [OPEN_WINDOWS[0]], onFinish: async (which) => { ended.push(which); if (fail) throw Object.assign(new Error('x'), { code: 'functions/unavailable' }); }, onFinished: () => { refreshed += 1; } };
    await draw({ ...props, onFinish: null });
    assert.deepEqual(buttons(), [], 'no way to ask the server, no button');
    await draw(props);
    assert.deepEqual(buttons(), [confirm]);
    await press(confirm);
    assert.deepEqual(ended, [], 'the first press only asks');
    assert.ok(container.textContent.includes(question));
    assert.deepEqual(buttons(), [confirm, cancel]);
    await press(cancel);
    assert.deepEqual([ended.length, buttons()], [0, [confirm]]);
    await press(confirm);
    fail = true;
    await press(confirm);
    assert.equal(alert(), 'MathMaster could not be reached. Your Late Pass is still open. Try again.');
    assert.equal(refreshed, 0);
    fail = false;
    await press(confirm);
    assert.deepEqual(ended, [{ assignmentId: 'a1' }, { assignmentId: 'a1' }]);
    assert.deepEqual([refreshed, buttons()], [1, [confirm]]);
  });
});

test('My Rewards draws the open windows with the server\'s finish and a re-read of the uses', () => {
  const center = executableSource(read('src/components/student/rewards/StudentRewardsCenter.jsx'));
  assert.match(center, /<LatePassOpenWindows windows=\{windows\} onFinish=\{onFinish\} onFinished=\{onFinished\} \/>/);
  assert.match(center, /onFinish=\{latePass\?\.onFinish \|\| null\}\s*onFinished=\{refreshLatePassUses\}/);
  assert.match(executableSource(read('src/App.jsx')), /onFinish: \(\{ assignmentId \}\) => finishLatePassCallable\(\{ assignmentId \}\),/);
  assert.match(executableSource(read('src/platform/rewards/rewardsClient.js')), /const finishLatePassCallable = call\('finishLatePass'\);/);
});

test('a failed finish says the window is still open', () => {
  assert.equal(finishLatePassErrorMessage({ code: 'functions/unavailable' }), 'MathMaster could not be reached. Your Late Pass is still open. Try again.');
  assert.equal(finishLatePassErrorMessage({ code: 'functions/failed-precondition', message: 'This Late Pass has already ended.' }), 'This Late Pass has already ended.');
  assert.equal(finishLatePassErrorMessage({}), 'That did not work. Your Late Pass is still open.');
});

/* -------------------------------- Google Classroom: returned at once (LP2) */

const runtime = require('../../functions/lib/classroomGradeRuntime.js');
const finishReturn = require('../../functions/lib/latePassFinishReturn.js');
const pushQueue = require('../../functions/lib/classroomPushQueue.js');
const { studentClassroomDeadlines } = await import('../../functions/shared/classroomStudentDeadlines.mjs');

test('the grade trigger\'s own rules: before the finish a final wake-up is set aside to the old end; after it, the final is returned now', async () => {
  const db = memoryDb(world());
  await use(db);
  const assignment = db.store.get('assignments/a1');
  const ownBefore = studentClassroomDeadlines({ assignment, studentId: 's1', privateOverride: overrideOf(db) });
  const oldEnd = Date.parse(useDoc(db).windowEndsAt);
  assert.equal(ownBefore.finalAtMs, oldEnd);
  const setAside = runtime.deferredClassCheckpoint({ assignment, releaseSignal: { reason: 'final-deadline' }, nowValue: DONE, studentFinalCutoff: new Date(ownBefore.finalAtMs) });
  assert.deepEqual(setAside, { kind: 'final', atMs: oldEnd }, 'today: held to the old window\'s end');

  await finish(db);
  const after = db.store.get('assignments/a1');
  const ownAfter = studentClassroomDeadlines({ assignment: after, studentId: 's1', privateOverride: overrideOf(db) });
  assert.equal(ownAfter.finalAtMs, DONE);
  // The drain releases the queued push a minute later at the most.
  const released = DONE + 60_000;
  assert.equal(runtime.deferredClassCheckpoint({ assignment: after, releaseSignal: { reason: 'final-deadline' }, nowValue: released, studentFinalCutoff: new Date(ownAfter.finalAtMs) }), null, 'not set aside');
  const policy = runtime.classroomGradeReleasePolicy({ stage: 'final-deadline', assignment: after, nowValue: released, studentFinalCutoff: new Date(ownAfter.finalAtMs) });
  assert.deepEqual([policy.studentVisible, policy.shouldReturn, 'heldUntilMs' in policy], [true, true, false], 'returned to the student');
});

// A Firestore with what the queue writer and the pending removal use: doc get and update, batch set and commit.
const fakeFirestore = (seed = {}) => {
  const store = new Map(Object.entries(structuredClone(seed)));
  const ref = (path) => ({
    path,
    id: path.split('/').pop(),
    get: async () => ({ exists: store.has(path), data: () => structuredClone(store.get(path)) }),
    update: async (fieldPath, value) => {
      const current = structuredClone(store.get(path));
      const segments = fieldPath.segments || String(fieldPath).split('.');
      let target = current;
      segments.slice(0, -1).forEach((segment) => { target = target[segment]; });
      if (/Delete/.test(value?.constructor?.name || '')) delete target[segments.at(-1)];
      else target[segments.at(-1)] = value;
      store.set(path, current);
    },
  });
  return {
    store,
    collection: (name) => ({ doc: (id) => ref(`${name}/${id}`) }),
    batch: () => {
      const pending = [];
      return { set: (target, data) => pending.push([target.path, data]), commit: async () => pending.forEach(([path, data]) => store.set(path, data)) };
    },
  };
};

test('the return: one final-deadline push for this student is queued now, and the old pending final is retired from both schedulers', async () => {
  const pending = { pendingStudentFinalAt: { s1: '2026-12-10T16:00:00.000Z', s9: '2026-12-10T18:00:00.000Z' }, pendingStudentDueAt: { s1: '2026-12-08T05:59:00.000Z' } };
  const db = fakeFirestore({
    'classroomGradeCheckpointState/a1': { assignmentId: 'a1', ...pending },
    'classroomSectionGradeCheckpointState/a1': { assignmentId: 'a1', ...structuredClone(pending) },
  });
  const answer = await finishReturn.returnFinishedLatePass(db, { assignmentId: 'a1', studentId: 's1', nowMs: DONE });
  assert.deepEqual(answer, { queued: true, pendingRemoved: 2 });
  const entry = db.store.get(`${pushQueue.CLASSROOM_PUSH_QUEUE}/${pushQueue.queueEntryId('a1', 's1', 'final-deadline')}`);
  assert.deepEqual([entry.assignmentId, entry.studentId, entry.reason, entry.source, entry.requestedAt], ['a1', 's1', 'final-deadline', 'latePassFinished', new Date(DONE).toISOString()]);
  for (const collection of finishReturn.CHECKPOINT_STATE_COLLECTIONS) {
    const state = db.store.get(`${collection}/a1`);
    assert.deepEqual(state.pendingStudentFinalAt, { s9: '2026-12-10T18:00:00.000Z' }, `${collection}: only s1's final is retired`);
    assert.deepEqual(state.pendingStudentDueAt, pending.pendingStudentDueAt, 'a pending due is left to the scheduler, which retires it with the final');
  }
  assert.deepEqual(finishReturn.CHECKPOINT_STATE_COLLECTIONS, ['classroomGradeCheckpointState', 'classroomSectionGradeCheckpointState']);
  assert.match(read('functions/classroomFunctions.js'), /const CLASSROOM_GRADE_CHECKPOINT_COLLECTION = "classroomGradeCheckpointState";/);
  assert.match(read('functions/classroomSectionEntry.js'), /const SECTION_CHECKPOINT_COLLECTION = "classroomSectionGradeCheckpointState";/);
});

test('the return: no state documents is fine; a failure never undoes the finish, and says it was not queued', async () => {
  const quiet = fakeFirestore();
  assert.deepEqual(await finishReturn.returnFinishedLatePass(quiet, { assignmentId: 'a1', studentId: 's1', nowMs: DONE }), { queued: true, pendingRemoved: 0 });
  // A state document that does not name this student is left as it is.
  const others = fakeFirestore({ 'classroomGradeCheckpointState/a1': { assignmentId: 'a1', pendingStudentFinalAt: { s9: '2026-12-10T18:00:00.000Z' } } });
  assert.deepEqual(await finishReturn.returnFinishedLatePass(others, { assignmentId: 'a1', studentId: 's1', nowMs: DONE }), { queued: true, pendingRemoved: 0 });
  assert.deepEqual(others.store.get('classroomGradeCheckpointState/a1').pendingStudentFinalAt, { s9: '2026-12-10T18:00:00.000Z' });
  const broken = { ...fakeFirestore(), batch: () => ({ set: () => {}, commit: async () => { throw new Error('unavailable'); } }) };
  const warnings = [];
  assert.deepEqual(await finishReturn.returnFinishedLatePass(broken, { assignmentId: 'a1', studentId: 's1', nowMs: DONE, logger: { warn: (...args) => warnings.push(args) } }), { queued: false, pendingRemoved: 0 });
  assert.equal(warnings.length, 1);
  assert.deepEqual(await finishReturn.returnFinishedLatePass(quiet, { assignmentId: '', studentId: 's1' }), { queued: false, pendingRemoved: 0 });
});

/* ------------------------------------------- TEAMS: the withholding, traced */

// The scheduled TEAMS sync (functions/lib/teamsSyncScheduledTargets.js readTeamsSyncRecords)
// reads every studentAssignmentOverrides record of the class; the builder
// (src/platform/gradeTransfer/teamsSync.js buildTeamsSyncTargetsFromRecords)
// merges them into the assignment with teacherAssignmentView; the projection
// resolves each student's own cutoff with resolveStudentFinalDeadlineFromAssignment;
// buildTransferUnit (gradeTransferModel.js) withholds "Active individual extension"
// while `ordinaryFinal && individualDeadline !== null && now < effectiveDeadline`.
const { teacherAssignmentView } = await import('../../functions/shared/studentAssignmentOverrides.mjs');
const { resolveStudentFinalDeadlineFromAssignment } = await import('../../src/platform/gradeTransfer/studentDeadlineResolver.js');

test('TEAMS: the sync\'s own chain withholds the student during the window and sends them once it is ended early', async () => {
  const db = memoryDb(world());
  await use(db);
  const oldEnd = Date.parse(useDoc(db).windowEndsAt);
  const ownCutoff = () => {
    const view = teacherAssignmentView({ id: 'a1', ...db.store.get('assignments/a1') }, { s1: overrideOf(db) });
    return Date.parse(resolveStudentFinalDeadlineFromAssignment({ student: { id: 's1' }, assignment: view }).deadline);
  };
  const ordinaryDeadline = Date.parse(LESSON.dueAt);
  const withheld = (now) => {
    const individual = ownCutoff();
    const effective = Math.max(ordinaryDeadline, individual);
    return now >= ordinaryDeadline && Number.isFinite(individual) && now < effective;
  };
  assert.equal(ownCutoff(), oldEnd);
  assert.equal(withheld(DONE), true, 'during the window: "Active individual extension"');
  await finish(db);
  assert.equal(ownCutoff(), DONE);
  assert.equal(withheld(DONE + 30 * 60_000), false, 'the next 30-minute sync sends the grade');
  // The same comparison, read from the model's source, so this test follows it.
  const model = read('src/platform/gradeTransfer/gradeTransferModel.js');
  assert.match(model, /const extensionActive = ordinaryFinal && individualDeadline !== null && effectiveDeadline !== null && now < effectiveDeadline;/);
  assert.match(model, /reason: reopenedActive \? 'Student explicitly reopened' : 'Active individual extension',/);
  assert.match(read('functions/lib/teamsSyncScheduledTargets.js'), /db\.collection\("studentAssignmentOverrides"\)\.where\("classId", "==", classId\)\.get\(\),/);
  assert.match(read('src/platform/gradeTransfer/teamsSync.js'), /\.map\(\(entry\) => teacherAssignmentView\(entry, byAssignment\[entry\.id\] \|\| \{\}\)\);/);
});
