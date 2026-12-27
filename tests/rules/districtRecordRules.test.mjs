import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  assertFails, initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection, collectionGroup, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc,
} from 'firebase/firestore';

import { districtRecordWrites } from '../../scripts/lib/districtRecordWriter.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { DISTRICT_SETTINGS_PLACES, districtSettingsPath } from '../../functions/shared/sharedSettingsDocs.mjs';

// A DISTRICT'S OWN RECORD IS THE SERVER'S ALONE, through the real Security
// Rules in the Firestore emulator (`npm run test:rules`).
//
// `districts/{id}` says which outside systems a district is connected to,
// what it has switched on, and (later) who on the platform's staff may enter
// it. `districts/{id}/settings/policy` holds its policy settings. The
// platform writes both (scripts/write-district-record.mjs) and today the
// server alone reads them. So, proven here by the database:
//
//   - nobody reads, lists, creates, edits or deletes a district's record or
//     anything beneath it from a browser: not a student, a teacher, the root
//     administrator, a signed-out visitor, and NOT someone whose sign-in
//     already carries that very district (the claim arrives before any rule
//     that trusts it, and must open nothing by itself);
//   - no browser can make a district up;
//   - a query across every collection named `settings` does not reach a
//     district's settings (the top-level `settings` documents are readable by
//     every signed-in user; a district's are a different place);
//   - a district's own copies of the platform's status documents,
//     `districts/{id}/status/{name}` (the settings copy tool,
//     scripts/copy-district-settings.mjs, at the paths of
//     functions/shared/sharedSettingsDocs.mjs), are the server's alone in the
//     same way, and a query across every collection named `status` reaches
//     none of them.
//
// The one opening beneath a district's record, its own copies of the seven
// documents its screens share, has its own cases in
// tests/rules/districtOwnSettings.test.mjs. The policy settings, and any name
// not of the seven, stay refused to everyone, as proven here.
//
// The records seeded are the ones the write script would write, so a change
// to the record's shape is exercised here too. Synthetic identities only.
// Own projectId: rules suites run in parallel against one emulator.

const PROJECT = 'mathmaster-district-record-rules';
const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
const WRITES = districtRecordWrites(resolveDistrictProfile());
const [RECORD, POLICY] = WRITES;
const HERE = RECORD.data.id;
// The district's own copies of the platform's status documents, where the copy tool writes them.
const STATUS_PATHS = Object.keys(DISTRICT_SETTINGS_PLACES).filter((name) => DISTRICT_SETTINGS_PLACES[name] === 'status').map((name) => districtSettingsPath(HERE, name).join('/'));
const ELSEWHERE = 'district-elsewhere';

let env;

const everyone = () => [
  ['the root administrator', env.authenticatedContext('uid-root', { role: 'teacher', admin: true, rootAdmin: true, email: 'root.admin@example.test' }).firestore()],
  ['a teacher', env.authenticatedContext('uid-ta', { role: 'teacher', email: 'teacher.a@example.test' }).firestore()],
  ['a teacher whose sign-in carries this district', env.authenticatedContext('uid-tb', { role: 'teacher', email: 'teacher.b@example.test', [DISTRICT_FIELD]: HERE }).firestore()],
  ['a district administrator (the districtAdmin label, which slice R lets in where today\'s administrator is) whose sign-in carries this district', env.authenticatedContext('uid-da', { role: 'teacher', admin: true, districtAdmin: true, email: 'district.admin@example.test', [DISTRICT_FIELD]: HERE }).firestore()],
  ['a student', env.authenticatedContext('uid-sa', { role: 'student', studentId: 'S_A' }).firestore()],
  ['a student whose sign-in carries this district', env.authenticatedContext('uid-sb', { role: 'student', studentId: 'S_B', [DISTRICT_FIELD]: HERE }).firestore()],
  ['someone signed out', env.unauthenticatedContext().firestore()],
];

const refused = async (what, request) => {
  try { await assertFails(request); } catch (error) { throw new Error(`${what} was not refused: ${error.message}`); }
};
const stored = async (path) => {
  let snapshot;
  await env.withSecurityRulesDisabled(async (context) => { snapshot = await getDoc(doc(context.firestore(), path)); });
  return snapshot.exists() ? snapshot.data() : null;
};

before(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: HOST, port: Number(PORT) },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    for (const write of WRITES) await setDoc(doc(db, write.path), write.data);
    await setDoc(doc(db, `districts/${HERE}/schools/school-1`), { name: 'Example High School' });
    for (const path of STATUS_PATHS) await setDoc(doc(db, path), { mode: 'off', copiedFrom: 'platform' });
    await setDoc(doc(db, `districts/${ELSEWHERE}`), { id: ELSEWHERE, status: 'active' });
  });
});

