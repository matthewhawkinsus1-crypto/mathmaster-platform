// THE DISTRICT GUARD, COUNTING ONLY (functions/lib/districtGuard.js; the
// server enforcement design, option C, step 1). The pure parts, on small fakes
// of the four database classes it attaches to: what it counts, the summary's
// shape, that the summary never names a record's id, that it never throws and
// never changes a result, and that nothing under functions/ loads it yet.
// tests/integration/districtGuard holds the same against the real library.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD, placeIsStamped } from '../../functions/shared/districtTenancy.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const guard = require('../../functions/lib/districtGuard.js');
const { currentRequestSummary, installDistrictGuard, loadDistrictClassify, outsideAnyRequest, runWithDistrictRequest, uninstallDistrictGuardForTest } = guard;

// ---- Small fakes of the library's four classes: enough to be read through and written through. ----
const snapshot = (documentPath, data) => ({ ref: { path: documentPath }, exists: data !== null, get: (field) => (data === null ? undefined : data[field]) });
const makeLibrary = (documents) => {
  const read = (documentPath) => snapshot(documentPath, Object.hasOwn(documents, documentPath) ? documents[documentPath] : null);
  class WriteBatch {
    constructor() { this.ops = []; }
    set(ref) { this.ops.push(['set', ref.path]); return this; }
    update(ref) { this.ops.push(['update', ref.path]); return this; }
    create(ref) { this.ops.push(['create', ref.path]); return this; }
    delete(ref) { this.ops.push(['delete', ref.path]); return this; }
  }
  class Query {
    constructor(paths) { this.paths = paths; }
    // As the real library: get() runs _get(); a transaction reads a query through _get(), not get().
    async get() { return this._get(); }
    async _get() { return { docs: this.paths.map(read), size: this.paths.length }; }
  }
  // As the real library: getAll's last argument may be its options ({ fieldMask }), not a reference.
  const refsOf = (args) => args.filter((entry) => entry && 'path' in entry);
  class Transaction {
    async get(refOrQuery) { return refOrQuery instanceof Query ? refOrQuery._get() : read(refOrQuery.path); }
    async getAll(...refs) { return refsOf(refs).map((ref) => read(ref.path)); }
  }
  class Firestore {
    async getAll(...refs) { return refsOf(refs).map((ref) => read(ref.path)); }
    async recursiveDelete(ref) {
      const batch = new WriteBatch();
      Object.keys(documents).filter((documentPath) => documentPath === ref.path || documentPath.startsWith(`${ref.path}/`)).forEach((documentPath) => batch.delete({ path: documentPath }));
      await Promise.resolve();
      return batch;
    }
  }
  // The library does not export this class; the installer passes it.
  class AggregateQuery {
    constructor(parentSegments, collectionId, allDescendants = false) {
      this._query = { _queryOptions: { parentPath: { segments: parentSegments }, collectionId, allDescendants } };
    }
    async _getResponse() { return { result: { count: 3 } }; }
    async get() { return this._getResponse(); }
  }
  return { Firestore, Query, Transaction, WriteBatch, AggregateQuery };
};
/** Install on a fake library, passing its AggregateQuery as the real installer will. */
const install = (lib, classifyWith = classify) => installDistrictGuard({ firestore: lib, classify: classifyWith, aggregateQuery: lib.AggregateQuery });
const ref = (documentPath) => ({ path: documentPath });

