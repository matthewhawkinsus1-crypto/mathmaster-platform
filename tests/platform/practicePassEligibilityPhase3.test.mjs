// WHEN A PRACTICE PASS MAY BE USED, SINCE 2026-12-04 (phase 3 of
// docs/plans/2026-12-04-student-teams-gradebook-next.md; the owner: "now
// expired assignments are no longer excluded from the Practice Pass").
//
//   functions/shared/classPointRewards.mjs      the rule (the server enforces it)
//   functions/shared/rewardActionStore.mjs      what a use reads, and a check that writes nothing
//   functions/shared/currentMarkingPeriod.mjs   "this marking period", on the server
//   src/platform/rewards/practicePassClientEligibility.js  what the wallet offers
//
//   - the deadline no longer refuses; "not opened yet" does;
//   - quiz, test, Test Cycle, the teacher's switch and "not assigned" still do;
//   - Practice already started: refused while open, allowed once closed;
//   - only this marking period; a limit per student per marking period;
//   - a grade the teacher decided, and a pass that would lower the student's
//     own grade, are refused;
//   - every refusal is one short plain sentence;
//   - a pass is not mastery: it gives Recovery no evidence.
//
// Synthetic students throughout. The store runs against a small in-memory
// Firestore; the same transaction against the emulator is
// tests/integration/rewardActions.test.mjs.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

