// Stands in for src/firebase.js: the same Firestore settings, on the emulator.
import { onIdTokenChanged } from 'firebase/auth';
import { initializeFirestore, connectFirestoreEmulator, persistentLocalCache, persistentMultipleTabManager, where } from 'firebase/firestore';
import { app, auth, functions } from './firebaseApp.js';
import { carryCallerDistrict } from '../tree/src/platform/district/browserCarriesDistrict.js';
export const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
connectFirestoreEmulator(db, '127.0.0.1', 8382);
export { app, auth, functions };
if (globalThis.__BROWSER_CARRIES_DISTRICT__ || globalThis.__QUERIES_ASK_BY_DISTRICT__) carryCallerDistrict(db, auth, onIdTokenChanged, where);
