// A deployed functions module run WRAPPED and UNWRAPPED on the same inputs
// (functions/lib/districtRequest.js; the lead's condition: each wrapped
// function behaves identically, proven by running it, not by reading it).
//
// The module is loaded twice, as written, through the real firebase-functions
// v2 providers (onCall, onSchedule, onDocument*), each function run through
// its own `.run`:
//   - wrapped: with the real request wrapper;
//   - unwrapped: with `./lib/districtRequest` replaced by wrappers that hand
//     back the handler itself, which is the module as it was before.
// Each side gets its own fresh database (made by the test), the same fixed
// clock and the same sequence of "random" ids, and its own record of what
// was logged. What a run answers, the
// error it fails with (its class, code, message and details), what it leaves
// in the database and what it logs are compared; and each time the function
// opens the database or logs, whose request was running is recorded, so the
// test also proves the wrapper really ran.
//
// Only firebase-admin/firestore (getFirestore, FieldValue) and the logger are
// stood in for; everything the module requires of its own is real.

import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';
import { SECOND_DISTRICT } from './knownDistricts.mjs';
import crypto from 'node:crypto';
import Module, { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// No test reaches the outside world, in a run of this file alone as well as in the suite.
import '../../../scripts/lib/testNetworkGuard.mjs';
import { standInRunsNotRecorded } from './runsNotRecorded.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const functionsRoot = path.join(repoRoot, 'functions');
const functionsRequire = createRequire(path.join(functionsRoot, 'index.js'));
const realFirestore = functionsRequire('firebase-admin/firestore');
const realApp = functionsRequire('firebase-admin/app');
const realAuth = functionsRequire('firebase-admin/auth');
// functions/index.js initialises the app as it loads; each side loads it again.
const APP = { ...realApp, initializeApp: (...args) => (realApp.getApps().length ? realApp.getApp() : realApp.initializeApp(...args)) };

export const SERVER_TIME = 'SERVER_TIME';
const FIELD_VALUE = Object.freeze({
  serverTimestamp: () => SERVER_TIME,
  delete: () => 'DELETE',
  increment: (n) => ({ increment: n }),
  arrayUnion: (...values) => ({ arrayUnion: values }),
  arrayRemove: (...values) => ({ arrayRemove: values }),
});
// The http function's wrapper (functions/lib/districtHttpRequest.js), unwrapped: the handler as it is.
const IDENTITY_HTTP_WRAPPER = Object.freeze({ withRequestBeforeSignIn: (name, handler) => handler });
const IDENTITY_WRAPPERS = Object.freeze({
  currentDistrictRequest: () => null,
  withCallerDistrict: (name, handler) => handler,
  withRecordDistrict: (name, handler) => handler,
  withEachDistrict: (name, list, handler) => handler,
  // The PIN sign-in's decision from the roster record (piece 3 of the callers' district design) is
  // behind requestDistrictFromAccount; as it was before the wrapper, it is off and settles nothing.
  requestDistrictFromAccountOn: async () => false,
  settleRequestDistrictFromRecord: async () => null,
  // The first sign-in's decision (KG14), behind the same switch: before the wrapper, nothing.
  settleFirstSignInFromRecord: async () => null,
  recordOfAnotherDistrict: async () => false,
  // A student's district from their class (the lead's ruling on R2), behind the same switches: before the
  // wrapper, the record as read.
  studentRecordFromClass: async (record) => record,
  studentDistrictFromClassOn: async () => false,
});

/** The state a run sees: its database, its sign-in accounts and its log. Swapped per run. */
const state = { db: null, logs: [], auth: null };

/**
 * Firebase Auth, stood in for: accounts by uid, and every call recorded with
 * its arguments, so the two sides' tokens minted and claims written can be
 * compared byte for byte. A minted token is the uid and claims it was made
 * from (no key signs anything here).
 */
export function fakeAdminAuth(users = {}) {
  const accounts = new Map(Object.entries(users).map(([uid, user]) => [uid, { uid, customClaims: {}, disabled: false, ...structuredClone(user) }]));
  const calls = [];
  const record = (method, ...args) => { calls.push([method, ...JSON.parse(JSON.stringify(args))]); };
  const notFound = (what) => Object.assign(new Error(`There is no user record corresponding to the provided identifier (${what}).`), { code: 'auth/user-not-found' });
  const userOf = (uid) => { if (!accounts.has(uid)) throw notFound(uid); return structuredClone(accounts.get(uid)); };
  return {
    calls,
    accounts,
    getUser: async (uid) => { record('getUser', uid); return userOf(uid); },
    getUserByEmail: async (email) => {
      record('getUserByEmail', email);
      const found = [...accounts.values()].find((user) => user.email === email);
      if (!found) throw notFound(email);
      return structuredClone(found);
    },
    createUser: async (properties = {}) => {
      record('createUser', properties);
      const uid = properties.uid ?? `user-${accounts.size + 1}`;
      if (accounts.has(uid)) throw Object.assign(new Error('The user with the provided uid already exists.'), { code: 'auth/uid-already-exists' });
      accounts.set(uid, { uid, customClaims: {}, disabled: false, ...properties });
      return structuredClone(accounts.get(uid));
    },
    updateUser: async (uid, properties = {}) => { record('updateUser', uid, properties); const user = userOf(uid); accounts.set(uid, { ...user, ...properties }); return structuredClone(accounts.get(uid)); },
    setCustomUserClaims: async (uid, claims) => { record('setCustomUserClaims', uid, claims); const user = userOf(uid); accounts.set(uid, { ...user, customClaims: claims ?? {} }); },
    createCustomToken: async (uid, claims) => { record('createCustomToken', uid, claims ?? null); return `custom-token:${uid}:${JSON.stringify(claims ?? null)}`; },
    revokeRefreshTokens: async (uid) => { record('revokeRefreshTokens', uid); userOf(uid); },
    deleteUser: async (uid) => { record('deleteUser', uid); userOf(uid); accounts.delete(uid); },
    listUsers: async (max = 1000, pageToken = undefined) => { record('listUsers', max, pageToken ?? null); return { users: [...accounts.values()].map((user) => structuredClone(user)), pageToken: undefined }; },
  };
}
/** Whose request was running each time the function opened the database or logged (null outside one). */
const seen = [];
// eslint-disable-next-line no-use-before-define
const note = () => { seen.push(shared.currentDistrictRequest()); };
const LOGGER = Object.freeze(Object.fromEntries(['debug', 'info', 'log', 'warn', 'error', 'write'].map((level) => [level, (...args) => {
  note();
  state.logs.push([level, ...JSON.parse(JSON.stringify(args))]);
}])));

// The request context is the guard module's AsyncLocalStorage: both loads and
// this harness share one copy of it (and of the wrapper), or nothing could be
// seen. Every other module of functions/ is loaded afresh for each side.
const SHARED = new Set(['lib/districtGuard.js', 'lib/districtRequest.js', 'lib/oneKnownDistrict.js'].map((file) => path.join(functionsRoot, file)));
const ownModule = (file) => file.startsWith(functionsRoot + path.sep) && !file.includes(`${path.sep}node_modules${path.sep}`) && !SHARED.has(file);

/**
 * Requires `file` with the database and the logger stood in for (and,
 * unwrapped, the wrapper). `realFieldValue`: keep firebase-admin's FieldValue
 * (for a test database that reads its sentinels). `standIns`: modules of
 * functions/ replaced, by the path they are required as (e.g.
 * "./lib/classroom"), each a function given the real module.
 */
const installStandIns = (options) => {
  const { wrapped, realFieldValue = false, standIns = {} } = options;
  const originalLoad = Module._load;
  const standInFor = (request) => Object.keys(standIns).find((key) => request === key || request === `${key}.js`);
  Module._load = function load(request, parent, isMain) {
    if (request === 'firebase-admin/firestore') return { ...realFirestore, getFirestore: () => { note(); return state.db; }, ...(!realFieldValue && { FieldValue: FIELD_VALUE }) };
    if (request === 'firebase-functions/logger') return LOGGER;
    if (request === 'firebase-admin/app') return APP;
    if (request === 'firebase-admin/auth') return { ...realAuth, getAuth: () => state.auth };
    if (!wrapped && parent && ownModule(parent.filename) && /(^|\/)districtRequest(\.js)?$/.test(request)) return IDENTITY_WRAPPERS;
    if (!wrapped && parent && ownModule(parent.filename) && /(^|\/)districtHttpRequest(\.js)?$/.test(request)) return IDENTITY_HTTP_WRAPPER;
    const standIn = parent && ownModule(parent.filename) ? standInFor(request) : undefined;
    if (standIn) return standIns[standIn](originalLoad.call(this, request, parent, isMain));
    return originalLoad.call(this, request, parent, isMain);
  };
  return () => { Module._load = originalLoad; };
};
/** A require with the stand-ins in force while it loads. */
const requireWithStandIns = (file, options) => {
  const restore = installStandIns(options);
  try {
    return functionsRequire(file);
  } finally {
    restore();
  }
};
// What each loaded module was loaded with, so its runs see the same stand-ins
// (a handler that requires a library only when it is called gets them too).
const loadedWith = new WeakMap();

// The shared copy, loaded with the same stand-ins, so the wrapper's own log
// lines (if it ever wrote one) are seen and compared too.
for (const file of SHARED) delete Module._cache[file];
const shared = requireWithStandIns(path.join(functionsRoot, 'lib/districtRequest.js'), { wrapped: true });
// Each side is compared on what the function itself does, so the record of a scheduled job's run (on as shipped, and
// written only by the wrapper) is stood in as off, by name: helpers/runsNotRecorded.mjs says where it is measured on.
standInRunsNotRecorded(requireWithStandIns(path.join(functionsRoot, 'lib/scheduledRunRecord.js'), { wrapped: true }));
// The same instance the wrapper above loaded: its reader of a named record's district.
const administratorDistrict = requireWithStandIns(path.join(functionsRoot, 'lib/administratorDistrict.js'), { wrapped: true });

// And its one-known-district rule, which a list (functionsCommon loadClasses) asks too.
const oneKnownDistrict = requireWithStandIns(path.join(functionsRoot, 'lib/oneKnownDistrict.js'), { wrapped: true });

/** Loads functions/<file> as written, wrapped or not (options: requireWithStandIns). Returns its exports. */
export function loadFunctionsModule(file, { wrapped, realFieldValue = false, standIns = {} }) {
  // The administrator's identity stays as the test set it (tests/support/standInAdministrator.mjs).
  for (const key of Object.keys(Module._cache)) if (ownModule(key) && !key.endsWith('rolePolicyIdentity.cjs')) delete Module._cache[key];
  const options = { wrapped, realFieldValue, standIns };
  const loaded = requireWithStandIns(path.join(functionsRoot, file), options);
  loadedWith.set(loaded, options);
  Object.values(loaded).filter((value) => value && typeof value === 'object').forEach((value) => loadedWith.set(value, options));
  return loaded;
}

/**
 * Forget the capture switch the answer-history store keeps a minute per instance
 * (functions/lib/studentAnswerHistoryStore.js, captureSwitches). gradingFunctions.js and mathPathFunctions.js
 * require that store only when they first record an answer, inside a run, so every copy of a module loaded for
 * the same case shares the one instance then in the require cache: the first run would read the switch and the
 * runs after it would not, whatever the copy. Called before each run of a compared case, so each run reads it as
 * a fresh copy's first call does.
 */
export function forgetKeptCaptureSwitch() {
  Module._cache[path.join(functionsRoot, 'lib/studentAnswerHistoryStore.js')]?.exports?.resetCaptureSwitchCache?.();
}

/** One error object shared by both sides (a database that fails with it): proves the very object passes through. */
/**
 * An http function (onRequest, `(req, res)`) as runOnce runs any other: `adapter[name].run({ query })`
 * answers what the response did ({ status, location } for a redirect, { status, body } for a page), as a
 * browser arriving at it would see. Runs with the stand-ins `loaded` was loaded with.
 */
export function httpFunction(loaded, name) {
  const handler = loaded[name];
  if (typeof handler !== 'function') throw new Error(`${name} is not an http function of this module`);
  const run = ({ query = {} } = {}) => new Promise((resolve, reject) => {
    const res = {
      statusCode: 200,
      status(code) { this.statusCode = code; return this; },
      send(body) { resolve({ status: this.statusCode, body: String(body) }); return this; },
      redirect(code, url) { resolve({ status: code, location: String(url) }); return this; },
      set() { return this; },
      setHeader() { return this; },
      getHeader() { return undefined; },
      end() { resolve({ status: this.statusCode }); return this; },
      on() { return this; },
    };
    Promise.resolve(handler({ method: 'GET', query, headers: {}, url: `/${name}`, get: () => undefined }, res)).catch(reject);
  });
  const adapter = { [name]: { run } };
  loadedWith.set(adapter, loadedWith.get(loaded));
  return adapter;
}

export const SHARED_FAILURE = new Error('the database is unavailable');

const settle = async (run) => {
  try {
    return { answered: JSON.parse(JSON.stringify((await run()) ?? null)) };
  } catch (error) {
    return {
      failed: {
        class: error?.constructor,
        name: error?.name,
        code: error?.code,
        message: error?.message,
        details: error?.details,
        theSharedFailure: error === SHARED_FAILURE,
      },
    };
  }
};

/** A copy of stored data that keeps dates, timestamps and other class instances as they are. */
const keepingTypes = (value) => {
  if (Array.isArray(value)) return value.map(keepingTypes);
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, keepingTypes(inner)]));
  }
  return value;
};

