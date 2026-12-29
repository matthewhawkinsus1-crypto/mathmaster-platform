import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';
import { canonicalV5PersistencePatch } from '../../src/platform/contract/storedAssignmentV5.js';
import { planClassroomPublication } from '../../src/platform/publishing/publicationPlanner.js';
import { region } from './helpers/sourceContract.mjs';

const question = (prompt, role) => ({
  type: 'algebra',
  prompt,
  answer: '3',
  activityRole: role,
  alignments: [
    { framework: 'teks', code: 'A.5A', role: 'primary', evidenceLevel: 'assessed' },
  ],
});

const assignmentV5 = {
  schemaVersion: 5,
  assignment: {
    title: 'Native V5 Preflight',
    courseId: 'algebra1',
    instructionalPurpose: 'lesson',
    gradingPurpose: 'classwork',
  },
  variantPolicy: {
    mode: 'personalized',
    sectionModes: { classwork: 'shared', practice: 'personalized', dol: 'shared' },
  },
  sections: [
    { id: 'cw', role: 'classwork', title: 'Classwork', questions: [question('Solve x + 2 = 5.', 'classwork')] },
    { id: 'practice', role: 'practice', title: 'Practice', questions: [question('Solve x + 4 = 7.', 'practice')] },
    { id: 'dol', role: 'dol', title: 'DOL', questions: [{ ...question('Solve x + 1 = 4.', 'dol'), equation: 'x + 1 = 4' }] },
  ],
};

test('native Preflight consumes canonical V5 sections without a Bundle V3 conversion', () => {
  const model = buildAssignmentV5PreflightModel(assignmentV5, { titleOverride: 'Teacher Edited Title' });
  assert.equal(model.assignmentV5.schemaVersion, 5);
  assert.equal(model.assignmentV5.assignment.title, 'Teacher Edited Title');
  assert.deepEqual(model.sections.map((section) => section.id), ['cw', 'practice', 'dol']);
  assert.deepEqual(model.sections.map((section) => section.role), ['classwork', 'practice', 'dol']);
  assert.equal(model.questions.length, 3);
  assert.equal(model.questions[1].sectionId, 'practice');
  assert.equal(model.questions[1].activityRole, 'practice');
  assert.equal(model.sections[0].policy.attemptsAllowed > 0, true);
  assert.equal(model.isValid, true, model.errors.join('\n'));
});

test('native Preflight blocks structurally invalid V5 instead of normalizing it into a legacy bundle', () => {
  const model = buildAssignmentV5PreflightModel({
    schemaVersion: 5,
    assignment: { title: 'Broken', courseId: 'algebra1' },
    sections: [],
  });
  assert.equal(model.isValid, false);
  assert.ok(model.errors.some((error) => /non-empty sections array|no questions/i.test(error)));
});

test('Preflight auto-repairs known coordinate-pair nested arrays before Firestore save', () => {
  const candidate = structuredClone(assignmentV5);
  candidate.sections[0].questions[0].xIntercepts = [[3, 0], [-1, 0]];
  candidate.sections[0].questions[0].figures = [
    { id: 'graph-a', points: [[-3, 2], [1, 3]] },
  ];

  const model = buildAssignmentV5PreflightModel(candidate);
  const repaired = model.assignmentV5.sections[0].questions[0];

  assert.deepEqual(repaired.xIntercepts, [
    { x: 3, y: 0 },
    { x: -1, y: 0 },
  ]);
  assert.deepEqual(repaired.figures[0].points, [
    { x: -3, y: 2 },
    { x: 1, y: 3 },
  ]);
  assert.ok(model.warnings.some((warning) => /auto-?repaired.*coordinate/i.test(warning)));
  assert.equal(model.errors.some((error) => /cannot store/i.test(error)), false);
});

test('Preflight accepts raw V5 scatterplot-correlation intent before renderer compilation', () => {
  const candidate = structuredClone(assignmentV5);
  candidate.sections[0].questions = [{
    prompt: 'Read the scatterplot below, enter the ordered pairs in the x₁/y₁ table, run linear regression, and interpret r.',
    standard: 'A.4A',
    alignments: [{ framework: 'teks', code: 'A.4A', role: 'primary', evidenceLevel: 'assessed' }],
    studentActions: ['readGraph', 'calculateCorrelation'],
    sourceMode: 'scatterplot',
    sourceData: [[1, 2], [2, 4], [3, 5], [4, 8]],
    sourceGraphBounds: { xMin: 0, xMax: 5, yMin: 0, yMax: 9 },
    requireInterpretation: true,
  }];

  const model = buildAssignmentV5PreflightModel(candidate);
  assert.equal(
    model.errors.some((error) => /refers to a graph in its prompt, but the question contains none/.test(error)),
    false,
    model.errors.join('\n'),
  );
  assert.deepEqual(model.assignmentV5.sections[0].questions[0].sourceData, [
    { x: 1, y: 2 },
    { x: 2, y: 4 },
    { x: 3, y: 5 },
    { x: 4, y: 8 },
  ]);
});

