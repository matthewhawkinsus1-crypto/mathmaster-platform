// EXPORTING ONE DISTRICT'S DATA (scripts/lib/districtExport.mjs,
// districtExportVerify.mjs, scripts/export-district-data.mjs,
// scripts/verify-district-export.mjs; priorities item 25, decision log Q11).
//
//   - the export takes every record of a district's collections, and their
//     subcollections, and nothing of the platform's: a platform collection is
//     never even read;
//   - it only reads: not one write reaches the database;
//   - whose a record is is its `district` field. Until records carry one,
//     `assumeSingleDistrict` takes them all and the manifest says so; without
//     it an unstamped record is left out and the export says it is incomplete;
//   - another district's record is never taken;
//   - the same database always gives the same bytes, and the readback
//     notices every way a directory can stop being that export;
//   - the script does nothing unless --execute, --project and --out are typed.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD } from '../../functions/shared/districtScope.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import {
  DISTRICT_EXPORT_KIND, DISTRICT_EXPORT_SCHEMA_VERSION, NOT_COVERED_BY_EXPORT, OWNERSHIP_MODES, SKIP_REASONS,
  canonicalJson, collectionPathOf, encodeFirestoreValue, exportDistrictData, exportFileFor, manifestChecksum, planDistrictExport, sha256, timestampText,
} from '../../scripts/lib/districtExport.mjs';
import { readExportFile, verifyDistrictExport } from '../../scripts/lib/districtExportVerify.mjs';
import { DEMO_DISTRICT_ID } from '../../scripts/lib/districtRecordWriter.mjs';
import { PLATFORM_SETTINGS_DOCS, DISTRICT_SETTINGS_DOCS, TENANCY_COLLECTIONS } from './tenancy/tenancyInventory.mjs';
import { FakeDistrictDatabase, FakeTimestamp } from './helpers/fakeDistrictDatabase.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CURRENT = resolveDistrictProfile().id;
const temporary = [];
const newDirectory = () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'district-export-test-'));
  temporary.push(directory);
  return path.join(directory, 'export');
};
test.after(() => temporary.forEach((directory) => fs.rmSync(directory, { recursive: true, force: true })));

const NOW = () => new Date('2026-12-10T12:00:00.000Z');
const run = (db, options = {}) => exportDistrictData({ db, district: CURRENT, project: 'demo-export-test', outDir: newDirectory(), execute: true, assumeSingleDistrict: true, now: NOW, ...options });
const recordsOf = (outDir, collectionPath) => readExportFile(path.join(outDir, exportFileFor(collectionPath)));
const pathsOf = (outDir, collectionPath) => recordsOf(outDir, collectionPath).map((record) => record.path);
const exportedPaths = (outDir, manifest) => manifest.collections.flatMap((entry) => pathsOf(outDir, entry.collection)).sort();

/** One small school: a district's records with subcollections, the platform's, settings of both kinds, and the district's own record. */
const school = () => new FakeDistrictDatabase({
  'grades/stu-1': { name: 'Ada', average: 91 },
  'grades/stu-1/attemptSignals/sig-1': { kind: 'pause' },
  'grades/stu-1/scratchpads/pad-1': { strokes: [1, 2, 3] },
  'grades/stu-2': { name: 'Ben', average: 78 },
  // No document at grades/stu-gone: only what was under it.
  'grades/stu-gone/responseDetail/r-1': { answer: 'x=2' },
  'assignments/a-1': { title: 'Lines' },
  'classes/c-1': { name: 'Period 1' },
  'classes/c-1/classPointAnnouncements/n-1': { text: 'Well done' },
  'disciplineStatus/current': { open: 2 },
  'settings/classSchedule': { bells: ['8:00'] },
  'settings/serverGrading': { enabled: true },
  'pathQuestionBank/q-1': { prompt: 'The platform\'s own' },
  'pathReleaseJobs/j-1/chunks/k-1': { part: 1 },
  'platformFlags/flags': { maintenance: false },
  [`districts/${CURRENT}`]: { id: CURRENT, status: 'active' },
  [`districts/${CURRENT}/settings/policy`]: { version: 1, values: {} },
  'districts/other-district': { id: 'other-district', status: 'active' },
  'districts/other-district/settings/policy': { version: 1, values: { passingScore: 60 } },
});

const SCHOOL_DISTRICT_PATHS = [
  'assignments/a-1', 'classes/c-1', 'classes/c-1/classPointAnnouncements/n-1', 'disciplineStatus/current',
  `districts/${CURRENT}`, `districts/${CURRENT}/settings/policy`,
  'grades/stu-1', 'grades/stu-1/attemptSignals/sig-1', 'grades/stu-1/scratchpads/pad-1', 'grades/stu-2', 'grades/stu-gone/responseDetail/r-1',
  'settings/classSchedule',
].sort();

