// THE OUTSIDE-IDS LOOKUP, IN THE EMULATOR (functions/lib/outsideIdStore.js;
// docs/plans/2026-12-10-outside-ids-lookup-design.md), against a real
// Firestore through the real Admin SDK, with the store's switch stood in on
// (it is OFF as shipped, and nothing calls the store):
//
//   1. switch off: read, list and link answer nothing or refuse, and nothing
//      is written;
//   2. two districts may hold the SAME outside id without colliding: two
//      entries, two keys, each pointing at its own district's student (linked
//      with stamping and the settings dual write stood in off, as before R1:
//      as shipped, a caller with no claim is the current district and may not
//      link for another district, 7b);
//   3. one district's read and list never return the other's;
//   4. a second link of the same key is REFUSED (design O2, O5), whatever it
//      points at, and changes nothing: one entry, one audit line; two links
//      of one new id at the same moment make exactly one;
//   5. a key that already holds other parts (a fingerprint collision) is
//      refused, logged as an error by key, and read as missing;
//   6. a link only to a record of ours that exists and carries the same
//      district: none, one with NO district yet (before the backfill), and
//      another district's are each refused, and nothing is written;
//   7. with stamping on, the stamp refuses an entry that is not the caller's
//      district;
//   7b. as shipped (R1), a link with no caller is the current district's: its
//      own entry is made and carries it, another district's is refused;
//   8. the export and the purge see the entries: a district's export takes
//      its own entries and not the other's, and the purge's plan and guard
//      allow them;
//   9. no outside id in any message or log line.
//
//   npm run test:outside-ids:emulator

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { outsideIdKey } from '../../../functions/shared/outsideIds.mjs';
import { exportDistrictData } from '../../../scripts/lib/districtExport.mjs';
import { purgeDistrictData, purgePathProblem } from '../../../scripts/lib/districtPurge.mjs';
import { isEmulatorOnlyProject, seedEmulator } from '../../../scripts/lib/districtTestFixture.mjs';
import { recordingQueryReads } from '../support/queryReads.mjs';
import { standInClaimNotRequired, standInOver } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured). Every switch a case here
// stands in is stood in over that (standInOver), so "as shipped" in this file is as release R2 shipped.
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-outside-ids';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the emulators (npm run test:outside-ids:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const app = initializeApp({ projectId: PROJECT }, 'outside-ids-emulator-test');
const db = getFirestore(app);
const store = functionsRequire('./lib/outsideIdStore.js');

const A = resolveDistrictProfile().id;
const B = 'made-up-isd';
// The same outside id, issued by each district's own system. It must never appear in a message or a log line.
const SHARED_ID = 'OUTSIDE-7766554433';
const partsIn = (district, id = SHARED_ID) => ({ district, system: 'sis', kind: 'user', id });
const STUDENT_A = 'outside-student-a';
const STUDENT_B = 'outside-student-b';
const NO_DISTRICT = 'outside-student-unstamped';

const all = async (collection) => (await db.collection(collection).get()).docs.map((doc) => ({ id: doc.id, ...doc.data() })).sort((x, y) => (x.id < y.id ? -1 : 1));
const everything = async () => {
  const found = {};
  for (const collection of await db.listCollections()) {
    for (const doc of (await collection.get()).docs) found[doc.ref.path] = doc.data(); // eslint-disable-line no-await-in-loop
  }
  return found;
};
const refusal = async (promise) => {
  try { await promise; return null; } catch (error) { return { code: error?.code ?? null, message: String(error?.message ?? error) }; }
};
// Every line written to stdout or stderr (the functions logger writes there directly), so none may hold an outside id.
const logged = [];
for (const stream of ['stdout', 'stderr']) {
  const original = process[stream].write.bind(process[stream]);
  process[stream].write = (chunk, ...rest) => {
    logged.push({ method: stream, text: String(chunk) });
    return original(chunk, ...rest);
  };
}
const messages = [];
const refused = async (promise) => {
  const answer = await refusal(promise);
  if (answer) messages.push(answer.message);
  return answer;
};
const withLookup = async (run) => {
  const restore = store.standInOutsideIdSwitchesForTest({ lookup: true });
  try { return await run(); } finally { restore(); }
};
// Stamping and the settings dual write off, as before R1: a write with no caller may then make a second district's entry.
const withSwitchesOff = async (run) => {
  const restore = standInOver({ stampNewWrites: false, dualWriteDistrictSettings: false });
  try { return await run(); } finally { restore(); }
};
const link = (district, record, extra = {}) => store.linkOutsideId(db, {
  parts: partsIn(district), record, linkedBy: 'roster-apply', reason: 'made-up roster', ...extra,
});

