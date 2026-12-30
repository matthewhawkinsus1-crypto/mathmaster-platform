// LP1: a second Late Pass on the same assignment (owner, 2026-12-18, "Accept
// all suggestions" on docs/plans/2026-12-18-five-classroom-faults.md, section 1).
//
// At most two, as a class setting: latePassClassPolicies/{classId}.perAssignment,
// 1 or 2, default 1. With the default every answer is today's: one use per
// assignment, ever (apart from a teacher's undo). At 2:
//   - a second use is blocked only while the first's window is still open;
//   - a double click or a second tab still spends nothing (the replay);
//   - the first use is kept in previousUses, with what its teacher reads;
//   - EACH use counts against the weekly limit, "one open at a time", "With
//     your passes", the gradebook's class line and the teacher's list;
//   - a grade only goes up, unchanged.
// The three places that enforced "one per assignment" are each tested:
// latePass.mjs (the rule), latePassStore.mjs (the replay), latePassCandidates.js
// (the student's list).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  LATE_PASS_POLICIES_COLLECTION,
  LATE_PASS_USES_COLLECTION,
  describeLatePassUsesForTeacher,
  latePassUseFacts,
  latePassUseId,
  latePassUsesAsFacts,
  latePassUsesStanding,
  loadLatePassClassSummary,
  setLatePassClassPolicy,
  spendLatePass,
  undoLatePassUse,
} from '../../functions/shared/latePassStore.mjs';
import {
  LATE_PASS_INELIGIBLE,
  LATE_PASS_PER_ASSIGNMENT_DEFAULT,
  LATE_PASS_PER_ASSIGNMENT_MAX,
  evaluateLatePassEligibility,
  latePassPerAssignment,
  latePassUsesPossible,
  latePassUsesThisWeek,
  normalizeLatePassPolicy,
} from '../../functions/shared/latePass.mjs';
import { loadStudentRewardsForTeacher } from '../../functions/shared/rewardActionStore.mjs';
import { latePassCandidates } from '../../src/platform/rewards/latePassCandidates.js';
import { describeLatePassUses } from '../../src/platform/rewards/teacherRewardsModel.js';
import { resolveStudentDeadlines, resolveStudentOverride, studentAssignmentOverrideId } from '../../functions/shared/studentAssignmentOverrides.mjs';
import { memoryDb } from './helpers/latePassMemoryDb.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { topLevelDeclaration } from './helpers/functionsBackendSource.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { standInClaimNotRequired, standInOver } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const HOUR = 3_600_000;
const NOW = Date.parse('2026-12-09T16:00:00Z'); // Wed 10:00 am Chicago
const AFTER = NOW + 25 * HOUR; // Thu 11:00 am: the first window ended an hour ago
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
const pass = (id, extra = {}) => ({
  grantId: id, rewardCode: 'latePass', category: 'pass', studentId: 's1', classId: 'c1', status: 'available',
  expiresAt: '2027-03-13T05:59:59.999Z', awardedAt: '2026-12-07T15:00:00.000Z', history: [], authorizedTeacherEmails: [TEACHER], ...extra,
});
const policyDoc = (extra = {}) => ({ [`${LATE_PASS_POLICIES_COLLECTION}/c1`]: { classId: 'c1', enabled: true, openAtOnce: 1, perWeek: 4, pricePoints: null, ...extra } });
const world = (extra = {}) => ({
  'grades/s1': { classId: 'c1', assignedTeacherEmail: TEACHER, gradesByAssignment: { a1: { 1: { attemptCount: 1, totalAttempts: 1, partialCredit: 40, bestPartialCredit: 40, status: 'partial' } } } },
  'classes/c1': { teacherOfRecord: TEACHER, status: 'active' },
  'settings/gradingPeriods': { periods: [{ id: 'mp3', order: 3 }], currentPeriodId: 'mp3' },
  'assignments/a1': LESSON,
  'assignments/a2': { ...LESSON, title: 'Lesson 4.4' },
  'rewardGrants/lp1': pass('lp1', { expiresAt: '2027-03-13T05:59:59.999Z' }),
  'rewardGrants/lp2': pass('lp2', { expiresAt: '2027-03-12T05:59:59.999Z' }),
  'rewardGrants/lp3': pass('lp3', { expiresAt: '2027-03-11T05:59:59.999Z' }),
  ...extra,
});
const two = (extra = {}) => world({ ...policyDoc({ perAssignment: 2 }), ...extra });
const use = (db, assignmentId = 'a1', options = {}) => spendLatePass(db, { studentId: 's1', assignmentId, assess, nowMs: NOW, ...options });
const useIdOf = (assignmentId = 'a1') => latePassUseId({ studentId: 's1', classId: 'c1', assignmentId });
const useDoc = (db, assignmentId = 'a1') => db.store.get(`${LATE_PASS_USES_COLLECTION}/${useIdOf(assignmentId)}`);
const grantsAvailable = (db) => [...db.store].filter(([path, data]) => path.startsWith('rewardGrants/') && data.status === 'available').map(([path]) => path).sort();
const finalCloseOf = (db, assignmentId = 'a1') => {
  const override = resolveStudentOverride({
    assignment: db.store.get(`assignments/${assignmentId}`),
    studentId: 's1',
    privateOverride: db.store.get(`studentAssignmentOverrides/${studentAssignmentOverrideId('s1', assignmentId)}`) || null,
  });
  return resolveStudentDeadlines({ assignment: db.store.get(`assignments/${assignmentId}`), override }).finalCloseAtMs;
};
const snapshot = (db) => JSON.stringify([...db.store].sort(([a], [b]) => a.localeCompare(b)));