test('without execute nothing is read and nothing is written: the answer is the plan, made from the inventory', async () => {
  const db = school();
  const outDir = newDirectory();
  const result = await exportDistrictData({ db, district: CURRENT, project: 'demo-export-test', outDir, assumeSingleDistrict: true });
  assert.deepEqual([result.executed, result.outcome], [false, 'dry-run']);
  assert.deepEqual(db.calls, [], 'a dry run does not touch the database');
  assert.equal(fs.existsSync(outDir), false, 'a dry run writes no file');

  const { plan } = result;
  const names = Object.keys(TENANCY_COLLECTIONS);
  const platform = names.filter((name) => TENANCY_COLLECTIONS[name] === 'platform' && !name.includes('/'));
  const districts = names.filter((name) => TENANCY_COLLECTIONS[name] !== 'platform' && !name.includes('/'));
  // The inventory lists the districts' own records too (scope `districtRecord`), and the plan reads them once:
  // this district's record by its id, never the whole collection.
  assert.ok(districts.includes('districts') && TENANCY_COLLECTIONS.districts === 'districtRecord');
  assert.deepEqual(plan.read.map((entry) => entry.collection).sort(), [...districts].sort());
  assert.deepEqual(plan.read.filter((entry) => entry.collection === 'districts').map((entry) => entry.documents), [[CURRENT]]);
  assert.deepEqual(plan.skipped.filter((entry) => entry.reason === SKIP_REASONS.PLATFORM).map((entry) => entry.collection).sort(), platform.sort());
  plan.skipped.filter((entry) => entry.reason === SKIP_REASONS.PLATFORM).forEach((entry) => assert.ok(entry.detail.length > 10, `${entry.collection} says why it is the platform's`));
  // Every subcollection the inventory lists is under the collection that will be read for it.
  names.filter((name) => name.includes('/') && TENANCY_COLLECTIONS[name] !== 'platform').forEach((name) => {
    assert.ok(plan.read.find((entry) => entry.collection === name.split('/')[0]).subcollections.includes(name), name);
  });
  // Settings: the district's documents by name, and the platform's named as left out.
  assert.deepEqual(plan.read.find((entry) => entry.collection === 'settings').documents, [...DISTRICT_SETTINGS_DOCS].sort());
  assert.deepEqual(plan.skipped.filter((entry) => entry.reason === SKIP_REASONS.PLATFORM_SETTINGS_DOC).map((entry) => entry.document), [...PLATFORM_SETTINGS_DOCS]);
  assert.equal(plan.ownership, OWNERSHIP_MODES.ASSUMED_SINGLE_DISTRICT);
  assert.equal(planDistrictExport({ district: CURRENT }).ownership, OWNERSHIP_MODES.STAMPED);
  assert.deepEqual(plan.notCovered, NOT_COVERED_BY_EXPORT);
});

test('a district must be named, and "one district" can only be assumed for the current district', async () => {
  await assert.rejects(exportDistrictData({ db: school(), execute: true, project: 'p', outDir: newDirectory() }), /district id is needed/);
  assert.throws(() => planDistrictExport({ district: ' ' }), /district id is needed/);
  assert.throws(() => planDistrictExport({ district: 'north-district', assumeSingleDistrict: true, currentDistrictId: CURRENT }), /not the current district/);
  // Naming another district without the assumption is fine: only its stamped records would be taken.
  assert.equal(planDistrictExport({ district: 'north-district', currentDistrictId: CURRENT }).district, 'north-district');
  await assert.rejects(exportDistrictData({ db: school(), district: CURRENT, execute: true, outDir: newDirectory() }), /project id/);
  await assert.rejects(exportDistrictData({ db: school(), district: CURRENT, execute: true, project: 'p' }), /directory to write to/);
  await assert.rejects(exportDistrictData({ district: CURRENT, execute: true, project: 'p', outDir: newDirectory() }), /needs a database/);
});

