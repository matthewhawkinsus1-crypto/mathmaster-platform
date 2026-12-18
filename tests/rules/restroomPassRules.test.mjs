import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import {
  assertFails, assertSucceeds, initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { readFile } from 'node:fs/promises';
import {
  collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where,
} from 'firebase/firestore';

// The Restroom Pass (docs/plans/2026-12-16-restroom-pass-district-design.md, section 10), through the real
// Security Rules in the Firestore emulator (`npm run test:rules`):
//   1. a class's pass settings and live line: its current teacher and its own students, one at a time;
//   2. an open pass record: the class's current teacher only; a closed one: nobody in a browser;
//   3. a ticket: only the student it belongs to; with the rules enforcing districts (the district draft), only
//      while signed in to the ticket's own district;
//   4. weekly counts and "no limits apply" marks: the class's current teacher only;
//   5. shares and the hall pass outbox: no browser at all;
//   6. no browser writes any of the eight, and the root administrator reads none of them.
// Synthetic identities only. Own projectId.

const PROJECT = 'mathmaster-restroom-pass-rules';
const ROOT_ADMIN = 'matthew.hawkins@desotoisd.org';
const TEACHER_A = 'rp.teacher.a@example.org';
const TEACHER_B = 'rp.teacher.b@example.org';
const DISTRICT = 'district-a';

let env;
let draft;
const admin = () => env.authenticatedContext('uid-admin', { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN, district: DISTRICT }).firestore();
const teacherA = () => env.authenticatedContext('uid-ta', { role: 'teacher', email: TEACHER_A, district: DISTRICT }).firestore();
const teacherB = () => env.authenticatedContext('uid-tb', { role: 'teacher', email: TEACHER_B, district: DISTRICT }).firestore();
// The class's teacher's own address, signed in to another district or with none (build step 4, the rules tightening).
const teacherAOtherDistrict = () => env.authenticatedContext('uid-ta-od', { role: 'teacher', email: TEACHER_A, district: 'district-b' }).firestore();
const teacherANoDistrict = () => env.authenticatedContext('uid-ta-nd', { role: 'teacher', email: TEACHER_A }).firestore();
const studentA = () => env.authenticatedContext('uid-sa', { role: 'student', studentId: 'RP_STUDENT_A', district: DISTRICT }).firestore();
const studentANoDistrict = () => env.authenticatedContext('uid-sa-nd', { role: 'student', studentId: 'RP_STUDENT_A' }).firestore();
const studentAOtherDistrict = () => env.authenticatedContext('uid-sa-od', { role: 'student', studentId: 'RP_STUDENT_A', district: 'district-b' }).firestore();
const classmate = () => env.authenticatedContext('uid-sa2', { role: 'student', studentId: 'RP_STUDENT_A2', district: DISTRICT }).firestore();
const studentB = () => env.authenticatedContext('uid-sb', { role: 'student', studentId: 'RP_STUDENT_B', district: DISTRICT }).firestore();
const stranger = () => env.unauthenticatedContext().firestore();

const pass = (id, studentId, classId, teacher, open) => ({
  requestId: id, district: DISTRICT, school: 'school-1', classId, studentId, teacherEmail: teacher,
  state: open ? 'out' : 'back', open, kind: 'regular', requestedAt: '2026-12-17T15:00:00.000Z',
});

before(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8181 },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, 'classes/rp-class-a'), { teacherOfRecord: TEACHER_A, status: 'active' });
    await setDoc(doc(db, 'classes/rp-class-b'), { teacherOfRecord: TEACHER_B, status: 'active' });
    await setDoc(doc(db, 'grades/RP_STUDENT_A'), { classId: 'rp-class-a' });
    await setDoc(doc(db, 'grades/RP_STUDENT_A2'), { classId: 'rp-class-a' });
    await setDoc(doc(db, 'grades/RP_STUDENT_B'), { classId: 'rp-class-b' });
    await setDoc(doc(db, 'restroomPassClassPolicies/rp-class-a'), { district: DISTRICT, classId: 'rp-class-a', on: true, perWeek: 3 });
    await setDoc(doc(db, 'restroomPassBoards/rp-class-a'), { district: DISTRICT, classId: 'rp-class-a', outCount: 1, line: ['tok1'] });
    await setDoc(doc(db, 'restroomPassRequests/rpr_open'), pass('rpr_open', 'RP_STUDENT_A', 'rp-class-a', TEACHER_A, true));
    await setDoc(doc(db, 'restroomPassRequests/rpr_closed'), pass('rpr_closed', 'RP_STUDENT_A', 'rp-class-a', TEACHER_A, false));
    await setDoc(doc(db, 'restroomPassRequests/rpr_handed'), pass('rpr_handed', 'RP_STUDENT_A2', 'rp-class-a', 'former.teacher@example.org', true));
    await setDoc(doc(db, 'restroomPassTickets/rpr_open'), { district: DISTRICT, classId: 'rp-class-a', studentId: 'RP_STUDENT_A', state: 'out' });
    await setDoc(doc(db, 'restroomPassStudentStatus/rp-class-a__RP_STUDENT_A'), { district: DISTRICT, classId: 'rp-class-a', studentId: 'RP_STUDENT_A', tier: 'normal', usedThisWeek: 1 });
    await setDoc(doc(db, 'restroomPassMarks/rp-class-a__RP_STUDENT_A'), { district: DISTRICT, classId: 'rp-class-a', studentId: 'RP_STUDENT_A', confirmed: true });
    await setDoc(doc(db, 'restroomPassShares/rp-class-a__admin'), { district: DISTRICT, classId: 'rp-class-a', adminEmail: ROOT_ADMIN });
    await setDoc(doc(db, 'hallPassOutbox/rpr_open'), { district: DISTRICT, version: 1, requestId: 'rpr_open' });
  });
});

