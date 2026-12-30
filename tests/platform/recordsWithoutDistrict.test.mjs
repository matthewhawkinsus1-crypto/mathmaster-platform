// THE RECORDS THAT CARRY NO DISTRICT BY DESIGN (scripts/lib/recordsWithoutDistrict.mjs).
//
//   - one list, read by the counting tools and by the export;
//   - a kind the server writes without a district and the list does not name fails here;
//   - such a record neither holds up a district's export and deletion nor goes with it, unless it names one of that
//     district's people; anything else without a district stops the export as before.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { districtRecordFromProfile } from '../../functions/shared/districtRecord.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { EXPECTED_WITHOUT_DISTRICT } from '../../scripts/lib/districtCompleteness.mjs';
import { SKIP_REASONS, exportDistrictData } from '../../scripts/lib/districtExport.mjs';
import { verifyDistrictExport } from '../../scripts/lib/districtExportVerify.mjs';
import { purgeDistrictData } from '../../scripts/lib/districtPurge.mjs';
import { WITHOUT_DISTRICT_BY_DESIGN } from '../../scripts/lib/recordsWithoutDistrict.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';
import { FakeDistrictDatabase, FakeTimestamp } from './helpers/fakeDistrictDatabase.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const requireFunctions = createRequire(path.join(repoRoot, 'functions/package.json'));
const OURS = 'demo-ended-district';
const PROJECT = 'demo-without-district-test';
const NOW = () => new Date('2026-12-28T12:00:00.000Z');
const COUNTER = Object.freeze({ failures: 1, windowStart: 1, lockedUntil: 0, updatedAt: 1 });

const temporary = [];
const newDirectory = () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'without-district-test-'));
  temporary.push(directory);
  return path.join(directory, 'out');
};
test.after(() => temporary.forEach((directory) => fs.rmSync(directory, { recursive: true, force: true })));

const world = (more = {}) => {
  const { record } = districtRecordFromProfile(resolveDistrictProfile(), { status: 'ended', endedAt: '2026-01-01T00:00:00.000Z' });
  return new FakeDistrictDatabase({
    'grades/900000001': { name: 'Made Up', district: OURS },
    'studentAliases/900000001': { key: '900000001', district: OURS },
    'grades/123456': { name: 'Somebody Else', district: 'other-district' },
    'studentDirectory/linked@example.test': { uid: 'uid-ours', district: OURS },
    'studentDirectory/theirs@example.test': { uid: 'uid-theirs', district: 'other-district' },
    [`districts/${OURS}`]: { ...record, id: OURS },
    ...more,
  });
};
const exported = async (db) => {
  const outDir = newDirectory();
  const { manifest } = await exportDistrictData({ db, district: OURS, project: PROJECT, outDir, execute: true, now: NOW });
  return { outDir, manifest, counters: manifest.collections.find((entry) => entry.collection === 'authThrottle')?.documents ?? 0 };
};
const purge = (db, exportDir) => purgeDistrictData({ db, district: OURS, project: PROJECT, exportDir, outDir: newDirectory(), execute: true, confirmDeletes: true, operator: 'A Tester', now: NOW, timestampClass: FakeTimestamp });

/** Every source file of the server, comments and strings as they are. */
const serverFiles = () => {
  const found = [];
  const walk = (folder) => fs.readdirSync(path.join(repoRoot, folder), { withFileTypes: true }).forEach((entry) => {
    const file = `${folder}/${entry.name}`;
    if (entry.isDirectory()) { if (entry.name !== 'node_modules') walk(file); } else if (/\.(?:js|mjs|cjs)$/.test(entry.name)) found.push([file, fs.readFileSync(path.join(repoRoot, file), 'utf8')]);
  });
  walk('functions');
  return found;
};

test('the counting tools and the export read one list', () => {
  assert.deepEqual(EXPECTED_WITHOUT_DISTRICT, Object.fromEntries(Object.entries(WITHOUT_DISTRICT_BY_DESIGN).map(([collection, entry]) => [collection, entry.why])));
});

