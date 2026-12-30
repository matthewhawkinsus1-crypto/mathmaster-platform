// LP2: A STUDENT ENDS THEIR LATE PASS EARLY, AND THE GOOGLE CLASSROOM RETURN
// GOES OUT AT ONCE, AGAINST REAL FIRESTORE.
//
// HOW TO RUN: npm run test:classroom-push-drain:emulator
//
// What this proves, with the real store, the real queue writer and the real
// drain against the emulator:
//   * finishLatePass ends the window in one transaction (the use, the
//     override, the shared copy, the history line);
//   * returnFinishedLatePass queues one "final-deadline" push for this
//     student, and retires their pending final on both schedulers' state
//     documents (another student's stays);
//   * the next drain releases it: it writes the release signal the grade
//     triggers answer, on this student's grade record, with reason
//     "final-deadline", and deletes the queue entry.
//
// What it does NOT prove: the emulator runs no Cloud Functions triggers and no
// Google Classroom. That the trigger then returns the grade is shown by its
// own pure rules (tests/platform/latePassFinish.test.mjs: not set aside, and
// student-visible), not by a run; the call to Google is not exercised at all.

import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { standInClaimNotRequired } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-classroom-push-drain';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the Firestore emulator (npm run test:classroom-push-drain:emulator).');
assert.ok(/^demo-[a-z0-9-]+$/.test(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const queue = functionsRequire('./lib/classroomPushQueue.js');
const finishReturn = functionsRequire('./lib/latePassFinishReturn.js');
const store = await import(path.join(repoRoot, 'functions/shared/latePassStore.mjs'));
const overrides = await import(path.join(repoRoot, 'functions/shared/studentAssignmentOverrides.mjs'));
const db = getFirestore(initializeApp({ projectId: PROJECT }, 'late-pass-finish-return-test'));

const HOUR = 3_600_000;
const NOW = Date.parse('2026-12-09T16:00:00Z');
const DONE = NOW + 2 * HOUR;
const TEACHER = 'teacher@school.org';
const ASSIGNMENT = 'lp2-assignment';
const STUDENT = 'lp2-student';

const assess = ({ assignment }) => ({
  assignedToClass: (assignment.assignedClassIds || []).includes('lp2-class'),
  isAssessment: false,
  indicesByRole: { warmup: [0], classwork: [1], practice: [2], dol: [3] },
  manuallyClosedRoles: [],
});

async function wipe(collection) {
  const snapshot = await db.collection(collection).get();
  await Promise.all(snapshot.docs.map((doc) => doc.ref.delete()));
}

beforeEach(async () => {
  for (const collection of [queue.CLASSROOM_PUSH_QUEUE, 'classroomPushQueueState', 'latePassUses', 'rewardGrants', 'studentAssignmentOverrides', ...finishReturn.CHECKPOINT_STATE_COLLECTIONS]) {
    // eslint-disable-next-line no-await-in-loop
    await wipe(collection);
  }
  await db.doc(`grades/${STUDENT}`).set({ classId: 'lp2-class', assignedTeacherEmail: TEACHER, gradesByAssignment: { [ASSIGNMENT]: { 1: { attemptCount: 1, bestPartialCredit: 40, partialCredit: 40, status: 'partial' } } } });
  await db.doc('classes/lp2-class').set({ teacherOfRecord: TEACHER, status: 'active' });
  await db.doc(`assignments/${ASSIGNMENT}`).set({
    title: 'Lesson 4.3', assignedClassIds: ['lp2-class'], dueAt: '2026-12-07T23:59:00-06:00',
    questions: [{ activityRole: 'warmup' }, { activityRole: 'classwork' }, { activityRole: 'practice' }, { activityRole: 'dol' }],
  });
  await db.doc('rewardGrants/lp2-pass').set({
    grantId: 'lp2-pass', rewardCode: 'latePass', category: 'pass', studentId: STUDENT, classId: 'lp2-class', status: 'available',
    expiresAt: '2027-03-13T05:59:59.999Z', awardedAt: '2026-12-07T15:00:00.000Z', history: [], authorizedTeacherEmails: [TEACHER],
  });
});

test('finish, then the return: the push is queued now, the old pending final is retired, and the drain releases it as a final', async () => {
  const used = await store.spendLatePass(db, { studentId: STUDENT, assignmentId: ASSIGNMENT, assess, nowMs: NOW });
  assert.equal(used.outcome, 'used');
  const oldEnd = (await db.doc(`latePassUses/${used.useId}`).get()).data().windowEndsAt;
  // The grade trigger set the class's final wake-up aside for this student, to the old window's end.
  const pending = { pendingStudentFinalAt: { [STUDENT]: oldEnd, other: oldEnd } };
  for (const collection of finishReturn.CHECKPOINT_STATE_COLLECTIONS) {
    // eslint-disable-next-line no-await-in-loop
    await db.doc(`${collection}/${ASSIGNMENT}`).set({ assignmentId: ASSIGNMENT, ...pending });
  }

  const finished = await store.finishLatePass(db, { studentId: STUDENT, assignmentId: ASSIGNMENT, nowMs: DONE, enabled: true });
  assert.equal(finished.outcome, 'finished');
  const use = (await db.doc(`latePassUses/${used.useId}`).get()).data();
  assert.deepEqual([use.windowEndsAt, use.finishedEarlyAt, use.originalWindowEndsAt], [new Date(DONE).toISOString(), new Date(DONE).toISOString(), oldEnd]);
  const override = (await db.doc(`studentAssignmentOverrides/${overrides.studentAssignmentOverrideId(STUDENT, ASSIGNMENT)}`).get()).data();
  assert.equal(override.lateDueAt, new Date(DONE).toISOString());
  assert.equal((await db.doc(`assignments/${ASSIGNMENT}`).get()).data().studentOverrides[STUDENT].lateDueAt, new Date(DONE).toISOString());

  const returned = await finishReturn.returnFinishedLatePass(db, { assignmentId: ASSIGNMENT, studentId: STUDENT, nowMs: DONE });
  assert.deepEqual(returned, { queued: true, pendingRemoved: 2 });
  for (const collection of finishReturn.CHECKPOINT_STATE_COLLECTIONS) {
    // eslint-disable-next-line no-await-in-loop
    const state = (await db.doc(`${collection}/${ASSIGNMENT}`).get()).data();
    assert.deepEqual(state.pendingStudentFinalAt, { other: oldEnd }, `${collection}: only this student's pending final is retired`);
  }
  const entryRef = db.collection(queue.CLASSROOM_PUSH_QUEUE).doc(queue.queueEntryId(ASSIGNMENT, STUDENT, 'final-deadline'));
  assert.equal((await entryRef.get()).data().source, 'latePassFinished');

  const drained = await queue.drainClassroomPushQueue(db, { nowMs: DONE + 60_000 });
  assert.equal(drained.released, 1);
  assert.equal((await entryRef.get()).exists, false, 'the entry is released and gone');
  const signal = (await db.doc(`grades/${STUDENT}`).get()).data().classroomReleaseSignals[ASSIGNMENT];
  assert.deepEqual([signal.reason, signal.source, signal.firstRequestedAt], ['final-deadline', 'classroom-push-queue', new Date(DONE).toISOString()]);
  // The score is the one the student earned.
  assert.equal((await db.doc(`grades/${STUDENT}`).get()).data().gradesByAssignment[ASSIGNMENT][1].bestPartialCredit, 40);
});

test('a second press writes nothing and queues nothing', async () => {
  await store.spendLatePass(db, { studentId: STUDENT, assignmentId: ASSIGNMENT, assess, nowMs: NOW });
  await store.finishLatePass(db, { studentId: STUDENT, assignmentId: ASSIGNMENT, nowMs: DONE, enabled: true });
  const again = await store.finishLatePass(db, { studentId: STUDENT, assignmentId: ASSIGNMENT, nowMs: DONE + 1000, enabled: true });
  assert.deepEqual([again.outcome, again.replay], ['alreadyFinished', true]);
  assert.equal((await db.collection(queue.CLASSROOM_PUSH_QUEUE).get()).size, 0, 'the callable queues only after a real finish');
});

test('off as shipped: refused before any read, nothing written', async () => {
  await store.spendLatePass(db, { studentId: STUDENT, assignmentId: ASSIGNMENT, assess, nowMs: NOW });
  const before = (await db.collection('latePassUses').get()).docs.map((doc) => JSON.stringify(doc.data()));
  await assert.rejects(store.finishLatePass(db, { studentId: STUDENT, assignmentId: ASSIGNMENT, nowMs: DONE }), (error) => error.code === 'failed-precondition' && error.detail?.reason === 'switched-off');
  const after = (await db.collection('latePassUses').get()).docs.map((doc) => JSON.stringify(doc.data()));
  assert.deepEqual(after, before);
});
