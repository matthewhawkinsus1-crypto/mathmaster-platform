// DELETING ONE DISTRICT'S DATA (scripts/lib/districtPurge.mjs,
// scripts/purge-district-data.mjs; priorities item 26, decision log Q11).
//
//   - nothing is deleted unless the district's record says `ended`, its
//     retention period has passed, a complete export of that district is
//     supplied and the database still holds exactly what it holds, and
//     execute, the project and "I understand this deletes" were all given;
//   - a refusal comes before the first delete, and says every reason;
//   - what is deleted is what the export lists and nothing else: never a
//     platform collection, never another district's record;
//   - a run that is cut off can be finished, and only with the same export;
//   - it ends with a certificate: what, how many, when, by whom, and what a
//     database purge does not delete.

import test from 'node:test';
import assert from 'node:assert/strict';
import { stepsAllowed } from './helpers/stepsAllowed.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD } from '../../functions/shared/districtScope.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { DEFAULT_PURGE_AFTER_END_DAYS, districtRecordFromProfile, districtRecordProblems } from '../../functions/shared/districtRecord.mjs';
import { NOT_COVERED_BY_EXPORT, canonicalJson, exportDistrictData, exportFileFor, manifestChecksum, sha256 } from '../../scripts/lib/districtExport.mjs';
import {
  CERTIFICATE_FILE, CERTIFICATE_TEXT_FILE, DISTRICT_DELETION_CERTIFICATE_KIND, DistrictPurgeRefused, PURGE_JOURNAL_FILE,
  certificateChecksum, keptByPurge, purgeAllowedByRecord, purgeDistrictData, purgePathProblem,
} from '../../scripts/lib/districtPurge.mjs';
import { DISTRICT_SETTINGS_DOCS, PLATFORM_SETTINGS_DOCS, TENANCY_COLLECTIONS } from './tenancy/tenancyInventory.mjs';
import { FakeDistrictDatabase } from './helpers/fakeDistrictDatabase.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CURRENT = resolveDistrictProfile().id;
const PROJECT = 'demo-purge-test';
const ENDED_AT = '2026-09-01T00:00:00.000Z';
const DAY = 24 * 60 * 60 * 1000;
const AFTER_RETENTION = () => new Date('2026-12-10T12:00:00.000Z');

const temporary = [];
const newDirectory = (name = 'dir') => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'district-purge-test-'));
  temporary.push(directory);
  return path.join(directory, name);
};
test.after(() => temporary.forEach((directory) => fs.rmSync(directory, { recursive: true, force: true })));

/** The district's real record shape, ended. */
const endedRecord = (overrides = {}) => ({ ...districtRecordFromProfile(resolveDistrictProfile(), { status: 'ended', endedAt: ENDED_AT }).record, ...overrides });

const PLATFORM_PATHS = ['pathQuestionBank/q-1', 'pathReleaseJobs/j-1/chunks/k-1', 'platformFlags/flags', 'settings/serverGrading'];
const KEPT_PATHS = [`districts/${CURRENT}`, `districts/${CURRENT}/settings/policy`];
const DISTRICT_PATHS = [
  'assignments/a-1', 'classes/c-1', 'classes/c-1/classPointAnnouncements/n-1', 'disciplineStatus/current',
  `districts/${CURRENT}/settings/classSchedule`,
  'grades/stu-1', 'grades/stu-1/attemptSignals/sig-1', 'grades/stu-1/scratchpads/pad-1', 'grades/stu-2', 'grades/stu-gone/responseDetail/r-1',
  'settings/classSchedule',
];

const endedSchool = (record = endedRecord()) => new FakeDistrictDatabase({
  'grades/stu-1': { name: 'Ada', average: 91 },
  'grades/stu-1/attemptSignals/sig-1': { kind: 'pause' },
  'grades/stu-1/scratchpads/pad-1': { strokes: [1, 2, 3] },
  'grades/stu-2': { name: 'Ben', average: 78 },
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
  ...(record ? { [`districts/${CURRENT}`]: record } : {}),
  [`districts/${CURRENT}/settings/policy`]: { version: 1, values: {} },
  // A district's own settings document, where they will live (priorities item 21).
  [`districts/${CURRENT}/settings/classSchedule`]: { bells: ['8:05'] },
});

