// A RECOVERY TURNS ITS SAVED ANSWERS IN WHEN ITS TIME ENDS, AGAINST REAL FIRESTORE.
//
// HOW TO RUN:
//   firebase emulators:exec --only firestore --project mathmaster-recovery-turn-in \
//     --config tests/browser/emulator/firebase.json \
//     "node --import ./tests/integration/support/emulatorTransactions.mjs --test tests/integration/sectionRecoveryTurnIn.test.mjs"
// (`npm run test:challenge-finish` globs tests/integration/*.test.mjs and runs this file too.)
//
// The rule is pinned in tests/platform/sectionRecoveryTurnIn.test.mjs. This
// drives the REAL callables (advanceSectionRecovery, resolveHeldSectionRecovery),
// the REAL one-minute job (finalizeStudentResponseCheckpoints), the assignment
// trigger and the Classroom trigger. Every student starts and saves while the
// Recovery is open; then the teacher's final date passes for all of them.

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';

import { idIsOurs } from './support/ownDocuments.mjs';
import {
  db, fns, patchGradeCalls, repo, resetClassroomCalls, runClassroomSync, studentRequest, teacherRequest,
} from './canonicalPersistenceHarness.mjs';
import { reproduceFamilyQuestionFromPin } from '../../functions/shared/questionFamilyInstance.mjs';
import { planSeatAdditions } from '../../functions/shared/questionGenerationIdentity.mjs';
import { RECOVERY_TURN_IN_BUDGET_MS, recoveryTurnInRowId } from '../../functions/shared/sectionRecoveryTurnIn.mjs';
import { getStoredAssignmentQuestions } from '../../src/platform/contract/storedAssignmentV5.js';
import {
  applyRecoveryAnswerPatch, buildRecoveryAnswerValue, buildRecoveryDraftPatch, recoveryAnswerKey, recoveryDraftDocumentId,
} from '../../src/platform/recovery/recoveryAnswerDrafts.js';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { seedCurrentDistrictRecord } from './support/currentDistrictRecord.mjs';

const require = createRequire(import.meta.url);
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const { rosterLinkDocumentId } = require(path.join(repo, 'functions/lib/publication.js'));

const P = 'srti-';
const TEACHER = 'srti.teacher@example.org';
const CLASS = `${P}class`;
const COURSE = `${P}course`;
const DAY = 86_400_000;
const NOW = Date.now();
const ID = `${P}assignment`;
const HELD_ID = `${P}held`;
const dateKey = (ms) => new Date(ms).toISOString().slice(0, 10);
const iso = (ms) => new Date(ms).toISOString();

const names = ['oneSaved', 'missing', 'nothing', 'extended', 'lateSave', 'changedLate', 'oldWay', 'submitted', 'lowScore', 'usedUp', 'signError', 'oneUsedUp'];
const S = Object.fromEntries(names.map((name) => [name, `${P}${name}`]));
const HELD = `${P}heldStudent`;
// Each of these has a lesson of its own, so its dates move without the others'.
const own = ['again', 'personal', 'personalCopy', 'movedOut', 'secure', 'lateSaved', 'lateChanged', 'twoReads', 'settledMeanwhile', 'givenUp', 'outGivenUp', 'noDate', 'silent'];
const O = Object.fromEntries(own.map((name) => [name, `${P}${name}`]));
const lessonOf = (name) => `${P}lesson-${name}`;
const STUDENTS = [...Object.values(S), HELD, ...Object.values(O)];

const slot = (questionId, questionWeight, type, id) => ({ questionId, type, prompt: 'Solve.', questionWeight, questionFamily: { id } });
const DOL = [
  slot('d1', 4, 'stepAlgebra', 'linear.twoStepEquation'),
  slot('d2', 3, 'multiAnswer', 'functions.identifyZeros'),
  slot('d3', 3, 'multiAnswer', 'functions.identifyIntercepts'),
];
const lesson = (id) => {
  const assignment = {
    id, title: `Turn in ${id}`, schemaVersion: 5, assignedClassIds: [CLASS],
    releaseAt: iso(NOW - 10 * DAY), dueAt: iso(NOW - 3 * DAY), lateDueAt: iso(NOW + 5 * DAY),
    dol: { instructionDate: dateKey(NOW - 3 * DAY) },
    sections: [{ id: 'dol', role: 'dol', title: 'DOL', questions: DOL }],
  };
  assignment.generationSeats = { version: 1, byClassId: { [CLASS]: planSeatAdditions({ assignment, classId: CLASS, studentIds: STUDENTS }) } };
  const { id: _id, ...stored } = assignment;
  return stored;
};
const answered = (status) => ({ status, attemptCount: 1, totalAttempts: 1, variantIndex: 0, lastAttemptAt: iso(NOW - 3 * DAY) });
// Only d2 right: 3 of 10 points of weight, 30%.
const THIRTY = { 0: answered('expired'), 1: answered('correct'), 2: answered('expired') };

