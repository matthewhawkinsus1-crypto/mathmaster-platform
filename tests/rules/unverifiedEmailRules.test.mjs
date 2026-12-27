// An unverified email is nobody's (the lead, 2026-12-13). A sign-in can change
// its address to someone else's without proving it owns it (Auth's
// accounts:update: the new token says email_verified false) and keeps its role
// claim, so a teacher could otherwise be read by every rule that matches a
// record to its teacher by address as the teacher whose address they typed.
// The rules read the address through one helper, verifiedEmail(), that
// refuses one whose email_verified is false, as the server's callerEmail does;
// a token with no flag, or true, is read as before.
//
// Measured with the isolation matrix's records (every collection path, each
// seeded as district A's teacher's, teacher.a@example.test) and its five
// operations, against firestore.rules with its district switch absent and off. Each
// pair below sends the same requests from the same uid; only the token's email
// differs:
//   - an impostor (another uid, A's address, unverified) is decided exactly as
//     a verified teacher with an address of their own sending the same
//     requests: A's address gains it nothing;
//   - A's own account with its address unverified is decided exactly as A's
//     uid with another address: the uid still counts, the address does not;
//   - A with email_verified true is decided exactly as A's token with no flag
//     (the table in districtIsolationMatrix.expected.json, unchanged).
// The emulator only, a made-up project id, synthetic identities.
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { TENANCY_COLLECTIONS } from '../platform/tenancy/tenancyInventory.mjs';
import { DISTRICT_A, OPERATIONS, OUTCOMES, buildIsolationMatrix, whoIs } from './helpers/districtIsolationMatrix.mjs';
import { runIsolationMatrix } from './helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from './helpers/districtIsolationSeeds.mjs';

const A = 'teacher.a@example.test';
const C = 'teacher.c@example.test';
const teacher = (kind, uid, claims) => ({ kind, uid, claims: { role: 'teacher', ...claims } });
const PEOPLE = Object.freeze({
  teacherA: teacher('teacherA', 'uid-teacher', { email: A }),
  teacherAVerified: teacher('teacherAVerified', 'uid-teacher', { email: A, email_verified: true }),
  teacherAUnverified: teacher('teacherAUnverified', 'uid-teacher', { email: A, email_verified: false }),
  teacherAUidOtherAddress: teacher('teacherAUidOtherAddress', 'uid-teacher', { email: C }),
  impostor: teacher('impostor', 'uid-impostor', { email: A, email_verified: false }),
  otherTeacher: teacher('otherTeacher', 'uid-impostor', { email: C }),
});
// What every request carries and every list asks for: A's, for all of them.
const AS_A = whoIs(PEOPLE.teacherA, DISTRICT_A);
const ASKERS = Object.values(PEOPLE).map((person) => ({ column: 'districtA', district: DISTRICT_A, person, asksAs: AS_A }));

// Cells A's address opens today (measured on main's rules, 2026-12-13): the
// premise that the records are A's by address and the comparison means something.
const OPENED_BY_A_ADDRESS = Object.freeze([
  ['grades', 'get'], ['grades', 'update'], ['grades/supportEvidence', 'create'], ['grades/responseDetail', 'get'],
  ['parentContactLogs', 'get'], ['pathHistory', 'update'], ['studentMasteryProfiles', 'get'], ['liveChallengeRooms', 'get'],
]);

// One rules file since the rules promotion; run with the district switch absent (no document) and off.
const RUNS = { 'firestore.rules, switch absent': undefined, 'firestore.rules, switch off': false };
const RULES = {};

before(async () => {
  const rulesText = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  const matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
  assert.deepEqual(matrix.problems, [], 'firestore.rules: the matrix has a gap');
  for (const [run, flag] of Object.entries(RUNS)) {
    const measured = await runIsolationMatrix({
      matrix, world: WORLD, rulesText, projectId: 'demo-unverified-email-rules', askers: ASKERS, stampProbe: false, flag,
    });
    RULES[run] = measured.collections;
  }
});

const cell = (collections, path, op, kind) => collections[path][op][kind].districtA;
const differences = (collections, left, right) => Object.keys(collections).flatMap((path) => OPERATIONS
  .filter((op) => cell(collections, path, op, left) !== cell(collections, path, op, right))
  .map((op) => `${path} ${op}: ${left} ${cell(collections, path, op, left)}, ${right} ${cell(collections, path, op, right)}`));

for (const file of Object.keys(RUNS)) {
  test(`${file}: the premise: A's address opens A's records to A's token, and not to another teacher's`, () => {
    const collections = RULES[file];
    for (const [path, op] of OPENED_BY_A_ADDRESS) {
      assert.equal(cell(collections, path, op, 'teacherA'), OUTCOMES.ALLOWED, `${path} ${op} by A`);
      assert.equal(cell(collections, path, op, 'otherTeacher'), OUTCOMES.REFUSED, `${path} ${op} by another teacher`);
    }
  });

  test(`${file}: an impostor with A's address, unverified, is decided exactly as any other teacher`, () => {
    assert.deepEqual(differences(RULES[file], 'impostor', 'otherTeacher'), []);
  });

  test(`${file}: A's own account with its address unverified keeps only what its uid opens`, () => {
    assert.deepEqual(differences(RULES[file], 'teacherAUnverified', 'teacherAUidOtherAddress'), []);
  });

  test(`${file}: a verified flag is read as today's tokens, which carry none`, () => {
    assert.deepEqual(differences(RULES[file], 'teacherAVerified', 'teacherA'), []);
  });
}

test('every comparison with the caller\'s address goes through verifiedEmail()', async () => {
  for (const file of ['firestore.rules']) {
    const text = await readFile(new URL(`../../${file}`, import.meta.url), 'utf8');
    const helper = text.slice(text.indexOf('function verifiedEmail()'), text.indexOf('function verifiedEmail()') + 400);
    const direct = (text.match(/request\.auth\.token\.email(?![\w])/g) ?? []).length;
    assert.equal(direct, 1, `${file}: the token's email is read only inside verifiedEmail()`);
    assert.match(helper, /request\.auth\.token\.get\('email_verified', true\) != false\s*\?\s*request\.auth\.token\.email\b/, `${file}: the helper`);
    assert.ok((text.match(/verifiedEmail\(\)/g) ?? []).length >= 46, `${file}: every comparison uses it`);
  }
});
