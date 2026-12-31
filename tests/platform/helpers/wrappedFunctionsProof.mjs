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

import { SECOND_DISTRICT_ACTIVE } from './knownDistricts.mjs';
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import assert from 'node:assert/strict';
import { after } from 'node:test';
import { createRequire } from 'node:module';
import { isDeepStrictEqual } from 'node:util';

import { appendFileSync } from 'node:fs';

import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { districtRecordFromProfile } from '../../../functions/shared/districtRecord.mjs';
import { requiresRootAdmin } from '../../../functions/shared/rolePolicy.mjs';
import { DISTRICT_FIELD, DISTRICT_TENANCY, districtTenancy, placeIsStamped, standInDistrictTenancyForTest } from '../../../functions/shared/districtTenancy.mjs';
import { DISTRICT_SETTINGS_PLACES, sharedSettingsPath } from '../../../functions/shared/sharedSettingsDocs.mjs';
import { documentDb, forgetKeptCaptureSwitch, loadFunctionsModule, runOnce } from './wrappedFunctionsHarness.mjs';

const require = createRequire(import.meta.url);

export const CURRENT = resolveDistrictProfile().id;
export const UNKNOWN = 'no-such-district';
export const TEACHER = 'teacher@example.com';
export const OTHER_TEACHER = 'other@example.com';

const account = (role, email, extra = {}) => ({ uid: `${role}-${email}`, token: { role, email, email_verified: true, ...extra } });
/** The nine callers every callable is run for, in this order. */
export const CALLERS = Object.freeze({
  'no sign-in': null,
  student: account('student', 'student@example.com'),
  'student, unknown district': account('student', 'student@example.com', { [DISTRICT_FIELD]: UNKNOWN }),
  teacher: account('teacher', TEACHER),
  'teacher, unknown district': account('teacher', TEACHER, { [DISTRICT_FIELD]: UNKNOWN }),
  'teacher, this district': account('teacher', TEACHER, { [DISTRICT_FIELD]: CURRENT }),
  'another teacher': account('teacher', OTHER_TEACHER),
  'root administrator': account('teacher', ROOT_ADMIN_EMAIL, { admin: true, rootAdmin: true }),
  'root administrator, unknown district': account('teacher', ROOT_ADMIN_EMAIL, { admin: true, rootAdmin: true, [DISTRICT_FIELD]: UNKNOWN }),
});
/** A student's sign-in as the app issues it (the student's id in the token), for a module's own extra callers. */
export const studentAccount = (studentId, extra = {}) => ({ uid: `student:${studentId}`, token: { role: 'student', studentId, email: `${studentId}@students.example.com`, email_verified: true, ...extra } });

/** The uid a caller signs in with (a seed that names the teacher's uid uses it). */
export const uidOf = (caller) => CALLERS[caller].uid;

/** The database after a run: its own dump, or its store sorted by path. */
export const dumpStore = (db) => (db.dump ? db.dump() : [...db.store].sort(([left], [right]) => left.localeCompare(right)));

const load = (spec, wrapped) => {
  const loaded = loadFunctionsModule(spec.file, { wrapped, ...spec.load });
  return spec.pick ? spec.pick(loaded) : loaded;
};
/**
 * The module, wrapped and as it was: loaded once, or afresh for every case.
 * `shipped` is a third copy, wrapped, for the as-shipped run of each case (the
 * R2 switches as they ship, below): its own copy, so a module that keeps state
 * between calls sees each case once per copy, as the other two do. It is loaded
 * before the unwrapped copy, so the last copy loaded is the unwrapped one, as it
 * was before this copy was added. `ownSettings` is a fourth, for the run with the
 * district's own settings read.
 */
export const modulesOf = (spec) => {
  if (spec.fresh) {
    const wrapped = load(spec, true);
    const shipped = load(spec, true);
    const required = load(spec, true);
    const unscoped = load(spec, true);
    const scoped = load(spec, true);
    const listed = load(spec, true);
    const fromRecords = load(spec, true);
    const ownSettings = load(spec, true);
    return { wrapped, shipped, required, unscoped, scoped, listed, fromRecords, ownSettings, unwrapped: load(spec, false) };
  }
  if (!spec.modules) {
    const wrapped = load(spec, true);
    const shipped = load(spec, true);
    const required = load(spec, true);
    const unscoped = load(spec, true);
    const scoped = load(spec, true);
    const listed = load(spec, true);
    const fromRecords = load(spec, true);
    const ownSettings = load(spec, true);
    spec.modules = { wrapped, shipped, required, unscoped, scoped, listed, fromRecords, ownSettings, unwrapped: load(spec, false) };
  }
  return spec.modules;
};

