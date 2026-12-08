// A DISTRICT'S VIEW OF THE DATABASE (functions/shared/districtScope.mjs)
//
// Nothing calls districtScope yet. These cases hold what it must do the day
// something does:
//   - in REPORT mode (the default) it changes nothing: queries are not
//     filtered, another district's document is counted and reported but
//     answered, and nothing is added to a record that is written;
//   - in ENFORCE mode two districts cannot read each other's documents;
//   - in both, a platform collection or one nobody has classified is a
//     mistake in the code, and stops at once.
// And it measures how much of the server still reaches a district's
// collection directly (reported, not yet a limit).

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DISTRICT_FIELD,
  DISTRICT_MATCH,
  DISTRICT_SCOPE_MODES,
  DistrictScopeError,
  districtMatch,
  districtScope,
} from '../../functions/shared/districtScope.mjs';
import { DISTRICT_COLLECTIONS, isDistrictCollection, tenancyScopeOf } from './tenancy/tenancyInventory.mjs';
import { directDistrictAccess } from './helpers/serverCollections.mjs';

// A database small enough to read: documents by path, equality filters only.
const createDb = (seed = {}) => {
  const documents = new Map(Object.entries(seed));
  const log = { queries: [], reads: [] };
  const snapshot = (path) => ({ exists: documents.has(path), ref: { path }, id: path.split('/').pop(), data: () => (documents.has(path) ? { ...documents.get(path) } : undefined) });
  const query = (name, filters) => ({
    where: (field, op, value) => { assert.equal(op, '=='); return query(name, [...filters, [field, value]]); },
    get: async () => {
      log.queries.push({ name, filters });
      const docs = [...documents.keys()]
        .filter((path) => path.startsWith(`${name}/`) && path.split('/').length === 2)
        .filter((path) => filters.every(([field, value]) => documents.get(path)[field] === value))
        .map(snapshot);
      return { docs, size: docs.length };
    },
  });
  return {
    documents, log,
    collection: (name) => ({
      ...query(name, []),
      doc: (id) => ({ path: `${name}/${id}`, get: async () => { log.reads.push(`${name}/${id}`); return snapshot(`${name}/${id}`); } }),
    }),
  };
};

const scopeOf = tenancyScopeOf;
const NORTH = 'tx-north';
const SOUTH = 'tx-south';
const school = () => createDb({
  'grades/n1': { name: 'Ada', classId: 'c1', [DISTRICT_FIELD]: NORTH },
  'grades/n2': { name: 'Ben', classId: 'c1', [DISTRICT_FIELD]: NORTH },
  'grades/s1': { name: 'Cy', classId: 'c1', [DISTRICT_FIELD]: SOUTH },
  'grades/old': { name: 'Dee', classId: 'c1' },
  'pathQuestionBank/q1': { prompt: '2 + 2' },
});
const ids = (result) => result.docs.map((doc) => doc.id).sort();
const scopeError = (code, pattern) => (error) => error instanceof DistrictScopeError && error.code === code && (!pattern || pattern.test(error.message));

test('whose a record is: the district\'s, another\'s, nobody\'s yet, or not there', () => {
  assert.equal(districtMatch({ [DISTRICT_FIELD]: NORTH }, NORTH), DISTRICT_MATCH.SAME);
  assert.equal(districtMatch({ [DISTRICT_FIELD]: SOUTH }, NORTH), DISTRICT_MATCH.OTHER);
  assert.equal(districtMatch({ name: 'Dee' }, NORTH), DISTRICT_MATCH.UNSTAMPED);
  assert.equal(districtMatch({ [DISTRICT_FIELD]: '  ' }, NORTH), DISTRICT_MATCH.UNSTAMPED);
  assert.equal(districtMatch({ [DISTRICT_FIELD]: 42 }, NORTH), DISTRICT_MATCH.UNSTAMPED, 'only a string names a district');
  assert.equal(districtMatch(null, NORTH), DISTRICT_MATCH.MISSING);
  assert.equal(districtMatch({ [DISTRICT_FIELD]: 'TX-NORTH' }, NORTH), DISTRICT_MATCH.OTHER, 'an id is compared exactly');
});

