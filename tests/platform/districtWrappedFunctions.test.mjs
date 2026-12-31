// THE FIRST FUNCTIONS UNDER THE REQUEST WRAPPER behave exactly as before
// (functions/lib/districtRequest.js; the lead's conditions, 2026-12-10).
//
// Each wrapped function is run twice on the same inputs: the module as
// written (wrapped), and the same module with the wrapper replaced by one
// that hands back the handler itself (as it was). Callers: no sign-in, a
// student, a teacher, another teacher, the root administrator, and each of
// those signed in with a district the platform does not have. Same answer,
// same error (its class, code, message and details), same database after,
// same log lines, in every case; and the wrapped side really ran as a
// request of that function (the unwrapped side as none).
// tests/platform/helpers/wrappedFunctionsHarness.mjs says how.

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { documentDb, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { AS_SHIPPED_DIFFERENCES, AS_SHIPPED_RUNS, CALLERS, CURRENT, NOT_IN_A_DISTRICT, RAN, WROTE, asShippedSummaryOf, compareCase, dumpStore, modulesOf, proveIdentical, standInR2SwitchesOff, standInSwitches, tableOf, unknownDistrictCasesAsShipped, unknownDistrictCasesNotRefused, expectFromRecordsFindings, expectClaimRequiredFindings, OWN_SETTINGS_RUNS } from './helpers/wrappedFunctionsProof.mjs';
import { buildInfoRequest } from '../../scripts/lib/releasePlan.mjs';
import { at, CLASS_ID, TEXT, queue, world } from './helpers/teamsNoticeWorld.mjs';
// What a caller is told when the wrapper cannot read their own record (functions/lib/districtRequest.js, audit four).
const { ACCOUNT_RECORD_UNAVAILABLE } = createRequire(import.meta.url)('../../functions/lib/districtRequest.js');

// "Exactly as before" is the module before R2: R2's two switches (issueDistrictClaim, requestDistrictFromAccount)
// stood in as off for every test here, whatever ships. Each case is also run once more, wrapped, with them as
// shipped; the last test pins what that changes (wrappedFunctionsProof.mjs AS_SHIPPED_DIFFERENCES).
let restoreR2Switches = () => {};
before(() => { restoreR2Switches = standInR2SwitchesOff(); });
after(() => { restoreR2Switches(); });

// RELEASE R5 (claimRequired on): the cases of this file that break the rule in wrappedFunctionsProof.mjs, all with
// the database down. The wrapper's read of which districts' records are active (claimRequired on) fails too and is
// logged, one more line; what each function answers, or fails with, is the same, and nothing is written.
expectClaimRequiredFindings({
  'archiveStudentPresenceSession, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  'deleteExpiredStudentSpotlightFrames, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  'expireStaleStudentPresence, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  'prunePlatformHealth, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  'reportClientCrashes a crash, the database down, no sign-in': 'Sign in before reporting. Wrote nothing. Differs: log, requests.',
  'reportClientCrashes a crash, the database down, student': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  'reportClientCrashes a crash, the database down, student, unknown district': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  'reportClientCrashes a crash, the database down, teacher': "Your account's record could not be read just now. Try again. Wrote nothing. Differs: log, requests.",
  'reportClientCrashes a crash, the database down, teacher, unknown district': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  'reportClientCrashes a crash, the database down, teacher, this district': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  'reportClientCrashes a crash, the database down, another teacher': "Your account's record could not be read just now. Try again. Wrote nothing. Differs: log, requests.",
  'reportClientCrashes a crash, the database down, root administrator': "Your account's record could not be read just now. Try again. Wrote nothing. Differs: log, requests.",
  'reportClientCrashes a crash, the database down, root administrator, unknown district': 'the database is unavailable Wrote nothing. Differs: log, requests.',
});

const NOW = at('09:00');

const PARENT_NOTICE = { file: 'parentNoticeFunctions.js', nowMs: NOW };
/** The first queued job's id: the harness's first "random" batch id, and the section (functions/lib/teamsNoticeOutbox.js jobIdFor). */
const QUEUED_JOB = crypto.createHash('sha256').update('00000000-0000-4000-8000-000000000001|15001/03').digest('hex').slice(0, 32);
/** One job already queued by the teacher, for list, resolve and the extension's door. */
const withJob = async () => {
  const db = world();
  await queue(db);
  return db;
};

// RELEASE R7 (knownDistrictsFromRecords on): the cases of this file that break the rule in wrappedFunctionsProof.mjs.
// All but one are THE DATABASE DOWN. A scheduled job told no list reads its districts from the district records
// first: that read fails, so the run fails there ("the list of districts could not be read; nothing was done",
// logged) before any pass, with the same error as before. A callable or a trigger is not stopped: the wrapper's
// read of the records fails, is logged ("District records could not be read; the districts known before are
// kept."), and the request goes on to the answer it gave before. Nothing is written in any of them, as before.
// The one other case is the first of the TEAMS notices' cases, whose database stand-in counts a query as two
// reads: the same three reads of the district records as everywhere else, counted as four.
expectFromRecordsFindings({
  'archiveStudentPresenceSession, the database down': 'the database is unavailable Wrote nothing. Differs: log.',
  'deleteExpiredStudentSpotlightFrames, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  'expireStaleStudentPresence, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  'prepareTeamsNotices the class, no sign-in': 'Sign in before making this change. Wrote nothing. Differs: reads (4 more).',
  'prunePlatformHealth, the database down': 'the database is unavailable Wrote nothing. Differs: log.',
  'reportClientCrashes a crash, the database down, another teacher': "Your account's record could not be read just now. Try again. Wrote nothing. Differs: log.",
  'reportClientCrashes a crash, the database down, no sign-in': 'Sign in before reporting. Wrote nothing. Differs: log.',
  'reportClientCrashes a crash, the database down, root administrator': "Your account's record could not be read just now. Try again. Wrote nothing. Differs: log.",
  'reportClientCrashes a crash, the database down, root administrator, unknown district': 'the database is unavailable Wrote nothing. Differs: log.',
  'reportClientCrashes a crash, the database down, student': 'the database is unavailable Wrote nothing. Differs: log.',
  'reportClientCrashes a crash, the database down, student, unknown district': 'the database is unavailable Wrote nothing. Differs: log.',
  'reportClientCrashes a crash, the database down, teacher': "Your account's record could not be read just now. Try again. Wrote nothing. Differs: log.",
  'reportClientCrashes a crash, the database down, teacher, this district': 'the database is unavailable Wrote nothing. Differs: log.',
  'reportClientCrashes a crash, the database down, teacher, unknown district': 'the database is unavailable Wrote nothing. Differs: log.',
});

test('parentNoticeFunctions: the seven TEAMS email callables, wrapped, behave exactly as before', async () => {
  const cases = {
    prepareTeamsNotices: [{ 'the class': { classId: CLASS_ID, kind: 'failure' }, 'no class': {} }, world],
    saveTeamsNoticeDefault: [{ 'a default': { kind: 'failure', ...TEXT }, 'no kind': { subject: 'x' } }, world],
    queueTeamsNotices: [{ 'three families': { classId: CLASS_ID, kind: 'failure', studentIds: ['u-ada', 'u-cal', 'u-dee'], familyCount: 3, ...TEXT }, 'a wrong count': { classId: CLASS_ID, kind: 'failure', studentIds: ['u-ada'], familyCount: 9, ...TEXT } }, world],
    listTeamsNotices: [{ all: {}, 'one class': { classId: CLASS_ID } }, withJob],
    resolveTeamsNotice: [{ 'cancel the queued job': { action: 'cancel', jobId: QUEUED_JOB }, 'cancel a missing job': { action: 'cancel', jobId: 'nope' }, 'an unknown action': { action: 'explode' } }, withJob],
    teamsNoticeOutbox: [{ status: { action: 'status' }, claim: { action: 'claim', runnerId: 'ext-runner-a' }, 'no runner': { action: 'claim' }, 'an unknown action': { action: 'explode', runnerId: 'ext-runner-a', attemptId: 'attempt-0001' } }, withJob],
    setTeamsNoticeSwitch: [{ off: { mode: 'off' }, 'a bad mode': { mode: 'loud' } }, world],
  };
  // What each case did, wrapped and unwrapped alike, by caller in the order of
  // CALLERS: no sign-in, student, student unknown, teacher, teacher unknown,
  // teacher this district, another teacher, root administrator, root unknown.
  // A answered; U unauthenticated; P permission-denied; I invalid-argument;
  // F failed-precondition; N not-found. Each function reaches its answer, its
  // own refusals, and the refusal of an unknown district, all unchanged.
  const expected = {
    prepareTeamsNotices: { 'the class': 'U P P A P A P P P', 'no class': 'U P P I P I I I P' },
    saveTeamsNoticeDefault: { 'a default': 'U P P A P A A A P', 'no kind': 'U P P I P I I I P' },
    queueTeamsNotices: { 'three families': 'U P P A P A P P P', 'a wrong count': 'U P P F P F P P P' },
    listTeamsNotices: { all: 'U P P A P A A A P', 'one class': 'U P P A P A A A P' },
    resolveTeamsNotice: { 'cancel the queued job': 'U P P A P A P P P', 'cancel a missing job': 'U P P N P N N N P', 'an unknown action': 'U P P I P I I I P' },
    teamsNoticeOutbox: { status: 'U P P A P A A A P', claim: 'U P P A P A A A P', 'no runner': 'U P P I P I I I P', 'an unknown action': 'U P P I P I I I P' },
    setTeamsNoticeSwitch: { off: 'U P P P P P P A P', 'a bad mode': 'U P P P P P P I P' },
  };
  for (const [name, [inputs, setup]] of Object.entries(cases)) {
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(tableOf(inputs, await proveIdentical(PARENT_NOTICE, name, inputs, setup)), expected[name], name);
  }
  // The dual write, as shipped (dualWriteDistrictSettings on; R2's switches stood in as off, as in every test here):
  // written to the district's own copy too, the same.
  const setSwitch = () => runOnce(modulesOf(PARENT_NOTICE).wrapped, 'setTeamsNoticeSwitch', { data: { mode: 'off' }, auth: CALLERS['root administrator'], rawRequest: { headers: {} } }, { makeDb: world, dump: dumpStore, nowMs: NOW });
  const shipped = new Map((await setSwitch()).after);
  assert.ok(shipped.has('disciplineStatus/teamsNotices'), 'the shared document is written');
  assert.deepEqual(shipped.get(`districts/${CURRENT}/status/teamsNotices`), shipped.get('disciplineStatus/teamsNotices'), 'and the district\'s own copy, the same');
  // With the dual write off (a release with it off is the undo): the same proof, and only the shared document.
  const restore = standInSwitches({ dualWriteDistrictSettings: false });
  try {
    const [inputs, setup] = cases.setTeamsNoticeSwitch;
    assert.deepEqual(tableOf(inputs, await proveIdentical(PARENT_NOTICE, 'setTeamsNoticeSwitch', inputs, setup)), expected.setTeamsNoticeSwitch, 'setTeamsNoticeSwitch, the dual write off');
    const undone = new Map((await setSwitch()).after);
    assert.ok(undone.has('disciplineStatus/teamsNotices'), 'the shared document is written');
    assert.ok(![...undone.keys()].some((docPath) => docPath.startsWith('districts/')), 'no district\'s copy');
  } finally {
    restore();
  }
  // The order of checks is today's: a student with an unknown district is
  // refused by the teacher check, a teacher with one by the district's.
  const message = async (caller) => (await runOnce(modulesOf(PARENT_NOTICE).wrapped, 'listTeamsNotices', { data: {}, auth: CALLERS[caller] }, { makeDb: world, dump: dumpStore, nowMs: at('09:00') })).outcome.failed.message;
  assert.equal(await message('student, unknown district'), 'Only a teacher can make this change.');
  assert.equal(await message('teacher, unknown district'), 'This account is not assigned to a district.');
});

// The platform module keeps state between calls (the crash-report service is
// made once, with the database it first sees, and caches the switch), so it
// is loaded afresh, both sides, for every case.
const PLATFORM = { file: 'platformFunctions.js', fresh: true, nowMs: NOW };
const crashBucket = { build: 'bad3df73a1b2', kind: 'question-module-error', source: 'question', screen: '/assignments/:id/:id/:id', family: 'radical-step', questionType: 'StepByStepAlgebra', signature: '_ is not a function', count: 2 };
/** Reporting on (family detail), with yesterday's counts and a reporter record, and a fortnight-old day to prune. */
const healthDb = () => documentDb({
  'platformFlags/crashReporting': { mode: 'family' },
  'platformHealthDaily/2026-12-03': { day: '2026-12-03', total: 4, buckets: {} },
  'platformHealthDaily/2026-11-01': { day: '2026-11-01', total: 9, buckets: {} },
  'platformHealthReporters/2026-11-30_old': { day: '2026-11-30', calls: 1, seen: [] },
});
const brokenDb = () => documentDb({}, { failing: true });

test('platformFunctions: the three callables, wrapped, behave exactly as before; the release script\'s call included', async () => {
  const cases = [
    ['platformBuildInfo', { 'no data': {} }, () => documentDb(), { 'no data': 'A A A A A A A A A' }],
    ['reportClientCrashes', { 'a probe': { probe: true }, 'a crash': { v: 1, buckets: [crashBucket] }, nothing: {} }, healthDb,
      { 'a probe': 'U A A A A A A A A', 'a crash': 'U A A A A A A A A', nothing: 'U A A A A A A A A' }],
    ['reportClientCrashes', { 'a crash, the database down': { v: 1, buckets: [crashBucket] } }, brokenDb,
      { 'a crash, the database down': 'U ? ? ? ? ? ? ? ?' }],
    ['managePlatformHealthReporting', { status: { action: 'status' }, 'question detail': { action: 'set', mode: 'question' }, purge: { action: 'purge' }, 'an unknown action': { action: 'explode' } }, healthDb,
      { status: 'U P P P P P P A A', 'question detail': 'U P P P P P P A A', purge: 'U P P P P P P A A', 'an unknown action': 'U P P P P P P I I' }],
  ];
  for (const [name, inputs, setup, expected] of cases) {
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(tableOf(inputs, await proveIdentical(PLATFORM, name, inputs, setup)), expected, name);
  }
  // The database down: the very error object the database threw reaches the caller, wrapped as before.
  const down = await runOnce(modulesOf(PLATFORM).wrapped, 'reportClientCrashes', { data: { v: 1, buckets: [crashBucket] }, auth: CALLERS.teacher }, { makeDb: brokenDb, dump: dumpStore, nowMs: NOW });
  assert.equal(down.outcome.failed.theSharedFailure, true);

  // The release script's own call, over the callable protocol, to the deployed
  // function itself (the real onCall HTTP handler): no credentials, { data: {} }.
  const { init } = buildInfoRequest({ project: 'demo-not-a-project' });
  const overHttp = (fn) => new Promise((resolve, reject) => {
    const headers = Object.fromEntries(Object.entries(init.headers).map(([key, value]) => [key.toLowerCase(), value]));
    const req = { method: init.method, headers, body: JSON.parse(init.body), rawBody: Buffer.from(init.body), url: '/', header: (key) => headers[key.toLowerCase()], get: (key) => headers[key.toLowerCase()] };
    const res = {
      statusCode: 200,
      sent: {},
      status(code) { this.statusCode = code; return this; },
      setHeader(key, value) { this.sent[key.toLowerCase()] = value; },
      getHeader(key) { return this.sent[key.toLowerCase()]; },
      set(key, value) { this.setHeader(key, value); return this; },
      vary() { return this; },
      removeHeader() {},
      on() {},
      once() {},
      emit() {},
      end(body) { resolve({ status: this.statusCode, body }); },
      send(body) { resolve({ status: this.statusCode, body }); },
      json(body) { resolve({ status: this.statusCode, body }); },
    };
    Promise.resolve(fn(req, res)).catch(reject);
  });
  const { wrapped, unwrapped } = modulesOf(PLATFORM);
  const [answerWrapped, answerUnwrapped] = [await overHttp(wrapped.platformBuildInfo), await overHttp(unwrapped.platformBuildInfo)];
  assert.deepEqual(answerWrapped, answerUnwrapped);
  assert.equal(answerWrapped.status, 200);
  assert.deepEqual(Object.keys(answerWrapped.body.result).sort(), ['codebase', 'gitSha', 'gitShaShort', 'treeClean', 'writtenAt']);
});

test('platformFunctions: the three scheduled jobs and the presence trigger, wrapped, behave exactly as before', async () => {
  const asJob = (name) => ({ district: CURRENT, name, unknownDistrict: false });
  const event = { scheduleTime: '2026-12-04T15:00:00.000Z', jobName: 'job' };
  const jobs = [
    ['prunePlatformHealth', healthDb],
    ['expireStaleStudentPresence', () => documentDb({
      'presence/u-stale': { studentId: 'u-stale', updatedAt: NOW - 10 * 60_000 },
      'presence/u-live': { studentId: 'u-live', updatedAt: NOW - 30_000 },
    })],
    ['deleteExpiredStudentSpotlightFrames', () => documentDb({
      'liveSpotlightFrames/old': { expiresAt: new Date(NOW - 60_000) },
      'liveSpotlightFrames/new': { expiresAt: new Date(NOW + 60_000) },
    })],
  ];
  for (const [name, setup] of jobs) {
    // eslint-disable-next-line no-await-in-loop
    const ran = await compareCase(PLATFORM, name, event, setup, asJob(name), `${name}, a run`);
    assert.equal(ran.outcome.answered, null, `${name} answers nothing`);
    assert.ok(ran.requests.length > 0, `${name} touched the database as its own request`);
    // The database down: the job fails with the very error object the database threw (one district: nothing caught, nothing logged).
    // eslint-disable-next-line no-await-in-loop
    const down = await compareCase(PLATFORM, name, event, brokenDb, asJob(name), `${name}, the database down`);
    assert.equal(down.outcome.failed.theSharedFailure, true, `${name}: the database's own error`);
    assert.deepEqual(down.logged, [], `${name}: no extra log line`);
  }
  // The deletion trigger: the record's own district, else the current one.
  const deleted = (data) => ({ data: { exists: true, data: () => data }, params: { studentId: 'u-ada' } });
  const live = { studentId: 'u-ada', assignmentId: 'a-1', startedAt: NOW - 20 * 60_000, updatedAt: NOW - 60_000 };
  const withGrade = () => documentDb({ 'grades/u-ada': { firstName: 'Ada', lastName: 'Lovelace', classId: 'c1' } });
  const name = 'archiveStudentPresenceSession';
  const triggers = [
    ['an unstamped session, the student on the roster', deleted(live), withGrade, CURRENT],
    ['a session stamped with this district', deleted({ ...live, [DISTRICT_FIELD]: CURRENT }), withGrade, CURRENT],
    ['a session stamped with another district', deleted({ ...live, [DISTRICT_FIELD]: 'north-district' }), withGrade, 'north-district'],
    ['the student deleted meanwhile', deleted(live), () => documentDb(), CURRENT],
    ['no session to archive', deleted({ studentId: 'u-ada' }), withGrade, CURRENT],
    ['the database down', deleted(live), brokenDb, CURRENT],
  ];
  const outcomes = [];
  for (const [label, input, setup, district] of triggers) {
    // eslint-disable-next-line no-await-in-loop
    const ran = await compareCase(PLATFORM, name, input, setup, { district, name, unknownDistrict: false }, `${name}, ${label}`);
    outcomes.push([label, ran.outcome.failed ? (ran.outcome.failed.theSharedFailure ? 'the database\'s own error' : ran.outcome.failed.message) : ran.after.some(([docPath]) => docPath.startsWith('studentSessionSummaries/')) ? 'archived' : 'nothing archived']);
  }
  assert.deepEqual(outcomes, [
    ['an unstamped session, the student on the roster', 'archived'],
    ['a session stamped with this district', 'archived'],
    ['a session stamped with another district', 'archived'],
    ['the student deleted meanwhile', 'nothing archived'],
    ['no session to archive', 'nothing archived'],
    ['the database down', 'the database\'s own error'],
  ]);
});

test('which functions reached a write in this proof, and why the others do not write (the lead, 2026-12-10)', () => {
  // Reads by design: their success path is an answer, which their tables show.
  assert.deepEqual([...RAN].filter((name) => !WROTE.has(name)).sort(), ['listTeamsNotices', 'platformBuildInfo', 'prepareTeamsNotices']);
});

test('as shipped (R2 on), one district: every case above answers the same for every caller of the district', () => {
  // Every case above was also run wrapped with R2's switches as shipped, on the same database, and compared with
  // its wrapped run as before (wrappedFunctionsProof.mjs compareCase). For every caller of the district the
  // answer, database, log and touches are the same. What differs is pinned here, each with what it does now.
  assert.deepEqual(Object.fromEntries(AS_SHIPPED_DIFFERENCES), {
    'reportClientCrashes a crash, the database down, teacher': ['answer', 'requests', 'touches'],
    'reportClientCrashes a crash, the database down, another teacher': ['answer', 'requests', 'touches'],
    'reportClientCrashes a crash, the database down, root administrator': ['answer', 'requests', 'touches'],
    // #839 (refuseUnissuedDistrict, platformFunctions.js, right after requireRootAdmin): refused up front, before
    // the health service runs, so it reads and writes nothing and runs as no request. Before #839 the two that write
    // were refused only at the audit line's stamp, after the setting was written ('requests' did not differ then),
    // and the status read and the unknown action answered as before.
    'managePlatformHealthReporting status, root administrator, unknown district': ['answer', 'requests', 'touches'],
    'managePlatformHealthReporting question detail, root administrator, unknown district': ['answer', 'database', 'requests', 'touches'],
    'managePlatformHealthReporting purge, root administrator, unknown district': ['answer', 'database', 'requests', 'touches'],
    'managePlatformHealthReporting an unknown action, root administrator, unknown district': ['answer', 'requests'],
    'archiveStudentPresenceSession, a session stamped with another district': ['database', 'log', 'requests', 'touches'],
  });
  // The database down: the wrapper's own read of the teacher's staff record fails too. That read is its own step
  // (audit four): the caller is told "unavailable" (try again), before the handler runs, so it reads nothing and
  // runs as no request; nothing is kept. (Before audit four: a request in no district, the database's own error.)
  ['teacher', 'another teacher', 'root administrator'].forEach((caller) => {
    const where = `reportClientCrashes a crash, the database down, ${caller}`;
    assert.deepEqual(asShippedSummaryOf(where), { answer: ACCOUNT_RECORD_UNAVAILABLE, wrote: false, logged: [], districts: [] }, where);
    assert.equal(AS_SHIPPED_RUNS.get(where).shipped.outcome.failed.code, 'unavailable', where);
    assert.equal(AS_SHIPPED_RUNS.get(where).shipped.touched.reads, 0, `${where}: the handler never ran`);
  });
  // The root administrator with a district the platform does not have: refused with the district's refusal before
  // anything is read or written (#839). Before, it answered and wrote; before #839, as shipped, it was refused only
  // after the setting was written ("Wrote.", the audit line missing).
  assert.deepEqual(unknownDistrictCasesNotRefused(), {});
  Object.keys(unknownDistrictCasesAsShipped()).forEach((where) => {
    assert.deepEqual(asShippedSummaryOf(where), { answer: NOT_IN_A_DISTRICT, wrote: false, logged: [], districts: [] }, where);
    assert.deepEqual(AS_SHIPPED_RUNS.get(where).shipped.touched, { reads: 0, writes: 0, auth: 0, network: 0 }, `${where}: nothing read or written`);
  });
  // A presence session stamped with a district the platform does not have: the trigger is refused and logged.
  assert.deepEqual(asShippedSummaryOf('archiveStudentPresenceSession, a session stamped with another district'), {
    answer: 'answered',
    wrote: false,
    logged: [['error', 'archiveStudentPresenceSession: the record names "north-district", which is not a known active district; the trigger did not run.']],
    // The refusal is logged by the wrapper, outside any request: the handler never runs.
    districts: [null],
  });
});

test('the same cases with the district\'s own settings read (the second settings release): each the same, and nobody is newly refused', () => {
  // compareCase holds each case to it (wrappedFunctionsProof.mjs sameWithTheDistrictsOwnSettings).
  assert.ok(OWN_SETTINGS_RUNS.same > 0);
  assert.ok(OWN_SETTINGS_RUNS.withCopies > 0, 'some of them over a database with copies in it');
  assert.deepEqual([...OWN_SETTINGS_RUNS.refused].sort(), []);
});