const lessonNow = async (id) => ({ id, ...(await db.collection('assignments').doc(id).get()).data() });
const correctResponse = async (id, item) => {
  const { question, instance, error } = reproduceFamilyQuestionFromPin({
    question: getStoredAssignmentQuestions(await lessonNow(id))[item.storageIndex], assignmentId: id, storageIndex: item.storageIndex, pin: item.pin,
  });
  assert.equal(error ?? null, null);
  if (question.type === 'stepAlgebra') return { kind: 'opaque', type: 'stepAlgebra', value: `${question.variable || 'x'}=${question.generatedAnswer}`, fields: [] };
  const { answer } = instance;
  const values = answer.kind === 'set' ? answer.value.map(String)
    : answer.kind === 'points' ? [`(${answer.value.xIntercept.join(', ')})`, `(${answer.value.yIntercept.join(', ')})`]
      : [String(answer.value)];
  return { kind: 'fields', type: question.type, value: '', fields: (question.answerFields || []).map((field, index) => ({ id: field.id, value: values[index] ?? '', isComplete: true })) };
};
const WRONG = { kind: 'opaque', type: 'stepAlgebra', value: 'x=99999', fields: [] };

const recovery = (studentId, id, action, payload) => fns.advanceSectionRecovery.run(studentRequest(studentId, { assignmentId: id, section: 'dol', action, ...(payload ? { payload } : {}) }));
const gradeDoc = async (studentId) => (await db.collection('grades').doc(studentId).get()).data() || {};
const recordOf = async (studentId, id = ID) => (await gradeDoc(studentId)).sectionRecoveryByAssignment?.[id]?.dol || null;
const rowRef = (studentId, id = ID) => db.collection('studentResponseCheckpoints').doc(recoveryTurnInRowId({ studentId, assignmentId: id, section: 'dol' }));
const rowOf = async (studentId, id = ID) => (await rowRef(studentId, id).get()).data() || null;
const start = async (studentId, id = ID) => {
  for (let step = 0; step < 24; step += 1) {
    const status = await recovery(studentId, id, 'status');
    if (status.state !== 'locked') break;
    const item = status.nextPracticeItem;
    await recovery(studentId, id, 'practice', { pin: item.pin, practiceIndex: item.practiceIndex, response: await correctResponse(id, item) });
  }
  return (await recovery(studentId, id, 'start')).record;
};
// The browser's own transaction (recoveryAnswerDraftStore.js), on the Admin SDK.
let revision = 0;
const save = (studentId, id, record, item, value) => {
  const ref = db.collection('studentWorkspaceDrafts').doc(recoveryDraftDocumentId({ studentId, assignmentId: id }));
  revision += 1;
  const patch = buildRecoveryDraftPatch({ studentId, assignmentId: id, entries: [{
    key: recoveryAnswerKey({ section: 'dol', opportunity: record.plan.opportunity, itemId: item.itemId }),
    value: buildRecoveryAnswerValue({ itemId: item.itemId, fingerprint: item.pin.fingerprint, ...value }), savedAt: Date.now(), writer: 'page', revision,
  }] });
  return db.runTransaction((transaction) => applyRecoveryAnswerPatch({
    read: async () => { const snapshot = await transaction.get(ref); return snapshot.exists ? snapshot.data() : null; },
    write: (merged) => { transaction.set(ref, { ...merged, updatedAt: admin.firestore.FieldValue.serverTimestamp() }); },
  }, patch));
};
const runJob = () => fns.finalizeStudentResponseCheckpoints.run({});
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

