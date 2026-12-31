// The Late Pass, the teacher's side (docs/plans/2026-12-04-late-pass.md, phase 4):
// the class settings, the uses in the student's Rewards with Undo, the
// gradebook's class line, giving one, and the per-assignment switch.
//
// Every server action is checked here against an in-memory database for who
// may do it: the class's teacher of record. A teacher of another class is
// refused, and so is a student (at the callable, before any store runs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  LATE_PASS_POLICIES_COLLECTION,
  LATE_PASS_USES_COLLECTION,
  LATE_PASS_USE_STATE,
  describeLatePassUseForTeacher,
  latePassUseId,
  loadLatePassClassSummary,
  setLatePassClassPolicy,
  spendLatePass,
  undoLatePassUse,
} from '../../functions/shared/latePassStore.mjs';
import { latePassAssignmentAllowed } from '../../functions/shared/latePass.mjs';
import { awardRewardGrant, loadStudentRewardsForTeacher } from '../../functions/shared/rewardActionStore.mjs';
import {
  LATE_PASS_CHOICE,
  latePassChoiceOf,
  latePassPolicyAfterEdit,
  latePassSwitchState,
  rewardPolicyAfterSwitches,
} from '../../src/platform/rewards/latePassAssignmentPolicy.js';
import { rewardPolicyAfterEdit, rewardPolicyForNewAssignment } from '../../src/platform/rewards/practicePassPolicy.js';
import { buildTeacherRewardsView, describeLatePassUses, latePassClassLineWords, latePassUndoExplanation, teacherSourceLabel } from '../../src/platform/rewards/teacherRewardsModel.js';
import { latePassFinishByWords } from '../../src/platform/rewards/latePassCandidates.js';
import { memoryDb } from './helpers/latePassMemoryDb.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { topLevelDeclaration } from './helpers/functionsBackendSource.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const HOUR = 3_600_000;
const NOW = Date.parse('2026-12-09T16:00:00Z'); // Wed 10:00 am Chicago
const TEACHER = 'teacher@school.org';
const OTHER_TEACHER = 'other@school.org';
const me = { email: TEACHER };
const stranger = { email: OTHER_TEACHER };

const LESSON = {
  title: 'Lesson 4.3',
  assignedClassIds: ['c1'],
  dueAt: '2026-12-07T23:59:00-06:00',
  questions: [{ activityRole: 'warmup' }, { activityRole: 'classwork' }, { activityRole: 'practice' }, { activityRole: 'dol' }],
};
const assess = ({ assignment }) => ({
  assignedToClass: (assignment.assignedClassIds || []).includes('c1'),
  isAssessment: false,
  indicesByRole: { warmup: [0], classwork: [1], practice: [2], dol: [3] },
  manuallyClosedRoles: [],
});
const pass = (id, extra = {}) => ({
  grantId: id, rewardCode: 'latePass', category: 'pass', studentId: 's1', classId: 'c1', status: 'available',
  expiresAt: '2027-03-13T05:59:59.999Z', awardedAt: '2026-12-07T15:00:00.000Z', history: [], authorizedTeacherEmails: [TEACHER], ...extra,
});
const world = (extra = {}) => ({
  'grades/s1': { classId: 'c1', assignedTeacherEmail: TEACHER, gradesByAssignment: {} },
  'grades/s2': { classId: 'c2', assignedTeacherEmail: OTHER_TEACHER, gradesByAssignment: {} },
  'classes/c1': { teacherOfRecord: TEACHER, status: 'active' },
  'classes/c2': { teacherOfRecord: OTHER_TEACHER, status: 'active' },
  'assignments/a1': LESSON,
  'assignments/a2': { ...LESSON, title: 'Lesson 4.4' },
  'assignments/a3': { ...LESSON, title: 'Lesson 4.5' },
  'rewardGrants/lp1': pass('lp1'),
  'rewardGrants/lp2': pass('lp2'),
  'rewardGrants/lp3': pass('lp3'),
  ...extra,
});
const use = (db, assignmentId, options = {}) => spendLatePass(db, { studentId: 's1', assignmentId, assess, nowMs: NOW, ...options });
const save = (db, input = {}, teacher = me) => setLatePassClassPolicy(db, { classId: 'c1', enabled: true, openAtOnce: 1, perWeek: 2, teacher, nowMs: NOW, ...input });
const rejectsCode = (promise, code) => assert.rejects(promise, (error) => error.code === code, code);

