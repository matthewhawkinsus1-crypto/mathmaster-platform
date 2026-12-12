// WHICH BACKEND AN OPERATOR TOOL IS ON (scripts/lib/districtDataCli.mjs
// decideBackend; operator tools safety audit, findings 1 to 3). Decided once,
// from every emulator variable, before anything opens:
//
//   - none set: the live project; a demo- project is refused;
//   - any set: every service the tool opens must be emulated, and the project
//     must be demo-; anything in between is refused;
//   - either way, one notice says which.
//
// The emulator suites run the real tools in every mixed state
// (tests/integration/support/backendRefusal.mjs): readiness and the claims
// pass in tests/integration/districtReadiness/, the accounts purge in
// tests/integration/districtExportPurge/accountsPurge.test.mjs.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  BACKEND_SERVICES, EMULATOR_VARIABLES, adminServicesAreEmulated, decideBackend, isLoopbackHost, openAccountsAndDatabase, openAdminServices, openDatabase, openServices, readArguments,
} from '../../scripts/lib/districtDataCli.mjs';

const ALL = { FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9187', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8187', FIREBASE_STORAGE_EMULATOR_HOST: '127.0.0.1:9197' };
const THREE = ['firestore', 'auth', 'storage'];
const decide = (project, services, environment) => decideBackend({ project, services, environment });
const refusedFor = (decision) => decision.problems.join(' ');

test('every emulator variable the Admin SDK follows is read', () => {
  assert.deepEqual(EMULATOR_VARIABLES, ['FIRESTORE_EMULATOR_HOST', 'FIREBASE_AUTH_EMULATOR_HOST', 'FIREBASE_STORAGE_EMULATOR_HOST', 'STORAGE_EMULATOR_HOST']);
  assert.deepEqual(Object.keys(BACKEND_SERVICES), THREE);
});

test('no emulator variable: the live project, named; a demo- project is refused', () => {
  const live = decide('mathmaster-example', THREE, {});
  assert.deepEqual(live, { backend: 'live', hosts: {}, problems: [], notice: 'Backend: the LIVE project mathmaster-example (Firestore, Auth, Storage), with your own Google credentials.' });
  assert.equal(decide('mathmaster-example', ['firestore'], { FIRESTORE_EMULATOR_HOST: '' }).backend, 'live', 'an empty variable is not set');
  const demo = decide('demo-district-x', ['firestore'], {});
  assert.equal(demo.backend, 'live');
  assert.match(refusedFor(demo), /^Project demo-district-x is a demo- project, which exists only in the emulators, and no emulator variable is set .*Refused: nothing was opened\.$/);
});