/*
 * THE R2 SWITCHES (functions/shared/districtTenancy.mjs issueDistrictClaim and
 * requestDistrictFromAccount, on as R2 ships). "Behaves exactly as before" is
 * proven with both stood in as off: a file of these proofs calls
 * standInR2SwitchesOff() before its first test and the function it returns
 * after its last. Each case is then also run once more, wrapped, with the two
 * switches as shipped, and compared with the wrapped run as before
 * (asShippedDifferences, below): one district, the same callers.
 *
 * Since release R5 claimRequired is on as shipped too. "As before" stands it
 * in as off with the other two (R5's undo comes before R2's), and the
 * as-shipped-R2 run keeps it off, so what R2 changed stays pinned as it was.
 * What R5 changes is the fourth run of each case (THE RULE, further down).
 *
 * Since releases R6 and R7 scopeJobWalks and knownDistrictsFromRecords are on
 * as shipped too, and "as before" stands them in as off the same way (their
 * undo comes before R5's). What each changes is its own pair of runs of each
 * case (RELEASE R6 and RELEASE R7, further down).
 *
 * THE SECOND SETTINGS RELEASE (readDistrictSettings) comes after all of them, so it is off in every run above. Each
 * case is run once more with every switch as shipped, over the database of release R7's runs with the district's own
 * copy of each shared settings document beside it, as the copy tool leaves them, and held to the run as R7 shipped it
 * (sameWithTheDistrictsOwnSettings, below).
 */
export const R2_SWITCHES_OFF = Object.freeze({ issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false, scopeJobWalks: false, knownDistrictsFromRecords: false, readDistrictSettings: false });
const R2_SWITCHES_AS_SHIPPED = Object.freeze({
  issueDistrictClaim: DISTRICT_TENANCY.issueDistrictClaim,
  requestDistrictFromAccount: DISTRICT_TENANCY.requestDistrictFromAccount,
  readDistrictSettings: false,
});
const EVERY_SWITCH_AS_SHIPPED = DISTRICT_TENANCY;
/**
 * Stand these switches in over the ones in force now (others stood in stay), until the returned function is
 * called, which puts back exactly what was in force before.
 */
export const standInSwitches = (switches) => {
  const previous = districtTenancy();
  standInDistrictTenancyForTest({ ...previous, ...switches });
  return () => { standInDistrictTenancyForTest(previous === DISTRICT_TENANCY ? null : previous); };
};
/** The R2 switches stood in as off, over whatever else is in force; returns the function that undoes it. */
export const standInR2SwitchesOff = () => standInSwitches(R2_SWITCHES_OFF);

/**
 * What differs, per case, between the wrapped run as before (the R2 switches off)
 * and the same case run wrapped with them as shipped: `${where}` -> the parts that
 * differ, of: answer, database, log, outside calls, sign-in accounts, requests,
 * touches. A case that is the same is not listed. A test pins the whole map.
 */
export const AS_SHIPPED_DIFFERENCES = new Map();
/** Each case that differs, by `${where}`: both runs (for a test to assert the difference exactly). */
export const AS_SHIPPED_RUNS = new Map();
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

/** What a request whose district cannot be worked out is refused with, as shipped (districtTenancy.mjs requestDistrict). */
export const NOT_IN_A_DISTRICT = 'This account is not assigned to a district.';
/** A caller whose sign-in names a district the platform does not have (one of CALLERS, or a module's own). */
export const isUnknownDistrictCase = (where) => /, [^,]*unknown district( \(observed\))?$/.test(where);
/** Each differing case of `pick(where)`, as shipped: the error it now fails with, or "answered". */
export const answersAsShipped = (pick = () => true) => Object.fromEntries([...AS_SHIPPED_RUNS]
  .filter(([where]) => pick(where))
  .map(([where, { shipped }]) => [where, shipped.outcome.failed ? shipped.outcome.failed.message : 'answered']));
/** What a caller with an unknown district is refused with as shipped, having written nothing. */
export const REFUSED_WROTE_NOTHING = `${NOT_IN_A_DISTRICT} Wrote nothing.`;
/**
 * Each differing case of a caller with an unknown district, as shipped: what it answers now (REFUSED_WROTE_NOTHING
 * for the usual refusal), so a test pins every other answer by name.
 */
export const unknownDistrictCasesAsShipped = () => Object.fromEntries([...AS_SHIPPED_RUNS]
  .filter(([where]) => isUnknownDistrictCase(where))
  .map(([where, { shipped }]) => [where, `${shipped.outcome.failed ? shipped.outcome.failed.message : 'Answered.'} ${shipped.wrote ? 'Wrote.' : 'Wrote nothing.'}`]));
/** The cases of unknownDistrictCasesAsShipped() that are not the usual refusal. */
export const unknownDistrictCasesNotRefused = () => Object.fromEntries(Object.entries(unknownDistrictCasesAsShipped())
  .filter(([, now]) => now !== REFUSED_WROTE_NOTHING));
/**
 * A differing case as shipped, in short: what it answered (the error's message, or "answered"), whether it
 * wrote, each line it logged as [level, message], and the districts of the requests it ran as (null for none).
 */
export const asShippedSummaryOf = (where) => {
  const { shipped } = AS_SHIPPED_RUNS.get(where) ?? {};
  assert.ok(shipped, `${where}: a case that differs as shipped`);
  return {
    answer: shipped.outcome.failed ? shipped.outcome.failed.message : 'answered',
    wrote: shipped.wrote,
    logged: shipped.logged.map(([level, message]) => [level, message]),
    districts: [...new Set(shipped.requests.map((seen) => seen?.district ?? null))],
  };
};
/**
 * One run of `name` with the R2 switches and the settings read as shipped (runOnce's options): wrapped (the shipped copy of the module),
 * or, `unwrapped: true`, the module as it was before the wrapper, outside any request.
 */
