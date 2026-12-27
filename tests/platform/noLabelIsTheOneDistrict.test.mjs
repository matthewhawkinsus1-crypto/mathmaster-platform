// WHILE ONE DISTRICT IS KNOWN, NO LABEL IS THAT DISTRICT'S, UNDER claimRequired TOO (release R5; the integrator's
// ruling of 2026-12-27: whoever can sign in and work today still can on the day claimRequired is live).
//
// The request wrapper asks how many districts are known (functions/lib/oneKnownDistrict.js, as release R2 asks for a
// class that names none) and hands the answer to functions/shared/districtTenancy.mjs before it decides anything.
// Held here, at the wrapper and at the two decisions: one district known, a caller or a record with no label (or
// an empty one) is that district's; a second known, refused; the records unreadable, "try again" for the caller
// who needs the answer and nothing changed for one who carries a label; a label naming an unknown district,
// refused either way; claimRequired off, nothing read and the answers of before.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import {
  DISTRICT_FIELD, accountDistrictId, callerDistrictId, requestDistrict, setOnlyKnownDistrict,
  standInDistrictTenancyForTest,
} from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { SECOND_DISTRICT, oneKnownDistrict, withActiveRecords, withSecondDistrict } from './helpers/knownDistricts.mjs';

const { withCallerDistrict } = createRequire(import.meta.url)('../../functions/lib/districtRequest.js');

const ONE = resolveDistrictProfile().id;
const REFUSED = { code: 'permission-denied', message: 'This account is not assigned to a district.' };
const signedIn = (label) => ({ uid: 'uid-teacher', token: label === undefined ? { role: 'teacher' } : { role: 'teacher', [DISTRICT_FIELD]: label } });
/** What a wrapped callable is answered: the district its handler finds, or the refusal's code and words. */
const asked = async (auth) => {
  const wrapped = withCallerDistrict('noLabelIsTheOneDistrictProbe', async (request) => requestDistrict(request.auth));
  try { return await wrapped({ auth, data: {} }); } catch (error) { return { code: error.code, message: error.message }; }
};
/** Switches as shipped but for these; requestDistrictFromAccount off so the caller's own record is not read here. */
const withSwitches = async (switches, run) => {
  const back = standInDistrictTenancyForTest({ requestDistrictFromAccount: false, issueDistrictClaim: false, ...switches });
  try { return await run(); } finally { back(); setOnlyKnownDistrict(null); }
};

test('claimRequired on, one district known: a caller with no label, or an empty one, is that district\'s; a labelled caller is as before', async () => {
  await withSwitches({ claimRequired: true }, () => withActiveRecords([], async () => {
    assert.equal(await asked(signedIn(undefined)), ONE);
    assert.equal(await asked(signedIn(null)), ONE);
    assert.equal(await asked(signedIn('')), ONE);
    assert.equal(await asked(signedIn(ONE)), ONE);
    assert.deepEqual(await asked(signedIn('no-such-district')), REFUSED, 'a label naming no district the platform has is refused, one district or many');
  }));
  await withSwitches({ claimRequired: true }, () => withActiveRecords([ONE], async () => {
    assert.equal(await asked(signedIn(undefined)), ONE, 'the one district\'s own record active is still one district');
  }));
});

test('claimRequired on, a second district known: a caller with no label, or an empty one, is refused; a labelled caller is as before', async () => {
  await withSwitches({ claimRequired: true }, () => withSecondDistrict(async () => {
    assert.deepEqual(await asked(signedIn(undefined)), REFUSED);
    assert.deepEqual(await asked(signedIn(null)), REFUSED);
    assert.deepEqual(await asked(signedIn('')), REFUSED);
    assert.equal(await asked(signedIn(ONE)), ONE);
  }));
  // A record marked active that is not this district's is a second district all the same.
  await withSwitches({ claimRequired: true }, () => withActiveRecords([SECOND_DISTRICT], async () => {
    assert.deepEqual(await asked(signedIn(undefined)), REFUSED);
  }));
});

