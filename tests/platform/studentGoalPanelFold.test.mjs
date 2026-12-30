// THE GOALS SCREENS ARE IN NO BUILD WITH GOALS OFF (the student's "My goal" panel, the goal-setting plan's slice E2, and
// the teacher's goal evidence page, slice E3), AND THE STUDENT'S IS NEVER A TEACHER'S TO DRAW.
//
// 1. ONE TRUE/FALSE. The build's constant (globalThis.__STUDENT_GOALS__), the later screens' copy of the switch
//    (LATER_DISTRICT_SWITCHES.studentGoals) and the district profile are equal: the constant is read from the profile.
// 2. THE FOLD. Off, every built file is byte for byte what it was before the panel (the slice's report carries the
//    comparison of the two whole builds). Held here: My Progress built both ways with the app's own settings, with none
//    of the panel in it off; and that everything reaching the panel sits in the consequent of a test of the constant.
// 3. WHO DRAWS IT. The host hands the panel its student only when it is neither a teacher's read-only view nor the
//    Path Simulator, so neither can call a student's function (in a browser: tests/browser/studentGoalPanel.mjs).
// 4. ITS CALLS. The service names three callables and no student.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { build, createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { districtFeatureOffIn } from '../../src/services/districtFeatureRefusal.js';
import { LATER_DISTRICT_SWITCHES } from '../../src/platform/district/districtLaterScreens.js';

const { parseAst } = createRequire(import.meta.url)('rolldown/parseAst');
const root = new URL('../../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');
const SLOT = 'src/components/student/goals/goalPanelSlot.js';
const PROGRESS = 'src/components/student/MyMathPathProgress.jsx';
const HOST = 'src/components/student/MyMathPathApp.jsx';
const DASHBOARD = 'src/TexasStandardsDashboard.jsx';

const walk = (node, visit, parents = []) => {
  if (!node || typeof node.type !== 'string') return;
  visit(node, parents);
  for (const value of Object.values(node)) {
    for (const child of Array.isArray(value) ? value : [value]) if (child && typeof child.type === 'string') walk(child, visit, [...parents, node]);
  }
};
const parse = (file) => parseAst(read(file), { lang: 'jsx', sourceType: 'module' });
const isSwitch = (node) => node?.type === 'MemberExpression' && node.object?.name === 'globalThis' && node.property?.name === '__STUDENT_GOALS__';
/** The conditions a consequent stands behind, first first: `a && b && c ? node : …` is [a, b, c]. */
const conditions = (node) => (node?.type === 'LogicalExpression' && node.operator === '&&' ? [...conditions(node.left), ...conditions(node.right)] : [node]);
const guardsOf = (parents, node) => parents.flatMap((parent, index) => (
  parent.type === 'ConditionalExpression' && (parents[index + 1] ?? node) === parent.consequent ? [conditions(parent.test)] : []));
const folded = (parents, node) => guardsOf(parents, node).some(([first]) => isSwitch(first));

test('one true/false: the build constant, the later screens\' copy and the district profile are equal, and off as shipped', async () => {
  const { default: config } = await import('../../vite.config.js');
  const { define } = await config({ command: 'build', mode: 'production' });
  const inProfile = resolveDistrictProfile().features.studentGoals === true;
  assert.equal(define['globalThis.__STUDENT_GOALS__'], JSON.stringify(inProfile));
  assert.equal(LATER_DISTRICT_SWITCHES.studentGoals, inProfile);
  assert.match(read('vite.config.js'), /'globalThis\.__STUDENT_GOALS__': JSON\.stringify\(currentDistrictFeatures\(\)\.studentGoals === true\),/, 'read from the profile, never typed');
  assert.equal(inProfile, false, 'turning student goals on is the owner\'s decision, by number');
});

/** One screen built with the app's own settings, goals on or off: its code. */
const built = async ({ entry, goals, plugins = [] }) => {
  const { default: config } = await import('../../vite.config.js');
  const app = await config({ command: 'build', mode: 'production' });
  // All the app's own settings but one: how the app's first load is joined into files. This is one screen in one file,
  // with no first load, and a build of one entry refuses that setting.
  const { output: { codeSplitting, ...files }, ...options } = app.build.rolldownOptions;
  assert.ok(codeSplitting && options.treeshake, 'the setting left out, and the one the goals modules are dropped by');
  const { output } = await build({
    configFile: false, root: fileURLToPath(root), logLevel: 'silent', resolve: app.resolve, plugins,
    define: { ...app.define, 'globalThis.__STUDENT_GOALS__': JSON.stringify(goals) },
    build: { write: false, minify: true, lib: { entry: fileURLToPath(new URL(entry, root)), formats: ['es'], fileName: 'screen' },
      rolldownOptions: { ...options, output: files, external: (id) => /^(?:react|firebase)/.test(id) } },
  }).then((result) => (Array.isArray(result) ? result[0] : result));
  return output.map((file) => file.code || '').join('\n');
};

