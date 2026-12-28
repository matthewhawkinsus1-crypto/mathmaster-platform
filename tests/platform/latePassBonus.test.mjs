// The unused-Late-Pass bonus (Late Pass plan, phase 6; decided, question 4):
// functions/shared/latePassBonus.mjs (what is paid, and the transaction),
// scripts/lib/latePassBonus.mjs (the script's arguments). The bonus is NOT
// announced to students (owner 2026-12-05): latePassBonusNotAnnounced.test.mjs.
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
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
import { parseBonusArgs, startBonusRun, studentsByPassCount } from '../../scripts/lib/latePassBonus.mjs';
import { memoryDb } from './helpers/latePassMemoryDb.mjs';
import { DISTRICT_FIELD, standInDistrictProfilesForTest } from '../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import { standInClaimNotRequired, standInOver } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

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
  assert.deepEqual(parseBonusArgs(['--project', 'p1']), { help: false, project: 'p1', district: null, campaign: CAMPAIGN, execute: false, yes: false, reportPath: null });
  assert.equal(parseBonusArgs(['--project', 'p1', '--execute']).execute, true);
  assert.throws(() => parseBonusArgs(['--project', 'p1', '--execute', '--yes'], {}), /emulator/);
  assert.equal(parseBonusArgs(['--project', 'p1', '--execute', '--yes'], { FIRESTORE_EMULATOR_HOST: 'localhost:8080' }).yes, true);
  assert.throws(() => parseBonusArgs(['--project', 'p1', '--campaign', 'Bad Name']), /campaign/);
});

// R5-PRE4. The stamp of a writer handed no caller is the current district until claimRequired is on, and a
// refusal after: so a run for no district would then pay nothing. The run is started for the district it names.
// A run for a district is started inside that district's pass, as scripts/pay-late-pass-bonus.mjs starts it.
const { withEachDistrict } = createRequire(import.meta.url)('../../functions/lib/districtRequest.js');
const startedFor = (district, work) => startBonusRun({ district, loadWithEachDistrict: () => withEachDistrict }, work);
const R2_ON = Object.freeze({ stampNewWrites: true, issueDistrictClaim: true, requestDistrictFromAccount: true });
// (R5: over the file's own stand-in above, and back to it after, so a later case still runs with claimRequired off by name.)
const standing = async (switches, work) => {
  const restore = standInOver(switches);
  try {
    return await work();
  } finally {
    restore();
  }
};

test('R5-PRE4, the script: --district names the run\'s district; with claimRequired on a run for no district is refused before anything is read', () => {
  assert.equal(parseBonusArgs(['--project', 'p1', '--district', CURRENT_DISTRICT_ID]).district, CURRENT_DISTRICT_ID);
  assert.throws(() => parseBonusArgs(['--project', 'p1', '--district', 'no-such-district']), /--district no-such-district is not a district the program has\. Nothing has been read\./);
  assert.throws(() => parseBonusArgs(['--project', 'p1', '--district']), /--district needs a value/);
  // claimRequired off (as it shipped before release R5): no district is asked for.
  assert.equal(parseBonusArgs(['--project', 'p1'], process.env, { claimRequired: false }).district, null);
  // On: it is needed, typed out.
  assert.throws(() => parseBonusArgs(['--project', 'p1'], process.env, { claimRequired: true }), /--district <id> is required now that every account carries its district \(claimRequired is on\).*Nothing has been read\./);
  assert.equal(parseBonusArgs(['--project', 'p1', '--district', CURRENT_DISTRICT_ID], process.env, { claimRequired: true }).district, CURRENT_DISTRICT_ID);
});

