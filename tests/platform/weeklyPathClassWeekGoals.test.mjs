// THE WEEKLY GOAL AS EACH WEEK OPENED: WHOSE RECORD IT IS (finding P1 of the
// switch-on outage hunt; functions/lib/weeklyPathClassWeekGoals.js).
//
// The settings document is one for every district and its trigger runs as the
// current district. Pinned here:
//   - switches off (as shipped): the records are exactly what the writer made
//     before, period keys included, and no class is read;
//   - stampNewWrites on: each record takes its own class's district (a), an
//     unstamped class the current district (b), a class naming an unknown
//     district is refused with requestDistrictFromAccount on (c), and a key
//     that is no class takes the current district only while it is the one
//     district the platform knows, else is not written (d); each record on its
//     own, create only.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DISTRICT_FIELD,
  knownDistrictIds,
  setDistrictRecordProfiles,
  standInDistrictProfilesForTest,
  standInDistrictTenancyForTest,
} from '../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import { classWeekGoalRecordsFor } from '../../functions/shared/weeklyPathClassGoal.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(path.join(repoRoot, 'functions/package.json'));
const { recordClassWeekGoals, standInKnownDistrictsForTest } = require(path.join(repoRoot, 'functions/lib/weeklyPathClassWeekGoals.js'));

const CURRENT = CURRENT_DISTRICT_ID;
const B = 'district-b';
const NOW = Date.UTC(2026, 11, 16, 15, 0, 0);

/** A database of plain documents by path: create-only creates, and every read counted. */
const fakeDb = (seed = {}) => {
  const docs = new Map(Object.entries(seed));
  const state = { reads: 0, created: [] };
  const snapshot = (docPath) => ({
    id: docPath.split('/').at(-1),
    exists: docs.has(docPath),
    data: () => (docs.has(docPath) ? structuredClone(docs.get(docPath)) : undefined),
  });
  const ref = (docPath) => ({
    path: docPath,
    id: docPath.split('/').at(-1),
    async get() { state.reads += 1; return snapshot(docPath); },
    async create(data) {
      if (docs.has(docPath)) {
        const error = new Error('already exists');
        error.code = 6;
        throw error;
      }
      docs.set(docPath, structuredClone(data));
      state.created.push({ path: docPath, data: structuredClone(data) });
    },
  });
  const db = {
    collection: (name) => ({ doc: (id) => ref(`${name}/${id}`) }),
    async getAll(...refs) { state.reads += refs.length; return refs.map((entry) => snapshot(entry.path)); },
  };
  return { db, state, docs };
};

const config = (sessions) => ({ sessionsPerWeek: sessions, weekStartsOn: 1, dueDayOfWeek: 0 });
// Four keys change: two class ids (one of each district), an unstamped class, and a period.
const BEFORE = { byClass: { 'class-a': config(2), 'class-b': config(3), 'class-unstamped': config(4), 3: config(5) } };
const AFTER = { byClass: { 'class-a': config(6), 'class-b': config(6), 'class-unstamped': config(6), 3: config(6) } };
const CLASSES = {
  'classes/class-a': { classId: 'class-a', [DISTRICT_FIELD]: CURRENT },
  'classes/class-b': { classId: 'class-b', [DISTRICT_FIELD]: B },
  'classes/class-unstamped': { classId: 'class-unstamped' },
};

const plannedFor = (key) => classWeekGoalRecordsFor({ before: BEFORE, after: AFTER, now: NOW }).find((record) => record.classKey === key);
const recordPath = (key) => `weeklyPathClassWeekGoals/${plannedFor(key).id}`;
const districtOf = (docs, key) => docs.get(recordPath(key))?.[DISTRICT_FIELD];

const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try { return await run(); } finally { restore(); }
};
const withDistricts = async (ids, run) => {
  const restoreProfiles = standInDistrictProfilesForTest(Object.fromEntries(ids.filter((id) => id !== CURRENT).map((id) => [id, { name: `District ${id}`, shortName: id, state: 'TX' }])));
  const restoreKnown = standInKnownDistrictsForTest(async () => [...ids].sort());
  try { return await run(); } finally { restoreKnown(); restoreProfiles(); }
};

