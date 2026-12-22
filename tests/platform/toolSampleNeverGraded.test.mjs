/*
 * A TOOL'S OWN EXAMPLE IS NEVER A STUDENT'S QUESTION (TOOL-SAMPLE-NEVER-GRADED).
 *
 * `studentActions: ['factorPolynomial']` with `coeffs` for `coefficients` was
 * accepted without a word, opened on the workshop's own x² − 5x + 6, and
 * marked the student who factored the author's polynomial wrong.
 *
 * Held here, for all of the student actions (fixtures/toolActionData.mjs):
 * the author is refused or warned (always on); the student's screen and the
 * server refuse the question with settings/serverGrading.refuseToolSamples on;
 * with it off, both are exactly what they were. A new action without a row, or
 * a new tool mode that can mark an empty question, fails.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { AUTHORING_INTENT_V5_ACTIONS } from '../../src/platform/contract/authoringIntentV5.js';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { validateQuestionsSemantics } from '../../src/platform/contract/semanticValidation.js';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';
import { TOOL_CONTRACT_RULES, auditQuestionToolContract } from '../../src/platform/contract/questionToolContract.js';
import { sharedVerdictWithholdsAttempt } from '../../src/platform/grading/registryToolGrading.js';
import {
  TOOL_DATA_MISSING_REASON, TOOL_DATA_ROWS, refusesToolSamples, toolDataGaps,
} from '../../functions/shared/toolQuestionData.mjs';
import { toolDataGapMessage, unreadSpecFields } from '../../functions/shared/toolQuestionDataAuthoring.mjs';
import { TOOL_GRADING_DECLARATIONS } from '../../functions/shared/serverGrading/gradingManifest.mjs';
import { deliveredQuestionForGrading } from '../../functions/shared/serverGrading/deliveredQuestion.mjs';
import { gradeFamilyInstanceResponse, gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { buildToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { buildIngestedAttempt } from '../../functions/shared/submissionIngestion.mjs';
import { buildSubmissionEnvelope, normalizeSubmissionEnvelope } from '../../functions/shared/submissionEnvelope.mjs';
import { decideCheckpointFinalization } from '../../functions/shared/responseCheckpointFinalizer.mjs';
import { CHECKPOINT_STATUS } from '../../functions/shared/responseCheckpointSchema.mjs';
import { buildResponseCheckpointAction } from '../../src/platform/performance/responseCheckpoint.js';
import { PATH_CONTRACT_TOOL_IDS } from '../../functions/shared/pathToolIds.mjs';
import { isPathEligible } from '../../functions/shared/pathToolContracts.mjs';
import { countLines, gatherToolDataGaps } from '../../scripts/lib/toolDataGapsReport.mjs';
import { TOOL_ACTION_DATA } from './fixtures/toolActionData.mjs';
import { readOnlyStore } from './helpers/readOnlyFirestore.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { openToolUndoRenderer } from './helpers/toolUndoRender.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const copy = (value) => JSON.parse(JSON.stringify(value));

/* ------------------------------------------------- the author's own path */

