/*
 * "No former teacher access to student records" (the owner, 23 December 2026),
 * when a student's teacher changes: every record moves with them, whatever
 * stops the move part-way. The real callables and the real scheduled job
 * against a real Firestore. Run through npm run test:challenge-finish.
 * Made-up people only.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';

const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run through npm run test:challenge-finish.');
const fns = require('../../functions/index.js');
const admin = require('../../functions/node_modules/firebase-admin');
const { ROOT_ADMIN_EMAIL } = require('../../functions/shared/rolePolicyIdentity.cjs');
const moves = require('../../functions/lib/accessMoves.js');
const { STUDENT_DIRECT_COLLECTIONS } = require('../../functions/lib/admin.js');
const { RECORDS_WITH_READERS, countRecordReaders, sizesOf } = await import('../../scripts/lib/recordReaders.mjs');

const db = admin.firestore();
const RUN = `am${randomUUID().slice(0, 8)}`;
const A = `${RUN}-a@example.test`;
const B = `${RUN}-b@example.test`;
const CLASS_A = `${RUN}-class-a`;
const CLASS_B = `${RUN}-class-b`;
const root = (data) => ({
  auth: { uid: `${RUN}-root`, token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } }, data, rawRequest: { headers: {} },
});
const classFields = (classId, teacher) => ({ name: classId, course: 'algebra1', courseLevel: 'standard', period: 'Period 1', teacherOfRecord: teacher, status: 'active' });

/** Every record a teacher reads by its list, as teacher A's class left it. */
const recordsOf = (studentId) => {
  const context = { studentId, classId: CLASS_A, originClassId: CLASS_A, originTeacherEmail: A, authorizedTeacherEmails: [A] };
  const child = ['supportProfileRevisions', 'supportEvidence', 'supportServiceLog', 'sisGradebookSnapshots', 'attendanceExtensionGrants', 'evidenceEvents', 'scratchpads', 'assignmentOverrideEvents'];
  const byField = ['studentSupportEvents', 'studentSessionSummaries', 'parentContactLogs', 'studentAssignmentOverrides', 'classPointAccounts', 'classPointTransactions', 'classRewardRequests', 'rewardGrants', 'latePassUses'];
  const direct = ['studentMasteryProfiles', 'studentRetentionSchedules', 'studentMasteryHistory', 'studentCcmrPlans'];
  return Object.fromEntries([
    ...child.map((name) => [`grades/${studentId}/${name}/r1`, context]),
    ...byField.map((name) => [`${name}/${studentId}-r1`, { ...context, balance: 7, status: 'pending' }]),
    ...direct.map((name) => [`${name}/${studentId}`, context]),
  ]);
};
// Whose class a record names is part of what it says: a wallet, a grant and a note stay the old class's.
const KEEPS_CLASS = /\/(support\w+|sisGradebookSnapshots|attendanceExtensionGrants)\/|^(classPoint\w+|classRewardRequests|rewardGrants|latePassUses)\//;

const seedStudent = async (name, { classId = CLASS_A, teacher = A } = {}) => {
  const studentId = `${RUN}-${name}`;
  await db.collection('grades').doc(studentId).set({ classId, classPeriod: 'Period 1', assignedTeacherEmail: teacher, status: 'active', gradesByAssignment: {} });
  const batch = db.batch();
  Object.entries(recordsOf(studentId)).forEach(([path, data]) => batch.set(db.doc(path), data));
  await batch.commit();
  return studentId;
};
const readersOf = async (studentId) => {
  const paths = Object.keys(recordsOf(studentId));
  const found = await db.getAll(...paths.map((path) => db.doc(path)));
  return Object.fromEntries(found.map((entry, index) => [paths[index], entry.data()]));
};
const assertAllNamed = async (studentId, list, classId) => {
  for (const [path, data] of Object.entries(await readersOf(studentId))) {
    assert.deepEqual(data.authorizedTeacherEmails, list, path);
    assert.equal(data.originTeacherEmail, A, `${path} keeps where it came from`);
    assert.equal(data.classId, KEEPS_CLASS.test(path) ? CLASS_A : classId, `${path} class`);
    if (KEEPS_CLASS.test(path) && 'balance' in data) assert.equal(data.balance, 7, `${path} balance`);
  }
};
const jobRef = (studentId) => db.collection('accessMoves').doc(studentId);
/** Time passes: the move was `minutes` ago, and its job is due. */
const age = (studentId, minutes) => jobRef(studentId).update({ requestedAtMs: Date.now() - minutes * 60_000, nextAtMs: Date.now() - 1 });
const sweep = () => fns.finishAccessMoves.run({});

