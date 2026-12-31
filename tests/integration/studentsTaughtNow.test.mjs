/*
 * "No former teacher access to student records" (the owner, 23 December 2026),
 * in what the server answers and sends: a stored record keeps the teacher and
 * the class it was made in, and only students the caller teaches now are
 * named, changed or sent. The real callables and triggers against a real
 * Firestore, Google Classroom stubbed. Run through npm run test:challenge-finish.
 *
 * MOVED was in teacher A's class and is in teacher B's now. STAYS is still in
 * A's class. Made-up people only.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import path from 'node:path';

import { accountId } from '../../functions/shared/classPoints.mjs';
import { db, patchGradeCalls, repo, resetClassroomCalls, runClassroomSync } from './canonicalPersistenceHarness.mjs';
import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import { DISTRICT_FIELD, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const fromFunctions = createRequire(path.join(repo, 'functions/index.js'));
const fns = fromFunctions('./index.js');
const sectionEntry = fromFunctions('./classroomSectionEntry.js');
const { rosterLinkDocumentId } = fromFunctions('./lib/publication.js');
const { classroomMappingDocumentId } = fromFunctions('./lib/classroomGradeAudience.js');

const RUN = `tn${randomUUID().slice(0, 8)}`;
const A = `${RUN}-a@example.test`;
const B = `${RUN}-b@example.test`;
const [CLASS_A, CLASS_B] = [`${RUN}-class-a`, `${RUN}-class-b`];
const [MOVED, STAYS] = [`${RUN}-moved`, `${RUN}-stays`];
const NAMES = { [MOVED]: 'Movena Quill', [STAYS]: 'Stayton Reed' };
const SIS = { [MOVED]: '7300001', [STAYS]: '7300002' };
const NOW = Date.now();
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date(NOW));

const as = (email) => (data) => ({ auth: { uid: `uid-${email}`, token: { role: 'teacher', email, email_verified: true } }, data, rawRequest: { headers: {} } });
const [asA, asB] = [as(A), as(B)];
const asRoot = (data) => ({ auth: { uid: `${RUN}-root`, token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } }, data, rawRequest: { headers: {} } });
const refused = (promise, code = 'permission-denied', why = /./) => assert.rejects(promise, (error) => {
  assert.equal(error.code, code, error.message);
  assert.match(error.message, why);
  assert.ok(!error.message.includes('Movena'), 'a refusal names nobody');
  return true;
});
/** Nothing in an answer to A may point at the student who left. */
const namesNobodyWhoLeft = (answer) => {
  const words = JSON.stringify(answer);
  for (const trace of [MOVED, NAMES[MOVED], SIS[MOVED]]) assert.ok(!words.includes(trace), `${trace} is in the answer`);
};
const teamsDocId = (classId, key) => `${classId}~${createHash('sha256').update(`${classId}|${key}`).digest('hex').slice(0, 40)}`;

before(async () => {
  await Promise.all([A, B].map((email) => db.collection('teacherDirectory').doc(email).set({ email, active: true })));
  // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
  await db.collection('classes').doc(CLASS_A).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: 'Algebra, period 1', period: 'Period 1', teacherOfRecord: A, status: 'active', course: 'algebra1' });
  await db.collection('classes').doc(CLASS_B).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: 'Algebra, period 4', period: 'Period 4', teacherOfRecord: B, status: 'active', course: 'algebra1' });
  const row = (id, classId, teacher) => db.collection('grades').doc(id).set({
    classId, assignedTeacherEmail: teacher, status: 'active', displayName: NAMES[id], sisStudentId: SIS[id], gradesByAssignment: {},
  });
  await row(MOVED, CLASS_B, B);
  await row(STAYS, CLASS_A, A);
});

/* --- the Discipline Tracker ------------------------------------------------ */

