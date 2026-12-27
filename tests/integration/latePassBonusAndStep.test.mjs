// The Late Pass's TEAMS-card step and the unused-pass bonus against a real
// Firestore (the emulator). Run through `npm run test:challenge-finish`. The
// rules themselves are unit-tested: tests/platform/latePassSteps.test.mjs and
// tests/platform/latePassBonus.test.mjs.
//
//   step   functions/lib/latePassSteps.js runs its real queries (the student's
//          usable passes on four equality filters, their uses) and offers
//          the step; it writes nothing.
//   bonus  two --execute runs at once pay each unused pass exactly once (the
//          credit's fixed id, read in each transaction), and a used pass never.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { standInClaimNotRequired } from '../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run through npm run test:challenge-finish.');

const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
if (!admin.apps.length) admin.initializeApp({ projectId: process.env.GCLOUD_PROJECT || 'mathmaster-finish-harness' });
const db = admin.firestore();
const { runLatePassBonus } = await import(path.join(repo, 'functions/shared/latePassBonus.mjs'));
const { DISTRICT_FIELD, standInDistrictTenancyForTest } = await import(path.join(repo, 'functions/shared/districtTenancy.mjs'));
const { CURRENT_DISTRICT_ID } = await import(path.join(repo, 'functions/shared/districtProfileData.mjs'));
const { rankLatePassProspects } = await import(path.join(repo, 'functions/shared/myTeamsLatePass.mjs'));
const { latePassIsAssessment } = await import(path.join(repo, 'functions/shared/latePassStore.mjs'));
const { addLatePassSteps } = require(path.join(repo, 'functions/lib/latePassSteps.js'));
const { withEachDistrict } = require(path.join(repo, 'functions/lib/districtRequest.js'));
const { startBonusRun } = await import(path.join(repo, 'scripts/lib/latePassBonus.mjs'));

const TEACHER = 'lpb-teacher@example.com';
const END = '2026-12-19T05:59:59.999Z';
let counter = 0;
const unique = (prefix) => `${prefix}-${Date.now().toString(36)}-${(counter += 1)}`;

test('the step: real queries, one step offered, nothing written', async () => {
  const studentId = unique('lps-student');
  const classId = unique('lps-class');
  const assignmentId = unique('lps-a');
  const batch = db.batch();
  batch.set(db.collection('grades').doc(studentId), { classId, assignedTeacherEmail: TEACHER, gradesByAssignment: {} });
  batch.set(db.collection('classes').doc(classId), { teacherOfRecord: TEACHER, status: 'active' });
  batch.set(db.collection('assignments').doc(assignmentId), { title: 'Lesson 4.3', dueAt: '2026-12-07T23:59:00-06:00', assignedClassIds: [classId] });
  batch.set(db.collection('rewardGrants').doc(unique('lps-grant')), {
    rewardCode: 'latePass', category: 'pass', studentId, classId, status: 'available', source: { type: 'program', id: 'late-pass-2026-27-mp3' }, expiresAt: END, history: [],
  });
  await batch.commit();
  const candidates = [
    { itemKey: 'cw', name: 'Classwork', floor: 0, ceiling: 100, max: 100, assignmentId, section: 'classwork' },
    { itemKey: 'pr', name: 'Practice', floor: 40, ceiling: 100, max: 100, assignmentId, section: 'practice' },
  ];
  const floors = new Map([['cw', 0], ['pr', 40]]);
  const averageWith = (scores) => ((scores.get('cw') ?? 0) + (scores.get('pr') ?? 0)) / 2;
  const rank = (keep = () => true) => rankLatePassProspects({ candidates: candidates.filter(keep), floors, averageWith, ifNothing: 20, moves: [] });
  const answer = { classId, moves: [], paths: { impact: [], fast: [], soon: [] }, goals: [] };
  const offered = await addLatePassSteps({
    db, studentId, classId, gradeData: { classId, assignedTeacherEmail: TEACHER, gradesByAssignment: {} }, classState: {},
    answer, ranking: { lessons: rank().prospects, rank }, now: Date.parse('2026-12-09T16:00:00Z'), cache: {},
    assess: ({ assignment }) => ({
      assignedToClass: (assignment.assignedClassIds || []).includes(classId), isAssessment: latePassIsAssessment(assignment),
      indicesByRole: { warmup: [0], classwork: [1], practice: [2], dol: [3] }, questions: [{}, {}, {}, {}], manuallyClosedRoles: [],
    }),
    readOpenReviews: async () => [],
  });
  const steps = offered.moves.filter((move) => move.kind === 'latePass');
  assert.equal(steps.length, 1);
  assert.equal(steps[0].label, 'Lesson 4.3');
  const uses = await db.collection('latePassUses').where('studentId', '==', studentId).get();
  assert.equal(uses.size, 0, 'offering writes nothing');
});

