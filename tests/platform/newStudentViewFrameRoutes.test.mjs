// THE NEW STUDENT VIEW'S ROUTES ARE THIS RENDER'S (the student view build,
// slice 1b; the integrator lead's conditions on V2).
//
// App hands the frame its routes as a property on the shell function it has
// just made (App.jsx, the one folded statement after createStudentShellViews,
// whose shape newStudentViewFold.test.mjs holds). A property on a function is
// not a context, so three things are held here:
//
// - createStudentShellViews makes a new shell function on every call (every
//   render of App), so nothing set on one render's shell is seen by the
//   next, nor by another student's render; App's own statement, read from
//   App.jsx and run, sets the routes on the shell it is given;
// - the chrome reads the routes it is drawn with, never ones it kept: after
//   App's state moves (studentDashboardMode, the result's origin), a press
//   goes to the new render's navigateStudent with the new place;
// - with the switch on and no routes yet (the statement not run), the chrome
//   draws no navigation and does not throw.
//
// The JSX is compiled by Vite's SSR loader with React left to node, so the
// chrome and the test share one React (as newStudentViewFrameParts.test.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { installMinimalDom } from './helpers/minimalDom.mjs';
import { LEVEL } from '../../src/platform/student/navigationModel.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { parseAst } = createRequire(import.meta.url)('rolldown/parseAst');
const SHELL = 'src/app/student/studentShellViews.jsx';

const elements = (node) => node.childNodes.flatMap((child) => (child.nodeType === 1 ? [child, ...elements(child)] : []));
const find = (node, test) => elements(node).filter(test);

const memoryStorage = (initial = {}) => {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => (values.has(key) ? values.get(key) : null),
    setItem: (key, value) => { values.set(key, String(value)); },
    removeItem: (key) => { values.delete(key); },
    key: (index) => [...values.keys()][index] ?? null,
    get length() { return values.size; },
    clear: () => values.clear(),
  };
};

const withVite = async (run, { optedIn = [] } = {}) => {
  const { createServer } = await import('vite');
  const server = await createServer({ configFile: false, root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null } });
  const localStorage = memoryStorage(Object.fromEntries(optedIn.map((id) => [`mathmaster:newStudentView:${id}`, 'on'])));
  const restoreDom = installMinimalDom({ localStorage, sessionStorage: memoryStorage() });
  const hadSwitch = Object.prototype.hasOwnProperty.call(globalThis, '__NEW_STUDENT_VIEW__');
  const switchBefore = globalThis.__NEW_STUDENT_VIEW__;
  globalThis.__NEW_STUDENT_VIEW__ = true;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    await run({ server });
  } finally {
    if (hadSwitch) globalThis.__NEW_STUDENT_VIEW__ = switchBefore;
    else delete globalThis.__NEW_STUDENT_VIEW__;
    restoreDom();
    await server.close();
  }
};

// createStudentShellViews's parameters, by name, as its file declares them.
const shellParameters = () => {
  const source = readFileSync(path.join(root, SHELL), 'utf8');
  let names = null;
  const walk = (node) => {
    if (!node || typeof node.type !== 'string' || names) return;
    if (node.type === 'FunctionDeclaration' && node.id?.name === 'createStudentShellViews') { names = node.params.map((param) => param.name); return; }
    for (const value of Object.values(node)) for (const child of (Array.isArray(value) ? value : [value])) if (child && typeof child.type === 'string') walk(child);
  };
  walk(parseAst(source, { lang: 'jsx', sourceType: 'module' }));
  return names;
};

// App's own statement, as App.jsx has it, made runnable on a given shell.
const appStatement = () => {
  const source = readFileSync(path.join(root, 'src/App.jsx'), 'utf8');
  const line = source.split('\n').map((text) => text.trim()).find((text) => text.startsWith('if (globalThis.__NEW_STUDENT_VIEW__) renderStudentIdentityShell.routes'));
  assert.ok(line, 'App.jsx has its one folded statement');
  const names = ['navigateStudent', 'openStudentOriginLevel', 'studentDashboardMode', 'assignmentResultRoute', 'activeTestCycleOrigin'];
  const run = new Function('renderStudentIdentityShell', ...names, line);
  return (shell, routes) => run(shell, ...names.map((name) => routes[name]));
};