const incident = (studentId) => `${CLASS_A}_${studentId}`;
test('discipline: A lists and changes only the violations of students they teach now', async () => {
  for (const studentId of [MOVED, STAYS]) {
    // eslint-disable-next-line no-await-in-loop
    await db.collection('disciplineIncidents').doc(incident(studentId)).set({
      classId: CLASS_A, studentId, type: 'tardy', detail: '', occurredAtMs: NOW, dateKey: today, teacherOfRecord: A, recordedByEmail: A, form: { state: 'failed' },
    });
  }
  const range = { fromDateKey: today, toDateKey: today };
  for (const data of [range, { ...range, classId: CLASS_A }]) {
    // eslint-disable-next-line no-await-in-loop
    const answer = await fns.listDisciplineIncidents.run(asA(data));
    assert.deepEqual(answer.incidents.map((entry) => entry.studentId), [STAYS]);
    namesNobodyWhoLeft(answer);
  }
  const forRoot = await fns.listDisciplineIncidents.run(asRoot({ ...range, classId: CLASS_A }));
  assert.equal(forRoot.incidents.length, 2, 'the administrator sees both');

  const before_ = (await db.collection('disciplineIncidents').doc(incident(MOVED)).get()).data();
  await refused(fns.voidDisciplineIncident.run(asA({ incidentId: incident(MOVED) })));
  await refused(fns.setDisciplineIncidentDetail.run(asA({ incidentId: incident(MOVED), detail: 'late' })));
  await refused(fns.resolveDisciplineFormState.run(asA({ incidentIds: [incident(MOVED)], action: 'resubmit' })));
  assert.deepEqual((await db.collection('disciplineIncidents').doc(incident(MOVED)).get()).data(), before_);

  assert.deepEqual((await fns.resolveDisciplineFormState.run(asA({ incidentIds: [incident(STAYS)], action: 'resubmit' }))).changed, [incident(STAYS)]);
  assert.ok((await fns.voidDisciplineIncident.run(asA({ incidentId: incident(STAYS) }))).voidedAtMs);
  assert.ok((await fns.voidDisciplineIncident.run(asRoot({ incidentId: incident(MOVED) }))).voidedAtMs, 'the administrator can');
});

test('principal reports: only the students A still teaches, and no report left empty', async () => {
  const entry = (studentId) => ({ studentId, latestAtMs: NOW });
  await db.collection('disciplineSettings').doc(A).set({
    principalName: 'P', principalReports: [
      { sentAtMs: 1, studentIds: [MOVED, STAYS], students: [entry(MOVED), entry(STAYS)] },
      { sentAtMs: 2, studentIds: [MOVED], students: [entry(MOVED)] },
    ],
  });
  const settings = await fns.getDisciplineSettings.run(asA({}));
  assert.deepEqual(settings.principalReports, [{ sentAtMs: 1, studentIds: [STAYS], students: [entry(STAYS)] }]);
  assert.equal(settings.principalName, 'P');
  assert.equal((await db.collection('disciplineSettings').doc(A).get()).data().principalReports.length, 2, 'the stored reports stay');
});

/* --- messages and emails to families --------------------------------------- */

const hex = (seed) => createHash('sha256').update(`${RUN}${seed}`).digest('hex').slice(0, 32);
const ATTEMPT = 'attempt-0001';
test('family messages: a message about a student who left is not listed, counted, sent again or settled by A', async () => {
  await db.doc('disciplineStatus/familyMessaging').set({ mode: 'live' });
  const seed = (studentId, state, extra = {}) => db.collection('familyMessages').doc(`${hex(`${studentId}${state}`)}_1`).set({
    schemaVersion: 1, messageKey: `${studentId}|${state}`, sequence: 1, teacherOfRecord: A, classId: CLASS_A, studentId, studentName: NAMES[studentId],
    sisStudentId: SIS[studentId], dateKey: today, incidentIds: [], subject: 's', body: `About ${NAMES[studentId]}`, mode: 'live', state, queuedAtMs: NOW, history: [], ...extra,
  });
  const claimed = { attempt: { attemptId: ATTEMPT, runnerId: 'runner-1', claimedAtMs: NOW, leaseUntilMs: NOW + 600_000 } };
  for (const studentId of [MOVED, STAYS]) {
    // eslint-disable-next-line no-await-in-loop
    await Promise.all([seed(studentId, 'unknown'), seed(studentId, 'claimed', claimed), seed(studentId, 'sending', claimed)]);
  }
  const id = (studentId, state) => `${hex(`${studentId}${state}`)}_1`;

  const answer = await fns.listDisciplineIncidents.run(asA({ fromDateKey: today, toDateKey: today }));
  assert.deepEqual(new Set(answer.familyMessages.map((entry) => entry.studentId)), new Set([STAYS]));
  namesNobodyWhoLeft(answer);
  const status = await fns.familyMessageOutbox.run(asA({ action: 'status' }));
  assert.deepEqual([status.inFlight, status.needsTeacher], [2, 1]);

  for (const action of ['cancel', 'requeue', 'markSent']) {
    // eslint-disable-next-line no-await-in-loop
    await refused(fns.resolveFamilyMessage.run(asA({ messageId: id(MOVED, 'unknown'), action })));
  }
  const step = (studentId, state, action, more = {}) => fns.familyMessageOutbox.run(asA({ action, runnerId: 'runner-1', attemptId: ATTEMPT, messageId: id(studentId, state), ...more }));
  await refused(step(MOVED, 'claimed', 'start'));
  assert.equal((await step(STAYS, 'claimed', 'start')).state, 'sending');
  // One already on its way when they moved did go out: the report is taken.
  const report = await step(MOVED, 'sending', 'report', { outcome: 'failed', reason: 'SchoolStatus closed' });
  assert.equal(report.state, 'failed');
  namesNobodyWhoLeft({ ...report, messageId: '' });
  assert.equal((await fns.resolveFamilyMessage.run(asA({ messageId: id(STAYS, 'unknown'), action: 'markSent' }))).state, 'sent');
});

