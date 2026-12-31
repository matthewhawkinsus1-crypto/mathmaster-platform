// THE NEW STUDENT VIEW'S FRAME, ITS DRAWN PARTS (the student view build,
// slice 1b: docs/plans/2026-12-19-student-view-build-design-check.md,
// sections 5 and 8): the rail and the bottom bar, the one Up place, and the
// account button whose Log Out still asks first while work is unsent.
//
// React really mounts each part (react-dom/client on helpers/minimalDom.mjs).
// The JSX file is compiled by Vite's SSR loader, with React itself left to
// node, so the parts and the test share one React. A press is the handler
// React put on the element, called as the browser would call it.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { installMinimalDom } from './helpers/minimalDom.mjs';
import { LEVEL } from '../../src/platform/student/navigationModel.js';
import { LOGOUT_RISK_MESSAGE } from '../../src/platform/student/logoutGuard.js';
import { studentUpPlace } from '../../src/platform/student/nextView/studentFramePlaces.js';
import { STUDENT_DESTINATION_DASHBOARD_MODE } from '../../src/platform/student/navigationModel.js';
import { studentPathFor } from '../../src/app/routes/appUrl.js';

// helpers/minimalDom.mjs matches tag names only: the rest is walked here.
const elements = (node) => node.childNodes.flatMap((child) => (child.nodeType === 1 ? [child, ...elements(child)] : []));
const find = (node, test) => elements(node).filter(test);
const withAttr = (name, value = undefined) => (element) => element.hasAttribute?.(name) && (value === undefined || element.getAttribute(name) === value);
const buttonSaying = (node, words) => find(node, (element) => element.localName === 'button' && element.textContent === words)[0];

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const withParts = async (run) => {
  const { createServer } = await import('vite');
  const server = await createServer({ configFile: false, root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null } });
  const restoreDom = installMinimalDom({});
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const React = (await import('react')).default;
  const { createRoot } = await import('react-dom/client');
  const container = document.createElement('div');
  document.body.appendChild(container);
  const reactRoot = createRoot(container);
  try {
    const parts = await server.ssrLoadModule('/src/app/student/next/StudentFrameParts.jsx');
    const draw = async (element) => { await React.act(async () => { reactRoot.render(element); }); };
    const propsOf = (node) => node[Object.keys(node).find((key) => key.startsWith('__reactProps$'))];
    const press = async (node, event = {}) => {
      const pressed = { button: 0, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...event };
      await React.act(async () => { propsOf(node).onClick(pressed); });
      return pressed;
    };
    await run({ React, parts, draw, press, container });
  } finally {
    await React.act(async () => { reactRoot.unmount(); });
    restoreDom();
    await server.close();
  }
};

test('the rail draws the six places as links, marks the current one, and opens a place by its destination', async () => {
  await withParts(async ({ React, parts, draw, press, container }) => {
    const opened = [];
    await draw(React.createElement(parts.StudentFramePlaces, { current: LEVEL.GRADES, counts: { [LEVEL.ASSIGNMENTS]: 2 }, onOpen: (id) => opened.push(id), pathFor: studentPathFor }));
    const nav = container.querySelector('nav');
    assert.equal(nav.getAttribute('aria-label'), 'Student places');
    const links = container.querySelectorAll('a');
    assert.deepEqual(links.map((link) => link.getAttribute('data-place')), [LEVEL.HOME, LEVEL.ASSIGNMENTS, LEVEL.GRADES, LEVEL.MATH_PATH, LEVEL.REWARDS, LEVEL.SECURE_EXAMS]);
    // Each is a real address (today's AX41), so it opens in a new tab too.
    // The same addresses today's StudentGlobalNav links to.
    assert.deepEqual(links.map((link) => link.getAttribute('href')), links.map((link) => studentPathFor({ dashboardMode: STUDENT_DESTINATION_DASHBOARD_MODE[link.getAttribute('data-place')] })));
    assert.equal(links[0].getAttribute('href'), '/');
    assert.deepEqual(links.map((link) => link.getAttribute('aria-current')), [null, null, 'page', null, null, null]);
    // The count is for the eye; its words are in the link's name.
    const [badge] = find(links[1], withAttr('data-place-count'));
    assert.equal(badge.getAttribute('data-place-count'), '2');
    assert.match(badge.textContent, /2 late or missing/);
    const press1 = await press(links[0]);
    assert.equal(press1.defaultPrevented, true);
    assert.deepEqual(opened, [LEVEL.HOME]);
    // The current place does not open again; a press with a modifier is the browser's.
    await press(links[2]);
    const ctrl = await press(links[3], { ctrlKey: true });
    assert.equal(ctrl.defaultPrevented, false);
    assert.deepEqual(opened, [LEVEL.HOME]);
  });
});

