// REPAIRCOLLAPSEDQUESTIONS: ONE CALL, ONE TRANSACTION, AGAINST REAL FIRESTORE.
//
// HOW TO RUN:
//   firebase emulators:exec --only firestore --project demo-collapsed-repair \
//     --config tests/browser/emulator/firebase.json \
//     "node --import ./tests/integration/support/emulatorTransactions.mjs --test tests/integration/repairCollapsedQuestions.test.mjs"
// (`npm run test:challenge-finish` globs tests/integration/*.test.mjs and runs this file too.)
//
// The real exported callable proves:
//   * on a lesson two teachers share, the teacher of one class runs it and the
//     question is restored for the whole lesson: every student of the lesson's
//     classes with work on it has that one record emptied and nothing else of
//     theirs moved, the derived Classwork summary is dropped, a grade
//     reconciliation is asked for, the lesson's revision moves, the record of
//     who, when and how many is on the lesson (a sign-in id, no address), and a
//     copy of what was emptied is kept under each student;
//   * the lesson, the records, the record of the run and the copies are all
//     written or none is;
//   * it is refused, and nothing is written, for: a teacher of none of its
//     classes, a teacher of only an archived class, a student, a healthy
//     lesson, a Library record, a course Test, a source of another district, a
//     source that is gone, more students than one safe repair holds; and a
//     second run finds nothing collapsed.
//
// THE WAY BACK (scripts/lib/questionRepairRestore.mjs, the work of scripts/restore-question-repair-copies.mjs):
//   * its dry run writes nothing; told to write, it puts each student's kept records back, with the Classwork
//     summary the repair dropped, marks the copy, and writes one audit entry; a second run does nothing;
//   * a student who has answered a repaired question since is left exactly as they are;
//   * a record stored split is put back in both places;
//   * an unknown event, a missing lesson, or no operator's name: refused, nothing written.
//
// Every id starts with `cqr-`.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';

import { db, fns, refusal, repo, studentRequest, teacherRequest } from './canonicalPersistenceHarness.mjs';

import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { emptyQuestionRecord } from '../../functions/shared/attemptPolicy.mjs';
import { RUN_AUDIT_ACTION, RestoreRefused, countLines, restoreRepairCopies } from '../../scripts/lib/questionRepairRestore.mjs';
import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';

const require = createRequire(import.meta.url);
const { gradeEntryStorage, splitPolicy, writeSplitTracker } = require(path.join(repo, 'functions/lib/gradeDetailStore.js'));
const { FieldPath, FieldValue } = require(path.join(repo, 'functions/node_modules/firebase-admin')).firestore;

const P = 'cqr-';
const T1 = 'cqr.one@desotoisd.org';
const T2 = 'cqr.two@desotoisd.org';
const T3 = 'cqr.three@desotoisd.org';

const workflow = [{ id: 'table', kind: 'table' }, { id: 'plot', kind: 'plot' }];
const intact = { questionId: 'g1', type: 'functionGraph', prompt: 'Graph y = 2x + 1.', studentActions: ['plot'], workflow, functionSpec: { type: 'linear', m: 2, b: 1 } };
const collapsed = { questionId: 'g1', type: 'functionGraph', prompt: 'Graph y = 2x + 1.', studentActions: ['plot'], studentChoosesX: true, functionSpec: { type: 'linear', m: 1, b: 0 }, teacherExcluded: false };
const plain = (questionId) => ({ questionId, type: 'literal', prompt: `What is ${questionId}?`, answer: '4', acceptedAnswers: ['4'] });
const answered = (detail) => ({ status: 'correct', attemptCount: 1, totalAttempts: 1, variantIndex: 0, timeSpent: 30, lastAttemptAt: '2026-12-01T15:00:00.000Z', questionDetails: detail, lastResponseKey: detail, stepGrades: [], partialCredit: 1, bestPartialCredit: 1, algebraState: null });

/** A lesson of two sections (the collapsed question is number 1), its source, two classes and their students. */
async function seed(name, { lesson = {}, source = {}, classes = null, students = null } = {}) {
  const id = (suffix) => `${P}${name}-${suffix}`;
  const classA = id('class-a');
  const classB = id('class-b');
  const lessonId = id('lesson');
  const sourceId = id('source');
  const batch = db.batch();
  const classRecords = classes || { [classA]: { teacherOfRecord: T1 }, [classB]: { teacherOfRecord: T2 } };
  Object.entries(classRecords).forEach(([classId, record]) => batch.set(db.collection('classes').doc(classId), { name: classId, period: classId, status: 'active', ...record }));
  batch.set(db.collection('assignments').doc(lessonId), {
    schemaVersion: 5, title: 'Lines', assignedClassIds: Object.keys(classRecords), assignmentRevision: 3, dueAt: '2027-01-15T00:00:00.000Z',
    sections: [
      { id: 'warm', role: 'warmup', title: 'Warm-up', questions: [plain('w1')] },
      { id: 'prac', role: 'practice', title: 'Practice', questions: [collapsed, plain('p2')] },
    ],
    ...lesson,
  });
  batch.set(db.collection('assignments').doc(sourceId), {
    schemaVersion: 5, title: 'Lines', assignedClassIds: [], sections: [{ id: 'all', role: 'classwork', title: 'All', questions: [plain('w1'), intact, plain('p2')] }], ...source,
  });
  const studentRecords = students || {
    [id('s-a')]: { classId: classA, gradesByAssignment: { [lessonId]: { 0: answered('w'), 1: answered('y=x'), 2: answered('p') }, other: { 0: answered('o') } }, classworkGradesByAssignment: { [lessonId]: { percent: 100 }, other: { percent: 50 } } },
    [id('s-b')]: { classId: classB, gradesByAssignment: { [lessonId]: { 1: answered('y=x+0') } } },
    [id('s-c')]: { classId: classB, gradesByAssignment: { other: { 0: answered('o') } } },
    [id('s-d')]: { classId: id('class-elsewhere'), gradesByAssignment: { [lessonId]: { 1: answered('moved') } } },
  };
  Object.entries(studentRecords).forEach(([studentId, record]) => batch.set(db.collection('grades').doc(studentId), { studentId, classPeriod: 'none', ...record }));
  await batch.commit();
  return { id, lessonId, sourceId, classA, classB };
}

