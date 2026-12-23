import { createRequire } from 'node:module';
const r = createRequire(new URL('../tree/functions/package.json', import.meta.url));
Object.assign(process.env, { GCLOUD_PROJECT: 'demo-browser-walk', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8382', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9399' });
const admin = r('firebase-admin'); admin.initializeApp({ projectId: 'demo-browser-walk' });
const email = 'pat.sample@school.example';
await admin.auth().createUser({ email, password: 'emulator-only-password', emailVerified: true, displayName: 'Pat Sample' }).catch((e) => { if (e.code !== 'auth/email-already-exists') throw e; });
await admin.firestore().doc(`teacherDirectory/${email}`).set({ email, displayName: 'Pat Sample', active: true });
console.log('seeded', email); process.exit(0);