const shellArguments = (names, { user, activeView = 'dashboard' }) => {
  const known = {
    user,
    studentClassPoints: { unavailable: false, account: { balance: 12 } },
    activeView,
    studentOutboxDepth: 0,
    studentPendingGradeCount: 0,
    studentNeedsReviewCount: 0,
    studentPersistenceStatus: 'saved',
    studentUnstoredAssignmentIds: [],
    secureExamActive: false,
    studentRecord: {},
    handleLogout: () => {},
    studentSaveStatusNow: () => ({ tone: 'saved', text: 'All work saved' }),
    studentLateOrMissingNow: () => 0,
    renderMemo: (key, deps, make) => make(),
  };
  return names.map((name) => (name in known ? known[name] : undefined));
};

const routesFor = (label, state) => {
  const calls = [];
  return {
    label,
    calls,
    navigateStudent: (level) => calls.push(['navigateStudent', level]),
    openStudentOriginLevel: (level) => calls.push(['openStudentOriginLevel', level]),
    studentDashboardMode: 'assignments',
    assignmentResultRoute: null,
    activeTestCycleOrigin: null,
    ...state,
  };
};

test('each render makes its own shell, and App\'s statement puts this render\'s routes on it, shared with no other render', async () => {
  await withVite(async ({ server }) => {
    const { createStudentShellViews } = await server.ssrLoadModule(`/${SHELL}`);
    const { StudentFrameSlot } = await server.ssrLoadModule('/src/app/student/next/studentFrameSlot.js');
    const names = shellParameters();
    // Today's 36 and R4's studentAssignmentsLoadProblem (behind QUERIES_ASK_BY_DISTRICT): none is the new view's.
    assert.equal(names.length, 37);
    const setRoutes = appStatement();
    // As App unpacks it: the sixth of what createStudentShellViews returns.
    const shellOf = (views) => views[5];
    const render = (user, routes) => {
      const views = createStudentShellViews(...shellArguments(names, { user }));
      const shell = shellOf(views);
      setRoutes(shell, routes);
      return shell;
    };

    const ada = { id: '910004', role: 'student', firstName: 'Ada', profile: { inclusionStatus: false, accommodations: ['large-text'], modifications: [] } };
    const ben = { id: '910005', role: 'student', firstName: 'Ben' };
    const first = routesFor('first', { studentDashboardMode: 'grades' });
    const second = routesFor('second', { studentDashboardMode: 'rewards' });
    const shellA = render(ada, first);
    const shellB = render(ben, second);
    assert.notEqual(shellA, shellB, 'a new shell function on every render');
    const fresh = shellOf(createStudentShellViews(...shellArguments(names, { user: ada })));
    assert.equal(fresh.routes, undefined, 'a shell just made carries no routes from an earlier render');

    const frameOf = (element) => {
      assert.equal(element.type, StudentFrameSlot, 'an opted-in student\'s screen is in the slot');
      return element.props.frame;
    };
    const frameA = frameOf(shellA('content'));
    const frameB = frameOf(shellB('content'));
    assert.equal(frameA.routes, shellA.routes);
    assert.equal(frameA.routes.studentDashboardMode, 'grades');
    assert.equal(frameA.routes.navigateStudent, first.navigateStudent);
    assert.equal(frameB.routes.studentDashboardMode, 'rewards');
    assert.equal(frameB.routes.navigateStudent, second.navigateStudent);
    assert.equal(frameA.support.largeText, true);
    assert.equal(frameB.support.largeText, false, 'each render\'s frame is its own student\'s');
    assert.deepEqual(Object.keys(frameA.routes).sort(), ['activeTestCycleOrigin', 'assignmentResultRoute', 'navigateStudent', 'openStudentOriginLevel', 'studentDashboardMode']);
  }, { optedIn: ['910004', '910005'] });
});