test('switches off: the records are exactly the writer\'s before, period keys included, and no class is read', async () => {
  for (const districts of [[CURRENT], [CURRENT, B]]) {
    // eslint-disable-next-line no-await-in-loop
    await withDistricts(districts, async () => {
      const { db, state } = fakeDb(CLASSES);
      const outcome = await recordClassWeekGoals({ db, before: BEFORE, after: AFTER, now: NOW });
      const expected = classWeekGoalRecordsFor({ before: BEFORE, after: AFTER, now: NOW }).map((record) => ({
        path: `weeklyPathClassWeekGoals/${record.id}`,
        data: { classKey: record.classKey, weekKey: record.weekKey, before: record.before, recordedAt: NOW },
      }));
      assert.equal(expected.length, 4);
      assert.deepEqual(state.created, expected, `${districts.length} district(s): the records as before, no district on any`);
      assert.equal(state.reads, 0, 'no class read with the switches off');
      assert.deepEqual(outcome, { planned: expected.map((entry) => entry.path.split('/')[1]), kept: expected.map((entry) => entry.path.split('/')[1]) });
    });
  }
});

test('stampNewWrites on, one district: a class\'s own district, an unstamped class and a period take the current district', async () => {
  await withSwitches({ stampNewWrites: true }, () => withDistricts([CURRENT], async () => {
    const seed = { ...CLASSES };
    delete seed['classes/class-b'];
    const { db, state, docs } = fakeDb(seed);
    const outcome = await recordClassWeekGoals({ db, before: BEFORE, after: AFTER, now: NOW });
    assert.equal(districtOf(docs, 'class-a'), CURRENT);
    assert.equal(districtOf(docs, 'class-unstamped'), CURRENT);
    assert.equal(districtOf(docs, '3'), CURRENT, 'a period, with one district, is the current district\'s');
    assert.equal(state.reads, 4, 'one read of the classes for the whole write');
    assert.deepEqual(outcome.refused, []);
  }));
});

test('stampNewWrites on, two districts: a B class is stamped B under the current district\'s trigger; a period is not written, and the others still are', async () => {
  await withSwitches({ stampNewWrites: true }, () => withDistricts([CURRENT, B], async () => {
    const { db, docs } = fakeDb(CLASSES);
    const outcome = await recordClassWeekGoals({ db, before: BEFORE, after: AFTER, now: NOW });
    assert.equal(districtOf(docs, 'class-a'), CURRENT);
    assert.equal(districtOf(docs, 'class-b'), B, 'the class\'s own district, not the trigger\'s');
    assert.equal(districtOf(docs, 'class-unstamped'), CURRENT);
    assert.equal(docs.has(recordPath('3')), false, 'nothing says whose period "3" it is');
    assert.deepEqual(outcome.refused, [{ id: plannedFor('3').id, reason: 'period-key-with-several-districts' }]);
    assert.deepEqual([...outcome.kept].sort(), ['class-a', 'class-b', 'class-unstamped'].map((key) => plannedFor(key).id).sort());
    // The records hold what they held before, with the district added.
    assert.deepEqual(docs.get(recordPath('class-b')), { classKey: 'class-b', weekKey: plannedFor('class-b').weekKey, before: config(3), recordedAt: NOW, [DISTRICT_FIELD]: B });
  }));
});

test('stampNewWrites on: when the districts cannot be listed, a period is not written (logged), and the classes still are', async () => {
  await withSwitches({ stampNewWrites: true }, async () => {
    const restore = standInKnownDistrictsForTest(async () => { throw new Error('records unreadable'); });
    const restoreProfiles = standInDistrictProfilesForTest({ [B]: { name: 'District B', shortName: 'B', state: 'TX' } });
    try {
      const { db, docs } = fakeDb(CLASSES);
      const outcome = await recordClassWeekGoals({ db, before: BEFORE, after: AFTER, now: NOW });
      assert.equal(docs.has(recordPath('3')), false);
      assert.equal(districtOf(docs, 'class-b'), B);
      assert.deepEqual(outcome.refused.map((entry) => entry.reason), ['period-key-with-several-districts']);
    } finally {
      restoreProfiles();
      restore();
    }
  });
});

