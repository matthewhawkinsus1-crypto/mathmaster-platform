// A STUDENT ID THAT IS NOT ON THE ROSTER IS TOLD WHAT IT IS TOLD TODAY, WHATEVER THE DISTRICT SWITCHES SAY.
//
// What a student sees today, typing a student ID that is not on the roster (a mistyped ID, or a student
// their teacher has not added yet):
//   - with no class code: "First time here, or was your PIN reset? Enter your class code and choose a PIN.", on which the sign-in
//     screen opens its first-time fields (src/LoginScreen.jsx does this on the server's needs-setup answer);
//   - with a class code that is not one: "That class code is not valid. Ask your teacher for the current one.";
//   - with their class's code: "That student ID is not on the MathMaster roster yet. Ask your teacher to add
//     your district student ID before first sign-in.";
//   - and an ID that has a PIN but no roster record any more: the wrong-PIN answer, or with the right PIN
//     "That student ID is not on the MathMaster roster. Ask your teacher to add the official district
//     student ID before signing in."
//
// THE FAULT THIS PINS (found cutting release R5, 2026-12-20). studentSignIn decides the request's district
// from the typed ID's roster record, and for an ID with no roster record decides nothing ("the sign-in
// refuses such an ID itself, further on"). It took its stamp (districtStampFor) before those refusals, and
// with claimRequired on the stamp refuses a request that has no district: every answer above became "This
// account is not assigned to a district.", and the first-time fields never opened. Now that refusal waits
// until the stamp is used (which is after the sign-in's own refusals), and such a request's wrong guesses
// are counted unstamped. Every other request is answered, and refused, exactly where it was.
//
// Those refusals for want of a district are once a second district is known. While one is known, a request and a
// counter that nothing else gives a district are that district's.
//
// Every switch is stood in by name, so this file says the same thing whichever switches are on as shipped.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_FIELD, setOnlyKnownDistrict, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { documentDb, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { CALLERS, CURRENT, TEACHER, modulesOf, stateAfter } from './helpers/wrappedFunctionsProof.mjs';
// After the harness, which loads the module these stand in.
import { SECOND_DISTRICT_ACTIVE, noDistrictRecords } from './helpers/knownDistricts.mjs';

const authLib = createRequire(import.meta.url)('../../functions/lib/auth.js');

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const ON_ROSTER = '1500101';
const NOT_ON_ROSTER = '1599999';
const HAS_A_PIN = '1588888';
const PIN = '4826';
const ACCOUNTS = { file: 'accountsFunctions.js', nowMs: NOW, fresh: true };
const BASE = Object.freeze({
  'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER, course: 'algebra1', [DISTRICT_FIELD]: CURRENT },
  [`grades/${ON_ROSTER}`]: { classId: 'c1', classPeriod: '1', firstName: 'Ada', lastName: 'Lovelace', assignedTeacherEmail: TEACHER, sisStudentId: ON_ROSTER, [DISTRICT_FIELD]: CURRENT },
  [`teacherDirectory/${TEACHER}`]: { email: TEACHER, active: true, [DISTRICT_FIELD]: CURRENT },
  // An ID whose PIN was set while it was on the roster, and whose roster record is gone since.
  [`${authLib.ALIAS_COLLECTION}/${HAS_A_PIN}`]: { key: HAS_A_PIN, studentId: HAS_A_PIN },
  [`${authLib.CREDENTIALS_COLLECTION}/${HAS_A_PIN}`]: { studentIdKey: HAS_A_PIN, ...authLib.hashPasscode(PIN, 'a1'.repeat(16)), resetRequired: false },
});

// Every district switch off (main today); releases R1 and R2 on, as R5 assumes; then R5's own switch on.
const ALL_OFF = { stampNewWrites: false, dualWriteDistrictSettings: false, issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false };
const EARLIER = { stampNewWrites: true, dualWriteDistrictSettings: true, issueDistrictClaim: true, requestDistrictFromAccount: true };
const SWITCHES = Object.freeze({
  'every switch off': ALL_OFF,
  'R1 and R2 on': { ...EARLIER, claimRequired: false },
  'claimRequired on': { ...EARLIER, claimRequired: true },
});