const withChrome = async (run) => {
  await withVite(async ({ server }) => {
    const React = (await import('react')).default;
    const { createRoot } = await import('react-dom/client');
    const { default: StudentFrameChrome } = await server.ssrLoadModule('/src/app/student/next/StudentFrameChrome.js');
    const container = document.createElement('div');
    document.body.appendChild(container);
    const caught = [];
    const reactRoot = createRoot(container, { onCaughtError: (error) => caught.push(error), onUncaughtError: (error) => caught.push(error) });
    const propsOf = (node) => node[Object.keys(node).find((key) => key.startsWith('__reactProps$'))];
    const draw = async (frame) => { await React.act(async () => { reactRoot.render(React.createElement(StudentFrameChrome, { frame })); }); };
    const press = async (node) => {
      const event = { button: 0, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
      await React.act(async () => { propsOf(node).onClick(event); });
    };
    try {
      await run({ draw, press, container, caught });
    } finally {
      await React.act(async () => { reactRoot.unmount(); });
    }
  });
};

const frameWith = (routes, extra = {}) => ({
  routes,
  activeView: 'dashboard',
  secureExam: false,
  support: {},
  saveStatus: { tone: 'saved', text: 'All work saved' },
  lateOrMissing: 0,
  ...extra,
});
const placeLinks = (container) => find(container, (element) => element.localName === 'a' && element.hasAttribute('data-place'));
const current = (container) => placeLinks(container).filter((link) => link.getAttribute('aria-current') === 'page').map((link) => link.getAttribute('data-place'));

test('after App\'s state moves, the chrome draws and goes by the new render\'s routes, never the ones it was first drawn with', async () => {
  await withChrome(async ({ draw, press, container, caught }) => {
    const first = routesFor('first', { studentDashboardMode: 'grades' });
    await draw(frameWith(first));
    assert.deepEqual(current(container), [LEVEL.GRADES]);

    // studentDashboardMode moves: the current place follows, and a press is the new render's.
    // (My Path, not Rewards: the phone's bar has no Rewards until 1c's More, and
    // this page's layout is whichever studentFrameLayout.js finds.)
    const second = routesFor('second', { studentDashboardMode: 'mathPath' });
    await draw(frameWith(second));
    assert.deepEqual(current(container), [LEVEL.MATH_PATH]);
    await press(placeLinks(container).find((link) => link.getAttribute('data-place') === LEVEL.GRADES));
    assert.deepEqual(second.calls, [['navigateStudent', LEVEL.GRADES]]);
    assert.deepEqual(first.calls, [], 'the first render\'s routes are never called once a later render has drawn');

    // The result page's origin moves: Up goes to the new origin, by the new render's routes.
    const fromGrades = routesFor('fromGrades', { assignmentResultRoute: { assignmentId: 'a1', origin: LEVEL.GRADES } });
    await draw(frameWith(fromGrades, { activeView: 'assignmentResult' }));
    // (A result opens from Assignments, Grades or Home: navigationModel.js's ORIGIN_CANDIDATES.)
    const fromHome = routesFor('fromHome', { assignmentResultRoute: { assignmentId: 'a1', origin: LEVEL.HOME } });
    await draw(frameWith(fromHome, { activeView: 'assignmentResult' }));
    const [up] = find(container, (element) => element.localName === 'button' && element.hasAttribute('data-student-up'));
    assert.equal(up.getAttribute('data-student-up'), LEVEL.HOME);
    await press(up);
    assert.deepEqual(fromHome.calls, [['navigateStudent', LEVEL.HOME]]);
    assert.deepEqual(fromGrades.calls, []);
    assert.deepEqual(caught, []);
  });
});

test('with the switch on and no routes yet, the chrome draws no navigation and does not throw', async () => {
  await withChrome(async ({ draw, container, caught }) => {
    await draw(frameWith(undefined));
    assert.deepEqual(caught, [], 'no routes is not an error');
    assert.equal(placeLinks(container).length, 0, 'no places');
    assert.equal(find(container, (element) => element.localName === 'button').length, 0, 'no Up, no account');
    assert.equal(container.querySelectorAll('header').length, 0, 'no top bar, so the stylesheet keeps today\'s layout (it lays out a frame only where the top bar is)');
    // And when the routes come, on the next render, the frame is drawn.
    await draw(frameWith(routesFor('later', {})));
    assert.equal(placeLinks(container).length > 0, true);
    assert.deepEqual(caught, []);
  });
});

test('during a secure exam the chrome draws nothing, routes or not: a rail is a way out of a locked test', async () => {
  await withChrome(async ({ draw, container, caught }) => {
    await draw(frameWith(routesFor('exam', {}), { secureExam: true }));
    assert.equal(elements(container).length, 0);
    assert.deepEqual(caught, []);
  });
});

test('the top bar draws only what today\'s identity bar lacks: Up, the breadcrumb, the save status; no points chip and no account', async () => {
  await withChrome(async ({ draw, container }) => {
    const routes = routesFor('top', { assignmentResultRoute: { assignmentId: 'a1', origin: LEVEL.GRADES } });
    await draw(frameWith(routes, { activeView: 'assignmentResult', saveStatus: { tone: 'attention', text: 'Not saved yet' } }));
    const [top] = container.querySelectorAll('header');
    assert.ok(top);
    assert.equal(find(top, (element) => element.hasAttribute('data-student-up')).length, 1, 'the one Up place');
    assert.equal(find(top, (element) => element.getAttribute('role') === 'status')[0]?.textContent, 'Not saved yet');
    assert.equal(find(top, (element) => /sv-points|sv-account/.test(element.getAttribute('class') || '')).length, 0, 'no second points chip or account');
    assert.equal(find(top, (element) => element.localName === 'button').length, 1, 'Up is the top bar\'s one button');
  });
});
