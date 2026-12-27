// THE PIN SIGN-IN AND ITS DISTRICT (docs/plans/2026-12-11-callers-district-design.md,
// piece 3; functions/accountsFunctions.js studentSignIn).
//
// It is the students' daily door, so "nothing changes" is proven by RECORDING
// THE DATABASE AND SIGN-IN CALLS it makes, in order, not by reading its text:
//
//   - switch requestDistrictFromAccount OFF (as shipped before release R2; stood
//     in as off here, with the district claim): for a first sign-in
//     with the class code, a sign-in with the PIN, a wrong PIN and a student
//     not on the roster, the calls are exactly the ones pinned below, which
//     were recorded from the code as it was before this piece;
//   - ON: before any write, the sign-in reads the student's own roster record
//     (through the alias, as the sign-in already finds it) and decides the
//     request's district from it. A record naming a district the platform
//     does not know is refused there, having written nothing. Everything the
//     sign-in then writes is stamped with that district. As shipped since
//     release R2 the switch is on: the same, checked without a stand-in.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_FIELD, standInDistrictProfilesForTest, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { documentDb, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { CALLERS, CURRENT, TEACHER, UNKNOWN, modulesOf, stateAfter } from './helpers/wrappedFunctionsProof.mjs';

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const STUDENT_ID = '1500101';
const ACCOUNTS = { file: 'accountsFunctions.js', nowMs: NOW, fresh: true };
const BASE = Object.freeze({
  // Stamped with the current district, as the backfill stamps every class before R2 ships: with R2 on, a student's
  // district is their class's (studentRecordFromClass, the lead's ruling of 2026-12-19). Off, nothing reads it.
  'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER, course: 'algebra1', [DISTRICT_FIELD]: CURRENT },
  [`grades/${STUDENT_ID}`]: { classId: 'c1', classPeriod: '1', firstName: 'Ada', lastName: 'Lovelace', assignedTeacherEmail: TEACHER, sisStudentId: STUDENT_ID },
  [`teacherDirectory/${TEACHER}`]: { email: TEACHER, active: true },
});

/** The document database, with every call it is given recorded in order: "get grades/1", "query grades", "set studentAliases/1". */
const recordingDb = (seed, calls) => {
  const db = documentDb(seed);
  const wrapRef = (ref) => ({
    ...ref,
    get: async (...args) => { calls.push(`get ${ref.path}`); return ref.get(...args); },
    set: async (...args) => { calls.push(`set ${ref.path}`); return ref.set(...args); },
    update: async (...args) => { calls.push(`update ${ref.path}`); return ref.update(...args); },
    delete: async (...args) => { calls.push(`delete ${ref.path}`); return ref.delete(...args); },
    collection: (name) => wrapCollection(ref.collection(name), `${ref.path}/${name}`),
  });
  const wrapQuery = (query, name) => ({
    ...query,
    where: (...args) => wrapQuery(query.where(...args), name),
    select: (...args) => wrapQuery(query.select(...args), name),
    orderBy: (...args) => wrapQuery(query.orderBy(...args), name),
    limit: (...args) => wrapQuery(query.limit(...args), name),
    get: async () => { calls.push(`query ${name}`); return query.get(); },
    run: () => { calls.push(`query ${name}`); return query.run(); },
  });
  const wrapCollection = (collection, name) => ({ ...wrapQuery(collection, name), doc: (id) => wrapRef(collection.doc(id)), add: async (data) => { calls.push(`add ${name}`); return collection.add(data); } });
  const pathsOf = (args) => args.filter((entry) => entry && typeof entry.path === 'string').map((entry) => entry.path);
  return {
    ...db,
    collection: (name) => wrapCollection(db.collection(name), name),
    doc: (path) => wrapRef(db.doc(path)),
    getAll: async (...args) => { pathsOf(args).forEach((path) => calls.push(`get ${path}`)); return db.getAll(...args); },
    batch: () => {
      const batch = db.batch();
      return {
        set: (ref, ...rest) => { calls.push(`batch.set ${ref.path}`); return batch.set(ref, ...rest); },
        update: (ref, ...rest) => { calls.push(`batch.update ${ref.path}`); return batch.update(ref, ...rest); },
        create: (ref, ...rest) => { calls.push(`batch.create ${ref.path}`); return batch.create(ref, ...rest); },
        delete: (ref) => { calls.push(`batch.delete ${ref.path}`); return batch.delete(ref); },
        commit: async () => { calls.push('batch.commit'); return batch.commit(); },
      };
    },
    runTransaction: async (fn) => {
      calls.push('transaction');
      return db.runTransaction((transaction) => fn({
        get: async (target) => { calls.push(`transaction.${target.isQuery ? 'query' : 'get'} ${target.path ?? ''}`.trimEnd()); return transaction.get(target); },
        getAll: async (...args) => { pathsOf(args).forEach((path) => calls.push(`transaction.get ${path}`)); return transaction.getAll(...args); },
        set: (ref, ...rest) => { calls.push(`transaction.set ${ref.path}`); return transaction.set(ref, ...rest); },
        update: (ref, ...rest) => { calls.push(`transaction.update ${ref.path}`); return transaction.update(ref, ...rest); },
        create: (ref, ...rest) => { calls.push(`transaction.create ${ref.path}`); return transaction.create(ref, ...rest); },
        delete: (ref) => { calls.push(`transaction.delete ${ref.path}`); return transaction.delete(ref); },
      }));
    },
  };
};

