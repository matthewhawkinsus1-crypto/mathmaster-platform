/*
 * A CALLER REFUSED FOR WHO THEY ARE LEARNS NOTHING ABOUT AN ASSIGNMENT.
 *
 * HOW TO RUN: npm run test:callable-boundaries:emulator
 *
 * Eight teacher callables loaded the assignment named in the request before
 * they checked the caller (docs/plans/2026-12-11-touched-before-refusing.md):
 * a missing one was answered not-found, an existing one with the caller's
 * refusal, so anyone, signed in or not, could tell whether an assignment id
 * exists. Each now checks that the caller is signed in and a teacher before
 * anything is read (the lead, 2026-12-11). Here a signed-out browser and a
 * signed-in student call each of the eight with an assignment id that exists
 * and one that does not: the answer is the same refusal, word for word, and
 * nothing in the project changes. Signed in for real, called over the real
 * protocol. Synthetic identities only.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

const {
  NOTHING_CHANGED, adminAuth, browser, changesBetween, db, projectSnapshot, refusalOf, shutdown, signedIn,
} = await import('./callableHost.mjs');

const EXISTING = 'refused-before-reading-assignment';
const MISSING = 'refused-before-reading-no-such-assignment';
const STUDENT_EMAIL = 'refused.before.reading.student@example.test';
// A preview item names its assignment (testCycleFunctions.js encodePreviewItem): `a` is the assignment id.
const previewItem = (assignmentId) => Buffer.from(JSON.stringify({ a: assignmentId, f: 'some-family', s: 'some-seed' }), 'utf8').toString('base64url');

/** Each of the eight, and a request naming `id` that would otherwise reach the assignment's load. */
const CALLABLES = {
  previewAssignmentContentUpgrade: (id) => ({ assignmentId: id, targetAssignmentId: id }),
  commitAssignmentContentUpgrade: (id) => ({ assignmentId: id, targetAssignmentId: id, expectedPlanHash: 'a-plan', expectedAssignmentRevision: 1, expectedTargetRevision: 1 }),
  previewRecoveryContentUpgrade: (id) => ({ assignmentId: id }),
  commitRecoveryContentUpgrade: (id) => ({ assignmentId: id, expectedPlanHash: 'a-plan' }),
  previewTeacherQuestionRepair: (id) => ({ assignmentId: id, baseRevision: 1, replacements: [{ questionId: 'q1' }] }),
  commitTeacherQuestionRepair: (id) => ({ assignmentId: id, baseRevision: 1, replacements: [{ questionId: 'q1' }], expectedPlanHash: 'a-plan' }),
  previewTestCycleSecureItems: (id) => ({ assignmentId: id }),
  gradeTestCyclePreviewItem: (id) => ({ previewItemId: previewItem(id), responsePayload: { responses: { answer: '0' } } }),
};

let signedOut;
let student;
const removeStudent = () => adminAuth.getUserByEmail(STUDENT_EMAIL).then((user) => adminAuth.deleteUser(user.uid), () => null);

before(async () => {
  await removeStudent();
  signedOut = browser('refused-before-reading-signed-out');
  student = await signedIn({ label: 'refused-before-reading-student', email: STUDENT_EMAIL, claims: { role: 'student', studentId: 'refused-before-reading-student' } });
  await db.collection('assignments').doc(EXISTING).set({ title: 'A boundary assignment', assignedClassIds: ['refused-before-reading-class'], revision: 1 });
});

after(async () => {
  await db.collection('assignments').doc(EXISTING).delete();
  await removeStudent();
  await shutdown();
});

for (const [name, request] of Object.entries(CALLABLES)) {
  test(`${name}: a signed-out caller and a student get the same refusal for an assignment that exists and one that does not`, async () => {
    const before = await projectSnapshot();
    for (const [caller, code] of [[signedOut, 'functions/unauthenticated'], [student, 'functions/permission-denied']]) {
      const existing = await refusalOf(caller.call(name, request(EXISTING)));
      const missing = await refusalOf(caller.call(name, request(MISSING)));
      assert.ok(existing, `${name} accepted ${caller.label}`);
      assert.equal(existing.code, code, `${name}, ${caller.label}: ${existing.message}`);
      assert.deepEqual(missing, existing, `${name}, ${caller.label}: a missing assignment is answered differently from an existing one`);
    }
    assert.deepEqual(changesBetween(before, await projectSnapshot()), NOTHING_CHANGED);
  });
}
