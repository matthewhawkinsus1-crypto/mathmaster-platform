// CREATE FROM MY LESSON, FIRST SLICE, PATCH A, AGAINST THE REAL DATABASE SOFTWARE
// (functions/lessonImportFunctions.js, lib/lessonImportStore.js, lib/aiSpend.js;
// tests/platform/lessonImportFunctions.test.mjs holds each decision on a fake database).
//
// What only the real database can show:
//   - reserve-then-settle under concurrency: many requests that each fit cannot together pass the budget;
//   - one district never reads, discards or purges another's import (the records are real, the queries are the
//     functions' own, and the composite index's query runs);
//   - the kill switch and the budget read as real documents (absent allows; a malformed one refuses);
//   - the records are stamped with their district through the real stamp.
// Cloud Storage is stood in for: nothing here reaches the network.
//
//   npm run test:lesson-import:emulator
//
// EMULATOR ONLY: a demo- project with FIRESTORE_EMULATOR_HOST set.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { isEmulatorOnlyProject } from '../../../scripts/lib/districtTestFixture.mjs';
import { monthDocId } from '../../../functions/shared/aiLessonImportPolicy.mjs';
import { standInDistrictProfilesForTest } from '../../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } from '../../../functions/shared/districtProfileData.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-lesson-import';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the Firestore emulator (npm run test:lesson-import:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore(initializeApp({ projectId: PROJECT }));
const store = functionsRequire('./lib/lessonImportStore.js');
const spend = functionsRequire('./lib/aiSpend.js');
const { districtStampFor } = functionsRequire('./lib/districtStamp.js');

const A = 'district-a';
const B = 'district-b';
const NOW = Date.parse('2026-12-19T12:00:00Z');
const START = { course: 'algebra1', kind: 'classwork', contentType: 'application/pdf', sizeBytes: 5000, fileName: 'Unit 3.pdf', note: '' };
const noStamp = (place, record) => record;
const deleted = [];
const files = {
  signUpload: async ({ path: objectPath }) => `https://storage.example/${objectPath}`,
  deleteObject: async (objectPath) => { deleted.push(objectPath); },
};
const clear = async () => {
  for (const name of ['aiLessonImports', 'aiUsageBudgets', 'aiUsageMonths', 'aiUsageLedger', 'platformSettings']) {
    // eslint-disable-next-line no-await-in-loop
    await db.recursiveDelete(db.collection(name));
  }
  deleted.length = 0;
};

test('reserve then settle: twenty requests at once against a budget that fits seven can never reserve more than seven, and what is held plus what is spent never passes the budget', async () => {
  await clear();
  await db.collection('aiUsageBudgets').doc(A).set({ monthlyBudgetMicros: 7000 });
  const attempts = await Promise.allSettled(Array.from({ length: 20 }, () => spend.reserveAiSpend({ db, stamp: noStamp, district: A, uid: 'uid-t', part: 'import', maxMicros: 1000, nowMs: NOW })));
  const granted = attempts.filter(({ status }) => status === 'fulfilled');
  const refused = attempts.filter(({ status }) => status === 'rejected');
  assert.equal(granted.length, 7, 'exactly the number that fit');
  assert.ok(refused.every(({ reason }) => reason.code === 'resource-exhausted'), 'the rest are refused as the budget being used up');
  const month = (await db.collection('aiUsageMonths').doc(monthDocId(A, NOW)).get()).data();
  assert.deepEqual({ reserved: month.reservedMicros, settled: month.settledMicros, district: month.district }, { reserved: 7000, settled: 0, district: A });
  // Settle them all at once, to what was really spent (less than reserved): the totals come out exactly, with a ledger line each.
  await Promise.all(granted.map(({ value }, index) => spend.settleAiSpend({ db, stamp: noStamp, reservation: value, actualMicros: 400 + index, outcome: 'ok', tier: 'large', tokensIn: 10, tokensOut: 5 })));
  const after = (await db.collection('aiUsageMonths').doc(monthDocId(A, NOW)).get()).data();
  assert.deepEqual({ reserved: after.reservedMicros, settled: after.settledMicros }, { reserved: 0, settled: [0, 1, 2, 3, 4, 5, 6].reduce((sum, index) => sum + 400 + index, 0) });
  const ledger = await db.collection('aiUsageLedger').get();
  assert.equal(ledger.size, 7);
  assert.ok(ledger.docs.every((doc) => doc.data().district === A && doc.data().teacherUid === 'uid-t' && !JSON.stringify(doc.data()).includes('@')));
  // A reservation settles once: the second settle cannot write a second ledger line.
  await assert.rejects(spend.settleAiSpend({ db, stamp: noStamp, reservation: granted[0].value, actualMicros: 1, outcome: 'ok' }));
  assert.equal((await db.collection('aiUsageLedger').get()).size, 7);
  // Another district's month is its own.
  await spend.reserveAiSpend({ db, stamp: noStamp, district: B, uid: 'uid-t', part: 'import', maxMicros: 1000, nowMs: NOW });
});

