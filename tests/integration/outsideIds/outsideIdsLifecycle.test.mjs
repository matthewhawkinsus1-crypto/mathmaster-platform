// THE TEST THAT MUST LAND WITH THE FIRST ENTRY (design O8,
// docs/plans/2026-12-10-outside-ids-lookup-design.md), against the Firestore
// and Auth emulators, running the two live callables as deployed
// (functions/index.js), the way tests/integration/studentAccountMerge does.
//
// It is FAIL-CLOSED and turns itself on. It is ON when another backend file
// calls the store's write (`linkOutsideId`), or the lookup switch
// (functions/lib/outsideIdStore.js OUTSIDE_ID_SWITCHES.lookup) is on: the
// trigger was narrowed by the lead on 2026-12-11, because the store itself
// names the collection ahead of any caller. While it is off it passes and
// says why. Once on, it is red until both live functions handle entries:
//
//   1. permanentlyDeleteStudent: a student with two entries pointing at them,
//      and one entry pointing at another student. Afterwards the student's
//      two entries are gone and the other is untouched.
//   2. combineStudentAccounts: the absorbed account's entries point at the
//      surviving account afterwards, each with one audit line naming its key,
//      and no entry points at the absorbed account.
//
//   npm run test:outside-ids:emulator

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { executableSource } from '../../platform/helpers/sourceContract.mjs';
import { outsideIdEntry, outsideIdKey } from '../../../functions/shared/outsideIds.mjs';
import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { isEmulatorOnlyProject, seedEmulator } from '../../../scripts/lib/districtTestFixture.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-outside-ids';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST && process.env.FIREBASE_AUTH_EMULATOR_HOST, 'This test runs only inside the emulators (npm run test:outside-ids:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const require = createRequire(import.meta.url);
const STORE_FILE = 'functions/lib/outsideIdStore.js';
const DISTRICT = resolveDistrictProfile().id;

/** The backend files, as written, comments left out. */
export const backendSources = (root = repo) => Object.fromEntries(['functions', 'functions/lib', 'functions/shared']
  .flatMap((directory) => readdirSync(path.join(root, directory)).filter((name) => /\.(?:js|mjs|cjs)$/.test(name)).map((name) => `${directory}/${name}`))
  .map((file) => [file, executableSource(readFileSync(path.join(root, file), 'utf8'))]));

/**
 * Whether the lifecycle checks must pass: another backend file calls the
 * store's write, or the lookup switch is on. Answers { on, why }.
 */
export const lifecycleTrigger = ({ sources, switches }) => {
  const callers = Object.entries(sources)
    .filter(([file, source]) => file !== STORE_FILE && /\blinkOutsideId\s*\(/.test(source))
    .map(([file]) => file)
    .sort();
  const why = [];
  if (callers.length) why.push(`the store's write is called by ${callers.join(', ')}`);
  if (switches?.lookup === true) why.push('the lookup switch is on');
  return { on: why.length > 0, why, callers };
};

let fns;
let db;
let auth;
let ROOT_ADMIN_EMAIL;
const trigger = lifecycleTrigger({ sources: backendSources(), switches: require(`../../../${STORE_FILE}`).OUTSIDE_ID_SWITCHES });

const rootRequest = (data) => ({
  auth: { uid: 'uid-root', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } },
  data,
  rawRequest: { headers: {} },
});
const entryFor = async (outsideId, studentId) => {
  const parts = { district: DISTRICT, system: 'sis', kind: 'user', id: outsideId };
  return {
    key: await outsideIdKey(parts),
    data: { ...outsideIdEntry({ ...parts, record: { kind: 'student', id: studentId }, linkedAt: '2026-12-11T08:00:00.000Z', linkedBy: 'roster-apply' }), record: { kind: 'student', id: studentId } },
  };
};
const entriesPointingAt = async (studentId) => (await db.collection('outsideIds').where('record.id', '==', studentId).get()).docs.map((doc) => doc.id).sort();

before(async () => {
  if (!trigger.on) return;
  fns = require(path.join(repo, 'functions/index.js'));
  const fromFunctions = (specifier) => require(require.resolve(specifier, { paths: [path.join(repo, 'functions')] }));
  db = fromFunctions('firebase-admin').firestore();
  auth = fromFunctions('firebase-admin/auth').getAuth();
  ({ ROOT_ADMIN_EMAIL } = require(path.join(repo, 'functions/shared/rolePolicyIdentity.cjs')));
});

