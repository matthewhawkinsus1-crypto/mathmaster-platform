// The unused-Late-Pass bonus (Late Pass plan, phase 6; decided, question 4):
// functions/shared/latePassBonus.mjs (what is paid, and the transaction),
// scripts/lib/latePassBonus.mjs (the script's arguments), and the sentence My
// Rewards shows before the passes end (latePassCandidates.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LATE_PASS_BONUS_SKIP,
  latePassBonusDecision,
  latePassBonusId,
  payLatePassBonus,
  planLatePassBonus,
  runLatePassBonus,
} from '../../functions/shared/latePassBonus.mjs';
import { LATE_PASS_UNUSED_BONUS_POINTS } from '../../functions/shared/latePass.mjs';
import { accountId } from '../../functions/shared/classPoints.mjs';
import { parseBonusArgs, studentsByPassCount } from '../../scripts/lib/latePassBonus.mjs';
import { latePassBonusLine } from '../../src/platform/rewards/latePassCandidates.js';
import { memoryDb } from './helpers/latePassMemoryDb.mjs';

const HOUR = 3_600_000;
const CAMPAIGN = 'late-pass-2026-27-mp3';
const MP3_END = '2026-12-19T05:59:59.999Z'; // Fri Dec 18, 11:59 pm Chicago
const BEFORE = Date.parse(MP3_END) - HOUR;
const AFTER = Date.parse(MP3_END) + HOUR;
const T1 = 'one@school.org';
const T2 = 'two@school.org';

const pass = (studentId, slot, extra = {}) => ({
  [`rewardGrants/lpg_${studentId}_${slot}`]: {
    rewardCode: 'latePass', category: 'pass', studentId, classId: extra.classId || 'c1', status: 'available',
    source: { type: 'program', id: CAMPAIGN }, expiresAt: MP3_END, awardedAt: '2026-12-05T15:00:00.000Z', history: [], ...extra,
  },
});
const student = (id, classId, teacher, extra = {}) => ({ [`grades/${id}`]: { classId, assignedTeacherEmail: teacher, ...extra } });
// Class c1: Ana (4 unused), Ben (2 unused, 1 used, 1 taken back), Cy (a restored pass only, after an Undo).
// Class c2: Di (1 unused, 1 already expired in storage, 1 of another campaign, 1 a teacher gave).
const world = (extra = {}) => ({
  'classes/c1': { teacherOfRecord: T1, status: 'active' },
  'classes/c2': { teacherOfRecord: T2, status: 'active' },
  ...student('ana', 'c1', T1), ...student('ben', 'c1', T1), ...student('cy', 'c1', T1), ...student('di', 'c2', T2),
  ...pass('ana', 1), ...pass('ana', 2), ...pass('ana', 3), ...pass('ana', 4),
  ...pass('ben', 1), ...pass('ben', 2), ...pass('ben', 3, { status: 'redeemed' }), ...pass('ben', 4, { status: 'revoked' }),
  'rewardGrants/rlp_cy': { rewardCode: 'latePass', studentId: 'cy', classId: 'c1', status: 'available', source: { type: 'restored', id: 'lpu_x', expiryFixed: true }, expiresAt: MP3_END },
  ...pass('di', 1, { classId: 'c2' }), ...pass('di', 2, { classId: 'c2', status: 'expired' }),
  ...pass('di', 3, { classId: 'c2', source: { type: 'program', id: 'another-campaign' } }),
  'rewardGrants/tgr_di': { rewardCode: 'latePass', studentId: 'di', classId: 'c2', status: 'available', source: { type: 'teacher' }, expiresAt: MP3_END },
  // Not a Late Pass at all.
  'rewardGrants/pp_ana': { rewardCode: 'practicePass', studentId: 'ana', classId: 'c1', status: 'available', source: { type: 'program', id: CAMPAIGN }, expiresAt: MP3_END },
  ...extra,
});
const ledger = (db) => [...db.store.entries()].filter(([path]) => path.startsWith('classPointTransactions/'));
const account = (db, studentId, classId) => db.store.get(`classPointAccounts/${accountId(studentId, classId)}`);

