// CF2 (docs/plans/2026-12-18-five-classroom-faults.md, fault 3): each stage a
// start passes is written down on this device, so a start that never finishes
// names the wait it never left. Nothing leaves the device.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const memoryStorage = ({ broken = false } = {}) => {
  const map = new Map();
  return {
    map,
    getItem: (key) => { if (broken) throw new Error('blocked'); return map.has(key) ? map.get(key) : null; },
    setItem: (key, value) => { if (broken) throw new Error('blocked'); map.set(key, String(value)); },
    removeItem: (key) => map.delete(key),
  };
};

// A fresh module per page: its current start lives in the module.
let page = 0;
const freshPage = async (storage) => {
  globalThis.window = { localStorage: storage };
  page += 1;
  return import(`../../src/platform/runtime/startupStages.js?page=${page}`);
};

const KEY = 'mm:startup-stages';
const BEFORE = `${KEY}-before`;
const words = (line) => String(line || '').replace(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2} /, '').replace(/ \d+ms/g, '');

test('a start writes each stage it passes, in order, with the milliseconds since the page began', async () => {
  const storage = memoryStorage();
  try {
    const stages = await freshPage(storage);
    assert.equal(stages.STARTUP_STAGES_STORAGE_KEY, KEY);
    stages.markStartupStage('page');
    stages.markStartupStage('auth', 'signed-in');
    // Stored at once: a start that stops here has already said so.
    assert.match(storage.map.get(KEY), /auth:signed-in \d+ms$/);
    stages.markStartupStage('claims');
    assert.match(storage.map.get(KEY), /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2} page \d+ms auth:signed-in \d+ms claims \d+ms$/);
    assert.equal(storage.map.get(BEFORE), '', 'the first start on a device has no start before it');
  } finally {
    delete globalThis.window;
  }
});

test('the start before this one is kept, so a stuck start is readable by the next', async () => {
  const storage = memoryStorage();
  try {
    let stages = await freshPage(storage);
    stages.markStartupStage('page');
    stages.markStartupStage('loaded');
    stages = await freshPage(storage);
    stages.markStartupStage('page');
    stages.markStartupStage('auth', 'signed-in');
    // This start stops here; the device is powered off.
    stages = await freshPage(storage);
    stages.markStartupStage('page');
    assert.equal(words(storage.map.get(BEFORE)), 'page auth:signed-in');
    assert.equal(words(storage.map.get(KEY)), 'page');
    stages.markStartupStage('claims');
    assert.equal(words(storage.map.get(BEFORE)), 'page auth:signed-in', 'moved once per start, not per stage');
  } finally {
    delete globalThis.window;
  }
});

test('a detail is a role or an error code word, or "other": nothing that could name a person', async () => {
  const storage = memoryStorage();
  try {
    const stages = await freshPage(storage);
    stages.markStartupStage('session', 'student');
    stages.markStartupStage('session-failed', 'auth/network-request-failed');
    stages.markStartupStage('load-failed', 'jane.doe@school.org');
    stages.markStartupStage('load-failed', 's4417829931');
    stages.markStartupStage('load-failed', 'Jane');
    assert.equal(words(storage.map.get(KEY)), 'session:student session-failed:auth/network-request-failed load-failed:other load-failed:other load-failed:other');
    assert.doesNotMatch(storage.map.get(KEY), /jane|4417829931|school/i);
  } finally {
    delete globalThis.window;
  }
});

test('every stage a call site passes is a fixed word written in the code', () => {
  const sites = ['src/main.jsx', 'src/auth/AuthProvider.jsx', 'src/App.jsx'].flatMap((path) => [...executableSource(read(path)).matchAll(/markStartupStage\(([^,)]*)/g)].map((match) => [path, match[1].trim()]));
  assert.ok(sites.length >= 13, `call sites found: ${sites.length}`);
  for (const [path, stage] of sites) assert.match(stage, /^'[a-z][a-z-]{0,39}'$/, `${path}: ${stage}`);
});

