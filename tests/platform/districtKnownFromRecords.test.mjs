// A DISTRICT KNOWN FROM ITS RECORD (piece 5 of
// docs/plans/2026-12-11-callers-district-design.md; gap 5 of the two-district
// rehearsal).
//
//   - RELEASE R7 TURNED knownDistrictsFromRecords ON. What it ships is the "ON"
//     cases below, and the case marked AS SHIPPED measures it with no switch
//     stood in;
//   - switch knownDistrictsFromRecords OFF (as shipped until R7, and R7's
//     undo; stood in by name here): the request wrapper reads nothing and does
//     not even load the records reader (functions/lib/districtRecords.js); a
//     district is known only from the checked-in list, whatever profiles were
//     handed in;
//   - ON: before each wrapped request, the active records' profiles are handed
//     to districtProfileOf, so a district with an active, valid record is known
//     and judged by its own profile; a district in the checked-in list keeps the
//     list's profile; one with no active record is still refused;
//   - a read that fails keeps what the instance knew; one that never read knows
//     only the list.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DISTRICT_FIELD, DISTRICT_TENANCY, callerDistrictId, districtProfileOf, districtTenancy, requestDistrict, stampDistrict, standInDistrictTenancyForTest, setDistrictRecordProfiles,
} from '../../functions/shared/districtTenancy.mjs';
import { buildDistrictProfile, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { districtRecordFromProfile } from '../../functions/shared/districtRecord.mjs';
import { noDistrictRecords } from './helpers/knownDistricts.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const RECORDS_MODULE = path.join(repoRoot, 'functions/lib/districtRecords.js');
const { standInDistrictRecordProfilesForTest, withCallerDistrict, withEachDistrict, withRecordDistrict } = require('../../functions/lib/districtRequest.js');

const A = resolveDistrictProfile().id;
const B = 'district-b';
const C = 'district-c';
const B_TIME_ZONE = 'America/Denver';
const profileB = buildDistrictProfile(B, { name: 'District B', shortName: 'B', state: 'TX', settings: { timeZone: B_TIME_ZONE } });
const teacherOf = (district) => ({ uid: `teacher-${district}`, token: { role: 'teacher', email: `teacher@${district}.example`, [DISTRICT_FIELD]: district } });

const outcome = (run) => {
  try {
    return { district: run() };
  } catch (error) {
    return { refused: `${error.code}: ${error.message}` };
  }
};
const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try {
    return await run();
  } finally {
    restore();
  }
};
/** A stand-in for the records reader that counts its reads and answers `answer()` (or throws what it throws). */
const recordsReader = (answer) => {
  const state = { reads: 0 };
  return { state, read: async () => { state.reads += 1; return answer(); } };
};
const withRecords = async (reader, run) => {
  const restore = standInDistrictRecordProfilesForTest(reader.read);
  try {
    return await run();
  } finally {
    restore();
  }
};
/** What each of the three wrappers sees for `ask`, run inside it. */
const insideEachWrapper = async (auth, ask) => ({
  callable: await withCallerDistrict('probe', async (request) => ask(request.auth))({ auth, data: {} }),
  trigger: await withRecordDistrict('probe', async () => ask(null))({ data: { data: () => ({ [DISTRICT_FIELD]: B }) } }),
  // A district the server does not know gets no pass at all (withEachDistrict refuses it).
  job: await withEachDistrict('probe', async () => [B], async () => ask(null))({}).catch((refusal) => ({ jobRefused: refusal.message })),
});

/** Release R7's one switch, stood in as off: what shipped until R7, and R7's undo. */
const BEFORE_R7 = { knownDistrictsFromRecords: false };

test('as shipped (release R7) the switch is on, and the inactive-district switch beside it is still off', () => {
  assert.equal(DISTRICT_TENANCY.knownDistrictsFromRecords, true);
  assert.equal(DISTRICT_TENANCY.refuseInactiveDistrict, false);
});

