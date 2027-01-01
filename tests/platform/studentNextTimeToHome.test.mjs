// THE NEW HOME IS DRAWN IN THE FIRST DRAW (the student view build, slice 4).
//
// The new view showed a student's first assignment over half a second later
// than today's on a slow Chromebook: "Opening…" first, then the frame, then
// Home, each waiting behind App's own draws. Now sign-in waits for the two
// files beside the student's record, and one draw holds the frame and Home.
// React really draws the slot, its chrome and the screen here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { installMinimalDom } from './helpers/minimalDom.mjs';

const ID = '910004';
const values = new Map([[`mathmaster:newStudentView:${ID}`, 'on']]);
const storage = {
  getItem: (key) => values.get(key) ?? null, setItem: (key, value) => { values.set(key, String(value)); }, removeItem: (key) => { values.delete(key); },
  key: (index) => [...values.keys()][index] ?? null, get length() { return values.size; },
};
installMinimalDom({ localStorage: storage, sessionStorage: storage });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.__NEW_STUDENT_VIEW__ = true;
Object.defineProperty(globalThis.navigator, 'onLine', { value: false, configurable: true });
const html = document.documentElement;
html.dataset ||= {};

const { createServer } = await import('vite');
const server = await createServer({ configFile: false, root: new URL('../../', import.meta.url).pathname, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null } });
test.after(() => server.close());
const React = (await import('react')).default;
const { createRoot } = await import('react-dom/client');
const { flushSync } = (await import('react-dom')).default;
const slot = await server.ssrLoadModule('/src/app/student/next/studentFrameSlot.js');
const { StudentNextScreen, withinFrameWait } = await server.ssrLoadModule('/src/app/student/next/studentNextScreen.js');
const { studentViewMayOpen } = await server.ssrLoadModule('/src/platform/student/nextView/studentViewPreference.js');
const { createElement: h } = React;

// What the page says at each commit, before it is painted, and how often the shell above was drawn for it.
const visit = async ({ chrome, id = ID, atOnce = false, arriving = false, waitMs = 20 } = {}) => {
  const said = [];
  const draws = { shell: 0, home: 0 };
  const props = { next: { student: { id }, arriving } };
  const container = document.createElement('div');
  document.body.appendChild(container);
  const Home = () => { draws.home += 1; return h('p', null, 'new Home'); };
  const Watch = () => { React.useLayoutEffect(() => { said.push(container.textContent); }); return null; };
  const Shell = () => { draws.shell += 1; return h(slot.StudentFrameSlot, { chrome, frame: null }, h(StudentNextScreen, { next: Home, today: () => h('p', null, 'today\'s Home'), props: { ...props }, waitMs }), h(Watch)); };
  const root = createRoot(container, { onCaughtError: () => {} });
  await React.act(async () => { if (atOnce) flushSync(() => root.render(h(Shell))); else root.render(h(Shell)); });
  return { said, draws, container, props, text: () => container.textContent, redraw: () => React.act(async () => { root.render(h(Shell)); }), close: () => React.act(async () => { root.unmount(); }) };
};

test('before the code is here the student waits; once it is, the first draw holds the frame and Home', async () => {
  assert.equal(slot.studentFrameIsHere(), false);
  assert.equal(slot.studentViewOptedIn(ID, { search: '', storage }), true);
  let release;
  const late = React.lazy(() => new Promise((resolve) => { release = resolve; }));
  const before = await visit({ chrome: late });
  assert.equal(before.said[0], 'Opening…', 'the code is still on its way');
  release({ default: () => null });
  await before.close();

  const { default: Chrome } = await slot.loadStudentFrame();
  assert.equal(typeof Chrome, 'function');
  assert.equal(slot.studentFrameIsHere(), true);
  // The first draw after the code arrived, one React may not interrupt: a lazy() would draw nothing in it.
  const page = await visit({ atOnce: true });
  assert.equal(page.said[0], 'new Home', 'nothing else first');
  assert.ok(!page.said.includes('Opening…'));
  assert.equal(html.dataset.studentView, 'new', 'the frame is on the page with it');
  assert.equal(page.draws.home, 1, 'and Home is worked out once');
  assert.equal(page.draws.shell, 1, 'nothing above it is drawn again for it');
  await page.close();
  assert.equal(html.dataset.studentView, undefined);
});

test('a frame that is here but cannot be drawn leaves today\'s Home, before anything is painted', async () => {
  await slot.loadStudentFrame();
  // A long wait, so that waiting for it at all would show.
  const page = await visit({ waitMs: 60000, chrome: () => { throw new Error('the rail could not be drawn'); } });
  assert.equal(page.text(), 'today\'s Home');
  assert.ok(!page.said.includes('Opening…'), 'no wait for a frame that will not come');
  assert.equal(html.dataset.studentView, undefined);
  await page.close();
});

