// MIXED BACKENDS ARE REFUSED, PROVEN AGAINST THE REAL TOOLS (operator tools
// safety audit, findings 1 to 3; scripts/lib/districtDataCli.mjs
// decideBackend). Each case runs a tool in its own process with an
// environment that would mix the emulator with a real project, or a demo-
// project with no emulator, and checks that the tool:
//
//   - exits 2 and says why ("Refused: nothing was opened");
//   - prints no backend notice (it was never opened);
//   - never initialised a Firebase Admin app or looked up a credential
//     (noted by the preload, backendRefusalPreload.mjs), and reached nothing
//     beyond this machine (the preload refuses every connection that is not
//     to the loopback address).
//
// The caller checks that the emulator's data did not change.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PRELOAD = path.join(repoRoot, 'tests/integration/support/backendRefusalPreload.mjs');
const EMULATOR_VARIABLES = ['FIRESTORE_EMULATOR_HOST', 'FIREBASE_AUTH_EMULATOR_HOST', 'FIREBASE_STORAGE_EMULATOR_HOST', 'STORAGE_EMULATOR_HOST'];
/** A project id that is not demo-: what a real one looks like. Nothing is ever sent to it (the preload refuses the network). */
export const NOT_DEMO_PROJECT = 'mathmaster-mixed-backend-example';

/**
 * The mixed states for a tool that opens `services` (of firestore, auth,
 * storage), given the emulator hosts this suite runs: each is { name, env, project }.
 */
export const mixedBackendCases = ({ services, demoProject, hosts }) => {
  const variableOf = { firestore: 'FIRESTORE_EMULATOR_HOST', auth: 'FIREBASE_AUTH_EMULATOR_HOST', storage: 'FIREBASE_STORAGE_EMULATOR_HOST' };
  const all = Object.fromEntries(services.map((service) => [variableOf[service], hosts[service]]));
  const cases = [];
  for (const service of ['firestore', 'auth', 'storage']) {
    // One emulator variable alone, with a real-looking project (the audit's scenario) and with a demo- one.
    const alone = { [variableOf[service]]: hosts[service] ?? '127.0.0.1:1' };
    if (services.length > 1 || !services.includes(service)) {
      cases.push({ name: `only ${variableOf[service]}, a real project`, env: alone, project: NOT_DEMO_PROJECT });
      cases.push({ name: `only ${variableOf[service]}, a demo- project`, env: alone, project: demoProject });
    }
  }
  for (const service of services) {
    if (services.length < 2) continue;
    const { [variableOf[service]]: _left, ...rest } = all;
    cases.push({ name: `every emulator but ${service}`, env: rest, project: demoProject });
  }
  cases.push({ name: 'only STORAGE_EMULATOR_HOST, a real project', env: { STORAGE_EMULATOR_HOST: hosts.storage ?? '127.0.0.1:1' }, project: NOT_DEMO_PROJECT });
  cases.push({ name: 'every emulator this tool opens, a real project', env: all, project: NOT_DEMO_PROJECT });
  cases.push({ name: 'every emulator this tool opens, a demo- project, Firestore pointed at another machine', env: { ...all, FIRESTORE_EMULATOR_HOST: '10.0.0.5:8187' }, project: demoProject });
  cases.push({ name: 'no emulator at all, a demo- project', env: {}, project: demoProject });
  return cases;
};

/** Run one tool in one mixed state and check it refused before opening anything. `args(project)` builds its command line. */
export const assertBackendRefused = ({ tool, args, testCase }) => {
  const env = { ...process.env };
  EMULATOR_VARIABLES.forEach((variable) => delete env[variable]);
  const log = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'backend-refusal-')), 'loads.jsonl');
  Object.assign(env, testCase.env, { BACKEND_REFUSAL_LOG: log });
  const run = spawnSync(process.execPath, ['--import', PRELOAD, tool, ...args(testCase.project)], { cwd: repoRoot, encoding: 'utf8', env });
  const noted = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n').filter(Boolean).map((line) => JSON.parse(line)) : [];
  fs.rmSync(path.dirname(log), { recursive: true, force: true });
  const where = `${tool}, ${testCase.name}:\n${run.stdout}${run.stderr}`;
  assert.equal(run.status, 2, where);
  assert.match(run.stderr, /Refused: nothing was opened\./, where);
  assert.doesNotMatch(run.stdout + run.stderr, /^Backend: /m, `${where}\nno backend was opened, so none is announced`);
  assert.deepEqual(noted, [], `${where}\nno app was initialised, no credential looked up, and nothing left the machine`);
  return run;
};
