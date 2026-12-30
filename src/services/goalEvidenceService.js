// THE TEACHER'S GOAL EVIDENCE REPORT: the one callable the page asks (getGoalEvidenceReport, functions/mathPathFunctions.js),
// which answers only the class's own teacher of record and only reads. Fetched with the Standards dashboard, never in a first load.
import { httpsCallable } from 'firebase/functions';
import { auth, functions } from '../firebase.js';

/** The signed-in teacher's own address: which classes the page is offered for. The server checks it again, verified. */
export const signedInEmail = () => auth?.currentUser?.email || '';

export const fetchGoalEvidence = async ({ classId, from = null, to = null }) => (
  await httpsCallable(functions, 'getGoalEvidenceReport')({ classId, ...(from ? { from } : {}), ...(to ? { to } : {}) })).data;
