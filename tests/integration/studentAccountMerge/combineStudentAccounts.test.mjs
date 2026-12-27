// COMBINING A STUDENT'S TWO ACCOUNTS, against a real Firestore and Auth (the
// emulators).
//
// HOW TO RUN:
//   npm run test:account-merge:emulator
// which is
//   npx firebase emulators:exec --only firestore,auth --project demo-account-merge \
//     --config tests/integration/studentAccountMerge/firebase.json \
//     "node --import ./tests/integration/support/emulatorTransactions.mjs --test tests/integration/studentAccountMerge/*.test.mjs"
// CI runs it in full-platform-suite.yml. It SKIPS when the emulators are not set.
//
// WHY. tests/platform/studentAccountMerge.test.mjs proves the planner. Only a
// real Firestore can prove what the callable does with a transaction that
// reads queries and many documents, a FieldPath update that deletes one map
// entry, a set of a copied document, and a refusal that must write nothing:
// exactly what decides whether a student's grades survive the merge.
//
// THE STORY (the 2026-12-02 cases, with invented names and numbers):
//   jordan.sample  KEEP: signs in every day. Stored district ID 1181222, a typo.
//   118122         RETIRE: barely used. Its account ID is the real district ID.
// setStudentSisId refuses 118122 to jordan.sample; the merge fixes that, keeps
// the higher grade per assignment, and can be undone from its snapshot.

import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalPresentedAssignmentGrade } from '../../../src/platform/grading/canonicalGradeProjection.js';
import { standInClaimNotRequired } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
const fromFunctions = (specifier) => require(require.resolve(specifier, { paths: [path.join(repo, 'functions')] }));

const SKIP = process.env.FIRESTORE_EMULATOR_HOST && process.env.FIREBASE_AUTH_EMULATOR_HOST
  ? false
  : 'needs the Firestore and Auth emulators: npm run test:account-merge:emulator';

const KEEP = 'jordan.sample';
const RETIRE = '118122';
const TYPO = '1181222';
const DISTRICT = '118122';
const TEACHER = 'teacher.p6@example.test';
const OTHER_TEACHER = 'teacher.p2@example.test';
const CLASS = 'class-p6';
// The retired account sits in another class (the second account was made in a
// class the student left), so the access list a copy needs is a different one.
const RETIRE_CLASS = 'class-p2';
const GOOGLE_EMAIL = 'jordan.second@students.example.test';
const GOOGLE_UID = 'google-uid-retire';

let fns;
let db;
let auth;
let Timestamp;
let FieldValue;
let merge;
let districtTenancy;
let CURRENT_DISTRICT_ID;

const rootRequest = (data) => ({
  auth: { uid: 'uid-root', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } },
  data,
  rawRequest: { headers: {} },
});
const teacherRequest = (data, email = TEACHER) => ({
  auth: { uid: `uid-${email}`, token: { role: 'teacher', email, email_verified: true } },
  data,
  rawRequest: { headers: {} },
});
const refusal = async (promise) => {
  try { await promise; return null; } catch (error) { return { code: error?.code || null, message: String(error?.message || error) }; }
};

const questions = (prefix, count) => Array.from({ length: count }, (_, index) => ({ questionId: `${prefix}-q${index}`, type: 'numeric', standard: 'A.5A' }));
const lesson = (id, title) => ({
  id, schemaVersion: 5, title, assignedClassIds: [CLASS], dueAt: '2026-09-15T18:00:00Z',
  sections: [{ id: 'classwork', role: 'classwork', questions: questions(id, 4) }],
});
const ASSIGNMENTS = {
  shared: lesson('lesson-shared', 'Lesson 4: Slope'),
  september: lesson('lesson-september', 'Lesson 1: Variables'),
  keepHigher: lesson('lesson-keep-higher', 'Lesson 5: Intercepts'),
  // KEEP answered all four, but its teacher set the whole assignment to 40
  // (an integrity consequence): 40 is KEEP's grade everywhere, so RETIRE's 75 wins.
  override: lesson('lesson-override', 'Lesson 6: Quiz'),
  daily: lesson('lesson-daily', 'Lesson 9: Systems'),
};
const correct = () => ({ status: 'correct', totalAttempts: 1, variantIndex: 0, lastAttemptAt: Timestamp.fromMillis(Date.parse('2026-09-10T15:00:00Z')) });
const missed = () => ({ status: 'attempted', totalAttempts: 1, variantIndex: 0, bestPartialCredit: 0, partialCredit: 0 });
// n of 4 questions correct.
const tracker = (n) => Object.fromEntries([0, 1, 2, 3].map((index) => [index, index < n ? correct() : missed()]));
// Attempt evidence carries its own teacher access list, as setStudentClass leaves it.
const authorized = (studentId, assignmentId, id) => ({
  id,
  data: {
    studentId, source: { assignmentId, kind: 'assignment' }, verdict: 'correct',
    originTeacherEmail: OTHER_TEACHER, originClassId: 'class-old',
    ...(studentId === KEEP
      ? { classId: CLASS, authorizedTeacherEmails: [OTHER_TEACHER, TEACHER] }
      : { classId: RETIRE_CLASS, authorizedTeacherEmails: [OTHER_TEACHER] }),
    occurredAt: Timestamp.fromMillis(Date.parse('2026-09-10T15:00:00Z')),
  },
});