export const runAsShipped = async (spec, name, request, options, { unwrapped = false } = {}) => {
  const restore = standInSwitches({ ...R2_SWITCHES_AS_SHIPPED, readDistrictSettings: DISTRICT_TENANCY.readDistrictSettings });
  try {
    return await runOnce(modulesOf(spec)[unwrapped ? 'unwrapped' : 'shipped'], name, request, { nowMs: spec.nowMs ?? Date.parse('2026-12-04T15:00:00.000Z'), dump: dumpStore, fetch: spec.fetch ?? null, users: spec.users ?? {}, firstDraw: spec.firstDraw ?? 0, ...options });
  } finally {
    restore();
  }
};

/**
 * A STUDENT'S CASE WITH THEIR CLASS UNSTAMPED (the lead's ruling on R2: a student's district is the one their
 * class gives, functions/lib/districtRequest.js studentRecordFromClass). The proofs' databases stamp the
 * student's class with the current district, as the backfill has stamped every class before R2 ships
 * (readiness lines 3, 12 and 14); this runs one case as shipped from `seed` with that class's `district`
 * taken off, and gives back what it answered (the error's message, or "answered") and whether it wrote: while one
 * district is known (such a class is that district's, functions/lib/oneKnownDistrict.js), and beside a second.
 */
export const asShippedWithClassUnstamped = async (spec, name, data, auth, seed, classPath) => {
  assert.equal(seed[classPath]?.[DISTRICT_FIELD], CURRENT, `${classPath}: the proof's class is stamped`);
  const { [DISTRICT_FIELD]: _stamped, ...unstampedClass } = seed[classPath];
  const unstamped = { ...seed, [classPath]: unstampedClass };
  const run = async (records) => {
    const ran = await runAsShipped(spec, name, { data, ...(auth ? { auth } : {}), rawRequest: { headers: {} } }, { makeDb: () => documentDb(records) });
    return { ran, short: { answer: ran.outcome.failed ? ran.outcome.failed.message : 'answered', wrote: ran.wrote } };
  };
  const one = await run(unstamped);
  const two = await run({ ...unstamped, ...SECOND_DISTRICT_ACTIVE });
  // The unlabelled class changes nothing the caller sees while one district is known.
  const labelled = await run(seed);
  assert.deepEqual(one.ran.outcome, labelled.ran.outcome, `${name}: the same answer as with the class stamped`);
  assert.equal(one.ran.wrote, labelled.ran.wrote, name);
  return { oneKnown: one.short, secondKnown: two.short };
};

const OWN_PLACES = Object.entries(DISTRICT_SETTINGS_PLACES).map(([name, place]) => [sharedSettingsPath(name).join('/'), `districts/${CURRENT}/${place}/${name}`]);
const OWN_PATHS = new Set(OWN_PLACES.map(([, own]) => own));
const withoutOwnSettings = (entries) => (Array.isArray(entries) ? entries.filter((entry) => !OWN_PATHS.has(entry?.[0])) : entries);
/** A case's database with the district's own copy of each settings document in it. A database that keeps none is given back as it is. */
const withOwnSettings = (db, copied) => {
  if (!(db?.store instanceof Map) && typeof db?.plant !== 'function') return db;
  OWN_PLACES.forEach(([shared, own]) => {
    const has = typeof db.plant === 'function' ? db.plant(shared, own) : db.store.has(shared);
    if (has && typeof db.plant !== 'function') db.store.set(own, structuredClone(db.store.get(shared)));
    if (has) copied.add(own.split('/').at(-1));
  });
  return db;
};
/** How many cases were held to it, how many of those over a database with a copy in it, and those refused only since the district's own settings are asked for. */
export const OWN_SETTINGS_RUNS = { same: 0, withCopies: 0, refused: [] };
/**
 * The second settings release: the same answer, database, log, outside calls and sign-in accounts. A document nobody
 * has stored has no copy, and reading it adds the server's own line saying so (functions/lib/sharedSettings.js); for a
 * document with a copy that line is a finding. One thing may differ: a caller whose sign-in names a district the platform does not have is refused, having written nothing.
 * The copies are taken out of the database compared, and are equal to the shared documents, so a copy that should have
 * been read and was not is not seen here: tests/platform/sharedSettingsStep3.test.mjs sees it.
 */
const sameWithTheDistrictsOwnSettings = ({ own, ownExtra, shipped, shippedExtra, copied, where }) => {
  const logged = own.logged.filter(([, , detail]) => detail?.event !== 'sharedSettingsFallback' || copied.has(detail.document));
  if (isUnknownDistrictCase(where) && !isDeepStrictEqual(own.outcome, shipped.outcome)) {
    assert.deepEqual([own.outcome.failed?.message, own.wrote], [NOT_IN_A_DISTRICT, false], `${where}: refused, nothing written`);
    OWN_SETTINGS_RUNS.refused.push(where);
    return;
  }
  assert.deepEqual(own.outcome, shipped.outcome, `${where}: the same answer with the district's own settings`);
  // Compared before it is asserted: a failing deepEqual writes out a whole database.
  [['database', own.after, shipped.after], ['log', withoutTestFrames(logged), withoutTestFrames(shipped.logged)], ['outside calls', ownExtra, shippedExtra], ['sign-in accounts', own.auth, shipped.auth]]
    .forEach(([part, now, before]) => { assert.ok(isDeepStrictEqual(now, before), `${where}: the same ${part} with the district's own settings`); });
  OWN_SETTINGS_RUNS.same += 1;
  if (copied.size) OWN_SETTINGS_RUNS.withCopies += 1;
};