const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try { return await run(); } finally { restore(); }
};
const signIn = async (data, seed) => {
  const ran = await runOnce(modulesOf(ACCOUNTS).wrapped, 'studentSignIn', { data, rawRequest: { headers: {} } }, {
    makeDb: () => documentDb(seed), dump: (db) => db.dump(), nowMs: NOW, users: {},
  });
  return {
    answer: ran.outcome.failed ? `${ran.outcome.failed.code}: ${ran.outcome.failed.message}` : 'signed in',
    after: ran.after,
    accounts: ran.auth.calls.filter(([method]) => !/^(get|list)/.test(method)).map(([method]) => method),
  };
};
// A class code the platform itself issued, with every switch off.
const seedWithClassCode = async () => {
  const issued = await withSwitches(ALL_OFF, () => stateAfter(ACCOUNTS, 'issueClassJoinCode', { data: { classId: 'c1' }, auth: CALLERS.teacher }, BASE));
  assert.equal(typeof issued.outcome.answered?.code, 'string');
  return { seed: issued.seed, classCode: issued.outcome.answered.code };
};
const storedAt = (after, path) => new Map(after).get(path);

const TODAY = Object.freeze({
  'no class code': 'failed-precondition: First time here, or was your PIN reset? Enter your class code and choose a PIN.',
  'a class code that is not one': 'permission-denied: That class code is not valid. Ask your teacher for the current one.',
  "the class's code": 'failed-precondition: That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before first sign-in.',
  'a PIN but no roster record, wrong PIN': 'permission-denied: That student ID and PIN do not match. 7 attempts left before a short lockout.',
  'a PIN but no roster record, right PIN': 'failed-precondition: That student ID is not on the MathMaster roster. Ask your teacher to add the official district student ID before signing in.',
});

test('a student ID that is not on the roster is answered as today, and leaves what it leaves today, with claimRequired on or off', async () => {
  const issued = await seedWithClassCode();
  const { classCode } = issued;
  // A second district is known, in every set of switches; the one-district case is at the end.
  const seed = { ...issued.seed, ...SECOND_DISTRICT_ACTIVE };
  const tries = {
    'no class code': { studentId: NOT_ON_ROSTER, passcode: PIN },
    'a class code that is not one': { studentId: NOT_ON_ROSTER, classCode: classCode === 'QQQQQQ' ? 'WWWWWW' : 'QQQQQQ', passcode: PIN },
    "the class's code": { studentId: NOT_ON_ROSTER, classCode, passcode: PIN },
    'a PIN but no roster record, wrong PIN': { studentId: HAS_A_PIN, passcode: '9731' },
    'a PIN but no roster record, right PIN': { studentId: HAS_A_PIN, passcode: PIN },
  };
  assert.deepEqual(Object.keys(tries), Object.keys(TODAY));
  const seedDump = documentDb(seed).dump();
  const ran = {};
  for (const [name, switches] of Object.entries(SWITCHES)) {
    ran[name] = await withSwitches(switches, async () => {
      const out = {};
      for (const [label, data] of Object.entries(tries)) out[label] = await signIn(data, seed);
      return out;
    });
    assert.deepEqual(Object.fromEntries(Object.entries(ran[name]).map(([label, { answer }]) => [label, answer])), TODAY, `the answers, ${name}`);
    for (const [label, { accounts }] of Object.entries(ran[name])) assert.deepEqual(accounts, [], `${label}, ${name}: no sign-in account is made or changed`);
  }
  // What is left written. A wrong guess is counted, in every set of switches; nothing else is written; no
  // PIN is set for an ID that is not on the roster. With claimRequired on the database after is what it is
  // with it off, but for one field: the counter of a request that nothing gives a district carries none
  // (functions/lib/districtStamp.js, the guess counter), where R1 stamped it the current district's.
  const COUNTED = {
    'a class code that is not one': [`authThrottle/student_${NOT_ON_ROSTER}`],
    "the class's code": [`authThrottle/classSetup_${classCode}`, `authThrottle/student_${NOT_ON_ROSTER}`],
    'a PIN but no roster record, wrong PIN': [`authThrottle/student_${HAS_A_PIN}`],
  };
  const withoutDistrictAt = (after, paths) => after.map(([at, record]) => (paths.includes(at) ? [at, Object.fromEntries(Object.entries(record).filter(([field]) => field !== DISTRICT_FIELD))] : [at, record]));
  for (const label of Object.keys(tries)) {
    const counters = COUNTED[label] ?? [];
    for (const name of Object.keys(SWITCHES)) {
      const { after } = ran[name][label];
      assert.equal(storedAt(after, `${authLib.CREDENTIALS_COLLECTION}/${NOT_ON_ROSTER}`), undefined, `${label}, ${name}: no PIN record`);
      const wrote = after.filter(([path, record]) => JSON.stringify(record) !== JSON.stringify(storedAt(seedDump, path))).map(([path]) => path);
      assert.deepEqual(wrote.sort(), counters, `${label}, ${name}: what was written`);
      assert.equal(after.length, seedDump.length + counters.length, `${label}, ${name}: nothing removed`);
      for (const counter of counters) assert.equal(storedAt(after, counter).failures, 1, `${label}, ${name}: the guess is counted`);
    }
    for (const counter of counters) {
      assert.equal(storedAt(ran['every switch off'][label].after, counter)[DISTRICT_FIELD], undefined, `${label}: the counter, switches off`);
      assert.equal(storedAt(ran['R1 and R2 on'][label].after, counter)[DISTRICT_FIELD], CURRENT, `${label}: the counter, R1 and R2 on`);
      assert.equal(storedAt(ran['claimRequired on'][label].after, counter)[DISTRICT_FIELD], undefined, `${label}: the counter, claimRequired on`);
    }
    assert.deepEqual(ran['claimRequired on'][label].after, withoutDistrictAt(ran['R1 and R2 on'][label].after, counters), `${label}: the database after`);
  }
  // While one district is known, claimRequired on answers the same and leaves exactly what R1 and R2 on leave, the
  // counter stamped that district's.
  for (const [label, data] of Object.entries(tries)) {
    const one = await withSwitches(SWITCHES['claimRequired on'], () => signIn(data, issued.seed));
    assert.equal(one.answer, TODAY[label], `${label}, one district known`);
    assert.deepEqual(one.accounts, [], `${label}, one district known: no sign-in account is made or changed`);
    const before = await withSwitches(SWITCHES['R1 and R2 on'], () => signIn(data, issued.seed));
    assert.deepEqual(one.after, before.after, `${label}, one district known: the database after`);
    for (const counter of COUNTED[label] ?? []) assert.equal(storedAt(one.after, counter)[DISTRICT_FIELD], CURRENT, `${label}: the counter, one district known`);
  }
});