/** One PIN sign-in on `seed`: its answer or refusal, every database call in order, every sign-in-service call, and the database after. */
const signIn = async (data, seed) => {
  const calls = [];
  let database;
  const ran = await runOnce(modulesOf(ACCOUNTS).wrapped, 'studentSignIn', { data, rawRequest: { headers: {} } }, {
    makeDb: () => { database = recordingDb(seed, calls); return database; },
    dump: (db) => db.dump(),
    nowMs: NOW,
    users: { [`student:${STUDENT_ID}`]: { customClaims: { role: 'student', studentId: STUDENT_ID } } },
  });
  const answer = ran.outcome.failed ? { refused: `${ran.outcome.failed.code}: ${ran.outcome.failed.message}` } : { token: ran.outcome.answered?.token ?? null };
  return { answer, calls, auth: ran.auth.calls.map(([method]) => method), after: Object.fromEntries(database.dump()) };
};

/** The cases, and the seeds they start from: a class code issued, then a first sign-in made, by the platform itself. */
const cases = async () => {
  const issued = await stateAfter(ACCOUNTS, 'issueClassJoinCode', { data: { classId: 'c1' }, auth: CALLERS.teacher }, BASE);
  const classCode = issued.outcome.answered?.code;
  const first = await stateAfter(ACCOUNTS, 'studentSignIn', { data: { studentId: STUDENT_ID, classCode, passcode: '4826' } }, issued.seed);
  return {
    'first time, with the class code': [{ studentId: STUDENT_ID, classCode, passcode: '4826' }, issued.seed],
    'again, with the PIN': [{ studentId: STUDENT_ID, passcode: '4826' }, first.seed],
    'again, a wrong PIN': [{ studentId: STUDENT_ID, passcode: '9999' }, first.seed],
    'not on the roster': [{ studentId: '1599999', passcode: '4826' }, first.seed],
    'not on the roster, with the class code': [{ studentId: '1599999', classCode, passcode: '4826' }, first.seed],
  };
};

/**
 * The calls each case made with the code as it was before this piece (recorded at bdf760cf, switch off).
 * The PIN sign-in must make exactly these, in this order, while requestDistrictFromAccount is off.
 */
