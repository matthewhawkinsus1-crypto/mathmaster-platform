// An emulator suite does not ask the cloud metadata service who it is
// (tests/integration/support/emulatorTransactions.mjs, loaded first by every suite).
//
// Measured on 24 December 2026 with every outside connection refused and named:
// 36 of 40 emulator suites made exactly one kind of connection off the machine,
// to 169.254.169.254 and metadata.google.internal, from the Admin SDK looking
// for credentials it does not need against an emulator.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { doNotAskCloudMetadata, EMULATOR_VARIABLES } from '../integration/support/emulatorTransactions.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SUPPORT = './tests/integration/support/emulatorTransactions.mjs';
const { scripts } = JSON.parse(readFileSync(path.join(repo, 'package.json'), 'utf8'));

test('under any emulator the switch is set; outside one nothing is', () => {
  for (const name of EMULATOR_VARIABLES) {
    const env = { [name]: '127.0.0.1:8181' };
    assert.equal(doNotAskCloudMetadata(env), true, name);
    assert.equal(env.METADATA_SERVER_DETECTION, 'none', name);
  }
  const outside = { FIRESTORE_EMULATOR_HOST: '' };
  assert.equal(doNotAskCloudMetadata(outside), false);
  assert.equal('METADATA_SERVER_DETECTION' in outside, false);
  assert.deepEqual(EMULATOR_VARIABLES, ['FIRESTORE_EMULATOR_HOST', 'FIREBASE_AUTH_EMULATOR_HOST', 'FIREBASE_STORAGE_EMULATOR_HOST', 'STORAGE_EMULATOR_HOST']);
});

test('a choice somebody already made is kept', () => {
  const env = { FIRESTORE_EMULATOR_HOST: '127.0.0.1:8181', METADATA_SERVER_DETECTION: 'assume-present' };
  doNotAskCloudMetadata(env);
  assert.equal(env.METADATA_SERVER_DETECTION, 'assume-present');
});

test('it is the value the SDK reads as "do not ask", in the version the functions use', () => {
  const metadata = createRequire(path.join(repo, 'functions/package.json'))('gcp-metadata');
  assert.match(metadata.METADATA_SERVER_DETECTION.none, /^don't try to ping the metadata server/);
});

test('loading the module is enough, and the programs a suite starts inherit it', () => {
  const run = (extra) => {
    const env = { ...process.env, ...extra };
    delete env.NODE_TEST_CONTEXT; delete env.METADATA_SERVER_DETECTION;
    if (!extra.FIRESTORE_EMULATOR_HOST) for (const name of EMULATOR_VARIABLES) delete env[name];
    const child = spawnSync(process.execPath, ['--import', SUPPORT, '-e',
      "const { execFileSync } = require('node:child_process'); process.stdout.write(`${process.env.METADATA_SERVER_DETECTION}|${execFileSync(process.execPath, ['-p', 'process.env.METADATA_SERVER_DETECTION']).toString().trim()}`)"],
    { cwd: repo, env, encoding: 'utf8' });
    assert.equal(child.status, 0, child.stderr);
    return child.stdout;
  };
  assert.equal(run({ FIRESTORE_EMULATOR_HOST: '127.0.0.1:9' }), 'none|none');
  assert.equal(run({}), 'undefined|undefined');
});

test('it is set before anything that could ask is loaded', () => {
  const source = readFileSync(path.join(repo, SUPPORT), 'utf8');
  const set = source.indexOf('\ndoNotAskCloudMetadata();');
  assert.ok(set > 0);
  for (const later of ['firebase-admin', '@google-cloud/firestore', 'createRequire(']) {
    const at = source.indexOf(later, source.indexOf('export const EMULATOR_CLOSED_TRANSACTION_ATTEMPTS'));
    assert.ok(at === -1 || at > set, `${later} comes after the switch`);
  }
});

test('every emulator script loads the module first; the rules suite never asked; the browser drivers load it themselves', () => {
  const emulator = Object.entries(scripts).filter(([, command]) => /firebase emulators:exec/.test(command));
  assert.ok(emulator.length >= 43);
  const without = emulator.filter(([, command]) => !command.includes(`node --import ${SUPPORT} `)).map(([name]) => name);
  // test:rules uses the rules-testing library, not the Admin SDK: 481 tests, nothing tried.
  // The real-rules browser scripts each run a browser driver with plain node. Audit four measured the first asking
  // both metadata addresses. Their helper loads the module as its first import, before the Admin SDK it requires
  // later. Every such script is held to that, whatever it is called: two on 26 December 2026, five a day later,
  // and a list of names kept here went red with each one added.
  const browser = without.filter((name) => name !== 'test:rules');
  assert.ok(without.includes('test:rules') && browser.length >= 2, without.join(' '));
  const BROWSER_DRIVERS = Object.fromEntries(browser.map((name) => {
    const driver = (scripts[name].match(/ "node tests\/browser\/realRules\/(\w+)\.mjs"$/) || [])[1];
    assert.ok(driver, `${name} loads the module by flag, or runs one real-rules browser driver and nothing else: ${scripts[name]}`);
    return [name, driver];
  }));
  assert.equal(BROWSER_DRIVERS['test:real-rules-browser:emulator'], 'studentLessonJourney');
  assert.equal(BROWSER_DRIVERS['test:stored-copy-browser:emulator'], 'storedCopyJourney');
  const helper = readFileSync(path.join(repo, 'tests/browser/realRules/realRulesSchool.mjs'), 'utf8');
  const imports = helper.match(/^import .*$/gm);
  assert.equal(imports[0], "import '../../integration/support/emulatorTransactions.mjs';", 'the first import of the helper');
  assert.ok(helper.indexOf(imports[0]) < helper.indexOf('firebase-admin'), 'before the Admin SDK');
  for (const driver of Object.values(BROWSER_DRIVERS)) {
    const journey = readFileSync(path.join(repo, `tests/browser/realRules/${driver}.mjs`), 'utf8');
    assert.match(journey, /^import \{[^}]+\} from '\.\/realRulesSchool\.mjs';$/m, `${driver} loads its helper`);
    // The driver does not reach for the Admin SDK by name: its helper does that, after the switch is set. What
    // else a driver loads before its helper is not read here, and need not be: see the next test.
    assert.doesNotMatch(journey, /firebase-admin|@google-cloud/, driver);
  }
});

