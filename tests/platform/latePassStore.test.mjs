// The Late Pass on the server: check, use and undo (functions/shared/latePassStore.mjs),
// against a small in-memory database that runs transactions the way the store uses them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  LATE_PASS_USES_COLLECTION,
  REVIEW_MY_WORK_OPENS_COLLECTION,
  isTeamsMakeupAssignment,
  latePassInCurrentMarkingPeriod,
  latePassUseId,
  latePassWindowOpen,
  sectionAtFullCredit,
  undoLatePassUse,
  spendLatePass,
} from '../../functions/shared/latePassStore.mjs';
import { redeemPracticePass } from '../../functions/shared/rewardActionStore.mjs';
import { practicePassRedemptionId } from '../../functions/shared/classPointRewards.mjs';
import { resolveStudentDeadlines, resolveStudentOverride, studentAssignmentOverrideId } from '../../functions/shared/studentAssignmentOverrides.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const HOUR = 3_600_000;
const NOW = Date.parse('2026-12-09T16:00:00Z'); // Wed 10:00 am Chicago
const TEACHER = 'teacher@school.org';

/* ------------------------------------------------------------ the database */

const isSentinel = (value) => value && typeof value === 'object' && /Transform|Sentinel/.test(value.constructor?.name || '');
const plain = (value) => {
  if (value === null || typeof value !== 'object') return value;
  if (isSentinel(value)) return 'SERVER_VALUE';
  if (Array.isArray(value)) return value.map(plain);
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, plain(entry)]));
};

const memoryDb = (seed = {}) => {
  const store = new Map(Object.entries(seed).map(([path, data]) => [path, plain(data)]));
  const log = { writes: [], reads: 0 };
  const snap = (path) => {
    const value = store.has(path) ? structuredClone(store.get(path)) : undefined;
    return { id: path.split('/').pop(), exists: value !== undefined, data: () => (value === undefined ? undefined : structuredClone(value)) };
  };
  const docRef = (path) => ({
    path,
    id: path.split('/').pop(),
    collection: (name) => collectionRef(`${path}/${name}`),
    get: async () => { log.reads += 1; return snap(path); },
    create: async (data) => {
      if (store.has(path)) { const error = new Error('ALREADY_EXISTS'); error.code = 6; throw error; }
      store.set(path, plain(data)); log.writes.push(path);
    },
  });
  const collectionRef = (base, filters = []) => ({
    doc: (id) => docRef(`${base}/${id}`),
    where: (field, op, value) => collectionRef(base, [...filters, { field, op, value }]),
    _query: { base, filters },
  });
  const runQuery = ({ base, filters }) => {
    const docs = [...store.keys()]
      .filter((path) => path.startsWith(`${base}/`) && !path.slice(base.length + 1).includes('/'))
      .map((path) => snap(path))
      .filter((entry) => filters.every(({ field, op, value }) => op === '==' && entry.data()[field] === value));
    return { docs, size: docs.length, empty: docs.length === 0 };
  };
  const applyUpdate = (path, args) => {
    const current = structuredClone(store.get(path));
    if (!current) throw new Error(`NOT_FOUND ${path}`);
    for (let index = 0; index < args.length; index += 2) {
      const segments = args[index].segments;
      let target = current;
      segments.slice(0, -1).forEach((segment) => { target[segment] = target[segment] || {}; target = target[segment]; });
      const value = args[index + 1];
      if (isSentinel(value) && /Delete/.test(value.constructor.name)) delete target[segments.at(-1)];
      else target[segments.at(-1)] = plain(value);
    }
    store.set(path, current);
  };
  return {
    store,
    log,
    collection: (name) => collectionRef(name),
    runTransaction: async (fn) => {
      const pending = [];
      const result = await fn({
        get: async (ref) => { log.reads += 1; return ref._query ? runQuery(ref._query) : snap(ref.path); },
        set: (ref, data) => pending.push(() => store.set(ref.path, plain(data))),
        update: (ref, ...args) => pending.push(() => applyUpdate(ref.path, args)),
      });
      pending.forEach((write) => write());
      log.writes.push(...pending.map(() => 'tx'));
      return result;
    },
  };
};