/**
 * One case, both sides; asserts they are identical and that the wrapped side
 * ran as the request `expected` (the unwrapped side as none). Returns what the
 * wrapped side did. `options.dump` replaces dumpStore; `options.extra` is read
 * after each side's run (e.g. the calls a stand-in recorded) and compared too.
 */
export const compareCase = async (spec, name, input, setup, expected, where, { dump = dumpStore, extra = null } = {}) => {
  dump ??= dumpStore;
  const modules = modulesOf(spec);
  // A hand-made spec.modules must hold every copy a run asks for: a missing one fails both runs of a pair alike,
  // and they would compare equal with nothing measured.
  for (const copy of ['wrapped', 'unwrapped', 'shipped', 'required', 'unscoped', 'scoped', 'listed', 'fromRecords', 'ownSettings']) assert.ok(modules[copy], `${where}: the proof has no "${copy}" copy of the module`);
  const options = { makeDb: setup, dump, nowMs: spec.nowMs ?? Date.parse('2026-12-04T15:00:00.000Z'), fetch: spec.fetch ?? null, users: spec.users ?? {}, firstDraw: spec.firstDraw ?? 0 };
  // Each run starts with no answer-history capture switch kept from the run before it (harness forgetKeptCaptureSwitch):
  // the copies share that store, so otherwise only the first would read the switch, and the as-shipped run's reads
  // would differ from the wrapped run's for that alone, not for anything R2 does.
  forgetKeptCaptureSwitch();
  const wrapped = await runOnce(modules.wrapped, name, input, options);
  const wrappedExtra = extra ? extra() : null;
  forgetKeptCaptureSwitch();
  const unwrapped = await runOnce(modules.unwrapped, name, input, options);
  const unwrappedExtra = extra ? extra() : null;
  // The same case, wrapped, with the R2 switches as shipped (after the two runs, so they run exactly as before).
  const restoreShipped = standInSwitches(R2_SWITCHES_AS_SHIPPED);
  let shipped;
  try {
    forgetKeptCaptureSwitch();
    shipped = await runOnce(modules.shipped, name, input, options);
  } finally {
    restoreShipped();
  }
  const shippedExtra = extra ? extra() : null;
  // The same case once more, wrapped, with claimRequired on over the R2 switches as shipped: what release R5 ships.
  const restoreRequired = standInSwitches({ ...R2_SWITCHES_AS_SHIPPED, claimRequired: true });
  let required;
  try {
    // The case's own set-up (its database, and any server code it runs to build it) is made as for the other
    // runs, with claimRequired off: the switch is on for the function under proof, not for the set-up.
    const setUpAsBefore = async () => {
      const restoreSetUp = standInSwitches({ claimRequired: false });
      try { return await setup(); } finally { restoreSetUp(); }
    };
    forgetKeptCaptureSwitch();
    required = await runOnce(modules.required, name, input, { ...options, makeDb: setUpAsBefore });
  } finally {
    restoreRequired();
  }
  const requiredExtra = extra ? extra() : null;
  // The same case twice more, wrapped, over the same database with every record of a district's collections
  // stamped with this district (what the backfill leaves): the job walks not scoped, then scoped (release R6).
  const stampedSetUp = async () => {
    // The set-up itself as for the other runs (claimRequired off, the walks not scoped), then the stamps.
    const restoreSetUp = standInSwitches({ claimRequired: false, scopeJobWalks: false });
    try { return await stampEveryRecord(await setup()); } finally { restoreSetUp(); }
  };
  const walks = async (copy, scopeJobWalks) => {
    const restoreWalks = standInSwitches({ ...R2_SWITCHES_AS_SHIPPED, claimRequired: true, scopeJobWalks });
    try {
      forgetKeptCaptureSwitch();
      const ran = await runOnce(modules[copy], name, input, { ...options, makeDb: stampedSetUp });
      return { ran, ranExtra: extra ? extra() : null };
    } finally {
      restoreWalks();
    }
  };
  const unscoped = await walks('unscoped', false);
  const scoped = await walks('scoped', true);
  // The same case twice more, wrapped, with the switches of release R6 as shipped, over that stamped database
  // holding this district's own record, active and valid (what release R7 requires first): the districts known
  // from the program's own list only, then from the records as well (release R7).
  const recordedSetUp = async () => {
    const restoreSetUp = standInSwitches({ claimRequired: false, scopeJobWalks: false, knownDistrictsFromRecords: false });
    try { return await withThisDistrictsRecord(await stampEveryRecord(await setup())); } finally { restoreSetUp(); }
  };
  const lists = async (copy, knownDistrictsFromRecords) => {
    const restoreLists = standInSwitches({ ...R2_SWITCHES_AS_SHIPPED, claimRequired: true, scopeJobWalks: true, knownDistrictsFromRecords });
    try {
      forgetKeptCaptureSwitch();
      const ran = await runOnce(modules[copy], name, input, { ...options, makeDb: recordedSetUp });
      return { ran, ranExtra: extra ? extra() : null };
    } finally {
      restoreLists();
    }
  };
  const listed = await lists('listed', false);
  const fromRecords = await lists('fromRecords', true);
  // And once more, with every switch as shipped, over that same database with the district's own copy of each shared
  // settings document in it: the second settings release, held to the run as R7 shipped it.
  const copied = new Set();
  const restoreOwn = standInSwitches(EVERY_SWITCH_AS_SHIPPED);
  let own;
  try {
    forgetKeptCaptureSwitch();
    own = await runOnce(modules.ownSettings, name, input, { ...options, makeDb: async () => withOwnSettings(await recordedSetUp(), copied), dump: (db) => withoutOwnSettings(dump(db)) });
  } finally {
    restoreOwn();
  }
  const ownExtra = extra ? extra() : null;
  sameWithTheDistrictsOwnSettings({ own, ownExtra, shipped: { ...fromRecords.ran, after: withoutOwnSettings(fromRecords.ran.after) }, shippedExtra: fromRecords.ranExtra, copied, where });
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
  // Not assert.deepEqual: a failing one writes out the whole difference, and a database can hold a whole question bank.
  const same = isDeepStrictEqual;
  const differs = [
    ['answer', !same(shipped.outcome, wrapped.outcome) || shipped.outcome.failed?.class !== wrapped.outcome.failed?.class],
    ['database', !same(shipped.after, wrapped.after)],
    ['log', !same(withoutTestFrames(shipped.logged), withoutTestFrames(wrapped.logged))],
    ['outside calls', !same(shippedExtra, wrappedExtra)],
    ['sign-in accounts', !same(shipped.auth, wrapped.auth)],
    ['requests', !same(shipped.requests, wrapped.requests)],
    ['touches', !same(shipped.touched, wrapped.touched)],
  ].filter(([, different]) => different).map(([part]) => part);
  if (differs.length) {
    AS_SHIPPED_DIFFERENCES.set(where, differs);
    // Kept small (a database can hold a whole question bank): each run without its database, and only the
    // documents that differ, as [path, before, as shipped] (null where a run has none).
    const beforeDocs = new Map(wrapped.after);
    const shippedDocs = new Map(shipped.after);
    const documents = [...new Set([...beforeDocs.keys(), ...shippedDocs.keys()])].sort()
      .filter((docPath) => !same(beforeDocs.get(docPath), shippedDocs.get(docPath)))
      .map((docPath) => [docPath, beforeDocs.get(docPath) ?? null, shippedDocs.get(docPath) ?? null]);
    const kept = ({ after: _after, ...run }, runExtra) => ({ ...run, extra: runExtra });
    AS_SHIPPED_RUNS.set(where, { before: kept(wrapped, wrappedExtra), shipped: kept(shipped, shippedExtra), documents });
  }
  noteClaimRequiredRun(where, input, { shipped, shippedExtra, required, requiredExtra });
  noteScopedRun(where, { unscoped, scoped });
  noteFromRecordsRun(where, { listed, fromRecords });
  return { ...wrapped, extra: wrappedExtra };
};