import {
  PRACTICE_PASS_INELIGIBLE_CODES as CODES,
  PRACTICE_PASS_LIMIT_WINDOW_DAYS,
  evaluatePracticePassEligibility,
  isActivePracticePassRedemption,
  practicePassRedemptionId,
  practicePassesUsedThisPeriod,
} from '../../functions/shared/classPointRewards.mjs';
import { assignmentInCurrentMarkingPeriod, currentMarkingPeriodId } from '../../functions/shared/currentMarkingPeriod.mjs';
import { PRACTICE_PASS_USE_LOCK_STATUS, practicePassUseLockId, redeemPracticePass, RewardActionError } from '../../functions/shared/rewardActionStore.mjs';
import { assignmentPracticeEvidence } from '../../functions/shared/assignmentPracticeEvidence.mjs';
import { accountId } from '../../functions/shared/classPoints.mjs';
import { normalizeGradingPeriodSettings, resolveAssignmentGradingPeriod } from '../../src/platform/student/gradingPeriods.js';
import { practicePassEligibleAssignments, practicePassLooksEligible } from '../../src/platform/rewards/practicePassClientEligibility.js';
import { describePracticePassUse, buildRewardWallet } from '../../src/platform/rewards/rewardWallet.js';
import { functionsBackendSource, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const OPEN = Date.parse('2026-12-01T15:00:00Z');
const LATE = Date.parse('2026-12-05T15:00:00Z');
const CLOSED = Date.parse('2026-12-20T15:00:00Z');
const BEFORE = Date.parse('2026-11-01T15:00:00Z');

const lesson = (overrides = {}) => ({
  id: 'a1',
  title: 'Lesson 1',
  assignedClassIds: ['c1'],
  releaseAt: '2026-11-25T14:00:00Z',
  dueAt: '2026-12-03T23:59:00Z',
  lateDueAt: '2026-12-10T23:59:00Z',
  sections: [{ role: 'classwork', questions: [{}] }, { role: 'practice', questions: [{}, {}] }],
  ...overrides,
});
const args = (overrides = {}) => ({
  assignment: lesson(), assignedToClass: true, isTestCycleAssignment: false, practiceIndices: [1, 2],
  hasCreditBearingAttempt: false, alreadyRedeemed: false, balance: 100, nowValue: OPEN, studentId: 's1',
  ...overrides,
});
const decide = (overrides) => evaluatePracticePassEligibility(args(overrides));
const OK = { eligible: true, code: null, message: null };

test('the deadline no longer refuses a pass: open, late and closed work are all allowed; "not opened yet" is not', () => {
  assert.deepEqual(decide({ nowValue: OPEN }), OK);
  assert.deepEqual(decide({ nowValue: LATE }), OK);
  assert.deepEqual(decide({ nowValue: CLOSED }), OK, 'past the final deadline');
  const scheduled = decide({ nowValue: BEFORE });
  assert.equal(scheduled.code, CODES.ASSIGNMENT_SCHEDULED);
  assert.equal(scheduled.message, 'This assignment has not opened yet.');
});

test('on closed work every boundary still holds: quiz, test, Test Cycle, the teacher\'s switch, not assigned, no Practice', () => {
  const closed = { nowValue: CLOSED };
  assert.equal(decide({ ...closed, assignment: lesson({ sections: [...lesson().sections, { role: 'quiz', questions: [{}] }] }) }).code, CODES.QUIZ_ASSIGNMENT);
  assert.equal(decide({ ...closed, assignment: lesson({ sections: [...lesson().sections, { role: 'test', questions: [{}] }] }) }).code, CODES.TEST_ASSIGNMENT);
  assert.equal(decide({ ...closed, isTestCycleAssignment: true }).code, CODES.TEST_CYCLE_ASSIGNMENT);
  assert.equal(decide({ ...closed, assignment: lesson({ rewardPolicy: { practicePassEligible: false } }) }).code, CODES.REWARD_POLICY_DISABLED);
  assert.equal(decide({ ...closed, assignedToClass: false }).code, CODES.NOT_ASSIGNED_TO_CLASS);
  assert.equal(decide({ ...closed, practiceIndices: [] }).code, CODES.NO_PRACTICE_SECTION);
  assert.equal(decide({ ...closed, alreadyRedeemed: true }).code, CODES.ALREADY_REDEEMED);
  assert.equal(decide({ ...closed, balance: 40 }).code, CODES.INSUFFICIENT_BALANCE);
  assert.deepEqual(decide({ ...closed, balance: 0, paymentMethod: 'pass' }), OK, 'a pass the student holds needs no points');
});

test('Practice the student already started: refused while the assignment is open, allowed once it has closed', () => {
  const started = { hasCreditBearingAttempt: true };
  for (const nowValue of [OPEN, LATE]) {
    const decision = decide({ ...started, nowValue });
    assert.equal(decision.code, CODES.ALREADY_ATTEMPTED);
    assert.match(decision.message, /still open\. Finish it now\. You can use a Practice Pass on it after it closes\./);
  }
  assert.deepEqual(decide({ ...started, nowValue: CLOSED }), OK);
  // Their own extension keeps it open for them, and so keeps the refusal.
  const extended = { ...started, nowValue: CLOSED, privateOverride: { lateDueAt: '2026-12-30T23:59:00Z' } };
  assert.equal(decide(extended).code, CODES.ALREADY_ATTEMPTED);
});

test('only this marking period: work from an earlier one is refused with a plain sentence', () => {
  const decision = decide({ nowValue: CLOSED, inCurrentMarkingPeriod: false });
  assert.equal(decision.code, CODES.OTHER_MARKING_PERIOD);
  assert.equal(decision.message, 'This assignment is from an earlier marking period. A Practice Pass only works on this marking period.');
  assert.deepEqual(decide({ nowValue: CLOSED, inCurrentMarkingPeriod: true }), OK);
});

test('"this marking period" on the server is the rule the app and the TEAMS publish use, for every settings and stamp', () => {
  const periods = [
    { id: 'mp1', label: 'MP 1', order: 1, archived: true },
    { id: 'mp2', label: 'MP 2', order: 2 },
    { id: 'mp3', label: 'MP 3', order: 3 },
  ];
  const settingsList = [
    null, {}, { periods: [] }, { periods, currentPeriodId: 'mp2' }, { periods, currentPeriodId: 'mp3' },
    { periods, currentPeriodId: 'mp1' }, // archived: does not stay current
    { periods, currentPeriodId: 'gone' }, { periods }, // none named: the last one not archived
    { periods: [{ id: 'b', label: 'B' }, { id: 'a', label: 'A' }, { id: 'b', label: 'B again', archived: true }, { label: 'no id' }] },
    { periods: [{ id: 'x', order: 5 }, { id: 'y', order: 5, label: 'A' }] },
    { periods: [{ id: 'only', archived: true }], currentPeriodId: 'only' },
  ];
  const stamps = [undefined, null, {}, { id: '' }, { id: 'mp1' }, { id: 'mp2' }, { id: 'mp3' }, { id: 'gone' }, { id: 'a' }, { id: 'b' }, { id: 'x' }, { id: 'y' }, { id: 'only' }, { id: ' mp2 ' }];
  let compared = 0;
  for (const settings of settingsList) {
    assert.equal(currentMarkingPeriodId(settings), normalizeGradingPeriodSettings(settings || {}).currentPeriodId, JSON.stringify(settings));
    for (const gradingPeriod of stamps) {
      const assignment = gradingPeriod === undefined ? {} : { gradingPeriod };
      // (The app and the TEAMS publish hand the resolver the settings made
      // safe first, teamsSync.js buildTeamsSyncTargetsFromRecords: so here.)
      assert.equal(
        assignmentInCurrentMarkingPeriod(assignment, settings),
        resolveAssignmentGradingPeriod(assignment, normalizeGradingPeriodSettings(settings || {})).isCurrent,
        `${JSON.stringify(settings)} / ${JSON.stringify(gradingPeriod)}`,
      );
      compared += 1;
    }
  }
  assert.equal(compared, settingsList.length * stamps.length);
  // An assignment made before marking periods has no stamp: it is current.
  assert.equal(assignmentInCurrentMarkingPeriod({}, { periods, currentPeriodId: 'mp3' }), true);
  assert.equal(assignmentInCurrentMarkingPeriod({ gradingPeriod: { id: 'mp2' } }, { periods, currentPeriodId: 'mp3' }), false);
});

test('a limit of passes per student per marking period: refused at the limit, never below it, and 0 means no limit', () => {
  assert.deepEqual(decide({ usedThisPeriod: 2, periodLimit: 3 }), OK);
  const full = decide({ usedThisPeriod: 3, periodLimit: 3 });
  assert.equal(full.code, CODES.PERIOD_LIMIT_REACHED);
  assert.equal(full.message, 'You have used all 3 of your Practice Passes for this marking period.');
  assert.equal(decide({ usedThisPeriod: 9, periodLimit: 3 }).code, CODES.PERIOD_LIMIT_REACHED);
  assert.deepEqual(decide({ usedThisPeriod: 99, periodLimit: 0 }), OK, 'no limit');
  // The limit holds on closed work and for a pass paid with a pass.
  assert.equal(decide({ usedThisPeriod: 1, periodLimit: 1, nowValue: CLOSED, paymentMethod: 'pass', balance: 0 }).code, CODES.PERIOD_LIMIT_REACHED);
});

test('what counts as used this marking period: the student\'s live uses stamped with it, else nine weeks from the use', () => {
  const NOW = Date.parse('2026-12-04T15:00:00Z');
  const days = (count) => new Date(NOW - count * 86_400_000).toISOString();
  const use = (extra) => ({ rewardCode: 'practicePass', status: 'redeemed', redeemedAt: days(1), ...extra });
  const count = (redemptions, currentPeriodId = 'mp2') => practicePassesUsedThisPeriod({ redemptions, currentPeriodId, nowMs: NOW });
  assert.equal(count([use({ markingPeriodId: 'mp2' }), use({ markingPeriodId: 'mp2' })]), 2);
  assert.equal(count([use({ markingPeriodId: 'mp1', redeemedAt: days(3) })]), 0, 'stamped with an earlier period: not this one, however recent');
  assert.equal(count([use({ markingPeriodId: 'mp2', redeemedAt: days(200) })]), 1, 'stamped with this period: counts however long ago');
  assert.equal(count([use({ status: 'reversed', markingPeriodId: 'mp2' })]), 0, 'a use the teacher undid never counts');
  assert.equal(count([{ rewardCode: 'practicePass', redeemedAt: days(1), markingPeriodId: 'mp2' }]), 1, 'a record with no status is a live use');
  assert.equal(count([use({ rewardCode: 'somethingElse', markingPeriodId: 'mp2' })]), 0);
  // A use from before the stamp existed: nine weeks from the day it was made.
  assert.equal(PRACTICE_PASS_LIMIT_WINDOW_DAYS, 63);
  assert.equal(count([use({ redeemedAt: days(62) })]), 1);
  assert.equal(count([use({ redeemedAt: days(64) })]), 0);
  // No marking periods set up in MathMaster: the nine weeks decide, stamp or not.
  assert.equal(count([use({ markingPeriodId: '', redeemedAt: days(10) }), use({ markingPeriodId: 'mp2', redeemedAt: days(70) })], null), 1);
  assert.equal(count([use({ redeemedAt: 'not a date' })]), 1, 'a damaged record never lets the limit be passed');
  assert.equal(count(null), 0);
});

test('a grade the teacher decided, and a pass that would lower the student\'s own grade, are refused', () => {
  const decided = decide({ nowValue: CLOSED, teacherDecidedGrade: true });
  assert.equal(decided.code, CODES.TEACHER_DECIDED_GRADE);
  assert.equal(decided.message, 'Your teacher set the grade for this work. A Practice Pass cannot change it.');
  const lower = decide({ nowValue: CLOSED, hasCreditBearingAttempt: true, wouldLowerGrade: true });
  assert.equal(lower.code, CODES.WOULD_LOWER_GRADE);
  assert.match(lower.message, /A Practice Pass would lower it, so it cannot be used here\./);
});

test('every refusal is one short, plain sentence or two: no code words, no jargon', () => {
  const refusals = [
    decide({ alreadyRedeemed: true }), decide({ assignedToClass: false }), decide({ practiceIndices: [] }), decide({ isTestCycleAssignment: true }),
    decide({ assignment: lesson({ rewardPolicy: { practicePassEligible: false } }) }),
    decide({ assignment: lesson({ sections: [...lesson().sections, { role: 'quiz', questions: [{}] }] }) }),
    decide({ assignment: lesson({ sections: [...lesson().sections, { role: 'test', questions: [{}] }] }) }),
    decide({ nowValue: BEFORE }), decide({ hasCreditBearingAttempt: true }), decide({ inCurrentMarkingPeriod: false }),
    decide({ usedThisPeriod: 3, periodLimit: 3 }), decide({ teacherDecidedGrade: true }),
    decide({ nowValue: CLOSED, hasCreditBearingAttempt: true, wouldLowerGrade: true }), decide({ balance: 10 }),
  ];
  assert.equal(new Set(refusals.map((refusal) => refusal.code)).size, refusals.length, 'each rule has its own code');
  assert.deepEqual(new Set(refusals.map((refusal) => refusal.code)), new Set(Object.values(CODES)), 'every refusal there is has been read here');
  for (const refusal of refusals) {
    assert.equal(refusal.eligible, false);
    assert.ok(refusal.message.length <= 130, `${refusal.code}: ${refusal.message.length} characters`);
    assert.match(refusal.message, /^[A-Z].*\.$/, refusal.code);
    assert.doesNotMatch(refusal.message, /redeem|eligib|waive|canonical|credit-|voluntary|[a-z]-[a-z]+-[a-z]/i, refusal.code);
    assert.ok(refusal.message.split(' ').every((word) => word.length <= 14), refusal.code);
  }
});

// --- What the wallet offers --------------------------------------------------
test('the wallet offers what the server would allow, for every stage of the assignment, started or not', () => {
  const tracker = { 1: { status: 'attempted', totalAttempts: 1 } };
  const periods = { periods: [{ id: 'mp1', order: 1 }, { id: 'mp2', order: 2 }], currentPeriodId: 'mp2' };
  let compared = 0;
  for (const nowValue of [BEFORE, OPEN, LATE, CLOSED]) for (const started of [false, true]) for (const stamp of [null, 'mp1', 'mp2']) for (const policy of [undefined, false, true]) {
    const assignment = lesson({
      ...(stamp ? { gradingPeriod: { id: stamp } } : {}),
      ...(policy === undefined ? {} : { rewardPolicy: { practicePassEligible: policy } }),
    });
    const offered = practicePassLooksEligible({
      assignment, classId: 'c1', assignmentTracker: started ? tracker : null, nowValue, studentId: 's1', gradingPeriodSettings: periods,
    });
    const allowed = evaluatePracticePassEligibility(args({
      assignment, nowValue, hasCreditBearingAttempt: started, inCurrentMarkingPeriod: assignmentInCurrentMarkingPeriod(assignment, periods),
    })).eligible;
    assert.equal(offered, allowed, `${new Date(nowValue).toISOString()} started=${started} stamp=${stamp} policy=${policy}`);
    compared += 1;
  }
  assert.equal(compared, 72);
  // A closed assignment is listed, and says it is closed.
  const list = practicePassEligibleAssignments({ assignments: [lesson()], classId: 'c1', nowValue: CLOSED, studentId: 's1' });
  assert.deepEqual(list, [{ assignmentId: 'a1', title: 'Lesson 1', dueAt: '2026-12-03T23:59:00Z', closed: true }]);
});

test('before a pass is used the dialog says what it does in TEAMS, and warns when it changes nothing there', () => {
  const wallet = buildRewardWallet({ grants: [], account: { balance: 150 }, nowMs: OPEN });
  const counts = describePracticePassUse({ wallet, assignmentTitle: 'Lesson 1', teams: { counts: true, sentence: 'In TEAMS this Practice will count as 100 once it is closed.' } });
  assert.equal(counts.warning, null);
  assert.ok(counts.effects.includes('In TEAMS this Practice will count as 100 once it is closed.'));
  const silent = describePracticePassUse({ wallet, assignmentTitle: 'Lesson 1', teams: { counts: false, sentence: 'This Practice does not count in TEAMS. A pass here will not change your TEAMS grade.' } });
  assert.equal(silent.warning, 'This Practice does not count in TEAMS. A pass here will not change your TEAMS grade.');
  assert.ok(!silent.effects.some((line) => /count as 100|counts as 100/.test(line)), 'no promise of a 100 beside the warning');
  // The server could not be asked: nothing is promised that is not known.
  const unknown = describePracticePassUse({ wallet, assignmentTitle: 'Lesson 1' });
  assert.equal(unknown.warning, null);
  assert.ok(unknown.effects.includes('If your class sends this Practice to TEAMS, it counts as 100 there.'));
  for (const plan of [counts, silent, unknown]) {
    assert.ok(plan.effects.some((line) => /does not open a second try \(Recovery\)/.test(line)), 'a pass is said not to unlock Recovery');
    assert.ok(!plan.effects.some((line) => /Excused is not 100%/.test(line)));
  }
  // The dialog asks before the student confirms, shows the answer, and cannot
  // be confirmed while the server refuses.
  const dialog = executableSource(readFileSync('src/components/student/rewards/UsePracticePassDialog.jsx', 'utf8'));
  assert.match(dialog, /onCheck\(\{ assignmentId: confirming, payWith: agreedPayment \|\| 'pass' \}\)/);
  // A slow answer does not hold the button for long, and a failed one holds nothing.
  assert.match(dialog, /\.catch\(\(\) => null\)/);
  assert.match(dialog, /setTimeout\(\(\) => \{[\s\S]{0,200}pending: false[\s\S]{0,40}\}, CHECK_PATIENCE_MS\);/);
  // What the use itself answered about TEAMS is what the last step says.
  assert.match(dialog, /setUsedTeams\(result\?\.teams \|\| null\);/);
  assert.match(dialog, /const serverRefuses = Boolean\(check\) && check\.eligible === false;/);
  assert.match(dialog, /if \(inFlight\.current \|\| !selected \|\| !canPay \|\| serverRefuses\) return;/);
  assert.match(dialog, /\{plan\.warning && \(\s*<p className="rw-feedback rw-feedback--info" role="alert">/);
  // A check is its own callable: asking an older server can never use a pass.
  const client = executableSource(readFileSync('src/platform/rewards/rewardsClient.js', 'utf8'));
  assert.match(client, /const checkCallable = call\('checkPracticePassUse'\);/);
  assert.match(region(client, 'export const checkPracticePassUse =', '};', 'checkPracticePassUse'), /await checkCallable\(/);
  assert.doesNotMatch(region(client, 'export const checkPracticePassUse =', '};', 'checkPracticePassUse'), /redeemCallable/);
  const app = readFileSync('src/App.jsx', 'utf8');
  assert.match(app, /onCheckPracticePass=\{handleCheckPracticePass\}/);
  assert.match(app, /const handleCheckPracticePass = \(\{ assignmentId, payWith \}\) => checkPracticePassUse\(\{ assignmentId, payWith \}\);/);
});

// --- The store: one use, and one check, against an in-memory Firestore -------
class MemoryFirestore {
  constructor(seed = {}) {
    this.collections = new Map(Object.entries(seed).map(([name, docs]) => [name, new Map(Object.entries(docs))]));
    this.writes = [];
    this.reads = [];
    this.auto = 0;
    this.versions = new Map();
    this.retries = 0;
    this.outsideReads = [];
    this.transactionReads = [];
  }

  docs(name) {
    if (!this.collections.has(name)) this.collections.set(name, new Map());
    return this.collections.get(name);
  }

  collection(name) {
    const db = this;
    // As a real CollectionReference: its name is its path.
    const query = (filters) => ({
      kind: 'query', name, filters, id: name, path: name,
      where: (field, _op, value) => query([...filters, [field, value]]),
      doc: (id) => {
        const ref = { kind: 'doc', name, id: id || `auto-${(db.auto += 1)}` };
        // As a real DocumentReference: 'collection/id', which the district stamp reads.
        ref.path = `${ref.name}/${ref.id}`;
        ref.parent = db.collection(name);
        // A read outside any transaction (the class's TEAMS settings and the marking periods).
        ref.get = async () => { db.outsideReads.push(`${ref.name}/${ref.id}`); return db.read(ref); };
        return ref;
      },
    });
    return query([]);
  }

  read(target) {
    this.reads.push(target.kind === 'doc' ? `${target.name}/${target.id}` : `${target.name}?${target.filters.map(([field]) => field).join('&')}`);
    const snapshot = (id) => {
      const data = this.docs(target.name).get(id);
      return { id, exists: data !== undefined, data: () => data };
    };
    if (target.kind === 'doc') return snapshot(target.id);
    const docs = [...this.docs(target.name).keys()]
      .filter((id) => target.filters.every(([field, value]) => this.docs(target.name).get(id)[field] === value))
      .map(snapshot);
    return { docs, size: docs.length, empty: !docs.length };
  }

  // As Firestore does: a transaction whose read documents changed before it
  // committed is run again. A query's answer is checked by the documents it
  // returned, so a document ADDED to the answer meanwhile is not seen (which
  // is exactly why the limit needs the student's lock document).
  async runTransaction(handler) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const pending = [];
      const seen = new Map();
      const note = (name, id) => seen.set(`${name}/${id}`, this.versions.get(`${name}/${id}`) || 0);
      // eslint-disable-next-line no-await-in-loop
      const result = await handler({
        get: async (target) => {
          assert.equal(pending.length, 0, 'every read comes before the first write');
          await new Promise((resolve) => { setImmediate(resolve); }); // lets another transaction run in between
          const answer = this.read(target);
          this.transactionReads.push(target.kind === 'doc' ? `${target.name}/${target.id}` : target.name);
          if (target.kind === 'doc') note(target.name, target.id); else answer.docs.forEach((entry) => note(target.name, entry.id));
          return answer;
        },
        set: (ref, data) => pending.push([ref, data]),
      });
      // eslint-disable-next-line no-await-in-loop
      await new Promise((resolve) => { setImmediate(resolve); }); // a commit takes a moment: both have read by now
      if ([...seen].some(([key, version]) => (this.versions.get(key) || 0) !== version)) { this.retries += 1; continue; }
      pending.forEach(([ref, data]) => {
        this.docs(ref.name).set(ref.id, data);
        this.versions.set(`${ref.name}/${ref.id}`, (this.versions.get(`${ref.name}/${ref.id}`) || 0) + 1);
        this.writes.push(`${ref.name}/${ref.id}`);
      });
      return result;
    }
    throw new Error('transaction contention');
  }
}

const TEACHER = 'teacher@school.org';
const STUDENT = 's1';
const usedOn = (index) => new Date(CLOSED - index * 86_400_000).toISOString();
const priorUse = (assignmentId, extra = {}) => ({
  rewardCode: 'practicePass', status: 'redeemed', studentId: STUDENT, classId: 'c1', assignmentId, markingPeriodId: 'mp2', redeemedAt: usedOn(2), ...extra,
});
const world = ({ assignment = lesson(), grade = {}, teamsClass = { sections: [{ sectionRef: '15001/05' }] }, periods = { periods: [{ id: 'mp1', order: 1 }, { id: 'mp2', order: 2 }], currentPeriodId: 'mp2' }, uses = {}, balance = 300 } = {}) => new MemoryFirestore({
  grades: { [STUDENT]: { classId: 'c1', assignedTeacherEmail: TEACHER, gradesByAssignment: {}, ...grade } },
  assignments: { [assignment.id]: assignment },
  classes: { c1: { classId: 'c1', name: 'P1', teacherOfRecord: TEACHER, status: 'active' } },
  classPointAccounts: { [accountId(STUDENT, 'c1')]: { studentId: STUDENT, classId: 'c1', balance, lifetimeEarned: balance, lifetimeSpent: 0 } },
  teamsSyncClasses: teamsClass ? { c1: teamsClass } : {},
  settings: periods ? { gradingPeriods: periods } : {},
  classPointRewardRedemptions: uses,
});
const act = (db, extra = {}) => redeemPracticePass(db, {
  studentId: STUDENT, assignmentId: 'a1', payWith: 'classPoints', nowMs: CLOSED,
  assess: () => ({ assignedToClass: true, isTestCycleAssignment: false, practiceIndices: [1, 2] }),
  ...extra,
});
const refusal = async (promise) => {
  try { await promise; } catch (error) {
    assert.ok(error instanceof RewardActionError, String(error?.stack || error));
    return { code: error.detail?.reason, message: error.message };
  }
  return assert.fail('the use was not refused');
};
const accountOf = (db) => [...db.docs('classPointAccounts').values()][0];

test('a use on closed work goes through, is stamped with the marking period, and says what it does in TEAMS', async () => {
  const db = world();
  const result = await act(db);
  assert.equal(result.outcome, 'redeemed');
  assert.equal(result.redemption.markingPeriodId, 'mp2');
  assert.deepEqual(result.teams, { effect: 'hundred', counts: true, sentence: 'In TEAMS this Practice will count as 100 once it is closed.' });
  assert.equal(accountOf(db).balance, 200);
  const id = practicePassRedemptionId({ studentId: STUDENT, classId: 'c1', assignmentId: 'a1' });
  assert.equal(db.docs('classPointRewardRedemptions').get(id).status, 'redeemed');
  // What the new rules read, and that the query is the student's own.
  assert.ok(db.reads.includes('teamsSyncClasses/c1'));
  assert.ok(db.reads.includes('settings/gradingPeriods'));
  assert.ok(db.reads.includes('classPointRewardRedemptions?studentId&classId'));
  // Review of #690 (2), finding 9: the class's TEAMS settings and the marking
  // periods are read outside the transaction, so a publish writing the class's
  // TEAMS document never makes a use run again.
  assert.deepEqual(db.outsideReads.sort(), ['settings/gradingPeriods', 'teamsSyncClasses/c1']);
  assert.ok(!db.transactionReads.some((path) => path.startsWith('teamsSyncClasses/') || path === 'settings/gradingPeriods'), 'neither is in the transaction');
});

test('a refused use spends nothing and writes nothing: the limit, an earlier marking period, a decided grade, a grade it would lower', async () => {
  const cases = [
    ['the class limit of 3', world({ uses: { u1: priorUse('x1'), u2: priorUse('x2'), u3: priorUse('x3') } }), {}, CODES.PERIOD_LIMIT_REACHED],
    ['a limit the teacher set to 1', world({ teamsClass: { practicePassLimit: 1 }, uses: { u1: priorUse('x1') } }), {}, CODES.PERIOD_LIMIT_REACHED],
    ['an earlier marking period', world({ assignment: lesson({ gradingPeriod: { id: 'mp1' } }) }), {}, CODES.OTHER_MARKING_PERIOD],
    ['a Practice the teacher zeroed', world({ grade: { teacherGradeOverridesByAssignment: { a1: { __sectionIntegrity_practice: { active: true } } } } }), {}, CODES.TEACHER_DECIDED_GRADE],
    ['an assignment the teacher zeroed', world({ grade: { teacherGradeOverridesByAssignment: { a1: { __assignment: { active: true, score: 0, source: 'teacher-assignment-zero' } } } } }), {}, CODES.TEACHER_DECIDED_GRADE],
    // Review of #690: a whole-assignment grade the teacher set (not an
    // integrity zero) outranks the pass, so the pass would change nothing in
    // TEAMS. It is refused, and the check says so, before anything is spent.
    ['a whole-assignment grade the teacher set', world({ grade: { teacherGradeOverridesByAssignment: { a1: { __assignment: { active: true, score: 85, source: 'teacher' } } } } }), {}, CODES.TEACHER_DECIDED_GRADE],
    // Owner 2026-12-04 (#690 question A): a Practice the teacher graded
    // question by question is the teacher's, as a whole-assignment grade is.
    ['a Practice question the teacher graded', world({ grade: { teacherGradeOverridesByAssignment: { a1: { 1: { active: true, score: 50 } } } } }), {}, CODES.TEACHER_DECIDED_GRADE],
    ['a pass that would lower the grade', world({ grade: { gradesByAssignment: { a1: { 1: { status: 'correct', totalAttempts: 1 } } } } }), { gradeEffect: async () => ({ before: 80, after: 50 }) }, CODES.WOULD_LOWER_GRADE],
    ['Practice started on open work', world({ grade: { gradesByAssignment: { a1: { 1: { status: 'correct', totalAttempts: 1 } } } } }), { nowMs: OPEN }, CODES.ALREADY_ATTEMPTED],
  ];
  for (const [label, db, extra, code] of cases) {
    // eslint-disable-next-line no-await-in-loop
    const refused = await refusal(act(db, extra));
    assert.equal(refused.code, code, label);
    assert.deepEqual(db.writes, [], `${label}: nothing written`);
  }
  // Uses that do not count against the limit: undone, another period, another student.
  // With two that count, the third use goes through.
  const free = world({ uses: {
    u1: priorUse('x1', { status: 'reversed' }), u2: priorUse('x2', { markingPeriodId: 'mp1' }), u3: priorUse('x3', { studentId: 'someone-else' }),
    u4: priorUse('x4'), u5: priorUse('x5'),
  } });
  assert.equal((await act(free)).outcome, 'redeemed');
  // A teacher grade on a question that is not Practice (index 0, Classwork) refuses nothing.
  assert.equal((await act(world({ grade: { teacherGradeOverridesByAssignment: { a1: { 0: { active: true, score: 50 } } } } }))).outcome, 'redeemed');
});

test('two uses at the same moment, one below the limit: one goes through and the other is refused', async () => {
  // One pays with a pass they hold, the other with points. Paid the same
  // way, two uses already collide (on the account, or on the pass); paid
  // differently they share nothing but the student's lock document.
  const second = lesson({ id: 'a2', title: 'Lesson 2' });
  const seed = (uses) => {
    const db = world({ uses });
    db.docs('assignments').set('a2', second);
    db.docs('rewardGrants').set('g1', { grantId: 'g1', rewardCode: 'practicePass', status: 'available', studentId: STUDENT, classId: 'c1', awardedAt: usedOn(9), history: [] });
    return db;
  };
  const liveUses = (db) => [...db.docs('classPointRewardRedemptions').values()].filter((entry) => entry.rewardCode === 'practicePass' && entry.status === 'redeemed' && entry.studentId === STUDENT).length;
  let db;
  for (const order of [['pass', 'classPoints'], ['classPoints', 'pass']]) {
    db = seed({ u1: priorUse('x1'), u2: priorUse('x2') }); // 2 of 3 used
    // eslint-disable-next-line no-await-in-loop
    const settled = await Promise.allSettled([act(db, { payWith: order[0] }), act(db, { assignmentId: 'a2', payWith: order[1] })]);
    const done = settled.filter((entry) => entry.status === 'fulfilled' && entry.value.outcome === 'redeemed');
    const refused = settled.filter((entry) => entry.status === 'rejected');
    assert.equal(done.length, 1, `${order}: exactly one use`);
    assert.equal(refused.length, 1, `${order}`);
    assert.equal(refused[0].reason.detail?.reason, CODES.PERIOD_LIMIT_REACHED, `${order}`);
    assert.ok(db.retries >= 1, `${order}: the second ran again and counted the first`);
    assert.equal(liveUses(db), 3, `${order}: never a fourth`);
    // Paid for once: either the pass is spent or the points are, not both.
    assert.equal(Number(db.docs('rewardGrants').get('g1').status === 'redeemed') + Number(accountOf(db).balance === 200), 1, `${order}`);
  }
  // The same two uses with room for both: both go through.
  const roomy = seed({ u1: priorUse('x1') });
  const both = await Promise.all([act(roomy, { payWith: 'pass' }), act(roomy, { assignmentId: 'a2' })]);
  assert.deepEqual(both.map((entry) => entry.outcome), ['redeemed', 'redeemed']);
  assert.equal(liveUses(roomy), 3);

  // The document they meet on: the student's own, written by a use, never by
  // a refusal or a check, and not something a query for uses can return.
  const lockId = practicePassUseLockId({ studentId: STUDENT, classId: 'c1' });
  assert.notEqual(lockId, practicePassUseLockId({ studentId: 'someone-else', classId: 'c1' }));
  assert.notEqual(lockId, practicePassUseLockId({ studentId: STUDENT, classId: 'c2' }));
  assert.ok(!lockId.includes(STUDENT), 'the id names nobody');
  // Its status can never be read as an active use (a missing status reads as 'redeemed').
  // `district`: stamping is on as shipped (R1), and the lock is a district's record like the uses beside it.
  assert.deepEqual(Object.keys(db.docs('classPointRewardRedemptions').get(lockId)).sort(), ['district', 'kind', 'status', 'updatedAt', 'uses']);
  assert.equal(db.docs('classPointRewardRedemptions').get(lockId).status, PRACTICE_PASS_USE_LOCK_STATUS);
  assert.equal(isActivePracticePassRedemption(db.docs('classPointRewardRedemptions').get(lockId)), false, 'never an active use');
  assert.equal(db.docs('classPointRewardRedemptions').get(lockId).uses, 1);
  const checked = seed({ u1: priorUse('x1') });
  await act(checked, { check: true });
  await refusal(act(world({ uses: { u1: priorUse('x1'), u2: priorUse('x2'), u3: priorUse('x3') } })));
  assert.ok(checked.reads.includes(`classPointRewardRedemptions/${lockId}`), 'a check reads it');
  assert.deepEqual(checked.writes, [], 'and writes nothing');
  // It is no use: the limit's own count and the wallet's test of a live use both pass over it.
  assert.equal(practicePassesUsedThisPeriod({ redemptions: [db.docs('classPointRewardRedemptions').get(lockId)], currentPeriodId: 'mp2', nowMs: CLOSED }), 0);
});

test('a pass on closed work with a Practice score is allowed when it does not lower the grade, and asks only then', async () => {
  const seeded = (grade) => world({ grade });
  const scored = { gradesByAssignment: { a1: { 1: { status: 'expired', totalAttempts: 2 } } } };
  let asked = 0;
  const raise = async () => { asked += 1; return { before: 50, after: 100 }; };
  assert.equal((await act(seeded(scored), { gradeEffect: raise })).outcome, 'redeemed');
  assert.equal(asked, 1);
  // The same grade either way is not "lower".
  assert.equal((await act(seeded(scored), { gradeEffect: async () => ({ before: 70, after: 70 }) })).outcome, 'redeemed');
  // Never asked when Practice has no score, or while the assignment is open
  // (there the use is refused for having been started).
  asked = 0;
  assert.equal((await act(seeded({}), { gradeEffect: raise })).outcome, 'redeemed');
  await refusal(act(seeded(scored), { gradeEffect: raise, nowMs: OPEN }));
  assert.equal(asked, 0);
});

test('a check answers by the same rules and writes nothing, whatever it finds', async () => {
  const allowed = world();
  const answer = await act(allowed, { check: true });
  assert.deepEqual(answer, { outcome: 'check', eligible: true, code: null, message: null, teams: { effect: 'hundred', counts: true, sentence: 'In TEAMS this Practice will count as 100 once it is closed.' } });
  assert.deepEqual(allowed.writes, []);

  const full = world({ uses: { u1: priorUse('x1'), u2: priorUse('x2'), u3: priorUse('x3') } });
  const refused = await act(full, { check: true });
  assert.equal(refused.eligible, false);
  assert.equal(refused.code, CODES.PERIOD_LIMIT_REACHED);
  assert.equal(refused.message, 'You have used all 3 of your Practice Passes for this marking period.');
  assert.deepEqual(full.writes, []);

  // "Not sent", #Count 0, excused by the class, not linked: said before the pass is used.
  const key = 'c1__a1__practice';
  const effectOf = async (teamsClass) => (await act(world({ teamsClass }), { check: true })).teams;
  assert.deepEqual(await effectOf({ sections: [{ sectionRef: 'x' }], routes: { [key]: { post: 'none' } } }), { effect: 'not-counted', counts: false, sentence: 'This Practice does not count in TEAMS. A pass here will not change your TEAMS grade.' });
  assert.equal((await effectOf({ sections: [{ sectionRef: 'x' }], routes: { [key]: { post: 'zero' } } })).counts, false);
  assert.equal((await effectOf({ sections: [{ sectionRef: 'x' }], practicePassGrade: 'excused' })).effect, 'excused');
  assert.equal((await effectOf(null)).effect, 'not-linked');

  // Already used here: a check says so; with a pass and none held, it says that.
  const id = practicePassRedemptionId({ studentId: STUDENT, classId: 'c1', assignmentId: 'a1' });
  const used = world({ uses: { [id]: priorUse('a1') } });
  assert.equal((await act(used, { check: true })).code, 'already-redeemed');
  assert.deepEqual(used.writes, []);
  const none = await act(world(), { check: true, payWith: 'pass' });
  assert.deepEqual([none.eligible, none.code], [false, 'no-pass']);
});

test('the check is the student\'s own callable, and both callables hand the store the token\'s student', () => {
  const backend = functionsBackendSource();
  const check = executableSource(topLevelDeclaration(backend, 'exports.checkPracticePassUse'));
  assert.match(check, /const \{ studentId \} = requireStudent\(request\);/);
  assert.match(check, /practicePassStoreInput\(request, studentId, \{ check: true \}\)/);
  assert.match(check, /store\.redeemPracticePass\(getFirestore\(\), input\)/);
  const use = executableSource(topLevelDeclaration(backend, 'exports.redeemPracticePass'));
  assert.match(use, /practicePassStoreInput\(request, studentId, \{ check: false \}\)/);
  const input = executableSource(topLevelDeclaration(backend, 'function practicePassStoreInput'));
  assert.match(input, /check: check === true,/);
  assert.doesNotMatch(input, /request\.data\?\.(studentId|classId|check)/, 'who, which class and whether it is a check never come from the request');
  // The grade effect is the server's own grade, with and without Practice.
  assert.match(input, /before: await serverAssignmentTrackerGrade\(\{ assignment, gradeData \}\),\s*after: await serverAssignmentTrackerGrade\(\{ assignment, gradeData, practiceWaived: practiceIndices \}\),/);
  // In the store, a check returns before the first write.
  const store = executableSource(region(readFileSync('functions/shared/rewardActionStore.mjs', 'utf8'), 'export async function redeemPracticePass(', 'export async function undoPracticePassRedemption(', 'redeemPracticePass'));
  const decided = store.indexOf('return { outcome: \'check\', eligible: decision.eligible');
  assert.ok(decided > 0 && decided < store.indexOf('transaction.set('), 'the check answers before any write');
  assert.match(store, /teacherDecidedGrade: hasConfirmedIntegrityVerdict\(gradeData, assignmentKey, 'practice'\) \|\| hasTeacherSetAssignmentGrade\(gradeData, assignmentKey\)\s*\|\| hasTeacherQuestionGrade\(gradeData, assignmentKey, indices\),/);
  assert.match(store, /periodLimit: practicePassLimit\(teamsClassState\),/);
});

test('a pass is not mastery: it gives a Recovery no evidence, and Practice done before it still counts', () => {
  const questions = [
    { questionId: 'w1', activityRole: 'warmup', teks: 'A.5A' },
    { questionId: 'p1', activityRole: 'practice', teks: 'A.5A' },
    { questionId: 'p2', activityRole: 'practice', teks: 'A.5A' },
  ];
  const slots = [{ ready: true, coverageKey: 'skill-1', primaryStandards: ['A.5A'] }];
  const evidence = (tracker) => assignmentPracticeEvidence({ assignmentId: 'a1', questions, tracker, overrides: {}, slots });
  // Nothing answered (a pass used on untouched Practice): no outcome at all.
  // The function takes no pass, redemption or waiver: only the student's own records.
  assert.deepEqual(evidence({}).outcomes, []);
  // Practice the student answered themselves before using a pass on the
  // closed assignment is still their evidence: the pass removes no record.
  const answered = evidence({ 1: { status: 'correct', totalAttempts: 1, gradedBy: 'server', lastAttemptAt: '2026-12-02T15:00:00Z' } });
  assert.deepEqual(answered.outcomes.map((outcome) => [outcome.questionId, outcome.correct, outcome.independent]), [['p1', true, true]]);
  assert.doesNotMatch(executableSource(readFileSync('functions/shared/assignmentPracticeEvidence.mjs', 'utf8')), /redemption|practicePass|waive/i);
  for (const file of ['sectionRecoveryService.mjs', 'sectionRecoveryEligibility.mjs', 'sectionRecoveryActions.mjs', 'practiceMastery.mjs']) {
    assert.doesNotMatch(executableSource(readFileSync(`functions/shared/${file}`, 'utf8')), /classPointRewardRedemptions|practicePass|PracticePass/, `${file} never reads a Practice Pass`);
  }
});
