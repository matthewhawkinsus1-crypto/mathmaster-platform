// SCHOOLS AS RECORDS, IN THE EMULATOR (functions/lib/schoolStore.js;
// docs/plans/2026-12-10-schools-as-records-design.md), against a real
// Firestore through the real Admin SDK, with the store's switch stood in on
// (it is OFF as shipped, and nothing calls the store):
//
//   1. switch off: read, list and create answer nothing or refuse, and
//      nothing is written;
//   2. two districts may each have a school with the SAME state campus
//      number without colliding: two records, two ids, each its district's
//      (made with stamping and the settings dual write stood in off, as
//      before R1: as shipped, a caller with no claim is the current district
//      and may not create another district's school, 5b);
//   3. one district's list never returns the other's, and a read gives the
//      record with its district, so a caller can tell;
//   4. a second create at an id already held is refused and changes nothing;
//      a second school of the SAME district with the same non-empty number
//      is refused, checked in the transaction, and two at the same moment
//      make exactly one; an empty number is never compared;
//   5. with stamping on, the stamp refuses a school that is not the caller's
//      district;
//   5b. as shipped (R1), a create with no caller is the current district's:
//      its own school is made and carries it, another district's is refused;
//   6. the export and the purge see the schools, each district its own;
//   7. a school becomes a kind the outside-ids store may link to, only while
//      school records are on, with the same checks in its transaction.
//
//   npm run test:schools:emulator

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { newSchoolId } from '../../../functions/shared/schools.mjs';
import { exportDistrictData } from '../../../scripts/lib/districtExport.mjs';
import { purgeDistrictData, purgePathProblem } from '../../../scripts/lib/districtPurge.mjs';
import { isEmulatorOnlyProject } from '../../../scripts/lib/districtTestFixture.mjs';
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
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-schools';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the emulators (npm run test:schools:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const app = initializeApp({ projectId: PROJECT }, 'schools-emulator-test');
const db = getFirestore(app);
const store = functionsRequire('./lib/schoolStore.js');
const outsideIdStore = functionsRequire('./lib/outsideIdStore.js');

const A = resolveDistrictProfile().id;
const B = 'made-up-isd';
const NUMBER = '000000001';
const fieldsIn = (district, extra = {}) => ({
  district, name: 'North Middle School', shortName: 'NMS', stateCampusNumber: NUMBER, grades: ['06', '07', '08'], ...extra,
});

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
const withRecords = async (run) => {
  const restore = store.standInSchoolSwitchesForTest({ records: true });
  try { return await run(); } finally { restore(); }
};
// Stamping and the settings dual write off, as before R1: a write with no caller may then make a second district's record.
const withSwitchesOff = async (run) => {
  const restore = standInOver({ stampNewWrites: false, dualWriteDistrictSettings: false });
  try { return await run(); } finally { restore(); }
};
const create = (id, fields, extra = {}) => store.createSchool(db, { id, fields, createdBy: 'platform', reason: 'made-up campus list', ...extra });

const SCHOOL_A = 'sch-aaaaaaaaaaa1';
const SCHOOL_B = 'sch-bbbbbbbbbbb2';

test('1. switch off: nothing is read or created, and nothing is written', async () => {
  const before = await everything();
  assert.equal(await store.readSchool(db, SCHOOL_A), null);
  assert.deepEqual(await store.listSchools(db, { district: A }), []);
  assert.deepEqual(await refusal(create(SCHOOL_A, fieldsIn(A))), { code: 'failed-precondition', message: 'School records are off.' });
  assert.deepEqual(await everything(), before);
});