test.before(async () => {
  await seedEmulator(db, {
    [`grades/${STUDENT_A}`]: { firstName: 'Made', lastName: 'Up', district: A },
    [`grades/${STUDENT_B}`]: { firstName: 'Also', lastName: 'Made', district: B },
    [`grades/${NO_DISTRICT}`]: { firstName: 'Not', lastName: 'Stamped' },
    'classes/outside-class-a': { name: 'A class', district: A },
    'teacherDirectory/outside.teacher@example.test': { email: 'outside.teacher@example.test', active: true, district: A },
  }, { project: PROJECT });
});
after(() => {
  assert.deepEqual(logged.filter((line) => line.text.includes(SHARED_ID)).map((line) => line.method), [], 'no outside id in any log line');
});

test('1. switch off: nothing is read or linked, and nothing is written', async () => {
  const before = await everything();
  assert.equal(await store.readOutsideId(db, partsIn(A)), null);
  assert.deepEqual(await store.listOutsideIds(db, { district: A }), []);
  assert.deepEqual(await refused(link(A, { kind: 'student', id: STUDENT_A })), { code: 'failed-precondition', message: 'The outside-ids lookup is off.' });
  assert.deepEqual(await everything(), before);
});

test('2 and 3. two districts hold the same outside id without colliding, and each sees only its own (switches off)', async () => {
  await withSwitchesOff(() => withLookup(async () => {
    const a = await link(A, { kind: 'student', id: STUDENT_A });
    const b = await link(B, { kind: 'student', id: STUDENT_B });
    assert.notEqual(a.key, b.key);
    assert.equal(a.key, await outsideIdKey(partsIn(A)));
    assert.equal(b.key, await outsideIdKey(partsIn(B)));
    const entries = await all('outsideIds');
    assert.deepEqual(entries.map((entry) => [entry.id, entry.district, entry.record.id]).sort(), [[a.key, A, STUDENT_A], [b.key, B, STUDENT_B]].sort());
    const fromA = await store.readOutsideId(db, partsIn(A));
    const fromB = await store.readOutsideId(db, partsIn(B));
    assert.deepEqual([fromA.key, fromA.district, fromA.record], [a.key, A, { kind: 'student', id: STUDENT_A }]);
    assert.deepEqual([fromB.key, fromB.district, fromB.record], [b.key, B, { kind: 'student', id: STUDENT_B }]);
    assert.deepEqual(Object.keys(fromA).sort(), ['district', 'key', 'kind', 'linkedAt', 'linkedBy', 'outsideId', 'record', 'status', 'system']);
    assert.deepEqual((await store.listOutsideIds(db, { district: A })).map((entry) => entry.key), [a.key]);
    assert.deepEqual((await store.listOutsideIds(db, { district: B })).map((entry) => entry.key), [b.key]);
    assert.deepEqual((await store.listOutsideIds(db, { district: A, system: 'google' })), []);
    assert.deepEqual((await store.listOutsideIds(db, { district: A, status: 'retired' })), []);
    assert.deepEqual((await store.listOutsideIds(db, { district: A, system: 'sis', status: 'active' })).map((entry) => entry.key), [a.key]);
    // The list's QUERY reads only the asked district's entries, not every entry filtered afterwards.
    for (const district of [A, B]) {
      const watched = recordingQueryReads(db);
      await store.listOutsideIds(watched.db, { district }); // eslint-disable-line no-await-in-loop
      assert.deepEqual(watched.read.map((entry) => entry.district), [district], `a list for ${district} read no other district's entry`);
    }
    // One audit line per link, naming the key, never the outside id.
    const audit = (await all('adminAuditLog')).filter((line) => line.action === 'outsideIdLinked');
    assert.deepEqual(audit.map((line) => [line.key, line.district, line.system, line.kind, line.recordBefore, line.recordAfter.id, line.by]).sort(),
      [[a.key, A, 'sis', 'user', null, STUDENT_A, 'roster-apply'], [b.key, B, 'sis', 'user', null, STUDENT_B, 'roster-apply']].sort());
    assert.ok(!JSON.stringify(audit).includes(SHARED_ID), 'no outside id in the audit log');
  }));
});

