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

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { documentDb, loadFunctionsModule, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { buildInfoRequest } from '../../scripts/lib/releasePlan.mjs';
import { at, CLASS_ID, OTHER, TEACHER, TEXT, queue, world } from './helpers/teamsNoticeWorld.mjs';

const require = createRequire(import.meta.url);
const { ROOT_ADMIN_EMAIL } = require('../../functions/shared/rolePolicyIdentity.cjs');
const CURRENT = resolveDistrictProfile().id;
const UNKNOWN = 'no-such-district';

const account = (role, email, extra = {}) => ({ uid: `${role}-${email}`, token: { role, email, email_verified: true, ...extra } });
const CALLERS = {
  'no sign-in': null,
  student: account('student', 'student@desotoisd.org'),
  'student, unknown district': account('student', 'student@desotoisd.org', { [DISTRICT_FIELD]: UNKNOWN }),
  teacher: account('teacher', TEACHER),
  'teacher, unknown district': account('teacher', TEACHER, { [DISTRICT_FIELD]: UNKNOWN }),
  'teacher, this district': account('teacher', TEACHER, { [DISTRICT_FIELD]: CURRENT }),
  'another teacher': account('teacher', OTHER),
  'root administrator': account('teacher', ROOT_ADMIN_EMAIL, { admin: true, rootAdmin: true }),
  'root administrator, unknown district': account('teacher', ROOT_ADMIN_EMAIL, { admin: true, rootAdmin: true, [DISTRICT_FIELD]: UNKNOWN }),
};

const dumpStore = (db) => (db.dump ? db.dump() : [...db.store].sort(([left], [right]) => left.localeCompare(right)));
const NOW = at('09:00');
/** The module, wrapped and as it was: loaded once, or afresh for every case (`fresh`: a module that keeps state between calls). */
const modulesOf = (spec) => {
  if (spec.fresh) return { wrapped: loadFunctionsModule(spec.file, { wrapped: true }), unwrapped: loadFunctionsModule(spec.file, { wrapped: false }) };
  spec.modules ??= { wrapped: loadFunctionsModule(spec.file, { wrapped: true }), unwrapped: loadFunctionsModule(spec.file, { wrapped: false }) };
  return spec.modules;
};
const outcomeOf = ({ outcome }) => (outcome.failed ? `${outcome.failed.code ?? outcome.failed.message}` : 'answered');

/**
 * One case, both sides; asserts they are identical and that the wrapped side
 * ran as the request `expected` (the unwrapped side as none). Returns what the
 * wrapped side did.
 */
const compareCase = async (spec, name, input, setup, expected, where) => {
  const modules = modulesOf(spec);
  const options = { makeDb: setup, dump: dumpStore, nowMs: NOW };
  const wrapped = await runOnce(modules.wrapped, name, input, options);
  const unwrapped = await runOnce(modules.unwrapped, name, input, options);
  assert.deepEqual(wrapped.outcome, unwrapped.outcome, `${where}: the same answer or the same error`);
  if (wrapped.outcome.failed) assert.equal(wrapped.outcome.failed.class, unwrapped.outcome.failed.class, `${where}: the same kind of error`);
  assert.deepEqual(wrapped.after, unwrapped.after, `${where}: the same database after`);
  assert.deepEqual(wrapped.logged, unwrapped.logged, `${where}: the same log lines`);
  // The wrapper really ran: whatever the function did, it did as this request.
  wrapped.requests.forEach((seen) => assert.deepEqual(seen, expected, `${where}: as a request of ${name}`));
  unwrapped.requests.forEach((seen) => assert.equal(seen, null, `${where}: unwrapped, no request`));
  return wrapped;
};

/** Every input for every caller of a callable. Returns each case's outcome, for the test to pin. */
const proveIdentical = async (spec, name, inputs, setup) => {
  const outcomes = {};
  for (const [label, data] of Object.entries(inputs)) {
    for (const [caller, auth] of Object.entries(CALLERS)) {
      const request = { data, ...(auth ? { auth } : {}), rawRequest: { headers: {} } };
      const expected = auth
        ? (auth.token[DISTRICT_FIELD] === UNKNOWN ? { district: null, name, unknownDistrict: true } : { district: CURRENT, name, unknownDistrict: false })
        : { district: null, name, unknownDistrict: false };
      // eslint-disable-next-line no-await-in-loop
      outcomes[`${label}, ${caller}`] = outcomeOf(await compareCase(spec, name, request, setup, expected, `${name} ${label}, ${caller}`));
    }
  }
  return outcomes;
};
const LETTER = { answered: 'A', unauthenticated: 'U', 'permission-denied': 'P', 'invalid-argument': 'I', 'failed-precondition': 'F', 'not-found': 'N' };
/** The outcomes as the pinned table: per input, one letter per caller, in the order of CALLERS. */
const tableOf = (inputs, outcomes) => Object.fromEntries(Object.keys(inputs).map((label) => [label, Object.keys(CALLERS).map((caller) => LETTER[outcomes[`${label}, ${caller}`]] ?? '?').join(' ')]));

const PARENT_NOTICE = { file: 'parentNoticeFunctions.js' };
/** The first queued job's id: the harness's first "random" batch id, and the section (functions/lib/teamsNoticeOutbox.js jobIdFor). */
const QUEUED_JOB = crypto.createHash('sha256').update('00000000-0000-4000-8000-000000000001|15001/03').digest('hex').slice(0, 32);
/** One job already queued by the teacher, for list, resolve and the extension's door. */
const withJob = async () => {
  const db = world();
  await queue(db);
  return db;
};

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
  // The order of checks is today's: a student with an unknown district is
  // refused by the teacher check, a teacher with one by the district's.
  const message = async (caller) => (await runOnce(modulesOf(PARENT_NOTICE).wrapped, 'listTeamsNotices', { data: {}, auth: CALLERS[caller] }, { makeDb: world, dump: dumpStore, nowMs: at('09:00') })).outcome.failed.message;
  assert.equal(await message('student, unknown district'), 'Only a teacher can make this change.');
  assert.equal(await message('teacher, unknown district'), 'This account is not assigned to a district.');
});

// The platform module keeps state between calls (the crash-report service is
// made once, with the database it first sees, and caches the switch), so it
// is loaded afresh, both sides, for every case.
const PLATFORM = { file: 'platformFunctions.js', fresh: true };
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
