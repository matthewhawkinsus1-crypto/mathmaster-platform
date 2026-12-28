// LATE POINTS, AGAINST REAL FIRESTORE AND THE REAL FUNCTIONS (functions/shared/
// latePoints.mjs; teacher settings, step 4).
//
// `npm run test:challenge-finish` globs tests/integration/*.test.mjs and runs
// this file. Alone:
//   firebase emulators:exec --only firestore --project mathmaster-late-points \
//     --config tests/browser/emulator/firebase.json \
//     "node --import ./tests/integration/support/emulatorTransactions.mjs --test tests/integration/latePoints.test.mjs"
//
// Each road by which a student is given time after a late answer was marked
// gives its points back: a teacher's extension, an absence extension, the
// lesson's due date moved later, and more time in the student's plan. And the
// real ingestion counts an answer from the day it reached the server.
//
// Every id here starts with `lpt-`: integration files share one emulator.
import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { db, fns, studentRequest, teacherRequest } from './canonicalPersistenceHarness.mjs';
import { buildSupportProjection } from '../../functions/shared/supportProfileModel.mjs';
import { lateDaysBetween } from '../../functions/shared/latePoints.mjs';
import { TODAY_RULES } from '../../functions/shared/lessonRules.mjs';

globalThis.__LESSON_RULES__ = true;
globalThis.__LATE_POINTS__ = true;

const P = 'lpt-';
const TEACHER = 'lpt.teacher@example.com';
const [CLASS, OTHER_CLASS, STUDENT, MATE, LESSON] = ['class', 'other-class', 'student', 'mate', 'lesson'].map((name) => `${P}${name}`);
const DAY = 86_400_000;
const NOW = Date.now();
const iso = (ms) => new Date(ms).toISOString();
const at = (when) => Date.parse(`${when}-06:00`);

const question = (index) => ({ questionId: `${LESSON}-q${index}`, id: `${LESSON}-q${index}`, type: 'literal', activityRole: 'classwork', prompt: `Question ${index}`, solveFor: 'y', acceptedAnswers: ['2x+1'] });
const lesson = (dueMs, lateMs) => ({
  title: 'Slope', assignedClassIds: [CLASS], schemaVersion: 5, releaseAt: iso(dueMs - 5 * DAY), dueAt: iso(dueMs), lateDueAt: iso(lateMs),
  sections: [{ id: `${LESSON}-cw`, role: 'classwork', title: 'Classwork', questions: [question(0), question(1)] }],
  sectionAccess: { classwork: { defaultState: 'open', overridesByClassId: {} } },
  lessonRules: { byClassId: { [CLASS]: { version: 1, givenAt: iso(dueMs - 5 * DAY), rules: { ...TODAY_RULES, latePointsEachDay: 10, lateLowestCredit: 50 } } } },
});
const late = (answeredAtMs, days) => ({
  status: 'correct', attemptCount: 1, totalAttempts: 1, lastAttemptAt: iso(answeredAtMs),
  latePoints: { days, keeps: 100 - 10 * days, floor: 0, answeredAt: iso(answeredAtMs), classId: CLASS, role: 'classwork' },
});
const gradeOf = async (id = STUDENT) => (await db.collection('grades').doc(id).get()).data();
const daysOf = async (id = STUDENT) => Object.fromEntries(Object.entries((await gradeOf(id)).gradesByAssignment[LESSON]).map(([index, record]) => [index, record.latePoints ? `${record.latePoints.days}:${record.latePoints.keeps}` : null]));
const seed = async (lessonData, tracker, { profile = null } = {}) => {
  await db.collection('assignments').doc(LESSON).set(lessonData);
  for (const id of [STUDENT, MATE]) {
    // eslint-disable-next-line no-await-in-loop
    await db.collection('grades').doc(id).set({ displayName: id, classId: CLASS, classPeriod: 'Period 1', assignedTeacherEmail: TEACHER, status: 'active', gradesByAssignment: { [LESSON]: tracker }, ...(profile ? { profile } : {}) });
  }
};
const teardown = async () => {
  for (const name of ['assignments', 'classes', 'studentAssignmentOverrides', 'studentSubmissionReceipts', 'studentWorkspaceDrafts', 'responseInspectionEvidence', 'attemptEvidence']) {
    // eslint-disable-next-line no-await-in-loop
    const found = await db.collection(name).get();
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(found.docs.filter((doc) => doc.id.startsWith(P) || String(doc.data()?.studentId || '').startsWith(P)).map((doc) => doc.ref.delete()));
  }
  await Promise.all([STUDENT, MATE].map((id) => db.recursiveDelete(db.collection('grades').doc(id))));
};

