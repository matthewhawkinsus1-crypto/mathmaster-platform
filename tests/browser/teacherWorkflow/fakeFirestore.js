/*
 * In-memory Firestore for the teacher-workflow harness. NEVER production.
 *
 * The harness serves the real App.jsx with `firebase/*` aliased to these
 * fakes (see vite.config.mjs), so every teacher screen, hand-off and write
 * runs exactly as in the product while nothing leaves the browser. The store
 * persists to localStorage so a reload keeps state; `?reset=1` reseeds.
 *
 * Implements only the Firestore surface the app imports
 * (tests/platform/teacherHarnessFakes.test.mjs fails if the app imports
 * anything more). The app calls no startAfter, documentId or collectionGroup;
 * those run only in Cloud Functions, whose callables the harness answers in
 * fakeFunctions.js.
 *
 * LISTENERS ARE NOTIFIED AS FIRESTORE NOTIFIES THEM: only when a write changes
 * what their own document or query returns — a document added to or removed
 * from the result, a result document's content changed, or the order moved. A
 * write elsewhere, or one that rewrites identical content, notifies no one.
 * Queries honour their constraints the way Firestore does, including that
 * orderBy and != / not-in leave out documents without the field.
 * `?notify=every-write` restores the old stress mode (every listener re-emits
 * on any write), which the endurance journey uses on purpose.
 */
import { buildTeacherWorkflowFixture, stampFixtureDistrict } from './fixture.js';

const STORAGE_KEY = 'mm-teacher-workflow-harness-db-v1';

export class Timestamp {
  constructor(seconds, nanoseconds = 0) { this.seconds = seconds; this.nanoseconds = nanoseconds; }
  static now() { return Timestamp.fromMillis(Date.now()); }
  static fromMillis(ms) { return new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1e6); }
  static fromDate(date) { return Timestamp.fromMillis(date.getTime()); }
  toMillis() { return this.seconds * 1000 + Math.floor(this.nanoseconds / 1e6); }
  toDate() { return new Date(this.toMillis()); }
  valueOf() { return this.toMillis(); }
  toJSON() { return new Date(this.toMillis()).toISOString(); }
}

const SERVER_TS = Symbol('serverTimestamp');
const DELETE = Symbol('deleteField');
const ARRAY_UNION = Symbol('arrayUnion');
const ARRAY_REMOVE = Symbol('arrayRemove');
export const serverTimestamp = () => ({ [SERVER_TS]: true });
export const deleteField = () => ({ [DELETE]: true });
export const arrayUnion = (...values) => ({ [ARRAY_UNION]: values });
export const arrayRemove = (...values) => ({ [ARRAY_REMOVE]: values });

// arrayUnion / arrayRemove resolved against the value already stored.
const resolveArrayTransform = (existing, value) => {
  const base = Array.isArray(existing) ? existing : [];
  if (value && value[ARRAY_UNION]) {
    const out = [...base];
    value[ARRAY_UNION].forEach((entry) => { if (!out.some((item) => JSON.stringify(item) === JSON.stringify(entry))) out.push(entry); });
    return out;
  }
  if (value && value[ARRAY_REMOVE]) {
    return base.filter((item) => !value[ARRAY_REMOVE].some((entry) => JSON.stringify(item) === JSON.stringify(entry)));
  }
  return undefined;
};

export class FieldPath { constructor(...segments) { this.segments = segments.map(String); } }

// Firestore's own error, named as the SDK names it. A transaction function
// that rejects with code 'aborted' runs again in the SDK; this fake runs it once.
export class FirestoreError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'FirebaseError';
    this.code = code;
  }
}

const isPlain = (value) => value && typeof value === 'object' && !(value instanceof Timestamp) && !Array.isArray(value);
const clone = (value) => {
  if (value instanceof Timestamp) return value;
  if (Array.isArray(value)) return value.map(clone);
  if (isPlain(value)) {
    if (value[SERVER_TS]) return Timestamp.now();
    if (value[ARRAY_UNION] || value[ARRAY_REMOVE]) return resolveArrayTransform([], value);
    return Object.fromEntries(Object.entries(value).filter(([, v]) => !(v && v[DELETE])).map(([k, v]) => [k, clone(v)]));
  }
  return value;
};

const serialize = (value) => {
  if (value instanceof Timestamp) return { __ts: value.toMillis() };
  if (Array.isArray(value)) return value.map(serialize);
  if (isPlain(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, serialize(v)]));
  return value;
};
const revive = (value) => {
  if (Array.isArray(value)) return value.map(revive);
  if (value && typeof value === 'object') {
    if (Object.keys(value).length === 1 && typeof value.__ts === 'number') return Timestamp.fromMillis(value.__ts);
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, revive(v)]));
  }
  return value;
};

const store = new Map();
// Every document's content fingerprint, and a version that moves only when
// that content changes (or the document is deleted): what a listener compares
// to know whether a write changed what it returns.
const fingerprints = new Map();
const versions = new Map();
const put = (path, data) => {
  store.set(path, data);
  const fingerprint = JSON.stringify(serialize(data));
  if (fingerprints.get(path) === fingerprint) return;
  fingerprints.set(path, fingerprint);
  versions.set(path, (versions.get(path) || 0) + 1);
};
const remove = (path) => {
  if (!store.has(path)) return;
  store.delete(path);
  fingerprints.delete(path);
  versions.set(path, (versions.get(path) || 0) + 1);
};
const versionOf = (path) => versions.get(path) || 0;

