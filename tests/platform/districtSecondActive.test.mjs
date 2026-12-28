// NO SECOND ACTIVE DISTRICT WHILE THE RULES' FLAG IS OFF (audit four's F1; the lead's ruling: close it where it
// starts). With platformFlags/districtTenancy absent or not `enforced: true`, the browser rules let a teacher of one
// district create a roster row naming another district's class and that class's teacher, and R2's sign-ins then put
// the student in that district. So every tool that can make a district's record active refuses to make a SECOND one
// active while the flag is off (scripts/lib/districtSecondActive.mjs):
//
//   - the record writer (scripts/lib/districtRecordWriter.mjs writeDistrictRecord), when it would create one;
//   - the end mark's undo (scripts/lib/districtEndMark.mjs applyPlan), when it would put a status back to active.
//
// Not refused: the one active district's own record (created, or found "unchanged"); a record written with a
// status other than active; a second active district once the flag reads enforced. Refused: nothing written.
// On fake databases; the emulator suite (tests/integration/districtRecords) runs the real script.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { buildDistrictProfile, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { districtRecordFromProfile } from '../../functions/shared/districtRecord.mjs';
import { districtRecordWrites, writeDistrictRecord } from '../../scripts/lib/districtRecordWriter.mjs';
import { END_MARK_RECEIPT_KIND, applyPlan, planEnd } from '../../scripts/lib/districtEndMark.mjs';
import { RULES_FLAG_PATH, otherActiveDistricts, rulesFlagEnforced, secondActiveDistrictProblem } from '../../scripts/lib/districtSecondActive.mjs';
import { RULES_FLAG_PATH as READINESS_RULES_FLAG_PATH } from '../../scripts/lib/districtReadiness.mjs';
import { FakeDistrictDatabase } from './helpers/fakeDistrictDatabase.mjs';

const CURRENT = resolveDistrictProfile();
const NORTH = buildDistrictProfile('north-district', { name: 'North', shortName: 'North', state: 'TX' });
const PROJECT = 'demo-second-active';
const REFUSED = /^A second active district is refused while the rules do not keep districts apart: /;

/** A database holding `records` ({ profile, status }) and, unless undefined, the rules' flag document `flag`. */
const database = ({ records = [], flag } = {}) => {
  const seed = {};
  for (const { profile, status = 'active' } of records) {
    districtRecordWrites(profile, { status }).forEach((write) => { seed[write.path] = write.data; });
  }
  if (flag !== undefined) seed[RULES_FLAG_PATH] = flag;
  const db = new FakeDistrictDatabase(seed);
  // The writer creates in a batch; the fake's batch sets (whether a create fails over an existing record is the
  // writer's own test's, districtRecord.test.mjs).
  db.batch = () => {
    const pending = [];
    return { create: (ref, data) => pending.push([ref.path, data]), commit: async () => { pending.forEach(([documentPath, data]) => db.put(documentPath, data)); db.calls.push({ op: 'commit' }); } };
  };
  db.runTransaction = async (work) => work({ getAll: (...refs) => db.getAll(...refs), update: (ref, data) => ref.update(data) });
  return db;
};
const write = (db, profile, options = {}) => writeDistrictRecord({ db, profile, options, execute: true, project: PROJECT, currentDistrict: CURRENT.id, completeness: null });

test('the flag is the readiness report\'s own path, and reads enforced only when exactly true', () => {
  assert.equal(RULES_FLAG_PATH, 'platformFlags/districtTenancy');
  assert.equal(READINESS_RULES_FLAG_PATH, RULES_FLAG_PATH, 'one path for the report, the flag tool and this check');
  const snapshot = (data) => ({ exists: data !== undefined, data: () => data });
  assert.equal(rulesFlagEnforced(snapshot({ enforced: true })), true);
  for (const data of [undefined, {}, { enforced: false }, { enforced: 'true' }, { enforced: 1 }, null]) {
    assert.equal(rulesFlagEnforced(snapshot(data)), false, JSON.stringify(data));
  }
});

