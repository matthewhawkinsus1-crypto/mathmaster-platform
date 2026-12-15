/*
 * WHAT FIREBASE WOULD DEPLOY: EVERY FUNCTION'S DEFINITION, AND A DIFF OF IT.
 *
 * The Firebase CLI deploys a function from the endpoint its export carries:
 * its name, trigger (callable, HTTPS, Firestore path and event, schedule and
 * time zone, retry), region, memory, timeout, concurrency, instance limits,
 * secrets, labels and invoker. A change that is meant to move code and change
 * none of that (splitting a file, making a require lazy) can prove it here:
 *
 *   node scripts/functions-manifest.mjs                    print the definitions (JSON, names sorted)
 *   node scripts/functions-manifest.mjs --compare main     compare this checkout with a commit
 *   node scripts/functions-manifest.mjs --dir functions-path-admin [--compare main]
 *
 * --compare checks the other commit out into a temporary git worktree, loads
 * its entry point with this checkout's node_modules, and prints each function
 * that was added, removed or changed, with the fields that differ. It exits 1
 * when anything differs. It deploys nothing and reads no project.
 *
 * Each side is loaded in its own node process, the way the CLI discovers
 * functions: package.json `main`, every export with an endpoint. The deploy
 * provenance labels (mm-git-sha, mm-tree) come from a file written at deploy
 * time, which neither side has here, so they compare equal.
 *
 * The comparison is of what the CLI would deploy (asDeployed): a function
 * that names no region is compared as the CLI's default region
 * (FIREBASE_FUNCTIONS_DEFAULT_REGION, else us-central1), and the legacy
 * trigger's `regions` is left out. So stating the region the CLI uses anyway
 * is no change, and a function moved to another region is one.
 */

import './lib/operatorLoadGuard.mjs';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DEFAULT_FUNCTIONS_REGION } from './lib/releasePlan.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Runs in the child: load the codebase and print its definitions. A value
// that is not plain data (a secret or a parameter expression) is printed as
// its class and its text, so two of them compare by what they would deploy.
const DUMP = `
const path = require('path');
const dir = process.argv[1];
const main = require(path.join(dir, 'package.json')).main || 'index.js';
const exported = require(path.join(dir, main));
const plain = (value) => JSON.parse(JSON.stringify(value === undefined ? null : value, (key, item) => (
  item && typeof item === 'object' && item.constructor && !['Object', 'Array'].includes(item.constructor.name)
    ? { __class: item.constructor.name, ...item, text: String(item) }
    : item
)));
const out = {};
for (const name of Object.keys(exported).sort()) {
  const value = exported[name];
  if (value && (typeof value === 'function' || typeof value === 'object') && value.__endpoint) {
    out[name] = { endpoint: plain(value.__endpoint), requiredAPIs: plain(value.__requiredAPIs), trigger: plain(value.__trigger) };
  }
}
process.stdout.write(JSON.stringify(out));
`;

/**
 * { name: { endpoint, requiredAPIs, trigger } } for the codebase in `codebaseDir`.
 * `packagesFrom`: a node_modules to resolve its packages from when its own is
 * not installed (the platform shards install only the root's and functions'),
 * passed to the child as NODE_PATH; the codebase's own, when present, wins.
 */
export const functionsManifest = (codebaseDir, { packagesFrom = null } = {}) => {
  const env = packagesFrom ? { ...process.env, NODE_PATH: [packagesFrom, process.env.NODE_PATH].filter(Boolean).join(path.delimiter) } : process.env;
  const run = spawnSync(process.execPath, ['-e', DUMP, path.resolve(codebaseDir)], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, env });
  if (run.status !== 0) throw new Error(`${codebaseDir} did not load:\n${run.stderr}`);
  return JSON.parse(run.stdout);
};

// The paths at which two values differ, e.g. "endpoint.availableMemoryMb".
const differingPaths = (left, right, at = '') => {
  if (JSON.stringify(left) === JSON.stringify(right)) return [];
  const bothObjects = left && right && typeof left === 'object' && typeof right === 'object' && Array.isArray(left) === Array.isArray(right);
  if (!bothObjects) return [at || '(value)'];
  return [...new Set([...Object.keys(left), ...Object.keys(right)])].sort()
    .flatMap((key) => differingPaths(left[key], right[key], at ? `${at}.${key}` : key));
};