/* ------------------------------------------------------------- the world */

const LESSON = {
  title: 'Lesson 4.3',
  assignedClassIds: ['c1'],
  dueAt: '2026-12-07T23:59:00-06:00',
  questions: [{ activityRole: 'warmup' }, { activityRole: 'classwork' }, { activityRole: 'practice' }, { activityRole: 'dol' }],
};
const assess = ({ assignment }) => ({
  assignedToClass: (assignment.assignedClassIds || []).includes('c1'),
  isAssessment: assignment.kind === 'test',
  indicesByRole: { warmup: [0], classwork: [1], practice: [2], dol: [3] },
  manuallyClosedRoles: assignment.closedByHand || [],
});
const pass = (id, extra = {}) => ({
  grantId: id, rewardCode: 'latePass', category: 'pass', studentId: 's1', classId: 'c1', status: 'available',
  expiresAt: '2027-03-13T05:59:59.999Z', awardedAt: '2026-12-07T15:00:00.000Z', history: [], ...extra,
});
const world = (extra = {}) => ({
  'grades/s1': { classId: 'c1', assignedTeacherEmail: TEACHER, gradesByAssignment: { a1: { 1: { attemptCount: 1, totalAttempts: 1, partialCredit: 40, bestPartialCredit: 40, status: 'partial' } } } },
  'classes/c1': { teacherOfRecord: TEACHER, status: 'active' },
  'assignments/a1': LESSON,
  'assignments/a2': { ...LESSON, title: 'Lesson 4.4' },
  'rewardGrants/lp1': pass('lp1', { expiresAt: '2027-03-13T05:59:59.999Z' }),
  'rewardGrants/lp2': pass('lp2', { expiresAt: '2026-12-20T05:59:59.999Z' }),
  ...extra,
});
const use = (db, assignmentId = 'a1', options = {}) => spendLatePass(db, { studentId: 's1', assignmentId, assess, nowMs: NOW, ...options });
const useDoc = (db, assignmentId = 'a1') => db.store.get(`${LATE_PASS_USES_COLLECTION}/${latePassUseId({ studentId: 's1', classId: 'c1', assignmentId })}`);

/* ------------------------------------------------------------------ tests */

test('using a pass spends the soonest-expiring one, opens 24 hours, and every deadline reader sees the work open', async () => {
  const db = memoryDb(world());
  const answer = await use(db);
  assert.equal(answer.outcome, 'used');
  assert.equal(answer.grantId, 'lp2');
  assert.equal(db.store.get('rewardGrants/lp2').status, 'redeemed');
  assert.equal(db.store.get('rewardGrants/lp2').redemption.targetKind, 'assignmentReopen');
  assert.equal(db.store.get('rewardGrants/lp1').status, 'available');
  const stored = useDoc(db);
  assert.equal(stored.windowEndsAt, new Date(NOW + 24 * HOUR).toISOString());
  assert.deepEqual(stored.reopens, ['classwork', 'practice']);
  assert.deepEqual(stored.creditBefore, { 1: 40, 2: 0 });
  assert.deepEqual(stored.authorizedTeacherEmails, [TEACHER]);

  // The student's own override says the cutoff is the end of the window, and the one resolver every reader uses agrees.
  const record = db.store.get(`studentAssignmentOverrides/${studentAssignmentOverrideId('s1', 'a1')}`);
  assert.equal(record.lateDueAt, new Date(NOW + 24 * HOUR).toISOString());
  // No attendance stub: the return check-in must not read this as an absence extension.
  assert.equal(record.extension ?? null, null);
  const override = resolveStudentOverride({ assignment: db.store.get('assignments/a1'), studentId: 's1', privateOverride: record });
  const deadlines = resolveStudentDeadlines({ assignment: db.store.get('assignments/a1'), override, timeZone: 'America/Chicago' });
  assert.equal(deadlines.finalCloseAtMs, NOW + 24 * HOUR);
  // The on-time due date does not move.
  assert.equal(deadlines.dueAtMs, Date.parse('2026-12-07T23:59:00-06:00'));
  // A staff history entry, as for every override change.
  assert.ok([...db.store.keys()].some((path) => path.startsWith('grades/s1/assignmentOverrideEvents/')));
  assert.equal([...db.store.values()].find((value) => value.kind === 'latePass')?.actorRole, 'student');
});

