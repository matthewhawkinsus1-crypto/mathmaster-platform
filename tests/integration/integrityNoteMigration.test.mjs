/*
 * THE INTEGRITY-NOTE MIGRATION, AGAINST A REAL FIRESTORE (emulator).
 *
 * scripts/migrate-integrity-override-notes.mjs with the Admin SDK (review of
 * #467, M4 follow-up): a section zero's saved previous override — the
 * teacher's correction a lift puts back — is left exactly as it was, note and
 * actor included, and never fills the incident's note; the section-zero copies
 * lose their note; a correction outside any zero is left alone and reported.
 * Run through npm run test:challenge-finish.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run through npm run test:challenge-finish.');

const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
if (!admin.apps.length) admin.initializeApp({ projectId: process.env.GCLOUD_PROJECT || 'mathmaster-finish-harness' });
const db = admin.firestore();
const { FieldPath } = createRequire(path.join(repo, 'functions/package.json'))('firebase-admin/firestore');
const { runIntegrityOverrideNoteMigration } = await import(path.join(repo, 'scripts/migrate-integrity-override-notes.mjs'));

const NOW = '2026-10-10T12:00:00.000Z';
const ACTOR = { uid: 'uid-teacher', email: 'teacher@example.test', name: 'Ms. Teacher' };
const CORRECTION = { active: true, score: 50, source: 'teacher-override', note: 'CORRECTION NOTE', actor: ACTOR, updatedAt: NOW };

test('a section zero\'s saved correction survives the migration verbatim and never becomes the incident\'s note', async () => {
  const studentId = 'inm-section';
  const sectionCopy = { active: true, score: 0, persistent: true, source: 'teacher-section-zero', incidentId: 'inm-inc', sectionRole: 'classwork', reasonCode: 'cellPhoneUse', reason: 'Prohibited cellphone use', participantRole: 'individual', actor: ACTOR, at: NOW };
  await db.collection('studentSupportEvents').doc('inm-inc').set({ kind: 'academicIntegrityIncident', authorizedTeacherEmails: ['teacher@example.test'], note: '', evidence: { scope: 'section' } });
  await db.collection('grades').doc(studentId).set({
    assignedTeacherEmail: 'teacher@example.test',
    teacherGradeOverridesByAssignment: {
      A1: {
        0: sectionCopy,
        __sectionIntegrity_classwork: { active: true, incidentId: 'inm-inc', sectionRole: 'classwork', previousOverridesByQuestion: { 0: CORRECTION } },
        // A correction outside any zero, as a control.
        3: CORRECTION,
      },
    },
  });
  const report = await runIntegrityOverrideNoteMigration({ db, FieldPath, mode: 'execute', actor: 'ops@example.test', listIds: true, now: () => NOW });
  assert.equal(report.execution.applied, 1);
  const overrides = (await db.collection('grades').doc(studentId).get()).data().teacherGradeOverridesByAssignment.A1;
  assert.equal(overrides[0].actor, undefined, 'the section-zero copy no longer carries the teacher');
  assert.equal(overrides[0].score, 0);
  assert.deepEqual(overrides.__sectionIntegrity_classwork.previousOverridesByQuestion[0], CORRECTION, 'a lift puts back the correction with its note and actor');
  assert.deepEqual(overrides[3], CORRECTION, 'the control is untouched');
  const incident = (await db.collection('studentSupportEvents').doc('inm-inc').get()).data();
  assert.notEqual(incident.note, 'CORRECTION NOTE', 'the incident\'s note is never the correction\'s');
  assert.equal(JSON.stringify(incident).includes('CORRECTION NOTE'), false);
  const reasons = report.ids.unresolved.filter((entry) => entry.studentId === studentId).map((entry) => entry.reason).sort();
  assert.deepEqual(reasons, ['not-an-integrity-override', 'saved-previous-override']);
});

test('an incident the migration creates carries its student\'s district when the roster row names one, and none when it names none', async () => {
  const { migratedIncidentId } = await import(path.join(repo, 'functions/shared/integrityOverridePrivacy.mjs'));
  const zero = { active: true, score: 0, reasonCode: 'academicDishonesty', reason: 'Unauthorized assistance / cheating', note: 'A NOTE', source: 'teacher-assignment-zero', participantRole: 'received', actor: ACTOR, at: NOW };
  const rows = { 'inm-district-named': { district: 'district-of-the-row' }, 'inm-district-none': {} };
  for (const [studentId, label] of Object.entries(rows)) {
    await db.collection('grades').doc(studentId).set({ ...label, classId: 'inm-class', assignedTeacherEmail: 'teacher@example.test', teacherGradeOverridesByAssignment: { A9: { __assignment: zero } } });
  }
  await runIntegrityOverrideNoteMigration({ db, FieldPath, mode: 'execute', actor: 'ops@example.test', now: () => NOW });
  const created = async (studentId) => (await db.collection('studentSupportEvents').doc(migratedIncidentId({ studentId, assignmentId: 'A9', groupKey: 'assignment' })).get()).data();
  const [named, none] = [await created('inm-district-named'), await created('inm-district-none')];
  assert.equal(named.kind, 'academicIntegrityIncident');
  assert.equal(named.district, 'district-of-the-row');
  assert.equal(none.kind, 'academicIntegrityIncident');
  assert.equal('district' in none, false);
});

test('a run for one district migrates only its students\' rows, counts the others, and its entry carries the district', async () => {
  const { migratedIncidentId } = await import(path.join(repo, 'functions/shared/integrityOverridePrivacy.mjs'));
  const { MIGRATION_AUDIT_ACTION } = await import(path.join(repo, 'scripts/migrate-integrity-override-notes.mjs'));
  const zero = { active: true, score: 0, reasonCode: 'academicDishonesty', reason: 'Unauthorized assistance / cheating', note: 'A NOTE', source: 'teacher-assignment-zero', participantRole: 'received', actor: ACTOR, at: NOW };
  const rows = { 'inm-run-second': { district: 'second-isd' }, 'inm-run-here': { district: 'tx-desoto' }, 'inm-run-none': {} };
  for (const [studentId, label] of Object.entries(rows)) {
    await db.collection('grades').doc(studentId).set({ ...label, classId: 'inm-class', assignedTeacherEmail: 'teacher@example.test', teacherGradeOverridesByAssignment: { A9: { __assignment: zero } } });
  }
  const noteOf = async (studentId) => (await db.collection('grades').doc(studentId).get()).data().teacherGradeOverridesByAssignment.A9.__assignment.note;
  const created = async (studentId) => (await db.collection('studentSupportEvents').doc(migratedIncidentId({ studentId, assignmentId: 'A9', groupKey: 'assignment' })).get()).exists;
  const entryAt = async (at) => (await db.collection('adminAuditLog').where('action', '==', MIGRATION_AUDIT_ACTION).get()).docs.map((doc) => doc.data()).filter((entry) => entry.at === at);
  const scanned = (await db.collection('grades').get()).size;

  // A second district known: a row that names none is nobody's.
  const AT = '2026-11-01T12:00:00.000Z';
  const report = await runIntegrityOverrideNoteMigration({ db, FieldPath, mode: 'execute', actor: 'ops@example.test', listIds: true, now: () => AT, run: { district: 'second-isd', only: null } });
  assert.equal(report.district, 'second-isd');
  assert.equal(report.counts.gradeDocsScanned, scanned);
  const labelled = (await db.collection('grades').get()).docs.filter((doc) => typeof doc.get('district') === 'string' && doc.get('district') !== '' && doc.get('district') !== 'second-isd').length;
  assert.ok(labelled >= 1 && scanned - 1 - labelled >= 1);
  assert.deepEqual([report.counts.gradeDocsOfAnotherDistrict, report.counts.gradeDocsNamingNoDistrict], [labelled, scanned - 1 - labelled], 'the rows naming no district are counted apart');
  assert.deepEqual(report.ids.planned, ['inm-run-second']);
  assert.equal(report.execution.applied, 1);
  assert.deepEqual([await created('inm-run-second'), await created('inm-run-here'), await created('inm-run-none')], [true, false, false]);
  assert.deepEqual([await noteOf('inm-run-second'), await noteOf('inm-run-here'), await noteOf('inm-run-none')], [undefined, 'A NOTE', 'A NOTE']);
  assert.deepEqual((await entryAt(AT)).map((entry) => entry.district), ['second-isd']);

  // One district known: a row that names none is that district's.
  const LATER = '2026-11-02T12:00:00.000Z';
  const alone = await runIntegrityOverrideNoteMigration({ db, FieldPath, mode: 'execute', actor: 'ops@example.test', listIds: true, now: () => LATER, run: { district: 'tx-desoto', only: 'tx-desoto' } });
  assert.ok(alone.ids.planned.includes('inm-run-here') && alone.ids.planned.includes('inm-run-none'));
  assert.deepEqual([await noteOf('inm-run-here'), await noteOf('inm-run-none')], [undefined, undefined]);
  assert.deepEqual((await entryAt(LATER)).map((entry) => entry.district), ['tx-desoto']);

  // A row that moves to another district between the plan and the write is left as it is.
  await db.collection('grades').doc('inm-run-moves').set({ district: 'second-isd', classId: 'inm-class', assignedTeacherEmail: 'teacher@example.test', teacherGradeOverridesByAssignment: { A9: { __assignment: zero } } });
  const moved = await runIntegrityOverrideNoteMigration({
    db, FieldPath, mode: 'execute', actor: 'ops@example.test', listIds: true, now: () => LATER, run: { district: 'second-isd', only: null },
    confirm: async () => { await db.collection('grades').doc('inm-run-moves').update({ district: 'third-isd' }); return true; },
  });
  assert.deepEqual(moved.ids.planned, ['inm-run-moves']);
  assert.deepEqual([moved.execution.applied, moved.execution.unchanged], [0, 1]);
  assert.equal(await noteOf('inm-run-moves'), 'A NOTE');
  assert.equal(await created('inm-run-moves'), false);
  await db.collection('grades').doc('inm-run-moves').delete();

  // A run that names none is as it was: no district on the report or its entry, and no new count.
  await db.collection('grades').doc('inm-run-again').set({ district: 'second-isd', classId: 'inm-class', assignedTeacherEmail: 'teacher@example.test', teacherGradeOverridesByAssignment: { A9: { __assignment: zero } } });
  const LAST = '2026-11-03T12:00:00.000Z';
  const asBefore = await runIntegrityOverrideNoteMigration({ db, FieldPath, mode: 'execute', actor: 'ops@example.test', listIds: true, now: () => LAST });
  assert.ok(asBefore.ids.planned.includes('inm-run-again'));
  assert.equal('district' in asBefore, false);
  assert.equal('gradeDocsOfAnotherDistrict' in asBefore.counts, false);
  const [entry] = await entryAt(LAST);
  assert.equal('district' in entry, false);
});
