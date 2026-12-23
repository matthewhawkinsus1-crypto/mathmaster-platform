import test, { after, before, beforeEach } from 'node:test';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteField, doc, getDoc, setDoc, updateDoc, writeBatch } from 'firebase/firestore';

// Who may change an assignment from a browser: a teacher of one of its classes
// (docs/handoffs/lanes/review-teacher-boundaries.md, finding 1, and
// review-teacher-first-hour.md, finding 1). Teachers A and B are of one
// school; `shared` is assigned to a class of each, A's first.
//
// The test named KNOWN GAP pins a fault of the ROSTER rules, not a decision.
//
// Synthetic identities only. Own projectId: suites share one emulator.

const A = 'teacher.a@example.test';
const B = 'teacher.b@example.test';
const C = 'teacher.c@example.test';
const LESSON = 'assignments/lesson-a';
const SHARED = 'assignments/shared';
const LIBRARY = 'assignments/library';
const MANY = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9'];
let env;
const signedIn = (claims) => env.authenticatedContext(`uid-${claims.email}`, { email_verified: true, ...claims }).firestore();
const teacher = (email, claims = {}) => signedIn({ role: 'teacher', email, ...claims });
const inDistrict = (email) => teacher(email, { district: 'district-a' });
// The switches whose documents an assignment's rule reads: each read counts towards the ten.
const switchesOn = () => env.withSecurityRulesDisabled(async (context) => {
  await setDoc(doc(context.firestore(), 'platformFlags/assignmentOverrideStorage'), { sharedRetired: true });
  await setDoc(doc(context.firestore(), 'platformFlags/districtTenancy'), { enforced: true });
});
const root = () => teacher('root@example.test', { admin: true, rootAdmin: true });

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'mathmaster-assignment-class-boundary',
    firestore: {
      rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'),
      host: '127.0.0.1',
      port: 8181,
    },
  });
});
after(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    const put = (path, data) => setDoc(doc(db, path), data);
    await put('classes/class-a', { teacherOfRecord: A, status: 'active' });
    await put('classes/class-a2', { teacherOfRecord: A, status: 'active' });
    await put('classes/class-b', { teacherOfRecord: B, status: 'active' });
    await put('classes/class-b2', { teacherOfRecord: B, status: 'active' });
    for (const id of MANY) await put(`classes/${id}`, { teacherOfRecord: `${id}@example.test`, status: 'active' });
    await put('grades/S_A', { classId: 'class-a', assignedTeacherEmail: A, status: 'active' });
    await put(LESSON, { title: 'Lesson', folder: 'Unit 1', assignedClassIds: ['class-a'], assessmentPolicy: { mode: 'testCycle' } });
    await put(SHARED, { title: 'Shared', folder: 'Unit 1', assignedClassIds: ['class-a', 'class-b'] });
    await put(LIBRARY, { title: 'Library copy', assignedClassIds: [] });
    await put('assignments/no-field', { title: 'From before class records', assignedClassPeriods: ['Period 1'] });
    await put('assignments/class-gone', { title: 'First class deleted', assignedClassIds: ['class-gone', 'class-b'] });
    await put('assignments/many', { title: 'Nine classes', assignedClassIds: MANY, district: 'district-a' });
    await put('assignments/six', { title: 'Six classes', assignedClassIds: MANY.slice(0, 6), district: 'district-a' });
  });
});

const edits = {
  dates: { dueAt: '2027-01-05T05:59:59.999Z', lateDueAt: null },
  'the Warm-Up, closed for a class': { 'warmup.closedByClassId.class-a': true },
  'a section, opened': { sectionAccess: { practice: { 'class-a': true } } },
  questions: { sections: [{ id: 'cw', questions: [] }] },
  'the marking period': { gradingPeriod: { id: 'mp2', label: 'Second', order: 2 } },
};

for (const [what, patch] of Object.entries(edits)) {
  test(`${what}: a teacher of the class may, another teacher of the school may not`, async () => {
    // The refused one first: a write that changes nothing is allowed to anyone.
    await assertFails(updateDoc(doc(teacher(B), LESSON), patch));
    await assertSucceeds(updateDoc(doc(teacher(A), LESSON), patch));
  });
  test(`${what}: both teachers of a shared lesson may, a third may not`, async () => {
    await assertFails(updateDoc(doc(teacher(C), SHARED), patch));
    await assertSucceeds(updateDoc(doc(teacher(A), SHARED), { ...patch, by: 'A' }));
    await assertSucceeds(updateDoc(doc(teacher(B), SHARED), { ...patch, by: 'B' }));
  });
}

test('another teacher neither takes a lesson for their class, nor adds their class, nor empties it', async () => {
  for (const assignedClassIds of [['class-b'], ['class-a', 'class-b'], ['class-b', 'class-a'], []]) {
    await assertFails(updateDoc(doc(teacher(B), LESSON), { assignedClassIds }));
  }
  await assertFails(updateDoc(doc(teacher(B), LESSON), { assignedClassIds: deleteField() }));
  await assertFails(setDoc(doc(teacher(B), LESSON), { title: 'Replaced', assignedClassIds: ['class-b'] }));
});