/*
 * RELEASE R5: claimRequired ON (functions/shared/districtTenancy.mjs). Each case is run a fourth time, wrapped,
 * with claimRequired on over the R2 switches as shipped, and compared with its as-shipped-R2 run (claimRequired
 * off). The databases these proofs start from are as they were before any backfill: no record in them names a
 * district. THE RULE, held for every case of every file of these proofs (the `after` below):
 *
 *   - a caller whose sign-in carries this district's label, a caller with no sign-in, and a trigger or job:
 *     NOTHING differs (answer, database, log, outside calls, sign-in accounts, requests, touches);
 *   - a signed-in caller with no district label (their own record names none either): either the request ran
 *     in no district and everything else is the same (the function never asked for its district), or it is
 *     refused with NOT_IN_A_DISTRICT having written nothing (these databases know one district, so such a caller is
 *     that district's and is served: besideClaimRequired runs a case beside a second district);
 *   - a caller whose label names a district the platform does not have: refused as it already was, the same
 *     answer, having written nothing.
 *
 * A case that breaks the rule is a FINDING. A file names each of its findings, and why, with
 * expectClaimRequiredFindings; a finding not named, or a named one that no longer occurs, fails the file.
 */
const CLAIM_REQUIRED_FINDINGS = new Map();
let claimRequiredCases = 0;
let expectedClaimRequiredFindings = {};
/** How many cases were run with claimRequired on (a file may assert its proof was not empty). */
export const claimRequiredCasesRun = () => claimRequiredCases;
/** The findings so far: `${where}` -> what it answers with claimRequired on, and whether it wrote. */
export const claimRequiredFindings = () => Object.fromEntries(CLAIM_REQUIRED_FINDINGS);
/** Name this file's findings (see THE RULE): `${where}` -> exactly what claimRequiredFindings() gives for it. */
export const expectClaimRequiredFindings = (findings) => { expectedClaimRequiredFindings = { ...expectedClaimRequiredFindings, ...findings }; };
after(() => {
  assert.deepEqual(claimRequiredFindings(), expectedClaimRequiredFindings, 'with claimRequired on (release R5): the cases that break the rule in wrappedFunctionsProof.mjs, each named by its file');
});