test('every service the tool opens emulated, and a demo- project: the emulators, named with their hosts', () => {
  assert.deepEqual(decide('demo-x', THREE, ALL), {
    backend: 'emulator',
    hosts: { firestore: '127.0.0.1:8187', auth: '127.0.0.1:9187', storage: '127.0.0.1:9197' },
    problems: [],
    notice: 'Backend: the EMULATORS (Firestore at 127.0.0.1:8187, Auth at 127.0.0.1:9187, Storage at 127.0.0.1:9197) for demo-x, not a real project.',
  });
  assert.deepEqual(decide('demo-x', ['firestore'], { FIRESTORE_EMULATOR_HOST: '127.0.0.1:8187' }).problems, [], 'a Firestore-only tool needs only the Firestore emulator');
  assert.deepEqual(decide('demo-x', ['firestore', 'auth'], { FIRESTORE_EMULATOR_HOST: '127.0.0.1:1', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:2' }).problems, []);
  assert.deepEqual(decide('demo-x', ['storage'], { STORAGE_EMULATOR_HOST: '127.0.0.1:3' }).hosts, { storage: '127.0.0.1:3' }, 'either Storage variable');
  assert.deepEqual(decide('demo-x', ['storage'], { STORAGE_EMULATOR_HOST: '127.0.0.1:3', FIREBASE_STORAGE_EMULATOR_HOST: '127.0.0.1:3' }).problems, [], 'both, naming the same emulator');
  assert.deepEqual(decide('demo-x', ['storage'], { STORAGE_EMULATOR_HOST: 'http://127.0.0.1:3', FIREBASE_STORAGE_EMULATOR_HOST: '127.0.0.1:3' }), { backend: 'emulator', hosts: { storage: '127.0.0.1:3' }, problems: [], notice: 'Backend: the EMULATORS (Storage at 127.0.0.1:3) for demo-x, not a real project.' }, 'the same emulator, one written with its scheme (as the emulator suite sets it)');
});

test('anything in between is refused: one service emulated and another not, whatever the project', () => {
  for (const project of ['demo-x', 'mathmaster-example']) {
    for (const [variable, host] of Object.entries(ALL)) {
      const decision = decide(project, THREE, { [variable]: host });
      assert.equal(decision.backend, 'emulator', `${variable} alone`);
      assert.match(refusedFor(decision), /one service would be the emulator and another the real project\. Refused: nothing was opened\./, `${project}, ${variable} alone`);
    }
    for (const left of Object.keys(ALL)) {
      const decision = decide(project, THREE, { ...ALL, [left]: '' });
      assert.match(refusedFor(decision), new RegExp(`${left}.* is not`), `${project}, all but ${left}`);
    }
    // A Firestore-only tool with only another service's variable set.
    assert.match(refusedFor(decide(project, ['firestore'], { FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:1' })), /this tool also opens Firestore and FIRESTORE_EMULATOR_HOST is not/);
    assert.match(refusedFor(decide(project, ['firestore'], { STORAGE_EMULATOR_HOST: '127.0.0.1:1' })), /this tool also opens Firestore/);
  }
  assert.match(refusedFor(decide('demo-x', ['storage'], { STORAGE_EMULATOR_HOST: '127.0.0.1:3', FIREBASE_STORAGE_EMULATOR_HOST: '127.0.0.1:4' })), /name different Storage emulators/);
});

test('only STORAGE_EMULATOR_HOST may carry a scheme; every other emulator variable is host:port as the SDK reads it (the lead\'s N1)', () => {
  for (const [variable, services] of [['FIRESTORE_EMULATOR_HOST', ['firestore']], ['FIREBASE_AUTH_EMULATOR_HOST', ['firestore', 'auth']], ['FIREBASE_STORAGE_EMULATOR_HOST', ['storage']]]) {
    for (const value of ['http://localhost:8080', 'https://127.0.0.1:8080', 'localhost:8080/', '127.0.0.1:8080/v1', 'localhost:8080 ']) {
      const environment = { FIRESTORE_EMULATOR_HOST: '127.0.0.1:1', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:2', FIREBASE_STORAGE_EMULATOR_HOST: '127.0.0.1:3', [variable]: value };
      const decision = decide('demo-x', services, environment);
      assert.ok(decision.problems.includes(`${variable} is "${value}": it must be host:port, with no scheme or path, as the Admin SDK reads it. Refused: nothing was opened.`), `${variable}=${value}`);
    }
  }
  assert.deepEqual(decide('demo-x', ['firestore'], { FIRESTORE_EMULATOR_HOST: 'localhost:8080' }).problems, []);
  assert.deepEqual(decide('demo-x', ['firestore'], { FIRESTORE_EMULATOR_HOST: '[::1]:8080' }).problems, []);
  assert.deepEqual(decide('demo-x', ['storage'], { STORAGE_EMULATOR_HOST: 'http://127.0.0.1:3' }).problems, [], 'the one that is written with a scheme');
  assert.equal(decide('demo-x', ['firestore'], { FIRESTORE_EMULATOR_HOST: 'http://localhost:8080' }).hosts.firestore, 'http://localhost:8080', 'never printed as anything but what was set');
});

test('with any emulator variable set, the project must be demo-', () => {
  for (const project of ['mathmaster-example', 'demo', 'demo-', 'Demo-x', 'demo_x', 'xdemo-x', '', undefined, null]) {
    const decision = decide(project, ['firestore'], { FIRESTORE_EMULATOR_HOST: '127.0.0.1:1' });
    assert.match(refusedFor(decision), /so the project must be a demo- project, which no real project can be/, String(project));
  }
});

test('with any emulator variable set, every one must point at this machine', () => {
  for (const host of ['127.0.0.1:8187', 'localhost:8187', '127.0.0.5:1', '[::1]:8187', '::1', 'http://127.0.0.1:9197', 'localhost']) assert.equal(isLoopbackHost(host), true, host);
  for (const host of ['10.0.0.5:8187', 'firestore.googleapis.com', 'emulator.example.test:8187', '127.0.0.1.example.test:1', 'notlocalhost:8187', '10.127.0.0.1:8187', 'emulator.example.test.localhost:8187', '0.0.0.0:8187', 'http://192.168.1.2:9197', '']) assert.equal(isLoopbackHost(host), false, host);
  const remote = decide('demo-x', ['firestore'], { FIRESTORE_EMULATOR_HOST: '10.0.0.5:8187' });
  assert.deepEqual(remote.problems, ['FIRESTORE_EMULATOR_HOST points at 10.0.0.5:8187, which is not this machine: an emulator is always local. Refused: nothing was opened.']);
  assert.match(refusedFor(decide('demo-x', ['firestore'], { FIRESTORE_EMULATOR_HOST: '127.0.0.1:8187', FIREBASE_AUTH_EMULATOR_HOST: 'auth.example.test:9099' })),
    /FIREBASE_AUTH_EMULATOR_HOST points at auth\.example\.test:9099, which is not this machine/, 'even a variable for a service the tool does not open');
});

test('the decision reads only the environment it is given, and refuses an unknown service', () => {
  assert.throws(() => decide('demo-x', ['bigquery'], {}), /unknown services bigquery/);
  assert.throws(() => decide('demo-x', [], {}), /unknown services/);
});

test('adminServicesAreEmulated: all three emulators and a demo- project, nothing less', () => {
  assert.equal(adminServicesAreEmulated('demo-district-export-purge', ALL), true);
  for (const missing of Object.keys(ALL)) assert.equal(adminServicesAreEmulated('demo-district-export-purge', { ...ALL, [missing]: '' }), false, `without ${missing}`);
  for (const project of ['mathmaster-live', 'demo', 'demo-', 'Demo-x', 'demo_x', '', undefined]) assert.equal(adminServicesAreEmulated(project, ALL), false, String(project));
  assert.equal(adminServicesAreEmulated('demo-x', {}), false);
});

test('a tool gets only the services it declared: reaching for another throws, never a live client', () => {
  const saved = Object.fromEntries(EMULATOR_VARIABLES.map((name) => [name, process.env[name]]));
  const quiet = console.error;
  Object.assign(process.env, ALL);
  delete process.env.STORAGE_EMULATOR_HOST;
  console.error = () => {};
  try {
    const firestoreOnly = openDatabase('demo-declared-services');
    assert.ok(firestoreOnly.db, 'Firestore, declared, is there');
    assert.equal(firestoreOnly.emulator, '127.0.0.1:8187');
    assert.throws(() => firestoreOnly.auth, /This tool declared that it opens Firestore only; it may not reach for Auth, whose backend was never decided\./);
    assert.throws(() => firestoreOnly.bucket, /it may not reach for Storage/);
    const accounts = openAccountsAndDatabase('demo-declared-services');
    assert.ok(accounts.db && accounts.auth);
    assert.throws(() => accounts.bucket, /declared that it opens Firestore, Auth only; it may not reach for Storage/);
    const everything = openAdminServices('demo-declared-services', 'demo-declared-services.appspot.com');
    assert.ok(everything.db && everything.auth && everything.bucket);
    assert.equal(everything.bucket.name, 'demo-declared-services.appspot.com');
    const storageOnly = openServices('demo-declared-services', ['storage'], { bucketName: 'demo-declared-services.appspot.com' });
    assert.throws(() => storageOnly.db, /may not reach for Firestore/);
  } finally {
    console.error = quiet;
    for (const [name, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
});

test('no tool builds its own app: they all open through the one decision', () => {
  for (const tool of ['write-district-record', 'report-roster-file', 'district-readiness', 'backfill-district-claims', 'purge-district-accounts']) {
    const text = readFileSync(new URL(`../../scripts/${tool}.mjs`, import.meta.url), 'utf8');
    assert.doesNotMatch(text, /initializeApp\(|applicationDefault\(/, `${tool} opens nothing by itself`);
  }
});

test('readArguments: a repeated value is collected; an unknown argument or a single value given twice is a problem', () => {
  const read = readArguments(['--alias', 'a', '--execute', '--alias', 'b', '--project', 'p'], { flags: ['--execute'], values: ['--project'], repeated: ['--alias'] });
  assert.deepEqual([[...read.flags], read.values, read.lists, read.problems], [['--execute'], { '--project': 'p' }, { '--alias': ['a', 'b'] }, []]);
  assert.deepEqual(readArguments([], { repeated: ['--alias'] }).lists, { '--alias': [] });
  assert.deepEqual(readArguments(['--exectue'], { flags: ['--execute'] }).problems, ['Unknown argument "--exectue".']);
  assert.deepEqual(readArguments(['--project', 'a', '--project', 'b'], { values: ['--project'] }).problems, ['--project was given twice.']);
  assert.deepEqual(readArguments(['--alias'], { repeated: ['--alias'] }).problems, ['--alias needs a value.']);
  assert.deepEqual(readArguments(['--alias', '--execute'], { flags: ['--execute'], repeated: ['--alias'] }).problems, ['--alias needs a value.']);
});
