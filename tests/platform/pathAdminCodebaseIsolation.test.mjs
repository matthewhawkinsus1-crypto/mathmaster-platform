import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import Module, { createRequire } from 'node:module';
import test from 'node:test';

import { syncPathAdminRuntime, vendorDrift, vendoredFilePairs } from '../../scripts/sync-path-admin-runtime.mjs';
import { ADMIN_ONLY_OPERATIONS, authorizeRootAdmin, ROOT_ADMIN_EMAIL } from '../../functions/shared/rolePolicy.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { functionsBackendSource } from './helpers/functionsBackendSource.mjs';

const require = createRequire(import.meta.url);
const read = (relative) => fs.readFileSync(new URL(`../../${relative}`, import.meta.url), 'utf8');

const firebaseConfig = JSON.parse(read('firebase.json'));
const packageJson = JSON.parse(read('package.json'));
const entrySource = read('functions-path-admin/index.js');

// Why this codebase exists: deploying a Path content release must not redeploy
// and re-mutate the mature backend, and function DISCOVERY must not load it.

test('path-admin is an additive Firebase Functions codebase of its own', () => {
  const codebases = firebaseConfig.functions.map((entry) => entry.codebase);
  assert.ok(codebases.includes('default'), 'the mature backend keeps its codebase');
  assert.ok(codebases.includes('path-admin'));

  // Each codebase first stamps the commit it is deployed from (F-REL-3,
  // tests/platform/functionsDeployProvenance.test.mjs); after that, path-admin
  // builds its own release and vendors its runtime, and the default codebase
  // keeps exactly the build it always had.
  const pathAdmin = firebaseConfig.functions.find((entry) => entry.codebase === 'path-admin');
  assert.equal(pathAdmin.source, 'functions-path-admin');
  assert.deepEqual(pathAdmin.predeploy, [
    'node scripts/write-functions-provenance.mjs --codebase path-admin --dir functions-path-admin',
    'node scripts/build-course-path-release-v2.mjs',
    'node scripts/sync-path-admin-runtime.mjs',
  ]);

  const defaultCodebase = firebaseConfig.functions.find((entry) => entry.codebase === 'default');
  assert.equal(defaultCodebase.source, 'functions', 'the default codebase is untouched');
  assert.deepEqual(defaultCodebase.predeploy, [
    'node scripts/write-functions-provenance.mjs --codebase default --dir functions',
    'node scripts/build-ccmr-v2-1-production-release.mjs --write',
    // Student push I, item 5: the freeze plans a short week with the
    // browser's own planner, copied into functions/vendor/ (gitignored).
    'node scripts/sync-functions-weekly-planner.mjs',
    // #612: the scheduled TEAMS sync publish builds targets with Grade
    // Transfer's own builder, copied into functions/vendor/ the same way.
    'node scripts/sync-functions-teams-sync.mjs',
  ]);
});

