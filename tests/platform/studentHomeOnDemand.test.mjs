// TODAY'S HOME AND THE FIRST LOAD (the student view build, after slice 4).
//
// With NEW_STUDENT_VIEW off, App.jsx draws today's Home from the first load,
// and the build is main's, file for file. With it on, a student in the new
// view never sees today's Home, so App.jsx's import of it becomes an on-demand
// pair (scripts/lib/studentHomeOnDemand.mjs): only the Home that is drawn is
// fetched, asked for as soon as sign-in names the student.
// (The other swaps of the same kind: studentHomeFirstLoad.test.mjs.)
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { installMinimalDom } from './helpers/minimalDom.mjs';
import { firstLoadGraph, repo } from './helpers/firstLoadGraph.mjs';
import { NEW_STUDENT_VIEW_ON_DEMAND, STUDENT_HOME_ON_DEMAND } from '../../scripts/lib/studentHomeOnDemand.mjs';
import { NEW_STUDENT_VIEW } from '../../src/platform/student/newStudentViewSwitch.js';
import { newStudentViewStorageKey } from '../../src/platform/student/nextView/studentViewPreference.js';
import viteConfig from '../../vite.config.js';

const read = (file) => readFileSync(path.join(repo, file), 'utf8');
const TODAY = path.join(repo, 'src/components/student/StudentDashboardView.jsx');

test('switch on as shipped: the build swaps App.jsx\'s Home for the one fetched on demand', async () => {
  assert.equal(NEW_STUDENT_VIEW, true);
  const { resolve } = await viteConfig({ command: 'build', mode: 'production' });
  assert.equal(resolve.alias.filter(({ find }) => NEW_STUDENT_VIEW_ON_DEMAND.some((swap) => String(swap.find) === String(find))).length, NEW_STUDENT_VIEW_ON_DEMAND.length);
  assert.match(read('vite.config.js'), /^\s*\.\.\.\(NEW_STUDENT_VIEW \? NEW_STUDENT_VIEW_ON_DEMAND : \[\]\),$/m, 'the swap follows the one switch');
  assert.equal(firstLoadGraph().get(TODAY), path.join(repo, 'src/App.jsx'), 'only App.jsx brings it');
});

