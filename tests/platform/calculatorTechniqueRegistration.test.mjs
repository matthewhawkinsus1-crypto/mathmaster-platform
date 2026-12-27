/*
 * THE CALCULATOR TECHNIQUE TOOL, REGISTERED — WITH THE SWITCH ON.
 *
 * The build constant is set before anything is imported (this file is its own
 * process). With it on, the tool is in every registry together, and its loader
 * (src/tools/calculatorTechnique/techniqueToolLoader.js, kept out of
 * toolRegistry.js so that file's text names exactly what is mounted while off)
 * is held to what the registry gates hold every loader to: its draft
 * persistence declared, the shared grader imported by the component, live work
 * reported, no transient state for mathematics.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.__CALCULATOR_TECHNIQUES__ = true;

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const { TOOL_CATALOG, TOOL_CATALOG_IDS } = await import('../../src/tools/toolCatalog.js');
const { TOOL_CAPABILITIES } = await import('../../src/tools/toolCapabilities.js');
const { TOOL_STATE_PERSISTENCE } = await import('../../src/tools/toolStatePersistence.js');
const { validateToolQuestion } = await import('../../src/tools/toolSchemas.js');
const { GRADING_MANIFEST, REGISTRY_TOOL_IDS, GRADING_AUTHORITY } = await import('../../functions/shared/serverGrading/gradingManifest.mjs');
const { TOOL_GRADERS } = await import('../../functions/shared/serverGrading/toolGraders.mjs');

const ITEM = Object.freeze({
  questionId: 'q-tech',
  type: 'calculatorTechnique',
  toolId: 'calculatorTechnique',
  calculatorPolicy: 'graphing',
  prompt: 'A phone plan charges $15 plus $0.40 per GB. The bill was $55. How many GB?',
  alignments: [{ framework: 'teks', code: 'A.5A' }],
  calculatorTechnique: { id: 'solveByGraphingEachSide', mode: 'learn', equation: '0.4x + 15 = 55', units: 'GB' },
});

test('on: the tool is in every registry together, for Algebra I', () => {
  assert.deepEqual(TOOL_CATALOG.calculatorTechnique, { label: 'Calculator Technique', courses: ['Algebra I'] });
  assert.ok(TOOL_CATALOG_IDS.includes('calculatorTechnique'));
  assert.equal(TOOL_CAPABILITIES.calculatorTechnique.supportsAssessmentMode, false, 'never on a test');
  assert.equal(TOOL_CAPABILITIES.calculatorTechnique.supportsCalculator, true);
  assert.ok(REGISTRY_TOOL_IDS.includes('calculatorTechnique'));
  assert.equal(GRADING_MANIFEST.calculatorTechnique.kind, 'tool');
  assert.ok(Object.values(GRADING_MANIFEST.calculatorTechnique.modes).every((mode) => mode.authority === GRADING_AUTHORITY.SHARED_SERVER));
  assert.equal(TOOL_GRADERS.calculatorTechnique.toolId, 'calculatorTechnique');
  assert.deepEqual(TOOL_GRADERS.calculatorTechnique.problems || [], []);
});

test('on: a well-formed item validates; a malformed one is refused with the reason', () => {
  assert.deepEqual(validateToolQuestion(ITEM).errors, []);
  const errors = validateToolQuestion({ ...ITEM, calculatorPolicy: 'none' }).errors;
  assert.ok(errors.some((error) => /must offer the graphing calculator/.test(error)), errors.join(' | '));
});

test('on: the loader is held to what the registry gates hold every loader to', async () => {
  const { calculatorTechniqueLoaders } = await import('../../src/tools/calculatorTechnique/techniqueToolLoader.js');
  assert.deepEqual(Object.keys(calculatorTechniqueLoaders()), ['calculatorTechnique']);
  const loaderSource = read('src/tools/calculatorTechnique/techniqueToolLoader.js');
  const [, relative] = loaderSource.match(/calculatorTechnique: \(\) => import\('\.\/([^']+)'\)/);
  assert.equal(relative, 'CalculatorTechnique.jsx');
  // Persistence (toolDraftPersistenceContract): declared, and every mounted file listed.
  assert.equal(TOOL_STATE_PERSISTENCE.calculatorTechnique.studentStatePersistence, 'draft-backed');
  assert.deepEqual(TOOL_STATE_PERSISTENCE.calculatorTechnique.sources, [`calculatorTechnique/${relative}`]);
  const component = read(`src/tools/calculatorTechnique/${relative}`);
  assert.doesNotMatch(component, /\buseState\(/, 'no transient state for the answer or the record');
  assert.match(component, /usePersistentToolState\('answer'/);
  assert.match(component, /usePersistentToolState\('techniqueRecord'/);
  // Server grading coverage (serverGradingCoverageGate): the shared grader marks Check, live work reported.
  assert.match(component, /serverGrading\/tools\/calculatorTechnique\.mjs/);
  assert.match(component, /useReportToolWork\(/);
  assert.match(component, /gradeToolCheck\(calculatorTechniqueGrader\(\)/);
  // It draws no calculator of its own: the question's calculator, under the calculator policy.
  assert.doesNotMatch(component, /GraphingCalculatorPanel|AssignmentGraphingCalculator|resolveCalculatorPolicy/);
});

test('the registry calls the loader only inside the switched branch', () => {
  const registry = read('src/tools/toolRegistry.js');
  const uses = [...registry.matchAll(/calculatorTechniqueLoaders/g)].length;
  assert.equal(uses, 2, 'imported once, called once');
  assert.match(registry, /\(globalThis\.__CALCULATOR_TECHNIQUES__ \?\? CALCULATOR_TECHNIQUES\) \? calculatorTechniqueLoaders\(\) : null/);
});

test('the item reads the calculator\'s state at Check only once it has heard from this item\'s calculator', () => {
  // The bus answers with the last calculator opened (techniqueObserverBus.js
  // readTechniqueSnapshot), which may be another question's: the item asks only
  // after its own calculator has sent it something.
  const component = read('src/tools/calculatorTechnique/CalculatorTechnique.jsx');
  assert.match(component, /const heardRef = useRef\(false\);\s*useEffect\(\(\) => setTechniqueListener\(\(event\) => \{\s*heardRef\.current = true;/);
  const reads = component.split('\n').filter((line) => /readTechniqueSnapshot\(\)/.test(line));
  assert.equal(reads.length, 1);
  assert.match(reads[0], /const snapshot = heardRef\.current \? readTechniqueSnapshot\(\) : null;/);
});
