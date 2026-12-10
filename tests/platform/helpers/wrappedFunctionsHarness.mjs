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

import crypto from 'node:crypto';
import Module, { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const functionsRoot = path.join(repoRoot, 'functions');
const functionsRequire = createRequire(path.join(functionsRoot, 'index.js'));
const realFirestore = functionsRequire('firebase-admin/firestore');

export const SERVER_TIME = 'SERVER_TIME';
const FIELD_VALUE = Object.freeze({
  serverTimestamp: () => SERVER_TIME,
  delete: () => 'DELETE',
  increment: (n) => ({ increment: n }),
  arrayUnion: (...values) => ({ arrayUnion: values }),
  arrayRemove: (...values) => ({ arrayRemove: values }),
});
const IDENTITY_WRAPPERS = Object.freeze({
  currentDistrictRequest: () => null,
  withCallerDistrict: (name, handler) => handler,
  withRecordDistrict: (name, handler) => handler,
  withEachDistrict: (name, list, handler) => handler,
});

/** The state a run sees: its database and its log. Swapped per run. */
const state = { db: null, logs: [] };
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
const SHARED = new Set(['lib/districtGuard.js', 'lib/districtRequest.js'].map((file) => path.join(functionsRoot, file)));
const ownModule = (file) => file.startsWith(functionsRoot + path.sep) && !file.includes(`${path.sep}node_modules${path.sep}`) && !SHARED.has(file);

/** Requires `file` with the database and the logger stood in for (and, unwrapped, the wrapper). */
const requireWithStandIns = (file, { wrapped }) => {
  const originalLoad = Module._load;
  Module._load = function load(request, parent, isMain) {
    if (request === 'firebase-admin/firestore') return { ...realFirestore, getFirestore: () => { note(); return state.db; }, FieldValue: FIELD_VALUE };
    if (request === 'firebase-functions/logger') return LOGGER;
    if (!wrapped && parent && ownModule(parent.filename) && /(^|\/)districtRequest(\.js)?$/.test(request)) return IDENTITY_WRAPPERS;
    return originalLoad.call(this, request, parent, isMain);
  };
  try {
    return functionsRequire(file);
  } finally {
    Module._load = originalLoad;
  }
};

// The shared copy, loaded with the same stand-ins, so the wrapper's own log
// lines (if it ever wrote one) are seen and compared too.
for (const file of SHARED) delete Module._cache[file];
const shared = requireWithStandIns(path.join(functionsRoot, 'lib/districtRequest.js'), { wrapped: true });

/** Loads functions/<file> as written, wrapped or not. Returns its exports. */
export function loadFunctionsModule(file, { wrapped }) {
  for (const key of Object.keys(Module._cache)) if (ownModule(key)) delete Module._cache[key];
  return requireWithStandIns(path.join(functionsRoot, file), { wrapped });
}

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
      },
    };
  }
};

/**
 * Runs exports[name].run(input) on one side with a fresh database from
 * `makeDb`, the clock fixed at `nowMs`. Returns what it answered or the error
 * it failed with, the database after (via `dump`), the log, and whose
 * request was running each time it opened the database or logged.
 */
export async function runOnce(exportsOf, name, input, { makeDb, dump, nowMs }) {
  // The same clock and the same "random" ids on both sides.
  const real = { now: Date.now, randomUUID: crypto.randomUUID, randomBytes: crypto.randomBytes };
  let drawn = 0;
  Date.now = () => nowMs;
  crypto.randomUUID = () => { drawn += 1; return `00000000-0000-4000-8000-${String(drawn).padStart(12, '0')}`; };
  crypto.randomBytes = (size) => { drawn += 1; return Buffer.alloc(size, drawn); };
  try {
    state.db = await makeDb();
    state.logs = [];
    seen.length = 0;
    const outcome = await settle(() => exportsOf[name].run(input));
    return { outcome, after: dump(state.db), logged: state.logs.slice(), requests: seen.slice() };
  } finally {
    Object.assign(crypto, { randomUUID: real.randomUUID, randomBytes: real.randomBytes });
    Date.now = real.now;
  }
}