test('a double click, a second tab or a retry spends nothing more', async () => {
  const db = memoryDb(world());
  await use(db);
  const again = await use(db);
  assert.equal(again.outcome, 'alreadyUsed');
  assert.equal(db.store.get('rewardGrants/lp1').status, 'available');
});

test('the check answers in plain words and writes nothing', async () => {
  const db = memoryDb(world());
  const before = JSON.stringify([...db.store]);
  const answer = await use(db, 'a1', { check: true });
  assert.equal(answer.outcome, 'checked');
  assert.equal(answer.allowed, true);
  assert.equal(answer.sentence, 'Classwork and Practice open. The Warm-Up and exit ticket stay closed.');
  assert.equal(answer.windowEndsWords, 'Thu 10:00 am');
  assert.equal(answer.recoveryMayOpen, true);
  assert.equal(answer.passesHeld, 2);
  assert.equal(JSON.stringify([...db.store]), before);
  const refused = await use(memoryDb(world({ 'assignments/a1': { ...LESSON, kind: 'test' } })), 'a1', { check: true });
  assert.deepEqual([refused.allowed, refused.reason, refused.message], [false, 'test-assignment', 'This is a test. Use the retest instead.']);
});

test('every refusal the server can see spends nothing and writes nothing', async () => {
  const later = new Date(NOW + 2 * HOUR).toISOString();
  const cases = [
    ['a test', { 'assignments/a1': { ...LESSON, kind: 'test' } }, 'test-assignment'],
    ['not in the class', { 'assignments/a1': { ...LESSON, assignedClassIds: ['c9'] } }, 'not-assigned-to-class'],
    ['still open', { 'assignments/a1': { ...LESSON, dueAt: later } }, 'still-open'],
    ['the class turned passes off', { 'latePassClassPolicies/c1': { enabled: false } }, 'class-disabled'],
    ['the teacher switched it off', { 'assignments/a1': { ...LESSON, rewardPolicy: { latePassEligible: false } } }, 'reward-policy-disabled'],
    ['a make-up', { 'teamsSyncClasses/c1': { makeupRules: { 'sec|col': { options: [{ assignmentId: 'a1', section: '', title: 'MU' }], need: 1, cap: 70, effect: 'raise' } } } }, 'makeup-assignment'],
    ['an integrity zero', { 'grades/s1': { classId: 'c1', assignedTeacherEmail: TEACHER, teacherGradeOverridesByAssignment: { a1: { __assignment: { active: true, source: 'teacher-assignment-zero', score: 0 } } } } }, 'integrity-zero'],
    ['a grade the teacher set', { 'grades/s1': { classId: 'c1', assignedTeacherEmail: TEACHER, teacherGradeOverridesByAssignment: { a1: { __assignment: { active: true, source: 'teacher', score: 85 } } } } }, 'teacher-set-grade'],
    ['an earlier marking period', { 'assignments/a1': { ...LESSON, gradingPeriod: { id: 'mp2' } }, 'settings/gradingPeriods': { periods: [{ id: 'mp2', order: 2 }, { id: 'mp3', order: 3 }], currentPeriodId: 'mp3' } }, 'earlier-marking-period'],
    ['solutions opened', { [`grades/s1/${REVIEW_MY_WORK_OPENS_COLLECTION}/a1`]: { assignmentId: 'a1' } }, 'solutions-viewed'],
    ['Classwork and Practice closed by hand', { 'assignments/a1': { ...LESSON, closedByHand: ['classwork', 'practice'] } }, 'nothing-reopens'],
    ['no passes', { 'rewardGrants/lp1': pass('lp1', { status: 'redeemed' }), 'rewardGrants/lp2': pass('lp2', { expiresAt: '2026-12-01T00:00:00.000Z' }) }, 'no-pass'],
    ['another student\'s pass', { 'rewardGrants/lp1': pass('lp1', { studentId: 's2' }), 'rewardGrants/lp2': pass('lp2', { studentId: 's2' }) }, 'no-pass'],
    ['a Practice Pass here and no Classwork left', {
      'grades/s1': { classId: 'c1', assignedTeacherEmail: TEACHER, gradesByAssignment: { a1: { 1: { status: 'correct', bestPartialCredit: 100, attemptCount: 1 } } } },
      [`classPointRewardRedemptions/${practicePassRedemptionId({ studentId: 's1', classId: 'c1', assignmentId: 'a1' })}`]: { status: 'redeemed' },
    }, 'nothing-reopens'],
  ];
  for (const [name, extra, reason] of cases) {
    const db = memoryDb(world(extra));
    const before = JSON.stringify([...db.store]);
    await assert.rejects(use(db), (error) => error.name === 'LatePassError' && error.detail?.reason === reason, name);
    assert.equal(JSON.stringify([...db.store]), before, name);
  }
  // An open integrity review, read before the transaction.
  const db = memoryDb(world());
  await assert.rejects(use(db, 'a1', { readOpenReview: async ({ studentId, assignmentId }) => studentId === 's1' && assignmentId === 'a1' }), (error) => error.detail?.reason === 'integrity-review');
});