/* ------------------------------------------------------- the class setting */

test('the class setting: 1 or 2, and anything else is the default, 1; the policy every screen reads keeps its shape', () => {
  assert.equal(LATE_PASS_PER_ASSIGNMENT_DEFAULT, 1);
  assert.equal(LATE_PASS_PER_ASSIGNMENT_MAX, 2);
  assert.equal(latePassPerAssignment(null), 1);
  assert.equal(latePassPerAssignment({}), 1);
  assert.equal(latePassPerAssignment({ perAssignment: 1 }), 1);
  assert.equal(latePassPerAssignment({ perAssignment: 2 }), 2);
  for (const bad of [0, 3, -1, 1.5, '2', null, true, Number.NaN]) {
    assert.equal(latePassPerAssignment({ perAssignment: bad }), 1, `${String(bad)} reads as the default`);
  }
  assert.deepEqual(normalizeLatePassPolicy({ perAssignment: 2 }), { enabled: true, pricePoints: null, perWeek: 4, openAtOnce: 1 },
    'normalizeLatePassPolicy is unchanged: no answer that carries it gains a field');
});

/* ------------------------------------------------- the rule (latePass.mjs) */

const closedFacts = (extra = {}) => ({
  assignedToClass: true,
  classDueAtMs: NOW - 48 * HOUR,
  finalCloseAtMs: NOW - HOUR,
  sections: [{ role: 'classwork' }, { role: 'practice' }],
  passesHeld: 2,
  nowMs: NOW,
  ...extra,
});

test('the rule: with the default, any active use refuses, whether its window is open or ended', () => {
  for (const usedWindowOpen of [true, false, undefined]) {
    const answer = evaluateLatePassEligibility(closedFacts({ alreadyUsed: true, usedWindowOpen, usesOnAssignment: 1 }));
    assert.equal(answer.eligible, false);
    assert.equal(answer.code, LATE_PASS_INELIGIBLE.ALREADY_USED);
    assert.equal(answer.message, 'You already used a Late Pass here.');
  }
});

test('the rule: at 2, an active use refuses only while its window is open; a caller that does not say is refused', () => {
  const policy = { perAssignment: 2 };
  const open = evaluateLatePassEligibility(closedFacts({ policy, alreadyUsed: true, usedWindowOpen: true, usesOnAssignment: 1 }));
  assert.deepEqual([open.eligible, open.code, open.message], [false, LATE_PASS_INELIGIBLE.ALREADY_USED, 'You already used a Late Pass here.']);
  const unsaid = evaluateLatePassEligibility(closedFacts({ policy, alreadyUsed: true, usesOnAssignment: 1 }));
  assert.equal(unsaid.code, LATE_PASS_INELIGIBLE.ALREADY_USED, 'usedWindowOpen missing reads as open');
  const ended = evaluateLatePassEligibility(closedFacts({ policy, alreadyUsed: true, usedWindowOpen: false, usesOnAssignment: 1 }));
  assert.equal(ended.eligible, true);
  assert.deepEqual(ended.reopens, ['classwork', 'practice']);
});

