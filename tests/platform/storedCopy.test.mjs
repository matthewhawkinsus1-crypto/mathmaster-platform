// WHAT A TEACHER'S BROWSER KEEPS, AND WHEN IT IS DELETED (src/app/teacher/storedCopy.js).
//
// The deciding, with a made-up store and server. That the real store is read and deleted as this says is
// tests/browser/realRules/storedCopyJourney.mjs (npm run test:stored-copy-browser:emulator).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { repo, firstLoadGraph, teacherFirstLoadGraph } from './helpers/firstLoadGraph.mjs';

let loader;
let copy;
let prefetch;
before(async () => {
  loader = await startAppModuleLoader();
  copy = await loader.ssrLoadModule('/src/app/teacher/storedCopy.js');
  prefetch = await loader.ssrLoadModule('/src/app/teacher/teacherPanelPrefetch.js');
  (await loader.ssrLoadModule('/src/firebase.js')).app.options ||= { projectId: 'made-up' };
});
after(() => loader?.close());

const storageOf = (start = {}) => {
  const map = new Map(Object.entries(start));
  return { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => map.set(key, String(value)), removeItem: (key) => map.delete(key), map };
};
// `looks`: what each look at the store finds, the last again and again.
const setUp = ({ looks = [{ unsent: 0, tabs: 1 }], mark = null, server = [], atRest = true, online = true, removeFails = false } = {}) => {
  const did = [];
  let nowMs = 1_000_000_000;
  let at = 0;
  const storage = storageOf(mark ? { [copy.MARK_KEY]: JSON.stringify(mark) } : {});
  const made = copy.createStoredCopy({
    store: {
      look: async () => { const found = looks[Math.min(at, looks.length - 1)]; at += 1; if (found instanceof Error) throw found; return found; },
      remove: async () => { did.push('delete'); if (removeFails) throw new Error('refused'); },
    },
    storage,
    session: storageOf(),
    reload: () => did.push('reload'),
    online: () => online,
    serverRoster: async () => { did.push('ask the server'); return server; },
    atRest: () => (typeof atRest === 'function' ? atRest() : atRest),
    now: () => nowMs,
    pause: async (ms) => { nowMs += ms; if (ms === 3000) await new Promise(() => {}); },
  });
  return { ...made, did, mark: () => JSON.parse(storage.getItem(copy.MARK_KEY)), later: (ms) => { nowMs += ms; }, signOut: async () => { did.push('sign out'); } };
};
const HAD = { uid: 't1', ids: ['a', 'b'] };

test('signing out deletes what is kept, after the sign-out, and loads the page again', async () => {
  const it = setUp({ mark: HAD });
  await it.logOut(it.signOut);
  assert.deepEqual(it.did, ['sign out', 'delete', 'reload']);
  assert.equal(it.mark(), null);
});

test('writes on their way are waited for, before the sign-out', async () => {
  const it = setUp({ looks: [{ unsent: 2, tabs: 1 }, { unsent: 1, tabs: 1 }, { unsent: 0, tabs: 1 }] });
  await it.logOut(it.signOut);
  assert.deepEqual(it.did, ['sign out', 'delete', 'reload']);
});

for (const [name, setting] of [
  ['work not sent yet, whoever\'s', { looks: [{ unsent: 1, tabs: 1 }] }],
  ['work not sent yet, offline', { looks: [{ unsent: 1, tabs: 1 }], online: false }],
  ['a tab still open', { looks: [{ unsent: 0, tabs: 2 }] }],
  ['a store that cannot be read', { looks: [new Error('blocked')] }],
]) {
  test(`signing out with ${name}: signed out all the same, nothing lost, and it is owed without a student's id`, async () => {
    const it = setUp({ ...setting, mark: HAD });
    await it.logOut(it.signOut);
    assert.deepEqual(it.did, ['sign out']);
    assert.deepEqual(it.mark(), { uid: 't1', ids: [], due: true });
  });
}

test('a delete the browser refuses is owed, and the page still loads again: Firestore has closed', async () => {
  const it = setUp({ mark: HAD, removeFails: true });
  await it.logOut(it.signOut);
  assert.deepEqual(it.did, ['sign out', 'delete', 'reload']);
  assert.deepEqual(it.mark(), { uid: 't1', ids: [], due: true });
});

