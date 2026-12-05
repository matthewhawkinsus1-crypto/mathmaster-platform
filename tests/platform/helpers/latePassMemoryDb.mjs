// A small in-memory Firestore for the Late Pass stores (functions/shared/
// latePassStore.mjs, rewardActionStore.mjs): documents, equality and
// array-contains queries, orderBy/limit, and transactions that apply their
// writes only when the function returns (a throw writes nothing). The same
// shape as tests/platform/latePassStore.test.mjs's, with plain (outside a
// transaction) query reads added for the teacher's reads.

const isSentinel = (value) => value && typeof value === 'object' && /Transform|Sentinel/.test(value.constructor?.name || '');
export const plain = (value) => {
  if (value === null || typeof value !== 'object') return value;
  if (isSentinel(value)) return 'SERVER_VALUE';
  if (Array.isArray(value)) return value.map(plain);
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, plain(entry)]));
};

export const memoryDb = (seed = {}) => {
  const store = new Map(Object.entries(seed).map(([path, data]) => [path, plain(data)]));
  const log = { writes: [], reads: 0 };
  const snap = (path) => {
    const value = store.has(path) ? structuredClone(store.get(path)) : undefined;
    return { id: path.split('/').pop(), exists: value !== undefined, data: () => (value === undefined ? undefined : structuredClone(value)) };
  };
  const runQuery = ({ base, filters, order, max }) => {
    let docs = [...store.keys()]
      .filter((path) => path.startsWith(`${base}/`) && !path.slice(base.length + 1).includes('/'))
      .map((path) => snap(path))
      .filter((entry) => filters.every(({ field, op, value }) => {
        const actual = entry.data()[field];
        if (op === '==') return actual === value;
        if (op === 'array-contains') return Array.isArray(actual) && actual.includes(value);
        if (op === 'in') return Array.isArray(value) && value.includes(actual);
        throw new Error(`memoryDb: unsupported operator ${op}`);
      }));
    if (order) {
      const { field, direction } = order;
      docs = docs.sort((a, b) => {
        const left = a.data()[field];
        const right = b.data()[field];
        const compared = left === right ? 0 : (left > right ? 1 : -1);
        return direction === 'desc' ? -compared : compared;
      });
    }
    if (Number.isInteger(max)) docs = docs.slice(0, max);
    return { docs, size: docs.length, empty: docs.length === 0 };
  };
  const docRef = (path) => ({
    path,
    id: path.split('/').pop(),
    collection: (name) => collectionRef(`${path}/${name}`),
    get: async () => { log.reads += 1; return snap(path); },
  });
  const collectionRef = (base, filters = [], order = null, max = null) => {
    const query = { base, filters, order, max };
    return {
      doc: (id) => docRef(`${base}/${id}`),
      where: (field, op, value) => collectionRef(base, [...filters, { field, op, value }], order, max),
      orderBy: (field, direction = 'asc') => collectionRef(base, filters, { field, direction }, max),
      limit: (count) => collectionRef(base, filters, order, count),
      get: async () => { log.reads += 1; return runQuery(query); },
      _query: query,
    };
  };
  // update(ref, {..}) or update(ref, fieldPath, value, ...): the store's shared-copy writes use FieldPaths.
  const applyUpdate = (path, args) => {
    const current = structuredClone(store.get(path));
    if (!current) throw new Error(`NOT_FOUND ${path}`);
    if (args.length === 1 && !args[0]?.segments) { store.set(path, { ...current, ...plain(args[0]) }); return; }
    for (let index = 0; index < args.length; index += 2) {
      const segments = args[index].segments;
      let target = current;
      segments.slice(0, -1).forEach((segment) => { target[segment] = target[segment] || {}; target = target[segment]; });
      const value = args[index + 1];
      if (isSentinel(value) && /Delete/.test(value.constructor.name)) delete target[segments.at(-1)];
      else target[segments.at(-1)] = plain(value);
    }
    store.set(path, current);
  };
  return {
    store,
    log,
    collection: (name) => collectionRef(name),
    getAll: async (...refs) => { log.reads += refs.length; return refs.map((ref) => snap(ref.path)); },
    runTransaction: async (fn) => {
      const pending = [];
      const result = await fn({
        get: async (ref) => { log.reads += 1; return ref._query ? runQuery(ref._query) : snap(ref.path); },
        set: (ref, data) => pending.push(() => store.set(ref.path, plain(data))),
        update: (ref, ...args) => pending.push(() => applyUpdate(ref.path, args)),
      });
      pending.forEach((write) => write());
      log.writes.push(...pending.map(() => 'tx'));
      return result;
    },
    batch: () => {
      const pending = [];
      return {
        set: (ref, data, options) => pending.push(() => store.set(ref.path, options?.merge ? { ...store.get(ref.path), ...plain(data) } : plain(data))),
        update: (ref, data) => pending.push(() => store.set(ref.path, { ...store.get(ref.path), ...plain(data) })),
        commit: async () => { pending.forEach((write) => write()); log.writes.push(...pending.map(() => 'batch')); },
      };
    },
  };
};