test('the rule: at 2, two uses that stand are the most; an undone one does not stand', () => {
  const policy = { perAssignment: 2 };
  const full = evaluateLatePassEligibility(closedFacts({ policy, alreadyUsed: true, usedWindowOpen: false, usesOnAssignment: 2 }));
  assert.deepEqual([full.eligible, full.code, full.message], [false, LATE_PASS_INELIGIBLE.ALREADY_USED, 'You already used 2 Late Passes here.']);
  // The document's own use was undone; one earlier use stands: one more is allowed.
  const afterUndo = evaluateLatePassEligibility(closedFacts({ policy, alreadyUsed: false, usedWindowOpen: false, usesOnAssignment: 1 }));
  assert.equal(afterUndo.eligible, true);
  // Missing count: 1 when a use is active, so a caller that passes only alreadyUsed stays safe.
  const missing = evaluateLatePassEligibility(closedFacts({ policy, alreadyUsed: true, usedWindowOpen: false }));
  assert.equal(missing.eligible, true);
});

/* ---------------------------------------------- the store, with the default */

test('the default (no setting saved, or 1): after the window ends, the same assignment is still refused and a use is a replay that spends nothing', async () => {
  for (const seed of [world(), world(policyDoc({ perAssignment: 1 })), world(policyDoc({ perAssignment: 7 }))]) {
    const db = memoryDb(seed);
    assert.equal((await use(db)).outcome, 'used');
    const before = snapshot(db);
    const checked = await use(db, 'a1', { check: true, nowMs: AFTER });
    assert.deepEqual([checked.allowed, checked.reason, checked.message], [false, 'already-used', 'You already used a Late Pass here.']);
    const again = await use(db, 'a1', { nowMs: AFTER });
    assert.deepEqual([again.outcome, again.replay], ['alreadyUsed', true]);
    assert.equal(snapshot(db), before, 'nothing written');
  }
});

/* -------------------------------------------------- the store, at 2 per assignment */

test('at 2: while the first window is open, the same assignment is refused, and a double click spends nothing', async () => {
  const db = memoryDb(two());
  assert.equal((await use(db)).outcome, 'used');
  const before = snapshot(db);
  const checked = await use(db, 'a1', { check: true, nowMs: NOW + 23 * HOUR });
  assert.deepEqual([checked.allowed, checked.reason], [false, 'already-used']);
  const doubleClick = await use(db, 'a1', { nowMs: NOW + 1000 });
  assert.deepEqual([doubleClick.outcome, doubleClick.replay], ['alreadyUsed', true]);
  assert.equal(snapshot(db), before, 'nothing written, nothing spent');
});

test('at 2: after the first window ends, a second use spends a second pass, opens a new 24 hours, and keeps the first in previousUses', async () => {
  const db = memoryDb(two());
  const first = await use(db);
  const firstUse = useDoc(db);
  // Work done in the first window: Classwork from 40 to 70.
  db.store.get('grades/s1').gradesByAssignment.a1[1] = { attemptCount: 2, totalAttempts: 2, partialCredit: 70, bestPartialCredit: 70, status: 'partial' };
  assert.ok(finalCloseOf(db) < AFTER, 'the work is closed again');

  const checked = await use(db, 'a1', { check: true, nowMs: AFTER });
  assert.equal(checked.allowed, true);
  const second = await use(db, 'a1', { nowMs: AFTER });
  assert.deepEqual([second.outcome, second.replay], ['used', false]);
  assert.notEqual(second.grantId, first.grantId, 'a second pass is spent');
  assert.equal(db.store.get(`rewardGrants/${first.grantId}`).status, 'redeemed');
  assert.equal(db.store.get(`rewardGrants/${second.grantId}`).status, 'redeemed');
  assert.equal(grantsAvailable(db).length, 1);

  const stored = useDoc(db);
  assert.equal(stored.status, 'redeemed');
  assert.equal(stored.usedAt, new Date(AFTER).toISOString());
  assert.equal(stored.windowEndsAt, new Date(AFTER + 24 * HOUR).toISOString());
  assert.deepEqual(stored.creditBefore, { 1: 70, 2: 0 }, '"before" is before this window');
  assert.equal(finalCloseOf(db), AFTER + 24 * HOUR, 'open again, to the new window\'s end');
  assert.deepEqual(stored.previousUses, [{
    grantId: first.grantId,
    usedAt: firstUse.usedAt,
    windowEndsAt: firstUse.windowEndsAt,
    status: 'redeemed',
    reversal: null,
    reopens: ['classwork', 'practice'],
    creditBefore: { 1: 40, 2: 0 },
    markingPeriodId: 'mp3',
  }]);

  // A double click on the second use: nothing more.
  const before = snapshot(db);
  const doubleClick = await use(db, 'a1', { nowMs: AFTER + 1000 });
  assert.deepEqual([doubleClick.outcome, doubleClick.replay], ['alreadyUsed', true]);
  assert.equal(snapshot(db), before);
});