test('the phone\'s bar draws its four places; a decluttered frame draws no count badge', async () => {
  await withParts(async ({ React, parts, draw, container }) => {
    await draw(React.createElement(parts.StudentFramePlaces, { variant: 'bar', current: LEVEL.HOME, counts: { [LEVEL.ASSIGNMENTS]: 3 } }));
    assert.deepEqual(container.querySelectorAll('a').map((link) => link.getAttribute('data-place')), [LEVEL.HOME, LEVEL.ASSIGNMENTS, LEVEL.GRADES, LEVEL.MATH_PATH]);
    assert.equal(container.querySelector('nav').getAttribute('data-student-frame-places'), 'bar');
    assert.equal(find(container, withAttr('data-place-count')).length, 1);
    await draw(React.createElement(parts.StudentFramePlaces, { variant: 'bar', current: LEVEL.HOME, counts: { [LEVEL.ASSIGNMENTS]: 3 }, countBadges: false }));
    assert.equal(find(container, withAttr('data-place-count')).length, 0);
  });
});

test('the Up place is the place\'s name on a place, and below one a button naming the level above', async () => {
  await withParts(async ({ React, parts, draw, press, container }) => {
    // While today's screen keeps its own <h1>, the place's name is not a second one.
    await draw(React.createElement(parts.StudentUpPlace, { up: studentUpPlace(LEVEL.GRADES) }));
    assert.equal(container.querySelectorAll('h1').length, 0);
    assert.equal(container.querySelector('span').textContent, 'Grades');
    assert.equal(container.querySelectorAll('button').length, 0);
    await draw(React.createElement(parts.StudentUpPlace, { up: studentUpPlace(LEVEL.GRADES), asHeading: true }));
    const heading = container.querySelector('h1');
    assert.equal(heading.textContent, 'Grades');
    const went = [];
    await draw(React.createElement(parts.StudentUpPlace, { up: studentUpPlace(LEVEL.ASSIGNMENT_RESULT, { origin: LEVEL.GRADES }), onUp: (level) => went.push(level) }));
    const up = container.querySelector('button');
    assert.equal(up.getAttribute('aria-label'), 'Up to Grades');
    assert.equal(up.textContent, 'Grades');
    assert.equal(container.querySelectorAll('h1').length, 0);
    await press(up);
    assert.deepEqual(went, [LEVEL.GRADES]);
  });
});

test('Log Out asks first while work is unsent, and never blocks: "Log out anyway" is one press away', async () => {
  await withParts(async ({ React, parts, draw, press, container }) => {
    let loggedOut = 0;
    const account = (logoutRisk) => React.createElement(parts.StudentFrameAccount, { name: 'Riley Moreno', context: 'Period 2', onLogout: () => { loggedOut += 1; }, logoutRisk });
    const risk = { message: LOGOUT_RISK_MESSAGE };
    await draw(account(risk));
    const [me] = find(container, (element) => element.getAttribute?.('class') === 'sv-account__me');
    assert.equal(me.textContent, 'RM');
    assert.equal(me.getAttribute('aria-label'), 'Riley Moreno, Period 2. Account and Log out');
    await press(me);
    const logout = buttonSaying(container, 'Log Out');
    assert.ok(logout, 'the account panel offers Log Out');
    await press(logout);
    assert.equal(loggedOut, 0, 'with work unsent, Log Out asks before it logs out');
    const [question] = find(container, withAttr('data-logout-confirm', 'open'));
    assert.ok(question);
    assert.equal(question.getAttribute('role'), 'alertdialog');
    assert.match(question.textContent, /hasn't been sent yet/);
    const stay = buttonSaying(container, 'Stay and let it send');
    await press(stay);
    assert.equal(loggedOut, 0);
    assert.equal(find(container, withAttr('data-logout-confirm', 'open')).length, 0);
    await press(logout);
    await press(buttonSaying(container, 'Log out anyway'));
    assert.equal(loggedOut, 1);
    // Nothing unsent: Log Out logs out at once.
    await draw(account(null));
    await press(buttonSaying(container, 'Log Out'));
    assert.equal(loggedOut, 2);
    assert.equal(find(container, withAttr('data-logout-confirm', 'open')).length, 0);
  });
});
