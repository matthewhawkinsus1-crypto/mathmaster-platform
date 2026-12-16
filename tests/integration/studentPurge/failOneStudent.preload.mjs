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

// A dry run the rule cannot finish for one student (the lead's I2): their Class Points accounts cannot be read, so the
// rule answers that student "failed" in its dry run, without throwing. Which student: STUDENT_PURGE_FAIL_POINTS_READ, a
// student id. Only that one query fails; every other read is as it is.
const pointsFailing = process.env.STUDENT_PURGE_FAIL_POINTS_READ ?? '';
if (pointsFailing) {
  const { Query } = createRequire(new URL('../../../functions/index.js', import.meta.url))('@google-cloud/firestore');
  const where = Query.prototype.where;
  Query.prototype.where = function failingWhere(field, op, value, ...rest) {
    const query = where.call(this, field, op, value, ...rest);
    const collection = this._queryOptions?.collectionId ?? this.id;
    if (collection === 'classPointAccounts' && field === 'studentId' && op === '==' && value === pointsFailing) {
      query.get = () => Promise.reject(Object.assign(new Error('made to fail: the database did not answer'), { code: 'unavailable' }));
    }
    return query;
  };
}
