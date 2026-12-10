// NO COLLECTION ESCAPES THE DISTRICT ISOLATION MATRIX (no emulator).
//
// The matrix (tests/rules/districtIsolationMatrix.test.mjs, run by
// `npm run test:rules`) is the proof that the rules keep districts apart:
// for every collection, every kind of person of district B tries every
// operation on a district A record. It is only a proof for the collections it
// has. This test fails, without the emulator, the day the tenancy inventory or
// firestore.rules gains a collection path that the matrix's checked-in table
// (tests/rules/districtIsolationMatrix.expected.json) does not hold, either as
// measured cases or under NOT YET SEEDED with a reason, and the day a path's
// seed would prove nothing (a "generic" record on a path whose rules grant
// something). The checks are run on made-up inputs too, to show each one can
// fail.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { TENANCY_COLLECTIONS } from './tenancy/tenancyInventory.mjs';
import {
  OPERATIONS, OUTCOMES, PERSON_KINDS, buildIsolationMatrix, columnsFor, parseTable, rulesPathGrants, tableDifferences,
} from '../rules/helpers/districtIsolationMatrix.mjs';
import { ISOLATION_SEEDS, WORLD, generic, notSeeded, record } from '../rules/helpers/districtIsolationSeeds.mjs';

const RULES_TEXT = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');
const TABLE = parseTable(readFileSync(new URL('../rules/districtIsolationMatrix.expected.json', import.meta.url), 'utf8'));

/** Every collection path the matrix must hold: the inventory's and the rules'. */
const requiredPaths = (collections, rulesText) => [...new Set([...Object.keys(collections), ...rulesPathGrants(rulesText).keys()])].sort();

/** Sentences for each way a table falls short of the paths it must hold. */
const tableGaps = (table, paths) => {
  const gaps = [];
  const held = new Set([...Object.keys(table.collections), ...Object.keys(table.notYetSeeded ?? {})]);
  paths.filter((path) => !held.has(path)).forEach((path) => {
    gaps.push(`${path} is in the tenancy inventory or firestore.rules but not in the isolation matrix's table: give it a seed (tests/rules/helpers/districtIsolationSeeds.mjs) and regenerate the table (scripts/generate-district-isolation-matrix.mjs --write, in the emulator)`);
  });
  [...held].filter((path) => !paths.includes(path)).forEach((path) => gaps.push(`${path} is in the isolation matrix's table but no longer in the inventory or the rules: regenerate the table`));
  Object.keys(table.collections).filter((path) => Object.hasOwn(table.notYetSeeded ?? {}, path)).forEach((path) => gaps.push(`${path} is both measured and NOT YET SEEDED`));
  Object.entries(table.notYetSeeded ?? {}).filter(([, why]) => !String(why ?? '').trim()).forEach(([path]) => gaps.push(`${path} is NOT YET SEEDED with no reason`));
  for (const [path, ops] of Object.entries(table.collections)) {
    for (const op of OPERATIONS) {
      for (const kind of PERSON_KINDS) {
        for (const district of columnsFor(kind)) {
          const cell = ops?.[op]?.[kind]?.[district];
          const known = [OUTCOMES.ALLOWED, OUTCOMES.REFUSED, ...(op === 'list' ? [OUTCOMES.ALLOWED_WITHOUT_THE_RECORD] : [])];
          if (!known.includes(cell)) gaps.push(`${path} ${op} ${kind} ${district} has no outcome in the table`);
        }
      }
    }
  }
  return gaps;
};

