/*
 * THE FIRST LOAD IS JOINED (scripts/lib/firstLoadChunks.mjs), and joining makes
 * nobody download more.
 *
 * A student's Home came as 191 files that are always fetched together; joined,
 * they are about 33 KB gzip smaller. What must stay true: a student never gets
 * the teacher's file with a screen of their own, the stylesheets keep the order
 * they link in, and vite.config.js really asks for the join. That the saved
 * bytes stay saved is scripts/check-first-load-budget.mjs's to say, against
 * scripts/first-load-baseline.json: the last test holds those marks down.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from 'vite';
import { FIRST_LOAD_ROOTS, NAMED_BUT_NOT_USED, carriesStamp, filesImportingEachOther, joinFirstLoad, planFirstLoadChunks } from '../../scripts/lib/firstLoadChunks.mjs';
import { TEACHER_HOME_KEYS } from '../../scripts/lib/firstLoadBudget.mjs';
import { firstLoadGraph, repo } from './helpers/firstLoadGraph.mjs';

const ROOTS = { start: ['main'], home: ['App'], teacher: ['kit', 'Workspace'], teacherHome: ['TeacherHome'] };
const graphOf = (entries) => new Map(Object.entries(entries)
  .map(([id, [imports = [], dynamicImports = [], stamped = false]]) => [id, { imports, dynamicImports, stamped }]));
const GRAPH = graphOf({
  main: [['react', 'Dialog', 'words'], ['App']],
  react: [],
  Dialog: [['react', 'dialog.css', 'focus']],
  focus: [],
  'dialog.css': [],
  words: [],
  App: [['react', 'firestore', 'outbox', 'Badge', 'unused', 'loader', 'App.css']],
  firestore: [],
  outbox: [['firestore']],
  Badge: [['badge.css?inline']],
  'badge.css?inline': [],
  'App.css': [],
  unused: [],
  loader: [[], ['kit', 'Workspace', 'MathPath']],
  // A student's own screen, which plans with the module the teacher kit uses.
  MathPath: [['weeklyPlan', 'pathOnly']],
  pathOnly: [],
  kit: [['weeklyPlan', 'dialogs']],
  weeklyPlan: [],
  dialogs: [],
  Workspace: [['panels', 'live'], ['TeacherHome', 'NewView']],
  panels: [[], ['Hub']],
  // Opened from the teacher's workspace only: whoever is there has the teacher's file.
  Hub: [['dialogs']],
  live: [],
  TeacherHome: [['tiles', 'queue']],
  tiles: [],
  queue: [],
  // The new teacher view draws without TeacherHome and shares one part of it.
  NewView: [['queue']],
});

test('each arrival\'s always-loaded modules are joined, and only those', () => {
  const plan = planFirstLoadChunks(GRAPH, ROOTS, ['unused']);
  assert.deepEqual(Object.fromEntries([...plan].sort()), {
    dialogs: 'teacherSteady', firestore: 'homeSteady', focus: 'startSteady', live: 'teacherSteady', loader: 'home',
    outbox: 'homeSteady', panels: 'teacher', react: 'startSteady', tiles: 'teacherHomeSteady', words: 'startSteady',
  });
});

test('what a release always changes is kept apart from what it need not', () => {
  const plan = planFirstLoadChunks(graphOf({
    main: [['/node_modules/react', 'buildInfo', 'readsBuild', 'words', 'shell'], ['App']],
    '/node_modules/react': [],
    buildInfo: [[], [], true],
    readsBuild: [['buildInfo']],
    words: [['/node_modules/react']],
    // An import() writes the names of other files into the code that holds it.
    shell: [[], ['App']],
    App: [['/node_modules/firestore', '/functions/shared/rule', '/functions/shared/reads', 'model', 'usesShell']],
    '/node_modules/firestore': [['stubOfOurs']],
    stubOfOurs: [],
    '/functions/shared/rule': [['/functions/shared/fact']],
    '/functions/shared/fact': [],
    '/functions/shared/reads': [['model']],
    model: [['/functions/shared/fact']],
    usesShell: [['shell']],
  }), ROOTS);
  assert.deepEqual(Object.fromEntries(plan), {
    '/node_modules/react': 'startLibrary', buildInfo: 'start', readsBuild: 'start', words: 'startSteady', shell: 'start',
    '/node_modules/firestore': 'homeLibrary', stubOfOurs: 'homeLibrary',
    '/functions/shared/rule': 'homeShared', '/functions/shared/fact': 'homeShared', '/functions/shared/reads': 'homeSteady',
    model: 'homeSteady', usesShell: 'home',
  });
});

test('a shared rule a later screen loads too stays apart from Home\'s, so a release that edits it sends that file alone', () => {
  const shared = (name) => `/functions/shared/${name}`;
  const plan = planFirstLoadChunks(graphOf({
    main: [[shared('atSignIn')], ['App']],
    App: [[shared('homeOnly'), shared('both'), 'model', '/node_modules/firestore'], ['Later']],
    Later: [[shared('both'), shared('atSignIn'), 'model', '/node_modules/firestore']],
    [shared('homeOnly')]: [], [shared('both')]: [], [shared('atSignIn')]: [], model: [], '/node_modules/firestore': [],
  }), ROOTS);
  assert.deepEqual(Object.fromEntries(plan), {
    [shared('homeOnly')]: 'homeShared', [shared('atSignIn')]: 'startShared', model: 'homeSteady', '/node_modules/firestore': 'homeLibrary',
  });
});

test('the stamp is found by name and in a whole import.meta.env, not in one setting of it', () => {
  assert.equal(carriesStamp(readFileSync(path.join(repo, 'src/platform/runtime/buildInfo.js'), 'utf8')), true);
  assert.equal(carriesStamp('const env = import.meta.env;\nreturn env.DEV;'), true);
  assert.equal(carriesStamp('if (import.meta.env?.DEV) warn(); if (import.meta.env.PROD) go();'), false);
  assert.equal(carriesStamp(null), false);
});

test('a module a student\'s screen also uses is not joined into the teacher\'s file', () => {
  const plan = planFirstLoadChunks(GRAPH, ROOTS);
  assert.equal(plan.get('weeklyPlan'), undefined, 'My Math Path would bring the teacher\'s file with it');
  assert.equal(plan.get('pathOnly'), undefined, 'a screen opened later is not part of an arrival');
  assert.equal(plan.get('queue'), undefined, 'the new teacher view would bring the whole of TeacherHome with it');
});

test('no stylesheet is joined, nor a module that brings one', () => {
  const plan = planFirstLoadChunks(GRAPH, ROOTS);
  for (const id of ['dialog.css', 'Dialog', 'badge.css?inline', 'Badge', 'App.css']) assert.equal(plan.get(id), undefined, id);
});

test('a build without these screens joins nothing it does not hold', () => {
  assert.equal(planFirstLoadChunks(graphOf({ other: [['react']], react: [] }), ROOTS).size, 0);
});

test('every module named here is in the repository, and the roots are the ones the budget measures', () => {
  for (const file of [...Object.values(FIRST_LOAD_ROOTS).flat(), ...NAMED_BUT_NOT_USED]) {
    assert.ok(existsSync(path.join(repo, file)), `${file} is gone: name the module that took its place`);
  }
  assert.deepEqual([...FIRST_LOAD_ROOTS.teacher, ...FIRST_LOAD_ROOTS.teacherHome].sort(), [...TEACHER_HOME_KEYS].sort());
  // Named because Home's imports reach them: one they no longer reach needs no naming.
  const graph = firstLoadGraph();
  for (const file of NAMED_BUT_NOT_USED) assert.ok(graph.has(path.join(repo, file)), `${file} is not reached by Home any more: take it off NAMED_BUT_NOT_USED`);
});

test('a real build joins what it is told to and keeps the stylesheets in order', async () => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'mathmaster-join-'));
  try {
    const files = {
      'index.html': '<!doctype html><div id="root"></div><script type="module" src="/src/main.jsx"></script>',
      'src/main.jsx': "import './index.css';\nimport { a } from './a.js';\nimport { b } from './b.js';\nconsole.log(a, b);\nimport('./App.jsx');\nimport('./later.js');",
      'src/index.css': '.x { color: red }',
      'src/a.js': 'export const a = globalThis.a1 ?? "a";',
      'src/b.js': 'export const b = globalThis.b1 ?? "b";',
      'src/App.jsx': "import './App.css';\nimport { a } from './a.js';\nimport { c } from './c.js';\nimport { d } from './d.js';\nimport { styled } from './styled.js';\nconsole.log(a, c, d, styled);\nimport('./later.js');\nimport('./later2.js');",
      'src/App.css': '.x { color: blue }',
      'src/c.js': 'export const c = globalThis.c1 ?? "c";',
      'src/d.js': 'export const d = globalThis.d1 ?? "d";',
      'src/styled.js': "import './styled.css';\nexport const styled = globalThis.s1 ?? 's';",
      'src/styled.css': '.x { color: green }',
      // Each shares another part of Home, so the bundler alone gives every part a file of its own.
      'src/later.js': "import { c } from './c.js';\nimport { styled } from './styled.js';\nconsole.log(c, styled);",
      'src/later2.js': "import { d } from './d.js';\nimport { b } from './b.js';\nconsole.log(d, b);",
    };
    mkdirSync(path.join(root, 'src'));
    for (const [name, text] of Object.entries(files)) writeFileSync(path.join(root, name), text);
    const built = async (join) => {
      const { output } = await build({
        root, configFile: false, logLevel: 'silent', plugins: join ? [join.plugin] : [],
        build: { write: false, rolldownOptions: { output: join ? { codeSplitting: join.codeSplitting } : {} } },
      });
      const chunks = output.filter((item) => item.type === 'chunk');
      const holding = (file) => chunks.find((chunk) => chunk.moduleIds.some((id) => id.endsWith(`/src/${file}`)));
      return { chunks, holding, css: output.filter((item) => item.fileName.endsWith('.css')).map((item) => String(item.source)).sort() };
    };
    const apart = await built(null);
    const joined = await built(joinFirstLoad());
    assert.notEqual(apart.holding('c.js'), apart.holding('d.js'), 'the bundler alone keeps them apart, so the next line proves the join');
    assert.equal(joined.holding('c.js'), joined.holding('d.js'));
    assert.equal(joined.holding('c.js').name, 'homeSteady');
    assert.equal(joined.holding('b.js').name, 'startSteady');
    assert.ok(!joined.holding('styled.js').name.startsWith('home'));
    assert.deepEqual(joined.css, apart.css, 'every stylesheet is the file it was');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('files that import each other are found, however long the ring, and an ordinary bundle has none', () => {
  const chunk = (...imports) => ({ type: 'chunk', imports });
  assert.equal(filesImportingEachOther({ 'a.js': chunk('b.js', 'c.js'), 'b.js': chunk('c.js'), 'c.js': chunk(), 'a.css': { type: 'asset' } }), null);
  assert.deepEqual(filesImportingEachOther({ 'a.js': chunk('b.js'), 'b.js': chunk('c.js'), 'c.js': chunk('b.js') }), ['b.js', 'c.js', 'b.js']);
  assert.deepEqual(filesImportingEachOther({ 'a.js': chunk('b.js'), 'b.js': chunk('c.js'), 'c.js': chunk('a.js') }), ['a.js', 'b.js', 'c.js', 'a.js']);
  // An import() runs later: it makes no ring.
  assert.equal(filesImportingEachOther({ 'a.js': { type: 'chunk', imports: ['b.js'] }, 'b.js': { type: 'chunk', imports: [], dynamicImports: ['a.js'] } }), null);
});

test('a build stops when a module named as left out makes two files import each other', async () => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'mathmaster-join-'));
  try {
    const files = {
      'index.html': '<!doctype html><script type="module" src="/src/main.jsx"></script>',
      'src/main.jsx': "import('./App.jsx');",
      'src/App.jsx': "import { uses } from './uses.js';\nconsole.log(uses());",
      // Joined: uses.js and base.js. Between them, named.js, which imports from one and is imported by the other.
      'src/uses.js': "import { named } from './named.js';\nexport const uses = () => named(globalThis.x);",
      'src/named.js': "import { base } from './base.js';\nexport const named = (x) => base(x) + (globalThis.y ?? 1);",
      'src/base.js': 'export const base = (x) => (globalThis.z ?? 2) * x;',
    };
    mkdirSync(path.join(root, 'src'));
    for (const [name, text] of Object.entries(files)) writeFileSync(path.join(root, name), text);
    const built = (leftOut) => {
      const join = joinFirstLoad({ leftOut });
      return build({
        root, configFile: false, logLevel: 'silent', plugins: [join.plugin],
        build: { write: false, minify: false, rolldownOptions: { output: { codeSplitting: join.codeSplitting } } },
      });
    };
    await built([]);
    await assert.rejects(built(['src/named.js']), /import each other/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the production build and the production-built harnesses ask for the join', async () => {
  const at = (file) => path.join(repo, file).split(path.sep).join('/');
  const graph = new Map(Object.entries({
    'src/main.jsx': { importedIds: ['src/changing.js', 'src/steady.js'], dynamicallyImportedIds: ['src/App.jsx'] },
    'src/changing.js': { dynamicallyImportedIds: ['src/later.js'] },
    'src/App.jsx': { importedIds: ['src/home.js'] },
  }).map(([file, { importedIds = [], dynamicallyImportedIds = [] }]) => [at(file), { importedIds: importedIds.map(at), dynamicallyImportedIds: dynamicallyImportedIds.map(at) }]));
  const modules = [...graph.keys(), ...['src/steady.js', 'src/home.js', 'src/later.js'].map(at)];
  const teacherHarness = 'tests/browser/teacherWorkflow/vite.production.config.mjs';
  for (const file of ['vite.config.js', teacherHarness, 'tests/browser/harnessProduction.config.mjs']) {
    const { default: exported } = await import(`../../${file}`);
    const { plugins, build: options } = typeof exported === 'function' ? exported() : exported;
    const plugin = plugins.flat().find((each) => each?.name === 'mathmaster:join-first-load');
    assert.ok(plugin, `${file}: the plan is never made`);
    const { codeSplitting } = (options.rolldownOptions || options.rollupOptions).output;
    assert.equal(codeSplitting.groups.length, 1, file);
    assert.equal(codeSplitting.includeDependenciesRecursively, false, `${file}: a group would take in what its modules import, whatever arrival it is for`);
    // The two halves are one pair: the groups are the plan this plugin made.
    plugin.configResolved({ root: repo });
    plugin.buildEnd.call({ getModuleIds: () => modules, getModuleInfo: (id) => graph.get(id) || null });
    const [{ name }] = codeSplitting.groups;
    assert.equal(name(at('src/steady.js')), 'startSteady', file);
    assert.equal(name(at('src/home.js')), 'homeSteady', file);
    assert.equal(name(at('src/later.js')), null, file);
    // Its stand-in for Firestore would be in `start`, and wait there for a file that imports `start`.
    assert.equal(name(at('src/changing.js')), file === teacherHarness ? null : 'start', file);
  }
});

test('the budget\'s marks stay where the join put them', () => {
  const { paths, allowanceBytes } = JSON.parse(readFileSync(path.join(repo, 'scripts/first-load-baseline.json'), 'utf8'));
  // Scattered again, each Home is far more than the allowance over its mark.
  for (const [name, most] of Object.entries({ signIn: 134_200, studentHome: 630_500, teacherHome: 759_800 })) {
    assert.ok(paths[name].bytes <= most, `${name}'s mark went up to ${paths[name].bytes}: lower it again, or say here why it may not be`);
  }
  assert.equal(allowanceBytes, 8192);
});