after(async () => { await env?.cleanup(); await draft?.cleanup(); });

test('a class\'s pass settings and live line: its teacher and its own students, by id only', async () => {
  for (const path of ['restroomPassClassPolicies/rp-class-a', 'restroomPassBoards/rp-class-a']) {
    await assertSucceeds(getDoc(doc(teacherA(), path)));
    await assertSucceeds(getDoc(doc(studentA(), path)));
    await assertFails(getDoc(doc(teacherB(), path)));
    await assertFails(getDoc(doc(studentB(), path)));
    await assertFails(getDoc(doc(admin(), path)));
    await assertFails(getDoc(doc(stranger(), path)));
  }
  await assertFails(getDocs(collection(teacherA(), 'restroomPassClassPolicies')));
  await assertFails(getDocs(collection(studentA(), 'restroomPassBoards')));
});

test('every pass collection a browser reads compares districts (build step 4): the own-district reader reads; the same identity in another district, or with none, does not', async () => {
  // The class's teacher: its settings, its line, a student's weekly status and mark.
  for (const path of ['restroomPassClassPolicies/rp-class-a', 'restroomPassBoards/rp-class-a', 'restroomPassStudentStatus/rp-class-a__RP_STUDENT_A', 'restroomPassMarks/rp-class-a__RP_STUDENT_A']) {
    await assertSucceeds(getDoc(doc(teacherA(), path)));
    await assertFails(getDoc(doc(teacherAOtherDistrict(), path)), `${path}: the teacher's address in another district`);
    await assertFails(getDoc(doc(teacherANoDistrict(), path)), `${path}: the teacher's address with no district`);
  }
  // The class's student: its settings and its line.
  for (const path of ['restroomPassClassPolicies/rp-class-a', 'restroomPassBoards/rp-class-a']) {
    await assertSucceeds(getDoc(doc(studentA(), path)));
    await assertFails(getDoc(doc(studentAOtherDistrict(), path)), `${path}: the student's id in another district`);
    await assertFails(getDoc(doc(studentANoDistrict(), path)), `${path}: the student's id with no district`);
  }
  // A line not written yet may be asked for (the card follows it from the start), but never without a district.
  const notYet = await assertSucceeds(getDoc(doc(studentB(), 'restroomPassBoards/rp-class-b')));
  assert.equal(notYet.exists(), false);
  const studentBNoDistrict = env.authenticatedContext('uid-sb-nd', { role: 'student', studentId: 'RP_STUDENT_B' }).firestore();
  await assertFails(getDoc(doc(studentBNoDistrict, 'restroomPassBoards/rp-class-b')));
});

test('the open passes of a class (the teacher\'s strip and R-CLOSE, build step 4): only its current teacher, signed in to the class\'s own district', async () => {
  const openOf = (db, district = DISTRICT) => getDocs(query(collection(db, 'restroomPassRequests'), where('classId', '==', 'rp-class-a'), where('open', '==', true), where('district', '==', district)));
  const found = await assertSucceeds(openOf(teacherA()));
  assert.deepEqual(found.docs.map((entry) => entry.id).sort(), ['rpr_handed', 'rpr_open'], 'the class\'s current teacher reads its open passes');
  await assertFails(openOf(teacherB()), '1. a teacher who is not the class\'s current teacher');
  await assertFails(openOf(teacherAOtherDistrict()), '2. the same address signed in to another district, asking this one');
  const ownDistrict = await assertSucceeds(openOf(teacherAOtherDistrict(), 'district-b'));
  assert.equal(ownDistrict.size, 0, '2. ... and asking its own district, it finds nothing');
  await assertFails(openOf(teacherANoDistrict()), '3. a sign-in that carries no district');
  await assertFails(openOf(studentA()), '4. a student');
  await assertFails(openOf(admin()), '5. the root administrator');
  await assertFails(openOf(stranger()), '6. nobody signed in');
  // 7. A query that does not ask the district is refused even for the class's teacher (a rule is not a filter).
  await assertFails(getDocs(query(collection(teacherA(), 'restroomPassRequests'), where('classId', '==', 'rp-class-a'), where('open', '==', true))));
  // One record, by its id: the same.
  await assertSucceeds(getDoc(doc(teacherA(), 'restroomPassRequests/rpr_open')));
  await assertFails(getDoc(doc(teacherAOtherDistrict(), 'restroomPassRequests/rpr_open')));
  await assertFails(getDoc(doc(teacherANoDistrict(), 'restroomPassRequests/rpr_open')));
});

