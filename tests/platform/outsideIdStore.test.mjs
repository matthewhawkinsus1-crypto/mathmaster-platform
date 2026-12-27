// THE OUTSIDE-IDS STORE, WITHOUT A DATABASE (functions/lib/outsideIdStore.js;
// docs/plans/2026-12-10-outside-ids-lookup-design.md). The emulator suite,
// tests/integration/outsideIds/, runs it against a real Firestore with its
// switch stood in on; this holds what needs no database:
//
//   - its switch is OFF as shipped, and off means off: read returns null,
//     list returns [], link refuses, and NONE OF THEM TOUCHES THE DATABASE;
//   - it is the only backend file that names the collection (design O4);
//   - nothing loads it: no backend file requires it, and no function is
//     exported from it;
//   - it links only to the kinds of record that exist today, and to a school
//     only while school records are on (functions/lib/schoolStore.js).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { executableSource } from './helpers/sourceContract.mjs';
import { OUR_RECORD_KINDS } from '../../functions/shared/outsideIds.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const require = createRequire(import.meta.url);
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const STORE_FILE = 'functions/lib/outsideIdStore.js';
const store = require(`../../${STORE_FILE}`);
const schoolStore = require('../../functions/lib/schoolStore.js');

const PARTS = { district: 'district-a', system: 'sis', kind: 'user', id: 'made-up-0001' };

/** A database that fails the test the moment anything touches it. */
const untouchable = () => {
  const touched = [];
  const db = new Proxy({}, {
    get: (_target, property) => {
      touched.push(String(property));
      throw new Error(`the database was touched (${String(property)})`);
    },
  });
  return { db, touched };
};

const backendFiles = () => ['functions', 'functions/lib', 'functions/shared'].flatMap((directory) => readdirSync(path.join(repoRoot, directory))
  .filter((name) => /\.(?:js|mjs|cjs)$/.test(name)).map((name) => `${directory}/${name}`));

test('the switch is off as shipped', () => {
  assert.deepEqual(store.OUTSIDE_ID_SWITCHES, { lookup: false });
  assert.ok(Object.isFrozen(store.OUTSIDE_ID_SWITCHES));
});

test('off means off: read and list return nothing, link refuses, and none of them touches the database', async () => {
  const { db, touched } = untouchable();
  assert.equal(await store.readOutsideId(db, PARTS), null);
  assert.deepEqual(await store.listOutsideIds(db, { district: 'district-a' }), []);
  await assert.rejects(
    store.linkOutsideId(db, { parts: PARTS, record: { kind: 'student', id: 'S-1' }, linkedBy: 'uid-1' }),
    (error) => error.code === 'failed-precondition' && error.message === 'The outside-ids lookup is off.',
  );
  assert.deepEqual(touched, [], 'nothing was read');
});

test('the stand-in switch is for tests and puts back what it found', async () => {
  const restore = store.standInOutsideIdSwitchesForTest({ lookup: true });
  try {
    const { db } = untouchable();
    await assert.rejects(store.readOutsideId(db, PARTS), /the database was touched/, 'on, it reads');
  } finally {
    restore();
  }
  const { db, touched } = untouchable();
  assert.equal(await store.readOutsideId(db, PARTS), null);
  assert.deepEqual(touched, []);
});

test('on, a link to a kind of record that does not exist yet is refused before anything is read', async () => {
  const restore = store.standInOutsideIdSwitchesForTest({ lookup: true });
  try {
    assert.deepEqual(store.OUR_RECORD_PLACES, { student: 'grades', teacher: 'teacherDirectory', class: 'classes', school: 'schools' });
    assert.equal(schoolStore.schoolRecordsOn(), false, 'school records are off as shipped');
    const noRecord = OUR_RECORD_KINDS.filter((name) => !Object.hasOwn(store.OUR_RECORD_PLACES, name) || name === 'school');
    assert.ok(noRecord.includes('school'), 'with school records off, a school is a kind with no record');
    for (const kind of noRecord) {
      const { db, touched } = untouchable();
      // eslint-disable-next-line no-await-in-loop
      await assert.rejects(
        store.linkOutsideId(db, { parts: PARTS, record: { kind, id: 'x-1' }, linkedBy: 'uid-1' }),
        (error) => error.code === 'failed-precondition' && error.message === `No record of ours of kind ${kind} exists yet.`,
        kind,
      );
      assert.deepEqual(touched, [], kind);
    }
    const { db } = untouchable();
    await assert.rejects(store.linkOutsideId(db, { parts: PARTS, record: { kind: 'pupil', id: 'x-1' }, linkedBy: 'uid-1' }), (error) => error.code === 'invalid-argument');
    await assert.rejects(store.linkOutsideId(db, { parts: { ...PARTS, id: ' made-up-0001' }, record: { kind: 'student', id: 'S-1' }, linkedBy: 'uid-1' }),
      (error) => error.code === 'invalid-argument' && !error.message.includes('made-up-0001'), 'bad parts are refused without the id in the message');
    await assert.rejects(store.listOutsideIds(db, { district: 'Not A District' }), (error) => error.code === 'invalid-argument');
  } finally {
    restore();
  }
});

test('the store is the only backend file that names the collection, and nothing loads it', () => {
  const files = backendFiles();
  assert.ok(files.length > 300, `the backend was read (${files.length} files)`);
  const naming = files.filter((file) => /["'`]outsideIds["'`]/.test(executableSource(readFileSync(path.join(repoRoot, file), 'utf8'))));
  assert.deepEqual(naming, [STORE_FILE]);
  const loading = files.filter((file) => file !== STORE_FILE && /outsideIdStore/.test(executableSource(readFileSync(path.join(repoRoot, file), 'utf8'))));
  assert.deepEqual(loading, [], 'no function, trigger or job loads the store yet');
  const source = readFileSync(path.join(repoRoot, STORE_FILE), 'utf8');
  assert.doesNotMatch(source, /\bonCall\(|\bonRequest\(|\bonDocument\w*\(|\bonSchedule\(/, 'the store defines no function');
});

test('a link to a school is refused, having read nothing, until school records are on; then it is looked for', async () => {
  const restoreLookup = store.standInOutsideIdSwitchesForTest({ lookup: true });
  try {
    const off = untouchable();
    await assert.rejects(
      store.linkOutsideId(off.db, { parts: { ...PARTS, kind: 'org' }, record: { kind: 'school', id: 'sch-aaaaaaaaaaa1' }, linkedBy: 'uid-1' }),
      (error) => error.code === 'failed-precondition' && error.message === 'No record of ours of kind school exists yet.',
    );
    assert.deepEqual(off.touched, []);
    const restoreSchools = schoolStore.standInSchoolSwitchesForTest({ records: true });
    try {
      const on = untouchable();
      await assert.rejects(
        store.linkOutsideId(on.db, { parts: { ...PARTS, kind: 'org' }, record: { kind: 'school', id: 'sch-aaaaaaaaaaa1' }, linkedBy: 'uid-1' }),
        /the database was touched/,
        'with school records on, the school is looked for in the database',
      );
    } finally {
      restoreSchools();
    }
  } finally {
    restoreLookup();
  }
});