test('a tab that leaves with the sign-out is waited for', async () => {
  const two = { unsent: 0, tabs: 2 };
  const it = setUp({ looks: [two, two, two, { unsent: 0, tabs: 1 }] });
  await it.logOut(it.signOut);
  assert.deepEqual(it.did, ['sign out', 'delete', 'reload']);
});

test('a sign-out that fails is the caller\'s to hear of, and deletes nothing', async () => {
  const it = setUp();
  await assert.rejects(it.logOut(async () => { throw new Error('no'); }), /no/);
  assert.deepEqual(it.did, []);
});

test('Home remembers who it had, and a student who joins changes nothing else', async () => {
  const first = setUp();
  await first.followRoster({ uid: 't1', ids: ['a'] });
  assert.deepEqual([first.mark(), first.did], [{ uid: 't1', ids: ['a'] }, []]);
  const joined = setUp({ mark: HAD });
  await joined.followRoster({ uid: 't1', ids: ['a', 'b', 'c'] });
  assert.deepEqual([joined.mark(), joined.did], [{ uid: 't1', ids: ['a', 'b', 'c'] }, []]);
});

test('a student who left, by the server\'s own list: deleted, and the page loads again', async () => {
  const it = setUp({ mark: HAD, server: ['a'] });
  await it.followRoster({ uid: 't1', ids: ['a'] });
  assert.deepEqual(it.did, ['ask the server', 'delete', 'reload']);
  assert.deepEqual(it.mark(), { uid: 't1', ids: ['a'] });
});

test('the last student left: an empty list from the server counts', async () => {
  const it = setUp({ mark: HAD, server: [] });
  await it.followRoster({ uid: 't1', ids: [] });
  assert.deepEqual(it.did, ['ask the server', 'delete', 'reload']);
});

test('a list short only on the page, or a server that does not answer with one: nothing is deleted', async () => {
  const short = setUp({ mark: HAD, server: ['a', 'b'] });
  await short.followRoster({ uid: 't1', ids: [] });
  assert.deepEqual([short.did, short.mark()], [['ask the server'], HAD]);
  const none = setUp({ mark: HAD, server: null });
  await none.followRoster({ uid: 't1', ids: [] });
  assert.deepEqual([none.did, none.mark()], [['ask the server'], HAD]);
});

test('another teacher on this browser, or a delete owed: deleted without asking the server', async () => {
  for (const mark of [{ uid: 't2', ids: ['z'] }, { uid: 't1', ids: [], due: true }]) {
    const it = setUp({ mark });
    await it.followRoster({ uid: 't1', ids: ['a'] });
    assert.deepEqual([it.did, it.mark()], [['delete', 'reload'], { uid: 't1', ids: ['a'] }]);
  }
});

test('never while the teacher is busy, there is unsent work, or another tab is open: owed, and done on a later Home', async () => {
  for (const setting of [{ atRest: false }, { looks: [{ unsent: 1, tabs: 1 }] }, { looks: [{ unsent: 0, tabs: 2 }] }]) {
    const it = setUp({ ...setting, mark: HAD, server: ['a'] });
    await it.followRoster({ uid: 't1', ids: ['a'] });
    assert.deepEqual([it.did, it.mark()], [['ask the server'], { uid: 't1', ids: ['a'], due: true }]);
  }
  const asked = [true, false];
  const began = setUp({ mark: HAD, server: ['a'], atRest: () => asked.shift() ?? false });
  await began.followRoster({ uid: 't1', ids: ['a'] });
  assert.deepEqual(began.did, ['ask the server'], 'begun typing while the writes went');
});

test('the page is not loaded again and again should the delete not take', async () => {
  const it = setUp({ mark: { uid: 't2', ids: [] } });
  await it.followRoster({ uid: 't1', ids: ['a'] });
  await it.followRoster({ uid: 't2', ids: ['a'] });
  assert.deepEqual(it.did, ['delete', 'reload']);
  it.later(copy.TRY_AGAIN_MS + 1);
  await it.followRoster({ uid: 't2', ids: ['a'] });
  assert.deepEqual(it.did, ['delete', 'reload', 'delete', 'reload']);
});