/* ------------------------------------------------------- the class settings */

test('the class\'s teacher of record saves the Late Pass settings, and each save is a new revision', async () => {
  const db = memoryDb(world());
  const first = await save(db, { enabled: false, openAtOnce: 2, perWeek: 3 });
  assert.equal(first.outcome, 'saved');
  assert.deepEqual(first.policy, { enabled: false, pricePoints: null, perWeek: 3, openAtOnce: 2, revision: 1 });
  const stored = db.store.get(`${LATE_PASS_POLICIES_COLLECTION}/c1`);
  assert.deepEqual(
    [stored.enabled, stored.openAtOnce, stored.perWeek, stored.pricePoints, stored.updatedByEmail, stored.revision],
    [false, 2, 3, null, TEACHER, 1],
  );
  assert.equal((await save(db)).policy.revision, 2);
});

test('a teacher of another class, and a class that is gone or archived, change nothing', async () => {
  const db = memoryDb(world());
  await rejectsCode(save(db, {}, stranger), 'permission-denied');
  await rejectsCode(save(db, {}, { email: '' }), 'permission-denied');
  await rejectsCode(save(db, { classId: 'nope' }), 'not-found');
  assert.equal(db.store.has(`${LATE_PASS_POLICIES_COLLECTION}/c1`), false);
  const archived = memoryDb(world({ 'classes/c1': { teacherOfRecord: TEACHER, status: 'archived' } }));
  await rejectsCode(save(archived), 'failed-precondition');
  assert.equal(archived.store.has(`${LATE_PASS_POLICIES_COLLECTION}/c1`), false);
  // The root administrator may, as for the class reward catalog.
  assert.equal((await save(db, {}, { email: 'root@school.org', isRootAdmin: true })).outcome, 'saved');
});

test('only whole numbers in range are saved, and never a price', async () => {
  const db = memoryDb(world());
  const bad = [
    { enabled: 'yes' }, { enabled: undefined },
    { openAtOnce: 0 }, { openAtOnce: 5 }, { openAtOnce: 1.5 }, { openAtOnce: '1' },
    { perWeek: 0 }, { perWeek: 8 }, { perWeek: null },
    { pricePoints: 300 }, { pricePoints: 0 },
  ];
  for (const input of bad) {
    // eslint-disable-next-line no-await-in-loop
    await rejectsCode(save(db, input), 'invalid-argument');
  }
  assert.equal(db.store.has(`${LATE_PASS_POLICIES_COLLECTION}/c1`), false);
});

test('what the teacher saves is what a student\'s use reads: off, more open at once, fewer a week', async () => {
  const off = memoryDb(world());
  await save(off, { enabled: false });
  const refused = await use(off, 'a1', { check: true });
  assert.deepEqual([refused.allowed, refused.reason], [false, 'class-disabled']);

  // Two open at once: a second window may open while the first is open.
  const two = memoryDb(world());
  await save(two, { openAtOnce: 2, perWeek: 7 });
  assert.equal((await use(two, 'a1')).outcome, 'used');
  assert.equal((await use(two, 'a2')).outcome, 'used');
  await rejectsCode(use(two, 'a3'), 'failed-precondition');

  // One a week: the next use waits for Monday, even after the first window ended.
  const weekly = memoryDb(world());
  await save(weekly, { openAtOnce: 1, perWeek: 1 });
  await use(weekly, 'a1');
  const next = await use(weekly, 'a2', { check: true, nowMs: NOW + 25 * HOUR });
  assert.deepEqual([next.allowed, next.reason], [false, 'week-limit']);
});

