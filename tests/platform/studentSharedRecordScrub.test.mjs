// A DELETED PLAYER'S ROW IN THE CLASS'S LIVE CHALLENGE TABLES KEEPS ONLY WHAT THE
// TABLE SHOWS (functions/lib/studentSharedRecordScrub.js, group 2 of the owner's
// deletion rule). Today's writers put nothing else in these rows, so the emulator
// suite cannot see the allow-list work; this pins it for any field added later.
import { canonicalDistrictStudentId, districtStudentIdVariants } from '../../functions/shared/studentDistrictId.mjs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { anonymousLiveChallengeRow, studentTraces, textNames, wordsFor, DELETED_STUDENT_LABEL } = require('../../functions/lib/studentSharedRecordScrub.js');

test('a deleted player keeps their numbers under a placeholder, and nothing they did', () => {
  const row = {
    playerKey: 'pk-1', alias: 'Ada Lovelace', studentId: 'stu-1', rank: 3, position: 3, tied: false, score: 640,
    roundPoints: 120, matchPointsAwarded: 6, participated: true, finished: true, completed: 4, accuracyPercent: 80,
    answers: ['x=4'], submissionReceipts: { 4: { answer: 'x=4' } }, metrics: { performance: 1 }, codeAlias: 'Swift Falcon',
  };
  assert.deepEqual(anonymousLiveChallengeRow(row, 'deleted-student:0123456789abcdef'), {
    rank: 3, position: 3, tied: false, score: 640, roundPoints: 120, matchPointsAwarded: 6, participated: true,
    finished: true, completed: 4, accuracyPercent: 80, playerKey: 'deleted-student:0123456789abcdef', alias: DELETED_STUDENT_LABEL,
  });
});

test('the words that name a student in free text: id, district number, whole names and name parts of three letters or more', () => {
  assert.deepEqual(
    studentTraces({ studentId: 'stu-1', districtNumber: '990077311', roster: { displayName: 'Al Bo Lovelace', firstName: 'Al', lastName: 'Lovelace' } }),
    ['stu-1', '990077311', 'al bo lovelace', 'al lovelace', 'lovelace'],
  );
});

test('one district number however many zeros it starts with, the same answer as the product\'s own rule; what is not digits only as it is written', () => {
  const { canonicalNumber, spellingsOf, hasNumber, rosterRow, whoIs, namesStudent } = require('../../functions/lib/studentWho.js');
  for (const value of ['0990077', '990077', '000', '0', '', 'A-12', 'B-9', '12 34', '1'.repeat(20), '1'.repeat(21), 990077, null]) {
    assert.equal(canonicalNumber(value), canonicalDistrictStudentId(value) || String(value ?? '').trim(), String(value));
  }
  assert.deepEqual(spellingsOf('0990077'), districtStudentIdVariants('990077'));
  assert.deepEqual(spellingsOf('A-12'), ['A-12']);
  const roster = [rosterRow('stays', { sisStudentId: 'A-12' }), rosterRow('0880011', {})];
  assert.equal(hasNumber(roster)('B-9'), false);
  assert.equal(hasNumber(roster)('A-12'), true);
  assert.equal(whoIs({ studentId: 'goes', districtNumber: '880011', roster }).shared, true, 'an id that stays is the number');
  // No number stored: an id of digits is the number, in any spelling. With one stored it is only an id.
  assert.equal(namesStudent({ sis: '990077' }, whoIs({ studentId: '0990077', roster })), true);
  assert.equal(namesStudent({ sis: '990077' }, whoIs({ studentId: '0990077', districtNumber: '551101', roster })), false);
});

test('a reason names a student by a whole id or name only: not the longer id of a student who stays, nor a part of a word', () => {
  const { rosterRow, whoIs } = require('../../functions/lib/studentWho.js');
  const scrubReason = (reason, student, others) => textNames(reason, wordsFor(student, student.studentId, whoIs({ ...student, roster: others.map(({ id, data }) => rosterRow(id, data)) })));
  const roster = { displayName: 'Ana Zurita', firstName: 'Ana', lastName: 'Zurita' };
  const student = { studentId: 'zz-7731', districtNumber: '0990077', roster };
  const others = [{ id: 'zz-7731-2', data: { firstName: 'Bo' } }, { id: 'zz-7731__b', data: { firstName: 'Cy' } }];
  for (const [reason, named] of [
    ['Not sent to zz-7731.', true], ['Not sent to zz-7731-2', false], ['Not sent to zz-7731__b', false], ['Try again ma\u00f1ana', false],
    ['Ana was absent', true], ['No row for 990077', true], ['No row for 00990077', true], ['No row for 1990077', false], ['', false],
  ]) assert.equal(scrubReason(reason, student, others), named, reason);
  assert.equal(scrubReason('Ana was absent', student, [{ id: 'stays', data: { firstName: 'Ana' } }]), false, 'a student who stays has that first name');
});
