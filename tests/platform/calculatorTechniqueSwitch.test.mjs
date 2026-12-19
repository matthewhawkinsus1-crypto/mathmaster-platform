/*
 * THE CALCULATOR TECHNIQUE SWITCH, AS SHIPPED (OFF)
 * (docs/plans/2026-12-17-staar-calculator-technique-trainings.md, section 8).
 *
 * One constant, functions/shared/learningDesignSwitches.mjs, read by the
 * server and, through vite.config.js's define, by the build. This file runs
 * with the constant as committed. It holds:
 *   - the build's define equal to the constant, so the two cannot disagree;
 *   - the constant OFF as shipped;
 *   - with it off, the tool registered nowhere (catalog, registry, capabilities,
 *     persistence, schema, grading manifest, graders), so a technique item
 *     cannot be validated for assignment;
 *   - with it off, the server holds a submitted technique item for the teacher
 *     instead of crediting the browser's claim.
 * The "on" behaviour is in the calculatorTechnique*.test.mjs files that
 * set the build constant, which set the build constant
 * before importing (each node --test file is its own process).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { CALCULATOR_TECHNIQUES, calculatorTechniquesOn, isCalculatorTechniqueItem } from '../../functions/shared/learningDesignSwitches.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

// The work a student who did the whole routine would send (lines, window, the crossing tapped, the answer).
const WINDOW = Object.freeze({ xMin: 50, xMax: 150, yMin: 27.5, yMax: 82.5 });
const ROUTINE = Object.freeze({
  answer: '100',
  techniqueRecord: {
    v: 1,
    techniqueId: 'solveByGraphingEachSide',
    state: { lines: [{ id: 1, text: 'y=0.4x + 15', hidden: false }, { id: 2, text: 'y=55', hidden: false }], tables: [], window: WINDOW, angleMode: 'radians' },
    actions: [
      { type: 'line-added', t: 1000, lineId: 1 },
      { type: 'line-split', t: 2000, lineIds: [1, 2] },
      { type: 'window-set', t: 3000, window: WINDOW },
      { type: 'point-tapped', t: 4000, kind: 'intersection', lineIds: [1, 2], x: 100, y: 55, via: 'tap', window: WINDOW },
    ],
  },
});

const ITEM = Object.freeze({
  questionId: 'q-tech',
  type: 'calculatorTechnique',
  toolId: 'calculatorTechnique',
  calculatorPolicy: 'graphing',
  prompt: 'A phone plan charges $15 plus $0.40 per GB. The bill was $55. How many GB?',
  calculatorTechnique: { id: 'solveByGraphingEachSide', mode: 'learn', equation: '0.4x + 15 = 55', units: 'GB' },
});

test('the build reads the same constant: vite.config.js defines __CALCULATOR_TECHNIQUES__ from it', async () => {
  const source = read('vite.config.js');
  assert.match(source, /import \{ CALCULATOR_TECHNIQUES \} from '\.\/functions\/shared\/learningDesignSwitches\.mjs'/);
  const { default: config } = await import('../../vite.config.js');
  const built = await config({ command: 'build', mode: 'production' });
  assert.equal(built.define['globalThis.__CALCULATOR_TECHNIQUES__'], JSON.stringify(CALCULATOR_TECHNIQUES));
});

test('the switch is OFF as shipped, and nothing has set the build constant in this process', () => {
  assert.equal(CALCULATOR_TECHNIQUES, false);
  assert.equal(globalThis.__CALCULATOR_TECHNIQUES__, undefined);
  assert.equal(calculatorTechniquesOn(), false);
});

test('a technique item is recognised by its tool id, its type, or its technique block', () => {
  assert.equal(isCalculatorTechniqueItem(ITEM), true);
  assert.equal(isCalculatorTechniqueItem({ type: 'calculatorTechnique' }), true);
  assert.equal(isCalculatorTechniqueItem({ toolId: 'calculatorTechnique' }), true);
  assert.equal(isCalculatorTechniqueItem({ type: 'numeric', calculatorTechnique: { id: 'solveByGraphingEachSide' } }), true);
  assert.equal(isCalculatorTechniqueItem({ type: 'numeric' }), false);
  assert.equal(isCalculatorTechniqueItem(null), false);
  assert.equal(isCalculatorTechniqueItem('calculatorTechnique'), false);
});

test('off: the tool is registered nowhere', async () => {
  const { TOOL_CATALOG, TOOL_CATALOG_IDS } = await import('../../src/tools/toolCatalog.js');
  const { TOOL_CAPABILITIES } = await import('../../src/tools/toolCapabilities.js');
  const { TOOL_STATE_PERSISTENCE } = await import('../../src/tools/toolStatePersistence.js');
  const { GRADING_MANIFEST, REGISTRY_TOOL_IDS, TOOL_GRADING_DECLARATIONS } = await import('../../functions/shared/serverGrading/gradingManifest.mjs');
  const { TOOL_GRADERS, REGISTRY_TOOL_GRADERS } = await import('../../functions/shared/serverGrading/toolGraders.mjs');
  assert.equal('calculatorTechnique' in TOOL_CATALOG, false);
  assert.equal(TOOL_CATALOG_IDS.includes('calculatorTechnique'), false);
  assert.equal('calculatorTechnique' in TOOL_CAPABILITIES, false);
  assert.equal('calculatorTechnique' in TOOL_STATE_PERSISTENCE, false);
  assert.equal('calculatorTechnique' in TOOL_GRADING_DECLARATIONS, false);
  assert.equal('calculatorTechnique' in GRADING_MANIFEST, false);
  assert.equal(REGISTRY_TOOL_IDS.includes('calculatorTechnique'), false);
  assert.equal('calculatorTechnique' in TOOL_GRADERS, false);
  assert.equal('calculatorTechnique' in REGISTRY_TOOL_GRADERS, false);
  // The registry's own text names no technique loader; the loader lives in its
  // own module and is called only inside the switched branch.
  const registry = read('src/tools/toolRegistry.js');
  assert.doesNotMatch(registry, /import\('\.\/calculatorTechnique\//);
  assert.match(registry, /\.\.\.\(\(globalThis\.__CALCULATOR_TECHNIQUES__ \?\? CALCULATOR_TECHNIQUES\) \? calculatorTechniqueLoaders\(\) : null\)/);
});

test('off: a technique item cannot be validated for assignment', async () => {
  const { validateToolQuestion } = await import('../../src/tools/toolSchemas.js');
  const { errors } = validateToolQuestion(ITEM);
  assert.ok(errors.some((error) => /Unknown missing-tool id: calculatorTechnique/.test(error)), errors.join(' | '));
});

test('off: the server never grades a technique item', async () => {
  const { gradeServerResponse } = await import('../../functions/shared/serverGrading/serverResponseGrading.mjs');
  const { buildToolResponse } = await import('../../functions/shared/serverGrading/toolResponseContract.mjs');
  const work = structuredClone(ROUTINE);
  const response = buildToolResponse({ question: ITEM, toolId: 'calculatorTechnique', work });
  const result = gradeServerResponse({ question: ITEM, response });
  assert.equal(result.graded, false);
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

test('off: a submitted technique item is held for the teacher, never credited on the browser\'s claim', async () => {
  const { buildToolResponse } = await import('../../functions/shared/serverGrading/toolResponseContract.mjs');
  const work = structuredClone(ROUTINE);
  const withWork = await ingest(ITEM, buildToolResponse({ question: ITEM, toolId: 'calculatorTechnique', work }));
  assert.deepEqual(withWork, { blocked: true, reason: 'calculator-techniques-off' });
  const withoutWork = await ingest(ITEM, null);
  assert.deepEqual(withoutWork, { blocked: true, reason: 'calculator-techniques-off' });
  // Named only by a technique block on another type: still held.
  const disguised = { ...ITEM, questionId: 'q-tech-2', type: 'numeric', toolId: undefined, correctAnswer: '100' };
  assert.deepEqual(await ingest(disguised, { kind: 'scalar', type: 'numeric', value: '100', fields: [] }), { blocked: true, reason: 'calculator-techniques-off' });
});

test('off: an ordinary question is ingested exactly as before (the control)', async () => {
  const literal = { questionId: 'q-lit', type: 'literal', prompt: 'Solve A = bh for h.', equation: 'A = bh', solveFor: 'h', acceptedAnswers: ['A/b'] };
  const graded = await ingest(literal, { kind: 'scalar', type: 'literal', value: 'WRONG', fields: [] });
  assert.equal(graded.blocked, false);
  assert.equal(graded.gradedBy, 'server');
  assert.equal(graded.record.status, 'attempted');
});

test('the refusal is asked only off the build: a browser build folds the line away', () => {
  const source = read('functions/shared/submissionIngestion.mjs');
  assert.match(source, /if \(globalThis\.__CALCULATOR_TECHNIQUES__ !== false && !calculatorTechniquesOn\(\) && isCalculatorTechniqueItem\(gradingQuestion\)\) \{\s*return \{ blocked: true, reason: 'calculator-techniques-off' \};/);
});
