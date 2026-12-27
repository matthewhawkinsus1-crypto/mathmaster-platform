// THE LATE PASS, WOVEN INTO WHERE STUDENTS MEET CLOSED WORK (owner, 2026-12-09).
//
//   - a teacher allows a Late Pass after the solutions were seen (the lock is
//     lifted, only that lock, by the class's teacher only, and it is recorded);
//   - Review My Work asks before the solutions end the pass (the lock is
//     written only after "See the solutions anyway");
//   - "Practice anyway" on the closed copy writes the same lock;
//   - a closed make-up reads as closed, and as reopenable only where the
//     teacher allows a Late Pass on it;
//   - the offer on the closed assignment's screen, the Grades row and the
//     teacher's panel are wired to the server's decision.
//
// Synthetic students only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  LATE_PASS_SOLUTION_UNLOCKS_COLLECTION,
  REVIEW_MY_WORK_OPENS_COLLECTION,
  allowLatePassAfterSolutions,
  loadLatePassSolutionLocks,
  spendLatePass,
} from '../../functions/shared/latePassStore.mjs';
import * as card from '../../functions/shared/myTeamsGrades.mjs';
import { normalizeMyTeamsGrades } from '../../src/platform/student/myTeamsGrades.js';
import { TEAMS_LATE_PASS_TARGET, buildTeamsGradebook } from '../../src/platform/student/teamsGradebookModel.js';
import { TEAMS_LATE_PASS_KIND } from '../../src/platform/student/teamsNextStepsModel.js';
import {
  LATE_PASS_LOCK_NOTE,
  LATE_PASS_OFFER,
  gradeRowOffersLatePass,
  latePassOfferFrom,
} from '../../src/platform/rewards/latePassCandidates.js';
import { describeLatePassSolutionLocks } from '../../src/platform/rewards/teacherRewardsModel.js';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { functionsBackendSource, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const require = createRequire(import.meta.url);
const reviewMyWork = require('../../functions/lib/reviewMyWork.js');
const { capsOfAssignment } = require('../../functions/lib/myTeamsGrades.js');
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const HOUR = 3_600_000;
const NOW = Date.parse('2026-12-09T16:00:00Z'); // Wed 10:00 am Chicago
const TEACHER = 'teacher@example.org';
const OTHER_TEACHER = 'other@example.org';

/* ------------------------------------------------------------ the database */

const isSentinel = (value) => value && typeof value === 'object' && /Transform|Sentinel/.test(value.constructor?.name || '');
const plain = (value) => {
  if (value === null || typeof value !== 'object') return value;
  if (isSentinel(value)) return 'SERVER_VALUE';
  if (Array.isArray(value)) return value.map(plain);
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, plain(entry)]));
};
// Documents, queries, subcollections and transactions, the way the stores use them.
const memoryDb = (seed = {}) => {
  const store = new Map(Object.entries(seed).map(([path, data]) => [path, plain(data)]));
  const snap = (path) => {
    const value = store.has(path) ? structuredClone(store.get(path)) : undefined;
    return { id: path.split('/').pop(), exists: value !== undefined, data: () => (value === undefined ? undefined : structuredClone(value)) };
  };
  const runQuery = ({ base, filters }) => {
    const docs = [...store.keys()]
      .filter((path) => path.startsWith(`${base}/`) && !path.slice(base.length + 1).includes('/'))
      .map((path) => snap(path))
      .filter((entry) => filters.every(({ field, value }) => entry.data()[field] === value));
    return { docs, size: docs.length, empty: docs.length === 0 };
  };
  const docRef = (path) => ({
    path,
    id: path.split('/').pop(),
    collection: (name) => collectionRef(`${path}/${name}`),
    get: async () => snap(path),
  });
  const collectionRef = (base, filters = []) => ({
    doc: (id) => docRef(`${base}/${id}`),
    where: (field, op, value) => collectionRef(base, [...filters, { field, op, value }]),
    select: () => collectionRef(base, filters),
    limit: () => collectionRef(base, filters),
    get: async () => runQuery({ base, filters }),
    _query: { base, filters },
  });
  return {
    store,
    collection: (name) => collectionRef(name),
    runTransaction: async (fn) => {
      const pending = [];
      const result = await fn({
        get: async (ref) => (ref._query ? runQuery(ref._query) : snap(ref.path)),
        set: (ref, data) => pending.push(() => store.set(ref.path, plain(data))),
        create: (ref, data) => pending.push(() => { if (store.has(ref.path)) throw new Error('ALREADY_EXISTS'); store.set(ref.path, plain(data)); }),
        delete: (ref) => pending.push(() => store.delete(ref.path)),
        update: () => { throw new Error('not used here'); },
      });
      pending.forEach((write) => write());
      return result;
    },
  };
};