/** The teacher moves the final date to a moment from now, as the app writes it, and the real trigger hears of it. */
const closeSoon = async (id, inMs) => {
  const ref = db.collection('assignments').doc(id);
  const previous = await ref.get();
  const closesAtMs = Date.now() + inMs;
  await ref.update({ lateDueAt: iso(closesAtMs) });
  await fns.expediteCheckpointsOnSectionClose.run({ params: { assignmentId: id }, data: { before: previous, after: await ref.get() } });
  return closesAtMs;
};

/** One student, their own lesson, a started Recovery with nothing saved. */
const begin = async (name) => {
  const id = lessonOf(name);
  await db.collection('assignments').doc(id).set(lesson(id));
  await db.collection('grades').doc(O[name]).set({
    displayName: O[name], classId: CLASS, classPeriod: 'Period 3', assignedTeacherEmail: TEACHER, status: 'active', gradesByAssignment: { [id]: THIRTY },
  });
  const record = await start(O[name], id);
  const first = record.plan.items[0];
  return { id, studentId: O[name], record, save: async (response = null) => save(O[name], id, record, first, { response: response || await correctResponse(id, first) }) };
};
/** The next look has come: hours or a day later, by the row's own date. */
const nextLook = async (studentId, id) => { await rowRef(studentId, id).update({ candidateFinalizeAt: new Date(0) }); await runJob(); };
/** Between the job's reading of the saved answers and its writing of the grade, `meanwhile` happens. */
const runJobWhile = async (meanwhile) => {
  const real = db.runTransaction;
  let happened = 0;
  db.runTransaction = async function patched(work, options) {
    if (options?.readOnly) { happened += 1; await meanwhile(); }
    return real.call(this, work, options);
  };
  try { await runJob(); } finally { delete db.runTransaction; }
  assert.equal(happened, 1, 'the answers were read once');
};

const cleanup = async () => {
  for (const name of ['classes', 'grades', 'assignments', 'studentWorkspaceDrafts', 'studentResponseCheckpoints', 'classroomRosterLinks', 'classroomLinks', 'studentAssignmentOverrides']) {
    const snapshot = await db.collection(name).get();
    await Promise.all(snapshot.docs.filter((doc) => idIsOurs(P)(doc.id) || String(doc.data()?.studentId || '').startsWith(P)).map((doc) => doc.ref.delete()));
  }
};

let started = {};
let closesAtMs = 0;
let oldWayBefore = '';
let submittedBefore = '';

