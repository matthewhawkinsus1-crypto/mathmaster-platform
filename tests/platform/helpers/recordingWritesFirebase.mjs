// What 'firebase/*' and src/firebase.js resolve to under answerFormKeyWrites.test.mjs:
// recordingFirebase.mjs, except that a document names its path and an update
// is kept (`updated`, newest last). Nothing is connected.
export * from './recordingFirebase.mjs';

export const updated = [];
export const doc = (_db, ...segments) => ({ path: segments.join('/') });
export const updateDoc = async (reference, data) => {
  updated.push({ path: reference.path, data });
};
export const deleteField = () => ({ deleteField: true });

// A transaction, for a Save that recalculates grades (exitTicketTimingAfterEdit.test.mjs): it reads what the test
// put in `held` by path, and its updates are kept with the others.
export const held = new Map();
export const runTransaction = async (_db, run) => run({
  get: async (reference) => ({ id: reference.path.split('/').pop(), exists: () => held.has(reference.path), data: () => held.get(reference.path) }),
  update: (reference, data) => { updated.push({ path: reference.path, data }); },
});