test('built with goals off, My Progress is exactly what it is without the panel; with goals on, the panel is in it', async () => {
  // Without the panel: the same screen with the slot's import and the fold's first half taken out of its source.
  const without = { name: 'no-goal-panel', enforce: 'pre', transform: (code, id) => {
    if (!id.endsWith(PROGRESS)) return null;
    const plain = code.replace(/^import \{ GoalPanelSlot \}.*\n/m, '').replace(/\{globalThis\.__STUDENT_GOALS__[\s\S]*?<\/>\s*: (<GrowthCard [^\n]*\/>)\}/, '$1');
    assert.doesNotMatch(plain.replace(/^\/\/.*$/gm, ''), /GoalPanel|STUDENT_GOALS|myGoal/, 'the panel is out of the source');
    return plain;
  } };
  const off = await built({ entry: PROGRESS, goals: false });
  assert.equal(off, await built({ entry: PROGRESS, goals: false, plugins: [without] }));
  const on = await built({ entry: PROGRESS, goals: true });
  assert.ok(on.includes('Set my goal') && on.includes('getMyGoal'), 'the panel and its calls');
  assert.doesNotMatch(off, /Set my goal|getMyGoal|feelStuck/);
});

test('built with goals off, the Standards dashboard is exactly what it is without the evidence page; with goals on, the page is in it', async () => {
  const without = { name: 'no-goals-page', enforce: 'pre', transform: (code, id) => {
    if (!id.endsWith(DASHBOARD)) return null;
    const plain = code
      .replace(/^import .*(?:GoalEvidencePage\.jsx|goalEvidenceModel\.js|goalEvidenceService\.js)';\n/gm, '')
      .replace(/  if \(globalThis\.__STUDENT_GOALS__ && view === 'goals'\) \{\n[^\n]*\n  \}\n/, '')
      .replace(/\(globalThis\.__STUDENT_GOALS__ && [^\n]*? : viewButtons\)\.map/, 'viewButtons.map');
    assert.doesNotMatch(plain.replace(/^\s*\/\/.*$/gm, ''), /[gG]oal/, 'the page is out of the source');
    return plain;
  } };
  const off = await built({ entry: DASHBOARD, goals: false });
  assert.equal(off, await built({ entry: DASHBOARD, goals: false, plugins: [without] }));
  const on = await built({ entry: DASHBOARD, goals: true });
  assert.ok(on.includes('getGoalEvidenceReport') && on.includes('Print or save as PDF'), 'the page and its call');
  assert.doesNotMatch(off, /getGoalEvidenceReport|goal-evidence|T-TESS|my appraisal/);
});

test('the dashboard reaches the page only inside a test of the constant, for the teacher\'s own classes', () => {
  const source = read(DASHBOARD);
  const uses = [];
  walk(parse(DASHBOARD), (node, parents) => {
    if (['Identifier', 'JSXIdentifier'].includes(node.type) && ['GoalEvidencePage', 'classesOfTeacher', 'signedInEmail'].includes(node.name) && !parents.some((parent) => parent.type === 'ImportDeclaration')) {
      uses.push(node.name);
      assert.ok(parents.some((parent) => ['IfStatement', 'ConditionalExpression'].includes(parent.type) && isSwitch(conditions(parent.test)[0])), `${node.name} is inside the fold`);
    }
  });
  assert.deepEqual(uses.sort(), ['GoalEvidencePage', 'classesOfTeacher', 'classesOfTeacher', 'signedInEmail', 'signedInEmail']);
  assert.match(source, /classes=\{classesOfTeacher\(classOptions, signedInEmail\(\)\)\}/, 'the page is handed those classes only');
  assert.match(source, /__STUDENT_GOALS__ && classesOfTeacher\(classOptions, signedInEmail\(\)\)\.length \? \[\.\.\.viewButtons, \['goals', 'Goals'\]\] : viewButtons\)/, 'and the button is there only when there is one');
});

