// Two invented teachers in the emulators: A owns Algebra I, B owns Algebra II. Each with two students and one lesson.
//   node seed.mjs <checkout>
import { createRequire } from 'node:module';
import path from 'node:path';

process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8180';
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9199';
const require = createRequire(path.resolve(process.argv[2], 'functions/package.json'));
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, Timestamp } = require('firebase-admin/firestore');
initializeApp({ projectId: 'demo-walk' });
const db = getFirestore();
const DAY = 86400000;
const now = Date.now();

export const PEOPLE = {
  a: { email: 'enavarro@walk.example.com', name: 'Elena Navarro', classId: 'c-walk-a', className: 'Algebra I — Period 1', period: 'Period 1', course: 'algebra1', lesson: 'Walk Lesson Alpha', students: [['920001', 'Finley', 'Flores'], ['920002', 'Devon', 'Hale']] },
  b: { email: 'mbellamy@walk.example.com', name: 'Marcus Bellamy', classId: 'c-walk-b', className: 'Algebra II — Period 2', period: 'Period 2', course: 'algebra2', lesson: 'Walk Lesson Bravo', students: [['920101', 'Oakley', 'Garza'], ['920102', 'Quinn', 'Tran']] },
};
for (const [key, t] of Object.entries(PEOPLE)) {
  await getAuth().createUser({ uid: `walk-teacher-${key}`, email: t.email, password: 'walk-only-password', emailVerified: true, displayName: t.name }).catch(() => {});
  await db.doc(`teacherDirectory/${t.email}`).set({ email: t.email, active: true, accessLevel: 'teacher', district: 'tx-desoto' });
  await db.doc(`classes/${t.classId}`).set({ classId: t.classId, name: t.className, period: t.period, course: t.course, courseId: t.course, teacherOfRecord: t.email, teacherEmail: t.email, active: true, status: 'active', district: 'tx-desoto' });
  for (const [id, firstName, lastName] of t.students) {
    await db.doc(`grades/${id}`).set({ studentId: id, firstName, lastName, displayName: `${firstName} ${lastName}`, classId: t.classId, classIds: [t.classId], classPeriod: t.period, assignedTeacherEmail: t.email, status: 'active', district: 'tx-desoto' });
  }
  await db.doc(`assignments/walk-${key}`).set({
    title: t.lesson, assignmentTitle: t.lesson, classIds: [t.classId], assignedClassIds: [t.classId], assignedClassPeriods: [t.period], ownerEmail: t.email, createdBy: t.email,
    course: t.course, status: 'published', district: 'tx-desoto', createdAt: Timestamp.fromMillis(now - DAY), releaseAt: Timestamp.fromMillis(now - DAY), dueAt: Timestamp.fromMillis(now + DAY), lateDueAt: Timestamp.fromMillis(now + 3 * DAY), sections: [],
  });
}
console.log('seeded');