test('the frame leaving later still gives today\'s Home back', async () => {
  await slot.loadStudentFrame();
  const page = await visit();
  assert.equal(page.text(), 'new Home');
  delete html.dataset.studentView;
  await page.redraw();
  assert.equal(page.text(), 'today\'s Home', 'drawn together is not kept once the frame has gone');
  await page.close();
});

test('sign-in\'s wait covers the Home this student will have, and the frame only with the new one', async () => {
  const { withNextHome } = await server.ssrLoadModule('/src/app/student/next/studentNextScreen.js');
  let arrive;
  const asked = [];
  const pair = withNextHome({ prefetch: async () => { asked.push('today'); } }, { prefetch: () => { asked.push('new'); return new Promise((resolve) => { arrive = resolve; }); } });
  let ready = false;
  const waiting = pair.prefetchFor(ID).then(() => { ready = true; });
  await new Promise((resolve) => { setTimeout(resolve, 20); });
  assert.deepEqual([asked, ready], [['new'], false], 'waits for the new Home');
  arrive();
  await waiting;
  assert.equal(ready, true);
  values.set(`mathmaster:newStudentView:${ID}`, 'on');
  pair.prefetchEarly();
  assert.deepEqual(asked, ['new', 'new'], 'this device has had it: asked for before sign-in is read');
  asked.pop();
  const held = [...values];
  values.clear();
  pair.prefetchEarly();
  assert.deepEqual(asked, ['new'], 'a device no student has opened it on fetches nothing early');
  held.forEach(([key, value]) => values.set(key, value));
  assert.equal(pair.prefetchFor(ID), null, 'a second sign-in on the page has nothing to wait for');
  values.set('mathmaster:newStudentView:910005', 'off');
  await pair.prefetchFor('910005');
  assert.deepEqual(asked, ['new', 'today'], 'sent back to today\'s view: today\'s Home, and only that');
});

test('what only today\'s Home reads is worked out when it is drawn, and never for the new one', async () => {
  const { StudentAssignmentsCenter } = await server.ssrLoadModule('/src/app/lazyScreens.js');
  const { home } = StudentAssignmentsCenter;
  const worked = [];
  const props = { recommended: { student: { id: ID }, pacing: null, pathOptions: null }, next: { student: { id: ID }, forToday: () => { worked.push('path'); return { pacing: 'its pacing', pathOptions: 'its choices' }; } } };
  assert.deepEqual(home.forToday(props).recommended, { student: { id: ID }, pacing: 'its pacing', pathOptions: 'its choices' });
  assert.equal(home.next.forToday, undefined, 'the new Home has no such card');
  assert.deepEqual(worked, ['path']);
  assert.equal(home.forToday({ next: null }).next, null, 'and a page that hands none is drawn as it is');
});

test('a page opened at another place\'s address never draws Home on the way there; when it stays on Home, Home is drawn', async () => {
  await slot.loadStudentFrame();
  values.set('mathmaster:newStudentView:910006', 'on');
  const page = await visit({ arriving: true, id: '910006' });
  assert.equal(page.text(), 'Opening…');
  assert.equal(html.dataset.studentView, 'new', 'the frame is there, with its places');
  assert.equal(page.draws.home, 0, 'so Home reads nothing');
  page.props.next = { ...page.props.next, arriving: false };
  await page.redraw();
  assert.equal(page.text(), 'new Home');
  await page.close();
});

test('sign-in waits for the new view\'s code, and never longer than its limit', async () => {
  assert.equal(await withinFrameWait(Promise.resolve('here'), 5000), 'here');
  const started = Date.now();
  await withinFrameWait(new Promise(() => {}), 20);
  assert.ok(Date.now() - started < 1000, 'a file that never comes holds no student out');
});

test('a device asks for the new view\'s files early only when it may open it', () => {
  const holding = (...keys) => ({ length: keys.length, key: (index) => keys[index] });
  assert.equal(studentViewMayOpen({ search: '', storage: holding('mathmaster:theme') }), false, 'a device no student has opened it on, a teacher\'s own among them');
  assert.equal(studentViewMayOpen({ search: '', storage: holding() }), false);
  assert.equal(studentViewMayOpen({ search: '', storage: holding('mathmaster:theme', `mathmaster:newStudentView:${ID}`) }), true);
  assert.equal(studentViewMayOpen({ search: '?studentView=new', storage: holding() }), true);
  assert.equal(studentViewMayOpen({ search: '?classic=1', storage: holding(`mathmaster:newStudentView:${ID}`) }), false);
  assert.equal(studentViewMayOpen({ search: '', storage: { ...holding(`mathmaster:newStudentView:${ID}`), getItem: () => 'off' } }), false, 'sent back to today\'s view');
  assert.equal(studentViewMayOpen({ search: '', storage: null }), false);
  assert.equal(studentViewMayOpen({ search: '', storage: { length: 1, key: () => { throw new Error('blocked'); } } }), false);
});
