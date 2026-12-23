// Stands in for src/firebase.js.
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { app, auth, functions } from './firebaseApp.js';

export const db = getFirestore(app);
connectFirestoreEmulator(db, '127.0.0.1', 8180);
export { app, auth, functions };
