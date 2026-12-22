// Stands in for firebase/functions in the 22-write check only: no Cloud Function runs here.
// The app asks two before it opens: which role is signed in, and the teacher's compact roster
// (drive.cjs hands the page the rows). Every other callable
// answers "unavailable", as on a school network that blocks them.
export const getFunctions = () => ({ stub: true });
export const connectFunctionsEmulator = () => {};
export const httpsCallable = (_functions, name) => async () => {
  if (name === 'resolveSignedInRole') return { data: { role: 'teacher' } };
  if (name === 'listSignInAccess') return { data: { students: globalThis.__CHECK_ROSTER__ || [] } };
  throw Object.assign(new Error(`No Cloud Functions in this check: ${name}`), { code: 'functions/unavailable' });
};
