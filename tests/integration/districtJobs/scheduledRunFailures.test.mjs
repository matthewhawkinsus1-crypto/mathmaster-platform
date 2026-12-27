// A FAILURE A SCHEDULED JOB CATCHES ITSELF IS COUNTED IN ITS RUN RECORD
// (functions/lib/scheduledRunRecord.js, with recordScheduledRuns stood in).
//
// Each case runs a deployed job by its real code against the emulator, with one
// item made to fail by a read (or a delete) that throws for that item alone.
// The job carries on, as it should; its record must say "partial", not "ok".
//
//   npm run test:district-jobs:emulator

import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD } from '../../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';
import { buildDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { districtRecordFromProfile } from '../../../functions/shared/districtRecord.mjs';
import { isEmulatorOnlyProject } from '../../../scripts/lib/districtTestFixture.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-jobs';
const HOST = process.env.FIRESTORE_EMULATOR_HOST;
assert.ok(HOST, 'This test runs only inside the Firestore emulator (npm run test:district-jobs:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const jobs = functionsRequire('./index.js');
const records = functionsRequire('./lib/scheduledRunRecord.js');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore();

/** Each job walks its own district's records (scopeJobWalks), so every seeded item carries the district. */
const OURS = Object.freeze({ [DISTRICT_FIELD]: CURRENT_DISTRICT_ID });
/** The id of the one item that fails. */
const BOOM = 'boom';
const past = () => new Date(Date.now() - 10 * 60 * 1000);
const undo = [];
let restoreSwitch = () => {};

const standIn = (holder, name, make) => {
  const real = holder[name];
  holder[name] = make(real);
  undo.push(() => { holder[name] = real; });
};
const refusing = (real) => function get(target, ...rest) {
  const path_ = (target ?? this)?.path;
  if (typeof path_ === 'string' && path_.endsWith(`/${BOOM}`)) return Promise.reject(new Error('made to fail'));
  return real.call(this, target, ...rest);
};
/** Every read of the item fails: alone, and inside a transaction. */
const breakTheItem = async () => {
  standIn(Object.getPrototypeOf(db.doc('any/one')), 'get', (real) => function get() {
    return this.path.endsWith(`/${BOOM}`) ? Promise.reject(new Error('made to fail')) : real.call(this);
  });
  const Transaction = await db.runTransaction(async (transaction) => transaction.constructor);
  standIn(Transaction.prototype, 'get', refusing);
};

const clear = async () => {
  const response = await fetch(`http://${HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  assert.equal(response.ok, true, 'the emulator cleared');
};

const recordOf = async (job) => {
  await jobs[job].run({ scheduleTime: new Date().toISOString() });
  const found = (await db.collection(records.SCHEDULED_RUNS_COLLECTION).where('job', '==', job).get()).docs.map((doc) => doc.data());
  assert.equal(found.length, 1, `one record for ${job}`);
  return found[0];
};

before(() => { restoreSwitch = records.standInScheduledRunSwitchesForTest({ recordScheduledRuns: true }); });
/** The districts are listed from their records (knownDistrictsFromRecords), so the district has its active record. */
const seedTheDistrict = async () => {
  const profile = buildDistrictProfile(CURRENT_DISTRICT_ID, { name: 'The district', shortName: 'District', state: 'TX' });
  const { record, settings } = districtRecordFromProfile(profile, { status: 'active' });
  await db.doc(`districts/${CURRENT_DISTRICT_ID}`).set(record);
  await db.doc(`districts/${CURRENT_DISTRICT_ID}/settings/policy`).set(settings);
};
beforeEach(async () => {
  while (undo.length) undo.pop()();
  await clear();
  await seedTheDistrict();
});
after(async () => {
  while (undo.length) undo.pop()();
  restoreSwitch();
  await clear();
});

test('closeOverdueLiveChallengeRounds: a room that fails is counted', async () => {
  const sweep = await import('../../../functions/shared/liveChallengeServerSweep.mjs');
  await db.collection(sweep.SWEEP_SETTINGS_COLLECTION).doc(sweep.SWEEP_SETTINGS_FLAG).set({ enabled: true });
  await db.collection('liveChallengePrivate').doc(BOOM).set({ serverSweepDueAt: past(), ...OURS });
  await breakTheItem();
  const record = await recordOf('closeOverdueLiveChallengeRounds');
  assert.deepEqual([record.outcome, record.counts.examined, record.counts.failed], ['partial', 1, 1]);
});

test('finishAccessMoves: a move that fails is counted, and still waiting', async () => {
  const accessMoves = functionsRequire('./lib/accessMoves.js');
  await db.collection(accessMoves.ACCESS_MOVES_COLLECTION).doc(BOOM).set({ nextAtMs: 1, ...OURS });
  await breakTheItem();
  const record = await recordOf('finishAccessMoves');
  assert.deepEqual([record.outcome, record.counts.failed, record.counts.waiting], ['partial', 1, 1]);
});

test('finalizeStudentResponseCheckpoints: a Recovery that fails to turn in is counted', async () => {
  const { RECOVERY_TURN_IN_OPEN } = await import('../../../functions/shared/sectionRecoveryTurnIn.mjs');
  await db.collection('studentResponseCheckpoints').doc(BOOM).set({ status: RECOVERY_TURN_IN_OPEN, candidateFinalizeAt: past(), ...OURS });
  await breakTheItem();
  const record = await recordOf('finalizeStudentResponseCheckpoints');
  assert.deepEqual([record.outcome, record.counts.failed], ['partial', 1]);
});

test('retryLiveChallengeAchievementJobs: an award job that fails is counted', async () => {
  const points = await import('../../../functions/shared/liveChallengeClassPoints.mjs');
  await db.collection(points.JOBS_COLLECTION).doc(BOOM).set({ status: 'pending', awards: [], ...OURS });
  await breakTheItem();
  const record = await recordOf('retryLiveChallengeAchievementJobs');
  assert.deepEqual([record.outcome, record.counts.failed], ['partial', 1]);
});

test('retryLiveChallengeAchievementJobs: a finalization effect only marked "failed" is counted', async () => {
  await db.collection('liveChallengeMatchResults').doc('room-1').set({
    effectsPending: true,
    finalizedAtMs: past().getTime(),
    effects: { report: 'done', classMemory: 'done', invites: 'done', warmupCredit: 'done', evidence: 'done', rewards: 'done' },
    ...OURS,
  });
  standIn(Object.getPrototypeOf(db), 'recursiveDelete', () => async () => { throw new Error('made to fail'); });
  const record = await recordOf('retryLiveChallengeAchievementJobs');
  assert.deepEqual([record.outcome, record.counts.failed], ['partial', 1]);
});
