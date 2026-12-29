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
//   - AS SHIPPED SINCE RELEASE R5 (claimRequired on): a student whose roster
//     record names the current district signs in with the calls of before,
//     and so does one whose record names none in a class that does (their
//     district is their class's, release R2); once a second district is known
//     a class naming none is refused in the class's words, with R5 on or off,
//     having written nothing, and while one is known it is that district's.
//     The R2 cases stand claimRequired in as off (R5's undo).
//   - AS SHIPPED SINCE RELEASE R7 (knownDistrictsFromRecords on): the wrapper
//     reads the active district records before the sign-in decides anything
//     ("query districts", one read, which a server instance keeps a minute;
//     here every sign-in is a fresh instance, so every one shows it). It is
//     the first call; every call after it, and every answer, is as R5
//     shipped. The earlier cases stand the switch in as off (R7's undo).

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_FIELD, DISTRICT_TENANCY, districtTenancy, standInDistrictProfilesForTest, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { documentDb, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { standInOver } from './helpers/claimNotRequired.mjs';
import { CALLERS, CURRENT, TEACHER, UNKNOWN, modulesOf, stateAfter } from './helpers/wrappedFunctionsProof.mjs';
import { SECOND_DISTRICT, SECOND_DISTRICT_ACTIVE } from './helpers/knownDistricts.mjs';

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
  // The seeds are set-up, not the subject: they are made as before R5 (a roster record that names no district).
  const restore = standInOver({ claimRequired: false });
  try { return await casesAsBeforeR5(); } finally { restore(); }
};
const casesAsBeforeR5 = async () => {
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
      'get platformFlags/studentSetupCodes',
      'get classJoinCodes/CCCCCC',
      // Since "a student's first sign-in and who may set it up": the PIN is written
      // with its line in the administrators' log.
      'get authThrottle/classSetup_CCCCCC',
      'get classes/c1',
      'query grades',
      'transaction',
      'transaction.get studentCredentials/1500101',
      'transaction.get grades/1500101',
      'transaction.query',
      'query studentDirectory',
      'transaction.set studentCredentials/1500101',
      'transaction.set adminAuditLog/auto-1',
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
    'answer': 'failed-precondition: First time here, or was your PIN reset? Enter your class code and choose a PIN.',
    'calls': [
      'get authThrottle/student_1599999',
      'get studentCredentials/1599999',
      'get platformFlags/studentSetupCodes'
    ],
    'auth': []
  },
  'not on the roster, with the class code': {
    'answer': 'failed-precondition: That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before first sign-in.',
    'calls': [
      'get authThrottle/student_1599999',
      'get studentCredentials/1599999',
      'get platformFlags/studentSetupCodes',
      'get classJoinCodes/CCCCCC',
      'get authThrottle/classSetup_CCCCCC',
      'get classes/c1',
      'query grades',
      'transaction',
      'transaction.get authThrottle/student_1599999',
      'transaction.set authThrottle/student_1599999',
      'transaction',
      'transaction.get authThrottle/classSetup_CCCCCC',
      'transaction.set authThrottle/classSetup_CCCCCC'
    ],
    'auth': []
  }
});