test('which passes pay: only the owner\'s grant, this campaign, never used, never taken back, and only once it has ended', () => {
  const decide = (grant, nowMs = AFTER) => latePassBonusDecision({ rewardCode: 'latePass', status: 'available', source: { type: 'program', id: CAMPAIGN }, expiresAt: MP3_END, ...grant }, { campaign: CAMPAIGN, nowMs });
  assert.deepEqual(decide({}), { pay: true, reason: null });
  assert.equal(decide({ status: 'expired' }).pay, true);
  assert.equal(decide({ status: 'redeemed' }).reason, LATE_PASS_BONUS_SKIP.USED);
  assert.equal(decide({ status: 'revoked' }).reason, LATE_PASS_BONUS_SKIP.TAKEN_BACK);
  assert.equal(decide({ source: { type: 'restored', id: 'lpu_1' } }).reason, LATE_PASS_BONUS_SKIP.NOT_THE_GRANT);
  assert.equal(decide({ source: { type: 'teacher' } }).reason, LATE_PASS_BONUS_SKIP.NOT_THE_GRANT);
  assert.equal(decide({ source: { type: 'program', id: 'other' } }).reason, LATE_PASS_BONUS_SKIP.OTHER_CAMPAIGN);
  assert.equal(decide({ rewardCode: 'practicePass' }).reason, LATE_PASS_BONUS_SKIP.NOT_A_LATE_PASS);
  assert.equal(decide({ expiresAt: null }).reason, LATE_PASS_BONUS_SKIP.NO_END);
  // Before the expiry moment, and AT it minus 1 ms: nothing.
  assert.equal(decide({}, BEFORE).reason, LATE_PASS_BONUS_SKIP.NOT_ENDED);
  assert.equal(decide({}, Date.parse(MP3_END) - 1).reason, LATE_PASS_BONUS_SKIP.NOT_ENDED);
  assert.equal(decide({}, Date.parse(MP3_END)).pay, true);
  // The id is fixed by (campaign, student, pass).
  assert.equal(latePassBonusId({ campaign: CAMPAIGN, studentId: 'ana', grantId: 'g1' }), latePassBonusId({ campaign: CAMPAIGN, studentId: 'ana', grantId: 'g1' }));
  assert.notEqual(latePassBonusId({ campaign: CAMPAIGN, studentId: 'ana', grantId: 'g1' }), latePassBonusId({ campaign: CAMPAIGN, studentId: 'ana', grantId: 'g2' }));
  assert.match(latePassBonusId({ campaign: CAMPAIGN, studentId: 'ana', grantId: 'g1' }), /^lpb_[0-9a-f]{40}$/);
});

test('the dry run writes nothing and counts exactly, per class and per student', async () => {
  const db = memoryDb(world());
  const before = JSON.stringify([...db.store]);
  const report = await runLatePassBonus(db, { campaign: CAMPAIGN, nowMs: AFTER });
  assert.equal(JSON.stringify([...db.store]), before);
  assert.equal(db.log.writes.length, 0);
  assert.equal(report.mode, 'dry-run');
  assert.deepEqual(report.totals, { grantsRead: 13, passesToPay: 8, students: 3, classes: 2, points: 200 });
  assert.deepEqual(report.byClass, { c1: { students: 2, passes: 6, points: 150 }, c2: { students: 1, passes: 2, points: 50 } });
  assert.deepEqual(report.byStudent, {
    ana: { classId: 'c1', passes: 4, points: 100 },
    ben: { classId: 'c1', passes: 2, points: 50 },
    di: { classId: 'c2', passes: 2, points: 50 },
  });
  assert.deepEqual(report.skipped, {
    [LATE_PASS_BONUS_SKIP.USED]: 1,
    [LATE_PASS_BONUS_SKIP.TAKEN_BACK]: 1,
    [LATE_PASS_BONUS_SKIP.NOT_THE_GRANT]: 2,
    [LATE_PASS_BONUS_SKIP.OTHER_CAMPAIGN]: 1,
  });
  assert.equal(report.payments, undefined, 'the report lists counts, not the writes');
  assert.deepEqual(studentsByPassCount(report.byStudent), { 4: 1, 2: 2 });
});

test('execute pays 25 a pass, once: a second run pays nothing, and every balance is exact', async () => {
  const db = memoryDb(world({ [`classPointAccounts/${accountId('ben', 'c1')}`]: { studentId: 'ben', classId: 'c1', balance: 30, lifetimeEarned: 30, lifetimeSpent: 0 } }));
  const first = await runLatePassBonus(db, { campaign: CAMPAIGN, nowMs: AFTER, execute: true });
  assert.deepEqual(first.outcomes, { paid: 8 });
  assert.equal(ledger(db).length, 8);
  assert.ok(ledger(db).every(([, entry]) => entry.amount === LATE_PASS_UNUSED_BONUS_POINTS && entry.reasonLabel === 'Unused Late Pass' && entry.sourceType === 'growthReward'));
  assert.equal(LATE_PASS_UNUSED_BONUS_POINTS, 25);
  assert.equal(account(db, 'ana', 'c1').balance, 100);
  assert.equal(account(db, 'ben', 'c1').balance, 30 + 50);
  assert.equal(account(db, 'ben', 'c1').lifetimeEarned, 30 + 50);
  assert.equal(account(db, 'di', 'c2').balance, 50);
  assert.equal(account(db, 'cy', 'c1'), undefined, 'a pass given back after an Undo pays nothing');
  // Each credit names the pass it is for, and no used pass is among them.
  const paidFor = ledger(db).map(([, entry]) => entry.growthSourceId).sort();
  assert.deepEqual(paidFor, ['lpg_ana_1', 'lpg_ana_2', 'lpg_ana_3', 'lpg_ana_4', 'lpg_ben_1', 'lpg_ben_2', 'lpg_di_1', 'lpg_di_2']);
  const second = await runLatePassBonus(db, { campaign: CAMPAIGN, nowMs: AFTER + HOUR, execute: true });
  assert.deepEqual(second.outcomes, { alreadyPaid: 8 });
  assert.equal(ledger(db).length, 8);
  assert.equal(account(db, 'ana', 'c1').balance, 100);
});

