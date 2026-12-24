// A stand-in for the few 'firebase/firestore' functions a read-only query
// module uses, which RUNS the query: where (==, in, array-contains, >, >=, <,
// <=), orderBy and limit over documents held in memory. A module under test
// takes it as `fs`. It has no getDocs: a read written with it must ask the
// server (getDocsFromServer), which `offline` makes fail as a lost connection
// does. `queries` records each query run.
const compare = (left, right) => (left < right ? -1 : left > right ? 1 : 0);
const matches = (row, { field, op, value }) => {
  const held = row[field];
  if (op === '==') return held === value;
  if (op === 'in') return value.includes(held);
  if (op === 'array-contains') return Array.isArray(held) && held.includes(value);
  if (held === null || held === undefined || typeof held !== typeof value) return false;
  if (op === '>') return held > value;
  if (op === '>=') return held >= value;
  if (op === '<') return held < value;
  if (op === '<=') return held <= value;
  throw new Error(`queryFirestore: operator ${op} is not modelled`);
};

export const queryFirestore = (collections = {}, { offline = false } = {}) => {
  const queries = [];
  const state = { offline };
  const listeners = new Set();
  const run = async (target) => {
    queries.push(target);
    if (state.offline) throw Object.assign(new Error('Failed to get documents from server.'), { code: 'unavailable' });
    let rows = (collections[target.name] || []).filter((row) => target.constraints.filter((entry) => entry.kind === 'where').every((entry) => matches(row, entry)));
    const order = target.constraints.find((entry) => entry.kind === 'orderBy');
    if (order) rows = [...rows].sort((a, b) => compare(a[order.field], b[order.field]) * (order.direction === 'desc' ? -1 : 1));
    const cap = target.constraints.find((entry) => entry.kind === 'limit');
    if (cap) rows = rows.slice(0, cap.count);
    return { size: rows.length, metadata: { fromCache: false }, docs: rows.map(({ id, ...data }) => ({ id, data: () => data })) };
  };
  return {
    queries,
    state,
    collection: (_db, name) => ({ name, constraints: [] }),
    where: (field, op, value) => ({ kind: 'where', field, op, value }),
    orderBy: (field, direction = 'asc') => ({ kind: 'orderBy', field, direction }),
    limit: (count) => ({ kind: 'limit', count }),
    query: (base, ...constraints) => ({ name: base.name, constraints: [...base.constraints, ...constraints] }),
    getDocsFromServer: run,
    // A live query: its first answer at once, and the collection as it then stands on each `changed()`.
    onSnapshot: (target, onNext, onError) => {
      const tell = () => run(target).then((snapshot) => { if (listeners.has(tell)) onNext(snapshot); }, (error) => { if (listeners.has(tell)) onError(error); });
      listeners.add(tell);
      tell();
      return () => { listeners.delete(tell); };
    },
    changed: () => Promise.all([...listeners].map((tell) => tell())),
    listening: () => listeners.size,
  };
};