test('at 2: a third use on the same assignment is refused after the second window ends, and spends nothing', async () => {
  const db = memoryDb(two());
  await use(db);
  await use(db, 'a1', { nowMs: AFTER });
  const later = AFTER + 25 * HOUR;
  const before = snapshot(db);
  const checked = await use(db, 'a1', { check: true, nowMs: later });
  assert.deepEqual([checked.allowed, checked.reason, checked.message], [false, 'already-used', 'You already used 2 Late Passes here.']);
  await assert.rejects(use(db, 'a1', { nowMs: later }), (error) => error.code === 'failed-precondition' && error.detail?.reason === 'already-used');
  assert.equal(snapshot(db), before);
});

test('at 2: each use counts against the weekly limit (perWeek 2: two on a1 this week, so a2 is refused)', async () => {
  const db = memoryDb(world(policyDoc({ perAssignment: 2, perWeek: 2 })));
  await use(db);
  await use(db, 'a1', { nowMs: AFTER });
  const friday = AFTER + 25 * HOUR; // Fri noon, same school week, both windows ended
  const checked = await use(db, 'a2', { check: true, nowMs: friday });
  assert.deepEqual([checked.allowed, checked.reason], [false, 'week-limit']);
  // The uncounted way (one per document) would have let it through.
  const perDocument = [useDoc(db)].map(latePassUseFacts);
  assert.equal(latePassUsesThisWeek(perDocument, friday), 1, 'one per document: the bug the count must not have');
  assert.equal(latePassUsesThisWeek(latePassUsesAsFacts([useDoc(db)]), friday), 2);
  // On Monday the week starts again.
  const monday = Date.parse('2026-12-14T16:00:00Z');
  assert.equal((await use(db, 'a2', { check: true, nowMs: monday })).allowed, true);
});

test('at 2: "one open at a time" sees the second window', async () => {
  const db = memoryDb(two());
  await use(db);
  await use(db, 'a1', { nowMs: AFTER });
  const checked = await use(db, 'a2', { check: true, nowMs: AFTER + HOUR });
  assert.deepEqual([checked.allowed, checked.reason], [false, 'window-open']);
});

test('at 2: the teacher\'s undo of the second use gives its pass back; the first still stands and still counts', async () => {
  const db = memoryDb(two());
  await use(db);
  const second = await use(db, 'a1', { nowMs: AFTER });
  const undone = await undoLatePassUse(db, { useId: second.useId, reason: 'Wrong one', teacher: me, nowMs: AFTER + HOUR });
  assert.equal(undone.outcome, 'undone');
  assert.equal(db.store.get(`rewardGrants/${undone.restoredGrantId}`).status, 'available');
  const stored = useDoc(db);
  assert.equal(stored.status, 'reversed');
  assert.equal(latePassUsesStanding(stored), 1);
  assert.deepEqual(latePassUsesAsFacts([stored]).map((entry) => entry.status), ['reversed', 'redeemed']);
});

