// A Firestore stand-in seeded with one Discipline Tracker class, for the
// family-message queue (functions/lib/familyMessageOutbox.js). Shared by
// familyMessageOutbox.test.mjs (the server's rules) and
// schoolStatusExtensionRunner.test.mjs (the extension's loop against them).

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
export const outbox = require('../../../functions/lib/familyMessageOutbox.js');

export const at = (hhmm, day = '2026-11-30') => Date.parse(`${day}T${hhmm}:00-06:00`);
export const TEACHER = 'teacher@desotoisd.org';
export const OTHER = 'other@desotoisd.org';
export const serverTimestamp = () => 'SERVER_TIME';

/*
 * A FIRESTORE STAND-IN: documents, chained queries, getAll, and transactions
 * that behave as Firestore's do where it matters for "never two texts".
 *
 * TRANSACTIONS RUN AT THE SAME TIME, NOT ONE AFTER ANOTHER. Each reads what
 * is committed, keeps its writes to itself, and at commit is ABORTED AND RUN
 * AGAIN if a document it read was changed (created, written or deleted) by a
 * transaction that committed in between. That is Firestore's guarantee, and
 * all of it:
 *   - a document read by its reference conflicts, whether or not it existed;
 *   - a document a QUERY returned conflicts;
 *   - a document a query did NOT return does not. A second transaction that
 *     creates a new document matching the first one's query is no conflict
 *     (a "phantom"). So "I looked, and no message was on its way" protects
 *     nothing by itself: the code under test must also read a document that
 *     every competing transaction writes.
 * A stand-in that ran transactions one at a time (as this one used to) would
 * pass any implementation; this one lets two Sends at the same moment both
 * read before either writes.
 *
 * Every commit waits one turn of the event loop, so transactions started
 * together have all finished reading before the first commits. Which of them
 * commits first is the test's to choose (`db.commitOrder`: 'firstReady', the
 * default, or 'lastReady'), because code that is safe in one order can be
 * unsafe in the other.
 */
const TRANSACTION_ATTEMPTS = 5;
export const fakeDb = (seed) => {
  const store = new Map(Object.entries(seed).flatMap(([collection, docs]) => Object.entries(docs).map(([id, data]) => [`${collection}/${id}`, structuredClone(data)])));
  // How many times each document has been written through the stand-in.
  const versions = new Map();
  const versionOf = (path) => versions.get(path) || 0;
  const write = (path, data) => { store.set(path, data); versions.set(path, versionOf(path) + 1); };
  const snapshot = (path) => {
    const data = store.get(path);
    return { id: path.split('/').at(-1), exists: data !== undefined, data: () => (data === undefined ? undefined : structuredClone(data)) };
  };
  const setAt = (path, data, options) => write(path, options?.merge ? { ...store.get(path), ...structuredClone(data) } : structuredClone(data));
  const ref = (path) => ({
    path,
    id: path.split('/').at(-1),
    get: async () => snapshot(path),
    set: async (data, options) => { setAt(path, data, options); },
    // A document's subcollections, as real Firestore has them (a district's own copy of a shared settings
    // document lives at districts/{id}/status/{name}).
    collection: (name) => collectionAt(`${path}/${name}`),
  });
  const OPS = { '==': (left, right) => left === right, '>=': (left, right) => left >= right, '<=': (left, right) => left <= right, in: (left, right) => right.includes(left) };
  const query = (name, filters = [], max = Infinity) => ({
    isQuery: true,
    where: (field, op, value) => query(name, [...filters, { field, op, value }], max),
    limit: (n) => query(name, filters, n),
    // A field mask changes nothing the stand-in returns.
    select: () => query(name, filters, max),
    paths: () => [...store.keys()]
      .filter((path) => path.startsWith(`${name}/`) && path.split('/').length === name.split('/').length + 1 && filters.every(({ field, op, value }) => OPS[op](store.get(path)?.[field], value)))
      .slice(0, max),
    run: () => query(name, filters, max).paths().map(snapshot),
    get: async () => ({ docs: query(name, filters, max).run() }),
  });
  // Transactions that finished reading in this turn of the event loop commit
  // in the next, one whole commit after another, in `db.commitOrder`.
  let waiting = [];
  const commitTurn = () => new Promise((resolve) => {
    waiting.push(resolve);
    if (waiting.length > 1) return;
    setImmediate(() => {
      const batch = waiting;
      waiting = [];
      (db.commitOrder === 'lastReady' ? batch.reverse() : batch).forEach((go) => go());
    });
  });
  const attempt = async (fn) => {
    // path -> the version this attempt read.
    const read = new Map();
    const seen = (path) => { if (!read.has(path)) read.set(path, versionOf(path)); return snapshot(path); };
    const writes = [];
    const result = await fn({
      get: async (target) => (target.isQuery ? { docs: target.paths().map(seen) } : seen(target.path)),
      getAll: async (...refs) => refs.map((entry) => seen(entry.path)),
      set: (entry, data, options) => writes.push(() => write(entry.path, options?.merge ? { ...store.get(entry.path), ...structuredClone(data) } : structuredClone(data))),
      create: (entry, data) => writes.push(() => {
        if (store.has(entry.path)) throw new Error(`ALREADY_EXISTS ${entry.path}`);
        write(entry.path, structuredClone(data));
      }),
      update: (entry, data) => writes.push(() => {
        if (!store.has(entry.path)) throw new Error(`NOT_FOUND ${entry.path}`);
        write(entry.path, { ...store.get(entry.path), ...structuredClone(data) });
      }),
    });
    await commitTurn();
    // Commit: all of it or none of it, in one step (nothing awaits below).
    if ([...read].some(([path, version]) => versionOf(path) !== version)) return { conflict: true };
    const before = new Map([...store].map(([path, data]) => [path, data]));
    const versionsBefore = new Map(versions);
    try {
      writes.forEach((apply) => apply());
    } catch (error) {
      [...store.keys()].forEach((path) => { if (!before.has(path)) store.delete(path); });
      before.forEach((data, path) => store.set(path, data));
      versions.clear();
      versionsBefore.forEach((version, path) => versions.set(path, version));
      throw error;
    }
    return { result };
  };
  const collectionAt = (name) => ({ doc: (id) => ref(`${name}/${id}`), where: (...args) => query(name).where(...args) });
  const db = {
    store,
    commitOrder: 'firstReady',
    // How often a transaction had to be run again (for a test that wants to see it happen).
    conflicts: 0,
    collection: (name) => collectionAt(name),
    // A batch, as real Firestore's: its writes are applied together at commit, one result each.
    batch: () => {
      const writes = [];
      return {
        set(entry, data, options) { writes.push([entry.path, structuredClone(data), options]); return this; },
        commit: async () => { writes.forEach(([path, data, options]) => setAt(path, data, options)); return writes.map(() => ({})); },
      };
    },
    getAll: async (...refs) => refs.filter((entry) => entry?.path).map((entry) => snapshot(entry.path)),
    runTransaction: async (fn) => {
      for (let tries = 0; tries < TRANSACTION_ATTEMPTS; tries += 1) {
        // eslint-disable-next-line no-await-in-loop
        const outcome = await attempt(fn);
        if (!outcome.conflict) return outcome.result;
        db.conflicts += 1;
      }
      throw new Error('ABORTED: too much contention on these documents');
    },
  };
  return db;
};

