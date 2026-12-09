// A REFUSED LATE PASS TRY IS COUNTED FOR THE CLASS'S TEACHER
// (owner, 2026-12-07; docs/plans/2026-12-07-teacher-view-redesign.md, section 6).
//
// useLatePass refuses before it writes, so nothing told a teacher that six
// students tried a pass on a test. Now a refused TRY (not the confirm step's
// check) leaves a small count, and getLatePassClassSummary returns it for the
// current marking period. What must hold:
//   - the student is told exactly what they were told before, counted or not;
//   - pressing the button again adds to `tries`, not documents;
//   - only the class's teacher of record reads it, through the summary;
//   - no client reads or writes the collection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  LATE_PASS_REFUSALS_COLLECTION, loadLatePassClassSummary, recordLatePassRefusal,
} from '../../functions/shared/latePassStore.mjs';
import { LATE_PASS_INELIGIBLE } from '../../functions/shared/latePass.mjs';
import { memoryDb } from './helpers/latePassMemoryDb.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const NOW = Date.parse('2026-12-09T16:00:00Z');
const TEACHER = 'teacher@school.org';
const world = (extra = {}) => ({
  'settings/gradingPeriods': { currentPeriodId: 'mp3', periods: [{ id: 'mp2', order: 2 }, { id: 'mp3', order: 3 }] },
  'grades/s1': { classId: 'c1' },
  'grades/s2': { classId: 'c1' },
  'grades/s9': { classId: 'c2' },
  'grades/nowhere': {},
  'classes/c1': { teacherOfRecord: TEACHER, status: 'active' },
  'classes/c2': { teacherOfRecord: 'other@school.org', status: 'active' },
  ...extra,
});
const refusals = (db) => [...db.store.entries()].filter(([path]) => path.startsWith(`${LATE_PASS_REFUSALS_COLLECTION}/`)).map(([, data]) => data);

test('a refused try is one small record; trying again adds to its count, not to the records', async () => {
  const db = memoryDb(world());
  const first = await recordLatePassRefusal(db, { studentId: 's1', assignmentId: 'quiz-1', code: LATE_PASS_INELIGIBLE.TEST, nowMs: NOW });
  assert.deepEqual(first, { studentId: 's1', classId: 'c1', assignmentId: 'quiz-1', code: 'test-assignment', markingPeriodId: 'mp3', tries: 1, firstAt: new Date(NOW).toISOString(), lastAt: new Date(NOW).toISOString() });
  await recordLatePassRefusal(db, { studentId: 's1', assignmentId: 'quiz-1', code: LATE_PASS_INELIGIBLE.TEST, nowMs: NOW + 60_000 });
  await recordLatePassRefusal(db, { studentId: 's1', assignmentId: 'quiz-1', code: LATE_PASS_INELIGIBLE.TEST, nowMs: NOW + 120_000 });
  assert.equal(refusals(db).length, 1, 'three presses, one record');
  assert.equal(refusals(db)[0].tries, 3);
  assert.equal(refusals(db)[0].firstAt, new Date(NOW).toISOString(), 'when it first happened is kept');
  assert.equal(refusals(db)[0].lastAt, new Date(NOW + 120_000).toISOString());
  // Another reason, another assignment and another student are each their own record.
  await recordLatePassRefusal(db, { studentId: 's1', assignmentId: 'quiz-1', code: LATE_PASS_INELIGIBLE.NO_PASS, nowMs: NOW });
  await recordLatePassRefusal(db, { studentId: 's1', assignmentId: 'lesson-2', code: LATE_PASS_INELIGIBLE.STILL_OPEN, nowMs: NOW });
  await recordLatePassRefusal(db, { studentId: 's2', assignmentId: 'quiz-1', code: LATE_PASS_INELIGIBLE.TEST, nowMs: NOW });
  assert.equal(refusals(db).length, 4);
  // It holds who, where, what and why, and nothing about work or a grade.
  for (const record of refusals(db)) assert.deepEqual(Object.keys(record).sort(), ['assignmentId', 'classId', 'code', 'firstAt', 'lastAt', 'markingPeriodId', 'studentId', 'tries']);
});