const DISTRICT = 'tx-desoto';
// Ids that must never appear in a summary.
const IDS = ['STU-SECRET-7731', 'STU-SECRET-8842', 'STU-SECRET-9953', 'CLS-SECRET-1', 'NOTE-SECRET-2'];
const DOCUMENTS = {
  [`grades/${IDS[0]}`]: { name: 'Ada', [DISTRICT_FIELD]: DISTRICT },
  [`grades/${IDS[1]}`]: { name: 'Ben', [DISTRICT_FIELD]: 'north-district' },
  [`grades/${IDS[2]}`]: { name: 'Cy' },
  [`grades/${IDS[0]}/responseDetail/${IDS[4]}`]: { answer: '2' },
  [`grades/${IDS[1]}/responseDetail/${IDS[4]}`]: { answer: '3' },
  [`classes/${IDS[3]}`]: { name: 'Period 1', [DISTRICT_FIELD]: DISTRICT },
  'pathQuestionBank/q-1': { prompt: 'The platform\'s own' },
  'settings/classSchedule': { bells: [] },
};
let library;
const classify = (collection) => placeIsStamped(collection);
const fresh = () => {
  uninstallDistrictGuardForTest();
  library = makeLibrary(DOCUMENTS);
  assert.equal(install(library), true);
  return { db: new library.Firestore(), WriteBatch: library.WriteBatch, Query: library.Query, Transaction: library.Transaction, AggregateQuery: library.AggregateQuery };
};
test.after(() => uninstallDistrictGuardForTest());

test('it counts each kind of read: this district, another, none, missing; under a parent, checked or not; the platform\'s apart', async () => {
  const { db, Query } = fresh();
  const summary = await runWithDistrictRequest({ district: DISTRICT, name: 'loadThing' }, async () => {
    await db.getAll(ref(`grades/${IDS[1]}/responseDetail/${IDS[4]}`)); // parent not yet read
    await db.getAll(ref(`grades/${IDS[0]}`), ref(`grades/${IDS[1]}`), ref(`grades/${IDS[2]}`), ref('grades/nobody'));
    await new Query([`grades/${IDS[0]}/responseDetail/${IDS[4]}`, `classes/${IDS[3]}`]).get(); // parent read by now
    await db.getAll(ref('pathQuestionBank/q-1'), ref('settings/classSchedule'), ref(`districts/${DISTRICT}`));
    return currentRequestSummary();
  });
  assert.deepEqual(summary, {
    name: 'loadThing', district: DISTRICT,
    reads: { byCollection: { grades: { sameDistrict: 1, otherDistrict: 1, unstamped: 1, missing: 1 }, classes: { sameDistrict: 1 } }, parentChecked: 1, parentUnchecked: 1 },
    writes: { byCollection: {} }, notADistricts: 3, noDistrict: 0, recursiveDeletes: {}, aggregateQueries: {}, guardErrors: 0,
  });
});

// A read whose own projection leaves the district field out comes back without it, whatever the
// record holds: counted as notSelected, never as unstamped (the lead's decision of 2026-12-11).
test('a read that does not select the district field is counted as notSelected, not unstamped; one that selects it is counted as usual', async () => {
  const { db, Query, Transaction } = fresh();
  const selecting = (paths, fields) => Object.assign(new Query(paths), { _queryOptions: { projection: { fields: fields.map((fieldPath) => ({ fieldPath })) } } });
  const summary = await runWithDistrictRequest({ district: DISTRICT, name: 'masked' }, async () => {
    // select('name'): the district left out (one of this district, one of another, one with none).
    await selecting([`grades/${IDS[0]}`, `grades/${IDS[1]}`, `grades/${IDS[2]}`], ['name']).get();
    // select(): only the id.
    await selecting([`classes/${IDS[3]}`], ['__name__']).get();
    // getAll with a field mask that leaves it out, by name and by FieldPath, in a transaction too.
    await db.getAll(ref(`grades/${IDS[0]}`), { fieldMask: ['name'] });
    await new Transaction().getAll(ref(`grades/${IDS[1]}`), { fieldMask: [{ formattedName: 'name' }] });
    await new Transaction().get(selecting([`grades/${IDS[2]}`], ['name']));
    // Selected: counted as usual.
    await selecting([`grades/${IDS[0]}`, `grades/${IDS[1]}`], ['district', 'name']).get();
    await db.getAll(ref(`grades/${IDS[2]}`), { fieldMask: ['district'] });
    return currentRequestSummary();
  });
  assert.deepEqual(summary.reads.byCollection, {
    grades: { notSelected: 6, sameDistrict: 1, otherDistrict: 1, unstamped: 1 },
    classes: { notSelected: 1 },
  });
});

