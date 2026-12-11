// THE SCHOOLS STORE, WITHOUT A DATABASE (functions/lib/schoolStore.js;
// docs/plans/2026-12-10-schools-as-records-design.md). The emulator suite,
// tests/integration/schools/, runs it against a real Firestore with its
// switch stood in on; this holds what needs no database:
//
//   - its switch is OFF as shipped, and off means off: read returns null,
//     list returns [], create refuses, and NONE OF THEM TOUCHES THE DATABASE;
//   - on, what cannot be used is refused before anything is read;
//   - it is the only backend file that names the collection, beside the
//     outside-ids store, which points entries at it;
//   - nothing loads it but the outside-ids store (itself loaded by nothing),
//     and no function is exported from it.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { executableSource } from './helpers/sourceContract.mjs';

const require = createRequire(import.meta.url);
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const STORE_FILE = 'functions/lib/schoolStore.js';
const OUTSIDE_ID_STORE_FILE = 'functions/lib/outsideIdStore.js';
const store = require(`../../${STORE_FILE}`);

const ID = 'sch-aaaaaaaaaaa1';
const FIELDS = Object.freeze({ district: 'district-a', name: 'North Middle School', shortName: 'NMS', stateCampusNumber: '000000001', grades: ['06'] });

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
  assert.deepEqual(store.SCHOOL_SWITCHES, { records: false });
  assert.ok(Object.isFrozen(store.SCHOOL_SWITCHES));
  assert.equal(store.schoolRecordsOn(), false);
});

test('off means off: read and list return nothing, create refuses, and none of them touches the database', async () => {
  const { db, touched } = untouchable();
  assert.equal(await store.readSchool(db, ID), null);
  assert.deepEqual(await store.listSchools(db, { district: 'district-a' }), []);
  await assert.rejects(
    store.createSchool(db, { id: ID, fields: FIELDS, createdBy: 'platform' }),
    (error) => error.code === 'failed-precondition' && error.message === 'School records are off.',
  );
  assert.deepEqual(touched, [], 'nothing was read');
});

test('the stand-in switch is for tests and puts back what it found', async () => {
  const restore = store.standInSchoolSwitchesForTest({ records: true });
  try {
    assert.equal(store.schoolRecordsOn(), true);
    const { db } = untouchable();
    await assert.rejects(store.readSchool(db, ID), /the database was touched/, 'on, it reads');
  } finally {
    restore();
  }
  assert.equal(store.schoolRecordsOn(), false);
  const { db, touched } = untouchable();
  assert.equal(await store.readSchool(db, ID), null);
  assert.deepEqual(touched, []);
});

test('on, what cannot be used is refused before anything is read', async () => {
  const restore = store.standInSchoolSwitchesForTest({ records: true });
  try {
    const { db, touched } = untouchable();
    const refusedPlainly = (error) => error.code === 'invalid-argument';
    await assert.rejects(store.readSchool(db, 'North Middle School'), refusedPlainly);
    await assert.rejects(store.readSchool(db, '000000001'), refusedPlainly, 'the state number is not an id');
    await assert.rejects(store.listSchools(db, { district: 'Not A District' }), refusedPlainly);
    await assert.rejects(store.listSchools(db, { district: 'district-a', status: 'deleted' }), refusedPlainly);
    await assert.rejects(store.createSchool(db, { id: 'sch-short', fields: FIELDS, createdBy: 'platform' }), refusedPlainly);
    await assert.rejects(store.createSchool(db, { id: ID, fields: { ...FIELDS, grades: ['6'] }, createdBy: 'platform' }), refusedPlainly);
    await assert.rejects(store.createSchool(db, { id: ID, fields: { ...FIELDS, status: 'closed' }, createdBy: 'platform' }), refusedPlainly, 'a new school is always active');
    await assert.rejects(store.createSchool(db, { id: ID, fields: FIELDS, createdBy: '' }), refusedPlainly);
    await assert.rejects(store.createSchool(db, { id: ID, fields: null, createdBy: 'platform' }), refusedPlainly);
    assert.deepEqual(touched, []);
  } finally {
    restore();
  }
});

test('only the two stores name the collection, and nothing else loads the school store', () => {
  const files = backendFiles();
  assert.ok(files.length > 300, `the backend was read (${files.length} files)`);
  const source = (file) => executableSource(readFileSync(path.join(repoRoot, file), 'utf8'));
  const naming = files.filter((file) => /["'`]schools["'`]/.test(source(file)));
  assert.deepEqual(naming, [OUTSIDE_ID_STORE_FILE, STORE_FILE]);
  const loading = files.filter((file) => file !== STORE_FILE && /schoolStore/.test(source(file)));
  assert.deepEqual(loading, [OUTSIDE_ID_STORE_FILE], 'only the outside-ids store loads it, to ask whether school records are on');
  assert.match(source(OUTSIDE_ID_STORE_FILE), /const \{ schoolRecordsOn \} = require\("\.\/schoolStore"\);/, 'and it takes nothing but the switch');
  assert.doesNotMatch(readFileSync(path.join(repoRoot, STORE_FILE), 'utf8'), /\bonCall\(|\bonRequest\(|\bonDocument\w*\(|\bonSchedule\(/, 'the store defines no function');
});
