// THE SEVEN ROLE-WIDE LISTS, AS THE BROWSER BUILDS THEM, AGAINST THE ENFORCED DRAFT RULES.
//
// docs/plans/2026-12-13-district-queries-plan.md, decision B. The rules lane's
// tests/rules/districtListQueries.test.mjs holds the rules' side: each query
// shape, refused without `where('district', '==', claim)` and allowed with it.
// This file holds the browser's side: the queries src/ actually builds, with
// QUERIES_ASK_BY_DISTRICT off and on and the helper src/firebase.js wires
// (carryCallerDistrict, reading the signed-in user's own token), are the ones
// those rules accept.
//
//   - off (as shipped): today's queries, refused once the draft is enforced.
//     This is why the switch must be on before enforcement;
//   - on, with district A's claim: allowed, and district A's record is listed;
//   - on, the same person with district B's claim: allowed, and nothing of
//     district A's is listed;
//   - on, with a token that carries no district: today's query, refused. No
//     district is ever guessed.
//
// Rows 7 and 8 run the real builders (teacherClassControlsQuery,
// studentClassAssignmentsQuery). Rows 1-5 are inline in App.jsx and
// useAssignmentListeners.js, built here as they are written there:
// tests/platform/queriesAskByDistrict.test.mjs holds that each site's on branch
// is exactly `query(collection(db, NAME), ...db.callerDistrictWhere())`.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertFails, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { Timestamp, collection, doc, getDocs, query, setDoc, setLogLevel, where } from 'firebase/firestore';

import { carryCallerDistrict } from '../../src/platform/district/browserCarriesDistrict.js';
import { studentClassAssignmentsQuery } from '../../src/platform/assignments/studentAssignmentScope.js';
import { teacherClassControlsQuery } from '../../src/platform/teacher/teacherClassControls.js';
import { DISTRICT_A, DISTRICT_B, PERSONS, claimsFor, stampedWorld } from './helpers/districtIsolationMatrix.mjs';
import { ASSIGNMENT_A, CLASS_A, S_A, T_A, WORLD } from './helpers/districtIsolationSeeds.mjs';

const ROOT = new URL('../../', import.meta.url);
const PROJECT = 'mathmaster-queries-ask-by-district';
const OVERRIDE_A = `studentAssignmentOverrides/${S_A.length}:${S_A}:${ASSIGNMENT_A}`;

const person = (kind) => PERSONS.find((entry) => entry.kind === kind);

/** The seven, as src/ builds them: [row, asker, the query for a db, the district A record it lists]. */
const SEVEN = [
  [1, 'teacher', (db) => query(collection(db, 'assignments'), ...db.callerDistrictWhere()), `assignments/${ASSIGNMENT_A}`],
  [2, 'teacher', (db) => query(collection(db, 'assignments'), ...db.callerDistrictWhere()), `assignments/${ASSIGNMENT_A}`],
  [3, 'teacher', (db) => query(collection(db, 'assignments'), ...db.callerDistrictWhere()), `assignments/${ASSIGNMENT_A}`],
  [4, 'teacher', (db) => query(collection(db, 'classes'), ...db.callerDistrictWhere()), `classes/${CLASS_A}`],
  [5, 'rootAdministrator', (db) => query(collection(db, 'grades'), ...db.callerDistrictWhere()), `grades/${S_A}`],
  [7, 'rootAdministrator', (db) => teacherClassControlsQuery(db, { isRootAdmin: true, classIds: [CLASS_A] }), OVERRIDE_A],
  [8, 'student', (db) => studentClassAssignmentsQuery(db, CLASS_A), `assignments/${ASSIGNMENT_A}`],
];
/** Today's form of a query (the switch off): built while the helper asks no district. */
const today = (db, build) => {
  const asks = db.callerDistrictWhere;
  db.callerDistrictWhere = () => [];
  try { return build(db); } finally { db.callerDistrictWhere = asks; }
};

let env;

before(async () => {
  setLogLevel('error');
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
  const rules = await readFile(new URL('firestore.rules.district-draft', ROOT), 'utf8');
  env = await initializeTestEnvironment({ projectId: PROJECT, firestore: { rules, host, port: Number(port) } });
  await env.clearFirestore();
  const nowMs = Date.now();
  const ctx = { nowMs, now: Timestamp.fromMillis(nowMs), at: (ms) => Timestamp.fromMillis(nowMs + ms), spotlightExpiresMs: nowMs + 240000, timestamp: (ms) => Timestamp.fromMillis(ms) };
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    for (const [path, data] of stampedWorld(WORLD, ctx)) await setDoc(doc(db, path), data);
    await setDoc(doc(db, OVERRIDE_A), {
      district: DISTRICT_A, studentId: S_A, classId: CLASS_A, authorizedTeacherEmails: [T_A], assignmentId: ASSIGNMENT_A, excused: true,
    });
    await setDoc(doc(db, 'platformFlags/districtTenancy'), { enforced: true });
  });
});

after(async () => { delete globalThis.__QUERIES_ASK_BY_DISTRICT__; await env?.cleanup(); });

/** A browser signed in as `kind`, its token carrying `district` (or none), wired as src/firebase.js wires it. */
const browser = async (kind, district) => {
  const who = person(kind);
  const claims = district === null ? { ...who.claims } : claimsFor(who, district);
  const db = env.authenticatedContext(who.uid, claims).firestore();
  const user = { uid: who.uid, getIdTokenResult: async () => ({ claims }) };
  const auth = { currentUser: user };
  carryCallerDistrict(db, auth, (_auth, listener) => listener(user), where);
  await db.callerDistrictReady();
  return db;
};

const listed = async (q) => (await getDocs(q)).docs.map((entry) => entry.ref.path);

for (const [row, kind, build, recordA] of SEVEN) {
  test(`row ${row} (${kind}): off, today's query is refused under enforcement; on, district A's claim lists A's record`, async () => {
    globalThis.__QUERIES_ASK_BY_DISTRICT__ = undefined;
    const dbA = await browser(kind, DISTRICT_A);
    await assertFails(getDocs(today(dbA, build)));
    if (row >= 7) await assertFails(getDocs(build(dbA)), 'the real builder, switch off, asks as today');
    globalThis.__QUERIES_ASK_BY_DISTRICT__ = true;
    assert.ok((await listed(build(dbA))).includes(recordA));
  });

  test(`row ${row} (${kind}): on, the same person with district B's claim lists nothing of A's; with no district, refused`, async () => {
    globalThis.__QUERIES_ASK_BY_DISTRICT__ = true;
    const dbB = await browser(kind, DISTRICT_B);
    assert.ok(!(await listed(build(dbB))).includes(recordA));
    const dbNone = await browser(kind, null);
    assert.deepEqual(dbNone.callerDistrictWhere(), []);
    await assertFails(getDocs(build(dbNone)));
  });
}