test('it counts each kind of write: after a read, blind, created; a transaction\'s reads and a recursive delete\'s deletes', async () => {
  const { db, WriteBatch, Transaction, Query } = fresh();
  const summary = await runWithDistrictRequest({ district: DISTRICT, name: 'saveThing' }, async () => {
    const transaction = new Transaction();
    await transaction.get(ref(`grades/${IDS[0]}`));
    await transaction.get(new Query([`classes/${IDS[3]}`]));
    await transaction.getAll(ref(`grades/${IDS[2]}`));
    new WriteBatch()
      .update(ref(`grades/${IDS[0]}`)) // read in this request
      .set(ref(`grades/${IDS[1]}`)) // not read: blind
      .delete(ref(`grades/${IDS[0]}/responseDetail/${IDS[4]}`)) // under a parent that was read
      .create(ref('grades/new-one'))
      .set(ref('platformFlags/flags'));
    await db.recursiveDelete(ref(`grades/${IDS[1]}`));
    return currentRequestSummary();
  });
  assert.deepEqual(summary.reads.byCollection, { grades: { sameDistrict: 1, unstamped: 1 }, classes: { sameDistrict: 1 } });
  assert.deepEqual(summary.writes.byCollection, {
    grades: { writeAfterRead: 1, blindWrite: 1, created: 1, recursiveDeleted: 1 },
    'grades/{id}/responseDetail': { writeAfterRead: 1, recursiveDeleted: 1 },
  });
  assert.deepEqual(summary.recursiveDeletes, { 'grades/{id}': 1 });
  assert.equal(summary.notADistricts, 1);
});

test('THE SUMMARY NEVER NAMES A RECORD\'S ID, whatever was read or written', async () => {
  const { db, WriteBatch, Query } = fresh();
  const summary = await runWithDistrictRequest({ district: DISTRICT, name: 'everything' }, async () => {
    await db.getAll(...Object.keys(DOCUMENTS).map(ref));
    await new Query(Object.keys(DOCUMENTS)).get();
    Object.keys(DOCUMENTS).forEach((documentPath) => new WriteBatch().set(ref(documentPath)).delete(ref(documentPath)));
    await db.recursiveDelete(ref(`grades/${IDS[0]}`));
    return currentRequestSummary();
  });
  const text = JSON.stringify(summary);
  IDS.forEach((id) => assert.equal(text.includes(id), false, `${id} appears in the summary`));
  assert.ok(summary.reads.byCollection.grades && summary.writes.byCollection.grades, 'it did count them');
});

test('a request with no district is counted under noDistrict; work outside any request is counted process-wide only', async () => {
  const { db, WriteBatch } = fresh();
  const summary = await runWithDistrictRequest({ district: null, name: 'scheduledJob' }, async () => {
    await db.getAll(ref(`grades/${IDS[0]}`), ref('pathQuestionBank/q-1'));
    new WriteBatch().set(ref(`grades/${IDS[0]}`));
    return currentRequestSummary();
  });
  assert.deepEqual([summary.district, summary.noDistrict, summary.notADistricts, summary.reads.byCollection, summary.writes.byCollection], [null, 2, 1, {}, {}]);
  assert.equal(currentRequestSummary(), null, 'outside a request there is no summary');
  await db.getAll(ref(`grades/${IDS[0]}`), ref(`grades/${IDS[1]}`));
  new WriteBatch().delete(ref(`grades/${IDS[2]}`));
  await new library.AggregateQuery([], 'grades').get();
  assert.deepEqual(outsideAnyRequest(), { reads: 2, writes: 1, aggregateQueries: 1, guardErrors: 0 });
});

