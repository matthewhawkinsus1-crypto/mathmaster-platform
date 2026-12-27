// STUDENT GOALS: THE INDEXES AND THE TIME-TO-LIVE POLICY THEY NEED (firestore.indexes.json; no emulator).
//
// The emulator serves any query without an index, so a missing composite index is found only in production, as a
// refused query. This holds the goal collections' entries exactly:
//   - studentGoals (district, classId, status): the teacher's class list (listClassGoals);
//   - studentGoalCheckIns (district, classId, weekKey): the class's look-backs for a week;
//   - studentGoals (studentId asc, startsAt desc): a student's past goals, newest first, limited (getMyGoal). A
//     student's RUNNING goal is read by equalities only (studentId ==, status ==), which Firestore serves from its
//     automatic single-field indexes, so it needs none;
//   - studentGoalWords.expireAt: the time-to-live policy, and no index on it (Google advises against indexing a
//     time-to-live field). Nothing else in the file names a goal collection.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const FILE = JSON.parse(readFileSync(new URL('../../firestore.indexes.json', import.meta.url), 'utf8'));
const GOAL_COLLECTIONS = new Set(['studentGoals', 'studentGoalCheckIns', 'studentGoalWords']);
const shape = (index) => `${index.collectionGroup}(${index.queryScope}): ${index.fields.map((field) => `${field.fieldPath} ${field.order}`).join(', ')}`;

export const goalIndexProblems = (file) => {
  const problems = [];
  const indexes = file.indexes.filter((index) => GOAL_COLLECTIONS.has(index.collectionGroup)).map(shape).sort();
  const expected = [
    'studentGoalCheckIns(COLLECTION): district ASCENDING, classId ASCENDING, weekKey ASCENDING',
    'studentGoals(COLLECTION): district ASCENDING, classId ASCENDING, status ASCENDING',
    'studentGoals(COLLECTION): studentId ASCENDING, startsAt DESCENDING',
  ];
  if (JSON.stringify(indexes) !== JSON.stringify(expected)) problems.push(`the goal indexes are ${JSON.stringify(indexes)}`);
  const overrides = file.fieldOverrides.filter((entry) => GOAL_COLLECTIONS.has(entry.collectionGroup));
  if (JSON.stringify(overrides) !== JSON.stringify([{ collectionGroup: 'studentGoalWords', fieldPath: 'expireAt', ttl: true, indexes: [] }])) {
    problems.push(`the goal field overrides are ${JSON.stringify(overrides)}`);
  }
  return problems;
};

test('the goal collections have exactly their three composite indexes and the one time-to-live policy, unindexed', () => {
  assert.deepEqual(goalIndexProblems(FILE), []);
});

test('the check can fail: a missing index, a time-to-live turned off, and an index on the time-to-live field are reported', () => {
  const without = { ...FILE, indexes: FILE.indexes.filter((index) => !(index.collectionGroup === 'studentGoals' && index.fields[0].fieldPath === 'studentId')) };
  assert.equal(goalIndexProblems(without).length, 1);
  const off = { ...FILE, fieldOverrides: FILE.fieldOverrides.map((entry) => (entry.collectionGroup === 'studentGoalWords' ? { ...entry, ttl: false } : entry)) };
  assert.equal(goalIndexProblems(off).length, 1);
  const indexed = { ...FILE, fieldOverrides: FILE.fieldOverrides.map((entry) => (entry.collectionGroup === 'studentGoalWords' ? { ...entry, indexes: [{ order: 'ASCENDING', queryScope: 'COLLECTION' }] } : entry)) };
  assert.equal(goalIndexProblems(indexed).length, 1);
});