test('claimRequired on, the district records cannot be read: "try again" for a caller with no label, never "one"; a labelled caller is served', async () => {
  const restore = oneKnownDistrict.standInActiveRecordIdsForTest(async () => { throw new Error('the database is down'); });
  try {
    await withSwitches({ claimRequired: true }, async () => {
      const answered = await asked(signedIn(undefined));
      assert.equal(answered.code, 'unavailable');
      assert.match(answered.message, /Try again\.$/);
      assert.equal(await asked(signedIn(ONE)), ONE);
    });
    // And the next request, the records readable again, is answered: nothing is kept from the failure.
    oneKnownDistrict.standInActiveRecordIdsForTest(async () => []);
    await withSwitches({ claimRequired: true }, async () => assert.equal(await asked(signedIn(undefined)), ONE));
  } finally { restore(); }
});

test('claimRequired off: the district records are not read, and no label is the current district with one district or two', async () => {
  let reads = 0;
  const restore = oneKnownDistrict.standInActiveRecordIdsForTest(async () => { reads += 1; return [ONE, SECOND_DISTRICT]; });
  try {
    await withSwitches({ claimRequired: false }, async () => {
      assert.equal(await asked(signedIn(undefined)), ONE);
      assert.deepEqual(await asked(signedIn('')), REFUSED, 'a caller\'s empty label is refused with the switch off, as it always was');
      assert.equal(reads, 0);
    });
  } finally { restore(); }
});

test('knownDistrictsFromRecords on (release R7): one district known still holds; a second known, by its active record, refuses', async () => {
  const { standInDistrictRecordProfilesForTest } = createRequire(import.meta.url)('../../functions/lib/districtRequest.js');
  const noProfiles = standInDistrictRecordProfilesForTest(async () => ({}));
  try {
    await withSwitches({ claimRequired: true, knownDistrictsFromRecords: true }, () => withActiveRecords([], async () => {
      assert.equal(await asked(signedIn(undefined)), ONE);
      assert.equal(await asked(signedIn('')), ONE);
    }));
    await withSwitches({ claimRequired: true, knownDistrictsFromRecords: true }, () => withActiveRecords([ONE], async () => {
      assert.equal(await asked(signedIn(undefined)), ONE, 'the one district known from its own record as well is still one');
    }));
    await withSwitches({ claimRequired: true, knownDistrictsFromRecords: true }, () => withSecondDistrict(async () => {
      assert.deepEqual(await asked(signedIn(undefined)), REFUSED);
      assert.equal(await asked(signedIn(ONE)), ONE);
    }));
    assert.equal(await oneKnownDistrict.onlyKnownDistrict({ districtTenancy: () => ({ knownDistrictsFromRecords: true }) }).catch((error) => error.code), 'unavailable',
      'the records unreadable (no stand-in, no database): "try again", never "one"');
  } finally { noProfiles(); }
});

test('the two decisions themselves: what was handed in decides, and code under no wrapper is refused as before', async () => {
  await withSwitches({ claimRequired: true }, async () => {
    setOnlyKnownDistrict(null);
    assert.throws(() => callerDistrictId(signedIn(undefined)), REFUSED);
    assert.throws(() => accountDistrictId({}), REFUSED);
    setOnlyKnownDistrict(ONE);
    assert.equal(callerDistrictId(signedIn(undefined)), ONE);
    assert.equal(callerDistrictId(null), ONE);
    assert.equal(accountDistrictId({}), ONE);
    assert.equal(accountDistrictId({ [DISTRICT_FIELD]: '' }), ONE);
    assert.throws(() => accountDistrictId({ [DISTRICT_FIELD]: 'no-such-district' }), REFUSED);
    setOnlyKnownDistrict(null, { unavailable: 'Could not check. Try again.' });
    assert.throws(() => callerDistrictId(signedIn(undefined)), { code: 'unavailable', message: 'Could not check. Try again.' });
    assert.equal(callerDistrictId(signedIn(ONE)), ONE);
    setOnlyKnownDistrict('');
    assert.throws(() => callerDistrictId(signedIn(undefined)), REFUSED, 'an empty answer is no district');
  });
});
