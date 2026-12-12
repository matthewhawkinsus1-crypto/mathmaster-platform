// The functions manifest compares what the Firebase CLI would deploy
// (scripts/functions-manifest.mjs, asDeployed): a function that names no
// region is the CLI's default region, and the legacy trigger's `regions` (which
// this CLI does not read) is left out. So stating the region the CLI uses
// anyway compares equal (docs/plans/2026-12-11-functions-region-proposal.md),
// and a REAL move to another region, of one function or of all, still fails
// the compare, which is what the gate step `--compare origin/main` is for.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { asDeployed, cliDefaultRegion, compareManifests, functionsManifest } from '../../scripts/functions-manifest.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
// The platform shards install only the root's and functions' packages: the
// path-admin codebase is then loaded with the functions' (the same
// firebase-functions and firebase-admin majors), as CI's shard job has them.
const loadCodebase = (codebase) => functionsManifest(path.join(repoRoot, codebase), {
  packagesFrom: existsSync(path.join(repoRoot, codebase, 'node_modules')) ? null : path.join(repoRoot, 'functions/node_modules'),
});

const fn = ({ region, triggerRegions, memory = 512 } = {}) => ({
  endpoint: { platform: 'gcfv2', availableMemoryMb: memory, callableTrigger: {}, ...(region === undefined ? {} : { region }) },
  requiredAPIs: [],
  trigger: { platform: 'gcfv2', ...(triggerRegions === undefined ? {} : { regions: triggerRegions }) },
});
const named = (entries) => Object.fromEntries(entries.map((entry, index) => [`f${index}`, entry]));
const withRegion = (manifest, region, only = null) => Object.fromEntries(Object.entries(manifest).map(([name, entry]) => [name,
  only && name !== only ? entry : { ...entry, endpoint: { ...entry.endpoint, region: [region] } }]));

test('the CLI default region: the deploying machine\'s setting, else us-central1', () => {
  assert.equal(cliDefaultRegion({}), 'us-central1');
  assert.equal(cliDefaultRegion({ FIREBASE_FUNCTIONS_DEFAULT_REGION: 'europe-west1' }), 'europe-west1');
  assert.deepEqual(asDeployed(fn(), { defaultRegion: 'us-central1' }).endpoint.region, ['us-central1']);
  assert.deepEqual(asDeployed(fn({ region: ['asia-east1'] }), { defaultRegion: 'us-central1' }).endpoint.region, ['asia-east1']);
  assert.equal('regions' in asDeployed(fn({ triggerRegions: ['us-central1'] })).trigger, false, 'the legacy trigger regions are left out');
});

test('stating the default region is no change; a real move, of one function or of all, is', () => {
  const today = named([fn(), fn(), fn()]);
  const options = { defaultRegion: 'us-central1' };
  assert.equal(compareManifests(today, withRegion(today, 'us-central1'), options).same, true, 'us-central1 stated is what the CLI deploys anyway');
  assert.equal(compareManifests(today, named([fn({ triggerRegions: ['us-central1'] }), fn({ triggerRegions: ['us-central1'] }), fn()]), options).same, true, 'the legacy trigger regions do not count');

  const one = compareManifests(today, withRegion(today, 'europe-west1', 'f1'), options);
  assert.deepEqual([one.same, one.changed], [false, { f1: ['endpoint.region.0'] }], 'one function moved to another region');
  const all = compareManifests(today, withRegion(today, 'europe-west1'), options);
  assert.deepEqual([all.same, Object.keys(all.changed)], [false, ['f0', 'f1', 'f2']], 'every function moved');
  const stated = withRegion(today, 'us-central1');
  assert.equal(compareManifests(stated, withRegion(today, 'europe-west1'), options).same, false, 'a stated region changed to another');
  assert.equal(compareManifests(stated, today, { defaultRegion: 'europe-west1' }).same, false, 'removing the region where the machine\'s default is elsewhere moves them');
  assert.equal(compareManifests(today, named([fn({ memory: 1024 }), fn(), fn()]), options).same, false, 'anything else still counts');
});

test('on the real codebases: stating us-central1 on every function is no change, and moving one is', () => {
  for (const codebase of ['functions', 'functions-path-admin']) {
    const today = loadCodebase(codebase);
    const names = Object.keys(today);
    assert.ok(names.length >= (codebase === 'functions' ? 200 : 4), `${codebase}: ${names.length} functions`);
    const options = { defaultRegion: 'us-central1' };
    assert.equal(compareManifests(today, withRegion(today, 'us-central1'), options).same, true, `${codebase}: us-central1 stated on all ${names.length}`);
    const moved = compareManifests(today, withRegion(today, 'europe-west1', names[0]), options);
    assert.deepEqual(moved.changed, { [names[0]]: ['endpoint.region.0'] }, `${codebase}: one moved to europe-west1`);
  }
});
