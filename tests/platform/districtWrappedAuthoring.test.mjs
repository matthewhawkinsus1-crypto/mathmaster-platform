// functions/authoringFunctions.js UNDER THE REQUEST WRAPPER behaves exactly as
// before (functions/lib/districtRequest.js; the lead's standard: the module
// run wrapped and as it was, on the same inputs, for nine callers,
// tests/platform/helpers/wrappedFunctionsProof.mjs). Thirteen callables; the
// AI provider is stood in for, so nothing leaves the test, and what reached it
// is compared side by side.

import test from 'node:test';
import assert from 'node:assert/strict';

import { documentDb } from './helpers/wrappedFunctionsHarness.mjs';
import { TEACHER, proveIdentical, tableOf } from './helpers/wrappedFunctionsProof.mjs';

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const providerCalls = [];
const AUTHORING = {
  file: 'authoringFunctions.js',
  nowMs: NOW,
  load: {
    standIns: {
      './lib/config': (real) => ({ ...real, readOpenAiApiKey: () => 'test-key' }),
      './lib/assignmentAi': (real) => ({
        ...real,
        callOpenAiAssignmentAuthor: async ({ prompt, model, mode }) => {
          providerCalls.push({ call: 'author', model, mode, promptCharacters: prompt.length });
          if (prompt.includes('FAIL')) throw new real.AssignmentAiError('unavailable', 'The provider is down.');
          return { model, responseId: 'response-1', text: '{"title":"Lines"}', usage: { totalTokens: 10 }, diagnostics: null };
        },
        probeAssignmentAiProvider: async ({ model }) => {
          providerCalls.push({ call: 'probe', model });
          return { ok: true, model, latencyMs: 5 };
        },
      }),
    },
  },
};

const question = (id, answer) => ({ id, type: 'numeric', prompt: `What is ${answer} - 1 + 1?`, answer: String(answer), acceptedAnswers: [String(answer)], solution: 'Subtract, then add.' });
const assignment = (extra = {}) => ({
  schemaVersion: 5,
  title: 'Lines',
  revision: 1,
  createdBy: TEACHER,
  sections: [{ id: 'classwork', role: 'classwork', title: 'Classwork', questions: [question('q1', 4), question('q2', 6)] }],
  ...extra,
});
/** A Library item (no class), an assignment of the teacher's class, and a newer release of it. */
const authoringDb = () => documentDb({
  'assignments/lib1': assignment(),
  'assignments/a1': assignment({ assignedClassIds: ['c1'], contentLineageId: 'lines', contentVersion: 1 }),
  'assignments/a1-v2': assignment({ contentLineageId: 'lines', contentVersion: 2, revision: 1, title: 'Lines (corrected)' }),
  'classes/c1': { name: 'Period 1', teacherOfRecord: TEACHER, period: '1' },
  'grades/u-ada': { classId: 'c1', firstName: 'Ada', lastName: 'Lovelace', gradesByAssignment: {} },
});
const PROMPT = 'Build a ten-question assignment on slope.';