/** Every read of `path` fails until the returned function is called. */
const stopAt = (path) => {
  const { collection } = db;
  db.collection = function stopped(name) {
    if (name === path) return { get: async () => { throw new Error('planted stop'); } };
    return collection.call(this, name);
  };
  return () => { db.collection = collection; };
};

before(async () => {
  await Promise.all([A, B].map((email) => db.collection('teacherDirectory').doc(email).set({ email, active: true })));
  await db.collection('classes').doc(CLASS_A).set(classFields(CLASS_A, A));
  await db.collection('classes').doc(CLASS_B).set(classFields(CLASS_B, B));
});

test('moved to another class: every record is the new teacher\'s alone, at once, and the job ends after its second pass', async () => {
  const studentId = await seedStudent('moved');
  const result = await fns.setStudentClass.run(root({ studentId, classId: CLASS_B }));
  assert.equal(result.recordsWaiting, undefined);
  await assertAllNamed(studentId, [B], CLASS_B);

  // The job stays: a write already on its way when they moved may land yet.
  assert.equal((await jobRef(studentId).get()).exists, true);
  await db.doc(`studentSupportEvents/${studentId}-late`).set({ studentId, classId: CLASS_A, originTeacherEmail: A, authorizedTeacherEmails: [A] });
  await age(studentId, 11);
  await sweep();
  assert.deepEqual((await db.doc(`studentSupportEvents/${studentId}-late`).get()).data().authorizedTeacherEmails, [B]);
  assert.equal((await jobRef(studentId).get()).exists, true, 'it found something, so it looks once more');
  await age(studentId, 21);
  await sweep();
  assert.equal((await jobRef(studentId).get()).exists, false, 'nothing left');
});

test('one student\'s move that stops part-way: the call succeeds, says so, and the job finishes it', async () => {
  const studentId = await seedStudent('stopped');
  const go = stopAt(`grades/${studentId}/evidenceEvents`);
  let result;
  try { result = await fns.setStudentClass.run(root({ studentId, classId: CLASS_B })); } finally { go(); }
  assert.equal(result.classId, CLASS_B);
  assert.equal(result.recordsWaiting, 1);
  await jobRef(studentId).update({ nextAtMs: Date.now() - 1 });
  await sweep();
  await assertAllNamed(studentId, [B], CLASS_B);
});

test('taken out of every class: nobody but an administrator', async () => {
  const studentId = await seedStudent('out');
  await fns.setStudentClass.run(root({ studentId, classId: null }));
  await assertAllNamed(studentId, [], null);
});

test('a second pass leaves alone what the new teacher has made since, and removes what the old one left', async () => {
  const studentId = await seedStudent('path');
  const recommendation = db.doc(`studentPathInterventions/${studentId}`);
  await recommendation.set({ studentId, classId: CLASS_A, createdAt: Date.now() - 1000 });
  await fns.setStudentClass.run(root({ studentId, classId: CLASS_B }));
  assert.equal((await recommendation.get()).exists, false);
  await recommendation.set({ studentId, classId: CLASS_B, createdAt: Date.now() + 1000 });
  await age(studentId, 11);
  await sweep();
  assert.equal((await recommendation.get()).exists, true);
});

