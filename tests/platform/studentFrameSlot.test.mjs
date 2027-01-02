// TODAY'S SCREEN INSIDE THE NEW STUDENT VIEW'S SLOT (the student view build,
// slice 1a; the audit's C3 and C4: docs/plans/2026-12-19-student-view-build-
// design-check.md, section 2).
//
// React really mounts StudentFrameSlot (react-dom/client on
// helpers/minimalDom.mjs) around a stand-in for today's screen that holds a
// half-typed answer in its own state and a focused field. The chrome's file is
// held back, then:
//   arrives      the answer, the field (the same DOM node) and its focus are
//                unchanged, today's screen mounted once, and the page carries
//                <html data-student-view="new">;
//   fails to load (a chunk-load error)  the same, without the attribute; the
//                device stays opted in (the next load may fetch it), and the
//                failure is kept as a chunk-load note on the device;
//   throws while drawing  the same, and the device's opt-in is cleared, so
//                the next load is today's view; kept as a render-error note.
import test from 'node:test';
import assert from 'node:assert/strict';
import { installMinimalDom } from './helpers/minimalDom.mjs';

const memoryStorage = (initial = {}) => {
  const values = new Map(Object.entries(initial));
  return {
    values,
    getItem: (key) => (values.has(key) ? values.get(key) : null),
    setItem: (key, value) => { values.set(key, String(value)); },
    removeItem: (key) => { values.delete(key); },
    key: (index) => [...values.keys()][index] ?? null,
    get length() { return values.size; },
    clear: () => values.clear(),
  };
};

const OPT_IN = 'mathmaster:newStudentView:910004';

let viteServer = null;
const chromeLoader = async () => {
  if (viteServer) return viteServer;
  const { createServer } = await import('vite');
  const root = new URL('../../', import.meta.url).pathname;
  viteServer = await createServer({ configFile: false, root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null } });
  return viteServer;
};
test.after(async () => { await viteServer?.close(); });
const DIAGNOSTICS = 'mm:client-diagnostics';

const openSlot = async () => {
  const localStorage = memoryStorage({ [OPT_IN]: 'on' });
  const restoreDom = installMinimalDom({ localStorage, sessionStorage: memoryStorage() });
  // Offline: a render-error note is kept on the device and not sent (the
  // crash reporter is a chunk of its own, not loaded here).
  Object.defineProperty(globalThis.navigator, 'onLine', { value: false, configurable: true });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const hadSwitch = Object.prototype.hasOwnProperty.call(globalThis, '__NEW_STUDENT_VIEW__');
  const switchBefore = globalThis.__NEW_STUDENT_VIEW__;
  globalThis.__NEW_STUDENT_VIEW__ = true;
  const React = (await import('react')).default;
  const { createRoot } = await import('react-dom/client');
  const slot = await import(`../../src/app/student/next/studentFrameSlot.js?render=${Math.random()}`);
  // The chrome imports its parts (.jsx) and its stylesheet, so it is loaded
  // the way the build loads it: through Vite, with React left as node's own.
  const { default: StudentFrameChrome } = await (await chromeLoader()).ssrLoadModule('/src/app/student/next/StudentFrameChrome.js');
  const { act, createElement, lazy, useEffect, useState } = React;
  const settle = async () => {
    for (let round = 0; round < 6; round += 1) await act(async () => { await new Promise((resolve) => { setTimeout(resolve, 5); }); });
  };

  const mounts = [];
  const answer = {};
  function TodaysScreen() {
    const [typed, setTyped] = useState('');
    answer.type = setTyped;
    useEffect(() => { mounts.push('mount'); return () => { mounts.push('unmount'); }; }, []);
    return createElement('main', { 'data-todays-screen': '' }, createElement('input', { 'data-answer': '', value: typed, readOnly: true }));
  }

  let release;
  const chromeFile = new Promise((resolve, reject) => { release = { resolve, reject }; });
  const chrome = lazy(() => chromeFile);
  const container = document.createElement('div');
  document.body.appendChild(container);
  const caught = [];
  const root = createRoot(container, { onCaughtError: (error) => caught.push(error), onUncaughtError: (error) => caught.push(error) });

  // The shell asks once per page; this page's student is opted in.
  assert.equal(slot.studentViewOptedIn('910004', { search: '' }), true);
  await act(async () => { root.render(createElement(slot.StudentFrameSlot, { chrome }, createElement(TodaysScreen))); });
  await settle();
  const field = container.querySelector('input');
  assert.ok(field, 'today\'s screen is drawn at once, before the chrome\'s file arrives');
  field.focus();
  await act(async () => { answer.type('3x - 5 ='); });

  return {
    localStorage, release, settle, root, caught, StudentFrameChrome, React,
    state: () => ({
      field: container.querySelector('input'),
      value: container.querySelector('input')?.value,
      focused: document.activeElement,
      mounts: [...mounts],
      screens: container.querySelectorAll('main').length,
      studentView: document.documentElement.dataset.studentView,
      notes: JSON.parse(localStorage.getItem(DIAGNOSTICS) || '[]'),
    }),
    field,
    // Unmounts, and answers what the page's <html> carries afterwards.
    close: async () => {
      await act(async () => { root.unmount(); });
      const studentViewAfter = document.documentElement.dataset.studentView;
      if (hadSwitch) globalThis.__NEW_STUDENT_VIEW__ = switchBefore;
      else delete globalThis.__NEW_STUDENT_VIEW__;
      restoreDom();
      return studentViewAfter;
    },
  };
};

