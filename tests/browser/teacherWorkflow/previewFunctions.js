/*
 * firebase/functions for the NEW STUDENT VIEW PREVIEW (scripts/demo-school.mjs --new-student-view): goalFunctions.js,
 * and the two callables that show a student their answers and solutions after an assignment closes
 * (loadMyReviewWork, recordClosedPractice) in front of it. Everything else goes on to the harness's own fake.
 *
 * The answers are the server's own code (functions/lib/reviewMyWork.js, bundled for the page by
 * scripts/lib/previewReviewMyWork.mjs) over the made-up school kept in this browser, so when they show, and what the
 * student reads when they do not, is the server's rule and not this file's.
 *
 * Live Challenge's callables are the server's own file too (previewServer/liveChallenge.js). One tab calls at a time, so
 * a teacher and two students in three tabs play one game.
 */
import { loadMyReviewWorkHandler, recordClosedPracticeHandler } from 'mathmaster-preview:review-my-work';
import { harnessStore } from './fakeFirestore.js';
import { TEACHER_EMAIL } from './fixture.js';
import { httpsCallable as goalCallable } from './goalFunctions.js';
import { httpsCallable as guideCallable } from '../teacherGuides/guideFunctions.js';
import { keepEachPlayersOwn } from './onePlayerATab.js';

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
keepEachPlayersOwn(window.Storage, window.localStorage, studentId);
const latePassCheck = async ({ assignmentId }) => (await goalCallable(null, 'checkLatePassUse')({ assignmentId })).data;
const REVIEW_CALLABLES = {
  loadMyReviewWork: (data) => loadMyReviewWorkHandler({ db, auth: { studentId: studentId() }, data, latePassCheck }),
  recordClosedPractice: (data) => recordClosedPracticeHandler({ db, auth: { studentId: studentId() }, data }),
};

// What four of the teacher guides ask a teacher to do, as the guides' own walk stands in for them. The lesson is always
// the sample one: no AI is called.
const GUIDE_CALLABLES = new Set(['issueClassJoinCode', 'resetStudentPasscode', 'familyOutreach', 'authorAssignmentWithAI']);

const LIVE_CHALLENGE_CALLABLES = /LiveChallenge|ChallengeDryRun|GraphFeatureRush|InequalityRush|SystemsRush|LineGraph/;
const school = { get: (path) => harnessStore.exportDoc(path), paths: (prefix) => harnessStore.paths(prefix), save: (docs) => harnessStore.importDocs(docs) };
const callAsMe = async (name, data) => {
  // Loaded at the first call: it holds the question bank, which no other page needs.
  const { callLiveChallenge } = await import('mathmaster-preview:live-challenge');
  const student = studentId();
  const auth = student
    ? { uid: `student-${student}`, token: { role: 'student', studentId: student } }
    : { uid: 'harness-teacher-uid', token: { role: 'teacher', email: TEACHER_EMAIL, email_verified: true } };
  // One call at a time in all the tabs (the lock below), each on what the one before it saved.
  await harnessStore.settleTabs();
  try { return await callLiveChallenge(name, { auth, data, school }); } finally { await harnessStore.settleTabs(); }
};

export const httpsCallable = (functions, name) => {
  if (Object.hasOwn(REVIEW_CALLABLES, name)) return async (data) => ({ data: await REVIEW_CALLABLES[name](data || {}) });
  if (LIVE_CHALLENGE_CALLABLES.test(name)) {
    return async (data) => ({ data: await navigator.locks.request('demo-school-live-challenge', () => callAsMe(name, data || {})) });
  }
  return (GUIDE_CALLABLES.has(name) ? guideCallable : goalCallable)(functions, name);
};
