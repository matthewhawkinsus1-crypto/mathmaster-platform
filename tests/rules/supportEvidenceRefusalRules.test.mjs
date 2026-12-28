import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, doc, getDocs, setDoc, setLogLevel } from 'firebase/firestore';

import { recordStudentSupportEvidence } from '../../src/platform/supportEvidence/supportEvidenceStore.js';

// The app's own save of a student's support record, through the real Security
// Rules in the Firestore emulator: a record already there and a record the
// rules refuse are told apart (tests/platform/supportEvidenceRefusals.test.mjs
// has every case). Synthetic identities only. Own projectId: rules suites run
// in parallel against one emulator.

const TEACHER = 'teacher.a@example.test';
let env;
before(async () => {
  setLogLevel('silent');
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
  env = await initializeTestEnvironment({ projectId: 'mathmaster-support-evidence-refusals', firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host, port: Number(port) } });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled((context) => setDoc(doc(context.firestore(), 'grades/S_ONE'), {
    classId: 'class-a', assignedTeacherEmail: TEACHER, status: 'active', profile: { accommodations: ['text-to-speech'], modifications: [], inclusionStatus: false },
  }));
});
after(async () => { await env?.cleanup(); });

test('through the real rules: saved, already recorded, refused, and saved once the rules accept it', async () => {
  const db = env.authenticatedContext('uid-s-one', { role: 'student', studentId: 'S_ONE' }).firestore();
  const said = [];
  const save = (supportId, wait = async () => {}) => recordStudentSupportEvidence({
    db, deterministic: true, wait, log: { warn: (line) => said.push(line) },
    event: { studentId: 'S_ONE', classId: 'class-a', assignmentId: 'A1', supportId, eventType: 'available', profileRevisionId: 'r1', assignedTeacherEmail: TEACHER },
  });
  assert.equal((await save('text-to-speech')).recorded, true);
  assert.equal((await save('text-to-speech')).alreadyRecorded, true);
  assert.deepEqual(said, []);
  // Not on this student's plan: refused, twice.
  assert.equal((await save('calculator')).refused, true);
  assert.equal(said.length, 2);
  // The plan changes during the wait: the same record is saved on the second try.
  const planChanges = () => env.withSecurityRulesDisabled((context) => setDoc(doc(context.firestore(), 'grades/S_ONE'), { profile: { accommodations: ['text-to-speech', 'calculator'] } }, { merge: true }));
  assert.equal((await save('calculator', planChanges)).recorded, true);
  await env.withSecurityRulesDisabled(async (context) => assert.equal((await getDocs(collection(context.firestore(), 'grades/S_ONE/supportEvidence'))).size, 2));
});