test('one window at a time; then the class\'s weekly limit (here 2; the default is 4)', async () => {
  const db = memoryDb(world({ 'rewardGrants/lp3': pass('lp3'), 'assignments/a3': { ...LESSON, title: 'Lesson 4.5' }, 'latePassClassPolicies/c1': { perWeek: 2 } }));
  await use(db, 'a1');
  await assert.rejects(use(db, 'a2'), (error) => error.detail?.reason === 'window-open');
  // A day later the first window has ended: a second use this week is fine, a third is not.
  await spendLatePass(db, { studentId: 's1', assignmentId: 'a2', assess, nowMs: NOW + 25 * HOUR });
  await assert.rejects(spendLatePass(db, { studentId: 's1', assignmentId: 'a3', assess, nowMs: NOW + 50 * HOUR }), (error) => error.detail?.reason === 'week-limit');
  // With no class setting, the third pass that week is fine (owner 2026-12-04: up to 4 a week).
  const open = memoryDb(world({ 'rewardGrants/lp3': pass('lp3'), 'assignments/a3': { ...LESSON, title: 'Lesson 4.5' } }));
  await use(open, 'a1');
  await spendLatePass(open, { studentId: 's1', assignmentId: 'a2', assess, nowMs: NOW + 25 * HOUR });
  const third = await spendLatePass(open, { studentId: 's1', assignmentId: 'a3', assess, nowMs: NOW + 50 * HOUR });
  assert.equal(third.outcome, 'used');
});

test('a Late Pass never shortens a later cutoff the student already has', async () => {
  // An absence extension was granted to the end of the 12th, then the student's own cutoff passed... it has not: still open.
  const record = { studentId: 's1', assignmentId: 'a1', lateDueAt: new Date(NOW + 72 * HOUR).toISOString() };
  const db = memoryDb(world({ [`studentAssignmentOverrides/${studentAssignmentOverrideId('s1', 'a1')}`]: record }));
  await assert.rejects(use(db), (error) => error.detail?.reason === 'still-open');
});