test('Preflight blocks missing renderer contracts before the teacher presses Save', () => {
  const candidate = structuredClone(assignmentV5);
  candidate.sections[0].questions[0] = {
    prompt: 'Sort the scatterplots by direction.',
    studentActions: ['sortIntoCategories'],
    activityRole: 'classwork',
    alignments: [{ framework: 'teks', code: 'A.4A', role: 'primary', evidenceLevel: 'assessed' }],
  };

  const model = buildAssignmentV5PreflightModel(candidate);
  assert.equal(model.isValid, false);
  assert.ok(
    model.errors.some((error) => /Question 1 is missing a type\/toolId/.test(error)),
    model.errors.join('\n'),
  );
  assert.ok(
    model.diagnostics.some((entry) => entry.source === 'runtimeContract' && /missing a type\/toolId/.test(entry.message)),
    'the Check step should own the same runtime-contract blocker as creation',
  );
});

test('Preflight blocks unknown nested arrays and names the question before Save to Library', () => {
  const candidate = structuredClone(assignmentV5);
  candidate.sections[0].questions[0].xIntercepts = [[3, 0, 99]];

  const model = buildAssignmentV5PreflightModel(candidate);

  assert.equal(model.isValid, false);
  const name = `Question 1 (${model.assignmentV5.sections[0].title})`;
  const said = `${name} cannot be saved: part of it is written in a way MathMaster cannot store. Replace that question.`;
  assert.ok(model.errors.includes(said), model.errors.join('\n'));
  // The question is the one that can be repaired, and the repair is told where to look.
  const diagnostic = model.diagnostics.find((entry) => entry.message === said);
  assert.equal(diagnostic.source, 'persistence');
  assert.equal(diagnostic.severity, 'blocking');
  assert.equal(diagnostic.questionNumber, 1);
  assert.match(diagnostic.repairRequirement, /list is directly inside another list at question\.xIntercepts\[0\]\./);
});

test('a question that cannot be stored is said once, by its number across sections; a fault outside a question names none', () => {
  const candidate = structuredClone(assignmentV5);
  const [first] = candidate.sections;
  candidate.sections.push({ ...structuredClone(first), id: 'more', role: 'practice', title: 'Practice', questions: [structuredClone(first.questions[0]), { ...structuredClone(first.questions[0]), scratch: [[1], [2]] }] });
  const count = candidate.sections.reduce((total, section) => total + section.questions.length, 0);
  const cannotStore = (entries) => entries.filter((entry) => /cannot store/.test(entry));
  const model = buildAssignmentV5PreflightModel(candidate);
  assert.deepEqual(cannotStore(model.errors), [`Question ${count} (Practice) cannot be saved: part of it is written in a way MathMaster cannot store. Replace that question.`]);
  const diagnostic = model.diagnostics.find((entry) => /cannot store/.test(entry.message));
  assert.equal(diagnostic.questionNumber, count);
  assert.match(diagnostic.repairRequirement, /question\.scratch\[0\], question\.scratch\[1\]/);

  const outside = buildAssignmentV5PreflightModel({ ...structuredClone(assignmentV5), notes: { 1500123: [[1]] } });
  assert.equal(outside.isValid, false);
  assert.deepEqual(cannotStore(outside.errors), ['This assignment cannot be saved: part of it is written in a way MathMaster cannot store.']);
  assert.doesNotMatch(JSON.stringify(outside.diagnostics), /1500123/, 'a key outside a question can be a student\'s ID');
  for (const entry of [...model.errors, ...outside.errors]) assert.doesNotMatch(entry, /Firestore|array|\$\./);
});

