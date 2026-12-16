// THE FIRST SERVER READER OF A DISTRICT'S RECORD (functions/lib/districtRecords.js),
// on a fake database: every answer districtAllowsSignIn gives, the list of
// active districts, the short cache (kept, expired, cleared, and a failed read
// never kept), and that nothing under functions/ loads the module while its
// switch is off. tests/integration/districtRecords holds the same reads
// against the real database software.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_STATUSES, districtRecordFromProfile } from '../../functions/shared/districtRecord.mjs';
import { districtProfileOf, setDistrictRecordProfiles, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { districtFeatureEnabled, districtFeatureOnFor } from '../../functions/shared/districtFeatureGate.mjs';
import { featureOnIn } from '../../functions/shared/districtFeatures.mjs';
import { districtScreenOn } from '../../src/platform/district/districtProfile.js';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_RECORDS_COLLECTION, DISTRICT_SETTINGS_DOC, DISTRICT_SETTINGS_SUBCOLLECTION } from '../../scripts/lib/districtRecordWriter.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const records = require('../../functions/lib/districtRecords.js');

const ID = 'records-test';
const documentsFor = (options = {}) => {
  const { record, settings } = districtRecordFromProfile(resolveDistrictProfile(), options);
  return { record: { ...record, id: ID }, settings };
};

/** A fake database: documents by path; `failNext` makes the next read throw; every read is counted. */
const fakeDb = (documents = {}) => {
  const state = { documents: { ...documents }, reads: 0, failNext: 0 };
  const snapshot = (id, data) => ({ id, exists: data !== undefined, data: () => (data === undefined ? undefined : JSON.parse(JSON.stringify(data))) });
  const read = () => {
    state.reads += 1;
    if (state.failNext > 0) {
      state.failNext -= 1;
      throw new Error('the database could not be reached');
    }
  };
  return {
    state,
    doc: (documentPath) => ({
      get: async () => { read(); return snapshot(documentPath.split('/').pop(), state.documents[documentPath]); },
    }),
    collection: (name) => ({
      where: (field, op, value) => {
        assert.equal(op, '==');
        return {
          get: async () => {
            read();
            const docs = Object.entries(state.documents)
              .filter(([documentPath, data]) => documentPath.split('/').length === 2 && documentPath.startsWith(`${name}/`) && data?.[field] === value)
              .map(([documentPath, data]) => snapshot(documentPath.split('/')[1], data));
            return { docs };
          },
        };
      },
    }),
  };
};
const districtAt = (id, { record, settings }) => ({ [`districts/${id}`]: record, [`districts/${id}/settings/policy`]: settings });
const clock = () => { const c = { t: 1_000_000, now: () => c.t }; return c; };

test('the paths are the writer\'s own: districts/{id} and districts/{id}/settings/policy', () => {
  assert.equal(records.DISTRICT_RECORDS_COLLECTION, DISTRICT_RECORDS_COLLECTION);
  assert.equal(records.DISTRICT_SETTINGS_SUBCOLLECTION, DISTRICT_SETTINGS_SUBCOLLECTION);
  assert.equal(records.DISTRICT_SETTINGS_DOC, DISTRICT_SETTINGS_DOC);
});

test('readDistrictRecord answers the two documents, or null for no record, and reads nothing for a name that is not an id', async () => {
  const documents = documentsFor();
  const db = fakeDb(districtAt(ID, documents));
  const reader = records.districtRecordsFor(db);
  assert.deepEqual(await reader.readDistrictRecord(ID), { id: ID, record: documents.record, settings: documents.settings });
  assert.equal(await reader.readDistrictRecord('nobody'), null);
  const reads = db.state.reads;
  for (const notAnId of ['', 'Has Capitals', '../x', null, 42, 'a/b']) assert.equal(await reader.readDistrictRecord(notAnId), null);
  assert.equal(db.state.reads, reads, 'nothing is read for a name that cannot be a district');
});