test('emails through TEAMS: one email named both students; A sees the one they teach', async () => {
  await db.doc('disciplineStatus/teamsNotices').set({ mode: 'on' });
  const student = (studentId) => ({ studentId, name: NAMES[studentId], sis: SIS[studentId], average: 61 });
  const seed = (key, students, state, extra = {}) => db.collection('teamsNoticeJobs').doc(hex(key)).set({
    schemaVersion: 1, kind: 'failure', teacherOfRecord: A, classId: CLASS_A, sectionRef: 'r', batchId: key, students, subject: 's', body: 'b', mode: 'on', state, queuedAtMs: NOW, history: [], ...extra,
  });
  const attempt = { attemptId: ATTEMPT, runnerId: 'runner-1', claimedAtMs: NOW, leaseUntilMs: NOW + 600_000, sendingAtMs: NOW };
  await seed('both', [student(MOVED), student(STAYS)], 'unknown', { attempt, reason: `Not sent: ${NAMES[MOVED]}`, skippedStudents: [{ ...student(MOVED), why: 'noParentEmail' }] });
  await seed('left', [student(MOVED)], 'unknown', { attempt });
  await seed('claimed', [student(MOVED), student(STAYS)], 'claimed', { attempt });
  await seed('sent', [student(MOVED), student(STAYS)], 'sent', { recipients: [MOVED, STAYS], sentAtMs: NOW });
  await seed('partly', [student(MOVED), student(STAYS)], 'sent', { recipients: [STAYS], notSentStudentIds: [MOVED], sentAtMs: NOW });

  const { jobs } = await fns.listTeamsNotices.run(asA({}));
  assert.deepEqual(jobs.map((job) => job.id).sort(), [hex('both'), hex('claimed'), hex('sent'), hex('partly')].sort(), 'an email with nobody left is not listed');
  jobs.forEach((job) => assert.deepEqual(job.students.map((entry) => entry.studentId), [STAYS]));
  assert.equal(jobs.find((job) => job.id === hex('both')).reason, 'Not sent: a student who has left');
  assert.deepEqual(jobs.find((job) => job.id === hex('sent')).recipients, [STAYS]);
  assert.deepEqual(jobs.find((job) => job.id === hex('partly')).notSentStudentIds, []);
  namesNobodyWhoLeft(jobs);
  namesNobodyWhoLeft((await fns.prepareTeamsNotices.run(asA({ classId: CLASS_A, kind: 'failure' }))).jobs);

  await refused(fns.resolveTeamsNotice.run(asA({ jobId: hex('left'), action: 'markSent' })));
  await refused(fns.resolveTeamsNotice.run(asA({ jobId: hex('both'), action: 'requeue', acknowledged: true })), 'failed-precondition', /different teacher now/);
  await refused(fns.teamsNoticeOutbox.run(asA({ action: 'start', runnerId: 'runner-1', attemptId: ATTEMPT, jobId: hex('claimed') })), 'failed-precondition', /different teacher now/);
  const settled = await fns.resolveTeamsNotice.run(asA({ jobId: hex('both'), action: 'markSent' }));
  assert.equal(settled.state, 'sent');
  namesNobodyWhoLeft(settled);
});

/* --- class rewards --------------------------------------------------------- */

