/*
 * ONLY AN ANSWER BUILDS AN EVIDENCE EVENT — A STEP OR A REPLACEMENT NEVER DOES.
 *
 * The fault (third audit, C13): buildIngestedAttempt built an evidence event
 * for every envelope, keyed by the question instance and the record's
 * `totalAttempts`. A step never adds an attempt and an authorized replacement
 * resets the count on a new variant, so their events took an attempt's key.
 * The mastery trigger (updateMyMathPathMasteryFromEvidence) runs on CREATE
 * only and applies each key once (masteryEvidenceApplications), so the step's
 * snapshot was applied as attempt 1 and the real attempt 1, written over it,
 * never reached studentMasteryProfiles: a first-try correct solve counted as
 * a miss. A step after an answer overwrote that answer's event.
 *
 * These drive the real client builders, the wire normalizer and the real
 * ingestion, then hand each event to the trigger's own pure scoring the way
 * Firestore delivers it: once, when the document is first created. The
 * emulator suite (tests/integration/stepEvidenceMastery.test.mjs) runs the
 * same cases through the real callable and the real trigger.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { buildIngestedAttempt, normalizeSubmissionEnvelope } from '../../functions/shared/submissionIngestion.mjs';
import { buildSubmissionEnvelope, normalizeStepWork } from '../../functions/shared/submissionEnvelope.mjs';
import { emptyQuestionRecord, recordQuestionStep } from '../../functions/shared/attemptPolicy.mjs';
import { applyBalancedOperation, parseEquationInput } from '../../functions/shared/algebra/algebraAstEngine.mjs';
import { resolveEquationAfterMove } from '../../functions/shared/algebra/algebraSupportLevels.mjs';
import {
  STEP_ACTIONS, equationMoveStepGrade, equationStatePatch, equationStepWork, stepActionCountsAttempt,
} from '../../functions/shared/serverGrading/stepAlgebraStepVerification.mjs';
import { applyMasteryEvent, masteryEventFacts } from '../../functions/shared/masteryScoring.mjs';

const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');

const SKILL = 'A.5A';
const AT = Date.parse('2026-09-14T15:20:00Z');
const STEP_QUESTION = { questionId: 'q-step', type: 'stepAlgebra', prompt: 'Solve.', equation: '3x + 6 = 21', workspaceDifficulty: 3, teks: [SKILL] };
const LITERAL_QUESTION = { questionId: 'q-literal', id: 'q-literal', type: 'literal', prompt: 'Find y.', solveFor: 'y', acceptedAnswers: ['9'], teks: [SKILL] };
const QUESTIONS = [STEP_QUESTION, LITERAL_QUESTION];
const assignment = () => ({
  id: 'A1', schemaVersion: 5, assignedClassIds: ['class-a'], releaseAt: '2026-09-01T00:00:00Z', dueAt: '2026-09-20',
  sections: [{ id: 's-classwork', role: 'classwork', questions: QUESTIONS }],
});

/*
 * The server for one student and one question: the canonical record, the
 * evidenceEvents subcollection (a full `set` per event, as gradingFunctions
 * writes it) and the trigger's side (each key applied once, on create).
 */
const server = () => {
  const state = { record: null, events: new Map(), applied: new Set(), profile: undefined, clock: 0 };
  state.ingest = (question, fields) => {
    state.clock += 1;
    const envelope = buildSubmissionEnvelope({
      actionId: `action-${state.clock}`, studentId: 'S1', assignmentId: 'A1',
      questionIndex: QUESTIONS.indexOf(question), questionId: question.questionId, variantIndex: 0,
      activityRole: 'classwork', capturedAt: AT + state.clock * 1000, ...fields,
    });
    const built = buildIngestedAttempt({
      envelope: { ...normalizeSubmissionEnvelope(JSON.parse(JSON.stringify(envelope))), studentId: 'S1' },
      assignment: assignment(),
      question: { ...question, activityRole: 'classwork' },
      canonicalRecord: state.record,
      gradeDocument: { studentId: 'S1', classId: 'class-a', gradesByAssignment: {} },
      ingestedAt: AT + state.clock * 1000 + 500,
    });
    assert.equal(built.blocked, false, `ingestion held the ${fields.kind}: ${built.reason}`);
    state.record = built.record;
    const event = built.evidenceEvent;
    if (event?.eventKey) {
      const created = !state.events.has(event.eventKey);
      state.events.set(event.eventKey, structuredClone(event));
      // onDocumentCreated: an overwrite is not delivered; a key is applied once.
      if (created && !state.applied.has(event.eventKey)) {
        state.applied.add(event.eventKey);
        const facts = masteryEventFacts(event, mathPath, { eventId: event.eventKey });
        state.profile = applyMasteryEvent(state.profile, facts, SKILL, { now: AT }).entry;
      }
    }
    return built;
  };
  return state;
};