// The two switches release R2 turned on, stood in as off: as shipped before R2, when BEFORE was recorded.
// Release R7's one switch, stood in as off: what shipped until R7, and R7's undo.
const BEFORE_R7 = Object.freeze({ knownDistrictsFromRecords: false });
const BEFORE_R2 = Object.freeze({ requestDistrictFromAccount: false, issueDistrictClaim: false, claimRequired: false, ...BEFORE_R7 });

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
    await withSwitches({ requestDistrictFromAccount: true, stampNewWrites: true, issueDistrictClaim: false, ...BEFORE_R7 }, async () => {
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
const todaysDistrict = async (all = null) => {
  for (const [label, [data, seed]] of Object.entries(all ?? await cases())) {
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
  withSwitches({ requestDistrictFromAccount: true, stampNewWrites: true, claimRequired: false, ...BEFORE_R7 }, () => todaysDistrict())));

test('WITH R5 OFF (release R2; claimRequired stood in as off, and R7\'s switch), today\'s district: the same as with the switch stood in as on', () => withSwitches({ claimRequired: false, ...BEFORE_R7 }, async () => {
  // The decision's reads, exactly: the alias, then the roster row it names; then the calls of before.
  const [data, seed] = (await cases())['again, a wrong PIN'];
  const run = await signIn(data, seed);
  assert.deepEqual(run.calls, [`get studentAliases/${STUDENT_ID}`, `get grades/${STUDENT_ID}`, ...BEFORE['again, a wrong PIN'].calls]);
  await todaysDistrict();
}));

/**
 * What release R5 ships, which R7 keeps: a roster record naming the current district signs in with the calls of
 * before; one naming none signs in by its class; a class naming none is refused before anything is written once a
 * second district is known, and is that district's while one is. `first` is what the wrapper itself reads before
 * the sign-in decides anything: nothing as R5 shipped, the district records as R7 ships. `districts` are the
 * district records in the database; `firstBesideSecond` is what the wrapper reads first where a second district's
 * record is active too (as R7 ships, that record and its policy are read with the rest).
 */
const asR5Ships = async (first = [], districts = {}, firstBesideSecond = first) => {
  const withDistricts = (all) => Object.fromEntries(Object.entries(all).map(([label, [data, seed]]) => [label, [data, { ...seed, ...districts }]]));
  assert.equal(districtTenancy().claimRequired, true, 'claimRequired is on, as release R5 ships it');
  // Stamped (what the backfill leaves): the decision's reads, then the calls of before, as with R5 off.
  // The three cases of a student who IS on the roster. An ID that is not on the roster is answered differently
  // with claimRequired on; that is a fault found cutting R5, written up with its failing test in
  // slice-patches/r5-fault/ on the lane's branch, and is not pinned here as if it were meant.
  const stamped = Object.fromEntries(Object.entries(withDistricts(await casesIn(CURRENT))).filter(([label]) => !label.startsWith('not on the roster')));
  assert.deepEqual(Object.keys(stamped), ['first time, with the class code', 'again, with the PIN', 'again, a wrong PIN']);
  const [data, seed] = stamped['again, a wrong PIN'];
  const run = await signIn(data, seed);
  assert.deepEqual(run.calls, [...first, `get studentAliases/${STUDENT_ID}`, `get grades/${STUDENT_ID}`, ...BEFORE['again, a wrong PIN'].calls]);
  await todaysDistrict(stamped);
  for (const [label, [caseData, caseSeed]] of Object.entries(stamped)) {
    // eslint-disable-next-line no-await-in-loop
    const each = await signIn(caseData, caseSeed);
    assert.deepEqual(each.calls.slice(0, first.length), first, `${label}: what the wrapper reads first`);
    assert.deepEqual(each.calls.filter((call) => /^(query|get) districts(\/|$)/.test(call)), first, `${label}: the district records are read then, and not again`);
  }
  // A roster record naming none, in a class of the current district: the student's district is their class's
  // (studentRecordFromClass, release R2), so R5 refuses nobody here; they sign in with the calls of before.
  const bare = withDistricts(await cases());
  for (const label of ['first time, with the class code', 'again, with the PIN']) {
    // eslint-disable-next-line no-await-in-loop
    const signedIn = await signIn(...bare[label]);
    assert.ok(String(signedIn.answer.token).includes(CURRENT), `${label}: ${JSON.stringify(signedIn.answer)}`);
  }
  // A class naming none, once a second district is known: refused in the class's words (release R2's refusal, the
  // same with R5 off), having written nothing and touched no sign-in account.
  const { STUDENT_CLASS_HAS_NO_DISTRICT } = createRequire(import.meta.url)('../../functions/lib/districtRequest.js');
  for (const label of ['first time, with the class code', 'again, with the PIN', 'again, a wrong PIN']) {
    const [request, seed] = bare[label];
    const classNamingNone = Object.fromEntries(Object.entries(seed['classes/c1']).filter(([field]) => field !== DISTRICT_FIELD));
    for (const switches of [null, { claimRequired: false }]) {
      const undo = switches ? standInOver(switches) : () => {};
      let refused;
      try {
        // eslint-disable-next-line no-await-in-loop
        refused = await signIn(request, { ...seed, 'classes/c1': classNamingNone, ...SECOND_DISTRICT_ACTIVE });
      } finally { undo(); }
      assert.deepEqual(refused.answer, { refused: `permission-denied: ${STUDENT_CLASS_HAS_NO_DISTRICT}` }, label);
      assert.deepEqual(refused.calls.filter((call) => WRITE.test(call)), [], `${label}: nothing written`);
      assert.deepEqual(refused.auth, [], `${label}: no sign-in account touched`);
      assert.equal(refused.calls[firstBesideSecond.length], `get studentAliases/${STUDENT_ID}`, `${label}: the decision is the first thing it does`);
      assert.deepEqual(refused.calls.slice(0, firstBesideSecond.length), firstBesideSecond, `${label}: after what the wrapper reads first`);
    }
  }
  // While one district is known, a class naming none is that district's: the same answers and calls as a stamped one,
  // and what is written carries the current district.
  const alone = Object.fromEntries(Object.entries(bare).filter(([label]) => !label.startsWith('not on the roster')).map(([label, [request, seed]]) => (
    [label, [request, { ...seed, 'classes/c1': Object.fromEntries(Object.entries(seed['classes/c1']).filter(([field]) => field !== DISTRICT_FIELD)) }]]
  )));
  assert.deepEqual(Object.keys(alone), ['first time, with the class code', 'again, with the PIN', 'again, a wrong PIN']);
  await todaysDistrict(alone);
};

test('AS R5 SHIPPED (claimRequired on; R7\'s switch stood in as off, its undo): a roster record naming the current district signs in with the calls of before; one naming none signs in by its class; a class naming none is refused before anything is written once a second district is known, and is that district\'s while one is', () => (
  withSwitches(BEFORE_R7, () => asR5Ships())));

test('AS SHIPPED (release R7, no switch stood in): the district records are read first (one query; with the current district\'s record active, that record and its policy too); after that every call and every answer is as R5 shipped', async () => {
  assert.equal(districtTenancy(), DISTRICT_TENANCY, 'no switch is stood in');
  assert.equal(DISTRICT_TENANCY.knownDistrictsFromRecords, true);
  const second = [`get districts/${SECOND_DISTRICT}`, `get districts/${SECOND_DISTRICT}/settings/policy`];
  await asR5Ships(['query districts'], {}, ['query districts', ...second]);
  // The current district's record active (what R7's release requires first, for the scheduled jobs): the reader
  // builds its profile from the record and its policy document, two more reads, kept the same minute.
  const current = [`get districts/${CURRENT}`, `get districts/${CURRENT}/settings/policy`];
  await asR5Ships(['query districts', ...current], { [`districts/${CURRENT}`]: { status: 'active', name: 'The current district' } }, ['query districts', ...second, ...current]);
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
    // district, as before. (claimRequired is stood in as off with it: R5's undo comes before R2's.)
    await withSwitches({ stampNewWrites: true, requestDistrictFromAccount: false, claimRequired: false }, async () => {
      const today = await signIn(...all['first time, with the class code']);
      assert.equal(today.after[`studentAliases/${STUDENT_ID}`][DISTRICT_FIELD], CURRENT);
    });
  } finally {
    restore();
  }
});
