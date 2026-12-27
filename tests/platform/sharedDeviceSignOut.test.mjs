// WHAT A SHARED DEVICE KEEPS AFTER A SIGN-OUT (src/app/shell/AppShell.jsx,
// src/app/student/usePracticeKeptForReturn.js).
//
// Every person signed in on a page has an App of their own: nothing App remembers
// passes to the next. The same person coming back has the App they left. Practice
// a student left is given back to that student and to nobody else.
//
// The shell and the hook themselves run here, with stand-ins for sign-in and App. The
// real app in a real browser: tests/browser/realRules/sharedDeviceSignOut.mjs.
// Synthetic identities only.

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const app = executableSource(readFileSync(new URL('../../src/App.jsx', import.meta.url), 'utf8'));
const { EMPTY_SCRATCHPAD_CACHE, SCRATCHPAD_CACHE_BUDGET_BYTES, cachedScratchpadIds, storeCachedScratchpad } = await import('../../src/platform/student/practiceScratchpadCache.js');

const STAND_INS = {
  '/src/auth/AuthProvider.jsx': 'export const page = { auth: null }; export const useAuth = () => page.auth;',
  '/src/App.jsx': 'export default function App() { return null; }',
  '/src/app/shell/SessionGate.jsx': 'export default function SessionGate() { return null; }',
  '/src/ui/Toast.jsx': 'export const messages = { cleared: 0 }; const clearMessages = () => { messages.cleared += 1; }; export const useToast = () => ({ clearMessages });',
  '/src/components/common/pageChrome.jsx': 'export const pageTitleFor = () => null; export const useDocumentTitle = () => {};',
  '/src/app/shell/useClassroomLaunchPreview.js': 'export const useClassroomLaunchPreview = () => null;',
};
let loader = null;
let mount = null;
before(async () => {
  loader = await startRerenderingLoader({ plugins: [{
    name: 'stand-ins',
    enforce: 'pre',
    load(id) { return STAND_INS[Object.keys(STAND_INS).find((path) => id.split('?')[0].endsWith(path))]; },
  }] });
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
  globalThis.window = { setTimeout: () => 0, clearTimeout: () => {} };
});
after(async () => { delete globalThis.window; await loader?.close(); });

/** The shell on one page: `show(status, uid)` is what sign-in says now; what it draws comes back. */
const openPage = async () => {
  const { page } = await loader.ssrLoadModule('/src/auth/AuthProvider.jsx');
  const { default: AppShell } = await loader.ssrLoadModule('/src/app/shell/AppShell.jsx');
  const { AfterAnotherPerson } = await loader.ssrLoadModule('/src/app/shell/afterAnotherPerson.js');
  page.auth = { status: 'loading', session: null, signOut: () => {} };
  const view = mount(AppShell, {});
  return (status, uid = null) => {
    page.auth = { status, session: uid ? { uid } : null, signOut: () => {} };
    view.update({});
    // The provider that says whether anybody was here before, and the App inside it.
    const provider = findElement(view.output, ({ type, props }) => type === AfterAnotherPerson.Provider && 'value' in props);
    if (!provider) return null;
    // App's key: React keeps an App, and all it holds, for as long as its key stays.
    return { person: provider.props.children.key, afterAnother: provider.props.value };
  };
};

test('nobody\'s App is drawn before somebody is signed in', async () => {
  const show = await openPage();
  assert.equal(show('signedOut'), null);
  assert.equal(show('linking'), null);
  assert.equal(show('ready', 'student:ONE').afterAnother, false, 'the first person has the address the page was opened at');
});

test('another person has an App of their own, and does not start at the address of the one before', async () => {
  for (const between of [['signedOut'], ['loading'], ['signedOut', 'linking', 'loading'], []]) {
    const show = await openPage();
    const one = show('ready', 'student:ONE');
    assert.ok(one.person !== undefined, 'App is keyed by its person');
    for (const status of between) assert.equal(show(status).person, one.person, `${status}: the App of the one who left goes on until somebody else comes`);
    const two = show('ready', 'student:TWO');
    assert.notEqual(two.person, one.person, `after ${between.join(', ') || 'nothing between'}`);
    assert.equal(two.afterAnother, true);
    show('signedOut');
    const oneAgain = show('ready', 'student:ONE');
    assert.ok(oneAgain.person !== two.person && oneAgain.person !== one.person, 'the first again, after somebody else: an App of their own too');
    assert.equal(oneAgain.afterAnother, true);
  }
});

