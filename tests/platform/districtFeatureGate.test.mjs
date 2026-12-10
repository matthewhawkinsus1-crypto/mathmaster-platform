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
//     signed in is still told to sign in, and a scheduled job does nothing.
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
import { listDeployableFunctions } from '../../scripts/lib/functionsInventory.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);

// The database every callable below is given: any use is counted and refused.
const touches = { count: 0 };
const REACHED = 'the database was reached';
const reach = () => { touches.count += 1; throw new Error(REACHED); };
const db = { collection: reach, collectionGroup: reach, doc: reach, getAll: reach, runTransaction: reach, batch: reach, bulkWriter: reach, recursiveDelete: reach };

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

const TEACHER = 'teacher@example.org';
const teacherAuth = { uid: 'uid-teacher', token: { role: 'teacher', email: TEACHER, email_verified: true } };
const studentAuth = { uid: 'uid-student', token: { role: 'student', studentId: 'u-ada' } };
const STUDENT_CALLABLES = new Set(['getMyTeamsGrades', 'requestMyTeamsSend']);
const REPORTS_INSTEAD_OF_FAILING = new Set(['getGoogleClassroomDiagnostics']);
const authFor = (name) => (STUDENT_CALLABLES.has(name) ? studentAuth : teacherAuth);
const DATA = { classId: 'alg1-p3', studentId: 'u-ada', incidentId: 'alg1-p3_tap1', noticeId: 'n1', messageId: 'm1', on: true };

const deployed = new Map(listDeployableFunctions().functions.map((entry) => [entry.name, entry.trigger]));
const listed = Object.entries(DISTRICT_FEATURE_FUNCTIONS).flatMap(([feature, names]) => names.map((name) => ({ feature, name })));
const callables = listed.filter(({ name }) => deployed.get(name) === 'callable');
const scheduled = listed.filter(({ name }) => deployed.get(name) === 'schedule');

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
    const result = await outcome(() => backend[name].run({ auth: authFor(name), data: DATA }));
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
});

test('with its switch off, every callable refuses a signed-in caller before the database is touched', async () => {
  for (const { feature, name } of callables) {
    const result = await withSwitches(allOnExcept(feature), () => outcome(() => backend[name].run({ auth: authFor(name), data: DATA })));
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

test('Message a family: a district without family messaging is offered email and no text channel; the current district is offered both', async () => {
  const outreachLib = functionsRequire('./lib/familyOutreach.js');
  // An empty database: every document is missing and every query is empty.
  const empty = { exists: false, data: () => undefined, docs: [], empty: true, size: 0, forEach: () => {} };
  const query = { where: () => query, orderBy: () => query, limit: () => query, select: () => query, get: async () => empty, doc: () => ({ get: async () => empty }) };
  const emptyDb = { collection: () => query, getAll: async () => [] };
  const channelsOf = async () => (await outreachLib.openOutreach({ db: emptyDb, teacherEmail: TEACHER, nowMs: Date.UTC(2026, 11, 9, 18) })).district.channels.map((channel) => channel.id);
  assert.deepEqual(await channelsOf(), ['text', 'email']);
  assert.deepEqual(await withSwitches(allOnExcept('familyMessaging'), channelsOf), ['email']);
  assert.deepEqual(await withSwitches({ familyMessaging: true }, channelsOf), ['text', 'email']);
});
