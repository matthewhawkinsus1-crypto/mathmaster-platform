// A CLASS'S RULES, AGAINST REAL FIRESTORE AND THE REAL FUNCTIONS
// (functions/shared/classRules.mjs; teacher settings, step 3).
//
// `npm run test:challenge-finish` globs tests/integration/*.test.mjs and runs
// this file. Alone:
//   firebase emulators:exec --only firestore --project mathmaster-class-rules \
//     --config tests/browser/emulator/firebase.json \
//     "node --import ./tests/integration/support/emulatorTransactions.mjs --test tests/integration/classRules.test.mjs"
//
// The class chooses, the lesson is given to it by the real trigger, and the
// real ingestion and Recovery callable go by what it was given with.
//
// Every id here starts with `clsrules-`: integration files share one emulator.
import test, { after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { db, fns, studentRequest } from './canonicalPersistenceHarness.mjs';

globalThis.__LESSON_RULES__ = true;
globalThis.__CLASS_RULES__ = true;

const P = 'clsrules-';
const TEACHER = 'clsrules.teacher@example.com';
const [CLASS, OTHER, STUDENT, MATE, LESSON] = ['class', 'other-class', 'student', 'mate', 'lesson'].map((name) => `${P}${name}`);
const DAY = 86_400_000;
const NOW = Date.now();
const iso = (ms) => new Date(ms).toISOString();
const PAST = iso(NOW - 3 * DAY).slice(0, 10);
const ROLES = ['warmup', 'classwork', 'practice', 'dol'];
const question = (role, index) => ({ questionId: `${LESSON}-q${index}`, id: `${LESSON}-q${index}`, type: 'literal', activityRole: role, prompt: `Question ${index}`, solveFor: 'y', acceptedAnswers: ['2x+1'] });
const LESSON_DATA = {
  title: 'Slope', assignedClassIds: [CLASS, OTHER], schemaVersion: 5, releaseAt: iso(NOW - 4 * DAY), dueAt: iso(NOW + DAY), lateDueAt: iso(NOW + 5 * DAY),
  warmup: { instructionDate: PAST }, dol: { instructionDate: PAST },
  sections: ROLES.map((role, index) => ({ id: `${LESSON}-${role}`, role, title: role, questions: [question(role, index)] })),
  sectionAccess: { classwork: { defaultState: 'open', overridesByClassId: {} }, practice: { defaultState: 'open', overridesByClassId: {} } },
  gradingPolicy: { attemptPolicy: 'rolePolicy', scoring: 'platformDefault' },
};
// Three misses: open where tries are unlimited, closed where there are three.
const missed = (status) => ({ status, attemptCount: 3, totalAttempts: 3 });
const teardown = async () => {
  for (const name of ['assignments', 'classes', 'classTeachingSettings', 'studentSupportEvents', 'studentSubmissionReceipts', 'attemptEvidence']) {
    // eslint-disable-next-line no-await-in-loop
    const found = await db.collection(name).get();
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(found.docs.filter((doc) => doc.id.startsWith(P) || String(doc.data()?.studentId || '').startsWith(P)).map((doc) => doc.ref.delete()));
  }
  await Promise.all([STUDENT, MATE].map((id) => db.recursiveDelete(db.collection('grades').doc(id))));
};
beforeEach(async () => {
  await teardown();
  const ref = db.collection('assignments').doc(LESSON);
  await Promise.all([
    ...[CLASS, OTHER].map((id) => db.collection('classes').doc(id).set({ name: id, period: 'Period 1', teacherOfRecord: TEACHER, status: 'active', course: 'algebra1' })),
    db.collection('classTeachingSettings').doc(CLASS).set({ classId: CLASS, values: { classworkPracticeTries: 'unlimited', recoveryOffered: false }, revision: 1, updatedAt: iso(NOW - 9 * DAY) }),
    ...[[STUDENT, CLASS, 'attempted'], [MATE, OTHER, 'expired']].map(([id, classId, status]) => db.collection('grades').doc(id).set({
      displayName: id, classId, classPeriod: 'Period 1', assignedTeacherEmail: TEACHER, status: 'active', gradesByAssignment: { [LESSON]: { 1: missed(status), 2: missed(status) } },
    })),
    ref.set(LESSON_DATA),
  ]);
  await fns.writeLessonRules.run({ params: { assignmentId: LESSON }, time: iso(NOW - 4 * DAY), data: { before: { exists: false, data: () => undefined }, after: await ref.get() } });
});
after(teardown);

const answer = async (studentId, questionIndex) => {
  const { receipts } = await fns.ingestStudentSubmissions.run(studentRequest(studentId, { submissions: [{
    schemaVersion: 1, actionId: `${studentId}-q${questionIndex}`, kind: 'ordinarySubmission', assignmentId: LESSON, questionIndex, questionId: `${LESSON}-q${questionIndex}`, variantIndex: 0, activityRole: ROLES[questionIndex],
    capturedAt: Date.now(), previousTotalAttempts: 3, record: { totalAttempts: 4, attemptCount: 4, status: 'attempted' },
    response: { kind: 'scalar', type: 'literal', value: '2x+1', fields: [] }, capturedSectionAccess: null, hasClassworkGrade: true, hasDolGrade: false,
  }] }));
  const record = (await db.collection('grades').doc(studentId).get()).data().gradesByAssignment[LESSON][questionIndex];
  return { disposition: receipts[0].disposition, status: record.status, attemptCount: record.attemptCount };
};

test('a fourth try is taken where the class gives unlimited tries, and not in the other class', async () => {
  const given = (await db.collection('assignments').doc(LESSON).get()).data();
  assert.deepEqual(Object.keys(given.lessonRules.byClassId), [CLASS]);
  assert.deepEqual(given.gradingPolicy, LESSON_DATA.gradingPolicy, 'the lesson’s own policy is as it was');
  for (const index of [1, 2]) {
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(await answer(STUDENT, index), { disposition: 'accepted', status: 'correct', attemptCount: 4 });
    // eslint-disable-next-line no-await-in-loop
    const mate = await answer(MATE, index);
    assert.notEqual(mate.disposition, 'accepted');
    assert.deepEqual([mate.status, mate.attemptCount], ['expired', 3]);
  }
});

const recovery = async (studentId, action = 'status') => fns.advanceSectionRecovery.run(studentRequest(studentId, { assignmentId: LESSON, section: 'dol', action }));

test('Recovery off in one class: refused there, but not after an excused absence, nor in the other class', async () => {
  const reason = async (studentId) => (await recovery(studentId)).eligibility.reason;
  assert.equal(await reason(STUDENT), 'policy-disabled');
  assert.notEqual(await reason(MATE), 'policy-disabled');
  await assert.rejects(() => recovery(STUDENT, 'practice'), /only for an excused absence/);
  await db.collection('studentSupportEvents').doc(`${P}absence`).set({
    kind: 'attendanceHistory', studentId: STUDENT, classId: CLASS, dateKey: PAST, evidence: { dateKey: PAST, mark: 'excused', markedAt: NOW - DAY },
  });
  const { eligibility } = await recovery(STUDENT);
  assert.notEqual(eligibility.reason, 'policy-disabled');
  assert.deepEqual([eligibility.type, eligibility.cap], ['excusedMakeUp', 100]);
});