const call = (request) => fns.repairCollapsedQuestions.run(request);
const data = (world) => ({ assignmentId: world.lessonId, sourceAssignmentId: world.sourceId });

/** Everything a repair could write for this world, as stored now. */
async function stored(world) {
  const out = {};
  const lesson = await db.collection('assignments').doc(world.lessonId).get();
  out.lesson = lesson.data();
  out.source = (await db.collection('assignments').doc(world.sourceId).get()).data() || null;
  const grades = await db.collection('grades').where('studentId', '>=', world.id('')).where('studentId', '<', world.id('\uf8ff')).get();
  for (const doc of grades.docs) {
    out[`grades/${doc.id}`] = doc.data();
    // eslint-disable-next-line no-await-in-loop
    for (const sub of await doc.ref.listCollections()) {
      // eslint-disable-next-line no-await-in-loop
      (await sub.get()).docs.forEach((entry) => { out[entry.ref.path] = entry.data(); });
    }
  }
  const events = await db.collection('assignmentVersionEvents').where('assignmentId', '==', world.lessonId).get();
  out.events = events.docs.map((doc) => doc.data());
  return JSON.parse(JSON.stringify(out));
}

const refusedAndNothingWritten = async (world, request, code, pattern) => {
  const before = await stored(world);
  const error = await refusal(call(request));
  assert.equal(error?.code, code, error?.message);
  if (pattern) assert.match(error.message, pattern);
  assert.deepEqual(await stored(world), before, 'a refusal writes nothing');
};

test('a shared lesson: the teacher of one class repairs it for every student of the lesson', async () => {
  const world = await seed('shared');
  const before = await stored(world);
  const named = teacherRequest(data(world), T1);
  named.auth.token.name = '  Ms.   Ada  Lee ';
  const result = await call(named);
  assert.deepEqual({ ...result, eventId: 'x' }, {
    applied: true, assignmentId: world.lessonId, sourceAssignmentId: world.sourceId, eventId: 'x', assignmentRevision: 4, repairedQuestionIds: ['g1'], affectedStudentCount: 2,
  });
  const after = await stored(world);

  // The lesson: the question restored with its own place; every other question and field as it was.
  assert.deepEqual(after.lesson.sections[0], before.lesson.sections[0]);
  assert.deepEqual(after.lesson.sections[1].questions[1], plain('p2'));
  assert.deepEqual(after.lesson.sections[1].questions[0], { ...intact, questionId: 'g1', activityRole: 'practice', sectionId: 'prac', sectionTitle: 'Practice', teacherExcluded: false });
  assert.equal(after.lesson.assignmentRevision, 4);
  assert.deepEqual(after.lesson.assignedClassIds, before.lesson.assignedClassIds);
  assert.equal(after.lesson.dueAt, before.lesson.dueAt);
  assert.deepEqual(after.source, before.source, 'the source is only read');
  // The record its other teacher can read: who (a sign-in id), when, how many. No address, no student.
  assert.equal(after.lesson.questionRepairs.length, 1);
  const record = after.lesson.questionRepairs[0];
  assert.deepEqual({ ...record, at: 'x' }, { eventId: result.eventId, at: 'x', byUid: `uid-${T1}`, byName: 'Ms. Ada Lee', sourceAssignmentId: world.sourceId, questionIds: ['g1'], questionIndices: [1], students: 2 });
  assert.ok(Date.parse(record.at) > 0);
  assert.doesNotMatch(JSON.stringify(record), /cqr-shared-s-|[Ee]mail/);
  assert.doesNotMatch(JSON.stringify({ ...record, byUid: '' }), /@/, 'no address (this harness makes a sign-in id from one; the record holds the id only)');

  // The students of the lesson's classes with work on it: that one record emptied, the rest kept.
  const a = after[`grades/${world.id('s-a')}`];
  assert.deepEqual(a.gradesByAssignment[world.lessonId][0], answered('w'));
  assert.deepEqual(a.gradesByAssignment[world.lessonId][2], answered('p'));
  assert.equal(a.gradesByAssignment[world.lessonId][1].status, 'unattempted');
  assert.equal(a.gradesByAssignment[world.lessonId][1].attemptCount, 0);
  assert.equal(a.gradesByAssignment[world.lessonId][1].questionDetails, '');
  assert.deepEqual(a.gradesByAssignment.other, before[`grades/${world.id('s-a')}`].gradesByAssignment.other);
  assert.deepEqual(a.classworkGradesByAssignment, { other: { percent: 50 } }, 'the derived Classwork summary of this lesson is dropped');
  assert.deepEqual({ ...a.classroomReleaseSignals[world.lessonId], requestedAt: 'x' }, { requestedAt: 'x', reason: 'section-grade-reconcile', source: 'collapsed-question-repair' });
  const b = after[`grades/${world.id('s-b')}`];
  assert.equal(b.gradesByAssignment[world.lessonId][1].status, 'unattempted', 'the colleague\'s student too');
  assert.equal(b.classroomReleaseSignals[world.lessonId].reason, 'section-grade-reconcile');
  // No work on the lesson, or not in its classes today: untouched.
  assert.deepEqual(after[`grades/${world.id('s-c')}`], before[`grades/${world.id('s-c')}`]);
  assert.deepEqual(after[`grades/${world.id('s-d')}`], before[`grades/${world.id('s-d')}`]);

  // The copy of what was emptied, under each student, by the event's id.
  const copyA = after[`grades/${world.id('s-a')}/questionRepairCopies/${result.eventId}`];
  assert.deepEqual({ ...copyA, createdAt: 'x', repairedAt: 'x' }, {
    studentId: world.id('s-a'), assignmentId: world.lessonId, eventId: result.eventId, repairedAt: 'x', byUid: `uid-${T1}`,
    questions: { 1: answered('y=x') }, classworkSummary: { percent: 100 }, createdAt: 'x',
  });
  const copyB = after[`grades/${world.id('s-b')}/questionRepairCopies/${result.eventId}`];
  assert.deepEqual(copyB.questions, { 1: answered('y=x+0') });
  assert.equal(copyB.classworkSummary, null);
  assert.equal(Object.keys(after).filter((key) => key.includes('/questionRepairCopies/')).length, 2);

  // The server's own row: counts, never a student.
  assert.equal(after.events.length, 1);
  assert.deepEqual({ ...after.events[0], createdAt: 'x' }, {
    eventType: 'collapsedQuestionRepair', assignmentId: world.lessonId, sourceAssignmentId: world.sourceId, actorUid: `uid-${T1}`, actorEmail: T1,
    actorAuthorizationType: 'teacherOfOneClass', fromAssignmentRevision: 3, toAssignmentRevision: 4, repairedQuestionIds: ['g1'], repairedQuestionIndices: [1],
    affectedStudentCount: 2, copiesKept: 2, createdAt: 'x', district: resolveDistrictProfile().id,
  });

  // A second run finds nothing collapsed: refused, and no record is emptied twice.
  await refusedAndNothingWritten(world, teacherRequest(data(world), T2), 'failed-precondition', /No question of this assignment is the collapsed form/);
});

