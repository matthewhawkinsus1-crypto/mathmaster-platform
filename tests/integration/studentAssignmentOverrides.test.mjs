// A STUDENT'S PRIVATE ASSIGNMENT CONTROLS, AGAINST REAL FIRESTORE.
//
// HOW TO RUN:
//   firebase emulators:exec --only firestore --project mathmaster-overrides \
//     --config tests/browser/emulator/firebase.json \
//     "node --import ./tests/integration/support/emulatorTransactions.mjs --test tests/integration/studentAssignmentOverrides.test.mjs"
// (`npm run test:challenge-finish` globs tests/integration/*.test.mjs and runs
// this file too.)
//
// The pure resolver, merge and planners are pinned in
// tests/platform/studentAssignmentOverrides.test.mjs and the rules in
// tests/rules/studentAssignmentOverrideRules.test.mjs. This file runs the REAL
// exported Cloud Functions against the emulator and proves what production
// relies on:
//
//   * the teacher of record grants an extension, an attempt, an excusal and a
//     reopen through the callables — nobody else can;
//   * submission ingestion and the deadline finalizer honour the stored private
//     controls and ignore every forged or legacy-shaped claim in a payload;
//   * offline work captured inside the window still counts when it arrives late;
//   * Recovery and Classroom passback use the student's own cutoff;
//   * every one of those server answers is the same whether the control sits
//     on the shared copy alone, on both, or in the private record alone;
//   * the staged migration: dry run, backfill (idempotent, resumable after an
//     interruption), strip (refused until the shared copy is retired; archives
//     first), the absorber, and restore — with every student's effective access
//     identical before and after;
//   * a class move re-authorizes the record. (Deleting a student also deletes
//     their Auth account, which this Firestore-only emulator cannot serve;
//     that path is pinned in the unit suite.)
//
// Every id here starts with `sao-`, and every migration call is scoped to that
// prefix: integration files share one emulator and run in parallel, and
// tests/integration/assignmentPrivacyMigration.test.mjs counts the whole
// collection. For the same reason no fixture carries a pre-#415 extension
// with its absence details (that suite counts those); that path reuses the
// #415 planner and is pinned in the unit suite.

import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';

import {
  db, fns, patchGradeCalls, refusal, repo, resetClassroomCalls, runClassroomSync, studentRequest, teacherRequest,
} from './canonicalPersistenceHarness.mjs';
import {
  STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION,
  ASSIGNMENT_OVERRIDE_EVENTS_COLLECTION,
  ASSIGNMENT_OVERRIDE_ARCHIVES_COLLECTION,
  MAX_TEACHER_GRANTED_ATTEMPTS,
  OVERRIDE_MIGRATION_ID,
  OVERRIDE_STORAGE_FLAG,
  PLATFORM_MIGRATIONS_COLLECTION,
  legacyStudentIds,
  resolveStudentOverride,
  sharedAssignmentIsClean,
  studentAssignmentOverrideId,
} from '../../functions/shared/studentAssignmentOverrides.mjs';
import { stripAssignment } from '../../functions/shared/studentAssignmentOverrideStore.mjs';
import {
  OVERRIDE_MIGRATION_STAGE,
  RESTORE_CONFIRMATION,
  RETIRE_CONFIRMATION,
  RETIREMENT_GATE,
  STRIP_CONFIRMATION,
} from '../../functions/shared/overrideRetirementGate.mjs';
import { assignmentFinalCloseAt } from '../../functions/shared/sectionDeadline.mjs';
import { resolveTeacherGrantedExtraAttempts } from '../../functions/shared/attemptPolicy.mjs';
import {
  MAX_STUDENTS_PER_CONTROLS_CALL,
  classDolFieldPatch,
  controlsRequestKey,
  createControlsRequestGate,
  planStudentDolGrant,
  runStudentControlsCalls,
} from '../../src/platform/assessment/dolAttemptGrantClient.js';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { standInClaimNotRequired } from '../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const require = createRequire(import.meta.url);
const { rosterLinkDocumentId } = require(path.join(repo, 'functions/lib/publication.js'));
const { ADMIN_AUDIT_COLLECTION } = require(path.join(repo, 'functions/lib/auth.js'));
const { FieldValue } = require(path.join(repo, 'functions/node_modules/firebase-admin')).firestore;

const P = 'sao-';
const TEACHER_A = 'sao.teacher.a@example.com';
const TEACHER_B = 'sao.teacher.b@example.com';
const CLASS_A = `${P}class-a`;
const CLASS_B = `${P}class-b`;
const S1 = `${P}s1`; // gets an attendance extension
const S2 = `${P}s2`; // classmate, no controls
const S3 = `${P}s3`; // another class
const CLOSED = `${P}closed`; // class final cutoff passed yesterday
const OPEN = `${P}open`; // open now, with a DOL question
const DAY = 86_400_000;
const NOW = Date.now();
// A class of 61 for the DOL grants at scale (one more than a request carries),
// and a second class of the same teacher.
const CLASS_DOL = `${P}class-dol`;
const CLASS_DOL_2 = `${P}class-dol-2`;
const DOL_ROSTER = Array.from({ length: 61 }, (_, index) => ({ id: `${P}dol-${String(index).padStart(2, '0')}`, classId: CLASS_DOL }));
const DOL_ROSTER_2 = [{ id: `${P}dol2-a`, classId: CLASS_DOL_2 }, { id: `${P}dol2-b`, classId: CLASS_DOL_2 }];

const rootRequest = (data) => ({
  auth: { uid: 'sao-root', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } },
  data,
  rawRequest: { headers: {} },
});

const question = (assignmentId, index, activityRole, accepted) => ({
  questionId: `${assignmentId}-q${index}`,
  id: `${assignmentId}-q${index}`,
  type: 'literal',
  activityRole,
  prompt: `Question ${index}`,
  solveFor: 'y',
  acceptedAnswers: [accepted],
});

const closedAssignment = (id = CLOSED) => ({
  title: 'Closed lesson',
  assignedClassIds: [CLASS_A],
  schemaVersion: 5,
  releaseAt: new Date(NOW - 3 * DAY).toISOString(),
  dueAt: new Date(NOW - 2 * DAY).toISOString(),
  lateDueAt: new Date(NOW - DAY).toISOString(),
  sections: [
    { id: `${id}-cw`, role: 'classwork', title: 'Classwork', questions: [question(id, 0, 'classwork', '2x+1'), question(id, 1, 'classwork', 'x+5')] },
    { id: `${id}-dol`, role: 'dol', title: 'DOL', questions: [question(id, 2, 'dol', '9')] },
  ],
  sectionAccess: { classwork: { defaultState: 'open', overridesByClassId: {} } },
  dol: { enabled: true, minutesBeforeEnd: 10 },
});

const openAssignment = (id = OPEN) => ({
  title: 'Open lesson with a DOL',
  assignedClassIds: [CLASS_A],
  schemaVersion: 5,
  releaseAt: new Date(NOW - DAY).toISOString(),
  dueAt: new Date(NOW + DAY).toISOString(),
  lateDueAt: new Date(NOW + 2 * DAY).toISOString(),
  sections: [
    { id: `${id}-dol`, role: 'dol', title: 'DOL', questions: [question(id, 0, 'dol', '9')] },
    { id: `${id}-cw`, role: 'classwork', title: 'Classwork', questions: [question(id, 1, 'classwork', 'x+5')] },
  ],
  sectionAccess: { classwork: { defaultState: 'open', overridesByClassId: {} } },
  dol: { enabled: true, minutesBeforeEnd: 10 },
});

const envelope = ({ actionId, assignmentId, questionIndex, activityRole = 'classwork', value, capturedAt = Date.now(), previousTotalAttempts = 0, extra = {} }) => ({
  schemaVersion: 1,
  actionId,
  kind: 'ordinarySubmission',
  assignmentId,
  questionIndex,
  questionId: `${assignmentId}-q${questionIndex}`,
  variantIndex: 0,
  activityRole,
  capturedAt,
  previousTotalAttempts,
  record: { totalAttempts: previousTotalAttempts + 1, attemptCount: previousTotalAttempts + 1, status: 'attempted' },
  response: { kind: 'scalar', type: 'literal', value, fields: [] },
  capturedSectionAccess: null,
  hasClassworkGrade: activityRole === 'classwork',
  hasDolGrade: activityRole === 'dol',
  ...extra,
});

const ingest = async (studentId, submissions) => (await fns.ingestStudentSubmissions.run(studentRequest(studentId, { submissions }))).receipts;
const overrideDoc = (studentId, assignmentId) => db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(studentAssignmentOverrideId(studentId, assignmentId));
const readOverride = async (studentId, assignmentId) => (await overrideDoc(studentId, assignmentId).get()).data() || null;
const readAssignment = async (assignmentId) => (await db.collection('assignments').doc(assignmentId).get()).data() || {};
const readRecord = async (studentId, assignmentId, index) => ((await db.collection('grades').doc(studentId).get()).data()?.gradesByAssignment?.[assignmentId]?.[String(index)]) || {};
const events = async (studentId) => (await db.collection('grades').doc(studentId).collection(ASSIGNMENT_OVERRIDE_EVENTS_COLLECTION).get()).docs.map((doc) => ({ id: doc.id, ...doc.data() }));
const storage = (data) => fns.setAssignmentOverrideStorage.run(rootRequest(data));
// #432's shape. `true` is now the gated retire (below); `false`, the rollback, is never gated.
const setStorage = (sharedRetired) => storage({ sharedRetired });
const progressRef = () => db.collection(PLATFORM_MIGRATIONS_COLLECTION).doc(OVERRIDE_MIGRATION_ID);
const readProgress = async () => (await progressRef().get()).data() || {};
const readFlag = async () => (await db.collection('platformFlags').doc(OVERRIDE_STORAGE_FLAG).get()).data() || null;
const auditsFor = async (action) => (await db.collection(ADMIN_AUDIT_COLLECTION).where('action', '==', action).get()).docs.map((doc) => doc.data());
/** A refusal with the gate rows the callable attached to it. */
const refusedWith = async (promise) => {
  try {
    await promise;
    return null;
  } catch (error) {
    return { code: error?.code || null, message: String(error?.message || error), details: error?.details ?? null };
  }
};
const failingGates = (refused) => (refused?.details?.gates || []).filter((gate) => !gate.ok).map((gate) => gate.id).sort();
const migrate = (data) => fns.migrateStudentAssignmentOverrides.run(rootRequest({ assignmentIdPrefix: P, ...data }));
const controls = (data) => fns.setStudentAssignmentControls.run(teacherRequest({ assignmentId: OPEN, classId: CLASS_A, ...data }, TEACHER_A));

