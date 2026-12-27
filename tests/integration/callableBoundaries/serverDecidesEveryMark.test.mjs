/*
 * THE SERVER KEEPS NO DEVICE'S VERDICT FOR A QUESTION IT CAN MARK.
 *
 * HOW TO RUN: npm run test:callable-boundaries:emulator
 *
 * A signed-in student sends envelopes to the real ingestStudentSubmissions
 * callable, in every section. What the server cannot read changes no stored
 * document, and a step it cannot check earns nothing. The decisions are
 * tested at unit speed in tests/platform/serverDecidesEveryMark.test.mjs.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { DISTRICT_FIELD } from '../../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';

const { changesBetween, db, projectSnapshot, shutdown, signedIn } = await import('./callableHost.mjs');
const { buildSubmissionEnvelope } = await import('../../../functions/shared/submissionEnvelope.mjs');
const { buildToolResponse } = await import('../../../functions/shared/serverGrading/toolResponseContract.mjs');

const CLASS_ID = 'every-mark-class';
const ASSIGNMENT_ID = 'every-mark-assignment';
const STUDENT_ID = 'every-mark-student';
const ROLES = ['dol', 'classwork', 'practice', 'warmup', 'quiz'];
const KINDS = [
  { type: 'graphing2', mode: 'slopeIntercept', prompt: 'Graph y = 2x - 3.', line: { m: 2, b: -3 } },
  { type: 'multiAnswer', prompt: 'Solve 2x = 8.', answerFields: [{ id: 'x', answer: '4' }] },
  { type: 'literal', prompt: 'Solve A = bh for h.', equation: 'A = bh', solveFor: 'h', acceptedAnswers: ['A/b'] },
  { type: 'literal', workspace: true, prompt: 'Solve A = bh for h.', equation: 'A = bh', solveFor: 'h' },
  { type: 'stepAlgebra', prompt: 'Solve for x.', questionFamily: { id: 'linear.twoStepEquation' } },
  { type: 'stepAlgebra', prompt: 'Solve.', equation: '3x + 6 = 21' },
];
const STEPS = KINDS.length - 1;
const question = (role, kind) => ({ ...KINDS[kind], questionId: `m-${role}-${kind}`, id: `m-${role}-${kind}`, activityRole: role });
const indexOf = (role, kind) => ROLES.indexOf(role) * KINDS.length + kind;
const FULL = { status: 'correct', partialCredit: 100, bestPartialCredit: 100, attemptCount: 1, totalAttempts: 1 };
const PART = { status: 'attempted', partialCredit: 90, bestPartialCredit: 90, attemptCount: 1, totalAttempts: 1 };

const envelope = ({ role, kind, name, submission = 'ordinarySubmission', record, response = null, stepWork = null }) => buildSubmissionEnvelope({
  actionId: `${name}-${role}-${kind}`, kind: submission, studentId: STUDENT_ID, assignmentId: ASSIGNMENT_ID,
  questionIndex: indexOf(role, kind), questionId: `m-${role}-${kind}`, activityRole: role,
  previousTotalAttempts: 0, record, response, stepWork,
  hasClassworkGrade: role === 'classwork', hasDolGrade: role === 'dol',
});

let student;
const send = async (submissions) => {
  const receipts = [];
  for (let index = 0; index < submissions.length; index += 10) {
    receipts.push(...(await student.call('ingestStudentSubmissions', { submissions: submissions.slice(index, index + 10) })).receipts);
  }
  return receipts;
};
const recordAt = async (role, kind) => (await db.collection('grades').doc(STUDENT_ID).get()).data()
  .gradesByAssignment?.[ASSIGNMENT_ID]?.[String(indexOf(role, kind))];

before(async () => {
  // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
  await db.collection('classes').doc(CLASS_ID).set({
    [DISTRICT_FIELD]: resolveDistrictProfile().id,
    name: 'Every mark class', course: 'algebra1', courseLevel: 'standard', period: 'Period 2',
    teacherOfRecord: 'every.mark.teacher@district-one.test', status: 'active',
  });
  await db.collection('grades').doc(STUDENT_ID).set({ displayName: STUDENT_ID, classId: CLASS_ID, classPeriod: 'Period 2', assignedTeacherEmail: 'every.mark.teacher@district-one.test', status: 'active' });
  await db.collection('studentDirectory').doc('every.mark@district-one.test').set({ studentId: STUDENT_ID });
  await db.collection('assignments').doc(ASSIGNMENT_ID).set({
    title: 'Every mark certification', assignedClassIds: [CLASS_ID], schemaVersion: 5,
    releaseAt: new Date(Date.now() - 86_400_000).toISOString(),
    dueAt: new Date(Date.now() + 86_400_000).toISOString(),
    lateDueAt: new Date(Date.now() + 172_800_000).toISOString(),
    sections: ROLES.map((role) => ({ id: `m-${role}`, role, title: role, questions: KINDS.map((_, kind) => question(role, kind)) })),
    sectionAccess: Object.fromEntries(ROLES.map((role) => [role, { defaultState: 'open', overridesByClassId: {} }])),
  });
  student = await signedIn({ label: 'every-mark-student', email: 'every.mark@district-one.test' });
});

after(shutdown);

const everyKind = (make) => ROLES.flatMap((role) => KINDS.map((_, kind) => make(role, kind)).filter(Boolean));

test('in every section, work the server cannot read changes no stored document', async () => {
  const before = await projectSnapshot();
  const typed = (kind) => ({ kind: 'scalar', type: KINDS[kind].type, value: 'zzz', fields: [] });
  const submissions = [
    // A typed or fields question reads a scalar as an answer, and marks it.
    ...everyKind((role, kind) => (kind === 1 || kind === 2 ? null : envelope({ role, kind, name: 'typed-full', record: FULL, response: typed(kind) }))),
    ...everyKind((role, kind) => (kind === 1 || kind === 2 ? null : envelope({ role, kind, name: 'typed-part', record: PART, response: typed(kind) }))),
    ...ROLES.flatMap((role) => ['{"m":', ''].map((value) => envelope({
      role, kind: 0, name: `tool-${value.length}`, record: FULL,
      response: { kind: 'tool', type: 'graphing2', toolId: 'graphing2', contractVersion: 1, value, fields: [], oversize: value === '' },
    }))),
    ...everyKind((role, kind) => envelope({ role, kind, name: 'none-full', record: FULL })),
    ...everyKind((role, kind) => envelope({ role, kind, name: 'none-part', record: PART })),
    ...everyKind((role, kind) => (kind === 3 || kind === STEPS ? null : envelope({ role, kind, name: 'step', submission: 'stepSubmission', record: PART }))),
  ];
  const receipts = await send(submissions);
  assert.deepEqual([...new Set(receipts.map((receipt) => receipt.disposition))], ['needs-review'], JSON.stringify(receipts.filter((receipt) => receipt.disposition !== 'needs-review')));
  assert.equal(receipts.length, submissions.length);
  assert.deepEqual(changesBetween(before, await projectSnapshot()), { added: [], changed: [], removed: [] });
});

test('in every section, a step without its work earns nothing and spends no try', async () => {
  const receipts = await send(ROLES.flatMap((role) => [3, STEPS].map((kind) => envelope({ role, kind, name: 'bare-step', submission: 'stepSubmission', record: PART }))));
  assert.deepEqual([...new Set(receipts.map((receipt) => receipt.disposition))], ['accepted']);
  for (const role of ROLES) {
    for (const kind of [3, STEPS]) {
      const { gradedBy, partialCredit, bestPartialCredit, attemptCount, status } = await recordAt(role, kind);
      assert.deepEqual([gradedBy, partialCredit, bestPartialCredit, attemptCount, status], ['server', 0, 0, 0, 'attempted'], `${role} ${kind}`);
    }
  }
});

test('in every section, nothing that follows a step too long to check earns credit', async () => {
  const [start, far, next] = [['3 x + 6', '21'], ['x + 4', '9'], ['x', '5']].map(([left, right]) => ({ left, right }));
  const move = (before, after, operation, operand) => ({
    version: 1, surface: 'equation', action: 'balanced-move', before, after, supportLevel: 3, operation: { operation, operand, placementBySide: null },
  });
  const long = Array.from({ length: 40 }, (_, index) => `${index + 1} x`).join(' + ');
  const works = [move(start, far, 'add', long), move(far, next, 'subtract', '4'), move(next, { left: '2 x', right: '10' }, 'multiply', '2')];
  for (const [index, stepWork] of works.entries()) {
    const receipts = await send(ROLES.map((role) => envelope({ role, kind: STEPS, name: `long-${index}`, submission: 'stepSubmission', record: PART, stepWork })));
    assert.deepEqual([...new Set(receipts.map((receipt) => receipt.disposition))], ['accepted']);
  }
  for (const role of ROLES) {
    const record = await recordAt(role, STEPS);
    assert.deepEqual([record.gradedBy, record.partialCredit, record.bestPartialCredit, record.attemptCount], ['server', 0, 0, 0], role);
  }
  // From the question's own state, a step the server checks earns.
  await send(ROLES.map((role) => envelope({ role, kind: STEPS, name: 'checked', submission: 'stepSubmission', record: PART, stepWork: move(start, { left: '3 x', right: '15' }, 'subtract', '6') })));
  for (const role of ROLES) assert.equal((await recordAt(role, STEPS)).partialCredit > 0, true, role);
});

test('control: the same questions are still marked by the server from work it can read', async () => {
  const response = buildToolResponse({ question: question('dol', 0), toolId: 'graphing2', work: { m: '9', b: '9' } });
  const receipts = await send(ROLES.flatMap((role) => [
    envelope({ role, kind: 0, name: 'read-graph', record: FULL, response }),
    envelope({ role, kind: 1, name: 'read-fields', record: PART, response: { kind: 'fields', type: 'multiAnswer', value: '', fields: [{ id: 'x', value: '4' }] } }),
  ]));
  assert.deepEqual([...new Set(receipts.map((receipt) => receipt.disposition))], ['accepted']);
  for (const role of ROLES) {
    const [graph, fields] = [await recordAt(role, 0), await recordAt(role, 1)];
    assert.deepEqual([graph.gradedBy, graph.partialCredit], ['server', 0], role);
    assert.deepEqual([fields.gradedBy, fields.status], ['server', 'correct'], role);
  }
});
