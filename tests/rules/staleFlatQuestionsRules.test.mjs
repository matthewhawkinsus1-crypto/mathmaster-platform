// AN EDIT WRITES BACK A STALE FLAT `questions` COPY WITHOUT ITS LAB ANSWERS.
// A V5 assignment can still keep the flat `questions` of the older assignment
// it was (a V5 save never deletes them), with a lab's answer on them. The
// setup and question editors now write that copy back with only each lab's
// private half taken out (staleFlatQuestionsWithoutPrivateHalves,
// src/platform/labs/privateLabDefinitions.js), in the same update as the rest
// of the edit. This holds, through the real Security Rules in the Firestore
// emulator, that a teacher's update writing `questions` is allowed, by today's
// rules and by the district draft with its switch off, and that the stored
// copy is then exactly the one written: no answer left.
//
// Synthetic identities only. Own projectIds: rules suites run in parallel
// against one emulator. The emulator's address comes from the environment
// `firebase emulators:exec` sets, 8181 when run bare.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, setLogLevel, updateDoc } from 'firebase/firestore';

import { staleFlatQuestionsWithoutPrivateHalves } from '../../src/platform/labs/privateLabDefinitions.js';

const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
const SECRET = 6173;

const lab = { labId: 'stale-lab', title: 'Find k', parameters: [{ id: 'k', min: 0, max: 10 }], evaluation: { targetParameters: { k: SECRET } } };
const STORED = {
  title: 'Growth lab',
  schemaVersion: 5,
  assignedClassIds: ['class-a'],
  sections: [{ role: 'classwork', questions: [{ type: 'numeric', prompt: '1 + 1' }] }],
  questions: [{ type: 'numeric', prompt: '1 + 1', teks: 'A.2A' }, { type: 'modelingLab', prompt: 'Investigate k.', labDefinition: lab }],
};

const RULE_FILES = [
  ['today\'s rules', 'firestore.rules', 'mathmaster-stale-flat-questions-today'],
  ['the district draft, switch off', 'firestore.rules.district-draft', 'mathmaster-stale-flat-questions-draft'],
];

const envs = [];

before(async () => {
  setLogLevel('silent');
  for (const [, file, projectId] of RULE_FILES) {
    // eslint-disable-next-line no-await-in-loop
    const rules = await readFile(new URL(`../../${file}`, import.meta.url), 'utf8');
    // eslint-disable-next-line no-await-in-loop
    const env = await initializeTestEnvironment({ projectId, firestore: { rules, host: HOST, port: Number(PORT) } });
    // eslint-disable-next-line no-await-in-loop
    await env.clearFirestore();
    envs.push(env);
  }
});

after(async () => {
  await Promise.all(envs.map((env) => env.cleanup()));
});

RULE_FILES.forEach(([name], index) => {
  test(`${name}: a teacher's edit that writes the stale flat copy back without its lab answer is allowed, and the stored copy has none`, async () => {
    const env = envs[index];
    await env.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), 'assignments/assignment-stale'), STORED);
    });
    const cleaned = staleFlatQuestionsWithoutPrivateHalves(STORED);
    assert.ok(cleaned, 'the copy carries an answer');
    const teacher = env.authenticatedContext('uid-teacher', { role: 'teacher', email: 'teacher.a@example.test', email_verified: true }).firestore();
    await assertSucceeds(updateDoc(doc(teacher, 'assignments/assignment-stale'), { title: 'Growth lab (edited)', questions: cleaned }));
    // A student may not write it (the rule is a teacher's): the update is a teacher's own.
    const student = env.authenticatedContext('uid-student', { role: 'student', studentId: 'S_A' }).firestore();
    await assertFails(updateDoc(doc(student, 'assignments/assignment-stale'), { questions: cleaned }));
    let stored;
    await env.withSecurityRulesDisabled(async (context) => {
      stored = (await getDoc(doc(context.firestore(), 'assignments/assignment-stale'))).data();
    });
    assert.deepEqual(stored.questions, cleaned);
    assert.doesNotMatch(JSON.stringify(stored), new RegExp(String(SECRET)), 'no answer is left on the stored assignment');
    assert.deepEqual(stored.sections, STORED.sections, 'the sections are untouched');
  });
});
