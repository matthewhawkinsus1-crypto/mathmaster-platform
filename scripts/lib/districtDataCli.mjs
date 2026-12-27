// What the district export, readback and purge scripts share: reading the
// command line strictly, and opening the database only when told to.

import { execFileSync } from 'node:child_process';
import { generateKeyPairSync } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * The command line, strictly: `flags` take no value, `values` take one, and
 * `repeated` take one each time they are given (collected in a list). An
 * argument this script does not know stops it (exit 2): a mistyped
 * `--execute` must never quietly become something else.
 */
export const readArguments = (argv, { flags = [], values = [], repeated = [] } = {}) => {
  const found = { flags: new Set(), values: {}, lists: Object.fromEntries(repeated.map((name) => [name, []])), problems: [] };
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (flags.includes(argument)) {
      found.flags.add(argument);
    } else if (values.includes(argument) || repeated.includes(argument)) {
      const value = argv[index + 1];
      if (value === undefined || value.startsWith('--')) found.problems.push(`${argument} needs a value.`);
      else {
        if (repeated.includes(argument)) found.lists[argument].push(value);
        else {
          if (Object.hasOwn(found.values, argument)) found.problems.push(`${argument} was given twice.`);
          found.values[argument] = value;
        }
        index += 1;
      }
    } else {
      found.problems.push(`Unknown argument "${argument}".`);
    }
  }
  return found;
};

/**
 * WHICH BACKEND A TOOL IS ON: decided once, from every emulator variable,
 * before anything is opened (operator tools safety audit, findings 1 to 3).
 *
 * The Admin SDK follows each emulator variable on its own: Firestore follows
 * FIRESTORE_EMULATOR_HOST, Auth FIREBASE_AUTH_EMULATOR_HOST, Storage
 * FIREBASE_STORAGE_EMULATOR_HOST (or STORAGE_EMULATOR_HOST). One variable set
 * alone would mix the emulator with a real project: a check read from the
 * emulator, then a delete on the real accounts. So:
 *
 *   - NO emulator variable set: the LIVE project, with the operator's own
 *     Google credentials. A `demo-` project is refused: it exists only in
 *     the emulators.
 *   - ANY emulator variable set: EVERY service this tool opens must have its
 *     emulator variable set, every emulator variable must point at this
 *     machine (a loopback address), and the project must be `demo-` (which no
 *     real project can be). Anything in between is refused before anything
 *     opens.
 *
 * A tool DECLARES the services it opens, and the opener hands back only
 * those: reaching for one it did not declare throws, never a live client, so
 * a tool cannot quietly start using a service its backend was not decided for.
 *
 * Either way, the tool prints which backend it is on (on stderr, so a
 * report's own output is unchanged) before it reads or writes anything.
 */