const listeners = new Set();
// What the app asked of "Firestore", for the endurance journeys and the
// identity performance probe: document reads by path (getDoc and transaction
// reads), one-shot queries by collection path (getDocs), listeners opened by
// path, how many are open right now (and on which path), snapshots delivered
// to listeners by path (notifications), every document handed to the app
// (docsDelivered, by onSnapshot emissions and getDocs results), and the
// callables the app invoked with the byte size of each one's latest response
// (fakeFunctions.js reports them here, so one stats() call covers the whole
// fake backend).
const stats = {
  reads: new Map(),
  queries: new Map(),
  subscriptions: new Map(),
  notifications: new Map(),
  docsDelivered: new Map(),
  callables: new Map(),
  callableBytes: new Map(),
  // Reads as Firestore bills them, by the path asked for: a document read
  // (getDoc, a transaction's get) is one, found or not; a one-shot query is
  // one per document it returns and at least one; a listener's first snapshot
  // is one per document in it and at least one; after that, one per document
  // its snapshot added or changed (one deleted is free). docsDelivered above
  // counts every document handed over, a query listener's whole result on
  // every snapshot; this counts what a project pays for (sessionReadsProbe.mjs).
  //
  // The SDK keeps ONE target per document or query, however many listeners
  // and one-shot reads ask for it: a getDoc, a getDocs or a second listener on
  // exactly what an open listener holds is answered from that target, and the
  // server is asked once (readsServedByListener). What is NOT modelled, and so
  // still counted in full: a listener opened again after its target was let go,
  // which the persistent cache can sometimes resume.
  readsBilled: new Map(),
  // Of readsBilled, what an open listener's later snapshots brought: the cost
  // of other people's and the server's writes, not of what this device asked.
  readsPushed: new Map(),
  readsServedByListener: new Map(),
  // Listens the server sees: a listener opened on a target no open listener
  // already holds (`subscriptions` counts every onSnapshot call).
  targetsOpened: new Map(),
  // Of `reads` (and readsBilled), the ones a transaction made: what a write
  // reads first (the draft save, a response checkpoint).
  transactionReads: new Map(),
  // Billed reads per document and version ("path@version"): a document read
  // again at a version this device already read is a read nobody needed.
  readsByVersion: new Map(),
  // `?statsTrace=1`: where each read, query and listener came from — the
  // first frame of the app's own code on the stack, as "kind path <- frame"
  // (readable on the dev server; a production build's frames are minified).
  traces: new Map(),
};
// Every write the APP made through the client API (setDoc, updateDoc,
// addDoc, deleteDoc, a batch, a transaction) — never the fake callables'
// own writes, which stand for the server. What the browser authors.
const CLIENT_WRITE_LIMIT = 500;
const clientWrites = [];
const recordClientWrite = (op, path, payload = null) => {
  if (clientWrites.length >= CLIENT_WRITE_LIMIT) clientWrites.shift();
  let json = null;
  try { json = payload === null ? null : JSON.stringify(serialize(payload)); } catch { json = '[unserializable]'; }
  clientWrites.push({ op, path, payload: json });
};
const bump = (map, key, by = 1) => map.set(key, (map.get(key) || 0) + by);
const targetPath = (target) => (target?.type === 'query' ? target.collectionPath : target?.path) || '';
// One billed read of each document, at the version handed over.
const billDocuments = (targetPathValue, docPaths, { atLeastOne = false, pushed = false } = {}) => {
  const count = Math.max(atLeastOne ? 1 : 0, docPaths.length);
  bump(stats.readsBilled, targetPathValue, count);
  if (pushed) bump(stats.readsPushed, targetPathValue, count);
  docPaths.forEach((path) => bump(stats.readsByVersion, `${path}@${store.has(path) ? versionOf(path) : 'missing'}`));
};
// The SDK's identity for what a read or listener targets: one document, or one
// collection with the same constraints in the same order.
const targetKey = (target) => (target?.type === 'document'
  ? `doc:${target.path}`
  : `query:${targetPath(target)}:${JSON.stringify(serialize(target?.type === 'query' ? target.constraints : []))}`);
