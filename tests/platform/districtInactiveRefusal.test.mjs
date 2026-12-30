// A DISTRICT WHOSE RECORD SAYS IT IS NOT ACTIVE IS REFUSED (gap 12 of the
// two-district rehearsal), behind DISTRICT_TENANCY.refuseInactiveDistrict.
//
//   - OFF (as shipped): nothing is read or refused, and the records reader is
//     not even loaded;
//   - since release R2 a sign-in is given its district (issueDistrictClaim) and
//     a request's district is read from the account (requestDistrictFromAccount)
//     as shipped. The cases written before it stand both in as off, so each
//     means what it says; the as-shipped answer is checked beside them;
//   - since release R5 claimRequired is on as shipped: a caller or a record
//     that names no district is refused by the claim before this switch is
//     asked anything, once a second district is known (while one is, it is
//     that district's). The R2 cases stand it in as off (BEFORE_R5: what shipped
//     from R2 until R5, R5's undo); what R5 ships is checked beside each;
//   - since release R7 knownDistrictsFromRecords is on as shipped: the request
//     wrapper reads the active records' profiles (a different read from this
//     switch's, of the same collection) before each request. The cases written
//     before it stand it in as off too (BEFORE_R7), so "the records reader is
//     not loaded" still means what it says; what R7 ships is checked beside
//     them: the profiles are read, and still no district is asked about or
//     refused;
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

