// THE RUNTIME GUARD: ONE PLACE OPENS GOOGLE'S SERVICES (operator tools safety
// audit, R2; the lead's direction after the audit lane's third pass on
// 1afd2ede). The first line of defence; the static walk in
// tests/platform/operatorToolsOneOpener.test.mjs is the second.
//
// What it defends against (the audit's stated scope): an ACCIDENT, a new or
// changed script that opens the live project without the opener's checks. Not
// an operator who deliberately evades it: that person can run their own code.
//
// Every entry under scripts/ imports this file FIRST (a test holds each to it).
// When the process's main script is under scripts/, or a guarded process
// started this one (it passes the guard on in NODE_OPTIONS), it registers a
// module hook (module.registerHooks: in this thread, for require, import,
// module.require, createRequire'd requires and Module._load alike) that judges
// every load BY WHERE IT RESOLVES and BY WHO ASKS:
//
//   what is guarded  anything that resolves into one of Google's client
//                    packages (scripts/lib/googleClientPackages.mjs: the Admin
//                    SDK, the client SDK, the firebase CLI, @google-cloud/*,
//                    google-auth-library, gaxios, @grpc/* and the rest of the
//                    installed closure onto Google's credentials), and the
//                    deployed codebases' entry files (DEPLOYED_ENTRIES: loading
//                    one initialises the Admin SDK);
//   who asks         the innermost frame of this repository on the call stack
//                    (so a createRequire made to look like another file is
//                    seen as the file that called it); with no such frame (an
//                    import being linked), the importing module. Code run by
//                    eval or vm, and a data: module, is nobody: refused.
//
// A guarded load is allowed only when it is asked by:
//   - the one opener, scripts/lib/districtDataCli.mjs;
//   - code inside node_modules (a package loading its own dependencies, as the
//     SDK does lazily once the opener has opened it);
//   - the deployed codebases' entry files (DEPLOYED_ENTRIES), which initialise
//     the SDK as they do when deployed;
//   - other deployed code under functions/ or functions-path-admin/, for
//     firebase-functions, googleapis, @google-cloud/* but firestore, and
//     firebase-admin but itself or /app;
//   - nobody, when it is the process's own program (a tool may start the
//     firebase CLI, which then loads its own: tests/platform/
//     googleClientClosure.test.mjs holds which commands a tool gives it);
// and loading a DEPLOYED ENTRY (which initialises the SDK) is guarded as the
// SDK is;
// or when the process's main script is one of OPENS_THE_SDK_ITSELF (on main
// before the opener existed), one of READS_THE_FUNCTIONS_CODEBASE (they load a
// codebase to list it), or one of EMULATOR_ONLY with FIRESTORE_EMULATOR_HOST
// naming this machine. Anything else throws, naming what was refused and why.
//
// Static imports of an entry's own module graph are resolved before any code
// runs, this file's included: those are always literal, and the static walk
// reads them. Workers are refused in a guarded process (a hook does not cross
// into a worker thread); a child process gets the guard through NODE_OPTIONS.

import { registerHooks, syncBuiltinESMExports } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import workerThreads from 'node:worker_threads';

import { googleClientPackageInPath } from './googleClientPackages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const GUARD = fileURLToPath(import.meta.url);
const GUARD_URL = pathToFileURL(GUARD).href;
const INHERITED = 'MATHMASTER_OPERATOR_LOAD_GUARD';
export const THE_OPENER = 'scripts/lib/districtDataCli.mjs';