test('before the passes end, even --execute pays nothing', async () => {
  const db = memoryDb(world());
  const report = await runLatePassBonus(db, { campaign: CAMPAIGN, nowMs: BEFORE, execute: true });
  assert.equal(report.totals.passesToPay, 0);
  // Ana 4, Ben 2 and Di 2 (one stored as expired already): none has ended.
  assert.equal(report.skipped[LATE_PASS_BONUS_SKIP.NOT_ENDED], 8);
  assert.equal(db.log.writes.length, 0);
});

test('a pass used, or a student moved or disabled, after the dry run is not paid; a run not confirmed writes nothing', async () => {
  const db = memoryDb(world());
  const plan = planLatePassBonus({
    grants: [{ grantId: 'lpg_ana_1', ...db.store.get('rewardGrants/lpg_ana_1') }],
    students: new Map([['ana', db.store.get('grades/ana')]]),
    classes: new Map([['c1', db.store.get('classes/c1')]]),
    campaign: CAMPAIGN,
    nowMs: AFTER,
  });
  const [payment] = plan.payments;
  db.store.set('rewardGrants/lpg_ana_1', { ...db.store.get('rewardGrants/lpg_ana_1'), status: 'redeemed' });
  assert.deepEqual(await payLatePassBonus(db, payment, { campaign: CAMPAIGN, nowMs: AFTER }), { outcome: 'skipped', reason: LATE_PASS_BONUS_SKIP.USED });
  db.store.set('rewardGrants/lpg_ana_1', { ...db.store.get('rewardGrants/lpg_ana_1'), status: 'available' });
  db.store.set('grades/ana', { ...db.store.get('grades/ana'), classId: 'c2', assignedTeacherEmail: T2 });
  assert.equal((await payLatePassBonus(db, payment, { campaign: CAMPAIGN, nowMs: AFTER })).reason, 'student-changed-class');
  db.store.set('grades/ana', { classId: 'c1', assignedTeacherEmail: T1, status: 'disabled' });
  assert.match((await payLatePassBonus(db, payment, { campaign: CAMPAIGN, nowMs: AFTER })).reason, /student_disabled/);
  // A forged payment for another student's pass is refused.
  assert.equal((await payLatePassBonus(db, { ...payment, studentId: 'ben' }, { campaign: CAMPAIGN, nowMs: AFTER })).reason, 'pass-of-another-student');
  assert.equal(ledger(db).length, 0);
  // Not confirmed: nothing.
  const fresh = memoryDb(world());
  const aborted = await runLatePassBonus(fresh, { campaign: CAMPAIGN, nowMs: AFTER, execute: true, confirm: async () => false });
  assert.equal(aborted.aborted, true);
  assert.equal(fresh.log.writes.length, 0);
});

test('an archived class or a student with no record is counted, not paid', async () => {
  const db = memoryDb(world({ 'classes/c2': { teacherOfRecord: T2, status: 'archived', archived: true } }));
  const report = await runLatePassBonus(db, { campaign: CAMPAIGN, nowMs: AFTER });
  assert.equal(report.totals.passesToPay, 6);
  assert.equal(report.skipped[`${LATE_PASS_BONUS_SKIP.NOT_ON_ROSTER}:class_archived`], 2);
});

test('the script: a dry run unless --execute, a project always named, --yes only against the emulator', () => {
  assert.throws(() => parseBonusArgs([]), /--project/);
  assert.deepEqual(parseBonusArgs(['--project', 'p1']), { help: false, project: 'p1', campaign: CAMPAIGN, execute: false, yes: false, reportPath: null });
  assert.equal(parseBonusArgs(['--project', 'p1', '--execute']).execute, true);
  assert.throws(() => parseBonusArgs(['--project', 'p1', '--execute', '--yes'], {}), /emulator/);
  assert.equal(parseBonusArgs(['--project', 'p1', '--execute', '--yes'], { FIRESTORE_EMULATOR_HOST: 'localhost:8080' }).yes, true);
  assert.throws(() => parseBonusArgs(['--project', 'p1', '--campaign', 'Bad Name']), /campaign/);
});

test('My Rewards says it before the passes end, in plain words: "Unused Late Passes turn into 25 Class Points each on Dec 18."', () => {
  const grants = [{ source: { type: 'program', id: CAMPAIGN }, expiresAt: MP3_END }];
  assert.equal(latePassBonusLine(grants, BEFORE), 'Unused Late Passes turn into 25 Class Points each on Dec 18.');
  assert.equal(latePassBonusLine(grants, Date.parse('2026-12-07T15:00:00Z')), 'Unused Late Passes turn into 25 Class Points each on Dec 18.');
  // After they end, or with only passes the bonus does not pay: nothing.
  assert.equal(latePassBonusLine(grants, AFTER), null);
  assert.equal(latePassBonusLine([{ source: { type: 'restored' }, expiresAt: MP3_END }], BEFORE), null);
  assert.equal(latePassBonusLine([], BEFORE), null);
});