const keepSeed = () => ({
  firstName: 'Jordan', lastName: 'Sample', displayName: 'Jordan Sample',
  sisStudentId: TYPO, sisStudentIdVerifiedAt: Timestamp.fromMillis(Date.parse('2026-08-15T12:00:00Z')), sisStudentIdVerifiedBy: TEACHER,
  classId: CLASS, classPeriod: 'Period 6', assignedTeacherEmail: TEACHER, status: 'active',
  profile: {},
  gradesByAssignment: {
    // Stored split: the summary's detail is in responseDetail/lesson-shared.
    'lesson-shared': { ...tracker(1), 0: { ...correct(), detailRef: 'keep-detail-0', stepCredit: 100 } },
    'lesson-keep-higher': tracker(4),
    'lesson-daily': tracker(3),
    'lesson-override': tracker(4),
  },
  teacherGradeOverridesByAssignment: { 'lesson-override': { __assignment: { active: true, score: 40, source: 'teacher-assignment-grade' } } },
  classworkGradesByAssignment: { 'lesson-shared': { score: 25 }, 'lesson-keep-higher': { score: 100 } },
  assignmentActivity: { 'lesson-shared': { totalTimeSeconds: 900 }, 'lesson-daily': { totalTimeSeconds: 600 } },
  classroomSyncStatusByAssignment: { 'lesson-shared': { grade: 25, state: 'synced' } },
});
const retireSeed = () => ({
  firstName: 'Jordan', lastName: 'Sample', displayName: 'Jordan Sample',
  sisStudentId: RETIRE, classId: RETIRE_CLASS, classPeriod: 'Period 2', assignedTeacherEmail: OTHER_TEACHER, status: 'active',
  profile: {},
  gradesByAssignment: {
    'lesson-shared': { ...tracker(4), 0: { ...correct(), detailRef: 'retire-detail-0', stepCredit: 100 } },
    'lesson-september': tracker(2),
    'lesson-keep-higher': tracker(1),
    'lesson-override': tracker(3),
  },
  assignmentActivity: { 'lesson-september': { totalTimeSeconds: 1500 } },
  classroomSyncStatusByAssignment: { 'lesson-september': { grade: 50, state: 'synced' } },
});

const gradeRef = (id) => db.collection('grades').doc(id);
const subDocs = async (id, name) => Object.fromEntries((await gradeRef(id).collection(name).get()).docs.map((entry) => [entry.id, entry.data()]));
const everything = async () => {
  const out = {};
  for (const name of ['grades', 'studentAccountMerges', 'adminAuditLog']) {
    // eslint-disable-next-line no-await-in-loop
    out[name] = Object.fromEntries((await db.collection(name).get()).docs.map((entry) => [entry.id, entry.data()]));
  }
  for (const id of [KEEP, RETIRE]) {
    for (const name of ['responseDetail', 'evidenceEvents', 'engagementMinutes']) {
      // eslint-disable-next-line no-await-in-loop
      out[`${id}/${name}`] = await subDocs(id, name);
    }
  }
  return out;
};

async function seedWorld() {
  await db.recursiveDelete(db.collection('grades'));
  await db.recursiveDelete(db.collection('studentAccountMerges'));
  await db.recursiveDelete(db.collection('adminAuditLog'));
  await db.collection('classes').doc(CLASS).set({ name: 'Algebra 1', period: 'Period 6', teacherOfRecord: TEACHER, status: 'active' });
  await db.collection('classes').doc(RETIRE_CLASS).set({ name: 'Algebra 1', period: 'Period 2', teacherOfRecord: OTHER_TEACHER, status: 'active' });
  for (const assignment of Object.values(ASSIGNMENTS)) {
    // eslint-disable-next-line no-await-in-loop
    await db.collection('assignments').doc(assignment.id).set(assignment);
  }
  await gradeRef(KEEP).set(keepSeed());
  await gradeRef(RETIRE).set(retireSeed());
  await gradeRef(KEEP).collection('responseDetail').doc('lesson-shared').set({ studentId: KEEP, assignmentId: 'lesson-shared', questions: { 0: { detailRef: 'keep-detail-0', lastResponseKey: 'keep-answer' } } });
  await gradeRef(RETIRE).collection('responseDetail').doc('lesson-shared').set({ studentId: RETIRE, assignmentId: 'lesson-shared', questions: { 0: { detailRef: 'retire-detail-0', lastResponseKey: 'retire-answer' } } });
  for (const entry of [authorized(KEEP, 'lesson-shared', 'ev-keep-shared'), authorized(KEEP, 'lesson-daily', 'ev-keep-daily')]) {
    // eslint-disable-next-line no-await-in-loop
    await gradeRef(KEEP).collection('evidenceEvents').doc(entry.id).set(entry.data);
  }
  for (const entry of [authorized(RETIRE, 'lesson-shared', 'ev-retire-shared'), authorized(RETIRE, 'lesson-september', 'ev-retire-september'), authorized(RETIRE, 'lesson-keep-higher', 'ev-retire-keep-higher')]) {
    // eslint-disable-next-line no-await-in-loop
    await gradeRef(RETIRE).collection('evidenceEvents').doc(entry.id).set(entry.data);
  }
  await gradeRef(RETIRE).collection('engagementMinutes').doc('lesson-september__20341').set({ schemaVersion: 1, studentId: RETIRE, assignmentId: 'lesson-september', utcDay: 20341, minutes: [1, 2, 3] });
  await gradeRef(KEEP).collection('engagementMinutes').doc('lesson-shared__20400').set({ schemaVersion: 1, studentId: KEEP, assignmentId: 'lesson-shared', utcDay: 20400, minutes: [9] });
  // RETIRE's sign-in identity: a Google link and the PIN user.
  await db.collection('studentDirectory').doc(GOOGLE_EMAIL).set({ email: GOOGLE_EMAIL, studentId: RETIRE, uid: GOOGLE_UID });
  await db.collection('studentAliases').doc(RETIRE).set({ key: RETIRE, studentId: RETIRE });
  await db.collection('studentCredentials').doc(RETIRE).set({ studentIdKey: RETIRE, hash: 'synthetic-hash', salt: 'synthetic-salt' });
  for (const uid of [GOOGLE_UID, `student:${RETIRE}`]) {
    // eslint-disable-next-line no-await-in-loop
    await auth.deleteUser(uid).catch(() => {});
    // eslint-disable-next-line no-await-in-loop
    await auth.createUser({ uid, ...(uid === GOOGLE_UID ? { email: GOOGLE_EMAIL } : {}) });
  }
}

