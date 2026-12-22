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
