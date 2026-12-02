/*
 * The one call behind "Combine with another account…" in Sign-in Access:
 * combineStudentAccounts (functions/accountsFunctions.js), root administrator
 * only. The server reads, grades and decides everything; this file only sends
 * what the administrator chose and returns the server's answer.
 *
 *   dry run   { keepStudentId, retireStudentId, districtId }            -> the plan, writes nothing
 *   combine   { ..., dryRun: false, planDigest: <the dry run's digest> } -> the merge, or a refusal
 *
 * Loaded only with the dialog (CombineAccountsDialog.jsx), never with the app.
 */
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../firebaseApp.js';

const combine = (data) => httpsCallable(functions, 'combineStudentAccounts')(data).then((result) => result.data || {});

export const previewStudentAccountMerge = ({ keepStudentId, retireStudentId, districtId }) => combine({
  keepStudentId, retireStudentId, districtId, dryRun: true,
});

export const combineStudentAccounts = ({ keepStudentId, retireStudentId, districtId, planDigest }) => combine({
  keepStudentId, retireStudentId, districtId, dryRun: false, planDigest,
});