test('switch on: the swap takes App.jsx\'s import and no other, so nothing in the first load reaches today\'s Home', () => {
  const spelled = [];
  const visit = (dir) => readdirSync(path.join(repo, dir), { withFileTypes: true }).forEach((entry) => {
    const file = `${dir}/${entry.name}`;
    if (entry.isDirectory()) visit(file);
    else if (/\.jsx?$/.test(entry.name)) {
      for (const [, specifier] of read(file).matchAll(/(?:from\s+|import\()['"]([^'"]*\/StudentDashboardView\.jsx)['"]/g)) spelled.push([file, STUDENT_HOME_ON_DEMAND.find.test(specifier)]);
    }
  });
  visit('src');
  assert.deepEqual(spelled.sort(), [
    ['src/App.jsx', true],
    ['src/app/lazyScreens.js', false], // the import() itself: swapped, it would load itself for ever
    ['src/components/teacher/SimulatedStudentExperience.jsx', false], // a teacher's preview draws today's Home
  ]);
  const imports = [...read(path.relative(repo, STUDENT_HOME_ON_DEMAND.replacement)).matchAll(/from '([^']+)'/g)].map((match) => match[1]);
  assert.deepEqual(imports, ['../../lazyScreens.js'], 'what stands in for it brings only a file the first load has');
});

test('every config that turns the switch on makes every swap too', async () => {
  const dir = path.join(repo, 'tests/browser');
  const configs = readdirSync(dir, { recursive: true }).filter((file) => /vite\.config\.m?js$/.test(file))
    .filter((file) => /'globalThis\.__NEW_STUDENT_VIEW__': *'true'/.test(readFileSync(path.join(dir, file), 'utf8')));
  assert.ok(configs.length > 0);
  for (const file of configs) {
    const { default: config } = await import(pathToFileURL(path.join(dir, file)));
    for (const swap of NEW_STUDENT_VIEW_ON_DEMAND) assert.equal(config.resolve.alias.filter(({ find }) => String(find) === String(swap.find)).length, 1, `${file}: ${swap.find}`);
    assert.ok(config.resolve.alias.length > 1, `${file} keeps the harness's own`);
  }
});

test('the plain harness serves both views: a page without the switch gets today\'s file for every swap', async () => {
  const { default: config } = await import(pathToFileURL(path.join(repo, 'tests/browser/teacherWorkflow/vite.config.mjs')));
  assert.equal(config.define['globalThis.__NEW_STUDENT_VIEW__'], undefined, 'each page says which view it is');
  for (const swap of NEW_STUDENT_VIEW_ON_DEMAND) {
    const [mine, ...more] = config.resolve.alias.filter(({ find }) => String(find) === String(swap.find));
    assert.equal(more.length, 0);
    const code = readFileSync(mine.replacement, 'utf8');
    const today = String(swap.find).match(/[A-Za-z]+(?=\\\.jsx)/)[0];
    assert.match(code, new RegExp(`/${today}\\.jsx'`), `${swap.find}: today's file is there`);
    assert.ok(code.includes(`/${path.basename(swap.replacement)}'`), `${swap.find}: and the on-demand one`);
    assert.match(code, /globalThis\.__NEW_STUDENT_VIEW__ \? onDemand : today;/i, `${swap.find}: the page's switch decides`);
  }
});

const saved = new Map();
const localStorage = { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, String(value)), removeItem: (key) => saved.delete(key) };
const asked = [];
// Files that cannot be fetched, by name.
const missing = new Set();
let server;
let restoreDom;
let React;
let createRoot;
test.before(async () => {
  const { createServer } = await import('vite');
  server = await createServer({
    root: repo, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null },
    plugins: [{
      // The two Homes, as names: what matters here is which one is asked for.
      name: 'two-homes', enforce: 'pre',
      load: (id) => {
        const [, name] = /\/(StudentDashboardView|StudentNextHome|StudentAssignmentsCenter|StudentFrameChrome)\.jsx?$/.exec(id) || [];
        if (missing.has(name)) return `throw new TypeError('Failed to fetch dynamically imported module: ${name}');`;
        return /Home|Dashboard/.test(name) ? `import { createElement } from 'react'; globalThis.__homesAskedFor.push('${name}'); export default (props) => createElement('p', null, '${name} ' + props.dashboard + (props.recommended?.pacing || ''));` : null;
      },
    }],
  });
  restoreDom = installMinimalDom({ localStorage });
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true, __NEW_STUDENT_VIEW__: true, __homesAskedFor: asked });
  React = (await import('react')).default;
  ({ createRoot } = await import('react-dom/client'));
});
test.after(async () => { restoreDom?.(); await server?.close(); delete globalThis.__NEW_STUDENT_VIEW__; delete globalThis.__homesAskedFor; });
const settle = () => React.act(async () => { await new Promise((resolve) => setTimeout(resolve, 60)); });

for (const [what, optedIn, frame, expected] of [
  ['a device sent back to today\'s view is given today\'s Home, and never fetches the new one', false, false, 'StudentDashboardView'],
  ['any other device is given the new Home, and never fetches today\'s', true, true, 'StudentNextHome'],
]) {
  test(`${what}; its code is asked for before Home is drawn`, async () => {
    server.moduleGraph.invalidateAll();
    asked.length = 0;
    const studentId = `student-${optedIn}`;
    if (!optedIn) saved.set(newStudentViewStorageKey(studentId), 'off');
    if (frame) document.documentElement.dataset.studentView = 'new'; else delete document.documentElement.dataset.studentView;
    const { default: Home } = await server.ssrLoadModule('/src/app/student/next/studentHomeOnDemand.js');
    assert.deepEqual(asked, [], 'importing it loads neither');
    await Home.prefetchFor(studentId);
    assert.deepEqual(asked, [expected]);

    const container = document.createElement('div');
    document.body.appendChild(container);
    const reactRoot = createRoot(container);
    await React.act(async () => { reactRoot.render(React.createElement(Home, { dashboard: 'week', recommended: { pacing: null }, next: { student: { id: studentId }, forToday: () => ({ pacing: ', its pacing' }) } })); });
    // Its code was here: no "Opening Home…" on the way.
    assert.equal(container.textContent, `${expected} week${optedIn ? '' : ', its pacing'}`, 'and today\'s has what only it reads (next.forToday)');
    await settle();
    assert.deepEqual(asked, [expected], 'the other Home was not fetched');
    await React.act(async () => { reactRoot.unmount(); });
  });
}

