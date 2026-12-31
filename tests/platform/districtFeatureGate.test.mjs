// A SWITCHED-OFF FEATURE IS REFUSED BY THE SERVER, NOT ONLY HIDDEN
// (functions/shared/districtFeatureGate.mjs, requireDistrictFeature in
// functions/functionsCommon.js).
//
// The shipped callables are run here, with the Admin SDK's database replaced
// by one that counts every touch and refuses it. Nothing else is stubbed.
// For each function behind a switch:
//   - the district's own profile (every switch on today): the call gets past
//     the switch and reaches the database, as it always has;
//   - a district with the switch off: a signed-in caller is refused with
//     failed-precondition before the database is touched, a caller who is not
//     signed in is still told to sign in, and a scheduled job does nothing;
//   - the switches asked are the caller's district's: a sign-in that names a
//     district the platform does not have is refused before the database is
//     touched, and a callable that leaves its caller out fails loudly.
// And the list cannot fall behind: a deployed function that reads like one of
// these must be listed or excused.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DISTRICT_FEATURE_FUNCTIONS,
  DISTRICT_FEATURE_OFF_MESSAGE,
  DistrictFeatureOffError,
  NOT_BEHIND_A_FEATURE_SWITCH,
  assertDistrictFeatureOn,
  districtFeatureEnabled,
  featureFunctionTableProblems,
  featureOfFunction,
  standInDistrictFeaturesForTest,
} from '../../functions/shared/districtFeatureGate.mjs';
import { DISTRICT_FEATURE_IDS, currentDistrictFeatures } from '../../functions/shared/districtFeatures.mjs';
import { SERVER_ONLY_FEATURES } from '../../functions/shared/districtServerFeatures.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_FIELD, DistrictTenancyError, districtTenancy } from '../../functions/shared/districtTenancy.mjs';
import { listDeployableFunctions } from '../../scripts/lib/functionsInventory.mjs';
import { serverSources } from './helpers/serverCollections.mjs';
import { standInClaimNotRequired, standInOver } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);

// The database every callable below is given: any use is counted and refused.
const touches = { count: 0 };
const REACHED = 'the database was reached';
// One test (Message a family, a stranger's sign-in) needs a database that
// answers, to get as far as the district's channels: `standIn` is that
// database while it is set, and null everywhere else.
let standIn = null;
const reach = (method) => (...args) => {
  if (standIn) return standIn[method](...args);
  touches.count += 1;
  throw new Error(REACHED);
};
const db = Object.fromEntries(['collection', 'collectionGroup', 'doc', 'getAll', 'runTransaction', 'batch', 'bulkWriter', 'recursiveDelete'].map((method) => [method, reach(method)]));

const Module = require('node:module');
const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const adminFirestore = functionsRequire('firebase-admin/firestore');
const loadModule = Module._load;
Module._load = function load(request, ...rest) {
  if (request === 'firebase-admin/firestore') return { ...adminFirestore, getFirestore: () => db };
  return loadModule.call(this, request, ...rest);
};
// The backend as it is deployed: the entry file the Firebase CLI loads
// (functions/package.json "main"), which holds every function, the ones the
// entry files define or replace included.
const backend = functionsRequire('./platformEntry.js');
Module._load = loadModule;
// With requestDistrictFromAccount on (release R2), the request wrapper reads a caller with no label's own record
// (a teacher's staff record, a student's roster row) before the handler runs. It reads through firebase-admin,
// which it loads only then, after the stand-in above is gone. Here it reads through this reader instead: it finds
// no record, so the caller is the current district's (claimRequired is off), as for a record with no district. It is
// the wrapper's read, outside the handler, so it is not counted in `touches`.
const { standInAccountRecordReaderForTest, standInDistrictRecordProblemsForTest, standInDistrictRecordProfilesForTest } = functionsRequire('./lib/districtRequest.js');
const accountRecordReads = [];
const restoreAccountRecordReader = standInAccountRecordReaderForTest(async (place) => { accountRecordReads.push(place); return null; });
test.after(() => restoreAccountRecordReader());
// And, for an administrator and for anyone at the callables asked of everyone, the district of each record the request
// names, and that field alone (functions/lib/administratorDistrict.js; tests/platform/administratorDistrict.test.mjs
// holds the field). The wrapper's read too, before the switch is looked at: every one is recorded, and the test of the
// switched-off callables says exactly which there are.
const { ASKED_OF_EVERYONE, recordsNamed, standInDistrictsReaderForTest } = functionsRequire('./lib/administratorDistrict.js');
const districtsAsked = [];
const restoreDistrictsReader = standInDistrictsReaderForTest(async (places) => { districtsAsked.push(places); return places.map(() => undefined); });
test.after(() => restoreDistrictsReader());
// With knownDistrictsFromRecords on (release R7, as shipped; no switch is stood in for it here), the wrapper reads
// the active district records before each wrapped request, and a scheduled job told no list takes its districts
// from them. They are the wrapper's reads too, through firebase-admin, outside the handler: here they go through
// these readers instead, counted on their own and not in `touches`. The records name the one current district as
// active and valid, which is what R7's release requires first (the readiness report).
const districtRecordReads = { count: 0 };
const restoreRecordProfiles = standInDistrictRecordProfilesForTest(async () => { districtRecordReads.count += 1; return { [resolveDistrictProfile().id]: {} }; });
const restoreRecordProblems = standInDistrictRecordProblemsForTest(async () => []);
test.after(() => { restoreRecordProblems(); restoreRecordProfiles(); });

