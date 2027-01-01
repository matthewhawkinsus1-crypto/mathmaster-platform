// WHAT THE NEW STUDENT VIEW'S HOME DOES NOT DOWNLOAD FIRST (the student view
// build, the first load).
//
// With NEW_STUDENT_VIEW on, Home was 28 KB over the first-load limit
// (scripts/check-first-load-budget.mjs). What it does not show at first now
// comes after it, or with the screen that shows it. These hold two things:
// that code stays out, and the student sees what they saw.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync, readdirSync } from 'node:fs';
import { installMinimalDom } from './helpers/minimalDom.mjs';
import { chainTo, firstLoadGraph, newViewFirstLoadGraph, repo } from './helpers/firstLoadGraph.mjs';
import { NEW_STUDENT_VIEW_ON_DEMAND } from '../../scripts/lib/studentHomeOnDemand.mjs';
import { LATE_PASS_OFFER } from '../../src/platform/rewards/latePassCandidates.js';
import { USE_LATE_PASS } from '../../src/platform/student/nextView/studentNextWork.js';

const inRepo = (file) => path.join(repo, file);

/* ---------------------------------------------------------------- What stays out */

test('switch on: what Home does not show at first is not downloaded before it', () => {
  const graph = newViewFirstLoadGraph();
  assert.ok(graph.has(inRepo('src/components/student/next/StudentNextHome.jsx')) && graph.has(inRepo('src/app/student/next/StudentFrameChrome.js')), 'the walk is the new view\'s');
  for (const file of [
    'src/app/student/assignmentWorkspaceView.jsx', 'src/components/student/SectionRecoveryPanel.jsx', 'src/components/student/RecoveryOpportunities.jsx',
    'src/platform/path/assignmentPathLaunch.js', 'src/platform/contract/alignments.js', 'src/platform/assessment/examDomainRegistry.js',
    'src/platform/rewards/latePassCandidates.js', 'functions/shared/latePass.mjs', 'src/platform/student/useMyTeamsGrades.js', 'src/platform/student/myTeamsGrades.js',
    'src/components/student/next/StudentNextHomeWaiting.jsx', 'src/platform/student/useMyLateAnswers.js', 'src/platform/student/myLateAnswersStore.js',
    'src/components/student/ClassPointsCelebrations.jsx', 'src/components/student/BuildStamp.jsx',
    'src/platform/student/nextView/studentNextPage.js', 'src/components/student/next/StudentNextListParts.jsx',
    'src/components/student/StudentDashboardView.jsx',
  ]) {
    readFileSync(inRepo(file)); // it is still called that
    assert.equal(graph.has(inRepo(file)), false, `${file} is in the first load: ${chainTo(graph, inRepo(file))}`);
  }
  // The owner's call (firstLoadStudentScreens.test.mjs): it is here before a student answers anything.
  assert.ok(graph.has(inRepo('src/platform/performance/responseCheckpoint.js')), 'what saves an answer is in the first load');
});

test('switch off: today\'s first load has today\'s files, and none of what stands in for them', () => {
  const graph = firstLoadGraph();
  for (const file of ['src/app/student/assignmentWorkspaceView.jsx', 'src/components/student/SectionRecoveryPanel.jsx']) assert.ok(graph.has(inRepo(file)), file);
  for (const file of ['src/app/student/next/AssignmentWorkspaceScreen.js', 'src/app/student/next/studentHomeOnDemand.js']) assert.equal(graph.has(inRepo(file)), false, file);
});

