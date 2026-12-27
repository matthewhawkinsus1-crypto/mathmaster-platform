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
import { COMPLETENESS_MAX_AGE_MS, EXPECTED_WITHOUT_DISTRICT, completenessFingerprint, completenessProblems, countAllCollections } from '../../scripts/lib/districtCompleteness.mjs';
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
  assert.deepEqual(report.collections.find((entry) => entry.collection === 'presence'), { collection: 'presence', records: 2, alreadyThisDistrict: 0, anotherDistrict: 0, none: 2, emptyDistrict: 0, notText: 0, unknownDistrict: 0, inactiveDistrict: 0 });
  assert.equal(report.withoutDistrict, 2);
  assert.deepEqual([report.district, report.project, report.countedAt], [CURRENT, PROJECT, minutesBefore(5)().toISOString()]);
  assert.equal(report.fingerprint, completenessFingerprint(report));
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
  // With A complete, B is written only with the rules' flag enforced (audit four's F1: no second active district while
  // the rules do not keep districts apart; tests/platform/districtSecondActive.test.mjs holds the refusal).
  const db = database();
  const completeness = await reportOf(db);
  await assert.rejects(write(db, { completeness }), /A second active district is refused while the rules do not keep districts apart/);
  db.put('platformFlags/districtTenancy', { enforced: true });
  assert.equal((await write(db, { completeness })).outcome, 'written');
  // The current district's own record, written again with no other district's there, needs no report: "unchanged".
  const alone = database();
  assert.equal((await writeDistrictRecord({ db: alone, profile: resolveDistrictProfile(), execute: true })).outcome, 'unchanged');
});

test('authThrottle records without a district are expected: counted apart, never making a report incomplete; every other collection stays strict', async () => {
  // Once claimRequired is on, a wrong guess at a student ID on no roster is counted with no district (the lead's ruling on R5-PRE).
  assert.deepEqual(Object.keys(EXPECTED_WITHOUT_DISTRICT), ['authThrottle']);
  const db = database();
  db.put('authThrottle/student_ZZ999', { failures: 2 });
  db.put('authThrottle/student_ZZ998', { failures: 1 });
  const report = await reportOf(db);
  assert.deepEqual(report.collections.find((entry) => entry.collection === 'authThrottle'), { collection: 'authThrottle', records: 2, alreadyThisDistrict: 0, anotherDistrict: 0, none: 2, emptyDistrict: 0, notText: 0, unknownDistrict: 0, inactiveDistrict: 0 });
  assert.deepEqual([report.withoutDistrict, report.expectedWithoutDistrict], [0, 2]);
  assert.deepEqual(completenessProblems(report, { district: CURRENT, project: PROJECT, now: NOW }), []);
  // Any other collection without a district still makes it incomplete, beside the expected ones.
  db.put('presence/p-strict', { online: true });
  const strict = await reportOf(db);
  assert.deepEqual([strict.withoutDistrict, strict.expectedWithoutDistrict], [1, 2]);
  assert.deepEqual(completenessProblems(strict, { district: CURRENT, project: PROJECT, now: NOW }), ['Records without a district remain: presence (1). Finish the current district\'s backfill first.']);
});

test('by kind: an empty district is none; one that is no text makes the report incomplete; one with no record, or whose record is not active, is counted; no value is in the report', async () => {
  const check = (report) => completenessProblems(report, { district: CURRENT, project: PROJECT, now: NOW });
  const counted = async (...districts) => {
    const db = database();
    db.put('districts/suspended-district', { status: 'suspended' });
    db.put('districts/active-district', { status: 'active' });
    districts.forEach((value, index) => db.put(`presence/p-${index}`, { [DISTRICT_FIELD]: value }));
    const report = await reportOf(db);
    const { collection: _name, records: _records, ...kinds } = report.collections.find((entry) => entry.collection === 'presence');
    return { report, kinds };
  };
  const kindsOf = (kinds) => ({ alreadyThisDistrict: 0, anotherDistrict: 0, none: 0, emptyDistrict: 0, notText: 0, unknownDistrict: 0, inactiveDistrict: 0, ...kinds });
  for (const empty of [null, '']) {
    // eslint-disable-next-line no-await-in-loop
    const { report, kinds } = await counted(empty);
    assert.deepEqual([kinds, report.withoutDistrict, report.districtNotText], [kindsOf({ none: 1, emptyDistrict: 1 }), 1, 0]);
    assert.match(check(report).join(' '), /Records without a district remain: presence \(1\)/);
  }
  const wrong = await counted(42, 'nobody-knows-this', 'nobody-knows-this');
  assert.deepEqual([wrong.kinds, wrong.report.withoutDistrict, wrong.report.districtNotText], [kindsOf({ anotherDistrict: 3, notText: 1, unknownDistrict: 2 }), 0, 1]);
  assert.deepEqual(check(wrong.report), ['Records whose district is no text remain: presence (1). Correct each: the backfill stops at them.']);
  assert.ok(!JSON.stringify(wrong.report).includes('nobody-knows-this'));
  // A district whose record was deleted, its records still there: its record can be written again (to end it).
  const deleted = await counted('nobody-knows-this');
  assert.deepEqual([deleted.kinds.unknownDistrict, check(deleted.report)], [1, []]);
  const known = await counted('suspended-district', 'active-district', CURRENT);
  assert.deepEqual([known.kinds, check(known.report)], [kindsOf({ alreadyThisDistrict: 1, anotherDistrict: 2, inactiveDistrict: 1 }), []]);
  // A report of before these counts proves nothing of them.
  const { notText: _left, ...older } = known.report.collections[0];
  assert.match(check(reseal({ ...known.report, collections: [older, ...known.report.collections.slice(1)] })).join(' '), /an older tool wrote it\. Count again/);
});