test('with the default, an undone earlier use kept in previousUses counts exactly as before (not at all once overwritten)', async () => {
  const db = memoryDb(world());
  const first = await use(db);
  await undoLatePassUse(db, { useId: first.useId, reason: 'Meant 4.4', teacher: me, nowMs: NOW + HOUR });
  const again = await use(db, 'a1', { nowMs: AFTER });
  assert.equal(again.outcome, 'used');
  const stored = useDoc(db);
  assert.equal(stored.previousUses.length, 1);
  assert.deepEqual(Object.keys(stored.previousUses[0]).sort(), ['grantId', 'reversal', 'status', 'usedAt', 'windowEndsAt'],
    'an undone use keeps what it always kept');
  assert.deepEqual(latePassUsesAsFacts([stored]), [latePassUseFacts(stored)], 'one fact per document, as before');
  assert.equal(latePassUsesStanding(stored), 1);
});

/* ------------------------------------------- the teacher's list and the class line */

test('at 2: the teacher\'s list shows both uses, the earlier marked and not undoable on its own; the class line counts both', async () => {
  const db = memoryDb(two());
  await use(db);
  await use(db, 'a1', { nowMs: AFTER });
  const data = await loadStudentRewardsForTeacher(db, { studentId: 's1', classId: 'c1', teacher: me, nowMs: AFTER + HOUR });
  // Newest first: the second use (open), then the first (ended; nothing was answered in it here).
  assert.deepEqual(data.latePassUses.map((entry) => [entry.state, entry.earlier === true, entry.usedAt, entry.useId]), [
    ['open', false, new Date(AFTER).toISOString(), useIdOf('a1')],
    ['nothing', true, new Date(NOW).toISOString(), useIdOf('a1')],
  ]);
  assert.equal(data.latePassUses[1].beforePercent, 20, 'its own "before": the first window\'s snapshot');
  const view = describeLatePassUses(data.latePassUses, AFTER + HOUR);
  assert.deepEqual(view.map((row) => [row.canUndo, row.earlier, row.earlierLabel]), [
    [true, false, null],
    [false, true, 'An earlier Late Pass on this assignment.'],
  ]);
  assert.equal(new Set(view.map((row) => row.rowKey)).size, 2, 'each row has its own key');
  const summary = await loadLatePassClassSummary(db, { classId: 'c1', teacher: me, nowMs: AFTER + HOUR });
  assert.deepEqual([summary.used, summary.open, summary.students], [2, 1, 1]);
});

test('with the default, the teacher\'s list and the class line are one entry per document, as before', async () => {
  const db = memoryDb(world());
  await use(db);
  const data = await loadStudentRewardsForTeacher(db, { studentId: 's1', classId: 'c1', teacher: me, nowMs: NOW + HOUR });
  assert.equal(data.latePassUses.length, 1);
  assert.equal('earlier' in data.latePassUses[0], false, 'no new field on today\'s entries');
  assert.deepEqual(describeLatePassUsesForTeacher(useDoc(db), null, NOW + HOUR).length, 1);
  assert.equal(describeLatePassUses(data.latePassUses, NOW + HOUR)[0].canUndo, true);
  const summary = await loadLatePassClassSummary(db, { classId: 'c1', teacher: me, nowMs: NOW + HOUR });
  assert.equal(summary.used, 1);
});

/* ---------------------------------------------- "With your passes" and the TEAMS card */

test('"With your passes" reads each use: two uses on a1 this week leave none startable at perWeek 2', () => {
  const doc = {
    assignmentId: 'a1', status: 'redeemed', usedAt: new Date(AFTER).toISOString(), windowEndsAt: new Date(AFTER + 24 * HOUR).toISOString(),
    previousUses: [{ status: 'redeemed', usedAt: new Date(NOW).toISOString(), windowEndsAt: new Date(NOW + 24 * HOUR).toISOString() }],
  };
  const friday = AFTER + 25 * HOUR;
  const possible = (uses) => latePassUsesPossible({ expiries: [Date.parse('2026-12-14T05:00:00Z')], uses, policy: { perWeek: 2 }, nowMs: friday });
  assert.equal(possible(latePassUsesAsFacts([doc])), 0);
  assert.equal(possible([latePassUseFacts(doc)]), 1, 'the one-per-document count would over-offer');
});