const exportOf = async (db, options = {}) => {
  const outDir = newDirectory('export');
  await exportDistrictData({ db, district: CURRENT, project: PROJECT, outDir, execute: true, assumeSingleDistrict: true, ...options });
  return outDir;
};
const purge = (db, exportDir, options = {}) => purgeDistrictData({
  db, district: CURRENT, project: PROJECT, exportDir, outDir: newDirectory('certificate'), execute: true, confirmDeletes: true,
  operator: 'Pat Operator', assumeSingleDistrict: true, now: AFTER_RETENTION, currentDistrictId: CURRENT, ...options,
});
/** The purge is refused for this reason, before anything is deleted or written. */
const refused = async (db, exportDir, options, expected) => {
  const before = db.dump();
  const writesBefore = db.writes().length;
  const outDir = options.outDir ?? newDirectory('certificate');
  const entriesBefore = fs.existsSync(outDir) ? fs.readdirSync(outDir).sort() : null;
  await assert.rejects(purge(db, exportDir, { ...options, outDir }), (error) => {
    assert.ok(error instanceof DistrictPurgeRefused, `${error.name}: ${error.message}`);
    assert.match(error.reasons.join('\n'), expected);
    return true;
  });
  assert.equal(db.writes().length, writesBefore, 'nothing was deleted');
  assert.deepEqual(db.dump(), before);
  assert.deepEqual(fs.existsSync(outDir) ? fs.readdirSync(outDir).sort() : null, entriesBefore, 'no journal and no certificate were written');
};

test('a dry run told to read the record (the script\'s --project) refuses exactly where the real run refuses on the record, and reads only that one document', async () => {
  const cases = [
    { name: 'retention not passed', record: endedRecord(), now: () => new Date(new Date(ENDED_AT).getTime() + 5 * DAY), expected: /The retention period has not passed/ },
    { name: 'still active', record: endedRecord({ status: 'active' }), now: AFTER_RETENTION, expected: /Its data is deleted only when its status is "ended"/ },
    { name: 'no record', record: null, now: AFTER_RETENTION, expected: /There is no record for the district/ },
  ];
  for (const { name, record, now, expected } of cases) {
    const db = endedSchool(record);
    // eslint-disable-next-line no-await-in-loop
    const exportDir = await exportOf(db);
    db.calls = [];
    const before = db.dump();
    // eslint-disable-next-line no-await-in-loop
    const dry = await purgeDistrictData({ db, district: CURRENT, project: PROJECT, exportDir, assumeSingleDistrict: true, currentDistrictId: CURRENT, now, readRecord: true });
    assert.equal(dry.recordChecked, true, name);
    assert.deepEqual(db.calls, [{ op: 'getAll', paths: [`districts/${CURRENT}`] }], `${name}: one read, of the district's record`);
    assert.match(dry.wouldRefuse.join('\n'), expected, `${name}: the dry run refuses`);
    assert.equal(dry.checkedOnlyWhenExecuting.some((line) => /retention/.test(line)), false, `${name}: the record is no longer "checked only when executing"`);
    assert.deepEqual(db.dump(), before, `${name}: nothing written`);
    assert.equal(db.writes().length, 0, name);
    // The real run refuses for the same reason.
    // eslint-disable-next-line no-await-in-loop
    await refused(db, exportDir, { now }, expected);
  }
  // A record whose retention has passed: the dry run says nothing against it, as the real run would go on.
  const db = endedSchool();
  const exportDir = await exportOf(db);
  const passed = await purgeDistrictData({ db, district: CURRENT, project: PROJECT, exportDir, assumeSingleDistrict: true, currentDistrictId: CURRENT, now: AFTER_RETENTION, readRecord: true });
  assert.deepEqual(passed.wouldRefuse, []);
  // Without readRecord the dry run reads nothing, as before, and still lists the record as checked only when executing.
  db.calls = [];
  const blind = await purgeDistrictData({ db, district: CURRENT, project: PROJECT, exportDir, assumeSingleDistrict: true, currentDistrictId: CURRENT, now: () => new Date(ENDED_AT) });
  assert.deepEqual([blind.recordChecked, db.calls], [false, []]);
  assert.ok(blind.checkedOnlyWhenExecuting.some((line) => /retention period has passed/.test(line)));
});

test('the record a purge reads is the district record\'s own shape, with the day its contract ended', () => {
  const record = endedRecord();
  // `endedAt` rides on the record without making it invalid.
  assert.deepEqual(districtRecordProblems({ record, settings: { version: 1, values: {} } }), []);
  assert.equal(record.retention.purgeAfterEndDays, DEFAULT_PURGE_AFTER_END_DAYS);
  assert.deepEqual(purgeAllowedByRecord(record, CURRENT, AFTER_RETENTION()), {
    reasons: [], endedAt: ENDED_AT, purgeAfterEndDays: 30, purgeAllowedFrom: '2026-10-01T00:00:00.000Z',
  });
  // The database's own timestamp is read as well as text.
  assert.deepEqual(purgeAllowedByRecord({ ...record, endedAt: { toDate: () => new Date(ENDED_AT) } }, CURRENT, AFTER_RETENTION()).reasons, []);
});

