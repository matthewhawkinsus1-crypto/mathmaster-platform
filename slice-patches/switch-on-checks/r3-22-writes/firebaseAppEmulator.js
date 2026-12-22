// Stands in for src/firebaseApp.js (which holds the LIVE project's config) in the 22-write check only.
// A demo- project, and Auth on the local emulator; src/firebase.js (real) builds Firestore on this app.
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';

const app = getApps().length ? getApp() : initializeApp({ projectId: 'demo-r3-writes', apiKey: 'demo-key', authDomain: 'demo-r3-writes.firebaseapp.com' });
export const auth = getAuth(app);
connectAuthEmulator(auth, 'http://127.0.0.1:19099', { disableWarnings: true });
export const functions = { stub: true };
export { app };
