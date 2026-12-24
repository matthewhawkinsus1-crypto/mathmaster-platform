// In place of the app's own src/firebase.js and firebaseApp.js: the REAL Firebase library with the same local copy the app asks for,
// on a made-up project, sent to a port on this machine where nothing listens.
import { initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';
export const app = initializeApp({ projectId: 'demo-mathmaster', apiKey: 'demo', appId: 'demo' });
export const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
connectFirestoreEmulator(db, '127.0.0.1', 9);
export const auth = { currentUser: { uid: 'made-up-teacher' } };
export const functions = {};
