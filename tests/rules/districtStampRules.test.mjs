import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  assertFails, assertSucceeds, initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc,
} from 'firebase/firestore';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';

// A RECORD THAT CARRIES ITS DISTRICT IS STILL SAVED BY TODAY'S BROWSER, through
// the real Security Rules in the Firestore emulator (`npm run test:rules`).
//
// Stamping (functions/shared/districtTenancy.mjs) and the backfill after it
// add one field, `district`, to records the browser also writes. Four
// collections' rules list exactly the keys a document may have. If a stamped
// document met such a list on a teacher's or a student's next save, that save
// would be refused: a visible break. Proven here, by the database:
//
//   - those four are written whole by the browser (no merge), so the next
//     save passes, and simply does not carry the district (it comes back with
//     the browser carrying its district, priorities item 10);
//   - ordinary saves that change part of a stamped record still pass, and
//     leave the district where it is;
//   - through those four lists no browser can write a district of its own.
//
// And, recorded so it cannot be forgotten: on records whose rules do NOT list
// their keys, a browser can still write the field today. Nothing reads it
// yet. Closing that is the rules-enforcement step (priorities item 12), and
// the last test here fails the day it is closed, to be turned round.
//
// Synthetic identities only. Own projectId: node --test runs rules suites in
// parallel against the same emulator.

const PROJECT = 'mathmaster-district-stamp-rules';
const TEACHER_A = 'teacher.a@example.test';
const HERE = 'district-here';
const ELSEWHERE = 'district-elsewhere';
const ASKED_AT = Date.now();

let env;

const teacherA = () => env.authenticatedContext('uid-ta', { role: 'teacher', email: TEACHER_A }).firestore();
const studentA = () => env.authenticatedContext('uid-sa', { role: 'student', studentId: 'STUDENT_A' }).firestore();
const stored = async (path) => {
  let data;
  await env.withSecurityRulesDisabled(async (context) => { data = (await getDoc(doc(context.firestore(), path))).data(); });
  return data;
};
const seed = async (path, data) => env.withSecurityRulesDisabled((context) => setDoc(doc(context.firestore(), path), data));

const membership = { classId: 'class-a', classPeriod: 'Period 1', assignedTeacherEmail: TEACHER_A, status: 'active' };
const heartbeat = () => ({ studentId: 'STUDENT_A', classId: 'class-a', assignmentId: 'A1', updatedAt: Date.now() });
const acknowledgement = () => ({ studentId: 'STUDENT_A', assignmentId: 'A1', helpRequestedAt: ASKED_AT, status: 'seen', teacherEmail: TEACHER_A, acknowledgedAt: serverTimestamp() });
const preference = () => ({ classroomTopicStyle: 'week', updatedAt: serverTimestamp() });

before(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8181 },
  });
  await env.clearFirestore();
  // Every record as the backfill would leave it: what it held, plus its district.
  await seed('classes/class-a', { name: 'Algebra 1', teacherOfRecord: TEACHER_A, status: 'active', [DISTRICT_FIELD]: HERE });
  await seed('grades/STUDENT_A', { ...membership, firstName: 'Ada', lastName: 'Testerling', gradesByAssignment: {}, [DISTRICT_FIELD]: HERE });
  await seed('presence/STUDENT_A', { ...heartbeat(), [DISTRICT_FIELD]: HERE });
  await seed('helpAcknowledgements/STUDENT_A', { ...acknowledgement(), acknowledgedAt: new Date(), [DISTRICT_FIELD]: HERE });
  await seed('teacherPreferences/uid-ta', { classroomTopicStyle: 'module', updatedAt: new Date(), [DISTRICT_FIELD]: HERE });
});

after(async () => { await env?.cleanup(); });

test('the field under test is the one the server stamps', () => {
  assert.equal(DISTRICT_FIELD, 'district');
});

test('a stamped record whose rules list its keys is still saved: the browser writes it whole', async () => {
  // The student's heartbeat.
  await assertSucceeds(setDoc(doc(studentA(), 'presence/STUDENT_A'), heartbeat()));
  await assertSucceeds(setDoc(doc(studentA(), 'presence/STUDENT_A'), { ...heartbeat(), helpRequestedAt: ASKED_AT, helpQuestionIndex: 2 }));
  // The teacher's "seen" on that request for help.
  await assertSucceeds(setDoc(doc(teacherA(), 'helpAcknowledgements/STUDENT_A'), acknowledgement()));
  // The teacher's own preference.
  await assertSucceeds(setDoc(doc(teacherA(), 'teacherPreferences/uid-ta'), preference()));
  // A whole-document save does not carry the district: these come back when the browser carries its district.
  for (const path of ['presence/STUDENT_A', 'helpAcknowledgements/STUDENT_A', 'teacherPreferences/uid-ta']) {
    assert.equal(DISTRICT_FIELD in await stored(path), false, path);
  }
});

