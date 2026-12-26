// The signed-in student's answers that wait for their teacher. Loaded by the
// screens that say so (useMyLateAnswers.js). It takes the Firestore instance, so
// the rules' own test runs this query (tests/rules/securityRules.test.mjs).
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { waitingByAssignment } from './lateAnswerWords.js';

/** Their own receipts only: firestore.rules refuses anyone else's. */
export const waitingReceiptsQuery = (database, studentId) => query(
  collection(database, 'studentSubmissionReceipts'),
  where('studentId', '==', studentId),
  where('disposition', '==', 'held-for-teacher'),
);

export const watchMyLateAnswers = (db, studentId, onCounts) => onSnapshot(
  waitingReceiptsQuery(db, studentId),
  (snapshot) => onCounts(waitingByAssignment(snapshot.docs.map((entry) => entry.data()))),
  (error) => console.warn('The answers waiting for your teacher could not be loaded.', error?.code || error?.message || error),
);
