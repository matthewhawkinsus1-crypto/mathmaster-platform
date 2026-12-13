// GOOGLE'S CLIENT PACKAGES, AS INSTALLED (the audit's fourth pass on 393ab921,
// N1). Both layers of the one-opener rule (the runtime guard and the static
// walk) guard the packages listed in scripts/lib/googleClientPackages.mjs.
// That list was written by hand once; this test keeps it true:
//
// 1. From the packages installed in the root, functions/ and
//    functions-path-admin/ (each whose node_modules is there; the root's must
//    be), every package whose dependencies (plain, optional or peer) reach
//    Google's credentials or transport is derived. Each must be on the list:
//    a package that joins the closure (an update, a new dependency) fails here
//    until it is listed.
// 2. A tool may start the firebase CLI (a release deploys), but no file under
//    scripts/ outside the release scripts, and no npm script, gives it a
//    command that deletes data or moves accounts (firestore:delete,
//    database:*, auth:import/export).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { CREDENTIAL_AND_TRANSPORT_SEEDS, googleClientPackageInPath, isGoogleClientPackage, packageOfSpecifier } from '../../scripts/lib/googleClientPackages.mjs';
import { everyFileUnder, withoutComments } from './helpers/scriptLoadGraph.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** Every package installed under a node_modules folder (nested ones included): name -> the names it depends on. */
const installedPackages = (nodeModules) => {
  const packages = new Map();
  const walk = (folder) => {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || !(entry.isDirectory() || entry.isSymbolicLink())) continue;
      const place = path.join(folder, entry.name);
      if (entry.name.startsWith('@')) { walk(place); continue; }
      const manifest = path.join(place, 'package.json');
      if (fs.existsSync(manifest)) {
        let json = null;
        try { json = JSON.parse(fs.readFileSync(manifest, 'utf8')); } catch { json = null; }
        if (json?.name) {
          const depends = Object.keys({ ...json.dependencies, ...json.optionalDependencies, ...json.peerDependencies });
          packages.set(json.name, [...new Set([...(packages.get(json.name) ?? []), ...depends])]);
        }
      }
      const nested = path.join(place, 'node_modules');
      if (fs.existsSync(nested)) walk(nested);
    }
  };
  walk(nodeModules);
  return packages;
};

/** The installed packages whose dependencies reach a seed, the installed seeds included. */
export const closureOntoGoogle = (nodeModules, seeds = CREDENTIAL_AND_TRANSPORT_SEEDS) => {
  const packages = installedPackages(nodeModules);
  const reaches = new Map();
  const reach = (name, trail = new Set()) => {
    if (seeds.includes(name)) return true;
    if (reaches.has(name)) return reaches.get(name);
    if (trail.has(name)) return false;
    trail.add(name);
    const result = (packages.get(name) ?? []).some((dependency) => reach(dependency, trail));
    trail.delete(name);
    reaches.set(name, result);
    return result;
  };
  return [...packages.keys()].filter((name) => reach(name)).sort();
};

test('every installed package that reaches Google\'s credentials or transport is one of the guarded client packages', () => {
  const read = [];
  for (const place of ['.', 'functions', 'functions-path-admin']) {
    const nodeModules = path.join(repoRoot, place, 'node_modules');
    if (place !== '.' && !fs.existsSync(nodeModules)) continue;
    const closure = closureOntoGoogle(nodeModules);
    read.push([place, closure.length]);
    assert.deepEqual(closure.filter((name) => !isGoogleClientPackage(name)), [],
      `${place}: a package that reaches Google's credentials or transport is listed in scripts/lib/googleClientPackages.mjs`);
  }
  const root = closureOntoGoogle(path.join(repoRoot, 'node_modules'));
  for (const expected of ['firebase-tools', 'firebase', 'google-auth-library', 'gaxios', '@grpc/grpc-js']) assert.ok(root.includes(expected), `the root closure was derived (${expected})`);
  assert.ok(read[0][1] > 5, `the root's packages were read (${JSON.stringify(read)})`);
});

test('the derivation itself: a new package that reaches a seed through another is in the closure, and unlisted', () => {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'closure-'));
  try {
    const install = (where, name, dependencies = {}, extra = {}) => {
      fs.mkdirSync(path.join(scratch, where, name), { recursive: true });
      fs.writeFileSync(path.join(scratch, where, name, 'package.json'), JSON.stringify({ name, dependencies, ...extra }));
    };
    install('node_modules', 'gaxios');
    install('node_modules', 'harmless', { 'left-pad': '1' });
    install('node_modules', 'left-pad');
    install('node_modules', 'new-cloud-client', { middle: '1' });
    install('node_modules/new-cloud-client/node_modules', 'middle', { gaxios: '1' });
    install('node_modules', '@acme/peer-of-the-sdk', {}, { peerDependencies: { '@grpc/grpc-js': '1' } });
    install('node_modules', 'loops-a', { 'loops-b': '1' });
    install('node_modules', 'loops-b', { 'loops-a': '1' });
    const closure = closureOntoGoogle(path.join(scratch, 'node_modules'));
    assert.deepEqual(closure, ['@acme/peer-of-the-sdk', 'gaxios', 'middle', 'new-cloud-client']);
    assert.deepEqual(closure.filter((name) => !isGoogleClientPackage(name)), ['@acme/peer-of-the-sdk', 'middle', 'new-cloud-client']);
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
});