// The open listener holding a target, if any. Once its first snapshot is paid
// for, a read of the same target is answered from it; a read that comes
// before is the one request both ride, so the listener's first snapshot is
// then the free one.
const openListenerFor = (target) => {
  const key = targetKey(target);
  return [...listeners].find((listener) => listener.key === key) || null;
};
// The result each target last brought, so that a change two listeners of one
// target both hear is paid for once.
const targetResults = new Map();
const servedByOpenListener = (target) => {
  const holder = openListenerFor(target);
  if (holder?.paid) return true;
  if (holder) holder.paid = true;
  return false;
};
const traceCalls = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('statsTrace') === '1';
const traceCall = (kind, path) => {
  if (!traceCalls) return;
  const frames = String(new Error().stack || '').split('\n').slice(1).map((line) => line.trim());
  const own = frames.find((line) => /\/src\//.test(line) && !/node_modules/.test(line)) || frames.find((line) => !/fakeFirestore/.test(line)) || '?';
  const site = own.replace(/^at\s+/, '').replace(/https?:\/\/[^/]+/, '').replace(/\?[^:)]*/, '');
  bump(stats.traces, `${kind} ${path.replace(/^(presence|grades)\/[^/]+$/, '$1/*')} <- ${site}`);
};
const notifyEveryWrite = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('notify') === 'every-write';
/** fakeFunctions.js: one callable invocation, and the JSON size of its latest response. */
export const recordHarnessCallable = (name, responseBytes = null) => {
  bump(stats.callables, name);
  if (Number.isFinite(responseBytes)) stats.callableBytes.set(name, responseBytes);
};

// `&gradeExport=scale` keeps its school in memory only: writing a real
// teacher's load to localStorage on every change is the harness's cost, not the
// app's, and gradeExportPerfProbe.mjs times the app.
const volatile = new URLSearchParams(window.location.search).get('gradeExport') === 'scale';
const persist = () => {
  if (volatile) return;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...store.entries()].map(([path, data]) => [path, serialize(data)]))); } catch { /* quota: harness only */ }
};
// `?questions=matrices`, `?questions=dividing` (PH10, PH06) and
// `?questions=radicals`: a real Algebra II lesson, compiled by the real import
// chain; `?questions=runtime`, the
// performance certification's flow compiled the same way
// (studentRuntimeLesson.js); `?questions=room`, one question of each kind whose
// room for its work the opener sweep reads (textRoomLesson.js). Loaded only
// when asked for: it pulls in the lesson files and the compile modules every
// other page does not need.
const requestedLesson = new URLSearchParams(window.location.search).get('questions');
const lessonFixtures = ['matrices', 'dividing', 'radicals'].includes(requestedLesson)
  ? await import('./lessonFixtures.js')
  : requestedLesson === 'runtime' ? await import('./studentRuntimeLesson.js')
    : requestedLesson === 'room' ? await import('./textRoomLesson.js')
      // `?questions=staar`: a review whose Practice is in STAAR mode (staarLesson.js).
      : requestedLesson === 'staar' ? await import('./staarLesson.js')
        // `?questions=formats`: one question of every answer format (questionFormatsLesson.js).
        : requestedLesson === 'formats' ? await import('./questionFormatsLesson.js')
          // `?questions=moving`: a moving example and note cards (movingNotesLesson.js).
          : requestedLesson === 'moving' ? await import('./movingNotesLesson.js') : null;
const compiledSections = lessonFixtures ? () => lessonFixtures.lessonSectionsFor(requestedLesson) : null;
// `&inspector=1`: today's lesson answered and graded, for the Response
// Inspector (inspectorFixture.js). Loaded only then: it pulls in every grader.
const inspectorScenario = new URLSearchParams(window.location.search).get('inspector') === '1'
  ? await import('./inspectorFixture.js')
  : null;

const loadOrSeed = () => {
  const params = new URLSearchParams(window.location.search);
  const saved = params.get('reset') ? null : localStorage.getItem(STORAGE_KEY);
  store.clear();
  fingerprints.clear();
  versions.clear();
  if (saved) {
    JSON.parse(saved).forEach(([path, data]) => put(path, revive(data)));
    return;
  }
  const fixture = buildTeacherWorkflowFixture({ now: Date.now(), Timestamp, params, compiledSections });
  if (inspectorScenario) {
    inspectorScenario.addResponseInspectorScenario({ fixture, now: Date.now() });
    // It replaces a record of the school: stamped again, as the rest is.
    stampFixtureDistrict(fixture, params);
  }
  if (lessonFixtures?.classworkNotes) fixture['assignments/a-today'].classworkNotes = lessonFixtures.classworkNotes;
  Object.entries(fixture).forEach(([path, data]) => put(path, clone(data)));
  persist();
};
loadOrSeed();

// Writes are delivered after the current task, like Firestore's own snapshot
// events; each listener then decides whether its result changed.
let notifyQueued = false;
const notify = () => {
  persist();
  if (notifyQueued) return;
  notifyQueued = true;
  setTimeout(() => {
    notifyQueued = false;
    listeners.forEach((listener) => listener.emit());
  }, 0);
};

class DocumentReference {
  constructor(path) { this.type = 'document'; this.path = path; this.id = path.split('/').pop(); }
  get parent() { return new CollectionReference(this.path.split('/').slice(0, -1).join('/')); }
}
class CollectionReference {
  constructor(path) { this.type = 'collection'; this.path = path; this.id = path.split('/').pop(); }
}
class Query {
  constructor(collectionPath, constraints) { this.type = 'query'; this.collectionPath = collectionPath; this.constraints = constraints; }
}

const db = { type: 'firestore', app: { name: 'harness' } };
export const initializeFirestore = () => db;
export const getFirestore = () => db;
export const persistentLocalCache = () => ({});
export const persistentMultipleTabManager = () => ({});
export const connectFirestoreEmulator = () => {};

