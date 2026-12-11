import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  assertFails, assertSucceeds, initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';

// THE KNOWN GAP OF districtStampRules.test.mjs, TURNED ROUND, ON THE RULES DRAFT.
//
// Today a teacher's save can change a record's `district` where the rules do
// not list the record's keys; districtStampRules.test.mjs records that gap on
// the real firestore.rules. The rules-enforcement draft closes it: with its
// switch on (platformFlags/districtTenancy.enforced), an update may not change
// a record's district. The draft is its own file, which nothing deploys
// (docs/plans/drafts/firestore.rules.district-draft; firebase.json names
// firestore.rules only). A DRAFT FOR REVIEW (docs/plans/2026-12-10-rules-enforcement-draft.md).
//
// Synthetic identities only. Own projectId: node --test runs rules suites in
// parallel against the same emulator.

const PROJECT = 'mathmaster-district-stamp-rules-draft';
const TEACHER_A = 'teacher.a@example.test';
const HERE = 'district-here';
const ELSEWHERE = 'district-elsewhere';

let env;

const stored = async (path) => {
  let data;
  await env.withSecurityRulesDisabled(async (context) => { data = (await getDoc(doc(context.firestore(), path))).data(); });
  return data;
};
const seed = async (path, data) => env.withSecurityRulesDisabled((context) => setDoc(doc(context.firestore(), path), data));
const membership = { classId: 'class-a', classPeriod: 'Period 1', assignedTeacherEmail: TEACHER_A, status: 'active' };

before(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: { rules: await readFile(new URL('../../docs/plans/drafts/firestore.rules.district-draft', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8181 },
  });
  await env.clearFirestore();
  await seed('classes/class-a', { name: 'Algebra 1', teacherOfRecord: TEACHER_A, status: 'active', [DISTRICT_FIELD]: HERE });
});

after(async () => { await env?.cleanup(); });

test('with the draft\'s district switch off, the gap stays as districtStampRules.test.mjs records it', async () => {
  await seed('grades/STUDENT_GAP_OFF', { ...membership, firstName: 'Gap', lastName: 'Testerling', gradesByAssignment: {}, [DISTRICT_FIELD]: HERE });
  const teacherA = env.authenticatedContext('uid-ta', { role: 'teacher', email: TEACHER_A }).firestore();
  await assertSucceeds(setDoc(doc(teacherA, 'grades/STUDENT_GAP_OFF'), { [DISTRICT_FIELD]: ELSEWHERE }, { merge: true }));
  assert.equal((await stored('grades/STUDENT_GAP_OFF'))[DISTRICT_FIELD], ELSEWHERE);
});

test('the same write with the draft\'s district switch on: refused, the field keeps its district', async () => {
  await seed('grades/STUDENT_GAP_ON', { ...membership, firstName: 'Gap', lastName: 'Testerling', gradesByAssignment: {}, [DISTRICT_FIELD]: HERE });
  await seed('platformFlags/districtTenancy', { enforced: true });
  try {
    const teacherHere = env.authenticatedContext('uid-ta', { role: 'teacher', email: TEACHER_A, [DISTRICT_FIELD]: HERE }).firestore();
    const teacherNoClaim = env.authenticatedContext('uid-ta', { role: 'teacher', email: TEACHER_A }).firestore();
    await assertFails(setDoc(doc(teacherHere, 'grades/STUDENT_GAP_ON'), { [DISTRICT_FIELD]: ELSEWHERE }, { merge: true }));
    await assertFails(setDoc(doc(teacherNoClaim, 'grades/STUDENT_GAP_ON'), { [DISTRICT_FIELD]: ELSEWHERE }, { merge: true }));
    assert.equal((await stored('grades/STUDENT_GAP_ON'))[DISTRICT_FIELD], HERE);
    // The teacher of record's ordinary save of the same record still passes.
    await assertSucceeds(setDoc(doc(teacherHere, 'grades/STUDENT_GAP_ON'), { teacherNoteMarker: 'allowed' }, { merge: true }));
  } finally {
    await env.withSecurityRulesDisabled((context) => deleteDoc(doc(context.firestore(), 'platformFlags/districtTenancy')));
  }
});