test('a call inside a request keeps the outer request; two requests at once do not mix', async () => {
  const { db } = fresh();
  const tick = () => new Promise((resolve) => { setImmediate(resolve); });
  const work = (district, paths) => runWithDistrictRequest({ district, name: district }, async () => {
    for (const documentPath of paths) {
      // eslint-disable-next-line no-await-in-loop
      await tick();
      // eslint-disable-next-line no-await-in-loop
      await db.getAll(ref(documentPath));
    }
    const inner = await runWithDistrictRequest({ district: 'someone-else', name: 'inner' }, async () => currentRequestSummary());
    assert.equal(inner.name, district, 'the nested call kept the outer request');
    return currentRequestSummary();
  });
  const [one, two] = await Promise.all([work(DISTRICT, [`grades/${IDS[0]}`, `grades/${IDS[1]}`]), work('north-district', [`grades/${IDS[1]}`, `grades/${IDS[2]}`, 'grades/nobody'])]);
  assert.deepEqual(one.reads.byCollection, { grades: { sameDistrict: 1, otherDistrict: 1 } });
  assert.deepEqual(two.reads.byCollection, { grades: { sameDistrict: 1, unstamped: 1, missing: 1 } });
});

test('IT NEVER THROWS AND NEVER CHANGES A RESULT: the same objects come back; a failing classify breaks nothing', async () => {
  const plainLibrary = makeLibrary(DOCUMENTS);
  const plainDb = new plainLibrary.Firestore();
  const expected = await plainDb.getAll(ref(`grades/${IDS[0]}`), ref('grades/nobody'));
  const { db, WriteBatch } = fresh();
  const result = await runWithDistrictRequest({ district: DISTRICT }, () => db.getAll(ref(`grades/${IDS[0]}`), ref('grades/nobody')));
  assert.equal(JSON.stringify(result), JSON.stringify(expected));
  const batch = new WriteBatch();
  assert.equal(runWithDistrictRequest({ district: DISTRICT }, () => batch.set(ref(`grades/${IDS[0]}`))), batch, 'a write returns the very batch');
  // The same snapshot object the library made comes back.
  const made = snapshot('grades/x', { a: 1 });
  library.Firestore.prototype.getAll = undefined;
  uninstallDistrictGuardForTest();
  const own = makeLibrary(DOCUMENTS);
  const madeList = [made];
  const madeQueryResult = { docs: [made], size: 1 };
  own.Firestore.prototype.getAll = async () => madeList;
  own.Query.prototype.get = async () => madeQueryResult;
  install(own);
  const back = await runWithDistrictRequest({ district: DISTRICT }, () => new own.Firestore().getAll(ref('grades/x')));
  assert.equal(back, madeList, 'the very array the library returned');
  assert.equal(back[0], made, 'holding the very snapshot');
  assert.equal(await runWithDistrictRequest({ district: DISTRICT }, () => new own.Query([]).get()), madeQueryResult, 'the very query result');
  // A library error reaches the caller unchanged; the guard adds none.
  own.Query.prototype.get = undefined;
  uninstallDistrictGuardForTest();
  const failing = makeLibrary(DOCUMENTS);
  const failure = new Error('deadline exceeded');
  failing.Query.prototype.get = async () => { throw failure; };
  install(failing);
  await assert.rejects(runWithDistrictRequest({ district: DISTRICT }, () => new failing.Query([]).get()), (error) => error === failure);
  // A classify that throws: every call still works; the failures are counted, never thrown.
  uninstallDistrictGuardForTest();
  const broken = makeLibrary(DOCUMENTS);
  install(broken, () => { throw new Error('classify broke'); });
  const summary = await runWithDistrictRequest({ district: DISTRICT, name: 'broken' }, async () => {
    const read = await new broken.Firestore().getAll(ref(`grades/${IDS[0]}`), ref(`grades/${IDS[1]}`));
    assert.equal(read.length, 2);
    const written = new broken.WriteBatch().set(ref(`grades/${IDS[0]}`)).delete(ref(`grades/${IDS[0]}`));
    assert.deepEqual(written.ops, [['set', `grades/${IDS[0]}`], ['delete', `grades/${IDS[0]}`]]);
    await new broken.Transaction().get(ref(`grades/${IDS[0]}`));
    return currentRequestSummary();
  });
  assert.equal(summary.guardErrors, 5);
  // A snapshot the guard cannot read is counted as an error, and returned as it was.
  uninstallDistrictGuardForTest();
  const odd = makeLibrary(DOCUMENTS);
  const strange = { ref: { path: `grades/${IDS[0]}` }, exists: true, get: () => { throw new Error('cannot read'); } };
  odd.Firestore.prototype.getAll = async () => [strange];
  install(odd);
  const [same] = await runWithDistrictRequest({ district: DISTRICT }, async () => {
    const value = await new odd.Firestore().getAll(ref('x/y'));
    assert.equal(currentRequestSummary().guardErrors, 1);
    return value;
  });
  assert.equal(same, strange);
});

