// What a second teacher can do to lessons and classes, asked of the rules directly.
//   node boundary-probe.mjs      run from a checkout's root, after seed.mjs, with the auth and firestore emulators up
import { createRequire } from 'node:module'; import path from 'node:path';
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8180'; process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9199';
const require = createRequire(path.resolve('package.json'));
const { initializeApp } = require('firebase/app'); const { getAuth, connectAuthEmulator, signInWithEmailAndPassword } = require('firebase/auth'); const f = require('firebase/firestore');
const admin = createRequire(path.resolve('functions/package.json')); const { initializeApp: ai } = admin('firebase-admin/app'); const { getFirestore } = admin('firebase-admin/firestore'); const { getAuth: aa } = admin('firebase-admin/auth');
ai({ projectId: 'demo-walk' }); const store = getFirestore();
for (const [e, u] of [['enavarro@walk.example.com', 'walk-teacher-a'], ['mbellamy@walk.example.com', 'walk-teacher-b']]) await aa().setCustomUserClaims(u, { role: 'teacher' });
const app = initializeApp({ apiKey: 'demo-key', projectId: 'demo-walk' }); const auth = getAuth(app); connectAuthEmulator(auth, 'http://127.0.0.1:9199', { disableWarnings: true });
const db = f.getFirestore(app); f.connectFirestoreEmulator(db, '127.0.0.1', 8180);
await signInWithEmailAndPassword(auth, 'mbellamy@walk.example.com', 'walk-only-password'); await auth.currentUser.getIdToken(true);
const reset = async () => { await store.doc('assignments/walk-a').update({ classIds: ['c-walk-a'], assignedClassIds: ['c-walk-a'], title: 'Walk Lesson Alpha' }); await store.doc('assignments/walk-b').update({ classIds: ['c-walk-b'], assignedClassIds: ['c-walk-b'], title: 'Walk Lesson Bravo' }); };
const asks = [
  ["B renames A's lesson", 'walk-a', { title: 'changed by B' }],
  ["B moves the due date of A's lesson", 'walk-a', { dueAt: f.Timestamp.fromMillis(Date.now() + 5 * 86400000) }],
  ["B adds B's own class to A's lesson", 'walk-a', { classIds: ['c-walk-a', 'c-walk-b'], assignedClassIds: ['c-walk-a', 'c-walk-b'] }],
  ["B puts B's own lesson onto A's class", 'walk-b', { classIds: ['c-walk-b', 'c-walk-a'], assignedClassIds: ['c-walk-b', 'c-walk-a'] }],
  ["control: B renames B's own lesson", 'walk-b', { title: 'B edits own' }],
];
for (const [name, id, change] of asks) { await reset(); try { await f.updateDoc(f.doc(db, 'assignments', id), change); console.log('ALLOWED', name); } catch (e) { console.log('REFUSED', name, e.code); } }
await reset(); process.exit(0);