test('a specifier names its package, and a path the first client package it runs through', () => {
  for (const [specifier, name] of [['firebase/firestore', 'firebase'], ['@firebase/firestore/lite', '@firebase/firestore'], ['gaxios', 'gaxios'],
    ['@grpc/grpc-js', '@grpc/grpc-js'], ['./lib/x.mjs', ''], ['../x', ''], ['/abs/x.js', ''], ['#internal', ''], ['node:fs', ''], ['file:///x.js', '']]) {
    assert.equal(packageOfSpecifier(specifier), name, specifier);
  }
  assert.equal(isGoogleClientPackage(packageOfSpecifier('firebase/firestore')), true);
  assert.equal(isGoogleClientPackage(packageOfSpecifier('firebase-functions-test')), false);
  assert.equal(isGoogleClientPackage('@firebase'), false);
  assert.equal(googleClientPackageInPath('/r/node_modules/@firebase/firestore/dist/index.js'), '@firebase/firestore');
  assert.equal(googleClientPackageInPath('/r/node_modules/left-pad/node_modules/gaxios/build/index.js'), 'gaxios');
  assert.equal(googleClientPackageInPath('/r/node_modules/left-pad/index.js'), '');
  assert.equal(googleClientPackageInPath('/r/scripts/firebase-tools/x.js'), '');
});

// ---- The firebase CLI's commands ----

const DATA_COMMANDS = /\b(firestore:(?:delete|bulkdelete)|database:[a-z-]+|auth:(?:import|export))\b/;
/** The release scripts: they give the CLI `deploy`, and are the only files that may give it a data command. */
const isAReleaseScript = (file) => /^scripts\/(?:release-firebase\.mjs|lib\/releasePlan\.mjs|deploy-[\w-]+\.sh)$/.test(file);
/** The data command a file's executable text gives the CLI, or ''. */
export const dataCommandIn = (file, text) => {
  const code = file.endsWith('.sh') ? text.split('\n').filter((line) => !/^\s*#/.test(line)).join('\n') : withoutComments(text);
  return code.match(DATA_COMMANDS)?.[1] ?? '';
};

/** The npm scripts whose command gives the CLI a data command. */
const npmScriptsGivingADataCommand = (scripts) => Object.entries(scripts).filter(([, command]) => DATA_COMMANDS.test(command)).map(([name]) => name);

test('no file under scripts/ but the release scripts, and no npm script, gives the firebase CLI a data command', () => {
  const { files } = everyFileUnder(repoRoot, 'scripts');
  const read = files.filter((file) => /\.(?:mjs|cjs|js|sh)$/.test(file));
  assert.ok(read.length > 150, `scripts/ was read (${read.length})`);
  const giving = read.filter((file) => !isAReleaseScript(file)).map((file) => [file, dataCommandIn(file, fs.readFileSync(path.join(repoRoot, file), 'utf8'))]).filter(([, command]) => command);
  assert.deepEqual(giving, []);
  const { scripts } = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
  assert.deepEqual(npmScriptsGivingADataCommand(scripts), []);
  assert.deepEqual(npmScriptsGivingADataCommand({ deploy: 'firebase deploy --only hosting', wipe: 'firebase firestore:delete --all-collections' }), ['wipe']);
  // The check itself.
  assert.equal(dataCommandIn('scripts/x.mjs', "spawnSync('npx', ['firebase', 'firestore:delete', '--recursive', path]);"), 'firestore:delete');
  assert.equal(dataCommandIn('scripts/x.mjs', "execSync(`firebase auth:export users.json --project ${project}`);"), 'auth:export');
  assert.equal(dataCommandIn('scripts/x.sh', "#!/bin/bash\nnpx firebase database:remove / --project \"$P\"\n"), 'database:remove');
  assert.equal(dataCommandIn('scripts/x.sh', "# never run firestore:delete here\nnpx firebase deploy --only firestore:rules\n"), '');
  assert.equal(dataCommandIn('scripts/x.mjs', "// firestore:delete is never used\nspawnSync('npx', ['firebase', 'deploy', '--only', 'firestore:indexes']);"), '');
  assert.equal(isAReleaseScript('scripts/deploy-functions-in-groups.sh'), true);
  assert.equal(isAReleaseScript('scripts/purge-students.mjs'), false);
});