/** One question, by the import every lesson takes: { refused, warnings, question }. */
const author = (action, fields, before_ = []) => {
  const lesson = {
    schemaVersion: 5,
    assignment: { title: 'Probe', courseId: 'algebra2', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
    sections: [{ role: 'classwork', title: 'Classwork', questions: [{ prompt: 'Work this problem.', primaryStandard: 'A2.7E', dok: 2, difficultyBand: 2, studentActions: [...before_, action], ...copy(fields) }] }],
  };
  let parsed;
  try { parsed = parseAssignmentBlueprintText(JSON.stringify(lesson)); } catch (error) { return { refused: error.message, warnings: [], question: null }; }
  const semantics = validateQuestionsSemantics(parsed.questions);
  const preflight = buildAssignmentV5PreflightModel(parsed.assignmentV5, { isNewAssignment: true });
  const words = (list) => (list || []).map((entry) => entry?.message || String(entry));
  return {
    refused: [...words(semantics.errors), ...words(preflight.errors)].join(' | '),
    preflightErrors: words(preflight.errors),
    warnings: [...words(parsed.warnings), ...words(preflight.warnings)],
    question: parsed.questions[0],
  };
};

/** The question with the field at `path` gone, or under a name nothing reads. */
const without = (question, path, misspelt = false) => {
  const changed = copy(question);
  const names = path.split('.');
  const last = names.at(-1);
  const holder = names.slice(0, -1).reduce((value, name) => value?.[name], changed);
  if (!holder || !(last in holder)) return changed;
  if (misspelt) holder[`my${last[0].toUpperCase()}${last.slice(1)}`] = holder[last];
  delete holder[last];
  return changed;
};
const withoutAll = ({ question, needs }, misspelt) => needs.reduce((left, path) => without(left, path, misspelt), question);
const NOT_READ = /is not read|are not read|has no effect|have no effect/;

/*
 * With none of its data these are still accepted, and none of them has a
 * sample: what the student and the server get instead.
 */
const NO_SAMPLE_WITHOUT_DATA = Object.freeze({
  solveEquation: 'the server says no-readable-equation',
  solveStepByStep: 'the server says no-readable-equation',
  fractionAnswer: 'a practice drill by design, drawn at random and graded on the device',
  stateOrderedPair: 'the server says no-answer-key',
  writeEquation: 'the equation part is not asked; the model\'s other parts are the author\'s',
  classifyContinuity: 'the continuity part is not asked; the model\'s other parts are the author\'s',
  interpretPointInContext: 'the point is read from the author\'s own graph and wording',
});

test('every student action has its data row, and no row is left over', () => {
  assert.deepEqual(Object.keys(TOOL_ACTION_DATA).sort(), [...AUTHORING_INTENT_V5_ACTIONS].sort());
  for (const [action, { question, needs }] of Object.entries(TOOL_ACTION_DATA)) {
    assert.ok(needs.length, `${action} names the data it cannot do without`);
    for (const path of needs) assert.notDeepEqual(without(question, path), copy(question), `${action}: ${path} is in its question`);
  }
});

for (const action of AUTHORING_INTENT_V5_ACTIONS) {
  test(`${action}: complete is accepted; missing or misspelt data is refused, or named`, () => {
    const data = TOOL_ACTION_DATA[action];
    const complete = author(action, data.question, data.with);
    assert.equal(complete.refused, '', 'the complete question is accepted');
    assert.deepEqual(complete.warnings.filter((warning) => NOT_READ.test(warning)), [], 'and nothing in it goes unread');
    assert.deepEqual(toolDataGaps(deliveredQuestionForGrading(complete.question)), []);

    const none = author(action, withoutAll(data, false), data.with);
    const misspelt = author(action, withoutAll(data, true), data.with);
    if (action in NO_SAMPLE_WITHOUT_DATA) {
      assert.equal(none.refused, '', 'listed as accepted without its data');
      assert.deepEqual(toolDataGaps(deliveredQuestionForGrading(none.question)), []);
    } else {
      assert.notEqual(none.refused, '', 'refused with none of its data');
      assert.notEqual(misspelt.refused, '', 'refused with its data under names nothing reads');
    }

    for (const path of data.needs) {
      const slip = author(action, without(data.question, path, true), data.with);
      assert.ok(slip.refused || slip.warnings.some((warning) => NOT_READ.test(warning)), `a misspelt ${path} is refused or named`);
      const gone = author(action, without(data.question, path), data.with);
      // Nothing accepted leaves the tool to its own number.
      if (!gone.refused) assert.deepEqual(toolDataGaps(deliveredQuestionForGrading(gone.question)), [], `without ${path}`);
    }
  });
}

test('the finding itself: coeffs for coefficients is refused in plain words, on import and in Pre-Flight', () => {
  const { refused, preflightErrors, warnings } = author('factorPolynomial', { coeffs: [1, -3, -4] });
  const sentence = 'This question has no numbers for the tool to use: `coefficients` is missing. The tool would show its own example instead of this question.';
  assert.ok(refused.includes(sentence), refused);
  assert.ok(preflightErrors.some((error) => error.includes(sentence)), 'Pre-Flight blocks it');
  assert.ok(warnings.some((warning) => warning.includes(`${sentence} The field \`coeffs\` is not read.`)), 'and the field that holds the numbers is named beside it');
});

test('a misspelt number inside the data is named where the tool has an agreed value for it', () => {
  const { refused, warnings } = author('findVertex', { function: { family: 'quadratic', a: 2, vertexX: 3, k: -8 } });
  assert.equal(refused, '');
  assert.ok(warnings.some((warning) => /vertexX/.test(warning) && NOT_READ.test(warning)), warnings.join(' | '));
  // A question already stored in the tool's own names: Pre-Flight's contract names it.
  const [found] = auditQuestionToolContract({ type: 'transformationsLab', mode: 'describe', prompt: 'Describe it.', function: { type: 'quadratic', a: 2, hh: 3, k: -1 } })
    .filter((finding) => finding.rule === TOOL_CONTRACT_RULES.DATA_FIELD_NOT_READ);
  assert.equal(found?.severity, 'warning');
  assert.match(JSON.stringify(found), /`function\.hh` is not read\. Check the spelling/);
  assert.deepEqual(unreadSpecFields({ type: 'functionInvestigation2', function: { type: 'quadratic', a: 1, hh: 3 } }), ['function.hh']);
  const interval = (closed) => ({ type: 'intervalNumberLine', intervals: [{ min: 1, max: 5, minInclusive: closed }] });
  assert.deepEqual(unreadSpecFields(interval(true)), ['intervals[0].minInclusive'], 'the closed end the author asked for would be open');
  assert.deepEqual(unreadSpecFields(interval(false)), [], 'an open end is what the tool draws without it');
  assert.deepEqual(unreadSpecFields({ type: 'multiAnswer', function: { anything: 3 } }), [], 'a tool not on the list is not judged');
});

test('an extra field alone is a warning, never a refusal', () => {
  const { refused, warnings } = author('factorPolynomial', { coefficients: [1, 7, 12], teacherMemo: 'from the old packet' });
  assert.equal(refused, '');
  assert.deepEqual(warnings.filter((warning) => NOT_READ.test(warning)), ['Question 1: The field `teacherMemo` has no effect on this question. Check the spelling, or leave it out.']);
});

test('the sentence names what is missing, what cannot be read, and nothing when nothing is wrong', () => {
  assert.equal(toolDataGapMessage([], ['x']), '');
  assert.match(toolDataGapMessage([{ field: 'a', problem: 'missing' }, { field: 'b', problem: 'unreadable' }]), /`a` is missing; `b` cannot be read\./);
});

/* -------------------------------------------- every tool, every mode */

const NOTHING_TO_ANSWER = 'its key is the author\'s own data: with none, no answer can be marked right against numbers of the tool\'s';
/** Modes whose grader marks a question with nothing in it, and that still have no example of their own. */
const MARKS_NOTHING_OF_ITS_OWN = Object.freeze({
  regressionCalculator: ['data', 'scatterplot'],
  representationMatch: ['linearConnections'],
  graphing2: ['factoredLinear', 'throughPoints', 'standardForm', 'verticalHorizontal'],
  openSortBoard: ['open', 'controlled'],
  constraintFunctionBuilder: ['default'],
  linearTableWorkbench: ['constantRate', 'deriveEquation', 'repairValue'],
  expressionMeaning: ['default'],
  representationBridge: ['linear'],
  matrixLab: ['locate', 'operate', 'equation', 'solve', 'completeSystem'],
});

const emptyQuestion = (toolId, mode) => ({
  type: toolId, mode, prompt: 'Work this problem.', questionId: 'q1',
  ...(toolId === 'systemsWorkspace' && mode === 'algebraic' ? { studentActions: ['solveSystem'], method: 'elimination' } : {}),
});
const workOn = (question, work = { answer: '1' }) => ({ question, response: buildToolResponse({ question, toolId: question.type, contractVersion: 1, work }) });
const everyMode = Object.entries(TOOL_GRADING_DECLARATIONS)
  .flatMap(([toolId, declaration]) => Object.keys(declaration.modes).map((mode) => [toolId, mode]))
  // Refused as an unknown tool while its own switch is off; its items are checked against the catalog.
  .filter(([toolId]) => toolId !== 'calculatorTechnique');

test('every mode of every registry tool has a row, and every row a mode', () => {
  const rows = Object.entries(TOOL_DATA_ROWS).flatMap(([toolId, modes]) => Object.keys(modes).map((mode) => `${toolId}:${mode}`));
  // The sorting tool's rows cover its open form, which its declaration may name otherwise.
  assert.deepEqual(rows.sort(), everyMode.map((entry) => entry.join(':')).sort());
});

test('a mode that can mark an empty question has a row that refuses it, or is listed as having no example', () => {
  let refusedModes = 0;
  for (const [toolId, mode] of everyMode) {
    const question = emptyQuestion(toolId, mode);
    const marked = gradeServerResponse(workOn(question));
    const listed = MARKS_NOTHING_OF_ITS_OWN[toolId]?.includes(mode) === true;
    const row = TOOL_DATA_ROWS[toolId][mode];
    if (row) {
      assert.equal(listed, false, `${toolId}:${mode} has a row, so it is not listed`);
      assert.ok(toolDataGaps(question).length, `${toolId}:${mode} has a gap with nothing in it`);
      const refused = gradeServerResponse({ ...workOn(question), refuseToolSamples: true });
      assert.equal(refused.graded, false, `${toolId}:${mode}`);
      assert.equal(refused.reason, TOOL_DATA_MISSING_REASON, `${toolId}:${mode}`);
      refusedModes += 1;
    } else {
      assert.equal(marked.graded === true, listed, `${toolId}:${mode} marks a question with nothing in it: give it a row in TOOL_DATA_ROWS, or list it here because ${NOTHING_TO_ANSWER}`);
    }
  }
  assert.ok(refusedModes >= 60, `${refusedModes} modes had an example`);
});

/* ------------------------------------------------------------ the server */

const SAMPLE = Object.freeze({ type: 'polynomialWorkshop', mode: 'factorQuadratic', prompt: 'Factor x^2 - 3x - 4.', questionId: 'q1', coeffs: [1, -3, -4] });
const SOUND = Object.freeze({ type: 'polynomialWorkshop', mode: 'factorQuadratic', prompt: 'Factor x^2 - 3x - 4.', questionId: 'q1', coefficients: [1, -3, -4] });
// Right for x² − 3x − 4, and for the workshop's own x² − 5x + 6.
const AUTHORS_ANSWER = Object.freeze({ p: '1', q: '-4' });
const EXAMPLES_ANSWER = Object.freeze({ p: '-2', q: '-3' });

test('off, a tool without its numbers is marked against its example as it always was; on, nobody is', () => {
  assert.equal(gradeServerResponse(workOn(SAMPLE, AUTHORS_ANSWER)).isCorrect, false, 'the fault: the right answer is marked wrong');
  assert.equal(gradeServerResponse(workOn(SAMPLE, EXAMPLES_ANSWER)).isCorrect, true, 'the fault: the example\'s answer is marked right');
  for (const work of [AUTHORS_ANSWER, EXAMPLES_ANSWER]) {
    for (const grade of [gradeServerResponse, gradeFamilyInstanceResponse]) {
      const refused = grade({ ...workOn(SAMPLE, work), refuseToolSamples: true });
      assert.equal(refused.graded, false);
      assert.equal(refused.reason, TOOL_DATA_MISSING_REASON);
      assert.notEqual(refused.isCorrect, true);
      assert.equal(sharedVerdictWithholdsAttempt(refused), true, 'the device records no attempt on it either');
    }
  }
  assert.equal(gradeServerResponse({ ...workOn(SOUND, AUTHORS_ANSWER), refuseToolSamples: true }).isCorrect, true);
});

test('the switch changes no verdict on any action\'s complete question', () => {
  for (const action of AUTHORING_INTENT_V5_ACTIONS) {
    const data = TOOL_ACTION_DATA[action];
    const question = deliveredQuestionForGrading(author(action, data.question, data.with).question);
    const work = workOn({ ...question, questionId: 'q1' });
    assert.deepEqual(gradeServerResponse({ ...work, refuseToolSamples: true }), gradeServerResponse(work), action);
  }
});

test('only an exact true turns it on', () => {
  for (const settings of [undefined, null, {}, { refuseToolSamples: 'true' }, { refuseToolSamples: 1 }]) assert.equal(refusesToolSamples(settings), false);
  assert.equal(refusesToolSamples({ refuseToolSamples: true }), true);
  const off = gradeServerResponse(workOn(SAMPLE, AUTHORS_ANSWER));
  assert.deepEqual(gradeServerResponse({ ...workOn(SAMPLE, AUTHORS_ANSWER), refuseToolSamples: 'true' }), off);
});

const CAPTURED_AT = Date.parse('2026-09-14T15:00:00Z');
const ingest = (question, refuseToolSamples) => {
  const stored = { ...question, activityRole: 'classwork' };
  return buildIngestedAttempt({
    envelope: normalizeSubmissionEnvelope(buildSubmissionEnvelope({
      actionId: 'act-1', kind: 'ordinarySubmission', studentId: 'S1', assignmentId: 'A1', questionIndex: 0, questionId: 'q1', variantIndex: 0,
      activityRole: 'classwork', capturedAt: CAPTURED_AT, previousTotalAttempts: 0,
      record: { status: 'attempted', attemptCount: 1, totalAttempts: 1, partialCredit: 0, variantIndex: 0 },
      response: workOn(stored, AUTHORS_ANSWER).response,
    })),
    assignment: { id: 'A1', schemaVersion: 5, releaseAt: '2026-09-01T00:00:00Z' },
    question: stored, canonicalRecord: null, gradeDocument: { classId: null }, ingestedAt: CAPTURED_AT + 1000,
    ...(refuseToolSamples === undefined ? {} : { refuseToolSamples }),
  });
};

test('a submission on it is held for review with its reason, and no score is built', () => {
  const held = ingest(SAMPLE, true);
  assert.equal(held.blocked, true);
  assert.match(JSON.stringify(held.reason), new RegExp(TOOL_DATA_MISSING_REASON));
  assert.equal(held.record, undefined, 'no record to write');
  assert.equal(held.gradingEvidence, undefined);

  const off = ingest(SAMPLE, false);
  assert.equal(off.blocked, false);
  assert.equal(off.record.status, 'attempted', 'off, it is marked wrong as before');
  assert.deepEqual(off, ingest(SAMPLE), 'and off is what a caller that passes nothing gets');
  assert.equal(ingest(SOUND, true).record.status, 'correct', 'a question with its numbers is marked as ever');
});

const SCHEDULE = Object.freeze({
  version: 2, daySchedules: { A: { periods: { 'Period 1': { enabled: true, start: '08:00', end: '08:50' } } } },
  weeklyDayTypes: { 1: 'A' }, dayTypeOverrides: { '2026-09-14': 'A' }, modifiedSchedules: {},
});
const finalize = (question, refuseToolSamples) => {
  const stored = { ...question, activityRole: 'warmup' };
  const at = (time) => Date.parse(`2026-09-14T${time}-05:00`);
  const assignment = { id: 'A1', schemaVersion: 5, assignedClassIds: ['class-1'], releaseAt: '2026-09-01T00:00:00-05:00', dueAt: '2026-09-20', lateDueAt: '2026-09-21', warmup: { enabled: true, instructionDate: '2026-09-14' }, sections: [{ id: 's', role: 'warmup', questions: [stored] }] };
  const checkpoint = buildResponseCheckpointAction({
    identity: { studentId: 'S1', assignmentId: 'A1', questionIndex: 0, questionId: 'q1', variantIndex: 0, generationKey: 'A1|S1|0|variant:0' },
    question: stored, activityRole: 'warmup',
    answerState: { isComplete: true, toolResponse: workOn(stored, AUTHORS_ANSWER).response, parts: [] },
    revision: 1, finalizeAt: new Date(at('08:10:00')).toISOString(), finalizationReason: 'warmup-close',
    finalizationContext: { classId: 'class-1', classPeriod: 'Period 1' }, previousTotalAttempts: 0, capturedAt: at('08:05:00'),
  });
  assert.ok(checkpoint, 'the browser builds a checkpoint for it');
  return decideCheckpointFinalization({
    checkpoint: { ...checkpoint.payload, classId: 'class-1', serverAcknowledgedAt: new Date(at('08:05:00')), status: CHECKPOINT_STATUS.ACTIVE },
    assignment, gradeDocument: { studentId: 'S1', classId: 'class-1', classPeriod: 'Period 1', gradesByAssignment: {} }, gradeDocumentId: 'S1',
    question: stored, schedule: SCHEDULE, classPeriod: 'Period 1', now: at('12:00:00'),
    ...(refuseToolSamples === undefined ? {} : { refuseToolSamples }),
  });
};

test('at a deadline it closes unmarked with its reason; a question with its numbers is still marked', () => {
  const refused = finalize(SAMPLE, true);
  assert.equal(refused.action, 'close');
  assert.equal(refused.status, CHECKPOINT_STATUS.UNSUPPORTED_QUESTION);
  assert.equal(refused.reason, TOOL_DATA_MISSING_REASON);
  assert.equal(finalize(SAMPLE, false).action, 'finalize', 'off, it is marked against the example as before');
  assert.deepEqual(finalize(SAMPLE, false), finalize(SAMPLE));
  assert.equal(finalize(SOUND, true).action, 'finalize');
});

test('the finalizer, the ingestion and section Recovery each pass the setting, read as exactly true', () => {
  const source = executableSource(read('functions/gradingFunctions.js'));
  assert.equal(source.match(/refuseToolSamples: serverGradingSettings\??\.refuseToolSamples === true/g)?.length, 2);
  assert.match(source, /const refuseToolSamples = \(await getSharedSetting\(db, "serverGrading"\)\)\.data\(\)\?\.refuseToolSamples === true;/);
  assert.match(source, /context: \{ \.\.\.context, refuseToolSamples \}/);
  const recovery = executableSource(read('functions/shared/sectionRecoveryActions.mjs'));
  assert.equal(recovery.match(/gradeFamilyInstanceResponse\(\{/g).length, recovery.match(/refuseToolSamples: context\.refuseToolSamples === true/g).length, 'every grading call in Recovery');
});

test('My Math Path never issues a tool question without its numbers', () => {
  let judged = 0;
  for (const [toolId, mode] of everyMode.filter(([id]) => PATH_CONTRACT_TOOL_IDS.includes(id))) {
    assert.equal(isPathEligible(emptyQuestion(toolId, mode)), false, `${toolId}:${mode}`);
    judged += 1;
  }
  assert.ok(judged > 20);
});

/* ------------------------------------------------------------ the screen */

// The one read of settings/serverGrading the screen makes, answered here.
const settingsRead = {
  name: 'tool-sample-setting',
  enforce: 'pre',
  transform(code, id) {
    if (!id.includes('/src/platform/district/districtSettings.js')) return null;
    const at = 'export const readSharedSetting = ';
    if (!code.includes(at)) throw new Error('districtSettings.js no longer exports readSharedSetting this way: point this test at the new read.');
    return code.replace(at, 'export const readSharedSetting = (db, name) => globalThis.__READ_SETTING__(name);\nexport const realReadSharedSetting = ');
  },
};
let screen = null;
before(async () => {
  screen = await openToolUndoRenderer({ cacheName: 'tool-sample-never-graded', plugins: [settingsRead] });
});
after(async () => { delete globalThis.__READ_SETTING__; await screen?.close(); });

/** The real QuestionEngine, mounted for one question, with settings/serverGrading as given. */
const mountEngine = async (question, { serverGrading = {}, props = {} } = {}) => {
  const asked = [];
  globalThis.__READ_SETTING__ = async (name) => {
    asked.push(name);
    if (serverGrading === 'offline') throw new Error('offline');
    return { data: () => serverGrading };
  };
  const failures = [];
  const grades = [];
  const mounted = await screen.openModule('/src/QuestionEngine.jsx', {
    question,
    render: ({ Module, h, draftKey }) => h(Module, {
      question, draftKey, generationKey: 'g|0', activityRole: 'classwork', maximumAttempts: 3, executionScope: 'student', assignmentId: 'A1',
      questionRecord: { status: 'unattempted', attemptCount: 0, totalAttempts: 0, variantIndex: 0 },
      onGrade: async (grade) => { grades.push(grade); return null; },
      onResolutionFailure: (failure) => failures.push(failure),
      ...props,
    }),
  });
  await new Promise((resolve) => { setTimeout(resolve, 300); });
  await mounted.interact.undo();
  const text = mounted.text();
  await mounted.close();
  return { text, asked, failures, grades, errors: mounted.errors };
};
const NOT_READY = 'This question is not ready';
const TOOL_ON_SCREEN = /factor pair|Factor pair|Binomial|p\s*[·×]\s*q|Find two numbers/;

test('on, the student reads that the question is not ready, and no tool is there to answer', async () => {
  const { text, failures, grades, asked, errors } = await mountEngine(SAMPLE, { serverGrading: { refuseToolSamples: true } });
  assert.deepEqual(errors, []);
  assert.match(text, new RegExp(NOT_READY));
  assert.match(text, /Tell your teacher\. Nothing you did caused this, and MathMaster is not recording an answer for it\./);
  assert.doesNotMatch(text, TOOL_ON_SCREEN);
  assert.deepEqual(asked, ['serverGrading']);
  assert.deepEqual(failures, [{ classification: TOOL_DATA_MISSING_REASON, recovery: 'needs-repair' }]);
  assert.deepEqual(grades, []);
});

test('off, or when the setting cannot be read, the student\'s screen is as it was', async () => {
  const sound = await mountEngine(SOUND, { serverGrading: { refuseToolSamples: true } });
  assert.match(sound.text, TOOL_ON_SCREEN, 'the tool, for a question with its numbers');
  assert.deepEqual(sound.asked, [], 'which reads no setting at all');
  for (const serverGrading of [{}, 'offline']) {
    const { text, failures } = await mountEngine(SAMPLE, { serverGrading });
    assert.doesNotMatch(text, new RegExp(NOT_READY));
    assert.match(text, TOOL_ON_SCREEN);
    assert.doesNotMatch(text, /Example only/, 'no teacher\'s note on a student\'s screen');
    assert.deepEqual(failures, []);
  }
});

test('a teacher\'s preview keeps the example, labelled; seen as a student it is the student\'s screen', async () => {
  const preview = await mountEngine(SAMPLE, { serverGrading: { refuseToolSamples: true }, props: { executionScope: 'teacherPreview' } });
  assert.match(preview.text, /Example only\. This question has no numbers for the tool to use/);
  assert.match(preview.text, /Missing: coefficients\. Fix the question before students open it\./);
  assert.match(preview.text, TOOL_ON_SCREEN);
  const asStudent = await mountEngine(SAMPLE, { serverGrading: { refuseToolSamples: true }, props: { executionScope: 'teacherPreview', viewAsStudent: true } });
  assert.match(asStudent.text, new RegExp(NOT_READY));
  assert.doesNotMatch(asStudent.text, /Example only/);
});

/* --------------------------------------------- the count an operator runs */

test('the count reads two collections by mask, writes nothing, and prints only numbers', async () => {
  const lesson = (...questions) => ({ sections: [{ questions }] });
  const { db, attempts, masks } = readOnlyStore(new Map([
    ['assignments/one', { ...lesson(SAMPLE, SOUND), title: 'SECRET', district: 'north', assignedClassIds: ['SECRET'] }],
    ['assignments/two', { ...lesson(SAMPLE), questions: [SAMPLE], district: 'north', assignedClassIds: ['SECRET'], archived: true }],
    ['assignments/three', { questions: [{ ...SOUND, variants: [{ coefficients: null }] }] }],
    ['assignmentAuthoringDrafts/four', { district: 'south', authoringDraft: { canonicalJson: JSON.stringify(lesson(SAMPLE)) } }],
    ['assignmentAuthoringDrafts/five', { district: 'south' }],
  ]));
  const counted = await gatherToolDataGaps({ db, documentIdField: '__name__', pageSize: 2 });
  assert.deepEqual(attempts, []);
  assert.deepEqual([...new Set(masks.map(([collection]) => collection))].sort(), ['assignmentAuthoringDrafts', 'assignments']);
  assert.ok(masks.every(([, fields]) => !fields.some((field) => /title|student|owner|email/i.test(field))));
  const { north, south } = counted.districts;
  assert.equal(north.assignments.questionsWithGaps, 2, 'a flat copy of the sections is not counted twice');
  assert.equal(north.assignments.assignedQuestionsWithGaps, 1, 'an archived lesson is not assigned');
  assert.equal(south.drafts.questionsWithGaps, 1);
  assert.equal(south.drafts.unreadable, 1);
  const printed = countLines(counted).join('\n');
  assert.doesNotMatch(printed, /SECRET|x\^2|\bone\b/);
  const source = executableSource(read('scripts/report-tool-data-gaps.mjs')) + executableSource(read('scripts/lib/toolDataGapsReport.mjs'));
  assert.doesNotMatch(source, /\.(set|update|delete|create|add|batch|runTransaction|bulkWriter)\(\s*(?:db|\{|ref)/);
});