after(async () => { await env?.cleanup(); });

test('the records under test are the ones the write script writes', () => {
  assert.deepEqual(WRITES.map((write) => write.path), [`districts/${HERE}`, `districts/${HERE}/settings/policy`]);
  assert.equal(typeof HERE, 'string');
  assert.ok(HERE.length > 0 && HERE !== ELSEWHERE);
});

test('a district\'s record: no browser reads it, lists the districts, or changes one', async () => {
  for (const [who, db] of everyone()) {
    await refused(`${who} reading the district's record`, getDoc(doc(db, RECORD.path)));
    await refused(`${who} reading another district's record`, getDoc(doc(db, `districts/${ELSEWHERE}`)));
    await refused(`${who} asking whether a district exists`, getDoc(doc(db, 'districts/not-a-district')));
    await refused(`${who} listing the districts`, getDocs(collection(db, 'districts')));
    await refused(`${who} making a district up`, setDoc(doc(db, 'districts/forged-district'), { id: 'forged-district', status: 'active' }));
    await refused(`${who} replacing the district's record`, setDoc(doc(db, RECORD.path), { ...RECORD.data, status: 'ended' }));
    await refused(`${who} editing the district's record`, updateDoc(doc(db, RECORD.path), { status: 'ended' }));
    await refused(`${who} deleting the district's record`, deleteDoc(doc(db, RECORD.path)));
  }
  assert.deepEqual(await stored(RECORD.path), RECORD.data, 'the record is as the server wrote it');
  assert.equal(await stored('districts/forged-district'), null);
});

test('a district\'s settings, and anything else beneath its record: no browser reads or changes them', async () => {
  const beneath = [POLICY.path, `districts/${HERE}/schools/school-1`];
  for (const [who, db] of everyone()) {
    for (const path of beneath) {
      await refused(`${who} reading ${path}`, getDoc(doc(db, path)));
      await refused(`${who} listing beside ${path}`, getDocs(collection(db, path.split('/').slice(0, -1).join('/'))));
      await refused(`${who} replacing ${path}`, setDoc(doc(db, path), { values: { passingScore: 1 } }));
      await refused(`${who} editing ${path}`, updateDoc(doc(db, path), { forged: true }));
      await refused(`${who} deleting ${path}`, deleteDoc(doc(db, path)));
    }
    await refused(`${who} adding a settings document`, setDoc(doc(db, `districts/${HERE}/settings/forged`), { values: {} }));
    await refused(`${who} adding a document three levels down`, setDoc(doc(db, `districts/${HERE}/settings/policy/history/h-1`), { forged: true }));
  }
  assert.deepEqual(await stored(POLICY.path), POLICY.data, 'the settings are as the server wrote them');
});

test('a query across every collection named "settings" does not reach a district\'s settings', async () => {
  for (const [who, db] of everyone()) {
    await refused(`${who} querying every "settings" collection`, getDocs(collectionGroup(db, 'settings')));
    await refused(`${who} querying every "schools" collection`, getDocs(collectionGroup(db, 'schools')));
  }
});

test('a district\'s own status documents: nobody reads, lists or writes one, and no query across "status" reaches them', async () => {
  assert.ok(STATUS_PATHS.length >= 3 && STATUS_PATHS.every((path) => path.startsWith(`districts/${HERE}/status/`)), STATUS_PATHS.join(' '));
  for (const [who, db] of everyone()) {
    for (const path of STATUS_PATHS) {
      await refused(`${who} reading ${path}`, getDoc(doc(db, path)));
      await refused(`${who} replacing ${path}`, setDoc(doc(db, path), { mode: 'live' }));
      await refused(`${who} editing ${path}`, updateDoc(doc(db, path), { mode: 'live' }));
      await refused(`${who} deleting ${path}`, deleteDoc(doc(db, path)));
    }
    await refused(`${who} listing a district's status documents`, getDocs(collection(db, `districts/${HERE}/status`)));
    await refused(`${who} adding a status document`, setDoc(doc(db, `districts/${HERE}/status/forged`), { mode: 'live' }));
    await refused(`${who} querying every "status" collection`, getDocs(collectionGroup(db, 'status')));
  }
  for (const path of STATUS_PATHS) assert.deepEqual(await stored(path), { mode: 'off', copiedFrom: 'platform' }, `${path} is as the server wrote it`);
  assert.equal(await stored(`districts/${HERE}/status/forged`), null);
});