test('districtAllowsSignIn: only an active, valid record is allowed; each other case has its own plain reason', async () => {
  const cases = {
    active: districtAt(ID, documentsFor({ status: 'active' })),
    setup: districtAt(ID, documentsFor({ status: 'setup' })),
    suspended: districtAt(ID, documentsFor({ status: 'suspended' })),
    ended: districtAt(ID, documentsFor({ status: 'ended', endedAt: '2026-06-30' })),
    'no-record': {},
    // A record that fails its own checks: here an unknown status.
    malformed: districtAt(ID, (() => { const d = documentsFor(); return { ...d, record: { ...d.record, status: 'paused' } }; })()),
  };
  assert.deepEqual([...DISTRICT_STATUSES].sort(), ['active', 'ended', 'setup', 'suspended'], 'every status the record allows is a case here');
  const reasons = new Set();
  for (const [code, documents] of Object.entries(cases)) {
    const answer = await records.districtRecordsFor(fakeDb(documents)).districtAllowsSignIn(ID);
    assert.equal(answer.code, code);
    assert.equal(answer.allowed, code === 'active', `${code} is ${code === 'active' ? '' : 'not '}allowed`);
    assert.equal(typeof answer.reason, 'string');
    reasons.add(answer.reason);
  }
  assert.equal(reasons.size, Object.keys(cases).length, 'each case has a reason of its own');
});

test('a record filed under another district\'s id, or with no settings document, is malformed', async () => {
  const documents = documentsFor();
  const elsewhere = await records.districtRecordsFor(fakeDb(districtAt('another-district', documents))).districtAllowsSignIn('another-district');
  assert.equal(elsewhere.code, 'malformed', 'the record must name the district it is filed under');
  const noSettings = await records.districtRecordsFor(fakeDb({ [`districts/${ID}`]: documents.record })).districtAllowsSignIn(ID);
  assert.equal(noSettings.code, 'malformed');
  assert.equal(noSettings.allowed, false);
});

test('listActiveDistrictIds: the active records only, sorted', async () => {
  const at = (id, status, extra = {}) => { const d = documentsFor({ status, ...extra }); return districtAt(id, { ...d, record: { ...d.record, id } }); };
  const db = fakeDb({
    ...at('zeta-isd', 'active'), ...at('alpha-isd', 'active'), ...at('mid-isd', 'active'),
    ...at('setting-up', 'setup'), ...at('paused-isd', 'suspended'), ...at('over-isd', 'ended', { endedAt: '2026-06-30' }),
  });
  assert.deepEqual([...await records.districtRecordsFor(db).listActiveDistrictIds()], ['alpha-isd', 'mid-isd', 'zeta-isd']);
});

// ADDING A FEATURE MUST NOT INVALIDATE A STORED RECORD (AGENTS.md, "District records"): a record written before
// a feature was added (here two: the pilot report, the spine's newest, and aiAssist, main's) is listed, allows sign-in,
// and every reader reads the features it does not store as off.
test('a record that does not store a feature is listed and allowed; the server\'s check and the browser\'s read the feature as off', async () => {
  const older = (() => {
    const d = documentsFor({ status: 'active' });
    const features = { ...d.record.features };
    delete features.pilotReport;
    delete features.aiAssist;
    return districtAt('older-isd', { ...d, record: { ...d.record, id: 'older-isd', features } });
  })();
  const reader = records.districtRecordsFor(fakeDb(older));
  assert.deepEqual([...await reader.listActiveDistrictIds()], ['older-isd']);
  assert.deepEqual(await reader.listDistrictRecordProblems(), []);
  assert.equal((await reader.districtAllowsSignIn('older-isd')).allowed, true);
  const profile = (await reader.activeDistrictProfiles())['older-isd'];
  for (const feature of ['pilotReport', 'aiAssist']) {
    assert.equal(profile.features[feature], false, `the profile built from the record reads ${feature} as off`);
    assert.equal(featureOnIn(feature, profile.features), false, feature);
    assert.equal(featureOnIn(feature, { ...profile.features, [feature]: undefined }), false, `the check itself reads a missing ${feature} as off`);
  }
  // The server's check for a district known from its record (the switch stood in on).
  const restore = standInDistrictTenancyForTest({ knownDistrictsFromRecords: true });
  setDistrictRecordProfiles({ 'older-isd': profile });
  try {
    for (const feature of ['pilotReport', 'aiAssist']) {
      assert.equal(districtFeatureOnFor(feature, 'older-isd'), false, feature);
      assert.equal(districtProfileOf('older-isd').features[feature], false, feature);
      assert.equal(districtFeatureEnabled(feature, { token: { district: 'older-isd' } }), false, feature);
    }
    assert.equal(districtFeatureOnFor('gradebookSync', 'older-isd'), profile.features.gradebookSync, 'a stored switch is read as stored');
    assert.equal(districtFeatureEnabled('gradebookSync', { token: { district: 'older-isd' } }), profile.features.gradebookSync, 'a stored switch is read as stored');
  } finally {
    setDistrictRecordProfiles(null);
    restore();
  }
  // The browser's check, on a set of switches that does not hold one: off.
  const { failureNotices, ...withoutOne } = { ...profile.features, failureNotices: true };
  assert.equal(failureNotices, true);
  assert.equal(districtScreenOn('teacher.parentContacts.failureNotices', { features: withoutOne }), false);
  assert.equal(districtScreenOn('teacher.parentContacts.failureNotices', { features: { ...withoutOne, failureNotices: true } }), true);
});