const TEACHER = 'teacher@example.org';
const teacherAuth = { uid: 'uid-teacher', token: { role: 'teacher', email: TEACHER, email_verified: true } };
const studentAuth = { uid: 'uid-student', token: { role: 'student', studentId: 'u-ada' } };
// The goal callables (studentGoals) are a student's own too.
const STUDENT_CALLABLES = new Set(['getMyTeamsGrades', 'requestMyTeamsSend', 'getMyGoal', 'setMyGoal', 'suggestMyGoals']);
const REPORTS_INSTEAD_OF_FAILING = new Set(['getGoogleClassroomDiagnostics']);
const authFor = (name) => (STUDENT_CALLABLES.has(name) ? studentAuth : teacherAuth);
const DATA = { classId: 'alg1-p3', studentId: 'u-ada', incidentId: 'alg1-p3_tap1', noticeId: 'n1', messageId: 'm1', on: true };

const deployed = new Map(listDeployableFunctions().functions.map((entry) => [entry.name, entry.trigger]));
const listed = Object.entries(DISTRICT_FEATURE_FUNCTIONS).flatMap(([feature, names]) => names.map((name) => ({ feature, name })));
// A switch only the server reads is off for the current district (it is the owner's to turn on per district), so
// its callables are held by a test of their own, below; the others are on for it.
const callables = listed.filter(({ feature, name }) => !SERVER_ONLY_FEATURES[feature] && deployed.get(name) === 'callable');
const serverOnlyCallables = listed.filter(({ feature, name }) => SERVER_ONLY_FEATURES[feature] && deployed.get(name) === 'callable');
const scheduled = listed.filter(({ feature, name }) => !SERVER_ONLY_FEATURES[feature] && deployed.get(name) === 'schedule');

const outcome = async (run) => {
  touches.count = 0;
  try {
    await run();
    return { error: null, touches: touches.count };
  } catch (error) {
    return { error, touches: touches.count };
  }
};
const withSwitches = async (features, run) => {
  const restore = standInDistrictFeaturesForTest(features);
  try {
    return await run();
  } finally {
    restore();
  }
};
const allOnExcept = (feature) => ({ ...Object.fromEntries(DISTRICT_FEATURE_IDS.map((id) => [id, true])), [feature]: false });
// A switch the district's own profile leaves off (recommendations, until the
// owner turns it on): with the district's own switches its callables are
// refused before the database; the checks that a callable gets past its switch
// run with the district's own switches and that one turned on.
const ownSwitchOn = (name) => currentDistrictFeatures()[featureOfFunction(name)] === true;
const withOwnSwitchesAndItsOwnOn = (name, run) => (ownSwitchOn(name)
  ? run()
  : withSwitches({ ...currentDistrictFeatures(), [featureOfFunction(name)]: true }, run));

// proposeTeachingSettings has a second switch, the platform's, off as shipped (TEACHING_SETTINGS_AI): on in this file, so
// the district's is what is measured. The callable asks the district's first (teachingSettingsAi.test.mjs).
for (const name of ['__TEACHING_SETTINGS__', '__TEACHING_SETTINGS_AI__']) globalThis[name] = true;

test('the switch: on passes, off refuses with failed-precondition, and an unknown switch is a programming error', async () => {
  DISTRICT_FEATURE_IDS.forEach((feature) => {
    assert.equal(districtFeatureEnabled(feature), currentDistrictFeatures()[feature] === true, feature);
  });
  await withSwitches({ gradebookSync: true }, () => {
    assert.equal(districtFeatureEnabled('gradebookSync'), true);
    assert.doesNotThrow(() => assertDistrictFeatureOn('gradebookSync'));
    // A switch a district does not mention is off.
    assert.equal(districtFeatureEnabled('disciplineTracker'), false);
    assert.throws(() => assertDistrictFeatureOn('disciplineTracker'), (error) => error instanceof DistrictFeatureOffError
      && error.code === 'failed-precondition' && error.feature === 'disciplineTracker' && error.message === DISTRICT_FEATURE_OFF_MESSAGE);
    // Only `true` is on.
  });
  await withSwitches({ gradebookSync: 'yes' }, () => assert.equal(districtFeatureEnabled('gradebookSync'), false));
  assert.throws(() => assertDistrictFeatureOn('gradbookSync'), (error) => !(error instanceof DistrictFeatureOffError) && /Unknown feature switch/.test(error.message));
  // The stand-in ends when its undo is called: the district's own switches answer again.
  const restore = standInDistrictFeaturesForTest({});
  assert.equal(districtFeatureEnabled('familyMessaging'), false);
  restore();
  assert.equal(districtFeatureEnabled('familyMessaging'), currentDistrictFeatures().familyMessaging === true);
  assert.doesNotMatch(DISTRICT_FEATURE_OFF_MESSAGE, /teams|schoolstatus/i, 'the refusal names no district system');
});

