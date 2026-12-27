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
import { createRequire } from 'node:module';
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import { DISTRICT_FIELD } from '../../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';

const { changesBetween, db, projectSnapshot, shutdown, signedIn } = await import('./callableHost.mjs');
const { buildSubmissionEnvelope } = await import('../../../functions/shared/submissionEnvelope.mjs');
const { studentAssignmentOverrideId, STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION } = await import('../../../functions/shared/studentAssignmentOverrides.mjs');

const requireHere = createRequire(import.meta.url);
const lateAnswerClasses = requireHere('../../../functions/lib/lateAnswerClasses.js');

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const CLASS_ID = 'late-arrivals-class';
const OTHER_CLASS_ID = 'late-arrivals-other-class';
const SECOND_CLASS_ID = 'late-arrivals-second-class';
const closedAt = Date.now() - HOUR;
const CLOSED = 'late-arrivals-closed';
const JUST_CLOSED = 'late-arrivals-just-closed';
const STUDENTS = ['offline', 'saved', 'drafted', 'tries', 'declined', 'again', 'elsewhere', 'moretime', 'extended', 'quick', 'moved', 'opens',
  'newteacher', 'sameteacher', 'noclass', 'back', 'later', 'latercounted', 'pass', 'newpass', 'lostclass', 'noteacher', 'plainlist',
  'twotries', 'racecount', 'racedecline', 'dol', 'individual', 'norow', 'crowded', 'twice', 'later31', 'empty', 'elsewhere1', 'elsewhere2'];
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
  for (const [id, email] of [[CLASS_ID, 'late.arrivals.teacher'], [OTHER_CLASS_ID, 'late.arrivals.other'], [SECOND_CLASS_ID, 'late.arrivals.teacher']]) {
    // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
    await db.collection('classes').doc(id).set({
      [DISTRICT_FIELD]: resolveDistrictProfile().id,
      name: id, course: 'algebra1', courseLevel: 'standard', period: 'Period 2', teacherOfRecord: `${email}@district-one.test`, status: 'active',
    });
  }
  people.teacher = await signedIn({ label: 'late-arrivals-teacher', email: 'late.arrivals.teacher@district-one.test', claims: { role: 'teacher' } });
  people.other = await signedIn({ label: 'late-arrivals-other', email: 'late.arrivals.other@district-one.test', claims: { role: 'teacher' } });
  people.administrator = await signedIn({ label: 'late-arrivals-administrator', email: ROOT_ADMIN_EMAIL, claims: { role: 'teacher', admin: true, rootAdmin: true } });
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
    await db.collection('grades').doc(idOf(name)).set({ displayName: name, classId: CLASS_ID, classPeriod: 'Period 2', assignedTeacherEmail: 'late.arrivals.teacher@district-one.test', status: 'active' });
    await db.collection('studentDirectory').doc(email).set({ studentId: idOf(name) });
    people[name] = await signedIn({ label: idOf(name), email });
  }
});
after(shutdown);

test('an empty answer that arrives after the close is refused as empty, and nothing waits for the teacher', async () => {
  const empty = { ...RIGHT, value: ' ' };
  assert.deepEqual(await send('empty', answer('empty', { response: empty })), [['permanently-invalid', 'blank-response']]);
  assert.deepEqual(await waiting('empty'), []);
  // Behind an answer that itself waits, too: the device drops it and does not send it again and again.
  assert.deepEqual(await send('empty', answer('empty', { tag: '-real' }), answer('empty', { tag: '-next', previousTotalAttempts: 1, response: empty })), [...HELD, ['permanently-invalid', 'blank-response']]);
  const rows = await waiting('empty');
  assert.equal(rows.length, 1);
  await decide('empty', rows, true);
  assert.deepEqual([(await recordOf('empty')).status, (await recordOf('empty')).totalAttempts], ['correct', 1]);
});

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
  await db.collection('grades').doc(idOf('moved')).update({ classId: OTHER_CLASS_ID, assignedTeacherEmail: 'late.arrivals.other@district-one.test' });
  await refused(decide('moved', rows, true), 'permission-denied');
  assert.equal(rows.length, 1);
  assert.deepEqual(await waiting('moved'), [], 'their answer leaves the list of the teacher they had');
  assert.equal(await recordOf('moved'), undefined);
});

