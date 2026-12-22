/*
 * firebase/functions for the NEW STUDENT VIEW PREVIEW (scripts/demo-school.mjs --new-student-view): goalFunctions.js,
 * and the two callables that show a student their answers and solutions after an assignment closes
 * (loadMyReviewWork, recordClosedPractice) in front of it. Everything else goes on to the harness's own fake.
 *
 * The answers are the server's own code (functions/lib/reviewMyWork.js, bundled for the page by
 * scripts/lib/previewReviewMyWork.mjs) over the made-up school kept in this browser, so when they show, and what the
 * student reads when they do not, is the server's rule and not this file's.
 */
import { loadMyReviewWorkHandler, recordClosedPracticeHandler } from 'mathmaster-preview:review-my-work';
import { harnessStore } from './fakeFirestore.js';
import { httpsCallable as goalCallable } from './goalFunctions.js';

export * from './goalFunctions.js';

/** The harness's documents, read and written the way the server's own database is (only what the two handlers use). */
const snapshot = (path) => {
  const data = harnessStore.get(path);
  return { exists: Boolean(data), id: path.split('/').pop(), ref: document(path), data: () => data };
};
const document = (path) => ({
  path,
  id: path.split('/').pop(),
  get: async () => snapshot(path),
  collection: (name) => collection(`${path}/${name}`),
});
const collection = (path, filters = []) => {
  const matches = (data) => filters.every(([field, op, value]) => {
    if (op !== '==') throw new Error(`The preview's database has no "${op}" filter.`);
    return data?.[field] === value;
  });
  const answer = {
    doc: (id) => document(`${path}/${id}`),
    where: (...filter) => collection(path, [...filters, filter]),
    select: () => answer,
    limit: () => answer,
    get: async () => {
      const docs = harnessStore.paths(`${path}/`)
        .filter((entry) => !entry.slice(path.length + 1).includes('/') && matches(harnessStore.get(entry))).map(snapshot);
      return { docs, empty: !docs.length, size: docs.length, forEach: (run) => docs.forEach(run) };
    },
  };
  return answer;
};
const db = {
  collection: (name) => collection(name),
  runTransaction: async (run) => run({
    get: (ref) => ref.get(),
    create: (ref, data) => harnessStore.set(ref.path, data),
  }),
};

const studentId = () => window.__mmHarnessAuth?.currentStudentId?.() || null;
const latePassCheck = async ({ assignmentId }) => (await goalCallable(null, 'checkLatePassUse')({ assignmentId })).data;
const REVIEW_CALLABLES = {
  loadMyReviewWork: (data) => loadMyReviewWorkHandler({ db, auth: { studentId: studentId() }, data, latePassCheck }),
  recordClosedPractice: (data) => recordClosedPracticeHandler({ db, auth: { studentId: studentId() }, data }),
};

export const httpsCallable = (functions, name) => (Object.hasOwn(REVIEW_CALLABLES, name)
  ? async (data) => ({ data: await REVIEW_CALLABLES[name](data || {}) })
  : goalCallable(functions, name));