test('the bonus: two runs at once pay each unused pass once, and never a used one', async () => {
  const campaign = unique('lpb-campaign').toLowerCase().replace(/[^a-z0-9-]/g, '-');
  const classId = unique('lpb-class');
  const students = [unique('lpb-s'), unique('lpb-s')];
  const batch = db.batch();
  batch.set(db.collection('classes').doc(classId), { teacherOfRecord: TEACHER, status: 'active' });
  students.forEach((studentId) => batch.set(db.collection('grades').doc(studentId), { classId, assignedTeacherEmail: TEACHER }));
  const grant = (studentId, status) => batch.set(db.collection('rewardGrants').doc(unique('lpb-grant')), {
    rewardCode: 'latePass', category: 'pass', studentId, classId, status, source: { type: 'program', id: campaign }, expiresAt: END, history: [],
  });
  [0, 1, 2].forEach(() => grant(students[0], 'available'));
  grant(students[0], 'redeemed');
  grant(students[1], 'available');
  await batch.commit();
  const after = Date.parse(END) + 60_000;

  const dry = await runLatePassBonus(db, { campaign, nowMs: after });
  assert.deepEqual(dry.byClass[classId], { students: 2, passes: 4, points: 100 });
  const ledgerFor = async (studentId) => (await db.collection('classPointTransactions').where('studentId', '==', studentId).get()).docs.map((entry) => entry.data());
  assert.equal((await ledgerFor(students[0])).length, 0, 'the dry run wrote nothing');

  const runs = await Promise.all([1, 2].map(() => runLatePassBonus(db, { campaign, nowMs: after, execute: true })));
  const paid = runs.reduce((sum, run) => sum + (run.outcomes.paid || 0), 0);
  assert.equal(paid, 4, JSON.stringify(runs.map((run) => run.outcomes)));
  const first = await ledgerFor(students[0]);
  assert.equal(first.length, 3);
  assert.ok(first.every((entry) => entry.amount === 25 && entry.reasonLabel === 'Unused Late Pass'));
  assert.equal((await ledgerFor(students[1])).length, 1);
  const accounts = await db.collection('classPointAccounts').where('classId', '==', classId).get();
  const balances = Object.fromEntries(accounts.docs.map((entry) => [entry.data().studentId, entry.data().balance]));
  assert.deepEqual(balances, { [students[0]]: 75, [students[1]]: 25 });
});

// R5-PRE4, against a real Firestore: with claimRequired on (release R5), a run started for no district is refused
// at each payment before anything is written; started for its district, it pays, each record carrying it.
test('the bonus, with claimRequired on: a run for no district writes nothing; a run for its district pays', async () => {
  const campaign = unique('lpb-claim').toLowerCase().replace(/[^a-z0-9-]/g, '-');
  const classId = unique('lpb-claim-class');
  const studentId = unique('lpb-claim-s');
  const batch = db.batch();
  batch.set(db.collection('classes').doc(classId), { teacherOfRecord: TEACHER, status: 'active', [DISTRICT_FIELD]: CURRENT_DISTRICT_ID });
  batch.set(db.collection('grades').doc(studentId), { classId, assignedTeacherEmail: TEACHER, [DISTRICT_FIELD]: CURRENT_DISTRICT_ID });
  [0, 1].forEach(() => batch.set(db.collection('rewardGrants').doc(unique('lpb-claim-grant')), {
    rewardCode: 'latePass', category: 'pass', studentId, classId, status: 'available', source: { type: 'program', id: campaign }, expiresAt: END, history: [], [DISTRICT_FIELD]: CURRENT_DISTRICT_ID,
  }));
  await batch.commit();
  const after = Date.parse(END) + 60_000;
  const written = async () => ({
    ledger: (await db.collection('classPointTransactions').where('studentId', '==', studentId).get()).docs.map((entry) => entry.data()),
    accounts: (await db.collection('classPointAccounts').where('classId', '==', classId).get()).docs.map((entry) => entry.data()),
  });
  const restore = standInDistrictTenancyForTest({ stampNewWrites: true, issueDistrictClaim: true, requestDistrictFromAccount: true, claimRequired: true });
  try {
    const refused = await runLatePassBonus(db, { campaign, nowMs: after, execute: true });
    assert.deepEqual(refused.outcomes, { failed: 2 });
    assert.ok(refused.failures.every((failure) => failure.message === 'This account is not assigned to a district.'), JSON.stringify(refused.failures));
    assert.deepEqual(await written(), { ledger: [], accounts: [] }, 'refused before any database write');

    // Named but not started for it: refused before anything is read.
    await assert.rejects(runLatePassBonus(db, { campaign, nowMs: after, execute: true, district: CURRENT_DISTRICT_ID }), /names tx-desoto but was not started for it/);
    assert.deepEqual(await written(), { ledger: [], accounts: [] });
    // Started for its district, as scripts/pay-late-pass-bonus.mjs starts it.
    const paid = await startBonusRun({ district: CURRENT_DISTRICT_ID, loadWithEachDistrict: () => withEachDistrict }, () => runLatePassBonus(db, { campaign, nowMs: after, execute: true, district: CURRENT_DISTRICT_ID }));
    assert.deepEqual(paid.outcomes, { paid: 2 });
    const now = await written();
    assert.equal(now.ledger.length, 2);
    assert.ok(now.ledger.every((entry) => entry.amount === 25 && entry[DISTRICT_FIELD] === CURRENT_DISTRICT_ID));
    assert.deepEqual(now.accounts.map((entry) => [entry.balance, entry[DISTRICT_FIELD]]), [[50, CURRENT_DISTRICT_ID]]);
  } finally {
    restore();
  }
});
