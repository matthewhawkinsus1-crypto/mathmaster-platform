// THE DEMO DISTRICT SEEDER'S EMULATOR-ONLY CHECK, in a module that imports nothing: the seeder's test
// calls it before it loads anything else, so a hand run with odd variables refuses before any module
// that could open a connection (functions/index.js, the Admin SDK) is loaded.

/** The emulator variables, each of which, when set, must name this machine. */
const EMULATOR_VARIABLES = ['FIRESTORE_EMULATOR_HOST', 'FIREBASE_AUTH_EMULATOR_HOST', 'FIREBASE_STORAGE_EMULATOR_HOST', 'STORAGE_EMULATOR_HOST', 'FIREBASE_DATABASE_EMULATOR_HOST', 'PUBSUB_EMULATOR_HOST'];
const LOOPBACK = /^(?:localhost|127(?:\.\d{1,3}){3}|\[::1\]|::1)(?::\d{1,5})?$/i;
const onThisMachine = (value) => LOOPBACK.test(String(value).replace(/^https?:\/\//i, '').replace(/\/+$/, ''));

/** Why the seeder may not run against this environment, or null. */
export const emulatorOnlyProblem = (environment = process.env) => {
  for (const variable of ['FIRESTORE_EMULATOR_HOST', 'FIREBASE_AUTH_EMULATOR_HOST']) {
    if (!environment[variable]) return `${variable} is not set. The demo district's seeder runs on the emulators only. Refused: nothing was opened.`;
  }
  for (const variable of EMULATOR_VARIABLES.filter((name) => environment[name])) {
    if (!onThisMachine(environment[variable])) return `${variable} does not name this machine. Refused: nothing was opened.`;
  }
  if (!String(environment.GCLOUD_PROJECT || '').startsWith('demo-')) {
    return 'The project (GCLOUD_PROJECT) is not a demo- project, which exists only in the emulators. Refused: nothing was opened.';
  }
  return null;
};