/* -------------------------------------------------------------- the world */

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
  manuallyClosedRoles: [],
});
const pass = (id) => ({
  grantId: id, rewardCode: 'latePass', category: 'pass', studentId: 's1', classId: 'c1', status: 'available',
  expiresAt: '2027-03-13T05:59:59.999Z', awardedAt: '2026-12-07T15:00:00.000Z', history: [],
});
const LOCK = `grades/s1/${REVIEW_MY_WORK_OPENS_COLLECTION}/a1`;
const UNLOCK = `grades/s1/${LATE_PASS_SOLUTION_UNLOCKS_COLLECTION}/a1`;
const world = (extra = {}) => ({
  'grades/s1': { classId: 'c1', assignedTeacherEmail: TEACHER, gradesByAssignment: {} },
  'classes/c1': { teacherOfRecord: TEACHER, status: 'active' },
  'classes/c2': { teacherOfRecord: OTHER_TEACHER, status: 'active' },
  'assignments/a1': LESSON,
  'rewardGrants/lp1': pass('lp1'),
  ...extra,
});
const check = (db, assignmentId = 'a1') => spendLatePass(db, { studentId: 's1', assignmentId, assess, nowMs: NOW, check: true });
const allow = (db, input = {}) => allowLatePassAfterSolutions(db, {
  studentId: 's1', classId: 'c1', assignmentId: 'a1', teacher: { email: TEACHER }, nowMs: NOW, ...input,
});
const rejects = (promise, code) => assert.rejects(promise, (error) => { assert.equal(error.code, code, error.message); return true; });

/* --------------------------------------------- E. the teacher lifts the lock */

test('the class teacher allows a Late Pass after the solutions were seen: the lock goes, who and when is kept, and the pass can be used', async () => {
  const db = memoryDb(world({ [LOCK]: { assignmentId: 'a1', firstOpenedAtMs: NOW - HOUR } }));
  const before = await check(db);
  assert.equal(before.allowed, false);
  assert.equal(before.reason, 'solutions-viewed');

  const answer = await allow(db);
  assert.equal(answer.outcome, 'allowed');
  assert.equal(db.store.has(LOCK), false, 'the lock is lifted');
  const record = db.store.get(UNLOCK);
  assert.equal(record.count, 1);
  assert.equal(record.lastByEmail, TEACHER);
  assert.equal(record.lastAt, new Date(NOW).toISOString());
  assert.deepEqual(record.unlocks, [{ at: new Date(NOW).toISOString(), byEmail: TEACHER, byRootAdmin: false, solutionsFirstOpenedAtMs: NOW - HOUR }]);
  // Nothing was spent or reopened: the student still uses their own pass.
  assert.equal(db.store.get('rewardGrants/lp1').status, 'available');
  assert.equal([...db.store.keys()].some((path) => path.startsWith('latePassUses/')), false);

  const after = await check(db);
  assert.equal(after.allowed, true, after.message);

  // A second press lifts nothing more and records nothing more.
  const again = await allow(db);
  assert.equal(again.outcome, 'notLocked');
  assert.equal(db.store.get(UNLOCK).count, 1);
});

test('another teacher, a student and a caller with no email are refused, and the lock stays', async () => {
  const seed = world({ [LOCK]: { assignmentId: 'a1', firstOpenedAtMs: NOW - HOUR } });
  for (const [teacher, code] of [
    [{ email: OTHER_TEACHER }, 'permission-denied'],
    // A student's own email is never a class's teacher of record.
    [{ email: 'student@example.org' }, 'permission-denied'],
    [{ email: '' }, 'permission-denied'],
    [{}, 'permission-denied'],
  ]) {
    const db = memoryDb(seed);
    await rejects(allow(db, { teacher }), code);
    assert.equal(db.store.has(LOCK), true, 'the lock stays');
    assert.equal(db.store.has(UNLOCK), false, 'nothing is recorded');
  }
  // The right teacher, the wrong class: the student is not in it.
  const db = memoryDb(seed);
  await rejects(allow(db, { classId: 'c2', teacher: { email: OTHER_TEACHER } }), 'failed-precondition');
  assert.equal(db.store.has(LOCK), true);
  // The root administrator may.
  assert.equal((await allow(memoryDb(seed), { teacher: { email: 'root@example.org', isRootAdmin: true } })).outcome, 'allowed');
  // An assignment is one document id, never a path.
  await rejects(allow(memoryDb(seed), { assignmentId: 'a1/x/y' }), 'invalid-argument');
});