before(async () => { await teardown(); });
beforeEach(async () => {
  await teardown();
  for (const id of [CLASS, OTHER_CLASS]) {
    // eslint-disable-next-line no-await-in-loop
    await db.collection('classes').doc(id).set({ name: id, period: 'Period 1', teacherOfRecord: TEACHER, status: 'active', course: 'algebra1' });
  }
});
after(teardown);

test('a teacher’s extension gives the points back, to that student alone', async () => {
  await seed(lesson(NOW - 9 * DAY, NOW + DAY), { 0: late(NOW - DAY, 3) });
  await fns.setStudentAssignmentControls.run(teacherRequest({ assignmentId: LESSON, classId: CLASS, studentIds: [STUDENT], change: { kind: 'teacherExtension', lateDueAtMs: NOW + 2 * DAY } }, TEACHER));
  assert.deepEqual([await daysOf(), await daysOf(MATE)], [{ 0: null }, { 0: '3:70' }]);
});

test('an absence extension gives them back too', async () => {
  await seed(lesson(NOW - 9 * DAY, NOW + DAY), { 0: late(NOW - DAY, 3) });
  await fns.applyStudentAttendanceExtension.run(teacherRequest({ classId: CLASS, studentId: STUDENT, assignmentId: LESSON, proposedLateDueAtMs: NOW + 2 * DAY, extension: { dateKey: '2099-01-01', meetingsGranted: 1, sourceAbsenceDates: ['2026-09-01'] } }, TEACHER));
  assert.deepEqual([await daysOf(), await daysOf(MATE)], [{ 0: null }, { 0: '3:70' }]);
});

// Thursday 14 January 2027. Monday the 18th is a holiday.
const DUE = at('2027-01-14T23:59:00');
const CLOSE = at('2027-01-28T23:59:00');
const TRACKER = { 0: late(at('2027-01-15T10:00:00'), 1), 1: late(at('2027-01-20T10:00:00'), 3) };

test('a due date moved later counts the days again for the whole class; moved back, or sent twice, it changes nothing', async () => {
  await seed(lesson(DUE, CLOSE), TRACKER);
  const ref = db.collection('assignments').doc(LESSON);
  const move = async (dueMs) => {
    const was = await ref.get();
    await ref.update({ dueAt: iso(dueMs), dueDate: iso(dueMs) });
    const event = { params: { assignmentId: LESSON }, time: iso(NOW), data: { before: was, after: await ref.get() } };
    await fns.writeLessonRules.run(event);
    return event;
  };
  const event = await move(at('2027-01-19T23:59:00'));
  assert.deepEqual([await daysOf(), await daysOf(MATE)], [{ 0: null, 1: '1:90' }, { 0: null, 1: '1:90' }]);
  await fns.writeLessonRules.run(event);
  await move(DUE);
  assert.deepEqual(await daysOf(), { 0: null, 1: '1:90' }, 'never more than before');
  await fns.writeLessonRules.run(event);
  assert.deepEqual(await daysOf(), { 0: null, 1: '1:90' }, 'an event that comes late reads the lesson as it is now');
});