test('it attaches once, to exactly these methods, and comes off cleanly', () => {
  uninstallDistrictGuardForTest();
  const own = makeLibrary(DOCUMENTS);
  const before = {
    getAll: own.Firestore.prototype.getAll, recursiveDelete: own.Firestore.prototype.recursiveDelete, query: own.Query.prototype.get,
    txGet: own.Transaction.prototype.get, txGetAll: own.Transaction.prototype.getAll,
    set: own.WriteBatch.prototype.set, update: own.WriteBatch.prototype.update, create: own.WriteBatch.prototype.create, delete: own.WriteBatch.prototype.delete,
    aggregate: own.AggregateQuery.prototype._getResponse,
  };
  assert.equal(install(own), true);
  const wrapped = own.Firestore.prototype.getAll;
  assert.notEqual(wrapped, before.getAll);
  assert.notEqual(own.AggregateQuery.prototype._getResponse, before.aggregate);
  assert.equal(install(own), false, 'a second call is a no-op');
  assert.equal(own.Firestore.prototype.getAll, wrapped, 'not wrapped twice');
  uninstallDistrictGuardForTest();
  assert.deepEqual({
    getAll: own.Firestore.prototype.getAll, recursiveDelete: own.Firestore.prototype.recursiveDelete, query: own.Query.prototype.get,
    txGet: own.Transaction.prototype.get, txGetAll: own.Transaction.prototype.getAll,
    set: own.WriteBatch.prototype.set, update: own.WriteBatch.prototype.update, create: own.WriteBatch.prototype.create, delete: own.WriteBatch.prototype.delete,
    aggregate: own.AggregateQuery.prototype._getResponse,
  }, before);
  // A library without one of the methods: it refuses to attach rather than attach in part.
  const missing = makeLibrary(DOCUMENTS);
  delete missing.Transaction.prototype.getAll;
  const untouched = missing.Firestore.prototype.getAll;
  assert.throws(() => install(missing), /no Transaction\.prototype\.getAll/);
  assert.equal(missing.Firestore.prototype.getAll, untouched, 'what it had attached before the failure is put back');
  assert.equal(install(makeLibrary(DOCUMENTS)), true, 'and it is not left half-installed');
  uninstallDistrictGuardForTest();
  // Without the AggregateQuery class (the library does not export it), it refuses to attach at all.
  assert.throws(() => installDistrictGuard({ firestore: makeLibrary(DOCUMENTS), classify }), /AggregateQuery class/);
});

test('its classify is the writers\' own rule, and its field is the district field', async () => {
  const loaded = await loadDistrictClassify();
  for (const name of ['grades', 'classes', 'assignments', 'pathQuestionBank', 'settings', 'disciplineStatus', 'districts', 'platformFlags']) {
    assert.equal(loaded(name), placeIsStamped(name), name);
  }
  assert.equal(guard.DISTRICT_FIELD, DISTRICT_FIELD);
});

// LOADED, NEVER INSTALLED. Since the first functions were wrapped
// (functions/lib/districtRequest.js), the guard MODULE is loaded at start by
// the wrappers, and only by them (since 2026-12-11 also the http function's,
// functions/lib/districtHttpRequest.js): that creates its AsyncLocalStorage and
// patches nothing. Attaching it to the database library is installDistrictGuard, and
// nothing under functions/ calls it.
const codeFilesUnder = (directory, found = []) => {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) codeFilesUnder(full, found);
    else if (/\.(c?js|mjs)$/.test(entry.name)) found.push(full);
  }
  return found;
};