test('the repair request an AI is given says where the question cannot be stored', () => {
  const instruction = region(readFileSync('src/components/teacher/LessonPreflightModal.jsx', 'utf8'), 'const repairInstructionText = () => {', 'const copyQuestionRepairRequest', 'the repair request');
  assert.match(instruction, /preflightModel\.diagnostics\.filter\(\(entry\) => entry\.source === 'persistence' && entry\.severity === 'blocking' && entry\.questionIndex === repairTargetIndex\)\.map\(\(entry\) => `- \$\{entry\.repairRequirement\}`\)/);
});

test('canonical V5 persistence also repairs known coordinate pairs as a save-path safety net', () => {
  const candidate = structuredClone(assignmentV5);
  candidate.sections[0].questions[0].xIntercepts = [[4, 0]];
  candidate.sections[0].questions[0].figures = [
    { id: 'graph-a', points: [[2, -4]] },
  ];

  const patch = canonicalV5PersistencePatch(candidate);

  assert.deepEqual(patch.sections[0].questions[0].xIntercepts, [{ x: 4, y: 0 }]);
  assert.deepEqual(patch.sections[0].questions[0].figures[0].points, [{ x: 2, y: -4 }]);
});

test('Classroom publication planning reads V5 sections directly', () => {
  const plan = planClassroomPublication({
    assignmentV5,
    strategy: 'hybrid',
    mainDueDate: '2026-08-28T20:00:00.000Z',
  });
  assert.equal(plan.sourceKind, 'assignmentV5');
  assert.ok(plan.plannedPosts.length >= 2);
  const ids = plan.plannedPosts.flatMap((post) => post.sourceActivityIds || []);
  assert.ok(ids.includes('cw'));
  assert.ok(ids.includes('practice'));
  assert.ok(ids.includes('dol'));
});

console.log('assignmentV5Preflight.test.mjs: all assertions passed');

test('TT14/TT21: advisory findings are counted for the teacher and never change readiness', async () => {
  const { ADVISORY_FINDING_GROUPS, summarizeAdvisoryFindings } = await import('../../src/platform/preflight/assignmentV5PreflightModel.js');
  const model = buildAssignmentV5PreflightModel(assignmentV5);
  // These Practice questions have no attempt feedback and no worked-solution
  // "Watch out": advice the model reports in its own panels.
  // Every advisory panel Pre-Flight shows is counted (an independent list:
  // the count must not be checked against itself).
  // Then #554 item 6's prompt notes (otherQuestionReferencePreflight.js,
  // graphingCalculatorPromptPreflight.js), and the answer-key and double-check
  // panels (answerKeyPreflight.js, impossibleItemsPreflight.js), which the
  // count used to leave out: counted like the rest. And a lesson's worked
  // examples the player will not show and the graphing questions that print
  // their slope (hiddenExamplePreflight.js, referenceLinePreflight.js).
  const PANELS = ['solutionReviews', 'attemptFeedback', 'hintAnswers', 'hiddenHints', 'hiddenExamples', 'referenceLines', 'choiceOptions', 'spanishVersions', 'otherQuestionReferences', 'graphingCalculatorPrompts', 'answerKeys', 'impossibleItems'];
  assert.deepEqual(ADVISORY_FINDING_GROUPS.map(({ id }) => id), PANELS);
  assert.ok(model.attemptFeedback.warnings.length > 0, 'the fixture has Practice questions with no attempt feedback');
  const expected = PANELS.reduce((sum, id) => sum + (model[id]?.warnings?.length || 0), 0);
  assert.equal(model.advisory.total, expected);
  assert.deepEqual(model.advisory.groups.map((group) => group.id), PANELS.filter((id) => model[id]?.warnings?.length));
  // Advice stays out of what decides readiness.
  assert.equal(model.isValid, true);
  const advice = new Set(ADVISORY_FINDING_GROUPS.flatMap(({ id }) => model[id]?.warnings || []));
  assert.equal(model.warnings.some((warning) => advice.has(warning)), false);
  assert.equal(model.errors.some((error) => advice.has(error)), false);
  assert.deepEqual(summarizeAdvisoryFindings({}), { total: 0, groups: [] });
  // The modal says how many and that they never stop publishing.
  const { readFileSync } = await import('node:fs');
  const modal = readFileSync(new URL('../../src/components/teacher/LessonPreflightModal.jsx', import.meta.url), 'utf8');
  assert.match(modal, /preflightModel\.advisory\?\.total > 0 && \([\s\S]*?data-preflight-advisory=[\s\S]*?Advice only: they never stop the assignment from being ready or published\./);
});