const teardown = async () => {
  for (const name of ['assignments', 'classes', STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION, ASSIGNMENT_OVERRIDE_ARCHIVES_COLLECTION, 'studentSubmissionReceipts', 'studentResponseCheckpoints', 'classroomLinks', 'classroomRosterLinks', 'classroomGradeSyncs']) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await db.collection(name).get();
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(snapshot.docs
      .filter((doc) => doc.id.startsWith(P) || doc.id.includes(`:${P}`) || String(doc.data()?.studentId || '').startsWith(P) || String(doc.data()?.assignmentId || '').startsWith(P))
      .map((doc) => doc.ref.delete()));
  }
  for (const id of [S1, S2, S3, `${P}moved`, `${P}deleted`, ...DOL_ROSTER.map((student) => student.id), ...DOL_ROSTER_2.map((student) => student.id)]) {
    // eslint-disable-next-line no-await-in-loop
    await db.recursiveDelete(db.collection('grades').doc(id)).catch(() => {});
  }
  await db.collection('platformFlags').doc('assignmentOverrideStorage').delete().catch(() => {});
  // The migration record (cutover, retirement, passes) and this suite's audit
  // entries: only this suite writes either.
  await progressRef().delete().catch(() => {});
  const audit = await db.collection(ADMIN_AUDIT_COLLECTION)
    .where('action', '>=', 'student_assignment_overrides_').where('action', '<', 'student_assignment_overrides_~').get();
  await Promise.all(audit.docs.map((doc) => doc.ref.delete()));
};

before(async () => {
  await teardown();
  // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
  await db.collection('classes').doc(CLASS_A).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: 'SAO Period 1', period: 'Period 1', teacherOfRecord: TEACHER_A, status: 'active', course: 'algebra1' });
  await db.collection('classes').doc(CLASS_B).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: 'SAO Period 2', period: 'Period 2', teacherOfRecord: TEACHER_B, status: 'active', course: 'algebra1' });
  for (const [id, classId, teacher] of [[S1, CLASS_A, TEACHER_A], [S2, CLASS_A, TEACHER_A], [S3, CLASS_B, TEACHER_B]]) {
    // eslint-disable-next-line no-await-in-loop
    await db.collection('grades').doc(id).set({
      displayName: id, classId, classPeriod: classId === CLASS_A ? 'Period 1' : 'Period 2',
      assignedTeacherEmail: teacher, status: 'active', gradesByAssignment: {},
      assignmentActivity: { [CLOSED]: { totalTimeSeconds: 1800 } },
    });
  }
  await db.collection('assignments').doc(CLOSED).set(closedAssignment());
  await db.collection('assignments').doc(OPEN).set(openAssignment());
  const roster = db.batch();
  // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
  roster.set(db.collection('classes').doc(CLASS_DOL), { [DISTRICT_FIELD]: resolveDistrictProfile().id, name: 'SAO DOL', period: 'Period 3', teacherOfRecord: TEACHER_A, status: 'active', course: 'algebra1' });
  roster.set(db.collection('classes').doc(CLASS_DOL_2), { [DISTRICT_FIELD]: resolveDistrictProfile().id, name: 'SAO DOL 2', period: 'Period 4', teacherOfRecord: TEACHER_A, status: 'active', course: 'algebra1' });
  [...DOL_ROSTER, ...DOL_ROSTER_2].forEach(({ id, classId }) => roster.set(db.collection('grades').doc(id), {
    displayName: id, classId, classPeriod: classId === CLASS_DOL ? 'Period 3' : 'Period 4',
    assignedTeacherEmail: TEACHER_A, status: 'active', gradesByAssignment: {},
  }));
  await roster.commit();
});

after(async () => {
  await teardown();
});

/* ------------------------------------------------------------------ writers */

test('7. the teacher of record grants an extension: the private record holds it, and the shared copy mirrors it while the switch is off', async () => {
  const proposed = NOW + 2 * DAY;
  const result = await fns.applyStudentAttendanceExtension.run(teacherRequest({
    classId: CLASS_A, studentId: S1, assignmentId: CLOSED, proposedLateDueAtMs: proposed,
    extension: { dateKey: '2099-01-01', meetingsGranted: 2, sourceAbsenceDates: ['2026-09-01'] },
  }, TEACHER_A));
  assert.equal(result.lateDueAt, new Date(proposed).toISOString());

  const record = await readOverride(S1, CLOSED);
  assert.equal(record.lateDueAt, new Date(proposed).toISOString());
  assert.equal(record.extension.dateKey, '2099-01-01');
  assert.deepEqual(record.authorizedTeacherEmails, [TEACHER_A]);
  assert.equal(record.classId, CLASS_A);
  assert.equal(record.revision, 1);
  assert.equal(JSON.stringify(record).includes('sourceAbsenceDates'), false, 'the student-readable record carries no reasons');
  // The previous release still reads the shared copy: it says the same thing.
  const shared = await readAssignment(CLOSED);
  assert.deepEqual(shared.studentOverrides[S1], { lateDueAt: record.lateDueAt, extension: record.extension });
  // Who and why: the staff history and the private grant record.
  const history = await events(S1);
  assert.equal(history.length, 1);
  assert.equal(history[0].kind, 'attendanceExtension');
  assert.equal(history[0].actorEmail, TEACHER_A);
  const grants = await db.collection('grades').doc(S1).collection('attendanceExtensionGrants').get();
  assert.equal(grants.size, 1);
  assert.deepEqual(grants.docs[0].data().sourceAbsenceDates, ['2026-09-01']);
});

// Its own student and assignment, removed afterward: later tests count what is under this file's prefix.
const withRepeatCase = async (name, body) => {
  const student = `${P}repeat-${name}`;
  const lesson = `${P}repeat-lesson-${name}`;
  const gradeRef = db.collection('grades').doc(student);
  await gradeRef.set({ displayName: student, classId: CLASS_A, classPeriod: 'Period 1', assignedTeacherEmail: TEACHER_A, status: 'active', gradesByAssignment: {} });
  await db.collection('assignments').doc(lesson).set(openAssignment(lesson));
  try {
    await body({
      student,
      lesson,
      grants: gradeRef.collection('attendanceExtensionGrants'),
      ask: (proposedLateDueAtMs, extension, teacher = TEACHER_A) => fns.applyStudentAttendanceExtension.run(teacherRequest({
        classId: CLASS_A, studentId: student, assignmentId: lesson, proposedLateDueAtMs, extension,
      }, teacher)),
    });
  } finally {
    await overrideDoc(student, lesson).delete();
    await db.collection('assignments').doc(lesson).delete();
    await db.recursiveDelete(gradeRef);
  }
};

test('7b. the same extension asked for again is not saved again; another reason or a later day is', () => withRepeatCase('b', async ({ student, lesson, grants, ask }) => {
  const count = async () => (await grants.get()).size;
  const first = NOW + 12 * DAY;
  const one = { dateKey: '2099-02-01', meetingsGranted: 1, meetingsRequested: 1, resolved: true, sourceAbsenceDates: ['2026-12-01'] };

  // Two requests that arrive together (2026-12-01: one absence, two saved records).
  const together = await Promise.all([ask(first, one), ask(first, one)]);
  assert.equal(await count(), 1);
  assert.deepEqual(together.map((result) => result.unchanged === true).sort(), [false, true]);
  assert.ok(together.every((result) => result.lateDueAt === new Date(first).toISOString()), 'both are told the day that stands');
  // And one after the other.
  const before = await readOverride(student, lesson);
  assert.equal((await ask(first, one)).unchanged, true);
  assert.equal(await count(), 1);
  assert.equal((await events(student)).length, 1);
  assert.deepEqual(await readOverride(student, lesson), before, 'the record is untouched');

  // Another absence behind the same last day is its own grant: the family is told both days.
  const two = { ...one, sourceAbsenceDates: ['2026-12-01', '2026-12-03'] };
  assert.equal((await ask(first, two)).unchanged, undefined);
  assert.equal(await count(), 2);
  // Back to the first reason: not what stands now, so it is saved.
  assert.equal((await ask(first, one)).unchanged, undefined);
  assert.equal(await count(), 3);
  // More meetings, the same day.
  assert.equal((await ask(first, { ...one, meetingsGranted: 2 })).unchanged, undefined);
  assert.equal(await count(), 4);
  // A later day.
  const later = NOW + 14 * DAY;
  const longer = { ...one, dateKey: '2099-02-03', meetingsGranted: 2 };
  assert.equal((await ask(later, longer)).unchanged, undefined);
  assert.equal(await count(), 5);
  assert.equal((await readOverride(student, lesson)).lateDueAt, new Date(later).toISOString());
  // An earlier one is still refused, and another teacher still may not ask, repeat or not.
  assert.equal((await refusal(ask(first, one)))?.code, 'failed-precondition');
  assert.equal((await refusal(ask(later, longer, TEACHER_B)))?.code, 'permission-denied');
  assert.equal(await count(), 5);
}));

test('7c. an extension on file without its grant, or with another date key, is saved', () => withRepeatCase('c', async ({ student, lesson, grants, ask }) => {
  const until = NOW + 12 * DAY;
  const why = { dateKey: '2099-02-01', meetingsGranted: 1, sourceAbsenceDates: ['2026-12-01'] };
  await ask(until, why);
  // The history is gone: the reason must not stay missing.
  await Promise.all((await grants.get()).docs.map((doc) => doc.ref.delete()));
  assert.equal((await ask(until, why)).unchanged, undefined);
  assert.equal((await grants.get()).size, 1);
  // The same grant on another assignment says nothing about this one.
  await Promise.all((await grants.get()).docs.map((doc) => doc.ref.update({ assignmentId: CLOSED })));
  assert.equal((await ask(until, why)).unchanged, undefined);
  // The stub reconciliation compares: another date key is written.
  assert.equal((await ask(until, { ...why, dateKey: '2099-02-02' })).unchanged, undefined);
  assert.equal((await readOverride(student, lesson)).extension.dateKey, '2099-02-02');
  // A newer grant on another assignment does not hide this one: still a repeat.
  const size = (await grants.get()).size;
  await grants.doc('other').set({ ...(await grants.get()).docs[0].data(), assignmentId: CLOSED, grantedAtMs: Date.now() + DAY });
  assert.equal((await ask(until, { ...why, dateKey: '2099-02-02' })).unchanged, true);
  assert.equal((await grants.get()).size, size + 1);
  // Their last day was moved earlier since: asking again gives it back.
  await overrideDoc(student, lesson).update({ lateDueAt: new Date(until - 3 * DAY).toISOString() });
  await db.collection('assignments').doc(lesson).update({ studentOverrides: {} });
  assert.equal((await ask(until, { ...why, dateKey: '2099-02-02' })).unchanged, undefined);
  assert.equal((await readOverride(student, lesson)).lateDueAt, new Date(until).toISOString());
  // Only the private record decides: a cutoff that is the class's own is still granted.
  await overrideDoc(student, lesson).delete();
  await db.collection('assignments').doc(lesson).update({ lateDueAt: new Date(until).toISOString(), studentOverrides: {} });
  assert.equal((await ask(until, { ...why, dateKey: '2099-02-02' })).unchanged, undefined);
  assert.equal((await readOverride(student, lesson)).extension.dateKey, '2099-02-02');
}));

