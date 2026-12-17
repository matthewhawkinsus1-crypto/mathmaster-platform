// A MODELING LAB'S PRIVATE DEFINITION: CREATED ONLY WITH ITS ASSIGNMENT, NEVER
// REWRITTEN BY A BROWSER, NEVER READ BY A STUDENT (decision 74;
// docs/plans/2026-12-13-modeling-lab-evaluation-lost.md).
//
// modelingLabDefinitions/<labId> holds the target a lab is graded against.
// The browser writes one only when it publishes or duplicates an assignment,
// in the same batch as the new assignment (src/app/teacher/
// workspaceAssignmentActions.js, src/platform/labs/privateLabDefinitions.js),
// under a lab id of its own. So:
//   - create: a teacher, the lab named by its own id, for an assignment that
//     does not exist before the commit and does after it (the same batch);
//   - update and delete: nobody's browser (the server's Admin SDK is not bound
//     by these rules);
//   - read: a teacher's, as before, since a copy carries the source's
//     definition over; never a student's.
// An assignment records no teacher, so "the teacher of that assignment" is
// any teacher (of the caller's district, with the draft enforced).
//
// Measured in the Firestore emulator by every kind of person, against today's
// firestore.rules and the draft with its district switch off and on.
// Synthetic identities, its own projectIds.
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
  collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, setLogLevel, updateDoc, where, writeBatch,
} from 'firebase/firestore';

import { DISTRICT_A, OUTCOMES, PERSONS, claimsFor } from './helpers/districtIsolationMatrix.mjs';
import { emulatorAddress } from './helpers/districtIsolationRunner.mjs';

const ROOT = new URL('../../', import.meta.url);
const LABS = 'modelingLabDefinitions';
const SIGNED_IN = PERSONS.filter(({ claims }) => claims);
// The district administrator (slice R) is a teacher too, and the lab rule has no administrator's branch: it reads
// and publishes exactly as a teacher does (the test below).
const TEACHERS = ['teacher', 'administrator', 'districtAdministrator', 'rootAdministrator'];
const STORED_LAB = 'lab-1-algebra1-standard-abcd1234';
const STORED_ASSIGNMENT = 'assignment-stored';

const outcomeOf = async (request) => {
  try {
    await request();
    return OUTCOMES.ALLOWED;
  } catch (error) {
    if (error?.code === 'permission-denied') return OUTCOMES.REFUSED;
    throw error;
  }
};

const labRecord = (labId, assignmentId, stamp) => ({
  schemaVersion: 1, labId, assignmentId, title: 'Find the growth constant', labType: 'optimization',
  parameters: [{ id: 'k', min: 0, max: 10, step: 1 }], evaluation: { targetParameters: { k: 5 } }, ...stamp,
});

/** Each way a browser could touch a lab definition: name -> (db, kind, stamp) => request. */
const REQUESTS = {
  'get a stored definition': (db) => () => getDoc(doc(db, `${LABS}/${STORED_LAB}`)),
  // With the draft, a list asks by district, as every role-wide list must (a rule is not a filter).
  'list the definitions': (db, kind, stamp) => () => getDocs(stamp.district ? query(collection(db, LABS), where('district', '==', stamp.district)) : collection(db, LABS)),
  'publish: a new assignment and its lab, one batch': (db, kind, stamp) => () => {
    const batch = writeBatch(db);
    batch.set(doc(db, `assignments/new-${kind}`), { title: 'Lab lesson', schemaVersion: 5, sections: [], ...stamp });
    batch.set(doc(db, `${LABS}/lab-new-${kind}`), labRecord(`lab-new-${kind}`, `new-${kind}`, stamp));
    return batch.commit();
  },
  'a lab alone, for an assignment that already exists': (db, kind, stamp) => () => setDoc(doc(db, `${LABS}/lab-late-${kind}`), labRecord(`lab-late-${kind}`, STORED_ASSIGNMENT, stamp)),
  'a lab alone, for no assignment at all': (db, kind, stamp) => () => setDoc(doc(db, `${LABS}/lab-orphan-${kind}`), labRecord(`lab-orphan-${kind}`, `missing-${kind}`, stamp)),
  'a lab whose id is not its own, with its assignment': (db, kind, stamp) => () => {
    const batch = writeBatch(db);
    batch.set(doc(db, `assignments/new2-${kind}`), { title: 'Lab lesson', schemaVersion: 5, sections: [], ...stamp });
    batch.set(doc(db, `${LABS}/lab-other-${kind}`), labRecord(STORED_LAB, `new2-${kind}`, stamp));
    return batch.commit();
  },
  'rewrite a stored definition\'s target': (db) => () => updateDoc(doc(db, `${LABS}/${STORED_LAB}`), { 'evaluation.targetParameters': { k: 0 } }),
  'overwrite a stored definition whole': (db, kind, stamp) => () => setDoc(doc(db, `${LABS}/${STORED_LAB}`), labRecord(STORED_LAB, STORED_ASSIGNMENT, stamp)),
  'delete a stored definition': (db) => () => deleteDoc(doc(db, `${LABS}/${STORED_LAB}`)),
};