test('report mode is the default and changes nothing: queries are unfiltered, every document is answered, nothing is stamped', async () => {
  const db = school();
  const reports = [];
  const scope = districtScope(db, NORTH, { scopeOf, report: (detail) => reports.push(detail) });
  assert.equal(scope.mode, DISTRICT_SCOPE_MODES.REPORT);
  assert.equal(scope.districtId, NORTH);

  const all = await scope.query('grades').where('classId', '==', 'c1').get();
  assert.deepEqual(ids(all), ['n1', 'n2', 'old', 's1'], 'exactly what the database answers today');
  assert.deepEqual(db.log.queries.at(-1).filters, [['classId', 'c1']], 'no district filter is added');

  // Every document is answered, whoever owns it; what was seen is counted and reported.
  assert.equal((await scope.get('grades', 'n1')).data().name, 'Ada');
  assert.equal((await scope.get('grades', 's1')).data().name, 'Cy');
  assert.equal((await scope.get('grades', 'old')).data().name, 'Dee');
  assert.equal((await scope.get('grades', 'nobody')).exists, false);
  assert.deepEqual(scope.tally(), { same: 1, unstamped: 1, other: 1, missing: 1 });
  assert.deepEqual(reports, [
    { kind: 'other', path: 'grades/s1', expected: NORTH, found: SOUTH },
    { kind: 'unstamped', path: 'grades/old', expected: NORTH, found: null },
  ]);
  assert.equal(scope.checkAll(all).length, 4);
  assert.deepEqual(scope.tally(), { same: 3, unstamped: 2, other: 2, missing: 1 });

  // Nothing new is written.
  const record = { name: 'Eve' };
  assert.equal(scope.stamp(record), record);
  assert.equal(DISTRICT_FIELD in scope.stamp({ name: 'Eve' }), false);
  // A tally handed out is a copy.
  scope.tally().same = 99;
  assert.equal(scope.tally().same, 3);
});

test('enforce mode: two districts cannot read each other\'s documents, by query or by id', async () => {
  const db = school();
  const north = districtScope(db, NORTH, { scopeOf, mode: DISTRICT_SCOPE_MODES.ENFORCE });
  const south = districtScope(db, SOUTH, { scopeOf, mode: DISTRICT_SCOPE_MODES.ENFORCE });

  assert.deepEqual(ids(await north.query('grades').where('classId', '==', 'c1').get()), ['n1', 'n2']);
  assert.deepEqual(ids(await south.query('grades').get()), ['s1']);
  assert.deepEqual(db.log.queries.at(-2).filters, [[DISTRICT_FIELD, NORTH], ['classId', 'c1']]);

  assert.equal((await north.get('grades', 'n1')).data().name, 'Ada');
  await assert.rejects(north.get('grades', 's1'), scopeError('permission-denied', /not in your district/));
  await assert.rejects(south.get('grades', 'n1'), scopeError('permission-denied'));
  // A record nobody has stamped is nobody's: refused, with the same words.
  let unstamped = null;
  await north.get('grades', 'old').catch((error) => { unstamped = error; });
  let foreign = null;
  await north.get('grades', 's1').catch((error) => { foreign = error; });
  assert.equal(unstamped.message, foreign.message, 'the caller is not told which it was');
  assert.equal(unstamped.detail.kind, 'unstamped');
  assert.equal(foreign.detail.found, SOUTH);
  // A document that does not exist is answered as not existing: the caller's own "not found" follows.
  assert.equal((await north.get('grades', 'nobody')).exists, false);

  // A snapshot read some other way (a transaction) is checked the same.
  const stolen = await db.collection('grades').doc('s1').get();
  assert.throws(() => north.check(stolen), scopeError('permission-denied'));
  assert.equal(south.check(stolen), stolen);
  assert.throws(() => north.checkAll({ docs: [stolen] }), scopeError('permission-denied'));
});

test('stamping is its own switch, off unless asked for, and never moves a record between districts', () => {
  const db = school();
  const enforcing = districtScope(db, NORTH, { scopeOf, mode: DISTRICT_SCOPE_MODES.ENFORCE });
  assert.equal(DISTRICT_FIELD in enforcing.stamp({ name: 'Eve' }), false, 'enforcing reads does not start writing a field');

  const stamping = districtScope(db, NORTH, { scopeOf, stamp: true });
  const record = { name: 'Eve' };
  assert.deepEqual(stamping.stamp(record), { name: 'Eve', [DISTRICT_FIELD]: NORTH });
  assert.deepEqual(record, { name: 'Eve' }, 'the caller\'s record is not changed');
  assert.deepEqual(stamping.stamp({ name: 'Ada', [DISTRICT_FIELD]: NORTH }), { name: 'Ada', [DISTRICT_FIELD]: NORTH });
  [stamping, enforcing, districtScope(db, NORTH, { scopeOf })].forEach((scope) => {
    assert.throws(() => scope.stamp({ name: 'Cy', [DISTRICT_FIELD]: SOUTH }), scopeError('permission-denied', /another district/));
  });
  assert.throws(() => stamping.stamp(null), scopeError('internal'));
  assert.throws(() => stamping.stamp([]), scopeError('internal'));
});