// The functions the screens call, with a made-up browser around them: one store, nothing unsent, this tab alone in it.
const inBrowser = async (run, { blocked = false, mark = { ids: [], due: true } } = {}) => {
  const did = [];
  const storage = storageOf(mark ? { [copy.MARK_KEY]: JSON.stringify(mark) } : {});
  const answer = (result, before) => { const request = {}; queueMicrotask(() => { before?.(); request.result = result; request.onsuccess(); }); return request; };
  const listeners = new Set();
  const page = { dialog: false, active: null };
  const document = {
    querySelector: (what) => (page.dialog && what.includes('dialog') ? {} : null),
    get activeElement() { return page.active; },
    addEventListener: (type, heard) => { if (type === 'input') listeners.add(heard); },
    removeEventListener: (type, heard) => listeners.delete(heard),
  };
  const window = {
    indexedDB: {
      open: () => answer({ transaction: () => ({ objectStore: () => ({ count: () => answer(0), getAll: () => answer([]) }) }), close: () => {} }),
      deleteDatabase: () => answer(undefined, () => did.push('delete')),
    },
    get localStorage() { if (blocked) throw new Error('blocked'); return storage; },
    sessionStorage: storageOf(),
    location: { reload: () => did.push('reload') },
  };
  const names = { window, document, localStorage: storage, navigator: { onLine: true } };
  const was = Object.keys(names).map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]);
  Object.entries(names).forEach(([name, value]) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true }));
  try {
    await run({ did, page, document, type: () => listeners.forEach((heard) => heard()), signOut: async () => { did.push('sign out'); }, mark: () => JSON.parse(storage.getItem(copy.MARK_KEY)) });
  } finally {
    was.forEach(([name, value]) => (value ? Object.defineProperty(globalThis, name, value) : delete globalThis[name]));
  }
};
const ROSTER = { uid: 't1', ids: ['a'] };
// Home's check when its moment has come, on the visit `visit` makes.
const checkedOn = (visit) => inBrowser(async (browser) => {
  let due;
  const win = { navigator: { onLine: true }, setTimeout: (run) => { due = run; return 1; }, clearTimeout: () => {} };
  const leave = prefetch.visitHome(browser.document);
  await visit(browser, () => prefetch.followStoredCopy(ROSTER, win));
  due();
  await new Promise((resolve) => { setTimeout(resolve, 50); });
  leave();
  visit.did = browser.did;
}).then(() => visit.did);

test('the sign-out the buttons call: once, then the delete; and with storage blocked, once', async () => {
  await inBrowser(async ({ did, signOut }) => { await copy.logOut(signOut); assert.deepEqual(did, ['sign out', 'delete', 'reload']); });
  await inBrowser(async ({ did, signOut }) => { await copy.logOut(signOut); assert.deepEqual(did, ['sign out']); }, { blocked: true });
});

test('code that cannot load, or is late: signed out within the limit, once, and the delete is owed with no student\'s id', async (t) => {
  await inBrowser(async ({ did, signOut, mark }) => {
    await prefetch.logOutAndDelete(signOut, { load: async () => { throw new Error('gone'); } });
    assert.deepEqual([did, mark()], [['sign out'], { ids: [], due: true }]);
  }, { mark: HAD });
  await inBrowser(async ({ did, signOut, mark }) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    let arrive;
    prefetch.logOutAndDelete(signOut, { load: () => new Promise((resolve) => { arrive = resolve; }) });
    t.mock.timers.tick(prefetch.LOG_OUT_WAIT_MS - 1);
    await new Promise(setImmediate);
    assert.deepEqual(did, []);
    t.mock.timers.tick(1);
    await new Promise(setImmediate);
    assert.deepEqual([did, mark()], [['sign out'], { ids: [], due: true }]);
    // Somebody else may be signed in by the time it arrives.
    arrive({ logOut: () => did.push('signed out again') });
    await new Promise(setImmediate);
    assert.deepEqual(did, ['sign out']);
    t.mock.timers.reset();
  }, { mark: HAD });
  assert.ok(prefetch.LOG_OUT_WAIT_MS <= 2000);
});

