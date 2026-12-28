// The day after the purge, made up: two staff accounts and one class, stamped with the district.
//   node seed.mjs <checkout>     (emulators only)
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8180';
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9199';
const co = path.resolve(process.argv[2]);
const require = createRequire(path.join(co, 'functions/package.json'));
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');
const { resolveDistrictProfile } = await import(pathToFileURL(path.join(co, 'functions/shared/districtProfile.mjs')));
export const district = resolveDistrictProfile().id;
initializeApp({ projectId: 'demo-walk' });
const db = getFirestore();
for (const [uid, email, name] of [['walk-root', 'root@walk.example.com', 'Rowan Root'], ['walk-teacher-b', 'teacher.b@walk.example.com', 'Bellamy Kerr']]) {
  await getAuth().createUser({ uid, email, password: 'walk-only-password', emailVerified: true, displayName: name }).catch(() => {});
  await db.doc(`teacherDirectory/${email}`).set({ email, displayName: name, active: true, accessLevel: 'teacher', district });
}
await db.doc('classes/c-walk-1').set({ classId: 'c-walk-1', name: 'Algebra I — Period 1', period: 'Period 1', course: 'algebra1', courseId: 'algebra1', teacherOfRecord: 'root@walk.example.com', teacherEmail: 'root@walk.example.com', active: true, status: 'active', district });
console.log('seeded', district);