test('the classes of a shared lesson are the first class\'s teacher\'s to change, not the second\'s', async () => {
  for (const assignedClassIds of [['class-b'], ['class-a'], ['class-b', 'class-a'], ['class-a', 'class-b', 'class-b2'], []]) {
    await assertFails(updateDoc(doc(teacher(B), SHARED), { assignedClassIds }));
  }
  // Saving the dates sends the class list along, unchanged: that is no change.
  await assertSucceeds(updateDoc(doc(teacher(B), SHARED), { dueAt: '2027-01-06', assignedClassIds: ['class-a', 'class-b'] }));
  await assertSucceeds(updateDoc(doc(teacher(A), SHARED), { assignedClassIds: ['class-a', 'class-a2', 'class-b'] }));
  // The first teacher may take their own class off, and the lesson is then the other's.
  await assertSucceeds(updateDoc(doc(teacher(A), SHARED), { assignedClassIds: ['class-b'] }));
  await assertFails(updateDoc(doc(teacher(A), SHARED), { title: 'Not theirs now' }));
  await assertSucceeds(updateDoc(doc(teacher(B), SHARED), { assignedClassIds: ['class-b', 'class-b2'] }));
});

test('removing the last class makes it a Library copy again, which any teacher may assign', async () => {
  await assertSucceeds(updateDoc(doc(teacher(A), LESSON), { assignedClassIds: [] }));
  await assertSucceeds(updateDoc(doc(teacher(B), LESSON), { assignedClassIds: ['class-b'] }));
});

test('a lesson with no class is any teacher\'s to edit and assign, as before', async () => {
  await assertSucceeds(updateDoc(doc(teacher(B), LIBRARY), { title: 'Better title' }));
  await assertSucceeds(updateDoc(doc(teacher(B), LIBRARY), { assignedClassIds: ['class-b'] }));
  await assertSucceeds(updateDoc(doc(teacher(B), 'assignments/no-field'), { title: 'Edited' }));
});

test('creating a lesson is unchanged: any teacher, for any class', async () => {
  await assertSucceeds(setDoc(doc(teacher(B), 'assignments/new-b'), { title: 'New', assignedClassIds: ['class-b'] }));
  await assertSucceeds(setDoc(doc(teacher(B), 'assignments/new-none'), { title: 'New', assignedClassIds: [] }));
  await assertSucceeds(setDoc(doc(teacher(B), 'assignments/new-shared'), { title: 'New', assignedClassIds: ['class-b', 'class-a'] }));
});

test('filing is the school\'s: renaming a folder moves everyone\'s lessons in one batch, and nothing rides along', async () => {
  const db = teacher(C);
  const batch = writeBatch(db);
  [LESSON, SHARED, LIBRARY].forEach((path) => batch.update(doc(db, path), { folder: 'Unit One' }));
  await assertSucceeds(batch.commit());
  await assertFails(updateDoc(doc(db, LESSON), { folder: 'Unit Two', title: 'Renamed too' }));
});

test('the root administrator changes any lesson and its classes', async () => {
  await assertSucceeds(updateDoc(doc(root(), LESSON), { title: 'Edited', assignedClassIds: ['class-b'] }));
  await assertSucceeds(updateDoc(doc(root(), 'assignments/many'), { title: 'Edited' }));
});

test('a district administrator who is a teacher changes their own district\'s lessons, not another\'s', async () => {
  await env.withSecurityRulesDisabled(async (context) => {
    await updateDoc(doc(context.firestore(), LESSON), { district: 'district-a' });
  });
  const admin = (district) => teacher(`admin@${district}.test`, { districtAdmin: true, district });
  await assertSucceeds(updateDoc(doc(admin('district-a'), LESSON), { title: 'Edited' }));
  await assertFails(updateDoc(doc(admin('district-b'), LESSON), { title: 'Edited again' }));
});

test('an address nobody verified teaches no class, and a student changes nothing', async () => {
  await assertFails(updateDoc(doc(teacher(A, { email_verified: false }), LESSON), { title: 'x' }));
  await assertFails(updateDoc(doc(signedIn({ role: 'student', studentId: 'S_A', email: A }), LESSON), { title: 'x' }));
});

test('a class handed to another teacher takes its lessons along', async () => {
  await env.withSecurityRulesDisabled((context) => updateDoc(doc(context.firestore(), 'classes/class-a'), { teacherOfRecord: C }));
  await assertSucceeds(updateDoc(doc(teacher(C), LESSON), { title: 'Edited' }));
  await assertFails(updateDoc(doc(teacher(A), LESSON), { title: 'Edited again' }));
});

test('a deleted first class does not lock the second class\'s teacher out of the lesson', async () => {
  await assertSucceeds(updateDoc(doc(teacher(B), 'assignments/class-gone'), { title: 'Edited' }));
  await assertFails(updateDoc(doc(teacher(C), 'assignments/class-gone'), { title: 'Edited again' }));
});

