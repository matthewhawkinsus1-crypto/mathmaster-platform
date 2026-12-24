// A PERMANENTLY DELETED STUDENT LEAVES NOTHING BEHIND (SI06, C1-68).
//
// permanentlyDeleteStudent revokes the student's refresh tokens and deletes
// their roster row, but an ID token already issued stays valid for up to an
// hour. The rules now refuse a student's own writes once the row is gone
// (tests/rules/deletedStudentTokenRules.test.mjs). Two things are proven here:
//
//   - the presence archive (archiveStudentPresenceSnapshot, run as written in
//     functions/index.js against a stand-in) writes no session summary for a
//     student whose roster row is gone. A student deleted while their tab was
//     open leaves a presence document; when the sweep or the deletion removes
//     it, its trigger would otherwise write a durable record of them;
//   - the deletion itself erases the student's unfinished work and delivery
//     trail (checkpoints, drafts, receipts, device reports, persistence
//     acknowledgements), their presence and their Path history, none of which
//     it reached before, and deletes the roster row before presence, so the
//     archive the presence deletion triggers finds no row.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { FAKE_FIELD_VALUE, FakeFirestore, topLevelFunction } from './helpers/serverCallableHarness.mjs';
import { functionsBackendSource, topLevelDeclarationsBetween } from './helpers/functionsBackendSource.mjs';

const require = createRequire(import.meta.url);
const admin = require('../../functions/lib/admin.js');
const studentSessionSummary = require('../../functions/lib/studentSessionSummary.js');
const SERVER = functionsBackendSource();
const SUMMARIES = SERVER.match(/^const STUDENT_SESSION_SUMMARY_COLLECTION = "([^"]+)";/m)[1];

const archiveWith = (db) => new Function(
  'getFirestore', 'studentSessionSummary', 'studentIdentity', 'FieldValue', 'STUDENT_SESSION_SUMMARY_COLLECTION', 'districtStampFor', 'studentDeletionMark',
  `"use strict";\n${topLevelFunction('archiveStudentPresenceSnapshot')}\nreturn archiveStudentPresenceSnapshot;`,
)(
  () => db,
  studentSessionSummary,
  async () => import('../../functions/shared/studentIdentity.mjs'),
  FAKE_FIELD_VALUE,
  SUMMARIES,
  // The real district stamp: off as shipped, so the summary is written as it always was.
  require('../../functions/lib/districtStamp.js').districtStampFor,
  async () => import('../../functions/shared/studentDeletionMark.mjs'),
);

const live = {
  studentId: 'S-77', name: 'Robin Sample', classId: 'class-a', assignmentId: 'A1',
  startedAt: 1_000, updatedAt: 61_000, answeredCount: 3, correctCount: 2,
};

test('the presence archive writes a session summary for a student on the roster', async () => {
  const db = new FakeFirestore({ grades: { 'S-77': { classId: 'class-a', assignedTeacherEmail: 'teacher.a@desotoisd.org' } } });
  assert.equal(await archiveWith(db)({ live, studentId: 'S-77', observedAt: 61_000 }), true);
  assert.equal(db.writes.filter((write) => write.collection === SUMMARIES).length, 1);
});

test('…and none for a student whose roster row is gone: a deleted student is not archived back into existence', async () => {
  const db = new FakeFirestore({ grades: {} });
  assert.equal(await archiveWith(db)({ live, studentId: 'S-77', observedAt: 61_000 }), false);
  assert.deepEqual(db.writes, [], 'nothing written anywhere');
});

test('permanent deletion erases the student\'s unfinished work, delivery trail, presence and Path history', () => {
  const queried = new Set(admin.STUDENT_QUERY_COLLECTIONS);
  for (const collectionName of [
    'studentResponseCheckpoints',
    'studentWorkspaceDrafts',
    'studentSubmissionReceipts',
    'studentDevicePersistenceReports',
    'studentPersistenceResolutions',
  ]) {
    assert.equal(queried.has(collectionName), true, `${collectionName} must be erased by studentId`);
  }
  const direct = new Set(admin.STUDENT_DIRECT_COLLECTIONS);
  assert.equal(direct.has('presence'), true, 'presence/{studentId}');
  assert.equal(direct.has('pathHistory'), true, 'pathHistory/{studentId}');

  // The roster row now goes LAST (a stopped deletion is finished by running it again), so deleting
  // presence/{studentId} triggers an archive that still finds the row: it must find it marked, and write nothing.
  const deletion = topLevelDeclarationsBetween(SERVER, 'function findStudentForDeletion', 'exports.permanentlyDeleteStudent').map(({ text }) => text).join('\n');
  const marked = deletion.indexOf('await rosterRef.update({ [STUDENT_DELETION_MARK]: FieldValue.serverTimestamp()');
  const ownDocuments = deletion.indexOf('await clear(adminPolicy.STUDENT_DIRECT_COLLECTIONS,');
  const rosterDeleted = deletion.indexOf('await recursiveDeleteDocument(db, rosterRef, deleted, "gradesWithSubcollections");');
  assert.ok(marked > -1 && ownDocuments > -1 && rosterDeleted > -1, 'the three steps are still in the deletion');
  assert.ok(marked < ownDocuments, 'the roster row is marked before presence is deleted');
  assert.ok(ownDocuments < rosterDeleted, 'the roster row is deleted after presence (it goes last)');
  assert.match(deletion, /const clear = async [^]*?await severalAtOnce\(collectionNames, COLLECTIONS_AT_ONCE,/, 'and only once every one of them is done');
  assert.match(deletion, /deleted\[label\] = Number\(deleted\[label\] \|\| 0\) \+ number;/, 'a count is added to what an earlier step counted under the same name');
});

test('…and none for a student whose roster row is marked for deletion: the archive the deletion triggers writes nothing', async () => {
  const db = new FakeFirestore({ grades: { 'S-77': { classId: 'class-a', assignedTeacherEmail: 'teacher.a@desotoisd.org', permanentDeletionStartedAt: 1_000 } } });
  assert.equal(await archiveWith(db)({ live, studentId: 'S-77', observedAt: 61_000 }), false);
  assert.equal(db.writes.filter((write) => write.collection === SUMMARIES).length, 0);
});