/** Entries that were on main before the opener and open the SDK themselves (the one-opener test's older list). */
export const OPENS_THE_SDK_ITSELF = Object.freeze([
  'scripts/apply-upward-regrade.mjs', 'scripts/audit-systems-shapes.mjs', 'scripts/backfill-classroom-link-teachers.mjs',
  'scripts/backfill-mastery-scoring.mjs', 'scripts/backfill-test-cycle-evidence.mjs', 'scripts/grant-late-passes.mjs',
  'scripts/migrate-integrity-override-notes.mjs', 'scripts/pay-late-pass-bonus.mjs', 'scripts/probe-live-challenge-standings-fanout.mjs',
  'scripts/recovery-v2-upgrade.mjs', 'scripts/remove-path-choice-misses-from-mastery.mjs', 'scripts/report-assignment-calculator-settings.mjs',
  'scripts/report-assignment-key-exposure.mjs', 'scripts/report-classroom-regrade-candidates.mjs', 'scripts/report-grader-gaps-2-regrade.mjs',
  'scripts/report-legacy-step-queue.mjs', 'scripts/report-live-path-bank-drift.mjs', 'scripts/report-ordered-pair-text-keys.mjs',
  'scripts/report-path-choice-id-regrade.mjs', 'scripts/report-practice-pass-teams-changes.mjs', 'scripts/report-sat-factor-regrade.mjs',
  'scripts/report-step-key-credit-changes.mjs', 'scripts/report-unfinished-and-long-answers.mjs', 'scripts/scrub-live-challenge-public-ranks.mjs',
  'scripts/student-identity-repair.mjs',
]);
/** Entries that run only against the emulators, through a test harness that loads the SDK: allowed only with an emulator host. */
export const EMULATOR_ONLY = Object.freeze([
  'scripts/certify-student-assignment-overrides-cost.mjs', 'scripts/certify-student-controls-client-cost.mjs',
  'scripts/generate-callable-isolation.mjs', 'scripts/generate-district-isolation-matrix.mjs', 'scripts/measure-same-district-rows.mjs',
  'scripts/profile-live-challenge-standings.mjs', 'scripts/rehearse-student-assignment-overrides-migration.mjs', 'scripts/rules-change-worklist.mjs',
]);
/**
 * Entries that load a functions codebase (this checkout's, or a copy of another commit's) to list what it exports
 * or check how it is discovered, never to open anything: a codebase loads the SDK and initialises it, so these are
 * not guarded. A child process they start, such as functions-manifest's `node -e`, counts as the entry that started it.
 */
export const READS_THE_FUNCTIONS_CODEBASE = Object.freeze([
  'scripts/codemods/split-functions-index.mjs', 'scripts/functions-manifest.mjs', 'scripts/lib/functionsInventory.mjs', 'scripts/release-firebase.mjs',
  'scripts/switch-ledger.mjs', 'scripts/verify-callable-access.mjs', 'scripts/verify-functions-discovery.mjs',
]);
/** The deployed codebases' entry files: loading any of them initialises the Admin SDK (each index.js calls initializeApp). */
export const DEPLOYED_ENTRIES = Object.freeze([
  'functions/platformEntry.js', 'functions/entry.js', 'functions/index.js', 'functions-path-admin/index.js',
]);

// What deployed code under functions/ may load (the rest opens a project, or initialises the Admin SDK).
const DEPLOYED_CODE_MAY_LOAD = (what) => what === 'firebase-functions' || what === 'googleapis'
  || (what.startsWith('@google-cloud/') && what !== '@google-cloud/firestore');

const relativeToRoot = (file) => path.relative(ROOT, file).split(path.sep).join('/');
const realFile = (file) => {
  try {
    return fs.realpathSync(file);
  } catch {
    return file;
  }
};
const isLoopback = (value) => /^(?:localhost|127(?:\.\d{1,3}){3}|\[::1\]|::1)(?::\d+)?$/.test(String(value ?? ''));

