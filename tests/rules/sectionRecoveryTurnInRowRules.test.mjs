import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';

import { buildRecoveryTurnInRow } from '../../functions/shared/sectionRecoveryTurnIn.mjs';

// The row that says when to turn a Recovery's saved answers in lives in
// studentResponseCheckpoints, a collection a student writes their own
// checkpoints to. No rule changed for it: the rules that guard a checkpoint
// must already refuse a student every change to this row, for the row as the
// server writes it. (It decides no grade: functions/shared/sectionRecoveryTurnIn.mjs.)
//
// Synthetic identities only. Own projectId: rules suites run in parallel.

const row = buildRecoveryTurnInRow({ studentId: 'S_A', assignmentId: 'a-1', section: 'dol', classId: 'class-a', endsAtMs: Date.now() + 86_400_000, now: Date.now() });
let env;
const student = (id) => env.authenticatedContext(`uid-${id}`, { role: 'student', studentId: id }).firestore();
const refOf = (db) => doc(db, 'studentResponseCheckpoints', row.documentId);

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'mathmaster-recovery-turn-in-row-rules',
    firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8181 },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'grades/S_A'), { classId: 'class-a', status: 'active' });
    await setDoc(doc(context.firestore(), 'grades/S_B'), { classId: 'class-a', status: 'active' });
    await setDoc(refOf(context.firestore()), row);
  });
});
after(async () => { await env?.cleanup(); });

test('the student may read their own row, and no other student may', async () => {
  assert.equal((await assertSucceeds(getDoc(refOf(student('S_A'))))).data().status, 'recovery-open');
  await assertFails(getDoc(refOf(student('S_B'))));
});

test('the student cannot move its time, close it, or turn it into a checkpoint of their own', async () => {
  const ref = refOf(student('S_A'));
  await assertFails(updateDoc(ref, { candidateFinalizeAt: new Date(Date.now() + 9 * 86_400_000) }));
  await assertFails(updateDoc(ref, { status: 'recovery-turned-in' }));
  await assertFails(updateDoc(ref, { status: 'explicitly-submitted', candidateFinalizeAt: null }));
  await assertFails(updateDoc(ref, { status: 'active', serverAcknowledgedAt: serverTimestamp() }));
  await assertFails(setDoc(ref, {
    ...row, status: 'active', schemaVersion: 2, revision: 1, isComplete: true, previousTotalAttempts: 0, serverAcknowledgedAt: serverTimestamp(),
  }));
});
