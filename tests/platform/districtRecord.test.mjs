// A DISTRICT'S RECORD (functions/shared/districtRecord.mjs,
// scripts/lib/districtRecordWriter.mjs): the shape a district takes in the
// database, and the script that would write it.
//
//   - a district's profile survives the trip to a record and back unchanged,
//     so the day the resolver reads the database nothing else moves;
//   - the record is the platform's (connectors, capabilities, switches) and
//     the settings are the district's (policy values): two documents (D7);
//   - a record never holds a secret, and a malformed one is refused;
//   - a sign-in name finds one district or none, never two (Q8);
//   - the script writes nothing unless told to, and never overwrites.

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';
import { SERVER_ONLY_FEATURE_IDS } from '../../functions/shared/districtServerFeatures.mjs';
import { DISTRICT_FEATURE_IDS, DISTRICT_SLOT_IDS, PLATFORM_DEFAULT_PROFILE, buildDistrictProfile, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import {
  DEFAULT_PURGE_AFTER_END_DAYS, DEFAULT_STAFF_ACCESS_MODE, DISTRICT_RECORD_VERSION, DISTRICT_STATUSES, STAFF_ACCESS_MODES,
  districtIdForAlias, districtRecordFromProfile, districtRecordProblems, profileOverridesFromRecord, unstoredDistrictFeatures,
} from '../../functions/shared/districtRecord.mjs';
import { districtRecordWrites, writeDistrictRecord } from '../../scripts/lib/districtRecordWriter.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const current = resolveDistrictProfile();
const other = buildDistrictProfile('north-district', {
  name: 'North District', shortName: 'North', state: 'OK',
  identity: { pinSignInEnabled: false, allowedEmailDomains: ['north.example.org'] },
  settings: { timeZone: 'America/New_York', passingScore: 60, termName: 'six weeks' },
  features: { disciplineTracker: true },
});
const copy = (value) => JSON.parse(JSON.stringify(value));

test('every checked-in district, and a made-up one, survives the trip to a record and back unchanged', () => {
  const profiles = [...Object.keys(DISTRICT_PROFILE_DATA).map((districtId) => resolveDistrictProfile({ districtId })), other];
  assert.ok(profiles.length >= 2);
  profiles.forEach((profile) => {
    const docs = districtRecordFromProfile(profile);
    assert.deepEqual(districtRecordProblems(docs), [], profile.id);
    // Through JSON, as the database would hand it back.
    assert.deepEqual(buildDistrictProfile(profile.id, profileOverridesFromRecord(copy(docs))), profile, profile.id);
  });
});

test('the record is the platform\'s part and the settings are the district\'s; only what differs from the platform default is stored', () => {
  const { record, settings } = districtRecordFromProfile(current);
  assert.deepEqual(Object.keys(record).sort(), ['aliases', 'connectors', 'endedAt', 'features', 'id', 'name', 'retention', 'shortName', 'staffAccess', 'state', 'status', 'version']);
  assert.equal(record.endedAt, null, 'no end date until the contract has one');
  assert.deepEqual([record.version, record.id, record.status], [DISTRICT_RECORD_VERSION, current.id, 'active']);
  assert.deepEqual(Object.keys(record.connectors), DISTRICT_SLOT_IDS);
  // The current district overrides no identity, rostering or lockdown default, and one setting:
  // its own conduct form (priorities item 14), stored whole.
  assert.deepEqual([record.connectors.identity, record.connectors.rostering, record.connectors.lockdown], [{}, {}, {}]);
  assert.deepEqual(settings, { version: DISTRICT_RECORD_VERSION, values: { disciplineForm: current.settings.disciplineForm } });
  assert.equal(current.settings.disciplineForm.title, 'Campus Violation Tracker');
  // Its gradebook connector's facts and safety capabilities are in the record, whole.
  assert.equal(record.connectors.gradebook.adapter, current.gradebook.adapter);
  assert.deepEqual(record.connectors.gradebook.capabilities, current.gradebook.capabilities);
  assert.deepEqual(record.connectors.gradebook.attendanceCodes, current.gradebook.attendanceCodes);
  // Every switch is written out, on or off.
  assert.deepEqual(Object.keys(record.features), DISTRICT_FEATURE_IDS);
  DISTRICT_FEATURE_IDS.forEach((id) => assert.equal(record.features[id], current.features[id]));
  // Nothing a district admin may edit is in the platform's record, and nothing of the platform's is in the settings.
  assert.equal('settings' in record, false);
  Object.keys(PLATFORM_DEFAULT_PROFILE.settings).forEach((name) => assert.doesNotMatch(JSON.stringify(Object.keys(record)), new RegExp(`"${name}"`)));
  const overridden = districtRecordFromProfile(other);
  assert.deepEqual(overridden.settings.values, { timeZone: 'America/New_York', passingScore: 60, termName: 'six weeks' });
  assert.deepEqual(overridden.record.connectors.identity, { pinSignInEnabled: false, allowedEmailDomains: ['north.example.org'] });
  assert.deepEqual(overridden.record.features, { ...Object.fromEntries(DISTRICT_FEATURE_IDS.map((id) => [id, false])), disciplineTracker: true });
});

test('the owner\'s open choices are fields with a default, so either answer is a value and not a rebuild (Q4, Q11)', () => {
  const { record } = districtRecordFromProfile(current);
  assert.deepEqual(record.staffAccess, { mode: DEFAULT_STAFF_ACCESS_MODE });
  assert.deepEqual(record.retention, { purgeAfterEndDays: DEFAULT_PURGE_AFTER_END_DAYS });
  assert.deepEqual(STAFF_ACCESS_MODES, ['audited', 'approvalRequired']);
  const strict = districtRecordFromProfile(current, { staffAccessMode: 'approvalRequired', purgeAfterEndDays: 30, status: 'setup', aliases: ['north', 'north-isd'] }).record;
  assert.deepEqual([strict.staffAccess.mode, strict.retention.purgeAfterEndDays, strict.status, strict.aliases], ['approvalRequired', 30, 'setup', ['north', 'north-isd']]);
  assert.ok(DISTRICT_STATUSES.includes('ended'));
  assert.throws(() => districtRecordFromProfile(current, { staffAccessMode: 'always' }), /staffAccess\.mode/);
  assert.throws(() => districtRecordFromProfile(current, { purgeAfterEndDays: -1 }), /purgeAfterEndDays/);
  assert.throws(() => districtRecordFromProfile(current, { status: 'live' }), /status must be one of/);
  assert.throws(() => districtRecordFromProfile({ name: 'No id' }), /needs a resolved district profile/);
});

test('a malformed record is refused, with every problem named', () => {
  const good = districtRecordFromProfile(other, { aliases: ['north'] });
  const problemsWith = (change) => {
    const docs = copy(good);
    change(docs);
    return districtRecordProblems(docs).join('\n');
  };
  assert.equal(problemsWith(() => {}), '');
  assert.match(problemsWith((docs) => { docs.record.id = 'North District'; }), /id must be lowercase/);
  assert.match(problemsWith((docs) => { docs.record.version = 2; }), /version must be 1/);
  assert.match(problemsWith((docs) => { docs.record.aliases = ['North']; }), /aliases must be a list of lowercase names/);
  assert.match(problemsWith((docs) => { docs.record.aliases = ['north', 'north']; }), /aliases must not repeat/);
  assert.match(problemsWith((docs) => { docs.record.connectors.homework = {}; }), /Unknown connector slot "homework"/);
  assert.match(problemsWith((docs) => { delete docs.record.connectors.lms; }), /connectors\.lms must be an object/);
  assert.match(problemsWith((docs) => { docs.record.features.gradbookSync = true; }), /Unknown feature switch "gradbookSync"/);
  assert.match(problemsWith((docs) => { docs.record.features.gradebookSync = 'no'; }), /features\.gradebookSync must be true or false/);
  assert.match(problemsWith((docs) => { docs.record.features.gradebookSync = null; }), /features\.gradebookSync must be true or false/);
  assert.match(problemsWith((docs) => { docs.record.name = 7; }), /name must be text/);
  assert.match(problemsWith((docs) => { docs.settings.values = null; }), /settings\.values must be an object/);
  // Whatever the profile itself refuses, the record refuses: a switch with no connector for it, an unknown setting.
  // A district on the default gradebook (the file export, owner decision 8): the connector refuses the switch.
  assert.match(problemsWith((docs) => { docs.record.features.gradebookSync = true; }), /features\.gradebookSync is on, but the gradebook connector "csv-export" does not support it/);
  // A district with no gradebook at all: the profile refuses it.
  assert.match(problemsWith((docs) => { docs.record.connectors.gradebook = { adapter: 'none' }; docs.record.features.gradebookSync = true; }), /gradebookSync is on but gradebook\.adapter is "none"/);
  assert.match(problemsWith((docs) => { docs.settings.values.timezone = 'America/Chicago'; }), /Unknown setting "timezone"/);
  assert.deepEqual(districtRecordProblems({ record: null, settings: {} }), ['A district record is an object.']);
  assert.deepEqual(districtRecordProblems({ record: {}, settings: null }), ['A district\'s settings document is an object.']);
});

// ADDING A FEATURE MUST NOT INVALIDATE A STORED RECORD (AGENTS.md, "District records"). A record written before
// a feature was added to DISTRICT_FEATURES does not store it: it reads as off, and the record stays valid. A
// misspelt or extra key, or a stored value that is not true or false, is still refused.
test('a feature a record does not store reads as off, and the record stays valid; a misspelt key or a non-boolean is refused', () => {
  for (const profile of [current, other]) {
    const docs = copy(districtRecordFromProfile(profile));
    assert.deepEqual(unstoredDistrictFeatures(docs.record), [], 'the writer stores every feature');
    // A feature added after the record was written is off in it, and nothing the record holds can depend on it:
    // every feature that is off, dropped one at a time and all together, leaves the record valid and reads as off.
    // (Today's district has every feature on, so for it this loop holds only the empty drop.)
    const off = DISTRICT_FEATURE_IDS.filter((id) => docs.record.features[id] === false);
    for (const missing of [...off.map((id) => [id]), off]) {
      const older = copy(docs);
      missing.forEach((id) => { delete older.record.features[id]; });
      assert.deepEqual(districtRecordProblems(older), [], `${profile.id} without ${missing.join(', ')}: valid`);
      assert.deepEqual(unstoredDistrictFeatures(older.record), DISTRICT_FEATURE_IDS.filter((id) => missing.includes(id)));
      const built = buildDistrictProfile(older.record.id, profileOverridesFromRecord(older));
      DISTRICT_FEATURE_IDS.forEach((id) => assert.equal(built.features[id], docs.record.features[id], `${profile.id} without ${missing.join(', ')}: ${id}`));
    }
    // A feature that is on, dropped, reads as off too: only the profile's own rules then judge it (a discipline
    // form with no tracker is refused), never "must be true or false".
    let validWithoutOne = 0;
    for (const id of DISTRICT_FEATURE_IDS.filter((feature) => docs.record.features[feature] === true)) {
      const older = copy(docs);
      delete older.record.features[id];
      const problems = districtRecordProblems(older).join('\n');
      assert.doesNotMatch(problems, /must be true or false/, `${profile.id} without ${id}`);
      if (!problems) {
        validWithoutOne += 1;
        assert.equal(buildDistrictProfile(older.record.id, profileOverridesFromRecord(older)).features[id], false, `${profile.id} without ${id}: off`);
      }
    }
    assert.ok(off.length + validWithoutOne >= 1, `${profile.id}: some feature can be left out and the record stays valid`);
  }
  // The case the audit measured: a record written before the newest feature that is on existed (here aiAssist,
  // on for today's district: left out of the record, it reads as off), and recommendations likewise. The newest,
  // studentGoals (added after them, the goal-setting build), is off for every district, so the loop above already
  // drops it.
  assert.deepEqual(DISTRICT_FEATURE_IDS.slice(-3), ['aiAssist', 'recommendations', 'studentGoals']);
  assert.equal(districtRecordFromProfile(current).record.features.recommendations, true);
  assert.equal(districtRecordFromProfile(current).record.features.studentGoals, false);
  const beforeNewest = copy(districtRecordFromProfile(current));
  assert.equal(beforeNewest.record.features.aiAssist, true);
  delete beforeNewest.record.features.aiAssist;
  assert.deepEqual(districtRecordProblems(beforeNewest), []);
  assert.equal(buildDistrictProfile(beforeNewest.record.id, profileOverridesFromRecord(beforeNewest)).features.aiAssist, false);
  // Still refused: a misspelt or extra key, and a stored value that is not true or false.
  // The record's own refusal, exactly (the profile it builds would refuse these too, one layer down).
  const refused = (change) => { const docs = copy(beforeNewest); change(docs.record.features); return districtRecordProblems(docs); };
  assert.deepEqual(refused((features) => { features.aiAsist = false; }), ['Unknown feature switch "aiAsist".']);
  assert.deepEqual(refused((features) => { features.somethingNew = true; }), ['Unknown feature switch "somethingNew".']);
  for (const value of ['false', 0, null, {}]) {
    assert.deepEqual(refused((features) => { features.aiAssist = value; }), ['features.aiAssist must be true or false.'], JSON.stringify(value));
  }
  assert.equal(unstoredDistrictFeatures({ features: null }).length, 0, 'no features object is the validator\'s refusal, not a list of unstored ones');
});

// The audit's case, for every feature: a feature stored false (as a record written before it existed reads it)
// can be left out, and the record stays valid and reads it as off. Each feature in turn, from a record made valid
// with it off (a feature another setting needs, such as the discipline tracker under a discipline form, is set
// off with what needs it).
test('each feature in turn, stored false in a valid record, can be left out: still valid, still off', () => {
  for (const profile of [current, other]) {
    for (const id of DISTRICT_FEATURE_IDS) {
      const docs = copy(districtRecordFromProfile(profile));
      docs.record.features[id] = false;
      if (districtRecordProblems(docs).length) {
        // Only the profile's own rules can refuse a switch set off; none may refuse it being left out once off.
        assert.ok(districtRecordProblems(docs).every((problem) => !/must be true or false|Unknown feature/.test(problem)), `${profile.id}: ${id} off`);
        continue;
      }
      const older = copy(docs);
      delete older.record.features[id];
      assert.deepEqual(districtRecordProblems(older), [], `${profile.id}: ${id} stored false, then left out`);
      assert.deepEqual(unstoredDistrictFeatures(older.record), [id]);
      assert.equal(buildDistrictProfile(older.record.id, profileOverridesFromRecord(older)).features[id], false, `${profile.id}: ${id} reads as off`);
    }
    const valid = DISTRICT_FEATURE_IDS.filter((id) => { const docs = copy(districtRecordFromProfile(profile)); docs.record.features[id] = false; return !districtRecordProblems(docs).length; });
    assert.ok(valid.length >= DISTRICT_FEATURE_IDS.length - 1, `${profile.id}: ${valid.length} of ${DISTRICT_FEATURE_IDS.length} features can be stored false`);
  }
});

test('a record never holds a secret: only the name of one in the secret store', () => {
  const good = districtRecordFromProfile(other);
  const withField = (slot, field, value) => {
    const docs = copy(good);
    docs.record.connectors[slot][field] = value;
    return districtRecordProblems(docs).join('\n');
  };
  ['clientSecret', 'apiKey', 'api_key', 'password', 'accessToken', 'privateKey', 'credentials'].forEach((field) => {
    assert.match(withField('identity', field, 'abc123'), new RegExp(`connectors\\.identity\\.${field} looks like a secret`), field);
  });
  const nested = copy(good);
  nested.record.connectors.lms.oauth = { apps: [{ clientSecret: 'x' }] };
  assert.match(districtRecordProblems(nested).join('\n'), /connectors\.lms\.oauth\.apps\[0\]\.clientSecret looks like a secret/);
  const inSettings = copy(good);
  inSettings.settings.values.smsToken = 'x';
  assert.match(districtRecordProblems(inSettings).join('\n'), /settings\.values\.smsToken looks like a secret/);
  // A pointer into the secret store is not a secret (the profile still decides whether the field exists at all).
  assert.doesNotMatch(withField('identity', 'clientSecretName', 'north-sso-client'), /looks like a secret/);
  assert.doesNotMatch(withField('identity', 'tokenRef', 'north-sso-token'), /looks like a secret/);
  // The checked-in districts hold none.
  Object.keys(DISTRICT_PROFILE_DATA).forEach((districtId) => {
    assert.doesNotMatch(districtRecordProblems(districtRecordFromProfile(resolveDistrictProfile({ districtId }))).join('\n'), /secret/);
  });
});

test('a sign-in name finds its district: an alias or the id, one district or none, never two', () => {
  const records = [
    { id: 'north-district', aliases: ['north', 'north-isd'] },
    { id: 'south-district', aliases: ['south'] },
    { id: 'plain-district' },
  ];
  assert.equal(districtIdForAlias('north', records), 'north-district');
  assert.equal(districtIdForAlias('north-isd', records), 'north-district');
  assert.equal(districtIdForAlias(' South ', records), 'south-district', 'as typed in an address');
  assert.equal(districtIdForAlias('south-district', records), 'south-district', 'the id names it too');
  assert.equal(districtIdForAlias('plain-district', records), 'plain-district');
  assert.equal(districtIdForAlias('east', records), null);
  ['', null, undefined, '../north', 'north/..', 'north district', '__proto__'].forEach((bad) => assert.equal(districtIdForAlias(bad, records), null, String(bad)));
  assert.equal(districtIdForAlias('north', []), null);
  // Two districts must not share a name, or one's students reach the other's sign-in.
  assert.throws(() => districtIdForAlias('north', [...records, { id: 'east-district', aliases: ['north'] }]), /claimed by more than one district: east-district, north-district/);
  assert.throws(() => districtIdForAlias('south', [...records, { id: 'south', aliases: [] }]), /claimed by more than one district/);
});

// A database that records what is done to it.
const fakeDb = (stored = {}) => {
  const log = { reads: [], created: [], commits: 0 };
  const db = {
    doc: (docPath) => ({ path: docPath, get: async () => { log.reads.push(docPath); return { exists: Object.hasOwn(stored, docPath), data: () => stored[docPath] }; } }),
    // The records already there (the writer asks before writing a second district's: gap 8).
    collection: (name) => ({ listDocuments: async () => Object.keys(stored).filter((docPath) => docPath.startsWith(`${name}/`) && docPath.split('/').length === 2).map((docPath) => ({ id: docPath.split('/')[1] })) }),
    batch: () => {
      const pending = [];
      return {
        create: (ref, data) => pending.push([ref.path, data]),
        set: () => { throw new Error('the writer creates, it never sets'); },
        commit: async () => { log.commits += 1; pending.forEach(([docPath, data]) => { log.created.push(docPath); stored[docPath] = copy(data); }); },
      };
    },
  };
  return { db, log, stored };
};

test('the writer: a dry run touches nothing; executing writes the two documents once and never overwrites', async () => {
  const writes = districtRecordWrites(other, { aliases: ['north'] });
  assert.deepEqual(writes.map((write) => write.path), ['districts/north-district', 'districts/north-district/settings/policy']);
  assert.deepEqual(writes.map((write) => write.data), Object.values(districtRecordFromProfile(other, { aliases: ['north'] })));

  const untouched = fakeDb();
  const dry = await writeDistrictRecord({ db: untouched.db, profile: other, options: { aliases: ['north'] } });
  assert.deepEqual([dry.executed, dry.outcome], [false, 'dry-run']);
  assert.deepEqual(dry.writes, writes);
  assert.deepEqual(untouched.log, { reads: [], created: [], commits: 0 }, 'a dry run neither reads nor writes');
  assert.deepEqual(await writeDistrictRecord({ profile: other }).then((result) => result.outcome), 'dry-run', 'and needs no database');

  const fresh = fakeDb();
  const first = await writeDistrictRecord({ db: fresh.db, profile: other, options: { aliases: ['north'] }, execute: true });
  assert.deepEqual([first.executed, first.outcome], [true, 'written']);
  assert.deepEqual(fresh.log.created, writes.map((write) => write.path));
  assert.equal(fresh.log.commits, 1, 'both documents in one batch');
  assert.deepEqual(buildDistrictProfile('north-district', profileOverridesFromRecord({ record: fresh.stored['districts/north-district'], settings: fresh.stored['districts/north-district/settings/policy'] })), other);

  // Again, unchanged: nothing is written.
  const again = await writeDistrictRecord({ db: fresh.db, profile: other, options: { aliases: ['north'] }, execute: true });
  assert.deepEqual([again.outcome, again.writes, fresh.log.commits], ['unchanged', [], 1]);

  // A record that is there and differs is never overwritten.
  await assert.rejects(writeDistrictRecord({ db: fresh.db, profile: other, options: { aliases: ['north', 'north-isd'] }, execute: true }), /already there and differs from the profile \(districts\/north-district\)/);
  assert.equal(fresh.log.commits, 1);
  // Half a record (one document of the two) is refused too, not completed.
  const half = fakeDb({ 'districts/north-district': copy(writes[0].data) });
  await assert.rejects(writeDistrictRecord({ db: half.db, profile: other, options: { aliases: ['north'] }, execute: true }), /settings\/policy/);
  assert.equal(half.log.commits, 0);
  await assert.rejects(writeDistrictRecord({ profile: other, execute: true }), /needs a database/);
});

test('the script prints the current district\'s record and says it wrote nothing; --execute without a project is refused', () => {
  const run = (...args) => execFileSync(process.execPath, ['scripts/write-district-record.mjs', ...args], { cwd: repoRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const printed = run();
  assert.match(printed, /Dry run: nothing was read or written/);
  const result = JSON.parse(printed.slice(0, printed.indexOf('\nDry run')));
  assert.deepEqual([result.executed, result.outcome], [false, 'dry-run']);
  assert.deepEqual(result.writes, copy(districtRecordWrites(current)));
  assert.deepEqual(JSON.parse(run('--alias', 'first', '--alias', 'second').split('\nDry run')[0]).writes[0].data.aliases, ['first', 'second']);
  assert.throws(() => run('--execute'), /--execute needs --project/);
  assert.throws(() => run('--district', 'no-such-district'), /No district profile for "no-such-district"/);
});

test('a record names the day its contract ended: null until there is one, required once the district is ended, and only ever a date', () => {
  const profile = resolveDistrictProfile();
  const build = (options) => districtRecordFromProfile(profile, options);
  assert.equal(build({ status: 'active', endedAt: '2027-06-30' }).record.endedAt, '2027-06-30', 'an end date known in advance is kept while the district is active');
  assert.equal(build({ status: 'ended', endedAt: '2026-09-01T00:00:00.000Z' }).record.endedAt, '2026-09-01T00:00:00.000Z');
  assert.throws(() => build({ status: 'ended' }), /status is ended must say when its contract ended \(endedAt\)/);
  const { record, settings } = build({});
  const problemsWith = (endedAt, status = 'active') => districtRecordProblems({ record: { ...record, status, endedAt }, settings });
  for (const wrong of ['soon', '', 0, 20260901, true, {}, 'not-a-date-2026-09-01']) assert.match(problemsWith(wrong).join('\n'), /endedAt must be a date/, JSON.stringify(wrong));
  assert.match(problemsWith('2026-13-45').join('\n'), /endedAt must be a date/);
  assert.deepEqual(problemsWith(null), []);
  assert.deepEqual(problemsWith(new Date('2026-09-01')), []);
  assert.deepEqual(problemsWith({ toDate: () => new Date('2026-09-01') }, 'ended'), [], 'the database\'s own timestamp');
  // A record written before the field existed is still valid while the district is not ended.
  const { endedAt: _gone, ...older } = record;
  assert.deepEqual(districtRecordProblems({ record: older, settings }), []);
  assert.match(districtRecordProblems({ record: { ...older, status: 'ended' }, settings }).join('\n'), /must say when its contract ended/);
});

// A switch only the server reads (districtServerFeatures.mjs) is turned on "in that district's record, written with
// scripts/write-district-record.mjs" (docs/plans/2026-12-19-lesson-import-first-slice.md), so a record must be able to
// carry it. A profile's features hold it (off by default), and the record must neither refuse it nor drop it.
test('a record carries a server-only switch: a profile that turns it on keeps it, one that leaves it off stores nothing new', () => {
  assert.ok(SERVER_ONLY_FEATURE_IDS.length >= 1);
  for (const id of SERVER_ONLY_FEATURE_IDS) {
    // The spread the messaging-switches rehearsal makes: a profile's whole features object, as a record's.
    const spread = copy(districtRecordFromProfile(current));
    spread.record.features = { ...spread.record.features, ...current.features };
    assert.deepEqual(districtRecordProblems(spread), [], `${id}: a profile's features, spread into a record, are valid`);
    // Off: the record is exactly what it was before the switch existed, and it reads off.
    const off = districtRecordFromProfile(current);
    assert.deepEqual(Object.keys(off.record.features), DISTRICT_FEATURE_IDS, `${id}: off stores no new key`);
    assert.equal(buildDistrictProfile(off.record.id, profileOverridesFromRecord(off)).features[id], false);
    // On: written, valid, and read back on; not silently dropped.
    const onProfile = buildDistrictProfile('south-district', { name: 'South', shortName: 'South', state: 'TX', features: { [id]: true } });
    const on = copy(districtRecordFromProfile(onProfile));
    assert.equal(on.record.features[id], true, `${id}: a profile that turns it on keeps it in the record`);
    assert.deepEqual(districtRecordProblems(on), []);
    assert.deepEqual(buildDistrictProfile(on.record.id, profileOverridesFromRecord(on)), onProfile, `${id}: the trip to a record and back`);
    // A stored value must still be true or false, and an unknown key is still refused.
    for (const value of ['true', 1, null]) {
      const bad = copy(on); bad.record.features[id] = value;
      assert.deepEqual(districtRecordProblems(bad), [`features.${id} must be true or false.`], JSON.stringify(value));
    }
    const unknown = copy(on); unknown.record.features.notASwitch = true;
    assert.deepEqual(districtRecordProblems(unknown), ['Unknown feature switch "notASwitch".']);
  }
});
