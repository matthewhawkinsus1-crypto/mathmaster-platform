/*
 * THE SERVER KEEPS NO DEVICE'S VERDICT FOR A QUESTION IT CAN MARK.
 *
 * Work it cannot read is held (nothing recorded, no try spent); a step it
 * cannot check earns nothing. A question it has no grader or key for keeps
 * the device's verdict, as before. The same is certified through the real
 * callable in tests/integration/callableBoundaries/serverDecidesEveryMark.test.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import { buildIngestedAttempt, normalizeSubmissionEnvelope } from '../../functions/shared/submissionIngestion.mjs';
import { buildSubmissionEnvelope } from '../../functions/shared/submissionEnvelope.mjs';
import { buildToolResponse, normalizeToolResponse, readToolWork } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { equationStepWork, STEP_ACTIONS, UNCHECKED_STEP_KIND } from '../../functions/shared/serverGrading/stepAlgebraStepVerification.mjs';

const AT = Date.parse('2026-09-14T15:00:00Z');
const ROLES = ['warmup', 'classwork', 'practice', 'dol', 'quiz', 'review'];
const FULL = { status: 'correct', partialCredit: 100, bestPartialCredit: 100, attemptCount: 1, totalAttempts: 1 };
const PART = { status: 'attempted', partialCredit: 90, bestPartialCredit: 90, attemptCount: 1, totalAttempts: 1 };
const scalar = (type, value) => ({ kind: 'scalar', type, value, fields: [] });

const GRAPH = { questionId: 'graph', type: 'graphing2', mode: 'slopeIntercept', prompt: 'Graph y = 2x - 3.', line: { m: 2, b: -3 } };
const FIELDS = { questionId: 'fields', type: 'multiAnswer', prompt: 'Solve 2x = 8.', answerFields: [{ id: 'x', answer: '4' }] };
const LITERAL = { questionId: 'literal', type: 'literal', prompt: 'Solve A = bh for h.', equation: 'A = bh', solveFor: 'h', acceptedAnswers: ['A/b'] };
const STEPS = { questionId: 'steps', type: 'stepAlgebra', prompt: 'Solve.', equation: '3x + 6 = 21' };
const FAMILY_FIELDS = { questionId: 'family-fields', type: 'multiAnswer', prompt: 'Find the slope.', questionFamily: { id: 'linear.slopeFromPoints' } };
const TOOL = (value, extra = {}) => ({ kind: 'tool', type: 'graphing2', toolId: 'graphing2', contractVersion: 1, value, fields: [], ...extra });
const BALANCE = { questionId: 'balance', type: 'literal', workspace: true, prompt: 'Solve A = bh for h.', equation: 'A = bh', solveFor: 'h' };
const FAMILY = { questionId: 'family', type: 'stepAlgebra', prompt: 'Solve for x.', questionFamily: { id: 'linear.twoStepEquation' } };
const EMPTY = { questionId: 'empty', type: 'stepAlgebra', prompt: 'Solve.' };

let actions = 0;
const ingest = ({ question, role = 'classwork', kind = 'ordinarySubmission', record = FULL, response = null, stepWork = null, canonical = null }) => {
  const stored = { ...question, activityRole: role };
  const envelope = normalizeSubmissionEnvelope(JSON.parse(JSON.stringify(buildSubmissionEnvelope({
    actionId: `mark-${(actions += 1)}`, kind, studentId: 'S1', assignmentId: 'A1', questionIndex: 0, questionId: question.questionId,
    activityRole: role, capturedAt: AT, previousTotalAttempts: Number(canonical?.totalAttempts || 0), record, response, stepWork,
  }))));
  return buildIngestedAttempt({
    envelope: { ...envelope, studentId: 'S1' },
    assignment: { id: 'A1', schemaVersion: 5, releaseAt: '2026-09-01T00:00:00Z', sections: [{ id: 's', role, questions: [stored] }] },
    question: stored, canonicalRecord: canonical, gradeDocument: { classId: 'class-a' }, ingestedAt: AT + 1000,
  });
};
const held = (built, label) => {
  assert.equal(built.blocked, true, label);
  assert.ok(built.reason, label);
  assert.equal('record' in built, false, `${label}: nothing to write`);
};

test('work the server cannot read is held in every section, whatever its record says', () => {
  const unread = [
    [GRAPH, scalar('graphing2', 'zzz')], [GRAPH, { kind: 'fields', type: 'graphing2', value: '', fields: [{ id: 'm', value: '2' }] }],
    [GRAPH, { kind: 'zzz', type: 'graphing2', value: 'zzz', fields: [] }], [GRAPH, null],
    [GRAPH, TOOL('{"m":')], [GRAPH, TOOL('', { oversize: true })], [GRAPH, TOOL('{"m":"2","b":"-3"}', { toolId: 'matrixLab' })],
    [FAMILY_FIELDS, { kind: 'fields', type: 'multiAnswer', value: '', fields: [{ id: 'slope', value: '1/2' }] }], [FAMILY_FIELDS, null],
    [FAMILY, buildToolResponse({ question: STEPS, toolId: 'stepAlgebra', work: { left: 'x', right: '5' } })],
    [FIELDS, null], [LITERAL, null], [STEPS, null], [STEPS, scalar('stepAlgebra', 'zzz')],
    [BALANCE, scalar('literal', 'zzz')], [BALANCE, null],
    [FAMILY, scalar('stepAlgebra', 'x|5')], [FAMILY, null], [EMPTY, scalar('stepAlgebra', 'x|5')],
  ];
  for (const [question, response] of unread) {
    for (const role of ROLES) {
      for (const record of [FULL, PART]) held(ingest({ question, role, record, response }), `${question.questionId} ${role} ${record.status} ${JSON.stringify(response)}`);
    }
  }
});

test('work that does not parse, or is past the limit, is never read as empty', () => {
  assert.equal(readToolWork(normalizeToolResponse(TOOL(`"${'x'.repeat(200_000)}"`))).reason, 'oversize-response');
  assert.equal(ingest({ question: GRAPH, response: TOOL('{"m":') }).reason, 'unreadable-response');
});

test('a miss the server marked is not changed by later work it cannot read', () => {
  const miss = ingest({ question: GRAPH, response: buildToolResponse({ question: GRAPH, toolId: 'graphing2', work: { m: '9', b: '9' } }) });
  assert.deepEqual([miss.gradedBy, miss.record.status, miss.record.partialCredit, miss.record.attemptCount], ['server', 'attempted', 0, 1]);
  held(ingest({ question: GRAPH, canonical: miss.record, record: { ...FULL, attemptCount: 2, totalAttempts: 2 }, response: scalar('graphing2', 'zzz') }), 'after a miss');
});

test('a step earns nothing the server did not derive, and only a step question takes one', () => {
  for (const role of ROLES) {
    for (const question of [GRAPH, FIELDS, LITERAL, FAMILY, EMPTY]) held(ingest({ question, role, kind: 'stepSubmission', record: PART }), `${question.questionId} ${role}`);
    for (const stepWork of [null, { version: 99, surface: 'equation', action: 'rewrite' }, { zzz: 1 }]) {
      held(ingest({ question: GRAPH, role, kind: 'stepSubmission', record: PART, stepWork }), `graph ${role}`);
      for (const question of [STEPS, BALANCE]) {
        const { record, gradedBy } = ingest({ question, role, kind: 'stepSubmission', record: PART, stepWork });
        assert.deepEqual([gradedBy, record.partialCredit, record.bestPartialCredit, record.attemptCount, record.totalAttempts], ['server', 0, 0, 0, 0], `${question.questionId} ${role}`);
      }
    }
  }
});

test('a step too long to check records the state it reached only when it starts from one the record holds', () => {
  const long = { left: Array.from({ length: 40 }, (_, index) => `${index + 1} x`).join(' + '), right: '21' };
  const step = (before, after, canonical = null) => ingest({
    question: STEPS, kind: 'stepSubmission', record: PART, canonical,
    stepWork: equationStepWork({ action: STEP_ACTIONS.REWRITE, kind: 'student-rewrite', label: 'x', before, after, supportLevel: 3 }),
  }).record;
  const reached = step({ left: '3 x + 6', right: '21' }, long);
  assert.deepEqual([reached.partialCredit, reached.attemptCount, reached.algebraState.equation.left], [0, 0, long.left]);
  const elsewhere = step({ left: 'x', right: '5' }, long);
  assert.deepEqual([elsewhere.partialCredit, elsewhere.attemptCount, elsewhere.algebraState], [0, 0, null]);
});

test('a relation step too long to check is recorded the same way', () => {
  const question = { questionId: 'relation', type: 'stepAlgebra', prompt: 'Solve.', equation: '-2x + 3 > 7' };
  const relation = (left) => ({ branches: [{ expressions: [left, '7'], relations: ['>'] }], connective: null, special: null });
  const long = Array.from({ length: 40 }, (_, index) => `${index + 1} x`).join(' + ');
  const { record } = ingest({
    question, kind: 'stepSubmission', record: PART,
    stepWork: { version: 1, surface: 'relation', action: STEP_ACTIONS.RELATION_STEP, kind: 'student-rewrite', label: 'x', before: relation('-2 x + 3'), after: relation(long), transition: { kind: 'equivalentRewrite' } },
  });
  assert.equal(record.serverGradingReason, 'step-beyond-server-budget');
  assert.deepEqual([record.partialCredit, record.attemptCount], [0, 0]);
  assert.equal(record.algebraState?.relationState?.branches?.[0]?.expressions?.[0], long);
});

/*
 * Two surfaces, one rule. `long` is past the server's limit; `far` is a state
 * the first step claims and `next` one that follows from it.
 */
