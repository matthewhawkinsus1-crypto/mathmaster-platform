/*
 * THE DEMO SCHOOL'S CLASS WORK (`&demo=1`, docs/plans/2026-12-12-demo-school.md).
 *
 * The demo school's own assignments, and the Algebra I class's work on the
 * balance board, for the owner's four shots:
 *
 *   balance    Two-Step Equations on the Balance, Algebra I Period 1, today
 *              (shots 1 and 2). Every student's work below.
 *   staar      The STAAR-mode review (staarLesson.js), Algebra I Period 1,
 *              open this week (shot 3).
 *   practice   Two-Step Equations — Practice, in the Library, assigned to
 *              no class: the teacher assigns it on camera (shot 3).
 *   threeBy3   The real Algebra II Day 1 lesson, 3×3 Systems: Planes &
 *              Elimination, Algebra II Period 3, today (shot 4).
 *   solving    The real Algebra I lesson Solving Linear Equations, Algebra I
 *              Period 5, today.
 *   remainder  The real Algebra II lesson Remainder & Factor Theorems,
 *              Algebra II Period 3, last week. That class's work on it, and
 *              on today's, is demoSchoolAlgebraTwo.js's.
 *
 * (Their ids are demoSchool.js's DEMO_ASSIGNMENTS.)
 *
 * NO WORK HERE IS WRITTEN BY HAND. Each student's work is a list of what
 * they did on the board (place a move, cross out, type the simplified side,
 * a wrong simplified side, submit). Every one of those is played through the
 * functions the board itself calls (StepByStepAlgebraCore.jsx: makePendingMove,
 * resolveEquationAfterStudentSimplification, equationStepWork, the committed
 * work history of committedWorkSteps.js), and every step is credited by the
 * server's own verifier (verifyStepAlgebraStep) and recorded by the server's
 * recordQuestionStep, exactly as ingestion records a step that carries its
 * raw work (submissionIngestion.mjs). The submitted answer is graded by the
 * server's grader (gradeServerResponse) and recorded by recordQuestionAttempt.
 * A step the server would not credit stops the seed with an error, so the
 * demo can never show work a real student could not have produced.
 *
 * What the product records, and so what the teacher can see: committed
 * balanced steps (the history "Steps the student took" reads), a wrong
 * simplified side as a slip (REJECTED_MOVE, kept at support level 3), and
 * the credit. A move placed on one side only is refused live by the board
 * ("Balance not restored") and is never recorded, so no seed can hold one.
 *
 * Node and browser. All invented. Nothing here reaches a Firebase project.
 */
import { makePendingMove, ALGEBRA_DRAFT_VERSION } from '../../../src/algebraDraftState.js';
import { resolveEquationAfterStudentSimplification } from '../../../src/algebraSupportLevels.js';
import { expressionsEquivalent, latexToExpression, parseEquationInput } from '../../../src/algebraAstEngine.js';
import { appendCommittedWorkStep, balancedStep } from '../../../src/platform/algebra/committedWorkSteps.js';
import { STEP_ACTIONS, equationStepWork, verifyStepAlgebraStep } from '../../../functions/shared/serverGrading/stepAlgebraStepVerification.mjs';
import { equationWorkspaceWork } from '../../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { gradeServerResponse } from '../../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { buildToolResponse } from '../../../functions/shared/serverGrading/toolResponseContract.mjs';
import { attemptInputsFromGrading } from '../../../functions/shared/serverGrading/gradingResult.mjs';
import { recordQuestionAttempt, recordQuestionStep } from '../../../functions/shared/attemptPolicy.mjs';
import { WORKSPACE_DRAFT_SCHEMA_VERSION, workspaceDraftDocumentId } from '../../../functions/shared/workspaceDraftSchema.mjs';
import { captureAutomaticGradingEvidence, responseInspectionEvidenceDocumentId } from '../../../functions/shared/responseInspector.mjs';
import { DEMO_ALGEBRA1_CLASS, DEMO_ASSIGNMENTS } from './demoSchool.js';
import { addAlgebraTwoWork } from './demoSchoolAlgebraTwo.js';

const MAXIMUM_ATTEMPTS = 3;