test('the table is well formed, and a malformed one is reported', () => {
  assert.deepEqual(featureFunctionTableProblems(), []);
  const features = { a: {}, b: {} };
  assert.deepEqual(featureFunctionTableProblems({ a: ['one'], b: [] }, features), []);
  assert.match(featureFunctionTableProblems({ a: ['one'] }, features).join('\n'), /the feature b has no list of functions/);
  assert.match(featureFunctionTableProblems({ a: ['one'], b: ['one'] }, features).join('\n'), /one is listed under a and b/);
  assert.match(featureFunctionTableProblems({ a: [], b: [], c: [] }, features).join('\n'), /c is not a feature switch/);
  assert.equal(featureOfFunction('teamsSyncStep'), 'gradebookSync');
  assert.equal(featureOfFunction('queueFamilyMessages'), 'familyMessaging');
  assert.equal(featureOfFunction('saveClass'), null);
});

test('every function in the table is deployed, and is a callable or a scheduled job', () => {
  assert.ok(callables.length >= 65 && scheduled.length === 6, `the table and the deployed inventory were both read (${callables.length} callables, ${scheduled.length} scheduled jobs)`);
  listed.forEach(({ name }) => {
    assert.ok(['callable', 'schedule'].includes(deployed.get(name)), `${name} is listed behind a switch but is ${deployed.get(name) || 'not deployed'}`);
    assert.equal(typeof backend[name]?.run, 'function', `${name} is exported by the modules this test runs`);
  });
});

test('a deployed function that reads like a district feature is behind a switch, or says why it is not', () => {
  const looksLikeOne = /teams|discipline|conduct|famil|notice|principalreport|withai|withgemini|assignmentai|classroom|google|launch|oauth/i;
  const unlisted = (names, table, excused) => names.filter((name) => looksLikeOne.test(name) && !Object.values(table).some((list) => list.includes(name)) && !String(excused[name] ?? '').trim());
  assert.deepEqual(unlisted([...deployed.keys()], DISTRICT_FEATURE_FUNCTIONS, NOT_BEHIND_A_FEATURE_SWITCH), [],
    'add the function to DISTRICT_FEATURE_FUNCTIONS (and requireDistrictFeature to it), or to NOT_BEHIND_A_FEATURE_SWITCH with the reason');
  // The check reports a new one, and an excuse with no reason does not count.
  assert.deepEqual(unlisted(['saveClass', 'familyOutreach', 'getTeamsThing'], { x: ['getTeamsThing'] }, {}), ['familyOutreach']);
  assert.deepEqual(unlisted(['familyOutreach'], {}, { familyOutreach: ' ' }), ['familyOutreach']);
  assert.deepEqual(unlisted(['familyOutreach'], {}, { familyOutreach: 'Because.' }), []);
  // A function that calls an outside AI service reads like one too.
  assert.deepEqual(unlisted(['draftFeedbackWithAI', 'assignmentAiSelfTest', 'saveClass'], {}, {}), ['draftFeedbackWithAI', 'assignmentAiSelfTest']);
  // Every excuse is for a function that exists and is not also listed.
  Object.keys(NOT_BEHIND_A_FEATURE_SWITCH).forEach((name) => {
    assert.ok(deployed.has(name), `${name} is excused but not deployed`);
    assert.equal(featureOfFunction(name), null, `${name} is both listed and excused`);
  });
});

test('with the district\'s own switches, every callable behind one gets past it and reaches the database', async () => {
  for (const { name } of callables) {
    if (!ownSwitchOn(name)) {
      const off = await outcome(() => backend[name].run({ auth: authFor(name), data: DATA }));
      assert.equal(off.error?.message, DISTRICT_FEATURE_OFF_MESSAGE, `${name} is refused while the district leaves its switch off`);
      assert.equal(off.touches, 0, `${name} read or wrote with its switch off`);
    }
    const result = await withOwnSwitchesAndItsOwnOn(name, () => outcome(() => backend[name].run({ auth: authFor(name), data: DATA })));
    // (One reports what it finds instead of failing: the connection check lists a refusing database among its problems.)
    if (REPORTS_INSTEAD_OF_FAILING.has(name)) {
      assert.equal(result.error, null, name);
      assert.ok(result.touches > 0, `${name} went on to its own work`);
      continue;
    }
    assert.ok(result.error, `${name} cannot finish against a database that refuses`);
    assert.notEqual(result.error.message, DISTRICT_FEATURE_OFF_MESSAGE, `${name} is not refused for the current district`);
    // (Two are for the root administrator alone, and say so to this teacher.)
    assert.ok(result.touches > 0 || ['invalid-argument', 'permission-denied'].includes(result.error.code), `${name} went on to its own work (${result.error.message})`);
  }
  // The wrapper asked for the callers' own records (switch on as shipped), through the reader above.
  assert.ok(accountRecordReads.includes(`teacherDirectory/${TEACHER}`), 'the teacher\'s staff record');
  assert.ok(accountRecordReads.includes('grades/u-ada'), 'the student\'s roster row');
});

