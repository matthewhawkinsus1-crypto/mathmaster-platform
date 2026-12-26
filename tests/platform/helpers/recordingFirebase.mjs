// What 'firebase/*' and src/firebase.js resolve to under duplicateAssignmentDistrict.test.mjs:
// inertFirebase.mjs, except that a create is kept (`created`, newest last) and a
// collection names its path. Nothing is connected; `db` is one plain object, so
// the test can hang the browser's district helpers on it as src/firebase.js does.
export * from './inertFirebase.mjs';

export const db = {};
export const created = [];
export const collection = (_db, ...segments) => ({ path: segments.join('/') });
export const addDoc = async (reference, data) => {
  created.push({ path: reference.path, data });
  return { id: `new-${created.length}` };
};
/** Every updateDoc, newest last (assignNeedsAClass.test.mjs). */
export const updated = [];
export const updateDoc = async (reference, data) => { updated.push({ reference, data }); };