test('discovery of the path-admin entry loads no MathMaster backend module', () => {
  // Firebase loads the entry point to DISCOVER functions. The default codebase
  // loads platformEntry -> entry -> index.js (12,000 lines) at that moment,
  // which is why discovery has needed FUNCTIONS_DISCOVERY_TIMEOUT=60.
  const code = executableSource(entrySource);
  // Every require evaluated at load (any `const … = require(…)` at the start of
  // a line; the lazy accessors below are arrow functions, not evaluated).
  const topLevelRequires = [...code.matchAll(/^const (?:\{[^}]*\}|\w+) = require\("([^"]+)"\)/gm)].map((match) => match[1]);
  // The Firebase modules functions are registered with (`v2/options` is
  // already loaded by `v2/https`), and the one-file deploy provenance reader
  // whose labels every function carries (F-REL-3).
  assert.deepEqual(topLevelRequires.sort(), [
    './lib/deployProvenance', 'firebase-admin/app', 'firebase-functions/v2/https', 'firebase-functions/v2/options',
  ]);

  // That reader cannot reach the backend either: path, the runtime resolver,
  // and the shared reader, which needs only fs and path.
  const requiresIn = (source) => [...executableSource(source).matchAll(/require(?:Runtime)?\("([^"]+)"\)/g)].map((match) => match[1]).sort();
  assert.deepEqual(requiresIn(read('functions-path-admin/lib/deployProvenance.js')), ['./runtime', 'lib/deployProvenance.js', 'path']);
  assert.deepEqual(requiresIn(read('functions/lib/deployProvenance.js')), ['fs', 'path']);
  assert.deepEqual(requiresIn(read('functions-path-admin/lib/runtime.js')), ['fs', 'path']);

  ['functions/index.js', './index.js', 'entry.js', 'platformEntry.js', 'googleapis'].forEach((forbidden) => {
    assert.doesNotMatch(code, new RegExp(`require\\(["'][^"']*${forbidden.replace(/[./]/g, '\\$&')}`),
      `${forbidden} must never be reachable from path-admin discovery`);
  });

  // Everything expensive is behind a lazy accessor called inside a handler.
  assert.match(code, /const releaseService = \(\) => require\("\.\/lib\/releaseService"\)/);
  assert.match(code, /const authorization = \(\) => require\("\.\/lib\/authorization"\)/);
});

test('the release engine and compiler load fast enough to keep discovery cheap', () => {
  // A measurement, not a guess: this is the whole module graph a handler pulls
  // in on its first call, excluding the Firebase SDKs Functions loads anyway.
  const started = process.hrtime.bigint();
  require('../../functions-path-admin/lib/releaseService.js');
  require('../../functions-path-admin/lib/releaseStore.js');
  require('../../functions/lib/pathContentCompiler.js');
  const elapsedMs = Number(process.hrtime.bigint() - started) / 1e6;
  assert.ok(elapsedMs < 2000, `path-admin release modules took ${elapsedMs.toFixed(1)} ms to load`);
});

test('path-admin defines only new V2 names, so it can take nothing from the default codebase', () => {
  const exported = [...entrySource.matchAll(/^exports\.(\w+)\s*=/gm)].map((match) => match[1]).sort();
  assert.deepEqual(exported, [
    'getCoursePathReleaseJobV2',
    'getCoursePathReleaseStatusV2',
    'publishCoursePathReleaseV2',
    'resumeCoursePathReleaseV2',
  ]);

  const defaultExports = new Set([
    ...[...functionsBackendSource().matchAll(/^exports\.(\w+)\s*=/gm)].map((match) => match[1]),
    ...[...read('functions/platformEntry.js').matchAll(/^exports\.(\w+)\s*=/gm)].map((match) => match[1]),
    ...[...read('functions/entry.js').matchAll(/^exports\.(\w+)\s*=/gm)].map((match) => match[1]),
  ]);
  exported.forEach((name) => {
    assert.equal(defaultExports.has(name), false, `${name} is already owned by the default codebase`);
  });

  // And the legacy Path callables are still there. This project deletes nothing.
  ['refreshBuiltInCoursePathBank', 'refreshReleasedAsvabPathBank', 'refreshReleasedCcmrPathBanks', 'rebuildPathCoverage']
    .forEach((name) => assert.equal(defaultExports.has(name), true, `${name} must not be removed`));
});

// Each callable, RUN: it refuses everyone but the root administrator before it
// reads or calls anything, and lets the administrator through. Everything the
// entry and its handlers require from outside this repository's own source is
// stood in for, so the test needs no installed packages (CI's platform shards
// install none for functions-path-admin): the Firebase SDK (onCall,
// HttpsError, options, the app) by minimal stand-ins, and what a handler
// reaches (the release engine, its store, the database) by recorders that note
// every property read and call. A gate that is missing, commented out, not
// awaited, placed after a read, or that refuses no one is seen by what it did,
// not by how its text reads. lib/authorization.js and lib/runtime.js are the
// real ones.
const PATH_ADMIN_CALLABLES = ['getCoursePathReleaseJobV2', 'getCoursePathReleaseStatusV2', 'publishCoursePathReleaseV2', 'resumeCoursePathReleaseV2'];
const PATH_ADMIN_DIR = path.dirname(require.resolve('../../functions-path-admin/index.js'));
const loadPathAdminWithRecorders = () => {
  const touched = [];
  const recorder = (label) => new Proxy(function recorded() {}, {
    get: (target, key) => {
      if (key === 'then') return undefined;
      touched.push(`${label}.${String(key)}`);
      return recorder(`${label}.${String(key)}`);
    },
    apply: () => {
      touched.push(`${label}()`);
      return recorder(`${label}()`);
    },
  });
  class HttpsError extends Error {
    constructor(code, message) {
      super(message);
      this.code = code;
    }
  }
  const onCall = (optionsOrHandler, maybeHandler) => {
    const handler = typeof optionsOrHandler === 'function' ? optionsOrHandler : maybeHandler;
    const callable = (request) => handler(request);
    callable.run = (request) => handler(request);
    return callable;
  };
  const standIns = {
    'firebase-functions/v2/https': { onCall, HttpsError },
    'firebase-functions/v2/options': { setGlobalOptions: () => {} },
    'firebase-admin/app': { initializeApp: () => ({}), getApps: () => [] },
    'firebase-admin/firestore': { getFirestore: () => { touched.push('getFirestore()'); return recorder('db'); } },
    './lib/releaseService': recorder('releaseService'),
    './lib/releaseStore': recorder('releaseStore'),
  };
  // Answered for files under functions-path-admin only, without resolving them from disk.
  const load = Module._load;
  Module._load = function loadWithStandIns(request, parent, ...rest) {
    if (Object.hasOwn(standIns, request) && parent?.filename?.startsWith(`${PATH_ADMIN_DIR}${path.sep}`)) return standIns[request];
    return Reflect.apply(load, this, [request, parent, ...rest]);
  };
  // This codebase's own modules load afresh, against the stand-ins, and are put back after.
  const own = Object.keys(require.cache).filter((file) => file.startsWith(`${PATH_ADMIN_DIR}${path.sep}`) && !file.includes(`${path.sep}node_modules${path.sep}`));
  const saved = new Map(own.map((file) => [file, require.cache[file]]));
  own.forEach((file) => delete require.cache[file]);
  const restore = () => {
    Module._load = load;
    Object.keys(require.cache)
      .filter((file) => file.startsWith(`${PATH_ADMIN_DIR}${path.sep}`) && !file.includes(`${path.sep}node_modules${path.sep}`))
      .forEach((file) => delete require.cache[file]);
    for (const [file, module] of saved) require.cache[file] = module;
  };
  try {
    return { callables: require(path.join(PATH_ADMIN_DIR, 'index.js')), touched, restore };
  } catch (error) {
    restore();
    throw error;
  }
};

test('every path-admin callable refuses everyone but the root administrator, before it reads anything, and lets the administrator through', async () => {
  const { callables, touched, restore } = loadPathAdminWithRecorders();
  try {
    assert.deepEqual(Object.keys(callables).sort(), PATH_ADMIN_CALLABLES);
    // One list of what only the administrator may do, across both codebases.
    PATH_ADMIN_CALLABLES.forEach((name) => assert.ok(ADMIN_ONLY_OPERATIONS.includes(name), `${name} is in ADMIN_ONLY_OPERATIONS`));

    const signedIn = (token) => ({ auth: { uid: 'uid', token } });
    const refused = {
      'signed out': [{ auth: null }, 'unauthenticated'],
      student: [signedIn({ role: 'student', studentId: '1500102' }), 'permission-denied'],
      teacher: [signedIn({ role: 'teacher', email: 'teacher@desotoisd.org', email_verified: true }), 'permission-denied'],
      'an administrator who is not the root administrator': [signedIn({ role: 'teacher', admin: true, email: 'teacher@desotoisd.org', email_verified: true }), 'permission-denied'],
      "the root administrator's address, unverified": [signedIn({ role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: false }), 'permission-denied'],
    };
    const data = { jobId: 'job-1', chunkSize: 10, browserManifest: { releaseId: 'r1', contentHash: 'h1' } };
    for (const name of PATH_ADMIN_CALLABLES) {
      for (const [who, [caller, code]] of Object.entries(refused)) {
        touched.length = 0;
        // eslint-disable-next-line no-await-in-loop
        await assert.rejects(callables[name].run({ ...caller, data }), (error) => error.code === code, `${name} refuses ${who} (${code})`);
        assert.deepEqual(touched, [], `${name} reads and calls nothing before it refuses ${who}`);
      }

      // The root administrator gets through to the release engine or its store.
      touched.length = 0;
      const admin = signedIn({ role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true });
      // eslint-disable-next-line no-await-in-loop
      const outcome = await callables[name].run({ ...admin, data }).then(() => null, (error) => error);
      assert.ok(!['unauthenticated', 'permission-denied'].includes(outcome?.code), `${name} lets the root administrator through`);
      assert.ok(touched.length > 0, `${name} reaches the release engine or its store for the root administrator`);
    }
  } finally {
    restore();
  }

  // The gate is the shared decision function the mature backend uses, not a
  // second copy of the rule.
  const authorizationSource = read('functions-path-admin/lib/authorization.js');
  assert.match(authorizationSource, /rolePolicy\.authorizeRootAdmin\(auth, \{ rootAdminEmail: ROOT_ADMIN_EMAIL \}\)/);
  assert.match(authorizationSource, /shared\/rolePolicyIdentity\.cjs/);
  assert.match(authorizationSource, /token\.email_verified === false/);
});

test('the authorization decision admits the root administrator and refuses everyone else', () => {
  const context = { rootAdminEmail: ROOT_ADMIN_EMAIL };
  const token = (extra) => ({ uid: 'uid', token: extra });

  assert.deepEqual(
    authorizeRootAdmin(token({ role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL }), context),
    { allowed: true, reason: null },
  );

  // A student. A teacher. An administrator who is not the root administrator.
  assert.equal(authorizeRootAdmin(token({ role: 'student', studentId: 'S1' }), context).allowed, false);
  assert.equal(authorizeRootAdmin(token({ role: 'teacher', email: 'teacher@desotoisd.org' }), context).allowed, false);
  assert.equal(authorizeRootAdmin(token({ role: 'teacher', admin: true, email: 'teacher@desotoisd.org' }), context).allowed, false);
  assert.equal(authorizeRootAdmin(token({ role: 'teacher', admin: true, rootAdmin: true, email: 'someone@else.org' }), context).allowed, false);
  assert.equal(authorizeRootAdmin(null, context).reason, 'unauthenticated');
  assert.equal(authorizeRootAdmin(token({ role: 'student' }), context).reason, 'not_root_admin');
});

test('the shared Path runtime travels with the deployment and never forks', () => {
  const synced = syncPathAdminRuntime();
  assert.ok(synced.length > 20, `only ${synced.length} runtime files vendored`);
  assert.deepEqual(vendorDrift().map((pair) => pair.relative), [], 'a vendored copy differs from its source');

  // The declared closure must cover everything path-admin actually loads.
  const vendored = new Set(vendoredFilePairs().map((pair) => pair.relative.split(path.sep).join('/')));
  const loaded = ['releaseStore.js', 'releaseArtifact.js', 'coverage.js', 'authorization.js', 'releaseService.js', 'deployProvenance.js']
    .flatMap((file) => [...read(`functions-path-admin/lib/${file}`).matchAll(/(?:requireRuntime|importRuntime)\("([^"]+)"\)/g)])
    .map((match) => match[1]);
  assert.ok(loaded.length > 0);
  loaded.forEach((relative) => assert.equal(vendored.has(relative), true, `${relative} is loaded but not vendored`));
});

test('the repository source wins over the vendored copy when both are present', () => {
  const runtime = require('../../functions-path-admin/lib/runtime.js');
  const resolved = runtime.runtimeModulePath('lib/pathContentCompiler.js');
  assert.ok(resolved.includes(`${path.sep}functions${path.sep}lib${path.sep}`), resolved);
  assert.equal(resolved.includes('vendor'), false, 'tests must read the one real source, never a generated copy');
  assert.equal(runtime.usingVendoredRuntime(), false);
});

test('a Path release deploys without touching the default backend', () => {
  // Hosting ships with the release because the build regenerates the browser's
  // release identity, and a Hosting bundle from an older build is exactly the
  // deployment mismatch the admin page reports. Rules ship with it so the first
  // rollout is not a documented command plus an undocumented one.
  // It first proves the checkout is current main and passed CI, as every deploy
  // path does (scripts/check-deploy-provenance.mjs).
  const command = packageJson.scripts['deploy:path-admin'];
  assert.equal(command, 'node scripts/check-deploy-provenance.mjs && npm run release:path:build && npm run release:path:sync && firebase deploy --only functions:path-admin,firestore:rules && npm run deploy:hosting');
  assert.match(command, /functions:path-admin/);
  assert.match(command, /npm run deploy:hosting/);
  assert.doesNotMatch(command, /functions:default|--only functions\b(?!:)/, 'the mature backend is never redeployed by a content release');
  assert.equal(packageJson.scripts['release:path:build'], 'node scripts/build-course-path-release-v2.mjs');
  assert.equal(packageJson.scripts['release:path:verify'], 'node scripts/build-course-path-release-v2.mjs --verify');
  assert.ok(packageJson.scripts['test:path-release']);

  const docs = read('docs/PATH_RELEASE_V2.md');
  assert.match(docs, /firebase deploy --only functions:path-admin/);
  assert.match(docs, /npm run deploy:path-admin/);
});

test('the deployment fix is architectural, not a raised timeout', () => {
  // The failures this project removes must not come back as configuration.
  const repoFiles = ['firebase.json', 'package.json', 'functions-path-admin/index.js', 'functions-path-admin/package.json'];
  repoFiles.forEach((file) => {
    assert.doesNotMatch(executableSource(read(file)), /FUNCTIONS_DISCOVERY_TIMEOUT/, `${file} must not raise the discovery timeout`);
  });
});
