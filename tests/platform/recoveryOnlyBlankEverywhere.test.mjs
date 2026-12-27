import test from 'node:test';
import assert from 'node:assert/strict';

import {
  fakeGoogle,
  passbackFirestore,
  requireFromFunctions,
  returnsOnlyTurnedInWork,
  runCallable,
  writeGrades,
} from './helpers/sectionPassbackHarness.mjs';
import { projectGradeTransferUnits } from '../../src/platform/gradeTransfer/gradeTransferProjection.js';
import { gradeSyncStatusLabel, recoveryOnlyBlankNotice } from '../../src/classroomGradeSyncUi.js';
import { canonicalPresentedSectionGrade } from '../../src/platform/grading/canonicalGradeProjection.js';
import { standInJobWalksNotScoped } from './helpers/jobWalksNotScoped.mjs';
import { standInDistrictsFromTheList } from './helpers/districtsFromTheList.mjs';

// R6 (scopeJobWalks on as shipped): these cases measure a job's walk as it was before R6 (its queries, fields
// and pages, over records that name no district, the job's body often called outside any district's pass), not
// the scope: scopeJobWalks is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/jobWalksNotScoped.mjs says where R6 as shipped is measured).
test.after(standInJobWalksNotScoped());

// R7 (knownDistrictsFromRecords on as shipped): nothing here holds a district's record, and these cases measure
// their own subject, not which districts are known: knownDistrictsFromRecords is stood in as off, by name, and
// every assertion is as it was (tests/platform/helpers/districtsFromTheList.mjs says where R7 as shipped is
// measured).
test.after(standInDistrictsFromTheList());

const { gradeSyncDocumentId, rosterLinkDocumentId } = requireFromFunctions('./lib/publication.js');
const queue = requireFromFunctions('./lib/classroomPushQueue.js');
const { CLASSROOM_SECTION_GRADE_RECONCILIATION_VERSION } = requireFromFunctions('./lib/classroomSectionGradeReconciliation.js');

const DAY = 86_400_000;
const iso = (offsetMs) => new Date(Date.now() + offsetMs).toISOString();
const COURSE = 'course-1';
const CLASS_ID = 'class-1';
const SECTIONS = ['warmup', 'classwork'];
const MAX_POINTS = 50;

// Warm-Up w1 (index 0); Classwork c1, c2 (1, 2).
const lesson = (extra = {}) => ({
  schemaVersion: 5, assignedClassIds: [CLASS_ID], releaseAt: iso(-30 * DAY), dueAt: iso(7 * DAY), lateDueAt: iso(9 * DAY),
  sections: [{ role: 'warmup', questions: [{ id: 'w1' }] }, { role: 'classwork', questions: [{ id: 'c1' }, { id: 'c2' }] }],
  ...extra,
});
const column = (sectionKey) => ({
  assignmentId: 'A1', status: 'published', publicationKind: 'section', sectionKey, courseId: COURSE,
  courseworkId: `cw-${sectionKey}`, teacherUid: 't1', maxPoints: MAX_POINTS,
  gradePassbackEnabled: false, sectionGradePassbackEnabled: true,
});
const answered = (index, status) => ({
  status, totalAttempts: 1, attemptCount: 1, variantIndex: 0, lastSubmissionId: `submit-${index}`,
  lastAttemptAt: '2026-11-10T15:00:00.000Z', partialCredit: status === 'correct' ? 100 : 0, bestPartialCredit: status === 'correct' ? 100 : 0,
});
// The Warm-Up done; Classwork c1 right, c2 not reached.
const WARMUP_DONE = { 0: answered(0, 'correct'), 1: answered(1, 'correct') };
const EVERYTHING_DONE = { 0: answered(0, 'correct'), 1: answered(1, 'correct'), 2: answered(2, 'correct') };
// The Warm-Up answered wrong with tries left; Classwork c1 right, c2 not reached.
const PARTIAL = { 0: answered(0, 'attempted'), 1: answered(1, 'correct') };

const classFixture = ({ assignment = lesson(), students }) => passbackFirestore({
  assignments: { A1: assignment },
  classroomLinks: Object.fromEntries(SECTIONS.map((key) => [`pub-${key}`, column(key)])),
  classroomRosterLinks: Object.fromEntries(Object.keys(students).map((id) => [rosterLinkDocumentId(COURSE, id), { googleUserId: `g-${id}` }])),
  grades: Object.fromEntries(Object.entries(students).map(([id, work]) => [id, {
    classId: CLASS_ID, profile: {}, gradesByAssignment: work ? { A1: structuredClone(work) } : {},
  }])),
});
const row = (db, studentId, key) => db.data(`classroomGradeSyncs/${gradeSyncDocumentId(`pub-${key}`, studentId)}`);
const rows = (db) => Object.fromEntries([...db.store.keys()].filter((key) => key.startsWith('classroomGradeSyncs/')).map((key) => [key, db.data(key)]));
// What one student's push asked Google, column by column (the trigger walks
// the columns in document-id order, which is not part of the contract).
const steps = (google) => Object.fromEntries(SECTIONS.map((key) => [key, google.calls
  .filter((call) => call.courseWorkId === `cw-${key}`)
  .map((call) => `${call.step}${call.refused ? ' (refused)' : ''}`)]));