test('2 and 3. two districts each have a school with the same campus number, and each sees only its own (switches off)', async () => {
  await withSwitchesOff(() => withRecords(async () => {
    const a = await create(SCHOOL_A, fieldsIn(A), { now: () => new Date('2026-12-11T08:00:00.000Z') });
    const b = await create(SCHOOL_B, fieldsIn(B));
    assert.deepEqual(a, { id: SCHOOL_A, school: { ...fieldsIn(A), status: 'active', createdAt: '2026-12-11T08:00:00.000Z', createdBy: 'platform' } });
    assert.deepEqual([b.id, b.school.district, b.school.stateCampusNumber], [SCHOOL_B, B, NUMBER]);
    assert.deepEqual((await all('schools')).map((school) => [school.id, school.district, school.stateCampusNumber]), [[SCHOOL_A, A, NUMBER], [SCHOOL_B, B, NUMBER]]);
    assert.deepEqual(await store.readSchool(db, SCHOOL_A), { id: SCHOOL_A, ...a.school });
    assert.equal((await store.readSchool(db, SCHOOL_B)).district, B, 'a read names the district, so a caller can tell');
    assert.equal(await store.readSchool(db, 'sch-cccccccccc03'), null);
    assert.deepEqual((await store.listSchools(db, { district: A })).map((school) => school.id), [SCHOOL_A]);
    assert.deepEqual((await store.listSchools(db, { district: B })).map((school) => school.id), [SCHOOL_B]);
    assert.deepEqual(await store.listSchools(db, { district: A, status: 'closed' }), []);
    assert.deepEqual((await store.listSchools(db, { district: A, status: 'active' })).map((school) => school.id), [SCHOOL_A]);
    assert.deepEqual(await store.listSchools(db, { district: 'no-such-district' }), []);
    // The list's QUERY reads only the asked district's schools, not every school filtered afterwards.
    for (const district of [A, B]) {
      const watched = recordingQueryReads(db);
      await store.listSchools(watched.db, { district }); // eslint-disable-line no-await-in-loop
      assert.deepEqual(watched.read.map((school) => school.district), [district], `a list for ${district} read no other district's school`);
    }
    // One audit line per school, naming its id and not its name.
    const audit = (await all('adminAuditLog')).filter((line) => line.action === 'schoolCreated');
    assert.deepEqual(audit.map((line) => [line.school, line.district, line.by, line.reason]).sort(), [[SCHOOL_A, A, 'platform', 'made-up campus list'], [SCHOOL_B, B, 'platform', 'made-up campus list']]);
    assert.ok(!JSON.stringify(audit).includes('North Middle School'), 'the audit log does not carry the school\'s name');
  }));
});

test('4. an id already held, or the same campus number twice in one district, is refused and changes nothing', async () => {
  await withRecords(async () => {
    const before = await everything();
    assert.deepEqual(await refusal(create(SCHOOL_A, fieldsIn(A, { stateCampusNumber: '000000002' }))),
      { code: 'already-exists', message: `The school id ${SCHOOL_A} is already held. Nothing was created.` }, 'a retried write never makes a second school');
    assert.deepEqual(await refusal(create(SCHOOL_A, fieldsIn(B, { stateCampusNumber: '' }))),
      { code: 'already-exists', message: `The school id ${SCHOOL_A} is already held. Nothing was created.` }, 'not even for another district');
    assert.deepEqual(await refusal(create('sch-aaaaaaaaaaa9', fieldsIn(A, { name: 'Another Name' }))),
      { code: 'already-exists', message: `School ${SCHOOL_A} of this district already has that state campus number. Nothing was created.` });
    assert.deepEqual(await everything(), before, 'nothing was written');
    // Compared as text, exactly, never interpreted: the same digits written another way are another number.
    const spelled = await create('sch-aaaaaaaaaa10', fieldsIn(A, { stateCampusNumber: '000-000-001' }));
    assert.equal(spelled.school.stateCampusNumber, '000-000-001');
    // An empty number is never compared: two schools without one are both made.
    await create('sch-aaaaaaaaaa11', fieldsIn(A, { stateCampusNumber: '', name: 'New Campus One' }));
    await create('sch-aaaaaaaaaa12', fieldsIn(A, { stateCampusNumber: '', name: 'New Campus Two' }));
    assert.deepEqual((await store.listSchools(db, { district: A })).filter((school) => school.stateCampusNumber === '').map((school) => school.id), ['sch-aaaaaaaaaa11', 'sch-aaaaaaaaaa12']);
    // Two schools with one new number at the same moment: exactly one is made.
    const ids = [newSchoolId(), newSchoolId()];
    const answers = await Promise.all(ids.map((id) => refusal(create(id, fieldsIn(A, { stateCampusNumber: '000000777' })))));
    assert.deepEqual(answers.map((answer) => answer?.code ?? 'created').sort(), ['already-exists', 'created']);
    assert.equal((await all('schools')).filter((school) => school.stateCampusNumber === '000000777').length, 1);
    assert.equal((await all('adminAuditLog')).filter((line) => ids.includes(line.school)).length, 1, 'one audit line');
  });
});

test('5. with stamping on, the stamp refuses a school that is not the caller\'s district', async () => {
  const restoreTenancy = standInOver({ stampNewWrites: true });
  try {
    await withRecords(async () => {
      const before = await everything();
      const caller = { uid: 'uid-admin-a', token: { role: 'teacher', admin: true, district: A } };
      assert.ok(await refusal(create('sch-bbbbbbbbbb20', fieldsIn(B, { stateCampusNumber: '000000020' }), { auth: caller })), 'refused');
      assert.deepEqual(await everything(), before, 'nothing was written');
      const own = await create('sch-aaaaaaaaaa20', fieldsIn(A, { stateCampusNumber: '000000020' }), { auth: caller });
      assert.equal((await db.doc(`schools/${own.id}`).get()).data().district, A);
    });
  } finally {
    restoreTenancy();
  }
});

