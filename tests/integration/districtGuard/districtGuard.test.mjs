// THE DISTRICT GUARD AGAINST THE REAL DATABASE LIBRARY, IN THE EMULATOR
// (functions/lib/districtGuard.js; the server enforcement design, option C,
// step 1).
//
// The guard attaches to the database library's own methods, which is only
// safe while the library is layered the way the guard assumes. This holds
// that against the real library: every kind of read and write the backend
// makes is counted, EXACTLY ONCE (double counting shows here if anywhere),
// two requests at the same moment are kept apart, and work done outside a
// request is never counted inside one.
//
// WHAT READING THE LIBRARY FOUND (2026-12-10, held by the tests below):
//   - A document get goes through Firestore.getAll. A transaction reads
//     documents through its own reader (not getAll) and a query through
//     query._get (not Query.get): so getAll, Query.get and Transaction.get /
//     getAll each see a read exactly once.
//   - A reference's own writes, a transaction's and the bulk writer's all go
//     through WriteBatch. recursiveDelete deletes through the bulk writer, whose
//     batch EXTENDS WriteBatch: its deletes are seen, and counted apart as
//     recursiveDeleted (the lead's choice (b)); the call itself is noted by its
//     path with every id replaced ('grades/{id}').
//   - Every aggregate (count(), aggregate(), in a transaction or not)
//     runs through AggregateQuery._getResponse once per call; it is counted
//     there as aggregateQueries by collection, and its RESULT IS NEVER
//     INSPECTED. The library does not export AggregateQuery: the installer
//     passes db.collection(name).count().constructor. The collection is read
//     from the query's own options (parentPath, collectionId, allDescendants).
//
// PROVEN ON firebase-admin 12.7.0 and @google-cloud/firestore 7.11.6. The
// suite fails on any other version on purpose: re-run it on the new one, read
// what it says, and only then change the versions below. (The design: "held
// by emulator tests ... an upgrade re-runs them".)
//
//   npm run test:district-guard:emulator
//
// EMULATOR ONLY: a demo- project, and it stops if not pointed at the emulator.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD, DISTRICT_TENANCY, standInDistrictProfilesForTest, standInDistrictTenancyForTest } from '../../../functions/shared/districtTenancy.mjs';