const BEFORE = Object.freeze({
  'first time, with the class code': {
    'answer': 'token',
    'calls': [
      'get authThrottle/student_1500101',
      'get studentCredentials/1500101',
      'get classJoinCodes/CCCCCC',
      'get classes/c1',
      'query grades',
      'set studentCredentials/1500101',
      'delete authThrottle/student_1500101',
      'get studentAliases/1500101',
      'query grades',
      'set studentAliases/1500101',
      'get grades/1500101'
    ],
    'auth': [
      'getUser',
      'setCustomUserClaims',
      'createCustomToken'
    ]
  },
  'again, with the PIN': {
    'answer': 'token',
    'calls': [
      'get authThrottle/student_1500101',
      'get studentCredentials/1500101',
      'delete authThrottle/student_1500101',
      'get studentAliases/1500101',
      'get grades/1500101'
    ],
    'auth': [
      'getUser',
      'setCustomUserClaims',
      'createCustomToken'
    ]
  },
  'again, a wrong PIN': {
    'answer': 'permission-denied: That student ID and PIN do not match. 7 attempts left before a short lockout.',
    'calls': [
      'get authThrottle/student_1500101',
      'get studentCredentials/1500101',
      'transaction',
      'transaction.get authThrottle/student_1500101',
      'transaction.set authThrottle/student_1500101'
    ],
    'auth': []
  },
  'not on the roster': {
    'answer': 'failed-precondition: First time here? Enter your class code and choose a PIN.',
    'calls': [
      'get authThrottle/student_1599999',
      'get studentCredentials/1599999'
    ],
    'auth': []
  },
  'not on the roster, with the class code': {
    'answer': 'failed-precondition: That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before first sign-in.',
    'calls': [
      'get authThrottle/student_1599999',
      'get studentCredentials/1599999',
      'get classJoinCodes/CCCCCC',
      'get classes/c1',
      'query grades'
    ],
    'auth': []
  }
});

// The two switches release R2 turned on, stood in as off: as shipped before R2, when BEFORE was recorded.
const BEFORE_R2 = Object.freeze({ requestDistrictFromAccount: false, issueDistrictClaim: false });

test('OFF: every PIN sign-in case makes exactly the database and sign-in calls it made before, in the same order, with the same answer', async () => {
  const restore = standInDistrictTenancyForTest(BEFORE_R2);
  const recorded = {};
  try {
    for (const [label, [data, seed]] of Object.entries(await cases())) {
      // eslint-disable-next-line no-await-in-loop
      const run = await signIn(data, seed);
      recorded[label] = { answer: run.answer.refused ?? 'token', calls: run.calls, auth: run.auth };
    }
  } finally {
    restore();
  }
  if (process.env.PRINT_PIN_SIGN_IN_CALLS === '1') console.log(JSON.stringify(recorded, null, 2));
  assert.deepEqual(recorded, BEFORE);
});

/** The same cases with the student's roster record naming `district`, and their class `classDistrict` (the same, by default). */
const casesIn = async (district, classDistrict = district) => Object.fromEntries(Object.entries(await cases()).map(([label, [data, seed]]) => [label, [data, {
  ...seed,
  [`grades/${STUDENT_ID}`]: { ...seed[`grades/${STUDENT_ID}`], [DISTRICT_FIELD]: district },
  'classes/c1': { ...seed['classes/c1'], [DISTRICT_FIELD]: classDistrict },
}]]));
const WRITE = /^(set|update|delete|add|batch\.|transaction\.(set|update|create|delete))/;
const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try {
    return await run();
  } finally {
    restore();
  }
};

test('ON: a student whose roster record names a district the platform does not know is refused before the sign-in writes anything', async () => {
  // A student's district is their class's (studentRecordFromClass, the lead's ruling on R2), decided before the
  // request's: so the refusal is in the class's words. A row naming an unknown district in a class of the current
  // district: the two disagree. A class naming it too: the class names no district the platform knows, refused as
  // any record naming one is, "not assigned to a district" (as the row alone was refused before the ruling).
  const { STUDENT_ROSTER_DISAGREES } = createRequire(import.meta.url)('../../functions/lib/districtRequest.js');
  for (const [classDistrict, refused] of [[CURRENT, STUDENT_ROSTER_DISAGREES], [UNKNOWN, 'This account is not assigned to a district.']]) {
    // eslint-disable-next-line no-await-in-loop
    const all = await casesIn(UNKNOWN, classDistrict);
    // issueDistrictClaim is named off: R2 ships it on, and this case is the request's district without it.
    // eslint-disable-next-line no-await-in-loop
    await withSwitches({ requestDistrictFromAccount: true, stampNewWrites: true, issueDistrictClaim: false }, async () => {
      for (const label of ['first time, with the class code', 'again, with the PIN', 'again, a wrong PIN']) {
        const [data, seed] = all[label];
        // eslint-disable-next-line no-await-in-loop
        const run = await signIn(data, seed);
        assert.deepEqual(run.answer, { refused: `permission-denied: ${refused}` }, `${label}, class ${classDistrict}`);
        assert.deepEqual(run.calls.filter((call) => WRITE.test(call)), [], `${label}: nothing written`);
        assert.deepEqual(run.auth, [], `${label}: no sign-in account touched`);
        assert.equal(run.calls[0], `get studentAliases/${STUDENT_ID}`, `${label}: the decision is the first thing it does`);
      }
    });
  }
});