test('every kind the server writes without a district is on the list, and the list names no other', () => {
  const files = serverFiles();
  // Who asks for the stamp that may leave a record without a district: one writer, of one collection.
  const asking = files.filter(([, text]) => /districtStampFor\([^;]*guessCounter/.test(text) && !/function districtStampFor/.test(text)).map(([file]) => file);
  assert.deepEqual(asking, ['functions/lib/auth.js'], 'a new writer without a district: name its records in scripts/lib/recordsWithoutDistrict.mjs');
  assert.deepEqual(Object.keys(WITHOUT_DISTRICT_BY_DESIGN), [requireFunctions('./lib/auth.js').THROTTLE_COLLECTION]);
  // The ways the stamp hands a record back as given. The third is a staff record at sign-in, while claims are not required.
  const stamp = files.find(([file]) => file === 'functions/lib/districtStamp.js')[1];
  assert.deepEqual([...stamp.matchAll(/=> record;|\? record\b/g)].length, 3, 'a new way past the stamp: is it a new kind of record without a district?');
  // Each counter's id is a constant of its file, made as `prefix_${who}` there or by one of auth.js's two makers.
  const text = Object.fromEntries(files);
  const templated = (made) => /^`([A-Za-z]+_)\$\{[^}]+\}`$/.exec(made)?.[1] ?? null;
  const madeByAuth = (maker) => templated(new RegExp(`\\bconst ${maker} = \\(\\w+\\) => ([^;]+);`).exec(text['functions/lib/auth.js'])?.[1] ?? '');
  const calls = files.flatMap(([file, source]) => [...source.matchAll(/recordFailedAttempt\(\s*\w+,\s*([^,)]+)/g)].filter((found) => source.slice(0, found.index).slice(-9) !== 'function ').map(([, key]) => [file, key.trim()]));
  assert.ok(calls.length >= 6);
  const kindsOf = ([file, key]) => {
    const made = [...text[file].matchAll(new RegExp(`\\bconst ${key.replace(/\W/g, '\\$&')} = ([^;]+);`, 'g'))].map(([, value]) => value.replace(/^\w+ \? null : /, ''));
    return made.length ? made.map((value) => templated(value) ?? madeByAuth(/^authLib\.(\w+)\(\w+\)$/.exec(value)?.[1])) : [null];
  };
  assert.deepEqual(calls.filter((call) => kindsOf(call).includes(null)), [], 'a counter whose id this test cannot follow to its kind');
  assert.deepEqual([...new Set(calls.flatMap(kindsOf))].sort(), Object.keys(WITHOUT_DISTRICT_BY_DESIGN.authThrottle.kinds).sort(), 'a new kind of counter: name it in scripts/lib/recordsWithoutDistrict.mjs');
});

test('a counter has the fields the list says, as the server writes it', async () => {
  let written = null;
  const ref = { path: 'authThrottle/student_ZZ999', id: 'student_ZZ999', parent: { id: 'authThrottle', path: 'authThrottle' } };
  const db = { collection: () => ({ doc: () => ref }), runTransaction: (work) => work({ get: async () => ({ exists: false, data: () => undefined }), set: (_, data) => { written = data; } }) };
  // Called outside any request, where claimRequired (release R5) refuses a stamp: the fields are the subject here.
  const restore = standInClaimNotRequired();
  try { await requireFunctions('./lib/auth.js').recordFailedAttempt(db, 'student_ZZ999'); } finally { restore(); }
  const { district: _label, ...fields } = written;
  assert.deepEqual(Object.keys(fields).sort(), [...WITHOUT_DISTRICT_BY_DESIGN.authThrottle.fields]);
  assert.ok(Object.values(fields).every(Number.isFinite));
});

test('a counter that names nobody of the district neither holds up its export and deletion nor goes with them', async () => {
  const left = {
    'authThrottle/student_ZZ999': COUNTER, // an ID nobody has
    'authThrottle/student_123456': COUNTER, // another district's student
    'authThrottle/student_..': COUNTER, // typed, and no record can have that id
    'authThrottle/googleLink_uid-nobody': COUNTER,
    'authThrottle/googleLink_uid-theirs': COUNTER,
  };
  const db = world(left);
  const { outDir, manifest, counters } = await exported(db);
  assert.deepEqual([manifest.complete, manifest.incompleteBecause, counters], [true, [], 0]);
  assert.deepEqual(manifest.skipped.filter((entry) => entry.collection === 'authThrottle').map((entry) => [entry.reason, entry.documents]), [[SKIP_REASONS.BY_DESIGN, 5]]);
  assert.deepEqual(db.calls.flatMap((call) => call.paths ?? [call.path]).filter((entry) => /^(?!authThrottle).*\/\.\.$/.test(entry ?? '')), [], 'the database is never asked for a record that cannot be');
  assert.equal(verifyDistrictExport(outDir).ok, true);
  // One more guess between the export and the deletion does not stop it either.
  db.put('authThrottle/student_ZZ998', COUNTER);
  const { outcome, certificate } = await purge(db, outDir);
  assert.deepEqual([outcome, certificate.complete], ['purged', true]);
  assert.deepEqual([...db.documents.keys()].filter((entry) => entry.startsWith('authThrottle/')).sort(), [...Object.keys(left), 'authThrottle/student_ZZ998'].sort(), 'every counter is still there');
  assert.deepEqual([...db.documents.keys()].filter((entry) => /900000001|linked/.test(entry)), [], 'and nobody of the district is');
});

test('a counter that names one of the district\'s people is theirs: exported, and deleted with them', async () => {
  const db = world({ 'authThrottle/student_900000001': COUNTER, 'authThrottle/googleLink_uid-ours': COUNTER, 'authThrottle/student_ZZ999': COUNTER });
  const { outDir, manifest, counters } = await exported(db);
  assert.deepEqual([manifest.complete, counters], [true, 2]);
  assert.match(manifest.ownershipNote, /left out, but for a count of wrong sign-in guesses that names one of this district's own people: that is taken with them\.$/, 'and the manifest handed back says so');
  assert.equal((await purge(db, outDir)).certificate.complete, true);
  assert.deepEqual([...db.documents.keys()].filter((entry) => entry.startsWith('authThrottle/')), ['authThrottle/student_ZZ999']);
});

test('each place a student\'s ID is kept is enough to say the counter is theirs', async () => {
  for (const place of ['studentAliases', 'studentCredentials', 'grades']) {
    const db = world({ [`${place}/AB12`]: { district: OURS }, 'authThrottle/student_AB12': COUNTER });
    assert.equal((await exported(db)).counters, 1, place);
  }
});

test('a counter of a class code is the district\'s when the code is one of its classes\', and is left when it is not', async () => {
  const db = world({
    'classJoinCodes/OURS22': { classId: 'c-ours', district: OURS }, 'classJoinCodes/THEIR3': { classId: 'c-theirs', district: 'other-district' },
    'authThrottle/classSetup_OURS22': COUNTER, 'authThrottle/classSetup_THEIR3': COUNTER, 'authThrottle/classSetup_GONE44': COUNTER,
  });
  const { outDir, manifest, counters } = await exported(db);
  assert.deepEqual([manifest.complete, manifest.incompleteBecause, counters], [true, [], 1]);
  assert.equal((await purge(db, outDir)).certificate.complete, true);
  assert.deepEqual([...db.documents.keys()].filter((entry) => entry.startsWith('authThrottle/')).sort(), ['authThrottle/classSetup_GONE44', 'authThrottle/classSetup_THEIR3']);
});

test('anything else without a district stops the export as before', async () => {
  for (const [where, data] of [
    ['authThrottle/somethingNew_1', COUNTER], // a kind nobody has named
    ['authThrottle/student_', COUNTER], // names nothing
    ['authThrottle/student_ZZ999', { ...COUNTER, name: 'Somebody' }], // more than a counter
    ['authThrottle/student_ZZ999', { ...COUNTER, somethingNew: 1 }],
    ['authThrottle/student_ZZ999', { ...COUNTER, failures: 'one' }],
    ['authThrottle/student_ZZ999', { ...COUNTER, district: '' }], // says a district, and an empty one
    ['authThrottle/student_ZZ999', {}],
    ['presence/student_ZZ999', COUNTER], // the same record in another collection
  ]) {
    const { manifest } = await exported(world({ [where]: data }));
    assert.deepEqual([manifest.complete, manifest.incompleteBecause.length], [false, 1], `${where} ${JSON.stringify(data)}`);
  }
  const { manifest } = await exported(world({ 'authThrottle/student_ZZ999': COUNTER, 'authThrottle/student_ZZ999/log/one': { text: 'x' } }));
  assert.equal(manifest.complete, false, 'a counter with records under it');
});