test('the chrome arrives: today\'s screen keeps its answer, its field and its focus, and mounted once', async () => {
  const page = await openSlot();
  let closed = false;
  try {
    assert.equal(page.state().studentView, undefined, 'before the chrome\'s file arrives, the page is today\'s');
    page.release.resolve({ default: page.StudentFrameChrome });
    await page.settle();
    const after = page.state();
    assert.equal(after.value, '3x - 5 =', 'the half-typed answer is kept');
    assert.equal(after.field, page.field, 'the same field: nothing of today\'s screen was drawn again');
    assert.equal(after.focused, page.field, 'and it still has the focus');
    assert.deepEqual(after.mounts, ['mount'], 'today\'s screen mounted once and never remounted');
    assert.equal(after.screens, 1, 'drawn once');
    assert.equal(after.studentView, 'new', 'the chrome marks the page while it is mounted');
    assert.equal(page.localStorage.getItem(OPT_IN), 'on');
    assert.deepEqual(page.caught, []);
    closed = true;
    assert.equal(await page.close(), undefined, 'and unmarks it when it unmounts');
  } finally {
    if (!closed) await page.close();
  }
});

test('the chrome\'s file fails to load: today\'s screen is untouched and the device stays opted in', async () => {
  const page = await openSlot();
  try {
    const error = new TypeError('Failed to fetch dynamically imported module: /assets/StudentFrameChrome-x.js');
    page.release.reject(error);
    await page.settle();
    const after = page.state();
    assert.equal(after.value, '3x - 5 =');
    assert.equal(after.field, page.field);
    assert.equal(after.focused, page.field);
    assert.deepEqual(after.mounts, ['mount']);
    assert.equal(after.screens, 1);
    assert.equal(after.studentView, undefined, 'no chrome, no new layout');
    assert.equal(page.localStorage.getItem(OPT_IN), 'on', 'a file that did not download clears nothing: the next load may fetch it');
    assert.deepEqual(after.notes.map((note) => [note.kind, note.source]), [['chunk-load', 'student-frame']]);
    assert.deepEqual(page.caught, [error], 'the slot\'s own boundary caught it; nothing reached the app\'s');
  } finally {
    await page.close();
  }
});

test('the chrome throws while drawing: today\'s screen is untouched and the device goes back to today\'s view', async () => {
  const page = await openSlot();
  try {
    const broken = () => { throw new Error('the rail could not be drawn'); };
    page.release.resolve({ default: broken });
    await page.settle();
    const after = page.state();
    assert.equal(after.value, '3x - 5 =');
    assert.equal(after.field, page.field);
    assert.equal(after.focused, page.field);
    assert.deepEqual(after.mounts, ['mount']);
    assert.equal(after.screens, 1);
    assert.equal(page.localStorage.getItem(OPT_IN), 'off', 'a chrome that crashes would crash every reload: the next load is today\'s view');
    assert.deepEqual(after.notes.map((note) => [note.kind, note.source]), [['render-error', 'student-frame']]);
  } finally {
    await page.close();
  }
});
