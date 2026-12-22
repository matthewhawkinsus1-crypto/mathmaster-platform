// Lane rig: stands in for src/firebase.js, with the SAME persistent multi-tab
// cache the product uses, pointed at the Firestore emulator.
import { connectFirestoreEmulator, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';
import { app, auth, functions } from './firebaseApp.js';

export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});
connectFirestoreEmulator(db, '127.0.0.1', 8080);
export { app, auth, functions };
