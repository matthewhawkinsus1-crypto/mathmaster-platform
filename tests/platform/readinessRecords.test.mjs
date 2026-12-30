// Readiness lines 12, 19 and 22, by kind (scripts/lib/readinessRecords.mjs): what no emulator run here can show. The
// whole, against the emulators: tests/integration/districtReadiness/readinessRecords.test.mjs.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { programDistrictIds } from '../../functions/shared/districtProfile.mjs';
import { LINE_NUMBERS, READINESS_LINES, curableKinds, fieldsHold, judgeAssignmentInNoClass, planChanges } from '../../scripts/lib/readinessRecords.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const source = (file) => executableSource(fs.readFileSync(path.join(repoRoot, file), 'utf8'));
const FIRST = programDistrictIds()[0];
const context = (over = {}) => ({ district: FIRST, staff: new Map(), accountEmails: new Map(), otherDistrictSinceMs: 1000, onlyProgramDistrict: FIRST, ...over });

test('an old assignment nobody is named on is only ever the program\'s one district\'s, and only from before there was another', () => {
  assert.equal(judgeAssignmentInNoClass({}, context(), 999).kind, 'made-before-any-other-district');
  assert.equal(judgeAssignmentInNoClass({}, context(), 1000).kind, 'nothing-proves-it', 'made at the same moment is not before');
  assert.equal(judgeAssignmentInNoClass({}, context({ otherDistrictSinceMs: Infinity }), 5000).kind, 'made-before-any-other-district', 'no other district has a record');
  // The second district typed: the first one's record is the "other", and older assignments are the first one's.
  assert.equal(judgeAssignmentInNoClass({}, context({ district: 'second' }), 1).set, null);
  assert.equal(judgeAssignmentInNoClass({}, context({ onlyProgramDistrict: null }), 1).set, null, 'the program lists two');
  assert.equal(judgeAssignmentInNoClass({}, context()).set, null, 'when it was made is not known');
});

test('a kind is written only where its table says a clean-up can, and only the fields the line lists', () => {
  assert.deepEqual(LINE_NUMBERS, ['12', '19', '22']);
  assert.deepEqual(Object.fromEntries(LINE_NUMBERS.map((line) => [line, curableKinds(line)])), {
    12: ['one-class-of-their-period'], 19: ['names-no-teacher', 'names-a-different-teacher'], 22: ['names-this-districts-teacher', 'made-before-any-other-district'],
  });
  assert.deepEqual(LINE_NUMBERS.map((line) => READINESS_LINES[line].fields), [['classId', 'assignedTeacherEmail'], ['assignedTeacherEmail'], ['district']]);
});

test('the code changes with the project, the kinds, a record, what it holds and what it would hold', () => {
  const entry = { path: 'grades/1', kind: 'names-no-teacher', set: { assignedTeacherEmail: 'a@x.example' }, before: { assignedTeacherEmail: { absent: true } } };
  const code = (over = {}, { project = 'demo-a', kinds = ['names-no-teacher'], district = FIRST } = {}) => planChanges({ line: '19', district, found: [{ ...entry, ...over }] }, { project, kinds }).code;
  const codes = [code(), code({}, { project: 'demo-b' }), code({}, { kinds: ['names-no-teacher', 'names-a-different-teacher'] }), code({}, { district: 'second' }), code({ path: 'grades/2' }),
    code({ set: { assignedTeacherEmail: 'b@x.example' } }), code({ before: { assignedTeacherEmail: { value: null } } })];
  assert.equal(new Set(codes).size, codes.length);
  assert.equal(code(), code());
});

test('a field that is absent, one that is null and one that is empty are three things', () => {
  const holds = (data, wanted) => fieldsHold(data, { classId: wanted });
  assert.deepEqual([holds({}, { absent: true }), holds({ classId: null }, { absent: true }), holds({}, { value: null }), holds({ classId: null }, { value: null }), holds({ classId: '' }, { value: null })], [true, false, false, true, false]);
});

test('the count and what it reads with have no way to write, and nothing here deletes a record', () => {
  const writes = /\.(?:set|update|create|delete|add|batch|bulkWriter|runTransaction|recursiveDelete|setCustomUserClaims|updateUser|deleteUser)\(/;
  // The account map's own .set and the hash's own .update are no database write.
  for (const file of ['scripts/count-readiness-records.mjs', 'scripts/lib/readinessRecords.mjs']) {
    const text = source(file).replaceAll('found.set(user.uid, user.email)', '').replaceAll("createHash('sha256').update(", '');
    assert.doesNotMatch(text, writes, file);
    assert.doesNotMatch(text, /readinessCleanUp|node:fs/, file);
  }
  assert.doesNotMatch(source('scripts/lib/readinessCleanUp.mjs').replaceAll('classes.delete(change.from)', '').replaceAll('about.delete(entry.path)', ''), /\.(?:delete|recursiveDelete)\(/);
});