test('a device someone opted in on asks for the new Home as soon as the app\'s file runs, and any other for neither', async () => {
  for (const [keys, expected] of [[[], []], [[newStudentViewStorageKey('early')], ['StudentNextHome']]]) {
    server.moduleGraph.invalidateAll();
    asked.length = 0;
    Object.defineProperties(localStorage, { length: { value: keys.length, configurable: true }, key: { value: (index) => keys[index], configurable: true } });
    await server.ssrLoadModule('/src/app/lazyScreens.js');
    await settle();
    assert.deepEqual(asked, expected);
  }
  delete localStorage.length;
  delete localStorage.key;
});

test('a frame whose file cannot be fetched still signs the student in, at once', async () => {
  server.moduleGraph.invalidateAll();
  asked.length = 0;
  missing.add('StudentFrameChrome');
  saved.set(newStudentViewStorageKey('frame-lost'), 'on');
  try {
    const { default: Home } = await server.ssrLoadModule('/src/app/student/next/studentHomeOnDemand.js');
    const { loadStudentFrame } = await server.ssrLoadModule('/src/app/student/next/studentFrameSlot.js');
    await assert.rejects(loadStudentFrame(), /Failed to fetch/, 'the file really is missing');
    const started = performance.now();
    // App awaits this inside sign-in: a rejection here would stop it.
    await assert.doesNotReject(Home.prefetchFor('frame-lost'));
    assert.ok(performance.now() - started < 3000, 'and does not sit out the four seconds');
    assert.deepEqual(asked, ['StudentNextHome']);
  } finally { missing.clear(); server.moduleGraph.invalidateAll(); }
});

test('a Home that could not load does not offer the way to Home; another screen does', async () => {
  for (const [file, studentId, screenOf, offered] of [
    ['StudentDashboardView', 'lost-today', (center) => center.home, false],
    ['StudentNextHome', 'lost-new', (center) => center.home, false],
    ['StudentAssignmentsCenter', 'lost-today', (center) => center, true],
  ]) {
    server.moduleGraph.invalidateAll();
    missing.add(file);
    if (studentId === 'lost-new') { saved.set(newStudentViewStorageKey(studentId), 'on'); document.documentElement.dataset.studentView = 'new'; } else { saved.set(newStudentViewStorageKey(studentId), 'off'); delete document.documentElement.dataset.studentView; }
    const { StudentAssignmentsCenter } = await server.ssrLoadModule('/src/app/lazyScreens.js');
    const container = document.createElement('div');
    document.body.appendChild(container);
    const reactRoot = createRoot(container, { onCaughtError: () => {} });
    try {
      await React.act(async () => { reactRoot.render(React.createElement(screenOf(StudentAssignmentsCenter), { onNavigate: () => {}, next: { student: { id: studentId } } })); });
      await settle();
      assert.match(container.textContent, /could not load/i, file);
      assert.equal(/Back to Home/.test(container.textContent), offered, file);
    } finally {
      await React.act(async () => { reactRoot.unmount(); });
      missing.clear();
    }
  }
  server.moduleGraph.invalidateAll();
  delete document.documentElement.dataset.studentView;
});

test('a new view whose frame never arrives still gets today\'s Home, fetched then', async () => {
  server.moduleGraph.invalidateAll();
  asked.length = 0;
  saved.set(newStudentViewStorageKey('no-frame'), 'on');
  delete document.documentElement.dataset.studentView;
  const { default: Home } = await server.ssrLoadModule('/src/app/student/next/studentHomeOnDemand.js');
  const container = document.createElement('div');
  document.body.appendChild(container);
  const reactRoot = createRoot(container);
  await React.act(async () => { reactRoot.render(React.createElement(Home, { dashboard: 'week', next: { student: { id: 'no-frame' } } })); });
  assert.match(container.textContent, /Opening/);
  await React.act(async () => { await new Promise((resolve) => setTimeout(resolve, 4200)); });
  await settle();
  assert.equal(container.textContent, 'StudentDashboardView week');
  await React.act(async () => { reactRoot.unmount(); });
});