test('assuming one district: every record of the district\'s collections is exported with its subcollections, the platform\'s are never read, and nothing is written to the database', async () => {
  const db = school();
  const before = db.dump();
  const outDir = newDirectory();
  const { manifest, outcome } = await run(db, { outDir });
  assert.equal(outcome, 'exported');
  assert.deepEqual(exportedPaths(outDir, manifest), SCHOOL_DISTRICT_PATHS);

  // Subcollections are in a file under their parent collection's name.
  assert.deepEqual(manifest.collections.map((entry) => entry.collection), [
    'assignments', 'classes', 'classes/classPointAnnouncements', 'disciplineStatus', 'districts', 'districts/settings',
    'grades', 'grades/attemptSignals', 'grades/responseDetail', 'grades/scratchpads', 'settings',
  ]);
  assert.ok(fs.existsSync(path.join(outDir, 'collections', 'grades.jsonl')));
  assert.ok(fs.existsSync(path.join(outDir, 'collections', 'grades', 'attemptSignals.jsonl')));
  assert.deepEqual(recordsOf(outDir, 'grades').map((record) => [record.path, record.id, record.data]), [
    ['grades/stu-1', 'stu-1', { name: 'Ada', average: 91 }],
    ['grades/stu-2', 'stu-2', { name: 'Ben', average: 78 }],
  ]);
  // A record under a document that is gone is still the district's.
  assert.deepEqual(pathsOf(outDir, 'grades/responseDetail'), ['grades/stu-gone/responseDetail/r-1']);
  // The other district's own record is not this district's.
  assert.deepEqual(pathsOf(outDir, 'districts'), [`districts/${CURRENT}`]);

  // The platform's collections were not read at all, and the platform's settings document was not fetched.
  const touched = db.calls.flatMap((call) => call.paths ?? [call.path]);
  ['pathQuestionBank', 'pathReleaseJobs', 'platformFlags', 'settings/serverGrading', 'districts/other-district'].forEach((place) => {
    assert.deepEqual(touched.filter((entry) => entry === place || entry.startsWith(`${place}/`)), [], `${place} was not read`);
  });
  // Reads only.
  assert.deepEqual(db.writes(), []);
  assert.deepEqual(db.dump(), before);

  // The manifest: who, what, how, and what was left out and why.
  assert.deepEqual([manifest.kind, manifest.schemaVersion, manifest.district, manifest.project], [DISTRICT_EXPORT_KIND, DISTRICT_EXPORT_SCHEMA_VERSION, CURRENT, 'demo-export-test']);
  assert.deepEqual([manifest.ownership, manifest.assumeSingleDistrict, manifest.districtField, manifest.complete], [OWNERSHIP_MODES.ASSUMED_SINGLE_DISTRICT, true, DISTRICT_FIELD, true]);
  assert.match(manifest.ownershipNote, /whether or not it says so/);
  assert.deepEqual(manifest.totals, { collections: 11, documents: SCHOOL_DISTRICT_PATHS.length, bytes: manifest.collections.reduce((sum, entry) => sum + entry.bytes, 0) });
  manifest.collections.forEach((entry) => {
    const bytes = fs.readFileSync(path.join(outDir, entry.file));
    assert.deepEqual([entry.bytes, entry.sha256, entry.documents], [bytes.length, sha256(bytes), bytes.toString().split('\n').length - 1], entry.collection);
  });
  const skipped = (reason) => manifest.skipped.filter((entry) => entry.reason === reason).map((entry) => [entry.collection, entry.documents]);
  assert.deepEqual(skipped(SKIP_REASONS.PLATFORM).map(([name]) => name), Object.keys(TENANCY_COLLECTIONS).filter((name) => TENANCY_COLLECTIONS[name] === 'platform' && !name.includes('/')).sort());
  assert.deepEqual(skipped(SKIP_REASONS.PLATFORM_SETTINGS_DOC), [['settings', 1]]);
  manifest.skipped.forEach((entry) => assert.ok(entry.why.length > 20, `${entry.collection} says why in words`));
  assert.deepEqual(manifest.notCovered, NOT_COVERED_BY_EXPORT);
  assert.equal(manifest.manifestSha256, manifestChecksum(manifest));
  assert.deepEqual([manifest.startedAt, manifest.completedAt], [NOW().toISOString(), NOW().toISOString()]);
});

test('every collection of the inventory: a district\'s is exported, a platform\'s is not read', async () => {
  // One document at every collection path the inventory lists (a subcollection under a parent that exists).
  const seed = {};
  Object.keys(TENANCY_COLLECTIONS).forEach((collectionPath) => {
    const [top, sub] = collectionPath.split('/');
    // A district's own record is found by its id: the one seeded is this district's.
    const parentId = top === 'settings' ? DISTRICT_SETTINGS_DOCS[0] : top === 'districts' ? CURRENT : 'p';
    seed[`${top}/${parentId}`] = { of: top };
    if (sub) seed[`${top}/${parentId}/${sub}/s`] = { of: collectionPath };
  });
  const db = new FakeDistrictDatabase(seed);
  const { manifest } = await run(db);
  const district = Object.keys(TENANCY_COLLECTIONS).filter((name) => TENANCY_COLLECTIONS[name] !== 'platform').sort();
  assert.ok(district.length > 130, 'the inventory lists the district\'s collections');
  assert.deepEqual(manifest.collections.map((entry) => entry.collection), district);
  manifest.collections.forEach((entry) => assert.equal(entry.documents, 1, entry.collection));
  const platformTops = new Set(Object.keys(TENANCY_COLLECTIONS).filter((name) => TENANCY_COLLECTIONS[name] === 'platform').map((name) => name.split('/')[0]));
  const touched = db.calls.flatMap((call) => call.paths ?? [call.path]).filter(Boolean).map((entry) => entry.split('/')[0]);
  assert.deepEqual(touched.filter((top) => platformTops.has(top)), []);
  assert.equal(manifest.complete, true);
});