test('through a rule that lists a record\'s keys, no browser can write a district of its own', async () => {
  for (const district of [ELSEWHERE, HERE]) {
    await assertFails(setDoc(doc(studentA(), 'presence/STUDENT_A'), { ...heartbeat(), [DISTRICT_FIELD]: district }));
    await assertFails(setDoc(doc(teacherA(), 'helpAcknowledgements/STUDENT_A'), { ...acknowledgement(), [DISTRICT_FIELD]: district }));
    await assertFails(setDoc(doc(teacherA(), 'teacherPreferences/uid-ta'), { ...preference(), [DISTRICT_FIELD]: district }));
  }
  // Nor by merging it into a stamped one.
  await seed('teacherPreferences/uid-ta', { classroomTopicStyle: 'module', updatedAt: new Date(), [DISTRICT_FIELD]: HERE });
  await assertFails(setDoc(doc(teacherA(), 'teacherPreferences/uid-ta'), { [DISTRICT_FIELD]: ELSEWHERE }, { merge: true }));
  assert.equal((await stored('teacherPreferences/uid-ta'))[DISTRICT_FIELD], HERE);
});

test('ordinary saves that change part of a stamped student record still pass, and leave its district alone', async () => {
  await assertSucceeds(updateDoc(doc(studentA(), 'grades/STUDENT_A'), { 'assignmentActivity.assignment-1': { totalTimeSeconds: 45 } }));
  await assertSucceeds(setDoc(doc(teacherA(), 'grades/STUDENT_A'), { teacherNoteMarker: 'allowed' }, { merge: true }));
  const record = await stored('grades/STUDENT_A');
  assert.equal(record[DISTRICT_FIELD], HERE);
  assert.equal(record.teacherNoteMarker, 'allowed');
  // Reading is unchanged too.
  assert.equal((await assertSucceeds(getDoc(doc(teacherA(), 'grades/STUDENT_A')))).data()[DISTRICT_FIELD], HERE);
  await assertSucceeds(getDoc(doc(studentA(), 'grades/STUDENT_A')));
});

test('KNOWN GAP, to be closed by rules enforcement (priorities item 12): a teacher can still write the field on a record whose rules do not list its keys', async () => {
  await seed('grades/STUDENT_GAP', { ...membership, firstName: 'Gap', lastName: 'Testerling', gradesByAssignment: {}, [DISTRICT_FIELD]: HERE });
  // Nothing reads the field yet, so this harms nothing today. It must be refused before anything trusts it.
  // WHEN THIS FAILS: enforcement has landed. Change it to assertFails and delete "KNOWN GAP" from the name.
  await assertSucceeds(setDoc(doc(teacherA(), 'grades/STUDENT_GAP'), { [DISTRICT_FIELD]: ELSEWHERE }, { merge: true }));
  assert.equal((await stored('grades/STUDENT_GAP'))[DISTRICT_FIELD], ELSEWHERE);
});

// The test above, turned round for the day the rules' district switch is on
// (platformFlags/districtTenancy.enforced; the rules-enforcement design,
// option A). With the switch off, as today, the gap above stays exactly as it
// is recorded; with it on, an update may not change a record's district.
// A DRAFT FOR REVIEW, with the rules it tests (docs/handoffs/lanes/rules-matrix.md).
test('the same write with the rules\' district switch on: refused, the field keeps its district', async () => {
  await seed('grades/STUDENT_GAP_ON', { ...membership, firstName: 'Gap', lastName: 'Testerling', gradesByAssignment: {}, [DISTRICT_FIELD]: HERE });
  await seed('platformFlags/districtTenancy', { enforced: true });
  try {
    const teacherHere = env.authenticatedContext('uid-ta', { role: 'teacher', email: TEACHER_A, [DISTRICT_FIELD]: HERE }).firestore();
    await assertFails(setDoc(doc(teacherHere, 'grades/STUDENT_GAP_ON'), { [DISTRICT_FIELD]: ELSEWHERE }, { merge: true }));
    await assertFails(setDoc(doc(teacherA(), 'grades/STUDENT_GAP_ON'), { [DISTRICT_FIELD]: ELSEWHERE }, { merge: true }));
    assert.equal((await stored('grades/STUDENT_GAP_ON'))[DISTRICT_FIELD], HERE);
    // The teacher of record's ordinary save of the same record still passes.
    await assertSucceeds(setDoc(doc(teacherHere, 'grades/STUDENT_GAP_ON'), { teacherNoteMarker: 'allowed' }, { merge: true }));
  } finally {
    await env.withSecurityRulesDisabled((context) => deleteDoc(doc(context.firestore(), 'platformFlags/districtTenancy')));
  }
});