test('without execute it is a dry run: the export\'s files are read, no database is touched, nothing is written', async () => {
  const db = endedSchool();
  const exportDir = await exportOf(db);
  db.calls = [];
  const outDir = newDirectory('certificate');
  const result = await purgeDistrictData({ db, district: CURRENT, project: PROJECT, exportDir, outDir, confirmDeletes: true, operator: 'Pat', assumeSingleDistrict: true, currentDistrictId: CURRENT });
  assert.deepEqual([result.executed, result.outcome], [false, 'dry-run']);
  assert.deepEqual(db.calls, []);
  assert.equal(fs.existsSync(outDir), false);
  assert.equal(result.plan.documents, DISTRICT_PATHS.length);
  assert.deepEqual(result.plan.kept.map((entry) => entry.path), KEPT_PATHS);
  assert.deepEqual(Object.fromEntries(result.plan.collections.map((entry) => [entry.collection, entry.documents])), {
    assignments: 1, classes: 1, 'classes/classPointAnnouncements': 1, disciplineStatus: 1, 'districts/settings': 1,
    grades: 2, 'grades/attemptSignals': 1, 'grades/responseDetail': 1, 'grades/scratchpads': 1, settings: 1,
  });
  assert.deepEqual(result.wouldRefuse, []);
  assert.equal(result.checkedOnlyWhenExecuting.length, 3);
  // What the export alone already rules out is said in the dry run.
  const other = await purgeDistrictData({ district: 'north-district', exportDir });
  assert.match(other.wouldRefuse.join('\n'), /export is of the district/);
});

test('an ended district past its retention period, with its export: every exported record is deleted, the platform\'s are untouched, and a certificate is written', async () => {
  const db = endedSchool();
  const exportDir = await exportOf(db);
  const platformBefore = Object.fromEntries(PLATFORM_PATHS.map((place) => [place, db.dump()[place]]));
  db.calls = [];
  const outDir = newDirectory('certificate');
  const { outcome, certificate } = await purge(db, exportDir, { outDir, tool: { name: 'test' } });
  assert.equal(outcome, 'purged');

  // What is left: the platform's, and the two documents a purge keeps.
  assert.deepEqual(db.paths(), [...PLATFORM_PATHS, ...KEPT_PATHS].sort());
  PLATFORM_PATHS.forEach((place) => assert.deepEqual(db.dump()[place], platformBefore[place], place));
  // Exactly the district's records were deleted, each once, and nothing else was written.
  assert.deepEqual(db.calls.filter((call) => call.op === 'delete').map((call) => call.path).sort(), [...DISTRICT_PATHS].sort());
  assert.deepEqual(db.calls.filter((call) => !['delete', 'commit', 'getAll', 'listDocuments', 'listCollections'].includes(call.op)), []);
  // The platform's collections were not even read.
  const touched = db.calls.flatMap((call) => call.paths ?? [call.path]).filter(Boolean);
  PLATFORM_PATHS.forEach((place) => assert.deepEqual(touched.filter((entry) => entry === place || entry.startsWith(`${place.split('/')[0]}/`) && place.split('/')[0] !== 'settings'), [], place));

  // The certificate: what, how many, when, by whom, against which export, and what it does not cover.
  assert.deepEqual([certificate.kind, certificate.district, certificate.project, certificate.operator, certificate.complete, certificate.resumed], [DISTRICT_DELETION_CERTIFICATE_KIND, CURRENT, PROJECT, 'Pat Operator', true, false]);
  assert.equal(certificate.deleted.documents, DISTRICT_PATHS.length);
  assert.equal(certificate.deleted.collections.reduce((sum, entry) => sum + entry.documents, 0), DISTRICT_PATHS.length);
  assert.deepEqual(certificate.deleted.collections.find((entry) => entry.collection === 'grades'), { collection: 'grades', documents: 2 });
  assert.equal(certificate.deleted.collections.some((entry) => entry.collection === 'districts'), false, 'the kept record is not counted as deleted');
  assert.deepEqual(certificate.kept.map((entry) => entry.path), KEPT_PATHS);
  assert.deepEqual(certificate.remaining, []);
  assert.deepEqual(certificate.record, { status: 'ended', endedAt: ENDED_AT, purgeAfterEndDays: 30, purgeAllowedFrom: '2026-10-01T00:00:00.000Z' });
  const manifest = JSON.parse(fs.readFileSync(path.join(exportDir, 'manifest.json'), 'utf8'));
  assert.deepEqual(certificate.export, { manifestSha256: manifest.manifestSha256, completedAt: manifest.completedAt, documents: manifest.totals.documents, ownership: 'assumed-single-district', assumeSingleDistrict: true });
  assert.deepEqual(certificate.notDeleted, NOT_COVERED_BY_EXPORT);
  assert.deepEqual([certificate.startedAt, certificate.completedAt], [AFTER_RETENTION().toISOString(), AFTER_RETENTION().toISOString()]);
  assert.equal(certificate.certificateSha256, certificateChecksum(certificate));
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(outDir, CERTIFICATE_FILE), 'utf8')), certificate);
  const text = fs.readFileSync(path.join(outDir, CERTIFICATE_TEXT_FILE), 'utf8');
  assert.match(text, new RegExp(`Deleted: \\*\\*${DISTRICT_PATHS.length} records\\*\\*`));
  assert.match(text, /Carried out by: Pat Operator/);
  assert.match(text, /\| grades \| 2 \|/);
  assert.match(text, /Database backups/);
  assert.match(text, /Nothing of this district's\. The database was read again/);
  assert.ok(fs.existsSync(path.join(outDir, PURGE_JOURNAL_FILE)));

  // A finished purge is never run again over its certificate.
  await refused(db, exportDir, { outDir }, /already holds a deletion certificate/);
});