/*
 * A WAITING ANSWER GOES WITH ITS STUDENT.
 *
 * Every student is moved by the administrator's own setStudentClass, after
 * their answer began to wait. The assignment is CLASS_ID's alone.
 */
const refused = (promise, code) => assert.rejects(promise, (error) => String(error.code).endsWith(code));
const move = (name, classId) => people.administrator.call('setStudentClass', { studentId: idOf(name), classId });
// What a page asks: its classes, and the students it has in them.
const listed = async (by, name, classIds, over = {}) => (await people[by].call('reviewLateAnswers', { action: 'list', classIds, studentIds: [idOf(name)], ...over }))
  .answers.filter((entry) => entry.studentId === idOf(name));
const decideIn = async (by, classId, rows, count) => (await people[by].call('reviewLateAnswers', {
  action: 'decide', ...(classId ? { classIds: [classId] } : { noClass: true }), receiptIds: rows.map((entry) => entry.receiptId), count,
})).results.map((result) => result.disposition);
const receiptOf = async (row) => (await db.collection('studentSubmissionReceipts').doc(row.receiptId).get()).data();
const holdOne = async (name, over = {}) => {
  assert.deepEqual(await send(name, answer(name, over)), HELD);
  const rows = await waiting(name);
  assert.equal(rows.length, 1);
  return rows;
};

test("a waiting answer goes with its student to another teacher's class, and only that teacher decides it", async () => {
  const rows = await holdOne('newteacher');
  await move('newteacher', OTHER_CLASS_ID);

  assert.deepEqual(await waiting('newteacher'), []);
  assert.deepEqual(await listed('teacher', 'newteacher', [CLASS_ID, SECOND_CLASS_ID]), [], 'nor when their old page still names the student');
  const [row] = await listed('other', 'newteacher', [OTHER_CLASS_ID]);
  assert.deepEqual(
    [row.receiptId, row.classId, row.fromAnotherClass, row.assignmentTitle, row.questionNumber, row.closedAt],
    [rows[0].receiptId, OTHER_CLASS_ID, true, CLOSED, 1, closedAt],
  );
  assert.ok(!JSON.stringify(row).includes('2x+1') && !JSON.stringify(row).includes(CLASS_ID), 'no answer, and not which class');

  await refused(decideIn('teacher', CLASS_ID, rows, true), 'permission-denied');
  await refused(decideIn('teacher', OTHER_CLASS_ID, rows, true), 'permission-denied');
  await refused(decideIn('teacher', SECOND_CLASS_ID, rows, true), 'not-found');
  await refused(decideIn('newteacher', OTHER_CLASS_ID, rows, true), 'permission-denied');
  await refused(decideIn('other', null, rows, true), 'permission-denied');
  assert.equal(await recordOf('newteacher'), undefined);

  assert.deepEqual(await decideIn('other', OTHER_CLASS_ID, rows, true), ['accepted'], 'their class was never given the assignment');
  assert.equal((await recordOf('newteacher')).status, 'correct');
  const receipt = await receiptOf(row);
  assert.deepEqual([receipt.classId, receipt.teacherReview.classId, receipt.teacherReview.count, receipt.teacherReview.reviewedByEmail], [CLASS_ID, OTHER_CLASS_ID, true, 'late.arrivals.other@district-one.test']);
  assert.deepEqual(await listed('other', 'newteacher', [OTHER_CLASS_ID]), []);
  assert.deepEqual(await decideIn('other', OTHER_CLASS_ID, rows, false), ['duplicate'], 'a second decision changes nothing');
});

