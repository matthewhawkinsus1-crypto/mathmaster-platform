// A DISTRICT WHOSE RECORD SAYS IT IS NOT ACTIVE IS REFUSED (gap 12 of the
// two-district rehearsal), behind DISTRICT_TENANCY.refuseInactiveDistrict.
//
//   - OFF (as shipped): nothing is read or refused, and the records reader is
//     not even loaded;
//   - ON: at sign-in (functions/lib/districtClaims.js, before any claim is set
//     or token minted) and at the request wrapper (before the handler), a
//     district whose record says it is being set up, suspended or ended is
//     refused, in plain words that name no status; an active district, one with
//     no record, and one whose record is not valid are not refused by this
//     switch;
//   - a read that fails keeps the last answer for that district; an instance
//     that never had one allows.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD, DISTRICT_TENANCY, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const RECORDS_MODULE = path.join(repoRoot, 'functions/lib/districtRecords.js');
const { INACTIVE_DISTRICT_REFUSAL, refuseInactiveSignIn, standInDistrictAnswerReaderForTest, withCallerDistrict } = require('../../functions/lib/districtRequest.js');
const { signInClaimsFor } = require('../../functions/lib/districtClaims.js');

const A = resolveDistrictProfile().id;
const B = 'district-b';
const REFUSED = { refused: `permission-denied: ${INACTIVE_DISTRICT_REFUSAL}` };
const teacher = (district) => ({ uid: 'teacher', token: { role: 'teacher', email: 'teacher@school.example', ...(district ? { [DISTRICT_FIELD]: district } : {}) } });