test('nothing is recorded with no student, assignment, reason or class', async () => {
  const db = memoryDb(world());
  assert.equal(await recordLatePassRefusal(db, { studentId: '', assignmentId: 'a', code: 'x', nowMs: NOW }), null);
  assert.equal(await recordLatePassRefusal(db, { studentId: 's1', assignmentId: '', code: 'x', nowMs: NOW }), null);
  assert.equal(await recordLatePassRefusal(db, { studentId: 's1', assignmentId: 'a', code: '', nowMs: NOW }), null);
  assert.equal(await recordLatePassRefusal(db, { studentId: 'nowhere', assignmentId: 'a', code: 'x', nowMs: NOW }), null, 'a student in no class has no teacher to show it to');
  assert.equal(await recordLatePassRefusal(db, { studentId: 'unknown', assignmentId: 'a', code: 'x', nowMs: NOW }), null);
  assert.equal(refusals(db).length, 0);
});

test('the class summary counts this marking period\'s refused tries: all, by reason, by assignment', async () => {
  const db = memoryDb(world());
  // One after another: the in-memory database has no transaction isolation (Firestore retries a transaction that raced).
  const press = async (studentId, assignmentId, code, times = 1) => {
    for (let index = 0; index < times; index += 1) await recordLatePassRefusal(db, { studentId, assignmentId, code, nowMs: NOW + index });
  };
  await press('s1', 'quiz-1', LATE_PASS_INELIGIBLE.TEST, 2);
  await press('s2', 'quiz-1', LATE_PASS_INELIGIBLE.TEST);
  await press('s2', 'lesson-2', LATE_PASS_INELIGIBLE.STILL_OPEN, 3);
  await press('s9', 'quiz-1', LATE_PASS_INELIGIBLE.TEST, 5); // another class
  // A try counted in an earlier marking period.
  db.store.set(`${LATE_PASS_REFUSALS_COLLECTION}/old`, { studentId: 's1', classId: 'c1', assignmentId: 'quiz-0', code: 'test-assignment', markingPeriodId: 'mp2', tries: 7 });

  const summary = await loadLatePassClassSummary(db, { classId: 'c1', teacher: { email: TEACHER }, nowMs: NOW });
  assert.deepEqual(summary.refused, {
    tries: 6,
    students: 2,
    byCode: { 'test-assignment': 3, 'still-open': 3 },
    byAssignment: { 'quiz-1': 3, 'lesson-2': 3 },
  });
  assert.equal(summary.used, 0, 'the line it always gave is still there');
  // A class with none says zero, not nothing.
  const quiet = await loadLatePassClassSummary(memoryDb(world()), { classId: 'c1', teacher: { email: TEACHER }, nowMs: NOW });
  assert.deepEqual(quiet.refused, { tries: 0, students: 0, byCode: {}, byAssignment: {} });
  // Still the class's teacher of record only.
  await assert.rejects(loadLatePassClassSummary(db, { classId: 'c1', teacher: { email: 'other@school.org' }, nowMs: NOW }), (error) => error.code === 'permission-denied');
});

test('the callable counts a refused try only: after the refusal, never on the check, and it cannot change what the student is told', () => {
  const source = executableSource(readFileSync(new URL('../../functions/rewardsFunctions.js', import.meta.url), 'utf8'));
  const run = region(source, 'async function runLatePass(request, { check }) {', '\n}\n', 'the Late Pass callable');
  const caught = run.slice(run.indexOf('} catch (error) {'));
  assert.match(caught, /if \(!check && error\?\.name === "LatePassError" && error\.detail\?\.reason\) \{/, 'a refusal with a reason, on the real try');
  assert.match(caught, /await store\.recordLatePassRefusal\(db, \{ studentId, assignmentId, code: error\.detail\.reason \}\)\s*\.catch\(/, 'a count that cannot be written is caught');
  assert.ok(caught.indexOf('recordLatePassRefusal') < caught.indexOf('throw translateLatePassError(error);'), 'then the same refusal is thrown');
  assert.equal(run.split('throw translateLatePassError(error);').length - 1, 1);
  assert.equal(source.split('recordLatePassRefusal(').length - 1, 1, 'nothing else records one');
});

test('no client can read or write the count', () => {
  const rules = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');
  assert.doesNotMatch(rules, /latePassRefusals/, 'the rules do not name it');
  assert.match(rules, /match \/\{document=\*\*\} \{\s*allow read, write: if false;\s*\}/, 'and what they do not name, they deny');
});
