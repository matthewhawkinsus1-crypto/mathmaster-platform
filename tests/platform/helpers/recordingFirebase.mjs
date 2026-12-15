// What 'firebase/*' and src/firebase.js resolve to under duplicateAssignmentDistrict.test.mjs
// and modelingLabPrivateEvaluation.test.mjs: inertFirebase.mjs, except that a
// create is kept (`created`, newest last, with its collection's `path`, its
// `id` and its `data`), a batch's writes are kept when it commits (with the
// commit's number, `batch`), an update is kept (`updated`, with the
// document's `path` and the `patch`), and a
// document read answers from `stored` (path -> data). Nothing is connected;
// `db` is one plain object, so a test can hang the browser's district helpers
// on it as src/firebase.js does.
export * from './inertFirebase.mjs';

export const db = {};
export const created = [];
export const updated = [];
export const stored = new Map();
let ids = 0;
let batches = 0;

export const collection = (_db, ...segments) => ({ kind: 'collection', path: segments.join('/') });
/** doc(collectionRef) names a new document; doc(db, ...segments) names that path. */
export const doc = (first, ...segments) => {
  if (first?.kind === 'collection' && !segments.length) {
    ids += 1;
    return { kind: 'doc', collection: first.path, id: `new-${ids}`, path: `${first.path}/new-${ids}` };
  }
  const path = (first?.kind === 'collection' ? [first.path, ...segments] : segments).join('/');
  const parts = path.split('/');
  return { kind: 'doc', collection: parts.slice(0, -1).join('/'), id: parts.at(-1), path };
};
export const addDoc = async (reference, data) => {
  ids += 1;
  created.push({ path: reference.path, id: `new-${ids}`, data });
  return { id: `new-${ids}` };
};
export const updateDoc = async (reference, patch) => { updated.push({ path: reference.path, patch }); };
// A field deletion, as a marker the recorded patch shows.
export const deleteField = () => ({ deleteField: true });
export const writeBatch = () => {
  const pending = [];
  return {
    set: (reference, data) => { pending.push({ path: reference.collection, id: reference.id, data }); },
    // Each write is kept with the number of the commit that wrote it.
    commit: async () => { batches += 1; created.push(...pending.map((write) => ({ ...write, batch: batches }))); },
  };
};
export const getDoc = async (reference) => ({
  id: reference.id,
  exists: () => stored.has(reference.path),
  data: () => (stored.has(reference.path) ? JSON.parse(JSON.stringify(stored.get(reference.path))) : undefined),
});
