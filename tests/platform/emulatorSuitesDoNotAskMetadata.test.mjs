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
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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

// The files of this repository that `file` loads, itself included, which name the Admin SDK. Followed: what a file
// imports, and what it requires by a path written out (the way test helpers load code from functions/). The
// module that sets the switch is left out: it sets it before it loads anything (the test above).
const reachesAdminSdk = (file, seen = new Set([path.normalize(SUPPORT)])) => {
  const relative = path.normalize(file);
  if (seen.has(relative)) return [];
  seen.add(relative);
  const source = readFileSync(path.join(repo, relative), 'utf8');
  const found = /firebase-admin|@google-cloud/.test(source) ? [relative] : [];
  const loaded = [
    ...[...source.matchAll(/^(?:import|export) [^;]*? from '(\.[^']+)';$/gm)].map(([, from]) => from),
    ...[...source.matchAll(/^import '(\.[^']+)';$/gm)].map(([, from]) => from),
    ...[...source.matchAll(/(?:\brequire|\))\('(\.[^']+)'\)/g)].map(([, from]) => from),
  ];
  for (const from of loaded) {
    const target = path.join(path.dirname(relative), from);
    const real = [target, `${target}.js`, `${target}.cjs`].find((name) => /\.[cm]?js$/.test(name) && existsSync(path.join(repo, name)));
    if (real) found.push(...reachesAdminSdk(real, seen));
  }
  return found;
};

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
    const file = `tests/browser/realRules/${driver}.mjs`;
    const journey = readFileSync(path.join(repo, file), 'utf8');
    assert.match(journey, /^import \{[^}]+\} from '\.\/realRulesSchool\.mjs';$/m, `${driver} loads its helper`);
    // Imports run in the order written, and the driver's own lines after them all. So what matters is what the
    // driver loads BEFORE its helper: node's own modules, or files of this repository that neither they nor
    // anything they load reaches for the Admin SDK.
    const before = [...journey.slice(0, journey.indexOf("from './realRulesSchool.mjs'")).matchAll(/^import [^;]*? from '([^']+)';$/gm)].map(([, from]) => from);
    for (const from of before) {
      if (from.startsWith('node:')) continue;
      assert.ok(from.startsWith('.'), `${driver} loads the package ${from} before its helper`);
      assert.deepEqual(reachesAdminSdk(path.join(path.dirname(file), from)), [], `${driver}: ${from} is loaded before the helper`);
    }
  }
});

test('the scan of what a driver loads first finds the Admin SDK, directly and through another file', () => {
  assert.deepEqual(reachesAdminSdk('tests/browser/teacherWorkflow/fixture.js'), []);
  assert.deepEqual(reachesAdminSdk('tests/browser/realRules/realRulesSchool.mjs'), ['tests/browser/realRules/realRulesSchool.mjs']);
  assert.ok(reachesAdminSdk('tests/browser/realRules/studentLessonJourney.mjs').includes('tests/browser/realRules/realRulesSchool.mjs'), 'through an import');
  // Through a path required by name, in a file that does not name the SDK itself.
  const scratch = 'tests/browser/artifacts/metadataScan';
  mkdirSync(path.join(repo, scratch), { recursive: true });
  try {
    writeFileSync(path.join(repo, scratch, 'first.mjs'), "import { createRequire } from 'node:module';\nexport const two = createRequire(import.meta.url)('./second.cjs');\n");
    writeFileSync(path.join(repo, scratch, 'second.cjs'), "module.exports = require('./third');\n");
    writeFileSync(path.join(repo, scratch, 'third.js'), "module.exports = require('firebase-admin/app');\n");
    assert.deepEqual(reachesAdminSdk(`${scratch}/first.mjs`), [path.normalize(`${scratch}/third.js`)]);
  } finally { rmSync(path.join(repo, scratch), { recursive: true, force: true }); }
});

test('the one emulator test a workflow runs by itself loads the module too', () => {
  const source = readFileSync(path.join(repo, 'tests/platform/retroactiveAccommodationEmulator.test.mjs'), 'utf8');
  assert.match(source, /^await import\('\.\.\/integration\/support\/emulatorTransactions\.mjs'\);$/m);
  assert.ok(source.indexOf('emulatorTransactions.mjs') < source.indexOf('canonicalPersistenceHarness.mjs'));
});