test('a first sign-in on the roster still sets its PIN through the stamp: unstamped with the switches off, the district\'s with them on', async () => {
  const { seed, classCode } = await seedWithClassCode();
  for (const [name, switches] of Object.entries(SWITCHES)) {
    const ran = await withSwitches(switches, () => signIn({ studentId: ON_ROSTER, classCode, passcode: PIN }, seed));
    assert.equal(ran.answer, 'signed in', name);
    const pin = storedAt(ran.after, `${authLib.CREDENTIALS_COLLECTION}/${ON_ROSTER}`);
    assert.equal(pin?.studentIdKey, ON_ROSTER, `${name}: the PIN record is written`);
    assert.equal(pin[DISTRICT_FIELD], switches.stampNewWrites ? CURRENT : undefined, `${name}: the PIN record's district`);
  }
});

test('class codes cannot be tried without limit against an ID that is not on the roster: the lockout comes as today, claimRequired on or off', async () => {
  const { seed, classCode } = await seedWithClassCode();
  const wrongCode = classCode === 'QQQQQQ' ? 'WWWWWW' : 'QQQQQQ';
  const answersBySwitches = {};
  for (const [name, switches] of Object.entries(SWITCHES)) {
    answersBySwitches[name] = await withSwitches(switches, async () => {
      const answers = [];
      let state = seed;
      for (let attempt = 0; attempt < 10; attempt += 1) {
        const step = await stateAfter(ACCOUNTS, 'studentSignIn', { data: { studentId: NOT_ON_ROSTER, classCode: wrongCode, passcode: PIN }, rawRequest: { headers: {} } }, state);
        answers.push(`${step.outcome.failed.code}: ${step.outcome.failed.message}`);
        state = step.seed;
      }
      return answers;
    });
  }
  const today = answersBySwitches['every switch off'];
  const refused = 'permission-denied: That class code is not valid. Ask your teacher for the current one.';
  assert.equal(today[0], refused);
  const lockedFrom = today.findIndex((answer) => answer.startsWith('resource-exhausted: Too many incorrect PINs.'));
  assert.equal(lockedFrom, authLib.MAX_FAILED_ATTEMPTS, 'the try after the last counted guess is locked out');
  assert.deepEqual(today.slice(0, lockedFrom), Array(lockedFrom).fill(refused));
  assert.deepEqual(answersBySwitches['R1 and R2 on'], today);
  assert.deepEqual(answersBySwitches['claimRequired on'], today);
});

