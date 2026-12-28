import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

import { TENANCY_COLLECTIONS } from '../platform/tenancy/tenancyInventory.mjs';
import { ASKERS, OUTCOMES, buildIsolationMatrix, parseTable } from './helpers/districtIsolationMatrix.mjs';
import { runIsolationMatrix } from './helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from './helpers/districtIsolationSeeds.mjs';

// WHAT THE DISTRICT SWITCH DOES TO A RECORD WITH NO DISTRICT LABEL, through the
// real Security Rules in the Firestore emulator.
//
// Every record is labelled before the switch is turned on (the readiness
// lines). This holds what a record missed by the labelling meets, for every
// collection whose records carry the label and whose rules let anybody in:
//
//   - nobody opens it by id, changes it or deletes it: no student, no teacher,
//     no administrator, the root administrator included;
//   - no list that must ask by district returns it;
//   - a list tied to its owner still returns it to its owner, as today, and to
//     nobody else;
//   - a record under an unlabelled roster row is closed with the row;
//   - with the switch absent or off, a record with no label is decided exactly
//     as one with it was in today's table.
//
// Synthetic identities only. Own projectIds: rules suites run in parallel
// against one emulator.

const PROJECT = 'mathmaster-district-unlabelled';
const OWN = ASKERS.filter(({ column }) => column === 'districtA');
let rulesText;
let matrix;
let today;
let on;
let off;

before(async () => {
  rulesText = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  const whole = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
  assert.deepEqual(whole.problems, []);
  // The same records, seeded with no label. What a person creates is left out below.
  matrix = {
    ...whole,
    collections: whole.collections.filter(({ stamped, grants }) => stamped && grants)
      .map((entry) => ({ ...entry, seed: (ctx) => entry.seed(ctx, { unstamped: true }) })),
  };
  today = parseTable(await readFile(new URL('./districtIsolationMatrix.expected.json', import.meta.url), 'utf8'));
  const run = (name, flag) => runIsolationMatrix({ matrix, world: WORLD, rulesText, projectId: `${PROJECT}-${name}`, flag, askers: OWN, stampProbe: false });
  [on, off] = await Promise.all([run('on', true), run('off', false)]);
});

const cells = (table, ops) => Object.entries(table.collections).flatMap(([path, byOp]) => ops.flatMap((op) => Object.entries(byOp[op])
  .map(([kind, { districtA }]) => ({ path, op, kind, outcome: districtA }))));
const line = ({ path, op, kind, outcome }) => `${path} ${op} ${kind}: ${outcome}`;

test('with the switch on, nobody opens, changes or deletes a record with no label', () => {
  assert.ok(matrix.collections.length > 40, `${matrix.collections.length} collections`);
  assert.deepEqual(cells(on, ['get', 'update', 'delete']).filter(({ outcome }) => outcome !== OUTCOMES.REFUSED).map(line), []);
  // The records are reachable ones: with the switch off their own people do reach them.
  assert.ok(cells(off, ['get', 'update', 'delete']).filter(({ outcome }) => outcome === OUTCOMES.ALLOWED).length > 80);
});

test('with the switch on, a list returns one only where the list is tied to its owner, and only to whom it returns it today', () => {
  const listed = cells(on, ['list']).filter(({ outcome }) => outcome === OUTCOMES.ALLOWED);
  assert.ok(listed.length > 20, 'the owner-tied lists were run');
  assert.deepEqual(listed.filter(({ path, kind }) => today.collections[path].list[kind].districtA !== OUTCOMES.ALLOWED).map(line), []);
  // The root administrator's lists are of whole collections, never tied to an owner.
  assert.deepEqual(listed.filter(({ kind }) => kind === 'rootAdministrator').map(line), []);
  // A lesson, a class and an answer key are listed by role: none comes back without its label.
  for (const path of ['assignments', 'classes']) assert.deepEqual(listed.filter((cell) => cell.path === path).map(line), []);
});

test('with the switch off, a record with no label is decided as today, the district administrator\'s own-district cells apart', () => {
  const moved = cells(off, ['get', 'list', 'update', 'delete'])
    .filter(({ path, op, kind, outcome }) => today.collections[path][op][kind].districtA !== outcome);
  // The district administrator is let in by the record's own label, whatever the switch says; a record without one is
  // nobody's district's. A rule that refuses the label only for its key opens without it.
  const stampOnly = new Set(Object.entries(today.refusedOnlyForTheStamp).flatMap(([path, ops]) => Object.entries(ops).flatMap(([op, kinds]) => kinds.map((kind) => `${path} ${op} ${kind}`))));
  assert.deepEqual(moved.filter(({ path, op, kind }) => kind !== 'districtAdministrator' && !stampOnly.has(`${path} ${op} ${kind}`)).map(line), []);
});

test('a record under a roster row with no label is closed with the row once the switch is on, and open to the student\'s own again when it is off', async (t) => {
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
  const env = await initializeTestEnvironment({ projectId: `${PROJECT}-under-a-row`, firestore: { rules: rulesText, host, port: Number(port) } });
  t.after(() => env.cleanup());
  await env.clearFirestore();
  const server = (path, data) => env.withSecurityRulesDisabled((context) => setDoc(doc(context.firestore(), path), data));
  const email = 'teacher.a@example.test';
  await server('grades/S_PLAIN', { classId: 'class-a', assignedTeacherEmail: email, status: 'active' });
  const under = ['scratchpads', 'evidenceEvents', 'heldEvidenceEvents', 'supportEvidence'].map((name) => `grades/S_PLAIN/${name}/one`);
  for (const path of under) await server(path, { studentId: 'S_PLAIN', authorizedTeacherEmails: [email] }); // eslint-disable-line no-await-in-loop
  const teacher = env.authenticatedContext('uid-teacher', { role: 'teacher', email, email_verified: true, district: 'district-a' }).firestore();
  const root = env.authenticatedContext('uid-root', { role: 'teacher', admin: true, rootAdmin: true, email: 'root.admin@example.test', email_verified: true, district: 'district-a' }).firestore();
  await server('platformFlags/districtTenancy', { enforced: true });
  for (const db of [teacher, root]) {
    for (const path of ['grades/S_PLAIN', ...under]) await assertFails(getDoc(doc(db, path))); // eslint-disable-line no-await-in-loop
    // Nor can a browser give it the label: only the server's labelling does.
    await assertFails(updateDoc(doc(db, 'grades/S_PLAIN'), { district: 'district-a' })); // eslint-disable-line no-await-in-loop
  }
  await server('platformFlags/districtTenancy', { enforced: false });
  for (const path of ['grades/S_PLAIN', ...under]) await assertSucceeds(getDoc(doc(teacher, path))); // eslint-disable-line no-await-in-loop
});
