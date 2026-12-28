// classroomFunctions.js's oauthCallback UNDER ITS WRAPPER (functions/lib/districtHttpRequest.js;
// the lead's GO of 2026-12-11): an http function, run as a request whose district is not known
// until it reads the OAuth state, and settled from that state (piece 3's rule,
// settleRequestDistrictFromRecord, behind requestDistrictFromAccount, on since release R2).
//
// R2'S SWITCHES STOOD IN AS OFF (as before R2): run wrapped and as it was, on the same seven
// cases, the whole database, the response, the log, the sign-in service and every call to Google
// compared, and every database touch made as a request of oauthCallback with district null.
//
// THE SWITCH ON (requestDistrictFromAccount and stampNewWrites, a second district stood in):
// the teacher's tokens are written in the state's district; a state naming a district the
// platform does not have is refused before Google is called, the state still used up.
// Unwrapped, the same district-B state writes district A's stamp: the finding the wrap fixes.
//
// AS SHIPPED (R2 on, one district): each of the seven cases also run wrapped with R2's switches as shipped;
// the last test pins what differs.

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

import { DISTRICT_FIELD, standInDistrictProfilesForTest } from '../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';
import { documentDb, httpFunction, loadFunctionsModule, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { AS_SHIPPED_DIFFERENCES, AS_SHIPPED_RUNS, asShippedSummaryOf, besideClaimRequired, compareCase, standInR2SwitchesOff, standInSwitches, expectClaimRequiredFindings, expectFromRecordsFindings } from './helpers/wrappedFunctionsProof.mjs';

// "Exactly as before" is the module before R2: R2's two switches (issueDistrictClaim, requestDistrictFromAccount)
// stood in as off for every test here, whatever ships. Each case is also run once more, wrapped, with them as
// shipped; the last test pins what that changes (wrappedFunctionsProof.mjs AS_SHIPPED_DIFFERENCES).
let restoreR2Switches = () => {};
before(() => { restoreR2Switches = standInR2SwitchesOff(); });
after(() => { restoreR2Switches(); });

Object.assign(process.env, {
  GOOGLE_OAUTH_CLIENT_ID: 'test-client-id',
  GOOGLE_OAUTH_CLIENT_SECRET: 'test-client-secret',
  GOOGLE_OAUTH_REDIRECT_URI: 'https://functions.example.test/oauthCallback',
});

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const NAME = 'oauthCallback';
const OTHER = 'rehearsal-b';
const STATE = 'aa11bb22cc33dd44ee55ff6677889900';
const TEACHER_UID = 'teacher-uid-1';

// Google: every code exchanged and every account looked up, recorded (no network).
const google = [];
const STAND_INS = {
  './lib/classroom': (real) => ({
    ...real,
    exchangeCodeForTokens: async (code) => { google.push(`exchange ${code}`); return { access_token: `access-${code}`, refresh_token: `refresh-${code}`, scope: real.SCOPES.join(' ') }; },
    fetchGoogleAccountEmail: async () => { google.push('account email'); return 'teacher.google@example.test'; },
  }),
};
const load = (wrapped) => httpFunction(loadFunctionsModule('classroomFunctions.js', { wrapped, standIns: STAND_INS }), NAME);
// A wrapped copy for each run of a case (wrappedFunctionsProof.mjs modulesOf): as before, with the R2 switches as
// shipped, with claimRequired on, over stamped records with the walks not scoped and scoped, with the districts
// from the program's list and from the records, and with the district's own settings read.
const SPEC = { nowMs: NOW, modules: { wrapped: load(true), shipped: load(true), required: load(true), unscoped: load(true), scoped: load(true), listed: load(true), fromRecords: load(true), ownSettings: load(true), unwrapped: load(false) } };

/** The OAuth state getGoogleAuthUrl writes (its own shape), with the district given, or none. */
const state = ({ expiresAt = NOW + 5 * 60_000, district } = {}) => ({
  createdAt: new Date(NOW - 60_000), expiresAt, createdBy: TEACHER_UID, ...(district === undefined ? {} : { [DISTRICT_FIELD]: district }),
});
const withState = (record) => () => documentDb(record ? { [`oauthStates/${STATE}`]: record } : {});
const arriving = (query) => ({ query });
const recorded = () => google.slice();

const CASES = [
  ['a good state', arriving({ code: 'code-1', state: STATE }), withState(state({ district: CURRENT_DISTRICT_ID }))],
  ['an expired state', arriving({ code: 'code-2', state: STATE }), withState(state({ expiresAt: NOW - 1, district: CURRENT_DISTRICT_ID }))],
  ['no such state', arriving({ code: 'code-3', state: STATE }), withState(null)],
  ['Google says the teacher declined', arriving({ error: 'access_denied', state: STATE }), withState(state({ district: CURRENT_DISTRICT_ID }))],
  ['a state of the wrong shape', arriving({ code: 'code-5', state: 'not/a state' }), withState(state({ district: CURRENT_DISTRICT_ID }))],
  ['a state naming a district the platform does not have', arriving({ code: 'code-6', state: STATE }), withState(state({ district: 'no-such-district' }))],
  ['a state with no district', arriving({ code: 'code-7', state: STATE }), withState(state())],
];


// RELEASE R5 (claimRequired on): no case of this file breaks the rule in wrappedFunctionsProof.mjs. A state that
// names no district is run beside a second district in its own test below.
expectClaimRequiredFindings({});
// RELEASE R7, the one case that differs: this function begins its request before its district is settled (the
// district is read from the state it is handed), so the reading of the district records that the switch adds is
// noted inside that request with no district, not before it. The answer, the database, the calls to Google and
// what is written are the same.
expectFromRecordsFindings({ 'oauthCallback, a good state': 'Answered. Wrote. Differs: requests.' });

test('oauthCallback, wrapped, behaves exactly as before with R2\'s switches stood in as off: seven cases', async () => {
  const outcomes = [];
  for (const [label, input, setup] of CASES) {
    google.length = 0;
    // eslint-disable-next-line no-await-in-loop
    const ran = await compareCase(SPEC, NAME, input, setup, { district: null, name: NAME, unknownDistrict: false }, `${NAME}, ${label}`, {
      extra: () => { const calls = recorded(); google.length = 0; return calls; },
    });
    // No extra read, write or call: the two sides' counts, each from its own run.
    const counts = [];
    for (const side of ['wrapped', 'unwrapped']) {
      // eslint-disable-next-line no-await-in-loop
      counts.push((await runOnce(SPEC.modules[side], NAME, input, { makeDb: setup, dump: (db) => db.dump(), nowMs: NOW })).touched);
    }
    assert.deepEqual(counts[0], counts[1], `${NAME}, ${label}: the same reads, writes, sign-in calls and network calls`);
    google.length = 0;
    outcomes.push([label, ran.outcome.answered.status, ran.outcome.answered.location ?? ran.outcome.answered.body, ran.extra.length, ran.wrote ? 'wrote' : 'wrote nothing']);
  }
  // [case, status, where it sends the browser or what it says, calls to Google, the database]
  assert.deepEqual(outcomes.map(([label, status, said, calls, wrote]) => [label, status, said.replace(/^https?:\/\/[^?]+/, '{app}'), calls, wrote]), [
    ['a good state', 302, '{app}?classroomConnected=1', 2, 'wrote'],
    ['an expired state', 400, 'Invalid or expired OAuth state.', 0, 'wrote'],
    ['no such state', 400, 'Invalid or expired OAuth state.', 0, 'wrote nothing'],
    ['Google says the teacher declined', 302, '{app}?classroomError=access_denied', 0, 'wrote nothing'],
    ['a state of the wrong shape', 400, 'Invalid or expired OAuth state.', 0, 'wrote nothing'],
    ['a state naming a district the platform does not have', 302, '{app}?classroomConnected=1', 2, 'wrote'],
    ['a state with no district', 302, '{app}?classroomConnected=1', 2, 'wrote'],
  ]);
});

/** One run on one side, with the tenancy switches on and a second district known. */
const runWithSwitchOn = async (wrapped, record) => {
  const restoreSwitches = standInSwitches({ requestDistrictFromAccount: true, stampNewWrites: true });
  const restoreProfiles = standInDistrictProfilesForTest({ [OTHER]: { ...DISTRICT_PROFILE_DATA[CURRENT_DISTRICT_ID], name: 'Rehearsal District B', shortName: 'Rehearsal B' } });
  google.length = 0;
  try {
    const ran = await runOnce(SPEC.modules[wrapped ? 'wrapped' : 'unwrapped'], NAME, arriving({ code: 'code-on', state: STATE }), {
      makeDb: withState(record), dump: (db) => db.dump(), nowMs: NOW,
    });
    const stored = Object.fromEntries(ran.after);
    return {
      answered: ran.outcome.answered ?? null,
      failed: ran.outcome.failed?.message ?? null,
      integrationDistrict: stored[`teacherIntegrations/${TEACHER_UID}`]?.[DISTRICT_FIELD] ?? null,
      stateLeft: Object.hasOwn(stored, `oauthStates/${STATE}`),
      google: google.slice(),
      requests: ran.requests,
    };
  } finally {
    restoreProfiles();
    restoreSwitches();
  }
};

test('with the request\'s district on, a district-B teacher\'s tokens are written in district B; unwrapped, they were stamped A', async () => {
  const wrapped = await runWithSwitchOn(true, state({ district: OTHER }));
  assert.equal(wrapped.answered.status, 302);
  assert.equal(wrapped.integrationDistrict, OTHER, 'the tokens are stamped with the state\'s district');
  assert.deepEqual(wrapped.google, ['exchange code-on', 'account email']);
  // Every touch before the state is read is a request of no district; from the settle on, of B.
  assert.deepEqual([...new Set(wrapped.requests.map((seen) => seen?.district ?? null))], [null, OTHER], 'district null until the state is read, then B');
  const unwrapped = await runWithSwitchOn(false, state({ district: OTHER }));
  assert.equal(unwrapped.integrationDistrict, CURRENT_DISTRICT_ID, 'unwrapped, the stamp is the current district\'s: the finding');
});

test('with the request\'s district on, a state naming a district the platform does not have is refused before Google is called; the state is used up', async () => {
  const refused = await runWithSwitchOn(true, state({ district: 'no-such-district' }));
  assert.deepEqual(refused.answered, { status: 403, body: 'This account is not assigned to a district.' });
  assert.deepEqual(refused.google, [], 'no code exchanged, no account looked up');
  assert.equal(refused.integrationDistrict, null, 'no tokens written');
  assert.equal(refused.stateLeft, false, 'the state is used up, as any state is once read');
});

test('with the request\'s district on, a state with no district is the current district\'s', async () => {
  const ran = await runWithSwitchOn(true, state());
  assert.equal(ran.answered.status, 302);
  assert.equal(ran.integrationDistrict, CURRENT_DISTRICT_ID);
});

// A Classroom connection whose state names no district (one begun before R1 stamped states; a state lives for
// minutes).
test('release R5 (claimRequired on), a state with no district: connected while one district is known; once a second is known the state is used up and the teacher is not connected', async () => {
  google.length = 0;
  const { oneKnown, secondKnown } = await besideClaimRequired(SPEC, NAME, arriving({ code: 'code-7', state: STATE }), { [`oauthStates/${STATE}`]: state() }, {
    extra: () => { const calls = recorded(); google.length = 0; return calls; },
  });
  assert.deepEqual([oneKnown.finding, oneKnown.on.outcome.answered.status, oneKnown.extra.length, oneKnown.on.wrote], [null, 302, 2, true]);
  assert.equal(secondKnown.finding, 'Answered. Wrote. Differs: answer, database, outside calls, requests, touches.');
  const stored = Object.fromEntries(secondKnown.on.after);
  assert.deepEqual([Object.hasOwn(stored, `oauthStates/${STATE}`), Object.hasOwn(stored, `teacherIntegrations/${TEACHER_UID}`), secondKnown.extra], [false, false, []]);
});

test('oauthCallback as shipped (R2 on), one district: the same seven cases, the district settled from the state', () => {
  // Each case above was also run wrapped with R2's switches as shipped (requestDistrictFromAccount on), on the
  // same database, and compared with its wrapped run as before (wrappedFunctionsProof.mjs compareCase).
  assert.deepEqual(Object.fromEntries(AS_SHIPPED_DIFFERENCES), {
    'oauthCallback, a good state': ['requests'],
    'oauthCallback, a state naming a district the platform does not have': ['answer', 'database', 'outside calls', 'requests', 'touches'],
    'oauthCallback, a state with no district': ['requests'],
  });
  // A good state, and one with no district: the same answer, database and calls to Google. The request is of no
  // district until the state is read, then of the state's district (none: the current district's).
  ['oauthCallback, a good state', 'oauthCallback, a state with no district'].forEach((where) => {
    assert.deepEqual(asShippedSummaryOf(where), { answer: 'answered', wrote: true, logged: [], districts: [null, CURRENT_DISTRICT_ID] }, where);
  });
  // A state naming a district the platform does not have is refused before Google is called; the state is used
  // up and no tokens are written. Before R2 the teacher was connected.
  const refused = AS_SHIPPED_RUNS.get('oauthCallback, a state naming a district the platform does not have');
  assert.deepEqual(refused.shipped.outcome.answered, { status: 403, body: 'This account is not assigned to a district.' });
  assert.deepEqual(refused.before.outcome.answered.status, 302);
  assert.deepEqual(refused.shipped.extra, [], 'no call to Google');
  assert.deepEqual(refused.documents.map(([docPath, before, now]) => [docPath, before === null, now === null]), [[`teacherIntegrations/${TEACHER_UID}`, false, true]], 'no tokens written; the state is used up on both');
});
