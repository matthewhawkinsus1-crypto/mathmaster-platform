// THE DEMO PEOPLE WRITER'S SHAPES ARE THE CALLABLES' OWN, HELD AGAINST WHAT THE CALLABLES REALLY WRITE
// (docs/plans/2026-12-17-demo-people-writer-design.md, section 1 and W6). Run through
// `npm run test:demo-people-writer:emulator` (Firestore, Auth and Storage).
//
// The writer builds a training teacher's staff record, a class, a spare student's roster row and its sign-in
// key by itself (scripts/lib/demoPeopleWriter.mjs). Here the root administrator makes the same three through the
// real callables (setTeacherAccess, saveClass, createStudentAccount), called the way the browser calls them
// (tests/integration/callableBoundaries/callableHost.mjs), and each document the writer would write is compared
// with the callable's, field for field: the same field names, and the same value wherever a value is not the
// server's own time or the caller's uid. A callable that gains, drops or renames a field turns this red.

import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';

import { adminAuth, db, repo, shutdown, signedIn } from '../callableBoundaries/callableHost.mjs';
import { aliasShape, auditShape, classShape, rosterShape, teacherShape } from '../../../scripts/lib/demoPeopleWriter.mjs';
import { standInClaimNotRequired } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const requireFunctions = createRequire(path.join(repo, 'functions/package.json'));

const AT = Symbol('the server time');
const BY = Symbol('the caller');
const DISTRICT = 'district';
/** A record's fields, with the server's times and the caller's uid replaced by a marker, and the district left out. */
const comparable = (record, { uid }) => Object.fromEntries(Object.entries(record)
  .filter(([key]) => key !== DISTRICT)
  .map(([key, value]) => [key, value && typeof value.toDate === 'function' ? AT : (value === uid ? BY : value)]));
const ofShape = (record) => Object.fromEntries(Object.entries(record).map(([key, value]) => [key, value === AT ? AT : value === BY ? BY : value]));

const removeAdmin = () => adminAuth.getUserByEmail(ROOT_ADMIN_EMAIL).then((user) => adminAuth.deleteUser(user.uid), () => null);
let admin;
test.before(async () => {
  await removeAdmin();
  admin = await signedIn({ label: 'root-administrator', email: ROOT_ADMIN_EMAIL });
  assert.equal(admin.claims.rootAdmin, true);
});
after(async () => {
  await removeAdmin();
  // The emulators emptied, so the next file of the suite starts from nothing.
  assert.equal((await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${process.env.GCLOUD_PROJECT}/databases/(default)/documents`, { method: 'DELETE' })).status, 200);
  assert.equal((await fetch(`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/emulator/v1/projects/${process.env.GCLOUD_PROJECT}/accounts`, { method: 'DELETE' })).status, 200);
  await shutdown();
});

test('a staff record, a class, a roster row and its sign-in key: the writer\'s, field for field, are what the callables write', async () => {
  const email = 'shape.teacher@demo.example.org';
  await admin.call('setTeacherAccess', { email, active: true });
  const teacher = (await db.doc(`teacherDirectory/${email}`).get()).data();
  assert.deepEqual(comparable(teacher, admin), ofShape(teacherShape(email, { at: AT, by: BY })));

  const input = { name: 'Demo Algebra I', course: 'algebra1', courseLevel: 'standard', period: '1', teacherOfRecord: email };
  const made = await admin.call('saveClass', input);
  const classId = made.classId ?? made.class?.id ?? made.id;
  assert.ok(classId, JSON.stringify(made));
  const klass = (await db.doc(`classes/${classId}`).get()).data();
  assert.deepEqual(comparable(klass, admin), ofShape(classShape(input, { at: AT, by: BY })));

  const studentId = '900000123';
  await admin.call('createStudentAccount', { studentId, firstName: 'Avery', lastName: 'Adler', displayName: '', classId, classPeriod: '', teacherEmail: '' });
  const row = (await db.doc(`grades/${studentId}`).get()).data();
  const expected = rosterShape({ studentId, firstName: 'Avery', lastName: 'Adler', displayName: 'Avery Adler', klass: { classId, ...klass } }, { at: AT, by: BY, byEmail: ROOT_ADMIN_EMAIL });
  assert.deepEqual(comparable(row, admin), ofShape(expected));
  const alias = (await db.doc(`studentAliases/${studentId}`).get()).data();
  assert.deepEqual(comparable(alias, admin), ofShape(aliasShape(studentId, { at: AT })));

  // The audit line: the same field names as writeAdminAudit's (the writer has no administrator uid: W6).
  const audits = (await db.collection('adminAuditLog').where('target', '==', studentId).get()).docs.map((doc) => doc.data());
  assert.equal(audits.length, 1);
  const shape = auditShape({ actorEmail: 'operator@example.org', action: 'student_account_created', target: studentId, details: {} }, { at: AT });
  assert.deepEqual(Object.keys(comparable(audits[0], admin)).sort(), Object.keys(shape).sort());
});