/**
 * One document of a test's database, or null, read without counting it: documentDb's peek(), or a test's own
 * database that keeps its documents in a `store` Map by path (helpers/teamsNoticeWorld.mjs).
 */
const peekAt = (db, place) => {
  const docPath = String(place);
  if (typeof db?.peek === 'function') return db.peek(docPath);
  if (db?.store instanceof Map) return db.store.has(docPath) ? structuredClone(db.store.get(docPath)) : null;
  throw new Error('this test\'s database has neither peek() nor a store Map: give it one, as documentDb has');
};

/**
 * Runs exports[name].run(input) on one side with a fresh database from
 * `makeDb`, the clock fixed at `nowMs`. Returns what it answered or the error
 * it failed with, the database after (via `dump`), the log, and whose
 * request was running each time it opened the database or logged.
 */
export async function runOnce(exportsOf, name, input, { makeDb, dump, nowMs, fetch: fetchStandIn = null, users = {}, firstDraw = 0 }) {
  // The same clock (Date.now and new Date()), the same "random" ids and the
  // same random numbers on both sides; console lines are kept with the log.
  const RealDate = Date;
  const real = { randomUUID: crypto.randomUUID, randomBytes: crypto.randomBytes, randomInt: crypto.randomInt, mathRandom: Math.random, console: { ...console }, fetch: globalThis.fetch };
  // Nothing leaves the test: the network is a stand-in the test gives (and records), or refused.
  const network = fetchStandIn ?? (async (url) => { throw new Error(`no network in this proof (${String(url).slice(0, 80)})`); });
  let networkCalls = 0;
  globalThis.fetch = (...args) => { networkCalls += 1; return network(...args); };
  let drawn = 0;
  globalThis.Date = class FixedDate extends RealDate {
    constructor(...args) {
      super(...(args.length ? args : [nowMs]));
    }

    static now() {
      return nowMs;
    }
  };
  crypto.randomUUID = () => { drawn += 1; return `00000000-0000-4000-8000-${String(drawn).padStart(12, '0')}`; };
  crypto.randomBytes = (size) => { drawn += 1; return Buffer.alloc(size, drawn); };
  // Shuffles and samples draw the same numbers on both sides: one sequence a
  // run starts afresh (a fixed linear congruential generator).
  let sequence = 12345;
  const next = () => { sequence = (sequence * 1103515245 + 12345) % 2147483648; return sequence / 2147483648; };
  Math.random = next;
  crypto.randomInt = (min, max, callback) => {
    const [low, high, done] = typeof max === 'number' ? [min, max, callback] : [0, min, max];
    const value = low + Math.floor(next() * (high - low));
    if (typeof done === 'function') { done(null, value); return undefined; }
    return value;
  };
  for (const level of ['log', 'info', 'warn', 'error']) console[level] = (...args) => { state.logs.push([`console.${level}`, ...JSON.parse(JSON.stringify(args))]); };
  let restoreWrapperReaders = () => {};
  try {
    state.db = await makeDb();
    // Where this run's "random" ids start: 0, or (a chain of steps, each its
    // own run) a number taken from the database it starts from, so one step's
    // ids never overwrite another's. The same on both sides.
    drawn = typeof firstDraw === 'function' ? firstDraw(state.db) : firstDraw;
    state.auth = fakeAdminAuth(typeof users === 'function' ? users() : users);
    state.logs = [];
    seen.length = 0;
    // With requestDistrictFromAccount on (R2), the request wrapper reads before the handler runs, through
    // firebase-admin: a caller with no district label's own record (staff record or roster row), and, for a
    // grade's or an assignment's trigger, the records that give its district (its classes, the staff record of
    // each teacher it names, an Auth account's email). Here each is read from this run's own database and
    // sign-in accounts, as the real wrapper reads the real ones, and what an earlier run kept is forgotten. These
    // reads are the wrapper's, outside the handler: they are not counted in the run's reads or sign-in calls, and
    // open no database (so they are not one of the handler's requests either). A database that fails fails them
    // too. With the switch off the wrapper reads none of them, and these readers are never asked.
    const restoreReaders = [
      shared.standInAccountRecordReaderForTest(async (place) => peekAt(state.db, place)),
      shared.standInRecordAnchorReaderForTest(async (place) => peekAt(state.db, place)),
      shared.standInAccountEmailReaderForTest(async (uid) => {
        const user = state.auth.accounts.get(uid);
        if (!user || user.disabled) return null;
        return typeof user.email === 'string' && user.email.trim() !== '' ? user.email : null;
      }),
      // The records an administrator's request names, each for its district alone (functions/lib/administratorDistrict.js).
      // Whether a second district's record is active (functions/lib/oneKnownDistrict.js): this run's own database's.
      oneKnownDistrict.standInActiveRecordIdsForTest(async () => [CURRENT_DISTRICT_ID, SECOND_DISTRICT].filter((id) => peekAt(state.db, `districts/${id}`)?.status === 'active')),
      administratorDistrict.standInDistrictsReaderForTest(async (places) => places.map((place) => peekAt(state.db, place)?.district)),
    ];
    oneKnownDistrict.forgetUnlabelledClassesForTest();
    restoreWrapperReaders = () => restoreReaders.reverse().forEach((restoreReader) => restoreReader());
    // The database as the function finds it, to tell whether it wrote anything.
    const before = JSON.stringify(dump(state.db));
    // Counted from here: the function's own run, not the test's setup.
    const touchedFrom = state.db.touches ? { ...state.db.touches } : null;
    // An input may be made from this run's own database (an event whose snapshot has a reference into it).
    const given = typeof input === 'function' ? input(state.db) : input;
    const restore = installStandIns(loadedWith.get(exportsOf) ?? { wrapped: true });
    let outcome;
    try {
      outcome = await settle(() => exportsOf[name].run(given));
    } finally {
      restore();
    }
    const after = dump(state.db);
    const authWrites = state.auth.calls.filter(([method]) => !/^(get|list)/.test(method)).length;
    // Reads and writes (null when the test's database does not count them),
    // sign-in account calls, and network calls, during the run.
    const touched = {
      reads: touchedFrom ? state.db.touches.reads - touchedFrom.reads : null,
      writes: touchedFrom ? state.db.touches.writes - touchedFrom.writes : null,
      auth: state.auth.calls.length,
      network: networkCalls,
    };
    return { outcome, after, touched, wrote: JSON.stringify(after) !== before || authWrites > 0, logged: state.logs.slice(), requests: seen.slice(), auth: { calls: state.auth.calls.slice(), accounts: [...state.auth.accounts.entries()] } };
  } finally {
    restoreWrapperReaders();
    Object.assign(crypto, { randomUUID: real.randomUUID, randomBytes: real.randomBytes, randomInt: real.randomInt });
    Math.random = real.mathRandom;
    Object.assign(console, real.console);
    globalThis.fetch = real.fetch;
    globalThis.Date = RealDate;
  }
}