export const BACKEND_SERVICES = Object.freeze({
  firestore: Object.freeze({ name: 'Firestore', variables: Object.freeze(['FIRESTORE_EMULATOR_HOST']) }),
  auth: Object.freeze({ name: 'Auth', variables: Object.freeze(['FIREBASE_AUTH_EMULATOR_HOST']) }),
  storage: Object.freeze({ name: 'Storage', variables: Object.freeze(['FIREBASE_STORAGE_EMULATOR_HOST', 'STORAGE_EMULATOR_HOST']) }),
});
export const EMULATOR_VARIABLES = Object.freeze(Object.values(BACKEND_SERVICES).flatMap((service) => service.variables));
const DEMO_PROJECT = /^demo-[a-z0-9-]+$/;
const withoutScheme = (value) => value.replace(/^https?:\/\//, '').replace(/\/$/, '');
const HOST_AND_PORT = /^(?:\[[0-9a-f:]+\]|[A-Za-z0-9.-]+)(?::\d{1,5})?$/;
const LOOPBACK = /^(?:localhost|127(?:\.\d{1,3}){3}|\[::1\]|::1)(?::\d+)?$/;
/** Whether an emulator variable's value names this machine. */
export const isLoopbackHost = (value) => LOOPBACK.test(withoutScheme(String(value)));

/**
 * { backend: 'emulator' | 'live', hosts, notice, problems } for a typed
 * project and the services a tool opens ('firestore', 'auth', 'storage').
 * Pure: reads only the environment it is given.
 */
export const decideBackend = ({ project, services, environment = process.env }) => {
  const unknown = services.filter((service) => !Object.hasOwn(BACKEND_SERVICES, service));
  if (unknown.length || !services.length) throw new Error(`decideBackend: unknown services ${unknown.join(', ') || '(none)'}.`);
  const set = EMULATOR_VARIABLES.filter((variable) => Boolean(environment[variable]));
  const problems = [];
  const names = services.map((service) => BACKEND_SERVICES[service].name).join(', ');
  if (!set.length) {
    if (typeof project === 'string' && project.startsWith('demo-')) {
      problems.push(`Project ${project} is a demo- project, which exists only in the emulators, and no emulator variable is set (${EMULATOR_VARIABLES.join(', ')}). Refused: nothing was opened.`);
    }
    return { backend: 'live', hosts: {}, problems, notice: `Backend: the LIVE project ${project} (${names}), with your own Google credentials.` };
  }
  const hosts = {};
  for (const service of services) {
    const { name, variables } = BACKEND_SERVICES[service];
    // STORAGE_EMULATOR_HOST alone is written with a scheme (http://host:port); FIREBASE_STORAGE_EMULATOR_HOST, the same emulator, has none.
    const values = [...new Set(variables.filter((variable) => environment[variable]).map((variable) => (variable === 'STORAGE_EMULATOR_HOST' ? withoutScheme(environment[variable]) : environment[variable])))];
    if (!values.length) problems.push(`${set.join(', ')} ${set.length === 1 ? 'is' : 'are'} set, but this tool also opens ${name} and ${variables.join(' or ')} is not: one service would be the emulator and another the real project. Refused: nothing was opened.`);
    else if (values.length > 1) problems.push(`${variables.join(' and ')} name different ${name} emulators. Refused: nothing was opened.`);
    else hosts[service] = values[0];
  }
  // Every other variable is host:port exactly as the SDK reads it (the lead's N1): http://localhost:8080 would be
  // printed as one backend and rejected by the SDK, so it is refused here, before anything is announced or opened.
  for (const variable of set.filter((name) => name !== 'STORAGE_EMULATOR_HOST' && !HOST_AND_PORT.test(environment[name]))) {
    problems.push(`${variable} is "${environment[variable]}": it must be host:port, with no scheme or path, as the Admin SDK reads it. Refused: nothing was opened.`);
  }
  for (const variable of set.filter((name) => !isLoopbackHost(environment[name]))) {
    problems.push(`${variable} points at ${environment[variable]}, which is not this machine: an emulator is always local. Refused: nothing was opened.`);
  }
  if (typeof project !== 'string' || !DEMO_PROJECT.test(project)) {
    problems.push(`An emulator variable is set (${set.join(', ')}), so the project must be a demo- project, which no real project can be; "${project}" is not. Refused: nothing was opened.`);
  }
  const where = services.map((service) => `${BACKEND_SERVICES[service].name} at ${hosts[service] ?? '(not set)'}`).join(', ');
  return { backend: 'emulator', hosts, problems, notice: `Backend: the EMULATORS (${where}) for ${project}, not a real project.` };
};

const functionsRequire = createRequire(new URL('../../functions/index.js', import.meta.url));

/**
 * Decide the backend, print it, and stop the tool (exit 2) when it is
 * refused, before the Admin SDK is even loaded. Returns the decision.
 */
const settleBackend = (project, services) => {
  const decision = decideBackend({ project, services });
  if (decision.problems.length) {
    decision.problems.forEach((problem) => console.error(problem));
    process.exit(2);
  }
  console.error(decision.notice);
  return decision;
};

let appsOpened = 0;
/**
 * Against the emulators, a stand-in credential: without one the Admin SDK goes
 * looking for one and probes the cloud metadata server, so an emulator run
 * reached off the machine. Firestore's admin client takes only a certificate
 * or application-default credential, so the stand-in is a certificate for a
 * key made here, used by nobody: the emulators accept any token and sign
 * nothing. Never used against a live project (decideBackend).
 */
let emulatorKey = null;
const emulatorCredential = (project, cert) => {
  if (!emulatorKey) emulatorKey = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' });
  return cert({ projectId: project, clientEmail: `emulator@${project}.iam.gserviceaccount.com`, privateKey: emulatorKey });
};

const openApp = (project, decision) => {
  const { initializeApp, applicationDefault, cert } = functionsRequire('firebase-admin/app');
  appsOpened += 1;
  return initializeApp(decision.backend === 'emulator'
    ? { credential: emulatorCredential(project, cert), projectId: project }
    : { credential: applicationDefault(), projectId: project }, `operator-tool-${appsOpened}`);
};

const CLIENT_OF = Object.freeze({ firestore: 'db', auth: 'auth', storage: 'bucket' });

/**
 * The services a tool DECLARED, and only those, for a project that was typed
 * out: `db` (Firestore), `auth` (Auth), `bucket` (one Storage bucket),
 * `emulator` (the decision), `hosts`. A client the tool did not declare is
 * not there to reach for: asking for it throws.
 */
export const openServices = (project, services, { bucketName = '' } = {}) => {
  const decision = settleBackend(project, services);
  const app = openApp(project, decision);
  const opened = { emulator: decision.backend === 'emulator', hosts: { ...decision.hosts } };
  const declared = new Set(services);
  for (const [service, client] of Object.entries(CLIENT_OF)) {
    if (declared.has(service)) continue;
    Object.defineProperty(opened, client, {
      enumerable: false,
      get() {
        throw new Error(`This tool declared that it opens ${services.map((name) => BACKEND_SERVICES[name].name).join(', ')} only; it may not reach for ${BACKEND_SERVICES[service].name}, whose backend was never decided.`);
      },
    });
  }
  if (declared.has('firestore')) opened.db = functionsRequire('firebase-admin/firestore').getFirestore(app);
  // A field's own settings (its time-to-live policy; readiness line 14), read through the Firestore admin API with
  // the same credential the tool's database uses. READS ONLY. None against the emulator, which has no such settings.
  if (declared.has('firestore')) {
    opened.readFirestoreField = decision.backend === 'emulator' ? null : async (name) => {
      const client = new (functionsRequire('@google-cloud/firestore').v1.FirestoreAdminClient)({ projectId: project });
      try {
        const [field] = await client.getField({ name });
        return field;
      } finally {
        await client.close();
      }
    };
  }
  if (declared.has('auth')) opened.auth = functionsRequire('firebase-admin/auth').getAuth(app);
  if (declared.has('storage')) opened.bucket = functionsRequire('firebase-admin/storage').getStorage(app).bucket(bucketName);
  return opened;
};

/**
 * Firestore alone. `emulator` is the emulator's host, or '' for the live
 * project; Auth and Storage were not declared and cannot be reached.
 */
export const openDatabase = (project) => {
  const opened = openServices(project, ['firestore']);
  opened.emulator = opened.hosts.firestore ?? '';
  return opened;
};

/** Whether the three local emulators are set for a `demo-` project, which no real project can be (decideBackend, with all three services). */
export const adminServicesAreEmulated = (project, environment = process.env) => {
  const decision = decideBackend({ project, services: ['firestore', 'auth', 'storage'], environment });
  return decision.backend === 'emulator' && !decision.problems.length;
};

/**
 * The database, the sign-in accounts and one storage bucket
 * (scripts/purge-district-accounts.mjs). Called only for an execution; a dry
 * run opens nothing. All three are the emulators or all three are live.
 */
export const openAdminServices = (project, bucketName) => openServices(project, ['firestore', 'auth', 'storage'], { bucketName });

/**
 * The sign-in accounts and the database (scripts/backfill-district-claims.mjs,
 * scripts/district-readiness.mjs). Both are the emulators or both are live;
 * Storage was not declared and cannot be reached.
 */
export const openAccountsAndDatabase = (project) => openServices(project, ['firestore', 'auth']);

/**
 * FILES THAT NAME STUDENTS AND STAFF (operator tools safety audit, findings
 * 10 and 11). The journals, lists, exports, plans and certificates these
 * tools write hold student ids and teacher emails. So every tool that writes
 * one:
 *   - keeps what it creates private to its owner (keepOutputPrivate: a umask
 *     of 077, so directories are 0700 and files 0600, whatever the shell's
 *     umask), set before anything is written;
 *   - refuses an output place inside this repository (outsideRepositoryProblem),
 *     where a file could be committed and pushed.
 */
export const REPOSITORY_ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));