test('the teacher\'s undo gives the pass back and keeps the work; a second undo does nothing; another teacher cannot', async () => {
  const db = memoryDb(world({ 'classes/c2': { teacherOfRecord: 'other@school.org' } }));
  const used = await use(db);
  await assert.rejects(undoLatePassUse(db, { useId: used.useId, reason: 'Wrong one', teacher: { email: 'other@school.org' }, nowMs: NOW + HOUR }));
  await assert.rejects(undoLatePassUse(db, { useId: used.useId, reason: '', teacher: { email: TEACHER }, nowMs: NOW + HOUR }), /Say why/);
  const undone = await undoLatePassUse(db, { useId: used.useId, reason: 'Wrong one', teacher: { email: TEACHER }, nowMs: NOW + HOUR });
  assert.equal(undone.outcome, 'undone');
  const restored = db.store.get(`rewardGrants/${undone.restoredGrantId}`);
  assert.equal(restored.rewardCode, 'latePass');
  assert.equal(restored.status, 'available');
  assert.equal(restored.source.type, 'restored');
  assert.equal(restored.source.restoresGrantId, 'lp2');
  // The original end (Dec 20) is later than 7 days from now, so it is kept.
  assert.equal(restored.expiresAt, '2026-12-20T05:59:59.999Z');
  assert.equal(useDoc(db).status, 'reversed');
  assert.equal(useDoc(db).reversal.reason, 'Wrong one');
  // The spent pass stays redeemed (terminal states never change), and the window is not shortened.
  assert.equal(db.store.get('rewardGrants/lp2').status, 'redeemed');
  assert.equal(db.store.get(`studentAssignmentOverrides/${studentAssignmentOverrideId('s1', 'a1')}`).lateDueAt, new Date(NOW + 24 * HOUR).toISOString());
  assert.equal((await undoLatePassUse(db, { useId: used.useId, reason: 'again', teacher: { email: TEACHER }, nowMs: NOW + HOUR })).outcome, 'alreadyUndone');
  // An undone use does not block a new one on the same assignment.
  const again = await spendLatePass(db, { studentId: 's1', assignmentId: 'a1', assess, nowMs: NOW + 30 * HOUR + 7 * 24 * HOUR });
  assert.equal(again.outcome, 'used');
  assert.equal(useDoc(db).previousUses.length, 1);
});

test('a Practice Pass is refused while a Late Pass window is open on the same assignment, and allowed after', async () => {
  const lesson = { ...LESSON, sections: [] };
  const db = memoryDb(world({ 'assignments/a1': lesson, 'rewardGrants/pp1': { ...pass('pp1'), rewardCode: 'practicePass' } }));
  await use(db);
  const practice = (nowMs) => redeemPracticePass(db, {
    studentId: 's1', assignmentId: 'a1', payWith: 'pass', nowMs,
    assess: () => ({ assignedToClass: true, isTestCycleAssignment: false, practiceIndices: [2] }),
  });
  await assert.rejects(practice(NOW + HOUR), (error) => error.detail?.reason === 'late-pass-open' && /Do the Practice now/.test(error.message));
  assert.equal(db.store.get('rewardGrants/pp1').status, 'available');
  assert.equal(latePassWindowOpen(useDoc(db), NOW + 24 * HOUR - 1), true);
  assert.equal(latePassWindowOpen(useDoc(db), NOW + 24 * HOUR), false);
  // After the window the Practice Pass's own rules decide. Since #690 a pass
  // may be used on closed work, so it goes through: see the policy test below.
  assert.equal((await practice(NOW + 25 * HOUR)).outcome, 'redeemed');
});

/* ---- fitted on the Late Pass (#690 on #695): S8, S6, and the policy ---- */

const TEAMS_LINKED = { 'teamsSyncClasses/c1': { sections: [{ sectionId: 'teams-1' }] } };
const practicePass = (db, nowMs, extra = {}) => redeemPracticePass(db, {
  studentId: 's1', assignmentId: 'a1', payWith: 'pass', nowMs,
  assess: () => ({ assignedToClass: true, isTestCycleAssignment: false, practiceIndices: [2] }),
  ...extra,
});