test('it refuses without every typed confirmation, and says all of them at once', async () => {
  const db = endedSchool();
  const exportDir = await exportOf(db);
  await refused(db, exportDir, { confirmDeletes: false }, /--i-understand-this-deletes/);
  await refused(db, exportDir, { project: '' }, /project id is needed/);
  await refused(db, exportDir, { operator: ' ' }, /name of the person/);
  await refused(db, exportDir, { outDir: '' }, /directory for the deletion certificate/);
  await refused(db, exportDir, { confirmDeletes: false, operator: '' }, /--i-understand-this-deletes[\s\S]*name of the person/);
  await assert.rejects(purgeDistrictData({ db, exportDir, execute: true, confirmDeletes: true }), /district id is needed/);
  await assert.rejects(purgeDistrictData({ db, district: CURRENT, execute: true, confirmDeletes: true }), /completed export of the district is needed/);
  assert.deepEqual(db.writes(), []);
});

test('it refuses unless the district\'s record says ended, says when, and the retention period has passed', async () => {
  const withRecord = async (record, options, expected) => {
    const db = endedSchool(record);
    await refused(db, await exportOf(db), options, expected);
  };
  await withRecord(endedRecord({ status: 'active' }), {}, /status is "active"/);
  await withRecord(endedRecord({ status: 'suspended' }), {}, /status is "suspended"/);
  // Every status but ended is refused, the ones not yet invented included.
  await withRecord(endedRecord({ status: 'setup' }), {}, /status is "setup"/);
  await withRecord(endedRecord({ status: 'ENDED' }), {}, /status is "ENDED"/);
  const { status: _noStatus, ...noStatus } = endedRecord();
  await withRecord(noStatus, {}, /status is "undefined"/);
  const { endedAt: _noDate, ...noEndDate } = endedRecord();
  await withRecord(noEndDate, {}, /does not say when its contract ended/);
  await withRecord(endedRecord({ endedAt: 'soon' }), {}, /does not say when its contract ended/);
  await withRecord(endedRecord({ retention: {} }), {}, /no valid retention period/);
  await withRecord(endedRecord({ retention: { purgeAfterEndDays: -1 } }), {}, /no valid retention period/);
  await withRecord(endedRecord({ id: 'someone-else' }), {}, /says it is for "someone-else"/);
  await withRecord(null, {}, /There is no record for the district/);
  await withRecord(endedRecord({ endedAt: '2027-01-01T00:00:00.000Z' }), {}, /has not come yet/);

  // The period is counted from the day the contract ended: one millisecond early is refused, the moment itself is allowed.
  const allowedFrom = new Date(ENDED_AT).getTime() + DEFAULT_PURGE_AFTER_END_DAYS * DAY;
  await withRecord(endedRecord(), { now: () => new Date(allowedFrom - 1) }, /retention period has not passed[\s\S]*2026-10-01T00:00:00\.000Z/);
  const onTheDay = endedSchool();
  assert.equal((await purge(onTheDay, await exportOf(onTheDay), { now: () => new Date(allowedFrom) })).outcome, 'purged');
  // A district's own agreement can set another period: it is the record's number that counts.
  await withRecord(endedRecord({ retention: { purgeAfterEndDays: 365 } }), {}, /period is 365 day\(s\)/);
  const none = endedSchool(endedRecord({ retention: { purgeAfterEndDays: 0 } }));
  assert.equal((await purge(none, await exportOf(none), { now: () => new Date(ENDED_AT) })).outcome, 'purged');
});

