// A PRELOAD FOR THE PURGE SUITE ONLY: the database refuses to delete one student's identity records, as the batch's own
// suite makes it fail (tests/integration/studentDeletion, "atTheIdentityRecords"), so the real batch reports that student
// "failed" and goes on with the others. Which student: STUDENT_PURGE_FAIL_DIRECTORY, a studentDirectory/ document id.
// Emulator only: it refuses to load without the emulators and a demo- project.
import { createRequire } from 'node:module';

if (!process.env.FIRESTORE_EMULATOR_HOST || !/^demo-/.test(String(process.env.GCLOUD_PROJECT ?? ''))) {
  throw new Error('failOneStudent.preload.mjs runs only inside the emulators, with a demo- project.');
}
const failing = `studentDirectory/${process.env.STUDENT_PURGE_FAIL_DIRECTORY ?? ''}`;
const { Firestore } = createRequire(new URL('../../../functions/index.js', import.meta.url))('@google-cloud/firestore');
const recursiveDelete = Firestore.prototype.recursiveDelete;
Firestore.prototype.recursiveDelete = function failingFor(ref, ...rest) {
  if (String(ref?.path ?? '') === failing) return Promise.reject(Object.assign(new Error('made to fail: the database did not answer'), { code: 'unavailable' }));
  return recursiveDelete.call(this, ref, ...rest);
};