test('everything that reaches the panel is inside the fold', () => {
  let uses = 0;
  walk(parse(PROGRESS), (node, parents) => {
    if (!['JSXIdentifier', 'Identifier'].includes(node.type)) return;
    if (node.name === 'GoalPanelSlot' && !parents.some((parent) => parent.type === 'ImportDeclaration')) {
      uses += 1;
      assert.ok(folded(parents, node), 'My Progress draws it only inside the fold');
    }
    // Read in the test itself (`switch && arguments[0].myGoal ? …`) or in its consequent.
    if (node.name === 'arguments') assert.ok(parents.some((parent) => parent.type === 'ConditionalExpression' && isSwitch(conditions(parent.test)[0])), 'the prop is read only inside the fold');
  });
  assert.equal(uses, 1);

  const files = (dir) => readdirSync(new URL(`${dir}/`, root), { withFileTypes: true }).flatMap((entry) => (
    entry.isDirectory() ? files(`${dir}/${entry.name}`) : /\.(js|jsx)$/.test(entry.name) ? [`${dir}/${entry.name}`] : []));
  const importers = (name) => files('src').filter((file) => new RegExp(`(?:from|import\\()\\s*'[^']*${name}'`).test(read(file))).sort();
  assert.deepEqual(importers('goalPanelSlot\\.js'), [PROGRESS]);
  assert.deepEqual(importers('MyGoalPanel\\.jsx'), [SLOT]);
  assert.deepEqual(importers('studentGoalService\\.js'), ['src/components/student/goals/MyGoalPanel.jsx']);
  assert.deepEqual(importers('studentGoalModel\\.js'), ['src/components/student/goals/MyGoalPanel.jsx']);
  // The three small things the panel keeps its own copy of (studentGoalModel.js says why): imported, each is bytes in
  // every first load. That each copy is right: studentGoalPanel.test.mjs, and the service test below.
  for (const file of ['src/platform/student/studentGoalModel.js', 'src/services/studentGoalService.js', 'src/components/student/goals/MyGoalPanel.jsx', SLOT]) {
    assert.doesNotMatch(read(file).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, ''), /districtFeatureRefusal|masteryStatusRank|WEEK_TIME_ZONE/, file);
  }
  assert.deepEqual(importers('GoalEvidencePage\\.jsx'), [DASHBOARD]);
  assert.deepEqual(importers('goalEvidenceService\\.js'), [DASHBOARD, 'src/components/teacher/goals/GoalEvidencePage.jsx']);
  assert.deepEqual(importers('goalEvidenceModel\\.js'), [DASHBOARD, 'src/components/teacher/goals/GoalEvidencePage.jsx']);
});

test('the host hands the panel its student only as the signed-in student: never read-only, never the simulator', () => {
  const handed = [];
  walk(parse(HOST), (node, parents) => {
    if (node.type === 'Property' && node.key?.name === 'myGoal') handed.push({ node, parents });
  });
  assert.equal(handed.length, 1);
  const [{ node, parents }] = handed;
  const source = read(HOST);
  const [guard] = guardsOf(parents, node).filter(([first]) => isSwitch(first));
  assert.ok(guard, 'inside the fold');
  assert.deepEqual(guard.slice(1).map((part) => source.slice(part.start, part.end)), ['!readOnly', '!sessionProvider']);
});

test('the service calls the three student functions, naming no student; a district without goals is asked once a session, for each student', async () => {
  const calls = [];
  let answer = null;
  globalThis.__goalServiceTest = { call: (name, data) => { calls.push([name, data]); return answer(name); } };
  const stub = 'virtual:goal-service-firebase';
  const server = await createServer({
    configFile: false, root: fileURLToPath(root), server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'silent',
    optimizeDeps: { noDiscovery: true, include: [] }, ssr: { noExternal: ['firebase'] },
    plugins: [{
      name: 'firebase-stand-in', enforce: 'pre',
      resolveId: (id) => (id === 'firebase/functions' || id === '../firebase.js' ? stub : null),
      load: (id) => (id === stub ? 'export const functions = null;\nexport const httpsCallable = (_functions, name) => (data) => globalThis.__goalServiceTest.call(name, data);' : null),
    }],
  });
  try {
    const service = await server.ssrLoadModule('/src/services/studentGoalService.js');
    answer = async (name) => ({ data: name === 'setMyGoal' ? { success: true, goal: { id: 'g' } } : { success: true, active: null, past: [] } });
    assert.deepEqual((await service.fetchMyGoals('s1')).past, []);
    await service.fetchGoalSuggestions();
    assert.deepEqual(await service.setMyGoal({ standard: 'A.3C' }), { id: 'g' });
    assert.deepEqual(calls, [['getMyGoal', {}], ['suggestMyGoals', {}], ['setMyGoal', { standard: 'A.3C' }]]);

    calls.length = 0;
    const off = Object.assign(new Error('off'), { code: 'functions/failed-precondition', details: { districtFeatureOff: 'studentGoals' } });
    assert.equal(districtFeatureOffIn(off), 'studentGoals', 'a refusal as districtFeatureRefusal.js reads it');
    answer = async () => { throw off; };
    assert.equal(await service.fetchMyGoals('s1'), null);
    assert.equal(await service.fetchMyGoals('s1'), null);
    assert.equal(calls.length, 1, 'remembered');
    assert.equal(await service.fetchMyGoals('s2'), null);
    assert.equal(calls.length, 2, 'the next student on the device is asked for themselves');
    const dropped = Object.assign(new Error('internal'), { code: 'functions/internal' });
    answer = async () => { throw dropped; };
    await assert.rejects(service.fetchMyGoals('s3'), dropped, 'a failure is not taken for "no goals"');
    answer = async () => ({ data: { active: null, past: [] } });
    assert.ok(await service.fetchMyGoals('s3'), 'and is not remembered');
  } finally {
    await server.close();
    delete globalThis.__goalServiceTest;
  }
});
