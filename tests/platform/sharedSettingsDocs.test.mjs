// THE SHARED SETTINGS ACCESSOR REACHES EXACTLY THE DOCUMENTS REACHED TODAY
// (functions/shared/sharedSettingsDocs.mjs, functions/lib/sharedSettings.js;
// docs/plans/2026-12-10-district-settings-per-district-design.md, step 1).
//
// Proven here, against a recording stand-in for the database:
//   - each name reaches today's collection and document, and nothing else:
//     the seven district settings and serverGrading under `settings`, the
//     three status documents under `disciplineStatus` (form, familyMessaging,
//     teamsNotices);
//   - a read is the document's get(); a write is its set(value), or
//     set(value, options) when options are given, with the very value and
//     options handed in;
//   - ref() is the document reference itself, for a transaction's read;
//   - an unknown name is refused before anything is reached;
//   - the CommonJS wrapper does the same with the dual write off, and, as
//     shipped (dualWriteDistrictSettings on), writes the district's own copy
//     and the shared document in one batch;
//   - sharedSettingsPath answers the shared document, always (a district's
//     own copy, its fallback and the dual write are the server's, behind two
//     switches, the read one off as shipped:
//     tests/platform/sharedSettingsStep3.test.mjs).

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { requestDistrict, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import {
  SHARED_SETTINGS_DOCS, SHARED_SETTINGS_NAMES, SharedSettingsError, sharedSettingsDocs, sharedSettingsPath,
} from '../../functions/shared/sharedSettingsDocs.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { getSharedSetting, setSharedSetting, sharedSettingRef } = createRequire(path.join(root, 'functions/index.js'))('./lib/sharedSettings.js');

// Where each document lives today, written out from the design's table.
const TODAY = {
  classSchedule: 'settings/classSchedule',
  gradingPeriods: 'settings/gradingPeriods',
  courseProfiles: 'settings/courseProfiles',
  assignmentFolders: 'settings/assignmentFolders',
  classPacing: 'settings/classPacing',
  weeklyPathGoals: 'settings/weeklyPathGoals',
  skillOverrides: 'settings/skillOverrides',
  serverGrading: 'settings/serverGrading',
  disciplineForm: 'disciplineStatus/form',
  familyMessaging: 'disciplineStatus/familyMessaging',
  teamsNotices: 'disciplineStatus/teamsNotices',
};

/** A database stand-in that records every call and its arguments, exactly. */
const recordingDb = () => {
  const calls = [];
  const docRef = (collection, id) => ({
    path: `${collection}/${id}`,
    get: (...args) => { calls.push(['get', `${collection}/${id}`, args]); return Promise.resolve({ id, exists: true, data: () => ({ from: `${collection}/${id}` }) }); },
    set: (...args) => { calls.push(['set', `${collection}/${id}`, args]); return Promise.resolve('written'); },
    // A document's subcollections, as real Firestore has them (a district's own copy lives at
    // districts/{id}/settings|status/{name}).
    collection: (sub) => collectionAt(`${collection}/${id}/${sub}`, sub),
  });
  const collectionAt = (collection, named = collection) => {
    calls.push(['collection', named, []]);
    return { doc: (id) => { calls.push(['doc', id, []]); return docRef(collection, id); } };
  };
  return {
    calls,
    collection: (collection) => collectionAt(collection),
    // A batch, as real Firestore's: each set recorded with its very arguments, then the commit, which answers
    // one result per write.
    batch: () => {
      const writes = [];
      const batch = {
        set: (reference, ...args) => { writes.push(reference.path); calls.push(['batch.set', reference.path, args]); return batch; },
        commit: () => { calls.push(['batch.commit', writes.join(' + '), []]); return Promise.resolve(writes.map(() => 'written')); },
      };
      return batch;
    },
  };
};

test('each name reaches today\'s document and nothing else', () => {
  assert.deepEqual([...SHARED_SETTINGS_NAMES].sort(), Object.keys(TODAY).sort());
  for (const [name, where] of Object.entries(TODAY)) {
    assert.equal(sharedSettingsPath(name).join('/'), where, name);
    const db = recordingDb();
    assert.equal(sharedSettingsDocs(db).ref(name).path, where);
    assert.deepEqual(db.calls, [['collection', where.split('/')[0], []], ['doc', where.split('/')[1], []]], name);
  }
  assert.ok(Object.isFrozen(SHARED_SETTINGS_DOCS) && Object.values(SHARED_SETTINGS_DOCS).every(Object.isFrozen), 'the map cannot be changed at run time');
});

test('a read is the document\'s get(), with no arguments, answered as it answers', async () => {
  const db = recordingDb();
  const snap = await sharedSettingsDocs(db).get('classSchedule');
  assert.deepEqual(snap.data(), { from: 'settings/classSchedule' });
  assert.deepEqual(db.calls.at(-1), ['get', 'settings/classSchedule', []]);
});

test('a write is set(value), or set(value, options) when options are given, with the very value and options', async () => {
  const value = { status: 'checked' };
  const options = { merge: true };
  const db = recordingDb();
  assert.equal(await sharedSettingsDocs(db).set('disciplineForm', value), 'written');
  const [, where, args] = db.calls.at(-1);
  assert.equal(where, 'disciplineStatus/form');
  assert.equal(args.length, 1, 'no options argument when none was given');
  assert.equal(args[0], value, 'the very value');
  await sharedSettingsDocs(db).set('familyMessaging', value, options);
  assert.deepEqual(db.calls.at(-1)[2].length, 2);
  assert.equal(db.calls.at(-1)[2][1], options, 'the very options');
});

test('an unknown name is refused before anything is reached', async () => {
  for (const name of ['policy', 'form', 'settings', '', undefined, 'toString', '__proto__']) {
    const db = recordingDb();
    assert.throws(() => sharedSettingsDocs(db).ref(name), SharedSettingsError, String(name));
    assert.throws(() => sharedSettingsPath(name), SharedSettingsError);
    assert.deepEqual(db.calls, []);
  }
});

test('an error the database gives is the error the caller gets', async () => {
  const failing = { collection: () => ({ doc: () => ({ get: () => Promise.reject(new Error('permission-denied')), set: () => Promise.reject(new Error('unavailable')) }) }) };
  await assert.rejects(sharedSettingsDocs(failing).get('gradingPeriods'), /permission-denied/);
  await assert.rejects(sharedSettingsDocs(failing).set('teamsNotices', {}), /unavailable/);
});

test('the CommonJS wrapper reaches the same documents the same way', async () => {
  // With the dual write off (a release with it off is the undo): exactly today's calls.
  const restore = standInDistrictTenancyForTest({ dualWriteDistrictSettings: false });
  try {
    const db = recordingDb();
    const snap = await getSharedSetting(db, 'courseProfiles');
    assert.deepEqual(snap.data(), { from: 'settings/courseProfiles' });
    const value = { mode: 'live' };
    await setSharedSetting(db, 'familyMessaging', value);
    assert.deepEqual(db.calls.at(-1), ['set', 'disciplineStatus/familyMessaging', [value]]);
    await setSharedSetting(db, 'familyMessaging', value, { merge: true });
    assert.deepEqual(db.calls.at(-1), ['set', 'disciplineStatus/familyMessaging', [value, { merge: true }]]);
    await assert.rejects(getSharedSetting(db, 'policy'), SharedSettingsError);
    assert.equal((await sharedSettingRef(db, 'teamsNotices')).path, 'disciplineStatus/teamsNotices', 'the reference, for a transaction');
  } finally {
    restore();
  }
});

test('the CommonJS wrapper, as shipped (both switches on): a read is of the district\'s own copy, and a write sets the district\'s own copy and the shared document in one batch, with the very value and options', async (t) => {
  // (This test calls the store outside any request, where as shipped since release R5 there is no district: a write
  // there is refused, which tests/platform/sharedSettingsStep3.test.mjs holds. claimRequired is stood in as off,
  // so this case stays the dual write alone.)
  t.after(standInDistrictTenancyForTest({ claimRequired: false }));
  const db = recordingDb();
  const own = `districts/${requestDistrict()}/status/familyMessaging`;
  // readDistrictSettings is on as shipped: the current district's own copy, and nothing else, while it has one.
  const ownCourses = `districts/${requestDistrict()}/settings/courseProfiles`;
  const snap = await getSharedSetting(db, 'courseProfiles');
  assert.deepEqual(snap.data(), { from: ownCourses });
  assert.deepEqual(db.calls.filter(([op]) => op === 'get'), [['get', ownCourses, []]]);
  const value = { mode: 'live' };
  assert.equal(await setSharedSetting(db, 'familyMessaging', value), 'written');
  assert.deepEqual(db.calls.slice(-3), [
    ['batch.set', own, [value]],
    ['batch.set', 'disciplineStatus/familyMessaging', [value]],
    ['batch.commit', `${own} + disciplineStatus/familyMessaging`, []],
  ]);
  assert.ok(db.calls.slice(-3, -1).every(([, , args]) => args[0] === value), 'the very value, to both');
  const options = { merge: true };
  await setSharedSetting(db, 'familyMessaging', value, options);
  assert.deepEqual(db.calls.slice(-3), [
    ['batch.set', own, [value, options]],
    ['batch.set', 'disciplineStatus/familyMessaging', [value, options]],
    ['batch.commit', `${own} + disciplineStatus/familyMessaging`, []],
  ]);
  assert.ok(db.calls.slice(-3, -1).every(([, , args]) => args[1] === options), 'the very options, to both');
  assert.ok(!db.calls.some(([op]) => op === 'set'), 'nothing written outside the batch');
  await assert.rejects(getSharedSetting(db, 'policy'), SharedSettingsError);
  assert.equal((await sharedSettingRef(db, 'teamsNotices')).path, 'disciplineStatus/teamsNotices', 'the reference, for a transaction');
});

test('sharedSettingsPath answers the shared document, always; a district\'s own copy is reached only behind the step-3 switches', () => {
  const source = executableSource(readFileSync(path.join(root, 'functions/shared/sharedSettingsDocs.mjs'), 'utf8'));
  // The function the browser and the server both name a document by answers today's place for every name; the
  // district's own copy (districtSettingsPath) is the server's, behind its switches, and is proven there
  // (tests/platform/sharedSettingsStep3.test.mjs: switches off, every server reference makes today's calls).
  for (const [name, where] of Object.entries(TODAY)) assert.equal(sharedSettingsPath(name).join('/'), where, name);
  const accessorPath = source.slice(source.indexOf('export const sharedSettingsPath'), source.indexOf('export const DISTRICT_SETTINGS_PLACES'));
  assert.ok(accessorPath.length > 0, 'sharedSettingsPath comes before the district paths');
  assert.doesNotMatch(accessorPath, /districts|districtSettingsPath|DISTRICT_SETTINGS_PLACES/, 'no district path in sharedSettingsPath');
  assert.doesNotMatch(source, /^import /m, 'import-free');
});