test('R5-PRE4, the run: with claimRequired on a run for no district pays nothing and writes nothing; started for its district it pays, each record carrying it', async () => {
  await standing({ ...R2_ON, claimRequired: true }, async () => {
    const world5 = () => world({ 'classes/c1': { teacherOfRecord: T1, status: 'active', [DISTRICT_FIELD]: CURRENT_DISTRICT_ID }, 'classes/c2': { teacherOfRecord: T2, status: 'active', [DISTRICT_FIELD]: CURRENT_DISTRICT_ID } });
    const none = memoryDb(world5());
    const refused = await runLatePassBonus(none, { campaign: CAMPAIGN, nowMs: AFTER, execute: true });
    assert.deepEqual(refused.outcomes, { failed: 8 });
    assert.ok(refused.failures.every((failure) => failure.message === 'This account is not assigned to a district.'), JSON.stringify(refused.failures[0]));
    assert.equal(none.log.writes.length, 0, 'refused before any write');
    assert.equal(Object.hasOwn(refused, 'district'), false);

    const named = memoryDb(world5());
    // Named but not started for it: refused before anything is read, in its own words.
    await assert.rejects(runLatePassBonus(named, { campaign: CAMPAIGN, nowMs: AFTER, execute: true, district: CURRENT_DISTRICT_ID }), /This run names tx-desoto but was not started for it\. Nothing was read or written\./);
    assert.equal(named.log.writes.length, 0);
    assert.equal(named.log.reads, 0, 'refused before anything is read');
    const paid = await startedFor(CURRENT_DISTRICT_ID, () => runLatePassBonus(named, { campaign: CAMPAIGN, nowMs: AFTER, execute: true, district: CURRENT_DISTRICT_ID }));
    assert.deepEqual(paid.outcomes, { paid: 8 });
    assert.equal(paid.district, CURRENT_DISTRICT_ID);
    assert.equal(ledger(named).length, 8);
    assert.ok(ledger(named).every(([, entry]) => entry[DISTRICT_FIELD] === CURRENT_DISTRICT_ID));
    assert.equal(account(named, 'ana', 'c1')[DISTRICT_FIELD], CURRENT_DISTRICT_ID);
    assert.equal(account(named, 'ana', 'c1').balance, 100);

    // A district the program does not have is refused before anything is read.
    const unknown = memoryDb(world5());
    await assert.rejects(runLatePassBonus(unknown, { campaign: CAMPAIGN, nowMs: AFTER, execute: true, district: 'no-such-district' }), (error) => !/was not started for it/.test(error.message) && /no-such-district/.test(error.message));
    assert.equal(unknown.log.writes.length, 0);
    assert.equal(unknown.log.reads, 0);

    // The script starts the run through startBonusRun, and a run that names no district loads no helper.
    assert.equal(await startBonusRun({ district: null, loadWithEachDistrict: () => { throw new Error('not loaded for a run that names none'); } }, async () => 'as before'), 'as before');
    const script = readFileSync(new URL('../../scripts/pay-late-pass-bonus.mjs', import.meta.url), 'utf8');
    assert.match(script, /const run = \(\) => runLatePassBonus\(app\.firestore\(\), \{ campaign: options\.campaign, district: options\.district, /);
    assert.match(script, /report = await startBonusRun\(\{ district: options\.district, loadWithEachDistrict: \(\) => functionsRequire\('\.\/lib\/districtRequest\.js'\)\.withEachDistrict \}, run\);/);
    assert.equal(script.match(/runLatePassBonus\(/g).length, 1, 'the run is started in one place');
  });
});

test('R5-PRE4, the run: a run for a district pays that district\'s students only; a class naming none is the current district\'s until claimRequired is on', async () => {
  const restoreProfiles = standInDistrictProfilesForTest({ 'district-b': { name: 'District B' } });
  try {
    // c1 is the current district's, c2 is B's.
    const twoDistricts = () => world({ 'classes/c1': { teacherOfRecord: T1, status: 'active', [DISTRICT_FIELD]: CURRENT_DISTRICT_ID }, 'classes/c2': { teacherOfRecord: T2, status: 'active', [DISTRICT_FIELD]: 'district-b' } });
    await standing({ ...R2_ON, claimRequired: true }, async () => {
      const db = memoryDb(twoDistricts());
      const run = await startedFor(CURRENT_DISTRICT_ID, () => runLatePassBonus(db, { campaign: CAMPAIGN, nowMs: AFTER, execute: true, district: CURRENT_DISTRICT_ID }));
      assert.deepEqual(run.outcomes, { paid: 6, [`skipped:${LATE_PASS_BONUS_SKIP.ANOTHER_DISTRICT}`]: 2 });
      assert.equal(account(db, 'di', 'c2'), undefined, 'B\'s student is not paid by the current district\'s run');
      assert.ok(ledger(db).every(([, entry]) => entry.classId === 'c1' && entry[DISTRICT_FIELD] === CURRENT_DISTRICT_ID));
      // A run that names B while running as the current district is refused: the stamp would not be B's.
      await assert.rejects(startedFor(CURRENT_DISTRICT_ID, () => runLatePassBonus(db, { campaign: CAMPAIGN, nowMs: AFTER, execute: true, district: 'district-b' })), /names district-b but was not started for it/);
      assert.equal(account(db, 'di', 'c2'), undefined);
      const forB = await startedFor('district-b', () => runLatePassBonus(db, { campaign: CAMPAIGN, nowMs: AFTER, execute: true, district: 'district-b' }));
      assert.deepEqual(forB.outcomes, { alreadyPaid: 6, paid: 2 });
      assert.equal(account(db, 'di', 'c2')[DISTRICT_FIELD], 'district-b');
      // A class naming no district: nobody's, once claimRequired is on.
      const unlabelled = memoryDb(world());
      const skipped = await startedFor(CURRENT_DISTRICT_ID, () => runLatePassBonus(unlabelled, { campaign: CAMPAIGN, nowMs: AFTER, execute: true, district: CURRENT_DISTRICT_ID }));
      assert.deepEqual(skipped.outcomes, { [`skipped:${LATE_PASS_BONUS_SKIP.ANOTHER_DISTRICT}`]: 8 });
      assert.equal(unlabelled.log.writes.length, 0);
    });
    // claimRequired off: a class naming no district is the current district's, as an account naming none is.
    await standing({ ...R2_ON }, async () => {
      const unlabelled = memoryDb(world());
      const run = await startedFor(CURRENT_DISTRICT_ID, () => runLatePassBonus(unlabelled, { campaign: CAMPAIGN, nowMs: AFTER, execute: true, district: CURRENT_DISTRICT_ID }));
      assert.deepEqual(run.outcomes, { paid: 8 });
      const forB = memoryDb(world());
      assert.deepEqual((await startedFor('district-b', () => runLatePassBonus(forB, { campaign: CAMPAIGN, nowMs: AFTER, execute: true, district: 'district-b' }))).outcomes, { [`skipped:${LATE_PASS_BONUS_SKIP.ANOTHER_DISTRICT}`]: 8 });
      assert.equal(forB.log.writes.length, 0);
    });
  } finally {
    restoreProfiles();
  }
});

test('R5-PRE4, nothing changes while claimRequired is off: a run for no district, and a run for the current district, write the same records as before', async () => {
  const writesOf = async (switches, options) => {
    const db = memoryDb(world());
    const run = switches ? await standing(switches, () => runLatePassBonus(db, { campaign: CAMPAIGN, nowMs: AFTER, execute: true, ...options })) : await runLatePassBonus(db, { campaign: CAMPAIGN, nowMs: AFTER, execute: true, ...options });
    assert.deepEqual(run.outcomes, { paid: 8 });
    return JSON.stringify([...db.store.entries()].filter(([where]) => where.startsWith('classPoint')).sort(([a], [b]) => a.localeCompare(b)));
  };
  // As shipped (every switch as the program has it), and with releases R1 and R2 on.
  for (const switches of [null, { ...R2_ON }]) {
    // eslint-disable-next-line no-await-in-loop
    assert.equal(await writesOf(switches, { district: CURRENT_DISTRICT_ID }), await writesOf(switches, {}));
  }
});