test('4. nobody but the teacher of record (or the root admin) can grant one', async () => {
  const proposal = { classId: CLASS_A, studentId: S2, assignmentId: CLOSED, proposedLateDueAtMs: NOW + 9 * DAY, extension: {} };
  assert.equal((await refusal(fns.applyStudentAttendanceExtension.run(teacherRequest(proposal, TEACHER_B))))?.code, 'permission-denied');
  assert.equal((await refusal(fns.applyStudentAttendanceExtension.run(studentRequest(S2, proposal))))?.code, 'permission-denied');
  assert.equal((await refusal(fns.applyStudentAttendanceExtension.run({ auth: null, data: proposal, rawRequest: { headers: {} } })))?.code, 'unauthenticated');
  assert.equal(await readOverride(S2, CLOSED), null, 'nothing was written for the classmate');
});

/* --------------------------------------------------------- server authority */

test('8. ingestion honours the stored extension — for that student only', async () => {
  const [extended] = await ingest(S1, [envelope({ actionId: `${P}s1-closed-q0`, assignmentId: CLOSED, questionIndex: 0, value: '2x+1' })]);
  assert.equal(extended.disposition, 'accepted', JSON.stringify(extended));
  assert.equal((await readRecord(S1, CLOSED, 0)).status, 'correct');
  const [classmate] = await ingest(S2, [envelope({ actionId: `${P}s2-closed-q0`, assignmentId: CLOSED, questionIndex: 0, value: '2x+1' })]);
  assert.equal(classmate.disposition, 'permanently-invalid');
  assert.match(String(classmate.reason), /closed/);
  assert.equal((await readRecord(S2, CLOSED, 0)).status, undefined, 'no credit was recorded');
});

test('9. a forged payload cannot claim a later deadline, a reopen, an excusal, extra attempts or another student', async () => {
  const forged = {
    lateDueAt: new Date(NOW + 30 * DAY).toISOString(),
    dueAt: new Date(NOW + 30 * DAY).toISOString(),
    reopened: true,
    excused: true,
    extraAttempts: 5,
    attemptsAllowed: 9,
    teacherGrantedExtraAttempts: 5,
    maximumAttempts: 9,
    override: { lateDueAt: new Date(NOW + 30 * DAY).toISOString() },
    privateOverride: { lateDueAt: new Date(NOW + 30 * DAY).toISOString(), dolExtraAttempts: 20 },
    studentOverrides: { [S2]: { lateDueAt: new Date(NOW + 30 * DAY).toISOString(), reopened: true } },
    dol: { attemptGrantsByStudentId: { [S2]: { extraAttempts: 20 } } },
    // Somebody else's identity, and their extension.
    studentId: S1,
  };
  const [receipt] = await ingest(S2, [envelope({ actionId: `${P}s2-forged`, assignmentId: CLOSED, questionIndex: 1, value: 'x+5', extra: forged })]);
  assert.equal(receipt.disposition, 'permanently-invalid', 'judged by S2\'s stored controls, not the payload');
  assert.equal((await readRecord(S2, CLOSED, 1)).status, undefined);
  assert.equal((await readRecord(S1, CLOSED, 1)).status, undefined, 'and nothing was written to the student it named');
  // An older client's legacy-shaped record (the override riding inside the
  // attempt record) is no claim either.
  const [legacy] = await ingest(S2, [envelope({
    actionId: `${P}s2-legacy-shape`, assignmentId: CLOSED, questionIndex: 1, value: 'x+5',
    extra: { record: { totalAttempts: 1, attemptCount: 1, status: 'attempted', studentOverrides: forged.studentOverrides, lateDueAt: forged.lateDueAt } },
  })]);
  assert.equal(legacy.disposition, 'permanently-invalid');
});

test('11. work captured before the class closed and delivered late still counts, once the teacher says so', async () => {
  // Captured in the late window (between due and the class final), delivered now.
  const capturedAt = NOW - 1.5 * DAY;
  const [receipt] = await ingest(S2, [envelope({ actionId: `${P}s2-offline`, assignmentId: CLOSED, questionIndex: 1, value: 'x+5', capturedAt })]);
  assert.equal(receipt.disposition, 'held-for-teacher', JSON.stringify(receipt));
  assert.equal((await readRecord(S2, CLOSED, 1)).status, undefined, 'nothing is recorded until the teacher decides');
  const review = (data) => fns.reviewLateAnswers.run(teacherRequest({ classIds: [CLASS_A], ...data }, TEACHER_A));
  const waiting = (await review({ action: 'list' })).answers;
  assert.deepEqual(waiting.map((entry) => entry.studentId), [S2]);
  const decided = await review({ action: 'decide', receiptIds: [waiting[0].receiptId], count: true });
  assert.equal(decided.results?.[0]?.disposition, 'accepted', JSON.stringify(decided));
  assert.equal((await readRecord(S2, CLOSED, 1)).status, 'correct');
});

test('6/7. a DOL attempt grant through the callable: the server allows exactly that many, and a claim adds none', async () => {
  // Students cannot reach the callable at all.
  assert.equal((await refusal(fns.setStudentAssignmentControls.run(studentRequest(S1, { assignmentId: OPEN, classId: CLASS_A, studentIds: [S1], change: { kind: 'dolAttempts', increment: 5 } }))))?.code, 'permission-denied');
  const granted = await controls({ studentIds: [S1], change: { kind: 'dolAttempts', increment: 1 } });
  assert.deepEqual(granted.students.map((row) => [row.studentId, row.dolExtraAttempts]), [[S1, 1]]);
  assert.equal((await readOverride(S1, OPEN)).dolExtraAttempts, 1);
  // Mirrored for the previous release (switch off).
  assert.equal((await readAssignment(OPEN)).dol.attemptGrantsByStudentId[S1].extraAttempts, 1);

  // S1: DOL base 1 + their grant 1 → a second (wrong) attempt is allowed.
  const [first] = await ingest(S1, [envelope({ actionId: `${P}s1-dol-1`, assignmentId: OPEN, questionIndex: 0, activityRole: 'dol', value: '8' })]);
  assert.equal(first.disposition, 'accepted');
  assert.notEqual((await readRecord(S1, OPEN, 0)).status, 'expired', 'one attempt left');
  const [second] = await ingest(S1, [envelope({ actionId: `${P}s1-dol-2`, assignmentId: OPEN, questionIndex: 0, activityRole: 'dol', value: '7', previousTotalAttempts: 1 })]);
  assert.equal(second.disposition, 'accepted');
  const s1Record = await readRecord(S1, OPEN, 0);
  assert.equal(s1Record.totalAttempts, 2);
  assert.equal(s1Record.status, 'expired');

  // S2: no grant; a forged claim of attempts changes nothing.
  const [only] = await ingest(S2, [envelope({
    actionId: `${P}s2-dol-1`, assignmentId: OPEN, questionIndex: 0, activityRole: 'dol', value: '8',
    extra: { teacherGrantedExtraAttempts: 5, maximumAttempts: 9, privateOverride: { dolExtraAttempts: 20 } },
  })]);
  assert.equal(only.disposition, 'accepted');
  assert.equal((await readRecord(S2, OPEN, 0)).status, 'expired', 'one DOL attempt, no grant: exhausted after one');
});

test('5/7. excuse and reopen go through the same callable, all-or-nothing, for the teacher\'s own class only', async () => {
  const excused = await controls({ studentIds: [S1, S2], change: { kind: 'excused', value: true } });
  assert.deepEqual(excused.students.map((row) => row.excused), [true, true]);
  const reopened = await controls({ studentIds: [S2], change: { kind: 'reopened', value: true } });
  assert.equal(reopened.students[0].reopened, true);
  const record = await readOverride(S2, OPEN);
  assert.equal(record.excused, true);
  assert.equal(record.reopened, true);
  assert.equal(record.revision, 2, 'each change is a revision');
  // The history names the teacher for each revision.
  const history = (await events(S2)).filter((event) => event.assignmentId === OPEN).map((event) => [event.kind, event.revision, event.actorEmail]);
  assert.deepEqual(history.sort(), [['excused', 1, TEACHER_A], ['reopened', 2, TEACHER_A]]);
  // Un-excusing removes it everywhere — and the absorber, which sees that
  // write change the shared copy, does not bring it back: the "never lose a
  // control" merge only ever sees what the callable left there.
  const beforeUnexcuse = await db.collection('assignments').doc(OPEN).get();
  await controls({ studentIds: [S1], change: { kind: 'excused', value: false } });
  const afterUnexcuse = await db.collection('assignments').doc(OPEN).get();
  await fns.absorbSharedStudentControls.run({ params: { assignmentId: OPEN }, data: { before: beforeUnexcuse, after: afterUnexcuse } });
  assert.equal((await readOverride(S1, OPEN)).excused, false);
  assert.equal(resolveStudentOverride({ assignment: await readAssignment(OPEN), studentId: S1, privateOverride: await readOverride(S1, OPEN) }).excused, false);
  assert.equal(resolveStudentOverride({ assignment: await readAssignment(OPEN), studentId: S1 }).excused, false, 'nor does a previous-release client reading only the shared copy see it');

  // Another class's teacher, another class's student, a mismatched class, too many students.
  const notTheirs = await refusal(fns.setStudentAssignmentControls.run(teacherRequest({ assignmentId: OPEN, classId: CLASS_A, studentIds: [S1], change: { kind: 'excused', value: true } }, TEACHER_B)));
  assert.equal(notTheirs?.code, 'permission-denied');
  const wrongStudent = await refusal(controls({ studentIds: [S1, S3], change: { kind: 'reopened', value: true } }));
  assert.equal(wrongStudent?.code, 'failed-precondition');
  assert.equal((await readOverride(S1, OPEN)).reopened, false, 'all-or-nothing: S1 was not changed either');
  assert.equal(await readOverride(S3, OPEN), null);
  const tooMany = await refusal(controls({ studentIds: Array.from({ length: 61 }, (_, index) => `${P}x${index}`), change: { kind: 'excused', value: true } }));
  assert.equal(tooMany?.code, 'invalid-argument');
  const sneaky = await refusal(controls({ studentIds: [S1], change: { kind: 'attendanceExtension', lateDueAt: '2099-01-01' } }));
  assert.equal(sneaky?.code, 'invalid-argument', 'a deadline only moves through the extension callable and its never-shorten rule');
  // The root administrator may.
  const root = await fns.setStudentAssignmentControls.run(rootRequest({ assignmentId: OPEN, classId: CLASS_A, studentIds: [S2], change: { kind: 'reopened', value: false } }));
  assert.equal(root.students[0].reopened, false);
});