test('the kill switch and the budget, as real documents: absent allows and defaults; a document that is not what it must be refuses', async () => {
  await clear();
  await spend.assertAiAllowed(db);
  assert.ok(await spend.readMonthlyBudgetMicros(db, A) > 0);
  await db.collection('platformSettings').doc('aiKillSwitch').set({ allowed: false });
  await assert.rejects(spend.assertAiAllowed(db), (error) => error.code === 'failed-precondition');
  await db.collection('platformSettings').doc('aiKillSwitch').set({ allowed: 'no' });
  await assert.rejects(spend.assertAiAllowed(db), (error) => error.code === 'unavailable');
  await db.collection('platformSettings').doc('aiKillSwitch').set({ allowed: true });
  await spend.assertAiAllowed(db);
  await db.collection('aiUsageBudgets').doc(A).set({ monthlyBudgetMicros: '5' });
  await assert.rejects(spend.readMonthlyBudgetMicros(db, A), (error) => error.code === 'unavailable');
});

test('one district never reads, discards or purges another\'s import; the records carry their district; the purge runs its own district\'s query', async () => {
  await clear();
  // A and B are districts the platform knows (stood in, as the other two-district tests do), and each teacher's
  // writes go through the real stamp for their own district, as startLessonImport hands the store
  // requestDistrict(request.auth) and districtStampFor(request.auth) for the same caller. With stamping on (R1),
  // one stamp for both districts would refuse B's record as another district's, as it must.
  const restoreProfiles = standInDistrictProfilesForTest({
    [A]: { ...DISTRICT_PROFILE_DATA[CURRENT_DISTRICT_ID], name: 'Lesson Import District A', shortName: 'Import A' },
    [B]: { ...DISTRICT_PROFILE_DATA[CURRENT_DISTRICT_ID], name: 'Lesson Import District B', shortName: 'Import B' },
  });
  try {
    const stamp = await districtStampFor({ uid: 'uid-a', token: { role: 'teacher', district: A } });
    const stampB = await districtStampFor({ uid: 'uid-b', token: { role: 'teacher', district: B } });
    const a = await store.startImport({ db, stamp, files, district: A, uid: 'uid-a', input: START, nowMs: NOW });
    const b = await store.startImport({ db, stamp: stampB, files, district: B, uid: 'uid-b', input: START, nowMs: NOW });
    assert.match(a.uploadUrl, new RegExp(`lessonImports/${A}/${a.importId}/lesson.pdf`));
    assert.match(b.uploadUrl, new RegExp(`lessonImports/${B}/${b.importId}/lesson.pdf`));
    assert.equal((await db.collection('aiLessonImports').doc(a.importId).get()).data().district, A);
    // B's teacher (right uid, wrong district) and A's other teacher cannot discard A's import; nothing is deleted.
    for (const who of [{ district: B, uid: 'uid-a' }, { district: A, uid: 'uid-b' }, { district: B, uid: 'uid-b' }]) {
      // eslint-disable-next-line no-await-in-loop
      await assert.rejects(store.discardImport({ db, files, ...who, importId: a.importId }), (error) => error.code === 'not-found');
    }
    assert.deepEqual(deleted, []);
    assert.equal((await db.collection('aiLessonImports').doc(a.importId).get()).data().status, 'created');
    // Five open at most, per teacher and district.
    for (let n = 0; n < 4; n += 1) {
      // eslint-disable-next-line no-await-in-loop
      await store.startImport({ db, stamp, files, district: A, uid: 'uid-a', input: START, nowMs: NOW });
    }
    await assert.rejects(store.startImport({ db, stamp, files, district: A, uid: 'uid-a', input: START, nowMs: NOW }), (error) => error.code === 'failed-precondition');
    await store.startImport({ db, stamp, files, district: A, uid: 'uid-other', input: START, nowMs: NOW });
    // Purge for A, thirty-one days on: all of A's go (files first), none of B's.
    const later = NOW + 31 * 24 * 60 * 60 * 1000;
    const summary = await store.purgeExpiredImports({ db, files, district: A, nowMs: later });
    assert.deepEqual(summary, { purged: 6, failed: 0 });
    assert.equal(deleted.length, 6);
    assert.ok(deleted.every((objectPath) => objectPath.startsWith(`lessonImports/${A}/`)));
    const left = await db.collection('aiLessonImports').get();
    assert.deepEqual(left.docs.map((doc) => doc.id), [b.importId]);
    // Discarding twice, by the owner, is fine.
    assert.deepEqual(await store.discardImport({ db, files, district: B, uid: 'uid-b', importId: b.importId }), { discarded: true });
    assert.deepEqual(await store.discardImport({ db, files, district: B, uid: 'uid-b', importId: b.importId }), { discarded: true });
    assert.equal(deleted.filter((objectPath) => objectPath.includes(b.importId)).length, 1);
  } finally {
    restoreProfiles();
  }
});