test('the callable is a teacher callable that hands the store the verified teacher', () => {
  const callable = executableSource(topLevelDeclaration(functionsBackendSource(), 'exports.allowLatePassAfterSolutions'));
  assert.match(callable, /const teacher = await rewardTeacher\(request\)/);
  assert.match(callable, /store\.allowLatePassAfterSolutions\(getFirestore\(\), \{[^}]*teacher,/s);
  // The same teacher check the other Late Pass callables make (undoLatePassUse).
  assert.match(executableSource(topLevelDeclaration(functionsBackendSource(), 'exports.undoLatePassUse')), /await rewardTeacher\(request\)/);
});

test('the override lifts only the solutions lock: a test, a pass already open and no pass are refused as before', async () => {
  const locked = { [LOCK]: { assignmentId: 'a1', firstOpenedAtMs: NOW - HOUR } };
  const cases = [
    [{ 'assignments/a1': { ...LESSON, kind: 'test' } }, 'test-assignment'],
    [{ 'rewardGrants/lp1': { ...pass('lp1'), status: 'redeemed' } }, 'no-pass'],
    [{ 'latePassUses/other': { studentId: 's1', classId: 'c1', assignmentId: 'a9', status: 'redeemed', usedAt: new Date(NOW - HOUR).toISOString(), windowEndsAt: new Date(NOW + 23 * HOUR).toISOString() } }, 'window-open'],
    [{ 'assignments/a1': { ...LESSON, rewardPolicy: { latePassEligible: false } } }, 'reward-policy-disabled'],
  ];
  for (const [extra, reason] of cases) {
    const db = memoryDb(world({ ...locked, ...extra }));
    assert.equal((await allow(db)).outcome, 'allowed');
    const answer = await check(db);
    assert.equal(answer.allowed, false);
    assert.equal(answer.reason, reason);
  }
});

test('the teacher is shown this class\'s locks and what was allowed, most recent first', async () => {
  const db = memoryDb(world({
    'assignments/a2': { ...LESSON, title: 'Lesson 4.4' },
    'assignments/zz': { ...LESSON, title: 'Another class', assignedClassIds: ['c2'] },
    [LOCK]: { assignmentId: 'a1', firstOpenedAtMs: NOW - 2 * HOUR },
    [`grades/s1/${REVIEW_MY_WORK_OPENS_COLLECTION}/a2`]: { assignmentId: 'a2', firstOpenedAtMs: NOW - HOUR },
    [`grades/s1/${REVIEW_MY_WORK_OPENS_COLLECTION}/zz`]: { assignmentId: 'zz', firstOpenedAtMs: NOW },
  }));
  await allow(db, { assignmentId: 'a2' });
  const found = await loadLatePassSolutionLocks(db, { studentId: 's1', classId: 'c1' });
  assert.deepEqual(found.locks.map((lock) => [lock.assignmentId, lock.title]), [['a1', 'Lesson 4.3']], 'only this class, and not the one allowed');
  assert.deepEqual(found.unlocks.map((unlock) => [unlock.assignmentId, unlock.title, unlock.byEmail]), [['a2', 'Lesson 4.4', TEACHER]]);
  const view = describeLatePassSolutionLocks(found, NOW);
  assert.equal(view.locks.length, 1);
  assert.equal(view.unlocks[0].byEmail, TEACHER);
  assert.equal(describeLatePassSolutionLocks(undefined), null, 'a server before the field draws nothing');
});

/* --------------------------- D. the warning gate, on the server (Review My Work) */

const RMW_NOW = Date.parse('2026-12-09T18:00:00Z');
const rmwWorld = (extra = {}) => memoryDb({
  'assignments/a1': {
    schemaVersion: 5, title: 'Linear equations', assignedClassIds: ['c1'],
    dueAt: '2026-12-01T22:00:00Z', lateDueAt: '2026-12-03T22:00:00Z',
    sections: [{ id: 's-cw', role: 'classwork', title: 'Classwork', questions: [{ questionId: 'q0', type: 'literal', prompt: 'Simplify', acceptedAnswers: ['4'] }] }],
  },
  'grades/s1': { classId: 'c1', gradesByAssignment: { a1: { 0: { status: 'unattempted' } } } },
  ...extra,
});
const loadReview = (db, data, latePassCheck) => reviewMyWork.loadMyReviewWorkHandler({
  db, auth: { uid: 'u1', studentId: 's1' }, data: { assignmentId: 'a1', ...data }, now: RMW_NOW, latePassCheck,
});
const canReopen = async () => ({ allowed: true, sentence: 'Classwork opens.', windowEndsWords: 'Thu 12:00 pm', passesHeld: 2 });
const cannot = async () => ({ allowed: false, reason: 'no-pass', message: 'You have no Late Passes left.' });

test('Review My Work: when a Late Pass could reopen the work, the first call shows the choice and writes no lock', async () => {
  const db = rmwWorld();
  const answer = await loadReview(db, { latePass: 'ask' }, canReopen);
  assert.deepEqual(answer.latePassChoice, { sentence: 'Classwork opens.', windowEndsWords: 'Thu 12:00 pm', passesHeld: 2 });
  assert.equal(answer.questions, undefined, 'no solutions are sent with the choice');
  assert.equal(db.store.has(LOCK), false, 'nothing is recorded');
});

test('Review My Work: the lock is written only after "See the solutions anyway"', async () => {
  const db = rmwWorld();
  await loadReview(db, { latePass: 'ask' }, canReopen);
  assert.equal(db.store.has(LOCK), false);
  const shown = await loadReview(db, { latePass: 'seeSolutions' }, canReopen);
  assert.equal(shown.questions.length, 1);
  assert.equal(db.store.get(LOCK).firstOpenedAtMs, RMW_NOW);
  // From then on nothing is asked: the check is not even made.
  const again = await loadReview(db, { latePass: 'ask' }, async () => { throw new Error('not asked once locked'); });
  assert.equal(again.questions.length, 1);
});

test('the first opening is kept and the latest is written each time, into the unlock too', async () => {
  const db = rmwWorld();
  const see = (now) => reviewMyWork.loadMyReviewWorkHandler({
    db, auth: { uid: 'u1', studentId: 's1' }, data: { assignmentId: 'a1', latePass: 'seeSolutions' }, now, latePassCheck: cannot,
  });
  await see(RMW_NOW);
  assert.deepEqual(db.store.get(LOCK), { assignmentId: 'a1', firstOpenedAtMs: RMW_NOW, lastOpenedAtMs: RMW_NOW });
  await see(RMW_NOW + HOUR);
  assert.deepEqual(db.store.get(LOCK), { assignmentId: 'a1', firstOpenedAtMs: RMW_NOW, lastOpenedAtMs: RMW_NOW + HOUR });
  await reviewMyWork.recordClosedPracticeHandler({ db, auth: { uid: 'u1', studentId: 's1' }, data: { assignmentId: 'a1' }, now: RMW_NOW + 2 * HOUR });
  assert.equal(db.store.get(LOCK).lastOpenedAtMs, RMW_NOW + 2 * HOUR);
  const passDb = memoryDb(world({ [LOCK]: db.store.get(LOCK) }));
  await allow(passDb);
  const [entry] = passDb.store.get(UNLOCK).unlocks;
  assert.deepEqual([entry.solutionsFirstOpenedAtMs, entry.solutionsLastOpenedAtMs], [RMW_NOW, RMW_NOW + 2 * HOUR]);
});

test('Review My Work: a page from before the choice is refused in words, never locked silently', async () => {
  const db = rmwWorld();
  await assert.rejects(loadReview(db, {}, canReopen), (error) => {
    assert.equal(error.code, 'failed-precondition');
    assert.equal(error.message, reviewMyWork.LATE_PASS_CHOICE_REFUSAL);
    return true;
  });
  assert.equal(db.store.has(LOCK), false);
});

test('Review My Work: with no pass to protect, the solutions show as before and the lock is written', async () => {
  for (const data of [{ latePass: 'ask' }, {}]) {
    const db = rmwWorld();
    const shown = await loadReview(db, data, cannot);
    assert.equal(shown.questions.length, 1);
    assert.equal(db.store.has(LOCK), true);
  }
  // A check that fails: a page that asked gets the choice; nothing is locked.
  const db = rmwWorld();
  const answer = await loadReview(db, { latePass: 'ask' }, async () => { throw new Error('offline'); });
  assert.ok(answer.latePassChoice);
  assert.equal(db.store.has(LOCK), false);
});

test('Review My Work: the choice is never offered for work the student cannot see solutions for yet', async () => {
  // Still open for the student: the old refusal, and the check is not made.
  const db = rmwWorld({ 'assignments/a1': { title: 'Open', assignedClassIds: ['c1'], dueAt: '2026-12-20T22:00:00Z', questions: [] } });
  await rejects(loadReview(db, { latePass: 'ask' }, async () => { throw new Error('not asked'); }), 'failed-precondition');
});

test('the callable hands Review My Work the confirm step\'s own check, which writes nothing', () => {
  const source = executableSource(functionsBackendSource());
  assert.match(executableSource(topLevelDeclaration(functionsBackendSource(), 'exports.loadMyReviewWork')), /latePassCheck: reviewMyWorkLatePassCheck/);
  const checker = region(source, 'async function reviewMyWorkLatePassCheck', '\n}\n', 'the check');
  assert.match(checker, /store\.spendLatePass\(db, \{[^}]*check: true/s);
});

/* ----------------------- A. "Practice anyway" on the closed copy writes the lock */

test('"Practice anyway": the server records it for closed work, for the caller only, and not for open work', async () => {
  const record = (db, data = { assignmentId: 'a1' }, auth = { uid: 'u1', studentId: 's1' }) => reviewMyWork.recordClosedPracticeHandler({ db, auth, data, now: RMW_NOW });
  const db = rmwWorld();
  assert.deepEqual(await record(db, { assignmentId: 'a1', studentId: 'someone-else' }), { assignmentId: 'a1', recorded: true });
  assert.equal(db.store.get(LOCK).firstOpenedAtMs, RMW_NOW);
  assert.equal([...db.store.keys()].some((path) => path.includes('someone-else')), false);
  // A Late Pass is refused from then on, as the screen said.
  const passDb = memoryDb(world({ [LOCK]: db.store.get(LOCK) }));
  assert.equal((await check(passDb)).reason, 'solutions-viewed');
  // Open work (a pass reopened it): nothing is recorded.
  const open = rmwWorld({ 'assignments/a1': { title: 'Open', assignedClassIds: ['c1'], dueAt: '2026-12-20T22:00:00Z', questions: [] } });
  assert.deepEqual(await record(open), { assignmentId: 'a1', recorded: false });
  assert.equal(open.store.has(LOCK), false);
  // Not a student, not this class, not a path.
  await rejects(record(rmwWorld(), { assignmentId: 'a1' }, { uid: 'u' }), 'permission-denied');
  await rejects(record(rmwWorld({ 'grades/s1': { classId: 'c9' } })), 'permission-denied');
  await rejects(record(rmwWorld(), { assignmentId: 'a1/b/c' }), 'invalid-argument');
});

/* ------------------------------------------------- the words students read */

test('the closed assignment\'s screen: an offer when the server says yes, one sentence only where it helps', () => {
  assert.deepEqual(latePassOfferFrom({ allowed: true, sentence: 'Classwork opens.', windowEndsWords: 'Thu 10:00 am', passesHeld: 2 }),
    { kind: 'offer', sentence: 'Classwork opens.', windowEndsWords: 'Thu 10:00 am', passesHeld: 2 });
  const seen = latePassOfferFrom({ allowed: false, reason: 'solutions-viewed', passesHeld: 1, message: 'You opened the solutions for this one, so it cannot be reopened.' });
  // A student with no pass is told nothing about passes here.
  assert.equal(latePassOfferFrom({ allowed: false, reason: 'solutions-viewed', passesHeld: 0, message: 'You opened the solutions for this one, so it cannot be reopened.' }), null);
  assert.equal(seen.kind, 'reason');
  assert.equal(seen.text, `You opened the solutions for this one, so it cannot be reopened. ${LATE_PASS_OFFER.askTeacher}`);
  assert.equal(latePassOfferFrom({ allowed: false, reason: 'week-limit', passesHeld: 2, message: 'You used 4 Late Passes this week.' }).kind, 'reason');
  // No nagging: these say nothing on the assignment's own screen.
  for (const reason of ['no-pass', 'test-assignment', 'makeup-assignment', 'reward-policy-disabled', 'earlier-marking-period', 'nothing-reopens', 'integrity-zero']) {
    assert.equal(latePassOfferFrom({ allowed: false, reason, passesHeld: 2, message: 'A sentence.' }), null, reason);
  }
  assert.equal(latePassOfferFrom(null), null);
});

test('the warnings say the consequence before the action, and nothing promises Class Points for unused passes', () => {
  assert.match(LATE_PASS_OFFER.solutionsWarning, /If you see the solutions now, you cannot use a Late Pass to reopen this assignment\./);
  assert.match(LATE_PASS_OFFER.practiceWarning, /you cannot use a Late Pass to reopen this assignment/);
  assert.equal(LATE_PASS_OFFER.solutionsAnywayLabel, 'See the solutions anyway');
  assert.equal(LATE_PASS_OFFER.useInsteadLabel, 'Use a Late Pass instead');
  assert.match(LATE_PASS_LOCK_NOTE, /you cannot use a Late Pass on it/);
  for (const words of [...Object.values(LATE_PASS_OFFER), LATE_PASS_LOCK_NOTE]) assert.doesNotMatch(words, /Class Points|convert|unused/i);
});

test('a closed row in Grades offers the confirm step only to a student who holds a pass, on work that might take one', () => {
  const entry = { assignmentId: 'a1', frozen: true, dueAt: '2026-12-07T23:59:00-06:00', isTestCycle: false, closedByTeacher: false, excused: false };
  assert.equal(gradeRowOffersLatePass({ entry, passesHeld: 1 }), true);
  assert.equal(gradeRowOffersLatePass({ entry, passesHeld: 0 }), false);
  assert.equal(gradeRowOffersLatePass({ entry, passesHeld: 1, inCurrentPeriod: false }), false);
  for (const change of [{ frozen: false }, { isTestCycle: true }, { closedByTeacher: true }, { excused: true }, { dueAt: null }]) {
    assert.equal(gradeRowOffersLatePass({ entry: { ...entry, ...change }, passesHeld: 3 }), false, JSON.stringify(change));
  }
});

/* ------------------------------------------------- C. a closed make-up's words */

const CLASS = 'alg1p1';
const SECTION = '15001/05';
const QUIZ = `${CLASS}__quiz3`;
const CARD_NOW = Date.parse('2026-12-05T18:00:00Z');
const lessonTarget = (key, name, grades = {}, extra = {}) => ({
  key, classId: CLASS, name, category: 'Daily', assignedDate: '2026-11-10', dueDate: extra.closed === false ? '2026-12-12' : '2026-11-12', closed: true, countedWeight: 1,
  rows: Object.entries(grades).map(([studentId, grade]) => ({ studentId, sisStudentId: '150002', grade })),
  withheld: [], excused: [], unresolved: [], ...extra,
});
const column = (id, name, extra = {}) => ({ id, name, category: 'Daily', markingPeriod: 'MP3', assignedDate: '2026-11-10', dueDate: '2026-11-12', count: 1, max: 100, source: 'teams', lessonKey: '', ...extra });
const copy = {
  version: 1, sectionRef: SECTION, readAt: '2026-12-05T12:00:00.000Z', markingPeriod: 'MP3', averagesRead: true,
  columns: [column('C3', 'Quiz 3', { source: 'created', lessonKey: QUIZ }), column('HW', 'Homework'), column('T1', 'Unit test', { category: 'Test' })],
  students: [{ sis: '150002', average: 60, grades: { C3: 40, HW: 80, T1: 60 } }],
};
const ruleOf = (letters) => ({
  options: letters.map((letter) => ({ assignmentId: `mu${letter}`, section: '', title: `Practice ${letter}` })), need: 1, cap: 70, effect: 'raise', at: '2026-12-05T00:00:00Z', by: TEACHER,
});
const classState = (letters) => ({
  sections: [{ sectionRef: SECTION, label: '' }],
  matchesReviewedAt: '2026-12-01T00:00:00Z',
  columnMap: { [`${QUIZ}@${SECTION}`]: 'C3' },
  makeupRules: { [`${SECTION}|C3`]: ruleOf(letters) },
  routes: Object.fromEntries(letters.map((letter) => [`${CLASS}__mu${letter}`, { post: 'none', at: '', by: '' }])),
});
const makeupTarget = (letter, extra = {}) => lessonTarget(`${CLASS}__mu${letter}`, `Practice ${letter}`, {}, extra);
const cardFor = ({ letters = ['A'], targets, caps = {} }) => {
  const plan = card.planMyTeamsGrades({
    student: { studentId: 'u-ben', sisStudentId: '150002', createdAt: '2026-08-13T14:00:00Z' }, classId: CLASS, className: 'Algebra I',
    classState: classState(letters), copies: [{ sectionRef: SECTION, copy }], targets, now: CARD_NOW,
  });
  const answer = plan.finish(caps, {}).classes[0];
  const view = buildTeamsGradebook(normalizeMyTeamsGrades({ classes: [answer] }).classes[0], { now: new Date(CARD_NOW) });
  return { plan, makeup: answer.items.find((item) => item.name === 'Quiz 3').makeup, item: view.items.find((entry) => entry.name === 'Quiz 3') };
};
const quiz = lessonTarget(QUIZ, 'Quiz 3', { 'u-ben': 40 });

test('an open make-up still reads "You can raise this grade", with its button', () => {
  const { makeup, item } = cardFor({ targets: [quiz, makeupTarget('A', { closed: false })] });
  assert.equal(makeup.closed, undefined);
  assert.equal(item.raiseLine, 'You can raise this grade: Practice A.');
  assert.deepEqual(item.actions.map((action) => [action.label, action.target.kind]), [['Practice A', 'assignment'], ['Open this work', null]]);
});

test('a closed make-up the teacher allows a Late Pass on says it can be reopened with a Late Pass, and offers it', () => {
  const { plan, makeup, item } = cardFor({ targets: [quiz, makeupTarget('A')], caps: { muA: { latePassOnMakeup: true } } });
  assert.ok(plan.capAssignmentIds.includes('muA'), 'the make-up is read for the teacher\'s switch');
  assert.equal(makeup.closed, true);
  assert.equal(makeup.latePass, true);
  assert.equal(item.raiseLine, 'The make-up for this grade, Practice A, is closed. You can reopen it with a Late Pass.');
  // The button opens the Late Pass confirm step (the server checks there); never the closed copy.
  assert.deepEqual(item.actions.map((action) => [action.label, action.target.kind, action.target.assignmentId]),
    [['Use a Late Pass on Practice A', TEAMS_LATE_PASS_TARGET, 'muA'], ['Open this work', null, 'quiz3']]);
  assert.equal(TEAMS_LATE_PASS_TARGET, TEAMS_LATE_PASS_KIND, 'the kind Grades opens the confirm step for');
});

test('a closed make-up with Late Passes not enabled on it says plainly that it is closed, with no button to it', () => {
  for (const caps of [{}, { muA: { latePassOnMakeup: false } }]) {
    const { makeup, item } = cardFor({ targets: [quiz, makeupTarget('A')], caps });
    assert.equal(makeup.closed, true);
    assert.equal(makeup.latePass, false);
    assert.equal(item.raiseLine, 'The make-up for this grade, Practice A, is closed.');
    assert.doesNotMatch(item.raiseLine, /You can raise|Late Pass/);
    assert.deepEqual(item.actions.map((action) => action.label), ['Open this work']);
  }
});

test('several options, all closed: closed in words, and a Late Pass only on the ones the teacher allows', () => {
  const { item } = cardFor({ letters: ['A', 'B'], targets: [quiz, makeupTarget('A'), makeupTarget('B')], caps: { muB: { latePassOnMakeup: true } } });
  assert.equal(item.raiseLine, 'The make-ups for this grade are closed: Practice A, Practice B. You can reopen Practice B with a Late Pass.');
  assert.deepEqual(item.actions.map((action) => [action.label, action.target.kind]), [['Use a Late Pass on Practice B', TEAMS_LATE_PASS_TARGET], ['Open this work', null]]);
});

test('"enabled on it" is the teacher\'s explicit switch on the make-up, the one the server\'s rule reads', () => {
  const modules = { recoveryPolicy: { normalizeRecoveryPolicy: () => ({ enabled: false }), recoveryCapFor: () => null }, testCyclePolicy: { normalizeTestCyclePolicy: () => null, isTestCycleAssignment: () => false } };
  assert.equal(capsOfAssignment({ rewardPolicy: { latePassEligible: true } }, modules).latePassOnMakeup, true);
  assert.equal(capsOfAssignment({ rewardPolicy: { latePassEligible: false } }, modules).latePassOnMakeup, false);
  assert.equal(capsOfAssignment({}, modules).latePassOnMakeup, false, 'a make-up takes no Late Pass by default');
  assert.equal(capsOfAssignment(null, modules).latePassOnMakeup, false);
});

/* ------------------------------------------------------- the screens' wiring */

test('the closed workspace: the questions wait behind the Late Pass choice, and "Practice anyway" records before it shows them', () => {
  // The workspace's engine is loaded through the gate's wrapper, and the
  // closed copy is the one kind of question that waits behind it.
  assert.match(executableSource(read('src/app/lazyScreens.js')), /export const QuestionEngine = memo\(lazy\(\(\) => import\('\.\.\/QuestionEngineGate\.jsx'\)\)\);/);
  assert.match(executableSource(read('src/app/student/assignmentWorkspaceView.jsx')), /executionScope=\{preview \? 'teacherPreview' : lifecycle\.isPracticeOnly \? 'postDuePractice' : 'student'\}/);
  const wrapper = executableSource(read('src/QuestionEngineGate.jsx'));
  assert.match(wrapper, /if \(props\.executionScope !== 'postDuePractice' \|\| !props\.assignmentId\) return <QuestionEngine \{\.\.\.props\} \/>;/);
  assert.match(wrapper, /<ClosedWorkLatePass assignmentId=\{props\.assignmentId\}>\s*<QuestionEngine \{\.\.\.props\} \/>\s*<\/ClosedWorkLatePass>/);
  // The gate's component is loaded only for a closed copy (its imports would
  // otherwise be named in the teacher's first load), and while it loads the
  // fallback is nothing: no question is drawn before the server's check.
  assert.match(wrapper, /^const ClosedWorkLatePass = lazy\(\(\) => import\('\.\/components\/student\/ClosedWorkLatePass\.jsx'\)\);$/m);
  assert.doesNotMatch(wrapper, /^import ClosedWorkLatePass\b/m);
  assert.match(wrapper, /<Suspense fallback=\{null\}>\s*<ClosedWorkLatePass assignmentId=\{props\.assignmentId\}>\s*<QuestionEngine \{\.\.\.props\} \/>\s*<\/ClosedWorkLatePass>\s*<\/Suspense>/);

  const component = executableSource(read('src/components/student/ClosedWorkLatePass.jsx'));
  // Its check is the confirm step's (it writes nothing); its record is the server's.
  assert.match(component, /onCheck = \(\{ assignmentId: id \}\) => checkLatePassUse\(\{ assignmentId: id \}\)/);
  assert.match(component, /onRecordPractice = recordClosedPractice,/);
  assert.match(component, /httpsCallable\(functions, 'recordClosedPractice'\)/);
  // Until the server has answered for this assignment, only the checking line is returned.
  assert.match(component, /if \(state\.id !== assignmentId \|\| state\.status === 'checking'\) \{\s*return <p role="status" data-late-pass-gate="checking"/);
  // While the server has not answered, and while the choice stands, no child is returned.
  const choice = region(component, 'if ((passOffered || lateAnswersWait) && !acknowledged) {', '\n  return (\n    <>', 'the choice');
  assert.doesNotMatch(choice, /\{children\}/);
  // The record is awaited before the acknowledgement that draws the questions.
  assert.match(choice, /await onRecordPractice\(\{ assignmentId \}\);\s*practiced\.add\(assignmentId\);\s*answers\.delete\(assignmentId\);\s*setAcknowledged\(true\);/);
  // Nothing remembered from an earlier visit lets the questions through: after
  // a teacher allows the pass again, a fresh "yes" from the server gates again
  // and practising again is recorded again (review of #771).
  assert.match(component, /const \[acknowledged, setAcknowledged\] = useState\(false\);/);
  assert.doesNotMatch(component, /sessionStorage|closedPracticeAcknowledged/);
  assert.match(component, /const passOffered = offer\?\.kind === 'offer';/);
  assert.match(choice, /lateAnswersWait \? LATE_ANSWER_PRACTICE\.sentence : LATE_PASS_OFFER\.practiceWarning/);
  // "Use a Late Pass" only opens the confirm step.
  assert.match(choice, /data-late-pass-use="" [^>]*onClick=\{\(\) => setDialogOpen\(true\)\}/);
  assert.match(choice, /<UseLatePassDialog/);
});

test('Review My Work: the page only asks; the solutions are asked for by the student\'s own press', () => {
  const source = executableSource(read('src/components/student/ReviewMyWork.jsx'));
  assert.match(source, /useEffect\(\(\) => \{\s*fetchRows\('ask'\);/);
  assert.match(source, /if \(result\?\.latePassChoice\) setState\(\{ status: 'choice'/);
  const choice = region(source, "{state.status === 'choice' && !reopened && (", "{state.status === 'lateChoice' && (", 'the choice');
  assert.match(choice, /LATE_PASS_OFFER\.solutionsWarning/);
  assert.match(choice, /onClick=\{\(\) => fetchRows\('seeSolutions'\)\}>\{LATE_PASS_OFFER\.solutionsAnywayLabel\}/);
  assert.match(choice, /onClick=\{\(\) => setLatePassOpen\(true\)\}/);
  // The question asked while a late answer waits: its own press, and no other way.
  const lateChoice = region(source, "{state.status === 'lateChoice' && (", "{state.status === 'lateNotNow' && (", 'the late answers choice');
  assert.match(lateChoice, /onClick=\{\(\) => \{ headingRef\.current\?\.focus\(\); fetchRows\('seeSolutions'\); \}\}>\{LATE_ANSWER_CHOICE\.seeLabel\}/);
  // 'seeSolutions' is sent from nowhere else.
  assert.equal(choice.split("fetchRows('seeSolutions')").length - 1, 1);
  assert.equal(lateChoice.split("fetchRows('seeSolutions')").length - 1, 1);
  assert.equal(source.split("fetchRows('seeSolutions')").length - 1, 2);
  const service = executableSource(read('src/services/reviewMyWorkService.js'));
  assert.match(service, /\(\{ assignmentId, \.\.\.choice \}\)/);
  assert.match(source, /load\(assignmentId, \{ latePass: choice === 'seeSolutions' \? 'seeSolutions' : 'ask', lateAnswers: 'ask' \}\)/);
  // "Use a Late Pass instead" opens the confirm step with the server's own callables.
  assert.match(source, /onCheck: \(\{ assignmentId \}\) => checkLatePassUse\(\{ assignmentId \}\)/);
  assert.match(choice, /latePass\?\.onCheck && latePass\?\.onUse/);
});

test('Grades: a closed row\'s button opens the confirm step and spends nothing itself', () => {
  const source = executableSource(read('src/components/student/StudentGradeCenter.jsx'));
  const row = region(source, 'const latePassRow =', 'const [missingRequest', 'the row offer');
  assert.match(row, /latePassesHeld > 0/);
  assert.match(row, /open: \(entry\) => setLatePassFor\(\{ assignmentId: entry\.assignmentId/);
  assert.doesNotMatch(row, /onUse\(/);
  assert.match(source, /onLatePass=\{latePassRow && latePassRow\.offers\(entry\) \? latePassRow\.open : null\}/);
  assert.match(executableSource(read('src/App.jsx')), /latePassesHeld=\{studentRewardWallet\.latePasses\?\.count \|\| 0\}/);
});

test('the confirm step says what ends a Late Pass, and that the teacher can allow it', () => {
  const dialog = executableSource(read('src/components/student/rewards/UseLatePassDialog.jsx'));
  assert.equal(dialog.split('{LATE_PASS_LOCK_NOTE}').length - 1, 2, 'on the list and on the confirm step');
  assert.match(dialog, /answer\.reason === 'solutions-viewed' \? ` \$\{LATE_PASS_OFFER\.askTeacher\}` : ''/);
});

test('the teacher\'s panel: "Allow a Late Pass" asks the server, behind a confirm step that says what it does', () => {
  const panel = executableSource(read('src/components/teacher/rewards/StudentRewardsPanel.jsx'));
  assert.match(panel, /httpsCallable\(functions, 'allowLatePassAfterSolutions'\)/);
  assert.match(panel, /onAllow=\{\(assignmentId\) => act\(\(\) => allowLatePassAfterSolutions\(\{ studentId, classId, assignmentId \}\)\)\}/);
  const locks = region(panel, 'function LatePassLocks(', 'function ChallengeDiagnostics(', 'the locks');
  assert.match(locks, /<ConfirmAction[\s\S]*explanation=\{LATE_PASS_ALLOW_EXPLANATION\}[\s\S]*onConfirm=\{\(\) => onAllow\(lock\.assignmentId\)\}/);
});

test('no client can write the lock or the record of who lifted it: the rules name neither', () => {
  const rules = read('firestore.rules');
  assert.doesNotMatch(rules, /reviewMyWorkOpens|latePassSolutionUnlocks/);
  assert.match(rules, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
});