test('the name on the record is the sign-in\'s name and never an address: no name, or an address given as a name, stores none', async () => {
  const stored = async (name, given) => {
    const world = await seed(name);
    const request = teacherRequest(data(world), T1);
    if (given !== undefined) request.auth.token.name = given;
    await call(request);
    return (await db.collection('assignments').doc(world.lessonId).get()).data().questionRepairs[0];
  };
  assert.equal((await stored('no-name')).byName, null);
  const address = await stored('address-name', T1);
  assert.equal(address.byName, null);
  assert.doesNotMatch(JSON.stringify({ ...address, byUid: '' }), /@/);
  assert.equal((await stored('long-name', 'A'.repeat(200))).byName.length, 80);
});

test('the colleague may run it as well, and so may the root administrator', async () => {
  const colleague = await seed('colleague');
  assert.equal((await call(teacherRequest(data(colleague), T2))).affectedStudentCount, 2);
  const root = await seed('root');
  const result = await call(teacherRequest(data(root), ROOT_ADMIN_EMAIL));
  assert.equal(result.applied, true);
  assert.equal((await stored(root)).events[0].actorAuthorizationType, 'administrator');
});

test('refused, and nothing written: who', async () => {
  const world = await seed('who');
  await refusedAndNothingWritten(world, teacherRequest(data(world), T3), 'permission-denied', /Only a teacher of one of this assignment's classes/);
  await refusedAndNothingWritten(world, studentRequest(world.id('s-a'), data(world)), 'permission-denied');
  await refusedAndNothingWritten(world, { data: data(world), rawRequest: { headers: {} } }, 'unauthenticated');
  // A teacher of only an archived class of the lesson.
  const archived = await seed('archived', { classes: { [`${P}archived-class-a`]: { teacherOfRecord: T1, status: 'archived' }, [`${P}archived-class-b`]: { teacherOfRecord: T2 } } });
  await refusedAndNothingWritten(archived, teacherRequest(data(archived), T1), 'permission-denied');
  assert.equal((await call(teacherRequest(data(archived), T2))).applied, true);
});

test('a lesson or a source with no district label is the current district\'s: every mix of the two repairs, and another district\'s never does', async () => {
  const own = { district: resolveDistrictProfile().id };
  const mixes = { none: [{}, {}], both: [own, own], 'lesson-only': [own, {}], 'source-only': [{}, own] };
  for (const [name, [lesson, source]] of Object.entries(mixes)) {
    // eslint-disable-next-line no-await-in-loop
    const world = await seed(`mix-${name}`, { lesson, source });
    // eslint-disable-next-line no-await-in-loop
    assert.equal((await call(teacherRequest(data(world), T1))).applied, true, name);
  }
  for (const [name, lesson] of [['none', {}], ['own', own]]) {
    // eslint-disable-next-line no-await-in-loop
    const world = await seed(`mix-other-${name}`, { lesson, source: { district: 'district-two' } });
    // eslint-disable-next-line no-await-in-loop
    await refusedAndNothingWritten(world, teacherRequest(data(world), T1), 'permission-denied', /district/);
  }
});

test('refused, and nothing written: what', async () => {
  const healthy = await seed('healthy', { lesson: { sections: [{ id: 'prac', role: 'practice', title: 'Practice', questions: [intact, plain('p2')] }] } });
  await refusedAndNothingWritten(healthy, teacherRequest(data(healthy), T1), 'failed-precondition', /Nothing was changed/);
  // A teacher's own rewrite that shares the id is not the collapsed form.
  const rewrite = await seed('rewrite', { lesson: { sections: [{ id: 'prac', role: 'practice', title: 'Practice', questions: [{ ...collapsed, prompt: 'Graph y = x.' }] }] } });
  await refusedAndNothingWritten(rewrite, teacherRequest(data(rewrite), T1), 'failed-precondition');
  const library = await seed('library', { lesson: { assignedClassIds: [], assignedClassPeriods: [] } });
  await refusedAndNothingWritten(library, teacherRequest(data(library), T1), 'failed-precondition', /Library record/);
  const courseTest = await seed('test', { lesson: { assessmentPolicy: { mode: 'testCycle' } } });
  await refusedAndNothingWritten(courseTest, teacherRequest(data(courseTest), T1), 'failed-precondition', /course Test/);
  const referenced = await seed('test-ref', { lesson: { secureTestReference: { manifestId: 'm1' } } });
  await refusedAndNothingWritten(referenced, teacherRequest(data(referenced), T1), 'failed-precondition', /course Test/);
  const elsewhere = await seed('district', { lesson: { district: 'district-one' }, source: { district: 'district-two' } });
  await refusedAndNothingWritten(elsewhere, teacherRequest(data(elsewhere), T1), 'permission-denied', /district/);
  const unlabelled = await seed('district-none', { lesson: { district: 'district-one' } });
  await refusedAndNothingWritten(unlabelled, teacherRequest(data(unlabelled), T1), 'permission-denied', /district/);
  const world = await seed('args');
  await refusedAndNothingWritten(world, teacherRequest({ assignmentId: world.lessonId, sourceAssignmentId: `${P}no-such-source` }, T1), 'not-found', /source/);
  await refusedAndNothingWritten(world, teacherRequest({ assignmentId: `${P}no-such-lesson`, sourceAssignmentId: world.sourceId }, T1), 'not-found');
  await refusedAndNothingWritten(world, teacherRequest({ assignmentId: world.lessonId, sourceAssignmentId: world.lessonId }, T1), 'invalid-argument');
  await refusedAndNothingWritten(world, teacherRequest({ assignmentId: world.lessonId }, T1), 'invalid-argument');
  await refusedAndNothingWritten(world, teacherRequest({ assignmentId: 'a/b', sourceAssignmentId: world.sourceId }, T1), 'invalid-argument');
  // A list of questions sent by the caller is not read: the server finds them.
  assert.deepEqual((await call(teacherRequest({ ...data(world), questionIds: ['w1', 'p2'], repairedQuestionIndices: [0, 2] }, T1))).repairedQuestionIds, ['g1']);
});

test('a lesson that names only periods keeps the older rule: the one active class of each period is the caller\'s', async () => {
  const classes = { [`${P}period-class-a`]: { teacherOfRecord: T1, period: `${P}Period 1` }, [`${P}period-class-b`]: { teacherOfRecord: T2, period: `${P}Period 2` } };
  const students = {
    [`${P}period-s-a`]: { classId: 'unset', classPeriod: `${P}Period 1`, gradesByAssignment: { [`${P}period-lesson`]: { 1: answered('y=x') } } },
    [`${P}period-s-b`]: { classId: 'unset', classPeriod: `${P}Period 2`, gradesByAssignment: { [`${P}period-lesson`]: { 1: answered('y=x') } } },
  };
  const world = await seed('period', { classes, students, lesson: { assignedClassIds: [], assignedClassPeriods: [`${P}Period 1`, `${P}Period 2`] } });
  // Each of the two owns only one of its periods: neither may, as before.
  await refusedAndNothingWritten(world, teacherRequest(data(world), T1), 'permission-denied');
  const own = await seed('period-own', {
    classes: { [`${P}period-own-class`]: { teacherOfRecord: T1, period: `${P}Own 1` } },
    students: { [`${P}period-own-s-a`]: { classId: 'unset', classPeriod: `${P}Own 1`, gradesByAssignment: { [`${P}period-own-lesson`]: { 1: answered('y=x') } } } },
    lesson: { assignedClassIds: [], assignedClassPeriods: [`${P}Own 1`] },
  });
  const result = await call(teacherRequest(data(own), T1));
  assert.equal(result.affectedStudentCount, 1);
  assert.equal((await stored(own)).events[0].actorAuthorizationType, 'teacherOwnerLegacyPeriod');
});

test('a record stored split is emptied in both places, and the copy holds the whole record', async () => {
  const world = await seed('split');
  const studentRef = db.collection('grades').doc(world.id('s-a'));
  const storage = await gradeEntryStorage();
  const whole = { 0: answered('w'), 1: { ...answered('y=x'), questionDetails: 'a long answer '.repeat(40) }, 2: answered('p') };
  const batch = db.batch();
  writeSplitTracker(storage, batch, studentRef, world.lessonId, whole, await splitPolicy({ settings: { splitGradeRecords: true } }));
  await batch.commit();
  const detailBefore = (await studentRef.collection('responseDetail').doc(world.lessonId).get()).data();
  assert.ok(detailBefore?.questions && Object.keys(detailBefore.questions).length > 0, 'the record is stored split before the repair');

  const result = await call(teacherRequest(data(world), T2));
  const after = await stored(world);
  const copy = after[`grades/${world.id('s-a')}/questionRepairCopies/${result.eventId}`];
  assert.deepEqual(copy.questions, { 1: whole[1] }, 'the copy is the record joined to its detail');
  const joined = storage.mergeTracker(after[`grades/${world.id('s-a')}`].gradesByAssignment[world.lessonId], after[`grades/${world.id('s-a')}/responseDetail/${world.lessonId}`] || null);
  assert.equal(joined[1].status, 'unattempted');
  assert.equal(joined[1].questionDetails, '');
  assert.deepEqual(storage.trackerWithoutSplitMarkers(joined)[0], answered('w'));
  assert.deepEqual(storage.trackerWithoutSplitMarkers(joined)[2], answered('p'));
  assert.doesNotMatch(JSON.stringify(after[`grades/${world.id('s-a')}/responseDetail/${world.lessonId}`] || {}), /a long answer/, 'no detail of the emptied record is left beside it');
});

test('a record stored as a list keeps every other answer; a stored value that is no record is left alone and not counted', async () => {
  const world = await seed('list');
  const lessonId = world.lessonId;
  const listed = world.id('s-list');
  const odd = world.id('s-odd');
  await db.collection('grades').doc(listed).set({ studentId: listed, classPeriod: 'none', classId: world.classA, gradesByAssignment: { [lessonId]: [answered('first'), answered('y=x'), null, answered('fourth')] } });
  await db.collection('grades').doc(odd).set({ studentId: odd, classPeriod: 'none', classId: world.classB, gradesByAssignment: { [lessonId]: 'complete' } });
  const result = await call(teacherRequest(data(world), T1));
  // s-a, s-b and the listed student; not the one whose stored value is no record.
  assert.equal(result.affectedStudentCount, 3);
  const after = await stored(world);
  // A map by the same numbers; the gap in the list (number 2, never answered) is left out, not made into a record.
  assert.deepEqual(after[`grades/${listed}`].gradesByAssignment[lessonId], { 0: answered('first'), 1: emptyQuestionRecord(), 3: answered('fourth') });
  const copies = Object.entries(after).filter(([key]) => key.startsWith(`grades/${listed}/questionRepairCopies/`));
  assert.equal(copies.length, 1);
  assert.deepEqual(copies[0][1].questions, { 1: answered('y=x') });
  assert.equal(after[`grades/${odd}`].gradesByAssignment[lessonId], 'complete');
  assert.equal(Object.keys(after).some((key) => key.startsWith(`grades/${odd}/`)), false, 'nothing is written beside it');
  assert.equal(after.lesson.questionRepairs[0].students, 3);
  assert.equal(after.events[0].affectedStudentCount, 3);

  // The way back puts that student's kept record into the map the repair left: every answer, the gap still a gap.
  const done = await restore(world, result.eventId, { mode: 'execute', operator: 'Test Operator' });
  assert.equal(done.execution.restored, 3);
  const back = await stored(world);
  assert.deepEqual(back[`grades/${listed}`].gradesByAssignment[lessonId], { 0: answered('first'), 1: answered('y=x'), 3: answered('fourth') });
  assert.equal(back[`grades/${odd}`].gradesByAssignment[lessonId], 'complete');
});

const RAN_THROUGH = { stoppedBecauseTheLessonChanged: false, notTried: 0 };
const restore = (world, eventId, extra = {}) => restoreRepairCopies({ db, FieldPath, FieldValue, assignmentId: world.lessonId, eventId, ...extra });
const auditEntries = async (world) => (await db.collection('adminAuditLog').where('action', '==', RUN_AUDIT_ACTION).get()).docs
  .map((doc) => doc.data()).filter((entry) => entry.details?.assignmentId === world.lessonId);

test('the way back: a dry run writes nothing; told to write, each untouched student has their records back, and a student who has worked since is left alone', async () => {
  const world = await seed('restore', { lesson: { district: resolveDistrictProfile().id } });
  const original = await stored(world);
  const { eventId } = await call(teacherRequest(data(world), T1));
  const repaired = await stored(world);

  // The dry run: counts, and nothing written.
  const dry = await restore(world, eventId);
  assert.equal(dry.mode, 'dry-run');
  assert.deepEqual(dry.counts, {
    recordsOfTheLessonsClasses: 3, byOutcome: { restore: 2, workedSince: 0, alreadyRestored: 0, nothingKept: 1, recordGone: 0 },
    copiesKeptByTheRepair: 2, copiesFound: 2, foundOutsideTheLessonsClasses: 0, copiesNotReached: 0,
  });
  assert.equal(dry.execution, null);
  assert.deepEqual(dry.students.map((student) => Object.keys(student).sort().join()), ['outcome,studentId', 'outcome,studentId', 'outcome,studentId'], 'ids and outcomes only');
  assert.deepEqual(await stored(world), repaired, 'a dry run writes nothing');
  assert.equal((await auditEntries(world)).length, 0);

  // The colleague's student answers the repaired question again before the way back is run.
  const sB = world.id('s-b');
  await db.collection('grades').doc(sB).update(new FieldPath('gradesByAssignment', world.lessonId, '1'), answered('y=2x+1'));
  const beforeWrite = await stored(world);

  const done = await restore(world, eventId, { mode: 'execute', operator: 'Test Operator' });
  assert.deepEqual(done.counts.byOutcome, { restore: 1, workedSince: 1, alreadyRestored: 0, nothingKept: 1, recordGone: 0 });
  assert.deepEqual(done.execution, { restored: 1, changedSincePlan: 0, failed: 0, ...RAN_THROUGH });
  const after = await stored(world);
  // s-a: every record as before the repair, the Classwork summary back, a reconciliation asked for.
  const sA = `grades/${world.id('s-a')}`;
  assert.deepEqual(after[sA].gradesByAssignment, original[sA].gradesByAssignment);
  assert.deepEqual(after[sA].classworkGradesByAssignment, original[sA].classworkGradesByAssignment);
  assert.deepEqual({ ...after[sA].classroomReleaseSignals[world.lessonId], requestedAt: 'x' }, { requestedAt: 'x', reason: 'section-grade-reconcile', source: 'question-repair-restore' });
  // Its copy is kept, and marked.
  const copyA = after[`${sA}/questionRepairCopies/${eventId}`];
  assert.deepEqual(copyA.questions, repaired[`${sA}/questionRepairCopies/${eventId}`].questions);
  assert.ok(Date.parse(copyA.restoredAt) > 0);
  assert.equal(copyA.restoredBy, 'Test Operator');
  // s-b, who worked since: exactly as they were, the copy unmarked.
  assert.deepEqual(after[`grades/${sB}`], beforeWrite[`grades/${sB}`]);
  assert.deepEqual(after[`grades/${sB}/questionRepairCopies/${eventId}`], beforeWrite[`grades/${sB}/questionRepairCopies/${eventId}`]);
  // Nothing else moved: the lesson stays repaired, the other students and the server's row as they were.
  assert.deepEqual(after.lesson, beforeWrite.lesson);
  assert.deepEqual(after.events, beforeWrite.events);
  assert.deepEqual(after[`grades/${world.id('s-c')}`], beforeWrite[`grades/${world.id('s-c')}`]);
  assert.deepEqual(after[`grades/${world.id('s-d')}`], beforeWrite[`grades/${world.id('s-d')}`]);
  // One audit entry: the operator and counts, no student.
  const audit = await auditEntries(world);
  assert.equal(audit.length, 1);
  assert.equal(audit[0].operator, 'Test Operator');
  // The entry is the lesson's district's.
  assert.ok(after.lesson.district, 'the lesson names its district');
  assert.equal(audit[0].district, after.lesson.district);
  assert.deepEqual(audit[0].details.execution, { restored: 1, changedSincePlan: 0, failed: 0, ...RAN_THROUGH });
  assert.doesNotMatch(JSON.stringify(audit[0]), /cqr-restore-s-/);

  // A second run puts nothing back twice.
  const again = await restore(world, eventId, { mode: 'execute', operator: 'Test Operator' });
  assert.deepEqual(again.counts.byOutcome, { restore: 0, workedSince: 1, alreadyRestored: 1, nothingKept: 1, recordGone: 0 });
  assert.deepEqual(again.execution, { restored: 0, changedSincePlan: 0, failed: 0, ...RAN_THROUGH });
  const afterAgain = await stored(world);
  assert.deepEqual(afterAgain[sA], after[sA]);
  assert.deepEqual(afterAgain[`${sA}/questionRepairCopies/${eventId}`], after[`${sA}/questionRepairCopies/${eventId}`]);
});

test('the way back: the lesson\'s questions were moved since the repair, so the copies (kept by number) are refused whole and nothing is written', async () => {
  const world = await seed('moved-questions');
  const { eventId } = await call(teacherRequest(data(world), T1));
  // The teacher swaps the two Practice questions: number 1 now holds p2, the repaired question is number 2.
  const lessonRef = db.collection('assignments').doc(world.lessonId);
  const sections = (await lessonRef.get()).data().sections;
  await lessonRef.update({ sections: sections.map((section) => (section.id === 'prac' ? { ...section, questions: [...section.questions].reverse() } : section)) });
  const before = await stored(world);
  for (const mode of ['dry-run', 'execute']) {
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(restore(world, eventId, { mode, operator: 'Test Operator' }), (error) => error instanceof RestoreRefused
      && /questions have changed since the repair: number 2 was g1 and is now p2/.test(error.message));
  }
  assert.deepEqual(await stored(world), before, 'no answer put on another question, no reconciliation asked for, no copy marked');
  assert.equal((await auditEntries(world)).length, 0);
  // A question added in front moves every number: refused as well. One added at the end moves none: allowed.
  await lessonRef.update({ sections: [{ id: 'new', role: 'warmup', title: 'New', questions: [plain('n1')] }, ...sections] });
  await assert.rejects(restore(world, eventId), (error) => error instanceof RestoreRefused);
  await lessonRef.update({ sections: [...sections, { id: 'new', role: 'exit', title: 'New', questions: [plain('n1')] }] });
  assert.deepEqual((await restore(world, eventId)).counts.byOutcome, { restore: 2, workedSince: 0, alreadyRestored: 0, nothingKept: 1, recordGone: 0 });
  // A record of the repair that does not say its numbers cannot be checked: refused.
  const lesson = (await lessonRef.get()).data();
  await lessonRef.update({ questionRepairs: lesson.questionRepairs.map(({ questionIndices: _gone, ...rest }) => rest) });
  await assert.rejects(restore(world, eventId), (error) => error instanceof RestoreRefused && /does not say which question numbers/.test(error.message));
});

test('the way back: the questions are moved between the plan and a student\'s write, and the run stops with nothing more written', async () => {
  const world = await seed('moved-meanwhile');
  const { eventId } = await call(teacherRequest(data(world), T1));
  const lessonRef = db.collection('assignments').doc(world.lessonId);
  const sections = (await lessonRef.get()).data().sections;
  const swapped = sections.map((section) => (section.id === 'prac' ? { ...section, questions: [...section.questions].reverse() } : section));
  // The same database, except that the swap lands just as the first student's transaction opens.
  let moved = false;
  const racing = new Proxy(db, {
    get(target, key) {
      if (key !== 'runTransaction') { const value = target[key]; return typeof value === 'function' ? value.bind(target) : value; }
      return async (work) => {
        if (!moved) { moved = true; await lessonRef.update({ sections: swapped }); }
        return target.runTransaction(work);
      };
    },
  });
  const before = await stored(world);
  const done = await restoreRepairCopies({ db: racing, FieldPath, FieldValue, assignmentId: world.lessonId, eventId, mode: 'execute', operator: 'Test Operator' });
  assert.deepEqual(done.execution, { restored: 0, changedSincePlan: 0, failed: 0, stoppedBecauseTheLessonChanged: true, notTried: 2 });
  assert.match(countLines(done).join('\n'), /STOPPED: the lesson's questions changed during the run; not tried\s+2/);
  const after = await stored(world);
  for (const student of ['s-a', 's-b']) {
    assert.deepEqual(after[`grades/${world.id(student)}`], before[`grades/${world.id(student)}`]);
    assert.deepEqual(after[`grades/${world.id(student)}/questionRepairCopies/${eventId}`], before[`grades/${world.id(student)}/questionRepairCopies/${eventId}`]);
  }
});

test('the way back: a student moved to another class since the repair is still reached, and a copy that cannot be found is counted, not passed over', async () => {
  const world = await seed('moved-student');
  const original = await stored(world);
  const { eventId } = await call(teacherRequest(data(world), T1));
  // s-b is moved out of the lesson's classes after the repair.
  const sB = world.id('s-b');
  await db.collection('grades').doc(sB).update({ classId: world.id('class-elsewhere') });
  // A copy under the same id that belongs to another lesson is not this repair's (s-d, never in these classes).
  await db.collection('grades').doc(world.id('s-d')).collection('questionRepairCopies').doc(eventId).set({ assignmentId: world.id('another-lesson'), eventId, questions: { 1: answered('not ours') } });
  const dry = await restore(world, eventId);
  assert.deepEqual(dry.counts, {
    recordsOfTheLessonsClasses: 2, byOutcome: { restore: 2, workedSince: 0, alreadyRestored: 0, nothingKept: 1, recordGone: 0 },
    copiesKeptByTheRepair: 2, copiesFound: 2, foundOutsideTheLessonsClasses: 1, copiesNotReached: 0,
  });
  assert.deepEqual(dry.students.find((student) => student.studentId === sB), { studentId: sB, outcome: 'restore', outsideTheLessonsClasses: true });
  // s-d was elsewhere all along and has no copy: asked, and not counted as anything.
  assert.equal(dry.students.some((student) => student.studentId === world.id('s-d')), false);
  assert.match(countLines(dry).join('\n'), /copies the repair kept \(the server's row of the run\)\s+2\n.*copies found\s+2\n.*no longer in the lesson's classes\s+1/);
  assert.doesNotMatch(countLines(dry).join('\n'), /NOT REACHED/);

  const done = await restore(world, eventId, { mode: 'execute', operator: 'Test Operator' });
  assert.deepEqual(done.execution, { restored: 2, changedSincePlan: 0, failed: 0, ...RAN_THROUGH });
  const after = await stored(world);
  assert.deepEqual(after[`grades/${sB}`].gradesByAssignment, original[`grades/${sB}`].gradesByAssignment, 'the moved student has their records back');

  // Another repair's worth: a copy whose student's whole record is gone cannot be found by any walk of the records.
  const gone = await seed('moved-gone');
  const second = await call(teacherRequest(data(gone), T1));
  await db.collection('grades').doc(gone.id('s-b')).delete();
  const short = await restore(gone, second.eventId);
  assert.equal(short.counts.copiesKeptByTheRepair, 2);
  assert.equal(short.counts.copiesFound, 1);
  assert.equal(short.counts.copiesNotReached, 1);
  assert.match(countLines(short).join('\n'), /NOT REACHED: copies the repair kept that were not found\s+1/);
  // With no row of the run to say how many were kept, the number is said to be not known, and everyone is asked.
  await db.collection('assignmentVersionEvents').doc(second.eventId).delete();
  const blind = await restore(gone, second.eventId);
  assert.equal(blind.counts.copiesKeptByTheRepair, null);
  assert.equal(blind.counts.copiesNotReached, null);
  assert.match(countLines(blind).join('\n'), /NOT KNOWN: no row of the run/);
});

test('the way back: a student who answers between the plan and the write is left alone', async () => {
  const world = await seed('restore-race');
  const { eventId } = await call(teacherRequest(data(world), T1));
  const sB = world.id('s-b');
  // The same database, but the colleague's student answers the repaired question just before each write begins.
  const racing = new Proxy(db, {
    get(target, property) {
      if (property === 'runTransaction') {
        return async (work) => {
          await target.collection('grades').doc(sB).update(new FieldPath('gradesByAssignment', world.lessonId, '1'), answered('y=2x+1'));
          return target.runTransaction(work);
        };
      }
      const value = target[property];
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  const done = await restoreRepairCopies({ db: racing, FieldPath, FieldValue, assignmentId: world.lessonId, eventId, mode: 'execute', operator: 'Test Operator' });
  assert.deepEqual(done.counts.byOutcome, { restore: 2, workedSince: 0, alreadyRestored: 0, nothingKept: 1, recordGone: 0 }, 'both were planned');
  assert.deepEqual(done.execution, { restored: 1, changedSincePlan: 1, failed: 0, ...RAN_THROUGH });
  const after = await stored(world);
  assert.deepEqual(after[`grades/${sB}`].gradesByAssignment[world.lessonId][1], answered('y=2x+1'), 'the answer given meanwhile is kept');
  assert.equal(after[`grades/${sB}/questionRepairCopies/${eventId}`].restoredAt, undefined);
  assert.deepEqual(after[`grades/${world.id('s-a')}`].gradesByAssignment[world.lessonId][1], answered('y=x'));
});

test('the way back on a lesson that names only periods: the students are found by period, as the repair found them', async () => {
  const own = await seed('restore-period', {
    classes: { [`${P}restore-period-class`]: { teacherOfRecord: T1, period: `${P}Back 1` } },
    students: {
      [`${P}restore-period-s-a`]: { classId: 'unset', classPeriod: `${P}Back 1`, gradesByAssignment: { [`${P}restore-period-lesson`]: { 0: answered('w'), 1: answered('y=x') } } },
      [`${P}restore-period-s-b`]: { classId: 'unset', classPeriod: 'Unassigned', gradesByAssignment: { [`${P}restore-period-lesson`]: { 1: answered('elsewhere') } } },
    },
    lesson: { assignedClassIds: [], assignedClassPeriods: [`${P}Back 1`, 'Unassigned'] },
  });
  const { eventId, affectedStudentCount } = await call(teacherRequest(data(own), T1));
  assert.equal(affectedStudentCount, 1, 'the repair does not reach "Unassigned"');
  const done = await restore(own, eventId, { mode: 'execute', operator: 'Test Operator' });
  assert.deepEqual(done.counts, {
    recordsOfTheLessonsClasses: 1, byOutcome: { restore: 1, workedSince: 0, alreadyRestored: 0, nothingKept: 0, recordGone: 0 },
    copiesKeptByTheRepair: 1, copiesFound: 1, foundOutsideTheLessonsClasses: 0, copiesNotReached: 0,
  });
  assert.deepEqual(done.execution, { restored: 1, changedSincePlan: 0, failed: 0, ...RAN_THROUGH });
  const after = await stored(own);
  assert.deepEqual(after[`grades/${P}restore-period-s-a`].gradesByAssignment[own.lessonId], { 0: answered('w'), 1: answered('y=x') });
  assert.deepEqual(after[`grades/${P}restore-period-s-b`].gradesByAssignment[own.lessonId], { 1: answered('elsewhere') }, 'never read, never written');
});

test('the way back: a record stored split is put back in both places', async () => {
  const world = await seed('restore-split');
  const studentRef = db.collection('grades').doc(world.id('s-a'));
  const storage = await gradeEntryStorage();
  const whole = { 0: answered('w'), 1: { ...answered('y=x'), questionDetails: 'a long answer '.repeat(40) }, 2: answered('p') };
  const batch = db.batch();
  writeSplitTracker(storage, batch, studentRef, world.lessonId, whole, await splitPolicy({ settings: { splitGradeRecords: true } }));
  await batch.commit();
  const { eventId } = await call(teacherRequest(data(world), T1));
  const done = await restore(world, eventId, { mode: 'execute', operator: 'Test Operator' });
  assert.equal(done.execution.restored, 2);
  const after = await stored(world);
  const summaries = after[`grades/${world.id('s-a')}`].gradesByAssignment[world.lessonId];
  const detail = after[`grades/${world.id('s-a')}/responseDetail/${world.lessonId}`];
  assert.ok(storage.isSplitSummary(summaries[1]), 'still stored split');
  assert.match(JSON.stringify(detail), /a long answer/);
  assert.doesNotMatch(JSON.stringify(summaries), /a long answer/);
  assert.deepEqual(storage.trackerWithoutSplitMarkers(storage.mergeTracker(summaries, detail)), whole);
});

test('the way back, refused and nothing written: an unknown event, a missing lesson, no operator\'s name', async () => {
  const world = await seed('restore-refused');
  const { eventId } = await call(teacherRequest(data(world), T1));
  const before = await stored(world);
  await assert.rejects(restore(world, 'not-an-event', { mode: 'execute', operator: 'Test Operator' }), (error) => error instanceof RestoreRefused && /records no repair with that event id/.test(error.message));
  await assert.rejects(restoreRepairCopies({ db, FieldPath, FieldValue, assignmentId: world.id('no-lesson'), eventId, mode: 'execute', operator: 'Test Operator' }), (error) => error instanceof RestoreRefused && /That assignment does not exist/.test(error.message));
  await assert.rejects(restore(world, eventId, { mode: 'execute', operator: '  ' }), RestoreRefused);
  await assert.rejects(restore(world, eventId, { mode: 'apply', operator: 'Test Operator' }), /Unknown mode/);
  assert.deepEqual(await stored(world), before);
  assert.equal((await auditEntries(world)).length, 0);
});

test('more students than one safe repair holds: the whole repair is refused', async () => {
  const classId = `${P}many-class-a`;
  const world = await seed('many', { classes: { [classId]: { teacherOfRecord: T1 } }, students: {} });
  for (let start = 0; start < 451; start += 400) {
    const batch = db.batch();
    for (let index = start; index < Math.min(start + 400, 451); index += 1) {
      batch.set(db.collection('grades').doc(world.id(`s-${index}`)), { studentId: world.id(`s-${index}`), classId, classPeriod: 'none', gradesByAssignment: { [world.lessonId]: { 1: { status: 'incorrect', attemptCount: 1 } } } });
    }
    // eslint-disable-next-line no-await-in-loop
    await batch.commit();
  }
  const error = await refusal(call(teacherRequest(data(world), T1)));
  assert.equal(error?.code, 'resource-exhausted');
  assert.match(error.message, /more than 450 saved student records/);
  const lesson = (await db.collection('assignments').doc(world.lessonId).get()).data();
  assert.equal(lesson.assignmentRevision, 3);
  assert.equal(lesson.questionRepairs, undefined);
  assert.equal((await db.collection('grades').doc(world.id('s-0')).get()).data().gradesByAssignment[world.lessonId][1].status, 'incorrect');
  assert.equal((await db.collectionGroup('questionRepairCopies').where('assignmentId', '==', world.lessonId).get()).size, 0);
  // One fewer, and it goes through.
  await db.collection('grades').doc(world.id('s-450')).delete();
  assert.equal((await call(teacherRequest(data(world), T1))).affectedStudentCount, 450);
});