test('with its switch off, every callable refuses a signed-in caller before the database is touched', async () => {
  for (const { feature, name } of callables) {
    districtsAsked.length = 0;
    const result = await withSwitches(allOnExcept(feature), () => outcome(() => backend[name].run({ auth: authFor(name), data: DATA })));
    // One read of the named records' districts at the callables asked of everyone (R2 on); not one anywhere else.
    const asked = districtTenancy().requestDistrictFromAccount && ASKED_OF_EVERYONE.includes(name) ? [recordsNamed(DATA)] : [];
    assert.deepEqual(districtsAsked, asked, `${name}: the districts asked for before its switch`);
    assert.equal(result.error?.code, 'failed-precondition', `${name} (${feature}): ${result.error?.message}`);
    assert.equal(result.error.message, DISTRICT_FEATURE_OFF_MESSAGE, name);
    assert.equal(result.error.constructor.name, 'HttpsError', `${name} answers as a callable does`);
    // The refusal says it is the district's switch, and which: a screen draws without the feature instead of reporting a failure.
    assert.deepEqual(result.error.details, { districtFeatureOff: feature }, name);
    assert.equal(result.touches, 0, `${name} read or wrote before it checked its switch`);
  }
});

test('only its own switch refuses a callable: with every other switch off it still gets past', async () => {
  for (const { feature, name } of callables) {
    const onlyThis = Object.fromEntries(DISTRICT_FEATURE_IDS.map((id) => [id, id === feature]));
    // The gradebook connector's module is behind gradebookSync whoever loads it.
    if (feature !== 'gradebookSync') onlyThis.gradebookSync = true;
    const result = await withSwitches(onlyThis, () => outcome(() => backend[name].run({ auth: authFor(name), data: DATA })));
    assert.notEqual(result.error?.message, DISTRICT_FEATURE_OFF_MESSAGE, `${name} is behind ${feature} alone`);
  }
});

test('with its switch off, a caller who is not signed in is still told to sign in, and the wrong role is still refused as the wrong role', async () => {
  for (const { feature, name } of callables) {
    const anonymous = await withSwitches(allOnExcept(feature), () => outcome(() => backend[name].run({ data: DATA })));
    assert.equal(anonymous.error?.code, 'unauthenticated', `${name}: ${anonymous.error?.message}`);
    assert.equal(anonymous.touches, 0, name);
    const wrongRole = STUDENT_CALLABLES.has(name) ? teacherAuth : studentAuth;
    const refused = await withSwitches(allOnExcept(feature), () => outcome(() => backend[name].run({ auth: wrongRole, data: DATA })));
    assert.equal(refused.error?.code, 'permission-denied', `${name}: ${refused.error?.message}`);
  }
});

test('a scheduled job behind a switch does nothing when it is off, and its work when it is on', async () => {
  for (const { feature, name } of scheduled) {
    const off = await withSwitches(allOnExcept(feature), () => outcome(() => backend[name].run({ scheduleTime: new Date().toISOString() })));
    assert.equal(off.error, null, `${name} ends quietly: ${off.error?.message}`);
    assert.equal(off.touches, 0, `${name} touched the database with its switch off`);
    const on = await outcome(() => backend[name].run({ scheduleTime: new Date().toISOString() }));
    assert.ok(on.touches > 0, `${name} does its work for the current district`);
    assert.equal(on.error?.message, REACHED, name);
  }
  // What release R7 changed here, measured: a job told no list asks the district records which districts to run
  // for BEFORE its pass, so before its feature switch is asked. With its switch off it still ends quietly and its
  // own work touches nothing; the wrapper's read of the records is made all the same.
  for (const { feature, name } of scheduled) {
    districtRecordReads.count = 0;
    const off = await withSwitches(allOnExcept(feature), () => outcome(() => backend[name].run({ scheduleTime: new Date().toISOString() })));
    assert.deepEqual([off.error, off.touches], [null, 0], name);
    assert.ok(districtRecordReads.count >= 1, `${name}: as shipped (R7) the district records are read before the pass`);
    // R7's undo (the switch stood in as off, by name): no read of the records at all, as before R7.
    const restore = standInOver({ knownDistrictsFromRecords: false });
    try {
      districtRecordReads.count = 0;
      const before = await withSwitches(allOnExcept(feature), () => outcome(() => backend[name].run({ scheduleTime: new Date().toISOString() })));
      assert.deepEqual([before.error, before.touches, districtRecordReads.count], [null, 0, 0], `${name}, with R7 off`);
    } finally {
      restore();
    }
  }
});