test('a waiting answer goes with its student to another class of the same teacher', async () => {
  const rows = await holdOne('sameteacher');
  await move('sameteacher', SECOND_CLASS_ID);
  assert.deepEqual(await waiting('sameteacher'), [], 'it left the first class');
  const seen = await listed('teacher', 'sameteacher', [CLASS_ID, SECOND_CLASS_ID]);
  assert.deepEqual(seen.map((row) => [row.receiptId, row.classId, row.fromAnotherClass]), [[rows[0].receiptId, SECOND_CLASS_ID, true]], 'once, in the class they are in now');
  assert.deepEqual(await decideIn('teacher', SECOND_CLASS_ID, seen, false), ['permanently-invalid']);
  assert.equal(await recordOf('sameteacher'), undefined);
  const receipt = await receiptOf(rows[0]);
  assert.deepEqual([receipt.reason, receipt.classId, receipt.teacherReview.classId, JSON.parse(receipt.heldEnvelope).response.value], ['teacher-did-not-count', CLASS_ID, SECOND_CLASS_ID, '2x+1']);
});

test('the administrator decides for a student in no class, and no teacher does', async () => {
  const rows = await holdOne('noclass');
  await move('noclass', null);
  assert.deepEqual(await waiting('noclass'), []);
  assert.deepEqual(await listed('teacher', 'noclass', [CLASS_ID]), []);
  await refused(listed('teacher', 'noclass', [], { noClass: true }), 'permission-denied');
  await refused(listed('noclass', 'noclass', [], { noClass: true }), 'permission-denied');
  await refused(decideIn('teacher', CLASS_ID, rows, true), 'permission-denied');
  await refused(decideIn('teacher', null, rows, true), 'permission-denied');
  assert.deepEqual(await listed('administrator', 'noclass', [CLASS_ID]), [], 'asked for a class, it is not there');

  const seen = await listed('administrator', 'noclass', [CLASS_ID], { noClass: true });
  assert.deepEqual(seen.map((row) => [row.receiptId, row.classId, row.fromAnotherClass, row.assignmentTitle]), [[rows[0].receiptId, null, true, CLOSED]]);
  assert.deepEqual(await decideIn('administrator', null, seen, true), ['accepted']);
  assert.equal((await recordOf('noclass')).status, 'correct');
  assert.deepEqual([(await receiptOf(rows[0])).classId, (await receiptOf(rows[0])).teacherReview.classId], [CLASS_ID, null]);

  const inClass = await holdOne('plainlist');
  assert.deepEqual(await listed('administrator', 'plainlist', [], { noClass: true }), [], 'a student who is in a class is not in it');
  await refused(decideIn('administrator', null, inClass, true), 'permission-denied');
  await decideIn('teacher', CLASS_ID, inClass, false);
});

// No class ties a student in no class to the administrator, so the receipt and the roster row are each compared with
// the request's district. With the label taken off again, or the request's own, the administrator decides as before.
for (const [name, where] of [['elsewhere1', 'the roster row'], ['elsewhere2', 'the receipt']]) test(`a student in no class with another district's name on ${where} is not the administrator's to list or decide`, async () => {
  const rows = await holdOne(name);
  await move(name, null);
  const labelled = where === 'the roster row' ? db.collection('grades').doc(idOf(name)) : db.collection('studentSubmissionReceipts').doc(rows[0].receiptId);
  const own = (await labelled.get()).data()[DISTRICT_FIELD];
  assert.deepEqual((await listed('administrator', name, [], { noClass: true })).map((row) => row.receiptId), [rows[0].receiptId], 'as labelled by the server: listed');

  await labelled.update({ [DISTRICT_FIELD]: 'another-district-entirely' });
  const was = await projectSnapshot();
  // A named student whose row names another district is refused by the request wrapper itself, before the handler.
  if (where === 'the roster row') await refused(listed('administrator', name, [], { noClass: true }), 'permission-denied');
  else assert.deepEqual(await listed('administrator', name, [], { noClass: true }), [], 'not listed');
  await refused(decideIn('administrator', null, rows, false), 'not-found');
  await refused(decideIn('administrator', null, rows, true), 'not-found');
  assert.deepEqual(changesBetween(was, await projectSnapshot()), { added: [], removed: [], changed: [] }, 'and nothing was written');
  assert.equal((await receiptOf(rows[0])).disposition, 'held-for-teacher', 'the answer still waits');

  await labelled.update({ [DISTRICT_FIELD]: own ?? resolveDistrictProfile().id });
  assert.deepEqual(await decideIn('administrator', null, rows, false), ['permanently-invalid'], 'its own district again: decided as before');
});

