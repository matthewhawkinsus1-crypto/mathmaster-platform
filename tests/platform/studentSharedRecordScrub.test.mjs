// A DELETED PLAYER'S ROW IN THE CLASS'S LIVE CHALLENGE TABLES KEEPS ONLY WHAT THE
// TABLE SHOWS (functions/lib/studentSharedRecordScrub.js, group 2 of the owner's
// deletion rule). Today's writers put nothing else in these rows, so the emulator
// suite cannot see the allow-list work; this pins it for any field added later.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { anonymousLiveChallengeRow, studentTraces, DELETED_STUDENT_LABEL } = require('../../functions/lib/studentSharedRecordScrub.js');

test('a deleted player keeps their numbers under a placeholder, and nothing they did', () => {
  const row = {
    playerKey: 'pk-1', alias: 'Ada Lovelace', studentId: 'stu-1', rank: 3, position: 3, tied: false, score: 640,
    roundPoints: 120, matchPointsAwarded: 6, participated: true, finished: true, completed: 4, accuracyPercent: 80,
    answers: ['x=4'], submissionReceipts: { 4: { answer: 'x=4' } }, metrics: { performance: 1 }, codeAlias: 'Swift Falcon',
  };
  assert.deepEqual(anonymousLiveChallengeRow(row, 'deleted-student-0123456789abcdef'), {
    rank: 3, position: 3, tied: false, score: 640, roundPoints: 120, matchPointsAwarded: 6, participated: true,
    finished: true, completed: 4, accuracyPercent: 80, playerKey: 'deleted-student-0123456789abcdef', alias: DELETED_STUDENT_LABEL,
  });
});

test('the words that name a student in free text: id, district number, whole names and name parts of three letters or more', () => {
  assert.deepEqual(
    studentTraces({ studentId: 'stu-1', districtNumber: '990077311', roster: { displayName: 'Al Bo Lovelace', firstName: 'Al', lastName: 'Lovelace' } }),
    ['stu-1', '990077311', 'al bo lovelace', 'al lovelace', 'lovelace'],
  );
});