after(async () => {
  if (db) await db.terminate();
});

test('the trigger: off today, and why; on for a caller of the write or the switch', () => {
  assert.deepEqual(lifecycleTrigger({ sources: { [STORE_FILE]: 'linkOutsideId(db, {})' }, switches: { lookup: false } }), { on: false, why: [], callers: [] }, 'the store itself is not a caller');
  assert.deepEqual(lifecycleTrigger({ sources: { 'functions/lib/madeUp.js': 'await store.linkOutsideId(db, {})' }, switches: { lookup: false } }).callers, ['functions/lib/madeUp.js']);
  assert.equal(lifecycleTrigger({ sources: {}, switches: { lookup: true } }).on, true);
  if (!trigger.on) {
    // eslint-disable-next-line no-console
    console.log('The lifecycle checks are not on: nothing calls the store\'s write and the lookup switch is off (design O8).');
  }
});

test('1. permanentlyDeleteStudent deletes the entries that point at the student, and no other', async () => {
  if (!trigger.on) return;
  const doomed = 'lifecycle-doomed';
  const other = 'lifecycle-other';
  const entries = [await entryFor('OUTSIDE-L-1', doomed), await entryFor('OUTSIDE-L-2', doomed), await entryFor('OUTSIDE-L-3', other)];
  await seedEmulator(db, {
    [`grades/${doomed}`]: { firstName: 'Made', lastName: 'Up', classId: 'lifecycle-class', status: 'active' },
    [`grades/${other}`]: { firstName: 'Also', lastName: 'Made', classId: 'lifecycle-class', status: 'active' },
    ...Object.fromEntries(entries.map((entry) => [`outsideIds/${entry.key}`, entry.data])),
  }, { project: PROJECT });
  await fns.permanentlyDeleteStudent.run(rootRequest({ studentId: doomed, confirmation: `DELETE ${doomed}` }));
  assert.equal((await db.doc(`grades/${doomed}`).get()).exists, false, 'the student was deleted');
  assert.deepEqual(await entriesPointingAt(doomed), [], `${trigger.why.join('; ')}: the deleted student's entries must go with them`);
  assert.deepEqual(await entriesPointingAt(other), [entries[2].key], 'another student\'s entry is untouched');
});

test('2. combineStudentAccounts re-points the absorbed account\'s entries to the surviving one, each with one audit line', async () => {
  if (!trigger.on) return;
  const keep = 'lifecycle-keep';
  const retire = 'lifecycle-retire';
  const entries = [await entryFor('OUTSIDE-L-4', retire), await entryFor('OUTSIDE-L-5', retire)];
  await seedEmulator(db, {
    [`grades/${keep}`]: { firstName: 'Kept', lastName: 'Account', classId: 'lifecycle-class', status: 'active', sisStudentId: '5550001' },
    [`grades/${retire}`]: { firstName: 'Kept', lastName: 'Account', classId: 'lifecycle-class', status: 'active', sisStudentId: '5550002' },
    ...Object.fromEntries(entries.map((entry) => [`outsideIds/${entry.key}`, entry.data])),
  }, { project: PROJECT });
  const ask = { keepStudentId: keep, retireStudentId: retire, districtId: '5550001' };
  const dry = await fns.combineStudentAccounts.run(rootRequest(ask));
  assert.equal(dry.ok, true, (dry.blocking ?? []).join('\n'));
  await fns.combineStudentAccounts.run(rootRequest({ ...ask, dryRun: false, planDigest: dry.planDigest }));
  assert.deepEqual(await entriesPointingAt(retire), [], `${trigger.why.join('; ')}: no entry may point at the absorbed account`);
  assert.deepEqual(await entriesPointingAt(keep), entries.map((entry) => entry.key).sort(), 'they point at the surviving account');
  const audit = (await db.collection('adminAuditLog').get()).docs.map((doc) => doc.data());
  for (const entry of entries) assert.equal(audit.filter((line) => line.key === entry.key).length, 1, `one audit line names ${entry.key}`);
});