const PROVEN_ON = Object.freeze({ 'firebase-admin': '12.7.0', '@google-cloud/firestore': '7.11.6' });

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-guard';
const HOST = process.env.FIRESTORE_EMULATOR_HOST;
assert.ok(HOST, 'This test runs only inside the Firestore emulator (npm run test:district-guard:emulator).');
assert.ok(/^demo-[a-z0-9-]+$/.test(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore, FieldValue } = functionsRequire('firebase-admin/firestore');
const library = functionsRequire('@google-cloud/firestore');
const guard = functionsRequire('./lib/districtGuard.js');
const db = getFirestore(initializeApp({ projectId: PROJECT }, 'district-guard-test'));
// Not exported by the library: taken from an aggregate it makes, as the real installer will.
const AGGREGATE_QUERY = db.collection('grades').count().constructor;

const D = 'tx-desoto';
const OTHER = 'north-district';
const SEED = {
  'grades/s1': { name: 'Ada', classId: 'c1', [DISTRICT_FIELD]: D },
  'grades/s1/responseDetail/r1': { answer: '2' },
  'grades/s2': { name: 'Ben', classId: 'c2', [DISTRICT_FIELD]: OTHER },
  'grades/s3': { name: 'Cy', classId: 'c2' },
  'grades/s4': { name: 'Dee', classId: 'c3', [DISTRICT_FIELD]: D },
  'grades/s4/responseDetail/r1': { answer: '4' },
  'grades/s5': { name: 'Eli', classId: 'c3', [DISTRICT_FIELD]: D },
  'grades/s6': { name: 'Fay', classId: 'c3', [DISTRICT_FIELD]: D },
  'grades/s7': { name: 'Gus', classId: 'c4', [DISTRICT_FIELD]: D },
  'grades/s7/responseDetail/r1': { answer: '7' },
  'classes/c1': { name: 'Period 1', room: 'B', [DISTRICT_FIELD]: D },
  'classes/c2': { name: 'Period 2', room: 'A' },
  'assignments/a1': { title: 'Lines', [DISTRICT_FIELD]: D },
  'assignments/a2': { title: 'Slopes', [DISTRICT_FIELD]: D },
  'platformFlags/flags': { maintenance: false },
};
const seed = async () => {
  const response = await fetch(`http://${HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  assert.equal(response.status, 200);
  const batch = db.batch();
  Object.entries(SEED).forEach(([documentPath, data]) => batch.set(db.doc(documentPath), data));
  await batch.commit();
};

test.before(async () => {
  // Seeded before the guard is attached: nothing here is counted anywhere.
  await seed();
  assert.equal(guard.installDistrictGuard({ firestore: library, classify: await guard.loadDistrictClassify(), aggregateQuery: AGGREGATE_QUERY }), true);
});
test.after(() => guard.uninstallDistrictGuardForTest());

test('the library is the version the guard was proven on, and the Admin SDK hands out the very classes the guard attaches to', () => {
  const versionOf = (name) => JSON.parse(fs.readFileSync(path.join(repoRoot, 'functions/node_modules', name, 'package.json'), 'utf8')).version;
  Object.entries(PROVEN_ON).forEach(([name, version]) => assert.equal(versionOf(name), version, `${name} is ${versionOf(name)}: re-run this suite on it and update PROVEN_ON (see the top of this file)`));
  const admin = functionsRequire('firebase-admin/firestore');
  ['Firestore', 'Query', 'Transaction', 'WriteBatch'].forEach((name) => assert.equal(admin[name], library[name], name));
});

test('every kind of read and write in one request is counted, each exactly once', async () => {
  const summary = await guard.runWithDistrictRequest({ district: D, name: 'everyKind' }, async () => {
    // A document get (it goes through Firestore.getAll).
    await db.doc('grades/s1').get();
    // A query with where, orderBy and limit: s2 (another district) and s3 (unstamped).
    await db.collection('grades').where('classId', '==', 'c2').orderBy('name').limit(5).get();
    // A record under a parent read in this request, and one under a parent that was not.
    await db.doc('grades/s1/responseDetail/r1').get();
    await db.doc('grades/s4/responseDetail/r1').get();
    // A batched read, with a record that does not exist.
    await db.getAll(db.doc('grades/s5'), db.doc('grades/nobody'));
    // A transaction: a document, a query, and an update of what it read.
    await db.runTransaction(async (transaction) => {
      await transaction.get(db.doc('classes/c1'));
      await transaction.get(db.collection('classes').where('room', '==', 'A').limit(1));
      transaction.update(db.doc('classes/c1'), { room: 'C' });
    });
    // A batch: an update of a record read, a delete of one not read.
    await db.batch().update(db.doc('grades/s1'), { seen: true }).delete(db.doc('grades/s6')).commit();
    // A reference's own writes: update after a read, set and delete blind, a create.
    await db.doc('grades/s2').update({ seen: true });
    await db.doc('assignments/a1').set({ title: 'Lines 2' });
    await db.doc('assignments/new-one').create({ title: 'New' });
    await db.doc('assignments/a2').delete();
    // A recursive delete of a record and what is under it.
    await db.recursiveDelete(db.doc('grades/s7'));
    // The platform's own: not a district's.
    await db.doc('platformFlags/flags').get();
    // Aggregates: a count, an aggregate under a parent, a count across a collection group, one in a
    // transaction, and the platform's own.
    assert.equal((await db.collection('grades').where('classId', '==', 'c3').count().get()).data().count, 2);
    await db.collection('grades/s1/responseDetail').aggregate({ answers: library.AggregateField.count() }).get();
    await db.collectionGroup('responseDetail').count().get();
    await db.runTransaction(async (transaction) => { await transaction.get(db.collection('classes').count()); });
    await db.collection('platformFlags').count().get();
    return guard.currentRequestSummary();
  });
  assert.deepEqual(summary, {
    name: 'everyKind',
    district: D,
    reads: {
      byCollection: {
        grades: { sameDistrict: 2, otherDistrict: 1, unstamped: 1, missing: 1 },
        classes: { sameDistrict: 1, unstamped: 1 },
      },
      parentChecked: 1,
      parentUnchecked: 1,
    },
    writes: {
      byCollection: {
        classes: { writeAfterRead: 1 },
        grades: { writeAfterRead: 2, blindWrite: 1, recursiveDeleted: 1 },
        assignments: { blindWrite: 2, created: 1 },
        'grades/{id}/responseDetail': { recursiveDeleted: 1 },
      },
    },
    notADistricts: 2,
    noDistrict: 0,
    recursiveDeletes: { 'grades/{id}': 1 },
    aggregateQueries: { grades: 1, 'grades/{id}/responseDetail': 1, '*/responseDetail': 1, classes: 1 },
    guardErrors: 0,
  });
  // And the writes happened: the guard changed nothing.
  const [s1, s6, a2, created, s7, r7] = await db.getAll(db.doc('grades/s1'), db.doc('grades/s6'), db.doc('assignments/a2'), db.doc('assignments/new-one'), db.doc('grades/s7'), db.doc('grades/s7/responseDetail/r1'));
  assert.deepEqual([s1.get('seen'), s6.exists, a2.exists, created.exists, s7.exists, r7.exists], [true, false, false, true, false, false]);
});

test('a result through the guard is exactly the result without it', async () => {
  await seed();
  const read = async () => {
    const [one] = await db.getAll(db.doc('grades/s1'));
    const query = await db.collection('grades').where('classId', '==', 'c3').orderBy('name').get();
    return { one: [one.id, one.exists, one.data(), one.updateTime.toMillis()], query: query.docs.map((doc) => [doc.id, doc.data()]) };
  };
  const inside = await guard.runWithDistrictRequest({ district: D, name: 'same' }, read);
  guard.uninstallDistrictGuardForTest();
  const without = await read();
  guard.installDistrictGuard({ firestore: library, classify: await guard.loadDistrictClassify(), aggregateQuery: AGGREGATE_QUERY });
  assert.deepEqual(inside, without);
});

test('two requests at the same moment, of two districts, are kept apart', async () => {
  await seed();
  const tick = () => new Promise((resolve) => { setImmediate(resolve); });
  const run = (district, paths) => guard.runWithDistrictRequest({ district, name: district }, async () => {
    for (const documentPath of paths) {
      // eslint-disable-next-line no-await-in-loop
      await tick();
      // eslint-disable-next-line no-await-in-loop
      await db.doc(documentPath).get();
    }
    await db.doc(paths[0]).update({ touched: FieldValue.increment(1) });
    return guard.currentRequestSummary();
  });
  const [ours, theirs] = await Promise.all([
    run(D, ['grades/s1', 'grades/s4', 'grades/s5']),
    run(OTHER, ['grades/s2', 'grades/s3']),
  ]);
  assert.deepEqual([ours.district, ours.reads.byCollection, ours.writes.byCollection], [D, { grades: { sameDistrict: 3 } }, { grades: { writeAfterRead: 1 } }]);
  assert.deepEqual([theirs.district, theirs.reads.byCollection, theirs.writes.byCollection], [OTHER, { grades: { sameDistrict: 1, unstamped: 1 } }, { grades: { writeAfterRead: 1 } }]);
});

test('work done outside a request is never counted inside one', async () => {
  await seed();
  const before = guard.outsideAnyRequest();
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  const inside = guard.runWithDistrictRequest({ district: D, name: 'waiting' }, async () => {
    await db.doc('grades/s1').get();
    await gate;
    return guard.currentRequestSummary();
  });
  // While the request waits, work outside any request: three reads and a write.
  await db.getAll(db.doc('grades/s2'), db.doc('grades/s3'));
  await db.collection('classes').limit(1).get();
  await db.doc('grades/s4').update({ outside: true });
  await db.collection('grades').count().get();
  release();
  const summary = await inside;
  assert.deepEqual([summary.reads.byCollection, summary.writes.byCollection], [{ grades: { sameDistrict: 1 } }, {}]);
  const after = guard.outsideAnyRequest();
  assert.deepEqual([after.reads - before.reads, after.writes - before.writes, after.aggregateQueries - before.aggregateQueries], [3, 1, 1]);
  assert.deepEqual(summary.aggregateQueries, {});
  assert.equal(guard.currentRequestSummary(), null);
});

test('a guard that fails inside breaks nothing: every read and write still works and returns what it would have', async () => {
  await seed();
  guard.uninstallDistrictGuardForTest();
  guard.installDistrictGuard({ firestore: library, classify: () => { throw new Error('the guard broke'); }, aggregateQuery: AGGREGATE_QUERY });
  try {
    const summary = await guard.runWithDistrictRequest({ district: D, name: 'broken' }, async () => {
      const one = await db.doc('grades/s1').get();
      assert.equal(one.get('name'), 'Ada');
      const query = await db.collection('grades').where('classId', '==', 'c3').orderBy('name').get();
      assert.deepEqual(query.docs.map((doc) => doc.id), ['s4', 's5', 's6']);
      const [five] = await db.getAll(db.doc('grades/s5'));
      assert.equal(five.get('name'), 'Eli');
      await db.runTransaction(async (transaction) => {
        assert.equal((await transaction.get(db.doc('classes/c1'))).get('room'), 'B');
        transaction.update(db.doc('classes/c1'), { room: 'D' });
      });
      await db.batch().update(db.doc('grades/s1'), { broken: true }).commit();
      await db.doc('assignments/a1').set({ title: 'Still written' });
      await db.recursiveDelete(db.doc('grades/s7'));
      return guard.currentRequestSummary();
    });
    assert.ok(summary.guardErrors > 0, 'the failures were counted');
    const [s1, c1, a1, s7] = await db.getAll(db.doc('grades/s1'), db.doc('classes/c1'), db.doc('assignments/a1'), db.doc('grades/s7'));
    assert.deepEqual([s1.get('broken'), c1.get('room'), a1.get('title'), s7.exists], [true, 'D', 'Still written', false]);
  } finally {
    guard.uninstallDistrictGuardForTest();
    guard.installDistrictGuard({ firestore: library, classify: await guard.loadDistrictClassify(), aggregateQuery: AGGREGATE_QUERY });
  }
});

// R2's two switches off, as this was measured: with requestDistrictFromAccount on, a trigger runs only for a record
// naming a district the server knows, and only when its class gives that district (the as-shipped check below).
const R2_OFF = { issueDistrictClaim: false, requestDistrictFromAccount: false };
const readUnderRequest = async () => {
  await db.doc('grades/s1').get();
  await db.collection('grades').where('classId', '==', 'c2').get();
  return guard.currentRequestSummary();
};

test('a handler under the request wrapper is counted under its own name and district (functions/lib/districtRequest.js), R2\'s switches off', async () => {
  await seed();
  const { withCallerDistrict, withRecordDistrict, withEachDistrict } = functionsRequire('./lib/districtRequest.js');
  const read = readUnderRequest;
  const restoreSwitches = standInDistrictTenancyForTest(R2_OFF);
  try {
    const called = await withCallerDistrict('loadGrade', read)({ auth: { uid: 't-1', token: { [DISTRICT_FIELD]: D } }, data: {} });
    assert.deepEqual([called.name, called.district, called.reads.byCollection], ['loadGrade', D, { grades: { sameDistrict: 1, otherDistrict: 1, unstamped: 1 } }]);
    const [after] = await db.getAll(db.doc('grades/s2'));
    const woken = await withRecordDistrict('onGrade', read)({ data: { before: after, after }, params: { studentId: 's2' } });
    assert.deepEqual([woken.name, woken.district, woken.reads.byCollection], ['onGrade', OTHER, { grades: { sameDistrict: 1, otherDistrict: 1, unstamped: 1 } }]);
    const nightly = [];
    // A job's pass runs only for a district the server knows: the made-up other district is stood in.
    const restoreProfiles = standInDistrictProfilesForTest({ [OTHER]: { name: 'North District', shortName: 'North', state: 'TX' } });
    try {
      await withEachDistrict('nightly', () => [D, OTHER], async () => { nightly.push(await read()); })({});
    } finally {
      restoreProfiles();
    }
    assert.deepEqual(nightly.map((summary) => [summary.name, summary.district, summary.reads.byCollection]), [
      ['nightly', D, { grades: { sameDistrict: 1, otherDistrict: 1, unstamped: 1 } }],
      ['nightly', OTHER, { grades: { sameDistrict: 1, otherDistrict: 1, unstamped: 1 } }],
    ]);
  } finally {
    restoreSwitches();
  }
  assert.equal(guard.currentRequestSummary(), null);
});

test('as shipped (R2), one district: a callable and a trigger whose class gives its district are counted as before; one whose class names none is that district\'s, and does not run once a second is known', async () => {
  assert.deepEqual([DISTRICT_TENANCY.issueDistrictClaim, DISTRICT_TENANCY.requestDistrictFromAccount], [true, true], 'as shipped: R2 on');
  await seed();
  const { withCallerDistrict, withRecordDistrict, standInRecordAnchorReaderForTest, standInActiveRecordIdsForTest } = functionsRequire('./lib/districtRequest.js');
  // The wrapper reads a trigger's class through the default app, which this file does not make: it is given this
  // file's database. The read is the wrapper's, outside the handler's request, so it is counted in no request.
  const restoreAnchors = standInRecordAnchorReaderForTest(async (where) => {
    const snapshot = await db.doc(where).get();
    return snapshot.exists ? snapshot.data() : null;
  });
  let active = [];
  const restoreActive = standInActiveRecordIdsForTest(async () => active);
  try {
    await asShippedOneDistrict(withCallerDistrict, withRecordDistrict, () => { active = [D, 'a-second-district']; });
  } finally {
    restoreActive();
    restoreAnchors();
  }
  assert.equal(guard.currentRequestSummary(), null);
});
const asShippedOneDistrict = async (withCallerDistrict, withRecordDistrict, aSecondIsKnown) => {
  // A sign-in carrying its district label: nothing is read, the request is that district's, as before.
  const called = await withCallerDistrict('loadGrade', readUnderRequest)({ auth: { uid: 't-1', token: { [DISTRICT_FIELD]: D } }, data: {} });
  assert.deepEqual([called.name, called.district, called.reads.byCollection], ['loadGrade', D, { grades: { sameDistrict: 1, otherDistrict: 1, unstamped: 1 } }]);
  // grades/s1: its class c1 carries this district. The trigger runs, counted as before.
  const [one] = await db.getAll(db.doc('grades/s1'));
  const woken = await withRecordDistrict('onGrade', readUnderRequest)({ data: { before: one, after: one }, params: { studentId: 's1' } });
  assert.deepEqual([woken.name, woken.district, woken.reads.byCollection], ['onGrade', D, { grades: { sameDistrict: 1, otherDistrict: 1, unstamped: 1 } }]);
  // grades/s3: no district, and its class c2 has none (a class the backfill has not stamped): that one district's while
  // it is the only one known, so the trigger runs, counted as before.
  const [three] = await db.getAll(db.doc('grades/s3'));
  const alone = await withRecordDistrict('onGrade', readUnderRequest)({ data: { before: three, after: three }, params: { studentId: 's3' } });
  assert.deepEqual([alone.name, alone.district, alone.reads.byCollection], ['onGrade', D, { grades: { sameDistrict: 1, otherDistrict: 1, unstamped: 1 } }]);
  // Once a second is known it does not run, and nothing is counted.
  aSecondIsKnown();
  let ran = false;
  const skipped = await withRecordDistrict('onGrade', async () => { ran = true; return readUnderRequest(); })({ data: { before: three, after: three }, params: { studentId: 's3' } });
  assert.deepEqual([skipped, ran], [undefined, false], 'no class gives its district, and two are known: the trigger did not run');
};

// A READ THAT DOES NOT SELECT THE DISTRICT FIELD (the lead's decision of 2026-12-11,
// docs/plans/2026-12-11-jobs-walk-their-own-district.md, decision 6): its records come back without
// the field whatever they hold, so they are counted as notSelected, never as unstamped. Held against the
// real library: where a query keeps its select(), and getAll's and a transaction's fieldMask.
test('a read that leaves the district field out is counted as notSelected; one that selects it is counted as usual', async () => {
  await seed();
  const summary = await guard.runWithDistrictRequest({ district: D, name: 'masked' }, async () => {
    // select() of other fields: s1 (this district), s2 (another), s3 (none).
    await db.collection('grades').where('name', 'in', ['Ada', 'Ben', 'Cy']).select('name', 'classId').get();
    // select() of nothing: the ids alone.
    await db.collection('classes').where('name', '==', 'Period 1').select().get();
    // A field mask on a batched read, by name and by FieldPath, and in a transaction.
    await db.getAll(db.doc('grades/s4'), { fieldMask: ['name'] });
    await db.runTransaction(async (transaction) => {
      await transaction.getAll(db.doc('grades/s5'), { fieldMask: [new library.FieldPath('classId')] });
      await transaction.get(db.collection('assignments').where('title', '==', 'Lines').select('title'));
    });
    // The district selected: counted as usual (s1 this district, s2 another).
    await db.collection('grades').where('name', 'in', ['Ada', 'Ben']).select('district', 'name').get();
    await db.getAll(db.doc('grades/s3'), { fieldMask: ['district', 'name'] });
    await db.getAll(db.doc('classes/c1'), { fieldMask: [new library.FieldPath('district')] });
    return guard.currentRequestSummary();
  });
  assert.deepEqual(summary.reads.byCollection, {
    grades: { notSelected: 5, sameDistrict: 1, otherDistrict: 1, unstamped: 1 },
    classes: { notSelected: 1, sameDistrict: 1 },
    assignments: { notSelected: 1 },
  });
  assert.equal(summary.guardErrors, 0);
});