test('S8: a Practice Pass check during an open Late Pass window answers late-pass-open, and spends and writes nothing', async () => {
  const db = memoryDb(world({ 'assignments/a1': { ...LESSON, sections: [] }, 'rewardGrants/pp1': { ...pass('pp1'), rewardCode: 'practicePass' }, ...TEAMS_LINKED }));
  await use(db);
  const before = structuredClone([...db.store.entries()]);
  const writesBefore = db.log.writes.length;
  // A check never throws on a business rule: it answers with the refusal.
  const answer = await practicePass(db, NOW + HOUR, { check: true });
  assert.equal(answer.outcome, 'check');
  assert.equal(answer.eligible, false);
  assert.equal(answer.code, 'late-pass-open');
  assert.match(answer.message, /Late Pass is open/);
  // Nothing spent, nothing written.
  assert.deepEqual([...db.store.entries()], before);
  assert.equal(db.log.writes.length, writesBefore);
  assert.equal(db.store.get('rewardGrants/pp1').status, 'available');
  // The same with Class Points.
  const withPoints = await practicePass(db, NOW + HOUR, { check: true, payWith: 'classPoints' });
  assert.equal(withPoints.code, 'late-pass-open');
  assert.deepEqual([...db.store.entries()], before);
  // The use still refuses the way it always did.
  await assert.rejects(practicePass(db, NOW + HOUR), (error) => error.detail?.reason === 'late-pass-open');
  assert.equal(db.store.get('rewardGrants/pp1').status, 'available');
});

test('policy: after a Late Pass window closes, a Practice Pass may still give that Practice 100', async () => {
  const db = memoryDb(world({ 'assignments/a1': { ...LESSON, sections: [] }, 'rewardGrants/pp1': { ...pass('pp1'), rewardCode: 'practicePass' }, ...TEAMS_LINKED }));
  await use(db);
  const after = NOW + 24 * HOUR;
  const check = await practicePass(db, after, { check: true });
  assert.equal(check.eligible, true);
  assert.equal(check.teams.counts, true, 'the check says the Practice will count as 100 in TEAMS');
  const used = await practicePass(db, after);
  assert.equal(used.outcome, 'redeemed');
  assert.equal(used.teams.counts, true);
  assert.equal(db.store.get('rewardGrants/pp1').status, 'redeemed');
  // The Late Pass's own record is untouched by it.
  assert.equal(useDoc(db).status, 'redeemed');
});

const teacherGraded = (overrides) => ({
  'grades/s1': {
    ...world()['grades/s1'],
    teacherGradeOverridesByAssignment: { a1: overrides },
  },
});

test('S6: a Practice the teacher graded question by question is complete: a Late Pass reopens Classwork only', async () => {
  const db = memoryDb(world(teacherGraded({ 2: { active: true, score: 60 } })));
  const check = await use(db, 'a1', { check: true });
  assert.equal(check.allowed, true);
  assert.deepEqual(check.reopens, ['classwork']);
  assert.equal(check.recoveryMayOpen, false);
  const used = await use(db);
  assert.deepEqual(useDoc(db).reopens, ['classwork']);
  assert.equal(used.outcome, 'used');
});

test('S6: with Classwork done too, nothing reopens: refused, and nothing is spent', async () => {
  const grades = teacherGraded({ 2: { active: true, score: 60 } });
  grades['grades/s1'].gradesByAssignment = { a1: { 1: { attemptCount: 1, totalAttempts: 1, status: 'correct', bestPartialCredit: 100 } } };
  const db = memoryDb(world(grades));
  const check = await use(db, 'a1', { check: true });
  assert.equal(check.allowed, false);
  assert.equal(check.reason, 'nothing-reopens');
  await assert.rejects(use(db), (error) => error.detail?.reason === 'nothing-reopens');
  assert.equal(db.store.get('rewardGrants/lp1').status, 'available');
  assert.equal(db.store.get('rewardGrants/lp2').status, 'available');
  assert.equal(useDoc(db), undefined);
});