const LONG = Array.from({ length: 40 }, (_, index) => `${index + 1} x`).join(' + ');
const RELATION = { questionId: 'relation', type: 'stepAlgebra', prompt: 'Solve.', equation: '-2x + 3 > 7' };
const relation = (left, right) => ({ branches: [{ expressions: [left, right], relations: ['>'] }], connective: null, special: null });
const equation = (left, right) => ({ left, right });
const equationRewrite = (before, after) => equationStepWork({ action: STEP_ACTIONS.REWRITE, kind: 'student-rewrite', label: 'x', before, after, supportLevel: 3 });
const equationMove = (before, after, operation, operand) => ({ version: 1, surface: 'equation', action: STEP_ACTIONS.BALANCED_MOVE, before, after, operation: { operation, operand, placementBySide: null }, supportLevel: 3 });
const relationStep = (before, after, transition = { kind: 'equivalentRewrite' }) => ({ version: 1, surface: 'relation', action: STEP_ACTIONS.RELATION_STEP, kind: 'relation-step', label: 'x', before, after, transition });
const relationMove = (before, after, operation, operandExpression) => relationStep(before, after, { kind: 'balancedOperation', operation, operandExpression, branchIndices: [0] });
const SURFACES = [
  {
    name: 'equation', question: STEPS, start: equation('3 x + 6', '21'), elsewhere: equation('x', '9'),
    make: equation, move: equationMove, rewrite: equationRewrite, good: equation('3 x', '15'), goodArgs: ['subtract', '6'],
  },
  {
    name: 'relation', question: RELATION, start: relation('-2 x + 3', '7'), elsewhere: relation('x', '9'),
    make: relation, move: relationMove, rewrite: relationStep, good: relation('-2 x', '4'), goodArgs: ['subtract', '3'],
  },
];
const sendSteps = (question, works, canonical = null) => works.reduce((record, stepWork) => ingest({ question, kind: 'stepSubmission', record: PART, canonical: record, stepWork }).record, canonical);