test('4. a second link of the same key is refused, whatever it points at, and changes nothing', async () => {
  await withLookup(async () => {
    const before = await everything();
    const again = await refused(link(A, { kind: 'student', id: STUDENT_A }));
    assert.equal(again.code, 'already-exists');
    assert.match(again.message, /^The sis user id is already linked \(key o1-[0-9a-f]{64}\)\. Nothing was linked: a link is changed by re-pointing it, never by linking again\.$/);
    assert.equal((await refused(link(A, { kind: 'class', id: 'outside-class-a' }))).code, 'already-exists', 'not re-pointed by a second link');
    assert.deepEqual(await everything(), before, 'nothing was written: one entry, one audit line');
    // Two links of one new outside id at the same moment: exactly one is made.
    const parts = partsIn(A, 'OUTSIDE-AT-ONCE-1');
    const answers = await Promise.all([1, 2].map(() => refusal(store.linkOutsideId(db, { parts, record: { kind: 'student', id: STUDENT_A }, linkedBy: 'roster-apply' }))));
    assert.deepEqual(answers.map((answer) => answer?.code ?? 'linked').sort(), ['already-exists', 'linked']);
    const key = await outsideIdKey(parts);
    assert.equal((await all('outsideIds')).filter((entry) => entry.id === key).length, 1);
    assert.equal((await all('adminAuditLog')).filter((line) => line.key === key).length, 1, 'one audit line');
  });
});

test('5. a key holding other parts is refused, logged by key, and read as missing', async () => {
  await withLookup(async () => {
    const parts = partsIn(A, 'OUTSIDE-COLLISION-1');
    const key = await outsideIdKey(parts);
    // What a fingerprint collision would look like: the key, holding another outside id.
    await db.doc(`outsideIds/${key}`).set({ district: A, system: 'sis', kind: 'user', outsideId: 'OUTSIDE-SOMETHING-ELSE', record: { kind: 'student', id: STUDENT_A }, status: 'active', linkedAt: '2026-12-11T00:00:00.000Z', linkedBy: 'made-up' });
    const before = await everything();
    const errorsBefore = logged.filter((line) => line.text.includes('outsideIdKeyHoldsOtherParts')).length;
    const answer = await refused(store.linkOutsideId(db, { parts, record: { kind: 'student', id: STUDENT_A }, linkedBy: 'roster-apply' }));
    assert.deepEqual(answer, { code: 'internal', message: `The key ${key} already holds another outside id. Nothing was linked.` });
    assert.equal(await store.readOutsideId(db, parts), null, 'read as missing, never as the other id\'s entry');
    const errors = logged.filter((line) => line.text.includes('outsideIdKeyHoldsOtherParts'));
    assert.equal(errors.length - errorsBefore, 2, 'logged once for the link, once for the read');
    assert.ok(errors.every((line) => line.text.includes(key) && !line.text.includes('OUTSIDE-COLLISION-1') && !line.text.includes('OUTSIDE-SOMETHING-ELSE')));
    assert.deepEqual(await everything(), before);
    await db.doc(`outsideIds/${key}`).delete();
  });
});

test('6. a link only to a record of ours that exists and carries the same district', async () => {
  await withLookup(async () => {
    const before = await everything();
    const linkTo = (record) => refused(store.linkOutsideId(db, { parts: partsIn(A, `OUTSIDE-${record.id}`), record, linkedBy: 'roster-apply' }));
    assert.deepEqual(await linkTo({ kind: 'student', id: 'no-such-student' }), { code: 'not-found', message: 'There is no student of ours with that id. Nothing was linked.' });
    assert.deepEqual(await linkTo({ kind: 'student', id: NO_DISTRICT }), { code: 'failed-precondition', message: 'That student has no district yet. Nothing was linked: the lookup is used only once the backfill is complete.' });
    assert.deepEqual(await linkTo({ kind: 'student', id: STUDENT_B }), { code: 'permission-denied', message: 'That student belongs to another district. Nothing was linked.' });
    assert.deepEqual(await linkTo({ kind: 'school', id: 'school-1' }), { code: 'failed-precondition', message: 'No record of ours of kind school exists yet.' });
    assert.deepEqual(await everything(), before, 'nothing was written');
    // A class and a teacher (by email, a target only: design Q4) of the same district can be linked.
    const asClass = await store.linkOutsideId(db, { parts: { district: A, system: 'sis', kind: 'class', id: 'OUTSIDE-CLASS-1' }, record: { kind: 'class', id: 'outside-class-a' }, linkedBy: 'uid-admin' });
    const asTeacher = await store.linkOutsideId(db, { parts: { district: A, system: 'sis', kind: 'user', id: 'OUTSIDE-TEACHER-1' }, record: { kind: 'teacher', id: 'outside.teacher@example.test' }, linkedBy: 'uid-admin' });
    assert.deepEqual([(await store.readOutsideId(db, { district: A, system: 'sis', kind: 'class', id: 'OUTSIDE-CLASS-1' })).record, asClass.entry.status], [{ kind: 'class', id: 'outside-class-a' }, 'active']);
    assert.equal((await db.doc(`outsideIds/${asTeacher.key}`).get()).data().record.id, 'outside.teacher@example.test');
  });
});