/** A deep copy of plain objects and arrays; anything else (a Timestamp, a Date, a sentinel) kept as it is. */
const copyOf = (value) => {
  if (Array.isArray(value)) return value.map(copyOf);
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, copyOf(entry)]));
  return value;
};
const segmentsOf = (field) => (Array.isArray(field?.segments) ? [...field.segments] : String(field).split('.'));
/** A field of stored data by name, dotted path or FieldPath, as a query reads one. */
const valueAt = (data, field) => segmentsOf(field).reduce((value, key) => (value == null ? undefined : value[key]), data);
const setAt = (data, segments, value) => {
  const out = { ...data };
  if (segments.length === 1) out[segments[0]] = copyOf(value);
  else out[segments[0]] = setAt(out[segments[0]], segments.slice(1), value);
  return out;
};

/**
 * A small document database for the functions under proof: documents by path,
 * collection queries (==, <, <=, >, >=, in, array-contains(-any); orderBy a field; select; limit; count),
 * add, batches and transactions (writes applied when the function returns),
 * update by field path, getAll (with or without options), listDocuments. Strict: anything
 * else is a TypeError, never a silent answer. `dump()` is the database after,
 * sorted by path. With `failing: true`, every read fails with SHARED_FAILURE.
 */
export function documentDb(seed = {}, { failing = false } = {}) {
  const store = new Map(Object.entries(seed).map(([docPath, data]) => [docPath, copyOf(data)]));
  // New ids continue after any already in the seed (a state built by an earlier run), so nothing is overwritten.
  let autoId = Math.max(0, ...[...store.keys()].map((docPath) => Number(docPath.split('/').at(-1).match(/^auto-(\d+)$/)?.[1] ?? 0)));
  const fail = () => { if (failing) throw SHARED_FAILURE; };
  // What a run touched (tests/platform/helpers/wrappedFunctionsProof.mjs: a
  // caller refused for their role touches nothing): every read point, and
  // every document written or deleted.
  const touches = { reads: 0, writes: 0 };
  const read = () => { touches.reads += 1; fail(); };
  const storeSet = store.set.bind(store);
  const storeDelete = store.delete.bind(store);
  store.set = (key, value) => { touches.writes += 1; return storeSet(key, value); };
  store.delete = (key) => { touches.writes += 1; return storeDelete(key); };
  const snapshotOf = (docPath) => {
    const data = store.get(docPath);
    return {
      id: docPath.split('/').at(-1),
      ref: ref(docPath),
      exists: data !== undefined,
      data: () => (data === undefined ? undefined : copyOf(data)),
      // A field by name or dotted path, as DocumentSnapshot.get reads one.
      get: (field) => segmentsOf(field).reduce((value, key) => (value == null ? undefined : value[key]), data === undefined ? undefined : copyOf(data)),
    };
  };
  const OPS = {
    '==': (left, right) => left === right,
    '<': (left, right) => left < right,
    '<=': (left, right) => left <= right,
    '>': (left, right) => left > right,
    '>=': (left, right) => left >= right,
    in: (left, right) => right.includes(left),
    'array-contains': (left, right) => Array.isArray(left) && left.includes(right),
    'array-contains-any': (left, right) => Array.isArray(left) && right.some((value) => left.includes(value)),
  };
  // A collection's own documents, or (a collection group, `name` prefixed "group:") every collection of that name.
  const inCollection = (name, docPath) => (name.startsWith('group:')
    ? docPath.split('/').at(-2) === name.slice('group:'.length)
    : docPath.startsWith(`${name}/`) && !docPath.slice(name.length + 1).includes('/'));
  const query = (name, filters = [], max = Infinity, order = null) => ({
    isQuery: true,
    where: (field, op, value) => {
      if (!OPS[op]) throw new TypeError(`where('${field}', '${op}') is not modelled`);
      return query(name, [...filters, { field, op, value }], max, order);
    },
    orderBy: (field) => query(name, filters, max, Array.isArray(field?.segments) ? field.segments.join('.') : String(field)),
    // The whole document is returned: both sides alike, which is all the proof needs.
    select: () => query(name, filters, max, order),
    limit: (n) => query(name, filters, n, order),
    run: () => {
      read();
      const paths = [...store.keys()].sort()
        .filter((docPath) => inCollection(name, docPath))
        .filter((docPath) => filters.every(({ field, op, value }) => valueAt(store.get(docPath), field) !== undefined && OPS[op](valueAt(store.get(docPath), field), value)));
      if (order && order !== '__name__') paths.sort((left, right) => (valueAt(store.get(left), order) < valueAt(store.get(right), order) ? -1 : valueAt(store.get(left), order) > valueAt(store.get(right), order) ? 1 : 0));
      const docs = paths.slice(0, max).map(snapshotOf);
      // A query snapshot carries the time it was read at, as Firestore's does.
      return { docs, size: docs.length, empty: docs.length === 0, readTime: realFirestore.Timestamp.fromMillis(Date.now()) };
    },
    get: async () => query(name, filters, max, order).run(),
    count: () => ({ get: async () => { const { size } = query(name, filters, max, order).run(); return { data: () => ({ count: size }) }; } }),
  });
  const write = (docPath, data, options) => {
    store.set(docPath, options?.merge ? { ...store.get(docPath), ...copyOf(data) } : copyOf(data));
  };
  const updateWith = (docPath, args) => {
    if (!store.has(docPath)) throw new Error(`NOT_FOUND ${docPath}`);
    if (args.length === 1) { write(docPath, args[0], { merge: true }); return; }
    let data = store.get(docPath);
    for (let index = 0; index < args.length; index += 2) data = setAt(data, segmentsOf(args[index]), args[index + 1]);
    store.set(docPath, data);
  };
  const refsOf = (args) => args.filter((entry) => entry && typeof entry.path === 'string');
  function ref(docPath) {
    return {
      path: docPath,
      id: docPath.split('/').at(-1),
      get: async () => { read(); return snapshotOf(docPath); },
      set: async (data, options) => write(docPath, data, options),
      update: async (...args) => updateWith(docPath, args),
      delete: async () => { store.delete(docPath); },
      collection: (name) => collection(`${docPath}/${name}`),
    };
  }
  function collection(name) {
    return {
      ...query(name),
      // doc() with no id: a new id, as Firestore makes one (in order, so both sides agree).
      doc: (id) => {
        if (id === undefined) autoId += 1;
        return ref(`${name}/${id === undefined ? `auto-${autoId}` : id}`);
      },
      // Every document directly under the collection, as Firestore lists
      // them: one that exists, and one that is only a parent of others.
      listDocuments: async () => {
        read();
        const ids = new Set([...store.keys()]
          .filter((docPath) => docPath.startsWith(`${name}/`))
          .map((docPath) => docPath.slice(name.length + 1).split('/')[0]));
        return [...ids].sort().map((id) => ref(`${name}/${id}`));
      },
      add: async (data) => {
        autoId += 1;
        const added = ref(`${name}/auto-${autoId}`);
        await added.set(data);
        return added;
      },
    };
  }
  const writer = (writes) => ({
    set: (entry, data, options) => { writes.push(() => write(entry.path, data, options)); return undefined; },
    update: (entry, ...args) => {
      if (!store.has(entry.path)) throw new Error(`NOT_FOUND ${entry.path}`);
      writes.push(() => updateWith(entry.path, args));
    },
    create: (entry, data) => {
      if (store.has(entry.path)) throw new Error(`ALREADY_EXISTS ${entry.path}`);
      writes.push(() => write(entry.path, data));
    },
    delete: (entry) => { writes.push(() => store.delete(entry.path)); },
  });
  return {
    collection,
    collectionGroup: (name) => query(`group:${name}`),
    // A document (or collection) and everything under it.
    recursiveDelete: async (target) => {
      touches.writes += 1;
      fail();
      const prefix = target.path;
      [...store.keys()].filter((docPath) => docPath === prefix || docPath.startsWith(`${prefix}/`)).forEach((docPath) => store.delete(docPath));
    },
    doc: (docPath) => ref(docPath),
    getAll: async (...args) => { read(); return refsOf(args).map((entry) => snapshotOf(entry.path)); },
    batch: () => {
      const writes = [];
      const batch = writer(writes);
      return {
        set: (...args) => { batch.set(...args); return undefined; },
        update: batch.update,
        create: batch.create,
        delete: batch.delete,
        // One write result per write, as Firestore's commit answers (functions/shared/sharedSettingsDocs.mjs
        // reads the first, for the dual write of a shared settings document).
        commit: async () => {
          writes.forEach((apply) => apply());
          return writes.map(() => ({ writeTime: realFirestore.Timestamp.fromMillis(Date.now()) }));
        },
      };
    },
    runTransaction: async (fn) => {
      const writes = [];
      const result = await fn({
        get: async (target) => (target.isQuery ? target.run() : (read(), snapshotOf(target.path))),
        getAll: async (...args) => { read(); return refsOf(args).map((entry) => snapshotOf(entry.path)); },
        ...writer(writes),
      });
      writes.forEach((apply) => apply());
      return result;
    },
    touches,
    // A copy of one document at another place, counted as no touch (wrappedFunctionsProof.mjs withOwnSettings).
    plant: (from, to) => { if (store.has(from)) storeSet(to, keepingTypes(store.get(from))); return store.has(from); },
    // One document, or null, read without counting it (the request wrapper's own read of the caller's record, in
    // runOnce). It fails as every read does when the database is failing.
    peek: (docPath) => { fail(); const data = store.get(docPath); return data === undefined ? null : copyOf(data); },
    dump: () => [...store.entries()].sort(([left], [right]) => left.localeCompare(right)).map(([docPath, data]) => [docPath, JSON.parse(JSON.stringify(data))]),
    // The documents as stored, for the next step of a chain to start from: a
    // date stays a date, a timestamp a timestamp (dump writes them as text,
    // which a range query on them would not match).
    snapshot: () => Object.fromEntries([...store.entries()].map(([docPath, data]) => [docPath, keepingTypes(data)])),
  };
}
