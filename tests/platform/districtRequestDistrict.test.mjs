// WHICH DISTRICT A REQUEST IS IN: requestDistrict() and the wrapper's one
// decision (docs/plans/2026-12-11-callers-district-design.md, piece 1;
// functions/shared/districtTenancy.mjs, functions/lib/districtRequest.js).
//
//   - switch requestDistrictFromAccount OFF (as shipped before release R2; stood in
//     as off here, so each such case means what it says): requestDistrict(auth)
//     is callerDistrictId(auth), answer for answer and refusal for refusal, for
//     every kind of caller the wrapped-function proofs use, inside each of the
//     three wrappers and outside any; and the wrapper reads nothing;
//   - ON: a label wins and nothing is read; no label, the account's own record
//     (read once, kept for a minute); a trigger is in its record's district, a
//     job in the district it runs for; a sign-in whose district cannot be
//     worked out is refused when the district is asked for;
//   - outside any wrapped request it is callerDistrictId(auth), which refuses a
//     caller with no label once claimRequired is on;
//   - AS SHIPPED (release R2: the switch on), one district whose records name
//     no district yet: every caller is answered as before.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import {
  DISTRICT_FIELD, DISTRICT_TENANCY, DistrictTenancyError, accountRecordPathFor, callerDistrictId, decideRequestDistrict, districtStamper, requestDistrict, stampDistrict, standInDistrictTenancyForTest,
} from '../../functions/shared/districtTenancy.mjs';
import { CALLERS, CURRENT, TEACHER, UNKNOWN, studentAccount } from './helpers/wrappedFunctionsProof.mjs';

const require = createRequire(import.meta.url);
const {
  ACCOUNT_RECORD_CACHE_LIMIT, STUDENT_CLASS_HAS_NO_DISTRICT, STUDENT_IN_NO_CLASS, STUDENT_ROSTER_DISAGREES, accountRecordsKeptForTest, standInAccountRecordReaderForTest, standInActiveRecordIdsForTest, standInRecordAnchorReaderForTest, withCallerDistrict, withEachDistrict, withRecordDistrict,
} = require('../../functions/lib/districtRequest.js');
const { districtStampFor } = require('../../functions/lib/districtStamp.js');

/** An answer or a refusal, comparable. */
const outcome = (run) => {
  try {
    return { district: run() };
  } catch (error) {
    return { refused: `${error.code}: ${error.message}` };
  }
};
const snapshot = (data) => ({ exists: data !== null, data: () => data });
// A job's pass, or a trigger of a record naming it with the switch on, runs only for a district the server
// knows: the made-up one is stood in.
const asKnownElsewhere = async (run) => {
  const restore = standInDistrictProfilesForTest({ 'district-elsewhere': { name: 'District Elsewhere', shortName: 'Elsewhere', state: 'TX' } });
  try {
    return await run();
  } finally {
    restore();
  }
};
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
/** requestDistrictFromAccount off, stood in: on as shipped since release R2. */
const OFF = { requestDistrictFromAccount: false };
/** Callers' own records as they are before the backfill: none names a district (here, none is found). */
const NO_RECORDS = () => recordsReader();
/** What requestDistrict and callerDistrictId answer inside a callable wrapped for `auth`. */
const insideCallable = (auth) => withCallerDistrict('probe', (request) => ({
  asked: outcome(() => requestDistrict(request.auth)), today: outcome(() => callerDistrictId(request.auth)),
}))({ auth, data: {} });

test('as shipped (release R2) the request\'s district is from the account; knownDistrictsFromRecords is still off', () => {
  assert.equal(DISTRICT_TENANCY.requestDistrictFromAccount, true);
  assert.equal(DISTRICT_TENANCY.knownDistrictsFromRecords, false);
});

test('OFF: for each of the nine callers, inside a wrapped callable and outside any request, requestDistrict is callerDistrictId; nothing is read', async () => {
  const reader = recordsReader({ [`teacherDirectory/${TEACHER}`]: { [DISTRICT_FIELD]: UNKNOWN } });
  await withSwitches(OFF, () => withReader(reader, async () => {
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
  }));
  assert.deepEqual(reader.reads, [], 'the wrapper read nothing');
});

