// Stands in for src/firebase.js and firebase/functions in the goals screens' browser checks (goalScreens.vite.config.mjs).
// A callable posts to this page's own origin; the check answers. `as` says who is signed in (goalScreensMain.jsx).
export const app = null;
export const db = null;
export const functions = null;
export const storage = null;
export const auth = { get currentUser() { return { email: window.__mmSignedIn?.email || null }; } };
export const getFunctions = () => null;
export const connectFunctionsEmulator = () => {};
export const httpsCallable = (_functions, name) => async (data) => {
  const response = await fetch(`/__goals/${name}`, { method: 'POST', body: JSON.stringify({ as: window.__mmSignedIn, data }) });
  const answer = await response.json();
  if (answer.error) throw Object.assign(new Error(answer.error.message), { code: `functions/${answer.error.code}`, details: answer.error.details });
  return { data: answer.data };
};