test('without the assumption only records stamped with the district are taken; an unstamped one is counted, left out, and makes the export incomplete', async () => {
  const db = new FakeDistrictDatabase({
    'grades/mine': { name: 'Ada', [DISTRICT_FIELD]: CURRENT },
    'grades/mine/attemptSignals/s-1': { kind: 'pause' }, // no field of its own: it is its parent's
    'grades/unstamped': { name: 'Nobody says' },
    'grades/unstamped/attemptSignals/s-2': { kind: 'pause' },
    'grades/theirs': { name: 'Cy', [DISTRICT_FIELD]: 'other-district' },
    'grades/theirs/attemptSignals/s-3': { kind: 'pause' },
    'grades/gone/attemptSignals/stamped': { kind: 'pause', [DISTRICT_FIELD]: CURRENT },
    'grades/gone/attemptSignals/bare': { kind: 'pause' },
    'settings/classSchedule': { bells: [] },
    'classes/c-1': { name: 'P1', [DISTRICT_FIELD]: CURRENT },
  });
  const outDir = newDirectory();
  const { manifest, outcome } = await run(db, { assumeSingleDistrict: false, outDir });
  assert.deepEqual(exportedPaths(outDir, manifest), ['classes/c-1', 'grades/gone/attemptSignals/stamped', 'grades/mine', 'grades/mine/attemptSignals/s-1']);
  assert.deepEqual([manifest.ownership, manifest.assumeSingleDistrict], [OWNERSHIP_MODES.STAMPED, false]);
  const counted = Object.fromEntries(manifest.skipped.filter((entry) => entry.documents !== null).map((entry) => [`${entry.collection}|${entry.reason}`, entry.documents]));
  assert.deepEqual(counted, {
    [`grades|${SKIP_REASONS.UNSTAMPED}`]: 1,
    [`grades|${SKIP_REASONS.OTHER_DISTRICT}`]: 1,
    [`grades/attemptSignals|${SKIP_REASONS.PARENT_MISSING_UNSTAMPED}`]: 1,
    [`settings|${SKIP_REASONS.UNSTAMPED}`]: 1,
  });
  // Nothing under another district's record, or under a record nobody owns, was read.
  const touched = db.calls.flatMap((call) => call.paths ?? [call.path]);
  assert.deepEqual(touched.filter((entry) => entry.startsWith('grades/theirs/') || entry.startsWith('grades/unstamped/')), []);
  // Records nobody owns mean this cannot be called all of the district's data. Another district's records do not.
  assert.deepEqual([manifest.complete, outcome], [false, 'exported-incomplete']);
  assert.equal(manifest.incompleteBecause.length, 3);
  assert.ok(manifest.incompleteBecause.every((reason) => !/another district/.test(reason)));

  const stamped = new FakeDistrictDatabase({ 'grades/mine': { [DISTRICT_FIELD]: CURRENT }, 'grades/theirs': { [DISTRICT_FIELD]: 'other-district' } });
  assert.equal((await run(stamped, { assumeSingleDistrict: false })).manifest.complete, true, 'all stamped: complete, with the other district\'s left where they are');
});