test('the check: refused only for an ACTIVE record while ANOTHER district\'s is active and the flag is not enforced', async () => {
  const two = database({ records: [{ profile: CURRENT }, { profile: NORTH, status: 'setup' }] });
  assert.deepEqual(await otherActiveDistricts(two, NORTH.id), [CURRENT.id]);
  assert.deepEqual(await otherActiveDistricts(two, CURRENT.id), [], 'a record being set up is not active');
  for (const flag of [undefined, { enforced: false }, { enforced: 'true' }, {}]) {
    const db = database({ records: [{ profile: CURRENT }], flag });
    const problem = await secondActiveDistrictProblem({ db, district: NORTH.id, status: 'active' });
    assert.match(problem ?? '', REFUSED, JSON.stringify(flag));
    assert.ok(problem.includes(`${CURRENT.id} already has an active record`), problem);
    assert.ok(problem.includes(flag === undefined ? `${RULES_FLAG_PATH} does not exist` : `${RULES_FLAG_PATH}.enforced is ${JSON.stringify(flag.enforced ?? null)}`), problem);
    assert.ok(problem.endsWith('The record of "north-district" is made active only once the rules\' flag reads enforced (scripts/set-district-rules-flag.mjs, step 6 of the January switch order). Nothing was written.'), problem);
    for (const status of ['setup', 'suspended', 'ended']) {
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await secondActiveDistrictProblem({ db, district: NORTH.id, status }), null, `${status}: not active, not refused`);
    }
    // eslint-disable-next-line no-await-in-loop
    assert.equal(await secondActiveDistrictProblem({ db, district: CURRENT.id, status: 'active' }), null, 'the one active district\'s own record');
  }
  // Other records that are not active do not count; the flag enforced allows a second.
  const notActive = database({ records: [{ profile: CURRENT, status: 'suspended' }] });
  assert.equal(await secondActiveDistrictProblem({ db: notActive, district: NORTH.id, status: 'active' }), null);
  const enforced = database({ records: [{ profile: CURRENT }], flag: { enforced: true } });
  assert.equal(await secondActiveDistrictProblem({ db: enforced, district: NORTH.id, status: 'active' }), null);
  // Two others active: both named.
  const third = buildDistrictProfile('south-district', { name: 'South', shortName: 'South', state: 'TX' });
  const crowded = database({ records: [{ profile: CURRENT }, { profile: NORTH }] });
  assert.ok((await secondActiveDistrictProblem({ db: crowded, district: third.id, status: 'active' })).includes(`${[NORTH.id, CURRENT.id].sort().join(', ')} already have active records`));
});

test('the writer: the first district\'s record is created, and found "unchanged" again, with the flag off', async () => {
  const empty = database();
  assert.equal((await write(empty, CURRENT)).outcome, 'written', 'the first district\'s record, created');
  assert.equal((await write(empty, CURRENT)).outcome, 'unchanged', 'and again: unchanged');
  // Its own record, once a second district (not active) has one, with gap 8 answered: "unchanged", not refused by F1.
  const withSetup = database({ records: [{ profile: CURRENT }, { profile: NORTH, status: 'setup' }] });
  assert.equal((await writeF1(withSetup, CURRENT)).outcome, 'unchanged');
  // Even with two active already there (made before this check, or with the flag on and then off): its own record
  // found unchanged is not a write, and is not refused.
  const twoActive = database({ records: [{ profile: CURRENT }, { profile: NORTH }] });
  assert.equal((await writeF1(twoActive, CURRENT)).outcome, 'unchanged');
});

test('the writer: a SECOND active district\'s record is refused while the flag is off (absent, false, not exactly true), and nothing is written', async () => {
  for (const flag of [undefined, { enforced: false }, { enforced: 'true' }]) {
    const db = database({ records: [{ profile: CURRENT }], flag });
    const before = db.dump();
    // Without a completeness report gap 8 refuses first, as before; F1 is asked of a write gap 8 lets through.
    // eslint-disable-next-line no-await-in-loop
    const gap8 = await write(db, NORTH).catch((error) => error);
    assert.match(gap8.message, /Another district already has a record/);
    // eslint-disable-next-line no-await-in-loop
    const f1 = await writeF1(db, NORTH).catch((error) => error);
    assert.equal(f1.name, 'DistrictRecordRefused', JSON.stringify(flag));
    assert.match(f1.message, REFUSED);
    assert.deepEqual(db.dump(), before, 'nothing is written');
    assert.equal(db.calls.filter((call) => call.op === 'commit').length, 0, 'no commit');
  }
});