// Why loading the helper is enough, whatever a driver loads before it. The SDK reads the switch when it asks, not
// when it is loaded (audit seven measured it, 27 December 2026). So a driver is safe when the switch is set before
// anything makes a cloud call, and its helper sets it as it loads. Measured here on the version the functions use:
// SDK loaded first, switch set afterwards, then the question the SDK asks. The run without the switch shows the
// measurement can see an asking.
test('set after the SDK is loaded, the switch still stops the asking; never set, both addresses are asked', () => {
  const ask = `
    const { createRequire } = require('node:module');
    const functionsRequire = createRequire(${JSON.stringify(path.join(repo, 'functions/package.json'))});
    functionsRequire('firebase-admin/app'); functionsRequire('firebase-admin/firestore');
    const metadata = functionsRequire(require.resolve('gcp-metadata', { paths: [require('node:path').dirname(functionsRequire.resolve('google-auth-library'))] }));
    if (process.argv[1] === 'set') process.env.METADATA_SERVER_DETECTION = 'none';
    process.removeAllListeners('warning'); process.on('warning', () => {});
    metadata.isAvailable().then((there) => console.log('ANSWER ' + there));`;
  const env = { ...process.env };
  // The child is guarded by the suite's first guard alone, which names on stderr each host it refuses; nothing
  // here may send its request through a proxy, or count against this test in the other guard's books.
  for (const name of ['NODE_TEST_CONTEXT', 'NODE_OPTIONS', 'MATHMASTER_OUTSIDE_CONNECTIONS_LOG', 'METADATA_SERVER_DETECTION', 'GCE_METADATA_HOST', 'GCE_METADATA_IP',
    'HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY', 'http_proxy', 'https_proxy', 'all_proxy']) delete env[name];
  const run = (mode) => spawnSync(process.execPath, ['--import', './scripts/lib/testNetworkGuard.mjs', '-e', ask, mode], { cwd: repo, env, encoding: 'utf8' });
  const set = run('set');
  assert.match(set.stdout, /ANSWER false/, set.stderr);
  assert.doesNotMatch(set.stderr, /tried to connect/, 'switch set after the SDK was loaded: nobody asked');
  const never = run('never');
  assert.match(never.stdout, /ANSWER false/, never.stderr);
  assert.match(never.stderr, /A test tried to connect to 169\.254\.169\.254\./);
  assert.match(never.stderr, /A test tried to connect to metadata\.google\.internal\.?\./);
});

test('the one emulator test a workflow runs by itself loads the module too', () => {
  const source = readFileSync(path.join(repo, 'tests/platform/retroactiveAccommodationEmulator.test.mjs'), 'utf8');
  assert.match(source, /^await import\('\.\.\/integration\/support\/emulatorTransactions\.mjs'\);$/m);
  assert.ok(source.indexOf('emulatorTransactions.mjs') < source.indexOf('canonicalPersistenceHarness.mjs'));
});
