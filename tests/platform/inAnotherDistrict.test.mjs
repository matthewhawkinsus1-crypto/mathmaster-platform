// THE READER'S DISTRICT CHECK (functions/lib/districtRead.js inAnotherDistrictFor; the Live Challenge
// series, LC3): whether a stored record belongs to a district other than the request's.
//
//   - requestDistrictFromAccount OFF (as shipped before release R2; stood in as off): never, for any record, and the request's district is
//     never asked (a sign-in naming no known district is not refused here: the callable is as it was);
//     `active` is false, so a caller reads nothing only to check it;
//   - ON, inside a request: a record naming another district, yes; naming the request's own, or naming none
//     (every record before the backfill), no; a snapshot, a missing snapshot and plain data are read alike;
//   - ON, a sign-in whose district cannot be worked out is refused as a callable refuses (HttpsError);
//   - AS SHIPPED (release R2: the switch on), one district: a record of the request's own district, or of
//     none, is not another's.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_FIELD, standInDistrictProfilesForTest, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import { noDistrictRecords, withSecondDistrict } from './helpers/knownDistricts.mjs';

const require = createRequire(import.meta.url);
const { standInAccountRecordReaderForTest, withCallerDistrict } = require('../../functions/lib/districtRequest.js');
const { inAnotherDistrictFor } = require('../../functions/lib/districtRead.js');

const A = CURRENT_DISTRICT_ID;
const B = 'district-elsewhere';
standInDistrictProfilesForTest({ [B]: { name: 'District Elsewhere', shortName: 'Elsewhere', state: 'TX' } });
// No district record is active: there is no database here (helpers/knownDistricts.mjs).
noDistrictRecords();

const signedIn = (district) => ({ uid: 'u-teacher', token: { role: 'teacher', email: 'teacher@example.org', ...(district === undefined ? {} : { [DISTRICT_FIELD]: district }) } });
const snapshot = (data) => ({ exists: data !== null, data: () => data });
const RECORDS = {
  'of A': { name: 'x', [DISTRICT_FIELD]: A },
  'of B': { name: 'x', [DISTRICT_FIELD]: B },
  'of none': { name: 'x' },
  'null district': { name: 'x', [DISTRICT_FIELD]: null },
  'empty district': { name: 'x', [DISTRICT_FIELD]: '' },
};
/** For each record, as data, as a snapshot, and a missing snapshot: the check's answers, run inside a wrapped request. */
const answersFor = async (auth) => withCallerDistrict('inAnotherDistrictProbe', async (request) => {
  const check = await inAnotherDistrictFor(request.auth);
  const answers = { active: check.active };
  for (const [name, data] of Object.entries(RECORDS)) answers[name] = [check(data), check(snapshot(data))];
  answers.missing = [check(null), check(snapshot(null))];
  return answers;
})({ auth, data: {} });
const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try {
    return await run();
  } finally {
    restore();
  }
};

// requestDistrictFromAccount off, stood in: on as shipped since release R2.
const OFF = { requestDistrictFromAccount: false };

test('switch off (stood in; off as shipped before release R2): never another district, whatever the record and the sign-in', async () => {
  const never = { active: false, 'of A': [false, false], 'of B': [false, false], 'of none': [false, false], 'null district': [false, false], 'empty district': [false, false], missing: [false, false] };
  for (const district of [undefined, A, B]) {
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(await withSwitches(OFF, () => answersFor(signedIn(district))), never, `signed in for ${district ?? 'no district'}`);
  }
  // A sign-in naming a district the platform does not have is not refused by the check (it asks nothing).
  assert.deepEqual(await withSwitches(OFF, () => answersFor(signedIn('no-such-district'))), never);
});

test('as shipped (releases R2 and R5), one district: a record of the request\'s own district, or of none, is not another\'s', async () => {
  // A teacher with no label: the wrapper reads their staff record (here, from this reader; it names no district yet).
  // (claimRequired, on as shipped since release R5, is stood in as off for that teacher: R5's undo. As shipped
  // since R5 is the second half of this test.)
  const reads = [];
  const expected = { active: true, 'of A': [false, false], 'of B': [true, true], 'of none': [false, false], 'null district': [false, false], 'empty district': [false, false], missing: [false, false] };
  const restore = standInAccountRecordReaderForTest(async (place) => { reads.push(place); return { email: 'teacher@example.org' }; });
  try {
    assert.deepEqual(await answersFor(signedIn(A)), expected, 'labelled A');
    assert.deepEqual(await withSwitches({ claimRequired: false }, () => answersFor(signedIn(undefined))), expected, 'no label: the current district, from the staff record');
    assert.deepEqual(reads, ['teacherDirectory/teacher@example.org']);
    // As shipped since R5, while one district is known, a staff record that names none is that district's.
    assert.deepEqual(await answersFor(signedIn(undefined)), expected, 'one district known: the current district');
    // Once a second is known it decides nothing, and the check is refused.
    await assert.rejects(withSecondDistrict(() => answersFor(signedIn(undefined))), (error) => error.code === 'permission-denied' && error.message === 'This account is not assigned to a district.');
  } finally {
    restore();
  }
  // As shipped since R5, a staff record that names its district: the same answers as a label.
  const restoreStamped = standInAccountRecordReaderForTest(async () => ({ email: 'teacher@example.org', [DISTRICT_FIELD]: A }));
  try {
    assert.deepEqual(await answersFor(signedIn(undefined)), expected, 'no label: the district of the staff record');
  } finally {
    restoreStamped();
  }
  // What changes from off: `active` is true, and a record naming a district other than A is another's.
});

test('switch on: a record of another district, yes; of the request\'s own, or of none, no', async () => {
  const on = { requestDistrictFromAccount: true };
  assert.deepEqual(await withSwitches(on, () => answersFor(signedIn(B))), {
    active: true, 'of A': [true, true], 'of B': [false, false], 'of none': [false, false], 'null district': [false, false], 'empty district': [false, false], missing: [false, false],
  });
  assert.deepEqual(await withSwitches(on, () => answersFor(signedIn(A))), {
    active: true, 'of A': [false, false], 'of B': [true, true], 'of none': [false, false], 'null district': [false, false], 'empty district': [false, false], missing: [false, false],
  });
});

test('switch on: a sign-in whose district cannot be worked out is refused, as a callable refuses', async () => {
  // Inside a wrapped request the wrapper refuses it first; asked outside one (a helper handed the sign-in),
  // the check itself refuses it.
  for (const ask of [() => answersFor(signedIn('no-such-district')), () => inAnotherDistrictFor(signedIn('no-such-district'))]) {
    // eslint-disable-next-line no-await-in-loop
    const refused = await withSwitches({ requestDistrictFromAccount: true }, () => ask().then(() => null, (error) => error));
    assert.equal(refused?.code, 'permission-denied');
    assert.equal(refused?.constructor?.name, 'HttpsError');
  }
});