/* ------------------------------------------- each use, as the teacher reads it */

const tracker = (records) => ({ classId: 'c1', gradesByAssignment: { a1: records } });
const aUse = (extra = {}) => ({
  useId: 'u1', assignmentId: 'a1', assignmentTitle: 'Lesson 4.3', status: 'redeemed',
  usedAt: new Date(NOW).toISOString(), windowEndsAt: new Date(NOW + 24 * HOUR).toISOString(),
  reopens: ['classwork', 'practice'], creditBefore: { 1: 40, 2: 0 }, ...extra,
});
const inWindow = new Date(NOW + 3 * HOUR).toISOString();
const afterWindow = NOW + 30 * HOUR;

test('a use reads open, finished in time, worked on, nothing, or undone', () => {
  const answered = { 1: { status: 'correct', bestPartialCredit: 100, lastAttemptAt: inWindow }, 2: { status: 'attempted', bestPartialCredit: 50, lastAttemptAt: inWindow } };
  assert.equal(describeLatePassUseForTeacher(aUse(), tracker(answered), NOW + HOUR).state, LATE_PASS_USE_STATE.OPEN);
  const finished = describeLatePassUseForTeacher(aUse(), tracker(answered), afterWindow);
  assert.equal(finished.state, LATE_PASS_USE_STATE.FINISHED);
  assert.deepEqual([finished.beforePercent, finished.afterPercent], [20, 75]);

  // One question still blank when the window ended: worked on, not finished.
  const partway = { 1: { status: 'correct', bestPartialCredit: 100, lastAttemptAt: inWindow } };
  assert.equal(describeLatePassUseForTeacher(aUse(), tracker(partway), afterWindow).state, LATE_PASS_USE_STATE.UNFINISHED);

  // Everything answered, but all of it before the pass: nothing was done in the 24 hours.
  const before = new Date(NOW - 48 * HOUR).toISOString();
  const old = { 1: { status: 'attempted', bestPartialCredit: 40, lastAttemptAt: before }, 2: { status: 'attempted', bestPartialCredit: 0, lastAttemptAt: before } };
  const nothing = describeLatePassUseForTeacher(aUse(), tracker(old), afterWindow);
  assert.equal(nothing.state, LATE_PASS_USE_STATE.NOTHING);
  assert.deepEqual([nothing.beforePercent, nothing.afterPercent], [20, 20]);

  // An answer stamped after the window is not "in time".
  const late = { 1: { status: 'correct', bestPartialCredit: 100, lastAttemptAt: new Date(NOW + 25 * HOUR).toISOString() }, 2: { status: 'correct', bestPartialCredit: 100, lastAttemptAt: new Date(NOW + 25 * HOUR).toISOString() } };
  assert.equal(describeLatePassUseForTeacher(aUse(), tracker(late), afterWindow).state, LATE_PASS_USE_STATE.NOTHING);

  assert.equal(describeLatePassUseForTeacher(aUse({ status: 'reversed' }), tracker(answered), afterWindow).state, LATE_PASS_USE_STATE.UNDONE);
});

test('"after" never reads lower than "before" (a grade only goes up)', () => {
  const lower = { 1: { status: 'attempted', bestPartialCredit: 10, lastAttemptAt: inWindow } };
  const described = describeLatePassUseForTeacher(aUse({ creditBefore: { 1: 40 } }), tracker(lower), afterWindow);
  assert.deepEqual([described.beforePercent, described.afterPercent], [40, 40]);
});