test('S6: a whole-assignment grade the teacher set refuses the Late Pass, and nothing is spent', async () => {
  const db = memoryDb(world(teacherGraded({ __assignment: { active: true, score: 80 } })));
  const check = await use(db, 'a1', { check: true });
  assert.equal(check.allowed, false);
  assert.equal(check.reason, 'teacher-set-grade');
  await assert.rejects(use(db), (error) => error.detail?.reason === 'teacher-set-grade');
  assert.equal(db.store.get('rewardGrants/lp2').status, 'available');
  assert.equal(useDoc(db), undefined);
});

test('S6: only Practice, only a grade in force: a teacher grade on a Classwork question, or an inactive one on Practice, closes nothing', async () => {
  for (const overrides of [{ 1: { active: true, score: 50 } }, { 2: { active: false, score: 60 } }, { 2: { active: true, score: null } }]) {
    const db = memoryDb(world(teacherGraded(overrides)));
    const check = await use(db, 'a1', { check: true });
    assert.deepEqual(check.reopens, ['classwork', 'practice'], JSON.stringify(overrides));
  }
});

test('the helpers: the marking period rule, a make-up, a finished section', () => {
  const settings = { periods: [{ id: 'mp2', order: 2 }, { id: 'mp3', order: 3, archived: true }], currentPeriodId: 'mp3' };
  assert.equal(latePassInCurrentMarkingPeriod({}, settings), true);
  // An archived current period is not current: the last live one is.
  assert.equal(latePassInCurrentMarkingPeriod({ gradingPeriod: { id: 'mp2' } }, settings), true);
  assert.equal(latePassInCurrentMarkingPeriod({ gradingPeriod: { id: 'mp3' } }, settings), false);
  assert.equal(latePassInCurrentMarkingPeriod({ gradingPeriod: { id: 'mp3' } }, null), true);
  assert.equal(isTeamsMakeupAssignment({ makeups: { 'a|b': { assignmentId: 'mu1' } } }, 'mu1'), true);
  assert.equal(isTeamsMakeupAssignment({ makeups: { 'a|b': { assignmentId: 'mu1' } } }, 'a1'), false);
  assert.equal(sectionAtFullCredit({ 0: { status: 'correct' }, 1: { bestPartialCredit: 100 } }, [0, 1]), true);
  assert.equal(sectionAtFullCredit({ 0: { status: 'correct' } }, [0, 1]), false);
  assert.equal(sectionAtFullCredit({}, []), false);
});

