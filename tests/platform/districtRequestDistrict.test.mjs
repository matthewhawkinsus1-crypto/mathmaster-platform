// WHICH DISTRICT A REQUEST IS IN: requestDistrict() and the wrapper's one
// decision (docs/plans/2026-12-11-callers-district-design.md, piece 1;
// functions/shared/districtTenancy.mjs, functions/lib/districtRequest.js).
//
//   - switch requestDistrictFromAccount OFF (as shipped): requestDistrict(auth)
//     is callerDistrictId(auth), answer for answer and refusal for refusal, for
//     every kind of caller the wrapped-function proofs use, inside each of the
//     three wrappers and outside any; and the wrapper reads nothing;
//   - ON: a label wins and nothing is read; no label, the account's own record
//     (read once, kept for a minute); a trigger is in its record's district, a
//     job in the district it runs for; a sign-in whose district cannot be
//     worked out is refused when the district is asked for;
//   - outside any wrapped request it is callerDistrictId(auth), which refuses a
//     caller with no label once claimRequired is on.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import {
  DISTRICT_FIELD, DISTRICT_TENANCY, accountRecordPathFor, callerDistrictId, decideRequestDistrict, requestDistrict, standInDistrictTenancyForTest,
} from '../../functions/shared/districtTenancy.mjs';
import { CALLERS, CURRENT, TEACHER, UNKNOWN, studentAccount } from './helpers/wrappedFunctionsProof.mjs';

const require = createRequire(import.meta.url);
const { standInAccountRecordReaderForTest, withCallerDistrict, withEachDistrict, withRecordDistrict } = require('../../functions/lib/districtRequest.js');

/** An answer or a refusal, comparable. */
const outcome = (run) => {
  try {
    return { district: run() };
  } catch (error) {
    return { refused: `${error.code}: ${error.message}` };
  }
};
const snapshot = (data) => ({ exists: data !== null, data: () => data });
/** A reader of callers' own records that counts its reads. */
const recordsReader = (records = {}) => {
  const reads = [];
  return { reads, read: async (path) => { reads.push(path); return Object.hasOwn(records, path) ? records[path] : null; } };
};
const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try {
    return await run();
  } finally {
    restore();
  }
};
const withReader = async (reader, run) => {
  const restore = standInAccountRecordReaderForTest(reader.read);
  try {
    return await run();
  } finally {
    restore();
  }
};
/** What requestDistrict and callerDistrictId answer inside a callable wrapped for `auth`. */
const insideCallable = (auth) => withCallerDistrict('probe', (request) => ({
  asked: outcome(() => requestDistrict(request.auth)), today: outcome(() => callerDistrictId(request.auth)),
}))({ auth, data: {} });

test('as shipped both new switches are off', () => {
  assert.equal(DISTRICT_TENANCY.requestDistrictFromAccount, false);
  assert.equal(DISTRICT_TENANCY.knownDistrictsFromRecords, false);
});

test('OFF: for each of the nine callers, inside a wrapped callable and outside any request, requestDistrict is callerDistrictId; nothing is read', async () => {
  const reader = recordsReader({ [`teacherDirectory/${TEACHER}`]: { [DISTRICT_FIELD]: UNKNOWN } });
  await withReader(reader, async () => {
    for (const [kind, account] of Object.entries(CALLERS)) {
      const auth = account ? { uid: account.uid, token: account.token } : null;
      // eslint-disable-next-line no-await-in-loop
      const inside = await insideCallable(auth);
      assert.deepEqual(inside.asked, inside.today, `${kind}, inside`);
      assert.deepEqual(outcome(() => requestDistrict(auth)), outcome(() => callerDistrictId(auth)), `${kind}, outside`);
      assert.deepEqual(outcome(() => decideRequestDistrict(auth, { accountRecord: { [DISTRICT_FIELD]: UNKNOWN } })), outcome(() => callerDistrictId(auth)), `${kind}, the decision ignores a record while off`);
    }
    // A PIN student's sign-in, as the app issues it.
    const pin = studentAccount('1001');
    assert.deepEqual((await insideCallable(pin)).asked, outcome(() => callerDistrictId(pin)));
  });
  assert.deepEqual(reader.reads, [], 'the wrapper read nothing');
});

test('OFF: a trigger whose record names another district, and a job run for another district, are asked as today (the current district)', async () => {
  const trigger = await withRecordDistrict('probe', () => outcome(() => requestDistrict()))({ data: { before: snapshot(null), after: snapshot({ [DISTRICT_FIELD]: 'district-elsewhere' }) } });
  assert.deepEqual(trigger, { district: CURRENT });
  const seen = [];
  await withEachDistrict('probe', () => ['district-elsewhere'], () => { seen.push(outcome(() => requestDistrict())); })({});
  assert.deepEqual(seen, [{ district: CURRENT }]);
});

