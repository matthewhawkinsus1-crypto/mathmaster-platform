// Every integration suite runs in CI. Each file under tests/integration that
// is a test (a .test.mjs, or any other .mjs that imports node:test, such as the
// two-district rehearsal's .rehearsal.mjs, which no workflow ran until
// 2026-12-16) is matched by the test pattern of an npm script that a workflow
// step runs, so
// moving a suite into its own folder (and its own emulator) cannot quietly take
// it out of CI. The Live Challenge launch certification keeps an emulator to
// itself: the parallel suites' load failed its class-scale budgets and waits.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { readWorkflow, runCommandsOf, workflowFiles } from './helpers/ciWorkflows.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { scripts } = JSON.parse(readFileSync(path.join(repo, 'package.json'), 'utf8'));
// What a workflow step can run, not what its text mentions: a YAML comment, or a step or job with `if: false`,
// runs nothing (the audit, 2026-12-16; tests/platform/helpers/ciWorkflows.mjs runCommandsOf).
const npmRunsOf = (commands) => new Set(commands.flatMap((command) => [...command.matchAll(/npm run ([\w:.-]+)/g)].map((match) => match[1])));
const runInCi = npmRunsOf(workflowFiles().flatMap((name) => runCommandsOf(readWorkflow(name))));