import { DISTRICT_FIELD, DISTRICT_TENANCY, requestDistrict, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { withActiveRecords, withSecondDistrict } from './helpers/knownDistricts.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const RECORDS_MODULE = path.join(repoRoot, 'functions/lib/districtRecords.js');
const { INACTIVE_DISTRICT_REFUSAL, refuseInactiveSignIn, standInAccountRecordReaderForTest, standInDistrictAnswerReaderForTest, standInDistrictRecordProfilesForTest, withCallerDistrict } = require('../../functions/lib/districtRequest.js');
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
/** Release R7's one switch, stood in as off: what shipped from R5 until R7 (R7's undo). */
const BEFORE_R7 = { knownDistrictsFromRecords: false };
/** The two switches release R2 turned on, stood in as off, and R5's and R7's: before R2, as shipped. */
const BEFORE_R2 = { issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false, ...BEFORE_R7 };
/**
 * With requestDistrictFromAccount on, the wrapper reads a caller with no label's own record through firebase-admin,
 * which has no app in a unit test. Here it reads `records` instead (the production read works); every read recorded.
 */
/** Release R5's one switch, stood in as off, and R7's: what shipped from R2 until R5 (R5's undo). */
const BEFORE_R5 = { claimRequired: false, ...BEFORE_R7 };
const NOT_ASSIGNED = { refused: 'permission-denied: This account is not assigned to a district.' };
const withAccountRecords = async (records, run) => {
  const reads = [];
  const restore = standInAccountRecordReaderForTest(async (place) => { reads.push(place); return records[place] ?? null; });
  try {
    return { result: await run(), reads };
  } finally {
    restore();
  }
};

test('as shipped the switch is off', () => {
  assert.equal(DISTRICT_TENANCY.refuseInactiveDistrict, false);
});

test('OFF: no read and no refusal, at the wrapper or at sign-in, and the records reader is not loaded', () => withSwitches(BEFORE_R2, async () => {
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
}));

test('OFF, with R5 off (release R2: a sign-in is given its district, a request\'s district read from the account): still no district answer read and no inactive refusal', async () => {
  assert.equal(DISTRICT_TENANCY.issueDistrictClaim, true);
  assert.equal(DISTRICT_TENANCY.requestDistrictFromAccount, true);
  const reader = answers({ [B]: 'suspended', [A]: 'suspended' });
  const { reads: accountReads } = await withAccountRecords({}, () => withAnswers(reader, () => withSwitches(BEFORE_R5, async () => {
    for (const auth of [teacher(B), teacher(A), teacher(null), null]) assert.deepEqual(await call(auth), { answer: 'handled' });
    // What R2 changes at sign-in: the claims now carry the district of the account's record.
    assert.deepEqual(await signInClaimsFor({ role: 'teacher' }, { [DISTRICT_FIELD]: A }), { role: 'teacher', [DISTRICT_FIELD]: A });
    assert.deepEqual(await signInClaimsFor({ role: 'teacher' }, {}), { role: 'teacher', [DISTRICT_FIELD]: A }, 'a record with no district: the current district');
    // A record naming a district the platform does not have is refused, by the claims, not by this switch.
    assert.deepEqual(await settle(signInClaimsFor({ role: 'teacher' }, { [DISTRICT_FIELD]: B })), { refused: 'permission-denied: This account is not assigned to a district.' });
    assert.equal(await refuseInactiveSignIn({ role: 'teacher' }, { [DISTRICT_FIELD]: B }), undefined);
  })));
  assert.deepEqual(reader.reads, [], 'no district answer is read with the switch off');
  assert.deepEqual(accountReads, ['teacherDirectory/teacher@school.example'], 'only the wrapper\'s read of the caller with no label');
  assert.equal(Object.hasOwn(require.cache, RECORDS_MODULE), false, 'the records reader is still never required');
});

/** What release R5 ships and R7 keeps, each asserted under both: once a second district is known, a record that names no district is refused by the claim; nothing asked of this switch. */
const asR5Ships = () => withSecondDistrict(async () => {
  assert.equal(DISTRICT_TENANCY.claimRequired, true);
  const reader = answers({ [B]: 'suspended', [A]: 'suspended' });
  const { reads: accountReads } = await withAccountRecords({}, () => withAnswers(reader, async () => {
    // A labelled caller, and no sign-in at all, reach the handler as before. (B is a label the platform does not
    // have: the wrapper leaves the refusal to the handler's first read of its district, and this handler reads none.)
    for (const auth of [teacher(B), teacher(A), null]) assert.deepEqual(await call(auth), { answer: 'handled' });
    assert.deepEqual(await signInClaimsFor({ role: 'teacher' }, { [DISTRICT_FIELD]: A }), { role: 'teacher', [DISTRICT_FIELD]: A });
    // What R5 changes: a record with no district is no longer the current district's.
    assert.deepEqual(await settle(signInClaimsFor({ role: 'teacher' }, {})), NOT_ASSIGNED);
    assert.deepEqual(await settle(signInClaimsFor({ role: 'teacher' }, { [DISTRICT_FIELD]: B })), NOT_ASSIGNED);
    assert.equal(await refuseInactiveSignIn({ role: 'teacher' }, { [DISTRICT_FIELD]: B }), undefined);
  }));
  assert.deepEqual(reader.reads, [], 'no district answer is read with the switch off');
  assert.deepEqual(accountReads, []);
});

test('OFF, as R5 shipped (claimRequired on; R7 stood in as off, its undo): a record that names no district is refused by the claim once a second district is known; still no district answer read, no inactive refusal, and the records reader not loaded', async () => {
  await withSwitches(BEFORE_R7, asR5Ships);
  assert.equal(Object.hasOwn(require.cache, RECORDS_MODULE), false, 'the records reader is still never required');
});

/** While one district is known, under R5 and R7 alike: a record that names no district is that district's; nothing asked of this switch. */
const asOneDistrict = () => withActiveRecords([], async () => {
  const reader = answers({ [B]: 'suspended', [A]: 'suspended' });
  const { reads: accountReads } = await withAccountRecords({}, () => withAnswers(reader, async () => {
    // The wrapper hands in the one known district.
    assert.deepEqual(await call(teacher(A)), { answer: 'handled' });
    assert.deepEqual(await signInClaimsFor({ role: 'teacher' }, {}), { role: 'teacher', [DISTRICT_FIELD]: A });
    assert.deepEqual(await settle(signInClaimsFor({ role: 'teacher' }, { [DISTRICT_FIELD]: B })), NOT_ASSIGNED);
  }));
  assert.deepEqual(reader.reads, [], 'no district answer is read with the switch off');
  assert.deepEqual(accountReads, []);
});

test('OFF, as R5 shipped (R7 stood in as off), while one district is known: a record that names no district is that district\'s; still no district answer read, no inactive refusal, and the records reader not loaded', async () => {
  await withSwitches(BEFORE_R7, asOneDistrict);
  assert.equal(Object.hasOwn(require.cache, RECORDS_MODULE), false, 'the records reader is still never required');
});

test('OFF, as shipped (release R7, no switch stood in): the wrapper reads the active records\' profiles before each request, and this switch still asks about no district and refuses none', async () => {
  assert.equal(DISTRICT_TENANCY.knownDistrictsFromRecords, true);
  assert.equal(DISTRICT_TENANCY.refuseInactiveDistrict, false);
  let profileReads = 0;
  // The production read goes through firebase-admin, which has no app in a unit test: it reads this instead.
  // A record that says B is SUSPENDED is not among the active records' profiles, so nothing here knows B.
  const restore = standInDistrictRecordProfilesForTest(async () => { profileReads += 1; return {}; });
  try {
    await asR5Ships();
  } finally {
    restore();
  }
  assert.ok(profileReads >= 3, `R7's own read, once per wrapped request here (${profileReads})`);
});

test('OFF, as shipped (release R7, no switch stood in), while one district is known: a record that names no district is that district\'s; still no district answer read and no inactive refusal', async () => {
  let profileReads = 0;
  const restore = standInDistrictRecordProfilesForTest(async () => { profileReads += 1; return {}; });
  try {
    await asOneDistrict();
  } finally {
    restore();
  }
  assert.ok(profileReads >= 1, `R7's own read before the wrapped request (${profileReads})`);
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
  await withAnswers(reader, () => withSwitches({ ...BEFORE_R2, refuseInactiveDistrict: true }, async () => {
    assert.deepEqual(await call(teacher(null)), REFUSED);
  }));
  assert.deepEqual(reader.reads, [A]);
  // With R5 off (release R2) the request's district is read from the caller's own staff record: a record with no
  // district is the current district's, and is asked about and refused the same.
  const shipped = answers({ [A]: 'suspended' });
  const { reads: accountReads } = await withAccountRecords({ 'teacherDirectory/teacher@school.example': { email: 'teacher@school.example' } },
    () => withAnswers(shipped, () => withSwitches({ ...BEFORE_R5, refuseInactiveDistrict: true }, async () => {
      assert.deepEqual(await call(teacher(null)), REFUSED);
    })));
  assert.deepEqual(shipped.reads, [A]);
  assert.deepEqual(accountReads, ['teacherDirectory/teacher@school.example']);
  // As shipped since R5 (claimRequired on), with this switch stood in as on: a staff record that names its district
  // is asked about and refused the same.
  const stamped = answers({ [A]: 'suspended' });
  await withAccountRecords({ 'teacherDirectory/teacher@school.example': { email: 'teacher@school.example', [DISTRICT_FIELD]: A } },
    () => withAnswers(stamped, () => withSwitches({ refuseInactiveDistrict: true }, async () => {
      assert.deepEqual(await call(teacher(null)), REFUSED);
    })));
  assert.deepEqual(stamped.reads, [A]);
  // A staff record that names none, once a second district is known: the request is in no district, so there is
  // none to ask about. The wrapper lets the handler start, and the handler's first read of its district is the
  // claim's refusal.
  const bare = answers({ [A]: 'suspended' });
  await withAccountRecords({ 'teacherDirectory/teacher@school.example': { email: 'teacher@school.example' } },
    () => withAnswers(bare, () => withSwitches({ refuseInactiveDistrict: true }, () => withSecondDistrict(async () => {
      assert.deepEqual(await call(teacher(null)), { answer: 'handled' });
      assert.deepEqual(await settle(withCallerDistrict('probe', async () => requestDistrict())({ auth: teacher(null), data: {} })), NOT_ASSIGNED);
    }))));
  assert.deepEqual(bare.reads, []);
});

test('ON, at sign-in: the district the account\'s record names, else its label, else the current district; claims being cleared are not a sign-in', async () => {
  const reader = answers({ [B]: 'suspended', 'district-c': 'active' });
  // The answers handed back are the claims as given: the district claim stood in as off (before R2), so this case
  // is about the refusal alone. The as-shipped answer is the next test.
  await withAnswers(reader, () => withSwitches({ ...BEFORE_R2, refuseInactiveDistrict: true }, async () => {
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

test('ON, at sign-in, with R5 off (release R2: the claims carry the district): one district, active or not', async () => {
  const active = answers({ [A]: 'active' });
  await withAnswers(active, () => withSwitches({ ...BEFORE_R5, refuseInactiveDistrict: true }, async () => {
    assert.deepEqual(await signInClaimsFor({ role: 'teacher' }, {}), { role: 'teacher', [DISTRICT_FIELD]: A });
    assert.deepEqual(await signInClaimsFor({ role: 'teacher' }, { [DISTRICT_FIELD]: A }), { role: 'teacher', [DISTRICT_FIELD]: A });
    assert.deepEqual(await signInClaimsFor({}, { [DISTRICT_FIELD]: A }), {}, 'claims being cleared stay empty');
  }));
  assert.deepEqual(active.reads, [A, A]);
  const suspended = answers({ [A]: 'suspended' });
  await withAnswers(suspended, () => withSwitches({ ...BEFORE_R5, refuseInactiveDistrict: true }, async () => {
    assert.deepEqual(await settle(signInClaimsFor({ role: 'teacher' }, {})), REFUSED);
    assert.deepEqual(await settle(signInClaimsFor({ role: 'student', [DISTRICT_FIELD]: A }, {})), REFUSED);
  }));
  assert.deepEqual(suspended.reads, [A, A]);
});

test('ON, at sign-in, as shipped (release R5: claimRequired on): a record that names its district, active or not', async () => {
  const active = answers({ [A]: 'active' });
  await withAnswers(active, () => withSwitches({ refuseInactiveDistrict: true }, async () => {
    assert.deepEqual(await signInClaimsFor({ role: 'teacher' }, { [DISTRICT_FIELD]: A }), { role: 'teacher', [DISTRICT_FIELD]: A });
    assert.deepEqual(await signInClaimsFor({}, { [DISTRICT_FIELD]: A }), {}, 'claims being cleared stay empty');
  }));
  assert.deepEqual(active.reads, [A]);
  const suspended = answers({ [A]: 'suspended' });
  await withAnswers(suspended, () => withSwitches({ refuseInactiveDistrict: true }, async () => {
    assert.deepEqual(await settle(signInClaimsFor({ role: 'teacher' }, { [DISTRICT_FIELD]: A })), REFUSED);
    assert.deepEqual(await settle(signInClaimsFor({ role: 'student', [DISTRICT_FIELD]: A }, {})), REFUSED, 'the label names it');
    // A record and a label that name no district: this switch asks first, about the current district, and refuses;
    // were the district active, the claim's refusal is next (the case above this one, with the switch off).
    assert.deepEqual(await settle(signInClaimsFor({ role: 'teacher' }, {})), REFUSED);
  }));
  assert.deepEqual(suspended.reads, [A, A, A]);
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