test('a class that no longer exists, or that has no teacher, is no class', async () => {
  await db.collection('classes').doc('late-arrivals-no-teacher').set({ name: 'No teacher', period: 'Period 3', teacherOfRecord: '', status: 'active' });
  for (const [name, classId] of [['lostclass', 'late-arrivals-gone'], ['noteacher', 'late-arrivals-no-teacher']]) {
    const rows = await holdOne(name);
    await db.collection('grades').doc(idOf(name)).update({ classId });
    const seen = await listed('administrator', name, [], { noClass: true });
    assert.deepEqual(seen.map((row) => [row.receiptId, row.classId]), [[rows[0].receiptId, null]], name);
    assert.deepEqual(await decideIn('administrator', null, seen, false), ['permanently-invalid'], name);
  }
});

test('a student who moved away and came back is decided as before', async () => {
  const rows = await holdOne('back');
  await move('back', OTHER_CLASS_ID);
  await move('back', CLASS_ID);
  assert.deepEqual(await listed('other', 'back', [OTHER_CLASS_ID]), []);
  assert.deepEqual((await waiting('back')).map((row) => [row.receiptId, row.fromAnotherClass]), [[rows[0].receiptId, false]]);
  assert.deepEqual((await decide('back', rows, true)).results.map((result) => result.disposition), ['accepted']);
});

for (const [name, count, tries] of [['later', false, 1], ['latercounted', true, 2]]) {
  test(`after a move, a later try made in added time is received once the first is ${count ? 'counted' : 'not counted'}`, async () => {
    const rows = await holdOne(name, { response: WRONG });
    await move(name, OTHER_CLASS_ID);
    const assignment = db.collection('assignments').doc(CLOSED);
    await assignment.update({ assignedClassIds: [CLASS_ID, OTHER_CLASS_ID] });
    const override = db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(studentAssignmentOverrideId(idOf(name), CLOSED));
    await override.set({ studentId: idOf(name), assignmentId: CLOSED, classId: OTHER_CLASS_ID, lateDueAt: new Date(Date.now() + HOUR).toISOString() });
    const later = second(name, { capturedAt: Date.now() - MINUTE });
    assert.deepEqual(await send(name, later), [['retryable', 'awaiting-earlier-attempt']], 'the first still waits');
    await decideIn('other', OTHER_CLASS_ID, rows, count);
    assert.deepEqual(await send(name, later), COUNTS);
    const record = await recordOf(name);
    assert.deepEqual([record.status, record.totalAttempts], ['correct', tries]);
    await override.delete();
    await assignment.update({ assignedClassIds: [CLASS_ID] });
  });
}

test('one try held before a move and one after it are one row, decided in order', async () => {
  await holdOne('twotries', { response: WRONG });
  await move('twotries', OTHER_CLASS_ID);
  const assignment = db.collection('assignments').doc(CLOSED);
  await assignment.update({ assignedClassIds: [CLASS_ID, OTHER_CLASS_ID] });
  assert.deepEqual(await send('twotries', answer('twotries', { tag: '-again', previousTotalAttempts: 1, capturedAt: closedAt - MINUTE })), HELD);
  await assignment.update({ assignedClassIds: [CLASS_ID] });
  const seen = await listed('other', 'twotries', [OTHER_CLASS_ID]);
  assert.deepEqual([seen.length, new Set(seen.map((row) => row.classId)).size], [2, 1], 'the page groups by the class they are in now');
  await assignment.update({ assignedClassIds: [CLASS_ID, OTHER_CLASS_ID] });
  assert.deepEqual(await decideIn('other', OTHER_CLASS_ID, [...seen].reverse(), true), ['accepted', 'accepted']);
  await assignment.update({ assignedClassIds: [CLASS_ID] });
  assert.deepEqual([(await recordOf('twotries')).status, (await recordOf('twotries')).totalAttempts], ['correct', 2]);
});

