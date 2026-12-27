// THE PERIOD MIGRATION CHANGES TEACHERS TOO, against a real Firestore: each student it puts under a class's
// teacher gets a job in the same commit, and the scheduled job moves their records (functions/lib/accessMoves.js).
//
// HOW TO RUN: npm run test:account-merge:emulator. It rides there because the migration reads every student in the
// database, and that suite's files run one at a time in emulators of their own. Made-up people only.

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import { seedCurrentDistrictRecord } from '../support/currentDistrictRecord.mjs';
import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const require = createRequire(import.meta.url);
const SKIP = process.env.FIRESTORE_EMULATOR_HOST ? false : 'needs the Firestore emulator: npm run test:account-merge:emulator';
const FORMER = 'period.former@example.test';
const NOW = 'period.now@example.test';
const STUDENT = 'period-moves-student';
const SETTLED = 'period-moves-settled';
const CLASS = 'period-moves-class';
let fns;
let db;
let root;

before(async () => {
  if (SKIP) return;
  fns = require(path.join(repo, 'functions/index.js'));
  db = require(path.join(repo, 'functions/node_modules/firebase-admin')).firestore();
  root = { uid: 'uid-root', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } };
  // The scheduled job runs for the districts the records name (release R7).
  await seedCurrentDistrictRecord(db);
  await db.collection('classes').doc(CLASS).set({ name: 'Moves', period: 'Period 1', course: 'algebra1', courseLevel: 'standard', teacherOfRecord: NOW, status: 'active' });
  const row = { classId: CLASS, classPeriod: 'Period 1', status: 'active' };
  await db.collection('grades').doc(STUDENT).set({ ...row, assignedTeacherEmail: FORMER });
  await db.collection('grades').doc(SETTLED).set({ ...row, assignedTeacherEmail: NOW });
  await db.doc(`grades/${STUDENT}/supportEvidence/e1`).set({ studentId: STUDENT, authorizedTeacherEmails: [FORMER] });
});

// The suite's other files run after this one over the same database, which held no district record.
after(async () => {
  if (SKIP) return;
  await db.recursiveDelete(db.doc(`districts/${CURRENT_DISTRICT_ID}`));
  await db.terminate();
});

test('a student the migration puts under another teacher: their records follow; one already right is left alone', { skip: SKIP }, async () => {
  await fns.migrateClassesFromPeriods.run({ auth: root, data: { dryRun: false }, rawRequest: { headers: {} } });
  assert.equal((await db.collection('grades').doc(STUDENT).get()).data().assignedTeacherEmail, NOW);
  const job = db.collection('accessMoves').doc(STUDENT);
  assert.deepEqual((await job.get()).data()?.taughtBy, [NOW], 'a job, and it says who teaches them now');
  assert.equal((await db.collection('accessMoves').doc(SETTLED).get()).exists, false);
  await job.update({ nextAtMs: Date.now() - 1 });
  await fns.finishAccessMoves.run({});
  assert.deepEqual((await db.doc(`grades/${STUDENT}/supportEvidence/e1`).get()).data().authorizedTeacherEmails, [NOW]);
});
