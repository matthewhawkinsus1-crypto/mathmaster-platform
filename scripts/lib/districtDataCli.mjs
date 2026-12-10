// What the district export, readback and purge scripts share: reading the
// command line strictly, and opening the database only when told to.

import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

/**
 * The command line, strictly: `flags` take no value, `values` take one. An
 * argument this script does not know stops it (exit 2): a mistyped
 * `--execute` must never quietly become something else.
 */
export const readArguments = (argv, { flags = [], values = [] } = {}) => {
  const found = { flags: new Set(), values: {}, problems: [] };
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (flags.includes(argument)) {
      found.flags.add(argument);
    } else if (values.includes(argument)) {
      const value = argv[index + 1];
      if (value === undefined || value.startsWith('--')) found.problems.push(`${argument} needs a value.`);
      else {
        if (Object.hasOwn(found.values, argument)) found.problems.push(`${argument} was given twice.`);
        found.values[argument] = value;
        index += 1;
      }
    } else {
      found.problems.push(`Unknown argument "${argument}".`);
    }
  }
  return found;
};

/**
 * The Admin SDK's Firestore for a project that was typed out. With
 * FIRESTORE_EMULATOR_HOST set this is the local emulator and needs no
 * credentials; otherwise it uses the operator's own Google credentials.
 */
export const openDatabase = (project) => {
  const functionsRequire = createRequire(path.resolve('functions/index.js'));
  const { initializeApp, applicationDefault } = functionsRequire('firebase-admin/app');
  const { getFirestore } = functionsRequire('firebase-admin/firestore');
  const emulator = process.env.FIRESTORE_EMULATOR_HOST || '';
  const app = initializeApp(emulator ? { projectId: project } : { credential: applicationDefault(), projectId: project });
  return { db: getFirestore(app), emulator };
};

/**
 * The database, the sign-in accounts and one storage bucket of a project that
 * was typed out, from one Admin app (scripts/purge-district-accounts.mjs).
 * Called only for an execution; a dry run opens nothing.
 */
export const openAdminServices = (project, bucketName) => {
  const functionsRequire = createRequire(path.resolve('functions/index.js'));
  const { initializeApp, applicationDefault } = functionsRequire('firebase-admin/app');
  const { getFirestore } = functionsRequire('firebase-admin/firestore');
  const { getAuth } = functionsRequire('firebase-admin/auth');
  const { getStorage } = functionsRequire('firebase-admin/storage');
  const app = initializeApp({ credential: applicationDefault(), projectId: project });
  return { db: getFirestore(app), auth: getAuth(app), bucket: getStorage(app).bucket(bucketName) };
};

/**
 * The sign-in accounts and the database of a project that was typed out
 * (scripts/backfill-district-claims.mjs). With FIREBASE_AUTH_EMULATOR_HOST and
 * FIRESTORE_EMULATOR_HOST set these are the local emulators, with no credentials.
 */
export const openAccountsAndDatabase = (project) => {
  const functionsRequire = createRequire(path.resolve('functions/index.js'));
  const { initializeApp, applicationDefault } = functionsRequire('firebase-admin/app');
  const { getFirestore } = functionsRequire('firebase-admin/firestore');
  const { getAuth } = functionsRequire('firebase-admin/auth');
  const emulator = Boolean(process.env.FIREBASE_AUTH_EMULATOR_HOST && process.env.FIRESTORE_EMULATOR_HOST);
  const app = initializeApp(emulator ? { projectId: project } : { credential: applicationDefault(), projectId: project });
  return { auth: getAuth(app), db: getFirestore(app), emulator };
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