for (const [name, count] of [['racecount', true], ['racedecline', false]]) {
  test(`a student moved while a teacher ${count ? 'counts' : 'declines'} the answer: nothing is decided`, async () => {
    const rows = await holdOne(name);
    const { classesNow } = lateAnswerClasses;
    lateAnswerClasses.classesNow = async (...asked) => {
      const answered = await classesNow(...asked);
      await db.collection('grades').doc(idOf(name)).update({ classId: OTHER_CLASS_ID, assignedTeacherEmail: 'late.arrivals.other@district-one.test' });
      return answered;
    };
    try {
      const { results } = await decide(name, rows, count);
      assert.deepEqual(results.map((result) => [result.disposition, result.reason]), [['retryable', 'student-changed-class']]);
    } finally { lateAnswerClasses.classesNow = classesNow; }
    assert.equal(await recordOf(name), undefined);
    assert.equal((await receiptOf(rows[0])).disposition, 'held-for-teacher');
    assert.deepEqual(await decideIn('other', OTHER_CLASS_ID, rows, count), [count ? 'accepted' : 'permanently-invalid']);
  });
}

test('counting twice at once is one attempt', async () => {
  const rows = await holdOne('twice');
  const both = await Promise.all([decide('twice', rows, true), decide('twice', rows, true)]);
  assert.deepEqual(both.flatMap((entry) => entry.results.map((result) => result.disposition)).sort(), ['accepted', 'duplicate']);
  assert.equal((await recordOf('twice')).totalAttempts, 1);
});

test('counting is judged by the class the answer was held in: an extra try given to that class', async () => {
  const DOL = 'late-arrivals-dol';
  const given = (await db.collection('assignments').doc(CLOSED).get()).data();
  const closesAt = (ms) => ({ dueAt: new Date(ms).toISOString(), lateDueAt: new Date(ms).toISOString() });
  await db.collection('assignments').doc(DOL).set({
    ...given, ...closesAt(Date.now() - 2 * MINUTE), title: DOL,
    sections: [{ ...given.sections[0], role: 'dol', title: 'DOL', questions: [{ ...given.sections[0].questions[0], activityRole: 'dol' }] }],
    sectionAccess: { dol: { defaultState: 'open', overridesByClassId: {} } },
  });
  const inDol = { assignmentId: DOL, activityRole: 'dol' };
  assert.deepEqual(await send('dol', answer('dol', { ...inDol, response: WRONG })), COUNTS);
  await db.collection('assignments').doc(DOL).update({ ...closesAt(closedAt), dol: { attemptGrantsByClassId: { [CLASS_ID]: 1 } } });
  assert.deepEqual(await send('dol', answer('dol', { ...inDol, tag: '-again', previousTotalAttempts: 1, capturedAt: closedAt - MINUTE })), HELD);
  const rows = await waiting('dol');
  await move('dol', OTHER_CLASS_ID);
  assert.deepEqual(await decideIn('other', OTHER_CLASS_ID, rows, true), ['accepted']);
  const record = await recordOf('dol', 0, DOL);
  assert.deepEqual([record.status, record.totalAttempts], ['correct', 2]);
});

test('an answer held for a student added on their own, in no class, can be counted', async () => {
  await db.collection('grades').doc(idOf('individual')).update({ classId: null, testCycleGrades: { [CLOSED]: { individuallyAssigned: true } } });
  // With R2 on, a student in no class is in the one known district (functions/lib/districtRequest.js).
  assert.deepEqual(await send('individual', answer('individual')), HELD);
  const seen = await listed('administrator', 'individual', [], { noClass: true });
  assert.deepEqual(seen.map((row) => [row.classId, row.fromAnotherClass]), [[null, false]]);
  await db.collection('grades').doc(idOf('individual')).update({ classId: OTHER_CLASS_ID, assignedTeacherEmail: 'late.arrivals.other@district-one.test' });
  const [row] = await listed('other', 'individual', [OTHER_CLASS_ID]);
  assert.deepEqual([row.classId, row.fromAnotherClass], [OTHER_CLASS_ID, true]);
  assert.deepEqual(await decideIn('other', OTHER_CLASS_ID, [row], true), ['accepted']);
});

test('an answer whose student has no roster row is offered to nobody', async () => {
  const rows = await holdOne('norow');
  const row = db.collection('grades').doc(idOf('norow'));
  const kept = (await row.get()).data();
  await row.delete();
  assert.deepEqual(await waiting('norow'), []);
  assert.deepEqual(await listed('administrator', 'norow', [CLASS_ID], { noClass: true }), []);
  await row.set(kept);
  await decideIn('teacher', CLASS_ID, rows, false);
});