test('the demo district\'s export is complete beside the settings the whole deployment shares; every other district\'s is not', async () => {
  const world = (district) => new FakeDistrictDatabase({
    'classes/theirs': { name: 'P1', [DISTRICT_FIELD]: district },
    'settings/classSchedule': { bells: [] },
    'settings/gradingPeriods': { periods: [] },
    'disciplineStatus/teamsNotices': { mode: 'on' },
  });
  const demo = world(DEMO_DISTRICT_ID);
  const outDir = newDirectory();
  const { manifest } = await run(demo, { district: DEMO_DISTRICT_ID, assumeSingleDistrict: false, outDir });
  assert.deepEqual([manifest.complete, manifest.incompleteBecause], [true, []]);
  assert.deepEqual(exportedPaths(outDir, manifest), ['classes/theirs'], 'the shared documents are left where they are');
  assert.deepEqual(manifest.skipped.filter((entry) => entry.reason === SKIP_REASONS.SHARED_DOCUMENT).map((entry) => [entry.collection, entry.documents]), [['disciplineStatus', 1], ['settings', 2]]);
  // Never taken, but not passed over either: a shared document that says a district or holds records, and one nobody knows.
  for (const [where, data, reason] of [
    ['settings/classSchedule', { bells: [], [DISTRICT_FIELD]: DEMO_DISTRICT_ID }, SKIP_REASONS.SHARED_DOCUMENT_UNCLEAR],
    ['disciplineStatus/teamsNotices/log/one', { text: 'x', [DISTRICT_FIELD]: DEMO_DISTRICT_ID }, SKIP_REASONS.SHARED_DOCUMENT_UNCLEAR],
    ['disciplineStatus/somethingNew', { mode: 'on' }, SKIP_REASONS.UNSTAMPED],
  ]) {
    const odd = world(DEMO_DISTRICT_ID);
    odd.put(where, data);
    const place = newDirectory();
    const { manifest: found } = await run(odd, { district: DEMO_DISTRICT_ID, assumeSingleDistrict: false, outDir: place });
    assert.deepEqual([found.complete, exportedPaths(place, found)], [false, ['classes/theirs']], where);
    assert.equal(found.skipped.filter((entry) => entry.reason === reason).reduce((sum, entry) => sum + entry.documents, 0), 1, where);
  }
  // A record of any other collection that says no district still makes the demo's export incomplete.
  demo.put('grades/nobody', { name: 'Nobody says' });
  assert.equal((await run(demo, { district: DEMO_DISTRICT_ID, assumeSingleDistrict: false })).manifest.complete, false);
  for (const district of [CURRENT, 'other-district']) {
    const other = (await run(world(district), { district, assumeSingleDistrict: false })).manifest;
    assert.deepEqual([other.complete, other.incompleteBecause.length], [false, 2], district);
  }
});

test('a record stamped with another district is never taken, and under the assumption it proves the assumption false', async () => {
  const db = school();
  db.put('grades/stu-2', { name: 'Ben', [DISTRICT_FIELD]: 'other-district' });
  db.put('grades/stu-2/scratchpads/pad-9', { strokes: [] });
  db.put('grades/stu-1/attemptSignals/sig-1', { kind: 'pause', [DISTRICT_FIELD]: 'other-district' });
  const outDir = newDirectory();
  const { manifest } = await run(db, { outDir });
  const all = exportedPaths(outDir, manifest);
  ['grades/stu-2', 'grades/stu-2/scratchpads/pad-9', 'grades/stu-1/attemptSignals/sig-1'].forEach((place) => assert.equal(all.includes(place), false, place));
  assert.ok(all.includes('grades/stu-1'));
  assert.equal(manifest.complete, false);
  assert.match(manifest.incompleteBecause.join(' '), /cannot be assumed/);
});

test('a collection nobody has classified is not taken and makes the export incomplete; an unlisted subcollection under a district\'s record is taken and said', async () => {
  const db = school();
  db.put('mysteryCollection/m-1', { whose: 'unknown' });
  db.put('settings/brandNewSetting', { whose: 'unknown' });
  db.put('grades/stu-1/notInTheInventory/n-1', { extra: true });
  const outDir = newDirectory();
  const { manifest } = await run(db, { outDir });
  const all = exportedPaths(outDir, manifest);
  assert.equal(all.some((place) => place.startsWith('mysteryCollection') || place === 'settings/brandNewSetting'), false);
  assert.ok(all.includes('grades/stu-1/notInTheInventory/n-1'));
  assert.deepEqual(manifest.warnings.length, 1);
  assert.match(manifest.warnings[0], /grades\/notInTheInventory/);
  assert.equal(manifest.complete, false);
  assert.deepEqual(manifest.skipped.filter((entry) => [SKIP_REASONS.UNCLASSIFIED_COLLECTION, SKIP_REASONS.UNCLASSIFIED_SETTINGS_DOC].includes(entry.reason)).map((entry) => [entry.collection, entry.documents]), [['mysteryCollection', null], ['settings', 1]]);
  assert.equal(manifest.incompleteBecause.length, 2);
  // Not read either.
  assert.deepEqual(db.calls.flatMap((call) => call.paths ?? [call.path]).filter((entry) => entry.startsWith('mysteryCollection')), []);
});

