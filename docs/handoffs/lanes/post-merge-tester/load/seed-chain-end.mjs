// After seed.mjs, for the chain's end (R4 to R7): the district's record, and the rules' switch on.
//   node seed-chain-end.mjs <checkout>     (emulators only)
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8180';
const co = path.resolve(process.argv[2]);
const require = createRequire(path.join(co, 'functions/package.json'));
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const load = (file) => import(pathToFileURL(path.join(co, file)));
const profile = (await load('functions/shared/districtProfile.mjs')).resolveDistrictProfile();
const { districtRecordFromProfile } = await load('functions/shared/districtRecord.mjs');
initializeApp({ projectId: 'demo-walk' });
const db = getFirestore();
const { record, settings } = districtRecordFromProfile(profile);
await db.doc(`districts/${profile.id}`).set(record);
await db.doc(`districts/${profile.id}/settings/policy`).set(settings);

console.log('district record written');

// The rules' flag tool refuses while readiness line 6 reads "no accounts yet" for staff or students, so one
// signed-in account of each: the two staff claims as a sign-in writes them, and one placeholder student.
const { getAuth } = require('firebase-admin/auth');
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9199';
const district = profile.id;
await getAuth().setCustomUserClaims('walk-root', { role: 'teacher', admin: true, rootAdmin: true, district });
await getAuth().setCustomUserClaims('walk-teacher-b', { role: 'teacher', district });
await db.doc('grades/920001').set({ studentId: '920001', firstName: 'Placeholder', lastName: 'Pupil', displayName: 'Placeholder Pupil', classId: 'c-walk-1', classPeriod: 'Period 1', assignedTeacherEmail: 'root@walk.example.com', status: 'active', district });
await db.doc('studentAliases/920001').set({ key: '920001', studentId: '920001', district });
await getAuth().createUser({ uid: 'student:920001' }).catch(() => {});
await getAuth().setCustomUserClaims('student:920001', { role: 'student', studentId: '920001', district });
console.log('one account of each');
