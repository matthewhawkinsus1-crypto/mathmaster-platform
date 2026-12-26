// What 'firebase/*' and src/firebase.js resolve to under answerFormKeyWrites.test.mjs:
// recordingFirebase.mjs, except that a document names its path and an update
// is kept (`updated`, newest last). Nothing is connected.
export * from './recordingFirebase.mjs';

export const updated = [];
// A new document (a collection and no id) is given one: warmupZeroLeadKept.test.mjs.
export const doc = (from, ...segments) => (segments.length ? { path: segments.join('/') } : { path: `${from.path}/new-id`, id: 'new-id' });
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

// A batch, for creating a lesson (warmupZeroLeadKept.test.mjs): what it sets is kept once it commits.
export const batched = [];
export const writeBatch = () => {
  const sets = [];
  return { set: (reference, data) => { sets.push({ path: reference.path, data }); }, commit: async () => { batched.push(...sets); } };
};
