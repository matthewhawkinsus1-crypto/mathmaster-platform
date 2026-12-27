/*
 * ONCE THE SOLUTIONS ARE OPEN, A LATER ANSWER DOES NOT COUNT.
 *
 * HOW TO RUN: npm run test:callable-boundaries:emulator
 *
 * Signed-in students send answers for a closed assignment to the real
 * ingestStudentSubmissions callable. Work sent late, whose answer the server
 * saved before the close (lateArrivals.test.mjs says why it needs that), still
 * counts, until that student has opened the solutions.
 * The rule at unit speed: tests/platform/answersAfterSolutions.test.mjs.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { DISTRICT_FIELD } from '../../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';

const { changesBetween, db, projectSnapshot, shutdown, signedIn } = await import('./callableHost.mjs');
const { buildSubmissionEnvelope } = await import('../../../functions/shared/submissionEnvelope.mjs');
const { studentAssignmentOverrideId, STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION } = await import('../../../functions/shared/studentAssignmentOverrides.mjs');

const HOUR = 3_600_000;
const CLASS_ID = 'after-solutions-class';
const ASSIGNMENT_ID = 'after-solutions-assignment';
const WARMUP_ID = 'after-solutions-warmup';
const ROLES = ['classwork', 'practice', 'dol', 'warmup'];
const STUDENTS = ['late', 'opened', 'practised', 'extended', 'unlocked', 'warm', 'again'];
const idOf = (name) => `after-solutions-${name}`;
const closedAt = Date.now() - HOUR;
const answeredAt = closedAt - HOUR;
const callers = {};

const question = (role, n) => ({
  questionId: `s-${role}-${n}`, id: `s-${role}-${n}`, type: 'literal', activityRole: role,
  prompt: `Question ${n}`, solveFor: 'y', acceptedAnswers: ['2x+1'],
});
const indexOf = (role, n) => ROLES.indexOf(role) * 2 + n;
const answer = (name, { role = 'classwork', n = 0, assignmentId = ASSIGNMENT_ID, previousTotalAttempts = 0, tag = '', ...over } = {}) => buildSubmissionEnvelope({
  actionId: `${name}-${assignmentId}-${role}-${n}${tag}`, kind: 'ordinarySubmission', studentId: idOf(name), assignmentId,
  questionIndex: indexOf(role, n), questionId: `s-${role}-${n}`, activityRole: role, capturedAt: answeredAt,
  previousTotalAttempts, record: null, response: { kind: 'scalar', type: 'literal', value: '2x+1', fields: [] }, ...over,
});
const send = async (name, ...submissions) => (await callers[name].call('ingestStudentSubmissions', { submissions })).receipts.map((receipt) => [receipt.disposition, receipt.reason]);
const recordOf = async (name, role = 'classwork', n = 0, assignmentId = ASSIGNMENT_ID) => (
  (await db.collection('grades').doc(idOf(name)).get()).data().gradesByAssignment?.[assignmentId]?.[String(indexOf(role, n))]);
const openSolutions = (name, assignmentId = ASSIGNMENT_ID) => callers[name].call('loadMyReviewWork', { assignmentId, latePass: 'seeSolutions' });
const COUNTS = [['accepted', null]];
const REFUSED = [['permanently-invalid', 'solutions-already-opened']];

before(async () => {
  // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
  await db.collection('classes').doc(CLASS_ID).set({
    [DISTRICT_FIELD]: resolveDistrictProfile().id,
    name: 'After solutions', course: 'algebra1', courseLevel: 'standard', period: 'Period 2',
    teacherOfRecord: 'after.solutions.teacher@district-one.test', status: 'active',
  });
  const assignment = {
    title: 'After solutions', assignedClassIds: [CLASS_ID], schemaVersion: 5,
    releaseAt: new Date(closedAt - 72 * HOUR).toISOString(),
    dueAt: new Date(closedAt).toISOString(), lateDueAt: new Date(closedAt).toISOString(),
    sections: ROLES.map((role) => ({ id: `s-${role}`, role, title: role, questions: [0, 1].map((n) => question(role, n)) })),
    sectionAccess: Object.fromEntries(ROLES.map((role) => [role, { defaultState: 'open', overridesByClassId: {} }])),
  };
  await db.collection('assignments').doc(ASSIGNMENT_ID).set(assignment);
  // The same work, its Warm-Up open again for the class today.
  await db.collection('assignments').doc(WARMUP_ID).set({
    ...assignment, warmup: { autoCloseByClassId: { [CLASS_ID]: { closesAt: new Date(Date.now() + HOUR).toISOString() } } },
  });
  for (const name of STUDENTS) {
    const email = `after.solutions.${name}@district-one.test`;
    await db.collection('grades').doc(idOf(name)).set({ displayName: name, classId: CLASS_ID, classPeriod: 'Period 2', assignedTeacherEmail: 'after.solutions.teacher@district-one.test', status: 'active' });
    await db.collection('studentDirectory').doc(email).set({ studentId: idOf(name) });
    callers[name] = await signedIn({ label: idOf(name), email });
    // Every answer below, as the server saved it before the close.
    const draftId = `${idOf(name)}__${ASSIGNMENT_ID}`;
    await db.collection('studentWorkspaceDrafts').doc(draftId).set({
      studentId: idOf(name), assignmentId: ASSIGNMENT_ID, classId: CLASS_ID, documentId: draftId, schemaVersion: 1, secure: false, updatedAt: new Date(closedAt - 60_000),
      entries: Array.from({ length: ROLES.length * 2 }, (_, index) => ({
        key: `draft:live:${idOf(name)}:${ASSIGNMENT_ID}:${index}:0:literal`, valueJson: '"2x+1"', questionIndex: index, variantIndex: 0, savedAt: closedAt - 60_000,
      })),
    });
  }
});
after(shutdown);

test('work finished before the close and sent late counts while the solutions are unopened', async () => {
  assert.deepEqual(await send('late', ...['classwork', 'practice', 'dol'].map((role) => answer('late', { role }))), [...COUNTS, ...COUNTS, ...COUNTS]);
  assert.equal((await recordOf('late')).status, 'correct');
});

test('after the student opens the solutions, an answer changes nothing but its receipt, in every section', async () => {
  assert.deepEqual(await send('opened', answer('opened')), COUNTS, 'sent before they opened');
  await openSolutions('opened');
  const was = await projectSnapshot();
  const later = [answer('opened', { n: 1 }), answer('opened', { role: 'practice' }), answer('opened', { role: 'dol' })];
  assert.deepEqual(await send('opened', ...later, answer('opened', { role: 'dol', previousTotalAttempts: 1, tag: '-again' })), [...REFUSED, ...REFUSED, ...REFUSED, ...REFUSED]);
  const changes = changesBetween(was, await projectSnapshot());
  assert.deepEqual([changes.changed, changes.removed, changes.added.length], [[], [], 4], 'one receipt each');
  assert.deepEqual((await send('opened', answer('opened'), later[0])).map(([disposition]) => disposition), ['duplicate', 'duplicate'], 'sent again: the device may let go');
  assert.equal((await recordOf('opened')).status, 'correct', 'what counted before still counts');
});

test('the no-credit copy, which shows the answers, is the same', async () => {
  assert.equal((await callers.practised.call('recordClosedPractice', { assignmentId: ASSIGNMENT_ID })).recorded, true);
  assert.deepEqual(await send('practised', answer('practised')), REFUSED);
  assert.equal(await recordOf('practised'), undefined);
});

test('a classmate who opened nothing is not touched', async () => {
  assert.deepEqual(await send('late', answer('late', { n: 1 })), COUNTS);
});

test('allowing a Late Pass again does not by itself reopen the work', async () => {
  await openSolutions('unlocked');
  const grade = db.collection('grades').doc(idOf('unlocked'));
  const opened = await grade.collection('reviewMyWorkOpens').doc(ASSIGNMENT_ID).get();
  await grade.collection('latePassSolutionUnlocks').doc(ASSIGNMENT_ID).set({
    unlocks: [{ at: new Date().toISOString(), solutionsFirstOpenedAtMs: opened.data().firstOpenedAtMs }],
  });
  await opened.ref.delete();
  assert.deepEqual(await send('unlocked', answer('unlocked')), REFUSED);
});

test('a Warm-Up that is open again was not shown, and still counts', async () => {
  await openSolutions('warm', WARMUP_ID);
  const timed = { role: 'warmup', status: 'active', teacherTimerScheduled: true, endsAt: new Date(Date.now() + HOUR).toISOString() };
  assert.deepEqual(await send('warm', answer('warm', { role: 'warmup', assignmentId: WARMUP_ID, capturedAt: Date.now(), timedSectionAccess: timed })), COUNTS);
  assert.deepEqual(await send('warm', answer('warm', { assignmentId: WARMUP_ID })), REFUSED, 'its other sections were shown');
});

test('more time that has passed, and the solutions opened once more: a later answer does not count', async () => {
  await openSolutions('again');
  const movedClose = Date.now() + 2_000;
  await db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(studentAssignmentOverrideId(idOf('again'), ASSIGNMENT_ID)).set({
    studentId: idOf('again'), assignmentId: ASSIGNMENT_ID, classId: CLASS_ID, lateDueAt: new Date(movedClose).toISOString(),
  });
  assert.deepEqual(await send('again', answer('again')), COUNTS, 'answered in the time the teacher gave');
  await new Promise((done) => { setTimeout(done, movedClose + 200 - Date.now()); });
  await openSolutions('again');
  assert.deepEqual(await send('again', answer('again', { n: 1, capturedAt: movedClose - 1 })), REFUSED);
  const { firstOpenedAtMs, lastOpenedAtMs } = (await db.collection('grades').doc(idOf('again')).collection('reviewMyWorkOpens').doc(ASSIGNMENT_ID).get()).data();
  assert.ok(firstOpenedAtMs < movedClose && lastOpenedAtMs > movedClose, 'both times are kept');
});

// Last: while one student has more time, nobody in the class is shown the solutions.
test('a teacher who gives more time after the opening gets the work', async () => {
  await openSolutions('extended');
  assert.deepEqual(await send('extended', answer('extended')), REFUSED);
  await db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(studentAssignmentOverrideId(idOf('extended'), ASSIGNMENT_ID)).set({
    studentId: idOf('extended'), assignmentId: ASSIGNMENT_ID, classId: CLASS_ID, lateDueAt: new Date(Date.now() + HOUR).toISOString(),
  });
  assert.deepEqual(await send('extended', answer('extended', { n: 1, capturedAt: Date.now() })), COUNTS);
});