const autoId = () => `auto_${Math.random().toString(36).slice(2, 12)}`;
export const collection = (parent, ...segments) => {
  const base = parent?.type === 'document' || parent?.type === 'collection' ? `${parent.path}/` : '';
  return new CollectionReference(`${base}${segments.join('/')}`);
};
export const doc = (parent, ...segments) => {
  if (parent?.type === 'collection') return new DocumentReference(`${parent.path}/${segments.length ? segments.join('/') : autoId()}`);
  if (parent?.type === 'document') return new DocumentReference(`${parent.path}/${segments.join('/')}`);
  return new DocumentReference(segments.join('/'));
};

export const where = (field, op, value) => ({ kind: 'where', field, op, value });
export const orderBy = (field, direction = 'asc') => ({ kind: 'orderBy', field, direction });
export const limit = (count) => ({ kind: 'limit', count });
export const query = (ref, ...constraints) => new Query(ref.type === 'query' ? ref.collectionPath : ref.path, [...(ref.constraints || []), ...constraints]);

const getField = (data, field) => String(field).split('.').reduce((current, key) => (current == null ? undefined : current[key]), data);
const comparable = (value) => (value instanceof Timestamp ? value.toMillis() : value);
const matches = (data, { field, op, value }) => {
  const actual = comparable(getField(data, field));
  const expected = comparable(value);
  switch (op) {
    case '==': return actual === expected;
    // Firestore leaves out documents without the field for != and not-in.
    case '!=': return actual !== undefined && actual !== expected;
    case '<': return actual < expected;
    case '<=': return actual <= expected;
    case '>': return actual > expected;
    case '>=': return actual >= expected;
    case 'in': return Array.isArray(expected) && expected.includes(actual);
    case 'not-in': return actual !== undefined && Array.isArray(expected) && !expected.includes(actual);
    case 'array-contains': return Array.isArray(actual) && actual.includes(expected);
    case 'array-contains-any': return Array.isArray(actual) && Array.isArray(expected) && expected.some((entry) => actual.includes(entry));
    default: return true;
  }
};

// What the real SDK puts on every snapshot (CI15, A1-68). Live Challenge's room
// watcher reads `snapshot.metadata.fromCache` for its "Reconnecting…" pill, so a
// student's Live Challenge screen met "Cannot read properties of undefined
// (reading 'fromCache')" here until the accessibility harness kept a second
// fake just to add this. Online and settled; a scene that wants the cache says
// so (leakForeignControls below).
const ONLINE_METADATA = Object.freeze({ fromCache: false, hasPendingWrites: false });
const docSnapshot = (path) => {
  const data = store.get(path);
  const ref = new DocumentReference(path);
  return { id: ref.id, ref, exists: () => data !== undefined, data: () => (data === undefined ? undefined : clone(data)), get: (field) => getField(data, field), metadata: ONLINE_METADATA };
};
const childrenOf = (collectionPath) => [...store.keys()].filter((path) => {
  if (!path.startsWith(`${collectionPath}/`)) return false;
  return !path.slice(collectionPath.length + 1).includes('/');
});
// The documents a collection or query returns, in order: where, then orderBy
// (which, as in Firestore, leaves out documents without the field), then limit.
const queryPaths = (target) => {
  const collectionPath = target.type === 'query' ? target.collectionPath : target.path;
  const constraints = target.type === 'query' ? target.constraints : [];
  const orderings = constraints.filter((entry) => entry.kind === 'orderBy');
  let paths = childrenOf(collectionPath)
    .filter((path) => constraints.filter((entry) => entry.kind === 'where').every((entry) => matches(store.get(path), entry)))
    .filter((path) => orderings.every(({ field }) => getField(store.get(path), field) !== undefined));
  orderings.slice().reverse().forEach(({ field, direction }) => {
    paths = paths.slice().sort((left, right) => {
      const a = comparable(getField(store.get(left), field)); const b = comparable(getField(store.get(right), field));
      if (a === b) return 0;
      return (a > b ? 1 : -1) * (direction === 'desc' ? -1 : 1);
    });
  });
  const limitEntry = constraints.find((entry) => entry.kind === 'limit');
  if (limitEntry) paths = paths.slice(0, limitEntry.count);
  return paths;
};
// `changes` (for a listener) says what moved since its last snapshot; a
// removed document is reported without its last content, which nothing in
// the app reads.
const querySnapshot = (paths, changes = null) => {
  const docs = paths.map(docSnapshot);
  const docChanges = changes || docs.map((entry, newIndex) => ({ type: 'added', doc: entry, oldIndex: -1, newIndex }));
  return { docs, empty: docs.length === 0, size: docs.length, forEach: (fn) => docs.forEach(fn), docChanges: () => docChanges, metadata: ONLINE_METADATA };
};
const resultSignature = (paths) => paths.map((path) => `${path}@${versionOf(path)}`).join('|');
const changesBetween = (previous, paths) => {
  const now = new Map(paths.map((path, index) => [path, index]));
  const changes = [];
  [...previous.keys()].forEach((path, oldIndex) => {
    if (!now.has(path)) changes.push({ type: 'removed', doc: docSnapshot(path), oldIndex, newIndex: -1 });
  });
  // As in Firestore, a document that only shifted because another came or
  // went is not a change; one whose own content changed is "modified".
  const oldIndexes = new Map([...previous.keys()].map((path, index) => [path, index]));
  paths.forEach((path, newIndex) => {
    if (!previous.has(path)) changes.push({ type: 'added', doc: docSnapshot(path), oldIndex: -1, newIndex });
    else if (previous.get(path) !== versionOf(path)) changes.push({ type: 'modified', doc: docSnapshot(path), oldIndex: oldIndexes.get(path), newIndex });
  });
  return changes;
};