test('the teacher\'s read of a student\'s rewards carries each Late Pass use, and only for the class\'s teacher', async () => {
  const db = memoryDb(world());
  await use(db, 'a1');
  const data = await loadStudentRewardsForTeacher(db, { studentId: 's1', classId: 'c1', teacher: me, nowMs: NOW + HOUR });
  assert.equal(data.latePassUses.length, 1);
  assert.deepEqual(
    [data.latePassUses[0].assignmentTitle, data.latePassUses[0].state, data.latePassUses[0].useId],
    ['Lesson 4.3', 'open', latePassUseId({ studentId: 's1', classId: 'c1', assignmentId: 'a1' })],
  );
  await rejectsCode(loadStudentRewardsForTeacher(db, { studentId: 's1', classId: 'c1', teacher: stranger, nowMs: NOW }), 'permission-denied');
});

test('Undo returns the pass, and only the class\'s teacher can do it; the window is not shortened', async () => {
  const db = memoryDb(world());
  const { useId } = await use(db, 'a1');
  const overrideBefore = JSON.stringify([...db.store].filter(([path]) => path.startsWith('studentAssignmentOverrides/')));
  await rejectsCode(undoLatePassUse(db, { useId, reason: 'Wrong one', teacher: stranger, nowMs: NOW + HOUR }), 'permission-denied');
  assert.equal(db.store.get(`${LATE_PASS_USES_COLLECTION}/${useId}`).status, 'redeemed');
  const undone = await undoLatePassUse(db, { useId, reason: 'Meant Lesson 4.4', teacher: me, nowMs: NOW + HOUR });
  assert.equal(undone.outcome, 'undone');
  assert.equal(db.store.get(`rewardGrants/${undone.restoredGrantId}`).status, 'available');
  assert.equal(JSON.stringify([...db.store].filter(([path]) => path.startsWith('studentAssignmentOverrides/'))), overrideBefore, 'the cutoff is not touched');
});

/* --------------------------------------------------------- the class line */

test('the class line counts this marking period\'s uses and the ones finished in time, for the class\'s teacher only', async () => {
  const periods = { periods: [{ id: 'mp2', order: 2 }, { id: 'mp3', order: 3 }], currentPeriodId: 'mp3' };
  const usedAt = new Date(NOW - 48 * HOUR).toISOString();
  const endsAt = new Date(NOW - 24 * HOUR).toISOString();
  const work = new Date(NOW - 30 * HOUR).toISOString();
  const doc = (id, extra) => ({ useId: id, studentId: 's1', classId: 'c1', assignmentId: id, status: 'redeemed', usedAt, windowEndsAt: endsAt, creditBefore: { 1: 0 }, markingPeriodId: 'mp3', ...extra });
  const db = memoryDb(world({
    'settings/gradingPeriods': periods,
    'grades/s1': { classId: 'c1', gradesByAssignment: { f1: { 1: { status: 'correct', lastAttemptAt: work } }, f2: { 1: { status: 'correct', lastAttemptAt: work } } } },
    [`${LATE_PASS_USES_COLLECTION}/f1`]: doc('f1'),
    [`${LATE_PASS_USES_COLLECTION}/f2`]: doc('f2', { markingPeriodId: null }),
    [`${LATE_PASS_USES_COLLECTION}/n1`]: doc('n1'),
    [`${LATE_PASS_USES_COLLECTION}/o1`]: doc('o1', { windowEndsAt: new Date(NOW + HOUR).toISOString() }),
    [`${LATE_PASS_USES_COLLECTION}/u1`]: doc('u1', { status: 'reversed' }),
    [`${LATE_PASS_USES_COLLECTION}/old`]: doc('old', { markingPeriodId: 'mp2' }),
    [`${LATE_PASS_USES_COLLECTION}/x1`]: doc('x1', { classId: 'c2', studentId: 's2' }),
  }));
  const summary = await loadLatePassClassSummary(db, { classId: 'c1', teacher: me, nowMs: NOW });
  assert.deepEqual(
    [summary.used, summary.finishedInTime, summary.open, summary.students],
    [4, 2, 1, 1],
    'f1, f2 (unstamped reads as current), n1 and o1; not the undone one, not MP2, not another class',
  );
  await rejectsCode(loadLatePassClassSummary(db, { classId: 'c1', teacher: stranger, nowMs: NOW }), 'permission-denied');
  await rejectsCode(loadLatePassClassSummary(db, { classId: '', teacher: me, nowMs: NOW }), 'invalid-argument');
});