// WHOSE SWITCHES: THE CALLER'S DISTRICT'S (priorities item 29).
// The check reads the district from the sign-in, as the stamp does
// (districtTenancy.mjs callerDistrictId). One district has a profile today,
// so what can be shown is: a caller of that district is answered with its
// switches, with or without the claim; a sign-in that names any other
// district is refused, never answered with the current district's switches;
// and no callable can leave its caller out. That a second district is
// answered with ITS switches is owed to the synthetic second district
// (priorities), which is the first time there are two profiles to tell apart.
const CURRENT = resolveDistrictProfile().id;
const withClaim = (auth, district) => ({ ...auth, token: { ...auth.token, [DISTRICT_FIELD]: district } });
const NOT_ASSIGNED = 'This account is not assigned to a district.';

test('the check answers a caller of the current district the same with the claim as without it', () => {
  for (const feature of DISTRICT_FEATURE_IDS) {
    const expected = currentDistrictFeatures()[feature] === true;
    assert.equal(districtFeatureEnabled(feature, teacherAuth), expected, `${feature}, no claim`);
    assert.equal(districtFeatureEnabled(feature, withClaim(teacherAuth, CURRENT)), expected, `${feature}, claimed`);
    assert.equal(districtFeatureEnabled(feature, null), expected, `${feature}, no caller (a scheduled job)`);
  }
});

test('as shipped (release R5, claimRequired on): the check answers a caller who carries the claim as before, and refuses one with no claim outside any request', () => {
  const restore = standInOver({ claimRequired: true });
  try {
    for (const feature of DISTRICT_FEATURE_IDS) {
      const expected = currentDistrictFeatures()[feature] === true;
      assert.equal(districtFeatureEnabled(feature, withClaim(teacherAuth, CURRENT)), expected, `${feature}, claimed`);
      // No claim, and no request to say the district (a callable's wrapper reads the caller's own record; a job runs
      // inside its district's pass): there is nothing to decide from.
      for (const auth of [teacherAuth, null]) {
        assert.throws(() => districtFeatureEnabled(feature, auth), (error) => error instanceof DistrictTenancyError && error.code === 'permission-denied' && error.message === NOT_ASSIGNED, feature);
      }
    }
  } finally { restore(); }
});

test('a sign-in that names a district the platform does not have is refused, and never read as the current district', async () => {
  for (const claim of ['tx-nowhere', '', 7, {}, ['x'], `${CURRENT} `, CURRENT.toUpperCase()]) {
    const refusedAs = (run) => assert.throws(run, (error) => error instanceof DistrictTenancyError && error.code === 'permission-denied' && error.message === NOT_ASSIGNED, `claim ${JSON.stringify(claim)}`);
    refusedAs(() => districtFeatureEnabled('gradebookSync', withClaim(teacherAuth, claim)));
    refusedAs(() => assertDistrictFeatureOn('gradebookSync', withClaim(teacherAuth, claim)));
    // A test's stand-in switches do not get a stranger past either.
    await withSwitches(allOnExcept('disciplineTracker'), () => refusedAs(() => districtFeatureEnabled('gradebookSync', withClaim(teacherAuth, claim))));
  }
  // An unknown feature is still a programming error, whoever asks.
  assert.throws(() => districtFeatureEnabled('gradbookSync', withClaim(teacherAuth, CURRENT)), /Unknown feature switch/);
});

test('a switch only the server reads is off for the current district; its callables refuse until the district\'s profile turns it on, and ask whose district it is first', async () => {
  assert.ok(serverOnlyCallables.length >= 1, 'startLessonImport is behind aiLessonImport');
  assert.equal(resolveDistrictProfile().features.aiLessonImport, false, 'the current district (tx-desoto) has it off');
  for (const { feature, name } of serverOnlyCallables) {
    assert.equal(districtFeatureEnabled(feature), false, `${feature} is off for the current district`);
    // Off (the district's own switches): refused with the district's words, before the database is touched.
    const off = await outcome(() => backend[name].run({ auth: authFor(name), data: DATA }));
    assert.equal(off.error?.code, 'failed-precondition', `${name}: ${off.error?.message}`);
    assert.equal(off.error.message, DISTRICT_FEATURE_OFF_MESSAGE, name);
    assert.deepEqual(off.error.details, { districtFeatureOff: feature }, name);
    assert.equal(off.touches, 0, `${name} read or wrote before it checked its switch`);
    // On (a profile that says true): the callable goes on to its own work, which the refusing database then stops.
    const on = await withSwitches({ [feature]: true }, () => outcome(() => backend[name].run({ auth: authFor(name), data: { ...DATA, course: 'algebra1', kind: 'classwork', contentType: 'application/pdf', sizeBytes: 1000, fileName: 'a.pdf' } })));
    assert.notEqual(on.error?.message, DISTRICT_FEATURE_OFF_MESSAGE, name);
    assert.ok(on.touches > 0, `${name} went on to its own work (${on.error?.message})`);
    // Who you are comes first: a stranger's sign-in is refused as not assigned, switch on or off.
    for (const switches of [null, { [feature]: true }]) {
      const stranger = await withSwitches(switches, () => outcome(() => backend[name].run({ auth: withClaim(authFor(name), 'tx-nowhere'), data: DATA })));
      assert.equal(stranger.error?.message, NOT_ASSIGNED, name);
      assert.equal(stranger.touches, 0, name);
    }
    // Not signed in is told to sign in; a student is the wrong role: both before the switch.
    assert.equal((await outcome(() => backend[name].run({ auth: null, data: DATA }))).error?.code, 'unauthenticated', name);
    assert.equal((await outcome(() => backend[name].run({ auth: studentAuth, data: DATA }))).error?.code, 'permission-denied', name);
  }
});

