// THE PROOF THAT A WRAPPED MODULE BEHAVES EXACTLY AS BEFORE, shared by the
// tests of each module put under functions/lib/districtRequest.js (the
// lead's standard, 2026-12-10). How a module is run both ways:
// tests/platform/helpers/wrappedFunctionsHarness.mjs.
//
// A module is described by a spec:
//   file      the file under functions/
//   fresh     load it afresh, both sides, for every case (a module that keeps
//             state between calls)
//   nowMs     the clock both sides see
//   load      { realFieldValue, standIns } for the harness
//   pick      which object holds the functions (default: the exports)
//   fetch     the network, stood in for (default: refused)
//   users     the sign-in accounts Firebase Auth starts with (a stand-in that records every call)
//   firstDraw where each run's "random" ids start: a number, or a function of
//             its database (a chain whose steps make ids: so none overwrites another's)

import assert from 'node:assert/strict';
import { after } from 'node:test';
import { createRequire } from 'node:module';

import { appendFileSync } from 'node:fs';

import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { ADMIN_ONLY_OPERATIONS } from '../../../functions/shared/rolePolicy.mjs';
import { DISTRICT_FIELD } from '../../../functions/shared/districtTenancy.mjs';
import { documentDb, loadFunctionsModule, runOnce } from './wrappedFunctionsHarness.mjs';

const require = createRequire(import.meta.url);
const { ROOT_ADMIN_EMAIL } = require('../../../functions/shared/rolePolicyIdentity.cjs');

export const CURRENT = resolveDistrictProfile().id;
export const UNKNOWN = 'no-such-district';
export const TEACHER = 'teacher@desotoisd.org';
export const OTHER_TEACHER = 'other@desotoisd.org';

const account = (role, email, extra = {}) => ({ uid: `${role}-${email}`, token: { role, email, email_verified: true, ...extra } });
/** The nine callers every callable is run for, in this order. */
export const CALLERS = Object.freeze({
  'no sign-in': null,
  student: account('student', 'student@desotoisd.org'),
  'student, unknown district': account('student', 'student@desotoisd.org', { [DISTRICT_FIELD]: UNKNOWN }),
  teacher: account('teacher', TEACHER),
  'teacher, unknown district': account('teacher', TEACHER, { [DISTRICT_FIELD]: UNKNOWN }),
  'teacher, this district': account('teacher', TEACHER, { [DISTRICT_FIELD]: CURRENT }),
  'another teacher': account('teacher', OTHER_TEACHER),
  'root administrator': account('teacher', ROOT_ADMIN_EMAIL, { admin: true, rootAdmin: true }),
  'root administrator, unknown district': account('teacher', ROOT_ADMIN_EMAIL, { admin: true, rootAdmin: true, [DISTRICT_FIELD]: UNKNOWN }),
});
/** A student's sign-in as the app issues it (the student's id in the token), for a module's own extra callers. */
export const studentAccount = (studentId, extra = {}) => ({ uid: `student:${studentId}`, token: { role: 'student', studentId, email: `${studentId}@students.desotoisd.org`, email_verified: true, ...extra } });

/** The uid a caller signs in with (a seed that names the teacher's uid uses it). */
export const uidOf = (caller) => CALLERS[caller].uid;

/** The database after a run: its own dump, or its store sorted by path. */
export const dumpStore = (db) => (db.dump ? db.dump() : [...db.store].sort(([left], [right]) => left.localeCompare(right)));

const load = (spec, wrapped) => {
  const loaded = loadFunctionsModule(spec.file, { wrapped, ...spec.load });
  return spec.pick ? spec.pick(loaded) : loaded;
};
/** The module, wrapped and as it was: loaded once, or afresh for every case. */
export const modulesOf = (spec) => {
  if (spec.fresh) return { wrapped: load(spec, true), unwrapped: load(spec, false) };
  spec.modules ??= { wrapped: load(spec, true), unwrapped: load(spec, false) };
  return spec.modules;
};
/**
 * Log lines with an error's stack name the test's own call site, which
 * differs between the two runs: those frames (the ones in tests/) are dropped.
 * Every frame in functions/ stays, and is compared (the wrapper adds none).
 */
