// Two Late Pass uses at once against a real Firestore (the emulator). Run
// through `npm run test:challenge-finish`. The same cases against an in-memory
// database with simulated conflicts: tests/platform/latePassConcurrency.test.mjs.
//
// The promise (review, 2026-12-05): whatever arrives together, only one
// window opens and only one pass is spent. spendLatePass reads the student's
// available passes and every use they have made inside its transaction, and
// writes the pass it spends, so two uses conflict and the second, re-run,
// sees the first's open window (or the same use, on a double click).

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { standInClaimNotRequired } from '../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run through npm run test:challenge-finish.');

const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
if (!admin.apps.length) admin.initializeApp({ projectId: process.env.GCLOUD_PROJECT || 'mathmaster-finish-harness' });
const db = admin.firestore();
const { LATE_PASS_USES_COLLECTION, spendLatePass } = await import(path.join(repo, 'functions/shared/latePassStore.mjs'));

const TEACHER = 'lp-teacher@example.com';
const NOW = Date.parse('2026-12-09T16:00:00Z'); // Wed 10:00 am Chicago
let counter = 0;
const unique = (prefix) => `${prefix}-${Date.now().toString(36)}-${(counter += 1)}`;

const LESSON = { title: 'Lesson 4.3', dueAt: '2026-12-07T23:59:00-06:00' };
const assess = ({ assignment, classId }) => ({
  assignedToClass: (assignment.assignedClassIds || []).includes(classId),
  isAssessment: false,
  indicesByRole: { warmup: [0], classwork: [1], practice: [2], dol: [3] },
  manuallyClosedRoles: [],
});

/** One student, one class, two closed lessons and four passes, under ids no other suite uses. */
async function seed() {
  const studentId = unique('lp-student');
  const classId = unique('lp-class');
  const assignmentIds = [unique('lp-a'), unique('lp-a')];
  const batch = db.batch();
  batch.set(db.collection('grades').doc(studentId), { classId, assignedTeacherEmail: TEACHER, gradesByAssignment: {} });
  batch.set(db.collection('classes').doc(classId), { teacherOfRecord: TEACHER, status: 'active' });
  assignmentIds.forEach((id) => batch.set(db.collection('assignments').doc(id), { ...LESSON, assignedClassIds: [classId] }));
  for (let slot = 1; slot <= 4; slot += 1) {
    const grantId = unique('lp-grant');
    batch.set(db.collection('rewardGrants').doc(grantId), {
      grantId, rewardCode: 'latePass', category: 'pass', studentId, classId, status: 'available',
      source: { type: 'program', id: 'late-pass-2026-27-mp3' }, expiresAt: '2026-12-19T05:59:59.999Z',
      awardedAt: '2026-12-07T15:00:00.000Z', history: [],
    });
  }
  await batch.commit();
  return { studentId, classId, assignmentIds };
}

const settle = (promise) => promise.then((value) => ({ ok: true, value }), (error) => ({ ok: false, error }));
const counts = async ({ studentId }) => {
  const [grants, uses] = await Promise.all([
    db.collection('rewardGrants').where('studentId', '==', studentId).get(),
    db.collection(LATE_PASS_USES_COLLECTION).where('studentId', '==', studentId).get(),
  ]);
  return {
    spent: grants.docs.filter((doc) => doc.data().status === 'redeemed').length,
    available: grants.docs.filter((doc) => doc.data().status === 'available').length,
    uses: uses.size,
  };
};

test('two uses on two closed lessons at once: one window, one pass spent, the other refused', async () => {
  const world = await seed();
  const results = await Promise.all(world.assignmentIds.map((assignmentId) => settle(
    spendLatePass(db, { studentId: world.studentId, assignmentId, assess, nowMs: NOW }),
  )));
  const used = results.filter((result) => result.ok && result.value.outcome === 'used');
  const refused = results.filter((result) => !result.ok);
  assert.equal(used.length, 1, JSON.stringify(results.map((result) => result.value?.outcome || result.error?.message)));
  assert.equal(refused.length, 1);
  assert.equal(refused[0].error.detail?.reason, 'window-open');
  assert.deepEqual(await counts(world), { spent: 1, available: 3, uses: 1 });
});

test('a double click (the same lesson twice at once): one pass spent, the second answers "already used"', async () => {
  const world = await seed();
  const results = await Promise.all([0, 1].map(() => settle(
    spendLatePass(db, { studentId: world.studentId, assignmentId: world.assignmentIds[0], assess, nowMs: NOW }),
  )));
  assert.deepEqual(results.map((result) => result.value?.outcome || result.error?.message).sort(), ['alreadyUsed', 'used']);
  assert.deepEqual(await counts(world), { spent: 1, available: 3, uses: 1 });
});