test('the class line words', () => {
  assert.equal(latePassClassLineWords({ used: 12, finishedInTime: 9 }), 'Late Passes this marking period: 12 used, 9 finished in time.');
  assert.equal(latePassClassLineWords({ used: 3, finishedInTime: 1, open: 1 }), 'Late Passes this marking period: 3 used, 1 finished in time, 1 still open.');
  assert.equal(latePassClassLineWords({ used: 0 }), 'Late Passes this marking period: none used yet.');
  assert.match(executableSource(read('src/components/rewards/LatePassClassLine.jsx')), /⏰ \{latePassClassLineWords\(summary\)\}/);
});

/* ------------------------------------------------------------- give one */

test('a teacher gives a Late Pass with an end date; never one without; never in another teacher\'s class', async () => {
  const db = memoryDb(world());
  const given = await awardRewardGrant(db, { studentId: 's1', classId: 'c1', rewardCode: 'latePass', expiresInDays: 14, requestId: 'r1', teacher: me, nowMs: NOW });
  assert.equal(given.outcome, 'awarded');
  const grant = db.store.get(`rewardGrants/${given.grantId}`);
  assert.deepEqual([grant.rewardCode, grant.category, grant.status, grant.source.type], ['latePass', 'pass', 'available', 'teacher']);
  assert.equal(grant.expiresAt, new Date(NOW + 14 * 24 * HOUR).toISOString());
  await rejectsCode(awardRewardGrant(db, { studentId: 's1', classId: 'c1', rewardCode: 'latePass', expiresInDays: null, requestId: 'r2', teacher: me, nowMs: NOW }), 'invalid-argument');
  await rejectsCode(awardRewardGrant(db, { studentId: 's1', classId: 'c1', rewardCode: 'latePass', expiresInDays: 14, requestId: 'r3', teacher: stranger, nowMs: NOW }), 'permission-denied');
  // A Practice Pass may still have no end date.
  assert.equal((await awardRewardGrant(db, { studentId: 's1', classId: 'c1', rewardCode: 'practicePass', requestId: 'r4', teacher: me, nowMs: NOW })).outcome, 'awarded');
  // The given pass is one the student can spend.
  const spent = await spendLatePass(db, { studentId: 's1', assignmentId: 'a1', assess, nowMs: NOW });
  assert.equal(spent.outcome, 'used');
});

/* ---------------------------------------------------- the callables' gate */

test('a student, or nobody signed in, is refused by every teacher callable before any store runs', async () => {
  const require = createRequire(new URL('../../functions/index.js', import.meta.url));
  const functions = require('./rewardsFunctions.js');
  // With requestDistrictFromAccount on, the request wrapper reads a label-less caller's own record (and a
  // student's class) before the handler runs. There is no store here: the wrapper is handed one with no records,
  // so the read is answered rather than failing (a failed read is now refused 'unavailable' at the wrapper).
  const { standInAccountRecordReaderForTest, standInRecordAnchorReaderForTest } = require('./lib/districtRequest.js');
  const restore = [standInAccountRecordReaderForTest(async () => null), standInRecordAnchorReaderForTest(async () => null)];
  try {
    const student = { auth: { uid: 'u1', token: { role: 'student', studentId: 's1', email: 's1@school.org', email_verified: true } }, data: { classId: 'c1', useId: 'x', reason: 'r', enabled: true, openAtOnce: 1, perWeek: 2 } };
    for (const name of ['setLatePassClassPolicy', 'getLatePassClassSummary', 'undoLatePassUse']) {
      // eslint-disable-next-line no-await-in-loop
      await assert.rejects(functions[name].run(student), (error) => error.code === 'permission-denied', name);
      // eslint-disable-next-line no-await-in-loop
      await assert.rejects(functions[name].run({ data: student.data }), (error) => error.code === 'unauthenticated', name);
    }
  } finally {
    restore.reverse().forEach((undo) => undo());
  }
});

