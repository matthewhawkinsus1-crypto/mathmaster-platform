import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  assertFails, initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  deleteDoc, deleteField, doc, getDoc, setDoc, updateDoc,
} from 'firebase/firestore';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';

// A CLASS'S DISTRICT IS WRITTEN BY THE SERVER ONLY, through the real Security
// Rules in the Firestore emulator (`npm run test:rules`).
//
// Release R2 decides a student's district from their class (the lead's ruling
// on audit four's R2 verdict, 2026-12-19), because the roster row's own
// `district` is a field the student's teacher can write
// (districtStampRules.test.mjs, "KNOWN GAP"). That holds only while no
// browser can write a class. Proven here, with the rules' district switch
// absent and on:
// for every browser role, the root administrator and the platform
// administrator included, a class cannot be created, its district cannot be
// set, changed or removed, and it cannot be deleted. The class is stored as
// it was after every attempt.
//
// Synthetic identities only. Own projectIds: node --test runs rules suites in
// parallel against the same emulator.

const TEACHER_A = 'teacher.a@example.test';
const HERE = 'district-here';
const ELSEWHERE = 'district-elsewhere';
const CLASS = { name: 'Algebra 1', period: 'Period 2', teacherOfRecord: TEACHER_A, status: 'active', [DISTRICT_FIELD]: HERE };
const UNSTAMPED = { name: 'Geometry', period: 'Period 3', teacherOfRecord: TEACHER_A, status: 'active' };

/** Every browser identity the rules know, from least to most trusted. */
const ROLES = Object.freeze({
  'signed out': null,
  'signed in, no role': { email: 'someone@example.test' },
  'a student of the class': { role: 'student', studentId: 'STUDENT_A', [DISTRICT_FIELD]: HERE },
  'the class\'s teacher of record': { role: 'teacher', email: TEACHER_A, [DISTRICT_FIELD]: HERE },
  'another teacher': { role: 'teacher', email: 'teacher.b@example.test', [DISTRICT_FIELD]: HERE },
  'a district administrator': { role: 'teacher', email: 'admin.d@example.test', districtAdmin: true, [DISTRICT_FIELD]: HERE },
  'the root administrator': { role: 'teacher', email: 'root@example.test', admin: true, rootAdmin: true, [DISTRICT_FIELD]: HERE },
  'the platform administrator': { email: 'platform@example.test', platformAdmin: true },
});

/** Each way a browser could write a class's district, or the class. */
const WRITES = Object.freeze({
  'create a class carrying a district': (db) => setDoc(doc(db, 'classes/class-new'), { ...UNSTAMPED, [DISTRICT_FIELD]: HERE }),
  'create a class carrying none': (db) => setDoc(doc(db, 'classes/class-new'), UNSTAMPED),
  'change a class\'s district (merge)': (db) => setDoc(doc(db, 'classes/class-a'), { [DISTRICT_FIELD]: ELSEWHERE }, { merge: true }),
  'change a class\'s district (update)': (db) => updateDoc(doc(db, 'classes/class-a'), { [DISTRICT_FIELD]: ELSEWHERE }),
  'remove a class\'s district': (db) => updateDoc(doc(db, 'classes/class-a'), { [DISTRICT_FIELD]: deleteField() }),
  'give an unstamped class a district': (db) => updateDoc(doc(db, 'classes/class-unstamped'), { [DISTRICT_FIELD]: ELSEWHERE }),
  'save a class whole': (db) => setDoc(doc(db, 'classes/class-a'), { ...CLASS, [DISTRICT_FIELD]: ELSEWHERE }),
  'delete a class': (db) => deleteDoc(doc(db, 'classes/class-a')),
});

const RULES = Object.freeze({
  'the district switch absent': { flag: null, project: 'mathmaster-class-district-today' },
  'the district switch on': { flag: { enforced: true, sharedSettingsDistrict: HERE }, project: 'mathmaster-class-district-on' },
});

const envs = {};

before(async () => {
  for (const [name, { flag, project }] of Object.entries(RULES)) {
    // eslint-disable-next-line no-await-in-loop
    envs[name] = await initializeTestEnvironment({
      projectId: project,
      firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8181 },
    });
    // eslint-disable-next-line no-await-in-loop
    if (flag) await envs[name].withSecurityRulesDisabled((context) => setDoc(doc(context.firestore(), 'platformFlags/districtTenancy'), flag));
  }
});

after(async () => { await Promise.all(Object.values(envs).map((env) => env.cleanup())); });

const seedClasses = (env) => env.withSecurityRulesDisabled(async (context) => {
  const db = context.firestore();
  await deleteDoc(doc(db, 'classes/class-new'));
  await setDoc(doc(db, 'classes/class-a'), CLASS);
  await setDoc(doc(db, 'classes/class-unstamped'), UNSTAMPED);
});

const storedClasses = async (env) => {
  let found;
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    const read = async (id) => (await getDoc(doc(db, `classes/${id}`))).data() ?? null;
    found = { 'class-a': await read('class-a'), 'class-unstamped': await read('class-unstamped'), 'class-new': await read('class-new') };
  });
  return found;
};

for (const [rulesName] of Object.entries(RULES)) {
  test(`${rulesName}: no browser role, the root and platform administrators included, can create a class, write its district or delete it`, async () => {
    const env = envs[rulesName];
    let tried = 0;
    for (const [roleName, token] of Object.entries(ROLES)) {
      for (const [writeName, write] of Object.entries(WRITES)) {
        // eslint-disable-next-line no-await-in-loop
        await seedClasses(env);
        const db = token === null ? env.unauthenticatedContext().firestore() : env.authenticatedContext(`uid-${tried}`, token).firestore();
        // eslint-disable-next-line no-await-in-loop
        await assertFails(write(db));
        // eslint-disable-next-line no-await-in-loop
        assert.deepEqual(await storedClasses(env), { 'class-a': CLASS, 'class-unstamped': UNSTAMPED, 'class-new': null }, `${rulesName}, ${roleName}: ${writeName} left the classes as they were`);
        tried += 1;
      }
    }
    assert.equal(tried, Object.keys(ROLES).length * Object.keys(WRITES).length);
  });
}