test('a class handed over stops at one student: the others move, and the scheduled job finishes that one', async () => {
  const classId = `${RUN}-handover`;
  await db.collection('classes').doc(classId).set(classFields(classId, A));
  const students = [];
  for (const name of ['h1', 'h2', 'h3']) students.push(await seedStudent(name, { classId })); // eslint-disable-line no-await-in-loop
  const go = stopAt(`grades/${students[1]}/evidenceEvents`);
  let saved;
  try { saved = await fns.saveClass.run(root({ classId, ...classFields(classId, B) })); } finally { go(); }
  assert.equal(saved.rostersUpdated, 3);
  assert.equal(saved.recordsWaiting, 1, 'and the administrator is told');
  await assertAllNamed(students[0], [B], classId);
  await assertAllNamed(students[2], [B], classId);
  assert.deepEqual((await db.doc(`grades/${students[1]}/evidenceEvents/r1`).get()).data().authorizedTeacherEmails, [A], 'the planted stop worked');
  const job = (await jobRef(students[1]).get()).data();
  assert.equal(job.attempts, 1);
  assert.ok(job.nextAtMs > Date.now(), 'tried again later, not at once');
  await jobRef(students[1]).update({ nextAtMs: Date.now() - 1 });
  await sweep();
  await assertAllNamed(students[1], [B], classId);
});

test('moved again while the first move is being finished: the last teacher is the one named', async () => {
  const studentId = await seedStudent('twice');
  await fns.setStudentClass.run(root({ studentId, classId: CLASS_B }));
  // The student comes back to A between this pass's rewrite and its settling.
  const outcome = await moves.runAccessMove(db, studentId, {
    rewrite: async () => { await db.collection('grades').doc(studentId).update({ classId: CLASS_A, assignedTeacherEmail: A }); return {}; },
    clock: () => Date.now() + 60 * 60_000,
  });
  assert.equal(outcome.outcome, 'again', 'not done: the roster changed under it');
  await jobRef(studentId).update({ nextAtMs: Date.now() - 1 });
  await sweep();
  await assertAllNamed(studentId, [A], CLASS_A);

  // A newer move's job is not the older pass's to remove.
  const older = await moves.runAccessMove(db, studentId, {
    rewrite: async () => { await jobRef(studentId).update({ moveId: 'newer' }); return {}; }, clock: () => Date.now() + 60 * 60_000,
  });
  assert.equal(older.outcome, 'superseded');
  assert.equal((await jobRef(studentId).get()).exists, true);
});

test('a teacher named without a class: refused for a student in one, and moves every record of a student in none', async () => {
  const inClass = await seedStudent('in-class');
  await assert.rejects(fns.assignStudentToTeacher.run(root({ studentId: inClass, teacherEmail: B })), (error) => error.code === 'failed-precondition' && /the class sets their teacher/.test(error.message));
  assert.equal((await db.collection('grades').doc(inClass).get()).data().assignedTeacherEmail, A);
  await assertAllNamed(inClass, [A], CLASS_A);

  const alone = await seedStudent('alone', { classId: null });
  const question = db.doc(`askTeacherQuestions/${alone}-q`);
  await question.set({ studentId: alone, status: 'open', teacherEmail: A, classId: null });
  await fns.assignStudentToTeacher.run(root({ studentId: alone, teacherEmail: B }));
  await assertAllNamed(alone, [B], null);
  assert.equal((await question.get()).data().teacherEmail, B, 'the waiting question goes with them');
});

test('a combined account has no teacher, whatever class its row still names', async () => {
  const studentId = await seedStudent('combined');
  await db.collection('grades').doc(studentId).update({ mergedInto: `${RUN}-kept` });
  const batch = db.batch();
  moves.queueAccessMoves(batch, db, [studentId], { stamp: (_ref, data) => data, nowMs: Date.now() - 120_000 });
  await batch.commit();
  await sweep();
  await assertAllNamed(studentId, [], null);
});

test('a student deleted before their job runs: the job ends and nothing of theirs comes back', async () => {
  const studentId = `${RUN}-deleted`;
  await jobRef(studentId).set({ studentId, moveId: 'm', requestedAtMs: Date.now() - 60_000, nextAtMs: Date.now() - 1, attempts: 0 });
  await sweep();
  assert.equal((await jobRef(studentId).get()).exists, false);
  assert.equal((await db.collection('grades').doc(studentId).get()).exists, false);
  assert.ok(STUDENT_DIRECT_COLLECTIONS.includes('accessMoves'), 'and a permanent delete erases it');
});