test('a lesson of six classes, every switch on: the sixth\'s teacher edits it, a teacher of none does not', async () => {
  await switchesOn();
  await assertSucceeds(updateDoc(doc(inDistrict('m6@example.test'), 'assignments/six'), { title: 'Edited' }));
  await assertFails(updateDoc(doc(inDistrict(B), 'assignments/six'), { title: 'Edited again' }));
});

test('KNOWN LIMIT: on a lesson of more than six classes any teacher still edits, but not its classes', async () => {
  await switchesOn();
  await assertSucceeds(updateDoc(doc(inDistrict('m9@example.test'), 'assignments/many'), { title: 'Edited' }));
  await assertSucceeds(updateDoc(doc(inDistrict(B), 'assignments/many'), { title: 'Edited again' }));
  await assertFails(updateDoc(doc(inDistrict(B), 'assignments/many'), { assignedClassIds: ['class-b'] }));
  await assertFails(updateDoc(doc(inDistrict('m2@example.test'), 'assignments/many'), { assignedClassIds: ['m2'] }));
  await assertSucceeds(updateDoc(doc(inDistrict('m1@example.test'), 'assignments/many'), { assignedClassIds: ['m1'] }));
});

test('a teacher\'s marking-period batch over fifty of their own lessons in eight classes goes through', async () => {
  const mine = ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8'];
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    for (const id of mine) await setDoc(doc(db, `classes/${id}`), { teacherOfRecord: A });
    for (let n = 0; n < 50; n += 1) await setDoc(doc(db, `assignments/own-${n}`), { assignedClassIds: [mine[n % 8]] });
  });
  const db = teacher(A);
  const batch = writeBatch(db);
  for (let n = 0; n < 50; n += 1) batch.update(doc(db, `assignments/own-${n}`), { gradingPeriod: { id: 'mp2' } });
  await assertSucceeds(batch.commit());
});

test('a live correction of a lesson in six of their own classes writes the lesson and all 180 students\' rows at once', async () => {
  // The app writes both in one transaction, which may look up twenty documents in all.
  await switchesOn();
  const mine = MANY.slice(0, 6);
  await env.withSecurityRulesDisabled(async (context) => {
    const batch = writeBatch(context.firestore());
    mine.forEach((id) => batch.set(doc(context.firestore(), `classes/${id}`), { teacherOfRecord: A, status: 'active', district: 'district-a' }));
    for (let n = 0; n < 180; n += 1) batch.set(doc(context.firestore(), `grades/ROW_${n}`), { classId: mine[n % 6], assignedTeacherEmail: A, status: 'active', district: 'district-a' });
    await batch.commit();
  });
  const correct = (db) => {
    const batch = writeBatch(db);
    batch.update(doc(db, 'assignments/six'), { sections: [] });
    for (let n = 0; n < 180; n += 1) batch.update(doc(db, `grades/ROW_${n}`), { 'gradesByAssignment.six': { corrected: true } });
    return batch.commit();
  };
  await assertFails(correct(inDistrict(B)));
  await assertSucceeds(correct(inDistrict(A)));
});

test('a marking-period batch over their lessons shared with ten other teachers, whose class is first, goes through', async () => {
  await switchesOn();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, 'classes/class-a'), { teacherOfRecord: A, status: 'active', district: 'district-a' });
    for (let n = 0; n < 10; n += 1) {
      await setDoc(doc(db, `classes/other-${n}`), { teacherOfRecord: `other${n}@example.test`, status: 'active', district: 'district-a' });
      await setDoc(doc(db, `assignments/ours-${n}`), { title: 'Ours', assignedClassIds: [`other-${n}`, 'class-a'], district: 'district-a' });
    }
  });
  const db = inDistrict(A);
  const batch = writeBatch(db);
  for (let n = 0; n < 10; n += 1) batch.update(doc(db, `assignments/ours-${n}`), { gradingPeriod: { id: 'mp3' } });
  await assertSucceeds(batch.commit());
});

test('KNOWN GAP: another teacher creates a roster row in a class they do not teach', async () => {
  await assertSucceeds(setDoc(doc(teacher(B), 'grades/MADE_UP'), {
    classId: 'class-a', assignedTeacherEmail: A, status: 'active', gradesByAssignment: {},
  }));
});

test('another teacher cannot read or replace a student\'s row, nor change a Test\'s policy', async () => {
  await assertFails(getDoc(doc(teacher(B), 'grades/S_A')));
  await assertFails(setDoc(doc(teacher(B), 'grades/S_A'), { classId: 'class-b', assignedTeacherEmail: B, status: 'active' }));
  await assertFails(updateDoc(doc(teacher(B), LESSON), { assessmentPolicy: { mode: 'other' } }));
  await assertFails(updateDoc(doc(teacher(A), LESSON), { assessmentPolicy: { mode: 'other' } }));
});