test('the same person coming back has the App they left', async () => {
  const show = await openPage();
  const one = show('ready', 'student:ONE');
  show('signedOut');
  show('loading');
  assert.deepEqual(show('ready', 'student:ONE'), one);
});

test('what the page was telling or asking someone goes when their sign-in ends, and again as the next one comes in', async () => {
  const { messages } = await loader.ssrLoadModule('/src/ui/Toast.jsx');
  const show = await openPage();
  const clearedBy = (status, uid) => { messages.cleared = 0; show(status, uid); return messages.cleared > 0; };
  show('ready', 'student:ONE');
  assert.equal(clearedBy('ready', 'student:ONE'), false, 'nothing while they are signed in');
  assert.equal(clearedBy('signedOut'), true, 'their session ended');
  assert.equal(clearedBy('loading'), false);
  assert.equal(clearedBy('ready', 'student:TWO'), true, 'what a late answer said after the first one left');
  assert.equal(clearedBy('ready', 'student:THREE'), true, 'one straight after another');
});

test('a question left open is cancelled, never left for the next person to answer', async () => {
  const real = await startRerenderingLoader();
  try {
    const { mount: mountReal } = await real.ssrLoadModule(RERENDERING_SHIM);
    const { ToastProvider } = await real.ssrLoadModule('/src/ui/Toast.jsx');
    globalThis.document = { activeElement: null };
    const view = mountReal(ToastProvider, { children: null });
    const page = () => view.output.props.value;
    const drawn = (words) => JSON.stringify(view.output).includes(words);
    page().toastInfo('A message for one person', '');
    const answer = page().confirm({ title: 'A question for one person' });
    assert.ok(drawn('A message for one person') && drawn('A question for one person'));
    page().clearMessages();
    assert.equal(await answer, false);
    assert.ok(!drawn('A message for one person') && !drawn('A question for one person'));
  } finally {
    delete globalThis.document;
    await real.close();
  }
});

test('what a module remembers for a person is forgotten when somebody else is signed in, and not before', async () => {
  const { forOnePerson } = await loader.ssrLoadModule('/src/platform/runtime/personMemory.js');
  const said = forOnePerson(new Set());
  const show = await openPage();
  show('ready', 'student:ONE');
  said.add('one');
  show('signedOut');
  show('ready', 'student:ONE');
  assert.equal(said.size, 1, 'the same person');
  show('signedOut');
  show('ready', 'student:TWO');
  assert.equal(said.size, 0, 'the next one');
  said.add('two');
  show('ready', 'student:TWO');
  assert.equal(said.size, 1);
});

test('the next student has their own time warnings, late-pass answer, example questions and question notes', async () => {
  const { forgetPerson } = await import('../../src/platform/runtime/personMemory.js');
  const { takeDueTimeAlert } = await import('../../src/platform/student/timeLeftAlerts.js');
  const due = () => takeDueTimeAlert({ key: 'a:dol:1', remainingMs: 100_000 });
  assert.ok(due());
  assert.equal(due(), null, 'said once');
  forgetPerson();
  assert.ok(due(), 'and once to the next');

  for (const [file, names] of [
    ['components/student/ClosedWorkLatePass.jsx', ['answers', 'practiced']],
    ['platform/supports/workedExample/WorkedExamplePlayer.jsx', ['whyAnswers']],
    ['QuestionResolutionBoundary.jsx', ['recordedSignatures']],
  ]) {
    const source = executableSource(readFileSync(new URL(`../../src/${file}`, import.meta.url), 'utf8'));
    for (const name of names) assert.match(source, new RegExp(`\\nconst ${name} = forOnePerson\\(new (Map|Set)\\(\\)\\);`), `${file}: ${name}`);
    assert.doesNotMatch(source, /\n(const|let) \w+ = new (Map|Set)\(\);/, `${file}: nothing else remembered for whoever is there`);
  }
});