const patchesOn = (google, key) => google.calls.filter((call) => call.step === 'patch' && call.courseWorkId === `cw-${key}`).map((call) => call.body);
const points = (percent) => Math.round((percent / 100) * MAX_POINTS * 100) / 100;
// MathMaster's own grade for one column, as the browser shows it.
const mathMasterGrade = (db, studentId, sectionKey) => canonicalPresentedSectionGrade({
  student: db.data(`grades/${studentId}`), assignment: { id: 'A1', ...db.data('assignments/A1') }, sectionKey,
});

const TEACHER_REQUEST = { auth: { uid: 't1', token: { role: 'teacher' } }, data: { assignmentId: 'A1' } };
const reconcile = (db) => runCallable('section', 'reconcileClassroomSectionGrades', { db, request: TEACHER_REQUEST });
const dueDateScheduler = (db) => runCallable('section', 'queueClassroomSectionGradeCheckpoints', { db, request: { scheduleTime: new Date().toISOString() } });

/** What drainClassroomPushQueue does with each due entry, and the section trigger that write wakes. */
// Each release a moment after the last: a signal identical to the one before
// is no change, and the fakes answer fast enough for two to share a millisecond.
let releases = 0;
async function releaseQueue({ db, googleFor }) {
  const entries = [...db.store.keys()].filter((key) => key.startsWith(`${queue.CLASSROOM_PUSH_QUEUE}/`)).sort();
  releases += 1;
  const releasedAt = new Date(Date.now() + releases).toISOString();
  const released = [];
  for (const key of entries) {
    const entry = db.data(key);
    // eslint-disable-next-line no-await-in-loop
    await writeGrades({
      db,
      google: googleFor[entry.studentId],
      studentId: entry.studentId,
      change: (grades) => ({
        ...grades,
        classroomReleaseSignals: { ...grades.classroomReleaseSignals, [entry.assignmentId]: queue.releaseSignalFor(entry, releasedAt) },
      }),
    });
    // eslint-disable-next-line no-await-in-loop
    await db.doc(key).delete();
    released.push(`${entry.reason} ${entry.studentId}`);
  }
  return released;
}

// Owner 2026-12-27: no automatic zero for the untouched parts of a student who
// only finished a Recovery, in Google Classroom as in TEAMS. A student who
// answered even one question still gets zeros after the final date.
const recovery = { A1: { warmup: { schemaVersion: 1, section: 'warmup', status: 'completed', type: 'recovery', rawScore: 80, cap: 90, opportunitiesUsed: 1 } } };
const STUDENTS = {
  only: {},
  oneAnswer: { gradesByAssignment: { A1: { 1: answered(1, 'attempted') } } },
  none: {},
};
const patched = (google) => Object.fromEntries(SECTIONS.map((key) => [key, patchesOn(google, key).map((body) => body.draftGrade)]));

async function recoveryOnlyAtFinal() {
  const db = classFixture({ students: Object.fromEntries(Object.keys(STUDENTS).map((id) => [id, null])) });
  const googleFor = Object.fromEntries(Object.keys(STUDENTS).map((id) => [id, fakeGoogle({ states: { 'cw-warmup': 'TURNED_IN', 'cw-classwork': 'TURNED_IN' } })]));
  for (const id of ['only', 'oneAnswer']) {
    // eslint-disable-next-line no-await-in-loop
    await writeGrades({ db, google: googleFor[id], studentId: id, change: (grades) => ({ ...grades, ...structuredClone(STUDENTS[id]), sectionRecoveryByAssignment: structuredClone(recovery) }) });
  }
  const beforeFinal = Object.fromEntries(Object.entries(googleFor).map(([id, google]) => [id, patched(google)]));
  Object.values(googleFor).forEach((google) => { google.calls.length = 0; });
  db.store.set('assignments/A1', { ...db.data('assignments/A1'), dueAt: iso(-2 * DAY), lateDueAt: iso(-60_000) });
  await dueDateScheduler(db);
  await releaseQueue({ db, googleFor });
  return { db, googleFor, beforeFinal };
}

test('the final cutoff sends no zero for the parts a Recovery-only student never touched', async () => {
  const { db, googleFor, beforeFinal } = await recoveryOnlyAtFinal();
  assert.deepEqual(beforeFinal.only.warmup, [points(80)], 'the recovered part itself is sent');
  assert.deepEqual(patched(googleFor.only).classwork, [], 'nothing for the untouched part');
  assert.equal(beforeFinal.only.classwork.length, 0);
  const blank = row(db, 'only', 'classwork');
  assert.equal(blank.status, 'skipped-no-work');
  assert.equal(blank.grade, null);
  assert.match(blank.message, /left blank: no zero was sent/);
  assert.equal(gradeSyncStatusLabel(blank), 'Left blank: Recovery only');
  assert.equal(row(db, 'only', 'warmup').grade, 80);
});