test('the scheduled job takes due jobs only, and only its own district\'s when the walks are scoped', async () => {
  const at = Date.now();
  const job = (name, extra) => jobRef(`${RUN}-${name}`).set({ studentId: `${RUN}-${name}`, moveId: name, requestedAtMs: at, nextAtMs: at + 5000, attempts: 0, ...extra });
  // A district nobody else has, so the other files' jobs in this emulator are not counted.
  await job('due', { district: RUN });
  await job('later', { district: RUN, nextAtMs: at + 60_000 });
  await job('elsewhere', { district: 'another' });
  assert.deepEqual(await moves.dueAccessMoves(db, { nowMs: at + 5000, walkDistrict: RUN }), [`${RUN}-due`]);
  const every = await moves.dueAccessMoves(db, { nowMs: at + 5000 });
  assert.ok(every.includes(`${RUN}-due`) && every.includes(`${RUN}-elsewhere`) && !every.includes(`${RUN}-later`));
  await Promise.all(['due', 'later', 'elsewhere'].map((name) => jobRef(`${RUN}-${name}`).delete()));
});

after(async () => {
  const students = (await db.collection('grades').where(admin.firestore.FieldPath.documentId(), '>=', RUN).where(admin.firestore.FieldPath.documentId(), '<', `${RUN}~`).get()).docs;
  for (const { id } of students) {
    // eslint-disable-next-line no-await-in-loop
    await Promise.all([...Object.keys(recordsOf(id)).map((path) => db.doc(path).delete()), jobRef(id).delete(), db.recursiveDelete(db.collection('grades').doc(id))]);
  }
});

test('the operator\'s count (scripts/report-record-readers.mjs) finds a student whose records were left behind, and nothing once the job has run', async () => {
  const studentId = await seedStudent('left-behind');
  const row = db.collection('grades').doc(studentId);
  // As stored before this rule: the roster names teacher B's class, the records still name A, and no job is waiting.
  await row.set({ classId: CLASS_B, assignedTeacherEmail: B }, { merge: true });
  // The count reads whole collections, and other tests write to them meanwhile: it runs on a copy of this student alone.
  const apart = admin.initializeApp({ projectId: `${process.env.GCLOUD_PROJECT}-count` }, RUN);
  const copy = apart.firestore();
  const counted = async () => {
    const records = { [row.path]: (await row.get()).data(), [`classes/${CLASS_B}`]: classFields(CLASS_B, B), ...await readersOf(studentId) };
    for (const [path, data] of Object.entries(records)) await copy.doc(path).set(data);
    const report = await countRecordReaders(copy, { pageSize: 1 });
    for (const [path, data] of Object.entries(records)) assert.deepEqual((await copy.doc(path).get()).data(), data, `counting changed ${path}`);
    return report;
  };
  const each = (counts) => Object.fromEntries(RECORDS_WITH_READERS.map(({ name }) => [
    name, { scanned: 1, right: 0, toChange: 0, toEmpty: 0, noList: 0, noRosterRow: 0, unreadable: 0, ...counts },
  ]));
  try {
    assert.deepEqual(await counted(), { students: 1, readByAnother: 1, toRewrite: 1, collections: each({ toChange: 1 }) });
    const sizes = await sizesOf(copy);
    assert.deepEqual(sizes, Object.fromEntries(['grades', 'classes', ...RECORDS_WITH_READERS.map(({ name }) => name)].map((name) => [name, 1])));

    await jobRef(studentId).set({ studentId, moveId: `${RUN}-by-hand`, requestedAtMs: Date.now(), nextAtMs: Date.now() - 1, attempts: 0 });
    await sweep();
    assert.deepEqual(await counted(), { students: 1, readByAnother: 0, toRewrite: 0, collections: each({ right: 1 }) });
  } finally {
    await apart.delete();
  }
});