test('LOADED, NEVER INSTALLED: only the request wrappers require the guard, and nothing under functions/ calls installDistrictGuard', () => {
  const requiring = [];
  const installing = [];
  for (const full of codeFilesUnder(path.join(repoRoot, 'functions'))) {
    if (full === path.join(repoRoot, 'functions/lib/districtGuard.js')) continue;
    // Code only: a comment may name either.
    const code = executableSource(fs.readFileSync(full, 'utf8'));
    if (/districtGuard/.test(code)) requiring.push(path.relative(repoRoot, full));
    if (/installDistrictGuard/.test(code)) installing.push(path.relative(repoRoot, full));
  }
  assert.deepEqual(requiring.sort(), ['functions/lib/districtHttpRequest.js', 'functions/lib/districtRequest.js'], 'the two wrappers alone load it');
  assert.deepEqual(installing, [], 'attaching the guard is a later step, the lead\'s decision');
});

test('LOADED, NEVER INSTALLED: loading the guard and the wrappers changes nothing in the database library', () => {
  const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
  const library = functionsRequire('@google-cloud/firestore');
  const aggregate = new library.Firestore({ projectId: 'demo-not-used' }).collection('x').count().constructor;
  const classes = { Firestore: library.Firestore, Query: library.Query, Transaction: library.Transaction, WriteBatch: library.WriteBatch, AggregateQuery: aggregate };
  const methods = () => Object.fromEntries(Object.entries(classes).flatMap(([name, Class]) => Object.getOwnPropertyNames(Class.prototype).map((key) => [`${name}.${key}`, Object.getOwnPropertyDescriptor(Class.prototype, key).value ?? Object.getOwnPropertyDescriptor(Class.prototype, key).get])));
  const before = methods();
  for (const file of ['functions/lib/districtGuard.js', 'functions/lib/districtRequest.js', 'functions/lib/districtHttpRequest.js']) delete functionsRequire.cache[path.join(repoRoot, file)];
  functionsRequire('./lib/districtRequest.js');
  functionsRequire('./lib/districtHttpRequest.js');
  const after = methods();
  assert.deepEqual(Object.keys(after), Object.keys(before));
  for (const key of Object.keys(before)) assert.equal(after[key], before[key], `${key} is the library's own`);
  // The methods the guard WOULD replace are among those compared.
  for (const key of ['Firestore.getAll', 'Query.get', 'Transaction.get', 'Transaction.getAll', 'WriteBatch.set', 'WriteBatch.update', 'WriteBatch.create', 'WriteBatch.delete', 'AggregateQuery._getResponse']) assert.ok(key in before, key);
});

test('an aggregate query is counted once per run, by collection, its result never looked at', async () => {
  const { AggregateQuery, Transaction } = fresh();
  const counted = new AggregateQuery([], 'grades');
  const before = await counted._getResponse.call(counted);
  const summary = await runWithDistrictRequest({ district: DISTRICT, name: 'counts' }, async () => {
    const result = await counted.get();
    assert.deepEqual(result, before, 'the result is what the library gave');
    await new AggregateQuery(['grades', IDS[0]], 'responseDetail').get();
    await new AggregateQuery([], 'players', true).get();
    await new AggregateQuery([], 'pathQuestionBank').get();
    await new Transaction().get.call({}, { path: 'x/y' }).catch(() => {});
    return currentRequestSummary();
  });
  assert.deepEqual(summary.aggregateQueries, { grades: 1, 'grades/{id}/responseDetail': 1, '*/players': 1 });
  assert.equal(summary.notADistricts, 1);
  assert.equal(JSON.stringify(summary).includes(IDS[0]), false, 'no id in an aggregate\'s collection');
  // An aggregate the guard cannot read the collection of is a guard error, and still runs.
  const odd = new AggregateQuery([], '');
  const result = await runWithDistrictRequest({ district: DISTRICT, name: 'odd' }, async () => {
    const value = await odd.get();
    assert.equal(currentRequestSummary().guardErrors, 1);
    return value;
  });
  assert.deepEqual(result, { result: { count: 3 } });
});
