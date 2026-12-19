// Stands in for src/firebaseApp.js (the LIVE project's config) in the R4 check only: a demo- project,
// Auth on the local emulator, and Functions on a local fake callable server (r4-check/drive.cjs).
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';

const app = getApps().length ? getApp() : initializeApp({ projectId: 'demo-r4-check', apiKey: 'demo-key', authDomain: 'demo-r4-check.firebaseapp.com' });
export const auth = getAuth(app);
connectAuthEmulator(auth, 'http://127.0.0.1:19199', { disableWarnings: true });
export const functions = getFunctions(app);
connectFunctionsEmulator(functions, '127.0.0.1', 15409);
export { app };