const walletRef = (studentId, classId) => db.collection('classPointAccounts').doc(accountId(studentId, classId));
const request = async (key, studentId, classId = CLASS_A) => {
  const requestDocId = `crr_${hex(key)}`;
  await walletRef(studentId, classId).set({ studentId, classId, balance: 10, lifetimeEarned: 60, lifetimeSpent: 50, originTeacherEmail: A, authorizedTeacherEmails: [A] });
  await db.collection('classRewardRequests').doc(requestDocId).set({
    schemaVersion: 1, requestDocId, requestId: key, studentId, classId, itemId: 'seat', itemLabel: 'Seat', cost: 50, status: 'pending',
    requestedAt: new Date(NOW).toISOString(), debitTransactionId: `crd_${hex(key)}`, originTeacherEmail: A, authorizedTeacherEmails: [A], history: [],
  });
  return requestDocId;
};
test('class rewards: the student\'s teacher now closes a request from the old class; the old teacher cannot', async () => {
  const declined = await request('declined', MOVED);
  const fulfilled = await request('fulfilled', MOVED);
  const own = await request('own', STAYS);
  for (const resolution of ['fulfilled', 'declined']) {
    // eslint-disable-next-line no-await-in-loop
    await refused(fns.resolveClassRewardRequest.run(asA({ requestDocId: declined, resolution, reason: 'x' })));
    // eslint-disable-next-line no-await-in-loop
    await refused(fns.resolveClassRewardRequest.run(asB({ requestDocId: own, resolution, reason: 'x' })));
  }
  assert.equal((await fns.resolveClassRewardRequest.run(asB({ requestDocId: fulfilled, resolution: 'fulfilled' }))).outcome, 'fulfilled');
  assert.equal((await fns.resolveClassRewardRequest.run(asB({ requestDocId: declined, resolution: 'declined', reason: 'Not in this class' }))).outcome, 'declined');
  const wallet = (await walletRef(MOVED, CLASS_A).get()).data();
  assert.equal(wallet.balance, 60, 'the refund goes back to the account it was paid from');
  assert.equal((await walletRef(MOVED, CLASS_B).get()).exists, false);
  assert.equal((await fns.resolveClassRewardRequest.run(asA({ requestDocId: own, resolution: 'fulfilled' }))).outcome, 'fulfilled');
});

test('class rewards: with no teacher now, only the administrator closes it', async () => {
  const studentId = `${RUN}-none`;
  await db.collection('grades').doc(studentId).set({ classId: null, assignedTeacherEmail: null, status: 'active' });
  const requestDocId = await request('nobody', studentId);
  await refused(fns.resolveClassRewardRequest.run(asA({ requestDocId, resolution: 'declined', reason: 'x' })));
  assert.equal((await fns.resolveClassRewardRequest.run(asRoot({ requestDocId, resolution: 'declined', reason: 'x' }))).outcome, 'declined');
});

/* --- the gradebook --------------------------------------------------------- */

test('grade transfers and Practice passes: rows of students who left are not in the answer, and stay stored', async () => {
  const ref = db.collection('gradeTransferSnapshots').doc(`transfer_${RUN}`);
  const rows = [MOVED, STAYS].map((studentId) => ({ studentId, grade: 80, sisStudentId: SIS[studentId] }));
  await ref.set({ classId: CLASS_A, assignmentId: 'x', rows });
  await Promise.all([MOVED, STAYS].map((studentId) => db.collection('classPointRewardRedemptions').doc(`${RUN}-${studentId}`).set({ studentId, classId: CLASS_A, assignmentId: 'x', rewardCode: 'practicePass', status: 'redeemed' })));
  const answer = await fns.listGradeTransferState.run(asA({ classIds: [CLASS_A] }));
  assert.deepEqual(answer.snapshots[0].rows, [rows[1]]);
  assert.deepEqual(answer.practicePassKeys, [`${STAYS}__${CLASS_A}__x`]);
  namesNobodyWhoLeft(answer);
  const passes = await fns.listGradeTransferState.run(asA({ classIds: [CLASS_A], practicePassesOnly: true }));
  assert.deepEqual(passes.practicePassKeys, answer.practicePassKeys);
  assert.equal((await fns.listGradeTransferState.run(asRoot({ classIds: [CLASS_A] }))).snapshots[0].rows.length, 2);
  assert.equal((await ref.get()).data().rows.length, 2);
});