test('AS SHIPPED (release R2), one district whose records name none yet: for each of the nine callers, requestDistrict is still callerDistrictId; the wrapper reads the records of those with no label', async () => {
  const reader = NO_RECORDS();
  await withReader(reader, async () => {
    for (const [kind, account] of Object.entries(CALLERS)) {
      const auth = account ? { uid: account.uid, token: account.token } : null;
      // eslint-disable-next-line no-await-in-loop
      const inside = await insideCallable(auth);
      assert.deepEqual(inside.asked, inside.today, `${kind}, inside: unchanged`);
      assert.deepEqual(outcome(() => requestDistrict(auth)), outcome(() => callerDistrictId(auth)), `${kind}, outside: unchanged`);
    }
    const pin = studentAccount('1001');
    assert.deepEqual((await insideCallable(pin)).asked, { district: CURRENT });
  });
  // What R2 changes: the wrapper reads a teacher with no label's staff record (each once, then kept), and a PIN
  // student's roster row. A student account with no student id has no record to read.
  assert.deepEqual(reader.reads, [`teacherDirectory/${TEACHER}`, `teacherDirectory/${CALLERS['another teacher'].token.email}`, `teacherDirectory/${CALLERS['root administrator'].token.email}`, 'grades/1001']);
});

test('OFF: a trigger whose record names another district, and a job run for another district, are asked as today (the current district)', () => withSwitches(OFF, async () => {
  const trigger = await withRecordDistrict('probe', () => outcome(() => requestDistrict()))({ data: { before: snapshot(null), after: snapshot({ [DISTRICT_FIELD]: 'district-elsewhere' }) } });
  assert.deepEqual(trigger, { district: CURRENT });
  const seen = [];
  await asKnownElsewhere(() => withEachDistrict('probe', () => ['district-elsewhere'], () => { seen.push(outcome(() => requestDistrict())); })({}));
  assert.deepEqual(seen, [{ district: CURRENT }]);
}));

test('AS SHIPPED (release R2): one district\'s trigger and job are asked as before (the current district); a record naming a district the server does not know does not run', async () => {
  const trigger = await withRecordDistrict('probe', () => outcome(() => requestDistrict()))({ data: { before: snapshot(null), after: snapshot({ [DISTRICT_FIELD]: CURRENT }) } });
  assert.deepEqual(trigger, { district: CURRENT });
  const unstamped = await withRecordDistrict('probe', () => outcome(() => requestDistrict()))({ data: { before: snapshot(null), after: snapshot({}) } });
  assert.deepEqual(unstamped, { district: CURRENT });
  const seen = [];
  await withEachDistrict('probe', () => [CURRENT], () => { seen.push(outcome(() => requestDistrict())); })({});
  assert.deepEqual(seen, [{ district: CURRENT }]);
  // What changes: off, the trigger above ran as the current district; now it does not run (it is logged).
  const elsewhere = await withRecordDistrict('probe', () => outcome(() => requestDistrict()))({ data: { before: snapshot(null), after: snapshot({ [DISTRICT_FIELD]: 'district-elsewhere' }) } });
  assert.equal(elsewhere, undefined);
});