test('every reader that counts uses reads the expanded list', () => {
  const store = executableSource(read('functions/shared/latePassStore.mjs'));
  assert.match(store, /const useFacts = latePassUsesAsFacts\(uses\);/);
  assert.match(store, /usedWindowOpen: latePassWindowOpen\(existingUse, nowMs\),\s*usesOnAssignment: latePassUsesStanding\(existingUse\),/);
  assert.match(executableSource(read('functions/shared/myTeamsPassFacts.mjs')), /uses: latePassUsesAsFacts\(uses\),/);
  const steps = executableSource(read('functions/lib/latePassSteps.js'));
  assert.match(steps, /uses: m\.store\.latePassUsesAsFacts\(uses\),/);
  assert.doesNotMatch(steps, /latePassUseFacts\(/);
  assert.match(executableSource(read('functions/shared/rewardActionStore.mjs')), /\.flatMap\(\(entry\) => describeLatePassUsesForTeacher\(/);
});

/* ---------------------------------------------- the student's list (latePassCandidates.js) */

const closedLesson = {
  id: 'a1',
  title: 'Lesson 4.3',
  assignedClassIds: ['c1'],
  releaseAt: '2026-11-30T15:00:00.000Z',
  dueAt: '2026-12-07T23:59:00-06:00',
  sections: [
    { id: 'cw', role: 'classwork', questions: [{ id: 'a1-c', activityRole: 'classwork', prompt: 'c' }] },
    { id: 'pr', role: 'practice', questions: [{ id: 'a1-p', activityRole: 'practice', prompt: 'p' }] },
  ],
};
const offered = (uses, policy, nowValue) => latePassCandidates({ assignments: [closedLesson], classId: 'c1', nowValue, studentId: 's1', uses, policy })
  .map((entry) => entry.assignmentId);
const usedOn = (extra = {}) => ({ assignmentId: 'a1', status: 'redeemed', usedAt: new Date(NOW).toISOString(), windowEndsAt: new Date(NOW + 24 * HOUR).toISOString(), ...extra });

test('the student\'s list: the default hides used work for good; at 2 it comes back once the window ends, until two stand', () => {
  assert.deepEqual(offered([], null, AFTER), ['a1'], 'closed work with no use is offered');
  assert.deepEqual(offered([usedOn()], null, AFTER), [], 'default: hidden after the window, as before');
  assert.deepEqual(offered([usedOn()], { perAssignment: 1 }, AFTER), []);
  assert.deepEqual(offered([usedOn({ status: 'reversed' })], null, AFTER), ['a1'], 'an undone use, as before');
  const policy = { perAssignment: 2 };
  assert.deepEqual(offered([usedOn()], policy, NOW + HOUR), [], 'at 2: hidden while the window is open');
  assert.deepEqual(offered([usedOn()], policy, AFTER), ['a1'], 'at 2: offered once it ends');
  const secondDone = usedOn({ usedAt: new Date(AFTER).toISOString(), windowEndsAt: new Date(AFTER + 24 * HOUR).toISOString(), previousUses: [{ status: 'redeemed' }] });
  assert.deepEqual(offered([secondDone], policy, AFTER + 25 * HOUR), [], 'at 2: two stand, hidden');
  const undoneEarlier = { ...secondDone, previousUses: [{ status: 'reversed' }] };
  assert.deepEqual(offered([undoneEarlier], policy, AFTER + 25 * HOUR), ['a1'], 'an undone earlier use does not stand');
});

test('My Rewards reads the class setting with the uses, and passes it to the list', () => {
  const center = executableSource(read('src/components/student/rewards/StudentRewardsCenter.jsx'));
  assert.match(center, /uses: latePassUses, policy: latePassPolicy,/);
  assert.match(center, /if \(typeof loadPolicy === 'function'\) loadPolicy\(\)\.then\(\(policy\) => setLatePassPolicy\(policy \|\| null\), \(\) => \{\}\);/);
  assert.match(executableSource(read('src/App.jsx')), /loadPolicy: \(\) => loadLatePassClassPolicy\(\{ db, classId: user\?\.classId \}\),/);
});

test('the teacher\'s panel keys each row on its own, shows the earlier line, and offers Undo only where the model says', () => {
  const panel = executableSource(read('src/components/teacher/rewards/StudentRewardsPanel.jsx'));
  assert.match(panel, /<li key=\{use\.rowKey\} className="rw-row"/);
  assert.match(panel, /\{use\.earlierLabel && <span className="rw-muted" style=\{\{ display: 'block' \}\} data-late-pass-earlier="">\{use\.earlierLabel\}<\/span>\}/);
  assert.match(panel, /\{use\.canUndo && \(\s*<ReasonAction\s*label="Undo"/);
  assert.doesNotMatch(panel, /\{use\.active && \(\s*<ReasonAction/);
});

/* ------------------------- the input on an existing function: setLatePassClassPolicy.perAssignment */

const save = (db, input = {}, teacher = me) => setLatePassClassPolicy(db, { classId: 'c1', enabled: true, openAtOnce: 1, perWeek: 4, teacher, nowMs: NOW, ...input });
const storedPolicy = (db) => db.store.get(`${LATE_PASS_POLICIES_COLLECTION}/c1`);
const TODAY_STORED_KEYS = ['classId', 'enabled', 'openAtOnce', 'perWeek', 'pricePoints', 'revision', 'schemaVersion', 'updatedAt', 'updatedByEmail'];
const TODAY_ANSWER_KEYS = ['enabled', 'openAtOnce', 'perWeek', 'pricePoints', 'revision'];

// Stamping (R1, on as shipped) adds `district` to the stored policy, as to every record the server writes. The two
// tests below are about perAssignment, so they compare with today's document under stamping off; what R1 stores is
// held by the test after them.
const withStampingOff = async (run) => {
  const restore = standInOver({ stampNewWrites: false });
  try { return await run(); } finally { restore(); }
};

test('without perAssignment, the save stores and answers exactly what it did before the setting existed', () => withStampingOff(async () => {
  const db = memoryDb(world());
  const answer = await save(db);
  assert.deepEqual(Object.keys(answer).sort(), ['outcome', 'policy']);
  assert.deepEqual(Object.keys(answer.policy).sort(), TODAY_ANSWER_KEYS);
  assert.deepEqual(answer.policy, { enabled: true, pricePoints: null, perWeek: 4, openAtOnce: 1, revision: 1 });
  assert.deepEqual(Object.keys(storedPolicy(db)).sort(), TODAY_STORED_KEYS);
  assert.deepEqual(Object.keys(storedPolicy(db)), ['schemaVersion', 'classId', 'enabled', 'openAtOnce', 'perWeek', 'pricePoints', 'revision', 'updatedAt', 'updatedByEmail'],
    'in the same order, so the stored document is byte for byte today\'s');
}));

test('as shipped (R1), without perAssignment, the stored policy is today\'s document plus its district, last', async () => {
  const db = memoryDb(world());
  const answer = await save(db);
  assert.deepEqual(answer.policy, { enabled: true, pricePoints: null, perWeek: 4, openAtOnce: 1, revision: 1 });
  assert.deepEqual(Object.keys(storedPolicy(db)), ['schemaVersion', 'classId', 'enabled', 'openAtOnce', 'perWeek', 'pricePoints', 'revision', 'updatedAt', 'updatedByEmail', DISTRICT_FIELD]);
  assert.equal(storedPolicy(db)[DISTRICT_FIELD], resolveDistrictProfile().id);
});

test('with perAssignment 2: stored, answered, read by a use; left out next time, kept; 1 is stored as 1', () => withStampingOff(async () => {
  const db = memoryDb(world());
  const two = await save(db, { perAssignment: 2 });
  assert.deepEqual(Object.keys(two.policy).sort(), [...TODAY_ANSWER_KEYS, 'perAssignment'].sort());
  assert.equal(two.policy.perAssignment, 2);
  assert.deepEqual(Object.keys(storedPolicy(db)).sort(), [...TODAY_STORED_KEYS, 'perAssignment'].sort());
  assert.equal(storedPolicy(db).perAssignment, 2);
  // A use reads it: after the first window ends, a second use is allowed.
  await use(db);
  assert.equal((await use(db, 'a1', { check: true, nowMs: AFTER })).allowed, true);
  // Left out: kept.
  const kept = await save(db, { perWeek: 3 });
  assert.deepEqual([kept.policy.perAssignment, storedPolicy(db).perAssignment, storedPolicy(db).perWeek], [2, 2, 3]);
  // Back to 1: stored as 1, and the same assignment is refused again.
  const one = await save(db, { perAssignment: 1 });
  assert.deepEqual([one.policy.perAssignment, storedPolicy(db).perAssignment], [1, 1]);
  const refused = await use(db, 'a1', { check: true, nowMs: AFTER });
  assert.deepEqual([refused.allowed, refused.reason], [false, 'already-used']);
}));

test('perAssignment: any value but 1 or 2 is refused and nothing is written; only the class\'s own teacher may set it', async () => {
  const db = memoryDb(world());
  for (const perAssignment of [0, 3, -1, 1.5, '2', null, true, Number.NaN, {}]) {
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(save(db, { perAssignment }), (error) => error.code === 'invalid-argument', String(perAssignment));
  }
  assert.equal(db.store.has(`${LATE_PASS_POLICIES_COLLECTION}/c1`), false);
  await assert.rejects(save(db, { perAssignment: 2 }, { email: 'other@school.org' }), (error) => error.code === 'permission-denied');
  assert.equal(db.store.has(`${LATE_PASS_POLICIES_COLLECTION}/c1`), false);
});

test('a stored value the rules do not read (say 5) is not kept by a save that leaves the setting out', async () => {
  const db = memoryDb(world(policyDoc({ perAssignment: 5, revision: 3 })));
  const answer = await save(db);
  assert.equal('perAssignment' in answer.policy, false);
  assert.equal('perAssignment' in storedPolicy(db), false);
});

test('the callable hands the store perAssignment only when the request names it', () => {
  const body = executableSource(topLevelDeclaration(read('functions/rewardsFunctions.js'), 'exports.setLatePassClassPolicy'));
  assert.match(body, /\.\.\.\(Object\.prototype\.hasOwnProperty\.call\(data, "perAssignment"\) \? \{ perAssignment: data\.perAssignment \} : \{\}\),/);
  assert.match(body, /const teacher = await rewardTeacher\(request\);/);
});

test('the check\'s answer keeps its key set at 1 and at 2', async () => {
  const one = memoryDb(world());
  const twoDb = memoryDb(two());
  const keysOne = Object.keys(await use(one, 'a1', { check: true })).sort();
  const keysTwo = Object.keys(await use(twoDb, 'a1', { check: true })).sort();
  assert.deepEqual(keysTwo, keysOne);
});

test('the teacher\'s settings: a select for uses on one assignment, 1 (default) or 2, sent only when changed', () => {
  const form = executableSource(read('src/components/rewards/LatePassClassSettings.jsx'));
  assert.match(form, /const PER_ASSIGNMENT_CHOICES = Array\.from\(\{ length: LATE_PASS_PER_ASSIGNMENT_MAX \}, \(_, index\) => index \+ 1\);/);
  assert.match(form, /<label htmlFor=\{`\$\{formId\}-per-assignment`\}>Uses on one assignment<\/label>/);
  assert.match(form, /value === LATE_PASS_PER_ASSIGNMENT_DEFAULT \? ' \(default\)' : ''/);
  assert.match(form, /const perAssignmentChanged = draftPerAssignment !== savedPerAssignment;/);
  assert.match(form, /perAssignmentChanged\s*\? await setLatePassClassPolicy\(\{ classId, enabled: draft\.enabled, openAtOnce: draft\.openAtOnce, perWeek: draft\.perWeek, perAssignment: draftPerAssignment \}\)\s*: await setLatePassClassPolicy\(\{ classId, enabled: draft\.enabled, openAtOnce: draft\.openAtOnce, perWeek: draft\.perWeek \}\);/);
  assert.match(form, /setSavedPerAssignment\(latePassPerAssignment\(stored\)\);/);
  assert.match(form, /if \(onSaved\) onSaved\(next\);/);
});

test('the teacher\'s read: an earlier use\'s entry is today\'s entry plus `earlier`, and nothing else', async () => {
  const db = memoryDb(two());
  await use(db);
  await use(db, 'a1', { nowMs: AFTER });
  const { latePassUses } = await loadStudentRewardsForTeacher(db, { studentId: 's1', classId: 'c1', teacher: me, nowMs: AFTER + HOUR });
  const today = Object.keys(latePassUses[0]).sort();
  assert.deepEqual(Object.keys(latePassUses[1]).sort(), [...today, 'earlier'].sort());
  const single = memoryDb(world());
  await use(single);
  const { latePassUses: one } = await loadStudentRewardsForTeacher(single, { studentId: 's1', classId: 'c1', teacher: me, nowMs: NOW + HOUR });
  assert.deepEqual(Object.keys(one[0]).sort(), today);
});
