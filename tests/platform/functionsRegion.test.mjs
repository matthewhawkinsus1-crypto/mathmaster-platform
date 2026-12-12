// Every function of both codebases states its region, and it is the same one:
// us-central1, where the live functions already run and where the web app calls
// them (docs/plans/2026-12-11-functions-region-proposal.md). Read from the real
// endpoints each codebase exports, as the Firebase CLI reads them, so a region
// removed from either setGlobalOptions, set differently in the two, or
// overridden on one function fails here.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { functionsManifest } from '../../scripts/functions-manifest.mjs';
import { DEFAULT_FUNCTIONS_REGION } from '../../scripts/lib/releasePlan.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
// The platform shards install only the root's and functions' packages: the
// path-admin codebase is then loaded with the functions' (the same
// firebase-functions and firebase-admin majors), as CI's shard job has them.
const loadCodebase = (codebase) => functionsManifest(path.join(repoRoot, codebase), {
  packagesFrom: existsSync(path.join(repoRoot, codebase, 'node_modules')) ? null : path.join(repoRoot, 'functions/node_modules'),
});
const CODEBASES = ['functions', 'functions-path-admin'];

test('every function of both codebases states one region, us-central1, the same in both', () => {
  const regions = {};
  for (const codebase of CODEBASES) {
    const manifest = loadCodebase(codebase);
    const names = Object.keys(manifest);
    assert.ok(names.length >= (codebase === 'functions' ? 200 : 4), `${codebase}: ${names.length} functions were read`);
    const stated = Object.fromEntries(names.map((name) => [name, JSON.stringify(manifest[name].endpoint?.region ?? null)]));
    const unstated = names.filter((name) => stated[name] === 'null');
    assert.deepEqual(unstated, [], `${codebase}: functions that leave their region to the deploying machine's default`);
    regions[codebase] = [...new Set(Object.values(stated))];
  }
  assert.deepEqual(regions.functions, [JSON.stringify([DEFAULT_FUNCTIONS_REGION])], 'the default codebase runs in one region, us-central1');
  assert.deepEqual(regions['functions-path-admin'], regions.functions, 'the two codebases run in the same region');
});