test('the stored TEAMS copy: a student who left is taken out; one MathMaster does not know stays', async () => {
  const UNKNOWN = '7309999';
  // A legacy record: no district id stored, the account id is the number.
  const LEGACY = '7300055';
  await db.collection('grades').doc(LEGACY).set({ classId: CLASS_B, assignedTeacherEmail: B, status: 'active' });
  const classRef = db.collection('teamsSyncClasses').doc(CLASS_A);
  const everyone = [`00${SIS[MOVED]}`, SIS[STAYS], UNKNOWN, LEGACY];
  await classRef.set({ sections: [{ sectionRef: 'sec' }] });
  await classRef.collection('gradebook').doc(teamsDocId(CLASS_A, 'sec')).set({
    readAt: 'r', copy: JSON.stringify({ version: 1, sectionRef: 'sec', columns: [], students: everyone.map((sis) => ({ sis, average: 80, grades: {} })) }),
  });
  await classRef.collection('mirror').doc(teamsDocId(CLASS_A, 'sec')).set({
    readAt: 'r', mirror: JSON.stringify({
      version: 1, sectionRef: 'sec',
      lessons: [{ key: 'k', cells: everyone.map((sis) => [sis, '', 'same', 80, 80, '']), exceptions: everyone.map((sis) => ({ code: 'c', sis })) }],
      unrouted: everyone.map((sis) => ({ targetKey: 'k', sisStudentId: sis, studentId: '', status: 's', detail: '' })),
    }),
  });
  const { sections: [section] } = await fns.getTeamsSyncMirror.run(asA({ classId: CLASS_A }));
  const stay = [SIS[STAYS], UNKNOWN];
  assert.deepEqual(section.copy.gradebook.students.map((entry) => entry.sis), stay);
  assert.deepEqual(section.mirror.lessons[0].cells.map(([sis]) => sis), stay);
  assert.deepEqual(section.mirror.lessons[0].exceptions.map((entry) => entry.sis), stay);
  assert.deepEqual(section.mirror.unrouted.map((entry) => entry.sisStudentId), stay);
  const { sections: [forRoot] } = await fns.getTeamsSyncMirror.run(asRoot({ classId: CLASS_A }));
  assert.equal(forRoot.copy.gradebook.students.length, 4);
});

/** The district numbers of the stored copy `asA` is given, while another district's student has the same number as one A's TEAMS section holds. */
const copyBesideAnotherDistrict = async (sectionRef) => {
  const SAME = '7300088';
  const theirs = db.collection('grades').doc(`${RUN}-other-district`);
  await theirs.set({ [DISTRICT_FIELD]: 'another-district', classId: `${RUN}-other-class`, assignedTeacherEmail: B, status: 'active', sisStudentId: SAME });
  const classRef = db.collection('teamsSyncClasses').doc(CLASS_A);
  await classRef.set({ sections: [{ sectionRef }] });
  await classRef.collection('gradebook').doc(teamsDocId(CLASS_A, sectionRef)).set({
    readAt: 'r', copy: JSON.stringify({ version: 1, sectionRef, columns: [], students: [SIS[STAYS], SAME].map((sis) => ({ sis, average: 80, grades: {} })) }),
  });
  const { sections: [section] } = await fns.getTeamsSyncMirror.run(asA({ classId: CLASS_A }));
  await theirs.delete();
  return section.copy.gradebook.students.map((entry) => (entry.sis === SAME ? 'same number' : entry.sis));
};

test('the stored TEAMS copy: another district\'s student with the same number does not take a student out (R2)', async () => {
  assert.deepEqual(await copyBesideAnotherDistrict('sec-r2'), [SIS[STAYS], 'same number']);
  standInDistrictTenancyForTest({ requestDistrictFromAccount: false, issueDistrictClaim: false });
  try {
    assert.deepEqual(await copyBesideAnotherDistrict('sec-off'), [SIS[STAYS]], 'with R2 off, as before it');
  } finally {
    standInDistrictTenancyForTest(null);
  }
});

/* --- Google Classroom ------------------------------------------------------ */

const COURSE_A = `${RUN}-course-a`;
const COURSE_B = `${RUN}-course-b`;
const mapping = (email, courseId, classId) => db.collection('classroomCourseMappings').doc(classroomMappingDocumentId(`uid-${email}`, courseId))
  .set({ teacherUid: `uid-${email}`, teacherEmail: email, courseId, classId });

test('Classroom links: A is not given the name or address of a student who left', async () => {
  const link = (key, studentId) => db.collection('classroomRosterLinks').doc(`${RUN}-${key}`).set({
    teacherUid: `uid-${A}`, courseId: COURSE_A, classId: CLASS_A, studentId, googleUserId: `g-${key}`, email: `${key}@example.test`, name: NAMES[studentId] || 'Visitor Person',
  });
  await Promise.all([link('moved', MOVED), link('stays', STAYS), link('unmatched', null)]);
  const { links } = await fns.listClassroomRosterLinks.run(asA({ courseId: COURSE_A }));
  assert.deepEqual(links.map((entry) => entry.studentId).sort(), [STAYS, null].sort());
  namesNobodyWhoLeft(links);
});

