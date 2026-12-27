/*
 * THE SERVER'S RECORD STANDS, IN EVERY SECTION.
 *
 * HOW TO RUN: npm run test:callable-boundaries:emulator
 *
 * A signed-in student sends envelopes to the real ingestStudentSubmissions
 * callable, for a DOL, a Classwork, a Practice, a Warm-Up and a Quiz question.
 * Whatever the envelope's own record claims, an answer is graded by the
 * server, and a replacement that the server's record does not authorize
 * changes nothing but its receipt. The decisions are tested at unit speed in
 * tests/platform/replacementRecordsNothingClaimed.test.mjs.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { DISTRICT_FIELD } from '../../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';

const { changesBetween, db, projectSnapshot, shutdown, signedIn } = await import('./callableHost.mjs');
const { buildSubmissionEnvelope } = await import('../../../functions/shared/submissionEnvelope.mjs');

const CLASS_ID = 'replacement-class';
const ASSIGNMENT_ID = 'replacement-assignment';
const STUDENT_ID = 'replacement-student';
const ROLES = ['dol', 'classwork', 'practice', 'warmup', 'quiz'];
const PER_ROLE = 3; // 0: answered wrong, 1: never answered, 2: expired
const indexOf = (role, offset) => ROLES.indexOf(role) * PER_ROLE + offset;

const question = (role, offset) => ({
  questionId: `r-${role}-${offset}`, id: `r-${role}-${offset}`, type: 'literal', activityRole: role,
  prompt: `Question ${offset}`, solveFor: 'y', acceptedAnswers: ['2x+1'],
});
const CLAIM = { status: 'correct', partialCredit: 100, bestPartialCredit: 100, attemptCount: 1, totalAttempts: 1 };

const envelope = ({ actionId, role, offset, kind, record, previousTotalAttempts = 0, variantIndex = 0, response = null }) => buildSubmissionEnvelope({
  actionId, kind, studentId: STUDENT_ID, assignmentId: ASSIGNMENT_ID,
  questionIndex: indexOf(role, offset), questionId: `r-${role}-${offset}`, activityRole: role,
  previousTotalAttempts, variantIndex, record: { variantIndex, ...record }, response,
  hasClassworkGrade: role === 'classwork', hasDolGrade: role === 'dol',
});

let student;
const gradeDocument = async () => (await db.collection('grades').doc(STUDENT_ID).get()).data();
const recordAt = async (role, offset) => (await gradeDocument()).gradesByAssignment?.[ASSIGNMENT_ID]?.[String(indexOf(role, offset))];
const expired = (role) => ({
  status: 'expired', attemptCount: role === 'dol' || role === 'quiz' ? 1 : 3, totalAttempts: 3, variantIndex: 0,
  partialCredit: 0, bestPartialCredit: 0, lastSubmissionId: `seed-${role}`, gradedBy: 'server',
});

before(async () => {
  // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
  await db.collection('classes').doc(CLASS_ID).set({
    [DISTRICT_FIELD]: resolveDistrictProfile().id,
    name: 'Replacement class', course: 'algebra1', courseLevel: 'standard', period: 'Period 2',
    teacherOfRecord: 'replacement.teacher@district-one.test', status: 'active',
  });
  await db.collection('grades').doc(STUDENT_ID).set({
    displayName: STUDENT_ID, classId: CLASS_ID, classPeriod: 'Period 2', assignedTeacherEmail: 'replacement.teacher@district-one.test', status: 'active',
    gradesByAssignment: { [ASSIGNMENT_ID]: Object.fromEntries(ROLES.map((role) => [String(indexOf(role, 2)), expired(role)])) },
    assignmentActivity: { [ASSIGNMENT_ID]: { totalTimeSeconds: 1800 } },
  });
  await db.collection('studentDirectory').doc('replacement.student@district-one.test').set({ studentId: STUDENT_ID });
  await db.collection('assignments').doc(ASSIGNMENT_ID).set({
    title: 'Replacement certification', assignedClassIds: [CLASS_ID], schemaVersion: 5,
    releaseAt: new Date(Date.now() - 86_400_000).toISOString(),
    dueAt: new Date(Date.now() + 86_400_000).toISOString(),
    lateDueAt: new Date(Date.now() + 172_800_000).toISOString(),
    sections: ROLES.map((role) => ({ id: `r-${role}`, role, title: role, questions: [0, 1, 2].map((offset) => question(role, offset)) })),
    sectionAccess: Object.fromEntries(ROLES.map((role) => [role, { defaultState: 'open', overridesByClassId: {} }])),
  });
  student = await signedIn({ label: 'replacement-student', email: 'replacement.student@district-one.test' });
});

after(shutdown);

test('control: in every section, a wrong answer whose record claims "correct" is graded wrong by the server', async () => {
  const { receipts } = await student.call('ingestStudentSubmissions', {
    submissions: ROLES.map((role) => envelope({
      actionId: `answer-${role}`, role, offset: 0, kind: 'ordinarySubmission', record: CLAIM,
      response: { kind: 'scalar', type: 'literal', value: 'not it', fields: [] },
    })),
  });
  assert.deepEqual(receipts.map((receipt) => receipt.disposition), ROLES.map(() => 'accepted'));
  for (const role of ROLES) {
    const record = await recordAt(role, 0);
    assert.notEqual(record.status, 'correct', role);
    assert.equal(record.partialCredit, 0, role);
    assert.equal(record.gradedBy, 'server', role);
  }
});

test('in every section, an unauthorized replacement leaves the grade document byte for byte as it was', async () => {
  const before = await projectSnapshot();
  const answered = Object.fromEntries(await Promise.all(ROLES.map(async (role) => [role, (await recordAt(role, 0)).totalAttempts])));
  const submissions = ROLES.flatMap((role) => [
    envelope({ actionId: `replace-answered-${role}`, role, offset: 0, kind: 'questionReplacement', record: CLAIM, previousTotalAttempts: answered[role] }),
    envelope({ actionId: `replace-untouched-${role}`, role, offset: 1, kind: 'questionReplacement', record: CLAIM, variantIndex: 1 }),
  ]);
  const { receipts } = await student.call('ingestStudentSubmissions', { submissions });
  assert.deepEqual(receipts.map((receipt) => [receipt.disposition, receipt.reason]), submissions.map(() => ['superseded', 'replacement-not-authorized']));

  const changes = changesBetween(before, await projectSnapshot());
  assert.deepEqual(changes.changed, []);
  assert.deepEqual(changes.removed, []);
  assert.equal(changes.added.length, submissions.length, 'one receipt each, and nothing else');
  for (const role of ROLES) assert.equal(await recordAt(role, 1), undefined, `${role}: no record appears`);
});

test('the reset the server authorizes still starts a new version, and credits nothing it claims', async () => {
  const role = 'classwork';
  const { receipts } = await student.call('ingestStudentSubmissions', {
    submissions: [envelope({ actionId: 'replace-expired', role, offset: 2, kind: 'questionReplacement', record: CLAIM, previousTotalAttempts: 3, variantIndex: 1 })],
  });
  assert.equal(receipts[0].disposition, 'accepted');
  const record = await recordAt(role, 2);
  assert.equal(record.status, 'unattempted');
  assert.equal(record.variantIndex, 1);
  assert.equal(record.partialCredit, 0);
  assert.equal(record.bestPartialCredit, 0);
});