/*
 * What a student did on the board, one entry per action:
 *   { move: 'subtract', operand: '7', side: '24' }   place the move, cross out,
 *                                                    type the simplified side,
 *                                                    and the board commits it
 *   { move: 'subtract', operand: '7', slip: '38', side: '24' }
 *                                                    the same, with a wrong
 *                                                    simplified side typed
 *                                                    first (a recorded slip)
 *   'submit'                                         submit the solved equation
 */
const solve = (subtract, divide, { slipAt = null, slip = null, submit = true, stopAfter = null } = {}) => {
  const steps = [
    { move: subtract.move, operand: subtract.operand, side: subtract.side, ...(slipAt === 0 ? { slip } : {}) },
    { move: 'divide', operand: divide.operand, side: divide.side, ...(slipAt === 1 ? { slip } : {}) },
  ].slice(0, stopAfter ?? 2);
  return submit && stopAfter == null ? [...steps, 'submit'] : steps;
};

// The classwork's two equations and the warm-up's, as the board solves them.
const FOUR_X = { subtract: { move: 'subtract', operand: '7', side: '24' }, divide: { operand: '4', side: '6' } };
const THREE_X = { subtract: { move: 'add', operand: '5', side: '21' }, divide: { operand: '3', side: '7' } };
const WARM_UP = { subtract: { move: 'subtract', operand: '5', side: '8' }, divide: { operand: '2', side: '4' } };
const plan = (equation, options) => solve(equation.subtract, equation.divide, options);

/**
 * The Algebra I class's work, by the student's place in the class (0 is the
 * first student in Period 1). Index 2 is the featured student of shots 1 and
 * 2: on 4x + 7 = 31 they type 38 for 31 − 7 (added instead of subtracting),
 * the board flags it, and they go on to the correct solution. Question
 * indexes are storage indexes: 0 the warm-up, 1 and 2 the classwork.
 */
export const FEATURED_STUDENT_PLACE = 2;
// A student who stopped after the first step of 4x + 7 = 31 (33% credit), and
// the one who has not started, who does shot 1's work live on camera.
export const PARTIAL_STUDENT_PLACE = 4;
export const FRESH_STUDENT_PLACE = 11;
export const CLASS_WORK = Object.freeze([
  { 0: plan(WARM_UP), 1: plan(FOUR_X), 2: plan(THREE_X) },
  { 0: plan(WARM_UP), 1: plan(FOUR_X), 2: plan(THREE_X, { slipAt: 0, slip: '11' }) },
  { 0: plan(WARM_UP), 1: plan(FOUR_X, { slipAt: 0, slip: '38' }) },
  { 0: plan(WARM_UP), 1: plan(FOUR_X) },
  { 0: plan(WARM_UP), 1: plan(FOUR_X, { stopAfter: 1 }) },
  { 0: plan(WARM_UP), 1: plan(FOUR_X), 2: plan(THREE_X) },
  { 0: plan(WARM_UP, { slipAt: 1, slip: '16' }), 1: plan(FOUR_X) },
  { 0: plan(WARM_UP), 1: plan(FOUR_X, { stopAfter: 1 }) },
  { 0: plan(WARM_UP), 1: plan(FOUR_X), 2: plan(THREE_X, { stopAfter: 1 }) },
  { 0: plan(WARM_UP) },
  { 0: plan(WARM_UP), 1: plan(FOUR_X) },
  {},
]);

const fail = (message) => { throw new Error(`Demo school seed: ${message}`); };

/**
 * Play one student's actions on one question through the board's and the
 * server's functions. Returns the question's record, the board's draft (the
 * equation now on the board and its work history) and the response the last
 * submit sent, if any.
 *
 * `observe` (optional) is told each thing the student's page would send, as it
 * happens: { kind: 'step', stepWork, recordBefore, record, at } for a step and
 * { kind: 'submit', response, recordBefore, record, at } for a submit. The demo
 * district's seeder sends exactly those to the real server
 * (tests/integration/demoDistrictSeed/seeder.mjs). Without it nothing changes.
 */
