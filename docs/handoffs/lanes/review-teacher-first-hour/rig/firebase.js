// Stands in for src/firebase.js, with the same saved copy on the device, so storage behaves as it does there.
import { connectFirestoreEmulator, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';
import { app, auth, functions } from './firebaseApp.js';

export const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
connectFirestoreEmulator(db, '127.0.0.1', 8180);
export { app, auth, functions };