before(async () => {
  if (SKIP) return;
  fns = require(path.join(repo, 'functions/index.js'));
  const admin = fromFunctions('firebase-admin');
  ({ Timestamp, FieldValue } = fromFunctions('firebase-admin/firestore'));
  db = admin.firestore();
  auth = fromFunctions('firebase-admin/auth').getAuth();
  merge = await import('../../../functions/shared/studentAccountMerge.mjs');
  ({ districtTenancy } = await import('../../../functions/shared/districtTenancy.mjs'));
  ({ CURRENT_DISTRICT_ID } = await import('../../../functions/shared/districtProfileData.mjs'));
});

after(async () => {
  if (!SKIP) await db.terminate();
});

const call = (data) => fns.combineStudentAccounts.run(rootRequest({ keepStudentId: KEEP, retireStudentId: RETIRE, districtId: DISTRICT, ...data }));
const gradeOf = (student, key) => canonicalPresentedAssignmentGrade({ student, assignment: ASSIGNMENTS[key] });
const joined = async (id) => {
  const { hydrateGradeData } = fromFunctions(path.join(repo, 'functions/lib/gradeDetailStore.js'));
  const snapshot = await gradeRef(id).get();
  return hydrateGradeData({ db, gradeRef: gradeRef(id), gradeData: snapshot.data() });
};

