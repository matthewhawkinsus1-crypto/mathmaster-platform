import { connectFirestoreEmulator } from 'firebase/firestore';
import { db } from '@wt/src/firebase.js';
// Before the app opens, so nothing it reads can go anywhere else.
connectFirestoreEmulator(db, '127.0.0.1', 18080);
await import('@wt/src/main.jsx');