test('the writer: a second district\'s record NOT active is written with the flag off; an active one once the flag reads enforced', async () => {
  const db = database({ records: [{ profile: CURRENT }] });
  assert.equal((await writeF1(db, NORTH, { status: 'setup' })).outcome, 'written', 'set up: not active, not refused');
  assert.equal((await writeF1(db, NORTH, { status: 'setup' })).outcome, 'unchanged');
  const enforced = database({ records: [{ profile: CURRENT }], flag: { enforced: true } });
  assert.equal((await writeF1(enforced, NORTH)).outcome, 'written', 'the flag enforced: a second active district');
});

/** writeDistrictRecord with gap 8 satisfied: a completeness check that finds nothing wrong (its own tests are districtCompleteness.test.mjs). */
async function writeF1(db, profile, options = {}) {
  const { countAllCollections } = await import('../../scripts/lib/districtCompleteness.mjs');
  const now = new Date();
  const completeness = await countAllCollections({ db, district: CURRENT.id, project: PROJECT, now: () => now });
  return writeDistrictRecord({ db, profile, options, execute: true, project: PROJECT, completeness, currentDistrict: CURRENT.id, now: () => now });
}

test('the end mark\'s undo: putting a district back to active is refused while another is active and the flag is off; allowed with the flag enforced or no other active; the mark itself never refused', async () => {
  const run = async (db, args) => {
    const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'second-active-'));
    fs.rmSync(outDir, { recursive: true });
    return applyPlan({ db, project: PROJECT, district: NORTH.id, operator: 'Unit Operator', outDir, confirmWrites: true, today: '2026-12-11', ...args });
  };
  const ended = (flag, current = 'active') => {
    const db = database({ records: [{ profile: CURRENT, status: current }, { profile: NORTH }], flag });
    return db;
  };
  // The mark, dated the day it is made (a real district is given no earlier day): NORTH ended (never makes a district active), then its undo.
  const markThenUndo = async (db) => {
    const { record, settings } = districtRecordFromProfile(NORTH);
    const plan = planEnd({ project: PROJECT, district: NORTH.id, found: { record: { ...record, ...(await db.doc(`districts/${NORTH.id}`).get()).data() }, settings }, endedAt: '2026-12-11', today: '2026-12-11' });
    await run(db, { action: 'end', endedAt: '2026-12-11', fingerprint: plan.fingerprint });
    assert.equal((await db.doc(`districts/${NORTH.id}`).get()).data().status, 'ended', 'the mark is never refused');
    const receipt = { kind: END_MARK_RECEIPT_KIND, action: 'end', status: 'written', project: PROJECT, district: NORTH.id, before: plan.before, after: plan.after };
    const { planUndo } = await import('../../scripts/lib/districtEndMark.mjs');
    const undo = planUndo({ project: PROJECT, district: NORTH.id, found: { record: (await db.doc(`districts/${NORTH.id}`).get()).data(), settings }, receipt });
    return run(db, { action: 'undo', receipt, fingerprint: undo.fingerprint }).then(() => null, (error) => error);
  };
  for (const flag of [undefined, { enforced: false }]) {
    const db = ended(flag);
    // eslint-disable-next-line no-await-in-loop
    const refused = await markThenUndo(db);
    assert.equal(refused?.name, 'DistrictEndMarkRefused', JSON.stringify(flag));
    assert.equal(refused.reasons.length, 1);
    assert.match(refused.reasons[0], REFUSED);
    // eslint-disable-next-line no-await-in-loop
    assert.equal((await db.doc(`districts/${NORTH.id}`).get()).data().status, 'ended', 'nothing is written: still ended');
  }
  for (const [why, db] of [['the flag enforced', ended({ enforced: true })], ['no other district active', ended(undefined, 'suspended')]]) {
    // eslint-disable-next-line no-await-in-loop
    assert.equal(await markThenUndo(db), null, why);
    // eslint-disable-next-line no-await-in-loop
    assert.equal((await db.doc(`districts/${NORTH.id}`).get()).data().status, 'active', `${why}: undone`);
  }
});