test('combining jordan.sample and 118122: dry run, refusals, the merge, the retired account, and the way back', { skip: SKIP }, async () => {
  await seedWorld();
  const original = await everything();

  // The problem: the right number cannot be given to the account she uses.
  const blocked = await refusal(fns.setStudentSisId.run(rootRequest({ studentId: KEEP, sisStudentId: DISTRICT })));
  assert.equal(blocked?.code, 'already-exists', 'before the merge, 118122 answers to the district number');

  // Only the root administrator may even ask.
  assert.equal((await refusal(fns.combineStudentAccounts.run(teacherRequest({ keepStudentId: KEEP, retireStudentId: RETIRE, districtId: DISTRICT }))))?.code, 'permission-denied');

  // THE DRY RUN: the plan, and nothing written.
  const dry = await call({});
  assert.equal(dry.dryRun, true, 'a dry run is the default');
  assert.equal(dry.ok, true, dry.blocking.join('\n'));
  assert.deepEqual(await everything(), original, 'a dry run writes nothing');
  const row = (assignmentId) => dry.assignments.find((entry) => entry.assignmentId === assignmentId);
  assert.deepEqual(dry.assignments.map((entry) => entry.assignmentId).sort(), ['lesson-keep-higher', 'lesson-override', 'lesson-september', 'lesson-shared']);
  assert.deepEqual([row('lesson-shared').winner, row('lesson-shared').holders], ['retire', 'both']);
  assert.deepEqual([row('lesson-september').winner, row('lesson-september').holders], ['retire', 'retire-only']);
  assert.deepEqual([row('lesson-keep-higher').winner, row('lesson-keep-higher').copied], ['keep', false]);
  assert.deepEqual([row('lesson-override').keepGrade, row('lesson-override').retireGrade, row('lesson-override').winner], [40, 75, 'retire'], 'a whole-assignment teacher grade is the grade compared');
  // Each grade is the one the gradebook and TEAMS show (the browser's
  // canonical grade over the same records).
  const keepJoined = await joined(KEEP);
  const retireJoined = await joined(RETIRE);
  assert.equal(row('lesson-shared').keepGrade, gradeOf(keepJoined, 'shared'));
  assert.equal(row('lesson-shared').retireGrade, gradeOf(retireJoined, 'shared'));
  assert.equal(row('lesson-keep-higher').keepGrade, gradeOf(keepJoined, 'keepHigher'));
  assert.equal(row('lesson-keep-higher').retireGrade, gradeOf(retireJoined, 'keepHigher'));
  assert.equal(row('lesson-september').retireGrade, gradeOf(retireJoined, 'september'));
  assert.equal(row('lesson-override').keepGrade, gradeOf(keepJoined, 'override'));
  assert.equal(row('lesson-override').retireGrade, gradeOf(retireJoined, 'override'));
  assert.deepEqual([row('lesson-shared').keepGrade, row('lesson-shared').retireGrade, row('lesson-keep-higher').keepGrade, row('lesson-september').retireGrade], [25, 100, 100, 50]);
  assert.deepEqual(dry.districtId, { from: TYPO, to: DISTRICT });
  assert.equal(dry.nameCarried, null, 'the kept account has a name, so none is carried');
  assert.equal(dry.retiredAccount.stays.signInAliases, 1);
  assert.equal(dry.retiredAccount.stays.pinSet, true);
  assert.deepEqual(dry.retiredAccount.stays.googleSignIn, [GOOGLE_EMAIL]);
  assert.match(dry.planDigest, /^[0-9a-f]{32}$/);

  // A real run needs the reviewed plan, and refuses any other, writing nothing.
  assert.equal((await refusal(call({ dryRun: false })))?.code, 'failed-precondition');
  assert.equal((await refusal(call({ dryRun: false, planDigest: 'not-the-plan' })))?.code, 'failed-precondition');
  // The student does more work between the review and the run: refused.
  await gradeRef(KEEP).update({ 'gradesByAssignment.lesson-shared.1': correct() });
  const moved = await refusal(call({ dryRun: false, planDigest: dry.planDigest }));
  assert.equal(moved?.code, 'failed-precondition');
  assert.match(moved.message, /changed since the dry run/);
  await gradeRef(KEEP).update({ 'gradesByAssignment.lesson-shared.1': missed() });
  assert.deepEqual(await everything(), original, 'every refusal wrote nothing');

  // THE MERGE.
  const done = await call({ dryRun: false, planDigest: dry.planDigest });
  assert.equal((await db.collection('accessMoves').doc(RETIRE).get()).exists, true, 'a job was written with the merge, so its records leave their old teacher even if the call stopped there');
  assert.equal(done.combined, true);
  assert.equal(done.afterCommit.failures.length, 0, done.afterCommit.failures.join('\n'));

  // KEEP: RETIRE's whole bundle where RETIRE's grade is higher, nothing mixed.
  const keep = (await gradeRef(KEEP).get()).data();
  const retire = (await gradeRef(RETIRE).get()).data();
  const keepBefore = original.grades[KEEP];
  const retireBefore = original.grades[RETIRE];
  assert.deepEqual(keep.gradesByAssignment['lesson-shared'], retireBefore.gradesByAssignment['lesson-shared']);
  assert.equal(keep.classworkGradesByAssignment['lesson-shared'], undefined, 'KEEP\'s projection of its own attempts is not left beside RETIRE\'s records');
  assert.equal(keep.assignmentActivity['lesson-shared'], undefined);
  assert.deepEqual(keep.gradesByAssignment['lesson-september'], retireBefore.gradesByAssignment['lesson-september']);
  assert.deepEqual(keep.assignmentActivity['lesson-september'], retireBefore.assignmentActivity['lesson-september']);
  assert.deepEqual(keep.gradesByAssignment['lesson-keep-higher'], keepBefore.gradesByAssignment['lesson-keep-higher'], 'KEEP\'s higher grade stays');
  assert.deepEqual(keep.classworkGradesByAssignment['lesson-keep-higher'], keepBefore.classworkGradesByAssignment['lesson-keep-higher']);
  assert.deepEqual(keep.gradesByAssignment['lesson-daily'], keepBefore.gradesByAssignment['lesson-daily'], 'work only KEEP has is untouched');
  assert.deepEqual(keep.gradesByAssignment['lesson-override'], retireBefore.gradesByAssignment['lesson-override']);
  assert.equal(keep.teacherGradeOverridesByAssignment['lesson-override'], undefined, 'a teacher grade on KEEP\'s own work does not stay on RETIRE\'s');
  assert.deepEqual(keep.classroomSyncStatusByAssignment, keepBefore.classroomSyncStatusByAssignment, 'KEEP\'s Classroom receipts stay KEEP\'s');
  assert.deepEqual([keep.sisStudentId, keep.sisStudentIdVerifiedBy], [DISTRICT, ROOT_ADMIN_EMAIL]);
  assert.equal(keep.mergedInto, undefined);
  assert.deepEqual([keep.firstName, keep.lastName, keep.displayName, keep.nameUpdatedBy], ['Jordan', 'Sample', 'Jordan Sample', undefined], 'its name is untouched');

  // The detail travels with its summary, renamed; the grades are the higher ones.
  const keepDetail = await subDocs(KEEP, 'responseDetail');
  assert.deepEqual(keepDetail['lesson-shared'], { ...original[`${RETIRE}/responseDetail`]['lesson-shared'], studentId: KEEP });
  const keepNow = await joined(KEEP);
  assert.equal(keepNow.gradesByAssignment['lesson-shared'][0].lastResponseKey, 'retire-answer', 'summary and detail join');
  assert.deepEqual([gradeOf(keepNow, 'shared'), gradeOf(keepNow, 'september'), gradeOf(keepNow, 'keepHigher'), gradeOf(keepNow, 'daily'), gradeOf(keepNow, 'override')], [100, 50, 100, 75, 75]);
  const evidence = await subDocs(KEEP, 'evidenceEvents');
  assert.deepEqual(Object.keys(evidence).sort(), ['ev-keep-daily', 'ev-retire-september', 'ev-retire-shared']);
  assert.equal(evidence['ev-retire-shared'].studentId, KEEP);
  assert.deepEqual([evidence['ev-retire-shared'].classId, evidence['ev-retire-shared'].authorizedTeacherEmails], [CLASS, [TEACHER]], 'KEEP\'s teacher, and nobody else, can read the copied evidence');
  assert.deepEqual(Object.keys(await subDocs(KEEP, 'engagementMinutes')), ['lesson-september__20341']);

  // RETIRE: kept, retired, holding no number; its records not rewritten, and
  // out of its old teacher's view, as when a student leaves a class.
  assert.deepEqual([retire.status, retire.classId, retire.assignedTeacherEmail, retire.classPeriod], ['disabled', null, null, 'Unassigned']);
  assert.deepEqual([retire.mergedInto, retire.mergedBy, retire.mergeId], [KEEP, ROOT_ADMIN_EMAIL, done.mergeId]);
  assert.deepEqual(retire.gradesByAssignment, retireBefore.gradesByAssignment);
  assert.equal(retire.sisStudentId, RETIRE, 'its stored number is kept for the record');
  const access = ({ classId: _classId, authorizedTeacherEmails: _emails, ...rest }) => rest;
  const retireEvidence = await subDocs(RETIRE, 'evidenceEvents');
  for (const [id, data] of Object.entries(original[`${RETIRE}/evidenceEvents`])) {
    assert.deepEqual(access(retireEvidence[id]), access(data), `${id} is not rewritten`);
    assert.deepEqual([retireEvidence[id].classId, retireEvidence[id].authorizedTeacherEmails], [null, []], `${id} leaves the old class's view`);
  }
  assert.equal((await db.collection('studentAliases').doc(RETIRE).get()).exists, true, 'identity stays with RETIRE');
  assert.equal((await auth.getUser(GOOGLE_UID)).disabled, true, 'its Google sign-in user is disabled');
  assert.ok((await auth.getUser(`student:${RETIRE}`)).tokensValidAfterTime, 'its PIN sessions are revoked');
  assert.equal((await auth.getUser(`student:${RETIRE}`)).disabled, false, 'the PIN user is not disabled, so it can be reactivated');

  // The audit entry and the snapshot.
  const audits = Object.values((await everything()).adminAuditLog).filter((entry) => entry.action === 'student_accounts_combined');
  assert.equal(audits.length, 1);
  assert.deepEqual([audits[0].target, audits[0].details.retireStudentId, audits[0].details.previousSisStudentId], [KEEP, RETIRE, TYPO]);
  const mergeRecord = (await db.collection('studentAccountMerges').doc(done.mergeId).get()).data();
  assert.deepEqual([mergeRecord.keepStudentId, mergeRecord.retireStudentId, mergeRecord.planDigest], [KEEP, RETIRE, dry.planDigest]);
  assert.equal(mergeRecord.afterCommit.failures.length, 0);
  const parts = (await db.collection('studentAccountMerges').doc(done.mergeId).collection('parts').orderBy('index').get()).docs.map((entry) => entry.data().text);
  assert.equal(parts.length, mergeRecord.partCount);
  const snapshot = merge.snapshotFromParts(parts, { Timestamp });
  assert.deepEqual(snapshot.keepFieldsBefore.sisStudentId, { value: TYPO });
  assert.ok(snapshot.keepFieldsBefore.sisStudentIdVerifiedAt.value instanceof Timestamp, 'a Timestamp comes back a Timestamp');
  assert.deepEqual(snapshot.retireFieldsBefore.deactivatedAt, { absent: true });
  assert.deepEqual(snapshot.retireFieldsBefore.classJoinedAt, { absent: true }, 'the retired account had no join time: the way back deletes the one setStudentClass stamps');

  // The number is the kept account's now: the retired record blocks nothing.
  const confirmed = await fns.setStudentSisId.run(rootRequest({ studentId: KEEP, sisStudentId: DISTRICT }));
  assert.equal(confirmed.sisStudentId, DISTRICT);
  await gradeRef('someone.else').set({ classId: CLASS, assignedTeacherEmail: TEACHER, status: 'active' });
  assert.equal((await refusal(fns.setStudentSisId.run(rootRequest({ studentId: 'someone.else', sisStudentId: DISTRICT }))))?.code, 'already-exists', 'nobody else may take it');
  await gradeRef('someone.else').delete();

  // Asked again: the merge is not repeated; the steps after it are.
  const again = await call({ dryRun: false, planDigest: dry.planDigest });
  assert.deepEqual([again.alreadyCombined, again.mergeId], [true, done.mergeId]);
  assert.equal((await db.collection('studentAccountMerges').get()).size, 1);

  // THE WAY BACK, following UNDO_STEPS: the snapshot, then two existing callables.
  assert.equal(merge.UNDO_STEPS.length, 7);
  const fieldPath = (segments) => new (fromFunctions('firebase-admin/firestore').FieldPath)(...segments);
  const keepUndo = [];
  snapshot.keepRootBefore.forEach((entry) => keepUndo.push(fieldPath(entry.path), entry.absent ? FieldValue.delete() : entry.value));
  Object.entries(snapshot.keepFieldsBefore).forEach(([name, entry]) => keepUndo.push(name, entry.absent ? FieldValue.delete() : entry.value));
  await gradeRef(KEEP).update(...keepUndo);
  for (const entry of snapshot.keepDocsBefore) {
    const ref = gradeRef(KEEP).collection(entry.collection).doc(entry.id);
    // eslint-disable-next-line no-await-in-loop
    if (entry.absent) await ref.delete(); else await ref.set(entry.data);
  }
  await gradeRef(RETIRE).update({ mergedInto: FieldValue.delete(), mergedAt: FieldValue.delete(), mergedBy: FieldValue.delete(), mergeId: FieldValue.delete() });
  await fns.setStudentAccountStatus.run(rootRequest({ studentId: RETIRE, active: true }));
  await fns.setStudentClass.run(rootRequest({ studentId: RETIRE, classId: snapshot.retireFieldsBefore.classId.value }));
  // setStudentClass stamped classJoinedAt (decision 65, F2); the last step puts it back.
  assert.ok((await gradeRef(RETIRE).get()).data().classJoinedAt, 'setStudentClass stamps the time it put the student back');
  const joinedBefore = snapshot.retireFieldsBefore.classJoinedAt;
  // So does setStudentAccountStatus with the time sign-in was off (Q475).
  assert.equal((await gradeRef(RETIRE).get()).data().signInOff.length, 1, 'turning sign-in back on keeps the time it was off');
  const offBefore = snapshot.retireFieldsBefore.signInOff;
  await gradeRef(RETIRE).update({
    classJoinedAt: joinedBefore.absent ? FieldValue.delete() : joinedBefore.value,
    signInOff: offBefore.absent ? FieldValue.delete() : offBefore.value,
  });

  const restored = await everything();
  const withoutStamps = ({ updatedAt: _updated, deactivatedAt, ...rest }) => (deactivatedAt === null || deactivatedAt === undefined ? rest : { ...rest, deactivatedAt });
  assert.deepEqual(withoutStamps(restored.grades[KEEP]), keepBefore, 'the kept account is exactly as it was');
  // As shipped, stampNewWrites is on (R1), and the way back saves the retired
  // account by merging (setStudentAccountStatus, setStudentClass), so it gains
  // the district of the caller: here no claim, which reads as the current
  // district. That one field is the only difference; the seeded account had
  // none. The kept account is put back by a plain update and gains nothing.
  assert.equal(districtTenancy().stampNewWrites, true, 'as shipped, new writes are stamped');
  assert.deepEqual(withoutStamps(restored.grades[RETIRE]), { ...retireBefore, district: CURRENT_DISTRICT_ID }, 'the retired account is exactly as it was, with the current district added');
  for (const id of [KEEP, RETIRE]) {
    for (const name of ['responseDetail', 'evidenceEvents', 'engagementMinutes']) {
      assert.deepEqual(restored[`${id}/${name}`], original[`${id}/${name}`], `grades/${id}/${name} is exactly as it was`);
    }
  }
  assert.equal((await auth.getUser(GOOGLE_UID)).disabled, false, 'its Google sign-in works again');
});

