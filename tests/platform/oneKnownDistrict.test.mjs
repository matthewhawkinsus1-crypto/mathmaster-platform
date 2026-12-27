// WHILE ONE DISTRICT IS KNOWN, A CLASS THAT NAMES NONE IS THAT DISTRICT'S (functions/lib/oneKnownDistrict.js, the
// integrator's ruling of 2026-12-27). The rule itself, and what it must not do: serve a label naming another, unknown
// or malformed district; outlive a second district; or hide. What each caller does with it is in the tests of sign-in,
// requests, triggers, lists and the question stamp ("one known", "once a second").
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import * as tenancy from '../../functions/shared/districtTenancy.mjs';
import { oneKnownDistrict, SECOND_DISTRICT, withActiveRecords, withSecondDistrict } from './helpers/knownDistricts.mjs';

const functionsRequire = createRequire(new URL('../../functions/package.json', import.meta.url));
const logger = functionsRequire('firebase-functions/logger');
const { classDocsOf, forgetUnlabelledClassesForTest, onlyKnownDistrict, standInProgramDistrictIdsForTest, unlabelledClassDistrict, unlabelledClassIsOf } = oneKnownDistrict;
const { standInRecordAnchorReaderForTest } = functionsRequire('./lib/districtRequest.js');
const HERE = CURRENT_DISTRICT_ID;
// The staff records: one teacher here, one of the second district.
const STAFF = { 'teacherDirectory/teacher@school.example': { district: HERE }, 'teacherDirectory/okafor@elsewhere.example': { district: SECOND_DISTRICT } };
standInRecordAnchorReaderForTest(async (place) => STAFF[place] ?? null);
const WHERE = 'classes/c1';
const switches = (extra = {}) => ({ ...tenancy, districtTenancy: () => ({ ...tenancy.districtTenancy(), ...extra }) });
const alone = (run) => withActiveRecords([HERE], run);
const districtOf = (staff = [], where = WHERE, gone = false) => unlabelledClassDistrict({ where, tenancy, staffDistricts: async () => staff, gone });

/** What `run` logs, by level; the once-per-class memory cleared first. */
const loggedBy = async (run) => {
  forgetUnlabelledClassesForTest();
  const lines = [];
  const kept = { warn: logger.warn, error: logger.error };
  Object.keys(kept).forEach((level) => { logger[level] = (...args) => lines.push([level, ...args]); });
  try { await run(); } finally { Object.assign(logger, kept); }
  return lines;
};
/** A classes query over these labels, keeping what it was asked. */
const query = (labels, asked = [], teacherOfRecord = 'teacher@school.example') => {
  const docs = Object.entries(labels).map(([id, district]) => ({ id, data: () => ({ name: `Period of ${id}`, teacherOfRecord, ...(district === undefined ? {} : { district }) }) }));
  const over = (kept) => ({ get: async () => ({ docs: kept }), where: (field, op, value) => { asked.push([field, op, value]); return over(kept.filter((doc) => doc.data()[field] === value)); } });
  return over(docs);
};
const idsOf = (docs) => docs.map(({ id }) => id);
const LABELS = { here: HERE, none: undefined, empty: '', nothing: null, other: SECOND_DISTRICT, unknown: 'north-district', malformed: 42 };

test('one district is known, with knownDistrictsFromRecords on or off, only with one in the program\'s list and no other record active', async () => {
  assert.equal(await withActiveRecords([], () => onlyKnownDistrict(tenancy)), HERE, 'before any record is written');
  assert.equal(await alone(() => onlyKnownDistrict(tenancy)), HERE);
  assert.equal(await withSecondDistrict(() => onlyKnownDistrict(tenancy)), null);
  assert.equal(await withActiveRecords([SECOND_DISTRICT], () => onlyKnownDistrict(tenancy)), null, 'another\'s alone');
  assert.equal(await alone(() => onlyKnownDistrict(switches({ knownDistrictsFromRecords: true }))), HERE, 'the switch on, one known');
  assert.equal(await withSecondDistrict(() => onlyKnownDistrict(switches({ knownDistrictsFromRecords: true }))), null, 'the switch on, a second known');
  const restore = standInProgramDistrictIdsForTest(async () => [HERE, SECOND_DISTRICT]);
  try { assert.equal(await alone(() => onlyKnownDistrict(tenancy)), null); } finally { restore(); }
});

