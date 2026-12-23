// Stands in for src/firebaseApp.js: a demo- project on the local emulators, never the real config.
import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';
export const app = initializeApp({ apiKey: 'emulator-only', projectId: 'demo-browser-walk', authDomain: 'demo-browser-walk.invalid', storageBucket: 'demo-browser-walk.invalid', appId: 'demo' });
export const auth = getAuth(app);
connectAuthEmulator(auth, 'http://127.0.0.1:9399', { disableWarnings: true });
export const functions = getFunctions(app);
connectFunctionsEmulator(functions, '127.0.0.1', 5301);