test('the number held by a third, live student: the plan says so and nothing is combined', { skip: SKIP }, async () => {
  await seedWorld();
  await gradeRef('another.student').set({ sisStudentId: DISTRICT, classId: CLASS, assignedTeacherEmail: TEACHER, status: 'active' });
  const before = await everything();
  const dry = await call({});
  assert.equal(dry.ok, false);
  assert.match(dry.blocking.join(' '), /held by another MathMaster student \(another\.student\)/);
  const refused = await refusal(call({ dryRun: false, planDigest: dry.planDigest }));
  assert.equal(refused?.code, 'failed-precondition');
  assert.match(refused.message, /Nothing was changed/);
  assert.deepEqual(await everything(), before);
  await gradeRef('another.student').delete();
});

// THE NAME (seen live on 2026-12-03). Both kept accounts had no name stored
// anywhere; the retired ones had the student's name only as a Google name.
// After combining, teacher screens showed "Name unavailable".
const NAME_FIELDS = ['firstName', 'lastName', 'displayName'];
const withoutNames = () => Object.fromEntries(NAME_FIELDS.map((name) => [name, FieldValue.delete()]));
const shownToTeachers = async (id) => {
  const { buildTeacherRosterSummaryRow } = await import('../../../functions/shared/studentIdentity.mjs');
  return buildTeacherRosterSummaryRow(id, (await gradeRef(id).get()).data());
};