/** A Step Algebra session: the browser's record, advanced as App.handleStepGrade advances it. */
const stepSession = () => {
  const s = server();
  let browser = emptyQuestionRecord();
  let equation = parseEquationInput(STEP_QUESTION);
  s.step = (operation, operand) => {
    const before = equation;
    const move = { ...applyBalancedOperation({ equationState: before, operation, operand, placementBySide: {} }), placementBySide: {} };
    const after = resolveEquationAfterMove(move, 3, move.requiredCancellationSides);
    const action = STEP_ACTIONS.BALANCED_MOVE;
    const previousTotalAttempts = Number(browser.totalAttempts) || 0;
    browser = recordQuestionStep({
      record: browser,
      stepGrade: equationMoveStepGrade({ action, move, supportLevel: 3, before, after, question: STEP_QUESTION }),
      countsAttempt: stepActionCountsAttempt(action),
      statePatch: equationStatePatch({ equation: after, supportLevel: 3, stepNumber: Number(browser.algebraState?.stepNumber || 0) + 1 }),
      supportUsage: null,
      maximumAttempts: 3,
      occurredAt: AT + (s.clock + 1) * 1000,
    }).record;
    equation = after;
    const built = s.ingest(STEP_QUESTION, {
      kind: 'stepSubmission', previousTotalAttempts, record: browser,
      stepWork: normalizeStepWork(equationStepWork({ action, before, after, move, supportLevel: 3 })),
    });
    assert.equal(built.gradedBy, 'server', 'the step is credited by the server');
    return built;
  };
  s.check = (answer) => {
    const previousTotalAttempts = Number(browser.totalAttempts) || 0;
    const built = s.ingest(STEP_QUESTION, {
      kind: 'ordinarySubmission', previousTotalAttempts,
      record: { ...browser, totalAttempts: previousTotalAttempts + 1, attemptCount: previousTotalAttempts + 1 },
      response: { kind: 'opaque', type: 'stepAlgebra', value: answer, fields: [] },
    });
    assert.equal(built.gradedBy, 'server', 'the answer is graded by the server');
    browser = built.record;
    return built;
  };
  return s;
};

/** The skill's one question row in the server's mastery. */
const onlyRow = (profile) => {
  const rows = Object.values(profile?.questions || {});
  assert.equal(rows.length, 1, 'one question, one row');
  return rows[0];
};

test('a step builds no evidence event, before or after an answer', () => {
  const s = stepSession();
  assert.equal(s.step('subtract', '6').evidenceEvent, null, 'a step before any answer');
  const answer = s.check('x=4');
  assert.ok(answer.evidenceEvent?.eventKey, 'an answer builds one');
  assert.equal(s.step('divide', '3').evidenceEvent, null, 'a step after an answer');
});

test('a step before the first Check, then a correct first Check: mastery counts a correct first try', () => {
  const s = stepSession();
  s.step('subtract', '6');
  s.step('divide', '3');
  const answer = s.check('x=5');
  assert.equal(answer.record.status, 'correct');
  assert.equal(answer.record.totalAttempts, 1);
  assert.equal(s.events.size, 1, 'one attempt, one event');
  const row = onlyRow(s.profile);
  assert.deepEqual({ n: row.n, s: row.s }, { n: 1, s: 1 }, 'an independent success on the first try');
  assert.equal(s.profile.accumulator.independentSuccesses, 1);
});

test('steps after an answer do not touch that answer\'s event (its misconception fields included)', () => {
  const s = stepSession();
  const answer = s.check('x=4');
  assert.equal(answer.record.status === 'correct', false);
  const stored = structuredClone(s.events.get(answer.evidenceEvent.eventKey));
  s.step('subtract', '6');
  s.step('divide', '3');
  assert.deepEqual(s.events.get(answer.evidenceEvent.eventKey), stored, 'the answer\'s event is exactly as the answer wrote it');
  assert.equal(s.events.size, 1);
  // The next answer is attempt 2, and it is the one mastery scores.
  s.check('x=5');
  assert.deepEqual({ n: onlyRow(s.profile).n, s: onlyRow(s.profile).s }, { n: 2, s: 1 });
});

test('an authorized replacement builds no event, so the new version\'s first answer counts', () => {
  const s = server();
  for (let index = 0; index < 3; index += 1) {
    s.ingest(LITERAL_QUESTION, {
      kind: 'ordinarySubmission', previousTotalAttempts: index,
      record: { status: 'attempted', totalAttempts: index + 1, attemptCount: index + 1 },
      response: { kind: 'literal', value: '8' },
    });
  }
  assert.equal(s.record.status, 'expired');
  const replaced = s.ingest(LITERAL_QUESTION, {
    kind: 'questionReplacement', previousTotalAttempts: 3, variantIndex: 1,
    record: { status: 'unattempted', totalAttempts: 0, attemptCount: 0, variantIndex: 1 },
  });
  assert.equal(replaced.record.totalAttempts, 0, 'the reset is authorized');
  assert.equal(replaced.evidenceEvent, null, 'a replacement is not an answer');
  const answer = s.ingest(LITERAL_QUESTION, {
    kind: 'ordinarySubmission', previousTotalAttempts: 0, variantIndex: 1,
    record: { status: 'attempted', totalAttempts: 1, attemptCount: 1, variantIndex: 1 },
    response: { kind: 'literal', value: '9' },
  });
  assert.equal(answer.record.status, 'correct');
  assert.equal(onlyRow(s.profile).s, 1, 'the new version answered right is the question\'s final attempt');
});

test('a question with no steps is unchanged: each answer builds its own event, applied once', () => {
  const s = server();
  const keys = ['8', '9'].map((value, index) => s.ingest(LITERAL_QUESTION, {
    kind: 'ordinarySubmission', previousTotalAttempts: index,
    record: { status: 'attempted', totalAttempts: index + 1, attemptCount: index + 1 },
    response: { kind: 'literal', value },
  }).evidenceEvent.eventKey);
  assert.equal(new Set(keys).size, 2);
  assert.deepEqual([...s.events.values()].map((event) => [event.performance.attemptNumber, event.performance.isCorrect]), [[1, false], [2, true]]);
  assert.deepEqual({ n: onlyRow(s.profile).n, s: onlyRow(s.profile).s }, { n: 2, s: 1 });
});
