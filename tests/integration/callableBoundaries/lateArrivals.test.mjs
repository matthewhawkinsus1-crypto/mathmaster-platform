/*
 * AN ANSWER THAT ARRIVES AFTER THE CLOSE WAITS FOR THE TEACHER.
 *
 * HOW TO RUN: npm run test:callable-boundaries:emulator
 *
 * Signed-in students send answers to the real ingestStudentSubmissions, and
 * signed-in teachers decide them with the real reviewLateAnswers.
 * The rules at unit speed: tests/platform/lateArrivals.test.mjs.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

const { changesBetween, db, projectSnapshot, shutdown, signedIn } = await import('./callableHost.mjs');
const { buildSubmissionEnvelope } = await import('../../../functions/shared/submissionEnvelope.mjs');
const { studentAssignmentOverrideId, STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION } = await import('../../../functions/shared/studentAssignmentOverrides.mjs');

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const CLASS_ID = 'late-arrivals-class';
const OTHER_CLASS_ID = 'late-arrivals-other-class';
const closedAt = Date.now() - HOUR;
const CLOSED = 'late-arrivals-closed';
const JUST_CLOSED = 'late-arrivals-just-closed';
const STUDENTS = ['offline', 'saved', 'drafted', 'tries', 'declined', 'again', 'elsewhere', 'moretime', 'extended', 'quick', 'moved', 'opens'];
const idOf = (name) => `late-arrivals-${name}`;
const people = {};
const RIGHT = { kind: 'scalar', type: 'literal', value: '2x+1', fields: [] };
const WRONG = { ...RIGHT, value: '7x' };

const answer = (name, { n = 0, tag = '', assignmentId = CLOSED, response = RIGHT, ...over } = {}) => buildSubmissionEnvelope({
  actionId: `${name}-${assignmentId}-${n}${tag}`, kind: 'ordinarySubmission', studentId: idOf(name), assignmentId,
  questionIndex: n, questionId: `q-${n}`, activityRole: 'classwork', capturedAt: closedAt - HOUR,
  previousTotalAttempts: 0, record: null, response, ...over,
});
const send = async (name, ...submissions) => (await people[name].call('ingestStudentSubmissions', { submissions })).receipts.map((receipt) => [receipt.disposition, receipt.reason]);
const recordOf = async (name, n = 0, assignmentId = CLOSED) => (await db.collection('grades').doc(idOf(name)).get()).data().gradesByAssignment?.[assignmentId]?.[String(n)];
const waiting = async (name) => (await people.teacher.call('reviewLateAnswers', { action: 'list', classIds: [CLASS_ID] })).answers.filter((entry) => entry.studentId === idOf(name));
const decide = (name, answers, count, by = 'teacher') => people[by].call('reviewLateAnswers', { action: 'decide', classIds: [CLASS_ID], receiptIds: answers.map((entry) => entry.receiptId), count });
const checkpoint = (name) => db.collection('studentResponseCheckpoints').doc(`cp-${name}-0`).set({
  studentId: idOf(name), assignmentId: CLOSED, questionIndex: 0, variantIndex: 0, response: RIGHT, isComplete: true, status: 'active', serverAcknowledgedAt: new Date(closedAt - MINUTE),
});
const COUNTS = [['accepted', null]];
const HELD = [['held-for-teacher', 'arrived-after-close']];

before(async () => {
  for (const [id, email] of [[CLASS_ID, 'late.arrivals.teacher'], [OTHER_CLASS_ID, 'late.arrivals.other']]) {
    await db.collection('classes').doc(id).set({
      name: id, course: 'algebra1', courseLevel: 'standard', period: 'Period 2', teacherOfRecord: `${email}@district-one.test`, status: 'active',
    });
  }
  people.teacher = await signedIn({ label: 'late-arrivals-teacher', email: 'late.arrivals.teacher@district-one.test', claims: { role: 'teacher' } });
  people.other = await signedIn({ label: 'late-arrivals-other', email: 'late.arrivals.other@district-one.test', claims: { role: 'teacher' } });
  for (const [id, close] of [[CLOSED, closedAt], [JUST_CLOSED, Date.now() - 2 * MINUTE]]) {
    await db.collection('assignments').doc(id).set({
      title: id, assignedClassIds: [CLASS_ID], schemaVersion: 5,
      releaseAt: new Date(close - 72 * HOUR).toISOString(), dueAt: new Date(close).toISOString(), lateDueAt: new Date(close).toISOString(),
      sections: [{ id: 's', role: 'classwork', title: 'Classwork', questions: [0, 1, 2, 3].map((n) => ({
        questionId: `q-${n}`, id: `q-${n}`, type: 'literal', activityRole: 'classwork', prompt: `Question ${n}`, solveFor: 'y', acceptedAnswers: ['2x+1'],
      })) }],
      sectionAccess: { classwork: { defaultState: 'open', overridesByClassId: {} } },
    });
  }
  for (const name of STUDENTS) {
    const email = `late.arrivals.${name}@district-one.test`;
    await db.collection('grades').doc(idOf(name)).set({ displayName: name, classId: CLASS_ID, classPeriod: 'Period 2', status: 'active' });
    await db.collection('studentDirectory').doc(email).set({ studentId: idOf(name) });
    people[name] = await signedIn({ label: idOf(name), email });
  }
});
after(shutdown);

test('an answer that arrives after the close is kept whole and changes no grade until the teacher counts it', async () => {
  const was = await projectSnapshot();
  assert.deepEqual(await send('offline', answer('offline'), answer('offline', { n: 1, response: WRONG })), [...HELD, ...HELD]);
  const changes = changesBetween(was, await projectSnapshot());
  assert.deepEqual([changes.changed, changes.removed, changes.added.length], [[], [], 2], 'one receipt each');
  assert.deepEqual(await send('offline', answer('offline')), HELD, 'sent again: the same reply');

  const rows = await waiting('offline');
  assert.deepEqual(rows.map((row) => row.questionNumber).sort(), [1, 2]);
  assert.equal(rows[0].closedAt, closedAt);
  assert.ok(rows[0].arrivedAt > closedAt && rows[0].deviceSaysAt < closedAt);
  assert.ok(!JSON.stringify(rows).includes('2x+1'), 'no answer is in the list');

  assert.deepEqual((await decide('offline', rows, true)).results.map((result) => result.disposition), ['accepted', 'accepted']);
  assert.equal((await recordOf('offline')).status, 'correct');
  assert.equal((await recordOf('offline', 1)).status, 'attempted', 'marked like any answer: the wrong one is wrong');
  const receipt = (await db.collection('studentSubmissionReceipts').doc(rows[0].receiptId).get()).data();
  assert.equal(receipt.teacherReview.count, true);
  assert.equal(receipt.heldEnvelope, undefined);
  assert.deepEqual(await waiting('offline'), []);
  assert.deepEqual((await decide('offline', rows, false)).results.map((result) => result.disposition), ['duplicate', 'duplicate'], 'a second decision changes nothing');
  assert.equal((await recordOf('offline')).status, 'correct');
  assert.deepEqual((await send('offline', answer('offline'))).map(([disposition]) => disposition), ['duplicate']);
});

// One saved before the close, by the database's time, is at unit speed: that time cannot be set here.
test('when a checkpoint was saved is the time the database wrote it', async () => {
  await checkpoint('saved');
  assert.deepEqual(await send('saved', answer('saved', { checkpointDocumentId: 'cp-saved-0' })), HELD);
});

test("the same answer in the student's saved work before the close counts by itself", async () => {
  const draft = (name, savedAt) => db.collection('studentWorkspaceDrafts').doc(`${idOf(name)}__${CLOSED}`).set({
    studentId: idOf(name), assignmentId: CLOSED, classId: CLASS_ID, documentId: `${idOf(name)}__${CLOSED}`, schemaVersion: 1, secure: false, updatedAt: new Date(savedAt),
    entries: [{ key: `draft:live:${idOf(name)}:${CLOSED}:0:0:literal`, valueJson: '"2x+1"', questionIndex: 0, variantIndex: 0, savedAt }],
  });
  await draft('drafted', closedAt - MINUTE);
  assert.deepEqual(await send('drafted', answer('drafted')), COUNTS);
  assert.equal((await recordOf('drafted')).status, 'correct');
  assert.deepEqual(await send('drafted', answer('drafted', { tag: '-step', kind: 'stepSubmission', previousTotalAttempts: 1 })), HELD, 'one step of a question waits');
  await draft('quick', closedAt + MINUTE);
  assert.deepEqual(await send('quick', answer('quick')), HELD);
});

test('a second try waits with the first, and both are counted in order', async () => {
  assert.deepEqual(await send('tries', answer('tries', { response: WRONG }), answer('tries', { tag: '-again', previousTotalAttempts: 1, capturedAt: closedAt - MINUTE })), [...HELD, ...HELD]);
  const rows = await waiting('tries');
  assert.deepEqual((await decide('tries', [...rows].reverse(), true)).results.map((result) => result.disposition), ['accepted', 'accepted']);
  const record = await recordOf('tries');
  assert.deepEqual([record.status, record.totalAttempts], ['correct', 2]);
});

test('an answer the teacher does not count is kept and never graded', async () => {
  await send('declined', answer('declined'));
  const rows = await waiting('declined');
  assert.deepEqual((await decide('declined', rows, false)).results.map((result) => result.disposition), ['permanently-invalid']);
  assert.equal(await recordOf('declined'), undefined);
  const receipt = (await db.collection('studentSubmissionReceipts').doc(rows[0].receiptId).get()).data();
  assert.deepEqual([receipt.reason, receipt.teacherReview.count, JSON.parse(receipt.heldEnvelope).response.value], ['teacher-did-not-count', false, '2x+1']);
  assert.deepEqual((await decide('declined', rows, true)).results.map((result) => result.disposition), ['duplicate']);
  assert.equal(await recordOf('declined'), undefined);
});

const declineFirst = async (name) => {
  assert.deepEqual(await send(name, answer(name, { response: WRONG })), HELD);
  await decide(name, await waiting(name), false);
};
const second = (name, over = {}) => answer(name, { tag: '-again', previousTotalAttempts: 1, record: { status: 'expired', attemptCount: 3, totalAttempts: 3 }, ...over });

test('a second late try can be counted after the teacher did not count the first', async () => {
  await declineFirst('again');
  assert.deepEqual(await send('again', second('again')), HELD);
  assert.deepEqual((await decide('again', await waiting('again'), true)).results.map((result) => result.disposition), ['accepted']);
  assert.deepEqual(await waiting('again'), []);
  const record = await recordOf('again');
  assert.deepEqual([record.status, record.totalAttempts, record.attemptCount], ['correct', 1, 1], 'the first try uses up none');
});

test("a try the teacher did not count on another assignment, or a new version they did not count, frees nothing", async () => {
  await declineFirst('elsewhere');
  const inTime = { assignmentId: JUST_CLOSED, capturedAt: Date.now() - 5 * MINUTE };
  assert.deepEqual(await send('elsewhere', second('elsewhere', inTime)), [['retryable', 'awaiting-earlier-attempt']]);

  const n = 1;
  assert.deepEqual(await send('elsewhere', answer('elsewhere', { n, tag: '-new', kind: 'questionReplacement', variantIndex: 1, record: { status: 'unattempted', variantIndex: 1 } })), HELD);
  await decide('elsewhere', await waiting('elsewhere'), false);
  assert.deepEqual(await send('elsewhere', answer('elsewhere', { n, variantIndex: 1 })), HELD);
  assert.deepEqual((await decide('elsewhere', await waiting('elsewhere'), true)).results.map((result) => [result.disposition, result.reason]), [['needs-review', 'variant-superseded']]);
});

test('a second try made in the time a teacher added counts once the first is decided, whichever way', async () => {
  assert.deepEqual(await send('moretime', answer('moretime', { response: WRONG })), HELD);
  await db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(studentAssignmentOverrideId(idOf('moretime'), CLOSED)).set({
    studentId: idOf('moretime'), assignmentId: CLOSED, classId: CLASS_ID, lateDueAt: new Date(Date.now() + HOUR).toISOString(),
  });
  const inTime = second('moretime', { response: WRONG, capturedAt: Date.now() - MINUTE });
  assert.deepEqual(await send('moretime', inTime), [['retryable', 'awaiting-earlier-attempt']], 'the first still waits');
  await decide('moretime', await waiting('moretime'), false);
  assert.deepEqual(await send('moretime', second('moretime', { n: 1, capturedAt: Date.now() - MINUTE })), [['retryable', 'awaiting-earlier-attempt']], 'another question has its own tries');
  assert.deepEqual(await send('moretime', inTime), COUNTS);
  assert.deepEqual(await send('moretime', answer('moretime', { tag: '-third', previousTotalAttempts: 2, capturedAt: Date.now() - MINUTE })), COUNTS, 'and the one after it');
  const record = await recordOf('moretime');
  assert.deepEqual([record.status, record.totalAttempts], ['correct', 2]);
  await db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(studentAssignmentOverrideId(idOf('moretime'), CLOSED)).delete();
});

test('a slow connection at the close, and a teacher who gave more time, count as they did', async () => {
  assert.deepEqual(await send('quick', answer('quick', { assignmentId: JUST_CLOSED, capturedAt: Date.now() - 5 * MINUTE })), COUNTS);
  await db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(studentAssignmentOverrideId(idOf('extended'), CLOSED)).set({
    studentId: idOf('extended'), assignmentId: CLOSED, classId: CLASS_ID, lateDueAt: new Date(Date.now() + HOUR).toISOString(),
  });
  assert.deepEqual(await send('extended', answer('extended')), COUNTS);
});

test("only the class's own teacher sees or decides them, and only for a student still in the class", async () => {
  await send('moved', answer('moved'));
  const rows = await waiting('moved');
  const refused = (promise, code) => assert.rejects(promise, (error) => String(error.code).endsWith(code));
  await refused(people.other.call('reviewLateAnswers', { action: 'list', classIds: [CLASS_ID] }), 'permission-denied');
  await refused(people.other.call('reviewLateAnswers', { action: 'list', classIds: [OTHER_CLASS_ID, CLASS_ID] }), 'permission-denied');
  await refused(people.other.call('reviewLateAnswers', { action: 'decide', classIds: [OTHER_CLASS_ID], receiptIds: [rows[0].receiptId], count: true }), 'not-found');
  await refused(people.moved.call('reviewLateAnswers', { action: 'decide', classIds: [CLASS_ID], receiptIds: [rows[0].receiptId], count: true }), 'permission-denied');
  await refused(people.teacher.call('reviewLateAnswers', { action: 'decide', classIds: [CLASS_ID], receiptIds: [rows[0].receiptId] }), 'invalid-argument');
  await db.collection('grades').doc(idOf('moved')).update({ classId: OTHER_CLASS_ID });
  await refused(decide('moved', rows, true), 'permission-denied');
  assert.equal(rows.length, 1);
  assert.deepEqual(await waiting('moved'), [], 'their answer leaves the list of the teacher they had');
  assert.equal(await recordOf('moved'), undefined);
});

// Last: opening the solutions needs every student's work closed.
test('an answer that arrived before the student opened the solutions can still be counted; a later one cannot', async () => {
  await db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(studentAssignmentOverrideId(idOf('extended'), CLOSED)).delete();
  assert.deepEqual(await send('opens', answer('opens')), HELD);
  await people.opens.call('loadMyReviewWork', { assignmentId: CLOSED, latePass: 'seeSolutions' });
  assert.deepEqual(await send('opens', answer('opens', { n: 1 })), [['permanently-invalid', 'solutions-already-opened']]);
  assert.deepEqual(await send('opens', answer('opens')), HELD, 'sent again: it still waits');
  const rows = await waiting('opens');
  assert.equal(rows.length, 1);
  assert.deepEqual((await decide('opens', rows, true)).results.map((result) => result.disposition), ['accepted']);
  assert.equal((await recordOf('opens')).status, 'correct');
});