test('a line stops growing, and a storage that throws costs the start nothing', async () => {
  const storage = memoryStorage();
  try {
    let stages = await freshPage(storage);
    for (let index = 0; index < 200; index += 1) stages.markStartupStage('auth', 'signed-in');
    assert.ok(storage.map.get(KEY).length < 1000, `${storage.map.get(KEY).length} characters`);
    stages = await freshPage(memoryStorage({ broken: true }));
    assert.doesNotThrow(() => stages.markStartupStage('page'));
    globalThis.window = {};
    Object.defineProperty(globalThis.window, 'localStorage', { get() { throw new Error('SecurityError'); } });
    assert.doesNotThrow(() => stages.markStartupStage('auth'));
  } finally {
    delete globalThis.window;
  }
});

test('nothing here sends anything: no network, no crash reporter, no Firestore', () => {
  const source = executableSource(read('src/platform/runtime/startupStages.js'));
  assert.doesNotMatch(source, /\bfetch\(|sendBeacon|XMLHttpRequest|httpsCallable|crashReporter|recordClientDiagnostic|firebase|\bimport\b/);
});

test('every wait of a start is marked: the page, Auth, the claims, the role, the session, the workspace', () => {
  const main = executableSource(read('src/main.jsx'));
  assert.match(main, /installClientDiagnostics\(window\);[^;]*?markStartupStage\('page'\);/);

  const auth = executableSource(read('src/auth/AuthProvider.jsx'));
  const apply = region(auth, 'const applyFirebaseUser = useCallback(async (firebaseUser) => {', '}, []);', 'applyFirebaseUser');
  const order = [
    "markStartupStage('auth', firebaseUser ? 'signed-in' : 'signed-out')",
    'await firebaseUser.getIdTokenResult();',
    "markStartupStage('claims')",
    'await resolveSignedInRole();',
    "markStartupStage('role', 'needs-link')",
    "status: 'linking'",
    "markStartupStage('role')",
    "markStartupStage('session', claims.role)",
    "setState({ status: 'ready'",
    "markStartupStage('session-failed', caught?.code)",
  ].map((needle) => {
    const at = apply.indexOf(needle);
    assert.notEqual(at, -1, `applyFirebaseUser: ${needle}`);
    return at;
  });
  assert.deepEqual(order, [...order].sort((a, b) => a - b), 'each stage is marked after the wait it names');

  const app = executableSource(read('src/App.jsx'));
  const hydrate = region(app, 'const hydrateSession = async () => {', 'hydrateSession();', 'hydrateSession');
  for (const [wait, stage] of [
    ['await fetchAssignments();', "markStartupStage('assignments')"],
    ['classesRef.current = await fetchClasses();', "markStartupStage('classes')"],
    ["await getDoc(doc(db, 'grades', studentId));", "markStartupStage('record')"],
  ]) {
    const waited = hydrate.indexOf(wait);
    assert.notEqual(waited, -1, wait);
    assert.ok(hydrate.indexOf(stage, waited) > waited && hydrate.indexOf(stage, waited) - waited < 120, `${stage} straight after ${wait}`);
  }
  assert.match(hydrate, /markStartupStage\('load'\)/);
  assert.match(hydrate, /catch \(error\) \{\s*if \(!cancelled\) \{[\s\S]*?setSessionHydrationError\([^\n]*\n\s*\}\s*markStartupStage\('load-failed', error\?\.code\);/);
  assert.match(hydrate, /finally \{\s*if \(!cancelled\) \{\s*setSessionHydrating\(false\);\s*markStartupStage\('loaded'\);/);
});

test('"Copy details for your teacher" carries this start and the one before, and only when there are any', async () => {
  const storage = memoryStorage();
  try {
    globalThis.window = { localStorage: storage, location: { pathname: '/' } };
    const diagnostics = await import(`../../src/platform/runtime/clientDiagnostics.js?page=${page}`);
    assert.doesNotMatch(diagnostics.formatClientDiagnostics({ entries: [] }), /Last starts/);
    let stages = await freshPage(storage);
    globalThis.window.location = { pathname: '/' };
    stages.markStartupStage('page');
    stages.markStartupStage('auth', 'signed-in');
    stages = await freshPage(storage);
    globalThis.window.location = { pathname: '/' };
    stages.markStartupStage('page');
    assert.match(diagnostics.formatClientDiagnostics({ entries: [] }), /Last starts:\n\S+ page \d+ms auth:signed-in \d+ms\n\S+ page \d+ms$/);
  } finally {
    delete globalThis.window;
  }
});