test('7. with stamping on, the stamp refuses an entry that is not the caller\'s district', async () => {
  const restoreTenancy = standInOver({ stampNewWrites: true });
  try {
    await withLookup(async () => {
      const before = await everything();
      const caller = { uid: 'uid-teacher-a', token: { role: 'teacher', district: A } };
      const answer = await refused(store.linkOutsideId(db, { parts: partsIn(B, 'OUTSIDE-STAMPED-1'), record: { kind: 'student', id: STUDENT_B }, linkedBy: 'uid-teacher-a', auth: caller }));
      assert.ok(answer, 'refused');
      assert.deepEqual(await everything(), before, 'nothing was written');
      // The caller's own district is stamped and written.
      const own = await store.linkOutsideId(db, { parts: partsIn(A, 'OUTSIDE-STAMPED-2'), record: { kind: 'student', id: STUDENT_A }, linkedBy: 'uid-teacher-a', auth: caller });
      assert.equal((await db.doc(`outsideIds/${own.key}`).get()).data().district, A);
    });
  } finally {
    restoreTenancy();
  }
});

test('7b. as shipped (R1), a link with no caller is the current district\'s: its own entry is made and stamped, another district\'s is refused', async () => {
  await withLookup(async () => {
    const before = await everything();
    const answer = await refused(store.linkOutsideId(db, { parts: partsIn(B, 'OUTSIDE-SHIPPED-1'), record: { kind: 'student', id: STUDENT_B }, linkedBy: 'roster-apply' }));
    assert.deepEqual(answer, { code: 'permission-denied', message: 'That record belongs to another district.' });
    assert.deepEqual(await everything(), before, 'nothing was written');
    const own = await store.linkOutsideId(db, { parts: partsIn(A, 'OUTSIDE-SHIPPED-2'), record: { kind: 'student', id: STUDENT_A }, linkedBy: 'roster-apply' });
    assert.equal((await db.doc(`outsideIds/${own.key}`).get()).data().district, A);
    const line = (await all('adminAuditLog')).find((entry) => entry.action === 'outsideIdLinked' && entry.key === own.key);
    assert.equal(line.district, A, 'its audit line is stamped too');
  });
});

test('8. the export and the purge see the entries, each district its own', async () => {
  const keysOf = async (district) => (await all('outsideIds')).filter((entry) => entry.district === district).map((entry) => entry.id).sort();
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'outside-ids-'));
  for (const [district, other] of [[A, B], [B, A]]) {
    const outDir = path.join(work, district);
    // eslint-disable-next-line no-await-in-loop
    await exportDistrictData({ db, district, project: PROJECT, outDir, execute: true, operator: 'made-up operator' });
    const file = path.join(outDir, 'collections', 'outsideIds.jsonl');
    const exported = fs.readFileSync(file, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(exported.map((line) => line.id).sort(), await keysOf(district), `${district} gets its own entries back`);
    // eslint-disable-next-line no-await-in-loop
    (await keysOf(other)).forEach((key) => assert.ok(!exported.some((line) => line.id === key), `${district}'s export holds none of ${other}'s`));
    // eslint-disable-next-line no-await-in-loop
    const purge = await purgeDistrictData({ db, district, project: PROJECT, exportDir: outDir });
    assert.equal(purge.outcome, 'dry-run');
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(purge.plan.collections.find((entry) => entry.collection === 'outsideIds'), { collection: 'outsideIds', documents: (await keysOf(district)).length }, `${district}'s purge would delete its entries`);
    exported.forEach((line) => assert.equal(purgePathProblem(`outsideIds/${line.id}`, district), null, 'the purge guard lets it delete them'));
  }
  fs.rmSync(work, { recursive: true, force: true });
});

test('9. no outside id in any message', () => {
  assert.ok(messages.length >= 8, `the refusals were collected (${messages.length})`);
  assert.deepEqual(messages.filter((message) => message.includes('OUTSIDE-')), []);
});