test('ON: a label wins and nothing is read; no label, the account\'s own record decides, read once and kept', async () => {
  const records = {
    [`teacherDirectory/${TEACHER}`]: { [DISTRICT_FIELD]: CURRENT },
    'teacherDirectory/no-district@example.com': { active: true },
    'teacherDirectory/elsewhere@example.com': { [DISTRICT_FIELD]: UNKNOWN },
    // A student's roster row decides as its class says (studentRecordFromClass, the lead's ruling on R2): the class
    // is stamped, as the backfill leaves every class. Each row names its class's teacher, as the server writes it
    // (a class taught by another than the row names gives no district: studentDistrictFromClass.test.mjs).
    'grades/1001': { classId: 'class-1001', assignedTeacherEmail: TEACHER, [DISTRICT_FIELD]: CURRENT },
    'grades/1002': { [DISTRICT_FIELD]: CURRENT },
    'grades/1005': { [DISTRICT_FIELD]: CURRENT },
    'grades/1003': { classId: 'class-1001', assignedTeacherEmail: TEACHER, [DISTRICT_FIELD]: 'district-elsewhere' },
    'grades/1004': { classId: 'class-unstamped', assignedTeacherEmail: TEACHER, [DISTRICT_FIELD]: CURRENT },
  };
  // The classes, read through the district's anchor reader (a server-only record), not the caller's own record.
  const classes = recordsReader({ 'classes/class-1001': { teacherOfRecord: TEACHER, [DISTRICT_FIELD]: CURRENT }, 'classes/class-unstamped': { name: 'Period 4', teacherOfRecord: TEACHER } });
  const reader = recordsReader(records);
  const restoreClasses = standInRecordAnchorReaderForTest(classes.read);
  await withSwitches({ requestDistrictFromAccount: true }, () => withReader(reader, async () => {
    assert.deepEqual((await insideCallable(CALLERS['teacher, this district'])).asked, { district: CURRENT });
    assert.deepEqual(reader.reads, [], 'a label: no read');
    assert.deepEqual((await insideCallable(CALLERS.teacher)).asked, { district: CURRENT });
    assert.deepEqual((await insideCallable(CALLERS.teacher)).asked, { district: CURRENT });
    assert.deepEqual(reader.reads, [`teacherDirectory/${TEACHER}`], 'read once, then kept');
    const plain = (email) => ({ uid: email, token: { role: 'teacher', email } });
    assert.deepEqual((await insideCallable(plain('no-district@example.com'))).asked, { district: CURRENT }, 'a record with no district: the current district');
    assert.deepEqual((await insideCallable(plain('elsewhere@example.com'))).asked, { refused: 'permission-denied: This account is not assigned to a district.' }, 'a record naming a district the platform does not have: refused when asked');
    assert.deepEqual((await insideCallable(studentAccount('1001'))).asked, { district: CURRENT });
    assert.ok(reader.reads.includes('grades/1001'), 'a student: their roster record');
    assert.deepEqual(classes.reads, ['classes/class-1001'], 'and its class');
    // A student in no class: in the one known district (the integrator's ruling of 2026-12-27).
    const restoreOne = standInActiveRecordIdsForTest(async () => [CURRENT]);
    try { assert.deepEqual((await insideCallable(studentAccount('1002'))).asked, { district: CURRENT }); } finally { restoreOne(); }
    // Once a second district is active, a student in no class; and always a row naming another district than its
    // class, or a class naming none: in no district.
    // Refused by the wrapper itself, in studentRecordFromClass's words, before the handler runs (audit four).
    const restoreTwo = standInActiveRecordIdsForTest(async () => [CURRENT, 'district-elsewhere']);
    for (const [studentId, words] of [['1005', STUDENT_IN_NO_CLASS], ['1003', STUDENT_ROSTER_DISAGREES], ['1004', STUDENT_CLASS_HAS_NO_DISTRICT]]) {
      // eslint-disable-next-line no-await-in-loop
      const refused = await insideCallable(studentAccount(studentId)).then(() => null, (error) => `${error.code}: ${error.message}`);
      assert.equal(refused, `permission-denied: ${words}`, studentId);
    }
    restoreTwo();
    assert.deepEqual((await insideCallable(CALLERS['teacher, unknown district'])).asked, { refused: 'permission-denied: This account is not assigned to a district.' });
    assert.deepEqual((await insideCallable(null)).asked, { district: CURRENT }, 'before sign-in: as today');
  })).finally(restoreClasses);
});

