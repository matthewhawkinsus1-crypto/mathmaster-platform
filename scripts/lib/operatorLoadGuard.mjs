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
// Whenever it is imported (in a *.test.mjs file run by node --test, in test
// mode: a file under tests/ may load the SDK, nothing else more), and
// in every child a guarded process starts (child_process's starters are
// wrapped, so the guard goes on in NODE_OPTIONS whatever env a child is
// given), it reads the main script's static imports, then registers a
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
// runs, this file's included, so the hook never sees them: at install the guard
// reads them (staticGraphRefusal), judges each as the hook would, and throws
// before anything after it evaluates. Workers are refused in a guarded process (a hook does not cross
// into a worker thread); a child process gets the guard through NODE_OPTIONS.

import { createRequire, registerHooks, syncBuiltinESMExports } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import childProcess from 'node:child_process';
import { promisify } from 'node:util';
import workerThreads from 'node:worker_threads';

import { googleClientPackageInPath, packageOfSpecifier } from './googleClientPackages.mjs';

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
/**
 * Entries that run the test files themselves, one plain `node <file>` each (scripts/lib/textPinnedRun.mjs), not
 * through node --test: a test file one of them starts is exempt as under node --test. A test asserts every script
 * that uses that runner is listed here.
 */
export const RUNS_TEST_FILES = Object.freeze(['scripts/audit-text-pinned-tests.mjs', 'scripts/check-text-pinned-tests.mjs']);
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
export const refusalFor = ({ resolvedFile, requester, entry, environment = process.env, isTheProgram = false, testMode = false }) => {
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
  // In a test process (testMode), a test's own files may load the SDK: tests run it against the emulators by design.
  // What a test pulls in from scripts/ is judged as in any guarded process (the audit's fifth pass, follow-up 2), but:
  if (testMode && who.startsWith('tests/')) return '';
  // ...the browser app's own code under src/ may load the Firebase CLIENT SDK (firebase, @firebase/*), and nothing else
  // of Google's (the lead, fifth pass: (a));
  if (testMode && who.startsWith('src/') && (what === 'firebase' || what.startsWith('@firebase/'))) return '';
  // ...and a reader of the functions codebase may load the deployed entries, as it may outside tests ((b)).
  if (testMode && loadsAnEntry && READS_THE_FUNCTIONS_CODEBASE.includes(who)) return '';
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

/**
 * A module's text with its comments blanked and its template literals emptied (newlines kept), read the way
 * JavaScript reads it: a "//" inside a string or a regular expression is not a comment. What is left keeps every
 * static import's quoted module name.
 */
const staticImportText = (text) => {
  let out = '';
  let index = 0;
  let last = '';
  const regexMayStart = () => /^$|[(,=:[!&|?{};+\-*%<>~^]$/.test(last) || /\b(?:return|typeof|case|do|else|in|of|new|delete|void|throw|yield|await)$/.test(out.trimEnd());
  while (index < text.length) {
    const char = text[index];
    const next = text[index + 1];
    if (char === '/' && next === '/') {
      while (index < text.length && text[index] !== '\n') index += 1;
      continue;
    }
    if (char === '/' && next === '*') {
      const end = text.indexOf('*/', index + 2);
      const stop = end < 0 ? text.length : end + 2;
      out += text.slice(index, stop).replace(/[^\n]/g, ' ');
      index = stop;
      continue;
    }
    if (char === '\'' || char === '"' || char === '`') {
      let end = index + 1;
      while (end < text.length && text[end] !== char) {
        if (text[end] === '\\') end += 1;
        else if (char !== '`' && text[end] === '\n') break;
        end += 1;
      }
      const literal = text.slice(index, end + 1);
      out += char === '`' ? `\`${literal.slice(1, -1).replace(/[^\n]/g, ' ')}\`` : literal;
      index = end + 1;
      last = char;
      continue;
    }
    if (char === '/' && regexMayStart()) {
      let end = index + 1;
      let inClass = false;
      while (end < text.length && text[end] !== '\n' && (inClass || text[end] !== '/')) {
        if (text[end] === '\\') end += 1;
        else if (text[end] === '[') inClass = true;
        else if (text[end] === ']') inClass = false;
        end += 1;
      }
      out += ' '.repeat(end + 1 - index);
      index = end + 1;
      last = '/';
      continue;
    }
    out += char;
    if (!/\s/.test(char)) last = char;
    index += 1;
  }
  return out;
};

const STATIC_REQUEST = /(?:^|[\n;}])\s*(?:import|export)\s*(?:(?:[\w$*{}\s,])+?\s*from\s*)?(['"])([^'"\n]+)\1/g;
/** The module names a module's static imports and re-exports request (import … from, import '…', export … from). */
const staticRequests = (text) => [...staticImportText(text).matchAll(STATIC_REQUEST)].map((match) => match[2]);

/** A module of this repository whose static imports are read (a CommonJS file has none to find). */
const isAnEsModuleHere = (file) => file.startsWith(`${ROOT}${path.sep}`) && !file.slice(ROOT.length).split(path.sep).includes('node_modules')
  && /\.m?js$/.test(file);

/** Where a static import resolves from `file`: a file, or '' (a built-in, or nothing Node would find). */
const staticTarget = (specifier, file) => {
  if (specifier.startsWith('node:')) return '';
  if (specifier.startsWith('file:')) return fileOf(specifier);
  if (/^\.{1,2}\//.test(specifier) || specifier.startsWith('/')) return realFile(path.resolve(path.dirname(file), specifier.split(/[?#]/)[0]));
  try {
    const resolved = createRequire(file).resolve(specifier);
    return path.isAbsolute(resolved) ? realFile(resolved) : '';
  } catch {
    // An ES-only package Node's require cannot resolve still names where it is.
    const name = packageOfSpecifier(specifier);
    return name ? path.join(ROOT, 'node_modules', specifier) : '';
  }
};

/**
 * Why the entry's static module graph is refused, or ''. Static imports (import … from, import '…', export … from)
 * are resolved and linked before any code runs, this file's included, so the hook never sees them: they are read
 * here, from the main script down through every module of this repository it imports, and judged as the hook
 * judges a load (the fourth pass on 393ab921, N2): the opener's own imports may reach the SDK, as its loads may.
 */
export const staticGraphRefusal = (mainFile, entry, environment = process.env, testMode = false) => {
  const seen = new Set();
  const queue = [mainFile];
  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    let text;
    try {
      text = fs.readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    for (const specifier of staticRequests(text)) {
      const target = staticTarget(specifier, file);
      if (!target) continue;
      const problem = refusalFor({ resolvedFile: target, requester: { who: relativeToRoot(file), file }, entry, environment, testMode });
      if (problem) return problem;
      if (isAnEsModuleHere(target)) queue.push(target);
    }
  }
  return '';
};

/** An environment for a child: the given one (or this process's), with the guard in NODE_OPTIONS and the marker set. */
const guardedEnvironment = (environment, entry) => {
  const given = environment ?? process.env;
  const options = String(given.NODE_OPTIONS ?? '');
  return { ...given, NODE_OPTIONS: options.includes(`--import=${GUARD_URL}`) ? options : `${options} --import=${GUARD_URL}`.trim(), [INHERITED]: entry || '1' };
};

/**
 * child_process's starters, wrapped so whatever starts a child passes the guard on: an env given in the options
 * (or none, after process.env was changed) gets the guard and the marker back (the fourth pass on 393ab921, N3).
 * The options sit after the command and its argument array, when there is one; a callback after them is kept.
 */
const wrapChildProcess = (entry) => {
  const withArguments = (args) => (Array.isArray(args[0]) || (args[0] == null && args.length > 1) ? 1 : 0);
  // exec and execSync take no argument array, so their options come first all the same. (Node's own exec starts its
  // child through the exported execFile, so it would pass the guard on even unwrapped; it is wrapped regardless.)
  const starters = ['spawn', 'spawnSync', 'execFile', 'execFileSync', 'fork', 'exec', 'execSync'];
  const passOn = (optionsAt, rest) => {
    const args = [...rest];
    const at = optionsAt(args);
    if (args[at] && typeof args[at] === 'object') args[at] = { ...args[at], env: guardedEnvironment(args[at].env, entry) };
    else if (args[at] == null && at < args.length) args[at] = { env: guardedEnvironment(undefined, entry) };
    else args.splice(at, 0, { env: guardedEnvironment(undefined, entry) });
    return args;
  };
  for (const name of starters) {
    const optionsAt = withArguments;
    const original = childProcess[name];
    const wrapped = function startGuarded(command, ...rest) {
      return original.call(this, command, ...passOn(optionsAt, rest));
    };
    // util.promisify(exec) and (execFile) resolve with { stdout, stderr } through this; keep it, guarded too.
    const custom = original[promisify.custom];
    if (custom) wrapped[promisify.custom] = (command, ...rest) => custom(command, ...passOn(optionsAt, rest));
    childProcess[name] = wrapped;
  }
};

let installed = false;
/**
 * `testMode`: in a test process (a *.test.mjs run by node --test, or by one of RUNS_TEST_FILES), the guard is on with
 * one addition, that a file under tests/ may load the SDK, and it neither passes itself on to the test's children
 * (they are part of the test) nor refuses workers.
 */
export const installOperatorLoadGuard = ({ testMode = false } = {}) => {
  if (installed) return;
  installed = true;
  const entry = entryOf();
  const evaluated = process.execArgv.some((flag) => /^(?:-e|--eval|-p|--print)(?:=|$)/.test(flag));
  const mainFile = process.argv[1] && !evaluated ? realFile(path.resolve(process.argv[1])) : '';
  if (mainFile && (mainFile.endsWith('.mjs') || isAnEsModuleHere(mainFile))) {
    const problem = staticGraphRefusal(mainFile, entry, process.env, testMode);
    if (problem) throw Object.assign(new Error(problem), { code: 'ERR_OPERATOR_LOAD_REFUSED' });
  }
  registerHooks({
    resolve(specifier, context, nextResolve) {
      const result = nextResolve(specifier, context);
      const resolvedFile = fileOf(result.url);
      if (!resolvedFile) return result;
      const isTheProgram = Boolean(process.argv[1]) && resolvedFile === realFile(path.resolve(process.argv[1]));
      const problem = refusalFor({ resolvedFile, requester: requesterOf(context.parentURL), entry, isTheProgram, testMode });
      if (problem) throw Object.assign(new Error(problem), { code: 'ERR_OPERATOR_LOAD_REFUSED' });
      return result;
    },
  });
  if (testMode) return;
  // A child process starts guarded too, whatever env it is given; a worker thread would not, so none is started.
  wrapChildProcess(entry);
  workerThreads.Worker = class RefusedWorker {
    constructor() {
      throw Object.assign(new Error('REFUSED: an operator tool starts no worker thread (the load guard does not cross into one).'), { code: 'ERR_OPERATOR_LOAD_REFUSED' });
    }
  };
  syncBuiltinESMExports();
};

// Installed whenever this file is imported: every entry under scripts/ imports it first, and a guarded process passes
// it on to every child. In a test file run by node --test (or started plainly by one of RUNS_TEST_FILES, whose marker
// names it), it is installed in test mode: tests load the SDK against the emulators by design, so a file under tests/
// may, but an operator script a test pulls in is judged as anywhere else (the audit's fifth pass, follow-up 2), and
// the test's own children are part of the test. Everything else (a file under tests/ run plainly, node -e, a file
// elsewhere, another script, a package's program) is guarded in full (the fourth pass on 393ab921, N3).
const runByNodeTest = /^tests\/.*\.test\.mjs$/.test(entryOf())
  && (Boolean(process.env.NODE_TEST_CONTEXT) || RUNS_TEST_FILES.includes(process.env[INHERITED] ?? ''));
if (!runByNodeTest) installOperatorLoadGuard();
else installOperatorLoadGuard({ testMode: true });
if (runByNodeTest && (process.env[INHERITED] || String(process.env.NODE_OPTIONS ?? '').includes(GUARD_URL))) {
  // A test does not pass on a guard it did not install: what it starts is part of the test.
  process.env.NODE_OPTIONS = (process.env.NODE_OPTIONS ?? '').split(/\s+/).filter((option) => option !== `--import=${GUARD_URL}`).join(' ');
  delete process.env[INHERITED];
}