test('a store that is slow to answer never holds the sign-out past its limit', async () => {
  let nowMs = 0;
  const did = [];
  const slow = copy.createStoredCopy({
    store: { look: async () => { nowMs += 900; return { unsent: 1, tabs: 1 }; }, remove: async () => did.push('delete') },
    storage: storageOf(), session: storageOf(), reload: () => {}, now: () => nowMs, pause: async (ms) => { nowMs += ms; },
  });
  await slow.logOut(async () => did.push(nowMs));
  assert.equal(did.length, 1);
  assert.ok(did[0] <= copy.SEND_WAIT_MS + 1000, `${did[0]} ms`);
});

test('Home\'s check, a delete owed: the page loads again, but never over a dialog, a box in use, or anything typed on this visit', async () => {
  assert.deepEqual(await checkedOn((browser, follow) => { follow(); }), ['delete', 'reload']);
  assert.deepEqual(await checkedOn((browser, follow) => { browser.page.dialog = true; follow(); }), []);
  assert.deepEqual(await checkedOn((browser, follow) => { browser.page.active = { matches: () => true }; follow(); }), []);
  // Typed before the check was asked for, the box left since; and the check asked for again, as the student list changes.
  assert.deepEqual(await checkedOn((browser, follow) => { browser.type(); follow(); }), []);
  assert.deepEqual(await checkedOn((browser, follow) => { const again = follow(); browser.type(); again(); follow(); }), []);
  // The next visit starts afresh, and typing on another screen is not Home's.
  assert.deepEqual(await checkedOn((browser, follow) => { browser.type(); prefetch.visitHome(browser.document); follow(); }), ['delete', 'reload']);
  assert.deepEqual(await checkedOn((browser, follow) => { prefetch.visitHome(browser.document)(); follow(); }), ['delete', 'reload']);
});

test('the workspace asks on Home only, from the moment it opens', () => {
  const workspace = readFileSync(path.join(repo, 'src/app/teacher/TeacherWorkspace.jsx'), 'utf8');
  assert.match(workspace, /const onHome = teacherWorkspaceMode === 'teacher' && teacherTab === 'home';\n/);
  assert.match(workspace, /useEffect\(\(\) => \(onHome \? visitHome\(\) : undefined\), \[onHome\]\);\s*const homeAtRest = onHome && teacherStudentDataMode === 'summary';\s*useEffect\(\(\) => \(homeAtRest \? followStoredCopy\(\{ uid: signedInUid, ids: allStudents\.map\(\(student\) => student\.id\) \}\) : undefined\), \[homeAtRest, signedInUid, allStudents\]\);/);
});

test('Home is followed only once it has stood for a moment', () => {
  const timers = [];
  const cleared = [];
  const win = { navigator: { onLine: true }, setTimeout: (run, ms) => { timers.push(ms); return 7; }, clearTimeout: (id) => cleared.push(id) };
  prefetch.followStoredCopy({ uid: 't1', ids: [] }, win)();
  assert.deepEqual([timers, cleared], [[prefetch.HOME_AT_REST_MS], [7]]);
});

test('it is in nobody\'s first load, and only a teacher\'s sign-out goes through it', () => {
  const file = path.join(repo, 'src/app/teacher/storedCopy.js');
  assert.ok(!firstLoadGraph().has(file));
  assert.ok(!teacherFirstLoadGraph().has(file));
  const read = (name) => readFileSync(path.join(repo, name), 'utf8');
  assert.doesNotMatch(read('src/App.jsx'), /storedCopy|logOutAndDelete/);
  const workspace = read('src/app/teacher/TeacherWorkspace.jsx');
  assert.match(workspace, /const logOut = \(\) => logOutAndDelete\(handleLogout\);/);
  // Every way out of the workspace: the classic header, the new view's bar and Administration.
  assert.equal(workspace.match(/\blogOut\b/g).length, 4);
  assert.equal(workspace.match(/\bhandleLogout\b/g).length, 3, 'taken as a prop, wrapped, and named for Administration');
  // The library's own functions for this would join everyone's first load.
  assert.doesNotMatch(read('src/app/teacher/storedCopy.js'), /from 'firebase\//);
});
