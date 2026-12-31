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
 * anything is read (the lead, 2026-12-11). A ninth, storeLessonNotesPdf
 * (classroomFunctions.js), already did (since 696841cb); it is held here too.
 * Here a signed-out browser and a signed-in student call each of the nine
 * with an assignment id that exists and one that does not: the answer is the
 * same refusal, word for word, the call touched nothing (no database read or
 * write, no Auth call: counted by ../callableIsolation/touchCounter.mjs), and
 * nothing in the project changes. Signed in for real, called over the real
 * protocol. Synthetic identities only.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

const {
  NOTHING_CHANGED, adminAuth, browser, changesBetween, db, projectSnapshot, refusalOf, repo, shutdown, signedIn,
} = await import('./callableHost.mjs');
const { installTouchCounter, startCounting, stopCounting } = await import('../callableIsolation/touchCounter.mjs');

installTouchCounter(repo);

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
  // The ninth (classroomFunctions.js): a one-page notes PDF for the assignment.
  storeLessonNotesPdf: (id) => ({ assignmentId: id, fileName: 'notes.pdf', title: 'Notes', pageCount: 1, base64: Buffer.from('%PDF-1.4').toString('base64') }),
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

// The refusal, and what the call touched in the database and in Auth before it.
const refusedAndTouched = async (caller, name, data) => {
  startCounting({ caller: [caller.uid, caller.email, caller.claims?.studentId] });
  const refusal = await refusalOf(caller.call(name, data));
  return { refusal, touched: await stopCounting() };
};

for (const [name, request] of Object.entries(CALLABLES)) {
  test(`${name}: a signed-out caller and a student are refused having touched nothing, the same for an assignment that exists and one that does not`, async () => {
    const before = await projectSnapshot();
    for (const [caller, code] of [[signedOut, 'functions/unauthenticated'], [student, 'functions/permission-denied']]) {
      const { refusal: existing, touched: touchedExisting } = await refusedAndTouched(caller, name, request(EXISTING));
      const { refusal: missing, touched: touchedMissing } = await refusedAndTouched(caller, name, request(MISSING));
      for (const touched of [touchedExisting, touchedMissing]) {
        assert.deepEqual({ reads: touched.reads, writes: touched.writes, auth: touched.auth }, { reads: 0, writes: 0, auth: 0 }, `${name}, ${caller.label}: touched ${touched.touched.join(', ')} before refusing`);
      }
      assert.ok(existing, `${name} accepted ${caller.label}`);
      assert.equal(existing.code, code, `${name}, ${caller.label}: ${existing.message}`);
      assert.deepEqual(missing, existing, `${name}, ${caller.label}: a missing assignment is answered differently from an existing one`);
    }
    assert.deepEqual(changesBetween(before, await projectSnapshot()), NOTHING_CHANGED);
  });
}
