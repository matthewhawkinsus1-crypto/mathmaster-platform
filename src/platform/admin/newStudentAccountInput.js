/*
 * IS A NEW STUDENT ACCOUNT READY TO SEND? The single "Create student account"
 * form's own check (SignInAccess.jsx), moved here unchanged so the form and
 * "Paste a list" ask the same question. In this order:
 *
 *   studentId  1–20 digits once trimmed (the server's rule too)
 *   firstName  not blank once trimmed
 *   lastName   not blank once trimmed
 *   classId    chosen
 *
 * `problem` names the first that fails; the single form uses only `ok`, as it
 * always did (its button stays disabled and its submit does nothing).
 */
export const NEW_STUDENT_ID_PATTERN = /^\d{1,20}$/;

export const checkNewStudentAccount = ({ studentId = '', firstName = '', lastName = '', classId = '' } = {}) => {
  if (!NEW_STUDENT_ID_PATTERN.test(String(studentId ?? '').trim())) return { ok: false, problem: 'studentId' };
  if (!String(firstName ?? '').trim()) return { ok: false, problem: 'firstName' };
  if (!String(lastName ?? '').trim()) return { ok: false, problem: 'lastName' };
  if (!classId) return { ok: false, problem: 'classId' };
  return { ok: true, problem: null };
};