test('the kept account has no name and the retired one has a Google name: the dry run shows it, the merge carries it, and it can be undone', { skip: SKIP }, async () => {
  await seedWorld();
  await gradeRef(KEEP).update(withoutNames());
  await gradeRef(RETIRE).update({ ...withoutNames(), googleName: 'Jordan Sample' });
  const original = await everything();
  assert.equal((await shownToTeachers(KEEP)).nameMissing, true, 'before: teacher screens have no name for the kept account');

  // The dry run shows the name, and writes nothing.
  const dry = await call({});
  assert.equal(dry.ok, true, dry.blocking.join('\n'));
  assert.deepEqual(dry.nameCarried, {
    fromStudentId: RETIRE, source: 'googleName', displayName: 'Jordan Sample', firstName: 'Jordan', lastName: 'Sample',
    fieldsWritten: ['firstName', 'lastName', 'displayName'],
  });
  assert.deepEqual([dry.keep.name, dry.retire.name], [null, 'Jordan Sample']);
  assert.deepEqual(await everything(), original, 'a dry run writes nothing');

  const done = await call({ dryRun: false, planDigest: dry.planDigest });
  assert.equal(done.combined, true);
  assert.deepEqual(done.nameCarried, dry.nameCarried);

  // The kept account: the fields setStudentName writes, and teacher screens read them.
  const keep = (await gradeRef(KEEP).get()).data();
  assert.deepEqual([keep.firstName, keep.lastName, keep.displayName, keep.nameUpdatedBy], ['Jordan', 'Sample', 'Jordan Sample', ROOT_ADMIN_EMAIL]);
  assert.ok(keep.nameUpdatedAt instanceof Timestamp);
  assert.equal(keep.googleName, undefined, 'the Google identity stays with the retired account');
  const shown = await shownToTeachers(KEEP);
  assert.deepEqual([shown.nameMissing, shown.displayName, shown.firstName, shown.lastName], [false, 'Jordan Sample', 'Jordan', 'Sample']);
  assert.equal((await gradeRef(RETIRE).get()).data().googleName, 'Jordan Sample', 'the retired account is not rewritten');

  // Recorded where the merge's other changes are: its record, its audit entry, its snapshot.
  const mergeRecord = (await db.collection('studentAccountMerges').doc(done.mergeId).get()).data();
  assert.deepEqual(mergeRecord.nameCarried, dry.nameCarried);
  const audit = Object.values((await everything()).adminAuditLog).find((entry) => entry.action === 'student_accounts_combined');
  assert.deepEqual(audit.details.nameCarried, dry.nameCarried);
  const parts = (await db.collection('studentAccountMerges').doc(done.mergeId).collection('parts').orderBy('index').get()).docs.map((entry) => entry.data().text);
  const snapshot = merge.snapshotFromParts(parts, { Timestamp });
  for (const name of [...NAME_FIELDS, 'nameUpdatedAt', 'nameUpdatedBy', 'identityBackfill']) {
    assert.deepEqual(snapshot.keepFieldsBefore[name], { absent: true }, `${name} was not there before`);
  }
  // UNDO_STEPS step 4 takes the name off again.
  const undo = [];
  Object.entries(snapshot.keepFieldsBefore).forEach(([name, entry]) => undo.push(name, entry.absent ? FieldValue.delete() : entry.value));
  await gradeRef(KEEP).update(...undo);
  const undone = (await gradeRef(KEEP).get()).data();
  for (const name of [...NAME_FIELDS, 'nameUpdatedAt', 'nameUpdatedBy']) assert.equal(Object.hasOwn(undone, name), false, `${name} is gone again`);
  assert.equal(undone.sisStudentId, TYPO);
});