before(async () => {
  await cleanup();
  // The one-minute job runs for the districts the records name (release R7).
  await seedCurrentDistrictRecord(db);
  // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
  await db.collection('classes').doc(CLASS).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: 'Turn in', period: 'Period 3', teacherOfRecord: TEACHER, status: 'active', course: 'algebra1', classroomCourseId: COURSE });
  await db.collection('assignments').doc(HELD_ID).set(lesson(HELD_ID));
  // One student has five more days (the shared copy of an individual extension).
  await db.collection('assignments').doc(ID).set({
    ...lesson(ID),
    studentOverrides: { [S.extended]: { lateDueAt: iso(NOW + 5 * DAY) } },
  });
  await db.collection('classroomLinks').doc(`${P}whole`).set({
    schemaVersion: 2, publicationId: `${P}whole`, assignmentId: ID, courseId: COURSE, courseName: 'Turn in', courseworkId: `${P}whole-cw`,
    teacherUid: `uid-${TEACHER}`, status: 'published', maxPoints: 100, sectionKey: 'whole', publicationKind: 'assignment',
  });
  await Promise.all(STUDENTS.map(async (studentId) => {
    await db.collection('grades').doc(studentId).set({
      displayName: studentId, classId: CLASS, classPeriod: 'Period 3', assignedTeacherEmail: TEACHER, status: 'active',
      gradesByAssignment: { [HELD_ID]: THIRTY, ...(studentId === S.missing ? {} : { [ID]: studentId === S.lowScore ? { ...THIRTY, 0: answered('correct') } : THIRTY }) },
    });
    await db.collection('classroomRosterLinks').doc(rosterLinkDocumentId(COURSE, studentId)).set({ courseId: COURSE, studentId, googleUserId: `google-${studentId}` });
  }));
  started = Object.fromEntries(await Promise.all(names.map(async (name) => [name, await start(S[name])])));
  const first = (name) => started[name].plan.items[0];
  const right = (name) => correctResponse(ID, first(name)).then((response) => ({ response }));
  for (const name of ['oneSaved', 'missing', 'extended', 'changedLate', 'oldWay']) await save(S[name], ID, started[name], first(name), await right(name));
  // One right answer of three is 30%: below this student's 70% original.
  await save(S.lowScore, ID, started.lowScore, started.lowScore.plan.items[1], { response: await correctResponse(ID, started.lowScore.plan.items[1]) });
  // Both zeros right but for the sign: a wrong answer with a known misconception.
  const zeros = await correctResponse(ID, started.signError.plan.items[1]);
  const reversed = zeros.fields.map((field) => String(-Number(field.value))).reverse();
  await save(S.signError, ID, started.signError, started.signError.plan.items[1], { response: { ...zeros, fields: zeros.fields.map((field, index) => ({ ...field, value: reversed[index] })) } });
  await save(S.usedUp, ID, started.usedUp, first('usedUp'), { closed: true });
  // The step question's tries used up, the second right, the third never opened.
  await save(S.oneUsedUp, ID, started.oneUsedUp, first('oneUsedUp'), { closed: true });
  await save(S.oneUsedUp, ID, started.oneUsedUp, started.oneUsedUp.plan.items[1], { response: await correctResponse(ID, started.oneUsedUp.plan.items[1]) });
  // Started before this shipped: no mark on the record. The row is left there to
  // prove that the mark, not the row, is what decides.
  const { savedAnswersTurnIn: _mark, ...unmarked } = started.oldWay;
  await db.collection('grades').doc(S.oldWay).update(new admin.firestore.FieldPath('sectionRecoveryByAssignment', ID, 'dol'), unmarked);
  await recovery(S.submitted, ID, 'submit', { responses: { [first('submitted').itemId]: (await right('submitted')).response } });
  oldWayBefore = JSON.stringify(await gradeDoc(S.oldWay));
  submittedBefore = JSON.stringify(await gradeDoc(S.submitted));

  await runJob();
  assert.equal((await rowOf(S.oneSaved)).status, 'recovery-open', 'nothing is due while the Recovery is open');
  closesAtMs = await closeSoon(ID, 1500);
  await wait(2200);
  // After the close: a first answer, and a right answer changed to a wrong one.
  await save(S.lateSave, ID, started.lateSave, first('lateSave'), await right('lateSave'));
  await save(S.changedLate, ID, started.changedLate, first('changedLate'), { response: WRONG });
});
after(cleanup);

test('Start keeps a row that can never hold the student\'s Classroom grade', async () => {
  const row = await rowOf(S.extended);
  assert.equal(row.status, 'recovery-open', 'never "active", which readPersistencePending counts as unfinished work');
  const active = await db.collection('studentResponseCheckpoints').where('studentId', '==', S.oneSaved).where('status', '==', 'active').get();
  assert.equal(active.size, 0);
});

test('one of three saved: turned in once at the close, graded as Submit would, and Classroom hears once', async () => {
  const beforeData = await gradeDoc(S.oneSaved);
  assert.equal(beforeData.sectionRecoveryByAssignment[ID].dol.status, 'inProgress');
  await runJob();
  const data = await gradeDoc(S.oneSaved);
  const record = data.sectionRecoveryByAssignment[ID].dol;
  assert.equal(record.status, 'completed');
  assert.equal(record.rawScore, 40, 'd1 right (4 of 10); the two with no saved answer count as 0');
  assert.equal(record.recordedScoreAtCompletion, 40, 'above the 30 original');
  assert.equal(record.completedAt, iso(closesAtMs), 'recorded at the close, not when the job ran');
  assert.deepEqual(record.turnedInAtClose, { closedAt: iso(closesAtMs) });
  assert.match(record.history.at(-1).detail, /^Time ended, so the saved answers were turned in\./);
  assert.deepEqual(data.gradesByAssignment, beforeData.gradesByAssignment, 'the original answers are untouched');
  assert.equal((await rowOf(S.oneSaved)).status, 'recovery-turned-in');

  resetClassroomCalls();
  await runClassroomSync(S.oneSaved, beforeData);
  assert.deepEqual(patchGradeCalls().filter((call) => call.courseWorkId === `${P}whole-cw`).map((call) => call.grade), [40]);

  // Run again, even with the row put back as if the first run had not marked it.
  await rowRef(S.oneSaved).update({ status: 'recovery-open', candidateFinalizeAt: new Date(0) });
  await runJob();
  assert.deepEqual(await recordOf(S.oneSaved), record, 'a second run changes nothing');
  assert.equal((await rowOf(S.oneSaved)).reason, 'already-completed');
});