// `*` stays inside one folder, `**/` spans any number of folders (none
// included), as node --test reads them.
const escape = (text) => text.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
const globPattern = (glob) => new RegExp(`^${glob.split('**/').map((part) => part.split('*').map(escape).join('[^/]*')).join('(?:.*/)?')}$`);
const suites = Object.entries(scripts)
  .map(([name, command]) => ({ name, patterns: (command.match(/tests\/integration\/[^\s"'\\]+\.mjs/g) || []).map(globPattern) }))
  .filter((suite) => suite.patterns.length);
const runnersOf = (file) => suites.filter((suite) => suite.patterns.some((pattern) => pattern.test(file))).map((suite) => suite.name);

const files = readdirSync(path.join(repo, 'tests/integration'), { recursive: true })
  .map((file) => String(file).split(path.sep).join('/'))
  .map((file) => `tests/integration/${file}`)
  .filter((file) => file.endsWith('.test.mjs') || (file.endsWith('.mjs') && /from ['"]node:test['"]/.test(readFileSync(path.join(repo, file), 'utf8'))));

test('every integration suite file is run by an npm script that CI runs', () => {
  assert.ok(files.length >= 20, `found ${files.length} integration suite files`);
  for (const file of files) {
    const runners = runnersOf(file);
    assert.ok(runners.length, `${file} is run by no npm script`);
    assert.ok(runners.some((name) => runInCi.has(name)), `${file} is run only by ${runners.join(', ')}, which no workflow step runs`);
  }
});

test('a suite counts as run only by a step that can run it: not a YAML comment, not a step or job whose if is false', () => {
  const workflow = (steps) => `name: x\non: push\njobs:\n  one:\n    runs-on: ubuntu-24.04\n    steps:\n${steps}`;
  const runs = (text) => [...npmRunsOf(runCommandsOf(text))].sort();
  assert.deepEqual(runs(workflow('      - run: npm run a\n      - name: b\n        run: npm run b -- --flag\n')), ['a', 'b']);
  assert.deepEqual(runs(workflow('      - name: block\n        run: |\n          npm ci\n          # npm run commented\n          npm run c\n      - run: npm run d\n')), ['c', 'd'], 'a block, its shell comment left out');
  assert.deepEqual(runs(workflow('      # npm run in-a-comment\n      - run: npm run a\n')), ['a'], 'a YAML comment runs nothing');
  assert.deepEqual(runs(workflow('      - name: off\n        if: false\n        run: npm run off\n      - name: off too\n        if: ${{ false }}\n        run: npm run off-too\n      - name: maybe\n        if: ${{ !cancelled() }}\n        run: npm run maybe\n')), ['maybe'], 'a step whose if is false runs nothing');
  assert.deepEqual(runs(`name: x\non: push\njobs:\n  off:\n    if: false\n    runs-on: ubuntu-24.04\n    steps:\n      - run: npm run in-an-off-job\n  on:\n    runs-on: ubuntu-24.04\n    steps:\n      - run: npm run in-a-job\n`), ['in-a-job'], 'a job whose if is false runs nothing');
  // And the real workflows: every suite the old reading found is still found, apart from what it found in comments only.
  assert.ok(runInCi.has('test:two-district-rehearsal:emulator') && runInCi.has('test:record-district:emulator'));
});

test('the Live Challenge launch certification has an emulator to itself', () => {
  const certification = 'tests/integration/liveChallengeLaunch/liveChallengeLaunchCertification.test.mjs';
  assert.ok(files.includes(certification), `${certification} exists`);
  assert.deepEqual(runnersOf(certification), ['test:live-challenge-launch:emulator'], 'no shared integration run includes it');
  const shared = files.filter((file) => !file.startsWith('tests/integration/liveChallengeLaunch/') && runnersOf(file).includes('test:live-challenge-launch:emulator'));
  assert.deepEqual(shared, [], 'its run includes no other suite');
  assert.match(scripts['test:live-challenge-launch:emulator'], /^firebase emulators:exec --only firestore /, 'it starts its own emulator');
});

// NO TWO EMULATOR CONFIGURATIONS NAME THE SAME PORT. Each suite that starts
// its own emulator has its own firebase.json; two that named one port would
// fail, or worse read each other's data, the day CI runs them side by side.
// Every port an `emulators` block names (each emulator's `port`, and any other
// `…Port` key) is counted across every firebase.json in the repository.
const emulatorPortsOf = (config) => Object.entries(config.emulators ?? {}).flatMap(([emulator, settings]) => (
  settings && typeof settings === 'object'
    ? Object.entries(settings).filter(([key, value]) => (key === 'port' || /Port$/.test(key)) && value !== undefined).map(([key, value]) => ({ where: `${emulator}.${key}`, port: Number(value) }))
    : []));
/** Every port named by more than one place, as { port: [where, ...] }. */
const sharedPorts = (configs) => {
  const byPort = {};
  for (const [file, config] of Object.entries(configs)) {
    for (const { where, port } of emulatorPortsOf(config)) (byPort[port] ??= []).push(`${file} ${where}`);
  }
  return Object.fromEntries(Object.entries(byPort).filter(([, places]) => places.length > 1));
};

test('the port check finds a port named twice, in two files or one, and nothing else', () => {
  assert.deepEqual(sharedPorts({
    'a/firebase.json': { emulators: { firestore: { port: 8186 }, ui: { enabled: false } } },
    'b/firebase.json': { emulators: { firestore: { port: 8186 }, auth: { port: 9186 } } },
    'c/firebase.json': { emulators: { firestore: { port: 8190, websocketPort: 9190 }, hub: { port: 9190 } } },
    'd/firebase.json': { emulators: { firestore: { port: 8191 } } },
  }), {
    8186: ['a/firebase.json firestore.port', 'b/firebase.json firestore.port'],
    9190: ['c/firebase.json firestore.websocketPort', 'c/firebase.json hub.port'],
  });
  assert.deepEqual(sharedPorts({ 'a/firebase.json': { hosting: { port: 5000 } } }), {}, 'only the emulators block counts');
});

test('no two emulator configurations name the same port', () => {
  const configs = {};
  const walk = (directory) => {
    for (const entry of readdirSync(path.join(repo, directory), { withFileTypes: true })) {
      if (['node_modules', '.git', 'dist'].includes(entry.name)) continue;
      const relative = directory ? `${directory}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(relative);
      else if (entry.name === 'firebase.json') configs[relative] = JSON.parse(readFileSync(path.join(repo, relative), 'utf8'));
    }
  };
  walk('');
  assert.ok(Object.keys(configs).length >= 8, `found ${Object.keys(configs).length} emulator configurations`);
  assert.ok(Object.hasOwn(configs, 'tests/integration/districtSettingsCopy/firebase.json'));
  assert.deepEqual(sharedPorts(configs), {}, 'give the newer suite a port no other configuration names');
});