const TEST_FRAME = /\n\s+at [^\n]*\/tests\/[^\n]*/g;
const withoutTestFrames = (value) => {
  if (typeof value === 'string') return value.replace(TEST_FRAME, '');
  if (Array.isArray(value)) return value.map(withoutTestFrames);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, withoutTestFrames(entry)]));
  return value;
};
const outcomeOf = ({ outcome }) => (outcome.failed ? `${outcome.failed.code ?? outcome.failed.message}` : 'answered');

/**
 * One case, both sides; asserts they are identical and that the wrapped side
 * ran as the request `expected` (the unwrapped side as none). Returns what the
 * wrapped side did. `options.dump` replaces dumpStore; `options.extra` is read
 * after each side's run (e.g. the calls a stand-in recorded) and compared too.
 */
export const compareCase = async (spec, name, input, setup, expected, where, { dump = dumpStore, extra = null } = {}) => {
  dump ??= dumpStore;
  const modules = modulesOf(spec);
  const options = { makeDb: setup, dump, nowMs: spec.nowMs ?? Date.parse('2026-12-04T15:00:00.000Z'), fetch: spec.fetch ?? null, users: spec.users ?? {}, firstDraw: spec.firstDraw ?? 0 };
  const wrapped = await runOnce(modules.wrapped, name, input, options);
  const wrappedExtra = extra ? extra() : null;
  const unwrapped = await runOnce(modules.unwrapped, name, input, options);
  const unwrappedExtra = extra ? extra() : null;
  assert.deepEqual(wrapped.outcome, unwrapped.outcome, `${where}: the same answer or the same error`);
  if (wrapped.outcome.failed) assert.equal(wrapped.outcome.failed.class, unwrapped.outcome.failed.class, `${where}: the same kind of error`);
  assert.deepEqual(wrapped.after, unwrapped.after, `${where}: the same database after`);
  assert.deepEqual(withoutTestFrames(wrapped.logged), withoutTestFrames(unwrapped.logged), `${where}: the same log lines`);
  assert.deepEqual(wrappedExtra, unwrappedExtra, `${where}: the same calls outside the database`);
  // Sign-in accounts: every call (tokens minted, claims written), byte for byte, and the accounts after.
  assert.deepEqual(wrapped.auth, unwrapped.auth, `${where}: the same sign-in accounts, tokens and claims`);
  // The wrapper really ran: whatever the function did, it did as this request.
  wrapped.requests.forEach((seen) => assert.deepEqual(seen, expected, `${where}: as a request of ${name}`));
  unwrapped.requests.forEach((seen) => assert.equal(seen, null, `${where}: unwrapped, no request`));
  if (wrapped.wrote) WROTE.add(name);
  RAN.add(name);
  return { ...wrapped, extra: wrappedExtra };
};

/**
 * Every function a proof ran, and those whose run (in some case) wrote: changed
 * the database or a sign-in account. A function that only ever refuses could
 * hide a defect that only its success path reaches (the lead, 2026-12-10).
 */
export const RAN = new Set();
export const WROTE = new Set();

/** Whose request a callable's run is, for a caller. */
export const callerRequest = (name, auth) => {
  if (!auth) return { district: null, name, unknownDistrict: false };
  return auth.token[DISTRICT_FIELD] === UNKNOWN ? { district: null, name, unknownDistrict: true } : { district: CURRENT, name, unknownDistrict: false };
};

/*
 * A CALLER REFUSED FOR THEIR ROLE TOUCHES NOTHING (the lead, 2026-12-11;
 * docs/plans/2026-12-11-refused-before-reading-proposal.md). For a callable in
 * ADMIN_ONLY_OPERATIONS, every caller who is not the root administrator; for
 * every callable, the caller with no sign-in: refused (permission-denied or
 * unauthenticated) with no database read or write, no sign-in account call and
 * no network call. A read before the refusal is how a refused caller learns
 * something. A refusal by relationship (another teacher's class) is out of
 * scope: it has to read to decide.
 */
const ROOT_ADMIN_CALLERS = new Set(['root administrator', 'root administrator, unknown district']);
/** Whether this caller of this callable must be refused for their role. */
export const refusedForRole = (name, caller) => caller === 'no sign-in'
  || (ADMIN_ONLY_OPERATIONS.includes(name) && !ROOT_ADMIN_CALLERS.has(caller));
