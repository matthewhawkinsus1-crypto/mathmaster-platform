// IS THE CURRENT DISTRICT COMPLETE BEFORE ANOTHER IS ADDED? (gap 8 of the
// two-district rehearsal; scripts/lib/districtCompleteness.mjs and the record
// writer, scripts/lib/districtRecordWriter.mjs.) On fake databases: the count
// covers every collection the backfill plans; a report proves completeness only
// when it is unedited, the current district's, this project's, under 30 minutes
// old, complete in every planned collection; and the writer will not write a
// second district's record without one. The rehearsal (step 3a) runs it for real.

import assert from 'node:assert/strict';
import test from 'node:test';

import { resolveDistrictProfile, buildDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { backfillPlan } from '../../scripts/lib/districtBackfill.mjs';
import { COMPLETENESS_MAX_AGE_MS, completenessFingerprint, completenessProblems, countAllCollections } from '../../scripts/lib/districtCompleteness.mjs';
import { districtRecordWrites, writeDistrictRecord } from '../../scripts/lib/districtRecordWriter.mjs';
import { FakeDistrictDatabase } from './helpers/fakeDistrictDatabase.mjs';

const CURRENT = resolveDistrictProfile().id;
const PROJECT = 'demo-completeness';
const NOW = new Date('2026-12-11T12:00:00.000Z');
const minutesBefore = (minutes) => () => new Date(NOW.getTime() - minutes * 60000);

/** The current district's record, and records of some collections: `none` of them without a district. */
const database = ({ none = 0 } = {}) => {
  const seed = {};
  districtRecordWrites(resolveDistrictProfile()).forEach((write) => { seed[write.path] = write.data; });
  seed['classes/c-01'] = { name: 'Period 1', [DISTRICT_FIELD]: CURRENT };
  seed['grades/s-01'] = { name: 'A student', [DISTRICT_FIELD]: CURRENT };
  for (let index = 1; index <= none; index += 1) seed[`presence/p-${index}`] = { online: true };
  const db = new FakeDistrictDatabase(seed);
  // The writer creates in a batch; the fake's batch sets (whether a create fails over an existing record is the
  // writer's own test's, districtRecord.test.mjs).
  db.batch = () => {
    const pending = [];
    return { create: (ref, data) => pending.push([ref.path, data]), commit: async () => pending.forEach(([documentPath, data]) => db.put(documentPath, data)) };
  };
  return db;
};
const reportOf = async (db, { at = minutesBefore(5), project = PROJECT, district = CURRENT } = {}) => countAllCollections({ db, district, project, now: at });
const reseal = (report) => ({ ...report, fingerprint: completenessFingerprint(report) });

test('the count covers every collection the backfill plans, the ones the browser rewrites whole included', async () => {
  const report = await reportOf(database({ none: 2 }));
  assert.deepEqual(report.collections.map((entry) => entry.collection), backfillPlan().map((entry) => entry.collection));
  assert.ok(report.collections.some((entry) => entry.collection === 'presence'), 'a collection the browser rewrites whole');
  assert.deepEqual(report.collections.find((entry) => entry.collection === 'presence'), { collection: 'presence', records: 2, alreadyThisDistrict: 0, anotherDistrict: 0, none: 2 });
  assert.equal(report.withoutDistrict, 2);
  assert.deepEqual([report.district, report.project, report.countedAt], [CURRENT, PROJECT, minutesBefore(5)().toISOString()]);
  assert.equal(report.fingerprint, completenessFingerprint(report));
});

test('KG20 (the break rehearsal): the connection check\'s own document is shown apart, and is no record without a district', async () => {
  const db = database();
  db.put('grades/test_connection', { ok: true });
  const report = await reportOf(db);
  assert.equal(report.withoutDistrict, 0);
  const grades = report.collections.find((entry) => entry.collection === 'grades');
  assert.deepEqual([grades.records, grades.none, grades.connectionProbe], [1, 0, 1]);
  assert.equal(Object.hasOwn(report.collections.find((entry) => entry.collection === 'classes'), 'connectionProbe'), false);
  assert.deepEqual(completenessProblems(report, { district: CURRENT, project: PROJECT, now: NOW }), []);
});

test('a report proves completeness only when unedited, this district\'s, this project\'s, fresh and complete', async () => {
  const good = await reportOf(database());
  const check = (report, overrides = {}) => completenessProblems(report, { district: CURRENT, project: PROJECT, now: NOW, ...overrides }).join(' ');
  assert.equal(check(good), '');
  assert.match(check({ ...good, withoutDistrict: 0, collections: good.collections.map((entry) => ({ ...entry })) , district: 'another-district' }), /fingerprint does not match/);
  assert.match(check(reseal({ ...good, district: 'another-district' })), /counts the district "another-district"/);
  assert.match(check(reseal({ ...good, project: 'demo-another-project' })), /counted in the project "demo-another-project", not "demo-completeness"/);
  assert.match(check(good, { project: 'mathmaster-live' }), /not "mathmaster-live"/);
  assert.equal(COMPLETENESS_MAX_AGE_MS, 30 * 60000);
  assert.equal(check(await reportOf(database(), { at: minutesBefore(29) })), '', '29 minutes old is fresh');
  assert.match(check(await reportOf(database(), { at: minutesBefore(31) })), /must be under 30 minutes old/);
  assert.match(check(await reportOf(database(), { at: minutesBefore(-5) })), /must be under 30 minutes old/, 'a report from the future');
  assert.match(check(reseal({ ...good, collections: good.collections.filter((entry) => entry.collection !== 'presence') })), /does not count presence/);
  assert.match(check(await reportOf(database({ none: 3 }))), /Records without a district remain: presence \(3\)/);
  assert.match(check({ ...good, kind: 'something-else' }), /not a completeness report/);
  assert.match(check(null), /not a completeness report/);
});

test('the writer writes a second district\'s record only with a report proving the current one complete', async () => {
  const north = buildDistrictProfile('north-district', { name: 'North', shortName: 'North', state: 'TX' });
  const write = (db, extra = {}) => writeDistrictRecord({ db, profile: north, execute: true, project: PROJECT, now: () => NOW, ...extra });
  await assert.rejects(write(database()), /Another district already has a record \([^)]*\)\. The record of "north-district" is written only once the current district .* is complete[\s\S]*No completeness report was given/);
  await assert.rejects(write(database(), { completeness: await reportOf(database(), { at: minutesBefore(45) }) }), /under 30 minutes old/);
  await assert.rejects(write(database(), { completeness: await reportOf(database(), { project: 'demo-elsewhere' }) }), /counted in the project "demo-elsewhere"/);
  await assert.rejects(write(database({ none: 1 }), { completeness: await reportOf(database({ none: 1 })) }), /Records without a district remain: presence \(1\)/);
  const db = database();
  assert.equal((await write(db, { completeness: await reportOf(db) })).outcome, 'written');
  // The current district's own record, written again with no other district's there, needs no report: "unchanged".
  const alone = database();
  assert.equal((await writeDistrictRecord({ db: alone, profile: resolveDistrictProfile(), execute: true })).outcome, 'unchanged');
});