test('a pass record: the class\'s current teacher reads open ones, even one taken under another teacher; nobody reads a closed one', async () => {
  await assertSucceeds(getDoc(doc(teacherA(), 'restroomPassRequests/rpr_open')));
  await assertSucceeds(getDoc(doc(teacherA(), 'restroomPassRequests/rpr_handed')));
  await assertSucceeds(getDocs(query(collection(teacherA(), 'restroomPassRequests'), where('classId', '==', 'rp-class-a'), where('open', '==', true), where('district', '==', DISTRICT))));
  await assertFails(getDoc(doc(teacherA(), 'restroomPassRequests/rpr_closed')));
  await assertFails(getDocs(query(collection(teacherA(), 'restroomPassRequests'), where('classId', '==', 'rp-class-a'))));
  await assertFails(getDoc(doc(teacherB(), 'restroomPassRequests/rpr_open')));
  await assertFails(getDoc(doc(studentA(), 'restroomPassRequests/rpr_open')));
  await assertFails(getDoc(doc(admin(), 'restroomPassRequests/rpr_open')));
  await assertFails(getDoc(doc(admin(), 'restroomPassRequests/rpr_closed')));
  await assertFails(getDoc(doc(stranger(), 'restroomPassRequests/rpr_open')));
});

test('a ticket: only its own student, signed in to its own district, even before the rules enforce districts', async () => {
  await assertSucceeds(getDoc(doc(studentA(), 'restroomPassTickets/rpr_open')));
  await assertSucceeds(getDocs(query(collection(studentA(), 'restroomPassTickets'), where('district', '==', DISTRICT), where('studentId', '==', 'RP_STUDENT_A'))));
  // The same typed student id in another district, or a sign-in with no district: refused (design section 10).
  await assertFails(getDoc(doc(studentANoDistrict(), 'restroomPassTickets/rpr_open')));
  await assertFails(getDoc(doc(studentAOtherDistrict(), 'restroomPassTickets/rpr_open')));
  await assertFails(getDocs(query(collection(studentAOtherDistrict(), 'restroomPassTickets'), where('district', '==', DISTRICT), where('studentId', '==', 'RP_STUDENT_A'))));
  await assertFails(getDoc(doc(classmate(), 'restroomPassTickets/rpr_open')));
  await assertFails(getDocs(query(collection(classmate(), 'restroomPassTickets'), where('studentId', '==', 'RP_STUDENT_A'))));
  await assertFails(getDoc(doc(teacherA(), 'restroomPassTickets/rpr_open')));
  await assertFails(getDoc(doc(admin(), 'restroomPassTickets/rpr_open')));
  await assertFails(getDoc(doc(stranger(), 'restroomPassTickets/rpr_open')));
});

test('weekly counts and "no limits apply" marks: the class\'s current teacher only', async () => {
  for (const path of ['restroomPassStudentStatus/rp-class-a__RP_STUDENT_A', 'restroomPassMarks/rp-class-a__RP_STUDENT_A']) {
    await assertSucceeds(getDoc(doc(teacherA(), path)));
    await assertFails(getDoc(doc(teacherB(), path)));
    await assertFails(getDoc(doc(studentA(), path)));
    await assertFails(getDoc(doc(classmate(), path)));
    await assertFails(getDoc(doc(admin(), path)));
    await assertFails(getDoc(doc(stranger(), path)));
  }
  // The teacher's strip lists one class's marks (build step 4): the class's current teacher only, in its district.
  const marksOf = (db, district = DISTRICT) => getDocs(query(collection(db, 'restroomPassMarks'), where('classId', '==', 'rp-class-a'), where('district', '==', district)));
  await assertSucceeds(marksOf(teacherA()));
  for (const db of [teacherB(), studentA(), classmate(), admin(), stranger(), teacherAOtherDistrict(), teacherANoDistrict()]) await assertFails(marksOf(db));
  assert.equal((await assertSucceeds(marksOf(teacherAOtherDistrict(), 'district-b'))).size, 0, 'asking its own district, it finds nothing');
});