test('a missing original: the saved answer counts', async () => {
  const record = await recordOf(S.missing);
  assert.equal(record.status, 'completed');
  assert.equal(record.recordedScoreAtCompletion, 40);
  assert.equal(record.originalAttemptedAtCompletion, false);
});

test('a turn-in never lowers a score', async () => {
  const record = await recordOf(S.lowScore);
  assert.equal(record.rawScore, 30);
  assert.equal(record.recordedScoreAtCompletion, 70, 'the original is kept');
});

test('a wrong saved answer leaves the misconception record Submit would, and only that', async () => {
  const record = await recordOf(S.signError);
  assert.equal(record.rawScore, 0);
  assert.equal(record.recordedScoreAtCompletion, 30, 'the original is kept');
  const evidence = (await db.collection('grades').doc(S.signError).collection('misconceptionEvidence').get()).docs.map((doc) => doc.data())
    .filter((entry) => JSON.stringify(entry).includes('"sectionRecovery"'));
  assert.equal(evidence.length, 1);
  assert.match(JSON.stringify(evidence[0]), /zeros-sign-reversed/);
  assert.equal(new Date(evidence[0].occurredAt?.toMillis?.() ?? evidence[0].occurredAt).getTime(), closesAtMs);
});

test('a question whose tries were used up is told apart from one never answered; both score 0', async () => {
  const record = await recordOf(S.oneUsedUp);
  const [usedUp, , blank] = record.plan.items.map((item) => record.results[item.itemId]);
  assert.equal(record.rawScore, 30);
  assert.deepEqual([usedUp.status, usedUp.credit, usedUp.triesUsedUp], ['unanswered', 0, true]);
  assert.deepEqual([blank.status, blank.credit, Object.hasOwn(blank, 'triesUsedUp')], ['unanswered', 0, false]);
});

test('nothing saved, nothing saved in time, or only tries used up: nothing is written', async () => {
  for (const name of ['nothing', 'lateSave', 'usedUp']) {
    assert.deepEqual(await recordOf(S[name]), started[name], name);
    const row = await rowOf(S[name]);
    assert.equal(row.reason, 'no-finished-answer-saved', name);
    assert.equal(row.status, 'recovery-open', `${name}: a teacher may still give more time`);
    assert.ok(row.candidateFinalizeAt.toMillis() >= Date.now() + 3_500_000, `${name}: looked at again in an hour or so, not every minute`);
  }
});

test('nothing saved, then the class gets more time: what is saved in it is turned in at the new close', async () => {
  const { id, studentId, save: saveFirst } = await begin('again');
  await closeSoon(id, 500);
  await wait(900);
  await runJob();
  assert.equal((await recordOf(studentId, id)).status, 'inProgress');
  assert.equal((await rowOf(studentId, id)).reason, 'no-finished-answer-saved');

  const closes = await closeSoon(id, 2500);
  await runJob();
  assert.equal((await rowOf(studentId, id)).candidateFinalizeAt.toMillis(), closes, 'the new date brought the row back to it');
  assert.equal((await rowOf(studentId, id)).unsettledSince, null);
  await saveFirst();
  await wait(Math.max(0, closes + 500 - Date.now()));
  await runJob();
  const record = await recordOf(studentId, id);
  assert.equal(record.status, 'completed');
  assert.equal(record.recordedScoreAtCompletion, 40);
  assert.equal(record.completedAt, iso(closes));
});