test('a due date taken off gives every point back', async () => {
  await seed(lesson(DUE, CLOSE), TRACKER);
  const ref = db.collection('assignments').doc(LESSON);
  const was = await ref.get();
  await ref.update({ dueAt: null, dueDate: null });
  await fns.writeLessonRules.run({ params: { assignmentId: LESSON }, time: iso(NOW), data: { before: was, after: await ref.get() } });
  assert.deepEqual([await daysOf(), await daysOf(MATE)], [{ 0: null, 1: null }, { 0: null, 1: null }]);
});

test('more time in a student’s plan gives back what it covers', async () => {
  await seed(lesson(DUE, CLOSE), TRACKER);
  const revision = { id: 'r1', revisionId: 'r1', revision: 1, status: 'active', effectiveStart: '2026-08-17', effectiveEnd: null, inclusionStatus: false, accommodations: [{ id: 'extra-time', params: { dueDateExtension: { mode: 'school-days', value: 2 } }, appliesTo: [] }], modifications: [] };
  const ref = db.collection('grades').doc(STUDENT);
  await ref.update({ profile: buildSupportProjection({ revisions: [revision], todayKey: '2027-01-14' }) });
  await ref.collection('supportProfileRevisions').doc('r1').set(revision);
  const event = { params: { studentId: STUDENT, revisionId: 'r1' }, time: iso(NOW), data: await ref.collection('supportProfileRevisions').doc('r1').get() };
  await fns.returnLatePointsForPlan.run(event);
  // Two more school days: Friday the 15th and Tuesday the 19th.
  assert.deepEqual([await daysOf(), await daysOf(MATE)], [{ 0: null, 1: '1:90' }, { 0: '1:90', 1: '3:70' }]);
  delete globalThis.__LATE_POINTS__;
  try {
    await db.collection('grades').doc(MATE).update({ profile: (await gradeOf()).profile });
    await fns.returnLatePointsForPlan.run({ ...event, params: { studentId: MATE, revisionId: 'r1' } });
    assert.deepEqual(await daysOf(MATE), { 0: '1:90', 1: '3:70' }, 'off, as shipped: nothing');
  } finally {
    globalThis.__LATE_POINTS__ = true;
  }
});

test('an answer that says it was given on time, and arrives weeks later, is late by when it arrived, unless the server held it', async () => {
  // Far enough back to pass any break.
  const due = NOW - 25 * DAY;
  await seed(lesson(due, NOW + 5 * DAY), {});
  const envelope = (questionIndex) => ({
    schemaVersion: 1, actionId: `${P}q${questionIndex}`, kind: 'ordinarySubmission', assignmentId: LESSON, questionIndex, questionId: `${LESSON}-q${questionIndex}`, variantIndex: 0, activityRole: 'classwork',
    capturedAt: due - 3_600_000, previousTotalAttempts: 0, record: { totalAttempts: 1, attemptCount: 1, status: 'attempted' },
    response: { kind: 'scalar', type: 'literal', value: '2x+1', fields: [] }, capturedSectionAccess: null, hasClassworkGrade: true, hasDolGrade: false,
  });
  // The student's saved work on question 1, last written an hour before it was due.
  await db.collection('studentWorkspaceDrafts').doc(`${STUDENT}__${LESSON}`).set({
    studentId: STUDENT, assignmentId: LESSON, updatedAt: new Date(due - 3_600_000),
    entries: [{ key: `draft:live:${STUDENT}:${LESSON}:1:0:literal`, valueJson: '"2x+1"', questionIndex: 1, variantIndex: 0, savedAt: due - 3_600_000 }],
  });
  const { receipts } = await fns.ingestStudentSubmissions.run(studentRequest(STUDENT, { submissions: [envelope(0), envelope(1)] }));
  assert.deepEqual(receipts.map((receipt) => receipt.disposition), ['accepted', 'accepted'], JSON.stringify(receipts));
  const { 0: arrived, 1: held } = (await gradeOf()).gradesByAssignment[LESSON];
  const days = lateDaysBetween(due, Date.now());
  assert.ok(days > 0);
  assert.equal(arrived.latePoints.days, days);
  assert.equal(arrived.status, 'correct');
  assert.ok(!('latePoints' in held), JSON.stringify(held.latePoints));
});
