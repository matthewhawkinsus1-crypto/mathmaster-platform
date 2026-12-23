// An ordinary made-up lesson with one table question that offers the reference sheet (after the audit lane's seed2.mjs). Run after school.mjs.
import { createRequire } from 'node:module';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../../../../..');
Object.assign(process.env, { FIRESTORE_EMULATOR_HOST: '127.0.0.1:8180', GCLOUD_PROJECT: 'demo-first-hour' });
const need = createRequire(`${root}/functions/package.json`); need('firebase-admin/app').initializeApp({ projectId: 'demo-first-hour' });
const db = need('firebase-admin/firestore').getFirestore(); const [cls] = (await db.collection('classes').get()).docs; const day = 864e5;
await db.doc('assignments/made-up-lesson').set({ title: 'Data Lesson with References', schemaVersion: 5, assignmentType: 'practice', contentVersion: 1, assignedClassIds: [cls.id], assignedClassPeriods: ['3rd Period'], releaseAt: Date.now() - day, dueAt: Date.now() + 5 * day, lateDueAt: Date.now() + 9 * day, createdAt: new Date(Date.now() - day).toISOString(), toolPolicy: { calculator: 'graphing' },
  sections: [{ id: 'cw', role: 'classwork', title: 'Classwork', questions: [{ questionId: 'data-1', type: 'multiAnswer', referenceSheet: 'staarAlgebra1', alignmentKeys: ['texas:A.5A'], prompt: 'The table shows how far a cyclist had ridden after four different times. Use all four points to find the mean distance in miles, and round to the nearest tenth.', stimulus: { kind: 'table', table: { headers: ['Hours', 'Miles'], rows: [['1.5', '18.7'], ['2.25', '29.3'], ['3.5', '44.8'], ['4.75', '61.6']].map((cells) => ({ cells })) } }, answerFields: [{ id: 'answer', label: 'Mean distance (miles)', answer: '38.6', inputProfile: 'text' }] }] }] });
console.log('lesson ready'); process.exit(0);
