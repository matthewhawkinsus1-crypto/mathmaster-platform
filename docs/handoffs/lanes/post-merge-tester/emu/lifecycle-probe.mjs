// What a second teacher can do to another teacher's lesson through the server, asked directly.
//   node lifecycle-probe.mjs      run from a checkout's root, after seed.mjs, with auth, firestore and functions emulators up
import { createRequire } from 'node:module'; import path from 'node:path';
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8180'; process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9199';
const require = createRequire(path.resolve('package.json'));
const { initializeApp } = require('firebase/app'); const { getAuth, connectAuthEmulator, signInWithEmailAndPassword } = require('firebase/auth'); const fn = require('firebase/functions');
const admin = createRequire(path.resolve('functions/package.json')); const { initializeApp: ai } = admin('firebase-admin/app'); const { getFirestore } = admin('firebase-admin/firestore'); const { getAuth: aa } = admin('firebase-admin/auth');
ai({ projectId: 'demo-walk' }); const store = getFirestore();
for (const [e, u] of [['enavarro@walk.example.com', 'walk-teacher-a'], ['mbellamy@walk.example.com', 'walk-teacher-b']]) await aa().setCustomUserClaims(u, { role: 'teacher' });
const app = initializeApp({ apiKey: 'demo-key', projectId: 'demo-walk' }); const auth = getAuth(app); connectAuthEmulator(auth, 'http://127.0.0.1:9199', { disableWarnings: true });
const functions = fn.getFunctions(app); fn.connectFunctionsEmulator(functions, '127.0.0.1', 5101);
await signInWithEmailAndPassword(auth, 'mbellamy@walk.example.com', 'walk-only-password'); await auth.currentUser.getIdToken(true);
const saved = (await store.doc('assignments/walk-a').get()).data();
for (const action of ['unpublish', 'archive', 'delete']) {
  await store.doc('assignments/walk-a').set(saved);
  try { await fn.httpsCallable(functions, 'manageAssignmentLifecycle')({ assignmentId: 'walk-a', action, confirmTitle: saved.title }); } catch (e) { console.log('REFUSED', `B ${action}s A's lesson`, e.code, e.message); continue; }
  const after = (await store.doc('assignments/walk-a').get());
  console.log('ALLOWED', `B ${action}s A's lesson`, after.exists ? `unpublished=${after.data().unpublished} archived=${after.data().archived}` : 'the lesson is gone');
}
await store.doc('assignments/walk-a').set(saved); process.exit(0);
