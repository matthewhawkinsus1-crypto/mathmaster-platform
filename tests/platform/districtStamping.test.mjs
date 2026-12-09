// STAMPING A DISTRICT'S RECORDS WITH THEIR DISTRICT
// (functions/shared/districtTenancy.mjs, functions/lib/districtStamp.js;
// tenancy design step 1, priorities item 7).
//
//   - THE SWITCH IS OFF as shipped, and off means off: a wired writer writes
//     exactly what it wrote before, byte for byte, with no `districtId`;
//   - on (a stand-in, tests only), every record a wired writer creates or sets
//     carries the caller's district, an update never does, and a record is
//     never moved between districts;
//   - a sign-in that names an unknown district is refused, never read as
//     another district;
//   - in a wired file every create and set goes through the stamp, so a new
//     write added there cannot forget it.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { executableSource } from './helpers/sourceContract.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import {
  DISTRICT_FIELD, DISTRICT_TENANCY, DistrictTenancyError, callerDistrictId, districtStamper, districtTenancy, stampDistrict, standInDistrictTenancyForTest,
} from '../../functions/shared/districtTenancy.mjs';
import { isDistrictCollection, tenancyScopeOf } from './tenancy/tenancyInventory.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CURRENT = resolveDistrictProfile().id;
const withTenancy = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try { return await run(); } finally { restore(); }
};
const STAMPING = { stampNewWrites: true };

test('as shipped the switch is off, and nothing in the program can turn it on at run time', () => {
  // Turning this on writes a new field on live records. Before it does:
  //   1. firestore.rules allows `districtId` in every hasOnly list of a document the browser may update;
  //   2. a write that changes only `districtId` is proven to wake no grades/assignments trigger
  //      (districtStampTriggers.test.mjs holds it for the shipped triggers);
  //   3. the owner has said go.
  // If you are changing the line below, those three are done and this test changes with it.
  assert.deepEqual(DISTRICT_TENANCY, { stampNewWrites: false, claimRequired: false });
  assert.ok(Object.isFrozen(DISTRICT_TENANCY));
  assert.equal(districtTenancy(), DISTRICT_TENANCY);
  const restore = standInDistrictTenancyForTest(STAMPING);
  assert.deepEqual(districtTenancy(), { stampNewWrites: true, claimRequired: false });
  assert.deepEqual(DISTRICT_TENANCY, { stampNewWrites: false, claimRequired: false }, 'the stand-in never changes the shipped switches');
  restore();
  assert.equal(districtTenancy(), DISTRICT_TENANCY);
  assert.equal(DISTRICT_FIELD, 'districtId');
  // Only the tests' stand-in can change the switches in force.
  const source = executableSource(readFileSync(path.join(repoRoot, 'functions/shared/districtTenancy.mjs'), 'utf8'));
  assert.equal((source.match(/switchesForTest\s*=[^=]/g) || []).length, 3, 'declared, set by the stand-in, cleared by its undo: nowhere else');
  assert.doesNotMatch(source, /process\.env|platformFlags|getFirestore/, 'no environment variable or database flag turns stamping on');
});

test('off, the stamp hands back the very record it was given; on, a copy that says its district', async () => {
  const record = Object.freeze({ studentId: 'u-ada', note: 'x', nested: Object.freeze({ a: 1 }) });
  assert.equal(stampDistrict(record, CURRENT), record, 'the same object: nothing a writer writes can differ');
  // Off, it does not even look at what it is given.
  [null, undefined, 'text', 7, ['a']].forEach((value) => assert.equal(stampDistrict(value, CURRENT), value));
  assert.equal(stampDistrict(record, ''), record);

  await withTenancy(STAMPING, () => {
    const stamped = stampDistrict(record, 'north-district');
    assert.deepEqual(stamped, { studentId: 'u-ada', note: 'x', nested: { a: 1 }, districtId: 'north-district' });
    assert.notEqual(stamped, record);
    assert.equal('districtId' in record, false, 'the record given is not changed');
    // Stamping what is already this district's is the same record again.
    assert.deepEqual(stampDistrict(stamped, 'north-district'), stamped);
    // A write never moves a record between districts.
    assert.throws(() => stampDistrict(stamped, 'south-district'), (error) => error instanceof DistrictTenancyError && error.code === 'permission-denied');
    assert.throws(() => stampDistrict({ districtId: '' }, 'south-district'), DistrictTenancyError, 'an empty district on a record is not "none"');
    // On, a stamp with no district, or of something that is not a record, is a mistake in the code.
    ['', null, undefined, 7].forEach((district) => assert.throws(() => stampDistrict({ a: 1 }, district), (error) => error.code === 'internal', String(district)));
    [null, undefined, 'text', 7, ['a']].forEach((value) => assert.throws(() => stampDistrict(value, 'north-district'), (error) => error.code === 'internal'));
  });
});