/** The parts of a run with claimRequired on that differ from the same run with it off. */
const claimRequiredDiffers = (shipped, shippedExtra, required, requiredExtra) => {
  const same = isDeepStrictEqual;
  return [
    ['answer', !same(required.outcome, shipped.outcome) || required.outcome.failed?.class !== shipped.outcome.failed?.class],
    ['database', !same(required.after, shipped.after)],
    ['log', !same(withoutTestFrames(required.logged), withoutTestFrames(shipped.logged))],
    ['outside calls', !same(requiredExtra, shippedExtra)],
    ['sign-in accounts', !same(required.auth, shipped.auth)],
    ['requests', !same(required.requests, shipped.requests)],
    ['touches', !same(required.touched, shipped.touched)],
  ].filter(([, different]) => different).map(([part]) => part);
};
const findingOf = (required, differs) => `${required.outcome.failed ? required.outcome.failed.message : 'Answered.'} ${required.wrote ? 'Wrote.' : 'Wrote nothing.'} Differs: ${differs.join(', ')}.`;

/**
 * One case as shipped, with claimRequired off and then on, over `seed` (one district known) and over it beside a
 * second district's active record. For each: `on`, the run with claimRequired on, `extra`, what `extra()` gave after
 * it, and `finding`, what a finding of this case would read (null when nothing differs from claimRequired off).
 */
export const besideClaimRequired = async (spec, name, input, seed, { extra = null } = {}) => {
  const once = async (claimRequired, records) => {
    const restore = standInSwitches({ claimRequired });
    try {
      forgetKeptCaptureSwitch();
      const ran = await runAsShipped(spec, name, input, { makeDb: () => documentDb(records) });
      return { ran, ranExtra: extra ? extra() : null };
    } finally {
      restore();
    }
  };
  const pair = async (records) => {
    const off = await once(false, records);
    const on = await once(true, records);
    const differs = claimRequiredDiffers(off.ran, off.ranExtra, on.ran, on.ranExtra);
    return { on: on.ran, extra: on.ranExtra, finding: differs.length ? findingOf(on.ran, differs) : null };
  };
  return { oneKnown: await pair(seed), secondKnown: await pair({ ...seed, ...SECOND_DISTRICT_ACTIVE }) };
};

const noteClaimRequiredRun = (where, input, { shipped, shippedExtra, required, requiredExtra }) => {
  claimRequiredCases += 1;
  const same = isDeepStrictEqual;
  const differs = claimRequiredDiffers(shipped, shippedExtra, required, requiredExtra);
  if (!differs.length) return;
  const label = input?.auth ? (input.auth.token?.[DISTRICT_FIELD] ?? null) : undefined;
  const refusedNow = required.outcome.failed?.message === NOT_IN_A_DISTRICT;
  const wroteNothing = !required.wrote;
  let allowed = false;
  if (input?.auth && label === null) {
    allowed = same(differs, ['requests']) || (refusedNow && wroteNothing);
  } else if (input?.auth && label !== CURRENT) {
    allowed = !differs.includes('answer') && refusedNow && wroteNothing;
  }
  if (allowed) return;
  CLAIM_REQUIRED_FINDINGS.set(where, findingOf(required, differs));
};

/*
 * RELEASE R6: scopeJobWalks ON (functions/shared/districtTenancy.mjs). Each case is run twice more, wrapped, with
 * the switches of release R5 as shipped, over the case's own database with every record of a district's
 * collections (placeIsStamped) stamped with this district, which is what the backfill leaves and what the
 * readiness report's jobs line counts before the switch may go on: once with the job walks not scoped, once
 * scoped. THE RULE, held for every case of every file of these proofs (the `after` below):
 *
 *   one district, every record stamped: NOTHING differs between the two (answer, database, log, outside calls,
 *   sign-in accounts, requests, touches), for a callable, a trigger and a scheduled job alike.
 *
 * A case that breaks the rule is a FINDING. A file names each of its findings, and why, with
 * expectScopedWalkFindings; a finding not named, or a named one that no longer occurs, fails the file.
 */
const SCOPED_WALK_FINDINGS = new Map();
let scopedWalkCases = 0;
let expectedScopedWalkFindings = {};
/** How many cases were run with the walks scoped (a file may assert its proof was not empty). */
export const scopedWalkCasesRun = () => scopedWalkCases;
/** The findings so far: `${where}` -> what it answers with the walks scoped, and what differs. */
export const scopedWalkFindings = () => Object.fromEntries(SCOPED_WALK_FINDINGS);
/** Name this file's findings (see THE RULE): `${where}` -> exactly what scopedWalkFindings() gives for it. */
export const expectScopedWalkFindings = (findings) => { expectedScopedWalkFindings = { ...expectedScopedWalkFindings, ...findings }; };
after(() => {
  assert.deepEqual(scopedWalkFindings(), expectedScopedWalkFindings, 'with scopeJobWalks on (release R6): the cases that break the rule in wrappedFunctionsProof.mjs, each named by its file');
});

/** Every record of a district's collections in a test's database, stamped with this district where it names none. */
const stampEveryRecord = async (db) => {
  const entries = db?.store instanceof Map ? [...db.store] : (db?.dump ? db.dump() : []);
  for (const [docPath, data] of entries) {
    if (!data || typeof data !== 'object' || data[DISTRICT_FIELD] !== undefined || !placeIsStamped(docPath)) continue;
    if (db.store instanceof Map) db.store.set(docPath, { ...db.store.get(docPath), [DISTRICT_FIELD]: CURRENT });
    else await db.doc(docPath).set({ [DISTRICT_FIELD]: CURRENT }, { merge: true });
  }
  return db;
};