test('each swap takes the one import it is for, and the code it puts off is imported by its own name', () => {
  const swapped = [];
  const visit = (dir) => readdirSync(inRepo(dir), { withFileTypes: true }).forEach((entry) => {
    const file = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return visit(file);
    if (!/\.m?jsx?$/.test(entry.name)) return undefined;
    for (const [, specifier] of readFileSync(inRepo(file), 'utf8').matchAll(/(?:from\s+|import\()['"]([^'"]+)['"]/g)) {
      const swap = NEW_STUDENT_VIEW_ON_DEMAND.find(({ find }) => find.test(specifier));
      if (swap) swapped.push([file, path.basename(specifier), path.basename(swap.replacement)]);
    }
    return undefined;
  });
  visit('src');
  assert.deepEqual(swapped.sort((a, b) => a.join().localeCompare(b.join())), [
    ['src/App.jsx', 'assignmentWorkspaceView.jsx', 'assignmentWorkspaceOnDemand.js'],
    ['src/App.jsx', 'SectionRecoveryPanel.jsx', 'assignmentPageOnDemand.js'],
    ['src/App.jsx', 'StudentDashboardView.jsx', 'studentHomeOnDemand.js'],
  ]);
  for (const { find, replacement } of NEW_STUDENT_VIEW_ON_DEMAND) assert.ok(readFileSync(replacement), String(find));
});

test('words kept in two places are the same words', () => {
  assert.equal(USE_LATE_PASS, LATE_PASS_OFFER.useLabel);
});

/* ---------------------------------------------------------------- What the student sees */

let server;
let restoreDom;
let React;
let createRoot;
// Files that cannot be fetched, by name.
const missing = new Set();
test.before(async () => {
  const { createServer } = await import('vite');
  server = await createServer({
    root: repo, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null },
    plugins: [{
      name: 'stand-ins', enforce: 'pre',
      load: (id) => {
        const [, name] = /\/([A-Za-z]+)\.jsx?$/.exec(id) || [];
        if (missing.has(name)) return `throw new TypeError('Failed to fetch dynamically imported module: ${name}');`;
        // The workspace as it is made: a function of what App hands it, called on each draw. One input keeps its text.
        if (name === 'assignmentWorkspaceView') return "globalThis.__fetched.push('the assignment'); import { createElement as h } from 'react'; export const createAssignmentWorkspaceView = (title, press) => [(preview) => h('main', null, h('h1', null, `${title}${preview ? ' (preview)' : ''}`), h('input', { 'data-answer': '' }), h('button', { onClick: press }, 'Submit'))];";
        if (name === 'QuestionEngineGate') return 'globalThis.__fetched.push("the question"); export default null;';
        // The two assignment pages, down to what this file is about.
        if (name === 'StudentAssignmentResult' || name === 'StudentNextAssignment') return "import { createElement as h } from 'react'; export default ({ recoveryPanel }) => h('main', null, recoveryPanel);";
        return null;
      },
    }],
  });
  restoreDom = installMinimalDom({});
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true, __NEW_STUDENT_VIEW__: true, __fetched: [] });
  React = (await import('react')).default;
  ({ createRoot } = await import('react-dom/client'));
});
test.after(async () => { restoreDom?.(); await server?.close(); delete globalThis.__NEW_STUDENT_VIEW__; delete globalThis.__fetched; });

const elements = (node) => node.childNodes.flatMap((child) => (child.nodeType === 1 ? [child, ...elements(child)] : []));
const propsOf = (node) => node[Object.keys(node).find((key) => key.startsWith('__reactProps$'))];
const mount = async (run) => {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const reactRoot = createRoot(container, { onCaughtError: () => {} });
  const draw = async (element) => {
    await React.act(async () => { reactRoot.render(element); });
    // Until its code is here, however busy the machine is.
    for (let wait = 0; wait < 200 && (wait === 0 || /^(Loading|Opening)/.test(container.textContent)); wait += 1) await React.act(async () => { await new Promise((resolve) => { setTimeout(resolve, 50); }); });
  };
  const button = (words) => elements(container).find((element) => element.localName === 'button' && element.textContent === words);
  try { await run({ container, reactRoot, draw, button, press: (node) => React.act(async () => { propsOf(node).onClick({}); }) }); } finally {
    await React.act(async () => { reactRoot.unmount(); });
    container.remove?.();
  }
};

test('the open assignment waits for its code once; with it here it is drawn in the same draw, from App\'s newest inputs, and never mounted again', async () => {
  const { createAssignmentWorkspaceView } = await server.ssrLoadModule('/src/app/student/next/assignmentWorkspaceOnDemand.js');
  assert.deepEqual(globalThis.__fetched, [], 'importing it fetches nothing');
  const pressed = [];
  const drawFor = (title, preview) => React.createElement(React.Suspense, { fallback: 'Loading' }, createAssignmentWorkspaceView(title, () => pressed.push(title))[0](preview));
  // Opened before Home could fetch it.
  await mount(async ({ container, draw, button, press }) => {
    await draw(drawFor('Lesson 4.1'));
    assert.match(container.textContent, /^Lesson 4\.1Submit$/);
    assert.deepEqual(globalThis.__fetched.sort(), ['the assignment', 'the question'], 'its question\'s code was asked for beside it');
    const input = elements(container).find((element) => element.localName === 'input');
    await draw(drawFor('Lesson 4.2', true));
    assert.match(container.textContent, /^Lesson 4\.2 \(preview\)Submit$/);
    assert.equal(elements(container).find((element) => element.localName === 'input'), input, 'the same input, with what the student typed');
    await press(button('Submit'));
    assert.deepEqual(pressed, ['Lesson 4.2']);
  });
  // A new page, on a computer too busy to go on until the code is here. React then finishes the draw it had begun, with
  // the screen it was waiting for, and from then on there are two ways to name it: changing to the other would mount the
  // assignment again and empty it. (React's build for tests does so. The one students get begins the draw again, today.)
  server.moduleGraph.invalidateAll();
  const busy = await server.ssrLoadModule('/src/app/student/next/assignmentWorkspaceOnDemand.js');
  const { unstable_scheduleCallback: schedule, unstable_ImmediatePriority: FIRST } = await import('scheduler');
  let arrived = null;
  const Busy = () => {
    if (arrived === null) {
      arrived = false;
      const wait = () => (arrived ? undefined : wait);
      schedule(FIRST, () => { busy.fetchAssignmentWorkspace().then(() => { arrived = true; }); return wait; });
    }
    return null;
  };
  const shell = (...screen) => React.createElement(React.Suspense, { fallback: 'Loading' }, ...screen);
  const open = (title) => shell(React.createElement(Busy), busy.createAssignmentWorkspaceView(title)[0]());
  await mount(async ({ container, reactRoot, draw }) => {
    await draw(shell('Home'));
    globalThis.IS_REACT_ACT_ENVIRONMENT = false; // act() never waits part way.
    try {
      React.startTransition(() => reactRoot.render(open('Lesson 4.1')));
      for (let wait = 0; wait < 200 && container.textContent === 'Home'; wait += 1) await new Promise((resolve) => { setTimeout(resolve, 50); });
    } finally { globalThis.IS_REACT_ACT_ENVIRONMENT = true; }
    const input = elements(container).find((element) => element.localName === 'input');
    assert.ok(input, 'the assignment is open');
    await draw(open('Lesson 4.2'));
    assert.match(container.textContent, /^Lesson 4\.2Submit$/);
    assert.equal(elements(container).find((element) => element.localName === 'input'), input, 'the same input, with what the student typed');
  });
  // A new page, where Home fetched it first: looked at straight after the draw, before anything could have arrived.
  server.moduleGraph.invalidateAll();
  const onHome = await server.ssrLoadModule('/src/app/student/next/assignmentWorkspaceOnDemand.js');
  await onHome.fetchAssignmentWorkspace();
  const { flushSync } = await import('react-dom');
  const container = document.createElement('div');
  const reactRoot = createRoot(container);
  React.act(() => { flushSync(() => reactRoot.render(React.createElement(React.Suspense, { fallback: 'Loading' }, onHome.createAssignmentWorkspaceView('Lesson 4.3')[0]()))); });
  assert.match(container.textContent, /^Lesson 4\.3Submit$/, 'no "Loading" on the way');
  await React.act(async () => { reactRoot.unmount(); });
});