test('ON: a label wins and nothing is read; no label, the account\'s own record decides, read once and kept', async () => {
  const records = {
    [`teacherDirectory/${TEACHER}`]: { [DISTRICT_FIELD]: CURRENT },
    'teacherDirectory/no-district@desotoisd.org': { active: true },
    'teacherDirectory/elsewhere@desotoisd.org': { [DISTRICT_FIELD]: UNKNOWN },
    'grades/1001': { [DISTRICT_FIELD]: CURRENT },
  };
  const reader = recordsReader(records);
  await withSwitches({ requestDistrictFromAccount: true }, () => withReader(reader, async () => {
    assert.deepEqual((await insideCallable(CALLERS['teacher, this district'])).asked, { district: CURRENT });
    assert.deepEqual(reader.reads, [], 'a label: no read');
    assert.deepEqual((await insideCallable(CALLERS.teacher)).asked, { district: CURRENT });
    assert.deepEqual((await insideCallable(CALLERS.teacher)).asked, { district: CURRENT });
    assert.deepEqual(reader.reads, [`teacherDirectory/${TEACHER}`], 'read once, then kept');
    const plain = (email) => ({ uid: email, token: { role: 'teacher', email } });
    assert.deepEqual((await insideCallable(plain('no-district@desotoisd.org'))).asked, { district: CURRENT }, 'a record with no district: the current district');
    assert.deepEqual((await insideCallable(plain('elsewhere@desotoisd.org'))).asked, { refused: 'permission-denied: This account is not assigned to a district.' }, 'a record naming a district the platform does not have: refused when asked');
    assert.deepEqual((await insideCallable(studentAccount('1001'))).asked, { district: CURRENT });
    assert.ok(reader.reads.includes('grades/1001'), 'a student: their roster record');
    assert.deepEqual((await insideCallable(CALLERS['teacher, unknown district'])).asked, { refused: 'permission-denied: This account is not assigned to a district.' });
    assert.deepEqual((await insideCallable(null)).asked, { district: CURRENT }, 'before sign-in: as today');
  }));
});

test('ON: a trigger is in its record\'s district, a job in the district it runs for', async () => {
  await withSwitches({ requestDistrictFromAccount: true }, async () => {
    const trigger = await withRecordDistrict('probe', () => outcome(() => requestDistrict()))({ data: { before: snapshot(null), after: snapshot({ [DISTRICT_FIELD]: 'district-elsewhere' }) } });
    assert.deepEqual(trigger, { district: 'district-elsewhere' });
    const seen = [];
    await withEachDistrict('probe', () => ['district-elsewhere', CURRENT], () => { seen.push(outcome(() => requestDistrict())); })({});
    assert.deepEqual(seen, [{ district: 'district-elsewhere' }, { district: CURRENT }]);
  });
});

test('outside any wrapped request (a function not yet wrapped, a script): callerDistrictId; with claimRequired on, a caller with no label, and no caller, are REFUSED', async () => {
  await withSwitches({ requestDistrictFromAccount: true }, () => {
    assert.deepEqual(outcome(() => requestDistrict(CALLERS.teacher)), { district: CURRENT });
    assert.deepEqual(outcome(() => requestDistrict()), { district: CURRENT });
  });
  await withSwitches({ requestDistrictFromAccount: true, claimRequired: true }, () => {
    const refused = { refused: 'permission-denied: This account is not assigned to a district.' };
    assert.deepEqual(outcome(() => requestDistrict(CALLERS.teacher)), refused);
    assert.deepEqual(outcome(() => requestDistrict()), refused);
    assert.deepEqual(outcome(() => requestDistrict(CALLERS['teacher, this district'])), { district: CURRENT });
  });
});

test('where a caller\'s own record is: a teacher by email, a student by the id in the sign-in; nothing for anyone else', () => {
  assert.equal(accountRecordPathFor({ token: { role: 'teacher', email: ' Teacher@DeSotoISD.org ' } }), 'teacherDirectory/teacher@desotoisd.org');
  assert.equal(accountRecordPathFor({ token: { role: 'student', studentId: '1001' } }), 'grades/1001');
  assert.equal(accountRecordPathFor({ token: { role: 'student', studentId: 'a/b' } }), null);
  assert.equal(accountRecordPathFor({ token: { role: 'parent', email: 'x@y.z' } }), null);
  assert.equal(accountRecordPathFor(null), null);
});