test('the same database gives the same bytes, in the order of the records\' paths, whatever order the database lists them in', async () => {
  const seedA = { 'grades/b': { z: 1, a: { y: 2, x: 3 } }, 'grades/a': { n: 1 }, 'grades/B': { n: 2 }, 'grades/a/scratchpads/2': { n: 3 }, 'grades/a/scratchpads/10': { n: 4 } };
  const seedB = Object.fromEntries(Object.entries(seedA).reverse().map(([key, value]) => [key, key === 'grades/b' ? { a: { x: 3, y: 2 }, z: 1 } : value]));
  const outA = newDirectory();
  const outB = newDirectory();
  const first = (await run(new FakeDistrictDatabase(seedA), { outDir: outA })).manifest;
  const dbB = new FakeDistrictDatabase(seedB);
  // The same write times as the first, so only the order differs.
  const times = new FakeDistrictDatabase(seedA).documents;
  dbB.documents.forEach((stored, key) => Object.assign(stored, { createTime: times.get(key).createTime, updateTime: times.get(key).updateTime }));
  const second = (await run(dbB, { outDir: outB })).manifest;
  assert.deepEqual(second.collections, first.collections);
  assert.deepEqual(pathsOf(outA, 'grades'), ['grades/B', 'grades/a', 'grades/b']);
  assert.deepEqual(pathsOf(outA, 'grades/scratchpads'), ['grades/a/scratchpads/10', 'grades/a/scratchpads/2']);
  assert.equal(fs.readFileSync(path.join(outA, 'collections/grades.jsonl'), 'utf8').split('\n')[2], canonicalJson({
    createTime: timestampText(times.get('grades/b').createTime), data: { a: { x: 3, y: 2 }, z: 1 }, id: 'b', path: 'grades/b', updateTime: timestampText(times.get('grades/b').updateTime),
  }));
});

test('values JSON cannot say are written as tagged values, and a value of an unknown kind stops the export', async () => {
  class GeoPoint { constructor(latitude, longitude) { Object.assign(this, { latitude, longitude }); } }
  class Vector { constructor(values) { this.values = values; } toArray() { return this.values; } }
  class Surprise {}
  const reference = new FakeDistrictDatabase().doc('classes/c-1');
  assert.deepEqual(encodeFirestoreValue({
    text: 'x', flag: false, nothing: null, whole: 3, list: [1, { deep: new FakeTimestamp(1765368000, 5) }],
    when: new FakeTimestamp(1765368000, 123456789), date: new Date('2026-12-10T12:00:00.250Z'), ref: reference, bytes: Buffer.from('hi'),
    place: new GeoPoint(32.5, -96.8), notANumber: NaN, endless: -Infinity, big: 12n, vector: new Vector([1, 2]),
    mapWithTag: { __type: 'timestamp', value: 'not really' }, plainPlace: { latitude: 1, longitude: 2 },
  }), {
    text: 'x', flag: false, nothing: null, whole: 3, list: [1, { deep: { __type: 'timestamp', value: '2025-12-10T12:00:00.000000005Z' } }],
    when: { __type: 'timestamp', value: '2025-12-10T12:00:00.123456789Z' }, date: { __type: 'timestamp', value: '2026-12-10T12:00:00.250000000Z' },
    ref: { __type: 'reference', path: 'classes/c-1' }, bytes: { __type: 'bytes', base64: 'aGk=' },
    place: { __type: 'geopoint', latitude: 32.5, longitude: -96.8 }, notANumber: { __type: 'double', value: 'NaN' }, endless: { __type: 'double', value: '-Infinity' },
    big: { __type: 'integer', value: '12' }, vector: { __type: 'vector', value: [1, 2] },
    // A document's own map that happens to have a `__type` key is wrapped, never mistaken for a tag.
    mapWithTag: { __type: 'map', value: { __type: 'timestamp', value: 'not really' } }, plainPlace: { latitude: 1, longitude: 2 },
  });
  assert.throws(() => encodeFirestoreValue({ a: { b: new Surprise() } }), /data\.a\.b: a value of kind "Surprise" cannot be exported/);
  assert.throws(() => encodeFirestoreValue({ a: undefined }), /data\.a/);
  assert.equal(collectionPathOf('grades/s/attemptSignals/x'), 'grades/attemptSignals');

  // A value the export cannot write stops it, and a stopped export has no manifest.
  const db = school();
  db.documents.get('grades/stu-2').data.odd = new Surprise();
  db.getAll = async (...refs) => refs.map((ref) => ({ ref, id: ref.id, exists: db.documents.has(ref.path), data: () => db.documents.get(ref.path)?.data, createTime: null, updateTime: null }));
  const outDir = newDirectory();
  await assert.rejects(run(db, { outDir }), /grades\/stu-2\.odd: a value of kind "Surprise"/);
  assert.equal(fs.existsSync(path.join(outDir, 'manifest.json')), false);
  assert.match(verifyDistrictExport(outDir).problems[0], /did not finish/);
});

