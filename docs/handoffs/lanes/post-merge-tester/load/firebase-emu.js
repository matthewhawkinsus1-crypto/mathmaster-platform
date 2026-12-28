// Stands in for src/firebase.js and src/firebaseApp.js: the real SDK, on local emulators only.
// Here, also window.__walkGoogle: the popup needs a Google script a walk cannot load, so the emulator takes the credential directly.
import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, GoogleAuthProvider, onIdTokenChanged, signInWithCredential } from 'firebase/auth';
import { connectFirestoreEmulator, initializeFirestore, where } from 'firebase/firestore';
// The real client wiring of src/firebase.js, so a browser save carries the district (R3).
import { carryCallerDistrict } from '@walk-carry';
import { connectFunctionsEmulator, getFunctions } from 'firebase/functions';

const app = initializeApp({ apiKey: 'demo-key', authDomain: 'demo-walk.firebaseapp.com', projectId: 'demo-walk', appId: 'demo', storageBucket: 'demo-walk.appspot.com' });
export const auth = getAuth(app);
connectAuthEmulator(auth, 'http://127.0.0.1:9199', { disableWarnings: true });
export const functions = getFunctions(app);
connectFunctionsEmulator(functions, '127.0.0.1', 5101);
export const db = initializeFirestore(app, {});
connectFirestoreEmulator(db, '127.0.0.1', 8180);
if (globalThis.__BROWSER_CARRIES_DISTRICT__ || globalThis.__QUERIES_ASK_BY_DISTRICT__) carryCallerDistrict(db, auth, onIdTokenChanged, where);
export { app };
window.__walkGoogle = (email, name) => signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub: `g-${email}`, email, email_verified: true, name }))).then(() => 'signed in');