test('a record marked active that is not valid is never listed; listDistrictRecordProblems reports it, with why', async () => {
  const valid = (id) => { const d = documentsFor({ status: 'active' }); return districtAt(id, { ...d, record: { ...d.record, id } }); };
  const unknownSwitch = (() => { const d = documentsFor({ status: 'active' }); return districtAt('broken-isd', { ...d, record: { ...d.record, id: 'broken-isd', features: { ...d.record.features, noSuchSwitch: true } } }); })();
  const filedElsewhere = (() => { const d = documentsFor({ status: 'active' }); return districtAt('stray-isd', { ...d, record: { ...d.record, id: 'someone-else' } }); })();
  const reader = records.districtRecordsFor(fakeDb({ ...valid('good-isd'), ...unknownSwitch, ...filedElsewhere }));
  assert.deepEqual([...await reader.listActiveDistrictIds()], ['good-isd']);
  const problems = await reader.listDistrictRecordProblems();
  assert.deepEqual(problems.map(({ id, code }) => [id, code]), [['broken-isd', 'malformed'], ['stray-isd', 'malformed']]);
  for (const entry of problems) {
    assert.equal(entry.reason, records.SIGN_IN_ANSWERS.malformed);
    assert.ok(entry.problems.length > 0 && entry.problems.every((sentence) => typeof sentence === 'string'), `${entry.id} says why`);
  }
  assert.match(problems[0].problems.join(' '), /noSuchSwitch/);
  assert.match(problems[1].problems.join(' '), /different district/);
  assert.equal((await reader.districtAllowsSignIn('broken-isd')).code, 'malformed', 'the list and sign-in judge alike');
});

test('the list: a district whose record stopped being active between the query and its read is not listed', async () => {
  const db = fakeDb(districtAt(ID, documentsFor({ status: 'suspended' })));
  // The query answers from before the change: it still names the district.
  db.collection = () => ({ where: () => ({ get: async () => ({ docs: [{ id: ID, exists: true, data: () => ({ status: 'active' }) }] }) }) });
  const reader = records.districtRecordsFor(db);
  assert.deepEqual([...await reader.listActiveDistrictIds()], []);
  assert.deepEqual([...await reader.listDistrictRecordProblems()], [], 'a valid record that is no longer active is not a problem');
});

test('the list: a read that fails part-way through is never kept; the next call reads again', async () => {
  const db = fakeDb(districtAt(ID, documentsFor()));
  const reader = records.districtRecordsFor(db);
  // The query succeeds; the record read after it fails.
  const original = db.doc;
  let failRecordRead = true;
  db.doc = (documentPath) => (failRecordRead && documentPath === `districts/${ID}` ? { get: async () => { failRecordRead = false; throw new Error('the database could not be reached'); } } : original(documentPath));
  await assert.rejects(reader.listActiveDistrictIds(), /could not be reached/);
  assert.deepEqual([...await reader.listActiveDistrictIds()], [ID]);
  assert.deepEqual([...await reader.listDistrictRecordProblems()], []);
});