/** Each case in today's district: the decision reads first, then the calls of before; what it writes carries the current district. */
const todaysDistrict = async () => {
  for (const [label, [data, seed]] of Object.entries(await cases())) {
    // eslint-disable-next-line no-await-in-loop
    const run = await signIn(data, seed);
    assert.equal(run.answer.refused ?? 'token', BEFORE[label].answer, label);
    // The decision's own reads come first, and add no write; after them, the very calls of before.
    const decision = run.calls.slice(0, run.calls.length - BEFORE[label].calls.length);
    assert.deepEqual(run.calls.slice(decision.length), BEFORE[label].calls, `${label}: the calls of before, after the decision`);
    assert.deepEqual(decision.filter((call) => WRITE.test(call)), [], `${label}: the decision writes nothing`);
    assert.deepEqual(run.auth, BEFORE[label].auth, label);
    const written = run.calls.filter((call) => /^(set|transaction\.set) /.test(call)).map((call) => call.split(' ')[1]);
    written.forEach((path) => assert.equal(run.after[path]?.[DISTRICT_FIELD], CURRENT, `${label}: ${path}, written by this sign-in`));
  }
};

test('ON, today\'s district: the decision reads first, then the sign-in makes the calls it always made; what it writes carries the current district', () => (
  withSwitches({ requestDistrictFromAccount: true, stampNewWrites: true }, todaysDistrict)));

test('AS SHIPPED (release R2, no stand-in), today\'s district: the same as with the switch stood in as on', async () => {
  // The decision's reads, exactly: the alias, then the roster row it names; then the calls of before.
  const [data, seed] = (await cases())['again, a wrong PIN'];
  const run = await signIn(data, seed);
  assert.deepEqual(run.calls, [`get studentAliases/${STUDENT_ID}`, `get grades/${STUDENT_ID}`, ...BEFORE['again, a wrong PIN'].calls]);
  await todaysDistrict();
});

test('ON, two districts through the test hook: a district B student\'s PIN sign-in writes everything in district B, a wrong PIN\'s count included', async () => {
  const B = 'district-b';
  const restore = standInDistrictProfilesForTest({ [B]: { name: 'District B', shortName: 'B', state: 'TX' } });
  try {
    const all = await casesIn(B);
    // issueDistrictClaim is named off: R2 ships it on, and this case is the request's district without it.
    await withSwitches({ requestDistrictFromAccount: true, stampNewWrites: true, issueDistrictClaim: false }, async () => {
      const first = await signIn(...all['first time, with the class code']);
      assert.deepEqual(first.answer.refused, undefined, JSON.stringify(first.answer));
      assert.equal(first.after[`studentCredentials/${STUDENT_ID}`][DISTRICT_FIELD], B, 'the PIN it set');
      assert.equal(first.after[`studentAliases/${STUDENT_ID}`][DISTRICT_FIELD], B, 'its alias');
      const wrong = await signIn(...all['again, a wrong PIN']);
      assert.match(wrong.answer.refused, /do not match/);
      assert.equal(wrong.after[`authThrottle/student_${STUDENT_ID}`][DISTRICT_FIELD], B, 'the count of wrong PINs');
    });
    // Control: the same with the switch off (stood in: on as shipped since release R2) writes them in the current
    // district, as before.
    await withSwitches({ stampNewWrites: true, requestDistrictFromAccount: false }, async () => {
      const today = await signIn(...all['first time, with the class code']);
      assert.equal(today.after[`studentAliases/${STUDENT_ID}`][DISTRICT_FIELD], CURRENT);
    });
  } finally {
    restore();
  }
});
