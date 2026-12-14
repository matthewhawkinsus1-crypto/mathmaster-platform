// THE SEEDER'S TEST FILE REFUSES A HAND RUN WITH ODD VARIABLES, HAVING LOADED NOTHING.
// demoDistrictSeed.test.mjs is run here as a person might run it by hand, with emulator variables that
// name another machine, or another project, or one host missing. A resolve hook stops the run at the
// first module outside node's own and the emulator-only check: had the file loaded functions/index.js,
// the Admin SDK, the seeder or any other module before the check, the run would stop there instead, and
// nothing could open a connection either way.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const testFile = path.join(here, 'demoDistrictSeed.test.mjs');
const allowed = [pathToFileURL(testFile).href, pathToFileURL(path.join(here, 'emulatorOnly.mjs')).href];

// Runs in the child before its first module: anything resolved beyond node's own modules and the two
// files above stops the run, naming what was asked for.
const WATCH = `
import { registerHooks } from 'node:module';
const allowed = ${JSON.stringify(allowed)};
registerHooks({
  resolve(specifier, context, nextResolve) {
    const resolved = nextResolve(specifier, context);
    if (!resolved.url.startsWith('node:') && !allowed.includes(resolved.url)) throw new Error('LOADED BEFORE THE CHECK: ' + resolved.url);
    return resolved;
  },
});
`;

const EMULATOR_VARIABLES = ['FIRESTORE_EMULATOR_HOST', 'FIREBASE_AUTH_EMULATOR_HOST', 'FIREBASE_STORAGE_EMULATOR_HOST', 'STORAGE_EMULATOR_HOST', 'FIREBASE_DATABASE_EMULATOR_HOST', 'PUBSUB_EMULATOR_HOST', 'GCLOUD_PROJECT', 'GOOGLE_CLOUD_PROJECT', 'FIREBASE_CONFIG'];
const handRun = (variables) => {
  const env = { ...process.env };
  EMULATOR_VARIABLES.forEach((name) => { delete env[name]; });
  return spawnSync(process.execPath, ['--import', `data:text/javascript,${encodeURIComponent(WATCH)}`, testFile], {
    env: { ...env, ...variables }, encoding: 'utf8', timeout: 60_000,
  });
};

const ON_THIS_MACHINE = { FIRESTORE_EMULATOR_HOST: '127.0.0.1:8213', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9213', GCLOUD_PROJECT: 'demo-district-seed' };

test('a hand run with odd variables refuses before the test file loads any other module', () => {
  const cases = [
    [{ ...ON_THIS_MACHINE, FIRESTORE_EMULATOR_HOST: 'firestore.example.net:443' }, /FIRESTORE_EMULATOR_HOST does not name this machine/],
    [{ ...ON_THIS_MACHINE, FIREBASE_AUTH_EMULATOR_HOST: '' }, /FIREBASE_AUTH_EMULATOR_HOST is not set/],
    [{ ...ON_THIS_MACHINE, FIREBASE_STORAGE_EMULATOR_HOST: 'storage.example.net:443' }, /FIREBASE_STORAGE_EMULATOR_HOST does not name this machine/],
    [{ ...ON_THIS_MACHINE, GCLOUD_PROJECT: 'mathmaster-real' }, /not a demo- project/],
    [{}, /FIRESTORE_EMULATOR_HOST is not set/],
  ];
  for (const [variables, why] of cases) {
    const run = handRun(variables);
    const said = `${run.stdout}\n${run.stderr}`;
    assert.equal(run.error, undefined, String(run.error));
    assert.notEqual(run.status, 0, `${JSON.stringify(variables)}: the run failed`);
    assert.doesNotMatch(said, /LOADED BEFORE THE CHECK/, `${JSON.stringify(variables)}: nothing was loaded before the check`);
    assert.match(said, why, `${JSON.stringify(variables)}: the check's own refusal`);
    assert.match(said, /Refused: nothing was opened\. Run through npm run test:demo-district-seed:emulator\./);
    assert.doesNotMatch(said, /^(?:not )?ok \d/m, 'no test of the file ran');
  }
});

test('the watch itself stops a run that loads a module before the check', () => {
  // The same hook over a file that loads the seeder first: it is stopped, naming the seeder.
  const run = spawnSync(process.execPath, ['--import', `data:text/javascript,${encodeURIComponent(WATCH)}`, '--input-type=module', '-e', `await import(${JSON.stringify(pathToFileURL(path.join(here, 'seeder.mjs')).href)});`], {
    env: { ...process.env, ...ON_THIS_MACHINE }, encoding: 'utf8', timeout: 60_000,
  });
  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /LOADED BEFORE THE CHECK: file:.*\/demoDistrictSeed\/seeder\.mjs/);
});