const touchedAnything = (touched) => touched.reads !== 0 || touched.writes !== 0 || touched.auth !== 0 || touched.network !== 0;
/** What breaks the rule in one case, or null: its kind, the outcome and what was touched. */
export const roleRefusalBreach = ({ name, caller, outcome, touched }) => {
  if (!refusedForRole(name, caller)) return null;
  const letter = outcome.failed ? (outcome.failed.code ?? outcome.failed.message) : 'answered';
  const refused = letter === 'permission-denied' || letter === 'unauthenticated';
  if (refused && !touchedAnything(touched)) return null;
  const kind = letter === 'answered' ? 'answers' : touchedAnything(touched) ? 'touches first' : 'input first';
  return { kind, outcome: letter, touched };
};

/*
 * THE EXCEPTIONS, EACH WITH ITS REASON. THIS LIST MAY ONLY SHRINK: an entry
 * whose callable no longer breaks the rule fails the proof (take it off), and
 * a breach of a kind its entry does not name fails too. Kinds:
 *   answers        it answers a caller with no sign-in, by design
 *   touches first  it reads (or writes) before it refuses: a FINDING for the lead, not fixed here
 *   input first    it refuses a bad input before asking who is calling, and touches nothing
 * Every entry is for the caller with no sign-in: no administrator-only
 * callable touches anything before refusing anyone (first run, 2026-12-11).
 */
const INPUT_FIRST = 'it refuses a missing id before asking who is calling; it touches nothing';
const READS_FIRST = 'FINDING: it reads the assignment (or its plan) before asking who is calling';
export const ROLE_REFUSAL_EXCEPTIONS = Object.freeze({
  studentSignIn: { allows: ['answers', 'touches first', 'input first'], reason: 'it is the sign-in: a caller with no sign-in is who it serves, and it reads the class code or PIN to decide' },
  getAssignmentByLaunchId: { allows: ['answers', 'input first'], reason: 'the launch preview, called before sign-in: the title and due date of one assignment' },
  platformBuildInfo: { allows: ['answers'], reason: 'the build the browser is talking to, asked before sign-in; it reads nothing' },
  previewAssignmentContentUpgrade: { allows: ['touches first', 'input first'], reason: READS_FIRST },
  commitAssignmentContentUpgrade: { allows: ['touches first', 'input first'], reason: READS_FIRST },
  previewRecoveryContentUpgrade: { allows: ['touches first', 'input first'], reason: READS_FIRST },
  commitRecoveryContentUpgrade: { allows: ['touches first', 'input first'], reason: READS_FIRST },
  previewTeacherQuestionRepair: { allows: ['touches first', 'input first'], reason: READS_FIRST },
  commitTeacherQuestionRepair: { allows: ['touches first', 'input first'], reason: READS_FIRST },
  previewTestCycleSecureItems: { allows: ['touches first'], reason: 'FINDING: it reads the assignment before asking who is calling (it previews a stored Test or a draft one)' },
  gradeTestCyclePreviewItem: { allows: ['touches first', 'input first'], reason: 'FINDING: it reads the previewed item\'s assignment before asking who is calling (and refuses a missing item first, touching nothing)' },
  ...Object.fromEntries([
    'startLiveChallenge', 'cancelLiveChallenge', 'getLiveChallengeHostRoster', 'updateLiveChallengePacing', 'closeLiveChallengeRound',
    'advanceLiveChallenge', 'finishLiveChallenge', 'ensureLiveChallengeFinalStandings', 'publishLiveChallengeStandings',
    'swapChallengeDryRunRound', 'gradeChallengeDryRunResponse',
    'getWeeklyPathClassroomSync', 'setWeeklyPathClassroomSync', 'runWeeklyPathClassroomSyncNow',
  ].map((name) => [name, { allows: ['input first'], reason: INPUT_FIRST }])),
});

// The kinds of breach seen, per callable, over every proof call of this test
// file (a callable may be proven one input at a time).
const BREACH_KINDS_SEEN = new Map();

/** Every breach of one proof call, judged against the exceptions: one not excepted fails at once. */
const judgeRoleRefusals = (name, breaches) => {
  const exception = ROLE_REFUSAL_EXCEPTIONS[name];
  const unexcepted = breaches.filter((breach) => !exception?.allows.includes(breach.kind));
  assert.deepEqual(unexcepted.map(({ caller, label, kind, outcome, touched }) => `${name} ${label}, ${caller}: ${kind} (${outcome}; reads ${touched.reads}, writes ${touched.writes}, sign-in calls ${touched.auth}, network ${touched.network})`), [],
    'a caller refused for their role touches nothing (wrappedFunctionsProof.mjs ROLE_REFUSAL_EXCEPTIONS)');
  const seen = BREACH_KINDS_SEEN.get(name) ?? new Set();
  breaches.forEach(({ kind }) => seen.add(kind));
  BREACH_KINDS_SEEN.set(name, seen);
};