test('5b. as shipped (R1), a create with no caller is the current district\'s: its own school is made and stamped, another district\'s is refused', async () => {
  await withRecords(async () => {
    const before = await everything();
    assert.deepEqual(await refusal(create('sch-bbbbbbbbbb30', fieldsIn(B, { stateCampusNumber: '000000030' }))),
      { code: 'permission-denied', message: 'That record belongs to another district.' });
    assert.deepEqual(await everything(), before, 'nothing was written');
    const own = await create('sch-aaaaaaaaaa30', fieldsIn(A, { stateCampusNumber: '000000030' }));
    assert.equal((await db.doc(`schools/${own.id}`).get()).data().district, A);
    const line = (await all('adminAuditLog')).find((entry) => entry.action === 'schoolCreated' && entry.school === own.id);
    assert.equal(line.district, A, 'its audit line is stamped too');
  });
});

test('6. the export and the purge see the schools, each district its own', async () => {
  const idsOf = async (district) => (await all('schools')).filter((school) => school.district === district).map((school) => school.id).sort();
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'schools-'));
  for (const [district, other] of [[A, B], [B, A]]) {
    const outDir = path.join(work, district);
    // eslint-disable-next-line no-await-in-loop
    await exportDistrictData({ db, district, project: PROJECT, outDir, execute: true, operator: 'made-up operator' });
    const exported = fs.readFileSync(path.join(outDir, 'collections', 'schools.jsonl'), 'utf8').trim().split('\n').map((line) => JSON.parse(line));
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(exported.map((line) => line.id).sort(), await idsOf(district), `${district} gets its own schools back`);
    // eslint-disable-next-line no-await-in-loop
    (await idsOf(other)).forEach((id) => assert.ok(!exported.some((line) => line.id === id), `${district}'s export holds none of ${other}'s`));
    // eslint-disable-next-line no-await-in-loop
    const purge = await purgeDistrictData({ db, district, project: PROJECT, exportDir: outDir });
    assert.equal(purge.outcome, 'dry-run');
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(purge.plan.collections.find((entry) => entry.collection === 'schools'), { collection: 'schools', documents: (await idsOf(district)).length }, `${district}'s purge would delete its schools`);
    exported.forEach((line) => assert.equal(purgePathProblem(`schools/${line.id}`, district), null, 'the purge guard lets it delete them'));
  }
  fs.rmSync(work, { recursive: true, force: true });
});

test('7. a school is a kind the outside-ids store may link to, only while school records are on', async () => {
  const restoreLookup = outsideIdStore.standInOutsideIdSwitchesForTest({ lookup: true });
  const orgIn = (district, id) => ({ district, system: 'sis', kind: 'org', id });
  const link = (parts, id) => refusal(outsideIdStore.linkOutsideId(db, { parts, record: { kind: 'school', id }, linkedBy: 'uid-admin' }));
  try {
    const before = await everything();
    assert.deepEqual(await link(orgIn(A, 'ORG-1'), SCHOOL_A), { code: 'failed-precondition', message: 'No record of ours of kind school exists yet.' }, 'school records off: refused');
    assert.deepEqual(await everything(), before);
    await withRecords(async () => {
      await db.doc('schools/sch-unstamped001').set({ name: 'Made Up', status: 'active' });
      const seeded = await everything();
      assert.deepEqual(await link(orgIn(A, 'ORG-2'), 'sch-nosuchschool'), { code: 'not-found', message: 'There is no school of ours with that id. Nothing was linked.' });
      assert.deepEqual(await link(orgIn(A, 'ORG-3'), SCHOOL_B), { code: 'permission-denied', message: 'That school belongs to another district. Nothing was linked.' });
      assert.deepEqual(await link(orgIn(A, 'ORG-4'), 'sch-unstamped001'), { code: 'failed-precondition', message: 'That school has no district yet. Nothing was linked: the lookup is used only once the backfill is complete.' });
      assert.deepEqual(await everything(), seeded, 'nothing was written');
      const linked = await outsideIdStore.linkOutsideId(db, { parts: orgIn(A, 'ORG-5'), record: { kind: 'school', id: SCHOOL_A }, linkedBy: 'uid-admin' });
      assert.deepEqual((await outsideIdStore.readOutsideId(db, orgIn(A, 'ORG-5'))).record, { kind: 'school', id: SCHOOL_A });
      assert.equal((await db.doc(`outsideIds/${linked.key}`).get()).data().district, A);
      await db.doc('schools/sch-unstamped001').delete();
    });
  } finally {
    restoreLookup();
  }
});
