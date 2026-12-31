// THE NEW TEACHER VIEW: TEAMS → FILES (CSV) AND THE SYNC
// (docs/plans/2026-12-07-teacher-view-redesign.md, section 12). A lesson the
// sync has in TEAMS is not "Not exported"; one it does not have still is.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lessonsSynced, lessonsToRelabel, unitSynced } from '../../src/platform/teacher/nextView/filesModel.js';

const answer = (columnMap, ...linked) => ({ classId: 'c1', columnMap, sections: linked.map((sectionRef) => ({ sectionRef })) });
const part = (key, rows = 1) => ({ key, rows: Array.from({ length: rows }, (_, index) => ({ studentId: `s${index}` })) });

test('the lessons in TEAMS come from every class read, and a class that could not be read adds none', () => {
  const lessons = lessonsSynced([answer({ 'c1__a__classwork@15001/01': 'A1', 'c1__a__classwork@15001/51': 'A9' }, '15001/01', '15001/51'), null, answer(undefined, '15002/02'), answer({ 'c3__b__dol@15003/03': 'B1' }, '15003/03')]);
  assert.deepEqual([...lessons], ['c1__a__classwork', 'c3__b__dol']);
  assert.equal(lessonsSynced([answer({})]).size, 0);
});

test('a lesson is in TEAMS only when every part with a grade is', () => {
  const lessons = lessonsSynced([answer({ 'a__classwork@15001/01': 'A1', 'a__practice@15001/01': 'A2' }, '15001/01')]);
  const unit = (...sectionUnits) => ({ key: 'a', sectionUnits });
  assert.equal(unitSynced(unit(part('a__classwork'), part('a__practice')), lessons), true);
  assert.equal(unitSynced(unit(part('a__classwork'), part('a__dol')), lessons), false, 'the DOL is not in TEAMS: its file is still wanted');
  assert.equal(unitSynced(unit(part('a__classwork'), part('a__dol', 0)), lessons), true, 'a part with no grade waits for nothing');
  assert.equal(unitSynced(unit(part('a__classwork', 0)), lessons), false, 'no grade at all');
  assert.equal(unitSynced(part('a__classwork'), lessons), true, 'a lesson that is one file');
});

test('a class linked to two TEAMS sections: a lesson only one of them has is still to export', () => {
  const half = { 'c1__a__classwork@15001/01': 'A1' };
  assert.equal(lessonsSynced([answer(half, '15001/01', '15001/51')]).size, 0, 'the students of 15001/51 have no grade in TEAMS');
  assert.deepEqual([...lessonsSynced([answer({ ...half, 'c1__a__classwork@15001/51': 'A9' }, '15001/01', '15001/51')])], ['c1__a__classwork']);
  // A section since unlinked is not waited for, and a class linked to none sends nothing.
  assert.deepEqual([...lessonsSynced([answer(half, '15001/01')])], ['c1__a__classwork']);
  assert.equal(lessonsSynced([answer(half)]).size, 0);
});

test('a lesson already exported keeps its own words, though the sync has it too', () => {
  const lessons = lessonsSynced([answer({ 'a@15001/01': 'A1', 'b@15001/01': 'A2' }, '15001/01')]);
  const units = [part('a'), part('b'), part('c')];
  const relabelled = (exported) => [...lessonsToRelabel({ units, toExport: (unit) => !exported.includes(unit.key), lessons })];
  assert.deepEqual(relabelled([]), ['a', 'b'], 'c is not in TEAMS');
  assert.deepEqual(relabelled(['a']), ['b']);
});
