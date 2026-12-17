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
  'liveChallengeFunctions.js', 'mathPathFunctions.js', 'parentNoticeFunctions.js', 'pilotReportFunctions.js', 'platformFunctions.js', 'rewardsFunctions.js',
  'testCycleFunctions.js', 'entry.js', 'classroomSectionEntry.js'];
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

// DISTRICT ADMINISTRATORS' PRECONDITION (the audit, row aef00da43). ROLE_SWITCHES.districtAdminGates lets a district
// administrator use the eleven callables of DISTRICT_ADMIN_OPERATIONS. None of them confines itself to the request's
// district today: listAdminAuditLog reads the whole log, setStudentAccountStatus takes any student id. So the switch
// may be on only once this table holds, for each of the eleven, a district B district administrator's row that is
// refused, or accepted without reading, depending on or writing district A's records. Today the table has no such
// person, so each of the eleven is reported, and the switch must stay off.
const DISTRICT_ADMIN_PERSON = 'districtAdministrator';
const districtAdminGaps = (table, names) => names.flatMap((name) => {
  const row = table.callables?.[name]?.[DISTRICT_ADMIN_PERSON];
  if (!row) return [`${name}: no district administrator's row in the callable isolation table`];
  const confined = /^refused/.test(row.outcome) || !(row.readA || row.dependsOnA || row.wroteA || row.namedA);
  return confined ? [] : [`${name}: a district B district administrator reached district A's records (${row.outcome})`];
});

test('the district administrators\' gates stay off while any of their eleven callables lacks its refusal in the table', async () => {
  const { ROLE_SWITCHES, DISTRICT_ADMIN_OPERATIONS } = await import('../../functions/shared/platformRoles.mjs');
  assert.equal(DISTRICT_ADMIN_OPERATIONS.length, 11);
  const gaps = districtAdminGaps(TABLE, DISTRICT_ADMIN_OPERATIONS);
  if (ROLE_SWITCHES.districtAdminGates) assert.deepEqual(gaps, [], 'districtAdminGates is on, but these district callables do not refuse another district');
  // Today: all eleven are reported (so turning the switch on fails the line above).
  assert.equal(gaps.length, 11, gaps.join('\n'));
});

test('the precondition check reports a reaching row and passes a refusing one (made-up input)', () => {
  const refused = { outcome: 'refused: permission-denied', readA: false, dependsOnA: false, wroteA: false, namedA: false };
  const reached = { outcome: 'accepted', readA: true, dependsOnA: true, wroteA: false, namedA: false };
  const table = { callables: { a: { [DISTRICT_ADMIN_PERSON]: refused }, b: { [DISTRICT_ADMIN_PERSON]: reached }, c: { administrator: refused } } };
  assert.deepEqual(districtAdminGaps(table, ['a', 'b', 'c', 'd']), [
    'b: a district B district administrator reached district A\'s records (accepted)',
    'c: no district administrator\'s row in the callable isolation table',
    'd: no district administrator\'s row in the callable isolation table',
  ]);
});