test('ON: a trigger is in its record\'s district, a job in the district it runs for', async () => {
  await withSwitches({ requestDistrictFromAccount: true }, async () => {
    const trigger = await asKnownElsewhere(() => withRecordDistrict('probe', () => outcome(() => requestDistrict()))({ data: { before: snapshot(null), after: snapshot({ [DISTRICT_FIELD]: 'district-elsewhere' }) } }));
    assert.deepEqual(trigger, { district: 'district-elsewhere' });
    const seen = [];
    await asKnownElsewhere(() => withEachDistrict('probe', () => ['district-elsewhere', CURRENT], () => { seen.push(outcome(() => requestDistrict())); })({}));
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
  assert.equal(accountRecordPathFor({ token: { role: 'teacher', email: ' Teacher@example.com ' } }), 'teacherDirectory/teacher@example.com');
  assert.equal(accountRecordPathFor({ token: { role: 'student', studentId: '1001' } }), 'grades/1001');
  assert.equal(accountRecordPathFor({ token: { role: 'student', studentId: 'a/b' } }), null);
  assert.equal(accountRecordPathFor({ token: { role: 'parent', email: 'x@y.z' } }), null);
  assert.equal(accountRecordPathFor(null), null);
});

// PIECE 2: every writer's stamp asks requestDistrict(), the writers handed no caller included
// (districtStamper() in the shared stores, districtStampFor() in helpers, triggers and jobs).

const PLACES = ['grades/s1', 'rewardGrants', 'classes/c1/announcements/a1', 'settings/x', 'districts/d'];
/** For each place, the stamp's result or its refusal, whether the refusal comes when the stamp is made or when it is used. */
const stampsOf = (makeStamper) => {
  let stamper;
  try {
    stamper = makeStamper();
  } catch (error) {
    return PLACES.map(() => ({ refused: `${error.code}: ${error.message}` }));
  }
  return PLACES.map((place) => outcome(() => stamper(place, { a: 1 })));
};

test('OFF (piece 2): for every caller, place and stamping state, inside a wrapped request and outside, the stamp is exactly the old one', async () => {
  for (const stampNewWrites of [false, true]) {
    // eslint-disable-next-line no-await-in-loop
    await withSwitches({ ...OFF, stampNewWrites }, async () => {
      for (const [kind, account] of [...Object.entries(CALLERS), ['nobody (a helper, a trigger, a job)', null]]) {
        const auth = account ? { uid: account.uid, token: account.token } : null;
        const old = (place) => outcome(() => stampDistrict(place, { a: 1 }, callerDistrictId(auth)));
        // eslint-disable-next-line no-await-in-loop
        const inside = await withCallerDistrict('probe', () => stampsOf(() => districtStamper(auth)))({ auth, data: {} });
        const expected = PLACES.map(old);
        const outside = stampsOf(() => districtStamper(auth));
        assert.deepEqual(inside, expected, `${kind}, stamping ${stampNewWrites}, inside`);
        assert.deepEqual(outside, expected, `${kind}, stamping ${stampNewWrites}, outside`);
      }
    });
  }
});

test('AS SHIPPED (piece 2, release R2: stamping and the request\'s district on), one district whose records name none yet: the stamp is still exactly the old one', async () => {
  await withReader(NO_RECORDS(), async () => {
    for (const [kind, account] of [...Object.entries(CALLERS), ['nobody (a helper, a trigger, a job)', null]]) {
      const auth = account ? { uid: account.uid, token: account.token } : null;
      const old = (place) => outcome(() => stampDistrict(place, { a: 1 }, callerDistrictId(auth)));
      // eslint-disable-next-line no-await-in-loop
      const inside = await withCallerDistrict('probe', () => stampsOf(() => districtStamper(auth)))({ auth, data: {} });
      assert.deepEqual(inside, PLACES.map(old), `${kind}, inside: unchanged`);
      assert.deepEqual(stampsOf(() => districtStamper(auth)), PLACES.map(old), `${kind}, outside: unchanged`);
    }
  });
});

test('ON (piece 2): a writer handed no caller stamps the request\'s district: a trigger\'s record, a job\'s run, a callable\'s own record', async () => {
  const reader = recordsReader({ [`teacherDirectory/${TEACHER}`]: { [DISTRICT_FIELD]: CURRENT } });
  await withSwitches({ stampNewWrites: true, requestDistrictFromAccount: true }, () => withReader(reader, async () => {
    const fromTrigger = await asKnownElsewhere(() => withRecordDistrict('probe', async () => [districtStamper()('grades/s1', {}), (await districtStampFor())('grades/s1', {})])(
      { data: { before: snapshot(null), after: snapshot({ [DISTRICT_FIELD]: 'district-elsewhere' }) } },
    ));
    assert.deepEqual(fromTrigger, [{ [DISTRICT_FIELD]: 'district-elsewhere' }, { [DISTRICT_FIELD]: 'district-elsewhere' }]);
    const fromJob = [];
    await asKnownElsewhere(() => withEachDistrict('probe', () => ['district-elsewhere'], () => { fromJob.push(districtStamper()('grades/s1', {})); })({}));
    assert.deepEqual(fromJob, [{ [DISTRICT_FIELD]: 'district-elsewhere' }]);
    const refusedInside = await withCallerDistrict('probe', () => stampsOf(() => districtStamper())[0])({ auth: CALLERS['teacher, unknown district'], data: {} });
    assert.deepEqual(refusedInside, { refused: 'permission-denied: This account is not assigned to a district.' }, 'a writer handed no caller is refused with its request, not stamped the current district');
  }));
  await withSwitches({ ...OFF, stampNewWrites: true }, async () => {
    const today = await withRecordDistrict('probe', () => districtStamper()('grades/s1', {}))({ data: { before: snapshot(null), after: snapshot({ [DISTRICT_FIELD]: 'district-elsewhere' }) } });
    assert.deepEqual(today, { [DISTRICT_FIELD]: CURRENT }, 'control, switch off: the current district, as today');
  });
});

test('a district refusal from a writer that stamps for itself reaches the browser as that refusal, not as INTERNAL; any other error is the handler\'s own object', async () => {
  // The teacher signs in with no label: as shipped the wrapper reads their staff record first. It is read from a
  // stand-in (none found), not from a real database: a read that failed would be "unavailable" (audit four).
  await withReader(NO_RECORDS(), async () => {
    const refusal = new DistrictTenancyError('permission-denied', 'This account is not assigned to a district.');
    const caught = await withCallerDistrict('probe', () => { throw refusal; })({ auth: CALLERS.teacher, data: {} }).catch((error) => error);
    assert.equal(caught.constructor.name, 'HttpsError');
    assert.deepEqual([caught.code, caught.message], ['permission-denied', 'This account is not assigned to a district.']);
    const own = new Error('the handler\'s own');
    assert.equal(await withCallerDistrict('probe', async () => { throw own; })({ auth: CALLERS.teacher, data: {} }).catch((error) => error), own);
    // A look-alike that is not the tenancy module's error is not touched.
    const lookAlike = Object.assign(new Error('x'), { name: 'DistrictTenancyError', code: 'permission-denied' });
    assert.equal(await withCallerDistrict('probe', () => { throw lookAlike; })({ auth: CALLERS.teacher, data: {} }).catch((error) => error), lookAlike);
  });
});

test('the callers\' records kept per instance have a ceiling: past it the oldest is dropped, and is read again when asked', async () => {
  const reader = recordsReader();
  await withSwitches({ requestDistrictFromAccount: true }, () => withReader(reader, async () => {
    const teacherNumbered = (n) => ({ uid: `t${n}`, token: { role: 'teacher', email: `t${n}@example.test` } });
    for (let n = 0; n < ACCOUNT_RECORD_CACHE_LIMIT + 3; n += 1) {
      // eslint-disable-next-line no-await-in-loop
      await insideCallable(teacherNumbered(n));
    }
    assert.equal(accountRecordsKeptForTest(), ACCOUNT_RECORD_CACHE_LIMIT, 'never more than the ceiling');
    const before = reader.reads.length;
    await insideCallable(teacherNumbered(ACCOUNT_RECORD_CACHE_LIMIT + 2));
    assert.equal(reader.reads.length, before, 'the newest is still kept');
    await insideCallable(teacherNumbered(0));
    assert.equal(reader.reads.length, before + 1, 'the oldest was dropped, and is read again');
  }));
});

test('"no record" is kept for the minute like any answer, on purpose: decided as no district (the current one; refused once claimRequired is on), and a record made in that minute is seen after it', async () => {
  const records = {};
  const reader = recordsReader(records);
  const newcomer = { uid: 'new', token: { role: 'teacher', email: 'new@example.test' } };
  await withSwitches({ requestDistrictFromAccount: true }, () => withReader(reader, async () => {
    assert.deepEqual((await insideCallable(newcomer)).asked, { district: CURRENT }, 'no record: the current district while there is one');
    records['teacherDirectory/new@example.test'] = { [DISTRICT_FIELD]: UNKNOWN };
    assert.deepEqual((await insideCallable(newcomer)).asked, { district: CURRENT }, 'the record made a moment ago is not seen within the minute');
    assert.deepEqual(reader.reads, ['teacherDirectory/new@example.test'], 'one read in that minute');
  }));
  await withSwitches({ requestDistrictFromAccount: true, claimRequired: true }, () => withReader(recordsReader(), async () => {
    assert.deepEqual((await insideCallable(newcomer)).asked, { refused: 'permission-denied: This account is not assigned to a district.' }, 'with claimRequired: refused, for at most the minute');
  }));
});

// PIECE 3, FIRST COMMIT: the feature switches and family outreach ask the same answer as the stamp
// (requestDistrict), and a district's profile comes from one place (districtProfileOf).

const { assertDistrictFeatureOn, districtFeatureEnabled } = await import('../../functions/shared/districtFeatureGate.mjs');
const { DISTRICT_FEATURE_IDS, resolveDistrictProfile } = await import('../../functions/shared/districtProfile.mjs');
const { districtProfileOf, standInDistrictProfilesForTest } = await import('../../functions/shared/districtTenancy.mjs');

/** Every feature's answer for `auth`, or the refusal, as before this piece: the caller's district's own profile. */
const featuresAsBefore = (auth) => {
  try {
    const { features } = resolveDistrictProfile({ districtId: callerDistrictId(auth) });
    return Object.fromEntries(DISTRICT_FEATURE_IDS.map((feature) => [feature, features[feature] === true]));
  } catch (error) {
    return { refused: `${error.code}: ${error.message}` };
  }
};
const featuresNow = (auth) => {
  try {
    return Object.fromEntries(DISTRICT_FEATURE_IDS.map((feature) => [feature, districtFeatureEnabled(feature, auth)]));
  } catch (error) {
    return { refused: `${error.code}: ${error.message}` };
  }
};
/** Family outreach's profile, as it is worked out now and as it was. */
const outreachProfileId = (auth, now) => outcome(() => (now ? districtProfileOf(requestDistrict(auth)) : resolveDistrictProfile({ districtId: callerDistrictId(auth) })).id);

const piece3AnswersAsBefore = async () => {
  for (const [kind, account] of [...Object.entries(CALLERS), ['nobody (a job)', null]]) {
    const auth = account ? { uid: account.uid, token: account.token } : null;
    // eslint-disable-next-line no-await-in-loop
    const inside = await withCallerDistrict('probe', () => ({ features: featuresNow(auth), outreach: outreachProfileId(auth, true) }))({ auth, data: {} });
    const expected = { features: featuresAsBefore(auth), outreach: outreachProfileId(auth, false) };
    assert.deepEqual(inside, expected, `${kind}, inside`);
    assert.deepEqual({ features: featuresNow(auth), outreach: outreachProfileId(auth, true) }, expected, `${kind}, outside`);
  }
  assert.equal(districtProfileOf(CURRENT), resolveDistrictProfile({ districtId: CURRENT }), 'the same profile object');
  assert.deepEqual(outcome(() => districtProfileOf(UNKNOWN)), outcome(() => resolveDistrictProfile({ districtId: UNKNOWN })));
};

test('OFF (piece 3): the feature switches and family outreach\'s profile answer exactly as before, for the nine callers and no caller, inside a wrapped request and outside', () => withSwitches(OFF, piece3AnswersAsBefore));

test('AS SHIPPED (piece 3, release R2), one district whose records name none yet: the same answers as before', () => withReader(NO_RECORDS(), piece3AnswersAsBefore));

test('two districts through the test hook: B\'s teacher is judged by B\'s features, not A\'s; without the hook B is not known and refused', async () => {
  const B = 'district-b';
  const bTeacher = { uid: 'b-teacher', token: { role: 'teacher', email: 'teacher@b.example.test', [DISTRICT_FIELD]: B } };
  const aTeacher = CALLERS['teacher, this district'];
  const feature = 'familyMessaging';
  assert.equal(resolveDistrictProfile().features[feature], true, 'on for today\'s district');
  assert.deepEqual((await withCallerDistrict('probe', () => outcome(() => districtFeatureEnabled(feature, bTeacher)))({ auth: bTeacher, data: {} })),
    { refused: 'permission-denied: This account is not assigned to a district.' }, 'without the hook: B is not known');
  const restore = standInDistrictProfilesForTest({ [B]: { name: 'District B', shortName: 'B', state: 'TX' } });
  try {
    const judged = await withCallerDistrict('probe', (request) => ({
      enabled: districtFeatureEnabled(feature, request.auth),
      refused: outcome(() => assertDistrictFeatureOn(feature, request.auth)),
      outreachProfile: districtProfileOf(requestDistrict(request.auth)).id,
      stamp: districtStamper(request.auth)('grades/s1', {}),
    }))({ auth: bTeacher, data: {} });
    assert.equal(judged.enabled, false, 'B\'s own switch: a new district has family messaging off');
    assert.deepEqual(judged.refused, { refused: 'failed-precondition: This is not turned on for your district.' }, 'a function behind it refuses B');
    assert.equal(judged.outreachProfile, B);
    assert.deepEqual(judged.stamp, { [DISTRICT_FIELD]: B }, 'stamping is on as shipped: B\'s teacher\'s record says B, not A');
    // With stamping off (the undo: a release with it off): nothing stamped, whoever asks.
    const unstamped = await withSwitches({ stampNewWrites: false }, () => withCallerDistrict('probe', (request) => districtStamper(request.auth)('grades/s1', {}))({ auth: bTeacher, data: {} }));
    assert.deepEqual(unstamped, {}, 'stamping is off: nothing stamped, whoever asks');
    assert.equal(await withCallerDistrict('probe', (request) => districtFeatureEnabled(feature, request.auth))({ auth: aTeacher, data: {} }), true, 'A\'s teacher, A\'s switch');
    // And with the request's district on, a B teacher with no label is judged by their own record: B's features.
    const reader = recordsReader({ 'teacherDirectory/teacher@b.example.test': { [DISTRICT_FIELD]: B } });
    await withSwitches({ requestDistrictFromAccount: true }, () => withReader(reader, async () => {
      const unlabelled = { uid: 'b-teacher', token: { role: 'teacher', email: 'teacher@b.example.test' } };
      assert.equal(await withCallerDistrict('probe', (request) => districtFeatureEnabled(feature, request.auth))({ auth: unlabelled, data: {} }), false);
      assert.equal(districtFeatureEnabled(feature, unlabelled), true, 'outside any request, today\'s answer: the current district');
    }));
  } finally {
    restore();
  }
});

test('family outreach\'s own profile function: off, the same for every caller; with the request\'s district on, a B teacher with no label gets B\'s channels (text off), not A\'s', async () => {
  const outreach = require('../../functions/lib/familyOutreach.js');
  const profileOrRefusal = async (auth) => {
    try {
      return await outreach.districtProfile(auth);
    } catch (error) {
      return { refused: `${error.code}: ${error.message}` };
    }
  };
  const today = await profileOrRefusal(null);
  assert.equal(today.channels.text.enabled, true, 'today\'s district has text messages');
  // Off (stood in: on as shipped since release R2), and as shipped with one district whose records name none yet:
  // the same for every caller.
  for (const [switches, reader] of [[OFF, recordsReader()], [{}, NO_RECORDS()]]) {
    // eslint-disable-next-line no-await-in-loop
    await withSwitches(switches, () => withReader(reader, async () => {
      for (const [kind, account] of Object.entries(CALLERS)) {
        const auth = { uid: account?.uid, token: account?.token };
        // eslint-disable-next-line no-await-in-loop
        const inside = await withCallerDistrict('probe', () => profileOrRefusal(auth))({ auth, data: {} });
        const expected = auth.token?.[DISTRICT_FIELD] === UNKNOWN ? { refused: 'permission-denied: This account is not assigned to a district.' } : today;
        assert.deepEqual(inside, expected, `${kind}, ${switches === OFF ? 'off' : 'as shipped'}`);
      }
    }));
    if (switches === OFF) assert.deepEqual(reader.reads, [], 'off: nothing read');
    else assert.ok(reader.reads.includes(`teacherDirectory/${TEACHER}`), 'as shipped: the teacher\'s staff record is read');
  }
  const B = 'district-b';
  const restore = standInDistrictProfilesForTest({ [B]: { name: 'District B', shortName: 'B', state: 'TX', settings: { timeZone: 'America/Denver' } } });
  try {
    const reader = recordsReader({ 'teacherDirectory/teacher@b.example.test': { [DISTRICT_FIELD]: B } });
    await withSwitches({ requestDistrictFromAccount: true }, () => withReader(reader, async () => {
      const unlabelled = { uid: 'b-teacher', token: { role: 'teacher', email: 'teacher@b.example.test' } };
      const forB = await withCallerDistrict('probe', (request) => profileOrRefusal(request.auth))({ auth: unlabelled, data: {} });
      assert.equal(forB.channels.text.enabled, false, 'B\'s own switch: no text messages');
      assert.equal(forB.timeZone, 'America/Denver', 'B\'s own setting: the profile is B\'s, not A\'s');
    }));
  } finally {
    restore();
  }
});

// PIECE 4 (gap 7): a writer that holds the stored record hands it to the stamp, and a stored record of
// ANOTHER district is refused; a stored record with no district is never "another".

test('the stamp and the stored record: off, nothing is checked; on, another district\'s stored record is refused, and no district, this district or nothing stored are not', async () => {
  const snapshotOf = (data) => ({ exists: data !== null, data: () => (data === null ? undefined : data) });
  const place = 'teacherDirectory/t@example.test';
  const write = { active: true };
  const stamped = { active: true, [DISTRICT_FIELD]: CURRENT };
  const refused = { refused: 'permission-denied: That record belongs to another district.' };
  const cases = {
    'another district, as a snapshot': [snapshotOf({ [DISTRICT_FIELD]: 'district-elsewhere' }), refused],
    'another district, as its data': [{ [DISTRICT_FIELD]: 'district-elsewhere' }, refused],
    'this district': [snapshotOf({ [DISTRICT_FIELD]: CURRENT }), { district: stamped }],
    'no district (every record before the backfill)': [snapshotOf({ active: false }), { district: stamped }],
    'a district of null': [{ [DISTRICT_FIELD]: null }, { district: stamped }],
    'not stored (a snapshot that does not exist)': [snapshotOf(null), { district: stamped }],
    'nothing held (null)': [null, { district: stamped }],
  };
  await withSwitches({ stampNewWrites: true }, () => {
    for (const [label, [stored, expected]] of Object.entries(cases)) {
      const got = outcome(() => stampDistrict(place, write, CURRENT, { stored }));
      assert.deepEqual('district' in got ? { district: got.district } : got, expected, label);
      assert.deepEqual(outcome(() => districtStamper(null)(place, write, { stored })), 'district' in expected ? { district: stamped } : expected, `${label}, through districtStamper`);
    }
    assert.deepEqual(stampDistrict(place, write, CURRENT), stamped, 'no stored record handed in: as before, no check');
  });
  // Off (a stand-in: the undo, a release with stamping off): the record itself, whatever is stored.
  await withSwitches({ stampNewWrites: false }, () => {
    for (const [label, [stored]] of Object.entries(cases)) {
      assert.equal(stampDistrict(place, write, CURRENT, { stored }), write, `${label}, switch off`);
    }
  });
});
