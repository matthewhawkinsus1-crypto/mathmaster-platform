// THE GOAL CYCLE SCREENS ARE IN NO BUILD WITH THE SWITCH OFF (the student's cycle goal panel and the teacher's class
// cycle screen), AND NOTHING OUTSIDE THE GOALS FOLD REACHES THEM.
//
// 1. ONE TRUE/FALSE. The build's constant (globalThis.__GOAL_CYCLES__) is student goals AND the server's own switch
//    (functions/shared/goalCycles.mjs GOAL_CYCLES), read, never typed; off as shipped.
// 2. THE FOLD. With student goals on and cycles off, My Progress and the Standards dashboard build to exactly what
//    they are with the cycle screens taken out of the source; with cycles on, the screens and their calls are there.
// 3. WHO REACHES THEM. Only the earlier goals' own slot and page, each inside a test of the constant.
// First loads with the switch on: tests/platform/goalCycleScreensFirstLoad.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { build } from 'vite';
import { fileURLToPath } from 'node:url';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { GOAL_CYCLES } from '../../functions/shared/goalCycles.mjs';

const root = new URL('../../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');
const SLOT = 'src/components/student/goals/goalPanelSlot.js';
const PAGE = 'src/components/teacher/goals/GoalEvidencePage.jsx';
const PROGRESS = 'src/components/student/MyMathPathProgress.jsx';
const DASHBOARD = 'src/TexasStandardsDashboard.jsx';
const STUDENT_CALLS = /getMyGoalCycle|setMyCycleGoal|reflectOnMyGoal/;
const TEACHER_CALLS = /getClassGoalCycle|saveClassGoalCycle|getClassGoalProgress|conferOnClassGoal/;

test('one true/false: the build constant is student goals and the server\'s own switch, and off as shipped', async () => {
  const { default: config } = await import('../../vite.config.js');
  const { define } = await config({ command: 'build', mode: 'production' });
  const on = resolveDistrictProfile().features.studentGoals === true && GOAL_CYCLES.on === true;
  assert.equal(define['globalThis.__GOAL_CYCLES__'], JSON.stringify(on));
  assert.match(read('vite.config.js'), /'globalThis\.__GOAL_CYCLES__': JSON\.stringify\(currentDistrictFeatures\(\)\.studentGoals === true && GOAL_CYCLES\.on === true\),/, 'read from the switches, never typed');
  assert.equal(GOAL_CYCLES.on, false, 'turning goal cycles on is the owner\'s decision');
  assert.equal(on, false);
});

/** One screen built with the app's own settings, student goals on, cycles on or off: its code. */
const built = async ({ entry, cycles, plugins = [] }) => {
  const { default: config } = await import('../../vite.config.js');
  const app = await config({ command: 'build', mode: 'production' });
  const { output } = await build({
    configFile: false, root: fileURLToPath(root), logLevel: 'silent', resolve: app.resolve, plugins,
    define: { ...app.define, 'globalThis.__STUDENT_GOALS__': 'true', 'globalThis.__GOAL_CYCLES__': JSON.stringify(cycles) },
    build: { write: false, minify: true, lib: { entry: fileURLToPath(new URL(entry, root)), formats: ['es'], fileName: 'screen' },
      rolldownOptions: { ...app.build.rolldownOptions, external: (id) => /^(?:react|firebase)/.test(id) } },
  }).then((result) => (Array.isArray(result) ? result[0] : result));
  return output.map((file) => file.code || '').join('\n');
};
/** The source of one file with the cycle screen taken out: its import, and the choice put back to the earlier screen. */
const without = (file, edit) => ({ name: 'no-goal-cycles', enforce: 'pre', transform: (code, id) => {
  if (!id.endsWith(file)) return null;
  const plain = edit(code);
  assert.doesNotMatch(plain.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, ''), /GOAL_CYCLES|CycleGoal|GoalCycle/, `${file}: the cycle screen is out of the source`);
  return plain;
} });

test('with cycles off, My Progress is exactly what it is without the cycle panel; with cycles on, the panel and its calls are in it', async () => {
  const plain = without(SLOT, (code) => code
    .replace(/^import MyCycleGoalPanel from '\.\/MyCycleGoalPanel\.jsx';\n/m, '')
    .replace('createElement(globalThis.__GOAL_CYCLES__ ? MyCycleGoalPanel : MyGoalPanel,', 'createElement(MyGoalPanel,'));
  const off = await built({ entry: PROGRESS, cycles: false });
  assert.equal(off, await built({ entry: PROGRESS, cycles: false, plugins: [plain] }));
  assert.doesNotMatch(off, STUDENT_CALLS);
  assert.doesNotMatch(off, /Look back on my goal|Goal cycle|what kind of goal/);
  assert.ok(off.includes('getMyGoal') && off.includes('Set my goal'), 'the earlier panel is there, as it was');
  const on = await built({ entry: PROGRESS, cycles: true });
  for (const call of ['getMyGoalCycle', 'setMyCycleGoal', 'reflectOnMyGoal', 'Look back on my goal']) assert.ok(on.includes(call), call);
  assert.doesNotMatch(on, /"setMyGoal"|suggestMyGoals/, 'with cycles on the earlier panel is not built: a class has one way to set goals');
});