test('it refuses an export that is missing, damaged, incomplete, of another district or project, or made another way', async () => {
  const db = endedSchool();
  const exportDir = await exportOf(db);
  await refused(db, path.join(exportDir, 'nowhere'), {}, /does not read back clean/);
  await refused(db, exportDir, { district: 'north-district', assumeSingleDistrict: false }, /export is of the district/);
  await refused(db, exportDir, { project: 'another-project' }, /export was made from the project "demo-purge-test", not "another-project"/);
  await refused(db, exportDir, { assumeSingleDistrict: false }, /export assumed a single district/);
  // Audit finding 6: an export records the backend it was read from, and is never the proof for deleting from the other one.
  assert.equal(JSON.parse(fs.readFileSync(path.join(exportDir, 'manifest.json'), 'utf8')).backend, 'live', 'with no emulator variable, the live backend');
  await refused(db, await exportOf(db, { backend: 'emulator' }), { backend: 'live' }, /The export was read from the emulator backend, and this run is on the live one\. An export of one is never the proof for deleting from the other\./);
  await refused(db, exportDir, { backend: 'emulator' }, /read from the live backend, and this run is on the emulator one/);
  const older = await exportOf(db);
  const olderManifest = JSON.parse(fs.readFileSync(path.join(older, 'manifest.json'), 'utf8'));
  delete olderManifest.backend;
  delete olderManifest.manifestSha256;
  olderManifest.manifestSha256 = manifestChecksum(olderManifest);
  fs.writeFileSync(path.join(older, 'manifest.json'), `${JSON.stringify(olderManifest, null, 2)}\n`);
  await refused(db, older, {}, /does not say which backend it was read from \(it was made before exports recorded it\)\. Export the district again\./);

  const damaged = await exportOf(db);
  fs.appendFileSync(path.join(damaged, 'collections', 'grades.jsonl'), '\n');
  await refused(db, damaged, {}, /does not read back clean: grades/);

  const unfinished = await exportOf(db);
  fs.rmSync(path.join(unfinished, 'manifest.json'));
  await refused(db, unfinished, {}, /did not finish/);

  // An export that says it is incomplete (a collection nobody has classified was in the database).
  const stray = endedSchool();
  stray.put('mysteryCollection/m-1', {});
  await refused(stray, await exportOf(stray), {}, /export says it is not complete[\s\S]*mysteryCollection/);

  // A stamped export cannot be used for an assumed purge.
  const stamped = new FakeDistrictDatabase({ 'grades/s': { [DISTRICT_FIELD]: CURRENT }, [`districts/${CURRENT}`]: endedRecord() });
  await refused(stamped, await exportOf(stamped, { assumeSingleDistrict: false }), {}, /export did not/);
});

test('it refuses when the database no longer holds exactly what was exported', async () => {
  const changed = async (change, expected) => {
    const db = endedSchool();
    const exportDir = await exportOf(db);
    change(db);
    await refused(db, exportDir, {}, expected);
  };
  await changed((db) => db.put('grades/stu-3', { name: 'New since the export' }), /grades: the database holds 3 record\(s\) and the export holds 2[\s\S]*Export the district again/);
  await changed((db) => db.put('grades/stu-1', { name: 'Ada', average: 95 }), /grades: the same number of records as the export \(2\), but at least one has changed/);
  await changed((db) => db.documents.delete('grades/stu-2'), /grades: the database holds 1 record\(s\) and the export holds 2/);
  await changed((db) => db.documents.delete('assignments/a-1'), /assignments: the export holds 1 record\(s\) and the database holds none/);
  await changed((db) => db.put('walkthroughSessions/w-1', {}), /walkthroughSessions: the database holds 1 record\(s\) and the export holds none/);
  await changed((db) => db.put('grades/stu-1/supportEvidence/e-1', {}), /grades\/supportEvidence: the database holds 1/);
  await changed((db) => db.put('mysteryCollection/m-1', {}), /records the export could not have covered: mysteryCollection/);
  await changed((db) => db.put('grades/stu-2', { name: 'Ben', average: 78, [DISTRICT_FIELD]: 'other-district' }), /cannot be assumed/);
});

