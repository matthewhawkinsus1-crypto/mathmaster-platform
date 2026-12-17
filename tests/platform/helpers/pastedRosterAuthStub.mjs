// In place of src/auth/authService.js for the "Paste a list" tests
// (pastedRosterRun.test.mjs, pastedRosterSwitch.test.mjs). Every
// createStudentAccount call is held here until the test answers it, so a test
// sees exactly what was sent, in what order, and how many at once.
// describeAuthError is the real one.
export { describeAuthError } from '../../../src/auth/authErrorText.js';

let calls = [];
export const createCalls = () => calls;
export const resetCalls = () => { calls = []; };
/** Calls sent and not yet answered. */
export const inFlight = () => calls.filter((call) => !call.answered);

const held = (payload) => new Promise((resolve, reject) => {
  const call = {
    payload,
    answered: false,
    resolve: (value) => { call.answered = true; resolve(value); },
    reject: (error) => { call.answered = true; reject(error); },
  };
  calls.push(call);
});

let access = { students: [], classes: [], teachers: [], bootstrapTeachers: [], authority: { isRootAdmin: true } };
export const setAccess = (next) => { access = next; };

export const teacherAdmin = {
  createStudentAccount: (payload) => held(payload),
  listSignInAccess: async () => access,
  listClassJoinCodes: async () => ({ codes: [] }),
  listAdminAuditLog: async () => ({ events: [] }),
};