test('with cycles off, the Standards dashboard is exactly what it is without the cycle screen; with cycles on, the screen and its calls are in it', async () => {
  const plain = without(PAGE, (code) => code
    .replace(/^import ClassGoalCycle from '\.\/ClassGoalCycle\.jsx';\n/m, '')
    .replace(/\{\/\* In a build with goal cycles on[\s\S]*?\*\/\}\n/, '')
    .replace(/\{chosen && \(globalThis\.__GOAL_CYCLES__\n\s*\? <ClassGoalCycle [^\n]*\n\s*: (<ClassGoals [^\n]*\/>)\)\}/, '{chosen && $1}'));
  const off = await built({ entry: DASHBOARD, cycles: false });
  assert.equal(off, await built({ entry: DASHBOARD, cycles: false, plugins: [plain] }));
  assert.doesNotMatch(off, TEACHER_CALLS);
  assert.doesNotMatch(off, /Start a goal cycle|Save the conference|goal-cycle-copy/);
  assert.ok(off.includes('getGoalEvidenceReport'), 'the earlier report is there, as it was');
  const on = await built({ entry: DASHBOARD, cycles: true });
  for (const call of ['getClassGoalCycle', 'saveClassGoalCycle', 'getClassGoalProgress', 'conferOnClassGoal', 'Start a goal cycle', 'Print or save as PDF', 'Save as text']) assert.ok(on.includes(call), call);
});

test('only the earlier goals\' slot and page reach the cycle screens, each by the constant; the screens import no first-load file of their own', () => {
  const files = (dir) => readdirSync(new URL(`${dir}/`, root), { withFileTypes: true }).flatMap((entry) => (
    entry.isDirectory() ? files(`${dir}/${entry.name}`) : /\.(js|jsx)$/.test(entry.name) ? [`${dir}/${entry.name}`] : []));
  const sources = files('src');
  const importers = (name) => sources.filter((file) => new RegExp(`(?:from|import\\()\\s*'[^']*${name}'`).test(read(file))).sort();
  const STUDENT = 'src/components/student/goals';
  const TEACHER = 'src/components/teacher/goals';
  assert.deepEqual(importers('MyCycleGoalPanel\\.jsx'), [SLOT]);
  assert.deepEqual(importers('cycleGoalModel\\.js'), [`${STUDENT}/MyCycleGoalPanel.jsx`]);
  assert.deepEqual(importers('cycleGoalService\\.js'), [`${STUDENT}/MyCycleGoalPanel.jsx`]);
  assert.deepEqual(importers('ClassGoalCycle\\.jsx'), [PAGE]);
  assert.deepEqual(importers('goalCycleModel\\.js'), [`${TEACHER}/ClassGoalCycle.jsx`]);
  assert.deepEqual(importers('goalCycleService\\.js'), [`${TEACHER}/ClassGoalCycle.jsx`]);
  // The record's rule is the teacher's screen's only: a file the student's panel also imported would become a file of
  // its own, named by a first load (the panel keeps its own copy of two sentences; cycleGoalModel.test.mjs holds them equal).
  assert.deepEqual(importers('goalCycleRecord\\.mjs'), [`${TEACHER}/ClassGoalCycle.jsx`, `${TEACHER}/goalCycleModel.js`]);
  // The constant is read in two places, each choosing between the cycle screen and the earlier one.
  const readers = sources.filter((file) => /globalThis\.__GOAL_CYCLES__/.test(read(file).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, ''))).sort();
  assert.deepEqual(readers, [SLOT, PAGE].sort());
  assert.match(read(SLOT), /createElement\(globalThis\.__GOAL_CYCLES__ \? MyCycleGoalPanel : MyGoalPanel,/);
  assert.match(read(PAGE), /\{chosen && \(globalThis\.__GOAL_CYCLES__\n\s*\? <ClassGoalCycle /);
  // What the cycle screens import from outside the goals folders: the earlier goal panel's own words and error words,
  // the skill labels, the record's rule, React and Firebase. Nothing else, so no first-load file gains a name.
  const outside = [`${STUDENT}/MyCycleGoalPanel.jsx`, `${STUDENT}/cycleGoalModel.js`, `${STUDENT}/cycleGoalService.js`, `${TEACHER}/ClassGoalCycle.jsx`, `${TEACHER}/goalCycleModel.js`, `${TEACHER}/goalCycleService.js`]
    .flatMap((file) => [...read(file).matchAll(/from '([^']+)'/g)].map((found) => found[1]))
    .filter((name) => !name.startsWith('./'));
  assert.deepEqual([...new Set(outside)].sort(), [
    '../../../../functions/shared/goalCycleRecord.mjs', '../../../firebase.js', '../../../platform/path/skillLabels.js', '../../../platform/student/studentErrorWords.js',
    '../../../platform/student/studentGoalModel.js', 'firebase/functions', 'react', 'react-dom',
  ]);
});