export const playOnBoard = ({ question, actions, startAt, observe = null }) => {
  let equation = parseEquationInput(question);
  const supportLevel = Number(question.workspaceDifficulty);
  let record = {};
  let workSteps = [];
  let at = startAt;
  const tick = () => { at += 45_000; return at; };
  const step = (action, move, after = null) => {
    const stepWork = equationStepWork({ action, before: equation, after, move, supportLevel });
    const verdict = verifyStepAlgebraStep({ question, record, stepWork });
    if (verdict.eligible !== true || verdict.verified !== true) fail(`the server would not credit ${action} ${move.operation} ${move.operandExpression} on ${question.questionId} (${verdict.reason})`);
    const recordBefore = record;
    record = recordQuestionStep({
      record, stepGrade: verdict.stepGrade, countsAttempt: verdict.countsAttempt, statePatch: verdict.statePatch,
      maximumAttempts: MAXIMUM_ATTEMPTS, occurredAt: tick(),
    }).record;
    observe?.({ kind: 'step', stepWork, recordBefore, record, at });
  };
  let submitted = null;
  actions.forEach((action) => {
    if (action === 'submit') {
      const response = buildToolResponse({ question, toolId: 'stepAlgebra', work: equationWorkspaceWork({ equation }) });
      const grading = gradeServerResponse({ question, response });
      if (!grading.graded) fail(`the server could not grade ${question.questionId} (${grading.reason})`);
      const inputs = attemptInputsFromGrading(grading);
      const recordBefore = record;
      record = recordQuestionAttempt({
        record, isCorrect: inputs.isCorrect, parts: inputs.parts, partialCreditPercent: inputs.partialCreditPercent,
        maximumAttempts: MAXIMUM_ATTEMPTS, responseKey: String(response.value || ''), occurredAt: tick(),
      }).record;
      submitted = { response, grading };
      observe?.({ kind: 'submit', response, recordBefore, record, at });
      return;
    }
    const move = makePendingMove({ equation, operation: action.move, operand: action.operand });
    if (!move.preservesSolution) fail(`${action.move} ${action.operand} does not keep ${question.questionId} balanced`);
    const crossed = move.requiredCancellationSides || [];
    const sideOf = (typed) => Object.fromEntries((move.simplificationTargets || []).map((target) => [target.side, latexToExpression(typed)]));
    // The board accepts a typed side only when it equals the side's
    // simplification (StepByStepAlgebraCore checkSimplifications), so a slip
    // must be wrong and the corrected side right, or the board would not have
    // done what the plan says.
    const typedMatches = (typed) => (move.simplificationTargets || []).every((target) => expressionsEquivalent(typed, target.simplifiedExpression, equation.variable));
    if (!(move.simplificationTargets || []).length) fail(`${action.move} ${action.operand} leaves nothing to simplify on ${question.questionId}`);
    if (!typedMatches(action.side)) fail(`${action.side} is not the simplified side after ${action.move} ${action.operand} on ${question.questionId}`);
    if (action.slip != null) {
      if (typedMatches(action.slip)) fail(`${action.slip} is not a slip after ${action.move} ${action.operand} on ${question.questionId}`);
      step(STEP_ACTIONS.REJECTED_MOVE, move);
    }
    const after = resolveEquationAfterStudentSimplification(move, sideOf(action.side), crossed);
    step(STEP_ACTIONS.BALANCED_MOVE, move, after);
    workSteps = appendCommittedWorkStep(workSteps, equation, balancedStep(move, after));
    equation = after;
  });
  return {
    record,
    submitted,
    // The board's draft as StepByStepAlgebraCore writes it, at rest.
    draft: {
      algebraDraftVersion: ALGEBRA_DRAFT_VERSION,
      equation,
      supportLevel,
      operand: '',
      distributionState: null,
      structureTool: null,
      workSteps,
      armedTile: null,
      pendingMove: null,
      crossedSides: [],
      cancelledPairIds: {},
      selectedCancellationIndices: {},
      simplificationAnswers: {},
      promptAnswers: {},
      simplifyTool: null,
    },
    endedAt: at,
  };
};

const flatQuestions = (sections) => sections.flatMap((section) => section.questions);

// Algebra I Period 1's students, in the fixture's order (the seed's places).
const algebra1Students = (fixture) => Object.entries(fixture)
  .filter(([path, data]) => /^grades\/[^/]+$/.test(path) && data?.classId === DEMO_ALGEBRA1_CLASS)
  .map(([path, data]) => ({ id: path.slice('grades/'.length), firstName: data.firstName, lastName: data.lastName }));

/**
 * The students the four shots open, from a demo fixture (with or without
 * this seed): their ids and their names as the roster lists them
 * ("Last, First"). `algebra2` is the Algebra II Period 3 student of shot 4,
 * the harness's usual student (910002).
 */