test('a page may name more students than one query takes: the 31st is asked about too, and no answer is read to list them', async () => {
  const rows = await holdOne('later31');
  await move('later31', OTHER_CLASS_ID);
  const before = Array.from({ length: 30 }, (_, n) => `late-arrivals-nobody-${n}`);
  const { waitingReceipts } = lateAnswerClasses;
  let read = [];
  lateAnswerClasses.waitingReceipts = async (...asked) => {
    const answered = await waitingReceipts(...asked);
    read = answered.waiting.map((entry) => Object.keys(entry.data()));
    return answered;
  };
  try {
    const { answers } = await people.other.call('reviewLateAnswers', { action: 'list', classIds: [OTHER_CLASS_ID], studentIds: [...before, idOf('later31')] });
    const [mine] = answers.filter((row) => row.studentId === idOf('later31'));
    assert.equal(mine?.receiptId, rows[0].receiptId);
    assert.ok(mine.arrivedAt > 0 && mine.closedAt > 0 && mine.deviceSaysAt > 0 && mine.questionNumber === 1 && mine.assignmentTitle === CLOSED, JSON.stringify(mine));
  } finally { lateAnswerClasses.waitingReceipts = waitingReceipts; }
  assert.ok(read.length > 0 && read.every((fields) => !fields.includes('heldEnvelope')), 'the answers stay unread');
  assert.deepEqual(await decideIn('other', OTHER_CLASS_ID, rows, false), ['permanently-invalid']);
});

test('hundreds of answers that left with their students do not hide the one that stays; a student the page did not name costs only their row', async () => {
  const [mine] = await holdOne('crowded');
  const left = (n) => db.collection('studentSubmissionReceipts').doc(`${idOf('back')}__crowd-${String(n).padStart(4, '0')}`);
  const waits = { disposition: 'held-for-teacher', reason: 'arrived-after-close', classId: CLASS_ID, studentId: idOf('back'), assignmentId: CLOSED, questionIndex: 3 };
  await db.collection('grades').doc(idOf('back')).update({ classId: OTHER_CLASS_ID, assignedTeacherEmail: 'late.arrivals.other@district-one.test' });
  const batch = db.batch();
  for (let n = 0; n < 450; n += 1) batch.set(left(n), waits);
  await batch.commit();
  assert.ok(left(449).id < mine.receiptId, 'they are read first');
  const list = (by, data) => people[by].call('reviewLateAnswers', { action: 'list', ...data });
  const old = await list('teacher', { classIds: [CLASS_ID] });
  assert.deepEqual([old.answers.map((row) => row.receiptId).includes(mine.receiptId), old.answers.some((row) => row.studentId === idOf('back')), old.truncated], [true, false, false]);
  assert.equal((await list('other', { classIds: [OTHER_CLASS_ID], studentIds: [idOf('back'), 7, null, 'a/b'] })).answers.filter((row) => row.studentId === idOf('back')).length, 450);
  const without = await list('other', { classIds: [OTHER_CLASS_ID], studentIds: [idOf('moved')] });
  assert.deepEqual([...new Set(without.answers.map((row) => row.studentId))], [idOf('moved')]);
  const clear = db.batch();
  for (let n = 0; n < 450; n += 1) clear.delete(left(n));
  await clear.commit();
  await decide('crowded', [mine], false);
});

