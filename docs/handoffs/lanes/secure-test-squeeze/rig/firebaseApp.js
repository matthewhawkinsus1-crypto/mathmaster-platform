// Stands in for src/firebaseApp.js: an app that exists nowhere, on the emulators.
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';

const app = getApps().length ? getApp() : initializeApp({ apiKey: 'demo', authDomain: 'demo-first-hour.invalid', projectId: 'demo-first-hour', appId: '1:1:web:1' });
export const auth = getAuth(app);
connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
export const functions = getFunctions(app);
connectFunctionsEmulator(functions, '127.0.0.1', 5001);
export { app };