test('OFF (R7\'s undo): the wrappers do not load the records reader at all, and B is not known whatever was handed in', () => withSwitches(BEFORE_R7, async () => {
  // Every wrapper, with this switch's real reader in place: nothing loads districtRecords.js. (With claimRequired on,
  // as shipped since release R5, the wrapper also asks whether only one district is known; that read is stood in.)
  const restoreActive = noDistrictRecords();
  try {
    await insideEachWrapper(teacherOf(A), (auth) => outcome(() => requestDistrict(auth)));
  } finally {
    restoreActive();
  }
  assert.equal(Object.hasOwn(require.cache, RECORDS_MODULE), false, 'with the switch off the records reader is never required');

  const reader = recordsReader(() => ({ [B]: profileB }));
  await withRecords(reader, async () => {
    setDistrictRecordProfiles({ [B]: profileB });
    const seen = await insideEachWrapper(teacherOf(B), (auth) => outcome(() => callerDistrictId(auth)));
    assert.deepEqual(seen.callable, { refused: 'permission-denied: This account is not assigned to a district.' });
    assert.match(seen.job.jobRefused, new RegExp(`^probe: ${B} is not a known district; its pass was not run`), 'no pass for an unknown district');
    assert.throws(() => districtProfileOf(B), /No district profile/);
    assert.equal(districtProfileOf(A), resolveDistrictProfile(), 'A is the checked-in profile, the very object');
  });
  assert.equal(reader.state.reads, 0, 'nothing is read with the switch off');
}));

/** A district whose record is active is known inside every wrapper; one with no record is refused. Run under `under(run)`. */
const knownInsideEveryWrapper = async (under) => {
  const reader = recordsReader(() => ({ [B]: profileB }));
  await withRecords(reader, () => under(async () => {
    const seen = await insideEachWrapper(teacherOf(B), (auth) => outcome(() => ({
      caller: auth ? callerDistrictId(auth) : null,
      timeZone: districtProfileOf(B).settings.timeZone,
      stamp: stampDistrict('classes/b-class', { name: 'B class' }, callerDistrictId(teacherOf(B))).district,
    })));
    for (const where of ['callable', 'trigger', 'job']) {
      assert.equal(seen[where].district.timeZone, B_TIME_ZONE, `${where}: B's own profile`);
      assert.equal(seen[where].district.stamp, B, `${where}: stamped B`);
    }
    assert.equal(seen.callable.district.caller, B);
    assert.ok(reader.state.reads >= 3, 'each wrapped request asks the reader (which keeps its answer a minute itself)');
    // A district with no active record is not known.
    const unknown = await withCallerDistrict('probe', async (request) => outcome(() => callerDistrictId(request.auth)))({ auth: teacherOf(C), data: {} });
    assert.deepEqual(unknown, { refused: 'permission-denied: This account is not assigned to a district.' });
  }));
  return reader;
};

test('ON: a district whose record is active is known inside every wrapper, by its own profile, and stamped as itself; one with no record is still refused', async () => {
  await knownInsideEveryWrapper((run) => withSwitches({ knownDistrictsFromRecords: true, stampNewWrites: true }, run));
});

test('AS SHIPPED (release R7, no switch stood in): the same; and the current district is known from the list with no record at all, by the list\'s own profile', async () => {
  assert.equal(districtTenancy(), DISTRICT_TENANCY, 'no switch is stood in');
  await knownInsideEveryWrapper((run) => run());
  // The current district with NO record anywhere (the reader answers none): every wrapped request still knows it, as before R7.
  const none = recordsReader(() => ({}));
  await withRecords(none, async () => {
    const seen = await withCallerDistrict('probe', async (request) => outcome(() => ({ caller: callerDistrictId(request.auth), profile: districtProfileOf(A) })))({ auth: teacherOf(A), data: {} });
    assert.equal(seen.district.caller, A);
    assert.equal(seen.district.profile, resolveDistrictProfile(), 'the checked-in profile, the very object');
    assert.throws(() => districtProfileOf(B), /No district profile/, 'B, with no active record, is not known');
  });
  assert.equal(none.state.reads, 1, 'one read of the records for the one request');
});

test('ON: a district in the checked-in list keeps the list\'s profile, even when its record says otherwise', async () => {
  const otherA = buildDistrictProfile(A, { name: 'Changed', shortName: 'X', state: 'TX', settings: { timeZone: B_TIME_ZONE } });
  const reader = recordsReader(() => ({ [A]: otherA, [B]: profileB }));
  await withRecords(reader, () => withSwitches({ knownDistrictsFromRecords: true }, async () => {
    const profile = await withCallerDistrict('probe', async () => districtProfileOf(A))({ auth: teacherOf(A), data: {} });
    assert.equal(profile, resolveDistrictProfile(), 'the checked-in profile, the very object');
  }));
});

