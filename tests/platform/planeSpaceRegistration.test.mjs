/*
 * PLANE SPACE, REGISTERED — WITH THE SWITCH ON.
 *
 * The build constant is set before anything is imported (this file is its own
 * process). With it on, the tool is in every registry together, and its loader
 * (src/tools/planeSpace/planeSpaceToolLoader.js, kept out of toolRegistry.js so
 * that file's text names exactly what is mounted while off) is held to what the
 * registry gates hold every loader to: its draft persistence declared, the
 * shared grader imported by the component, live work reported.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.__PLANE_SPACE__ = true;

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const { TOOL_CATALOG, TOOL_CATALOG_IDS } = await import('../../src/tools/toolCatalog.js');
const { TOOL_CAPABILITIES } = await import('../../src/tools/toolCapabilities.js');
const { TOOL_STATE_PERSISTENCE, STUDENT_STATE_PERSISTENCE_MODES } = await import('../../src/tools/toolStatePersistence.js');
const { WORK_VIEW_INVENTORY } = await import('../../src/tools/workViewInventory.js');
const { WORK_VIEW_CERTIFICATION } = await import('../../src/tools/workViewCertificationManifest.js');
const { auditMobileToolProfiles, MOBILE_TOOL_PROFILES } = await import('../../src/platform/mobile/mobileToolProfiles.js');
const { QUESTION_WORK_SURFACES } = await import('../../functions/shared/questionValue.mjs');
const { validateToolQuestion } = await import('../../src/tools/toolSchemas.js');
const { GRADING_MANIFEST, REGISTRY_TOOL_IDS, GRADING_AUTHORITY } = await import('../../functions/shared/serverGrading/gradingManifest.mjs');
const { TOOL_GRADERS } = await import('../../functions/shared/serverGrading/toolGraders.mjs');
const { planeSpaceOn } = await import('../../functions/shared/learningDesignSwitches.mjs');

const TEKS = [{ framework: 'teks', code: 'A2.3B' }];
const BUILD_ITEM = Object.freeze({
  questionId: 'q-planes-build', type: 'planeSpace', toolId: 'planeSpace', mode: 'build', goal: 'onePoint', alignments: TEKS,
  prompt: 'Tilt the planes until all three meet in exactly one point.',
  startPlanes: [[0, 0, 1, -3], [0, 0, 1, 0], [0, 0, 1, 3]],
});
const TURN_ITEM = Object.freeze({
  questionId: 'q-planes-turn', type: 'planeSpace', toolId: 'planeSpace', mode: 'turn', alignments: TEKS,
  prompt: 'Turn the planes until each is a flat wall.',
  system: [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]],
});

test('on: the switch reads on, and the tool is in every registry together, for Algebra II', () => {
  assert.equal(planeSpaceOn(), true);
  assert.deepEqual(TOOL_CATALOG.planeSpace, { label: 'Plane Space', courses: ['Algebra II'] });
  assert.ok(TOOL_CATALOG_IDS.includes('planeSpace'));
  assert.equal(TOOL_CAPABILITIES.planeSpace.supportsAssessmentMode, false, 'never on a test');
  assert.equal(TOOL_CAPABILITIES.planeSpace.supportsSolutionReview, false, 'many builds are right: there is no one worked answer');
  assert.ok(REGISTRY_TOOL_IDS.includes('planeSpace'));
  assert.equal(GRADING_MANIFEST.planeSpace.kind, 'tool');
  assert.deepEqual(Object.keys(GRADING_MANIFEST.planeSpace.modes), ['build', 'turn']);
  assert.ok(Object.values(GRADING_MANIFEST.planeSpace.modes).every((mode) => mode.authority === GRADING_AUTHORITY.SHARED_SERVER));
  assert.equal(TOOL_GRADERS.planeSpace.toolId, 'planeSpace');
  assert.deepEqual(TOOL_GRADERS.planeSpace.problems || [], []);
  assert.ok(QUESTION_WORK_SURFACES.includes('planeSpace'));
});

test('on: the registries that must name every catalog tool, and no other, still agree', () => {
  assert.deepEqual(Object.keys(WORK_VIEW_INVENTORY).sort(), [...TOOL_CATALOG_IDS].sort());
  assert.deepEqual(Object.keys(WORK_VIEW_CERTIFICATION).sort(), [...TOOL_CATALOG_IDS].sort());
  // Exempt from the enlarged Work View, and it says why to a reader.
  assert.equal(WORK_VIEW_INVENTORY.planeSpace.status, 'exempt');
  assert.ok(WORK_VIEW_INVENTORY.planeSpace.reason.length > 20);
  assert.equal(WORK_VIEW_CERTIFICATION.planeSpace.status, 'exempt');
  const phones = auditMobileToolProfiles();
  assert.deepEqual([phones.missing, phones.extras, phones.invalid], [[], [], []]);
  assert.equal(MOBILE_TOOL_PROFILES.planeSpace.dragWithTapFallback, true, 'every drag is also a button');
});

test('on: well-formed items validate; malformed ones are refused with the reason', () => {
  assert.deepEqual(validateToolQuestion(BUILD_ITEM).errors, []);
  assert.deepEqual(validateToolQuestion(TURN_ITEM).errors, []);
  const refused = (item, pattern) => {
    const { errors } = validateToolQuestion(item);
    assert.ok(errors.some((error) => pattern.test(error)), `${pattern}: ${errors.join(' | ')}`);
  };
  refused({ ...BUILD_ITEM, mode: 'spin' }, /mode must be one of: build, turn/);
  refused({ ...BUILD_ITEM, goal: 'anything' }, /build goal must be one of/);
  refused({ ...BUILD_ITEM, startPlanes: [[0, 0, 0, 1], [0, 0, 1, 0], [0, 0, 1, 3]] }, /startPlanes must be three planes/);
  refused({ ...BUILD_ITEM, startPlanes: [[1, 0, 0, 1], [0, 1, 0, 1], [0, 0, 1, 1]] }, /already meet the goal/);
  refused({ ...BUILD_ITEM, goal: 'throughPoint' }, /throughPoint must be three whole numbers/);
  refused({ ...TURN_ITEM, system: [[1, 1, 1, 6], [2, 2, 2, 12], [1, 2, -1, 2]] }, /exactly one solution/);
  refused({ ...TURN_ITEM, system: [[2, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]] }, /whole-number solution/);
  refused({ ...TURN_ITEM, system: [[1, 0, 0, 9], [0, 1, 0, 2], [0, 0, 1, 3]] }, /inside the picture/);
  refused({ ...TURN_ITEM, system: [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]] }, /already solved/);
  refused({ ...TURN_ITEM, system: 'x + y + z = 6' }, /system must be three planes/);
});

test('on: the loader is held to what the registry gates hold every loader to', async () => {
  const { planeSpaceLoaders, planeSpaceLabSample } = await import('../../src/tools/planeSpace/planeSpaceToolLoader.js');
  assert.deepEqual(Object.keys(planeSpaceLoaders()), ['planeSpace']);
  const loaderSource = read('src/tools/planeSpace/planeSpaceToolLoader.js');
  const [, relative] = loaderSource.match(/planeSpace: \(\) => import\('\.\/([^']+)'\)/);
  assert.equal(relative, 'PlaneSpace.jsx');
  // Persistence (toolDraftPersistenceContract): declared, and the mounted file listed first.
  const persistence = TOOL_STATE_PERSISTENCE.planeSpace;
  assert.ok(STUDENT_STATE_PERSISTENCE_MODES.includes(persistence.studentStatePersistence));
  assert.equal(persistence.sources[0], `planeSpace/${relative}`);
  // Every useState in a mounted file is named with its reason (the same rule as the gate's).
  persistence.sources.forEach((source) => {
    const code = read(`src/tools/${source}`);
    const fields = [...code.matchAll(/const\s*\[\s*([A-Za-z0-9_$]+)\s*,\s*set[A-Za-z0-9_$]*\s*\]\s*=\s*useState\(/g)].map((match) => match[1]);
    fields.forEach((field) => assert.ok(persistence.transientState[field], `${source}: useState "${field}" has no declared reason`));
  });
  // Server grading coverage (serverGradingCoverageGate): the shared grader marks Check, live work reported.
  const component = read(`src/tools/planeSpace/${relative}`);
  assert.match(component, /serverGrading\/tools\/planeSpace\.mjs/);
  assert.match(component, /useReportToolWork\(/);
  assert.match(component, /gradeToolCheck\(planeSpaceGrader\(\)/);
  // The Math Tools Lab's sample is a question the schema accepts.
  assert.deepEqual(validateToolQuestion({ ...planeSpaceLabSample(), alignments: TEKS }).errors, []);
});

test('the registry calls the loader only inside the switched branch', () => {
  const registry = read('src/tools/toolRegistry.js');
  const uses = [...registry.matchAll(/planeSpaceLoaders/g)].length;
  assert.equal(uses, 2, 'imported once, called once');
  assert.match(registry, /\(globalThis\.__PLANE_SPACE__ \?\? PLANE_SPACE\) \? planeSpaceLoaders\(\) : null/);
});