export const demoShotStudents = (fixture) => {
  const students = algebra1Students(fixture);
  const named = (student) => ({ ...student, roster: `${student.lastName}, ${student.firstName}`, name: `${student.firstName} ${student.lastName}` });
  const algebra2 = fixture['grades/910002'];
  return {
    featured: named(students[FEATURED_STUDENT_PLACE]),
    partial: named(students[PARTIAL_STUDENT_PLACE]),
    fresh: named(students[FRESH_STUDENT_PLACE]),
    algebra2: named({ id: '910002', firstName: algebra2?.firstName, lastName: algebra2?.lastName }),
  };
};

/**
 * Fill in a built demo fixture: each demo assignment's compiled sections
 * (`sections`, by DEMO_ASSIGNMENTS name), the Algebra I class's work on the
 * balance lesson and the Algebra II class's on theirs. `Timestamp`: the page's
 * stored timestamps; node's callers need none.
 */
export const addDemoSchoolScenario = ({ fixture, now, sections, Timestamp = { fromMillis: (ms) => ({ toMillis: () => ms }) } }) => {
  Object.entries(DEMO_ASSIGNMENTS).forEach(([name, id]) => {
    const path = `assignments/${id}`;
    if (!fixture[path]) fail(`${path} is not in the fixture (is this the demo school?)`);
    if (!Array.isArray(sections[name]) || !sections[name].length) fail(`no compiled sections for ${name}`);
    fixture[path] = { ...fixture[path], sections: sections[name] };
  });

  const questions = flatQuestions(sections.balance);
  const classmates = algebra1Students(fixture).map((student) => student.id);
  if (classmates.length < CLASS_WORK.length) fail(`Algebra I Period 1 has ${classmates.length} students, the class work ${CLASS_WORK.length}`);
  const assignmentId = DEMO_ASSIGNMENTS.balance;
  classmates.slice(0, CLASS_WORK.length).forEach((studentId, place) => {
    const gradePath = `grades/${studentId}`;
    const tracker = {};
    const entries = [];
    let startAt = now - 50 * 60_000 + place * 60_000;
    Object.entries(CLASS_WORK[place]).forEach(([index, actions]) => {
      const questionIndex = Number(index);
      const question = questions[questionIndex];
      if (question?.type !== 'stepAlgebra') fail(`question ${questionIndex} of the balance lesson is not on the board`);
      const played = playOnBoard({ question, actions, startAt });
      startAt = played.endedAt + 60_000;
      const submissionId = `demo-${studentId}-q${questionIndex}`;
      tracker[questionIndex] = { ...played.record, variantIndex: 0, lastSubmissionId: submissionId, submissionOrigin: 'server-ingestion', gradedBy: 'server' };
      // The submitted response, captured as ingestion captures it for the
      // Response Inspector (inspectorFixture.js does the same).
      if (played.submitted) {
        const { response, grading } = played.submitted;
        fixture[`${gradePath}/responseInspectionEvidence/${responseInspectionEvidenceDocumentId({ assignmentId, questionIndex })}`] = {
          assignmentId, questionIndex, submissionId, variantIndex: 0, totalAttempts: played.record.totalAttempts,
          evidence: captureAutomaticGradingEvidence({
            response,
            grading: { isCorrect: played.record.status === 'correct', parts: played.record.partGrades },
            question,
            submittedAt: new Date(played.endedAt).toISOString(),
            source: 'ordinarySubmission',
            graderVersion: grading.graderVersion || 'ordinary-response-v3',
          }),
        };
      }
      entries.push({
        key: `mathmaster:draft:v2::${studentId}:${assignmentId}:${questionIndex}:0:student:step-algebra`,
        valueJson: JSON.stringify(played.draft),
        savedAt: played.endedAt,
        questionIndex,
        variantIndex: 0,
      });
    });
    if (!entries.length) return;
    fixture[gradePath] = { ...fixture[gradePath], gradesByAssignment: { ...fixture[gradePath].gradesByAssignment, [assignmentId]: tracker } };
    fixture[`studentWorkspaceDrafts/${workspaceDraftDocumentId({ studentId, assignmentId })}`] = {
      schemaVersion: WORKSPACE_DRAFT_SCHEMA_VERSION,
      studentId,
      assignmentId,
      entries,
      updatedAt: new Date(Math.max(...entries.map((entry) => entry.savedAt))).toISOString(),
    };
  });
  return addAlgebraTwoWork({ fixture, now, Timestamp });
};