/*
 * THE WORKSPACE-DRAFT ROUND TRIP IS NOT INSTANT, AND NOT ALWAYS THERE.
 *
 * For the cross-device draft journeys (draftCrossDeviceJourneys.mjs):
 *   ?draftReadMs=<ms>  reading `studentWorkspaceDrafts/…` takes this long — a
 *                      real Firestore read over school Wi-Fi, which is what
 *                      lets a question mount before its server copy arrives;
 *   ?offline=1         start with that collection unreachable (reads and the
 *                      background save's transaction fail, as Firestore does
 *                      offline) until `__mmHarnessStore.setOnline(true)`.
 *   ?draftReadHold=1   every read of that collection waits until
 *                      `__mmHarnessStore.releaseDraftReads()`: the read lands
 *                      exactly when a race journey says it does
 *                      (stepAlgebraOperandDraftJourneys.mjs). Then as above.
 * Every other path is untouched, so no other journey changes.
 */
const harnessParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
const draftReadMs = Math.max(0, Number(harnessParams.get('draftReadMs')) || 0);
let draftsOnline = harnessParams.get('offline') !== '1';
let releaseHeldDraftReads = null;
const heldDraftReads = harnessParams.get('draftReadHold') === '1'
  ? new Promise((resolve) => { releaseHeldDraftReads = resolve; })
  : null;
let draftReadsHeld = 0;
const draftNetwork = async (path) => {
  if (!String(path || '').startsWith('studentWorkspaceDrafts/')) return;
  if (heldDraftReads) {
    draftReadsHeld += 1;
    await heldDraftReads;
  }
  if (draftReadMs) await new Promise((resolve) => { setTimeout(resolve, draftReadMs); });
  if (!draftsOnline) throw new Error('Failed to get document because the client is offline. (harness)');
};

/*
 * A STUDENT'S PRIVATE CONTROLS ARRIVE LATE, OR WITH SOMEONE ELSE'S.
 *
 * For the private-controls journeys (privateControlsJourneys.mjs):
 *   ?controlsLatencyMs=<ms>    every snapshot of a `studentAssignmentOverrides`
 *                              listener arrives this late (school Wi-Fi);
 *   ?leakForeignControls=<id>  a STUDENT's first snapshot of their own
 *                              controls also carries that student's records,
 *                              marked as from the cache — what a device-level
 *                              cache shared between accounts could hand over.
 *                              Real Firestore never returns a document its
 *                              query does not match; this checks the app
 *                              would drop one anyway.
 */
const CONTROLS_PATH = 'studentAssignmentOverrides';
const controlsLatencyMs = Math.max(0, Number(harnessParams.get('controlsLatencyMs')) || 0);
const leakForeignControls = harnessParams.get('leakForeignControls') || null;
const isStudentControlsQuery = (target) => target?.type === 'query' && target.collectionPath === CONTROLS_PATH
  && (target.constraints || []).some((entry) => entry.kind === 'where' && entry.field === 'studentId' && entry.op === '==');

export const getDoc = async (ref) => {
  traceCall('getDoc', ref.path);
  // `?pathCoverageFails=1`: the check of which practice is published fails (weeklyPathReadySkills.mjs).
  if (harnessParams.get('pathCoverageFails') && ref.path.startsWith('pathCoverage/')) throw Object.assign(new Error('Failed to get document because the client is offline.'), { code: 'unavailable' });
  await draftNetwork(ref.path);
  // `?weeklySettingsMs=N`: the class's weekly Path settings answer late (weeklyCountAsSetJourneys.mjs).
  if (ref.path === 'settings/weeklyPathGoals') await new Promise((done) => { setTimeout(done, Number(harnessParams.get('weeklySettingsMs')) || 0); });
  bump(stats.reads, ref.path);
  if (servedByOpenListener(ref)) bump(stats.readsServedByListener, ref.path);
  else billDocuments(ref.path, [ref.path]);
  return docSnapshot(ref.path);
};
export const getDocs = async (target) => {
  traceCall('getDocs', targetPath(target));
  const paths = queryPaths(target);
  const result = querySnapshot(paths);
  bump(stats.queries, targetPath(target));
  bump(stats.docsDelivered, targetPath(target), result.size);
  if (servedByOpenListener(target)) bump(stats.readsServedByListener, targetPath(target), result.size);
  else billDocuments(targetPath(target), paths, { atLeastOne: true });
  return result;
};