test('an export is never written over another: the directory must be new or empty', async () => {
  const outDir = newDirectory();
  await run(school(), { outDir });
  const before = fs.readFileSync(path.join(outDir, 'manifest.json'), 'utf8');
  const db = school();
  await assert.rejects(run(db, { outDir }), /is not empty/);
  assert.deepEqual(db.calls, [], 'refused before anything was read');
  assert.equal(fs.readFileSync(path.join(outDir, 'manifest.json'), 'utf8'), before);
});

test('the readback accepts a whole export and names every way a directory stops being one', async () => {
  const fresh = async () => {
    const outDir = newDirectory();
    await run(school(), { outDir });
    return outDir;
  };
  const clean = await fresh();
  const verified = verifyDistrictExport(clean);
  assert.deepEqual([verified.ok, verified.problems], [true, []]);
  assert.deepEqual(verified.checked, { files: 11, documents: SCHOOL_DISTRICT_PATHS.length, bytes: verified.manifest.totals.bytes });

  const broken = async (damage, expected) => {
    const outDir = await fresh();
    damage(outDir);
    const result = verifyDistrictExport(outDir);
    assert.equal(result.ok, false, String(expected));
    assert.match(result.problems.join('\n'), expected);
    return result;
  };
  const grades = (outDir) => path.join(outDir, 'collections', 'grades.jsonl');
  const rewriteManifest = (outDir, change, { reseal = false } = {}) => {
    const file = path.join(outDir, 'manifest.json');
    const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
    change(manifest);
    if (reseal) manifest.manifestSha256 = manifestChecksum(manifest);
    fs.writeFileSync(file, JSON.stringify(manifest, null, 2));
  };
  // One changed character in a record (same length).
  await broken((outDir) => fs.writeFileSync(grades(outDir), fs.readFileSync(grades(outDir), 'utf8').replace('"average":91', '"average":19')), /grades: the file's checksum does not match/);
  // A record removed.
  const removed = await broken((outDir) => fs.writeFileSync(grades(outDir), fs.readFileSync(grades(outDir), 'utf8').split('\n').slice(1).join('\n')), /grades: the file holds 1 record\(s\); the manifest says 2/);
  assert.match(removed.problems.join('\n'), /bytes; the manifest says/);
  // A file removed, a file added.
  await broken((outDir) => fs.rmSync(grades(outDir)), /grades: the file collections\/grades\.jsonl is missing/);
  await broken((outDir) => fs.writeFileSync(path.join(outDir, 'collections', 'extra.jsonl'), ''), /collections\/extra\.jsonl: a file the manifest does not list/);
  // The manifest edited by hand, with and without fixing its own checksum.
  await broken((outDir) => rewriteManifest(outDir, (manifest) => { manifest.district = 'someone-else'; }), /manifest was changed after the export/);
  await broken((outDir) => rewriteManifest(outDir, (manifest) => { manifest.collections[0].documents += 1; }, { reseal: true }), /assignments: the file holds 1 record\(s\); the manifest says 2[\s\S]*totals do not add up/);
  await broken((outDir) => rewriteManifest(outDir, (manifest) => { manifest.totals.documents += 5; }, { reseal: true }), /totals do not add up/);
  await broken((outDir) => rewriteManifest(outDir, (manifest) => { manifest.schemaVersion = 99; }), /schema version 99/);
  await broken((outDir) => rewriteManifest(outDir, (manifest) => { manifest.kind = 'something-else'; }), /not a district export's manifest/);
  await broken((outDir) => rewriteManifest(outDir, (manifest) => { manifest.assumeSingleDistrict = false; }, { reseal: true }), /contradicts itself/);
  await broken((outDir) => fs.rmSync(path.join(outDir, 'manifest.json')), /did not finish/);
  // Finding 13: a collection name in a hand-edited manifest that would read outside the export is refused, and nothing is read from it.
  for (const name of ['../..', '../../etc/passwd', 'grades/../..', '/etc', 'grades/', 'grades/../grades']) {
    await broken((outDir) => rewriteManifest(outDir, (manifest) => { manifest.collections[0].collection = name; }, { reseal: true }), new RegExp(`"${name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}" is not a collection name the export writes: nothing is read from it`));
  }
  // Files re-made to agree with a manifest re-made to agree with them: the records themselves are still checked.
  const reseal = (outDir, name, text) => {
    fs.writeFileSync(path.join(outDir, exportFileFor(name)), text);
    rewriteManifest(outDir, (manifest) => {
      const entry = manifest.collections.find((candidate) => candidate.collection === name);
      Object.assign(entry, { bytes: Buffer.byteLength(text), sha256: sha256(text), documents: text.split('\n').length - 1 });
      manifest.totals.documents = manifest.collections.reduce((sum, candidate) => sum + candidate.documents, 0);
      manifest.totals.bytes = manifest.collections.reduce((sum, candidate) => sum + candidate.bytes, 0);
    }, { reseal: true });
  };
  await broken((outDir) => { const text = fs.readFileSync(grades(outDir), 'utf8'); reseal(outDir, 'grades', text + text.split('\n')[0] + '\n'); }, /grades: the record "grades\/stu-1" appears twice/);
  await broken((outDir) => reseal(outDir, 'grades', `${canonicalJson({ path: 'pathQuestionBank/q-1', id: 'q-1', data: {} })}\n`), /grades: the record "pathQuestionBank\/q-1" does not belong in this file/);
  await broken((outDir) => reseal(outDir, 'grades', '{"path":"grades/stu-1","id":"stu-1","data":{}'), /cut off/);
  await broken((outDir) => reseal(outDir, 'grades', 'not json\n'), /grades: line 1 is not JSON/);
  assert.match(verifyDistrictExport(path.join(clean, 'nowhere')).problems[0], /is not a directory/);
});

test('the scripts: a dry run by default, nothing without --execute, --project and --out typed out, and an unknown argument stops them', () => {
  const script = (name, args) => spawnSync(process.execPath, [`scripts/${name}`, ...args], { cwd: repoRoot, encoding: 'utf8', env: { ...process.env, GOOGLE_APPLICATION_CREDENTIALS: '/nonexistent', FIRESTORE_EMULATOR_HOST: '' } });
  const dry = script('export-district-data.mjs', ['--district', CURRENT, '--assume-single-district']);
  assert.equal(dry.status, 0, dry.stderr);
  assert.match(dry.stdout, /^DRY RUN\. Export of district/);
  assert.match(dry.stdout, /Would read \d+ top-level collections/);
  assert.match(dry.stdout, /Would NOT read[\s\S]*pathQuestionBank/);
  assert.match(dry.stdout, /nothing was read or written/);

  const refused = (args, expected) => {
    const result = script('export-district-data.mjs', args);
    assert.equal(result.status, 2, `${args.join(' ')}\n${result.stdout}${result.stderr}`);
    assert.match(result.stderr, expected);
    assert.match(result.stderr, /Nothing was read or written/);
  };
  refused([], /--district <id> is needed/);
  refused(['--district', CURRENT, '--execute'], /--execute needs --project[\s\S]*--execute needs --out/);
  refused(['--district', CURRENT, '--execute', '--project', 'demo-x'], /--execute needs --out/);
  refused(['--district', CURRENT, '--execute', '--out', '/tmp/x'], /--execute needs --project/);
  refused(['--district', CURRENT, '--excute', '--project', 'demo-x', '--out', '/tmp/x'], /Unknown argument "--excute"/);
  refused(['--district', '--execute'], /--district needs a value/);
  refused(['--district', CURRENT, '--project', 'a', '--project', 'b'], /--project was given twice/);
  const wrongDistrict = script('export-district-data.mjs', ['--district', 'north-district', '--assume-single-district']);
  assert.equal(wrongDistrict.status, 1);
  assert.match(wrongDistrict.stderr, /not the current district/);

  const verify = script('verify-district-export.mjs', []);
  assert.equal(verify.status, 2);
  const missing = script('verify-district-export.mjs', [path.join(os.tmpdir(), 'no-such-export-directory')]);
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /DOES NOT VERIFY/);
});

test('the readback script: exit 0 for a whole, complete export; 1 for a damaged one and for one that says it is incomplete', async () => {
  const verify = (directory) => spawnSync(process.execPath, ['scripts/verify-district-export.mjs', directory], { cwd: repoRoot, encoding: 'utf8' });
  const whole = newDirectory();
  await run(school(), { outDir: whole });
  const good = verify(whole);
  assert.equal(good.status, 0, good.stderr);
  assert.match(good.stdout, /Verified: every file matches the manifest, and the export is complete\./);

  const incomplete = newDirectory();
  const db = school();
  db.put('mysteryCollection/m-1', {});
  await run(db, { outDir: incomplete });
  const partial = verify(incomplete);
  assert.equal(partial.status, 1);
  assert.match(partial.stdout, /NOT COMPLETE[\s\S]*mysteryCollection/);

  fs.appendFileSync(path.join(whole, 'collections', 'grades.jsonl'), '{}\n');
  const damaged = verify(whole);
  assert.equal(damaged.status, 1);
  assert.match(damaged.stderr, /DOES NOT VERIFY[\s\S]*grades/);
});