for (const [name, usedIn] of [['pass', CLASS_ID], ['newpass', OTHER_CLASS_ID]]) test(`a Practice Pass used in the ${usedIn === CLASS_ID ? 'class the answer was held in' : 'new class'} still excuses Practice`, async () => {
  const { practicePassRedemptionId, PRACTICE_PASS_REWARD_CODE } = await import('../../../functions/shared/classPointRewards.mjs');
  const PRACTICE = 'late-arrivals-practice';
  const given = (await db.collection('assignments').doc(CLOSED).get()).data();
  await db.collection('assignments').doc(PRACTICE).set({
    ...given, title: PRACTICE, sections: [{ ...given.sections[0], role: 'practice', title: 'Practice', questions: given.sections[0].questions.map((question) => ({ ...question, activityRole: 'practice' })) }],
    sectionAccess: { practice: { defaultState: 'open', overridesByClassId: {} } },
  });
  assert.deepEqual(await send(name, answer(name, { assignmentId: PRACTICE, activityRole: 'practice' })), HELD);
  const rows = await waiting(name);
  await db.collection('classPointRewardRedemptions').doc(practicePassRedemptionId({
    studentId: idOf(name), classId: usedIn, assignmentId: PRACTICE, rewardCode: PRACTICE_PASS_REWARD_CODE,
  })).set({ studentId: idOf(name), classId: usedIn, assignmentId: PRACTICE, rewardCode: PRACTICE_PASS_REWARD_CODE, status: 'redeemed' });
  await move(name, OTHER_CLASS_ID);
  const results = (await people.other.call('reviewLateAnswers', { action: 'decide', classIds: [OTHER_CLASS_ID], receiptIds: rows.map((row) => row.receiptId), count: true })).results;
  assert.deepEqual(results.map((result) => [result.disposition, result.reason]), [['permanently-invalid', 'practice-pass-redeemed']]);
  assert.equal(await recordOf(name, 0, PRACTICE), undefined);
});

test('a page may name any students, and gets only those in the classes it teaches', async () => {
  const rows = await holdOne('plainlist', { n: 2 });
  assert.deepEqual(await listed('other', 'plainlist', [OTHER_CLASS_ID]), []);
  await refused(people.other.call('reviewLateAnswers', { action: 'list', classIds: [], studentIds: [idOf('plainlist')] }), 'invalid-argument');
  await decideIn('teacher', CLASS_ID, rows, false);
});

// Last: opening the solutions needs every student's work closed.
test('an answer that arrived before the student opened the solutions can still be counted; a later one cannot', async () => {
  await db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(studentAssignmentOverrideId(idOf('extended'), CLOSED)).delete();
  assert.deepEqual(await send('opens', answer('opens')), HELD);
  // As a class saved in the app leaves it: whose roster the Late Pass check reads.
  for (const name of ['opens', 'declined']) await db.collection('grades').doc(idOf(name)).update({ assignedTeacherEmail: 'late.arrivals.teacher@district-one.test' });
  // The closed assignment's own screen asks before its practice copy shows answers, with no pass held.
  const check = () => people.opens.call('checkLatePassUse', { assignmentId: CLOSED });
  const asked = await check();
  assert.deepEqual([asked.allowed, asked.lateAnswersWaiting], [false, 1]);
  const review = (extra) => people.opens.call('loadMyReviewWork', { assignmentId: CLOSED, latePass: 'ask', lateAnswers: 'ask', ...extra });
  assert.deepEqual(await review(), { assignmentId: CLOSED, title: CLOSED, lateAnswersWaiting: 1 }, 'asked first, with no solutions');
  await refused(review({ lateAnswers: null }), 'failed-precondition');
  assert.deepEqual((await review({ latePass: 'seeSolutions' })).questions.map((row) => row.lateAnswer), ['waiting', null, null, null]);
  assert.equal(Object.hasOwn(await check(), 'lateAnswersWaiting'), false, 'the solutions were opened: nothing more to ask');
  assert.deepEqual(await send('opens', answer('opens', { n: 1 })), [['permanently-invalid', 'solutions-already-opened']]);
  assert.deepEqual(await send('opens', answer('opens')), HELD, 'sent again: it still waits');
  const rows = await waiting('opens');
  assert.equal(rows.length, 1);
  assert.deepEqual((await decide('opens', rows, true)).results.map((result) => result.disposition), ['accepted']);
  assert.equal((await recordOf('opens')).status, 'correct');
  assert.deepEqual((await review()).questions.map((row) => row.lateAnswer), [null, null, null, null], 'counted: a recorded answer like any other');
});

test('a student whose late answer was not counted is told so at the question, and is not asked first', async () => {
  const review = await people.declined.call('loadMyReviewWork', { assignmentId: CLOSED, latePass: 'ask', lateAnswers: 'ask' });
  assert.equal(review.questions[0].lateAnswer, 'declined');
});
