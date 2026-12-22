// THE NEW TEACHER VIEW: TEAMS → FILES (CSV) AND THE SYNC
// (docs/plans/2026-12-07-teacher-view-redesign.md, section 12). A lesson the
// sync has in TEAMS is not "Not exported"; one it does not have still is.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lessonsSynced, unitSynced } from '../../src/platform/teacher/nextView/filesModel.js';

const answer = (columnMap) => ({ classId: 'c1', columnMap });
const part = (key, rows = 1) => ({ key, rows: Array.from({ length: rows }, (_, index) => ({ studentId: `s${index}` })) });

test('the lessons in TEAMS come from every class read, and a class that could not be read adds none', () => {
  const lessons = lessonsSynced([answer({ 'c1__a__classwork@15001/01': 'A1', 'c1__a__classwork@15001/51': 'A9' }), null, answer(undefined), answer({ 'c3__b__dol@15003/03': 'B1' })]);
  assert.deepEqual([...lessons], ['c1__a__classwork', 'c3__b__dol']);
  assert.equal(lessonsSynced([answer({})]).size, 0);
});

test('a lesson is in TEAMS only when every part with a grade is', () => {
  const lessons = lessonsSynced([answer({ 'a__classwork@15001/01': 'A1', 'a__practice@15001/01': 'A2' })]);
  const unit = (...sectionUnits) => ({ key: 'a', sectionUnits });
  assert.equal(unitSynced(unit(part('a__classwork'), part('a__practice')), lessons), true);
  assert.equal(unitSynced(unit(part('a__classwork'), part('a__dol')), lessons), false, 'the DOL is not in TEAMS: its file is still wanted');
  assert.equal(unitSynced(unit(part('a__classwork'), part('a__dol', 0)), lessons), true, 'a part with no grade waits for nothing');
  assert.equal(unitSynced(unit(part('a__classwork', 0)), lessons), false, 'no grade at all');
  assert.equal(unitSynced(part('a__classwork'), lessons), true, 'a lesson that is one file');
});
