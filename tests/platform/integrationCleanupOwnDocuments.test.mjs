// A test file's cleanup of a shared collection deletes only its own documents
// (tests/integration/support/ownDocuments.mjs).
//
// The integration files run side by side in one emulator database.
// dolExtraTimeServer's cleanup deleted every class whose id CONTAINED `d7-`;
// accessMoves' random id was `amc2c88ad7`, so its class `amc2c88ad7-class-a`
// went, and its last test failed with "That class no longer exists".
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { idIsOurs } from '../integration/support/ownDocuments.mjs';

const ours = idIsOurs('d7-');

test('the id that was deleted on 25 December 2026 is not ours, nor any random id that merely holds the letters', () => {
  for (const id of ['amc2c88ad7-class-a', 'amc2c88ad7-class-b', 'pmd7-x', 'run0d7-', 'abcd7-def', '9d7-class', 'xD7-y']) assert.equal(ours(id), false, id);
});

test('every shape of id that file writes is still ours', () => {
  // The shapes its cleanup met in a run, by collection.
  for (const id of [
    'd7-class-ended', 'd7-dol-open', 'd7-publication', 'D7-upper',
    'd7-cp-d7-ended-extra-d7-dol-ended', 'd7-dol-reopen__d7-reopen-extra', 'd7-classroom__d7-cr-plain__final-deadline',
    '15:d7-dol-ended:d7-ended-extra', 'x_d7-y', 'x/d7-y', 'x.d7-y',
  ]) assert.equal(ours(id), true, id);
});

test('a prefix that could not be matched safely is refused', () => {
  for (const prefix of ['', undefined, '.*', 'a|b', '(d7', '-d7']) assert.throws(() => idIsOurs(prefix), RangeError, String(prefix));
  assert.equal(idIsOurs('pace')('pace-1'), true);
});

const folder = new URL('../integration/', import.meta.url);
const files = readdirSync(folder).filter((name) => name.endsWith('.test.mjs'));

test('dolExtraTimeServer cleans with it, and still clears every collection it cleared', () => {
  const source = readFileSync(new URL('dolExtraTimeServer.test.mjs', folder), 'utf8');
  assert.match(source, /\.filter\(\(doc\) => idIsOurs\(P\)\(doc\.id\) \|\| String\(doc\.data\(\)\?\.studentId \|\| ''\)\.startsWith\(P\) \|\| String\(doc\.data\(\)\?\.assignmentId \|\| ''\)\.startsWith\(P\)\)/);
  assert.match(source, /^const P = 'd7-';$/m);
  assert.match(source, /for \(const name of \['assignments', 'classes', 'studentResponseCheckpoints', 'studentSubmissionReceipts', 'classroomLinks', 'classroomRosterLinks', 'classroomGradeSyncs', 'classroomGradeCheckpointState', 'classroomSectionGradeCheckpointState', queue\.CLASSROOM_PUSH_QUEUE, STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION\]\) \{/);
  assert.equal((source.match(/await teardown\(\);/g) || []).length, 2, 'before and after, as it was');
});

test('no integration file deletes by an id that merely contains its prefix', () => {
  assert.ok(files.length > 60, `${files.length} files read`);
  const loose = [];
  for (const name of files) {
    const lines = readFileSync(new URL(name, folder), 'utf8').split('\n');
    // `.id.includes(P)` with a bare name. `.id.includes(`:${P}`)`, with its separator, is exact enough and stays.
    lines.forEach((line, index) => { if (/\.id\.includes\(\s*[A-Za-z_$][\w$]*\s*\)/.test(line)) loose.push(`${name}:${index + 1}`); });
  }
  assert.deepEqual(loose, []);
});