test('the district of a caller: their claim; with none, the current district until claims are required; an unknown one is refused', async () => {
  assert.equal(callerDistrictId(), CURRENT);
  assert.equal(callerDistrictId(null), CURRENT);
  assert.equal(callerDistrictId({ uid: 'u', token: { role: 'teacher' } }), CURRENT);
  assert.equal(callerDistrictId({ token: { districtId: CURRENT } }), CURRENT);
  const refused = (error) => error instanceof DistrictTenancyError && error.code === 'permission-denied' && !/north|south|unknown/i.test(error.message);
  // A claim for a district the platform does not have is never read as the current one.
  ['north-district', '', 42, {}, ['x'], true].forEach((claim) => assert.throws(() => callerDistrictId({ token: { districtId: claim } }), refused, JSON.stringify(claim)));
  // A claim must be the id itself, as text: nothing that merely reads as it.
  [[CURRENT], { toString: () => CURRENT }].forEach((claim) => assert.throws(() => callerDistrictId({ token: { districtId: claim } }), refused));
  ['__proto__', 'constructor', 'toString'].forEach((claim) => assert.throws(() => callerDistrictId({ token: { districtId: claim } }), refused, claim));
  await withTenancy({ claimRequired: true }, () => {
    assert.throws(() => callerDistrictId(), refused);
    assert.throws(() => callerDistrictId({ token: { role: 'teacher' } }), refused);
    assert.equal(callerDistrictId({ token: { districtId: CURRENT } }), CURRENT);
  });
  await withTenancy(STAMPING, () => {
    assert.deepEqual(districtStamper({ token: { districtId: CURRENT } })({ a: 1 }), { a: 1, districtId: CURRENT });
    assert.deepEqual(districtStamper()({ a: 1 }), { a: 1, districtId: CURRENT });
    assert.throws(() => districtStamper({ token: { districtId: 'north-district' } }), refused, 'refused before anything is stamped');
  });
  const untouched = { a: 1 };
  assert.equal(districtStamper()(untouched), untouched);
});