test('one answered question, or no Recovery, keeps today’s final-cutoff grades', async () => {
  const { db, googleFor } = await recoveryOnlyAtFinal();
  assert.equal(row(db, 'oneAnswer', 'classwork').grade, 0);
  assert.deepEqual(patched(googleFor.oneAnswer).classwork.length, 1);
  assert.deepEqual(patched(googleFor.none), { warmup: [0], classwork: [0] });
});

test('a zero Classroom already holds is left as it is', async () => {
  const { db, googleFor } = await recoveryOnlyAtFinal();
  const held = { ...row(db, 'only', 'classwork'), status: 'synced', grade: 0, classroomGrade: 0, message: '' };
  db.store.set(`classroomGradeSyncs/${gradeSyncDocumentId('pub-classwork', 'only')}`, held);
  googleFor.only.calls.length = 0;
  await reconcile(db);
  await releaseQueue({ db, googleFor });
  assert.deepEqual(patched(googleFor.only).classwork, []);
  assert.equal(row(db, 'only', 'classwork').status, 'synced');
  assert.equal(row(db, 'only', 'classwork').grade, 0);
});

test('Grade Export and the Classroom dialog say what stays blank', () => {
  const assignment = { id: 'A1', ...lesson({ dueAt: iso(-2 * DAY), lateDueAt: iso(-60_000) }) };
  const student = { id: 'only', sisStudentId: '1500101', classId: CLASS_ID, sectionRecoveryByAssignment: recovery, gradesByAssignment: {} };
  const { units } = projectGradeTransferUnits({
    classes: [{ classId: CLASS_ID, teacherOfRecord: 'teacher@school.org' }], assignments: [assignment], students: [student], teacherEmail: 'teacher@school.org',
  });
  const classwork = units.flatMap((unit) => unit.sectionUnits || [unit]).find((unit) => unit.sectionKey === 'classwork');
  assert.deepEqual(classwork.problems.map((problem) => problem.reason), ['Only a Recovery is on record: left blank, no zero sent']);
  assert.match(recoveryOnlyBlankNotice([student], 'A1'), /^1 student has only a Recovery/);
  assert.equal(recoveryOnlyBlankNotice([{ ...student, gradesByAssignment: { A1: { 1: answered(1, 'attempted') } } }], 'A1'), '');
});

/** One student with these grade-document fields, through the final cutoff. */
async function oneAtFinal(extra, afterwards = null) {
  const db = classFixture({ students: { s: null } });
  const googleFor = { s: fakeGoogle({ states: { 'cw-warmup': 'TURNED_IN', 'cw-classwork': 'TURNED_IN' } }) };
  const write = (fields) => writeGrades({ db, google: googleFor.s, studentId: 's', change: (grades) => ({ ...grades, ...structuredClone(fields) }) });
  await write(extra);
  googleFor.s.calls.length = 0;
  db.store.set('assignments/A1', { ...db.data('assignments/A1'), dueAt: iso(-2 * DAY), lateDueAt: iso(-60_000) });
  await dueDateScheduler(db);
  await releaseQueue({ db, googleFor });
  if (afterwards) await write(afterwards);
  return { db, sent: patched(googleFor.s) };
}
const held = { A1: { warmup: { ...recovery.A1.warmup, status: 'held', rawScore: null } } };

test('a Recovery held for the teacher leaves the other parts blank, before and after it is settled', async () => {
  const { db, sent } = await oneAtFinal({ sectionRecoveryByAssignment: held }, { sectionRecoveryByAssignment: recovery });
  assert.deepEqual(sent.classwork, []);
  assert.equal(row(db, 's', 'classwork').grade, null);
  assert.match(row(db, 's', 'classwork').message, /left blank/);
});

test('a teacher’s section zero on the untouched part is sent', async () => {
  const zero = { active: true, score: 0, persistent: true, source: 'teacher-section-zero' };
  const { sent } = await oneAtFinal({ sectionRecoveryByAssignment: recovery, teacherGradeOverridesByAssignment: { A1: { 1: zero, 2: zero } } });
  assert.deepEqual(sent.classwork, [0]);
});

test('a Live Challenge Warm-Up result is work of the student’s own, so zeros go as before', async () => {
  const { sent } = await oneAtFinal({ sectionRecoveryByAssignment: recovery, warmupChallengeByAssignment: { A1: { roundsAvailable: 5, correct: 4 } } });
  assert.deepEqual(sent.classwork, [0]);
});

test('a teacher’s grade for the whole assignment is sent to every part', async () => {
  const { db } = await oneAtFinal({ sectionRecoveryByAssignment: recovery, teacherGradeOverridesByAssignment: { A1: { __assignment: { active: true, score: 70 } } } });
  // Sent when the teacher gave it, and still what the row says after the cutoff.
  assert.equal(row(db, 's', 'classwork').grade, 70);
});
