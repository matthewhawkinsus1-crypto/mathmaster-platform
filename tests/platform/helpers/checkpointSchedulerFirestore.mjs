// A Firestore that returns only what was asked for, and records every read.
//
// For the Classroom grade checkpoint schedulers and the section reconcile
// (classroomGradePushCapacity.test.mjs, classroomCheckpointScans.test.mjs):
// what they read, with which filters, projections and field masks, is the
// behaviour under test, so each read is kept in `reads` and a document comes
// back with only the fields the query selected or the field mask named.
// Equality filters only, as those functions use.

import assert from 'node:assert/strict';

const pathSegments = (field) => String(field).split('.');

const project = (data, fields) => {
  if (fields === null) return structuredClone(data);
  const out = {};
  for (const segments of fields) {
    let from = data;
    for (const segment of segments) from = from?.[segment];
    if (from === undefined) continue;
    let to = out;
    segments.slice(0, -1).forEach((segment) => { to = (to[segment] ||= {}); });
    to[segments[segments.length - 1]] = structuredClone(from);
  }
  return out;
};

// `crashOn(path)`: a commit (batch or transaction) that writes such a path fails, writing nothing: a run cut
// off at that write.
export const checkpointSchedulerFirestore = (collections, { crashOn = () => false } = {}) => {
  const reads = [];
  const updates = [];
  const sets = [];
  const queued = [];
  const ref = (docPath) => {
    const [collection, id] = docPath.split('/');
    return {
      path: docPath,
      id,
      async get() {
        reads.push({ kind: 'doc', path: docPath, fields: null });
        const data = collections[collection]?.[id];
        return { id, ref: ref(docPath), exists: Boolean(data), data: () => (data ? structuredClone(data) : undefined) };
      },
      async set(data, options) { sets.push({ path: docPath, data, options }); },
      // update(field, value, field, value, …), as wakeArrivedStudentCheckpoints calls it.
      async update(...pairs) {
        for (let i = 0; i < pairs.length; i += 2) updates.push({ path: docPath, field: String(pairs[i]), value: pairs[i + 1] });
      },
    };
  };
  const query = (collection, state = { filters: [], fields: null, limit: null, orderBy: null, startAfter: null }) => ({
    where: (field, op, value) => query(collection, { ...state, filters: [...state.filters, { field, op, value }] }),
    select: (...fields) => query(collection, { ...state, fields: fields.map(pathSegments) }),
    limit: (limit) => query(collection, { ...state, limit }),
    // Document-id order and a cursor after a document, as a paged scan uses them.
    orderBy: (field) => {
      assert.equal(String(field), '__name__', 'the fake orders by document id only');
      return query(collection, { ...state, orderBy: '__name__' });
    },
    startAfter: (cursor) => query(collection, { ...state, startAfter: typeof cursor === 'string' ? cursor : cursor.id }),
    doc: (id) => ref(`${collection}/${id}`),
    async get() {
      assert.ok(!state.startAfter || state.orderBy, 'a cursor needs an order');
      let entries = Object.entries(collections[collection] || {})
        .filter(([, data]) => state.filters.every(({ field, op, value }) => {
          assert.equal(op, '==', 'the fake supports equality only');
          return data[field] === value;
        }));
      if (state.orderBy) entries = entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
      if (state.startAfter) entries = entries.filter(([id]) => id > state.startAfter);
      const docs = entries
        .slice(0, state.limit ?? undefined)
        .map(([id, data]) => ({ id, ref: ref(`${collection}/${id}`), exists: true, data: () => project(data, state.fields) }));
      // `returned`: Firestore bills a query by the documents it returns (one if none).
      reads.push({
        kind: 'query', collection, filters: state.filters, fields: state.fields,
        orderBy: state.orderBy, startAfter: state.startAfter, limit: state.limit, returned: docs.length,
      });
      return { docs, empty: docs.length === 0, size: docs.length };
    },
  });
  return {
    reads,
    updates,
    sets,
    queued,
    collection: (name) => query(name),
    doc: ref,
    async getAll(...args) {
      const options = args.length && !args[args.length - 1]?.path ? args.pop() : null;
      const fields = options?.fieldMask ? options.fieldMask.map(pathSegments) : null;
      reads.push({ kind: 'getAll', paths: args.map((r) => r.path), fields });
      return args.map((r) => {
        const [collection, id] = r.path.split('/');
        const data = collections[collection]?.[id];
        return { id, ref: r, exists: Boolean(data), data: () => (data ? project(data, fields) : undefined) };
      });
    },
    // The state's write reads the stored state again inside its transaction (kept in `reads`).
    // Its writes land together when the update returns, or not at all (a queue entry is kept in `queued`).
    async runTransaction(update) {
      const pending = [];
      const result = await update({
        async get(docRef) {
          const snapshot = await ref(docRef.path).get();
          reads.pop();
          reads.push({ kind: 'transaction-get', path: docRef.path, fields: null });
          return snapshot;
        },
        set(docRef, data, options) { pending.push({ path: docRef.path, data, options }); },
      });
      if (pending.some((write) => crashOn(write.path))) throw new Error('the run was cut off');
      pending.forEach((write) => (write.path.startsWith('classroomPushQueue/') ? queued : sets).push(write));
      return result;
    },
    batch() {
      const pending = [];
      const pendingSets = [];
      return {
        update(docRef, fieldPath, value) { pending.push({ path: docRef.path, field: String(fieldPath), value }); },
        set(docRef, data) { pendingSets.push({ path: docRef.path, data }); },
        async commit() {
          if ([...pending, ...pendingSets].some((write) => crashOn(write.path))) throw new Error('the run was cut off');
          updates.push(...pending);
          queued.push(...pendingSets);
        },
      };
    },
  };
};