// Where a student's dates are kept only in their own document, nothing on the
// lesson changes and no trigger runs: the row's next look finds the time given.
// Where the lesson keeps a copy, the trigger wakes the row at once.
for (const [name, lessonKeepsACopy] of [['personal', false], ['personalCopy', true]]) {
  test(`nothing saved, then one student gets more time: ${lessonKeepsACopy ? 'the trigger wakes the row' : 'found at the next look'}`, async () => {
    const { id, studentId, save: saveFirst } = await begin(name);
    await closeSoon(id, 500);
    await wait(900);
    await runJob();
    const ref = db.collection('assignments').doc(id);
    const previous = await ref.get();
    const closes = Date.now() + 3000;
    await fns.setStudentAssignmentControls.run(teacherRequest({ assignmentId: id, classId: CLASS, studentIds: [studentId], change: { kind: 'teacherExtension', lateDueAtMs: closes } }, TEACHER));
    if (lessonKeepsACopy) {
      await fns.expediteCheckpointsOnSectionClose.run({ params: { assignmentId: id }, data: { before: previous, after: await ref.get() } });
      await runJob();
      assert.equal((await rowOf(studentId, id)).candidateFinalizeAt.toMillis(), closes);
    }
    await saveFirst();
    await wait(Math.max(0, closes + 500 - Date.now()));
    if (lessonKeepsACopy) await runJob(); else await nextLook(studentId, id);
    const record = await recordOf(studentId, id);
    assert.equal(record.status, 'completed');
    assert.equal(record.completedAt, iso(closes));
  });
}

test('a student out of the class at the close is turned in when back; a lesson made secure, when it no longer is', async () => {
  for (const [name, out, back, reason] of [
    ['movedOut', () => db.collection('grades').doc(O.movedOut).update({ classId: `${P}elsewhere` }), () => db.collection('grades').doc(O.movedOut).update({ classId: CLASS }), 'not-assigned-to-class'],
    ['secure', () => db.collection('assignments').doc(lessonOf('secure')).update({ secure: true }), () => db.collection('assignments').doc(lessonOf('secure')).update({ secure: false }), 'secure-assignment'],
  ]) {
    const { id, studentId, record, save: saveFirst } = await begin(name);
    await saveFirst();
    await closeSoon(id, 300);
    await out();
    await wait(700);
    await runJob();
    assert.deepEqual(await recordOf(studentId, id), record, `${name}: nothing is graded meanwhile`);
    assert.deepEqual([(await rowOf(studentId, id)).status, (await rowOf(studentId, id)).reason], ['recovery-open', reason]);
    await back();
    await nextLook(studentId, id);
    assert.equal((await recordOf(studentId, id)).status, 'completed', name);
  }
});

test('a job hours late takes only what the server had by the close', async () => {
  const saved = await begin('lateSaved');
  const changed = await begin('lateChanged');
  await saved.save();
  await changed.save();
  const setSavedAt = (studentId, id, ms) => db.collection('studentWorkspaceDrafts').doc(recoveryDraftDocumentId({ studentId, assignmentId: id })).update({ updatedAt: admin.firestore.Timestamp.fromMillis(ms) });
  await setSavedAt(saved.studentId, saved.id, await closeSoon(saved.id, -2 * 3_600_000));
  await setSavedAt(changed.studentId, changed.id, 1 + await closeSoon(changed.id, -2 * 3_600_000));
  await runJob();
  assert.equal((await recordOf(saved.studentId, saved.id)).status, 'completed', 'saved at the very close');
  assert.deepEqual(await recordOf(changed.studentId, changed.id), changed.record, 'a millisecond after it: not turned in');
});

test('the date moves while the answers are being read: they are read again for the new close', async () => {
  const { id, studentId, record, save: saveFirst } = await begin('twoReads');
  await saveFirst();
  await closeSoon(id, 300);
  await wait(700);
  await runJobWhile(() => db.collection('assignments').doc(id).update({ lateDueAt: iso(Date.now() - 100) }));
  assert.deepEqual(await recordOf(studentId, id), record, 'never graded with answers read for another close');
  await runJob();
  assert.equal((await recordOf(studentId, id)).status, 'completed');
});

test('a row settled while the answers are being read is left settled', async () => {
  const { id, studentId, record, save: saveFirst } = await begin('settledMeanwhile');
  await saveFirst();
  await closeSoon(id, 300);
  await wait(700);
  await runJobWhile(() => rowRef(studentId, id).update({ status: 'recovery-turned-in' }));
  assert.deepEqual(await recordOf(studentId, id), record);
  assert.equal((await rowOf(studentId, id)).status, 'recovery-turned-in');
});