test('a name the kept account has is never replaced, and no name anywhere changes nothing', { skip: SKIP }, async () => {
  // Both have a name, and they differ: the kept account's stays.
  await seedWorld();
  await gradeRef(KEEP).update({ ...withoutNames(), googleName: 'Jordan Kept' });
  await gradeRef(RETIRE).update({ firstName: 'Jordan', lastName: 'Retired', displayName: 'Jordan Retired' });
  let dry = await call({});
  assert.equal(dry.nameCarried, null);
  let done = await call({ dryRun: false, planDigest: dry.planDigest });
  assert.equal(done.nameCarried, null);
  let keep = (await gradeRef(KEEP).get()).data();
  assert.equal(keep.googleName, 'Jordan Kept');
  for (const name of [...NAME_FIELDS, 'nameUpdatedAt', 'nameUpdatedBy']) assert.equal(Object.hasOwn(keep, name), false, `${name} is not written`);
  assert.equal((await shownToTeachers(KEEP)).displayName, 'Jordan Kept');

  // Neither has a name: nothing about a name is written.
  await seedWorld();
  await gradeRef(KEEP).update(withoutNames());
  await gradeRef(RETIRE).update(withoutNames());
  dry = await call({});
  assert.equal(dry.nameCarried, null);
  done = await call({ dryRun: false, planDigest: dry.planDigest });
  assert.equal(done.nameCarried, null);
  keep = (await gradeRef(KEEP).get()).data();
  for (const name of [...NAME_FIELDS, 'nameUpdatedAt', 'nameUpdatedBy', 'googleName']) assert.equal(Object.hasOwn(keep, name), false, `${name} is not written`);
  assert.equal((await shownToTeachers(KEEP)).nameMissing, true);
  const mergeRecord = (await db.collection('studentAccountMerges').doc(done.mergeId).get()).data();
  assert.equal(mergeRecord.nameCarried, null);
});