/*
 * RELEASE R7: knownDistrictsFromRecords ON (functions/shared/districtTenancy.mjs). Each case is run twice more,
 * wrapped, with the switches of release R6 as shipped, over the case's own database with every record stamped (as
 * for R6) and holding this district's own record, active and valid, which is what the readiness report asks for
 * before the switch may go on: once with the districts known from the program's own list only, once from the
 * records as well. THE RULE, held for every case of every file of these proofs (the `after` below):
 *
 *   one district, its record active and valid: NOTHING differs between the two in the answer, the database
 *   after, the log, the outside calls, the sign-in accounts, the request each touch of the database is made in,
 *   or the number of writes, for a callable, a trigger and a scheduled job alike. The one thing the switch adds
 *   is its own reading of the district records, made before the request begins: never fewer reads, and at most
 *   FROM_RECORDS_MOST_READS more (the query for the active records, this district's record, and its settings).
 *
 * A case that breaks the rule is a FINDING. A file names each of its findings, and why, with
 * expectFromRecordsFindings; a finding not named, or a named one that no longer occurs, fails the file.
 */
const FROM_RECORDS_FINDINGS = new Map();
const FROM_RECORDS_EXTRA_READS = new Map();
let fromRecordsCases = 0;
let expectedFromRecordsFindings = {};
/** The most reads the switch may add to one case (measured: see fromRecordsExtraReads). */
export const FROM_RECORDS_MOST_READS = 3;
/** How many cases were run with the districts known from the records (a file may assert its proof was not empty). */
export const fromRecordsCasesRun = () => fromRecordsCases;
/** How many more reads each case made with the switch on: extra reads -> how many cases. */
export const fromRecordsExtraReads = () => Object.fromEntries([...FROM_RECORDS_EXTRA_READS].sort(([a], [b]) => a - b));
/** The findings so far: `${where}` -> what it answers with the districts known from the records, and what differs. */
export const fromRecordsFindings = () => Object.fromEntries(FROM_RECORDS_FINDINGS);
/** Name this file's findings (see THE RULE): `${where}` -> exactly what fromRecordsFindings() gives for it. */
export const expectFromRecordsFindings = (findings) => { expectedFromRecordsFindings = { ...expectedFromRecordsFindings, ...findings }; };
after(() => {
  if (process.env.PRINT_FROM_RECORDS_READS === '1') console.log(`FROM_RECORDS_READS ${JSON.stringify(fromRecordsExtraReads())} cases ${fromRecordsCases}`);
  assert.deepEqual(fromRecordsFindings(), expectedFromRecordsFindings, 'with knownDistrictsFromRecords on (release R7): the cases that break the rule in wrappedFunctionsProof.mjs, each named by its file');
});

/** This district's own record, active and valid, as scripts/write-district-record.mjs writes it from the checked-in profile. */
const THIS_DISTRICTS_RECORD = districtRecordFromProfile(resolveDistrictProfile());
/** A test's database, holding this district's record (the record and its settings document). */
const withThisDistrictsRecord = async (db) => {
  // The records reader asks the database for a document by its whole path (db.doc, which the Admin SDK has). A
  // database stand-in without it is given it here, in terms of its own collection(name).doc(id).
  if (db && typeof db.doc !== 'function' && typeof db.collection === 'function') {
    db.doc = (docPath) => {
      const [collection, id, ...rest] = docPath.split('/');
      let found = db.collection(collection).doc(id);
      for (let index = 0; index < rest.length; index += 2) found = found.collection(rest[index]).doc(rest[index + 1]);
      return found;
    };
  }
  const documents = [[`districts/${CURRENT}`, THIS_DISTRICTS_RECORD.record], [`districts/${CURRENT}/settings/policy`, THIS_DISTRICTS_RECORD.settings]];
  for (const [docPath, data] of documents) {
    if (db?.store instanceof Map) db.store.set(docPath, structuredClone(data));
    else await db.doc(docPath).set(structuredClone(data));
  }
  return db;
};