test('given up after thirty days, then the class gets more time: opened again and turned in at the new close', async () => {
  const { id, studentId, save: saveFirst } = await begin('givenUp');
  await closeSoon(id, 300);
  await wait(700);
  await runJob();
  await rowRef(studentId, id).update({ unsettledSince: new Date(Date.now() - 30 * DAY) });
  await nextLook(studentId, id);
  const row = await rowOf(studentId, id);
  assert.deepEqual([row.status, row.candidateFinalizeAt], ['recovery-nothing-saved', null]);

  const closes = await closeSoon(id, 2500);
  assert.deepEqual([(await rowOf(studentId, id)).status, (await rowOf(studentId, id)).unsettledSince], ['recovery-open', null], 'thirty new days');
  await saveFirst();
  await wait(Math.max(0, closes + 500 - Date.now()));
  await runJob();
  const record = await recordOf(studentId, id);
  assert.equal(record.status, 'completed');
  assert.equal(record.completedAt, iso(closes));

  // Finished: no date opens it again.
  await closeSoon(id, 60_000);
  assert.equal((await rowOf(studentId, id)).status, 'recovery-turned-in');
});

test('given up while out of the class: a new date opens it again too', async () => {
  const { id, studentId, save: saveFirst } = await begin('outGivenUp');
  await saveFirst();
  await db.collection('grades').doc(studentId).update({ classId: `${P}elsewhere` });
  await rowRef(studentId, id).update({ unsettledSince: new Date(Date.now() - 30 * DAY) });
  await nextLook(studentId, id);
  assert.equal((await rowOf(studentId, id)).status, 'recovery-invalid-context');
  await db.collection('grades').doc(studentId).update({ classId: CLASS });
  await closeSoon(id, 300);
  await wait(700);
  await runJob();
  assert.equal((await recordOf(studentId, id)).status, 'completed');
});

test('a lesson with no final date: looked at less and less, and at once when it gets one', async () => {
  const { id, studentId, save: saveFirst } = await begin('noDate');
  await saveFirst();
  await db.collection('assignments').doc(id).update({ dueAt: null, lateDueAt: null });
  await nextLook(studentId, id);
  assert.equal((await rowOf(studentId, id)).reason, 'no-final-date');
  assert.ok((await rowOf(studentId, id)).unsettledSince, 'the thirty days have begun');
  await closeSoon(id, 300);
  await wait(700);
  await runJob();
  assert.equal((await recordOf(studentId, id)).status, 'completed');
});

test('a lesson saved with no date changed asks for no rows at all', async () => {
  const ref = db.collection('assignments').doc(ID);
  const previous = await ref.get();
  await ref.update({ title: 'Renamed' });
  const later = await ref.get();
  const asked = [];
  const real = db.collection;
  db.collection = function listed(name) { asked.push(name); return real.call(this, name); };
  try { await fns.expediteCheckpointsOnSectionClose.run({ params: { assignmentId: ID }, data: { before: previous, after: later } }); } finally { delete db.collection; }
  assert.deepEqual(asked.filter((name) => name === 'studentResponseCheckpoints'), []);
});

test('an answer changed after the close: the one saved at the close is graded', async () => {
  const record = await recordOf(S.changedLate);
  assert.equal(record.results[started.changedLate.plan.items[0].itemId].isCorrect, true);
  assert.equal(record.rawScore, 40);
});

test('a student with an extension keeps working, and is looked at again at their own close', async () => {
  assert.equal((await recordOf(S.extended)).status, 'inProgress');
  const row = await rowOf(S.extended);
  assert.equal(row.status, 'recovery-open');
  assert.equal(row.candidateFinalizeAt.toMillis(), Date.parse(iso(NOW + 5 * DAY)));
});

test('a Recovery open before this shipped, and one already submitted, are left byte for byte', async () => {
  assert.equal(JSON.stringify(await gradeDoc(S.oldWay)), oldWayBefore);
  assert.equal((await rowOf(S.oldWay)).reason, 'not-enrolled');
  assert.equal(JSON.stringify(await gradeDoc(S.submitted)), submittedBefore);
  assert.equal((await rowOf(S.submitted)).reason, 'already-completed');
});