export const keepOutputPrivate = () => process.umask(0o077);

/** The real place a path would be, following links through the part of it that exists. */
const realPlace = (target) => {
  const absolute = path.resolve(target);
  const rest = [];
  let existing = absolute;
  while (!fs.existsSync(existing)) {
    rest.unshift(path.basename(existing));
    const parent = path.dirname(existing);
    if (parent === existing) break;
    existing = parent;
  }
  return path.join(fs.realpathSync(existing), ...rest);
};

/** A sentence when `target` is inside this repository (links followed), or ''. */
export const outsideRepositoryProblem = (target, flag = '--out', root = REPOSITORY_ROOT) => {
  if (typeof target !== 'string' || !target) return '';
  const place = realPlace(target);
  const repository = fs.realpathSync(root);
  const inside = place === repository || place.startsWith(`${repository}${path.sep}`);
  return inside ? `${flag} ${target} is inside the repository (${repository}). What this tool writes names students and staff: write it outside the repository, where it cannot be committed.` : '';
};

/**
 * A sentence when an --out that already exists can be written by anyone but
 * its owner (group- or world-writable), or belongs to someone other than the
 * user running the tool (who could change its mode, or what is in it, at
 * will: the fourth pass on 393ab921, N6), or ''. Such a place is refused,
 * never chmodded or chowned: it is someone's directory (the audit's R10). A
 * place that does not exist yet is created private (keepOutputPrivate).
 * `me` is the user id judged against (this process's, unless a test says).
 */