test('D2: a second ACTIVE district\'s record is refused while stampNewWrites is on and requestDistrictFromAccount off; set up, or with the request\'s district on, it is not', async () => {
  const north = buildDistrictProfile('north-district', { name: 'North', shortName: 'North', state: 'TX' });
  const write = async (switches, options = {}) => {
    const db = database();
    return writeDistrictRecord({ db, profile: north, options, execute: true, project: PROJECT, now: () => NOW, completeness: await reportOf(db), switches });
  };
  const REFUSED = /in this checkout stampNewWrites is on while requestDistrictFromAccount is off: the server would stamp every new record as the current district/;
  await assert.rejects(write({ stampNewWrites: true, requestDistrictFromAccount: false }), REFUSED);
  await assert.rejects(write({ stampNewWrites: true }), REFUSED, 'requestDistrictFromAccount absent counts as off');
  // Nothing was written by a refusal.
  const db = database();
  const before = db.dump();
  await assert.rejects(writeDistrictRecord({ db, profile: north, execute: true, project: PROJECT, now: () => NOW, completeness: await reportOf(db), switches: { stampNewWrites: true } }), REFUSED);
  assert.deepEqual(db.dump(), before);
  // Not refused: the request's district on; stamping off (as shipped); a record being set up.
  assert.equal((await write({ stampNewWrites: true, requestDistrictFromAccount: true })).outcome, 'written');
  assert.equal((await write({ stampNewWrites: false, requestDistrictFromAccount: false })).outcome, 'written');
  assert.equal((await write({ stampNewWrites: true, requestDistrictFromAccount: false }, { status: 'setup' })).outcome, 'written');
  // As shipped, the checkout's own switches: stamping is off, so it is written.
  const shipped = database();
  assert.equal((await writeDistrictRecord({ db: shipped, profile: north, execute: true, project: PROJECT, now: () => NOW, completeness: await reportOf(shipped) })).outcome, 'written');
  // The current district's own record, with no other there, is never asked.
  assert.equal((await writeDistrictRecord({ db: database(), profile: resolveDistrictProfile(), execute: true, switches: { stampNewWrites: true } })).outcome, 'unchanged');
});
