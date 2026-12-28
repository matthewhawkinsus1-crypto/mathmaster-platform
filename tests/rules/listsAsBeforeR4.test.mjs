// THE SEVEN LISTS THAT ASK BY DISTRICT, WITH R4 OFF AND ON, OVER EVERY LABEL A RECORD CAN CARRY, under the rules in force
// today, while one district is known (the integrator's measure of 2026-12-27). What R4 hides that was listed before is
// exactly the table helpers/r4Hides.mjs: nothing for a sign-in that carries no district; for one that does, a record
// with no label or an empty one. Synthetic identities only; its own project id.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { Timestamp, collection, doc, getDoc, getDocs, query, setDoc, setLogLevel, where } from 'firebase/firestore';

import { carryCallerDistrict } from '../../src/platform/district/browserCarriesDistrict.js';
import { studentClassAssignmentsQuery } from '../../src/platform/assignments/studentAssignmentScope.js';
import { teacherClassControlsQuery } from '../../src/platform/teacher/teacherClassControls.js';
import { DISTRICT_A, DISTRICT_B, PERSONS, claimsFor, stampedWorld } from './helpers/districtIsolationMatrix.mjs';
import { emulatorAddress } from './helpers/districtIsolationRunner.mjs';
import { ASSIGNMENT_A, CLASS_A, S_A, T_A, WORLD } from './helpers/districtIsolationSeeds.mjs';
import { R4_HIDES } from './helpers/r4Hides.mjs';

const LABELS = Object.freeze({
  'no-label': {}, 'empty-null': { district: null }, 'empty-text': { district: '' }, labelled: { district: DISTRICT_A },
  'another-district': { district: DISTRICT_B }, 'not-text': { district: 42 },
});
// A record with no label or an empty one is the exception the table names; one of another district is meant to go.
const HIDDEN_BY_NAME = ['empty-null', 'empty-text', 'no-label'];
const HIDDEN_AS_MEANT = ['another-district', 'not-text'];

// Rows 1 to 5 are written out in src/ as here (tests/platform/queriesAskByDistrict.test.mjs holds their form).
const whole = (name) => (db) => (globalThis.__QUERIES_ASK_BY_DISTRICT__ ? query(collection(db, name), ...db.callerDistrictWhere()) : collection(db, name));
const BUILT = Object.freeze({
  1: ['teacher', whole('assignments')], 2: ['teacher', whole('assignments')], 3: ['teacher', whole('assignments')], 4: ['teacher', whole('classes')],
  5: ['rootAdministrator', whole('grades')],
  7: ['rootAdministrator', (db) => teacherClassControlsQuery(db, { isRootAdmin: true, classIds: [CLASS_A] })],
  8: ['student', (db) => studentClassAssignmentsQuery(db, CLASS_A)],
});

let env;

before(async () => {
  setLogLevel('error');
  const { host, port } = emulatorAddress();
  const rules = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  env = await initializeTestEnvironment({ projectId: 'mathmaster-lists-as-before-r4', firestore: { rules, host, port } });
  await env.clearFirestore();
  const nowMs = Date.now();
  const ctx = { nowMs, now: Timestamp.fromMillis(nowMs), at: (ms) => Timestamp.fromMillis(nowMs + ms), spotlightExpiresMs: nowMs + 240000, timestamp: (ms) => Timestamp.fromMillis(ms) };
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    for (const [at, data] of stampedWorld(WORLD, ctx)) await setDoc(doc(db, at), data);
    // One more of each, as the world's own is, under each label.
    const like = async (at) => { const { district: _district, ...data } = (await getDoc(doc(db, at))).data(); return data; };
    const [lesson, klass, row] = [await like(`assignments/${ASSIGNMENT_A}`), await like(`classes/${CLASS_A}`), await like(`grades/${S_A}`)];
    const controls = { studentId: S_A, classId: CLASS_A, authorizedTeacherEmails: [T_A], assignmentId: ASSIGNMENT_A, excused: true };
    for (const [label, district] of Object.entries(LABELS)) {
      for (const [name, data] of Object.entries({ assignments: lesson, classes: klass, grades: row, studentAssignmentOverrides: controls })) {
        await setDoc(doc(db, `${name}/shape-${label}`), { ...data, ...district });
      }
    }
  });
});

after(async () => { delete globalThis.__QUERIES_ASK_BY_DISTRICT__; await env?.cleanup(); });

/** A browser signed in as `kind`, wired as src/firebase.js wires it, its token carrying the district or none. */
const browser = async (kind, labelled) => {
  const person = PERSONS.find((entry) => entry.kind === kind);
  const claims = labelled ? claimsFor(person, DISTRICT_A) : { ...person.claims };
  const db = env.authenticatedContext(person.uid, claims).firestore();
  const user = { uid: person.uid, getIdTokenResult: async () => ({ claims }) };
  carryCallerDistrict(db, { currentUser: user }, (_auth, listener) => listener(user), where);
  await db.callerDistrictReady();
  return db;
};
const listed = async (db, build, on) => {
  globalThis.__QUERIES_ASK_BY_DISTRICT__ = on ? true : undefined;
  return (await getDocs(build(db))).docs.map(({ id }) => id).filter((id) => id.startsWith('shape-')).map((id) => id.slice('shape-'.length)).sort();
};

test('the table\'s rows are the ones measured here', () => {
  assert.deepEqual(R4_HIDES.map(({ row }) => String(row)), Object.keys(BUILT));
});

for (const { row, collection: name, who } of R4_HIDES) {
  const [kind, build] = BUILT[row];
  test(`row ${row} (${name}, ${who}): off lists every record; on hides exactly those with no label, an empty one, or another district's; a sign-in with no district loses nothing`, async () => {
    const everyLabel = Object.keys(LABELS).sort();
    const labelled = await browser(kind, true);
    assert.deepEqual(await listed(labelled, build, false), everyLabel, 'off, as today');
    const on = await listed(labelled, build, true);
    assert.deepEqual(everyLabel.filter((label) => !on.includes(label)), [...HIDDEN_BY_NAME, ...HIDDEN_AS_MEANT].sort());
    const before2 = await browser(kind, false);
    assert.deepEqual(await listed(before2, build, false), everyLabel);
    assert.deepEqual(await listed(before2, build, true), everyLabel, 'a session from before R2 asks as today');
  });
}