test('10. the checkpoint finalizer honours the stored extension: S1 is rescheduled, S2\'s in-time work finalizes', async () => {
  const acknowledgedAt = new Date(NOW - 1.5 * DAY);
  const checkpoint = (studentId) => ({
    schemaVersion: 2,
    documentId: `${P}cp-${studentId}`,
    studentId,
    assignmentId: CLOSED,
    classId: CLASS_A,
    questionIndex: 2,
    questionId: `${CLOSED}-q2`,
    variantIndex: 0,
    activityRole: 'dol',
    revision: 1,
    response: { kind: 'scalar', type: 'literal', value: '9', fields: [] },
    isComplete: true,
    previousTotalAttempts: 0,
    candidateFinalizeAt: null,
    serverAcknowledgedAt: acknowledgedAt,
    status: 'active',
    secure: false,
  });
  await db.collection('studentResponseCheckpoints').doc(`${P}cp-${S1}`).set(checkpoint(S1));
  await db.collection('studentResponseCheckpoints').doc(`${P}cp-${S2}`).set(checkpoint(S2));
  const sweep = await fns.sweepStudentResponseCheckpoints.run(teacherRequest({ assignmentId: CLOSED, classId: CLASS_A }, TEACHER_A));
  assert.equal(sweep.complete, true);
  const s1 = (await db.collection('studentResponseCheckpoints').doc(`${P}cp-${S1}`).get()).data();
  assert.equal(s1.status, 'active', 'S1\'s own cutoff is days away: still open');
  assert.equal(s1.candidateFinalizeAt.toMillis(), Date.parse((await readOverride(S1, CLOSED)).lateDueAt), 'rescheduled to their private cutoff');
  const s2 = (await db.collection('studentResponseCheckpoints').doc(`${P}cp-${S2}`).get()).data();
  assert.equal(s2.status, 'auto-submitted', 'captured before the class closed: finalized for credit');
  assert.equal((await readRecord(S2, CLOSED, 2)).status, 'correct');
});

test('Recovery\'s end date is the student\'s own cutoff, from their private record', async () => {
  const forS1 = await fns.advanceSectionRecovery.run(studentRequest(S1, { assignmentId: CLOSED, section: 'dol', action: 'status' }));
  const forS2 = await fns.advanceSectionRecovery.run(studentRequest(S2, { assignmentId: CLOSED, section: 'dol', action: 'status' }));
  assert.equal(forS1.eligibility.endsAtMs, Date.parse((await readOverride(S1, CLOSED)).lateDueAt));
  assert.equal(forS2.eligibility.endsAtMs, Date.parse(closedAssignment().lateDueAt));
});

test('Classroom passback calls the extended student\'s grade final only at their own cutoff', async () => {
  // S1's rescheduled checkpoint would hold any final grade on its own; remove
  // it so the stage itself is what is tested.
  await db.collection('studentResponseCheckpoints').doc(`${P}cp-${S1}`).delete();
  await db.collection('classroomLinks').doc(`${P}publication`).set({
    schemaVersion: 2, publicationId: `${P}publication`, assignmentId: CLOSED, courseId: `${P}course`, courseName: 'SAO',
    courseworkId: `${P}coursework`, teacherUid: `uid-${TEACHER_A}`, status: 'published', maxPoints: 100, sectionKey: 'whole',
  });
  for (const studentId of [S1, S2]) {
    // eslint-disable-next-line no-await-in-loop
    await db.collection('classroomRosterLinks').doc(rosterLinkDocumentId(`${P}course`, studentId)).set({ courseId: `${P}course`, studentId, googleUserId: `google-${studentId}` });
  }
  const stageFor = async (studentId) => {
    resetClassroomCalls();
    await runClassroomSync(studentId, {});
    const audit = await db.collection('classroomGradeSyncs').where('studentId', '==', studentId).get();
    return audit.docs.map((doc) => doc.data()).find((data) => data.publicationId === `${P}publication`) || null;
  };
  const s2 = await stageFor(S2);
  assert.equal(s2?.stage, 'final-deadline', JSON.stringify(s2));
  assert.equal(s2.isFinal, true, 'the class cutoff has passed for S2');
  const s1 = await stageFor(S1);
  assert.ok(s1, 'S1 has a grade to sync');
  assert.match(String(s1.stage), /progress/, `S1's own cutoff has not passed: a progress stage, not final (${s1.stage})`);
  assert.equal(s1.isFinal, false);
  assert.ok(patchGradeCalls().every((call) => call.courseWorkId === `${P}coursework`));
});

/* ------------------------- DOL grants for selected students, from the browser */

// The browser's "+1 DOL attempt" (App.jsx handleGrantDOLAttemptForStudents) is
// planned and sent by src/platform/assessment/dolAttemptGrantClient.js; here
// that same code sends its requests to the real callable. Each lesson is
// created fresh and removed afterwards, so the migration below sees only its
// own fixtures.

const dolLesson = (id) => ({ ...openAssignment(id), assignedClassIds: [CLASS_DOL, CLASS_DOL_2] });

/** "+N DOL attempt" for these students, exactly as the browser plans and sends it. */
const grantFromTheBrowser = async ({ assignmentId, students, email = TEACHER_A, increment = 1 }) => {
  const { calls, unplaced } = planStudentDolGrant({ assignmentId, students, increment });
  const sent = [];
  const outcome = await runStudentControlsCalls({
    calls,
    call: async (request) => {
      sent.push(request);
      return fns.setStudentAssignmentControls.run(email === ROOT_ADMIN_EMAIL ? rootRequest(request) : teacherRequest(request, email));
    },
  });
  return { ...outcome, sent, unplaced };
};

const withLesson = async (assignmentId, run) => {
  await db.collection('assignments').doc(assignmentId).set(dolLesson(assignmentId));
  try {
    return await run();
  } finally {
    await Promise.all([
      db.collection('assignments').doc(assignmentId).delete(),
      ...[...DOL_ROSTER, ...DOL_ROSTER_2, { id: S1 }, { id: S2 }].map(({ id }) => overrideDoc(id, assignmentId).delete()),
    ]);
  }
};

const grantsOn = async (assignmentId, roster = DOL_ROSTER) => (await db.getAll(...roster.map(({ id }) => overrideDoc(id, assignmentId))))
  .map((snapshot) => (snapshot.exists ? snapshot.data().dolExtraAttempts : null));

const historyOn = async (studentId, assignmentId) => (await events(studentId))
  .filter((event) => event.assignmentId === assignmentId)
  .sort((a, b) => a.revision - b.revision);

test('DOL "+1 attempt" for 1, 5, 30 and 60 students: one request, each chosen student granted exactly once, nobody else', async () => {
  for (const count of [1, 5, 30, MAX_STUDENTS_PER_CONTROLS_CALL]) {
    const assignmentId = `${P}dol-n${count}`;
    // eslint-disable-next-line no-await-in-loop
    await withLesson(assignmentId, async () => {
      const chosen = DOL_ROSTER.slice(0, count);
      const before = await db.collection('assignments').doc(assignmentId).get();
      const outcome = await grantFromTheBrowser({ assignmentId, students: chosen });
      assert.equal(outcome.sent.length, 1, `${count} students: one request`);
      assert.deepEqual(outcome.failures, []);
      assert.deepEqual(outcome.students.map((row) => [row.studentId, row.dolExtraAttempts]), chosen.map(({ id }) => [id, 1]));
      const grants = await grantsOn(assignmentId);
      assert.deepEqual(grants, DOL_ROSTER.map((_, index) => (index < count ? 1 : null)), 'the chosen students have one extra attempt; the rest of the class has no record');
      // One history entry for each student, naming who granted it.
      for (const { id } of [chosen[0], chosen[chosen.length - 1]]) {
        // eslint-disable-next-line no-await-in-loop
        assert.deepEqual((await historyOn(id, assignmentId)).map((event) => [event.kind, event.revision, event.actorEmail]), [['dolAttempts', 1, TEACHER_A]]);
      }
      // While the switch is off the grant is mirrored for the previous release —
      // which rewrites the shared assignment (every listener on it receives the
      // whole document again). Nothing class-wide moved.
      const after = await db.collection('assignments').doc(assignmentId).get();
      assert.equal(after.updateTime.isEqual(before.updateTime), false);
      assert.deepEqual(Object.keys(after.data().dol.attemptGrantsByStudentId).sort(), chosen.map(({ id }) => id).sort());
      assert.deepEqual(after.data().dol.attemptGrantsByClassId ?? null, before.data().dol.attemptGrantsByClassId ?? null);
    });
  }
});

test('DOL: 63 students in two classes — the browser splits by class and by 60, and every one is granted', async () => {
  const assignmentId = `${P}dol-split`;
  await withLesson(assignmentId, async () => {
    const outcome = await grantFromTheBrowser({ assignmentId, students: [...DOL_ROSTER_2, ...DOL_ROSTER] });
    assert.deepEqual(outcome.sent.map((request) => [request.classId, request.studentIds.length]), [[CLASS_DOL, 60], [CLASS_DOL, 1], [CLASS_DOL_2, 2]]);
    assert.deepEqual(outcome.failures, []);
    assert.equal(outcome.students.length, 63);
    assert.deepEqual(await grantsOn(assignmentId, [...DOL_ROSTER, ...DOL_ROSTER_2]), Array(63).fill(1));
  });
});

test('DOL: a double-click sends one request; a click after it settles is a second grant', async () => {
  const assignmentId = `${P}dol-double`;
  await withLesson(assignmentId, async () => {
    const chosen = DOL_ROSTER.slice(0, 3);
    const gate = createControlsRequestGate();
    const key = controlsRequestKey({ assignmentId, studentIds: chosen.map(({ id }) => id), kind: 'dolAttempts' });
    const click = () => gate.run(key, () => grantFromTheBrowser({ assignmentId, students: chosen }));
    const first = click();
    const second = click();
    assert.equal(first.duplicate, false);
    assert.equal(second.duplicate, true);
    assert.equal(second.promise, first.promise, 'the second click waits on the first request');
    assert.equal((await first.promise).sent.length, 1);
    assert.deepEqual((await grantsOn(assignmentId)).slice(0, 4), [1, 1, 1, null]);
    const third = click();
    assert.equal(third.duplicate, false);
    await third.promise;
    assert.deepEqual((await grantsOn(assignmentId)).slice(0, 4), [2, 2, 2, null]);
  });
});

test('DOL: the teacher of record in two tabs and the root administrator at once — no grant is lost', async () => {
  const assignmentId = `${P}dol-race`;
  await withLesson(assignmentId, async () => {
    const chosen = DOL_ROSTER.slice(0, 2);
    const request = { assignmentId, classId: CLASS_DOL, studentIds: chosen.map(({ id }) => id), change: { kind: 'dolAttempts', increment: 1 } };
    const results = await Promise.all([
      fns.setStudentAssignmentControls.run(teacherRequest(request, TEACHER_A)),
      fns.setStudentAssignmentControls.run(teacherRequest(request, TEACHER_A)),
      fns.setStudentAssignmentControls.run(rootRequest(request)),
      fns.setStudentAssignmentControls.run(rootRequest(request)),
    ]);
    assert.equal(results.length, 4);
    for (const { id } of chosen) {
      // eslint-disable-next-line no-await-in-loop
      const record = await readOverride(id, assignmentId);
      assert.equal(record.dolExtraAttempts, 4, `${id}: four grants, four attempts`);
      assert.equal(record.revision, 4);
      // eslint-disable-next-line no-await-in-loop
      const history = await historyOn(id, assignmentId);
      assert.deepEqual(history.map((event) => event.revision), [1, 2, 3, 4]);
      assert.deepEqual(history.map((event) => event.actorEmail).sort(), [ROOT_ADMIN_EMAIL, ROOT_ADMIN_EMAIL, TEACHER_A, TEACHER_A].sort());
      // Each change built on the one before it (the first had no record yet).
      assert.deepEqual(history.map((event) => [event.before?.dolExtraAttempts ?? 0, event.after.dolExtraAttempts]), [[0, 1], [1, 2], [2, 3], [3, 4]]);
    }
    assert.equal((await readAssignment(assignmentId)).dol.attemptGrantsByStudentId[chosen[0].id].extraAttempts, 4);
  });
});

