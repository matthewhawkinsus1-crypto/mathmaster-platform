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
import { loadFunctionsModule, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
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

const dumpStore = (db) => [...db.store].sort(([left], [right]) => left.localeCompare(right));
/** Both sides of one call: wrapped and as it was. */
const bothSides = async (modules, name, request, setup) => {
  const options = { makeDb: setup, dump: dumpStore, nowMs: at('09:00') };
  const wrapped = await runOnce(modules.wrapped, name, request, options);
  const unwrapped = await runOnce(modules.unwrapped, name, request, options);
  return { wrapped, unwrapped };
};
const outcomeOf = ({ outcome }) => (outcome.failed ? `${outcome.failed.code}` : 'answered');

/**
 * Every case, both sides; asserts they are identical and that the wrapped
 * side ran as a request of `name`. Returns each case's outcome on the
 * wrapped side, for the test to pin.
 */
const proveIdentical = async (modules, name, inputs, setup) => {
  const outcomes = {};
  for (const [label, data] of Object.entries(inputs)) {
    for (const [caller, auth] of Object.entries(CALLERS)) {
      const request = { data, ...(auth ? { auth } : {}), rawRequest: { headers: {} } };
      // eslint-disable-next-line no-await-in-loop
      const { wrapped, unwrapped } = await bothSides(modules, name, request, setup);
      const where = `${name} ${label}, ${caller}`;
      assert.deepEqual(wrapped.outcome, unwrapped.outcome, `${where}: the same answer or the same error`);
      if (wrapped.outcome.failed) assert.equal(wrapped.outcome.failed.class, unwrapped.outcome.failed.class, `${where}: the same kind of error`);
      assert.deepEqual(wrapped.after, unwrapped.after, `${where}: the same database after`);
      assert.deepEqual(wrapped.logged, unwrapped.logged, `${where}: the same log lines`);
      // The wrapper really ran: whatever the function did, it did as a request of its own name.
      const expected = auth
        ? (auth.token[DISTRICT_FIELD] === UNKNOWN ? { district: null, name, unknownDistrict: true } : { district: CURRENT, name, unknownDistrict: false })
        : { district: null, name, unknownDistrict: false };
      wrapped.requests.forEach((seen) => assert.deepEqual(seen, expected, `${where}: as a request of ${name}`));
      unwrapped.requests.forEach((seen) => assert.equal(seen, null, `${where}: unwrapped, no request`));
      outcomes[`${label}, ${caller}`] = outcomeOf(wrapped);
    }
  }
  return outcomes;
};

const PARENT_NOTICE = { file: 'parentNoticeFunctions.js' };
const modulesOf = (spec) => {
  spec.modules ??= { wrapped: loadFunctionsModule(spec.file, { wrapped: true }), unwrapped: loadFunctionsModule(spec.file, { wrapped: false }) };
  return spec.modules;
};
/** The first queued job's id: the harness's first "random" batch id, and the section (functions/lib/teamsNoticeOutbox.js jobIdFor). */
const QUEUED_JOB = crypto.createHash('sha256').update('00000000-0000-4000-8000-000000000001|15001/03').digest('hex').slice(0, 32);
/** One job already queued by the teacher, for list, resolve and the extension's door. */
const withJob = async () => {
  const db = world();
  await queue(db);
  return db;
};

test('parentNoticeFunctions: the seven TEAMS email callables, wrapped, behave exactly as before', async () => {
  const modules = modulesOf(PARENT_NOTICE);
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
  const LETTER = { answered: 'A', unauthenticated: 'U', 'permission-denied': 'P', 'invalid-argument': 'I', 'failed-precondition': 'F', 'not-found': 'N' };
  for (const [name, [inputs, setup]] of Object.entries(cases)) {
    // eslint-disable-next-line no-await-in-loop
    const outcomes = await proveIdentical(modules, name, inputs, setup);
    const table = Object.fromEntries(Object.keys(inputs).map((label) => [label, Object.keys(CALLERS).map((caller) => LETTER[outcomes[`${label}, ${caller}`]] ?? '?').join(' ')]));
    assert.deepEqual(table, expected[name], name);
  }
  // The order of checks is today's: a student with an unknown district is
  // refused by the teacher check, a teacher with one by the district's.
  const message = async (caller) => (await runOnce(modules.wrapped, 'listTeamsNotices', { data: {}, auth: CALLERS[caller] }, { makeDb: world, dump: dumpStore, nowMs: at('09:00') })).outcome.failed.message;
  assert.equal(await message('student, unknown district'), 'Only a teacher can make this change.');
  assert.equal(await message('teacher, unknown district'), 'This account is not assigned to a district.');
});