test('a platform collection, an unclassified one, a path, or no district is a mistake in the code, in either mode', async () => {
  const db = school();
  for (const mode of Object.values(DISTRICT_SCOPE_MODES)) {
    const scope = districtScope(db, NORTH, { scopeOf, mode });
    assert.throws(() => scope.query('pathQuestionBank'), scopeError('internal', /belongs to the platform/), mode);
    assert.throws(() => scope.doc('pathQuestionBank', 'q1'), scopeError('internal', /belongs to the platform/), mode);
    await assert.rejects(scope.get('platformFlags', 'x'), scopeError('internal'), mode);
    assert.throws(() => scope.query('settings'), scopeError('internal', /not reached by a district field/), mode);
    assert.throws(() => scope.query('somethingNew'), scopeError('internal', /not in the tenancy inventory/), mode);
    assert.throws(() => scope.query('grades/n1/responseDetail'), scopeError('internal', /top-level collection/), mode);
    assert.throws(() => scope.query(''), scopeError('internal'), mode);
    assert.throws(() => scope.doc('grades', ''), scopeError('internal', /document id/), mode);
    assert.throws(() => scope.doc('grades', 'a/b'), scopeError('internal'), mode);
    assert.throws(() => scope.check({}), scopeError('internal'), mode);
    assert.throws(() => scope.checkAll('nope'), scopeError('internal'), mode);
    // The undecided collections (tenancy Q3) are a district's until the owner says otherwise.
    assert.doesNotThrow(() => scope.query('examQuestionBank'), mode);
  }
  assert.deepEqual(db.log.queries, [], 'nothing was read on the way to refusing');
  ['', '   ', null, undefined, 42].forEach((district) => {
    assert.throws(() => districtScope(db, district, { scopeOf }), scopeError('internal', /needs a district/), String(district));
  });
  assert.throws(() => districtScope(null, NORTH, { scopeOf }), scopeError('internal', /needs the database/));
  assert.throws(() => districtScope(db, NORTH, { scopeOf, mode: 'strict' }), scopeError('internal', /no mode/));
  // Without the classification there is no scope at all.
  assert.throws(() => districtScope(db, NORTH), scopeError('internal', /needs scopeOf/));
  assert.throws(() => districtScope(db, NORTH, { scopeOf: 'grades' }), scopeError('internal', /needs scopeOf/));
});

test('every district collection can be scoped, and its methods work when taken off the object', async () => {
  const db = school();
  const { query, get, doc } = districtScope(db, NORTH, { scopeOf });
  DISTRICT_COLLECTIONS.forEach((name) => assert.doesNotThrow(() => query(name), name));
  assert.equal((await get('grades', 'n1')).data().name, 'Ada');
  assert.equal(doc('grades', 'n1').path, 'grades/n1');
});

test('how much of the server still reaches a district\'s collection directly is measured (reported, not yet a limit)', (t) => {
  // The measure, on made-up code: literals, constants and module constants count; platform collections and comments do not.
  const made = [
    { path: 'functions/a.js', code: 'const GRADES = "grades";\ndb.collection("grades"); db.collection(GRADES).doc(x); db.collection(lib.GRADES); db.collection("pathQuestionBank");' },
    { path: 'functions/b.js', code: 'db.collection("platformFlags"); ref.collection("notes");' },
    { path: 'functions/c.js', code: 'scope.query("grades"); db.collectionGroup("classes");' },
  ];
  const measured = directDistrictAccess(isDistrictCollection, made);
  assert.deepEqual([...measured.keys()], ['functions/a.js', 'functions/c.js']);
  assert.deepEqual(measured.get('functions/a.js'), ['grades', 'grades', 'grades']);
  assert.deepEqual(measured.get('functions/c.js'), ['classes'], 'a call through the scope is not direct access; a collection group is');

  // The real server: all of it is direct today, and the scope itself reaches nothing by name.
  const real = directDistrictAccess(isDistrictCollection);
  const total = [...real.values()].reduce((sum, names) => sum + names.length, 0);
  assert.ok(real.size > 20 && total > 300, `the scan read the server (${real.size} files, ${total} calls)`);
  assert.equal(real.has('functions/shared/districtScope.mjs'), false, 'the scope names no collection of its own');
  t.diagnostic(`direct access to a district's collections: ${total} calls in ${real.size} files`);
});
