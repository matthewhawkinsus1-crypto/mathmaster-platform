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

import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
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
  const options = { makeDb: setup, dump, nowMs: spec.nowMs ?? Date.parse('2026-12-04T15:00:00.000Z'), fetch: spec.fetch ?? null, users: spec.users ?? {} };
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

/**
 * Every input for every caller of a callable (the nine, and any `extraCallers`
 * of the module's own, after them). Returns each case's outcome, for the test
 * to pin.
 */
export const proveIdentical = async (spec, name, inputs, setup, options = {}) => {
  const outcomes = {};
  for (const [label, data] of Object.entries(inputs)) {
    for (const [caller, auth] of Object.entries({ ...CALLERS, ...options.extraCallers })) {
      const request = { data, ...(auth ? { auth } : {}), rawRequest: { headers: {} } };
      // eslint-disable-next-line no-await-in-loop
      outcomes[`${label}, ${caller}`] = outcomeOf(await compareCase(spec, name, request, setup, callerRequest(name, auth), `${name} ${label}, ${caller}`, { dump: options.dump, extra: options.extra }));
    }
  }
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
    makeDb: () => { database = documentDb(seed); return database; }, dump: (db) => db.dump(), nowMs: spec.nowMs ?? Date.parse('2026-12-04T15:00:00.000Z'), fetch: spec.fetch ?? null, users: spec.users ?? {},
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