// THE WIRED WRITERS. A file listed here has every create and set of a
// district's top-level document going through the stamp. `collections` is
// what it writes; `unstamped` are its writes that are deliberately not, each
// with why.
const WIRED = Object.freeze({
  'functions/disciplineFunctions.js': { collections: ['disciplineIncidents', 'disciplineSettings'], unstamped: [] },
  'functions/lib/familyOutreach.js': { collections: ['familyOutreachSettings', 'parentContactLogs'], unstamped: [] },
  'functions/lib/familyMessageOutbox.js': {
    collections: ['familyMessages', 'familyOutreachSettings', 'parentContactLogs'],
    unstamped: [
      // One document for the whole deployment today. A field cannot make it one per district: it moves to a
      // per-district path with the other settings singletons (priorities item 21).
      [/settingsRef\(db\)\.set\(/, 'the messaging switch, a singleton'],
    ],
  },
  'functions/lib/teamsNoticeOutbox.js': {
    collections: ['teamsNoticeJobs', 'teamsNoticeSettings', 'parentContactLogs'],
    // As the messaging switch above: one document for the whole deployment (priorities item 21).
    unstamped: [[/switchRef\(db\)\.set\(/, 'the failure-notice switch, a singleton']],
  },
});
// Every call that creates or sets a document: through a transaction or batch, or on a reference.
const WRITE = /\b(?:transaction|batch|writer)\.(?:create|set)\(\s*[^,\n]+,\s*([^\n]*)|\)\.(?:create|set|add)\(\s*([^\n]*)/;
// One per line that writes: `call` is the whole line (an exception names its reference), `data` is what is written.
const writesOf = (source) => String(source).split('\n').flatMap((line) => {
  const match = WRITE.exec(line);
  return match ? [{ call: line.trim(), data: (match[1] ?? match[2]).trim() }] : [];
});

test('in a wired file every create and set goes through the stamp, and an update never does', () => {
  for (const [file, { collections, unstamped }] of Object.entries(WIRED)) {
    const source = executableSource(readFileSync(path.join(repoRoot, file), 'utf8'));
    const writes = writesOf(source);
    assert.ok(writes.length >= 2, `${file}: its writes were found (${writes.length})`);
    const bare = writes.filter((write) => !write.data.startsWith('stamp(') && !unstamped.some(([pattern]) => pattern.test(write.call)));
    assert.deepEqual(bare.map((write) => write.call), [], `${file}: a create or set that does not go through stamp(...)`);
    unstamped.forEach(([pattern, why]) => {
      const excepted = writes.filter((write) => pattern.test(write.call));
      assert.ok(why && excepted.length, `${file}: the exception "${why}" no longer matches a write: remove it`);
      // An exception is a decision not to stamp: a stamped one is no longer an exception.
      excepted.forEach((write) => assert.ok(!write.data.startsWith('stamp('), `${file}: "${why}" is listed as not stamped, and is`));
    });
    assert.doesNotMatch(source, /\.update\(\s*[^,\n]+,\s*stamp\(|\)\.update\(\s*stamp\(/, `${file}: an update is not stamped (the backfill stamps what exists)`);
    // The stamp is the caller's or the current district's, asked for once, outside the transaction.
    assert.match(source, /const \{ districtStampFor \} = require\("\.\/(?:lib\/)?districtStamp"\);/, file);
    assert.doesNotMatch(source, /runTransaction\(async \(transaction\) => \{[^}]*await districtStampFor/, `${file}: the stamp is not fetched inside a transaction`);
    // What it writes is a district's, by the inventory.
    collections.forEach((name) => {
      assert.equal(tenancyScopeOf(name), 'district', `${file}: ${name}`);
      assert.ok(isDistrictCollection(name));
      assert.ok(source.includes(name) || /MESSAGES|SETTINGS|OUTREACH_GUARDS|JOBS/.test(source), `${file} names ${name}`);
    });
  }
  // The detector sees a bare write, in each shape, and passes a stamped one.
  assert.deepEqual(writesOf('transaction.create(ref, record);').map((write) => write.data.startsWith('stamp(')), [false]);
  assert.deepEqual(writesOf('transaction.set(ref, { a: 1 }, { merge: true });\nawait db.collection("x").doc(id).set({ ...settings });\nawait db.collection("x").add(record);').length, 3);
  assert.deepEqual(writesOf('transaction.create(ref, stamp(record));\nawait ref(db).set(stamp({ a: 1 }), { merge: true });').map((write) => write.data.startsWith('stamp(')), [true, true]);
  assert.deepEqual(writesOf('byStudent.set(id, []);\nseen.add(id);\ntransaction.update(ref, { a: 1 });'), [], 'a Map, a Set and an update are not creates');
});

// A database that keeps what is written to it. Every document is missing; every query is empty.
const recordingDb = () => {
  const written = [];
  const missing = { exists: false, data: () => undefined, docs: [], empty: true, size: 0, forEach: () => {} };
  const refOf = (collection, id) => ({
    path: `${collection}/${id}`,
    get: async () => missing,
    set: async (data, options) => { written.push({ op: 'set', path: `${collection}/${id}`, data, options }); },
    create: async (data) => { written.push({ op: 'create', path: `${collection}/${id}`, data }); },
  });
  const transaction = {
    get: async () => missing,
    create: (ref, data) => { written.push({ op: 'create', path: ref.path, data }); },
    set: (ref, data, options) => { written.push({ op: 'set', path: ref.path, data, options }); },
    update: (ref, data) => { written.push({ op: 'update', path: ref.path, data }); },
  };
  const db = {
    collection: (name) => {
      const query = { where: () => query, orderBy: () => query, limit: () => query, select: () => query, get: async () => missing, doc: (id) => refOf(name, id) };
      return query;
    },
    getAll: async (...refs) => refs.filter((ref) => ref && ref.path).map(() => missing),
    runTransaction: async (run) => run(transaction),
  };
  return { db, written };
};

const require = createRequire(import.meta.url);
const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const Module = require('node:module');
const adminFirestore = functionsRequire('firebase-admin/firestore');
const live = { db: null };
const loadModule = Module._load;
Module._load = function load(request, ...rest) {
  if (request === 'firebase-admin/firestore') return { ...adminFirestore, getFirestore: () => live.db };
  return loadModule.call(this, request, ...rest);
};
const discipline = functionsRequire('./disciplineFunctions.js');
Module._load = loadModule;
const outreachLib = functionsRequire('./lib/familyOutreach.js');

const teacher = (claims = {}) => ({ uid: 'uid-teacher', token: { role: 'teacher', email: 'teacher@example.org', email_verified: true, ...claims } });
const settingsInput = { signName: 'Ms. A', tutoring: 'Tuesdays', emailOpensIn: 'mailto' };
const saveOutreach = async () => {
  const { db, written } = recordingDb();
  await outreachLib.saveOutreachSettings({ db, teacherEmail: 'Teacher@Example.org', input: settingsInput, nowMs: 1000 });
  return written;
};
const saveDiscipline = async (auth) => {
  const recording = recordingDb();
  live.db = recording.db;
  await discipline.saveDisciplineSettings.run({ auth, data: { principalEmail: 'principal@example.org', principalName: 'Dr. P', teacherName: 'Ms. A' } });
  return recording.written;
};
const withoutDistrict = ({ districtId, ...rest }) => rest;

test('with the switch off (as shipped) a wired writer writes what it always wrote: no district on anything', async () => {
  const outreach = await saveOutreach();
  assert.deepEqual(outreach.map((write) => [write.op, write.path, write.options]), [['set', 'familyOutreachSettings/teacher@example.org', { merge: true }]]);
  assert.equal('districtId' in outreach[0].data, false);
  assert.equal(outreach[0].data.updatedAtMs, 1000);
  const settings = await saveDiscipline(teacher());
  assert.deepEqual(settings.map((write) => [write.op, write.path, write.options]), [['set', 'disciplineSettings/teacher@example.org', { merge: true }]]);
  assert.deepEqual(Object.keys(settings[0].data).sort(), ['principalEmail', 'principalName', 'teacherName', 'updatedAt']);
  // Even a caller who carries a district writes none while the switch is off.
  assert.equal('districtId' in (await saveDiscipline(teacher({ districtId: CURRENT })))[0].data, false);
});

test('with the switch on, the same writers write the same record plus its district, to the same place', async () => {
  const [offOutreach] = await saveOutreach();
  const [onOutreach] = await withTenancy(STAMPING, saveOutreach);
  assert.equal(onOutreach.data.districtId, CURRENT);
  assert.deepEqual(withoutDistrict(onOutreach.data), offOutreach.data, 'nothing else about the record changes');
  assert.deepEqual([onOutreach.op, onOutreach.path, onOutreach.options], [offOutreach.op, offOutreach.path, offOutreach.options]);

  const [offSettings] = await saveDiscipline(teacher());
  const [onSettings] = await withTenancy(STAMPING, () => saveDiscipline(teacher({ districtId: CURRENT })));
  assert.equal(onSettings.data.districtId, CURRENT);
  assert.deepEqual(Object.keys(withoutDistrict(onSettings.data)).sort(), Object.keys(offSettings.data).sort());
  assert.equal(onSettings.path, offSettings.path);
  // A caller with no claim is the current district's, until claims are required.
  assert.equal((await withTenancy(STAMPING, () => saveDiscipline(teacher())))[0].data.districtId, CURRENT);
});

test('a sign-in that names a district the platform does not have writes nothing and is refused as a callable refuses', async () => {
  for (const switches of [STAMPING, {}]) {
    const recording = recordingDb();
    live.db = recording.db;
    const error = await withTenancy(switches, () => discipline.saveDisciplineSettings.run({ auth: teacher({ districtId: 'north-district' }), data: { teacherName: 'Ms. A' } }).then(() => null, (thrown) => thrown));
    assert.equal(error?.code, 'permission-denied', JSON.stringify(switches));
    assert.equal(error.constructor.name, 'HttpsError');
    assert.deepEqual(recording.written, []);
  }
  // And with claims required, a caller with none is refused the same way.
  const recording = recordingDb();
  live.db = recording.db;
  const error = await withTenancy({ ...STAMPING, claimRequired: true }, () => discipline.saveDisciplineSettings.run({ auth: teacher(), data: { teacherName: 'Ms. A' } }).then(() => null, (thrown) => thrown));
  assert.equal(error?.code, 'permission-denied');
  assert.deepEqual(recording.written, []);
});
