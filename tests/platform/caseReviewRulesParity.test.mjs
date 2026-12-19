// The saved gradebook snapshot: the shared builder and firestore.rules must
// name exactly the same fields, and the builder keeps one student's rows only.
// (The rules themselves run in the emulator: tests/rules/caseReviewRules.test.mjs.)

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { region } from './helpers/sourceContract.mjs';
import { SIS_SNAPSHOT_LIMITS, buildSisSnapshotDocument, snapshotFromDocument } from '../../functions/shared/sisGradebookSnapshot.mjs';
import { ISOLATION_TABLES, decision, decisionsOf } from './helpers/isolationTables.mjs';

const rules = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');
const validator = region(rules, 'function sisGradebookSnapshotValid(studentId) {', '\n    }\n', 'snapshot validator');
const listIn = (text, call) => {
  const match = text.match(new RegExp(`${call.replace(/[.()]/g, '\\$&')}\\(\\[([\\s\\S]*?)\\]\\)`));
  assert.ok(match, `${call} list present`);
  return match[1].split(',').map((entry) => entry.trim().replace(/^'|'$/g, '')).filter(Boolean).sort();
};

const built = buildSisSnapshotDocument({
  studentId: 'S930001',
  classId: 'class-a',
  layout: 'wide',
  fileName: 'gradebook-synthetic.csv',
  createdByEmail: 'Teacher.A@example.test',
  extracted: { matchedBy: 'sis-id', items: [{ name: 'Quiz 2', score: 72, scoreText: '72', scoreKind: 'number' }], categories: [], officialAverage: null },
});

test('the builder writes exactly the fields the rules allow (plus the server-time field the client adds)', () => {
  assert.deepEqual(built.errors, []);
  assert.deepEqual([...Object.keys(built.payload), 'importedAt'].sort(), listIn(validator, 'd.keys().hasOnly'));
  listIn(validator, 'd.keys().hasAll').forEach((key) => assert.ok(key === 'importedAt' || key in built.payload, key));
  assert.match(validator, /d\.importedAt == request\.time/);
  assert.match(validator, /staffAuthorship\(d, 'importedByEmail'\)/);
  assert.match(validator, new RegExp(`d\\.items\\.size\\(\\) <= ${SIS_SNAPSHOT_LIMITS.items}`));
});

test('the collection is staff-read, created only through the validator, and never updated or deleted', () => {
  const block = region(rules, 'match /sisGradebookSnapshots/{snapshotId} {', '\n      }\n', 'snapshot match');
  // Who reads, creates, updates and deletes is asked of the measured decisions (the isolation tables, held equal to
  // the rules in the emulator by npm run test:rules), with the district switch off and on, not of the wording of each
  // `allow`: since the rules promotion every statement here is also district-checked. Staff read; no student reads or
  // creates one; nobody updates or deletes one.
  const PATH = 'grades/sisGradebookSnapshots';
  for (const [name, table] of Object.entries(ISOLATION_TABLES)) {
    for (const op of ['get', 'list', 'create']) {
      for (const [column, outcome] of decisionsOf(table, PATH, op, 'student')) assert.equal(outcome, 'refused', `${name}: a student's ${op} (${column})`);
    }
    for (const op of ['get', 'list']) assert.equal(decision(table, PATH, op, 'teacher'), 'allowed', `${name}: the teacher's ${op}`);
    for (const op of ['update', 'delete']) {
      for (const kind of ['student', 'teacher', 'administrator', 'districtAdministrator', 'rootAdministrator', 'signedOut']) {
        for (const [column, outcome] of decisionsOf(table, PATH, op, kind)) assert.equal(outcome, 'refused', `${name}: ${kind}'s ${op} (${column})`);
      }
    }
  }
  const readRule = region(block, 'allow read:', ';', 'the read statement');
  for (const grant of ['adminOfParent(', 'teachesPresenceStudent(studentId)', 'authorizedTeacher()']) assert.ok(readRule.includes(grant), `the read names ${grant}`);
  assert.doesNotMatch(block, /ownsStudent/);
  // Created only through the validator: the create's condition is one conjunction (no `||`) that calls it.
  const createRule = region(block, 'allow create:', ';', 'the create statement');
  assert.match(createRule, /\bsisGradebookSnapshotValid\(studentId\)/);
  assert.doesNotMatch(createRule, /\|\||!\s*\(?\s*sisGradebookSnapshotValid/);
  assert.match(block, /allow update, delete: if false;/);
});

test('the builder refuses an unidentified student row and keeps the author lower-case', () => {
  assert.equal(built.payload.importedByEmail, 'teacher.a@example.test');
  assert.deepEqual(built.payload.authorizedTeacherEmails, ['teacher.a@example.test']);
  const unmatched = buildSisSnapshotDocument({ studentId: 'S1', layout: 'wide', createdByEmail: 't@example.test', extracted: { matchedBy: null, items: [{ name: 'A', score: 1 }] } });
  assert.match(unmatched.errors.join(' '), /not identified/);
  assert.equal(snapshotFromDocument('x', built.payload, 5).saved, true);
});