test('the two stamps of the PIN sign-in, per kind of request: changed only for a request that nothing gives a district, and only with claimRequired on', async () => {
  const require = createRequire(import.meta.url);
  const { districtStampFor } = require('../../functions/lib/districtStamp.js');
  const { runWithDistrictRequest } = require('../../functions/lib/districtGuard.js');
  // The wrapper's own hook-up of the request's identity to the shared module (functions/lib/districtRequest.js).
  const restore = noDistrictRecords();
  try { await modulesOf(ACCOUNTS).wrapped.studentSignIn.run({ data: {}, rawRequest: { headers: {} } }).catch(() => {}); } finally { restore(); }
  const said = (error) => `${error.code}: ${error.message}`;
  // What asking for the stamp does, then what using it does.
  const stamped = async (request, options) => {
    const run = async () => {
      let stamp;
      try { stamp = await districtStampFor(null, options); } catch (error) { return `refused when asked (${said(error)})`; }
      try { return stamp('authThrottle', { failures: 1 })[DISTRICT_FIELD] ?? 'unstamped'; } catch (error) { return `refused when used (${said(error)})`; }
    };
    return request ? runWithDistrictRequest(request, run) : run();
  };
  const REQUESTS = {
    'before sign-in, nothing settled': { district: null, name: 'studentSignIn' },
    'before sign-in, settled from a record': { district: CURRENT, name: 'studentSignIn' },
    'a first sign-in awaiting its district': { district: null, name: 'linkGoogleAccount', awaitingDistrict: true },
    'a sign-in naming a district the platform does not have': { district: null, name: 'linkGoogleAccount', unknownDistrict: true },
    'outside any request': null,
  };
  const STAMPS = { 'any writer': {}, 'the PIN sign-in': { beforeSignIn: true }, 'the guess counter': { guessCounter: true } };
  const NO_DISTRICT = 'permission-denied: This account is not assigned to a district.';
  const ASKED = `refused when asked (${NO_DISTRICT})`;
  const USED = `refused when used (${NO_DISTRICT})`;
  const rowsUnder = (switches) => withSwitches(switches, async () => {
    const rows = {};
    for (const [label, request] of Object.entries(REQUESTS)) {
      const row = [];
      for (const options of Object.values(STAMPS)) row.push(await stamped(request, options));
      rows[label] = row;
    }
    return rows;
  });
  // Nothing handed in: what the wrapper leaves once a second district is known.
  setOnlyKnownDistrict(null);
  const table = {};
  for (const [name, switches] of Object.entries(SWITCHES)) table[name] = await rowsUnder(switches);
  assert.deepEqual(Object.keys(STAMPS), ['any writer', 'the PIN sign-in', 'the guess counter']);
  assert.deepEqual(table, {
    'every switch off': {
      'before sign-in, nothing settled': ['unstamped', 'unstamped', 'unstamped'],
      'before sign-in, settled from a record': ['unstamped', 'unstamped', 'unstamped'],
      'a first sign-in awaiting its district': ['unstamped', 'unstamped', 'unstamped'],
      'a sign-in naming a district the platform does not have': ['unstamped', 'unstamped', 'unstamped'],
      'outside any request': ['unstamped', 'unstamped', 'unstamped'],
    },
    'R1 and R2 on': {
      'before sign-in, nothing settled': [CURRENT, CURRENT, CURRENT],
      'before sign-in, settled from a record': [CURRENT, CURRENT, CURRENT],
      'a first sign-in awaiting its district': [USED, USED, 'unstamped'],
      'a sign-in naming a district the platform does not have': [ASKED, ASKED, ASKED],
      'outside any request': [CURRENT, CURRENT, CURRENT],
    },
    'claimRequired on': {
      // The one row this change changes: before it, all three were refused when asked.
      'before sign-in, nothing settled': [ASKED, USED, 'unstamped'],
      'before sign-in, settled from a record': [CURRENT, CURRENT, CURRENT],
      'a first sign-in awaiting its district': [USED, USED, 'unstamped'],
      'a sign-in naming a district the platform does not have': [ASKED, ASKED, ASKED],
      'outside any request': [ASKED, ASKED, ASKED],
    },
  });
  // While one district is known (the wrapper hands it in), claimRequired on stamps as R1 and R2 on do.
  setOnlyKnownDistrict(CURRENT);
  try {
    assert.deepEqual(await rowsUnder(SWITCHES['claimRequired on']), table['R1 and R2 on']);
  } finally {
    setOnlyKnownDistrict(null);
  }
});