test('Review My Work records the first open, and re-checks the cutoff in the same transaction a Late Pass would conflict with', () => {
  const source = executableSource(readFileSync(new URL('../../functions/lib/reviewMyWork.js', import.meta.url), 'utf8'));
  assert.match(source, /const REVIEW_MY_WORK_OPENS_COLLECTION = "reviewMyWorkOpens";/);
  assert.equal(REVIEW_MY_WORK_OPENS_COLLECTION, 'reviewMyWorkOpens');
  // The transaction: it reads the student's override (what spendLatePass writes) and the open record
  // (what spendLatePass reads), works the cutoff out again from that read, and creates the record only
  // while the work is still closed. A Late Pass and an open therefore cannot both commit.
  // (Since 2026-12-09 the transaction is recordSolutionsOpened: Review My
  // Work and "Practice anyway" on the closed copy both write through it, so
  // the same reads guard both.)
  const transaction = /async function recordSolutionsOpened\([\s\S]*?return db\.runTransaction\(async \(transaction\) => \{([\s\S]*?)\n {2}\}\);/.exec(source)?.[1] || '';
  assert.match(source, /const stillClosed = await recordSolutionsOpened\(\{ db, deps, gradeRef, overrideId, assignment, assignmentId, studentId, profile: gradeData\.profile \|\| null, now \}\);/);
  assert.match(source, /const recorded = await recordSolutionsOpened\(\{/);
  assert.match(transaction, /transaction\.get\(overrideRef\)/);
  assert.match(transaction, /transaction\.get\(openRef\)/);
  assert.match(transaction, /const closeNow = deps\.deadlines\.assignmentFinalCloseAt\([\s\S]*privateOverride: overrideNow\?\.exists/);
  assert.match(transaction, /if \(closeNow === null \|\| !\(Number\(now\) > Number\(closeNow\)\)\) return false;\s*if \(!openNow\.exists\) transaction\.create\(openRef/);
  // Reopened since the first check: nothing is shown.
  assert.match(source, /if \(!stillClosed\) \{\s*throw new HttpsError\("failed-precondition"/);
  // ...and that happens before the solutions are built.
  assert.ok(source.indexOf('if (!stillClosed)') < source.indexOf('return projectReviewMyWork({'));
});

test('the callables are wired to the store, the student\'s callable takes the student from the token, and undo needs a teacher', () => {
  const source = executableSource(readFileSync(new URL('../../functions/rewardsFunctions.js', import.meta.url), 'utf8'));
  // Each handler runs under the district request wrapper (functions/lib/districtRequest.js), given its own name.
  assert.match(source, /exports\.checkLatePassUse = onCall\(withCallerDistrict\("checkLatePassUse", checkLatePass\)\)/);
  assert.match(source, /async function checkLatePass\(request\) \{\s*const \{ studentId \} = requireStudent\(request\);\s*const \[answer, lateAnswersWaiting\] = await Promise\.all\(\[\s*runLatePass\(request, \{ check: true \}\),/);
  assert.match(source, /exports\.useLatePass = onCall\(withCallerDistrict\("useLatePass", \(request\) => runLatePass\(request, \{ check: false \}\)\)\)/);
  assert.match(source, /async function runLatePass\(request, \{ check \}\) \{\s*const \{ studentId \} = requireStudent\(request\);/);
  assert.match(source, /exports\.undoLatePassUse = onCall\(withCallerDistrict\("undoLatePassUse", async \(request\) => \{\s*const teacher = await rewardTeacher\(request\);/);
});

test('a pass given back by an undo lasts at least 7 more days', async () => {
  const db = memoryDb(world({ 'rewardGrants/lp1': pass('lp1', { status: 'redeemed' }), 'rewardGrants/lp2': pass('lp2', { expiresAt: '2026-12-11T05:59:59.999Z' }) }));
  const used = await use(db);
  const undone = await undoLatePassUse(db, { useId: used.useId, reason: 'Wrong one', teacher: { email: TEACHER }, nowMs: NOW + HOUR });
  assert.equal(db.store.get(`rewardGrants/${undone.restoredGrantId}`).expiresAt, new Date(NOW + HOUR + 7 * 24 * HOUR).toISOString());
});

test('the override change a Late Pass makes never moves a cutoff earlier, and leaves the attendance stub as it was', async () => {
  const { OVERRIDE_CHANGE, planStudentOverrideChange } = await import('../../functions/shared/studentAssignmentOverrides.mjs');
  const plan = (existingPrivate, lateDueAt) => planStudentOverrideChange({
    assignmentId: 'a1', assignment: LESSON, studentId: 's1', existingPrivate,
    change: { kind: OVERRIDE_CHANGE.LATE_PASS, lateDueAt }, authorization: { classId: 'c1' }, actor: { role: 'student' }, nowMs: NOW,
    storageMode: { mirrorShared: false, sharedRetired: true },
  }).after;
  const stub = { dateKey: '2026-12-08', grantedAt: NOW - 48 * HOUR };
  const later = new Date(NOW + 72 * HOUR).toISOString();
  const windowEnd = new Date(NOW + 24 * HOUR).toISOString();
  assert.equal(plan({ lateDueAt: later, extension: stub }, windowEnd).lateDueAt, later);
  assert.deepEqual(plan({ lateDueAt: later, extension: stub }, windowEnd).extension, stub);
  assert.equal(plan({ lateDueAt: new Date(NOW - HOUR).toISOString() }, windowEnd).lateDueAt, windowEnd);
  assert.equal(plan(null, windowEnd).lateDueAt, windowEnd);
  assert.equal(plan(null, windowEnd).extension, null);
  assert.throws(() => plan(null, 'not a date'), /end of its window/);
});