test('the teacher callables pass the verified teacher to the store, never one the request names', () => {
  const source = read('functions/rewardsFunctions.js');
  for (const name of ['setLatePassClassPolicy', 'getLatePassClassSummary', 'undoLatePassUse']) {
    const body = executableSource(topLevelDeclaration(source, `exports.${name}`));
    assert.match(body, /const teacher = await rewardTeacher\(request\);/, name);
    assert.match(body, /\bteacher,?\s*\}/, `${name} hands the store the verified teacher`);
    assert.doesNotMatch(body, /data\.teacher|request\.data\?\.teacher/, name);
  }
});

/* ------------------------------------------------- the assignment switch */

test('the Late Passes switch writes only a change, and the server reads what it wrote', () => {
  const cases = [
    // [stored, choice, written]
    [undefined, 'default', undefined],
    [undefined, 'off', { latePassEligible: false }],
    [undefined, 'allow', { latePassEligible: true }],
    [{ latePassEligible: false }, 'off', undefined],
    [{ latePassEligible: false }, 'default', {}],
    [{ latePassEligible: true }, 'off', { latePassEligible: false }],
    [{ practicePassEligible: false }, 'off', { practicePassEligible: false, latePassEligible: false }],
    [{ practicePassEligible: false, latePassEligible: true }, 'default', { practicePassEligible: false }],
    [{ latePassEligible: false }, undefined, undefined],
    [{ latePassEligible: false }, 'nonsense', undefined],
  ];
  for (const [stored, choice, expected] of cases) {
    assert.deepEqual(latePassPolicyAfterEdit(stored, choice), expected, `${JSON.stringify(stored)} + ${choice}`);
  }
  // Through the server's own reading, for a lesson and for a make-up.
  for (const choice of Object.values(LATE_PASS_CHOICE)) {
    const policy = latePassPolicyAfterEdit(undefined, choice);
    const assignment = policy ? { rewardPolicy: policy } : {};
    assert.equal(latePassChoiceOf(assignment), choice);
    assert.equal(latePassAssignmentAllowed(assignment, { isMakeup: false }), choice !== 'off', `lesson, ${choice}`);
    assert.equal(latePassAssignmentAllowed(assignment, { isMakeup: true }), choice === 'allow', `make-up, ${choice}`);
  }
});

test('both switches together: the Practice Pass change and the Late Pass change land in one policy', () => {
  // New assignment: Practice Passes off, Late Passes off.
  assert.deepEqual(rewardPolicyAfterSwitches(undefined, rewardPolicyForNewAssignment(false), 'off'), { practicePassEligible: false, latePassEligible: false });
  // New assignment, both at their defaults: nothing is stored.
  assert.equal(rewardPolicyAfterSwitches(undefined, rewardPolicyForNewAssignment(true), 'default'), undefined);
  // Edit: Practice Passes back on, Late Passes untouched.
  const stored = { practicePassEligible: false, latePassEligible: true };
  assert.deepEqual(rewardPolicyAfterSwitches(stored, rewardPolicyAfterEdit(stored, true), 'allow'), { latePassEligible: true });
  // Edit: only the Late Pass changes.
  assert.deepEqual(rewardPolicyAfterSwitches(stored, rewardPolicyAfterEdit(stored, false), 'off'), { practicePassEligible: false, latePassEligible: false });
  // Edit: nothing changes.
  assert.equal(rewardPolicyAfterSwitches(stored, rewardPolicyAfterEdit(stored, false), 'allow'), undefined);
});