export const tap = (id, overrides = {}) => ({
  classId: 'alg1-p1', classPeriod: 'Period 1', studentId: 'u-ada', type: 'tardy', detail: '',
  occurredAtMs: at('08:05'), dateKey: '2026-11-30', teacherOfRecord: TEACHER, form: { state: 'submitted' }, ...overrides,
});
export const world = ({ mode = 'test', testDistrictIds = ['1500101'], incidents = null } = {}) => fakeDb({
  disciplineIncidents: incidents || {
    'alg1-p1_t1': tap('t1'),
    'alg1-p1_t2': tap('t2', { studentId: 'u-ben', type: 'deviceCollected', occurredAtMs: at('08:30') }),
  },
  grades: {
    'u-ada': { classId: 'alg1-p1', firstName: 'Ada', lastName: 'Lovelace', sisStudentId: '1500101' },
    'u-ben': { classId: 'alg1-p1', firstName: 'Ben', lastName: 'Ortiz', sisStudentId: '1500102' },
  },
  classes: { 'alg1-p1': { name: 'Algebra I', period: 'Period 1', teacherOfRecord: TEACHER } },
  disciplineSettings: { [TEACHER]: { teacherName: 'Mr. Hawkins' } },
  disciplineStatus: mode ? { familyMessaging: { mode, testDistrictIds } } : {},
});
export const queue = (db, overrides = {}) => outbox.queueFamilyMessages({
  db, teacherEmail: TEACHER, classId: 'alg1-p1', classData: { name: 'Algebra I', period: 'Period 1' }, dateKey: '2026-11-30', nowMs: at('09:00'), ...overrides,
});
export const messagesIn = (db) => [...db.store].filter(([path]) => path.startsWith('familyMessages/')).map(([path, data]) => ({ id: path.split('/')[1], ...data }));
export const contactsIn = (db) => [...db.store].filter(([path]) => path.startsWith('parentContactLogs/')).map(([path, data]) => ({ id: path.split('/')[1], ...data }));
