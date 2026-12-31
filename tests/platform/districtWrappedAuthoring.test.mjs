// functions/authoringFunctions.js UNDER THE REQUEST WRAPPER behaves exactly as
// before (functions/lib/districtRequest.js; the lead's standard: the module
// run wrapped and as it was, on the same inputs, for nine callers,
// tests/platform/helpers/wrappedFunctionsProof.mjs). Thirteen callables; the
// AI provider is stood in for, so nothing leaves the test, and what reached it
// is compared side by side.

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

import { documentDb } from './helpers/wrappedFunctionsHarness.mjs';
import { readFileSync } from 'node:fs';

import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { ALGEBRA1_TRANSFORMATIONS_RECOVERY_V2 as RECOVERY_MIGRATION } from '../../functions/shared/recoveryMigrations.mjs';
import { OWN_SETTINGS_RUNS, AS_SHIPPED_DIFFERENCES, AS_SHIPPED_RUNS, CALLERS, NOT_IN_A_DISTRICT, RAN, TEACHER, WROTE, callerRequest, compareCase, proveIdentical, standInR2SwitchesOff, stateAfter, tableOf, unknownDistrictCasesAsShipped, unknownDistrictCasesNotRefused } from './helpers/wrappedFunctionsProof.mjs';

// "Exactly as before" is the module before R2: R2's two switches (issueDistrictClaim, requestDistrictFromAccount)
// stood in as off for every test here, whatever ships. Each case is also run once more, wrapped, with them as
// shipped; the last test pins what that changes (wrappedFunctionsProof.mjs AS_SHIPPED_DIFFERENCES).
let restoreR2Switches = () => {};
before(() => { restoreR2Switches = standInR2SwitchesOff(); });
after(() => { restoreR2Switches(); });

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
    // The role check runs before anything is read (the lead, 2026-12-11): a request missing its ids is refused to
    // the signed-out caller (U) and the students (P) before it is found incomplete; a teacher still gets I.
    previewAssignmentContentUpgrade: { 'to the newer release': 'U P P F F F P F F', 'no target': 'U P P I I I I I I' },
    // As above: no plan was I to everyone; now U signed out and P to the students.
    commitAssignmentContentUpgrade: { 'a stale plan': 'U P P F P F P F P', 'no plan': 'U P P I I I I I I' },
    // As above: no assignment was I to everyone; now U signed out and P to the students.
    previewRecoveryContentUpgrade: { 'the class copy': 'U P P A A A P A A', 'no assignment': 'U P P I I I I I I' },
    // As above: no plan was I to everyone; now U signed out and P to the students.
    commitRecoveryContentUpgrade: { 'a stale plan': 'U P P A P A P A P', 'no plan': 'U P P I I I I I I' },
    // As above: no revision was I to everyone; now U signed out and P to the students.
    previewTeacherQuestionRepair: { 'a replacement the plan refuses': 'U P P V V V P V V', 'no revision': 'U P P I I I I I I' },
    // As above: no plan was I to everyone; now U signed out and P to the students.
    commitTeacherQuestionRepair: { 'a stale plan': 'U P P F P F P F P', 'no plan': 'U P P I I I I I I' },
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

// EVERY WRITER DRIVEN TO A WRITE (the lead, 2026-12-10). Each commit is proven
// from the state, and with the plan hash, that the platform's own preview or
// content release gives it.
const rental = (questionId, prompt) => ({
  questionId, type: 'relationshipModel', prompt, scenario: 'A car rental company charges a flat fee plus a per-mile rate.',
  quantities: [{ id: 'x', label: 'Miles driven' }, { id: 'y', label: 'Total cost' }], correctIndependentId: 'x', correctDependentId: 'y',
});
const RENTALS = Object.freeze({
  'classes/c1': { name: 'Period 1', teacherOfRecord: TEACHER, period: '1' },
  'assignments/a2': { schemaVersion: 5, title: 'Rentals', assignmentRevision: 1, assignedClassIds: ['c1'], dueAt: '2026-12-11T23:59:00.000Z', sections: [{ id: 'classwork', role: 'classwork', title: 'Classwork', questions: [rental('q4', 'Old prompt wording.')] }] },
});
const clarified = [{ questionId: 'q4', question: rental('q4', 'Clarified prompt wording only.') }];
// A reviewed Full Assignment Audit (version 2) that finds q4 an assignment issue and repairs it.
const audit = (assignmentId) => ({
  assignmentId, repairPacketVersion: 2, repairScope: 'fullAssignmentAudit', baseRevision: 1,
  auditResults: [{ questionId: 'q4', classification: 'assignmentIssue' }], selectedQuestionIds: ['q4'], replacements: clarified,
});