test('the switch is offered where Classwork or Practice could reopen, says why on a test, and is absent otherwise', () => {
  assert.equal(latePassSwitchState(['warmup', 'classwork', 'practice', 'dol']), 'switch');
  assert.equal(latePassSwitchState(['practice']), 'switch');
  assert.equal(latePassSwitchState(['classwork', 'quiz']), 'assessment');
  assert.equal(latePassSwitchState(['test']), 'assessment');
  assert.equal(latePassSwitchState(['classwork', 'practice'], { testCycle: true }), 'assessment');
  assert.equal(latePassSwitchState(['warmup', 'dol']), 'none');
});

test('Assignment Review shows the switch and saves it on create and on edit', () => {
  const modal = executableSource(read('src/components/teacher/LessonPreflightModal.jsx'));
  assert.match(modal, /latePassSwitchState\(activityRoles, \{ testCycle: isTestCycleAssignment\(effectiveAssignmentV5\) \}\)/);
  assert.match(modal, /<LatePassAssignmentSwitch\s+applies=\{latePassSwitch === 'switch'\}\s+choice=\{draft\.latePassChoice\}\s+onChange=\{setLatePassChoice\}/);
  const actions = executableSource(read('src/app/teacher/workspaceAssignmentActions.js'));
  assert.match(actions, /const newRewardPolicy = rewardPolicyAfterSwitches\(undefined, rewardPolicyForNewAssignment\(teacherReview\.allowPracticePasses\), teacherReview\.latePassChoice\);/);
  assert.match(actions, /const nextRewardPolicy = rewardPolicyAfterSwitches\(\s*existing\.rewardPolicy,\s*rewardPolicyAfterEdit\(existing\.rewardPolicy, draft\.allowPracticePasses\),\s*draft\.latePassChoice,\s*\);/);
  // An edit opens with what is stored.
  assert.match(executableSource(read('src/app/teacher/TeacherWorkspace.jsx')), /latePassChoice: latePassChoiceOf\(assignment\),/);
  const control = executableSource(read('src/components/teacher/LatePassAssignmentSwitch.jsx'));
  assert.match(control, /Never on a quiz, a test or a Test Cycle\./);
});

/* -------------------------------------------- the teacher's words and wiring */

test('the drawer\'s words: each use, its window, before and now, and what Undo does', () => {
  const [row] = describeLatePassUses([{ useId: 'u1', assignmentTitle: 'Lesson 4.3', usedAt: new Date(NOW).toISOString(), windowEndsAt: new Date(NOW + 24 * HOUR).toISOString(), state: 'open', beforePercent: 20, afterPercent: 75 }], NOW + 5 * HOUR);
  assert.equal(row.windowLabel, 'Opened Wed 10:00 am · closes Thu 10:00 am');
  assert.equal(row.gradeLabel, 'Reopened work: 20% before, 75% now');
  assert.equal(row.chip, 'Open · 19 h left');
  assert.match(latePassUndoExplanation(row), /gets the pass back\. The assignment stays open for them until Thu 10:00 am, and work done in the 24 hours still counts\./);
  const [done] = describeLatePassUses([{ useId: 'u2', assignmentTitle: 'L', usedAt: new Date(NOW).toISOString(), windowEndsAt: new Date(NOW + 24 * HOUR).toISOString(), state: 'finished', beforePercent: 0, afterPercent: 100 }], NOW + 30 * HOUR);
  assert.equal(done.chip, 'Finished in time');
  assert.match(done.windowLabel, /closed Thu 10:00 am/);
  assert.match(latePassUndoExplanation(done), /No grade changes\./);
  // An undone use whose 24 hours are still running says "closes", not "closed".
  const [undone] = describeLatePassUses([{ useId: 'u3', assignmentTitle: 'L', usedAt: new Date(NOW).toISOString(), windowEndsAt: new Date(NOW + 24 * HOUR).toISOString(), state: 'undone' }], NOW + HOUR);
  assert.equal(undone.windowLabel, 'Opened Wed 10:00 am · closes Thu 10:00 am');
  assert.equal(teacherSourceLabel({ source: { type: 'program', id: 'late-pass-2026-27-mp3' } }), 'Given to every student');
  const view = buildTeacherRewardsView({ grants: [pass('g1')], latePassUses: [] }, NOW);
  assert.match(view.summary, /1 Late Pass ready/);
});

