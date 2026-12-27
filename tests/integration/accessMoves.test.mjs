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
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import { seedCurrentDistrictRecord } from './support/currentDistrictRecord.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run through npm run test:challenge-finish.');
const fns = require('../../functions/index.js');
const admin = require('../../functions/node_modules/firebase-admin');
const moves = require('../../functions/lib/accessMoves.js');
const { STUDENT_DIRECT_COLLECTIONS } = require('../../functions/lib/admin.js');
const { RECORDS_WITH_READERS, countRecordReaders, sizesOf } = await import('../../scripts/lib/recordReaders.mjs');
const { applyRewrite, planRewrite } = await import('../../scripts/lib/recordReadersRewrite.mjs');

const db = admin.firestore();
const RUN = `am${randomUUID().slice(0, 8)}`;
const A = `${RUN}-a@example.test`;
const B = `${RUN}-b@example.test`;
const CLASS_A = `${RUN}-class-a`;
const CLASS_B = `${RUN}-class-b`;
// A job written by hand here carries its district, as every job the server queues does: the scheduled job's walk is
// scoped by district (scopeJobWalks) and does not find one without.
const LABEL = Object.freeze({ [DISTRICT_FIELD]: resolveDistrictProfile().id });
const root = (data) => ({
  auth: { uid: `${RUN}-root`, token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } }, data, rawRequest: { headers: {} },
});
const classFields = (classId, teacher) => ({ name: classId, course: 'algebra1', courseLevel: 'standard', period: 'Period 1', teacherOfRecord: teacher, status: 'active' });