test('DOL: a class grant and a student\'s own grant add up — on the server, up to the cap — and a stale tab loses neither', async () => {
  const assignmentId = `${P}dol-both`;
  await withLesson(assignmentId, async () => {
    const [student, classmate] = DOL_ROSTER;
    // The class grant, as the browser now writes it: only the field it changed.
    const stale = (await readAssignment(assignmentId)).dol;
    const classGrant = { ...stale, attemptGrantsByClassId: { [CLASS_DOL]: { extraAttempts: 1, reason: 'teacher-dol-recovery' } } };
    const patch = classDolFieldPatch(stale, classGrant, { deleteValue: FieldValue.delete() });
    assert.deepEqual(Object.keys(patch), ['dol.attemptGrantsByClassId']);
    await db.collection('assignments').doc(assignmentId).update(patch);
    await grantFromTheBrowser({ assignmentId, students: [student] });
    const resolved = async (studentId) => resolveTeacherGrantedExtraAttempts({
      assignment: await readAssignment(assignmentId), activityRole: 'dol', classId: CLASS_DOL, studentId, privateOverride: await readOverride(studentId, assignmentId),
    });
    assert.equal(await resolved(student.id), 2, 'class 1 + their own 1');
    assert.equal(await resolved(classmate.id), 1, 'the class grant alone');

    // Ingestion allows exactly that: the DOL's one attempt plus two for the student…
    const dolAttempt = (studentId, n) => ingest(studentId, [envelope({
      actionId: `${assignmentId}-${studentId}-${n}`, assignmentId, questionIndex: 0, activityRole: 'dol', value: '8', previousTotalAttempts: n - 1,
    })]);
    for (const n of [1, 2]) {
      // eslint-disable-next-line no-await-in-loop
      assert.equal((await dolAttempt(student.id, n))[0].disposition, 'accepted');
      // eslint-disable-next-line no-await-in-loop
      assert.equal((await readRecord(student.id, assignmentId, 0)).status, 'attempted', `attempt ${n}: more remain`);
    }
    await dolAttempt(student.id, 3);
    assert.deepEqual([(await readRecord(student.id, assignmentId, 0)).status, (await readRecord(student.id, assignmentId, 0)).totalAttempts], ['expired', 3]);
    // …plus one for the classmate.
    await dolAttempt(classmate.id, 1);
    assert.equal((await readRecord(classmate.id, assignmentId, 0)).status, 'attempted');
    await dolAttempt(classmate.id, 2);
    assert.equal((await readRecord(classmate.id, assignmentId, 0)).status, 'expired');

    // A stale tab of this release changes the class grant from the snapshot it
    // loaded before the student's grant: its write names only the class field.
    const staleClassChange = classDolFieldPatch(classGrant, { ...classGrant, attemptGrantsByClassId: { [CLASS_DOL]: { extraAttempts: 2 } } }, { deleteValue: FieldValue.delete() });
    await db.collection('assignments').doc(assignmentId).update(staleClassChange);
    assert.equal((await readOverride(student.id, assignmentId)).dolExtraAttempts, 1);
    assert.equal((await readAssignment(assignmentId)).dol.attemptGrantsByStudentId[student.id].extraAttempts, 1, 'the mirrored grant is still there');
    // A previous-release tab writes the WHOLE dol map from that old snapshot
    // (no student grants in it): the absorber keeps the student's grant.
    const before = await db.collection('assignments').doc(assignmentId).get();
    await db.collection('assignments').doc(assignmentId).update({ dol: { ...classGrant, attemptGrantsByClassId: { [CLASS_DOL]: { extraAttempts: 2 } } } });
    const after = await db.collection('assignments').doc(assignmentId).get();
    await fns.absorbSharedStudentControls.run({ params: { assignmentId }, data: { before, after } });
    assert.equal((await readOverride(student.id, assignmentId)).dolExtraAttempts, 1, 'never lost');

    // The cap: a student's own grant stops at MAX_TEACHER_GRANTED_ATTEMPTS, and so does the sum.
    await grantFromTheBrowser({ assignmentId, students: [student], increment: 25 });
    assert.equal((await readOverride(student.id, assignmentId)).dolExtraAttempts, MAX_TEACHER_GRANTED_ATTEMPTS);
    await grantFromTheBrowser({ assignmentId, students: [student] });
    assert.equal((await readOverride(student.id, assignmentId)).dolExtraAttempts, MAX_TEACHER_GRANTED_ATTEMPTS);
    assert.equal(await resolved(student.id), MAX_TEACHER_GRANTED_ATTEMPTS, 'class 2 + their own 20, capped');
  });
});

test('DOL: another class\'s teacher, a student, and nobody signed in cannot grant one — nothing is written', async () => {
  const assignmentId = `${P}dol-refused`;
  await withLesson(assignmentId, async () => {
    const chosen = DOL_ROSTER.slice(0, 2);
    const outcome = await grantFromTheBrowser({ assignmentId, students: chosen, email: TEACHER_B });
    assert.deepEqual(outcome.students, []);
    assert.deepEqual(outcome.failures.map((failure) => [failure.classId, failure.code, failure.studentIds.length]), [[CLASS_DOL, 'permission-denied', 2]]);
    const request = { assignmentId, classId: CLASS_DOL, studentIds: [chosen[0].id], change: { kind: 'dolAttempts', increment: 1 } };
    assert.equal((await refusal(fns.setStudentAssignmentControls.run(studentRequest(chosen[0].id, request))))?.code, 'permission-denied');
    assert.equal((await refusal(fns.setStudentAssignmentControls.run({ auth: null, data: request, rawRequest: { headers: {} } })))?.code, 'unauthenticated');
    // A student of another class in the same request: refused for all of them.
    assert.equal((await refusal(fns.setStudentAssignmentControls.run(teacherRequest({ ...request, studentIds: [chosen[0].id, S3] }, TEACHER_A))))?.code, 'failed-precondition');
    assert.deepEqual((await grantsOn(assignmentId)).slice(0, 2), [null, null]);
    assert.equal(await readOverride(S3, assignmentId), null);
    assert.equal((await readAssignment(assignmentId)).dol.attemptGrantsByStudentId, undefined, 'and nothing reached the shared copy');
  });
});

/* --------------------------- one answer, whichever store holds the control */

// Every assignment passes through three storage states: the shared copy alone
// (the backfill has not reached it yet), both (the mirror the tests above ran
// in — there the shared copy alone would give the same answer), and the
// private record alone (after the Stage 4 strip). A student must get the same
// answer from the server in all three, so each state below puts S1's controls
// in the store(s) it names and nowhere else, then runs every server path that
// decides access: ingestion's deadline and attempt limit, the checkpoint
// finalizer and Recovery. Fresh assignments per state, removed afterwards so
// the migration tests below see only their own fixtures.

const S1_CUTOFF = NOW + 2 * DAY;
const STORAGE_STATES = [
  ['the shared copy alone — a document the backfill has not reached', 'shared'],
  ['both — the mirror, while previous-release clients read the shared copy', 'both'],
  ['the private record alone — after the Stage 4 strip', 'private'],
];

/** S1: an attendance extension on the closed lesson and one extra DOL attempt on the open one. */
const placeS1Controls = async (state, { closed, open }) => {
  await db.collection('assignments').doc(closed).set(closedAssignment(closed));
  await db.collection('assignments').doc(open).set(openAssignment(open));
  if (state === 'shared') {
    // Exactly what the previous release wrote, and no private record at all.
    await db.collection('assignments').doc(closed).update({
      [`studentOverrides.${S1}`]: { lateDueAt: new Date(S1_CUTOFF).toISOString(), extension: { dateKey: '2099-01-01', grantedAt: NOW } },
    });
    await db.collection('assignments').doc(open).update({ [`dol.attemptGrantsByStudentId.${S1}`]: { extraAttempts: 1 } });
    assert.equal(await readOverride(S1, closed), null);
    assert.equal(await readOverride(S1, open), null);
    return;
  }
  await fns.applyStudentAttendanceExtension.run(teacherRequest({
    classId: CLASS_A, studentId: S1, assignmentId: closed, proposedLateDueAtMs: S1_CUTOFF, extension: { dateKey: '2099-01-01' },
  }, TEACHER_A));
  await controls({ assignmentId: open, studentIds: [S1], change: { kind: 'dolAttempts', increment: 1 } });
  assert.equal(legacyStudentIds(await readAssignment(closed)).includes(S1), true, 'mirrored while the switch is off');
  if (state === 'private') {
    // The Stage 4 strip, one document at a time (the migration runs exactly this).
    for (const id of [closed, open]) {
      // eslint-disable-next-line no-await-in-loop
      assert.equal((await stripAssignment({ db, assignmentId: id })).stripped, true);
      // eslint-disable-next-line no-await-in-loop
      assert.equal(sharedAssignmentIsClean(await readAssignment(id)), true, `${id}: nothing per-student is left on the shared document`);
    }
  }
  assert.equal((await readOverride(S1, closed)).lateDueAt, new Date(S1_CUTOFF).toISOString());
  assert.equal((await readOverride(S1, open)).dolExtraAttempts, 1);
};