/**
 * The region the Firebase CLI gives a function that names none: the deploying
 * machine's FIREBASE_FUNCTIONS_DEFAULT_REGION, else us-central1
 * (firebase-tools lib/api.js functionsDefaultRegion, used by
 * lib/deploy/functions/build.js when an endpoint has no region).
 */
export const cliDefaultRegion = (environment = process.env) => environment.FIREBASE_FUNCTIONS_DEFAULT_REGION || DEFAULT_FUNCTIONS_REGION;

/**
 * One function as the CLI deploys it: an absent region is the CLI's default
 * region, and the legacy trigger's `regions` (from `__trigger`, which this
 * CLI does not read: it builds from `__endpoint`) is left out. So stating
 * the region the CLI would use anyway compares equal, and moving a function
 * to another region does not.
 */
export const asDeployed = (entry, { defaultRegion = cliDefaultRegion() } = {}) => {
  if (!entry || typeof entry !== 'object') return entry;
  const endpoint = entry.endpoint && typeof entry.endpoint === 'object'
    ? { ...entry.endpoint, region: [].concat(entry.endpoint.region ?? defaultRegion) }
    : entry.endpoint;
  const trigger = entry.trigger && typeof entry.trigger === 'object' ? Object.fromEntries(Object.entries(entry.trigger).filter(([key]) => key !== 'regions')) : entry.trigger;
  return { ...entry, endpoint, trigger };
};

/** What differs between two manifests, as the CLI would deploy them: { added, removed, changed: { name: [paths] } }. */
export const compareManifests = (before, after, { defaultRegion = cliDefaultRegion() } = {}) => {
  const added = Object.keys(after).filter((name) => !(name in before)).sort();
  const removed = Object.keys(before).filter((name) => !(name in after)).sort();
  const changed = {};
  Object.keys(after).filter((name) => name in before).sort().forEach((name) => {
    const paths = differingPaths(asDeployed(before[name], { defaultRegion }), asDeployed(after[name], { defaultRegion }));
    if (paths.length) changed[name] = paths;
  });
  return { added, removed, changed, same: !added.length && !removed.length && !Object.keys(changed).length };
};

/** The manifest of `codebase` (a directory name) at commit `ref`, from a temporary worktree. */
export const manifestAtCommit = ({ ref, codebase = 'functions', root = repoRoot } = {}) => {
  const worktree = mkdtempSync(path.join(os.tmpdir(), 'functions-manifest-'));
  const git = (...args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  const added = git('worktree', 'add', '--detach', worktree, ref);
  if (added.status !== 0) {
    rmSync(worktree, { recursive: true, force: true });
    throw new Error(`could not check out ${ref}: ${added.stderr.trim()}`);
  }
  try {
    const modules = path.join(root, codebase, 'node_modules');
    if (!existsSync(modules)) throw new Error(`${codebase}/node_modules is missing: run npm ci in ${codebase} first`);
    symlinkSync(modules, path.join(worktree, codebase, 'node_modules'), 'dir');
    return functionsManifest(path.join(worktree, codebase));
  } finally {
    git('worktree', 'remove', '--force', worktree);
    rmSync(worktree, { recursive: true, force: true });
  }
};

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  const args = process.argv.slice(2);
  const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
  const codebase = option('--dir') || 'functions';
  const ref = option('--compare');
  const here = functionsManifest(path.join(repoRoot, codebase));
  if (!ref) {
    console.log(JSON.stringify(here, null, 2));
  } else {
    const there = manifestAtCommit({ ref, codebase });
    const { added, removed, changed, same } = compareManifests(there, here);
    console.log(`${codebase}: ${Object.keys(there).length} function(s) at ${ref}, ${Object.keys(here).length} in this checkout.`);
    added.forEach((name) => console.log(`  added    ${name}`));
    removed.forEach((name) => console.log(`  removed  ${name}`));
    Object.entries(changed).forEach(([name, paths]) => console.log(`  changed  ${name}: ${paths.join(', ')}`));
    console.log(same ? 'Every function\'s definition is identical.' : 'The definitions differ.');
    process.exit(same ? 0 : 1);
  }
}