test('the cache: an answer is kept for its lifetime, then read again; clearing reads again at once', async () => {
  const c = clock();
  const db = fakeDb(districtAt(ID, documentsFor()));
  const reader = records.districtRecordsFor(db, { now: c.now, ttlMs: 60_000 });
  await reader.readDistrictRecord(ID);
  const afterFirst = db.state.reads;
  c.t += 59_999;
  await reader.readDistrictRecord(ID);
  await reader.districtAllowsSignIn(ID);
  assert.equal(db.state.reads, afterFirst, 'kept for its lifetime');
  c.t += 1;
  await reader.readDistrictRecord(ID);
  assert.ok(db.state.reads > afterFirst, 'read again once its lifetime is over');
  const afterExpiry = db.state.reads;
  reader.clearDistrictRecordCache();
  await reader.readDistrictRecord(ID);
  assert.ok(db.state.reads > afterExpiry, 'read again after clearing');
  assert.equal(records.CACHE_MS, 60_000);
});

test('the cache: a missing record is an answer and is kept; a suspension is seen once the answer expires', async () => {
  const c = clock();
  const db = fakeDb({});
  const reader = records.districtRecordsFor(db, { now: c.now, ttlMs: 60_000 });
  assert.equal((await reader.districtAllowsSignIn(ID)).code, 'no-record');
  Object.assign(db.state.documents, districtAt(ID, documentsFor({ status: 'suspended' })));
  assert.equal((await reader.districtAllowsSignIn(ID)).code, 'no-record', 'kept');
  c.t += 60_000;
  assert.equal((await reader.districtAllowsSignIn(ID)).code, 'suspended');
});

test('the cache: a read that fails is never kept as "no district"; the next call reads again', async () => {
  const db = fakeDb(districtAt(ID, documentsFor()));
  const reader = records.districtRecordsFor(db);
  db.state.failNext = 1;
  await assert.rejects(reader.districtAllowsSignIn(ID), /could not be reached/);
  assert.equal((await reader.districtAllowsSignIn(ID)).code, 'active', 'the failure was not remembered');
  db.state.failNext = 1;
  await assert.rejects(reader.listActiveDistrictIds(), /could not be reached/);
  assert.deepEqual([...await reader.listActiveDistrictIds()], [ID]);
});

test('OFF, AND LOADED ONLY BEHIND TWO SWITCHES THAT ARE OFF: refuseInactiveDistrict lives with the tenancy switches; only the request wrapper requires the reader', async () => {
  // refuseInactiveDistrict moved to functions/shared/districtTenancy.mjs (piece 5 of the callers' district design).
  const { DISTRICT_TENANCY } = await import('../../functions/shared/districtTenancy.mjs');
  assert.equal(DISTRICT_TENANCY.refuseInactiveDistrict, false);
  assert.equal(records.DISTRICT_RECORD_SWITCHES, undefined, 'the switch is in one place only');
  const own = path.join(repoRoot, 'functions/lib/districtRecords.js');
  const requiring = {};
  const walk = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) walk(full);
      // Code only: a comment may name it.
      else if (/\.(c?js|mjs)$/.test(entry.name) && full !== own) {
        const found = executableSource(fs.readFileSync(full, 'utf8')).match(/[^\n]*districtRecords\b[^\n]*/g);
        if (found) requiring[path.relative(repoRoot, full)] = found.map((line) => line.trim());
      }
    }
  };
  walk(path.join(repoRoot, 'functions'));
  // Two lines in the request wrapper: the reader it calls only with knownDistrictsFromRecords on, and the one it
  // calls only with refuseInactiveDistrict on (tests/platform/districtKnownFromRecords.test.mjs and
  // tests/platform/districtInactiveRefusal.test.mjs prove nothing is required with them off).
  assert.deepEqual(requiring, {
    'functions/lib/districtRequest.js': [
      'let readActiveDistrictProfiles = async () => require("./districtRecords").activeDistrictProfiles();',
      'let readDistrictAnswer = async (district) => require("./districtRecords").districtAllowsSignIn(district);',
      // The records marked active but left out, logged by currentDistrictOnly with knownDistrictsFromRecords on
      // (the lead's order of 2026-12-14; tests/platform/districtRequest.test.mjs).
      'let readDistrictRecordProblems = async () => require("./districtRecords").listDistrictRecordProblems();',
    ],
  }, 'wiring the reader in anywhere else is a step of its own, the lead\'s');
});