test('the drawer\'s Undo asks for a reason and confirms before it calls undoLatePassUse', () => {
  const panel = executableSource(read('src/components/teacher/rewards/StudentRewardsPanel.jsx'));
  const section = region(panel, 'aria-label="Late Passes used"', '</section>', 'Late Passes used');
  // The only call of undoLatePassUse is ReasonAction's onConfirm: no other button reaches it.
  assert.match(section, /<ReasonAction\s+label="Undo"\s+confirmLabel="[^"]+"\s+explanation=\{latePassUndoExplanation\(use\)\}\s+onConfirm=\{\(reason\) => act\(\(\) => undoLatePassUse\(\{ useId: use\.useId, reason \}\)\)\}\s+\/>/);
  assert.equal((section.match(/undoLatePassUse\(/g) || []).length, 1);
  // ReasonAction refuses an empty reason before calling anything.
  assert.match(region(panel, 'function ReasonAction(', '\n}\n', 'ReasonAction'), /if \(!reason\.trim\(\)\) \{ setError\([^)]*\); return; \}[\s\S]*await onConfirm\(reason\.trim\(\)\)/);
  // Give a reward offers the Late Pass, with no "No end date".
  assert.match(panel, /<option value="latePass">⏰ Late Pass<\/option>/);
  assert.match(panel, /const expiryOptions = rewardCode === 'latePass' \? LATE_PASS_EXPIRY_OPTIONS : EXPIRY_OPTIONS;/);
  assert.match(panel, /const LATE_PASS_EXPIRY_OPTIONS = EXPIRY_OPTIONS\.filter\(\(option\) => option\.value\);/);
});

test('the new teacher panels load on demand, never on the teacher\'s first load', () => {
  const lazy = read('src/app/lazyScreens.js');
  assert.match(lazy, /export const LatePassClassSettings = teacherPanel\(\(\) => import\('\.\.\/components\/rewards\/LatePassClassSettings\.jsx'\)\);/);
  assert.match(lazy, /export const LatePassClassLine = teacherPanel\(\(\) => import\('\.\.\/components\/rewards\/LatePassClassLine\.jsx'\)\);/);
  const workspace = executableSource(read('src/app/teacher/TeacherWorkspace.jsx'));
  assert.doesNotMatch(workspace, /import .*components\/rewards\/LatePassClass/);
  assert.match(workspace, /<LatePassClassSettings\s+classId=\{activeClass\.classId\}/);
  assert.match(workspace, /<LatePassClassLine classId=\{selectedGradebookClass\.classId\} \/>/);
  const settings = executableSource(read('src/components/rewards/LatePassClassSettings.jsx'));
  assert.match(settings, /await setLatePassClassPolicy\(\{ classId, enabled: draft\.enabled, openAtOnce: draft\.openAtOnce, perWeek: draft\.perWeek \}\)/);
});

/* ----------------------------------- the Codex finding on #694, fixed here */

test('a replayed use shows the finish-by time the server stored, not the check\'s estimate', () => {
  const check = { windowEndsWords: 'Thu 10:00 am' };
  // The check ran at 10:00; the student pressed the button at 10:20; the answer was lost and the retry replayed.
  const replay = { outcome: 'alreadyUsed', use: { windowEndsAt: new Date(NOW + 24 * HOUR + 20 * 60_000).toISOString() } };
  assert.equal(latePassFinishByWords(replay, check), 'Thu 10:20 am');
  assert.equal(latePassFinishByWords({ outcome: 'used', windowEndsWords: 'Thu 10:20 am' }, check), 'Thu 10:20 am');
  assert.equal(latePassFinishByWords({}, check), 'Thu 10:00 am');
  assert.match(executableSource(read('src/components/student/rewards/UseLatePassDialog.jsx')), /until: latePassFinishByWords\(result, answer\)/);
});
