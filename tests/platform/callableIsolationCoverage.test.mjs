// NO CALLABLE ESCAPES THE CALLABLE ISOLATION BASELINE (no emulator).
//
// tests/integration/callableIsolation/ measures what a district B person can
// do today to district A's records through each callable (the server's side
// of keeping districts apart; docs/plans/2026-12-10-callable-isolation-today.md).
// It is only a measurement of the callables it lists. This fails the day a
// callable is deployed that no list holds (driven, takes no record id, NOT
// YET DRIVEN with why, or a module not reached yet), when one is listed
// twice or under the wrong module, and when the checked-in table no longer
// matches the list. Each check is also run on made-up input, to show it fails.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

import { listDeployableFunctions } from '../../scripts/lib/functionsInventory.mjs';
import { CALLABLES, PENDING_MODULES } from '../integration/callableIsolation/callableIsolationCases.mjs';
import { coverageGaps } from '../integration/callableIsolation/callableIsolationTable.mjs';

const TABLE = JSON.parse(readFileSync(new URL('../integration/callableIsolation/callableIsolation.expected.json', import.meta.url), 'utf8'));
const DEPLOYED = listDeployableFunctions().functions.filter(({ trigger }) => trigger === 'callable').map(({ name }) => name);

// Where each callable is defined: `exports.NAME =` in a domain module, or a
// `NAME = onCall(` the section entry gathers. The first module in this order
// that defines it (platformEntry.js re-exports two of classroomFunctions.js).
const ORDER = ['accountsFunctions.js', 'authoringFunctions.js', 'classroomFunctions.js', 'disciplineFunctions.js', 'gradingFunctions.js',
  'lessonImportFunctions.js', 'liveChallengeFunctions.js', 'mathPathFunctions.js', 'parentNoticeFunctions.js', 'platformFunctions.js', 'rewardsFunctions.js',
  'teachingSettingsFunctions.js', 'testCycleFunctions.js', 'entry.js', 'classroomSectionEntry.js'];
const SOURCES = Object.fromEntries(readdirSync(new URL('../../functions/', import.meta.url)).filter((file) => ORDER.includes(file))
  .map((file) => [file, readFileSync(new URL(`../../functions/${file}`, import.meta.url), 'utf8')]));
const moduleOf = (name) => ORDER.find((file) => new RegExp(`^(?:exports\\.${name}\\s*=|const ${name}\\s*=\\s*onCall\\()`, 'm').test(SOURCES[file] ?? '')) ?? null;

test('every deployed callable is in exactly one list of the baseline, under its own module, and the table matches the list', () => {
  assert.ok(DEPLOYED.length > 200, 'the inventory was read');
  assert.deepEqual(coverageGaps({ deployed: DEPLOYED, cases: CALLABLES, pending: PENDING_MODULES, table: TABLE, moduleOf }), []);
});

test('a new callable, one listed twice or under the wrong module, and a stale table are each reported', () => {
  const base = { cases: CALLABLES, pending: PENDING_MODULES, table: TABLE, moduleOf };
  assert.match(coverageGaps({ ...base, deployed: [...DEPLOYED, 'aBrandNewCallable'] }).join('\n'), /the callable aBrandNewCallable is in no list/);
  const twice = { ...PENDING_MODULES, 'entry.js': ['getLiveChallengeExperience'] };
  assert.match(coverageGaps({ ...base, deployed: DEPLOYED, pending: twice }).join('\n'), /getLiveChallengeExperience is listed twice/);
  const wrong = { ...CALLABLES, getLiveChallengeExperience: { ...CALLABLES.getLiveChallengeExperience, module: 'gradingFunctions.js' } };
  assert.match(coverageGaps({ ...base, deployed: DEPLOYED, cases: wrong }).join('\n'), /getLiveChallengeExperience is listed under gradingFunctions\.js, but it is defined in entry\.js/);
  const stale = { ...TABLE, callables: {} };
  assert.match(coverageGaps({ ...base, deployed: DEPLOYED, table: stale }).join('\n'), /the table's rows \(0\) are not the driven callables/);
});
