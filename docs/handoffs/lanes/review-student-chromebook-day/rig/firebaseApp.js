// Lane rig: stands in for src/firebaseApp.js. Emulators only, a demo- project,
// for which the Firebase tools never reach a real project.
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';

const app = getApps().length ? getApp() : initializeApp({ apiKey: 'demo-key', projectId: 'demo-chromebook-day', appId: 'demo' });
export const auth = getAuth(app);
export const functions = getFunctions(app);
connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
connectFunctionsEmulator(functions, '127.0.0.1', 5001);
export { app };