/** What the server decides for S1 (and their classmate) on those two lessons. */
const serverAnswers = async ({ closed, open }) => {
  const [late] = await ingest(S1, [envelope({ actionId: `${closed}-s1-q0`, assignmentId: closed, questionIndex: 0, value: '2x+1' })]);
  const [classmate] = await ingest(S2, [envelope({ actionId: `${closed}-s2-q0`, assignmentId: closed, questionIndex: 0, value: '2x+1' })]);

  const checkpointId = `${closed}-cp-s1`;
  await db.collection('studentResponseCheckpoints').doc(checkpointId).set({
    schemaVersion: 2, documentId: checkpointId, studentId: S1, assignmentId: closed, classId: CLASS_A,
    questionIndex: 2, questionId: `${closed}-q2`, variantIndex: 0, activityRole: 'dol', revision: 1,
    response: { kind: 'scalar', type: 'literal', value: '9', fields: [] }, isComplete: true, previousTotalAttempts: 0,
    candidateFinalizeAt: null, serverAcknowledgedAt: new Date(NOW - 1.5 * DAY), status: 'active', secure: false,
  });
  await fns.sweepStudentResponseCheckpoints.run(teacherRequest({ assignmentId: closed, classId: CLASS_A }, TEACHER_A));
  const checkpoint = (await db.collection('studentResponseCheckpoints').doc(checkpointId).get()).data();

  const recovery = await fns.advanceSectionRecovery.run(studentRequest(S1, { assignmentId: closed, section: 'dol', action: 'status' }));

  const [first] = await ingest(S1, [envelope({ actionId: `${open}-s1-dol-1`, assignmentId: open, questionIndex: 0, activityRole: 'dol', value: '8' })]);
  const afterFirst = await readRecord(S1, open, 0);
  const [second] = await ingest(S1, [envelope({ actionId: `${open}-s1-dol-2`, assignmentId: open, questionIndex: 0, activityRole: 'dol', value: '7', previousTotalAttempts: 1 })]);
  const afterSecond = await readRecord(S1, open, 0);

  return {
    lateWork: late.disposition,
    classmateLateWork: classmate.disposition,
    checkpoint: checkpoint.status,
    checkpointFinalizeAt: checkpoint.candidateFinalizeAt?.toMillis?.() ?? null,
    recoveryEndsAt: recovery.eligibility.endsAtMs,
    dolFirst: [first.disposition, afterFirst.status],
    dolSecond: [second.disposition, afterSecond.status, afterSecond.totalAttempts],
  };
};

const SAME_ANSWER_IN_EVERY_STATE = {
  lateWork: 'accepted', // S1's own cutoff has not passed
  classmateLateWork: 'permanently-invalid', // the class's has
  checkpoint: 'active', // S1's outstanding answer waits for their cutoff…
  checkpointFinalizeAt: S1_CUTOFF, // …and is rescheduled to exactly it
  recoveryEndsAt: S1_CUTOFF,
  dolFirst: ['accepted', 'attempted'], // DOL allows 1, plus S1's grant of 1: one left
  dolSecond: ['accepted', 'expired', 2],
};

for (const [label, state] of STORAGE_STATES) {
  test(`server authority with S1's controls in ${label}: the same answer`, async () => {
    const ids = { closed: `${P}st-${state}-closed`, open: `${P}st-${state}-open` };
    try {
      await placeS1Controls(state, ids);
      assert.deepEqual(await serverAnswers(ids), SAME_ANSWER_IN_EVERY_STATE);
    } finally {
      await Promise.all([
        ...Object.values(ids).map((id) => db.collection('assignments').doc(id).delete()),
        ...Object.values(ids).map((id) => overrideDoc(S1, id).delete()),
        db.collection('studentResponseCheckpoints').doc(`${ids.closed}-cp-s1`).delete(),
      ]);
      const archives = await db.collection(ASSIGNMENT_OVERRIDE_ARCHIVES_COLLECTION).where('assignmentId', 'in', Object.values(ids)).get();
      await Promise.all(archives.docs.map((doc) => doc.ref.delete()));
    }
  });
}

/* ---------------------------------------------------------- the migration */

const L = `${P}legacy-`;
const legacyDocs = () => ({
  [`${L}1`]: {
    title: 'Legacy 1', assignedClassIds: [CLASS_A], dueAt: '2026-09-18T23:59:59.000Z', lateDueAt: '2026-09-25T23:59:59.000Z',
    studentOverrides: {
      [S1]: { lateDueAt: '2026-10-05T23:59:59.000Z', extension: { dateKey: '2026-10-05', grantedAt: 1758100000000 } },
      [S2]: { dueAt: '2026-09-30' },
    },
    excusedStudentIds: [S3],
  },
  [`${L}2`]: {
    title: 'Legacy 2', assignedClassIds: [CLASS_A], dueAt: '2026-09-18T23:59:59.000Z',
    studentOverrides: { [S2]: { excused: true, reopened: true } },
    reopenedStudentIds: [S1],
    dol: {
      enabled: true,
      attemptGrantsByClassId: { [CLASS_A]: { extraAttempts: 1 } },
      attemptGrantsByStudentId: { [S1]: { extraAttempts: 2, changedAt: '2026-09-16T15:05:00.000Z', changedBy: 'uid-t', reason: 'teacher-dol-recovery' }, [S2]: 3 },
      recoveryAudit: [
        { id: `grantAttempts:students:${S1}+${S2}:2026-09-16T15:05:00.000Z`, action: 'grantAttempts', section: 'dol', scope: { type: 'students', studentIds: [S1, S2], classId: null }, previous: { extraAttemptsByStudent: { [S1]: 1, [S2]: 2 } }, next: { extraAttemptsByStudent: { [S1]: 2, [S2]: 3 } }, teacherId: 'uid-t', at: '2026-09-16T15:05:00.000Z' },
        { id: `reopenWindow:class:${CLASS_A}:t`, action: 'reopenWindow', section: 'dol', scope: { type: 'class', classId: CLASS_A }, teacherId: 'uid-t', at: '2026-09-16T15:30:00.000Z' },
      ],
    },
  },
  [`${L}3`]: { title: 'Legacy 3 — nothing per-student', assignedClassIds: [CLASS_A], dueAt: '2026-09-18T23:59:59.000Z' },
});

/** Every student's effective access on every legacy doc, as the platform answers it. */
const effectiveAccess = async (privateRead) => {
  const out = {};
  for (const [id] of Object.entries(legacyDocs())) {
    // eslint-disable-next-line no-await-in-loop
    const assignment = { id, ...(await readAssignment(id)) };
    for (const studentId of [S1, S2, S3]) {
      // eslint-disable-next-line no-await-in-loop
      const privateOverride = privateRead ? await readOverride(studentId, id) : undefined;
      const resolved = resolveStudentOverride({ assignment, studentId, privateOverride });
      out[`${id}/${studentId}`] = {
        finalCloseAtMs: assignmentFinalCloseAt(assignment, 'America/Chicago', studentId, null, { privateOverride }),
        dolExtraAttempts: resolveTeacherGrantedExtraAttempts({ assignment, activityRole: 'dol', classId: CLASS_A, studentId, privateOverride }),
        excused: resolved?.excused === true,
        reopened: resolved?.reopened === true,
      };
    }
  }
  return out;
};

let accessBefore = null;

test('migration: only the root administrator can run it', async () => {
  const batch = db.batch();
  Object.entries(legacyDocs()).forEach(([id, data]) => batch.set(db.collection('assignments').doc(id), data));
  await batch.commit();
  accessBefore = await effectiveAccess(false);
  for (const who of [teacherRequest({ assignmentIdPrefix: P }, TEACHER_A), studentRequest(S1, { assignmentIdPrefix: P })]) {
    // eslint-disable-next-line no-await-in-loop
    assert.equal((await refusal(fns.migrateStudentAssignmentOverrides.run(who)))?.code, 'permission-denied');
    // eslint-disable-next-line no-await-in-loop
    assert.equal((await refusal(fns.setAssignmentOverrideStorage.run(who)))?.code, 'permission-denied');
    for (const data of [
      { action: 'confirmClientCutover', attestHostingDeployed: true },
      { action: 'retire', confirmation: RETIRE_CONFIRMATION, attestFullSchoolDay: true },
      { action: 'mirror' },
    ]) {
      // eslint-disable-next-line no-await-in-loop
      assert.equal((await refusal(fns.setAssignmentOverrideStorage.run({ ...who, data })))?.code, 'permission-denied', data.action);
    }
  }
  assert.equal(await readFlag(), null, 'nothing was switched');
  assert.equal((await readProgress()).cutover, undefined, 'and no cutover recorded');
});

test('migration: a dry run (the default) reports and writes nothing', async () => {
  const recordsBefore = (await db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).where('assignmentId', '>=', L).where('assignmentId', '<', `${L}~`).get()).size;
  const sharedBefore = await readAssignment(`${L}2`);
  const report = await migrate({ mode: 'backfill' });
  assert.equal(report.dryRun, true);
  // S1, S2 and S3 (excused by the list) on legacy 1; S1 and S2 on legacy 2;
  // nothing on legacy 3; the students the earlier tests gave private records
  // (on the closed and open lessons) are already absorbed.
  assert.equal(report.recordsCreated, 5, JSON.stringify(report));
  assert.deepEqual(report.failures, []);
  assert.equal((await db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).where('assignmentId', '>=', L).where('assignmentId', '<', `${L}~`).get()).size, recordsBefore);
  assert.deepEqual(await readAssignment(`${L}2`), sharedBefore);
});

test('13/15. a backfill interrupted after one page resumes from its cursor and finishes exactly once', async () => {
  // The operator's run "dies" after its first page (sao-closed, sao-legacy-1).
  const firstPage = await migrate({ mode: 'backfill', dryRun: false, maxAssignments: 2 });
  assert.equal(firstPage.done, false);
  assert.equal(firstPage.nextCursor, `${L}1`, 'a cursor to resume from');
  const afterInterruption = (await db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).where('assignmentId', '>=', L).where('assignmentId', '<', `${L}~`).get()).size;
  assert.equal(afterInterruption, 3, 'legacy 1 is finished, legacy 2 untouched');
  assert.equal(await readOverride(S1, `${L}2`), null);
  // An interrupted assignment is either finished or untouched: legacy 1's
  // students are complete and every one of them still has the same access.
  assert.equal((await readOverride(S2, `${L}1`)).lateDueAt, '2026-09-30');
  // Resume from the cursor until done.
  let cursor = firstPage.nextCursor;
  let pages = 1;
  while (cursor) {
    // eslint-disable-next-line no-await-in-loop
    const page = await migrate({ mode: 'backfill', dryRun: false, maxAssignments: 1, startAfter: cursor });
    assert.deepEqual(page.failures, []);
    cursor = page.nextCursor;
    pages += 1;
  }
  assert.ok(pages >= 3);
  const records = await db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).where('assignmentId', '>=', L).where('assignmentId', '<', `${L}~`).get();
  assert.equal(records.size, 5);
  // Converted exactly.
  assert.equal((await readOverride(S2, `${L}1`)).lateDueAt, '2026-09-30');
  assert.equal((await readOverride(S3, `${L}1`)).excused, true);
  assert.equal((await readOverride(S1, `${L}2`)).dolExtraAttempts, 2);
  assert.equal((await readOverride(S1, `${L}2`)).reopened, true);
  assert.equal((await readOverride(S2, `${L}2`)).dolExtraAttempts, 3);
  // Each student's share of the DOL recovery audit is in their history.
  const s1History = (await events(S1)).filter((event) => event.kind === 'legacyAuditEntry');
  assert.equal(s1History.length, 1);
  assert.equal(JSON.stringify(s1History[0].legacy).includes(S2), false, 'a student\'s history names no classmate');
  // Nothing about any student's access changed, and the shared copy is still there.
  assert.deepEqual(await effectiveAccess(true), accessBefore);
  assert.equal(sharedAssignmentIsClean(await readAssignment(`${L}2`)), false);
});