test('what the page noticed about one student is never said of the next', async (t) => {
  const { forgetPerson } = await import('../../src/platform/runtime/personMemory.js');
  const { createAttemptSignalTracker, sharedPageAwayClock } = await import('../../src/platform/signals/attemptSignalFacts.js');
  const { notePlatformLinkOpened, resetSignalPageNotes } = await import('../../src/platform/signals/signalPageNotes.js');
  t.mock.timers.enable({ apis: ['Date'], now: 10_000_000 });
  const heard = {};
  globalThis.document = { hidden: false, addEventListener: (name, listener) => { heard[name] = listener; } };
  globalThis.window.addEventListener = () => {};
  const page = (hidden) => { document.hidden = hidden; heard.visibilitychange(); };
  const wait = (ms) => t.mock.timers.tick(ms);
  try {
    const clock = sharedPageAwayClock();
    /** Somebody opens a question now and answers both of its parts: the kinds of fact it raises. */
    const answers = () => {
      const tracker = createAttemptSignalTracker({ clock });
      const state = (a, b) => ({ responseKey: JSON.stringify({ a, b }), parts: [{ id: 'a', isCorrect: Boolean(a) }, { id: 'b', isCorrect: Boolean(b) }] });
      tracker.noteAnswerState(state('', ''));
      wait(1000);
      tracker.noteAnswerState(state('1', '2'));
      return tracker.attemptSubmitted({ answerState: state('1', '2'), attemptNumber: 1 }).map(({ kind }) => kind);
    };
    const said = answers();
    const away = () => { page(true); wait(20_000); page(false); wait(1000); };

    away();
    assert.equal(answers().length, said.length + 1, 'the one who was away');
    away();
    forgetPerson();
    assert.deepEqual(answers(), said, 'the next one, who was not');

    page(true);
    wait(20_000);
    forgetPerson();
    page(false);
    assert.deepEqual(answers(), said, 'an absence that began before they came');

    clock.pageCopied();
    forgetPerson();
    assert.equal(clock.clipboardIsFromPage(), false, 'nor what somebody else copied');

    notePlatformLinkOpened(Date.now());
    clock.platformLinkOpened();
    forgetPerson();
    wait(200);
    away();
    assert.equal(answers().length, said.length + 1, 'nor a link somebody else opened');
  } finally {
    resetSignalPageNotes();
    delete globalThis.document;
  }
});

test('a notice one student put away is shown to the next, and stays away for the first', async () => {
  const { default: AssignmentNotice } = await loader.ssrLoadModule('/src/components/student/AssignmentNotice.jsx');
  const stored = new Map();
  globalThis.window.sessionStorage = { getItem: (key) => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) };
  const shownTo = (studentId) => mount(AssignmentNotice, { studentId, assignmentId: 'a-one', kind: 'late', title: 'Late, still open' });
  const first = shownTo('S_ONE');
  findElement(first.output, ({ type }) => type === 'button').props.onClick();
  assert.equal(first.output, null);
  assert.ok(shownTo('S_TWO').output);
  assert.equal(shownTo('S_ONE').output, null);
  delete globalThis.window.sessionStorage;
});