test('nothing that follows from a state the server did not check earns credit', () => {
  for (const { name, question, start, elsewhere, make, move, rewrite, good, goodArgs } of SURFACES) {
    const far = make('x + 4', '9');
    const next = make('x', '5');
    // The first step is too long to check, by its operand or by a state on the way.
    const routes = {
      operand: [move(start, far, 'add', LONG)],
      state: [rewrite(start, make(LONG, '9')), rewrite(make(LONG, '9'), far)],
    };
    for (const [route, opening] of Object.entries(routes)) {
      const opened = sendSteps(question, opening);
      assert.deepEqual([opened.partialCredit, opened.stepGrades.at(-1).kind], [0, UNCHECKED_STEP_KIND], `${name} ${route}`);
      const moved = sendSteps(question, [move(far, next, 'subtract', '4')], opened);
      assert.deepEqual([moved.serverGradingReason, moved.partialCredit, moved.attemptCount], ['step-after-unchecked', 0, 0], `${name} ${route}`);
      const on = sendSteps(question, [move(next, make('2 x', '10'), 'multiply', '2'), rewrite(make('2 x', '10'), make('x + x', '10'))], moved);
      assert.deepEqual([on.partialCredit, on.bestPartialCredit], [0, 0], `${name} ${route}: further on`);
      // Many refused steps push the first one off the stored list.
      const flooded = sendSteps(question, Array.from({ length: 90 }, () => rewrite(elsewhere, start)), opened);
      assert.equal(flooded.stepGrades.some((step) => step.kind === UNCHECKED_STEP_KIND), false);
      assert.equal(sendSteps(question, [move(far, next, 'subtract', '4')], flooded).partialCredit, 0, `${name} ${route}: dropped off the list`);
      // Back on the question's own state, a step the server checks earns again.
      const again = sendSteps(question, [move(start, good, ...goodArgs)], on);
      assert.equal(again.stepGrades.at(-1).earned > 0, true, `${name} ${route}: from the question's own state`);
      assert.equal(again.algebraState.unchecked, undefined);
      // What the question has used of its allowances is not renewed by it.
      const used = sendSteps(question, [move(start, good, ...goodArgs)]);
      assert.deepEqual(sendSteps(question, opening, used).algebraState.progress, used.algebraState.progress, `${name} ${route}: the allowances`);
    }
    // One the record does not hold is not recorded as a state at all.
    const astray = sendSteps(question, [rewrite(elsewhere, make(LONG, '9'))]);
    assert.deepEqual([astray.partialCredit, astray.algebraState], [0, null], name);
  }
});

test('controls: work it can read is marked by the server, and a question it cannot mark keeps the device\'s verdict', () => {
  const right = ingest({ question: FIELDS, record: PART, response: { kind: 'fields', type: 'multiAnswer', value: '', fields: [{ id: 'x', value: '4' }] } });
  assert.deepEqual([right.gradedBy, right.record.status], ['server', 'correct']);
  for (const question of [
    { questionId: 'line', type: 'numberLine', prompt: 'Plot the point.', choices: ['1', '2'] },
    { questionId: 'fraction', type: 'fraction', prompt: 'Add the fractions.' },
    { questionId: 'nokey', type: 'literal', prompt: 'Solve A = lw for w.', solveFor: 'w', answer: 'A/l' },
    { ...LITERAL, questionId: 'generated', generator: { kind: 'literalEquation' } },
  ]) {
    const kept = ingest({ question, response: scalar(question.type, 'A/l') });
    assert.deepEqual([kept.blocked, kept.gradedBy, kept.record.status], [false, 'client', 'correct'], question.questionId);
  }
});
