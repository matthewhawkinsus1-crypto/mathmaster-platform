import { createRequire } from 'node:module';
const r = createRequire(new URL('../tree/functions/package.json', import.meta.url));
Object.assign(process.env, { GCLOUD_PROJECT: 'demo-browser-walk', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8382', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9399' });
const admin = r('firebase-admin'); admin.initializeApp({ projectId: 'demo-browser-walk' });
const email = 'pat.sample@school.example';
await admin.auth().createUser({ email, password: 'emulator-only-password', emailVerified: true, displayName: 'Pat Sample' }).catch((e) => { if (e.code !== 'auth/email-already-exists') throw e; });
await admin.firestore().doc(`teacherDirectory/${email}`).set({ email, displayName: 'Pat Sample', active: true });
const db = admin.firestore();
await db.doc('classes/class-walk').set({ classId: 'class-walk', name: 'Algebra I, Period 1', course: 'Algebra I', classPeriod: 'Period 1', period: 'Period 1', status: 'active', teacherOfRecord: email });
await db.doc('classJoinCodes/WALK22').set({ classId: 'class-walk', classPeriod: 'Period 1', active: true });
for (const engine of ['chromium', 'firefox', 'webkit']) for (const w of ['1366', '1024', '390']) { const id = `S${{ chromium: 1, firefox: 2, webkit: 3 }[engine]}${w}`; await db.doc(`grades/${id}`).set({ studentId: id, firstName: 'Sam', lastName: 'Example', displayName: 'Sam Example', classId: 'class-walk', classPeriod: 'Period 1', status: 'active' }); await db.doc(`studentAliases/${id}`).set({ key: id, studentId: id }); await db.doc(`studentCredentials/${id}`).delete(); await db.doc(`authThrottle/student_${id}`).delete(); }
console.log('seeded', email); process.exit(0);