// The harness has no cache: every read is the server's (the new teacher view's waiting reads ask for that).
export const getDocsFromServer = (target) => getDocs(target);

export const onSnapshot = (target, ...rest) => {
  const handlers = rest.filter((entry) => typeof entry === 'function');
  const [onNext, onError] = handlers.length ? handlers : [rest[1]?.next, rest[1]?.error];
  const latency = targetPath(target) === CONTROLS_PATH ? controlsLatencyMs : 0;
  const leak = leakForeignControls && isStudentControlsQuery(target) ? leakForeignControls : null;
  const listener = {
    // What this listener last delivered: null until its first snapshot, which
    // is always delivered (an empty result included).
    signature: null,
    delivered: new Map(),
    path: targetPath(target),
    key: targetKey(target),
    // Another listener already holding this target: this one is handed its view.
    sharesWith: openListenerFor(target),
    paid: false,
    emit: () => {
      if (latency) setTimeout(() => listener.emitNow(), latency);
      else listener.emitNow();
    },
    emitNow: () => {
      // An unsubscribed listener hears nothing more, not even its first snapshot.
      if (!listeners.has(listener)) return;
      try {
        const paths = target.type === 'document' ? [target.path] : queryPaths(target);
        const signature = resultSignature(paths);
        if (signature === listener.signature && !notifyEveryWrite) return;
        const first = listener.signature === null;
        listener.signature = signature;
        bump(stats.notifications, targetPath(target));
        // A first snapshot the target's one request already paid for.
        const servedFirst = first && (listener.paid || Boolean(listener.sharesWith?.paid));
        if (first) listener.paid = true;
        if (servedFirst) bump(stats.readsServedByListener, listener.path, Math.max(1, paths.length));
        if (target.type === 'document') {
          const snapshot = docSnapshot(target.path);
          bump(stats.docsDelivered, listener.path, Number(snapshot.exists()));
          // The first snapshot is billed found or not; a deletion after it is free.
          const paidByAnother = !first && targetResults.get(listener.key) === signature;
          if (!servedFirst && !paidByAnother && (first || snapshot.exists())) billDocuments(listener.path, [target.path], { pushed: !first });
          targetResults.set(listener.key, signature);
          onNext?.(snapshot);
          return;
        }
        const changes = first ? null : changesBetween(listener.delivered, paths);
        listener.delivered = new Map(paths.map((path) => [path, versionOf(path)]));
        bump(stats.docsDelivered, listener.path, paths.length);
        if (first) {
          if (!servedFirst) billDocuments(listener.path, paths, { atLeastOne: true });
        } else if (targetResults.get(listener.key) !== signature) {
          // Added or changed; one that left the result because it changed is
          // billed too, one deleted is not.
          billDocuments(listener.path, changes.filter((change) => change.type !== 'removed' || store.has(change.doc.ref.path)).map((change) => change.doc.ref.path), { pushed: true });
        }
        targetResults.set(listener.key, signature);
        if (first && leak) {
          const foreign = childrenOf(CONTROLS_PATH).filter((path) => store.get(path)?.studentId === leak && !paths.includes(path));
          onNext?.({ ...querySnapshot([...paths, ...foreign]), metadata: { fromCache: true } });
          return;
        }
        onNext?.(querySnapshot(paths, changes));
      } catch (error) { onError?.(error); }
    },
  };
  listeners.add(listener);
  bump(stats.subscriptions, targetPath(target));
  if (!listener.sharesWith) bump(stats.targetsOpened, targetPath(target));
  traceCall('onSnapshot', targetPath(target));
  setTimeout(() => listener.emit(), 0);
  return () => listeners.delete(listener);
};

const setNested = (target, segments, value) => {
  let cursor = target;
  segments.slice(0, -1).forEach((segment) => {
    if (!isPlain(cursor[segment])) cursor[segment] = {};
    cursor = cursor[segment];
  });
  const last = segments[segments.length - 1];
  if (value && value[DELETE]) delete cursor[last];
  else if (value && (value[ARRAY_UNION] || value[ARRAY_REMOVE])) cursor[last] = resolveArrayTransform(cursor[last], value);
  else cursor[last] = clone(value);
};
const deepMerge = (base, patch) => {
  const out = isPlain(base) ? { ...base } : {};
  Object.entries(patch).forEach(([key, value]) => {
    if (value && value[DELETE]) delete out[key];
    else if (value && (value[ARRAY_UNION] || value[ARRAY_REMOVE])) out[key] = resolveArrayTransform(out[key], value);
    else if (isPlain(value) && !value[SERVER_TS]) out[key] = deepMerge(out[key], value);
    else out[key] = clone(value);
  });
  return out;
};

const writeSet = (ref, data, options = {}) => {
  put(ref.path, options?.merge ? deepMerge(store.get(ref.path), data) : clone(data));
};
const writeUpdate = (ref, args) => {
  const existing = store.get(ref.path);
  if (existing === undefined) {
    const error = new Error(`No document to update: ${ref.path}`);
    error.code = 'not-found';
    throw error;
  }
  const next = clone(existing);
  if (args[0] instanceof FieldPath || typeof args[0] === 'string') {
    for (let index = 0; index < args.length; index += 2) {
      const key = args[index];
      setNested(next, key instanceof FieldPath ? key.segments : String(key).split('.'), args[index + 1]);
    }
  } else {
    Object.entries(args[0] || {}).forEach(([key, value]) => setNested(next, key.split('.'), value));
  }
  put(ref.path, next);
};