const noteFromRecordsRun = (where, { listed, fromRecords }) => {
  fromRecordsCases += 1;
  const same = isDeepStrictEqual;
  const reads = [listed.ran.touched?.reads ?? null, fromRecords.ran.touched?.reads ?? null];
  const extraReads = reads[0] === null || reads[1] === null ? null : reads[1] - reads[0];
  if (extraReads !== null) FROM_RECORDS_EXTRA_READS.set(extraReads, (FROM_RECORDS_EXTRA_READS.get(extraReads) ?? 0) + 1);
  const ownReads = Math.max(0, fromRecords.ran.requests.length - listed.ran.requests.length);
  const differs = [
    ['answer', !same(fromRecords.ran.outcome, listed.ran.outcome) || fromRecords.ran.outcome.failed?.class !== listed.ran.outcome.failed?.class],
    ['database', !same(fromRecords.ran.after, listed.ran.after)],
    ['log', !same(withoutTestFrames(fromRecords.ran.logged), withoutTestFrames(listed.ran.logged))],
    ['outside calls', !same(fromRecords.ranExtra, listed.ranExtra)],
    ['sign-in accounts', !same(fromRecords.ran.auth, listed.ran.auth)],
    // Each touch of the database is noted with the request it was made in. The switch's own reading of the
    // district records is made by the wrapper BEFORE the request begins (in no request), so those notes come
    // first; everything after them is the request's own, and must be the same.
    ['requests', !same(fromRecords.ran.requests.slice(ownReads), listed.ran.requests) || fromRecords.ran.requests.slice(0, ownReads).some((seen) => seen !== null)],
    ['writes', !same(fromRecords.ran.touched?.writes ?? null, listed.ran.touched?.writes ?? null)],
    [`reads (${extraReads} more)`, extraReads !== null && (extraReads < 0 || extraReads > FROM_RECORDS_MOST_READS)],
  ].filter(([, different]) => different).map(([part]) => part);
  if (!differs.length) return;
  const now = fromRecords.ran.outcome.failed ? fromRecords.ran.outcome.failed.message : 'Answered.';
  FROM_RECORDS_FINDINGS.set(where, `${now} ${fromRecords.ran.wrote ? 'Wrote.' : 'Wrote nothing.'} Differs: ${differs.join(', ')}.`);
};

const noteScopedRun = (where, { unscoped, scoped }) => {
  scopedWalkCases += 1;
  const same = isDeepStrictEqual;
  const differs = [
    ['answer', !same(scoped.ran.outcome, unscoped.ran.outcome) || scoped.ran.outcome.failed?.class !== unscoped.ran.outcome.failed?.class],
    ['database', !same(scoped.ran.after, unscoped.ran.after)],
    ['log', !same(withoutTestFrames(scoped.ran.logged), withoutTestFrames(unscoped.ran.logged))],
    ['outside calls', !same(scoped.ranExtra, unscoped.ranExtra)],
    ['sign-in accounts', !same(scoped.ran.auth, unscoped.ran.auth)],
    ['requests', !same(scoped.ran.requests, unscoped.ran.requests)],
    ['touches', !same(scoped.ran.touched, unscoped.ran.touched)],
  ].filter(([, different]) => different).map(([part]) => part);
  if (!differs.length) return;
  const now = scoped.ran.outcome.failed ? scoped.ran.outcome.failed.message : 'Answered.';
  SCOPED_WALK_FINDINGS.set(where, `${now} ${scoped.ran.wrote ? 'Wrote.' : 'Wrote nothing.'} Differs: ${differs.join(', ')}.`);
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
 * ADMIN_ONLY_OPERATIONS or PILOT_REPORT_ADMIN_OPERATIONS (requiresRootAdmin), every caller who is not the root administrator; for
 * every callable, the caller with no sign-in: refused (permission-denied or
 * unauthenticated) with no database read or write, no sign-in account call and
 * no network call. A read before the refusal is how a refused caller learns
 * something. A refusal by relationship (another teacher's class) is out of
 * scope: it has to read to decide.
 */
const ROOT_ADMIN_CALLERS = new Set(['root administrator', 'root administrator, unknown district']);
/** Whether this caller of this callable must be refused for their role. */
export const refusedForRole = (name, caller) => caller === 'no sign-in'
  || (requiresRootAdmin(name) && !ROOT_ADMIN_CALLERS.has(caller));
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
 *   touches first  it reads (or writes) before it refuses: a FINDING for the lead, not fixed here.
 *                  The eight the first runs found (six authoring, two Test Cycle) are fixed on
 *                  the spine (decision 49: the teacher check first) and are off this list.
 *   input first    it refuses a bad input before asking who is calling, and touches nothing
 * Every entry is for the caller with no sign-in: no administrator-only
 * callable touches anything before refusing anyone (first run, 2026-12-11).
 */
const INPUT_FIRST = 'it refuses a missing id before asking who is calling; it touches nothing';
export const ROLE_REFUSAL_EXCEPTIONS = Object.freeze({
  studentSignIn: { allows: ['answers', 'touches first', 'input first'], reason: 'it is the sign-in: a caller with no sign-in is who it serves, and it reads the class code or PIN to decide' },
  getAssignmentByLaunchId: { allows: ['answers', 'input first'], reason: 'the launch preview, called before sign-in: the title and due date of one assignment' },
  platformBuildInfo: { allows: ['answers'], reason: 'the build the browser is talking to, asked before sign-in; it reads nothing' },
  ...Object.fromEntries([
    'startLiveChallenge', 'cancelLiveChallenge', 'getLiveChallengeHostRoster', 'updateLiveChallengePacing', 'closeLiveChallengeRound',
    'advanceLiveChallenge', 'finishLiveChallenge', 'ensureLiveChallengeFinalStandings', 'publishLiveChallengeStandings',
    'swapChallengeDryRunRound', 'gradeChallengeDryRunResponse',
    'getWeeklyPathClassroomSync', 'setWeeklyPathClassroomSync', 'runWeeklyPathClassroomSyncNow',
    'resolveStudentPersistenceHold', 'sweepStudentResponseCheckpoints', 'getStudentPersistenceRecoveryReport', 'applyWorkspaceDraftRecovery', 'reviewLateAnswers',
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