/** The file a module URL names, '' when it names none (data:, node:). Query and fragment dropped; percent-escapes decoded. */
const fileOf = (url) => {
  if (typeof url !== 'string') return '';
  if (url.startsWith('file:')) {
    try {
      return realFile(fileURLToPath(url.split(/[?#]/)[0]));
    } catch {
      return '';
    }
  }
  return path.isAbsolute(url) ? realFile(url) : '';
};

/** Who asks: the innermost frame of this repository (or of node_modules) on the stack, else the importing module. */
const requesterOf = (parentURL) => {
  const limit = Error.stackTraceLimit;
  Error.stackTraceLimit = 200;
  const stack = new Error().stack.split('\n').slice(1);
  Error.stackTraceLimit = limit;
  for (const line of stack) {
    if (/\bat (?:eval \(eval at|.*evalmachine\.|.*\(evalmachine\.)/.test(line) || /<anonymous>:\d+:\d+\)?$/.test(line) || /\(data:|at data:/.test(line)) {
      return { who: 'code run by eval, vm or a data: module', file: '' };
    }
    // A function installed as Module._load (instrumentation that notes loads and passes them on) is not who asks.
    if (/\[as _load\]/.test(line)) continue;
    const match = line.match(/(?:\(|\bat )((?:file:\/\/)?\/[^():]+):\d+:\d+\)?\s*$/);
    if (!match) continue;
    const file = fileOf(match[1].startsWith('file:') ? match[1] : pathToFileURL(match[1]).href);
    if (!file || file === GUARD) continue;
    return { who: relativeToRoot(file), file };
  }
  const file = fileOf(parentURL);
  return file ? { who: relativeToRoot(file), file } : { who: parentURL ? `a module at ${String(parentURL).slice(0, 40)}` : 'nobody known', file: '' };
};

/** Why a load is refused, or '' when it is allowed. */
export const refusalFor = ({ resolvedFile, requester, entry, environment = process.env, isTheProgram = false }) => {
  const sdk = googleClientPackageInPath(resolvedFile);
  const loadsAnEntry = DEPLOYED_ENTRIES.includes(relativeToRoot(resolvedFile));
  if (!sdk && !loadsAnEntry) return '';
  if (isTheProgram && !loadsAnEntry) return '';
  if (OPENS_THE_SDK_ITSELF.includes(entry)) return '';
  if (EMULATOR_ONLY.includes(entry) && isLoopback(environment.FIRESTORE_EMULATOR_HOST)) return '';
  if (READS_THE_FUNCTIONS_CODEBASE.includes(entry)) return '';
  const who = requester.file ? relativeToRoot(requester.file) : '';
  const what = loadsAnEntry ? relativeToRoot(resolvedFile) : sdk;
  if (who === THE_OPENER) return '';
  if (who.split('/').includes('node_modules')) return '';
  if (DEPLOYED_ENTRIES.includes(who)) return '';
  if (!loadsAnEntry && /^functions(?:-path-admin)?\//.test(who)) {
    const subpath = resolvedFile.slice(resolvedFile.indexOf(`/node_modules/${what}`) + `/node_modules/${what}`.length);
    const firebaseAdminRootOrApp = what === 'firebase-admin' && (/^\/?(?:lib\/)?(?:index\.js)?$/.test(subpath) || /^\/lib\/app(?:\/|$)/.test(subpath));
    if (DEPLOYED_CODE_MAY_LOAD(what) || (what === 'firebase-admin' && !firebaseAdminRootOrApp)) return '';
  }
  return `REFUSED: ${requester.who || 'this code'} loads ${what} (${relativeToRoot(resolvedFile)}). Google's services are opened only through ${THE_OPENER} (openDatabase, openAccountsAndDatabase, openAdminServices, openServices), which decides the backend and checks the project first. Nothing was opened.`;
};

/** The script this process runs; for a process with none (node -e), the entry of the guarded process that started it. */
const entryOf = () => {
  const evaluated = process.execArgv.some((flag) => /^(?:-e|--eval|-p|--print)(?:=|$)/.test(flag));
  const main = process.argv[1] && !evaluated ? realFile(path.resolve(process.argv[1])) : '';
  if (main) return relativeToRoot(main);
  const inherited = process.env[INHERITED] ?? '';
  return inherited && inherited !== '1' ? inherited : '';
};

let installed = false;
export const installOperatorLoadGuard = () => {
  if (installed) return;
  installed = true;
  const entry = entryOf();
  registerHooks({
    resolve(specifier, context, nextResolve) {
      const result = nextResolve(specifier, context);
      const resolvedFile = fileOf(result.url);
      if (!resolvedFile) return result;
      const isTheProgram = Boolean(process.argv[1]) && resolvedFile === realFile(path.resolve(process.argv[1]));
      const problem = refusalFor({ resolvedFile, requester: requesterOf(context.parentURL), entry, isTheProgram });
      if (problem) throw Object.assign(new Error(problem), { code: 'ERR_OPERATOR_LOAD_REFUSED' });
      return result;
    },
  });
  // A child process starts guarded too; a worker thread would not, so none is started.
  const options = process.env.NODE_OPTIONS ?? '';
  if (!options.includes(GUARD_URL)) process.env.NODE_OPTIONS = `${options} --import=${GUARD_URL}`.trim();
  process.env[INHERITED] = entry || '1';
  workerThreads.Worker = class RefusedWorker {
    constructor() {
      throw Object.assign(new Error('REFUSED: an operator tool starts no worker thread (the load guard does not cross into one).'), { code: 'ERR_OPERATOR_LOAD_REFUSED' });
    }
  };
  syncBuiltinESMExports();
};

// Installed when the process runs a script under scripts/, or was started by a guarded process and is not running
// a test file under tests/: a script that runs the test suite (npm run test:platform) is not an operator tool, and
// tests load the SDK, against the emulators, by design. A child running anything else (node -e, a file elsewhere,
// another script, a package's program) is guarded.
const main = entryOf();
const mainIsAScript = main.startsWith('scripts/');
const mainIsATest = main.startsWith('tests/');
if (mainIsAScript || (process.env[INHERITED] && !mainIsATest)) installOperatorLoadGuard();
else if (process.env[INHERITED] && mainIsATest) {
  // A test does not pass on a guard it did not install: what it starts is part of the test.
  process.env.NODE_OPTIONS = (process.env.NODE_OPTIONS ?? '').split(/\s+/).filter((option) => option !== `--import=${GUARD_URL}`).join(' ');
  delete process.env[INHERITED];
}