test('the records not read: "try again", never a district assumed', async () => {
  const restore = oneKnownDistrict.standInActiveRecordIdsForTest(async () => { throw new Error('no answer'); });
  try {
    await loggedBy(async () => {
      await assert.rejects(districtOf(), (error) => error.code === 'unavailable');
      await assert.rejects(classDocsOf(query(LABELS), HERE), (error) => error.code === 'unavailable');
    });
  } finally { restore(); }
});

test('a class naming none is the one known district\'s, unless its teacher\'s staff record names another; nobody\'s beside a second', async () => {
  await loggedBy(async () => {
    assert.equal(await alone(() => districtOf()), HERE);
    assert.equal(await alone(() => districtOf([HERE])), HERE);
    assert.equal(await alone(() => districtOf([HERE, SECOND_DISTRICT])), null);
    assert.equal(await withSecondDistrict(() => districtOf([HERE])), null);
  });
});

test('it does not hide: one warning for each class, by its id and nothing else about it; none when it is not used', async () => {
  const lines = await loggedBy(() => alone(async () => {
    await districtOf();
    await districtOf();
    await classDocsOf(query({ c1: undefined, c2: undefined, here: HERE }), HERE);
    await districtOf([], 'classes/c3');
  }));
  const said = (where) => ['warn', `${where} names no district: taken as ${HERE}'s, the only district known. Give it its district (the backfill) before a second district is known.`, { path: where, district: HERE }];
  assert.deepEqual(lines, ['classes/c1', 'classes/c2', 'classes/c3'].map(said));
  assert.deepEqual(await loggedBy(() => alone(() => districtOf([SECOND_DISTRICT]))), []);
  // A deleted class cannot be given a district: the line says what can be done.
  assert.deepEqual(await loggedBy(() => alone(() => districtOf([], 'classes/gone', true))),
    [['warn', `classes/gone no longer exists: its students are taken as ${HERE}'s, the only district known. Put them in a class before a second district is known.`, { path: 'classes/gone', district: HERE }]]);
  // A list leaves out another district's teacher's class, and so says nothing of it.
  assert.deepEqual(await loggedBy(() => alone(() => classDocsOf(query({ c1: undefined }, [], 'okafor@elsewhere.example'), HERE))), []);
  assert.deepEqual(await loggedBy(() => withSecondDistrict(async () => { await districtOf(); await classDocsOf(query(LABELS), HERE); })), []);
});

test('a list: with one district known the classes naming none are on it, one naming another, an unknown or a malformed one is not; beside a second it is asked by district', async () => {
  await loggedBy(async () => {
    const asked = [];
    assert.deepEqual(idsOf(await alone(() => classDocsOf(query(LABELS, asked), HERE))), ['here', 'none', 'empty', 'nothing']);
    assert.deepEqual(asked, []);
    assert.deepEqual(idsOf(await withSecondDistrict(() => classDocsOf(query(LABELS, asked), HERE))), ['here']);
    assert.deepEqual(asked, [['district', '==', HERE]]);
    // Another district's caller never gains them.
    assert.deepEqual(idsOf(await alone(() => classDocsOf(query(LABELS), SECOND_DISTRICT))), ['other']);
    // A class of another district's teacher is on no list, as its students are refused at sign-in.
    assert.deepEqual(idsOf(await alone(() => classDocsOf(query(LABELS, [], 'okafor@elsewhere.example'), HERE))), ['here']);
    // One class, asked about by a check (goals).
    const taughtBy = (teacherOfRecord, extra = {}) => ({ teacherOfRecord, ...extra });
    assert.equal(await alone(() => unlabelledClassIsOf('c1', taughtBy('teacher@school.example'), HERE)), true);
    assert.equal(await withSecondDistrict(() => unlabelledClassIsOf('c1', taughtBy('teacher@school.example'), HERE)), false);
    for (const [record, claimed] of [[taughtBy('okafor@elsewhere.example'), HERE], [taughtBy(null, { district: HERE }), HERE], [taughtBy(null, { district: 42 }), HERE], [null, HERE], [{}, SECOND_DISTRICT], [{}, ''], [{}, undefined]]) {
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await alone(() => unlabelledClassIsOf('c1', record, claimed)), false, JSON.stringify([record, claimed]));
    }
  });
});