test('authoringFunctions: every writer, driven to a write, wrapped, behaves exactly as before', async () => {
  const ROOT = CALLERS['root administrator'];
  const prove = async (name, auth, data, from) => {
    const ran = await compareCase(AUTHORING, name, { data, auth, rawRequest: { headers: {} } }, () => documentDb(from), callerRequest(name, auth), `${name}, its success path`);
    assert.ok(ran.outcome.answered && ran.wrote, `${name} reaches a write: ${JSON.stringify(ran.outcome.failed ?? null)}`);
    return ran.outcome.answered;
  };
  const built = async (name, auth, data, from) => {
    const ran = await stateAfter(AUTHORING, name, { data, auth }, from);
    assert.ok(ran.outcome.answered, `${name} answered while building the state: ${JSON.stringify(ran.outcome.failed)}`);
    return ran;
  };
  // A teacher's question repair: previewed, then committed with the plan hash the preview gave.
  const preview = await built('previewTeacherQuestionRepair', CALLERS.teacher, { assignmentId: 'a2', baseRevision: 1, replacements: clarified }, RENTALS);
  await prove('commitTeacherQuestionRepair', CALLERS.teacher, { assignmentId: 'a2', baseRevision: 1, replacements: clarified, expectedPlanHash: preview.outcome.answered.planHash }, RENTALS);
  // A Full Assignment Audit's repair, in place; and the same audit made a new content release.
  await prove('commitFullAssignmentRepair', ROOT, audit('a2'), RENTALS);
  await prove('createAssignmentContentVersion', ROOT, audit('a2'), RENTALS);
  // The class's copy upgraded to that release: previewed, then committed.
  const release = await built('createAssignmentContentVersion', ROOT, audit('a2'), RENTALS);
  const target = release.outcome.answered.assignmentId;
  const upgrade = await built('previewAssignmentContentUpgrade', CALLERS.teacher, { assignmentId: 'a2', targetAssignmentId: target }, release.seed);
  const plan = upgrade.outcome.answered;
  await prove('commitAssignmentContentUpgrade', CALLERS.teacher, {
    assignmentId: 'a2', targetAssignmentId: target, expectedPlanHash: plan.planHash, expectedAssignmentRevision: plan.liveAssignmentRevision, expectedTargetRevision: plan.targetAssignmentRevision,
  }, release.seed);
  // Recovery: the one prepared migration, on a live copy of its real lesson.
  const lesson = compileTeacherImport(readFileSync(new URL(`../../${RECOVERY_MIGRATION.lessonFile}`, import.meta.url), 'utf8')).model;
  const liveCopy = {
    ...structuredClone(lesson.assignmentV5), id: 'l2', title: RECOVERY_MIGRATION.match.titles[0], courseProfile: { course: 'algebra1', courseLevel: 'standard' },
    rigorVariant: 'standard', assignedClassIds: ['c1'], dueAt: '2026-12-11T23:59:00.000Z', assignmentRevision: 1,
  };
  const withLesson = { ...RENTALS, 'assignments/l2': liveCopy };
  const recovery = await built('previewRecoveryContentUpgrade', CALLERS.teacher, { assignmentId: 'l2' }, withLesson);
  assert.equal(recovery.outcome.answered.changed, true);
  await prove('commitRecoveryContentUpgrade', CALLERS.teacher, { assignmentId: 'l2', expectedPlanHash: recovery.outcome.answered.planHash }, withLesson);
});

test('authoringFunctions: which functions reached a write in this proof, and why the others do not write', () => {
  // Reads by design: their success path is an answer (the previews, the
  // evidence summary, the provider's self-test), which their tables show.
  assert.deepEqual([...RAN].filter((name) => !WROTE.has(name)).sort(), [
    'assignmentAiSelfTest', 'getAssignmentEvidenceSummary', 'previewAssignmentContentUpgrade', 'previewRecoveryContentUpgrade', 'previewTeacherQuestionRepair',
  ]);
});

test('authoringFunctions as shipped (R2 on), one district: every case above answers the same for every caller of the district', () => {
  // Every case above was also run wrapped with R2's switches as shipped, on the same database, and compared with its
  // wrapped run as before (wrappedFunctionsProof.mjs compareCase). For every caller of the district nothing differs:
  // the same answer, database, log, requests and touches. What differs is only a caller whose sign-in names a
  // district the platform does not have, managing an assignment's lifecycle: refused with the district's refusal
  // right after the role check (#839, refuseUnissuedDistrict in manageAssignmentLifecycle), before anything is
  // written. Archiving answered and wrote before, so its database and touches differ too (before #839 the archive
  // was written and then the request refused at its clock hold's stamp: "Wrote."); an unknown action was refused for
  // the action before, and is refused for the district first now.
  assert.deepEqual(Object.fromEntries(AS_SHIPPED_DIFFERENCES), {
    'manageAssignmentLifecycle archive, teacher, unknown district': ['answer', 'database', 'touches'],
    'manageAssignmentLifecycle an unknown action, teacher, unknown district': ['answer'],
    'manageAssignmentLifecycle archive, root administrator, unknown district': ['answer', 'database', 'touches'],
    'manageAssignmentLifecycle an unknown action, root administrator, unknown district': ['answer'],
  });
  // Each the usual refusal: the district's words, nothing written.
  assert.deepEqual(unknownDistrictCasesNotRefused(), {});
  Object.keys(unknownDistrictCasesAsShipped()).forEach((where) => {
    assert.equal(AS_SHIPPED_RUNS.get(where).shipped.outcome.failed?.message, NOT_IN_A_DISTRICT, where);
    assert.equal(AS_SHIPPED_RUNS.get(where).shipped.touched.writes, 0, `${where}: nothing written`);
  });
  assert.equal(Object.keys(unknownDistrictCasesAsShipped()).length, AS_SHIPPED_DIFFERENCES.size, 'every difference is such a caller');
});

test('the same cases with the district\'s own settings read (the second settings release): each the same, and nobody is newly refused', () => {
  // compareCase holds each case to it (wrappedFunctionsProof.mjs sameWithTheDistrictsOwnSettings).
  assert.ok(OWN_SETTINGS_RUNS.same > 0);
  assert.deepEqual([...OWN_SETTINGS_RUNS.refused].sort(), []);
});
