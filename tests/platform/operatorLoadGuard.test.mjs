// THE RUNTIME GUARD (scripts/lib/operatorLoadGuard.mjs; the audit's R2, the
// lead's direction after the third pass on 1afd2ede).
//
// 1. Every entry under scripts/ installs it, as its first import, and so every
//    npm script that runs one; a new entry without it fails here.
// 2. In a made-up world with stand-in SDK packages, each of the audit's ways
//    round the static scan is run twice: without the guard it loads the SDK
//    (so the form is real), with it the load is refused at run time. What may
//    load is allowed: the one opener, the SDK's own loads, deployed code, the
//    exempt entries. A child process is guarded through NODE_OPTIONS; a worker
//    thread is refused.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { codeFilesUnder } from './helpers/scriptLoadGraph.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const GUARD = 'scripts/lib/operatorLoadGuard.mjs';
const PACKAGES = 'scripts/lib/googleClientPackages.mjs';

/**
 * The module a module's first static request names, or null: an import (import … from, import '…') or a
 * re-export (export … from), whichever comes first, since each is loaded in order (the fourth pass, N4).
 */
const firstImport = (text) => executableSource(text).match(/^(?:import\s+(?:[^'"]*?\s+from\s+)?|export\s+[^'"]*?\s+from\s+)['"]([^'"]+)['"]/m)?.[1] ?? null;
const installsTheGuardFirst = (file, text) => {
  const first = firstImport(text);
  return first !== null && path.resolve(path.dirname(path.join(repoRoot, file)), first) === path.join(repoRoot, GUARD);
};
/** Every entry: a file under scripts/ but scripts/lib/ that node can run. */
const entries = () => codeFilesUnder(repoRoot, 'scripts').filter((file) => !file.startsWith('scripts/lib/'));

test('every entry under scripts/ installs the guard as its first import; a new one without it is red', () => {
  const all = entries();
  assert.ok(all.length > 150, `the entries were found (${all.length})`);
  assert.deepEqual(all.filter((file) => !file.endsWith('.mjs')), [], 'an entry is an ES module, so its first import runs first');
  assert.deepEqual(all.filter((file) => !installsTheGuardFirst(file, fs.readFileSync(path.join(repoRoot, file), 'utf8'))), [],
    `each entry's first import is ${GUARD}`);
  // The check itself: a made-up new entry without the guard, or with it second, is caught.
  assert.equal(installsTheGuardFirst('scripts/new-tool.mjs', "import fs from 'node:fs';\nimport './lib/operatorLoadGuard.mjs';\n"), false);
  assert.equal(installsTheGuardFirst('scripts/new-tool.mjs', "import fs from 'node:fs';\n"), false);
  assert.equal(installsTheGuardFirst('scripts/new-tool.mjs', "#!/usr/bin/env node\n// import x from 'y';\nimport './lib/operatorLoadGuard.mjs';\nimport fs from 'node:fs';\n"), true);
  assert.equal(installsTheGuardFirst('scripts/codemods/x.mjs', "import '../lib/operatorLoadGuard.mjs';\n"), true);
  // The fourth pass on 393ab921, N4: a re-export is a load too, so one before the guard comes first.
  assert.equal(installsTheGuardFirst('scripts/new-tool.mjs', "export * from 'firebase-admin';\nimport './lib/operatorLoadGuard.mjs';\n"), false);
  assert.equal(installsTheGuardFirst('scripts/new-tool.mjs', "export { getFirestore as db } from 'firebase-admin/firestore';\nimport './lib/operatorLoadGuard.mjs';\n"), false);
  assert.equal(installsTheGuardFirst('scripts/new-tool.mjs', "export const x = 1;\nimport './lib/operatorLoadGuard.mjs';\n"), true);
});

test('every npm script that runs a file under scripts/ runs one that installs the guard', () => {
  const { scripts } = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
  const run = Object.entries(scripts).flatMap(([name, command]) => [...command.matchAll(/(?:^|[\s"'])(scripts\/[\w./-]+\.(?:mjs|js|cjs))/g)].map((match) => [name, match[1]]));
  assert.ok(run.length > 20, `npm scripts that run a script were found (${run.length})`);
  for (const [name, file] of run) {
    assert.ok(fs.existsSync(path.join(repoRoot, file)), `${name}: ${file} exists`);
    if (file.startsWith('scripts/lib/')) continue;
    assert.ok(installsTheGuardFirst(file, fs.readFileSync(path.join(repoRoot, file), 'utf8')), `${name}: ${file} installs the guard`);
  }
});

// ---- A made-up world: the real guard, stand-in SDK packages, a stand-in opener and deployed code. ----

const STUBS = {
  'node_modules/firebase-admin/package.json': JSON.stringify({ name: 'firebase-admin', main: 'lib/index.js', exports: { '.': './lib/index.js', './app': './lib/app/index.js', './firestore': './lib/firestore/index.js' } }),
  'node_modules/firebase-admin/lib/index.js': "module.exports = { opened: 'firebase-admin' };\n",
  'node_modules/firebase-admin/lib/app/index.js': "module.exports = { initializeApp: () => 'an app' };\n",
  // The SDK loads its own dependency lazily, as getFirestore() does.
  'node_modules/firebase-admin/lib/firestore/index.js': "module.exports = { FieldValue: {}, getFirestore: () => require('@google-cloud/firestore') };\n",
  'node_modules/@google-cloud/firestore/package.json': JSON.stringify({ name: '@google-cloud/firestore', main: 'index.js' }),
  'node_modules/@google-cloud/firestore/index.js': "module.exports = { Firestore: class {} };\n",
  'node_modules/google-auth-library/package.json': JSON.stringify({ name: 'google-auth-library', main: 'index.js' }),
  'node_modules/google-auth-library/index.js': "module.exports = { GoogleAuth: class {} };\n",
  'node_modules/googleapis/package.json': JSON.stringify({ name: 'googleapis', main: 'index.js' }),
  'node_modules/googleapis/index.js': "module.exports = { google: {} };\n",
  'scripts/lib/districtDataCli.mjs': "import { createRequire } from 'node:module';\nexport const open = () => createRequire(new URL('../../functions/index.js', import.meta.url))('firebase-admin/app').initializeApp();\nexport const firestoreLater = () => createRequire(import.meta.url)('firebase-admin/firestore');\n",
  'functions/index.js': "const { initializeApp } = require('firebase-admin/app');\ninitializeApp();\nexports.ok = true;\n",
  'functions/lib/plain.js': "const { FieldValue } = require('firebase-admin/firestore');\nexports.FieldValue = FieldValue;\n",
  'functions/lib/opensWithAdc.js': "const { GoogleAuth } = require('google-auth-library');\nexports.auth = () => new GoogleAuth();\n",
  'functions/lib/startsTheApp.js': "require('../index.js');\nexports.y = 2;\n",
  'tests/helper.mjs': "import { GoogleAuth } from 'google-auth-library';\nexport const auth = new GoogleAuth();\n",
  // The fourth pass on 393ab921, N1: the rest of Google's client packages, each of which reaches its credentials or
  // transport without firebase-admin. The firebase CLI is a program a tool may start (a deploy); it loads its own.
  ...Object.fromEntries(['firebase-tools', 'firebase', '@firebase/firestore', 'google-gax', 'googleapis-common', 'gtoken', 'gaxios',
    'gcp-metadata', '@grpc/grpc-js', '@googleapis/sqladmin', 'firebase-functions'].flatMap((name) => [
    [`node_modules/${name}/package.json`, JSON.stringify({ name, main: 'index.js', exports: { '.': './index.js', './*': './sub/*.js' } })],
    [`node_modules/${name}/index.js`, `module.exports = { opened: ${JSON.stringify(name)} };\n`],
  ])),
  'node_modules/firebase/sub/firestore.js': "module.exports = { getFirestore: () => 'a client' };\n",
  'node_modules/firebase-functions/sub/v2/https.js': "module.exports = { onCall: () => 'a handler' };\n",
  'node_modules/firebase-tools/lib/bin/firebase.js': "require('google-auth-library');\nrequire('gaxios');\nconsole.log('CLI RAN');\n",
  'functions/lib/clientSdk.js': "module.exports = require('firebase/firestore');\n",
  'functions/lib/newFirestore.js': "const { Firestore } = require('@google-cloud/firestore');\nexports.db = () => new Firestore();\n",
  'functions/lib/initialises.js': "require('firebase-admin/app').initializeApp();\nexports.z = 3;\n",
  'functions/lib/handler.js': "module.exports = require('firebase-functions/v2/https');\n",
};

const world = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'load-guard-'));
  for (const [file, text] of Object.entries(STUBS)) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), text);
  }
  fs.copyFileSync(path.join(repoRoot, GUARD), path.join(root, GUARD));
  if (fs.existsSync(path.join(repoRoot, PACKAGES))) fs.copyFileSync(path.join(repoRoot, PACKAGES), path.join(root, PACKAGES));
  return root;
};
const GUARD_IMPORT = "import './lib/operatorLoadGuard.mjs';\n";
const environment = (extra = {}) => {
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^(?:NODE_OPTIONS|NODE_TEST_CONTEXT|MATHMASTER_OPERATOR_LOAD_GUARD|FIRESTORE_EMULATOR_HOST)$/.test(name)));
  return { ...env, ...extra };
};
/** Runs `source` as scripts/<name> in the world, with the guard first or not. */
const runIn = (root, source, { guarded = true, name = 'made-up-tool.mjs', env = {} } = {}) => {
  const file = path.join(root, 'scripts', name);
  fs.writeFileSync(file, `${guarded ? GUARD_IMPORT : ''}${source}`);
  const run = spawnSync(process.execPath, [file], { cwd: root, encoding: 'utf8', env: environment(env) });
  return { status: run.status, out: run.stdout, err: run.stderr };
};

const HEAD = "import { createRequire } from 'node:module';\nimport Module from 'node:module';\nimport vm from 'node:vm';\nconst req = createRequire(import.meta.url);\n";
const ADMIN = "new URL('../node_modules/firebase-admin/lib/index.js', import.meta.url)";
const FORMS = {
  'createRequire made to look like functions/index.js': "const r = createRequire(new URL('../functions/index.js', import.meta.url));\nr('firebase-admin');",
  'module.require': "const m = new Module(fileURLToPathSafe(import.meta.url));\nm.paths = Module._nodeModulePaths(new URL('.', import.meta.url).pathname);\nm.require('firebase-admin');",
  'require.call': "req.call(null, 'google-auth-library');",
  'its own Module._load wrapper, then require': "const original = Module._load;\nModule._load = function passOn(...args) { return original.apply(this, args); };\nreq('firebase-admin');",
  'Module._load': "const parent = new Module(new URL(import.meta.url).pathname);\nparent.paths = Module._nodeModulePaths(new URL('.', import.meta.url).pathname);\nModule._load('firebase-admin/app', parent, false);",
  'eval of base64': `eval(Buffer.from(${JSON.stringify(Buffer.from("req('firebase-admin')").toString('base64'))}, 'base64').toString());`,
  vm: "vm.runInThisContext(\"(load) => load('firebase-admin')\")(req);",
  'a data: URL module': `await import('data:text/javascript,' + encodeURIComponent('import x from ' + JSON.stringify(${ADMIN}.href) + '; export default x;'));`,
  'a file URL with a query': `await import(${ADMIN}.href + '?x=1');`,
  'a percent-encoded file URL': "await import(new URL('../node_modules/firebase%2Dadmin/lib/index.js', import.meta.url).href);",
  'a path into node_modules/firebase-admin': "req('../node_modules/firebase-admin');",
  'new Firestore() from @google-cloud/firestore': "const { Firestore } = req('@google-cloud/firestore');\nnew Firestore();",
  googleapis: "req('googleapis');",
  'a helper outside scripts/ doing new GoogleAuth()': "await import('../tests/helper.mjs');",
  'loading functions/index.js, which initialises the SDK': "req('../functions/index.js');",
  'a functions/ module that loads functions/index.js': "req('../functions/lib/startsTheApp.js');",
  'a functions/ module doing new GoogleAuth()': "req('../functions/lib/opensWithAdc.js').auth();",
  ...Object.fromEntries(['firebase-tools', 'firebase/firestore', '@firebase/firestore', 'google-gax', 'googleapis-common', 'gtoken', 'gaxios',
    'gcp-metadata', '@grpc/grpc-js', '@googleapis/sqladmin', 'firebase-functions'].map((name) => [`${name} (N1)`, `req(${JSON.stringify(name)});`])),
  'firebase-tools, imported (N1)': "await import('firebase-tools');",
  'a functions/ module loading the client SDK (N1)': "req('../functions/lib/clientSdk.js');",
  'a functions/ module doing new Firestore()': "req('../functions/lib/newFirestore.js').db();",
  'a functions/ module that initialises the SDK itself': "req('../functions/lib/initialises.js');",
  'running functions/index.js as a program (N1: a tool\'s own program is only a package\'s)': "const { spawnSync } = await import('node:child_process');\nconst run = spawnSync(process.execPath, [new URL('../functions/index.js', import.meta.url).pathname], { encoding: 'utf8' });\nif (run.status !== 0) throw new Error(run.stderr);",
};

test('the re-check of 1afd2ede: each way round the static scan loads the SDK without the guard, and is refused with it', () => {
  const root = world();
  try {
    for (const [form, body] of Object.entries(FORMS)) {
      const source = `${HEAD}const fileURLToPathSafe = (url) => new URL(url).pathname;\n${body}\nconsole.log('LOADED');\n`;
      const bare = runIn(root, source, { guarded: false });
      assert.equal(bare.status, 0, `${form}: without the guard it loads (${bare.err})`);
      assert.match(bare.out, /LOADED/, form);
      const guarded = runIn(root, source);
      assert.notEqual(guarded.status, 0, `${form}: refused with the guard`);
      assert.doesNotMatch(guarded.out, /LOADED/, form);
      assert.match(guarded.err, /REFUSED: .* Google's services are opened only through scripts\/lib\/districtDataCli\.mjs/, `${form}\n${guarded.err}`);
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('what is allowed: the opener, the SDK\'s own loads, deployed code within its limits, and nothing that is not guarded', () => {
  const root = world();
  try {
    for (const [what, body] of [
      ['the opener opens', "const { open, firestoreLater } = await import('./lib/districtDataCli.mjs');\nopen();\nfirestoreLater().getFirestore();"],
      ['deployed code loads firebase-admin/firestore', "req('../functions/lib/plain.js');"],
      ['deployed code loads firebase-functions/v2/https', "req('../functions/lib/handler.js');"],
      ['a tool starts the firebase CLI, which loads its own', "const { spawnSync } = await import('node:child_process');\nconst cli = spawnSync(process.execPath, [new URL('../node_modules/firebase-tools/lib/bin/firebase.js', import.meta.url).pathname], { encoding: 'utf8' });\nif (!/CLI RAN/.test(cli.stdout)) throw new Error(cli.stderr);"],
      ['anything else', "req('node:fs');\nawait import('node:path');"],
    ]) {
      const run = runIn(root, `${HEAD}${body}\nconsole.log('LOADED');\n`);
      assert.equal(run.status, 0, `${what}: ${run.err}`);
      assert.match(run.out, /LOADED/, what);
    }
    // A test file run by node --test that imports a tool's module is not guarded: tests load the SDK, against the
    // emulators, by design. Nothing else that imports the guard is exempt (the fourth pass on 393ab921, N3): the
    // same file run plainly, or under another name, is guarded.
    const importsATool = "import '../scripts/lib/operatorLoadGuard.mjs';\nimport { createRequire } from 'node:module';\ncreateRequire(import.meta.url)('firebase-admin');\nconsole.log('LOADED');\n";
    fs.writeFileSync(path.join(root, 'tests/importsATool.test.mjs'), importsATool);
    fs.writeFileSync(path.join(root, 'tests/importsATool.mjs'), importsATool);
    fs.writeFileSync(path.join(root, 'elsewhere.mjs'), importsATool.replace('../scripts/', './scripts/'));
    const underNodeTest = spawnSync(process.execPath, ['--test', path.join(root, 'tests/importsATool.test.mjs')], { encoding: 'utf8', env: environment() });
    assert.match(underNodeTest.stdout, /LOADED/, underNodeTest.stderr);
    assert.equal(underNodeTest.status, 0, underNodeTest.stdout);
    for (const [file, env] of [['tests/importsATool.test.mjs', {}], ['tests/importsATool.mjs', {}], ['tests/importsATool.mjs', { NODE_TEST_CONTEXT: 'child-v8' }], ['elsewhere.mjs', {}]]) {
      const run = spawnSync(process.execPath, [path.join(root, file)], { encoding: 'utf8', env: environment(env) });
      assert.doesNotMatch(run.stdout, /LOADED/, `${file} ${JSON.stringify(env)}`);
      assert.match(run.stderr, /REFUSED/, `${file} ${JSON.stringify(env)}`);
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('a child process is guarded through NODE_OPTIONS; a worker thread is refused', () => {
  const root = world();
  try {
    const child = "import { spawnSync } from 'node:child_process';\nconst run = spawnSync(process.execPath, ['-e', \"require('firebase-admin'); console.log('CHILD LOADED')\"], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8' });\nconsole.log(run.stdout + run.stderr);\n";
    assert.match(runIn(root, child, { guarded: false }).out, /CHILD LOADED/, 'without the guard the child loads it');
    const guarded = runIn(root, child);
    assert.doesNotMatch(guarded.out, /CHILD LOADED/);
    assert.match(guarded.out, /REFUSED: .* loads firebase-admin/);
    // A test file a guarded script runs under node --test (npm run test:platform runs the suite through a script) is
    // not guarded: tests load the SDK, against the emulators, by design. A file under tests/ run plainly is (N3).
    fs.writeFileSync(path.join(root, 'tests/loadsTheSdk.test.mjs'), "import { createRequire } from 'node:module';\ncreateRequire(import.meta.url)('firebase-admin');\nconsole.log('TEST LOADED');\n");
    const runsATest = "import { spawnSync } from 'node:child_process';\nconst run = spawnSync(process.execPath, ['--test', new URL('../tests/loadsTheSdk.test.mjs', import.meta.url).pathname], { encoding: 'utf8' });\nconsole.log(run.stdout + run.stderr);\n";
    assert.match(runIn(root, runsATest).out, /TEST LOADED/);
    const runsATestPlainly = runIn(root, runsATest.replace("['--test', ", '['));
    assert.doesNotMatch(runsATestPlainly.out, /TEST LOADED/);
    assert.match(runsATestPlainly.out, /REFUSED/);
    // ...nor what that test starts in turn (a test's own node -e child, as tests of the functions entry do).
    fs.writeFileSync(path.join(root, 'tests/startsAChild.test.mjs'), "import { spawnSync } from 'node:child_process';\nconst run = spawnSync(process.execPath, ['-e', \"require('firebase-admin'); console.log('TEST CHILD LOADED')\"], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8' });\nconsole.log(run.stdout + run.stderr);\n");
    const runsATestWithAChild = "import { spawnSync } from 'node:child_process';\nconst run = spawnSync(process.execPath, ['--test', new URL('../tests/startsAChild.test.mjs', import.meta.url).pathname], { encoding: 'utf8' });\nconsole.log(run.stdout + run.stderr);\n";
    assert.match(runIn(root, runsATestWithAChild).out, /TEST CHILD LOADED/);
    // Anything else it runs is: a file elsewhere in the repository, say.
    fs.writeFileSync(path.join(root, 'functions/lib/runMe.mjs'), "import { createRequire } from 'node:module';\ncreateRequire(import.meta.url)('google-auth-library');\nconsole.log('ELSEWHERE LOADED');\n");
    const runsElsewhere = runIn(root, "import { spawnSync } from 'node:child_process';\nconst run = spawnSync(process.execPath, [new URL('../functions/lib/runMe.mjs', import.meta.url).pathname], { encoding: 'utf8' });\nconsole.log(run.stdout + run.stderr);\n");
    assert.doesNotMatch(runsElsewhere.out, /ELSEWHERE LOADED/);
    assert.match(runsElsewhere.out, /REFUSED/);
    const worker = "import { Worker } from 'node:worker_threads';\nnew Worker(\"require('firebase-admin')\", { eval: true });\nconsole.log('STARTED');\n";
    assert.match(runIn(root, worker, { guarded: false }).out, /STARTED/);
    const refused = runIn(root, worker);
    assert.notEqual(refused.status, 0);
    assert.match(refused.err, /REFUSED: an operator tool starts no worker thread/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('the fourth pass on 393ab921, N2: a static import is refused before anything evaluates, however deep in the entry\'s graph', () => {
  const root = world();
  try {
    // Each stand-in says so when it is evaluated, so "nothing evaluated" is seen, not assumed.
    fs.writeFileSync(path.join(root, 'node_modules/firebase-admin/lib/index.js'), "console.log('SDK EVALUATED');\nmodule.exports = { opened: 'firebase-admin' };\n");
    fs.writeFileSync(path.join(root, 'node_modules/gaxios/index.js'), "console.log('SDK EVALUATED');\nexports.request = () => 1;\n");
    fs.writeFileSync(path.join(root, 'scripts/lib/helper.mjs'), "import admin from 'firebase-admin';\nexport const opened = admin.opened;\n");
    fs.writeFileSync(path.join(root, 'scripts/lib/reexports.mjs'), "export { request } from 'gaxios';\n");
    fs.writeFileSync(path.join(root, 'scripts/lib/afterAComment.mjs'), "// the `--dry-run` flag's note opens with a backtick: `\nexport { request } from 'gaxios';\n");
    fs.writeFileSync(path.join(root, 'scripts/lib/afterASlashRegex.mjs'), "const slashes = /\\/*/; export { request } from 'gaxios';\nexport const s = slashes; /* end */\n");
    fs.mkdirSync(path.join(root, 'node_modules/@firebase/esm-only'), { recursive: true });
    fs.writeFileSync(path.join(root, 'node_modules/@firebase/esm-only/package.json'), JSON.stringify({ name: '@firebase/esm-only', exports: { '.': { import: './index.mjs' } } }));
    fs.writeFileSync(path.join(root, 'node_modules/@firebase/esm-only/index.mjs'), "console.log('SDK EVALUATED');\nexport default 1;\n");
    fs.writeFileSync(path.join(root, 'scripts/lib/afterARegex.mjs'), "const quote = /'/; export { request } from 'gaxios';\nexport const q = quote;\n");
    fs.writeFileSync(path.join(root, 'scripts/lib/plain.mjs'), "// import admin from 'firebase-admin';\nexport const text = \"import admin from 'firebase-admin';\";\nexport const template = `\nimport x from 'gaxios';\n`;\n");
    const SAYS = "console.log('ENTRY EVALUATED');\n";
    for (const [form, body] of [
      ['a static import in the entry', "import admin from 'firebase-admin';\n"],
      ['a bare import in the entry', "import 'gaxios';\n"],
      ['a static import in a helper the entry imports', "import { opened } from './lib/helper.mjs';\n"],
      ['export … from in a helper', "import { request } from './lib/reexports.mjs';\n"],
      ['export * from in the entry', "export * from 'firebase-admin';\n"],
      ['a multi-line import', "import {\n  opened,\n} from './lib/helper.mjs';\n"],
      ['a re-export after a comment holding a backtick', "import { request } from './lib/afterAComment.mjs';\n"],
      ['a re-export after a regular expression holding /*', "import { request } from './lib/afterASlashRegex.mjs';\n"],
      ['an ES-only package', "import x from '@firebase/esm-only';\n"],
      ['a re-export after a regular expression holding a quote', "import { request } from './lib/afterARegex.mjs';\n"],
    ]) {
      const bare = runIn(root, `${body}${SAYS}`, { guarded: false });
      assert.match(bare.out, /SDK EVALUATED/, `${form}: without the guard the SDK is evaluated (${bare.err})`);
      const guarded = runIn(root, `${body}${SAYS}`);
      assert.notEqual(guarded.status, 0, form);
      assert.doesNotMatch(guarded.out, /SDK EVALUATED|ENTRY EVALUATED/, `${form}: nothing evaluated`);
      assert.match(guarded.err, /REFUSED: .* Google's services are opened only through/, `${form}\n${guarded.err}`);
    }
    // What is not a static import is not refused: comments, strings and templates; the opener; a module that loads nothing.
    for (const body of ["import { text, template } from './lib/plain.mjs';\n", "import { open } from './lib/districtDataCli.mjs';\n", "import fs from 'node:fs';\n"]) {
      const run = runIn(root, `${body}${SAYS}`);
      assert.equal(run.status, 0, `${body}: ${run.err}`);
      assert.match(run.out, /ENTRY EVALUATED/, body);
    }
    // An exempt entry keeps its exemption, statically too.
    assert.match(runIn(root, `import admin from 'firebase-admin';\n${SAYS}`, { name: 'apply-upward-regrade.mjs' }).out, /ENTRY EVALUATED/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('N2 in this repository: no entry\'s static graph is refused, but an emulator-only one\'s without an emulator host', async () => {
  const { staticGraphRefusal, EMULATOR_ONLY } = await import('../../scripts/lib/operatorLoadGuard.mjs');
  const refused = entries().filter((file) => staticGraphRefusal(path.join(repoRoot, file), file, {}));
  assert.deepEqual(refused.filter((file) => !EMULATOR_ONLY.includes(file)), [], 'an entry whose static imports reach Google opens it through the opener');
  // The scan sees the real graph: three emulator-only tools import the client SDK statically, through the rules
  // harness or themselves, and are refused without an emulator host and allowed with one.
  assert.deepEqual(refused, ['scripts/certify-student-controls-client-cost.mjs', 'scripts/generate-district-isolation-matrix.mjs', 'scripts/rules-change-worklist.mjs']);
  for (const file of refused) assert.equal(staticGraphRefusal(path.join(repoRoot, file), file, { FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080' }), '', file);
});

test('the fourth pass on 393ab921, N3: a child process cannot shed the guard, however it is started', () => {
  const root = world();
  try {
    const CHILD = JSON.stringify("require('firebase-admin'); console.log('CHILD LOADED')");
    const bare = "{ PATH: process.env.PATH }";
    const cwd = "new URL('..', import.meta.url).pathname";
    const HEAD = "import cp from 'node:child_process';\nimport { spawn, spawnSync, exec, execSync, execFile, execFileSync, fork } from 'node:child_process';\nimport { promisify } from 'node:util';\nconst say = (text) => console.log(String(text));\nconst done = (child) => new Promise((resolve) => { let out = ''; child.stdout?.on('data', (d) => { out += d; }); child.stderr?.on('data', (d) => { out += d; }); child.on('close', () => { say(out); resolve(); }); });\n";
    for (const [form, body] of [
      ['spawnSync with its own env', `const r = spawnSync(process.execPath, ['-e', ${CHILD}], { cwd: ${cwd}, env: ${bare}, encoding: 'utf8' });\nsay(r.stdout + r.stderr);`],
      ['spawn with its own env', `await done(spawn(process.execPath, ['-e', ${CHILD}], { cwd: ${cwd}, env: ${bare} }));`],
      ['execFileSync with its own env', `try { say(execFileSync(process.execPath, ['-e', ${CHILD}], { cwd: ${cwd}, env: ${bare}, encoding: 'utf8', stdio: 'pipe' })); } catch (error) { say(error.stdout + error.stderr); }`],
      ['execFile with its own env and a callback', `await new Promise((resolve) => execFile(process.execPath, ['-e', ${CHILD}], { cwd: ${cwd}, env: ${bare} }, (error, out, err) => { say(out + err); resolve(); }));`],
      ['execSync with its own env', `try { say(execSync(\`"\${process.execPath}" -e "require('firebase-admin'); console.log('CHILD LOADED')"\`, { cwd: ${cwd}, env: ${bare}, encoding: 'utf8', stdio: 'pipe' })); } catch (error) { say(error.stdout + error.stderr); }`],
      ['exec with its own env, promisified', `try { const { stdout, stderr } = await promisify(exec)(\`"\${process.execPath}" -e "require('firebase-admin'); console.log('CHILD LOADED')"\`, { cwd: ${cwd}, env: ${bare} }); say(stdout + stderr); } catch (error) { say(error.stdout + error.stderr); }`],
      ['fork with its own env', `import fs from 'node:fs';\nfs.writeFileSync(new URL('../child.cjs', import.meta.url), ${JSON.stringify("require('firebase-admin'); console.log('CHILD LOADED');")});\nawait done(fork(new URL('../child.cjs', import.meta.url).pathname, [], { env: ${bare}, silent: true }));`],
      ['the default export\'s spawnSync', `const r = cp.spawnSync(process.execPath, ['-e', ${CHILD}], { cwd: ${cwd}, env: ${bare}, encoding: 'utf8' });\nsay(r.stdout + r.stderr);`],
      ['execFile with its own env, promisified', `try { const { stdout, stderr } = await promisify(execFile)(process.execPath, ['-e', ${CHILD}], { cwd: ${cwd}, env: ${bare} }); say(stdout + stderr); } catch (error) { say(error.stdout + error.stderr); }`],
      ['execFile with null options and a callback, after NODE_OPTIONS was deleted', `delete process.env.NODE_OPTIONS;\nawait new Promise((resolve) => execFile(process.execPath, ['-e', ${CHILD}], null, (error, out, err) => { say(out + err); resolve(); }));`],
      ['NODE_OPTIONS deleted, then a child started with no options at all', `delete process.env.NODE_OPTIONS;\ndelete process.env.MATHMASTER_OPERATOR_LOAD_GUARD;\nconst r = spawnSync(process.execPath, ['-e', ${CHILD}]);\nsay(String(r.stdout) + String(r.stderr));`],
      ['NODE_OPTIONS deleted from process.env first', `delete process.env.NODE_OPTIONS;\ndelete process.env.MATHMASTER_OPERATOR_LOAD_GUARD;\nconst r = spawnSync(process.execPath, ['-e', ${CHILD}], { cwd: ${cwd}, encoding: 'utf8' });\nsay(r.stdout + r.stderr);`],
    ]) {
      const source = `${HEAD}${body}\n`;
      const unguarded = runIn(root, source, { guarded: false });
      assert.match(unguarded.out, /CHILD LOADED/, `${form}: without the guard the child loads it (${unguarded.err})`);
      const guarded = runIn(root, source);
      assert.doesNotMatch(guarded.out, /CHILD LOADED/, `${form}\n${guarded.out}${guarded.err}`);
      assert.match(guarded.out, /REFUSED: .* loads firebase-admin/, `${form}\n${guarded.out}${guarded.err}`);
    }
    // What a child is asked to do still happens: its own env, arguments and callback are kept.
    const kept = runIn(root, `${HEAD}const r = spawnSync(process.execPath, ['-e', 'console.log(process.env.ASKED, process.argv[1])', 'an-argument'], { env: { PATH: process.env.PATH, ASKED: 'kept' }, encoding: 'utf8' });\nsay(r.stdout);\nconst { stdout } = await promisify(execFile)(process.execPath, ['-e', 'console.log(7)']);\nsay(\`promisified \${stdout.trim()}\`);\n`);
    assert.match(kept.out, /kept an-argument/, kept.err);
    assert.match(kept.out, /promisified 7/, kept.err);
    // The guard is passed on once, not once more each generation: a grandchild has it once.
    const grandchild = JSON.stringify("console.log('guard imports', process.env.NODE_OPTIONS.split(' ').filter((o) => o.includes('operatorLoadGuard')).length)");
    const child = JSON.stringify(`require('child_process').spawnSync(process.execPath, ['-e', ${grandchild}], { stdio: 'inherit' });`);
    const once = runIn(root, `${HEAD}const r = spawnSync(process.execPath, ['-e', ${child}], { encoding: 'utf8' });\nsay(r.stdout + r.stderr);\n`);
    assert.match(once.out, /guard imports 1\b/, once.out + once.err);
    // A node -e child counts as the entry that started it, whatever env it is given: an exempt entry's child is exempt.
    const exemptChild = runIn(root, `${HEAD}const r = spawnSync(process.execPath, ['-e', ${CHILD}], { cwd: ${cwd}, env: ${bare}, encoding: 'utf8' });\nsay(r.stdout + r.stderr);\n`, { name: 'functions-manifest.mjs' });
    assert.match(exemptChild.out, /CHILD LOADED/, exemptChild.out + exemptChild.err);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

/**
 * The guard's five lists, written out: a name changed, added or taken away is red here (the audit's fifth pass on
 * 4ed57431c, G4 and G5: a count alone let one name be swapped for another).
 */
const PINNED_LISTS = Object.freeze({
  OPENS_THE_SDK_ITSELF: [
    'scripts/apply-upward-regrade.mjs', 'scripts/audit-systems-shapes.mjs', 'scripts/backfill-classroom-link-teachers.mjs',
    'scripts/backfill-mastery-scoring.mjs', 'scripts/backfill-test-cycle-evidence.mjs', 'scripts/grant-late-passes.mjs',
    'scripts/migrate-integrity-override-notes.mjs', 'scripts/pay-late-pass-bonus.mjs', 'scripts/probe-live-challenge-standings-fanout.mjs',
    'scripts/recovery-v2-upgrade.mjs', 'scripts/remove-path-choice-misses-from-mastery.mjs', 'scripts/report-assignment-calculator-settings.mjs',
    'scripts/report-assignment-key-exposure.mjs', 'scripts/report-classroom-regrade-candidates.mjs', 'scripts/report-grader-gaps-2-regrade.mjs',
    'scripts/report-legacy-step-queue.mjs', 'scripts/report-live-path-bank-drift.mjs', 'scripts/report-ordered-pair-text-keys.mjs',
    'scripts/report-path-choice-id-regrade.mjs', 'scripts/report-practice-pass-teams-changes.mjs', 'scripts/report-sat-factor-regrade.mjs',
    'scripts/report-step-key-credit-changes.mjs', 'scripts/report-unfinished-and-long-answers.mjs', 'scripts/scrub-live-challenge-public-ranks.mjs',
    'scripts/student-identity-repair.mjs',
  ],
  EMULATOR_ONLY: [
    'scripts/certify-student-assignment-overrides-cost.mjs', 'scripts/certify-student-controls-client-cost.mjs',
    'scripts/generate-callable-isolation.mjs', 'scripts/generate-district-isolation-matrix.mjs', 'scripts/measure-same-district-rows.mjs',
    'scripts/profile-live-challenge-standings.mjs', 'scripts/rehearse-student-assignment-overrides-migration.mjs',
    'scripts/rules-change-worklist.mjs',
  ],
  READS_THE_FUNCTIONS_CODEBASE: [
    'scripts/codemods/split-functions-index.mjs', 'scripts/functions-manifest.mjs', 'scripts/lib/functionsInventory.mjs',
    'scripts/release-firebase.mjs', 'scripts/switch-ledger.mjs', 'scripts/verify-callable-access.mjs', 'scripts/verify-functions-discovery.mjs',
  ],
  DEPLOYED_ENTRIES: [
    'functions/platformEntry.js', 'functions/entry.js', 'functions/index.js', 'functions-path-admin/index.js',
  ],
  RUNS_TEST_FILES: [
    'scripts/audit-text-pinned-tests.mjs', 'scripts/check-text-pinned-tests.mjs',
  ],
});

test('the guard\'s five lists are pinned by content and by number, so one changes only with this test (the fourth and fifth passes)', async () => {
  const guard = await import('../../scripts/lib/operatorLoadGuard.mjs');
  for (const [name, expected] of Object.entries(PINNED_LISTS)) assert.deepEqual([...guard[name]], expected, `${name} is exactly the reviewed list`);
  const lists = [guard.OPENS_THE_SDK_ITSELF, guard.EMULATOR_ONLY, guard.READS_THE_FUNCTIONS_CODEBASE, guard.DEPLOYED_ENTRIES, guard.RUNS_TEST_FILES ?? []];
  // EMULATOR_ONLY is 8, not the 6 it was at 393ab921: N1 found two more tools reaching the client SDK, both refusing
  // without an emulator host (tests/platform/operatorToolsOneOpener.test.mjs runs each one bare).
  assert.deepEqual(lists.map((list) => list.length), [25, 8, 7, 4, 2]);
  for (const list of lists) {
    assert.ok(Object.isFrozen(list), 'frozen');
    assert.equal(new Set(list).size, list.length, 'no entry twice');
    for (const file of list) assert.ok(fs.existsSync(path.join(repoRoot, file)), `${file} exists`);
  }
});

test('the fifth pass, follow-up 2: in a test process the guard stays on; a test may load the SDK, an operator script it pulls in may not', () => {
  const root = world();
  try {
    // An operator script whose module loads the SDK when imported (as an older tool's would), and one that loads it
    // only when asked through the opener.
    fs.writeFileSync(path.join(root, 'scripts/opensWhenImported.mjs'), `${GUARD_IMPORT}import { createRequire } from 'node:module';\nexport const admin = createRequire(import.meta.url)('firebase-admin');\n`);
    fs.writeFileSync(path.join(root, 'scripts/opensThroughTheOpener.mjs'), `${GUARD_IMPORT}export const open = async () => (await import('./lib/districtDataCli.mjs')).open();\n`);
    const cases = {
      'tests/pullsInAnOperatorScript.test.mjs': ["import { admin } from '../scripts/opensWhenImported.mjs';\nconsole.log('OPENED', admin.opened);\n", false],
      'tests/loadsItsOwn.test.mjs': ["import '../scripts/opensThroughTheOpener.mjs';\nimport { createRequire } from 'node:module';\nconsole.log('OPENED', createRequire(import.meta.url)('firebase-admin').opened);\n", true],
      'tests/throughTheOpener.test.mjs': ["import { open } from '../scripts/opensThroughTheOpener.mjs';\nawait open();\nconsole.log('OPENED', 'through the opener');\n", true],
      'tests/helperPullsInAScript.test.mjs': ["import '../scripts/opensThroughTheOpener.mjs';\nconst { admin } = await import('../scripts/opensWhenImported.mjs');\nconsole.log('OPENED', admin.opened);\n", false],
    };
    // (a) the app's own code under src/ may load the Firebase client SDK in a test, and nothing else of Google's.
    const srcLoads = { usesClientSdk: 'firebase/firestore', usesClientPackage: '@firebase/firestore', usesAdmin: 'firebase-admin', usesCli: 'firebase-tools', usesCloud: '@google-cloud/firestore', usesAuth: 'google-auth-library' };
    for (const [name, what] of Object.entries(srcLoads)) {
      fs.mkdirSync(path.join(root, 'src/app'), { recursive: true });
      fs.writeFileSync(path.join(root, `src/app/${name}.mjs`), `import { createRequire } from 'node:module';\nexport const loaded = createRequire(import.meta.url)(${JSON.stringify(what)});\n`);
      cases[`tests/src-${name}.test.mjs`] = [`import '../scripts/opensThroughTheOpener.mjs';\nconst { loaded } = await import('../src/app/${name}.mjs');\nconsole.log('OPENED', typeof loaded);\n`, name === 'usesClientSdk' || name === 'usesClientPackage', `src\\/app\\/${name}\\.mjs loads`];
    }
    // (b) a reader of the functions codebase may load a deployed entry in a test, as outside tests; another script may not.
    fs.writeFileSync(path.join(root, 'scripts/lib/functionsInventory.mjs'), "import { createRequire } from 'node:module';\nexport const inventory = () => Object.keys(createRequire(import.meta.url)('../../functions/index.js'));\n");
    fs.writeFileSync(path.join(root, 'scripts/lib/notAReader.mjs'), "import { createRequire } from 'node:module';\nexport const inventory = () => Object.keys(createRequire(import.meta.url)('../../functions/index.js'));\n");
    cases['tests/reader.test.mjs'] = ["import '../scripts/opensThroughTheOpener.mjs';\nconst { inventory } = await import('../scripts/lib/functionsInventory.mjs');\nconsole.log('OPENED', inventory().join(','));\n", true];
    cases['tests/notAReader.test.mjs'] = ["import '../scripts/opensThroughTheOpener.mjs';\nconst { inventory } = await import('../scripts/lib/notAReader.mjs');\nconsole.log('OPENED', inventory().join(','));\n", false, 'scripts\\/lib\\/notAReader\\.mjs loads functions\\/index\\.js'];
    for (const [file, [source, allowed, refusedAs]] of Object.entries(cases)) {
      fs.writeFileSync(path.join(root, file), source);
      const run = spawnSync(process.execPath, ['--test', path.join(root, file)], { cwd: root, encoding: 'utf8', env: environment() });
      if (allowed) assert.match(run.stdout, /OPENED/, `${file}\n${run.stdout}${run.stderr}`);
      else {
        assert.doesNotMatch(run.stdout, /OPENED/, `${file}\n${run.stdout}`);
        assert.match(run.stdout + run.stderr, new RegExp(`REFUSED: ${refusedAs ?? 'scripts\\/opensWhenImported\\.mjs loads firebase-admin'}`), `${file}\n${run.stdout}${run.stderr}`);
      }
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('a test file a listed test runner starts plainly (the text-pinned check) is exempt as under node --test; started by anything else it is not', () => {
  const root = world();
  try {
    fs.writeFileSync(path.join(root, 'tests/loadsTheSdk.test.mjs'), "import { createRequire } from 'node:module';\ncreateRequire(import.meta.url)('firebase-admin');\nconsole.log('TEST LOADED');\n");
    fs.writeFileSync(path.join(root, 'tests/loadsTheSdk.mjs'), "import { createRequire } from 'node:module';\ncreateRequire(import.meta.url)('firebase-admin');\nconsole.log('TEST LOADED');\n");
    fs.writeFileSync(path.join(root, 'loadsTheSdk.test.mjs'), "import { createRequire } from 'node:module';\ncreateRequire(import.meta.url)('firebase-admin');\nconsole.log('TEST LOADED');\n");
    const runsPlainly = (file) => `import { spawnSync } from 'node:child_process';\nconst run = spawnSync(process.execPath, [new URL('../${file}', import.meta.url).pathname], { encoding: 'utf8' });\nconsole.log(run.stdout + run.stderr);\n`;
    for (const runner of ['check-text-pinned-tests.mjs', 'audit-text-pinned-tests.mjs']) {
      assert.match(runIn(root, runsPlainly('tests/loadsTheSdk.test.mjs'), { name: runner }).out, /TEST LOADED/, runner);
      // Only a test file under tests/: anything else it starts is guarded.
      assert.match(runIn(root, runsPlainly('tests/loadsTheSdk.mjs'), { name: runner }).out, /REFUSED/, runner);
      assert.match(runIn(root, runsPlainly('loadsTheSdk.test.mjs'), { name: runner }).out, /REFUSED/, `${runner}: a .test.mjs outside tests/`);
    }
    assert.match(runIn(root, runsPlainly('tests/loadsTheSdk.test.mjs'), { name: 'made-up-tool.mjs' }).out, /REFUSED/, 'another script running a test file plainly');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('every script that runs test files plainly (through scripts/lib/textPinnedRun.mjs) is one of RUNS_TEST_FILES', async () => {
  const { RUNS_TEST_FILES } = await import('../../scripts/lib/operatorLoadGuard.mjs');
  const runners = entries().filter((file) => /from\s+['"]\.\/lib\/textPinnedRun\.mjs['"]/.test(fs.readFileSync(path.join(repoRoot, file), 'utf8')));
  assert.deepEqual(runners.sort(), [...RUNS_TEST_FILES].sort());
});

test('the exempt entries: an older tool opens itself; an emulator-only one only with an emulator host on this machine', () => {
  const root = world();
  try {
    const load = "import { createRequire } from 'node:module';\ncreateRequire(import.meta.url)('firebase-admin');\nconsole.log('LOADED');\n";
    assert.match(runIn(root, load, { name: 'apply-upward-regrade.mjs' }).out, /LOADED/, 'an older tool, as on main');
    assert.match(runIn(root, load, { name: 'generate-callable-isolation.mjs', env: { FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080' } }).out, /LOADED/);
    for (const name of ['generate-district-isolation-matrix.mjs', 'rules-change-worklist.mjs']) {
      assert.match(runIn(root, load, { name, env: { FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080' } }).out, /LOADED/, name);
      assert.match(runIn(root, load, { name }).err, /REFUSED/, name);
    }
    for (const host of [undefined, 'firestore.example.test:443', '10.0.0.5:8080']) {
      const run = runIn(root, load, { name: 'generate-callable-isolation.mjs', env: host ? { FIRESTORE_EMULATOR_HOST: host } : {} });
      assert.notEqual(run.status, 0, String(host));
      assert.match(run.err, /REFUSED/, String(host));
    }
    assert.match(runIn(root, load, { name: 'not-on-any-list.mjs' }).err, /REFUSED/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
