// Stands in for src/firebase.js and src/firebaseApp.js: the real SDK, on local emulators only.
import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, initializeFirestore } from 'firebase/firestore';
import { connectFunctionsEmulator, getFunctions } from 'firebase/functions';

const app = initializeApp({ apiKey: 'demo-key', authDomain: 'demo-walk.firebaseapp.com', projectId: 'demo-walk', appId: 'demo', storageBucket: 'demo-walk.appspot.com' });
export const auth = getAuth(app);
connectAuthEmulator(auth, 'http://127.0.0.1:9199', { disableWarnings: true });
export const functions = getFunctions(app);
connectFunctionsEmulator(functions, '127.0.0.1', 5101);
export const db = initializeFirestore(app, {});
connectFirestoreEmulator(db, '127.0.0.1', 8180);
export { app };