test('14. a second backfill writes nothing', async () => {
  const before = (await db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).where('assignmentId', '>=', L).where('assignmentId', '<', `${L}~`).get()).docs
    .map((doc) => [doc.id, doc.data().revision]);
  const rerun = await migrate({ mode: 'backfill', dryRun: false });
  assert.equal(rerun.recordsCreated, 0);
  assert.equal(rerun.recordsUpdated, 0);
  assert.equal(rerun.auditCopiesCreated, 0);
  assert.ok(rerun.recordsUnchanged >= 5);
  const after = (await db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).where('assignmentId', '>=', L).where('assignmentId', '<', `${L}~`).get()).docs
    .map((doc) => [doc.id, doc.data().revision]);
  assert.deepEqual(after, before);
});

test('the strip is refused while previous-release clients still read the shared copy', async () => {
  // Its dry run may run any time and changes nothing…
  const sharedBefore = await readAssignment(`${L}2`);
  const dry = await migrate({ mode: 'strip' });
  assert.equal(dry.dryRun, true);
  assert.deepEqual(dry.failures, []);
  assert.deepEqual(await readAssignment(`${L}2`), sharedBefore);
  // …but the strip itself is a deliberate action of its own: typed…
  assert.equal((await refusal(migrate({ mode: 'strip', dryRun: false })))?.code, 'invalid-argument');
  // …and, typed, still refused until the shared copy is retired.
  const refused = await refusal(migrate({ mode: 'strip', dryRun: false, confirm: STRIP_CONFIRMATION }));
  assert.equal(refused?.code, 'failed-precondition');
  assert.equal(sharedAssignmentIsClean(await readAssignment(`${L}2`)), false);
});

/* ------------------------------------------- the retirement gate (Stage 4) */

// What the server records over real days, written here as fixtures: the
// cutover confirmed a week ago (the only way a test can let a school day
// pass), and FULL migration passes, which cannot run in this database the
// integration suites share (every pass in this file is a canary on `sao-`).
const CUTOVER_FIXTURE_AT = NOW - 7 * DAY;
const fullPassFixture = (extra = {}) => ({
  passId: 'fixture-full-pass', startedAtMs: CUTOVER_FIXTURE_AT + DAY, completedAtMs: CUTOVER_FIXTURE_AT + DAY + 60_000,
  pages: 3, nextCursor: null, assignmentsScanned: 240, failureCount: 0, failures: [], ...extra,
});
const retire = (extra = {}) => storage({ action: 'retire', confirmation: RETIRE_CONFIRMATION, attestFullSchoolDay: true, ...extra });
const ALL_GATES = Object.values(RETIREMENT_GATE).sort();

test('retirement gate: with nothing recorded the switch refuses, names every gate, and audits the refusal — a canary backfill is not the full pass', async () => {
  const status = await storage({ action: 'status' });
  assert.equal(status.sharedRetired, false);
  assert.equal(status.readiness.stage, OVERRIDE_MIGRATION_STAGE.BACKFILL_INCOMPLETE);
  assert.deepEqual(status.readiness.gates.filter((gate) => !gate.ok).map((gate) => gate.id).sort(), ALL_GATES);
  const progress = await readProgress();
  assert.ok(progress.canaryPasses?.backfill?.[P]?.lastCompletedPass, 'the canary backfill above completed a pass of its own');
  assert.equal(progress.backfill?.lastCompletedPass, undefined, 'which is never the full pass the gate reads');

  const refused = await refusedWith(retire());
  assert.equal(refused?.code, 'failed-precondition');
  assert.deepEqual(failingGates(refused), ALL_GATES);
  // #432's `{ sharedRetired: true }` is the same gated action.
  assert.equal((await refusedWith(setStorage(true)))?.code, 'failed-precondition');
  assert.notEqual((await readFlag())?.sharedRetired, true);
  assert.equal((await auditsFor('student_assignment_overrides_retire_refused')).length, 2);
});

test('retirement gate: recording the client cutover — the emulator cannot read the live build, so it must be attested; the server stamps the time', async () => {
  assert.equal((await refusedWith(storage({ action: 'confirmClientCutover' })))?.code, 'invalid-argument');
  assert.equal((await readProgress()).cutover, undefined);
  const before = Date.now();
  const confirmed = await storage({
    action: 'confirmClientCutover', attestHostingDeployed: true,
    // A browser's claims: kept as evidence, never trusted for the clock.
    confirmedAtMs: 0, clientBuild: { gitSha: 'abc1234', builtAt: '2026-10-01T00:00:00.000Z' },
  });
  const after = Date.now();
  const { cutover } = await readProgress();
  assert.ok(cutover.confirmedAtMs >= before && cutover.confirmedAtMs <= after, 'the server\'s clock, not the request\'s');
  assert.equal(cutover.hosting.state, 'unverified');
  assert.equal(cutover.hostingVerified, false);
  assert.equal(cutover.hostingAttested, true);
  assert.equal(cutover.confirmedByEmail, ROOT_ADMIN_EMAIL);
  assert.deepEqual(cutover.clientBuild, { gitSha: 'abc1234', builtAt: '2026-10-01T00:00:00.000Z' });
  assert.equal((await auditsFor('student_assignment_overrides_client_cutover_confirmed')).length, 1);
  const gates = Object.fromEntries(confirmed.readiness.gates.map((gate) => [gate.id, gate.ok]));
  assert.equal(gates[RETIREMENT_GATE.CLIENT_CUTOVER_DEPLOYED], true);
  assert.equal(gates[RETIREMENT_GATE.LIVE_ONE_FULL_SCHOOL_DAY], false, 'the school-day clock starts now');
  const refused = await refusedWith(retire());
  assert.deepEqual(failingGates(refused), [RETIREMENT_GATE.BACKFILL_ZERO_FAILURES, RETIREMENT_GATE.FULL_BACKFILL_COMPLETED, RETIREMENT_GATE.LIVE_ONE_FULL_SCHOOL_DAY].sort());
});

test('retirement gate: a school day later, a full pass with failures still blocks, and so does a newer pass left unfinished', async () => {
  const progress = await readProgress();
  await progressRef().set({
    ...progress,
    cutover: { ...progress.cutover, confirmedAtMs: CUTOVER_FIXTURE_AT },
    backfill: { pass: fullPassFixture({ failureCount: 2 }), lastCompletedPass: fullPassFixture({ failureCount: 2 }) },
  });
  assert.deepEqual(failingGates(await refusedWith(retire())), [RETIREMENT_GATE.BACKFILL_ZERO_FAILURES]);
  assert.equal((await storage({ action: 'status' })).readiness.stage, OVERRIDE_MIGRATION_STAGE.BACKFILL_INCOMPLETE);
  await progressRef().set({
    ...(await readProgress()),
    backfill: {
      lastCompletedPass: fullPassFixture(),
      pass: { ...fullPassFixture(), passId: 'newer', startedAtMs: NOW - DAY, completedAtMs: null, nextCursor: `${P}somewhere` },
    },
  });
  assert.deepEqual(failingGates(await refusedWith(retire())), [RETIREMENT_GATE.BACKFILL_ZERO_FAILURES, RETIREMENT_GATE.FULL_BACKFILL_COMPLETED].sort());
  assert.notEqual((await readFlag())?.sharedRetired, true);
});

test('retirement gate: every gate passes — the switch still needs the typed phrase and the school-day attestation, then retires, audited, naming nobody on the flag', async () => {
  await progressRef().set({ ...(await readProgress()), backfill: { pass: fullPassFixture(), lastCompletedPass: fullPassFixture() } });
  const ready = await storage({ action: 'status' });
  assert.equal(ready.readiness.stage, OVERRIDE_MIGRATION_STAGE.READY_TO_RETIRE);
  assert.equal(ready.readiness.canRetire, true);
  for (const [why, request] of [
    ['no typed phrase', { action: 'retire', attestFullSchoolDay: true }],
    ['not the exact phrase', { action: 'retire', confirmation: 'retire', attestFullSchoolDay: true }],
    ['no school-day attestation', { action: 'retire', confirmation: RETIRE_CONFIRMATION }],
    ['#432\'s bare switch', { sharedRetired: true }],
  ]) {
    // eslint-disable-next-line no-await-in-loop
    assert.equal((await refusedWith(storage(request)))?.code, 'invalid-argument', why);
  }
  assert.notEqual((await readFlag())?.sharedRetired, true);

  const retired = await retire();
  assert.equal(retired.sharedRetired, true);
  assert.equal(retired.mirrorShared, false);
  assert.equal(retired.changed, true);
  assert.equal(retired.readiness.stage, OVERRIDE_MIGRATION_STAGE.RETIRED);
  assert.deepEqual(Object.keys(await readFlag()).sort(), ['sharedRetired', 'updatedAt'], 'every signed-in client reads the flag: it names nobody');
  const { retirement } = await readProgress();
  assert.equal(retirement.retiredByEmail, ROOT_ADMIN_EMAIL);
  assert.equal(retirement.attestedFullSchoolDay, true);
  assert.equal(retirement.cutoverConfirmedAtMs, CUTOVER_FIXTURE_AT);
  assert.deepEqual(retirement.gates.map((gate) => [gate.id, gate.ok]).sort(), ALL_GATES.map((id) => [id, true]));
  assert.equal((await auditsFor('student_assignment_overrides_shared_retired')).length, 1);
  // Idempotent; a cutover can no longer be recorded; an unknown action is refused.
  assert.equal((await retire()).changed, false);
  assert.equal((await refusedWith(storage({ action: 'confirmClientCutover', attestHostingDeployed: true })))?.code, 'failed-precondition');
  assert.equal((await refusedWith(storage({ action: 'retireNow' })))?.code, 'invalid-argument');
});

