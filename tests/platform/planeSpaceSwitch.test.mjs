/*
 * THE PLANE SPACE SWITCH, AS SHIPPED (OFF)
 * (docs/plans/2026-12-22-tools-reimagined.md, concept 1).
 *
 * One constant, functions/shared/learningDesignSwitches.mjs, read by the
 * server and, through vite.config.js's define, by the build. This file runs
 * with the constant as committed. It holds:
 *   - the build's define equal to the constant, so the two cannot disagree;
 *   - the constant OFF as shipped;
 *   - with it off, the tool registered nowhere (catalog, registry, capabilities,
 *     persistence, work view, phone profile, question value, schema, grading
 *     manifest, graders), so a Plane Space item cannot be validated for assignment;
 *   - with it off, the server holds a submitted Plane Space item for the teacher
 *     instead of crediting the browser's claim;
 *   - nothing a build with the switch off must drop has a side effect at import
 *     (which is what keeps the off build byte for byte the build without the tool).
 * The "on" state is in planeSpaceRegistration.test.mjs, which sets the build
 * constant before importing (each node --test file is its own process).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { PLANE_SPACE, planeSpaceOn, isPlaneSpaceItem } from '../../functions/shared/learningDesignSwitches.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const BUILD_ITEM = Object.freeze({
  questionId: 'q-planes-build',
  type: 'planeSpace',
  toolId: 'planeSpace',
  mode: 'build',
  goal: 'onePoint',
  prompt: 'Tilt the planes until all three meet in exactly one point.',
  startPlanes: [[0, 0, 1, -3], [0, 0, 1, 0], [0, 0, 1, 3]],
});
// A build that does meet in one point: what a student who did the work would send.
const BUILT = Object.freeze({ planes: [[1, 0, 0, 2], [0, 1, 0, 1], [0, 0, 1, 3]] });

test('the build reads the same constant: vite.config.js defines __PLANE_SPACE__ from it', async () => {
  const source = read('vite.config.js');
  assert.match(source, /import \{[^}]*\bPLANE_SPACE\b[^}]*\} from '\.\/functions\/shared\/learningDesignSwitches\.mjs'/);
  const { default: config } = await import('../../vite.config.js');
  const built = await config({ command: 'build', mode: 'production' });
  assert.equal(built.define['globalThis.__PLANE_SPACE__'], JSON.stringify(PLANE_SPACE));
});

test('the switch is OFF as shipped, and nothing has set the build constant in this process', () => {
  assert.equal(PLANE_SPACE, false);
  assert.equal(globalThis.__PLANE_SPACE__, undefined);
  assert.equal(planeSpaceOn(), false);
});

test('a Plane Space item is recognised by its tool id or its type', () => {
  assert.equal(isPlaneSpaceItem(BUILD_ITEM), true);
  assert.equal(isPlaneSpaceItem({ type: 'planeSpace' }), true);
  assert.equal(isPlaneSpaceItem({ toolId: 'planeSpace' }), true);
  assert.equal(isPlaneSpaceItem({ type: 'systemsWorkspace', mode: 'spatial' }), false, "today's planes tool is not Plane Space");
  assert.equal(isPlaneSpaceItem({ type: 'numeric' }), false);
  assert.equal(isPlaneSpaceItem(null), false);
  assert.equal(isPlaneSpaceItem('planeSpace'), false);
});

test('off: the tool is registered nowhere', async () => {
  const { TOOL_CATALOG, TOOL_CATALOG_IDS } = await import('../../src/tools/toolCatalog.js');
  const { TOOL_CAPABILITIES } = await import('../../src/tools/toolCapabilities.js');
  const { TOOL_STATE_PERSISTENCE } = await import('../../src/tools/toolStatePersistence.js');
  const { WORK_VIEW_INVENTORY } = await import('../../src/tools/workViewInventory.js');
  const { MOBILE_TOOL_PROFILES } = await import('../../src/platform/mobile/mobileToolProfiles.js');
  const { QUESTION_WORK_SURFACES } = await import('../../functions/shared/questionValue.mjs');
  const { GRADING_MANIFEST, REGISTRY_TOOL_IDS, TOOL_GRADING_DECLARATIONS } = await import('../../functions/shared/serverGrading/gradingManifest.mjs');
  const { TOOL_GRADERS, REGISTRY_TOOL_GRADERS } = await import('../../functions/shared/serverGrading/toolGraders.mjs');
  assert.equal('planeSpace' in TOOL_CATALOG, false);
  assert.equal(TOOL_CATALOG_IDS.includes('planeSpace'), false);
  assert.equal('planeSpace' in TOOL_CAPABILITIES, false);
  assert.equal('planeSpace' in TOOL_STATE_PERSISTENCE, false);
  assert.equal('planeSpace' in WORK_VIEW_INVENTORY, false);
  assert.equal('planeSpace' in MOBILE_TOOL_PROFILES, false);
  assert.equal(QUESTION_WORK_SURFACES.includes('planeSpace'), false);
  assert.equal('planeSpace' in TOOL_GRADING_DECLARATIONS, false);
  assert.equal('planeSpace' in GRADING_MANIFEST, false);
  assert.equal(REGISTRY_TOOL_IDS.includes('planeSpace'), false);
  assert.equal('planeSpace' in TOOL_GRADERS, false);
  assert.equal('planeSpace' in REGISTRY_TOOL_GRADERS, false);
  // The registry's own text names no Plane Space loader; the loader lives in its
  // own module and is called only inside the switched branch.
  const registry = read('src/tools/toolRegistry.js');
  assert.doesNotMatch(registry, /import\('\.\/planeSpace\//);
  assert.match(registry, /\.\.\.\(\(globalThis\.__PLANE_SPACE__ \?\? PLANE_SPACE\) \? planeSpaceLoaders\(\) : null\)/);
});

test('every registration asks the switch, in the one form a build can fold', () => {
  // Each file names the tool only on a line that asks (globalThis.__PLANE_SPACE__ ?? PLANE_SPACE),
  // or inside a block that line opens: with the constant defined false, the minifier drops it.
  const guarded = /\(globalThis\.__PLANE_SPACE__ \?\? PLANE_SPACE\)/;
  for (const file of [
    'src/tools/toolCatalog.js', 'src/tools/toolRegistry.js', 'src/tools/toolCapabilities.js', 'src/tools/toolSchemas.js',
    'src/tools/toolStatePersistence.js', 'src/tools/workViewInventory.js', 'src/platform/mobile/mobileToolProfiles.js',
    'src/dev/MathToolsLab.jsx', 'functions/shared/questionValue.mjs',
    'functions/shared/serverGrading/gradingManifest.mjs', 'functions/shared/serverGrading/toolGraders.mjs',
  ]) {
    const lines = executableSource(read(file)).split('\n');
    const naming = lines.filter((line) => /planeSpace(?!ToolLoader|Persistence\.js|Math\.mjs|\.mjs)/.test(line) && !/^\s*import /.test(line));
    assert.ok(naming.length >= 1, `${file} registers the tool`);
    naming.forEach((line) => {
      const index = lines.indexOf(line);
      const opened = guarded.test(line) || guarded.test(lines[index - 1] || '');
      assert.ok(opened, `${file}: "${line.trim().slice(0, 90)}" is not behind the switch`);
    });
  }
});

test('off: a Plane Space item cannot be validated for assignment', async () => {
  const { validateToolQuestion } = await import('../../src/tools/toolSchemas.js');
  const { errors } = validateToolQuestion(BUILD_ITEM);
  assert.ok(errors.some((error) => /Unknown missing-tool id: planeSpace/.test(error)), errors.join(' | '));
});

test('off: the server never grades a Plane Space item', async () => {
  const { gradeServerResponse } = await import('../../functions/shared/serverGrading/serverResponseGrading.mjs');
  const { buildToolResponse } = await import('../../functions/shared/serverGrading/toolResponseContract.mjs');
  const response = buildToolResponse({ question: BUILD_ITEM, toolId: 'planeSpace', work: structuredClone(BUILT) });
  const result = gradeServerResponse({ question: BUILD_ITEM, response });
  assert.equal(result.graded, false);
  // Asked directly, the grader itself refuses while off.
  const { planeSpaceGrader, PLANE_SPACE_OFF } = await import('../../functions/shared/serverGrading/tools/planeSpace.mjs');
  const direct = planeSpaceGrader().grade(BUILD_ITEM, structuredClone(BUILT));
  assert.equal(direct.graded, false);
  assert.equal(direct.reason, PLANE_SPACE_OFF);
});

const ASSIGNMENT = { id: 'A1', schemaVersion: 5, releaseAt: '2026-09-01T00:00:00Z' };
const CAPTURED_AT = Date.parse('2026-09-14T15:00:00Z');
const FORGED_CORRECT = { status: 'correct', attemptCount: 1, totalAttempts: 1, partialCredit: 100, bestPartialCredit: 100 };

const ingest = async (question, response) => {
  const { buildIngestedAttempt } = await import('../../functions/shared/submissionIngestion.mjs');
  const { buildSubmissionEnvelope, normalizeSubmissionEnvelope } = await import('../../functions/shared/submissionEnvelope.mjs');
  return buildIngestedAttempt({
    envelope: normalizeSubmissionEnvelope(buildSubmissionEnvelope({
      actionId: `act-${question.questionId}`,
      kind: 'ordinarySubmission',
      studentId: 'S1',
      assignmentId: 'A1',
      questionIndex: 0,
      questionId: question.questionId,
      activityRole: 'practice',
      capturedAt: CAPTURED_AT,
      previousTotalAttempts: 0,
      record: FORGED_CORRECT,
      response,
    })),
    assignment: ASSIGNMENT,
    question,
    canonicalRecord: null,
    ingestedAt: CAPTURED_AT + 1000,
  });
};

test("off: a submitted Plane Space item is held for the teacher, never credited on the browser's claim", async () => {
  const { buildToolResponse } = await import('../../functions/shared/serverGrading/toolResponseContract.mjs');
  const withWork = await ingest(BUILD_ITEM, buildToolResponse({ question: BUILD_ITEM, toolId: 'planeSpace', work: structuredClone(BUILT) }));
  assert.deepEqual(withWork, { blocked: true, reason: 'plane-space-off' });
  assert.deepEqual(await ingest(BUILD_ITEM, null), { blocked: true, reason: 'plane-space-off' });
  // Named by its type alone: still held.
  const byType = { ...BUILD_ITEM, questionId: 'q-planes-2', toolId: undefined };
  assert.deepEqual(await ingest(byType, null), { blocked: true, reason: 'plane-space-off' });
});

test('off: an ordinary question, and today\'s planes question, are ingested exactly as before (the controls)', async () => {
  const literal = { questionId: 'q-lit', type: 'literal', prompt: 'Solve A = bh for h.', equation: 'A = bh', solveFor: 'h', acceptedAnswers: ['A/b'] };
  const graded = await ingest(literal, { kind: 'scalar', type: 'literal', value: 'WRONG', fields: [] });
  assert.equal(graded.blocked, false);
  assert.equal(graded.gradedBy, 'server');
  assert.equal(graded.record.status, 'attempted');
  const spatial = { questionId: 'q-spatial', type: 'systemsWorkspace', toolId: 'systemsWorkspace', mode: 'spatial', equations: ['x + y + z = 3', 'x - y = 0', 'z = 1'], variables: ['x', 'y', 'z'] };
  const held = await ingest(spatial, null);
  assert.notEqual(held.reason, 'plane-space-off');
});

test('the refusal is asked only off the build: a browser build folds the line away', () => {
  const source = read('functions/shared/submissionIngestion.mjs');
  assert.match(source, /if \(globalThis\.__PLANE_SPACE__ !== false && !planeSpaceOn\(\) && isPlaneSpaceItem\(gradingQuestion\)\) \{\s*return \{ blocked: true, reason: 'plane-space-off' \};/);
});

test('what an off build must drop does nothing at import', () => {
  // src/tools/toolSchemas.js imports the mathematics for its question check, and the grading registries
  // import the declaration and the grader. A top-level call the minifier cannot prove harmless would stay
  // in every build: the tables are marked pure, and the declaration and grader are built on first use.
  // Read with its comments: the pure mark IS a comment.
  const mathText = read('functions/shared/toolMath/planeSpace/planeSpaceMath.mjs');
  const math = executableSource(mathText);
  const bare = mathText.split('\n').filter((line) => /Object\.freeze\(/.test(line) && !/\/\* @__PURE__ \*\/ Object\.freeze\(/.test(line));
  assert.deepEqual(bare, [], 'every Object.freeze in planeSpaceMath.mjs carries /* @__PURE__ */');
  const topLevelCalls = math.split('\n').filter((line) => /^(?:export )?const \w+ = [^=(]*\$\{/.test(line));
  assert.deepEqual(topLevelCalls, [], 'no top-level template that reads another constant');
  const declaration = executableSource(read('functions/shared/serverGrading/declarations/planeSpace.mjs'));
  assert.match(declaration, /let built = null;\s*export const planeSpaceDeclaration = \(\) => \{\s*if \(!built\) \{\s*built = declareTool\(/);
  const grader = executableSource(read('functions/shared/serverGrading/tools/planeSpace.mjs'));
  assert.match(grader, /let bound = null;\s*export const planeSpaceGrader = \(\) => \{\s*if \(!bound\) \{\s*bound = bindToolGrader\(planeSpaceDeclaration\(\), 'planeSpace',/);
});