// An update's payload as the field paths it names (dotted string keys or
// FieldPaths), for the client write log.
const updatePayload = (args) => (args[0] instanceof FieldPath || typeof args[0] === 'string'
  ? Object.fromEntries(Array.from({ length: Math.ceil(args.length / 2) }, (_, index) => [
    args[index * 2] instanceof FieldPath ? args[index * 2].segments.join('.') : String(args[index * 2]), args[index * 2 + 1],
  ]))
  : args[0] || {});

// harnessStore.holdWrites(true): with no internet a write neither lands nor fails; it waits, and is sent when the
// connection returns, holdWrites(false).
let sendHeld = null;
let held = null;
const holdWrites = (on) => {
  if (on) { held = held || new Promise((resolve) => { sendHeld = resolve; }); return; }
  held = null;
  sendHeld?.();
};
// harnessStore.refuseNextWrite('settings/'): the next setDoc, addDoc or batch with a set there is refused, as the rules refuse one.
let refuseWrite = '';
const refusedWrite = (path) => {
  if (!refuseWrite || !path.startsWith(refuseWrite)) return;
  refuseWrite = '';
  throw Object.assign(new Error('Missing or insufficient permissions.'), { name: 'FirebaseError', code: 'permission-denied' });
};
export const setDoc = async (ref, data, options) => {
  await held;
  refusedWrite(ref.path);
  recordClientWrite('set', ref.path, data); writeSet(ref, data, options); notify();
};
// harnessStore.refuseNextUpdate: the next updateDoc is refused, as the rules refuse one.
// harnessStore.refuseUpdateOf(path, number): the number-th updateDoc of that one document from now is refused
// (2: its first save goes through and its second is refused), as the rules refuse a later step of a stepped save.
let refuseUpdate = false;
let refuseUpdateOf = null;
export const updateDoc = async (ref, ...args) => {
  await held;
  if (refuseUpdateOf && ref.path === refuseUpdateOf.path) {
    refuseUpdateOf.left -= 1;
    if (refuseUpdateOf.left === 0) { refuseUpdateOf = null; refuseUpdate = true; }
  }
  if (refuseUpdate) { refuseUpdate = false; throw Object.assign(new Error('Missing or insufficient permissions.'), { name: 'FirebaseError', code: 'permission-denied' }); }
  recordClientWrite('update', ref.path, updatePayload(args)); writeUpdate(ref, args); notify();
};
export const addDoc = async (collectionRef, data) => { await held; const ref = doc(collectionRef); refusedWrite(ref.path); recordClientWrite('add', ref.path, data); writeSet(ref, data); notify(); return ref; };
export const deleteDoc = async (ref) => { recordClientWrite('delete', ref.path); remove(ref.path); notify(); };

// harnessStore.failNextBatchCommit: the next batch commit is rejected, as
// Firestore rejects a whole batch — none of its writes land. refuseNextWrite
// refuses a batch the same way when one of its sets is there. As in Firestore,
// set, update and delete give the batch back, so one can follow another.
const failingBatchCommits = [];
export const writeBatch = () => {
  const ops = [];
  const setPaths = [];
  const batch = {
    set: (ref, data, options) => { setPaths.push(ref.path); ops.push(() => { recordClientWrite('set', ref.path, data); writeSet(ref, data, options); }); return batch; },
    update: (ref, ...args) => { ops.push(() => { recordClientWrite('update', ref.path, updatePayload(args)); writeUpdate(ref, args); }); return batch; },
    delete: (ref) => { ops.push(() => { recordClientWrite('delete', ref.path); remove(ref.path); }); return batch; },
    commit: async () => {
      await held;
      setPaths.forEach(refusedWrite);
      if (failingBatchCommits.length) throw failingBatchCommits.shift();
      ops.forEach((op) => op());
      notify();
    },
  };
  return batch;
};

export const runTransaction = async (_db, fn) => {
  const tx = {
    get: async (ref) => {
      traceCall('transaction.get', ref.path);
      await draftNetwork(ref.path);
      bump(stats.reads, ref.path);
      bump(stats.transactionReads, ref.path);
      billDocuments(ref.path, [ref.path]);
      return docSnapshot(ref.path);
    },
    set: (ref, data, options) => { recordClientWrite('set', ref.path, data); writeSet(ref, data, options); return tx; },
    update: (ref, ...args) => { recordClientWrite('update', ref.path, updatePayload(args)); writeUpdate(ref, args); return tx; },
    delete: (ref) => { recordClientWrite('delete', ref.path); remove(ref.path); return tx; },
  };
  const result = await fn(tx);
  notify();
  return result;
};

