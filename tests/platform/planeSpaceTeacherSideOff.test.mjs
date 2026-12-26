/*
 * PLANE SPACE, THE TEACHER'S SIDE — WITH THE SWITCH OFF (as it ships).
 *
 * A lesson may carry a `planeSpace` block on a question before the switch is
 * turned on. While it is off the block is not read: the question is compiled
 * exactly as it would be without the block, Pre-Flight says nothing about
 * Plane Space, and View Student Work reads a response the plain way.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { PLANE_SPACE } = await import('../../functions/shared/learningDesignSwitches.mjs');
const { parseAssignmentBlueprintText } = await import('../../src/assignmentBlueprint.js');
const { buildAssignmentV5PreflightModel } = await import('../../src/platform/preflight/assignmentV5PreflightModel.js');
const { buildPreflightReviewedAssignmentV5 } = await import('../../src/components/teacher/preflightV5Review.js');
const reviewLesson = (source) => buildAssignmentV5PreflightModel(buildPreflightReviewedAssignmentV5(parseAssignmentBlueprintText(JSON.stringify(source)).assignmentV5, {}));
const { buildResponseView } = await import('../../functions/shared/responseInspectorView.mjs');

const TEKS = [{ framework: 'teks', code: 'A2.3B', role: 'primary', evidenceLevel: 'assessed' }];
const question = (extra = {}) => ({
  questionId: 'planes-1', dok: 2, alignments: TEKS, studentActions: ['connectRepresentations'],
  equations: ['x + y + z = 6', '2x - y + z = 3', 'x + 2y - z = 2'], variables: ['x', 'y', 'z'], spatialModel: { kind: 'threePlanes' },
  prompt: 'What does a solution to all three equations represent?',
  answerFields: [{ id: 'meaning', type: 'choice', inputProfile: 'choice', label: 'A solution is', options: ['A point on two planes.', 'A point on all three planes.'], answer: 'A point on all three planes.' }],
  ...extra,
});
const lesson = (extra) => ({
  schemaVersion: 5,
  assignment: { title: 'Three planes', courseId: 'algebra2', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
  sections: [{ id: 'classwork', role: 'classwork', title: 'Classwork', questions: [question(extra)] }],
});
const BLOCK = { planeSpace: { activity: 'build', goal: 'onePoint', startPlanes: { A: [0, 0, 1, -3], B: [0, 0, 1, 0], C: [0, 0, 1, 3] }, prompt: 'Build it.' } };

test('the switch ships off', () => {
  assert.equal(PLANE_SPACE, false);
  assert.equal(globalThis.__PLANE_SPACE__, undefined);
});

test('with the switch off a planeSpace block changes nothing about the compiled question', () => {
  const plain = parseAssignmentBlueprintText(JSON.stringify(lesson()));
  const withBlock = parseAssignmentBlueprintText(JSON.stringify(lesson(BLOCK)));
  assert.equal(plain.questions[0].type, 'systemsWorkspace');
  assert.deepEqual(withBlock.questions, plain.questions);
  assert.deepEqual(withBlock.warnings, plain.warnings);
  assert.deepEqual(withBlock.repairs, plain.repairs);
});

test('with the switch off the stored lesson holds no trace of the block, and Pre-Flight has no Plane Space check', () => {
  const stored = parseAssignmentBlueprintText(JSON.stringify(lesson(BLOCK))).assignmentV5;
  assert.deepEqual(stored, parseAssignmentBlueprintText(JSON.stringify(lesson())).assignmentV5);
  assert.doesNotMatch(JSON.stringify(stored), /planeSpace|startPlanes/);
  const model = reviewLesson(lesson(BLOCK));
  assert.equal(model.diagnostics.some((diagnostic) => diagnostic.source === 'planeSpace'), false);
  assert.equal(model.isValid, true, model.errors.join(' | '));
  assert.deepEqual(model.errors, reviewLesson(lesson()).errors);
});

test('with the switch off View Student Work reads a planeSpace response the plain way', () => {
  const response = { kind: 'tool', toolId: 'planeSpace', value: JSON.stringify({ toolId: 'planeSpace', work: { planes: [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]] } }) };
  const shown = buildResponseView({ question: { type: 'planeSpace', toolId: 'planeSpace', mode: 'build' }, response });
  assert.equal(shown.facts.some((fact) => fact.label === 'How the planes meet' || fact.label === 'Plane A'), false);
});

test('with the switch off the real lesson that carries the blocks is the lesson it was: every question a Systems Workspace one', async () => {
  const { readFileSync } = await import('node:fs');
  const text = readFileSync(new URL('../../docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json', import.meta.url), 'utf8');
  const authored = JSON.parse(text);
  assert.equal(authored.sections.flatMap((section) => section.questions).filter((entry) => entry.planeSpace).length, 2, 'the lesson carries the two blocks');
  const withBlocks = parseAssignmentBlueprintText(text);
  authored.sections.forEach((section) => section.questions.forEach((entry) => { delete entry.planeSpace; }));
  const without = parseAssignmentBlueprintText(JSON.stringify(authored));
  assert.deepEqual(withBlocks.assignmentV5, without.assignmentV5);
  assert.deepEqual(withBlocks.questions.map((entry) => entry.type), Array(13).fill('systemsWorkspace'));
  assert.doesNotMatch(JSON.stringify(withBlocks.assignmentV5), /planeSpace|startPlanes/);
});