// THE PAIR NO RELEASE REACHES: claimRequired ON WITH requestDistrictFromAccount OFF (audit four, 2026-12-21).
// A PIN sign-in has no sign-in behind it, and with requestDistrictFromAccount off nothing settles its district
// from the roster record. Were the waiting refusal to apply there, EVERY PIN sign-in would be a request that
// nothing gives a district: a student on the roster would be signed in where the code before this change
// refuses them. So it applies only with requestDistrictFromAccount on; in this pair every PIN sign-in is
// refused when it asks for its stamp, with nothing read past that, nothing written and no account touched.
test('with claimRequired on and requestDistrictFromAccount off, every PIN sign-in is refused when it asks for its stamp once a second district is known, as before this change: nothing waits and nothing is counted; while one is known, each is answered as with every switch off', async () => {
  const { seed, classCode } = await seedWithClassCode();
  // The student on the roster, with their PIN set by a first sign-in, every switch off.
  const withPin = await withSwitches(ALL_OFF, () => stateAfter(ACCOUNTS, 'studentSignIn', { data: { studentId: ON_ROSTER, classCode, passcode: PIN }, rawRequest: { headers: {} } }, seed));
  assert.equal(withPin.outcome.failed, undefined);
  const NO_DISTRICT = 'permission-denied: This account is not assigned to a district.';
  const tries = {
    'on the roster, PIN set, the right PIN': [{ studentId: ON_ROSTER, passcode: PIN }, withPin.seed],
    'on the roster, PIN set, a wrong PIN': [{ studentId: ON_ROSTER, passcode: '9731' }, withPin.seed],
    'on the roster, first time, the class\'s code': [{ studentId: ON_ROSTER, classCode, passcode: PIN }, seed],
    'not on the roster, no class code': [{ studentId: NOT_ON_ROSTER, passcode: PIN }, seed],
    'not on the roster, a class code that is not one': [{ studentId: NOT_ON_ROSTER, classCode: classCode === 'QQQQQQ' ? 'WWWWWW' : 'QQQQQQ', passcode: PIN }, seed],
    'a PIN but no roster record, a wrong PIN': [{ studentId: HAS_A_PIN, passcode: '9731' }, seed],
  };
  for (const [name, switches] of Object.entries({
    'claimRequired on alone': { ...ALL_OFF, claimRequired: true },
    'claimRequired and stamping on': { ...ALL_OFF, stampNewWrites: true, dualWriteDistrictSettings: true, issueDistrictClaim: true, claimRequired: true },
  })) {
    for (const [label, [data, from]] of Object.entries(tries)) {
      const two = { ...from, ...SECOND_DISTRICT_ACTIVE };
      const before = JSON.stringify(documentDb(two).dump());
      const ran = await withSwitches(switches, () => signIn(data, two));
      assert.equal(ran.answer, NO_DISTRICT, `${label}, ${name}`);
      assert.equal(JSON.stringify(ran.after), before, `${label}, ${name}: nothing written, no guess counted`);
      assert.deepEqual(ran.accounts, [], `${label}, ${name}: no sign-in account is made or changed`);
      const today = await withSwitches(ALL_OFF, () => signIn(data, from));
      const one = await withSwitches(switches, () => signIn(data, from));
      assert.deepEqual({ answer: one.answer, accounts: one.accounts }, { answer: today.answer, accounts: today.accounts }, `${label}, ${name}: one district known`);
    }
  }
});