/* Driver/debug surface for scripted scenarios. */
export const harnessStore = {
  get: (path) => clone(store.get(path)),
  // The server's write, or a scenario's: a record of a district carries it, as every server write stamps it and as
  // the fixture is stamped (fixture.js), or a role-wide list would leave the record out. `&unstamped=` still wins.
  set: (path, data) => { put(path, stampFixtureDistrict({ [path]: clone(data) }, harnessParams)[path]); notify(); },
  update: (path, patch) => { writeUpdate(new DocumentReference(path), [patch]); notify(); },
  remove: (path) => { remove(path); notify(); },
  paths: (prefix = '') => [...store.keys()].filter((path) => path.startsWith(prefix)),
  reset: () => { localStorage.removeItem(STORAGE_KEY); window.location.search = '?reset=1'; },
  stats: () => {
    const openByPath = new Map();
    listeners.forEach((listener) => bump(openByPath, listener.path));
    return {
      openListeners: listeners.size,
      openListenersByPath: Object.fromEntries(openByPath),
      reads: Object.fromEntries(stats.reads),
      queries: Object.fromEntries(stats.queries),
      subscriptions: Object.fromEntries(stats.subscriptions),
      // Snapshots delivered to listeners, by the path they listen to.
      notifications: Object.fromEntries(stats.notifications),
      notifyEveryWrite,
      docsDelivered: [...stats.docsDelivered.values()].reduce((total, count) => total + count, 0),
      docsDeliveredByPath: Object.fromEntries(stats.docsDelivered),
      callables: Object.fromEntries(stats.callables),
      callableBytes: Object.fromEntries(stats.callableBytes),
      readsBilled: Object.fromEntries(stats.readsBilled),
      readsBilledTotal: [...stats.readsBilled.values()].reduce((total, count) => total + count, 0),
      readsPushed: Object.fromEntries(stats.readsPushed),
      readsPushedTotal: [...stats.readsPushed.values()].reduce((total, count) => total + count, 0),
      readsServedByListener: Object.fromEntries(stats.readsServedByListener),
      targetsOpened: Object.fromEntries(stats.targetsOpened),
      transactionReads: Object.fromEntries(stats.transactionReads),
      // Documents read more than once at the same version: path@version -> times read.
      rereadsAtSameVersion: Object.fromEntries([...stats.readsByVersion].filter(([, count]) => count > 1)),
      traces: Object.fromEntries(stats.traces),
      clientWrites: clientWrites.map((entry) => ({ ...entry })),
    };
  },
  resetStats: () => { Object.values(stats).forEach((map) => map.clear()); clientWrites.length = 0; },
  refuseNextUpdate: () => { refuseUpdate = true; },
  holdWrites,
  refuseNextWrite: (path) => { refuseWrite = path; },
  refuseUpdateOf: (path, number) => { refuseUpdateOf = { path, left: number }; },
  failNextBatchCommit: (message = 'The harness rejected this batch.', code = 'unavailable') => {
    failingBatchCommits.push(Object.assign(new Error(message), { name: 'FirebaseError', code }));
    return failingBatchCommits.length;
  },
  // One document as stored, and back: how the draft journeys carry what one
  // "device" (browser context) saved to the server into another device's
  // already-open page, Timestamps intact.
  exportDoc: (path) => (store.has(path) ? serialize(store.get(path)) : null),
  importDoc: (path, data) => { if (data) put(path, revive(data)); else remove(path); notify(); },
  // The device's connection, as the draft journeys switch it (see draftNetwork).
  // `announce: false` is the server becoming reachable (or not) without the
  // browser noticing — Wi-Fi up while the school's connection was down — so
  // no `online`/`offline` event fires.
  setOnline: (value, { announce = true } = {}) => {
    draftsOnline = Boolean(value);
    if (announce && typeof window !== 'undefined') window.dispatchEvent(new Event(draftsOnline ? 'online' : 'offline'));
    return draftsOnline;
  },
  // `?draftReadHold=1` (see draftNetwork): how many reads are waiting, and
  // letting them, and every later one, through.
  draftReadsHeld: () => draftReadsHeld,
  releaseDraftReads: () => {
    releaseHeldDraftReads?.();
    return draftReadsHeld;
  },
};
if (typeof window !== 'undefined') window.__mmHarnessStore = harnessStore;

// Live presence needs heartbeats to stay "online". The fixture marks which
// students are simulated as working; keep their heartbeat fresh.
//
// `?presenceBeat=manual`: no timer. A driver beats when it chooses
// (harnessStore.beatPresence()), so what a teacher's screens are delivered in
// a stretch of a session does not depend on how long that stretch took
// (sessionReadsProbe.mjs).
function beatSimulatedPresence() {
  const now = Date.now();
  let touched = 0;
  [...store.keys()].filter((path) => path.startsWith('presence/')).forEach((path) => {
    const data = store.get(path);
    if (!data?.__simulated) return;
    put(path, { ...data, updatedAt: now, lastInteractionAt: data.__idle ? data.lastInteractionAt : now - 5_000 });
    touched += 1;
  });
  if (touched) notify();
  return touched;
}
harnessStore.beatPresence = beatSimulatedPresence;
if (harnessParams.get('presenceBeat') !== 'manual') setInterval(beatSimulatedPresence, 15_000);