test('App asks whether somebody was here before it reads the page\'s address or its Classroom link', () => {
  const asked = app.indexOf('const afterAnother = useAfterAnotherPerson();');
  assert.ok(asked > 0);
  assert.match(app, /useState\(\(\) => \(\s*afterAnother \|\| typeof window === 'undefined'\s*\? null\s*: readUrlArrival\(/);
  assert.match(app, /useEffect\(\(\) => \{\s*if \(afterAnother\) return;\s*let launch = null;/);
  assert.equal([...app.matchAll(/readUrlArrival\(|parseClassroomLaunchSearch\(/g)].length, 2, 'and reads each in one place');
  // The address of the one who left is gone before the next App is drawn, however they left.
  assert.match(app, /if \(auth\.status !== 'ready' && signedInOnThisPageRef\.current\) \{\s*setUrlArrival\(null\);\s*resetAddressToHome\(\);/);
});

/** App, as far as Practice Mode goes: what it holds, and the hook, for whoever is signed in. */
const openApp = async () => {
  const { usePracticeKeptForReturn } = await loader.ssrLoadModule('/src/app/student/usePracticeKeptForReturn.js');
  const { useState } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const holds = {};
  const view = mount(({ user }) => {
    const [tracker, setTracker] = useState({});
    const [scratchpads, setScratchpads] = useState(EMPTY_SCRATCHPAD_CACHE);
    usePracticeKeptForReturn(user, tracker, setTracker, scratchpads, setScratchpads);
    Object.assign(holds, { tracker, setTracker, scratchpads, setScratchpads });
    return null;
  }, { user: null });
  return { holds, signedIn: (id, role = 'student') => view.update({ user: id ? { id, role } : null }), end: () => view.unmount() };
};
const drawingOf = (name, size = 10) => storeCachedScratchpad(EMPTY_SCRATCHPAD_CACHE, { baseId: name, writes: [{ docId: name, data: { dataUrl: 'x'.repeat(size) } }] });
/** A student practises, their session ends, and somebody else's App takes the place of theirs. */
const leaves = async (id, { tracker = {}, scratchpads = EMPTY_SCRATCHPAD_CACHE } = {}) => {
  const page = await openApp();
  page.signedIn(id);
  page.holds.setTracker(tracker);
  page.holds.setScratchpads(scratchpads);
  page.signedIn(null);
  page.end();
};
const comesIn = async (id, role) => { const page = await openApp(); page.signedIn(id, role); return page; };

test('practice left behind is given back to the student whose it is, and to nobody else', async () => {
  const tracker = { 'a-closed': { 0: { status: 'correct' } } };
  await leaves('S_ONE', { tracker, scratchpads: drawingOf('a-closed__question_0') });

  for (const [id, role] of [['S_TWO'], ['S_ONE', 'teacher'], [null]]) {
    const other = await comesIn(id, role);
    assert.deepEqual(other.holds.tracker, {}, `${id} ${role || ''}`);
    assert.equal(other.holds.scratchpads, EMPTY_SCRATCHPAD_CACHE);
    other.end();
  }

  const one = await comesIn('S_ONE');
  assert.deepEqual(one.holds.tracker, tracker);
  assert.deepEqual(cachedScratchpadIds(one.holds.scratchpads), ['a-closed__question_0']);
});

test('two students who both left practice each get their own', async () => {
  await leaves('S_THREE', { tracker: { a: { 0: { status: 'correct' } } } });
  await leaves('S_FOUR', { tracker: { a: { 0: { status: 'attempted' } } } });
  assert.equal((await comesIn('S_THREE')).holds.tracker.a[0].status, 'correct');
  assert.equal((await comesIn('S_FOUR')).holds.tracker.a[0].status, 'attempted');
});

test('practice emptied before the App ended, as Log Out does, is not brought back', async () => {
  await leaves('S_FIVE', { tracker: { a: { 0: { status: 'correct' } } } });
  const back = await comesIn('S_FIVE');
  back.holds.setTracker({});
  back.holds.setScratchpads(EMPTY_SCRATCHPAD_CACHE);
  back.signedIn(null);
  back.end();
  assert.deepEqual((await comesIn('S_FIVE')).holds.tracker, {});
  assert.match(app, /const handleLogout = async \(\) => \{[\s\S]*?setPracticeTracker\(\{\}\);\s*setPracticeScratchpads\(EMPTY_SCRATCHPAD_CACHE\);[\s\S]*?await auth\.signOut\(\);/);
});

test('a day of students keeps every marked answer, and the drawings within a budget, the oldest going first', async () => {
  const size = SCRATCHPAD_CACHE_BUDGET_BYTES - 1000;
  const ids = ['D1', 'D2', 'D3', 'D4', 'D5'];
  for (const id of ids) await leaves(id, { tracker: { a: { 0: { status: id } } }, scratchpads: drawingOf(`a__question_${id}`, size) });
  const returned = [];
  for (const id of ids) returned.push(await comesIn(id));
  assert.deepEqual(returned.map(({ holds }) => holds.tracker.a[0].status), ids);
  assert.deepEqual(returned.map(({ holds }) => cachedScratchpadIds(holds.scratchpads).length), [0, 0, 1, 1, 1]);
});