const RULES = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function teacher() { return request.auth.token.get('role', '') == 'teacher' && request.resource.data.get('x', {}) == {}; }
    match /library/{id} { allow read: if teacher(); allow write: if false; }
    match /ledger/{id} { allow read, write: if false; }
    match /grades/{studentId} {
      allow read: if false;
      match /notes/{noteId} { allow read: if request.auth != null; }
    }
    match /vault/{id}/{document=**} { allow read, write: if false; }
    match /{document=**} { allow read, write: if false; }
  }
}`;
const tiny = { library: 'district', ledger: 'district', grades: 'district', 'grades/notes': 'district', vault: 'district' };
const tinySeeds = {
  library: record({ data: () => ({ teacherEmail: 'teacher.a@example.test' }) }),
  ledger: generic('server only'),
  grades: generic('server only'),
  'grades/notes': record({ data: () => ({ studentId: 'S_A' }) }),
  vault: generic('server only'),
};
const tinyWorld = () => [];

test('the rules reader finds every collection path and which ones grant something', () => {
  const grants = rulesPathGrants(RULES);
  assert.deepEqual([...grants.keys()].sort(), ['grades', 'grades/notes', 'ledger', 'library', 'vault']);
  assert.deepEqual([...grants].filter(([, { grants: open }]) => open).map(([path]) => path).sort(), ['grades/notes', 'library']);
  // On the real rules: the server-only blocks grant nothing, and the closing catch-all is no collection.
  const real = rulesPathGrants(RULES_TEXT);
  assert.equal(real.get('teamsSyncLedger')?.grants, false);
  assert.equal(real.get('assignments')?.grants, true);
  assert.equal(real.get('grades/scratchpads')?.grants, true);
  assert.equal(real.get('liveChallengePrivate')?.grants, false);
  assert.ok(![...real.keys()].some((path) => path === '' || path.includes('{')));
});

test('a new collection with no seed, a seed for a vanished one, and a generic seed on a granting path are each reported', () => {
  assert.deepEqual(buildIsolationMatrix({ collections: tiny, rulesText: RULES, seeds: tinySeeds, world: tinyWorld }).problems, []);
  const unseeded = buildIsolationMatrix({ collections: { ...tiny, ledger2: 'district' }, rulesText: RULES, seeds: tinySeeds, world: tinyWorld });
  assert.match(unseeded.problems.join('\n'), /ledger2 has no entry in the isolation seeds/);
  const fromRules = buildIsolationMatrix({ collections: tiny, rulesText: RULES.replace('match /ledger/', 'match /ledgerNew/{x} { allow read: if false; }\n    match /ledger/'), seeds: tinySeeds, world: tinyWorld });
  assert.match(fromRules.problems.join('\n'), /firestore.rules has a match for ledgerNew/);
  assert.match(fromRules.problems.join('\n'), /ledgerNew has no entry/);
  const stale = buildIsolationMatrix({ collections: tiny, rulesText: RULES, seeds: { ...tinySeeds, gone: generic('server only') }, world: tinyWorld });
  assert.match(stale.problems.join('\n'), /the isolation seeds list gone/);
  const hollow = buildIsolationMatrix({ collections: tiny, rulesText: RULES, seeds: { ...tinySeeds, library: generic('server only') }, world: tinyWorld });
  assert.match(hollow.problems.join('\n'), /library: firestore.rules grants something on it/);
  const waiting = buildIsolationMatrix({ collections: tiny, rulesText: RULES, seeds: { ...tinySeeds, ledger: notSeeded('no valid record yet') }, world: tinyWorld });
  assert.deepEqual(waiting.notSeeded, [{ path: 'ledger', why: 'no valid record yet' }]);
  assert.deepEqual(waiting.problems, []);
});

test('the real matrix builds for every path of the inventory and the rules, with no problem', () => {
  const matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText: RULES_TEXT, seeds: ISOLATION_SEEDS, world: WORLD });
  assert.deepEqual(matrix.problems, []);
  const paths = requiredPaths(TENANCY_COLLECTIONS, RULES_TEXT);
  assert.ok(paths.length > 150, 'the inventory and the rules were read');
  assert.deepEqual([...matrix.collections.map(({ path }) => path), ...matrix.notSeeded.map(({ path }) => path)].sort(), paths);
});

test('a district\'s top-level records are seeded with district A\'s stamp; subcollections, settings, the platform\'s and a district\'s own record are not', () => {
  const matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText: RULES_TEXT, seeds: ISOLATION_SEEDS, world: WORLD });
  const byPath = Object.fromEntries(matrix.collections.map((entry) => [entry.path, entry]));
  const ctx = { nowMs: 0, utcDay: 0, seedMinute: 0, minuteNow: () => 0, spotlightExpiresMs: 0, serverTime: 'now', timestamp: (ms) => ms };
  assert.equal(byPath.assignments.seed(ctx).district, 'district-a');
  assert.equal(byPath.teamsSyncLedger.seed(ctx).district, 'district-a');
  assert.equal(byPath.assignments.seed(ctx, { unstamped: true }).district, undefined);
  for (const path of ['grades/scratchpads', 'settings', 'pathQuestionBank', 'platformFlags', 'districts', 'disciplineStatus']) {
    assert.equal(byPath[path].seed(ctx).district, undefined, `${path} is not stamped`);
  }
  assert.equal(byPath['grades/scratchpads'].docPath(ctx), 'grades/S_A/scratchpads/asg-a', 'a subcollection record sits under the seeded parent');
});

test('a student, a teacher and an administrator have a third column, a different person of district B; the root administrator and signed out do not', () => {
  assert.deepEqual(columnsFor('student'), ['districtA', 'districtB', 'districtBOther']);
  assert.deepEqual(columnsFor('administrator'), ['districtA', 'districtB', 'districtBOther']);
  assert.deepEqual(columnsFor('rootAdministrator'), ['districtA', 'districtB']);
  assert.deepEqual(columnsFor('signedOut'), ['districtA', 'districtB']);
  assert.ok(Object.hasOwn(TABLE.collections.grades.get.teacher, 'districtBOther'));
  assert.ok(!Object.hasOwn(TABLE.collections.grades.get.rootAdministrator, 'districtBOther'));
});

test('the checked-in table holds every collection path of the inventory and the rules, every case, and nothing stale', () => {
  assert.deepEqual(tableGaps(TABLE, requiredPaths(TENANCY_COLLECTIONS, RULES_TEXT)), []);
  // ... and the check fails on a table that has fallen behind.
  const behind = structuredClone(TABLE);
  delete behind.collections.assignments;
  delete behind.collections.teamsSyncLedger.update.student.districtB;
  delete behind.collections.grades.get.teacher.districtBOther;
  const gaps = tableGaps(behind, [...requiredPaths(TENANCY_COLLECTIONS, RULES_TEXT), 'aNewCollection']);
  assert.match(gaps.join('\n'), /assignments is in the tenancy inventory or firestore.rules but not in the isolation matrix's table/);
  assert.match(gaps.join('\n'), /aNewCollection is in the tenancy inventory or firestore.rules but not in the isolation matrix's table/);
  assert.match(gaps.join('\n'), /teamsSyncLedger update student districtB has no outcome/);
  assert.match(gaps.join('\n'), /grades get teacher districtBOther has no outcome/);
});

test('a difference between the table and the rules is found in both directions', () => {
  const opened = structuredClone(TABLE);
  opened.collections.teamsSyncLedger.get.teacher.districtB = OUTCOMES.ALLOWED;
  assert.deepEqual(tableDifferences(TABLE, opened), ['teamsSyncLedger get by a teacher (district B, the same sign-in): the table says refused, the rules say allowed']);
  const closed = structuredClone(TABLE);
  closed.collections.assignments.get.student.districtB = OUTCOMES.REFUSED;
  assert.deepEqual(tableDifferences(TABLE, closed), ['assignments get by a student (district B, the same sign-in): the table says allowed, the rules say refused']);
  assert.deepEqual(tableDifferences(TABLE, structuredClone(TABLE)), []);
});