test('authoringFunctions: the thirteen callables, wrapped, behave exactly as before', async () => {
  const cases = [
    ['authorAssignmentWithAI', { 'a build': { prompt: PROMPT }, 'the provider down': { prompt: `${PROMPT} FAIL` }, 'no prompt': {} }],
    ['repairAssignmentQuestionWithAI', { 'a repair': { prompt: PROMPT }, 'no prompt': {} }],
    ['assignmentAiSelfTest', { 'a probe': {} }],
    ['commitFullAssignmentRepair', { 'the Library item': { assignmentId: 'lib1', expectedRevision: 1, assignment: assignment({ title: 'Lines!' }) }, 'no assignment': {} }],
    ['createAssignmentContentVersion', { 'the class copy': { assignmentId: 'a1' }, 'no assignment': {} }],
    ['previewAssignmentContentUpgrade', { 'to the newer release': { assignmentId: 'a1', targetAssignmentId: 'a1-v2' }, 'no target': { assignmentId: 'a1' } }],
    ['commitAssignmentContentUpgrade', { 'a stale plan': { assignmentId: 'a1', targetAssignmentId: 'a1-v2', expectedPlanHash: 'stale', expectedAssignmentRevision: 1, expectedTargetRevision: 1 }, 'no plan': { assignmentId: 'a1' } }],
    ['previewRecoveryContentUpgrade', { 'the class copy': { assignmentId: 'a1' }, 'no assignment': {} }],
    ['commitRecoveryContentUpgrade', { 'a stale plan': { assignmentId: 'a1', expectedPlanHash: 'stale' }, 'no plan': { assignmentId: 'a1' } }],
    ['previewTeacherQuestionRepair', { 'a replacement the plan refuses': { assignmentId: 'a1', baseRevision: 1, replacements: [{ questionId: 'q1', question: question('q1', 5) }] }, 'no revision': { assignmentId: 'a1' } }],
    ['commitTeacherQuestionRepair', { 'a stale plan': { assignmentId: 'a1', baseRevision: 1, expectedPlanHash: 'stale', replacements: [{ questionId: 'q1', question: question('q1', 5) }] }, 'no plan': { assignmentId: 'a1', baseRevision: 1 } }],
    ['getAssignmentEvidenceSummary', { 'the class copy': { assignmentId: 'a1' }, 'a missing one': { assignmentId: 'nope' } }],
    ['manageAssignmentLifecycle', { archive: { assignmentId: 'a1', action: 'archive' }, 'an unknown action': { assignmentId: 'a1', action: 'explode' } }],
  ];
  // Per input, one letter per caller in the order of CALLERS: no sign-in,
  // student, student unknown district, teacher, teacher unknown district,
  // teacher this district, another teacher, root administrator, root unknown
  // district. A answered; U unauthenticated; P permission-denied; I
  // invalid-argument; N not-found; F failed-precondition; V unavailable.
  // Where a function stamps or gates by district, an unknown district is
  // refused by the function's own check, after its role check, as before;
  // where it does not, it is answered, as before.
  const expected = {
    authorAssignmentWithAI: { 'a build': 'U P P A P A A A P', 'the provider down': 'U P P V P V V V P', 'no prompt': 'U P P A P A A A P' },
    repairAssignmentQuestionWithAI: { 'a repair': 'U P P A P A A A P', 'no prompt': 'U P P A P A A A P' },
    assignmentAiSelfTest: { 'a probe': 'U P P P P P P A A' },
    commitFullAssignmentRepair: { 'the Library item': 'U P P P P P P F P', 'no assignment': 'U P P P P P P I I' },
    createAssignmentContentVersion: { 'the class copy': 'U P P P P P P F P', 'no assignment': 'U P P P P P P I I' },
    previewAssignmentContentUpgrade: { 'to the newer release': 'U P P F F F P F F', 'no target': 'I I I I I I I I I' },
    commitAssignmentContentUpgrade: { 'a stale plan': 'U P P F P F P F P', 'no plan': 'I I I I I I I I I' },
    previewRecoveryContentUpgrade: { 'the class copy': 'U P P A A A P A A', 'no assignment': 'I I I I I I I I I' },
    commitRecoveryContentUpgrade: { 'a stale plan': 'U P P A P A P A P', 'no plan': 'I I I I I I I I I' },
    previewTeacherQuestionRepair: { 'a replacement the plan refuses': 'U P P V V V P V V', 'no revision': 'I I I I I I I I I' },
    commitTeacherQuestionRepair: { 'a stale plan': 'U P P F P F P F P', 'no plan': 'I I I I I I I I I' },
    getAssignmentEvidenceSummary: { 'the class copy': 'U P P A A A P A A', 'a missing one': 'U P P N N N N N N' },
    manageAssignmentLifecycle: { archive: 'U P P A A A P A A', 'an unknown action': 'U P P I I I P I I' },
  };
  for (const [name, inputs] of cases) {
    providerCalls.length = 0;
    // What reached the AI provider is compared too, side by side.
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(tableOf(inputs, await proveIdentical(AUTHORING, name, inputs, authoringDb, { extra: () => providerCalls.splice(0) })), expected[name], name);
  }
});