// EVERY ATTEMPT'S ANSWER (captures C1 and C2; the lead's ruling of
// 2026-12-19): combining COPIES the retired account's answer history into the
// kept account, with the attempts of one question put together in time order
// (first, then the latest nine), and leaves the retired records as they are.
// Deleting the retired account then removes its own copies only; deleting the
// kept student removes everything that is theirs.
test('answer history: the kept account gets the combined list; each account\'s deletion removes its own records', { skip: SKIP }, async () => {
  await seedWorld();
  const history = db.collection('studentAnswerHistory');
  await db.recursiveDelete(history);
  const attempt = (submissionId, iso, value) => ({
    attemptNumber: null, occurredAt: Timestamp.fromMillis(Date.parse(iso)), source: 'submission', submissionId,
    response: JSON.stringify({ value }), responseTruncated: false, oversize: false, isCorrect: false, score: 0,
    misconceptionCodes: [], chosenOption: null, hintUsed: false,
  });
  const record = (studentId, extra, attempts) => ({
    schemaVersion: 1, kind: 'assignment', studentId, assignmentId: 'lesson-shared', questionIndex: 0, variantIndex: 0,
    questionId: 'shared-q0', recoverySection: null, itemId: null, pathSessionId: null, questionInstanceId: null,
    schoolYear: '2026-27', attemptsSeen: attempts.length, attempts, overrides: [], combinedFrom: [], reducedAt: null,
    createdAt: Timestamp.now(), updatedAt: Timestamp.now(), ...extra,
  });
  await history.doc(`${RETIRE}__lesson-shared__q0__v0`).set(record(RETIRE, {}, [attempt('r1', '2026-09-01T15:00:00Z', 'x=3'), attempt('r2', '2026-09-01T15:01:00Z', 'x=5')]));
  await history.doc(`${KEEP}__lesson-shared__q0__v0`).set(record(KEEP, {}, [attempt('k1', '2026-10-01T15:00:00Z', 'x=4')]));
  await history.doc(`${RETIRE}__path__ps-1__qi-1`).set(record(RETIRE, { kind: 'path', assignmentId: null, questionIndex: null, variantIndex: null, pathSessionId: 'ps-1', questionInstanceId: 'qi-1' }, [attempt('p1', '2026-09-02T15:00:00Z', '7')]));
  // Someone else's record, which nothing here may touch.
  await history.doc('someone.else__lesson-shared__q0__v0').set(record('someone.else', {}, [attempt('o1', '2026-09-01T15:00:00Z', 'x=1')]));

  const dry = await call({});
  const done = await call({ dryRun: false, planDigest: dry.planDigest });
  assert.equal(done.combined, true);
  assert.deepEqual(done.afterCommit.answerHistory, { copied: 2, alreadyCopied: 0 });
  const kept = (await history.doc(`${KEEP}__lesson-shared__q0__v0`).get()).data();
  assert.deepEqual(kept.attempts.map((entry) => entry.submissionId), ['r1', 'r2', 'k1'], 'the earliest attempt first');
  assert.equal(kept.attemptsSeen, 3);
  assert.deepEqual(kept.combinedFrom, [RETIRE]);
  assert.equal((await history.doc(`${KEEP}__path__ps-1__qi-1`).get()).data().studentId, KEEP, 'My Math Path history is copied too');
  assert.equal((await history.doc(`${RETIRE}__lesson-shared__q0__v0`).get()).data().attempts.length, 2, 'the retired record is left as it is');

  // Running Combine again copies nothing twice.
  const again = await call({ dryRun: false, planDigest: dry.planDigest });
  assert.equal(again.alreadyCombined, true);
  assert.deepEqual(again.afterCommit.answerHistory, { copied: 0, alreadyCopied: 2 });
  assert.equal((await history.doc(`${KEEP}__lesson-shared__q0__v0`).get()).data().attempts.length, 3);

  const ids = async () => (await history.get()).docs.map((entry) => entry.id).sort();
  await fns.permanentlyDeleteStudent.run(rootRequest({ studentId: RETIRE, confirmation: `DELETE ${RETIRE}` }));
  assert.deepEqual(await ids(), [`${KEEP}__lesson-shared__q0__v0`, `${KEEP}__path__ps-1__qi-1`, 'someone.else__lesson-shared__q0__v0'], 'deleting the retired account removes its own copies only');
  await fns.permanentlyDeleteStudent.run(rootRequest({ studentId: KEEP, confirmation: `DELETE ${KEEP}` }));
  assert.deepEqual(await ids(), ['someone.else__lesson-shared__q0__v0'], 'deleting the kept student removes everything of theirs');
});

test('the class a student leaves is kept with its times, and two moves at once both keep theirs (Q445)', { skip: SKIP }, async () => {
  await seedWorld();
  const move = (classId) => fns.setStudentClass.run(rootRequest({ studentId: KEEP, classId }));
  const stored = async () => (await gradeRef(KEEP).get()).data();
  await move(RETIRE_CLASS);
  const moved = await stored();
  assert.deepEqual(moved.pastClasses.map((entry) => [entry.classId, entry.from]), [[CLASS, null]]);
  assert.ok(moved.pastClasses[0].to instanceof Timestamp, 'a time in a list is stored as a time');
  assert.ok(moved.pastClasses[0].to.isEqual(moved.classJoinedAt), 'left one class and joined the other at one time');
  await Promise.all([move(null), move(CLASS)]);
  const after = await stored();
  // In either order: each class left is there once, and no entry is lost.
  const left = after.pastClasses.map((entry) => entry.classId);
  assert.deepEqual(left, after.classId === null ? [CLASS, RETIRE_CLASS, CLASS] : [CLASS, RETIRE_CLASS]);
  assert.ok(after.pastClasses[1].from.isEqual(moved.classJoinedAt));
});