test('with requestDistrictFromAccount on, a class naming no known active district is not written; the others are', async () => {
  await withSwitches({ stampNewWrites: true, requestDistrictFromAccount: true }, () => withDistricts([CURRENT, B], async () => {
    const { db, docs } = fakeDb({ ...CLASSES, 'classes/class-b': { classId: 'class-b', [DISTRICT_FIELD]: 'nowhere-isd' } });
    const outcome = await recordClassWeekGoals({ db, before: BEFORE, after: AFTER, now: NOW });
    assert.equal(docs.has(recordPath('class-b')), false);
    assert.equal(districtOf(docs, 'class-a'), CURRENT);
    assert.deepEqual(outcome.refused.map((entry) => [entry.id, entry.reason]).sort(), [
      [plannedFor('3').id, 'period-key-with-several-districts'],
      [plannedFor('class-b').id, 'class-district-unknown'],
    ].sort());
  }));
});

test('stampNewWrites on: create only, a week\'s record already there is kept as the week opened', async () => {
  await withSwitches({ stampNewWrites: true }, () => withDistricts([CURRENT, B], async () => {
    const first = { classKey: 'class-b', weekKey: plannedFor('class-b').weekKey, before: config(1), recordedAt: NOW - 1000, [DISTRICT_FIELD]: B };
    const { db, docs } = fakeDb({ ...CLASSES, [recordPath('class-b')]: first });
    const outcome = await recordClassWeekGoals({ db, before: BEFORE, after: AFTER, now: NOW });
    assert.deepEqual(docs.get(recordPath('class-b')), first);
    assert.equal(outcome.kept.includes(plannedFor('class-b').id), false);
  }));
});

test('a write that changes no class\'s goal writes and reads nothing, switches on or off', async () => {
  for (const switches of [null, { stampNewWrites: true }]) {
    // eslint-disable-next-line no-await-in-loop
    await withSwitches(switches, async () => {
      const { db, state } = fakeDb(CLASSES);
      const outcome = await recordClassWeekGoals({ db, before: AFTER, after: AFTER, now: NOW });
      assert.deepEqual([outcome.planned, outcome.kept, state.reads, state.created], [[], [], 0, []]);
    });
  }
});

test('knownDistrictIds: the program\'s own list, a district a test stands in, and an active record\'s only with knownDistrictsFromRecords on', async () => {
  assert.deepEqual(knownDistrictIds(), [CURRENT]);
  const restoreProfiles = standInDistrictProfilesForTest({ [B]: { name: 'District B', shortName: 'B', state: 'TX' } });
  try {
    assert.deepEqual(knownDistrictIds(), [B, CURRENT].sort());
  } finally {
    restoreProfiles();
  }
  setDistrictRecordProfiles({ 'from-a-record': { id: 'from-a-record' } });
  try {
    assert.deepEqual(knownDistrictIds(), [CURRENT], 'off: a record\'s district is not known');
    await withSwitches({ knownDistrictsFromRecords: true }, async () => {
      assert.deepEqual(knownDistrictIds(), ['from-a-record', CURRENT].sort());
    });
  } finally {
    setDistrictRecordProfiles(null);
  }
});

test('stampNewWrites on, the real list of districts: with a second district known, a period is not written', async () => {
  await withSwitches({ stampNewWrites: true }, async () => {
    const restoreProfiles = standInDistrictProfilesForTest({ [B]: { name: 'District B', shortName: 'B', state: 'TX' } });
    try {
      const { db, docs } = fakeDb(CLASSES);
      await recordClassWeekGoals({ db, before: BEFORE, after: AFTER, now: NOW });
      assert.equal(docs.has(recordPath('3')), false);
      assert.equal(districtOf(docs, 'class-b'), B);
    } finally {
      restoreProfiles();
    }
    // With only the current district known, the same write keeps the period's record, as the current district's.
    const { db, docs } = fakeDb(CLASSES);
    await recordClassWeekGoals({ db, before: BEFORE, after: AFTER, now: NOW });
    assert.equal(districtOf(docs, '3'), CURRENT);
  });
});
