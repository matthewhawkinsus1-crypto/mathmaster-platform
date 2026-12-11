// A Firestore stand-in for a test that must prove what a QUERY read, not just
// what the code returned: it passes every call through to the real database
// and notes the data of every document a query's get() brought back. A list
// that filters another district's documents out after reading them returns
// the right answer, but has still read them; this sees it.
const isQuery = (value) => value && typeof value.where === 'function' && typeof value.get === 'function';

export function recordingQueryReads(db) {
  const read = [];
  const wrap = (target) => new Proxy(target, {
    get(object, property) {
      const value = Reflect.get(object, property, object);
      if (typeof value !== 'function') return value;
      if (property === 'get' && isQuery(object)) {
        return async (...args) => {
          const snapshot = await value.apply(object, args);
          for (const doc of snapshot.docs) read.push(doc.data());
          return snapshot;
        };
      }
      return (...args) => {
        const result = value.apply(object, args);
        return isQuery(result) ? wrap(result) : result;
      };
    },
  });
  return { db: wrap(db), read };
}