test('Home fetches the assignment\'s screen at once and the question while the browser is idle, for a student only', async () => {
  const held = [window.requestIdleCallback, window.cancelIdleCallback];
  const until = async (count) => { for (let wait = 0; wait < 100 && globalThis.__fetched.length < count; wait += 1) await new Promise((resolve) => { setTimeout(resolve, 50); }); };
  try {
    for (const [role, first, then] of [['teacher', [], []], ['student', ['the assignment'], ['the assignment', 'the question']]]) {
      server.moduleGraph.invalidateAll();
      globalThis.__fetched.length = 0;
      const idle = [];
      window.requestIdleCallback = (run) => idle.push(run);
      window.cancelIdleCallback = () => {};
      const { useStudentScreenPrefetch } = await server.ssrLoadModule('/src/app/student/useStudentScreenPrefetch.js');
      const Probe = () => { useStudentScreenPrefetch({ user: { role }, activeView: 'dashboard', studentDashboardMode: 'elsewhere', loadFamilyDelivery: async () => {} }); return 'Home'; };
      await mount(async ({ draw }) => {
        await draw(React.createElement(Probe));
        await until(first.length);
        assert.deepEqual(globalThis.__fetched, first, `${role}: before an idle moment`);
        idle.forEach((run) => run());
        await until(then.length);
        assert.deepEqual(globalThis.__fetched.sort(), then, role);
      });
    }
  } finally { [window.requestIdleCallback, window.cancelIdleCallback] = held; server.moduleGraph.invalidateAll(); }
});

test('an assignment\'s page has its Recovery panel from its first draw', async () => {
  const page = await server.ssrLoadModule('/src/app/student/next/assignmentPageOnDemand.js');
  const { StudentAssignmentResult } = await server.ssrLoadModule('/src/app/lazyScreens.js');
  // Both pages: the new one inside its frame, and today's, which a student whose frame could not load is given.
  for (const frame of ['new', null]) {
    if (frame) document.documentElement.dataset.studentView = frame; else delete document.documentElement.dataset.studentView;
    // As App.jsx makes it, before the page's code is here.
    const recoveryPanel = React.createElement(page.default, { summary: [{ section: 'warmup', state: 'available', label: 'Warm-Up Recovery', badge: 'Ready', message: 'Open it now.' }], onPractice() {}, onStart() {}, onContinue() {} });
    await mount(async ({ container, draw }) => {
      await draw(React.createElement(StudentAssignmentResult, { recoveryPanel, next: { student: { id: 's1' } } }));
      assert.match(container.textContent, /Warm-Up Recovery/, `${frame}: the panel is on the page`);
    });
  }
});

test('when what the page needs cannot load, the page says so, with Try again', async () => {
  server.moduleGraph.invalidateAll();
  missing.add('SectionRecoveryPanel');
  delete document.documentElement.dataset.studentView;
  try {
    const { StudentAssignmentResult } = await server.ssrLoadModule('/src/app/lazyScreens.js');
    await mount(async ({ container, draw }) => {
      await draw(React.createElement(StudentAssignmentResult, { onBackToHome() {}, next: { student: { id: 's1' } } }));
      assert.match(container.textContent, /could not load[\s\S]*Try again/i);
    });
  } finally { missing.clear(); server.moduleGraph.invalidateAll(); }
});
