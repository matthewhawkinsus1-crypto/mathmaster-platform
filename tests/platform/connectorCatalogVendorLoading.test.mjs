// THE CONNECTOR CATALOG LOADS A VENDOR'S OWN MODULES ONLY WHEN ASKED, AND THE
// BROWSER'S BUNDLER DOES NOT FOLLOW THEM (functions/shared/
// districtConnectorCatalog.mjs; decided by the district-platform lead,
// 2026-12-10, "Needs the lead", item 12 of the connectors lane).
//
// Why: the Grade Export screen asks the district's gradebook connector for its
// file writer. With the TEAMS sync in the catalog's module graph, that grew
// the teacher's first load, measured with the build's stamp held fixed.
//
// Proven here:
//   - the catalog imports no vendor's sync module, statically or with an
//     import() the bundler can follow; each load() goes through one loader
//     the bundler is told to leave alone;
//   - in Node, load() still answers exactly the modules it answered before;
//   - the catalog's small copies of what a TEAMS profile says are equal to
//     their definitions in the TEAMS sync's own modules.

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { districtConnectors } from '../../functions/shared/districtConnectorCatalog.mjs';
import * as familyMessages from '../../functions/shared/familyMessages.mjs';
import * as profileCopy from '../../functions/shared/teamsGradebookProfile.mjs';
import * as teamsAttendance from '../../functions/shared/teamsAttendance.mjs';
import * as teamsNotices from '../../functions/shared/teamsNotices.mjs';
import * as teamsEngine from '../../functions/shared/teamsSyncEngine.mjs';
import * as teamsServer from '../../functions/shared/teamsSyncServer.mjs';
import { COMPUTED_LOADERS } from '../../scripts/lib/functionsImportGraph.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const catalog = () => executableSource(readFileSync(path.join(repo, 'functions/shared/districtConnectorCatalog.mjs'), 'utf8'));
// A vendor's own sync or messaging modules: never in the catalog's graph.
const VENDOR_MODULES = ['teamsSyncServer.mjs', 'teamsSyncEngine.mjs', 'teamsNotices.mjs', 'familyMessages.mjs'];

test('the catalog imports no vendor\'s sync module where the bundler can follow it', () => {
  const source = catalog();
  const staticImports = source.match(/^import [^;]+;$/gm) || [];
  VENDOR_MODULES.forEach((name) => {
    assert.ok(!staticImports.some((line) => line.includes(name)), `${name} is not imported at the top`);
    assert.doesNotMatch(source, new RegExp(`import\\(\\s*['"\`][^'"\`]*${name.replace('.', '\\.')}`), `${name} is not in an import() the bundler reads`);
  });
  // The hint is a comment, so it is read from the file as written.
  const written = readFileSync(path.join(repo, 'functions/shared/districtConnectorCatalog.mjs'), 'utf8');
  assert.match(written, /^const loadVendorModule = \(name\) => import\(\/\* @vite-ignore \*\/ VENDOR_MODULES\[name\]\);$/m);
  assert.equal((source.match(/\bimport\(/g) || []).length, 1, 'the one import() is the loader the bundler leaves alone');
});

test('the release planner follows the loader: its paths are one map of literal paths it reads, each a real file', () => {
  const entry = COMPUTED_LOADERS.find((loader) => loader.file === 'functions/shared/districtConnectorCatalog.mjs');
  assert.ok(entry, 'the import graph knows the catalog\'s loader');
  assert.equal(entry.within, 'loadVendorModule');
  assert.equal(entry.map, 'VENDOR_MODULES');
  assert.equal(entry.relativeTo, undefined, 'paths are relative to the catalog');
  const map = catalog().match(/const VENDOR_MODULES = Object\.freeze\(\{([\s\S]*?)\}\);/);
  assert.ok(map, 'VENDOR_MODULES is a frozen object');
  const paths = [...map[1].matchAll(/'(\.\/[^']+)'/g)].map((match) => match[1]);
  assert.deepEqual(paths.map((file) => file.slice(2)).sort(), [...VENDOR_MODULES].sort());
  paths.forEach((file) => assert.ok(existsSync(path.join(repo, 'functions/shared', file)), file));
});

test('in Node, the TEAMS connector\'s load() answers the same modules as before', async () => {
  const loaded = await districtConnectors.get('gradebook', 'frontline-teams').operations.load();
  assert.deepEqual(Object.keys(loaded), ['server', 'engine', 'attendance', 'notices']);
  assert.equal(loaded.server, teamsServer);
  assert.equal(loaded.engine, teamsEngine);
  assert.equal(loaded.attendance, teamsAttendance);
  assert.equal(loaded.notices, teamsNotices);
});

test('in Node, the messaging connector\'s load() answers the family messages module', async () => {
  const loaded = await districtConnectors.get('messaging', 'schoolstatus').operations.load();
  assert.deepEqual(Object.keys(loaded), ['messages']);
  assert.equal(loaded.messages, familyMessages);
});

test('the catalog\'s copies of what a TEAMS profile says equal their definitions in the TEAMS sync', () => {
  assert.equal(profileCopy.TEAMS_GRADEBOOK_ADAPTER, teamsServer.TEAMS_GRADEBOOK_ADAPTER);
  assert.deepEqual(profileCopy.PROVISIONAL_MODE, teamsEngine.PROVISIONAL_MODE);
  assert.ok(Object.isFrozen(profileCopy.PROVISIONAL_MODE));
  const sections = [
    undefined,
    null,
    { adapter: 'frontline-teams', capabilities: { provisional: 'none' } },
    { adapter: 'frontline-teams' },
    { adapter: 'frontline-teams', capabilities: 'yes' },
    { adapter: 'csv-export', capabilities: { header: false } },
    { adapter: 'none' },
  ];
  sections.forEach((section) => assert.deepEqual(profileCopy.districtTeamsCapabilities(section), teamsServer.districtTeamsCapabilities(section), JSON.stringify(section)));
  // Left out, both read the current district's profile.
  assert.deepEqual(profileCopy.districtTeamsCapabilities(), teamsServer.districtTeamsCapabilities());
});