export const writableByOthersProblem = (target, flag = '--out', me = typeof process.getuid === 'function' ? process.getuid() : null) => {
  if (typeof target !== 'string' || !target || !fs.existsSync(target)) return '';
  const { mode: fullMode, uid } = fs.statSync(target);
  const mode = fullMode & 0o777;
  if (mode & 0o022) return `${flag} ${target} can be written by others (mode ${mode.toString(8).padStart(3, '0')}). What this tool writes names students and staff: give a new directory, or one only you can write to. It is never chmodded here.`;
  if (me !== null && uid !== me) return `${flag} ${target} belongs to another user (uid ${uid}), who can change it at will. What this tool writes names students and staff: give a new directory, or one of your own.`;
  return '';
};

/**
 * A sentence when the place an --out is (or will be) made in can be changed by
 * someone else, or ''. The REAL place is judged: the deepest part of the path
 * that exists is resolved through every link (realpath), and then its real
 * parent (or itself, for an --out not made yet) and every real directory above
 * it, up to /, must be:
 *   - not writable by group or others without the sticky bit (/tmp, mode
 *     1777, is writable by all but sticky: only an entry's owner may remove it);
 *   - owned by this user or by root: another user owns what is in it, and can
 *     change its mode at will.
 * An --out with a `..` in it is refused outright: what it names depends on
 * links the reader cannot see. (The re-checks of c64d500b, 6e60d81b and
 * 1afd2ede.)
 */
export const openParentProblem = (target, flag = '--out') => {
  if (typeof target !== 'string' || !target) return '';
  if (target.split(/[\\/]+/).includes('..')) return `${flag} ${target} has a ".." in it. Give the place itself, with no "..": what it names depends on links that cannot be seen from the path.`;
  let place = path.resolve(target);
  const exists = (candidate) => {
    try {
      fs.lstatSync(candidate);
      return true;
    } catch {
      return false;
    }
  };
  let made = exists(place);
  while (!made && path.dirname(place) !== place) {
    place = path.dirname(place);
    made = exists(place);
  }
  let real;
  try {
    real = fs.realpathSync(place);
  } catch {
    return `${flag} ${target} goes through a link that leads nowhere (${place}). Give a real directory.`;
  }
  if (place === path.resolve(target)) real = path.dirname(real);
  const me = typeof process.getuid === 'function' ? process.getuid() : null;
  for (let above = real; ; above = path.dirname(above)) {
    const { mode: fullMode, uid } = fs.statSync(above);
    const mode = fullMode & 0o7777;
    if (mode & 0o022 && !(mode & 0o1000)) {
      return `${flag} ${target} is under ${above}, which others can write to without the sticky bit (mode ${mode.toString(8).padStart(4, '0')}): anyone could rename or replace what this writes there. What this tool writes names students and staff: give a directory under ones only you can write to.`;
    }
    if (me !== null && uid !== me && uid !== 0) {
      return `${flag} ${target} is under ${above}, which belongs to another user (uid ${uid}), who can change it at will. What this tool writes names students and staff: give a directory under ones that are yours or root's.`;
    }
    if (path.dirname(above) === above) return '';
  }
};

/** Every reason an --out may not be used: inside the repository, writable by others, or in a place others can change. '' when it may. */
export const outputPlaceProblem = (target, flag = '--out', me = undefined) => outsideRepositoryProblem(target, flag) || writableByOthersProblem(target, flag, me) || openParentProblem(target, flag);

/**
 * FieldValue, FieldPath and Timestamp, the three values a tool may take from firebase-admin/firestore: read
 * through here, because only the opener may load any part of the Admin SDK (scripts/lib/operatorLoadGuard.mjs).
 * They open nothing.
 */
export const firestoreValues = () => {
  const { FieldValue, FieldPath, Timestamp } = functionsRequire('firebase-admin/firestore');
  return { FieldValue, FieldPath, Timestamp };
};

/** Which commit of the tool ran, for a manifest or a certificate. Empty when it cannot be told. */
export const toolVersion = (name) => {
  let gitSha = '';
  try {
    gitSha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    gitSha = '';
  }
  return { name, gitSha };
};

export const machineUser = () => {
  try {
    return os.userInfo().username;
  } catch {
    return '';
  }
};