/** Every record a teacher reads by its list, as teacher A's class left it. */
const recordsOf = (studentId) => {
  const context = { studentId, classId: CLASS_A, originClassId: CLASS_A, originTeacherEmail: A, authorizedTeacherEmails: [A] };
  const child = ['supportProfileRevisions', 'supportEvidence', 'supportServiceLog', 'sisGradebookSnapshots', 'attendanceExtensionGrants', 'evidenceEvents', 'heldEvidenceEvents', 'scratchpads', 'assignmentOverrideEvents'];
  const byField = ['studentSupportEvents', 'studentSessionSummaries', 'parentContactLogs', 'studentAssignmentOverrides', 'classPointAccounts', 'classPointTransactions', 'classRewardRequests', 'rewardGrants', 'latePassUses'];
  const direct = ['studentMasteryProfiles', 'studentRetentionSchedules', 'studentMasteryHistory', 'studentCcmrPlans'];
  return Object.fromEntries([
    ...child.map((name) => [`grades/${studentId}/${name}/r1`, context]),
    ...byField.map((name) => [`${name}/${studentId}-r1`, { ...context, balance: 7, status: 'pending' }]),
    ...direct.map((name) => [`${name}/${studentId}`, context]),
    // Answered: a waiting one is moved the same way.
    [`askTeacherQuestions/${studentId}-r1`, { studentId, classId: CLASS_A, teacherEmail: A, status: 'answered', answeredBy: A }],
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
    if (path.startsWith('askTeacherQuestions/')) {
      assert.deepEqual([data.teacherEmail, data.classId, data.answeredBy], [list[0] ?? null, classId, A], path);
      continue;
    }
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
  // The scheduled job runs for the districts the records name (release R7).
  await seedCurrentDistrictRecord(db);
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

test('a pass that finds nothing to change within ten minutes of the move keeps the job, so a record written late is still put right', async () => {
  const studentId = await seedStudent('quiet');
  await fns.setStudentClass.run(root({ studentId, classId: CLASS_B }));
  await age(studentId, 5);
  await sweep();
  assert.equal((await jobRef(studentId).get()).exists, true, 'nothing left to change, and it waits all the same');
  // Already on its way when the student moved, and only now written.
  const late = db.doc(`latePassUses/${studentId}-late`);
  await late.set({ studentId, classId: CLASS_A, originTeacherEmail: A, authorizedTeacherEmails: [A] });
  await age(studentId, 11);
  await sweep();
  assert.deepEqual((await late.get()).data().authorizedTeacherEmails, [B]);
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

test('a real move over the operator\'s waiting job is a real move: the old teacher\'s recommendation goes, and of the old job only its teachers stay', async () => {
  const studentId = await seedStudent('rewrite-then-move');
  const recommendation = db.doc(`studentPathInterventions/${studentId}`);
  await recommendation.set({ studentId, classId: CLASS_A, createdAt: Date.now() - 1000 });
  const waiting = { ...moves.accessMoveJob(studentId, { nowMs: Date.now() - 60_000, keepRecommendation: true }), attempts: 3, taughtBy: [A] };
  await jobRef(studentId).set(waiting);
  const go = stopAt(`grades/${studentId}/evidenceEvents`);
  try { await fns.setStudentClass.run(root({ studentId, classId: CLASS_B })); } finally { go(); }
  const job = (await jobRef(studentId).get()).data();
  assert.deepEqual(Object.keys(job).filter((name) => name !== 'district').sort(), ['attempts', 'moveId', 'nextAtMs', 'requestedAtMs', 'studentId', 'taughtBy']);
  assert.notEqual(job.moveId, waiting.moveId);
  assert.ok(job.requestedAtMs > waiting.requestedAtMs);
  assert.equal(job.attempts, 1, 'this move\'s own first try, which the planted stop failed');
  assert.deepEqual(job.taughtBy.toSorted(), [A, B].sort());
  assert.equal((await recommendation.get()).exists, true, 'the pass was stopped before it');
  await jobRef(studentId).update({ nextAtMs: Date.now() - 1 });
  await sweep();
  assert.equal((await recommendation.get()).exists, false);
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
  assert.deepEqual(job.taughtBy, [B], 'the class\'s new teacher is on the job');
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
  moves.queueAccessMoves(batch, db, [studentId], { stamp: (_ref, data) => ({ ...data, ...LABEL }), nowMs: Date.now() - 120_000 });
  await batch.commit();
  await sweep();
  await assertAllNamed(studentId, [], null);
});

test('a student deleted before their job runs: the job ends and nothing of theirs comes back', async () => {
  const studentId = `${RUN}-deleted`;
  await jobRef(studentId).set({ studentId, moveId: 'm', requestedAtMs: Date.now() - 60_000, nextAtMs: Date.now() - 1, attempts: 0, ...LABEL });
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

test('an administrator puts right something in the class a student has left: it is their teacher now who reads it', async () => {
  const studentId = await seedStudent('undo');
  const asA = (data) => ({ auth: { uid: `${RUN}-ta`, token: { role: 'teacher', email: A, email_verified: true } }, data, rawRequest: { headers: {} } });
  await db.doc(`classPointAccounts/${studentId}-r1`).delete();
  const award = await fns.awardClassPoints.run(asA({ studentId, classId: CLASS_A, amount: 2, reasonCode: 'participation', requestId: `${RUN}-award` }));
  await db.doc(`rewardGrants/${studentId}-spent`).set({ studentId, classId: CLASS_A, rewardCode: 'practicePass', status: 'redeemed', originTeacherEmail: A, authorizedTeacherEmails: [A], source: { type: 'teacher' } });
  await db.doc(`classPointRewardRedemptions/${studentId}-pass`).set({ studentId, classId: CLASS_A, assignmentId: 'a1', status: 'redeemed', paidWith: 'pass', grantId: `${studentId}-spent` });
  await db.doc(`classPointRewardRedemptions/${studentId}-points`).set({ studentId, classId: CLASS_A, assignmentId: 'a2', status: 'redeemed', paidWith: 'classPoints', amount: 5 });
  await db.doc(`latePassUses/${studentId}-use`).set({ studentId, classId: CLASS_A, assignmentId: 'a1', status: 'redeemed', grantId: `${studentId}-spent`, originTeacherEmail: A, authorizedTeacherEmails: [A] });
  await fns.setStudentClass.run(root({ studentId, classId: CLASS_B }));

  const reversed = await fns.reverseClassPointAward.run(root({ transactionId: award.transactionId, reason: 'By mistake.', requestId: `${RUN}-reverse` }));
  assert.deepEqual(reversed.account.authorizedTeacherEmails, [B]);
  assert.deepEqual(reversed.transaction.authorizedTeacherEmails, [B]);
  await fns.undoPracticePassRedemption.run(root({ redemptionId: `${studentId}-pass`, reason: 'By mistake.' }));
  await fns.undoPracticePassRedemption.run(root({ redemptionId: `${studentId}-points`, reason: 'By mistake.' }));
  await fns.undoLatePassUse.run(root({ useId: `${studentId}-use`, reason: 'By mistake.' }));
  let seen = 0;
  for (const name of ['classPointAccounts', 'classPointTransactions', 'rewardGrants', 'latePassUses']) {
    for (const entry of (await db.collection(name).where('studentId', '==', studentId).get()).docs) {
      seen += 1;
      assert.deepEqual(entry.data().authorizedTeacherEmails, [B], entry.ref.path);
    }
  }
  assert.ok(seen >= 9, `the undos wrote their records (${seen})`);
});

test('a zero an administrator gives is on record for the student\'s teacher', async () => {
  const studentId = await seedStudent('zero', { classId: CLASS_B, teacher: B });
  const assignmentId = `${RUN}-zero-work`;
  await db.collection('assignments').doc(assignmentId).set({ title: 'Work', questions: [{ prompt: '1' }] });
  const zero = { studentId, assignmentId, action: 'issueZero', reasonCode: 'cellPhoneUse', academicIntegrityConsequence: { scope: 'assignment', incidentReason: 'cellPhoneUse', participantRole: 'individual', teacherConfirmed: true } };
  await fns.overrideStudentAssignmentGrade.run(root(zero));
  const events = (await db.collection('studentSupportEvents').where('studentId', '==', studentId).get()).docs.map((entry) => entry.data()).filter((entry) => entry.assignmentId === assignmentId);
  assert.deepEqual(events.map((entry) => entry.kind).sort(), ['academicIntegrityIncident', 'parentFollowUp']);
  events.forEach((entry) => {
    assert.deepEqual(entry.authorizedTeacherEmails, [B]);
    assert.equal(entry.createdByEmail, ROOT_ADMIN_EMAIL, 'who gave it');
  });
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

    await jobRef(studentId).set({ studentId, moveId: `${RUN}-by-hand`, requestedAtMs: Date.now(), nextAtMs: Date.now() - 1, attempts: 0, ...LABEL });
    await sweep();
    assert.deepEqual(await counted(), { students: 1, readByAnother: 0, toRewrite: 0, collections: each({ right: 1 }) });
  } finally {
    await apart.delete();
  }
});

/** Every document of a database, by its path. */
const everything = async (database) => {
  const found = {};
  const walk = async (collection) => {
    for (const ref of await collection.listDocuments()) {
      const entry = await ref.get();
      if (entry.exists) found[ref.path] = entry.data();
      for (const child of await ref.listCollections()) await walk(child);
    }
  };
  for (const collection of await database.listCollections()) await walk(collection);
  return found;
};

test('the rewrite of stored lists, as an operator types it: a plan, a named yes, the server\'s own job for each student, and nobody for those off the roster', async () => {
  const project = `demo-${RUN}`;
  const apart = admin.initializeApp({ projectId: project }, project);
  const store = apart.firestore();
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'record-readers-'));
  const run = (...args) => spawnSync(process.execPath, ['scripts/rewrite-record-readers.mjs', '--project', project, ...args], {
    cwd: path.resolve(import.meta.dirname, '../..'), encoding: 'utf8', env: { PATH: process.env.PATH, HOME: process.env.HOME, FIRESTORE_EMULATOR_HOST: process.env.FIRESTORE_EMULATOR_HOST },
  });
  const execute = (plan, out, ...more) => run('--confirm-project', project, '--execute', '--plan', plan, '--operator', 'A Made-up Operator', '--out', path.join(work, out), '--i-understand-this-rewrites-readers', ...more);
  const planOf = (result) => { assert.equal(result.status, 0, result.stderr); return result.stdout.match(/Plan code: ([0-9a-f]{16})\./)[1]; };
  const seed = async (studentId, row) => {
    const records = { ...recordsOf(studentId), ...(row ? { [`grades/${studentId}`]: row } : {}) };
    for (const [where, data] of Object.entries(records)) await store.doc(where).set(data);
  };
  try {
    await store.doc(`classes/${CLASS_A}`).set(classFields(CLASS_A, A));
    await store.doc(`classes/${CLASS_B}`).set(classFields(CLASS_B, B));
    await seed('left-behind', { classId: CLASS_B, assignedTeacherEmail: B });
    await seed('waiting', { classId: CLASS_B, assignedTeacherEmail: B });
    await seed('settled', { classId: CLASS_A, assignedTeacherEmail: A });
    await seed('gone', null);
    // A teacher change made since the release has its own job, which this must not replace.
    const ownJob = { studentId: 'waiting', moveId: 'their-own', requestedAtMs: 1, nextAtMs: 2, attempts: 0 };
    await store.doc('accessMoves/waiting').set(ownJob);
    await store.doc('studentPathInterventions/left-behind').set({ studentId: 'left-behind', createdAt: 5 });
    const before = await everything(store);

    const dry = run();
    const plan = planOf(dry);
    assert.match(dry.stdout, /Records of students no longer on the roster that still name a teacher: 23\./);
    assert.match(dry.stdout, /Would queue the move job for 2 students and set 23 records/);
    assert.doesNotMatch(dry.stdout, /left-behind|settled|gone|@|class-/, 'numbers only');

    // Not without the whole yes, not with another plan, not once something has changed.
    assert.equal(run('--execute', '--plan', plan).status, 2);
    const other = execute('0123456789abcdef', 'other');
    assert.equal(other.status, 1);
    assert.match(other.stderr, /is not what that plan code names/);
    assert.deepEqual(await everything(store), before);
    await store.doc('grades/settled').update({ classId: CLASS_B });
    assert.equal(execute(plan, 'changed').status, 1, 'a student moved since the plan');
    await store.doc('grades/settled').update({ classId: CLASS_A });
    assert.deepEqual(await everything(store), before, 'nothing was written by any of them');
    assert.deepEqual(fs.readdirSync(work), []);

    const done = execute(plan, 'done');
    assert.equal(done.status, 0, done.stderr);
    const after = await everything(store);
    const { 'accessMoves/left-behind': job, ...rest } = after;
    const gone = new Set(Object.keys(recordsOf('gone')));
    assert.deepEqual(rest, Object.fromEntries(Object.entries(before).map(([where, data]) => [where, gone.has(where) ? { ...data, ...(where.startsWith('askTeacherQuestions/') ? { teacherEmail: null } : { authorizedTeacherEmails: [] }) } : data])), 'one job, and the lists of the student off the roster; nothing else');
    assert.equal(job.keepRecommendation, true);
    assert.match(done.stdout, /Queued 1 students' jobs \(1 were already waiting, 0 left the roster since\)\. Set 23 records to nobody\./);
    const receiptText = fs.readFileSync(path.join(work, 'done', 'record-readers-receipt.json'), 'utf8');
    const receipt = JSON.parse(receiptText);
    assert.equal(receipt.status, 'done');
    assert.equal(receipt.before.collections.latePassUses.noRosterRow, 1);
    assert.equal(receipt.after.collections.latePassUses.noRosterRow, 0);
    assert.equal(receipt.jobsWaiting, 2);
    assert.doesNotMatch(receiptText, /left-behind|settled|gone|@|class-/);

    // Twice: the same jobs, and nothing new.
    const again = execute(planOf(run()), 'again');
    assert.match(again.stdout, /Queued 0 students' jobs \(2 were already waiting/);
    assert.deepEqual(await everything(store), after);

    // A plan is one project's, and what changed after it was made is left alone.
    assert.notEqual((await planRewrite(store, { project: 'demo-another' })).code, (await planRewrite(store, { project })).code);
    const late = await applyRewrite(store, { students: ['gone'], offRoster: [`grades/settled/evidenceEvents/r1`, 'latePassUses/settled-r1', 'studentCcmrPlans/settled', 'latePassUses/deleted-since'] });
    assert.deepEqual(late, { queued: 0, alreadyWaiting: 0, leftSince: 1, emptied: 0 }, 'a student back on the roster keeps their teacher');
    assert.deepEqual(await everything(store), after);

    // A ROSTER ROW THAT NAMES NO DISTRICT (release R5): its job is the one known district's while one is known, as
    // the run above queued them; once a second district's record is active the run stops, and nothing is queued.
    const unlabelled = store.collection('grades').doc('names-no-district');
    await unlabelled.set({ studentId: 'names-no-district', assignedTeacherEmail: B });
    try {
      await store.doc('districts/a-second-district').set({ status: 'active' });
      await assert.rejects(applyRewrite(store, { students: ['names-no-district'], offRoster: [] }), { message: 'This account is not assigned to a district.' });
      assert.equal((await store.doc('accessMoves/names-no-district').get()).exists, false, 'refused: no job');
      await store.doc('districts/a-second-district').delete();
      assert.deepEqual(await applyRewrite(store, { students: ['names-no-district'], offRoster: [] }), { queued: 1, alreadyWaiting: 0, leftSince: 0, emptied: 0 });
      assert.equal((await store.doc('accessMoves/names-no-district').get()).data()[DISTRICT_FIELD], resolveDistrictProfile().id, 'one district known: the job is its');
    } finally {
      await Promise.all([store.doc('districts/a-second-district').delete(), unlabelled.delete(), store.doc('accessMoves/names-no-district').delete()]);
    }

    // THE JOB IT QUEUED, run by the server: every record is the current teacher's, and the recommendation stays.
    const studentId = await seedStudent('repaired');
    await db.collection('grades').doc(studentId).set({ classId: CLASS_B, assignedTeacherEmail: B }, { merge: true });
    const recommendation = db.doc(`studentPathInterventions/${studentId}`);
    await recommendation.set({ studentId, classId: CLASS_B, createdAt: Date.now() - 1000 });
    await jobRef(studentId).set({ ...job, studentId });
    await age(studentId, 0);
    await sweep();
    await assertAllNamed(studentId, [B], CLASS_B);
    assert.equal((await recommendation.get()).exists, true, 'nobody moved: it stays');
    // A real move while that job waits is a real move.
    await fns.setStudentClass.run(root({ studentId, classId: CLASS_A }));
    assert.equal((await jobRef(studentId).get()).data().keepRecommendation, undefined);
    assert.equal((await recommendation.get()).exists, false);
  } finally {
    await apart.delete();
    fs.rmSync(work, { recursive: true, force: true });
  }
});
