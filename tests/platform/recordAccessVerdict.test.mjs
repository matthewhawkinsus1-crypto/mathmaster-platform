import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { recordAccessVerdict } from '../../src/platform/admin/recordAccessVerdict.js';

// Administration, Classes, "Evidence & mastery access": the check named the
// wrong next step. With every class taught and 40 records still to update, it
// said "finish assigning teachers of record".
const report = (over) => ({ dryRun: true, recordsUpdated: 0, studentsWithNoTeacher: [], readyForScopedChildRules: false, ...over });

test('records left to update name the button that updates them', () => {
  const said = recordAccessVerdict(report({ recordsUpdated: 40 }));
  assert.equal(said, 'Not ready yet: 40 records need updating. Press “Backfill record access”.');
  assert.doesNotMatch(said, /teacher/);
  assert.match(recordAccessVerdict(report({ recordsUpdated: 1 })), /1 record needs updating/);
});

test('a class with no teacher is named only when there is one', () => {
  assert.equal(recordAccessVerdict(report({ studentsWithNoTeacher: ['a'] })), 'Not ready yet: 1 active student is in a class with no teacher. Give each class a teacher, then run this again.');
  assert.equal(
    recordAccessVerdict(report({ studentsWithNoTeacher: ['a', 'b'], recordsUpdated: 3 })),
    'Not ready yet: 2 active students are in a class with no teacher. Give each class a teacher, then run this again. Also, 3 records need updating. Press “Backfill record access”.',
  );
});

test('after a real run, the records it just updated are not asked for again', () => {
  assert.doesNotMatch(recordAccessVerdict(report({ dryRun: false, recordsUpdated: 40, studentsWithNoTeacher: ['a'] })), /40|Backfill/);
});

test('ready says so, and the screen reads this sentence beside the button it names', () => {
  assert.match(recordAccessVerdict(report({ readyForScopedChildRules: true })), /^Every record can be opened by the right teacher\./);
  const screen = readFileSync('src/components/admin/ClassesAdmin.jsx', 'utf8');
  assert.match(screen, /\{recordAccessVerdict\(backfill\)\}/);
  assert.match(screen, /: 'Backfill record access'\}/);
});
