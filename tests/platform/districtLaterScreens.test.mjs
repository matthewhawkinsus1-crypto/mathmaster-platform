// DISTRICT-DEPENDENT SCREENS THAT ARE FETCHED LATER
// (src/platform/district/districtLaterScreens.js), and the first of them:
// AI assistance (the `aiAssist` switch; priorities, item 27).
//
// A district may decline AI-assisted authoring. With the switch off the
// server refuses the three callables that send a teacher's request to an
// outside AI service (tests/platform/districtFeatureGate.test.mjs runs
// them), and the screens do not offer them. This test holds the screens'
// half, and that the switch is ON for the current district, so nothing it
// sees changes.

import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { buildDistrictProfile, resolveDistrictProfile, DISTRICT_FEATURES, districtFeatureOn } from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_FEATURE_FUNCTIONS } from '../../functions/shared/districtFeatureGate.mjs';
import { LATER_DISTRICT_SCREENS, LATER_DISTRICT_SWITCHES, laterScreenOn } from '../../src/platform/district/districtLaterScreens.js';
import { CURRENT_DISTRICT_SWITCHES } from '../../src/platform/district/districtProfile.js';
import { executableSource } from './helpers/sourceContract.mjs';

const ROOT = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, ROOT), 'utf8');
const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

test('a later-loaded screen follows its switch, for the current district it is there, and an unknown screen is refused', () => {
  const current = resolveDistrictProfile();
  const plain = buildDistrictProfile('plain-district', {});
  assert.ok(Object.keys(LATER_DISTRICT_SCREENS).length >= 2);
  for (const [screen, feature] of Object.entries(LATER_DISTRICT_SCREENS)) {
    assert.ok(DISTRICT_FEATURES[feature], `${screen} names a real switch`);
    // Every screen the current district has today stays; a switch still off
    // for it (studentGoals, until the owner turns it on) keeps its screen away.
    const today = current.features[feature] === true;
    assert.equal(laterScreenOn(screen), today, today ? `${screen} exists for the current district: nothing it sees changes` : `${screen} is not offered while ${feature} is off`);
    assert.equal(laterScreenOn(screen, current), today);
    assert.equal(laterScreenOn(screen, plain), false, `${screen} is not offered to a district without ${feature}`);
    const only = buildDistrictProfile('one-switch', { features: { [feature]: true } });
    assert.equal(laterScreenOn(screen, only), true, `${screen} needs ${feature} and nothing else`);
  }
  assert.equal(laterScreenOn('teacher.authoring.aiBuild'), true, 'the AI screens the current district has stay');
  assert.equal(laterScreenOn('teacher.testItemAnalysis'), true, 'the item analysis is on for the current district');
  assert.equal(laterScreenOn('teacher.testItemAnalysis', plain), false, 'and for no other until its record turns it on');
  // Student goals (the owner's Q48): built switched off, so neither the student's card nor the teacher's view is
  // offered, fetched or asked of the server for any district until he turns it on.
  assert.equal(laterScreenOn('student.goals'), false, 'the goal card is off for the current district too');
  assert.equal(laterScreenOn('teacher.goals'), false, 'the teacher\'s Goals view is off for the current district too');
  assert.throws(() => laterScreenOn('teacher.authoring.aiBiuld'), /Unknown district screen/);
  assert.throws(() => laterScreenOn('teacher.discipline'), /Unknown district screen/, 'a first-load screen is not asked here');
});

test('the later screens\' copy of the switches is the district profile\'s, and with the first-load copy it holds every switch exactly once', () => {
  const profile = resolveDistrictProfile();
  const later = Object.keys(LATER_DISTRICT_SWITCHES);
  assert.deepEqual(LATER_DISTRICT_SWITCHES, Object.fromEntries(later.map((feature) => [feature, districtFeatureOn(feature, profile)])), 'change a switch in the profile data, then in the copy');
  assert.deepEqual([...Object.keys(CURRENT_DISTRICT_SWITCHES), ...later].sort(), Object.keys(DISTRICT_FEATURES).sort(), 'every switch is in one copy and no switch is in both');
  // Every later screen's switch is one this copy holds (in the other copy it would read as off here).
  Object.entries(LATER_DISTRICT_SCREENS).forEach(([screen, feature]) => assert.ok(later.includes(feature), `${screen} asks about ${feature}`));
});

test('AI assistance is a switch that needs no outside system of the district\'s, on for the current district and off for a new one', () => {
  assert.equal(DISTRICT_FEATURES.aiAssist.requires, null);
  assert.equal(districtFeatureOn('aiAssist'), true, 'on for the current district');
  assert.equal(districtFeatureOn('aiAssist', buildDistrictProfile('new-district', {})), false, 'a new district has it only when its profile says so');
  // A district with nothing else at all can have it.
  assert.equal(districtFeatureOn('aiAssist', buildDistrictProfile('ai-only', { features: { aiAssist: true } })), true);
  assert.deepEqual([...DISTRICT_FEATURE_FUNCTIONS.aiAssist].sort(), ['authorAssignmentWithAI', 'authorHonorsAssignmentWithGemini', 'repairAssignmentQuestionWithAI']);
});