const measure = async ({ projectId, rulesText, enforced }) => {
  const { host, port } = emulatorAddress();
  const env = await initializeTestEnvironment({ projectId, firestore: { rules: rulesText, host, port } });
  const stamp = enforced === undefined ? {} : { district: DISTRICT_A };
  const table = {};
  try {
    for (const [name, request] of Object.entries(REQUESTS)) {
      table[name] = {};
      for (const person of SIGNED_IN) {
        await env.clearFirestore();
        await env.withSecurityRulesDisabled(async (context) => {
          const db = context.firestore();
          await setDoc(doc(db, `assignments/${STORED_ASSIGNMENT}`), { title: 'Stored', schemaVersion: 5, sections: [], ...stamp });
          await setDoc(doc(db, `${LABS}/${STORED_LAB}`), labRecord(STORED_LAB, STORED_ASSIGNMENT, stamp));
          if (enforced !== undefined) await setDoc(doc(db, 'platformFlags/districtTenancy'), { enforced });
        });
        const db = env.authenticatedContext(person.uid, claimsFor(person, DISTRICT_A)).firestore();
        table[name][person.kind] = await outcomeOf(request(db, person.kind, stamp));
      }
    }
  } finally {
    await env.cleanup();
  }
  return table;
};

/** What decision 74 decides: teachers read and publish; nobody else does anything. */
const intended = () => Object.fromEntries(Object.keys(REQUESTS).map((name) => [name, Object.fromEntries(SIGNED_IN.map(({ kind }) => [kind,
  TEACHERS.includes(kind) && ['get a stored definition', 'list the definitions', 'publish: a new assignment and its lab, one batch'].includes(name)
    ? OUTCOMES.ALLOWED : OUTCOMES.REFUSED]))]));

const measured = {};

before(async () => {
  setLogLevel('silent');
  const todaysRules = await readFile(new URL('firestore.rules', ROOT), 'utf8');
  const draftRules = await readFile(new URL('firestore.rules.district-draft', ROOT), 'utf8');
  measured.today = await measure({ projectId: 'mathmaster-lab-definitions-today', rulesText: todaysRules, enforced: undefined });
  measured.draftOff = await measure({ projectId: 'mathmaster-lab-definitions-draft-off', rulesText: draftRules, enforced: false });
  measured.draftOn = await measure({ projectId: 'mathmaster-lab-definitions-draft-on', rulesText: draftRules, enforced: true });
});

test('today: a teacher reads definitions and publishes a lab with its assignment; nothing else, and never a student', () => {
  assert.deepEqual(measured.today, intended());
});

test('the district administrator decides exactly as a teacher does, today and in the draft', () => {
  for (const run of ['today', 'draftOff', 'draftOn']) {
    for (const name of Object.keys(REQUESTS)) assert.equal(measured[run][name].districtAdministrator, measured[run][name].teacher, `${run} ${name}`);
  }
});

test('the draft decides the same, with its district switch off and on', () => {
  assert.deepEqual(measured.draftOff, intended());
  assert.deepEqual(measured.draftOn, intended());
});

test('a student never reads a definition: not one, not the list', () => {
  for (const table of Object.values(measured)) {
    assert.equal(table['get a stored definition'].student, OUTCOMES.REFUSED);
    assert.equal(table['list the definitions'].student, OUTCOMES.REFUSED);
  }
});

test('the isolation tables say the same: no student touches a definition, and no browser updates or deletes one', async () => {
  for (const file of ['districtIsolationMatrix.expected.json', 'districtIsolationMatrix.enforced.expected.json']) {
    const table = JSON.parse(await readFile(new URL(`tests/rules/${file}`, ROOT), 'utf8'));
    const open = [];
    for (const [op, byKind] of Object.entries(table.collections[LABS])) {
      for (const [kind, columns] of Object.entries(byKind)) {
        for (const [column, outcome] of Object.entries(columns)) {
          if (outcome === OUTCOMES.REFUSED) continue;
          if (kind === 'student' || ['update', 'delete', 'create'].includes(op)) open.push(`${file} ${op} ${kind} ${column}: ${outcome}`);
        }
      }
    }
    assert.deepEqual(open, []);
  }
});