test('every callable behind a switch asks for its caller\'s district: a stranger\'s sign-in is refused before the database is touched, a claimed one goes on', async () => {
  for (const { name } of callables) {
    const stranger = await outcome(() => backend[name].run({ auth: withClaim(authFor(name), 'tx-nowhere'), data: DATA }));
    assert.equal(stranger.error?.code, 'permission-denied', `${name}: ${stranger.error?.message}`);
    assert.equal(stranger.error.message, NOT_ASSIGNED, name);
    assert.equal(stranger.error.constructor.name, 'HttpsError', `${name} answers as a callable does`);
    assert.equal(stranger.touches, 0, `${name} read or wrote before it asked whose district`);
    // The same with the switch off: who you are comes before what your district has.
    const strangerOff = await withSwitches(allOnExcept(featureOfFunction(name)), () => outcome(() => backend[name].run({ auth: withClaim(authFor(name), 'tx-nowhere'), data: DATA })));
    assert.equal(strangerOff.error?.message, NOT_ASSIGNED, name);
    const claimed = await withOwnSwitchesAndItsOwnOn(name, () => outcome(() => backend[name].run({ auth: withClaim(authFor(name), CURRENT), data: DATA })));
    assert.notEqual(claimed.error?.message, NOT_ASSIGNED, name);
    assert.notEqual(claimed.error?.message, DISTRICT_FEATURE_OFF_MESSAGE, name);
    assert.ok(claimed.touches > 0 || ['invalid-argument', 'permission-denied'].includes(claimed.error?.code), `${name} went on to its own work (${claimed.error?.message})`);
  }
});

test('a callable cannot leave its caller out of the check: without one it fails loudly, switch on or off', async () => {
  const common = functionsRequire('./functionsCommon.js');
  await assert.rejects(() => common.requireDistrictFeature('gradebookSync'), /needs the caller: pass request\.auth/);
  await assert.rejects(() => common.requireDistrictFeature('gradebookSync', null), /needs the caller/);
  await withSwitches(allOnExcept('gradebookSync'), () => assert.rejects(() => common.requireDistrictFeature('gradebookSync'), /needs the caller/));
  await assert.doesNotReject(() => common.requireDistrictFeature('gradebookSync', teacherAuth));
  // The quiet question a scheduled job asks needs none, and a stranger's sign-in is refused there as a callable refuses.
  assert.equal(await common.districtFeatureEnabled('gradebookSync'), true);
  await assert.rejects(() => common.districtFeatureEnabled('gradebookSync', withClaim(teacherAuth, 'tx-nowhere')), (error) => error.constructor.name === 'HttpsError' && error.code === 'permission-denied');
});