test('assuming one district is refused when another district has a record; the other district\'s record is never touched', async () => {
  const db = endedSchool();
  const exportDir = await exportOf(db);
  db.put('districts/north-district', { id: 'north-district', status: 'active' });
  await refused(db, exportDir, {}, /other districts have records \(north-district\)/);
  await refused(db, exportDir, { currentDistrictId: 'north-district' }, /not the current district/);
});

test('a path that is not the district\'s is never deleted, whatever an export says', async () => {
  // The guard itself, over the whole inventory.
  Object.keys(TENANCY_COLLECTIONS).filter((name) => !name.includes('/')).forEach((name) => {
    const problem = purgePathProblem(`${name}/${name === 'settings' ? DISTRICT_SETTINGS_DOCS[0] : 'x'}`, CURRENT);
    const deep = purgePathProblem(`${name}/${name === 'settings' ? DISTRICT_SETTINGS_DOCS[0] : 'x'}/anything/y`, CURRENT);
    if (TENANCY_COLLECTIONS[name] === 'platform') {
      assert.match(problem, /platform collection/, name);
      assert.match(deep, /platform collection/, name);
    } else if (TENANCY_COLLECTIONS[name] === 'districtRecord') {
      // The districts' own records: a record that is not this district's is never deleted (this district's is below).
      assert.match(problem, /another district's record/, name);
      assert.match(deep, /another district's record/, name);
    } else {
      assert.deepEqual([problem, deep], [null, null], name);
    }
  });
  PLATFORM_SETTINGS_DOCS.forEach((id) => assert.match(purgePathProblem(`settings/${id}`, CURRENT), /not one of the district's settings/));
  assert.match(purgePathProblem('settings/somethingNew', CURRENT), /not one of the district's settings/);
  assert.match(purgePathProblem('mysteryCollection/m-1', CURRENT), /does not list/);
  assert.match(purgePathProblem('districts/north-district', CURRENT), /another district's record/);
  assert.match(purgePathProblem('districts/north-district/settings/policy', CURRENT), /another district's record/);
  keptByPurge(CURRENT).forEach((kept) => assert.match(purgePathProblem(kept.path, CURRENT), /a purge keeps/));
  assert.equal(purgePathProblem(`districts/${CURRENT}/settings/classSchedule`, CURRENT), null);
  ['grades', 'grades/', 'grades/a/b', '', null, 'grades//x/y'].forEach((bad) => assert.match(purgePathProblem(bad, CURRENT), /not a document path/));

  // An export re-made by hand to list a platform record, with every checksum fixed so it reads back clean.
  const tampered = async (collection, line) => {
    const db = endedSchool();
    const exportDir = await exportOf(db);
    const file = path.join(exportDir, exportFileFor(collection));
    const text = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '') + line;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
    const manifestFile = path.join(exportDir, 'manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
    const entry = manifest.collections.find((candidate) => candidate.collection === collection) ?? manifest.collections[manifest.collections.push({ collection, file: exportFileFor(collection) }) - 1];
    Object.assign(entry, { documents: text.split('\n').length - 1, bytes: Buffer.byteLength(text), sha256: sha256(text) });
    manifest.totals = { collections: manifest.collections.length, documents: manifest.collections.reduce((sum, each) => sum + each.documents, 0), bytes: manifest.collections.reduce((sum, each) => sum + each.bytes, 0) };
    manifest.manifestSha256 = manifestChecksum(manifest);
    fs.writeFileSync(manifestFile, JSON.stringify(manifest));
    return { db, exportDir };
  };
  const line = (documentPath) => `${canonicalJson({ path: documentPath, id: documentPath.split('/').at(-1), createTime: null, updateTime: null, data: {} })}\n`;
  for (const [collection, documentPath, expected] of [
    ['pathQuestionBank', 'pathQuestionBank/q-1', /"pathQuestionBank\/q-1" is in a platform collection/],
    ['settings', 'settings/serverGrading', /"settings\/serverGrading" is not one of the district's settings/],
    ['districts', 'districts/north-district', /another district's record/],
    ['mysteryCollection', 'mysteryCollection/m-1', /does not list/],
  ]) {
    const { db, exportDir } = await tampered(collection, line(documentPath));
    await refused(db, exportDir, {}, expected);
    // The dry run says so too.
    assert.match((await purgeDistrictData({ district: CURRENT, exportDir, assumeSingleDistrict: true })).wouldRefuse.join('\n'), expected);
  }
});

test('a purge that is cut off leaves a journal, and is finished only with --resume and the same export', async () => {
  const db = endedSchool();
  const exportDir = await exportOf(db);
  const outDir = newDirectory('certificate');
  // The database fails on the third batch of deletes.
  const realBatch = db.batch.bind(db);
  let commits = 0;
  db.batch = () => {
    const batch = realBatch();
    const commit = batch.commit.bind(batch);
    batch.commit = async () => {
      commits += 1;
      if (commits === 3) throw new Error('the connection dropped');
      return commit();
    };
    return batch;
  };
  await assert.rejects(purge(db, exportDir, { outDir }), /the connection dropped/);
  const deletedSoFar = db.calls.filter((call) => call.op === 'delete').length;
  assert.ok(deletedSoFar > 0 && deletedSoFar < DISTRICT_PATHS.length, 'cut off part-way');
  assert.deepEqual(fs.readdirSync(outDir), [PURGE_JOURNAL_FILE], 'a journal and no certificate');
  db.batch = realBatch;

  // Not without --resume; not with another export; not with a record that was not exported.
  await refused(db, exportDir, { outDir }, /journal of a purge that did not finish[\s\S]*--resume/);
  const otherDb = endedSchool();
  await refused(db, await exportOf(otherDb), { outDir, resume: true }, /different district, project or export/);
  await refused(db, exportDir, { outDir: newDirectory('elsewhere'), resume: true }, /no purge journal/);
  db.put('grades/stu-new', { name: 'Written after the purge began' });
  await refused(db, exportDir, { outDir, resume: true }, /1 record\(s\) that are not in the export, or changed since it\. Nothing is deleted that was not exported\./);
  await assert.rejects(purge(db, exportDir, { outDir, resume: true }), (error) => !error.reasons.join('\n').includes('stu-new'), 'the refusal is printed: it names no student (finding 11)');
  db.documents.delete('grades/stu-new');
  const survivor = db.paths().find((place) => DISTRICT_PATHS.includes(place));
  const original = db.dump()[survivor];
  db.put(survivor, { ...original, changed: true });
  await refused(db, exportDir, { outDir, resume: true }, /not in the export, or changed since it/);

  // With the same export and the records as they were exported, it finishes.
  const fresh = endedSchool();
  db.documents.set(survivor, fresh.documents.get(survivor));
  const { outcome, certificate } = await purge(db, exportDir, { outDir, resume: true });
  assert.deepEqual([outcome, certificate.resumed, certificate.complete, certificate.deleted.documents], ['purged', true, true, DISTRICT_PATHS.length]);
  assert.deepEqual(db.paths(), [...PLATFORM_PATHS, ...KEPT_PATHS].sort());
});

test('anything of the district\'s still there after the deletes is listed, and the certificate says it is not complete', async () => {
  const db = endedSchool();
  const exportDir = await exportOf(db);
  // Something writes a new record while the purge is deleting.
  const realBatch = db.batch.bind(db);
  let wrote = false;
  db.batch = () => {
    const batch = realBatch();
    const commit = batch.commit.bind(batch);
    batch.commit = async () => {
      await commit();
      if (!wrote) db.put('grades/stu-late', { name: 'Written during the purge' });
      wrote = true;
    };
    return batch;
  };
  const outDir = newDirectory('certificate');
  const { outcome, certificate } = await purge(db, exportDir, { outDir });
  assert.equal(outcome, 'purged-incomplete');
  assert.equal(certificate.complete, false);
  assert.deepEqual(certificate.remaining, [{ collection: 'grades', documents: 1 }]);
  assert.ok(db.paths().includes('grades/stu-late'), 'a record that was not exported is not deleted');
  assert.match(fs.readFileSync(path.join(outDir, CERTIFICATE_TEXT_FILE), 'utf8'), /\*\*NOT COMPLETE\.\*\*[\s\S]*- grades: 1 record\(s\)/);
});

test('with records stamped by district: one district is purged and another district\'s records are left exactly as they were', async () => {
  const other = { id: 'north-district', status: 'active' };
  const db = new FakeDistrictDatabase({
    'grades/mine': { name: 'Ada', [DISTRICT_FIELD]: CURRENT },
    'grades/mine/attemptSignals/s-1': { kind: 'pause' },
    'classes/c-mine': { name: 'P1', [DISTRICT_FIELD]: CURRENT },
    'grades/theirs': { name: 'Cy', [DISTRICT_FIELD]: 'north-district' },
    'grades/theirs/attemptSignals/s-2': { kind: 'pause' },
    'classes/c-theirs': { name: 'P2', [DISTRICT_FIELD]: 'north-district' },
    'pathQuestionBank/q-1': { prompt: 'shared' },
    [`districts/${CURRENT}`]: endedRecord(),
    'districts/north-district': other,
  });
  const exportDir = await exportOf(db, { assumeSingleDistrict: false });
  const { outcome, certificate } = await purge(db, exportDir, { assumeSingleDistrict: false });
  assert.deepEqual([outcome, certificate.deleted.documents, certificate.export.ownership], ['purged', 3, 'stamped']);
  assert.deepEqual(db.paths(), ['classes/c-theirs', 'districts/north-district', `districts/${CURRENT}`, 'grades/theirs', 'grades/theirs/attemptSignals/s-2', 'pathQuestionBank/q-1'].sort());
  assert.deepEqual(db.dump()['grades/theirs'], { name: 'Cy', [DISTRICT_FIELD]: 'north-district' });
});

test('the script: a dry run by default that touches no database, and nothing runs without every flag typed out', async () => {
  const script = (args) => spawnSync(process.execPath, ['scripts/purge-district-data.mjs', ...args], { cwd: repoRoot, encoding: 'utf8', env: { ...process.env, GOOGLE_APPLICATION_CREDENTIALS: '/nonexistent', FIRESTORE_EMULATOR_HOST: '' } });
  const exportDir = await exportOf(endedSchool());
  const dry = script(['--district', CURRENT, '--export', exportDir, '--assume-single-district']);
  assert.equal(dry.status, 0, dry.stdout + dry.stderr);
  assert.match(dry.stdout, /^DRY RUN\. Purge of district/);
  assert.match(dry.stdout, new RegExp(`Would DELETE ${DISTRICT_PATHS.length} records in 10 collections`));
  assert.match(dry.stdout, /Would keep:[\s\S]*districts\//);
  assert.match(dry.stdout, /nothing was read from a database, written or deleted/);
  assert.match(dry.stdout, /THE DISTRICT'S RECORD WAS NOT READ \(no --project\)/);
  // A dry run that already knows the purge would be refused says so and exits 1.
  const mismatch = script(['--district', CURRENT, '--export', exportDir]);
  assert.equal(mismatch.status, 1);
  assert.match(mismatch.stdout, /AS THINGS STAND IT WOULD REFUSE:[\s\S]*export assumed a single district/);

  const stopped = (args, expected) => {
    const result = script(args);
    assert.equal(result.status, 2, `${args.join(' ')}\n${result.stdout}${result.stderr}`);
    assert.match(result.stderr, expected);
    assert.match(result.stderr, /Nothing was read, written or deleted/);
  };
  stopped([], /--district <id> is needed[\s\S]*--export <export-directory> is needed/);
  stopped(['--district', CURRENT], /--export <export-directory> is needed/);
  stopped(['--district', CURRENT, '--export', exportDir, '--execute'], /--execute needs --project[\s\S]*--execute needs --i-understand-this-deletes/);
  stopped(['--district', CURRENT, '--export', exportDir, '--execute', '--project', PROJECT], /--execute needs --i-understand-this-deletes/);
  stopped(['--district', CURRENT, '--export', exportDir, '--execute', '--i-understand-this-deletes'], /--execute needs --project/);
  stopped(['--district', CURRENT, '--export', exportDir, '--i-understand-this-deletes'], /mean nothing without --execute/);
  stopped(['--district', CURRENT, '--export', exportDir, '--execute', '--project', PROJECT, '--i-understand-this-delete'], /Unknown argument "--i-understand-this-delete"/);
  stopped(['--district', CURRENT, '--export', exportDir, '--yes'], /Unknown argument "--yes"/);
});

test('--during-closing: when the closing runs out it stops before the next batch, and --resume finishes it', async () => {
  const db = endedSchool();
  const exportDir = await exportOf(db);
  const outDir = newDirectory('certificate');
  const left = () => DISTRICT_PATHS.filter((place) => Object.hasOwn(db.dump(), place)).length;
  await assert.rejects(purge(db, exportDir, { outDir, beforeStep: stepsAllowed(1) }), /Stopped before the next step/);
  assert.ok(left() > 0 && left() < DISTRICT_PATHS.length, 'the first batch only');
  const { outcome, certificate } = await purge(db, exportDir, { outDir, resume: true, beforeStep: stepsAllowed(99) });
  assert.deepEqual([outcome, certificate.complete, left()], ['purged', true, 0]);
});