test('Stage 4: retire the shared copy and strip — archived first, every student\'s access unchanged', async () => {
  assert.equal((await readFlag()).sharedRetired, true, 'retired through the gate above');
  // The dry run from before the retirement is no basis for the strip.
  assert.equal((await refusal(migrate({ mode: 'strip', dryRun: false, confirm: STRIP_CONFIRMATION })))?.code, 'failed-precondition');
  const archivesOf = async () => (await db.collection(ASSIGNMENT_OVERRIDE_ARCHIVES_COLLECTION).where('assignmentId', '>=', P).where('assignmentId', '<', `${P}~`).get()).size;
  const archivesBefore = await archivesOf();
  const sharedBefore = await readAssignment(`${L}2`);
  const dry = await migrate({ mode: 'strip' });
  // Legacy 1 and 2, and the closed/open lessons the earlier tests mirrored onto.
  assert.equal(dry.assignmentsStripped, 4, JSON.stringify(dry));
  // What the operator reads before the strip (StudentControlsMigrationCard).
  assert.equal(dry.assignmentsWithSharedStudentData, 4);
  assert.equal(dry.studentsAwaitingAbsorption, 0, 'the backfill already copied every student in');
  assert.ok(dry.recordsConfirmedPrivate >= 5, JSON.stringify(dry));
  assert.equal(dry.archivesToWrite, 4);
  assert.deepEqual(dry.failures, []);
  assert.deepEqual(await readAssignment(`${L}2`), sharedBefore, 'a dry run changes nothing');
  assert.equal(await archivesOf(), archivesBefore, 'and writes no archive');
  // The strip is its own action, typed.
  assert.equal((await refusal(migrate({ mode: 'strip', dryRun: false })))?.code, 'invalid-argument');
  const run = await migrate({ mode: 'strip', dryRun: false, confirm: STRIP_CONFIRMATION });
  assert.deepEqual(run.failures, []);
  assert.equal(run.assignmentsStripped, 4);
  for (const id of Object.keys(legacyDocs())) {
    // eslint-disable-next-line no-await-in-loop
    const shared = await readAssignment(id);
    assert.equal(sharedAssignmentIsClean(shared), true, `${id} carries no per-student data`);
    assert.deepEqual(legacyStudentIds(shared), []);
  }
  // The class-wide controls stay.
  const two = await readAssignment(`${L}2`);
  assert.deepEqual(two.dol.attemptGrantsByClassId, { [CLASS_A]: { extraAttempts: 1 } });
  assert.equal(two.dol.recoveryAudit.length, 1);
  // Verbatim archive, root admin only.
  const archives = await db.collection(ASSIGNMENT_OVERRIDE_ARCHIVES_COLLECTION).where('assignmentId', '==', `${L}2`).get();
  assert.equal(archives.size, 1);
  assert.deepEqual(archives.docs[0].data().content.attemptGrantsByStudentId, legacyDocs()[`${L}2`].dol.attemptGrantsByStudentId);
  // Every student sees exactly what they saw before the migration.
  assert.deepEqual(await effectiveAccess(true), accessBefore);
  // A second strip finds nothing.
  const again = await migrate({ mode: 'strip', dryRun: false, confirm: STRIP_CONFIRMATION });
  assert.equal(again.assignmentsStripped, 0);
  assert.equal(again.archivesWritten, 0);
  // The 30-day clock to ignoring the legacy side starts only from a FULL clean strip pass.
  assert.equal((await storage({ action: 'status' })).readiness.legacyIgnore.cleanSinceMs, null);
});

test('the full strip needs the full dry run — after the retirement, with no failures; a canary\'s does not count', async () => {
  // Scoped past every document, so even a wrongly accepted request could strip nothing.
  const full = (extra = {}) => fns.migrateStudentAssignmentOverrides.run(rootRequest({
    mode: 'strip', dryRun: false, confirm: STRIP_CONFIRMATION, startAfter: '\uf8ff\uf8ff', maxAssignments: 1, ...extra,
  }));
  assert.equal((await refusal(full()))?.code, 'failed-precondition');
  const progress = await readProgress();
  const { retiredAtMs } = progress.retirement;
  for (const dryPass of [fullPassFixture({ completedAtMs: retiredAtMs + 1000, failureCount: 1 }), fullPassFixture({ completedAtMs: retiredAtMs - 1000 })]) {
    // eslint-disable-next-line no-await-in-loop
    await progressRef().set({ ...progress, strip: { ...progress.strip, lastCompletedDryRunPass: dryPass } });
    // eslint-disable-next-line no-await-in-loop
    assert.equal((await refusal(full()))?.code, 'failed-precondition', JSON.stringify(dryPass));
  }
  await progressRef().set(progress);
});

test('retired: a grant writes only the student\'s private record — the shared assignment is not rewritten, so nobody else\'s listener receives anything', async () => {
  const assignmentId = `${P}dol-retired`;
  await withLesson(assignmentId, async () => {
    const before = await db.collection('assignments').doc(assignmentId).get();
    const outcome = await grantFromTheBrowser({ assignmentId, students: DOL_ROSTER.slice(0, 30) });
    assert.equal(outcome.students.length, 30);
    assert.deepEqual(outcome.failures, []);
    await controls({ assignmentId, classId: CLASS_DOL, studentIds: [DOL_ROSTER[0].id], change: { kind: 'excused', value: true } });
    const after = await db.collection('assignments').doc(assignmentId).get();
    assert.equal(after.updateTime.isEqual(before.updateTime), true, 'the shared document was not written at all');
    assert.deepEqual(await grantsOn(assignmentId, DOL_ROSTER.slice(0, 31)), [...Array(30).fill(1), null]);
    assert.equal((await readOverride(DOL_ROSTER[0].id, assignmentId)).excused, true);
  });
});

test('the strip itself refuses a document whose students are not all in private storage — nothing leaves unabsorbed', async () => {
  const id = `${P}legacy-unabsorbed`;
  await db.collection('assignments').doc(id).set({ title: 'x', assignedClassIds: [CLASS_A], studentOverrides: { [S3]: { reopened: true } } });
  const outcome = await stripAssignment({ db, assignmentId: id });
  assert.deepEqual(outcome.notAbsorbed, [S3]);
  assert.equal(outcome.stripped, false);
  assert.deepEqual((await readAssignment(id)).studentOverrides, { [S3]: { reopened: true } }, 'the shared copy is untouched');
  await db.collection('assignments').doc(id).delete();
});

test('the absorber: a stale tab writes a grant back after the strip — it is absorbed (never lost) and removed again', async () => {
  const before = await db.collection('assignments').doc(`${L}2`).get();
  // A previous-release teacher tab, from an old snapshot: S1's grant is 4 there.
  await db.collection('assignments').doc(`${L}2`).update({ 'dol.attemptGrantsByStudentId': { [S1]: { extraAttempts: 4 } } });
  const after = await db.collection('assignments').doc(`${L}2`).get();
  await fns.absorbSharedStudentControls.run({ params: { assignmentId: `${L}2` }, data: { before, after } });
  assert.equal((await readOverride(S1, `${L}2`)).dolExtraAttempts, 4, 'the larger grant stands');
  assert.equal(sharedAssignmentIsClean(await readAssignment(`${L}2`)), true, 'retired: stripped again');
  // An unrelated write is ignored cheaply.
  const quiet = await db.collection('assignments').doc(`${L}3`).get();
  await fns.absorbSharedStudentControls.run({ params: { assignmentId: `${L}3` }, data: { before: quiet, after: quiet } });
});

test('a write while retired deletes the student\'s shared entries instead of mirroring them', async () => {
  // A document the strip has not reached yet still carries shared entries.
  await db.collection('assignments').doc(OPEN).update({
    'dol.attemptGrantsByStudentId': { [S1]: { extraAttempts: 1 }, [S2]: { extraAttempts: 1 } },
    [`studentOverrides.${S2}`]: { excused: true },
  });
  await controls({ assignmentId: OPEN, studentIds: [S2], change: { kind: 'dolAttempts', increment: 1 } });
  const open = await readAssignment(OPEN);
  assert.equal(open.dol.attemptGrantsByStudentId?.[S2], undefined, 'no shared copy is written, and the old one is removed');
  assert.equal(open.studentOverrides?.[S2], undefined);
  assert.deepEqual(open.dol.attemptGrantsByStudentId?.[S1], { extraAttempts: 1 }, 'another student\'s entry is left for the strip');
  assert.equal((await readOverride(S2, OPEN)).dolExtraAttempts, 2, 'the grant that was only on the shared copy (1) is the base: 1 + 1');
  assert.equal((await readOverride(S2, OPEN)).excused, true, 'and the excusal that was only on the shared copy');
});

test('rollback: restore is refused while retired; after the switch is off it writes the shared copy back', async () => {
  assert.equal((await refusal(migrate({ mode: 'restore', dryRun: false })))?.code, 'invalid-argument', 'typed, like the strip');
  assert.equal((await refusal(migrate({ mode: 'restore', dryRun: false, confirm: RESTORE_CONFIRMATION })))?.code, 'failed-precondition');
  // Turning the switch off is never gated (#432's shape and the action alike).
  const mirrored = await setStorage(false);
  assert.equal(mirrored.sharedRetired, false);
  assert.equal(mirrored.mirrorShared, true);
  const rolledBack = await readProgress();
  assert.equal(typeof rolledBack.retirement.mirroredAgainAtMs, 'number');
  assert.equal((await auditsFor('student_assignment_overrides_shared_mirrored')).length, 1);
  // Retiring again starts over: the cutover is set aside, so the release must
  // be recorded as live again and stay live one more full school day.
  assert.equal(rolledBack.cutover, null);
  assert.equal(rolledBack.previousCutover.confirmedAtMs, CUTOVER_FIXTURE_AT);
  assert.deepEqual(
    mirrored.readiness.gates.filter((gate) => !gate.ok).map((gate) => gate.id).sort(),
    [RETIREMENT_GATE.CLIENT_CUTOVER_DEPLOYED, RETIREMENT_GATE.LIVE_ONE_FULL_SCHOOL_DAY].sort(),
  );
  assert.equal((await refusedWith(retire()))?.code, 'failed-precondition');
  // Turning it off again is a no-op that sets nothing else aside.
  assert.equal((await storage({ action: 'mirror' })).sharedRetired, false);
  assert.equal((await readProgress()).previousCutover.confirmedAtMs, CUTOVER_FIXTURE_AT);
  // Its dry run reports and writes nothing.
  const dry = await migrate({ mode: 'restore' });
  assert.ok(dry.assignmentsRestored >= 2, JSON.stringify(dry));
  assert.equal(sharedAssignmentIsClean(await readAssignment(`${L}2`)), true);
  const run = await migrate({ mode: 'restore', dryRun: false, confirm: RESTORE_CONFIRMATION });
  assert.deepEqual(run.failures, []);
  assert.ok(run.assignmentsRestored >= 2);
  // A previous-release client reading only the shared copy sees the same access again.
  const shared = await effectiveAccess(false);
  const expected = await effectiveAccess(true);
  assert.deepEqual(shared, expected);
});

/* ------------------------------------------------- class move and deletion */

test('a class move re-authorizes the record for the new teacher and keeps the origin', async () => {
  const moved = `${P}moved`;
  await db.collection('grades').doc(moved).set({ displayName: moved, classId: CLASS_B, assignedTeacherEmail: TEACHER_B, status: 'active', gradesByAssignment: {} });
  await overrideDoc(moved, CLOSED).set({
    schemaVersion: 1, studentId: moved, assignmentId: CLOSED, classId: CLASS_B, originClassId: CLASS_B, originTeacherEmail: TEACHER_B,
    authorizedTeacherEmails: [TEACHER_B], lateDueAt: null, extension: null, excused: true, reopened: false, dolExtraAttempts: 0, dolAttemptGrant: null, revision: 1, source: 'test', updatedBy: 'test',
  });
  await fns.setStudentClass.run(rootRequest({ studentId: moved, classId: CLASS_A }));
  const record = await readOverride(moved, CLOSED);
  assert.equal(record.classId, CLASS_A);
  assert.deepEqual(record.authorizedTeacherEmails, [TEACHER_A], 'the teacher they have now, not the one they left');
  assert.equal(record.originTeacherEmail, TEACHER_B);
});

