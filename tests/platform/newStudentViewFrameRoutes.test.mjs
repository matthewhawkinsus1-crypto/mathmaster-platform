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
import { observeThenPublish } from '../../src/platform/layout/publishAfterResize.js';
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
  const names = ['navigateStudent', 'openStudentOriginLevel', 'studentDashboardMode', 'assignmentResultRoute', 'activeTestCycleOrigin', 'studentWaysToRaiseNow'];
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
    assert.deepEqual(Object.keys(frameA.routes).sort(), ['activeTestCycleOrigin', 'assignmentResultRoute', 'navigateStudent', 'openStudentOriginLevel', 'studentDashboardMode', 'studentWaysToRaiseNow']);
  }, { optedIn: ['910004', '910005'] });
});

const withChrome = async (run, { wide = false } = {}) => {
  await withVite(async ({ server }) => {
    const React = (await import('react')).default;
    const { createRoot } = await import('react-dom/client');
    const { default: StudentFrameChrome } = await server.ssrLoadModule('/src/app/student/next/StudentFrameChrome.js');
    const container = document.createElement('div');
    document.body.appendChild(container);
    // helpers/minimalDom.mjs matches tag names only; the chrome asks for its own top bar by its attribute.
    document.querySelector = (selector) => { const name = /^\[([a-z-]+)\]$/.exec(selector)?.[1]; return (name && find(document.documentElement, (element) => element.hasAttribute(name))[0]) || null; };
    if (wide) window.matchMedia = (query) => ({ matches: !/pointer: coarse/.test(query), addEventListener() {}, removeEventListener() {} });
    const caught = [];
    const reactRoot = createRoot(container, { onCaughtError: (error) => caught.push(error), onUncaughtError: (error) => caught.push(error) });
    const propsOf = (node) => node[Object.keys(node).find((key) => key.startsWith('__reactProps$'))];
    // `beside`: what else is on the page, given what the frame's files say to it.
    const draw = async (frame, beside = null) => { await React.act(async () => { reactRoot.render(React.createElement(React.Fragment, null, React.createElement(StudentFrameChrome, { frame }), beside)); }); };
    const press = async (node) => {
      const event = { button: 0, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
      await React.act(async () => { propsOf(node).onClick(event); });
    };
    try {
      await run({ draw, press, container, caught, server });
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
  observeThenPublish,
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
    // (My Path, not Rewards: on a phone Rewards is in More, and this page's
    // layout is whichever studentFrameLayout.js finds.)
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
    // A Test Cycle is inside Assignments: Assignments is lit, and its own link goes to the list. On the list it goes nowhere.
    const cycle = routesFor('cycle', { studentDashboardMode: 'testCycle', activeTestCycleOrigin: LEVEL.ASSIGNMENTS });
    await draw(frameWith(cycle));
    assert.deepEqual(current(container), [LEVEL.ASSIGNMENTS]);
    const ownLink = () => placeLinks(container).find((link) => link.getAttribute('data-place') === LEVEL.ASSIGNMENTS);
    await press(ownLink());
    assert.deepEqual(cycle.calls, [['navigateStudent', LEVEL.ASSIGNMENTS]]);
    const list = routesFor('list', { studentDashboardMode: 'assignmentsCenter' });
    await draw(frameWith(list));
    assert.deepEqual(current(container), [LEVEL.ASSIGNMENTS]);
    await press(ownLink());
    assert.deepEqual(list.calls, []);
    assert.deepEqual(caught, []);
  });
});

test('what is drawn in the frame\'s place is told who is signed in and how to log out; nobody during a secure exam', async () => {
  await withChrome(async ({ draw, server }) => {
    const { createElement } = (await import('react')).default;
    const { useStudentFrameAccount } = await server.ssrLoadModule('/src/app/student/next/studentFrameAccount.js');
    let told = null;
    const Strip = () => { told = useStudentFrameAccount(); return null; };
    const out = [];
    const show = (extra) => draw(frameWith(routesFor('who', {}), extra), createElement(Strip));
    await show({ account: account({ onLogout: () => out.push('first'), logoutRisk: { message: 'Not sent yet' } }) });
    assert.deepEqual([told.name, told.logoutRisk], ['Riley Moreno', { message: 'Not sent yet' }]);
    await show({ account: account({ onLogout: () => out.push('latest') }) });
    assert.equal(told.logoutRisk, null);
    told.onLogout();
    assert.deepEqual(out, ['latest'], 'the newest render\'s way out');
    await show({ account: account({ onLogout: () => {} }), secureExam: 'exam-session-1' });
    assert.equal(told, null);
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
    await draw(frameWith(routesFor('exam', {}), { secureExam: 'exam-session-1' }));
    assert.equal(elements(container).length, 0);
    assert.deepEqual(caught, []);
  });
});

for (const wide of [true, false]) {
  test(`${wide ? 'laptop' : 'phone'}: a secure exam (a session's id, not \`true\`: useSecureExamActive) takes every part of the frame away, and it is back after`, async () => {
    await withChrome(async ({ draw, press, container }) => {
      const exam = await import('../../src/platform/assessment/secureExamPresence.js');
      const page = document.documentElement;
      const PARTS = ['data-student-frame-top', 'data-student-up', 'data-student-frame-places', 'data-place', 'data-student-live', 'data-save-tone', '.sv-points', 'data-student-full-screen', '.sv-account', 'data-student-more'];
      const drawn = () => PARTS.filter((name) => find(page, (element) => (name[0] === '.' ? String(element.getAttribute('class') || '').split(' ').includes(name.slice(1)) : element.hasAttribute(name))).length > 0);
      page.requestFullscreen = async () => {};
      document.fullscreenEnabled = true;
      const live = { warmup: { assignment: { id: 'w1' }, state: { endsAt: new Date(Date.now() + 60_000) }, questionIndices: [0] }, assignments: [], tracker: {}, now: Date.now(), open() {} };
      const frame = (secureExam) => frameWith(routesFor('exam', {}), { secureExam, live, account: account(), support: { declutter: false } });
      await draw(frame(false));
      if (!wide) await press(find(container, (element) => element.getAttribute('data-place') === 'more')[0]);
      const before = drawn();
      // The laptop's bar has points and full screen; on a phone they are in More and in the question's Tools. The phone's save status is in More, open here.
      assert.deepEqual(PARTS.filter((name) => !before.includes(name)), wide ? ['data-student-more'] : ['.sv-points', 'data-student-full-screen']);
      exam.setSecureExamActive('exam-session-1');
      try {
        assert.equal(exam.isSecureExamActive(), true);
        await draw(frame('exam-session-1'));
        assert.deepEqual(drawn(), []);
        assert.equal(elements(container).length, 0);
        // What the stylesheet reads to hide today's bar, navigation and notices.
        assert.deepEqual([page.dataset.studentFrame, page.dataset.studentNotices], [undefined, undefined]);
      } finally { exam.clearSecureExamActive(); }
      await draw(frame(false));
      assert.deepEqual(drawn(), before.filter((name) => name !== 'data-student-more' && (wide || name !== 'data-save-tone')), 'the frame is back, and More is not left open');
    }, { wide });
  });
}

test('on a question Up is the question\'s own way out; it leaves full screen too, and keeps the choice', async () => {
  await withVite(async ({ server }) => {
    const React = (await import('react')).default;
    const { createRoot } = await import('react-dom/client');
    const { default: Chrome } = await server.ssrLoadModule('/src/app/student/next/StudentFrameChrome.js');
    const { setQuestionFrame } = await server.ssrLoadModule('/src/app/student/next/questionFrameStore.js');
    const container = document.createElement('div');
    document.body.appendChild(container);
    document.querySelector = () => null;
    const did = [];
    document.fullscreenElement = document.documentElement;
    document.exitFullscreen = async () => { did.push('full screen off'); };
    const reactRoot = createRoot(container);
    const routes = routesFor('question', {});
    await React.act(async () => { reactRoot.render(React.createElement(Chrome, { frame: frameWith(routes, { activeView: 'assignment' }) })); });
    await React.act(async () => { setQuestionFrame({ up: { kind: 'up', level: 'question', label: 'Assignments', name: 'Up to Assignments' }, leave: () => did.push('left the question') }); });
    const [up] = find(container, (element) => element.localName === 'button' && element.hasAttribute('data-student-up'));
    await React.act(async () => { up[Object.keys(up).find((key) => key.startsWith('__reactProps$'))].onClick({}); });
    assert.deepEqual([did, routes.calls], [['full screen off', 'left the question'], []]);
    await React.act(async () => { setQuestionFrame(null); reactRoot.unmount(); });
  });
});

const pressable = (container) => find(container, (element) => ['a', 'button'].includes(element.localName)).map((element) => element.getAttribute('aria-label') || element.textContent.trim());
const account = (extra = {}) => ({
  studentId: '910004', student: { firstName: 'Riley', lastName: 'Moreno' }, period: 'Period 2', course: 'algebra1',
  classPoints: { unavailable: false, account: { balance: 240 }, grants: [] }, onLogout: () => {}, logoutRisk: null, ...extra,
});

test('the top bar is the frame\'s one bar (slice 1c): Up, the breadcrumb, the live chip, the save status, the points, the account, in that order', async () => {
  await withChrome(async ({ draw, press, container, caught }) => {
    const routes = routesFor('top', { assignmentResultRoute: { assignmentId: 'a1', origin: LEVEL.GRADES } });
    const opened = [];
    const live = {
      warmup: { assignment: { id: 'w1' }, state: { status: 'active', endsAt: new Date(Date.now() + 300000), questionIndices: [2, 3] }, questionIndices: [3] },
      assignments: [], schedule: null, tracker: {}, now: Date.now(), classContext: { classId: 'c1' }, open: (...args) => opened.push(args),
    };
    const frame = { activeView: 'assignmentResult', saveStatus: { tone: 'attention', text: 'Not saved yet' }, account: account(), live };
    await draw(frameWith(routes, frame));
    const [top] = container.querySelectorAll('header');
    const parts = find(top, (element) => /^(sv-crumbs|sv-live|sv-saved|sv-points|sv-account)$/.test(element.getAttribute('class') || '') || element.hasAttribute('data-student-up')).map((element) => element.getAttribute('class'));
    assert.deepEqual(parts, ['sv-up', 'sv-crumbs', 'sv-live', 'sv-saved', 'sv-points', 'sv-account']);
    assert.equal(find(top, (element) => element.getAttribute('role') === 'status')[0]?.textContent, 'Not saved yet');
    assert.equal(find(top, (element) => element.getAttribute('class') === 'sv-points')[0].getAttribute('aria-label'), '240 Class Points');
    assert.ok(pressable(top).includes('Riley Moreno, Algebra I · Period 2. Account and Log out'));
    // The top bar is before the rail in the page, so the keyboard meets it first.
    assert.ok(elements(container).indexOf(top) < elements(container).indexOf(find(container, (element) => element.hasAttribute('data-student-frame-places'))[0]));
    const [chip] = find(top, (element) => element.hasAttribute('data-student-live'));
    await press(chip);
    assert.deepEqual(opened, [['w1', 3]]);
    // A student who declutters has no breadcrumb and no points chip; the save status and the account stay.
    await draw(frameWith(routes, { ...frame, support: { declutter: true, hideCountdowns: true } }));
    const [quiet] = container.querySelectorAll('header');
    assert.equal(find(quiet, (element) => /sv-points|sv-crumbs/.test(element.getAttribute('class') || '')).length, 0);
    assert.equal(find(quiet, (element) => /^(sv-saved|sv-account)$/.test(element.getAttribute('class') || '')).length, 2);
    assert.doesNotMatch(find(quiet, (element) => element.hasAttribute('data-student-live'))[0].textContent, /\d/, 'no countdown');
    assert.deepEqual(caught, []);
  }, { wide: true });
});

test('on a phone the top bar is silent while work is saved, and says so the moment it is not', async () => {
  await withChrome(async ({ draw, container }) => {
    const said = async (saveStatus) => {
      await draw(frameWith(routesFor('save', {}), { account: account(), saveStatus }));
      return find(container.querySelectorAll('header')[0], (element) => element.getAttribute('role') === 'status').map((element) => element.textContent);
    };
    assert.deepEqual(await said({ tone: 'saved', text: 'All work saved' }), []);
    assert.deepEqual(await said({ tone: 'offline', text: 'Offline' }), ['Offline']);
    assert.deepEqual(await said({ tone: 'attention', text: 'Not saved yet' }), ['Not saved yet']);
  });
});

test('Log Out leaves full screen, and keeps the choice for the next time this student signs in', async () => {
  await withChrome(async ({ draw, press, container, server }) => {
    const React = (await import('react')).default;
    const { useStudentFrameAccount } = await server.ssrLoadModule('/src/app/student/next/studentFrameAccount.js');
    const { readStudentFullScreen } = await server.ssrLoadModule('/src/platform/student/nextView/studentFullScreen.js');
    const heard = new Set();
    const { addEventListener, removeEventListener } = document;
    document.addEventListener = (type, fn, ...rest) => { if (type === 'fullscreenchange') heard.add(fn); else addEventListener?.call(document, type, fn, ...rest); };
    document.removeEventListener = (type, fn, ...rest) => { if (type === 'fullscreenchange') heard.delete(fn); else removeEventListener?.call(document, type, fn, ...rest); };
    // The browser tells the page after it has changed.
    const change = (element) => { document.fullscreenElement = element; for (const fn of [...heard]) fn({ type: 'fullscreenchange' }); };
    document.fullscreenEnabled = true;
    document.fullscreenElement = null;
    document.documentElement.requestFullscreen = async () => change(document.documentElement);
    document.exitFullscreen = async () => change(null);
    let told = null;
    const Strip = () => { told = useStudentFrameAccount(); return null; };
    const out = [];
    await draw(frameWith(routesFor('out', {}), { account: account({ onLogout: () => out.push('logged out') }) }), React.createElement(Strip));
    await press(find(container, (element) => element.hasAttribute('data-student-full-screen'))[0]);
    assert.deepEqual([document.fullscreenElement !== null, readStudentFullScreen('910004')], [true, true], 'in full screen, by the button');
    await React.act(async () => { told.onLogout(); });
    assert.deepEqual([out, document.fullscreenElement === null, readStudentFullScreen('910004')], [['logged out'], true, true]);
  }, { wide: true });
});

test('a grade open inside Grades is one level down in the frame (slice 2b): Up and its crumb close it, and Grades stays the place', async () => {
  await withVite(async ({ server }) => {
    const React = (await import('react')).default;
    const { studentFrameView } = await server.ssrLoadModule('/src/app/student/next/StudentFrameChrome.js');
    assert.ok(React);
    const frame = frameWith(routesFor('grades', { studentDashboardMode: 'grades' }));
    const inside = { level: LEVEL.GRADES, title: 'Unit 3 Review', onUp: () => {} };
    const open = studentFrameView(frame, 'wide', { inside });
    assert.deepEqual([open.up.kind, open.up.label, open.place.id], ['up', 'Grades', LEVEL.GRADES]);
    assert.deepEqual(open.crumbs.map((crumb) => crumb.label), ['Home', 'Grades', 'Unit 3 Review']);
    assert.equal(studentFrameView(frame, 'wide', {}).up.kind, 'place');
    // Another screen on the page never shows what Grades had open.
    assert.equal(studentFrameView(frameWith(routesFor('rewards', { studentDashboardMode: 'rewards' })), 'wide', { inside }).up.kind, 'place');
  });
});

test('Up from an open grade closes it and goes nowhere else', async () => {
  await withVite(async ({ server }) => {
    const React = (await import('react')).default;
    const { createRoot } = await import('react-dom/client');
    const { default: Chrome } = await server.ssrLoadModule('/src/app/student/next/StudentFrameChrome.js');
    const { useTellFrameInside } = await server.ssrLoadModule('/src/platform/student/nextView/studentFrameInside.js');
    const routes = routesFor('grades', { studentDashboardMode: 'grades' });
    let closed = 0;
    const Screen = ({ title }) => { useTellFrameInside({ level: LEVEL.GRADES, title, onUp: () => { closed += 1; } }); return null; };
    const container = document.createElement('div');
    document.body.appendChild(container);
    document.querySelector = () => null;
    const reactRoot = createRoot(container);
    const draw = (title) => React.act(async () => { reactRoot.render(React.createElement('div', null, React.createElement(Chrome, { frame: frameWith(routes) }), React.createElement(Screen, { title }))); });
    const ups = () => find(container, (element) => element.localName === 'button' && element.hasAttribute('data-student-up'));
    await draw('Unit 3 Review');
    const [up] = ups();
    await React.act(async () => { up[Object.keys(up).find((key) => key.startsWith('__reactProps$'))].onClick({}); });
    assert.deepEqual([closed, routes.calls], [1, []]);
    // The place's own link leads back to it from what is open below it, the same way.
    const [place] = find(container, (element) => element.getAttribute('data-place') === LEVEL.GRADES);
    await React.act(async () => { place[Object.keys(place).find((key) => key.startsWith('__reactProps$'))].onClick({ button: 0, preventDefault() {} }); });
    assert.deepEqual([closed, routes.calls], [2, []]);
    await draw(null);
    assert.equal(ups().length, 0, 'the screen closed it: Grades is the place again');
    await React.act(async () => { reactRoot.unmount(); });
  });
});

test('a Test Cycle card, which has its own way out, gets a real Up place only when it hands that over (slice 2d)', async () => {
  await withVite(async ({ server }) => {
    const React = (await import('react')).default;
    const { createRoot } = await import('react-dom/client');
    const { default: Chrome } = await server.ssrLoadModule('/src/app/student/next/StudentFrameChrome.js');
    const { useTellFrameInside } = await server.ssrLoadModule('/src/platform/student/nextView/studentFrameInside.js');
    const routes = routesFor('cycle', { studentDashboardMode: 'testCycle', activeTestCycleOrigin: 'assignments' });
    let left = 0;
    const Screen = (inside) => { useTellFrameInside({ level: LEVEL.TEST_CYCLE, onUp: () => { left += 1; }, ...inside }); return null; };
    const container = document.createElement('div');
    document.body.appendChild(container);
    document.querySelector = () => null;
    const reactRoot = createRoot(container);
    const draw = (inside) => React.act(async () => { reactRoot.render(React.createElement('div', null, React.createElement(Chrome, { frame: frameWith(routes) }), React.createElement(Screen, inside))); });
    const up = () => find(container, (element) => element.hasAttribute('data-student-up')).map((element) => [element.localName, element.textContent, element.getAttribute('aria-label')]);
    await draw({ title: null });
    assert.deepEqual(up(), [['span', 'Assignments', null]], 'nothing handed over: the place\'s name, as before');
    await draw({ title: 'Corrections' });
    assert.deepEqual(up(), [['button', 'Assignments', 'Up to Assignments']]);
    const [button] = find(container, (element) => element.localName === 'button' && element.hasAttribute('data-student-up'));
    await React.act(async () => { button[Object.keys(button).find((key) => key.startsWith('__reactProps$'))].onClick({}); });
    assert.deepEqual([left, routes.calls], [1, []], 'the screen\'s own way out, and nothing else');
    await draw({ title: 'Recovery', upLabel: 'Unit 3 Review' });
    assert.deepEqual(up(), [['button', 'Unit 3 Review', 'Up to Unit 3 Review']]);
    await draw({ title: 'Recovery', upLabel: 'Unit 4 Review' });
    assert.deepEqual(up(), [['button', 'Unit 4 Review', 'Up to Unit 4 Review']], 'the next one\'s, under the same title');
    await React.act(async () => { reactRoot.unmount(); });
  });
});

test('Grades\' badge counts the ways to raise the grade that can be taken now, and says so (slice 2b)', async () => {
  await withChrome(async ({ draw, container }) => {
    let asked = 0;
    const ways = [{ action: 'start' }, { action: 'openResult' }, { action: 'none' }];
    const routes = routesFor('ways', { studentDashboardMode: 'mathPath', studentWaysToRaiseNow: () => { asked += 1; return ways; } });
    const live = { assignments: [], tracker: {}, now: 1 };
    await draw(frameWith(routes, { live }));
    const badge = () => find(container, (element) => element.hasAttribute('data-place-count'))[0];
    assert.equal(badge().getAttribute('data-place-count'), '2');
    assert.match(badge().textContent, /2 ways to raise your grade/);
    await draw(frameWith(routes, { live }));
    assert.equal(asked, 1, 'not built again while nothing it reads has changed');
    await draw(frameWith(routes, { live, support: { declutter: true } }));
    assert.ok(!badge());
  });
});

test('while the frame is drawn the page says so, and one notice at a time for a student who declutters; both go when it does', async () => {
  await withChrome(async ({ draw }) => {
    const page = document.documentElement.dataset;
    await draw(frameWith(routesFor('one', {}), { support: { declutter: true } }));
    assert.deepEqual([page.studentFrame, page.studentNotices], ['drawn', 'one']);
    await draw(frameWith(routesFor('two', {})));
    assert.deepEqual([page.studentFrame, page.studentNotices], ['drawn', undefined]);
    await draw(frameWith(routesFor('exam', {}), { secureExam: 'exam-1', support: { declutter: true } }));
    assert.deepEqual([page.studentFrame, page.studentNotices], [undefined, undefined]);
  });
});

test('the account and the Rewards note say only what is known', async () => {
  await withVite(async ({ server }) => {
    const { studentFrameAccountFor, studentRewardsNote } = await server.ssrLoadModule('/src/app/student/next/StudentFrameChrome.js');
    assert.equal(studentFrameAccountFor(null), null);
    assert.deepEqual(studentFrameAccountFor(account()), { name: 'Riley Moreno', context: 'Algebra I · Period 2', points: 240 });
    const unknown = studentFrameAccountFor(account({ course: null, classPoints: { unavailable: true, account: { balance: 0 } } }));
    assert.deepEqual([unknown.context, unknown.points], ['Period 2', null], 'no course guessed, and points that did not load are not 0');
    const now = Date.now();
    assert.equal(studentRewardsNote({ grants: null }, 240, now), '240 Class Points');
    assert.equal(studentRewardsNote({ grants: [] }, 1, now), '1 Class Point');
    assert.equal(studentRewardsNote({ inventoryUnavailable: true, grants: [] }, null, now), '');
  });
});

test('the top bar says a lost connection while it is lost, in place of "Saved", and never over what it says of the work', async () => {
  const React = (await import('react')).default;
  for (const wide of [true, false]) {
    await withChrome(async ({ draw, container }) => {
      let onLine = true;
      Object.defineProperty(globalThis.navigator, 'onLine', { configurable: true, get: () => onLine });
      const heard = { online: new Set(), offline: new Set() };
      window.addEventListener = (type, run) => { heard[type]?.add(run); };
      window.removeEventListener = (type, run) => { heard[type]?.delete(run); };
      const turn = (type, to) => React.act(async () => { onLine = to; heard[type].forEach((run) => run()); });
      const said = () => find(container.querySelectorAll('header')[0], (element) => element.getAttribute('class') === 'sv-saved').map((element) => [element.getAttribute('data-save-tone'), element.textContent]);
      // On a phone the top bar says only what is wrong.
      const saved = wide ? [['saved', '✓ Saved']] : [];
      const lost = [['offline', 'No internet connection']];
      const routes = routesFor('connection', {});
      await draw(frameWith(routes));
      assert.deepEqual(said(), saved);
      await turn('offline', false);
      assert.deepEqual(said(), lost, 'at once, with no new draw by App');
      // Work that is waiting, or needs the student, says more: its own words stay.
      for (const saveStatus of [{ tone: 'offline', text: 'Offline, one answer is waiting' }, { tone: 'attention', text: 'Not saved yet' }]) {
        await draw(frameWith(routes, { saveStatus }));
        assert.deepEqual(said(), [[saveStatus.tone, saveStatus.text]]);
      }
      await draw(frameWith(routes, { saveStatus: null }));
      assert.deepEqual(said(), lost);
      await draw(frameWith(routes));
      await turn('online', true);
      assert.deepEqual(said(), saved, 'and gone when the connection is back');
      await turn('offline', undefined);
      assert.deepEqual(said(), saved, 'a browser that cannot say is never called offline');
    }, { wide });
  }
});