// THE UNSTAMPED COUNTER NEVER TURNS INTO A DISTRICT REFUSAL (the integrator's condition on counting it
// unstamped, 2026-12-20). Guesses are counted against an ID that is not on the roster, so with claimRequired
// on their record carries no district. Then the student is added to the roster, in a class of this district,
// and signs in: the first sign-in whose stamp is the district's meets a counter that has none. It is
// answered, counted, locked out and let in exactly as with every switch off; the district's stamp goes onto
// the counter at the next counted guess, and a sign-in that succeeds removes the counter.
test('a student added to the roster after guesses were counted against their ID is never refused for the unstamped counter: answered as with every switch off', async () => {
  const { seed, classCode } = await seedWithClassCode();
  const wrongCode = classCode === 'QQQQQQ' ? 'WWWWWW' : 'QQQQQQ';
  const counterAt = `authThrottle/student_${NOT_ON_ROSTER}`;
  const said = (step) => (step.outcome.failed ? `${step.outcome.failed.code}: ${step.outcome.failed.message}` : 'signed in');
  const attempt = (state, code) => stateAfter(ACCOUNTS, 'studentSignIn', { data: { studentId: NOT_ON_ROSTER, classCode: code, passcode: PIN }, rawRequest: { headers: {} } }, state);
  const story = (switches, guesses, beside = {}) => withSwitches(switches, async () => {
    let state = { ...seed, ...beside };
    for (let guess = 0; guess < guesses; guess += 1) state = (await attempt(state, wrongCode)).seed;
    const counted = state[counterAt];
    // Their teacher adds them to the roster, in the class.
    state = { ...state, [`grades/${NOT_ON_ROSTER}`]: { classId: 'c1', classPeriod: '1', firstName: 'Grace', lastName: 'Hopper', assignedTeacherEmail: TEACHER, sisStudentId: NOT_ON_ROSTER, [DISTRICT_FIELD]: CURRENT } };
    const wrong = await attempt(state, wrongCode);
    const right = await attempt(state, classCode);
    const wrongThenRight = await attempt(wrong.seed, classCode);
    return {
      counted,
      answers: { 'a wrong class code': said(wrong), 'the class\'s code': said(right), 'a wrong code, then the class\'s': said(wrongThenRight) },
      counterAfterWrong: wrong.seed[counterAt],
      counterAfterRight: right.seed[counterAt] ?? null,
      pinDistrict: right.seed[`${authLib.CREDENTIALS_COLLECTION}/${NOT_ON_ROSTER}`]?.[DISTRICT_FIELD] ?? null,
    };
  });
  const refused = 'permission-denied: That class code is not valid. Ask your teacher for the current one.';
  const locked = 'resource-exhausted: Too many incorrect PINs. Try again in 10 minutes, or ask your teacher to reset it.';
  for (const [guesses, answers] of [
    [3, { 'a wrong class code': refused, 'the class\'s code': 'signed in', 'a wrong code, then the class\'s': 'signed in' }],
    // Locked out by the guesses: still locked out once on the roster, as today, and told so in today's words.
    [authLib.MAX_FAILED_ATTEMPTS, { 'a wrong class code': locked, 'the class\'s code': locked, 'a wrong code, then the class\'s': locked }],
  ]) {
    const today = await story(ALL_OFF, guesses);
    // A second district known; the one-district story follows.
    const required = await story({ ...EARLIER, claimRequired: true }, guesses, SECOND_DISTRICT_ACTIVE);
    assert.deepEqual(today.answers, answers, `${guesses} guesses, every switch off`);
    assert.deepEqual(required.answers, answers, `${guesses} guesses, claimRequired on`);
    assert.equal(required.counted[DISTRICT_FIELD], undefined, 'the guesses were counted in a record with no district');
    assert.deepEqual(required.counted, today.counted, 'the counter holds what it holds today: the count, its window, the lockout and when it changed');
    assert.deepEqual(Object.keys(required.counted).sort(), ['failures', 'lockedUntil', 'updatedAt', 'windowStart']);
    const lockedOut = guesses === authLib.MAX_FAILED_ATTEMPTS;
    // A guess that is counted after the student has a district is counted on the same record, now the district's.
    assert.deepEqual(required.counterAfterWrong, lockedOut ? today.counterAfterWrong : { ...today.counterAfterWrong, [DISTRICT_FIELD]: CURRENT }, 'the counter after a wrong code');
    assert.equal(required.counterAfterWrong.failures, lockedOut ? 0 : guesses + 1);
    if (!lockedOut) {
      assert.equal(required.counterAfterRight, null, 'a sign-in that succeeds removes the counter');
      assert.equal(today.counterAfterRight, null);
      assert.equal(required.pinDistrict, CURRENT, 'and the PIN is set in the district');
    }
    const one = await story({ ...EARLIER, claimRequired: true }, guesses);
    assert.deepEqual(one.answers, answers, `${guesses} guesses, claimRequired on, one district known`);
    assert.equal(one.counted[DISTRICT_FIELD], CURRENT, 'one district known: the guesses are counted in that district');
    if (!lockedOut) {
      assert.equal(one.counterAfterRight, null);
      assert.equal(one.pinDistrict, CURRENT);
    }
  }
});