test('shares and the hall pass outbox: no browser reads them', async () => {
  for (const path of ['restroomPassShares/rp-class-a__admin', 'hallPassOutbox/rpr_open']) {
    for (const who of [admin, teacherA, studentA, stranger]) await assertFails(getDoc(doc(who(), path)));
  }
  await assertFails(getDocs(collection(admin(), 'restroomPassShares')));
  await assertFails(getDocs(collection(admin(), 'hallPassOutbox')));
});

test('no browser writes any of the eight, not even the root administrator', async () => {
  const targets = [
    ['restroomPassClassPolicies', 'rp-class-a'], ['restroomPassBoards', 'rp-class-a'],
    ['restroomPassRequests', 'rpr_open'], ['restroomPassTickets', 'rpr_open'],
    ['restroomPassStudentStatus', 'rp-class-a__RP_STUDENT_A'], ['restroomPassMarks', 'rp-class-a__RP_STUDENT_A'],
    ['restroomPassShares', 'rp-class-a__admin'], ['hallPassOutbox', 'rpr_open'],
  ];
  for (const [name, id] of targets) {
    for (const who of [admin, teacherA, studentA]) {
      await assertFails(setDoc(doc(who(), `${name}/new_${id}`), { district: DISTRICT, classId: 'rp-class-a', studentId: 'RP_STUDENT_A', open: true }));
      await assertFails(updateDoc(doc(who(), `${name}/${id}`), { open: false }));
      await assertFails(deleteDoc(doc(who(), `${name}/${id}`)));
    }
  }
});

// THE DISTRICT DRAFT (firestore.rules.district-draft), with the rules' district flag on: every one of the eight
// keeps its own rule and adds its district. The full isolation tables are tests/rules/districtIsolationMatrix*.
test('with the rules enforcing districts: a ticket, the line and the open passes only in their own district', async () => {
  draft = await initializeTestEnvironment({
    projectId: `${PROJECT}-draft`,
    firestore: { rules: await readFile(new URL('../../firestore.rules.district-draft', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8181 },
  });
  await draft.clearFirestore();
  await draft.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, 'platformFlags/districtTenancy'), { enforced: true });
    await setDoc(doc(db, 'classes/rp-class-a'), { teacherOfRecord: TEACHER_A, status: 'active', district: DISTRICT });
    await setDoc(doc(db, 'grades/RP_STUDENT_A'), { classId: 'rp-class-a', district: DISTRICT });
    await setDoc(doc(db, 'restroomPassBoards/rp-class-a'), { district: DISTRICT, classId: 'rp-class-a', outCount: 0, waiting: [] });
    await setDoc(doc(db, 'restroomPassRequests/rpr_open'), pass('rpr_open', 'RP_STUDENT_A', 'rp-class-a', TEACHER_A, true));
    await setDoc(doc(db, 'restroomPassTickets/rpr_open'), { district: DISTRICT, classId: 'rp-class-a', studentId: 'RP_STUDENT_A', status: 'out' });
  });
  const as = (uid, token) => draft.authenticatedContext(uid, token).firestore();
  const own = { role: 'student', studentId: 'RP_STUDENT_A' };
  const ticketsOf = (db) => getDocs(query(collection(db, 'restroomPassTickets'), where('studentId', '==', 'RP_STUDENT_A'), where('district', '==', DISTRICT)));
  await assertSucceeds(getDoc(doc(as('uid-sa', { ...own, district: DISTRICT }), 'restroomPassTickets/rpr_open')));
  await assertSucceeds(ticketsOf(as('uid-sa', { ...own, district: DISTRICT })));
  await assertFails(getDoc(doc(as('uid-sa-od', { ...own, district: 'district-b' }), 'restroomPassTickets/rpr_open')));
  await assertFails(ticketsOf(as('uid-sa-od', { ...own, district: 'district-b' })));
  await assertFails(getDoc(doc(as('uid-sa-nd', own), 'restroomPassTickets/rpr_open')));
  const teacherIn = (district) => as(`uid-ta-${district}`, { role: 'teacher', email: TEACHER_A, district });
  await assertSucceeds(getDoc(doc(teacherIn(DISTRICT), 'restroomPassRequests/rpr_open')));
  await assertFails(getDoc(doc(teacherIn('district-b'), 'restroomPassRequests/rpr_open')));
  await assertSucceeds(getDoc(doc(as('uid-sa', { ...own, district: DISTRICT }), 'restroomPassBoards/rp-class-a')));
  await assertFails(getDoc(doc(as('uid-sa-od', { ...own, district: 'district-b' }), 'restroomPassBoards/rp-class-a')));
});