test('ON: a read that fails keeps what the instance knew; an instance that never read knows only the list', async () => {
  let fail = false;
  const reader = recordsReader(() => {
    if (fail) throw new Error('the database could not be reached');
    return { [B]: profileB };
  });
  const askB = withCallerDistrict('probe', async (request) => outcome(() => callerDistrictId(request.auth)));
  await withRecords(reader, () => withSwitches({ knownDistrictsFromRecords: true }, async () => {
    assert.deepEqual(await askB({ auth: teacherOf(B), data: {} }), { district: B });
    fail = true;
    assert.deepEqual(await askB({ auth: teacherOf(B), data: {} }), { district: B }, 'kept from the read before');
  }));
  // A fresh start (the stand-in forgets what was known), and every read fails: B is refused, A is served.
  await withRecords(reader, () => withSwitches({ knownDistrictsFromRecords: true }, async () => {
    assert.deepEqual(await askB({ auth: teacherOf(B), data: {} }), { refused: 'permission-denied: This account is not assigned to a district.' });
    assert.deepEqual(await askB({ auth: teacherOf(A), data: {} }), { district: A });
  }));
});

test('the switch turned off again: what was known from records is no longer consulted', async () => {
  const reader = recordsReader(() => ({ [B]: profileB }));
  await withRecords(reader, async () => {
    await withSwitches({ knownDistrictsFromRecords: true }, () => withCallerDistrict('probe', async () => null)({ auth: teacherOf(B), data: {} }));
    assert.equal(districtProfileOf(B), profileB, 'known while the switch is on (as shipped)');
    await withSwitches(BEFORE_R7, async () => { assert.throws(() => districtProfileOf(B), /No district profile/); });
  });
});

/* ---- the records reader's half: functions/lib/districtRecords.js ------------------ */

/** A fake database: documents by path; every read counted. */
const fakeDb = (documents = {}) => {
  const state = { reads: 0 };
  const snapshot = (id, data) => ({ id, exists: data !== undefined, data: () => (data === undefined ? undefined : JSON.parse(JSON.stringify(data))) });
  return {
    state,
    doc: (documentPath) => ({ get: async () => { state.reads += 1; return snapshot(documentPath.split('/').pop(), documents[documentPath]); } }),
    collection: (name) => ({
      where: (field, op, value) => ({
        get: async () => {
          state.reads += 1;
          const docs = Object.entries(documents)
            .filter(([documentPath, data]) => documentPath.split('/').length === 2 && documentPath.startsWith(`${name}/`) && data?.[field] === value)
            .map(([documentPath, data]) => snapshot(documentPath.split('/')[1], data));
          return { docs };
        },
      }),
    }),
  };
};
const districtAt = (id, { record, settings }) => ({ [`districts/${id}`]: record, [`districts/${id}/settings/policy`]: settings });

test('activeDistrictProfiles: each active, valid record built as the checked-in list\'s are; suspended and malformed ones left out; built once per scan', async () => {
  const { districtRecordsFor } = require('../../functions/lib/districtRecords.js');
  const suspendedC = buildDistrictProfile(C, { name: 'District C', shortName: 'C', state: 'TX' });
  const broken = districtRecordFromProfile(buildDistrictProfile('district-d', { name: 'District D', shortName: 'D', state: 'TX' }));
  const db = fakeDb({
    ...districtAt(B, districtRecordFromProfile(profileB)),
    ...districtAt(C, districtRecordFromProfile(suspendedC, { status: 'suspended' })),
    // Filed under one id, naming another: listed as a problem, never built.
    ...districtAt('district-e', broken),
  });
  const reader = districtRecordsFor(db);
  const profiles = await reader.activeDistrictProfiles();
  assert.deepEqual(Object.keys(profiles), [B]);
  assert.deepEqual(profiles[B], profileB, 'the record\'s profile is the profile it was written from');
  assert.ok(Object.isFrozen(profiles));
  const reads = db.state.reads;
  assert.equal(await reader.activeDistrictProfiles(), profiles, 'the same answer while the scan is kept');
  assert.equal(db.state.reads, reads, 'and nothing read again');
});