// Each control that sends a request to MathMaster's AI: the file, the gate it
// reads, the screen id behind the gate, and the handler the control calls.
const AI_CONTROLS = [
  ['src/AssignmentIntakeBase.jsx', 'AI_BUILD_OFFERED', 'teacher.authoring.aiBuild', 'handleBuildInsideMathMaster'],
  ['src/AssignmentQuestionEditorBase.jsx', 'AI_REPAIR_OFFERED', 'teacher.authoring.aiRepair', 'repairWithMathMasterAi'],
  ['src/components/teacher/LessonPreflightModal.jsx', 'AI_BUILD_OFFERED', 'teacher.authoring.aiBuild', 'buildMissingPublishingPackageWithAi'],
  // The Honors builder has its own switch on top of the district's (honorsAiBuilderOff.test.mjs).
  ['src/components/teacher/LessonPreflightModal.jsx', 'HONORS_AI_BUILD_OFFERED', 'teacher.authoring.aiBuild', 'buildHonorsDepthWithAi'],
  ['src/components/teacher/LessonPreflightModal.jsx', 'AI_REPAIR_OFFERED', 'teacher.authoring.aiRepair', 'repairQuestionWithMathMasterAi'],
];

test('every control that sends a request to MathMaster\'s AI is drawn only when the district has AI assistance', () => {
  const service = executableSource(read('src/services/assignmentAiService.js'));
  for (const [path, gate, screen, handler] of AI_CONTROLS) {
    const source = executableSource(read(path));
    const answer = gate === 'HONORS_AI_BUILD_OFFERED' ? 'AI_BUILD_OFFERED' : gate;
    assert.match(service, new RegExp(`export const ${answer} = laterScreenOn\\('${escape(screen)}'\\);`), `${answer} is the district's answer for ${screen}`);
    if (answer !== gate) assert.match(service, new RegExp(`export const ${gate} = ${answer} && `), `${gate} is never offered where ${answer} is not`);
    assert.match(source, new RegExp(`import \\{[^}]*\\b${gate}\\b[^}]*\\} from '[./]+/services/assignmentAiService\\.js';`), `${path} reads ${gate} from the AI service`);
    assert.doesNotMatch(source, new RegExp(`(?:const|let|var)\\s+${gate}\\b`), `${path} does not answer ${gate} for itself`);
    // The one button that calls the handler opens inside the gate…
    assert.match(source, new RegExp(`\\{${gate} && \\(\\s*<button\\b[^<]*?onClick=\\{${handler}\\}`), `${path}: the control that calls ${handler} is inside ${gate}`);
    // …and nothing else reaches the handler: it is defined once and used once.
    assert.equal([...source.matchAll(new RegExp(`\\b${handler}\\b`, 'g'))].length, 2, `${path}: ${handler} is reached from its one gated control`);
  }
});

test('the browser calls the AI service from those handlers and nowhere else', () => {
  // If a new screen starts calling the service, it needs a gate and a line in AI_CONTROLS.
  const callers = { buildAssignmentWithAI: 0, repairQuestionWithAI: 0 };
  const handlersOf = { buildAssignmentWithAI: 3, repairQuestionWithAI: 2 };
  const walk = (dir) => readdirSync(new URL(`${dir}/`, ROOT), { withFileTypes: true }).flatMap((entry) => (
    entry.isDirectory() ? walk(`${dir}/${entry.name}`) : (/\.(?:js|jsx)$/.test(entry.name) ? [`${dir}/${entry.name}`] : [])
  ));
  const gated = new Set(AI_CONTROLS.map(([path]) => path));
  for (const path of walk('src')) {
    if (path === 'src/services/assignmentAiService.js') continue;
    const source = executableSource(read(path));
    for (const name of Object.keys(callers)) {
      const calls = [...source.matchAll(new RegExp(`\\b${name}\\(`, 'g'))].length;
      if (calls) assert.ok(gated.has(path), `${path} calls ${name}: gate its control on laterScreenOn and list it in AI_CONTROLS`);
      callers[name] += calls;
    }
  }
  assert.deepEqual(callers, handlersOf, 'one call per gated handler');
});

test('the later-screen gate adds nothing to a first load: it imports nothing, and one later-loaded module imports it', () => {
  // Measured with the production build (2026-12-10): imported by the three
  // screens directly, this module became a file of its own, and the lists of
  // later files that every first load carries grew by its name (about 15
  // bytes gzip on a teacher's Home, which has none to spare). Imported by the
  // AI service alone it is part of that file, and every first-load file is
  // byte for byte what it was. Before adding an importer: build, run
  // scripts/check-first-load-budget.mjs --report, and compare.
  const walk = (dir) => readdirSync(new URL(`${dir}/`, ROOT), { withFileTypes: true }).flatMap((entry) => (
    entry.isDirectory() ? walk(`${dir}/${entry.name}`) : (/\.(?:js|jsx)$/.test(entry.name) ? [`${dir}/${entry.name}`] : [])
  ));
  const importers = walk('src').filter((path) => /from\s*['"][^'"]*districtLaterScreens\.js['"]|import\(\s*['"][^'"]*districtLaterScreens\.js['"]\s*\)/.test(executableSource(read(path))));
  assert.deepEqual(importers.sort(), ['src/services/assignmentAiService.js']);
  // Neither gate imports anything at all.
  assert.doesNotMatch(executableSource(read('src/platform/district/districtLaterScreens.js')), /\bimport\b/);
  assert.doesNotMatch(executableSource(read('src/platform/district/districtProfile.js')), /\bimport\b/);
});