test('Classroom grades: a new grade goes to the course of the student\'s teacher now, and not to the old one', async () => {
  const ASSIGNMENT = `${RUN}-lesson`;
  await Promise.all([mapping(A, COURSE_A, CLASS_A), mapping(B, COURSE_B, CLASS_B)]);
  await db.collection('assignments').doc(ASSIGNMENT).set({
    title: 'Lesson', assignedClassIds: [CLASS_A, CLASS_B], schemaVersion: 5,
    releaseAt: new Date(NOW - 86_400_000).toISOString(), dueAt: new Date(NOW + 86_400_000).toISOString(), lateDueAt: new Date(NOW + 172_800_000).toISOString(),
    sections: [{ id: 's', role: 'classwork', title: 'Classwork', questions: [0, 1].map((index) => ({ questionId: `q${index}`, id: `q${index}`, type: 'literal', activityRole: 'classwork', prompt: 'p', solveFor: 'y', acceptedAnswers: ['4'] })) }],
    sectionAccess: { classwork: { defaultState: 'open', overridesByClassId: {} } },
  });
  const post = (email, courseId, classId, key, extra) => db.collection('classroomLinks').doc(`${ASSIGNMENT}-${key}`).set({
    schemaVersion: 2, publicationId: `${ASSIGNMENT}-${key}`, assignmentId: ASSIGNMENT, courseId, classId, courseworkId: `cw-${key}`, teacherUid: `uid-${email}`, status: 'published', maxPoints: 100, ...extra,
  });
  const whole = { sectionKey: 'whole', publicationKind: 'assignment' };
  const section = { sectionKey: 'classwork', publicationKind: 'section', gradePassbackEnabled: false, sectionGradePassbackEnabled: true };
  await Promise.all([
    post(A, COURSE_A, CLASS_A, 'a', whole), post(B, COURSE_B, CLASS_B, 'b', whole),
    post(A, COURSE_A, CLASS_A, 'a-sec', section), post(B, COURSE_B, CLASS_B, 'b-sec', section),
    ...[COURSE_A, COURSE_B].flatMap((courseId) => [MOVED, STAYS].map((studentId) => db.collection('classroomRosterLinks').doc(rosterLinkDocumentId(courseId, studentId))
      .set({ courseId, studentId, googleUserId: `g-${studentId}` }))),
  ]);
  const push = async (studentId) => {
    const ref = db.collection('grades').doc(studentId);
    const beforeData = (await ref.get()).data();
    await ref.update({ [`gradesByAssignment.${ASSIGNMENT}`]: { 0: { status: 'correct', attemptCount: 1, totalAttempts: 1 }, 1: { status: 'correct', attemptCount: 1, totalAttempts: 1 } } });
    resetClassroomCalls();
    await runClassroomSync(studentId, beforeData);
    await sectionEntry.cloudFunctions.syncSectionGradeToClassroom.run({ params: { studentId }, data: { before: { exists: true, data: () => beforeData }, after: await ref.get() } });
    return patchGradeCalls().map((call) => call.courseWorkId).sort();
  };
  assert.deepEqual(await push(MOVED), ['cw-b', 'cw-b-sec']);
  assert.deepEqual(await push(STAYS), ['cw-a', 'cw-a-sec']);
  const rows = await db.collection('classroomGradeSyncs').where('studentId', '==', MOVED).get();
  assert.deepEqual([...new Set(rows.docs.map((entry) => entry.data().courseId))], [COURSE_B], 'no row about them is written for the old course');
});

test('weekly Path grades: a course mapping left by the class\'s earlier teacher is not used', async () => {
  const classId = `${RUN}-handed-over`;
  await db.collection('classes').doc(classId).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: 'Handed over', period: 'Period 2', teacherOfRecord: B, status: 'active', course: 'algebra1' });
  await mapping(A, `${RUN}-course-old`, classId);
  const run = () => fns.runWeeklyPathClassroomSyncNow.run(asB({ classId, weekKey: '2026-12-14', dryRun: true }));
  assert.equal((await run()).reason, 'class_is_not_linked_to_a_google_classroom_course');
  await mapping(B, `${RUN}-course-new`, classId);
  assert.notEqual((await run()).reason, 'class_is_not_linked_to_a_google_classroom_course');
});

after(async () => {
  await Promise.all(['familyMessaging', 'teamsNotices'].map((name) => db.doc(`disciplineStatus/${name}`).delete()));
});