const settle = async (promise) => {
  try {
    return { answer: await promise };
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
/** A stand-in for districtAllowsSignIn: `codes` by district (a function may throw); every read recorded. */
const answers = (codes) => {
  const reads = [];
  return {
    reads,
    read: async (district) => {
      reads.push(district);
      const code = typeof codes === 'function' ? codes(district) : codes[district] ?? 'no-record';
      return { allowed: code === 'active', code, reason: '' };
    },
  };
};
const withAnswers = async (reader, run) => {
  const restore = standInDistrictAnswerReaderForTest(reader.read);
  try {
    return await run();
  } finally {
    restore();
  }
};
const call = (auth) => settle(withCallerDistrict('probe', async () => 'handled')({ auth, data: {} }));

test('as shipped the switch is off', () => {
  assert.equal(DISTRICT_TENANCY.refuseInactiveDistrict, false);
});

test('OFF: no read and no refusal, at the wrapper or at sign-in, and the records reader is not loaded', async () => {
  for (const auth of [teacher(B), teacher(A), teacher(null), null]) assert.deepEqual(await call(auth), { answer: 'handled' });
  assert.deepEqual(await signInClaimsFor({ role: 'teacher' }, { [DISTRICT_FIELD]: B }), { role: 'teacher' });
  assert.equal(Object.hasOwn(require.cache, RECORDS_MODULE), false, 'with the switch off the records reader is never required');
  const reader = answers({ [B]: 'suspended', [A]: 'suspended' });
  await withAnswers(reader, async () => {
    assert.deepEqual(await call(teacher(B)), { answer: 'handled' });
    assert.deepEqual(await signInClaimsFor({ role: 'teacher' }, { [DISTRICT_FIELD]: B }), { role: 'teacher' });
    // The sign-in's half, asked directly: it keeps to the switch itself.
    assert.equal(await refuseInactiveSignIn({ role: 'teacher' }, { [DISTRICT_FIELD]: B }), undefined);
  });
  assert.deepEqual(reader.reads, [], 'nothing is read with the switch off');
});

test('ON, at the wrapper: a district being set up, suspended or ended is refused before the handler; active, no record and not valid are not', async () => {
  const codes = { 'd-setup': 'setup', 'd-suspended': 'suspended', 'd-ended': 'ended', 'd-active': 'active', 'd-none': 'no-record', 'd-broken': 'malformed' };
  await withAnswers(answers(codes), () => withSwitches({ refuseInactiveDistrict: true }, async () => {
    let ran = 0;
    const counted = (auth) => settle(withCallerDistrict('probe', async () => { ran += 1; return 'handled'; })({ auth, data: {} }));
    for (const district of ['d-setup', 'd-suspended', 'd-ended']) assert.deepEqual(await counted(teacher(district)), REFUSED, district);
    assert.equal(ran, 0, 'the handler never ran');
    for (const district of ['d-active', 'd-none', 'd-broken']) assert.deepEqual(await counted(teacher(district)), { answer: 'handled' }, district);
    // No sign-in at all: nothing to ask.
    assert.deepEqual(await counted(null), { answer: 'handled' });
  }));
  assert.doesNotMatch(INACTIVE_DISTRICT_REFUSAL, /suspend|ended|set up|setup|contract|status/i, 'the refusal names no status');
});

test('ON, at the wrapper: a caller with no label is asked about the district the request is in (today, the current district)', async () => {
  const reader = answers({ [A]: 'suspended' });
  await withAnswers(reader, () => withSwitches({ refuseInactiveDistrict: true }, async () => {
    assert.deepEqual(await call(teacher(null)), REFUSED);
  }));
  assert.deepEqual(reader.reads, [A]);
});

test('ON, at sign-in: the district the account\'s record names, else its label, else the current district; claims being cleared are not a sign-in', async () => {
  const reader = answers({ [B]: 'suspended', 'district-c': 'active' });
  await withAnswers(reader, () => withSwitches({ refuseInactiveDistrict: true }, async () => {
    assert.deepEqual(await settle(signInClaimsFor({ role: 'teacher' }, { [DISTRICT_FIELD]: B })), REFUSED, 'the record names B');
    assert.deepEqual(await settle(signInClaimsFor({ role: 'student', [DISTRICT_FIELD]: B }, {})), REFUSED, 'the label names B');
    assert.deepEqual(await signInClaimsFor({ role: 'teacher' }, { [DISTRICT_FIELD]: 'district-c' }), { role: 'teacher' });
    assert.deepEqual(await signInClaimsFor({ role: 'teacher' }, {}), { role: 'teacher' });
    // The record is the server's own; a label it disagrees with does not decide.
    assert.deepEqual(await signInClaimsFor({ role: 'student', [DISTRICT_FIELD]: B }, { [DISTRICT_FIELD]: 'district-c' }), { role: 'student', [DISTRICT_FIELD]: B });
    const before = reader.reads.length;
    assert.deepEqual(await signInClaimsFor({}, { [DISTRICT_FIELD]: B }), {});
    assert.equal(reader.reads.length, before, 'clearing claims reads nothing');
  }));
  assert.deepEqual(reader.reads, [B, B, 'district-c', A, 'district-c']);
});

test('a read that fails keeps the last answer for that district; an instance that never had one allows', async () => {
  let fail = false;
  const reader = answers((district) => {
    if (fail) throw new Error('the database could not be reached');
    return district === B ? 'suspended' : 'active';
  });
  await withAnswers(reader, () => withSwitches({ refuseInactiveDistrict: true }, async () => {
    assert.deepEqual(await call(teacher(B)), REFUSED);
    assert.deepEqual(await call(teacher('district-c')), { answer: 'handled' });
    fail = true;
    assert.deepEqual(await call(teacher(B)), REFUSED, 'kept: still refused');
    assert.deepEqual(await call(teacher('district-c')), { answer: 'handled' }, 'kept: still allowed');
    assert.deepEqual(await call(teacher('district-d')), { answer: 'handled' }, 'never had an answer: allowed');
    assert.deepEqual(await settle(signInClaimsFor({ role: 'teacher' }, { [DISTRICT_FIELD]: B })), REFUSED);
  }));
});

test('the answers kept per instance have a ceiling: past it the oldest is dropped, and an outage then allows it', async () => {
  let fail = false;
  const reader = answers((district) => {
    if (fail) throw new Error('the database could not be reached');
    return district === 'first' ? 'suspended' : 'active';
  });
  await withAnswers(reader, () => withSwitches({ refuseInactiveDistrict: true }, async () => {
    assert.deepEqual(await call(teacher('first')), REFUSED);
    for (let index = 0; index < 999; index += 1) await call(teacher(`d-${index}`));
    fail = true;
    assert.deepEqual(await call(teacher('first')), REFUSED, 'at the ceiling: still kept');
    fail = false;
    await call(teacher('one-more'));
    fail = true;
    assert.deepEqual(await call(teacher('first')), { answer: 'handled' }, 'dropped as the oldest: never had an answer, so allowed');
  }));
});