/** The exceptions of the callables this file proved that no longer occur (the list may only shrink). */
export const staleRoleRefusalExceptions = (seenByName = BREACH_KINDS_SEEN) => [...seenByName.entries()]
  .filter(([name]) => ROLE_REFUSAL_EXCEPTIONS[name])
  .flatMap(([name, seen]) => ROLE_REFUSAL_EXCEPTIONS[name].allows.filter((kind) => !seen.has(kind)).map((kind) => `${name}: ${kind}`));
after(() => {
  assert.deepEqual(staleRoleRefusalExceptions(), [], 'these excepted breaches no longer occur: take them off ROLE_REFUSAL_EXCEPTIONS');
});

/**
 * Every input for every caller of a callable (the nine, and any `extraCallers`
 * of the module's own, after them). Returns each case's outcome, for the test
 * to pin.
 */
export const proveIdentical = async (spec, name, inputs, setup, options = {}) => {
  const outcomes = {};
  const breaches = [];
  for (const [label, data] of Object.entries(inputs)) {
    for (const [caller, auth] of Object.entries({ ...CALLERS, ...options.extraCallers })) {
      const request = { data, ...(auth ? { auth } : {}), rawRequest: { headers: {} } };
      // eslint-disable-next-line no-await-in-loop
      const ran = await compareCase(spec, name, request, setup, callerRequest(name, auth), `${name} ${label}, ${caller}`, { dump: options.dump, extra: options.extra });
      outcomes[`${label}, ${caller}`] = outcomeOf(ran);
      const breach = roleRefusalBreach({ name, caller, outcome: ran.outcome, touched: ran.touched });
      if (breach) breaches.push({ caller, label, ...breach });
      if (breach && process.env.ROLE_REFUSAL_REPORT) appendFileSync(process.env.ROLE_REFUSAL_REPORT, `${JSON.stringify({ file: spec.file, name, caller, label, ...breach })}\n`);
    }
  }
  judgeRoleRefusals(name, breaches);
  return outcomes;
};

export const LETTER = Object.freeze({
  answered: 'A',
  unauthenticated: 'U',
  'permission-denied': 'P',
  'invalid-argument': 'I',
  'failed-precondition': 'F',
  'not-found': 'N',
  'resource-exhausted': 'R',
  internal: 'X',
  unavailable: 'V',
});
/** The outcomes as the pinned table: per input, one letter per caller, in the order of CALLERS then any extra callers ('?' for anything else). */
export const tableOf = (inputs, outcomes, extraCallers = {}) => Object.fromEntries(Object.keys(inputs).map((label) => [label, Object.keys({ ...CALLERS, ...extraCallers }).map((caller) => LETTER[outcomes[`${label}, ${caller}`]] ?? '?').join(' ')]));

/**
 * A state the platform builds itself: run one function (as written, wrapped)
 * on `seed`, a document database's contents by path, and give back what it
 * answered and the database after, as the seed of the next case. The cases
 * that start from it are then proven wrapped and unwrapped like any other.
 */
export const stateAfter = async (spec, name, request, seed) => {
  let database = null;
  const ran = await runOnce(modulesOf(spec).wrapped, name, request, {
    makeDb: () => { database = documentDb(seed); return database; }, dump: (db) => db.dump(), nowMs: spec.nowMs ?? Date.parse('2026-12-04T15:00:00.000Z'), fetch: spec.fetch ?? null, users: spec.users ?? {}, firstDraw: spec.firstDraw ?? 0,
  });
  // The state as stored (dates kept), for the next step to start from.
  return { outcome: ran.outcome, seed: database.snapshot() };
};

// MATHMASTER_WRITE_SWEEP=1: say, at the end of a proof file, which functions it
// ran and which reached a write (the sweep the lead asked for, 2026-12-10).
if (process.env.MATHMASTER_WRITE_SWEEP === '1') {
  process.on('exit', () => {
    process.stdout.write(`\nWRITE-SWEEP ${JSON.stringify({ ran: [...RAN].sort(), wrote: [...WROTE].sort() })}\n`);
  });
}