/** Two right answers, and a third question MathMaster could not grade: held, then given a replacement. */
const holdAndReplace = async (studentId, id) => {
  const record = await start(studentId, id);
  const [r1, r2] = record.plan.items;
  const responses = { [r1.itemId]: await correctResponse(id, r1), [r2.itemId]: await correctResponse(id, r2) };
  // The teacher re-tunes Q3: its pin no longer replays, and nothing else covers its skill.
  const stored = await lessonNow(id);
  const sections = [{ ...stored.sections[0], questions: [DOL[0], DOL[1], { ...DOL[2], questionFamily: { id: 'functions.identifyIntercepts', constraints: { interceptRange: [-6, 6] } } }] }];
  await db.collection('assignments').doc(id).update({ sections });
  assert.equal((await recovery(studentId, id, 'submit', { responses })).held, true);
  // Held, with nothing for the student to answer: at a look now it is not waiting.
  await rowRef(studentId, id).update({ candidateFinalizeAt: new Date(0) });
  await runJob();
  assert.equal((await rowOf(studentId, id)).reason, 'already-held');

  await fns.resolveHeldSectionRecovery.run(teacherRequest({ studentId: studentId, assignmentId: id, section: 'dol', action: 'issueReplacement' }, TEACHER));
  return { responses, r1 };
};

test('a held Recovery given a replacement: its saved answer is turned in, the graded ones are kept', async () => {
  const { r1 } = await holdAndReplace(HELD, HELD_ID);
  assert.equal((await rowOf(HELD, HELD_ID)).status, 'recovery-open', 'the replacement gives the student time again');
  const held = await recordOf(HELD, HELD_ID);
  const replacement = held.plan.items.find((item) => item.replaces);
  await save(HELD, HELD_ID, held, replacement, { response: await correctResponse(HELD_ID, replacement) });
  await closeSoon(HELD_ID, 1000);
  await wait(1700);
  await runJob();
  const settled = await recordOf(HELD, HELD_ID);
  assert.equal(settled.status, 'completed');
  assert.equal(settled.rawScore, 100);
  assert.deepEqual(settled.results[r1.itemId], held.results[r1.itemId], 'an answer already graded is not graded again');
  assert.equal(settled.results[replacement.itemId].isCorrect, true);
});

test('a replacement the student never answers: still held, with no 0 for it', async () => {
  const id = lessonOf('silent');
  await db.collection('assignments').doc(id).set(lesson(id));
  await db.collection('grades').doc(O.silent).set({
    displayName: O.silent, classId: CLASS, classPeriod: 'Period 3', assignedTeacherEmail: TEACHER, status: 'active', gradesByAssignment: { [id]: THIRTY },
  });
  const { responses } = await holdAndReplace(O.silent, id);
  // The answers already graded are saved on the account too, as the page leaves them.
  const held = await recordOf(O.silent, id);
  for (const item of held.plan.items.filter((entry) => responses[entry.itemId])) await save(O.silent, id, held, item, { response: responses[item.itemId] });
  await closeSoon(id, 500);
  await wait(900);
  await runJob();
  assert.deepEqual(await recordOf(O.silent, id), held);
  assert.equal((await rowOf(O.silent, id)).reason, 'no-finished-answer-saved');
});

test('when the Recovery half has used its time, the exit tickets still run and the next Recovery waits a minute', async () => {
  const waiting = [S.oneSaved, S.missing];
  await Promise.all(waiting.map((studentId) => rowRef(studentId).update({ status: 'recovery-open', candidateFinalizeAt: new Date(0) })));
  const exitTicket = db.collection('studentResponseCheckpoints').doc(`${P}exit-ticket`);
  // With its district, as the browser saves one (BROWSER_CARRIES_DISTRICT): the job's walk is scoped by district.
  await exitTicket.set({ status: 'active', studentId: S.oneSaved, assignmentId: ID, candidateFinalizeAt: new Date(0), [DISTRICT_FIELD]: resolveDistrictProfile().id });
  // The first Recovery really takes the whole 20 seconds; nothing here fakes a clock.
  const real = db.runTransaction;
  let slowed = false;
  db.runTransaction = async function slow(...given) {
    if (!slowed) { slowed = true; await wait(RECOVERY_TURN_IN_BUDGET_MS + 100); }
    return real.apply(this, given);
  };
  try { await runJob(); } finally { delete db.runTransaction; }
  const stillWaiting = async () => (await Promise.all(waiting.map((studentId) => rowOf(studentId)))).filter((row) => row.status === 'recovery-open').length;
  assert.equal(await stillWaiting(), 1, 'one settled, one not started');
  assert.notEqual((await exitTicket.get()).data().status, 'active', 'the exit ticket was decided in the same run');
  await runJob();
  assert.equal(await stillWaiting(), 0, 'the next minute takes it');
});