// Some callables cannot be run past their first read here (the database
// refuses), so a caller left out further down would only fail in production.
// This reads the code instead: every call of the check, and of the two
// loaders that make it, is handed the caller.
test('no call of the switch check, or of a loader that makes it, leaves the caller out (read from the code)', () => {
  const sources = serverSources().filter(({ path: file }) => file.startsWith('functions/') && !file.startsWith('functions/shared/districtFeatureGate'));
  const callsOf = (code, name) => [...code.matchAll(new RegExp(`(?<![\\w.])${name}\\(([^()]*(?:\\([^()]*\\))?[^()]*)\\)`, 'g'))].map((match) => match[1].trim());
  const wrong = [];
  let checks = 0;
  for (const { path: file, code } of sources) {
    for (const args of callsOf(code, 'requireDistrictFeature')) {
      if (/^feature, auth$/.test(args) || args.includes('${')) continue; // its own declaration, and the sentence it fails with
      checks += 1;
      if (!/^(["'])\w+\1, (?:request\.)?auth$/.test(args)) wrong.push(`${file}: requireDistrictFeature(${args})`);
    }
    for (const loader of ['teamsSyncServer', 'myTeamsGradesModulesLoaded']) {
      for (const args of callsOf(code, loader)) {
        checks += 1;
        if (args !== 'request.auth') wrong.push(`${file}: ${loader}(${args})`);
      }
    }
  }
  assert.ok(checks >= 45, `the scan found the calls (${checks})`);
  assert.deepEqual(wrong, [], 'hand the check its caller: request.auth');
  // The scan sees a caller left out, a made-up one, and a loader called bare.
  const made = 'await requireDistrictFeature("gradebookSync");\nawait requireDistrictFeature("gradebookSync", { uid });\nawait requireDistrictFeature("gradebookSync", request.auth);\nconst m = await teamsSyncServer();';
  assert.deepEqual(callsOf(made, 'requireDistrictFeature'), ['"gradebookSync"', '"gradebookSync", { uid }', '"gradebookSync", request.auth']);
  assert.deepEqual(callsOf(made, 'teamsSyncServer'), ['']);
});

test('publishing an assignment: a teacher in a district with no LMS is refused before the assignment is read to choose how to publish it', async () => {
  // The deployed publish callable first reads the assignment to decide between
  // one post and a post per section. That read is not for a district with no LMS.
  const data = { ...DATA, assignmentId: 'a1', courseIds: ['c1'] };
  for (const name of ['publishAssignmentToClassrooms', 'forceRepublishAssignmentToClassrooms']) {
    const off = await withSwitches(allOnExcept('lmsSync'), () => outcome(() => backend[name].run({ auth: teacherAuth, data })));
    assert.equal(off.error?.message, DISTRICT_FEATURE_OFF_MESSAGE, name);
    assert.equal(off.touches, 0, `${name} read before it asked the switch`);
    // A split-section request goes to the section handlers, which ask the switch too.
    const split = await withSwitches(allOnExcept('lmsSync'), () => outcome(() => backend[name].run({ auth: teacherAuth, data: { ...data, sectionKeys: ['practice'] } })));
    assert.equal(split.error?.message, DISTRICT_FEATURE_OFF_MESSAGE, `${name}, by section`);
    assert.equal(split.touches, 0, name);
    // The current district: on to its own work.
    const on = await outcome(() => backend[name].run({ auth: teacherAuth, data }));
    assert.notEqual(on.error?.message, DISTRICT_FEATURE_OFF_MESSAGE, name);
    assert.ok(on.touches > 0, `${name} went on to its own work`);
  }
});

// "MESSAGE A FAMILY" IS CORE; ITS TEXT CHANNEL IS THE DISTRICT'S.
// familyOutreach is excused from the table (NOT_BEHIND_A_FEATURE_SWITCH): an
// email leaves from the teacher's own mail. A text rides the district's
// messaging system, so that one part is behind familyMessaging.
const outreach = (action, extra = {}) => backend.familyOutreach.run({ auth: teacherAuth, data: { ...DATA, action, messages: [{ studentId: 'u-ada', body: 'Hello.' }], ...extra } });

test('Message a family: with family messaging off a text is refused before the database is touched; every other action goes on as before', async () => {
  const off = await withSwitches(allOnExcept('familyMessaging'), () => outcome(() => outreach('sendTexts')));
  assert.equal(off.error?.code, 'failed-precondition', off.error?.message);
  assert.equal(off.error.message, DISTRICT_FEATURE_OFF_MESSAGE);
  assert.equal(off.touches, 0, 'a text was refused only after a read');
  // Signed out, the caller is told to sign in, not about a district's switches.
  const anonymous = await withSwitches(allOnExcept('familyMessaging'), () => outcome(() => backend.familyOutreach.run({ data: { ...DATA, action: 'sendTexts' } })));
  assert.equal(anonymous.error?.code, 'unauthenticated');
  for (const action of ['open', 'messages', 'saveSettings', 'draft', 'logEmail']) {
    const result = await withSwitches(allOnExcept('familyMessaging'), () => outcome(() => outreach(action, { settings: { signName: 'Ms. A' } })));
    assert.notEqual(result.error?.message, DISTRICT_FEATURE_OFF_MESSAGE, `${action} needs no district messaging system`);
    assert.ok(result.touches > 0, `${action} went on to its own work`);
  }
  // The current district has it on: a text reaches its own work.
  const on = await outcome(() => outreach('sendTexts'));
  assert.notEqual(on.error?.message, DISTRICT_FEATURE_OFF_MESSAGE);
  assert.ok(on.touches > 0);
  // Only its own switch: every other one off changes nothing for a text.
  const others = await withSwitches({ familyMessaging: true }, () => outcome(() => outreach('sendTexts')));
  assert.notEqual(others.error?.message, DISTRICT_FEATURE_OFF_MESSAGE);
});

test('Message a family: the text channel asks whose district it is, so a stranger\'s sign-in is refused wherever the channels are read', async () => {
  const stranger = { ...teacherAuth, token: { ...teacherAuth.token, [DISTRICT_FIELD]: 'tx-nowhere' } };
  const texts = await outcome(() => backend.familyOutreach.run({ auth: stranger, data: { ...DATA, action: 'sendTexts', messages: [{ studentId: 'u-ada', body: 'Hello.' }] } }));
  assert.equal(texts.error?.code, 'permission-denied', texts.error?.message);
  assert.equal(texts.error.message, NOT_ASSIGNED);
  assert.equal(texts.touches, 0);
  const outreachLib = functionsRequire('./lib/familyOutreach.js');
  const empty = { exists: false, data: () => undefined, docs: [], empty: true, size: 0, forEach: () => {} };
  const query = { where: () => query, orderBy: () => query, limit: () => query, select: () => query, get: async () => empty, doc: () => ({ get: async () => empty, collection: () => query }) };
  const emptyDb = { collection: () => query, getAll: async () => [] };
  await assert.rejects(() => outreachLib.openOutreach({ auth: stranger, db: emptyDb, teacherEmail: TEACHER, nowMs: Date.UTC(2026, 11, 9, 18) }), (error) => error.name === 'DistrictTenancyError');
  const claimed = await outreachLib.openOutreach({ auth: withClaim(teacherAuth, CURRENT), db: emptyDb, teacherEmail: TEACHER, nowMs: Date.UTC(2026, 11, 9, 18) });
  assert.deepEqual(claimed.district.channels.map((channel) => channel.id), ['text', 'email']);
  // Every part of the library that reads the channels asks with the caller it was handed.
  const isTenancyRefusal = (error) => error.name === 'DistrictTenancyError' && error.message === NOT_ASSIGNED;
  const common = { auth: stranger, db: emptyDb, teacherEmail: TEACHER, classId: 'alg1-p3', classData: { teacherOfRecord: TEACHER }, nowMs: Date.UTC(2026, 11, 9, 18), now: Date.UTC(2026, 11, 9, 18) };
  await assert.rejects(() => outreachLib.draftOutreach({ ...common, studentIds: ['u-ada'], purpose: 'checkIn', loadPlan: async () => null }), isTenancyRefusal, 'draft');
  await assert.rejects(() => outreachLib.sendOutreachTexts({ ...common, messages: [{ studentId: 'u-ada', body: 'Hello.' }] }), isTenancyRefusal, 'texts');
  await assert.rejects(() => outreachLib.logOutreachEmail({ ...common, studentId: 'u-ada', subject: 'Hello', body: 'Hello.', serverTimestamp: () => 0 }), isTenancyRefusal, 'an email logged');
  // And the callable hands the library its caller, and answers as a callable does:
  // against a database that answers (the class is the caller's), a stranger's
  // sign-in is refused at the channels for opening, drafting and logging an email.
  const classDoc = { exists: true, id: 'alg1-p3', data: () => ({ teacherOfRecord: TEACHER, classId: 'alg1-p3' }) };
  const answering = { ...emptyDb, collection: (name) => ({ ...query, doc: () => ({ get: async () => (name === 'classes' ? classDoc : empty) }) }), doc: () => ({ get: async () => empty, collection: () => query }) };
  standIn = answering;
  try {
    for (const [action, extra] of [['open', {}], ['draft', { studentIds: ['u-ada'], purpose: 'checkIn' }], ['logEmail', { message: { studentId: 'u-ada', subject: 'Hello', body: 'Hello.' } }]]) {
      const refused = await outcome(() => backend.familyOutreach.run({ auth: stranger, data: { ...DATA, action, ...extra } }));
      assert.equal(refused.error?.constructor.name, 'HttpsError', `${action}: ${refused.error?.message}`);
      assert.equal(refused.error.code, 'permission-denied', action);
      assert.equal(refused.error.message, NOT_ASSIGNED, action);
    }
  } finally {
    standIn = null;
  }
});

test('Message a family: a district without family messaging is offered email and no text channel; the current district is offered both', async () => {
  const outreachLib = functionsRequire('./lib/familyOutreach.js');
  // An empty database: every document is missing and every query is empty.
  const empty = { exists: false, data: () => undefined, docs: [], empty: true, size: 0, forEach: () => {} };
  const query = { where: () => query, orderBy: () => query, limit: () => query, select: () => query, get: async () => empty, doc: () => ({ get: async () => empty, collection: () => query }) };
  const emptyDb = { collection: () => query, getAll: async () => [] };
  const channelsOf = async () => (await outreachLib.openOutreach({ db: emptyDb, teacherEmail: TEACHER, nowMs: Date.UTC(2026, 11, 9, 18) })).district.channels.map((channel) => channel.id);
  assert.deepEqual(await channelsOf(), ['text', 'email']);
  assert.deepEqual(await withSwitches(allOnExcept('familyMessaging'), channelsOf), ['email']);
  assert.deepEqual(await withSwitches({ familyMessaging: true }, channelsOf), ['text', 'email']);
});
