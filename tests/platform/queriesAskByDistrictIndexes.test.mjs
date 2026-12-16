// THE INDEXES THE ROLE-WIDE LISTS NEED ONCE THEY ASK BY DISTRICT.
//
// docs/plans/2026-12-13-district-queries-plan.md, decision B: with
// QUERIES_ASK_BY_DISTRICT on, the seven lists of rows 1-5, 7 and 8 add
// `where('district', '==', claim)`. The Firestore emulator does not check
// indexes, so a missing one shows only in a real project, as a failed list.
// This file holds that firestore.indexes.json declares what each switched
// query needs, by Firestore's own index rules:
//
//   - only equalities (rows 1-5, and row 7 for one class): Firestore merges
//     the automatic single-field indexes, so none is declared, but no field
//     override may take away a field's automatic index;
//   - an `array-contains` with the district (row 8): a composite is required,
//     (assignedClassIds CONTAINS, district ASCENDING);
//   - an `in` with the district (row 7 for several classes): the plan's
//     precautionary composite, (classId ASCENDING, district ASCENDING);
//   - a range, a `not-in` or a `!=`: a composite would be required (none today).
//
// Each switched query is the inventory's (tests/rules/helpers/districtListQueries.mjs)
// plus the district; rows 7 and 8 are checked against the real builders with
// the switch on. The indexes must be deployed and finished building before
// the switch goes on (docs/plans/2026-12-14-january-switch-order.md, step 5).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initializeApp, deleteApp } from 'firebase/app';
import { collection, getFirestore, query, queryEqual, where } from 'firebase/firestore';

import { LIST_QUERIES } from '../rules/helpers/districtListQueries.mjs';
import { studentClassAssignmentsQuery } from '../../src/platform/assignments/studentAssignmentScope.js';
import { teacherClassControlsQuery } from '../../src/platform/teacher/teacherClassControls.js';

const { indexes, fieldOverrides = [] } = JSON.parse(readFileSync(new URL('../../firestore.indexes.json', import.meta.url), 'utf8'));
const DISTRICT = ['district', '=='];
const WHO = { classId: 'class-a', email: 'teacher.a@example.test', studentId: 'student-a', uid: 'uid-a' };

/** The switched queries' shapes, [row, collection, [[field, op], ...]] with the district last. */
const SWITCHED = [
  ...LIST_QUERIES.filter((entry) => entry.asksByDistrict).map((entry) => [
    entry.row, entry.collection, [...entry.where(WHO, {}).map(([field, op]) => [field, op]), DISTRICT],
  ]),
  // Row 7 with more than one class (teacherClassControls.js): `classId in [...]`.
  [7, 'studentAssignmentOverrides', [['classId', 'in'], DISTRICT]],
];

const ARRAY_OPS = new Set(['array-contains', 'array-contains-any']);
const RANGE_OPS = new Set(['<', '<=', '>', '>=', '!=', 'not-in']);

/** The composite a shape needs, as sorted `field:MODE` strings, or null when the automatic indexes merge. */
const compositeNeeded = (filters) => {
  if (filters.every(([, op]) => op === '==')) return null;
  return filters.map(([field, op]) => `${field}:${ARRAY_OPS.has(op) ? 'CONTAINS' : 'ASCENDING'}`).sort();
};
const declared = (collectionGroup) => indexes
  .filter((index) => index.collectionGroup === collectionGroup && index.queryScope === 'COLLECTION')
  .map((index) => index.fields.map((field) => `${field.fieldPath}:${field.arrayConfig || field.order}`).sort());
const sameShape = (a, b) => a.length === b.length && a.every((part, i) => part === b[i]);

test('the switched queries are the inventory\'s seven plus row 7\'s several-class form, each asking by district', () => {
  assert.deepEqual([...new Set(SWITCHED.map(([row]) => row))], [1, 2, 3, 4, 5, 7, 8]);
  for (const [row, , filters] of SWITCHED) assert.deepEqual(filters.at(-1), DISTRICT, `row ${row}`);
  for (const [row, , filters] of SWITCHED) {
    assert.ok(filters.every(([, op]) => op === '==' || op === 'in' || ARRAY_OPS.has(op) || RANGE_OPS.has(op)), `row ${row}: an operator this file does not judge`);
  }
});

test('rows 7 and 8: the real builders, switch on, are exactly the shapes judged here', async (t) => {
  const app = initializeApp({ projectId: 'queries-ask-by-district-indexes' }, 'queries-ask-by-district-indexes');
  t.after(() => deleteApp(app));
  const db = getFirestore(app);
  db.callerDistrictWhere = () => [where('district', '==', 'district-a')];
  const built = (collectionName, filters) => query(collection(db, collectionName),
    ...filters.map(([field, op]) => where(field, op, op === 'in' ? ['class-a', 'class-b'] : (field === 'district' ? 'district-a' : 'class-a'))));
  const shape = (row, op) => SWITCHED.find(([r, , filters]) => r === row && filters[0][1] === op);
  try {
    globalThis.__QUERIES_ASK_BY_DISTRICT__ = true;
    const [, c8, f8] = shape(8, 'array-contains');
    assert.ok(queryEqual(studentClassAssignmentsQuery(db, 'class-a'), built(c8, f8)), 'row 8');
    const [, c7, f7] = shape(7, '==');
    assert.ok(queryEqual(teacherClassControlsQuery(db, { isRootAdmin: true, classIds: ['class-a'] }), built(c7, f7)), 'row 7, one class');
    const [, c7in, f7in] = shape(7, 'in');
    assert.ok(queryEqual(teacherClassControlsQuery(db, { isRootAdmin: true, classIds: ['class-a', 'class-b'] }), built(c7in, f7in)), 'row 7, several classes');
  } finally {
    delete globalThis.__QUERIES_ASK_BY_DISTRICT__;
  }
});

test('every switched query that needs a composite index has it declared in firestore.indexes.json', () => {
  const missing = SWITCHED.map(([row, collectionGroup, filters]) => [row, collectionGroup, compositeNeeded(filters)])
    .filter(([, collectionGroup, needed]) => needed && !declared(collectionGroup).some((shape) => sameShape(shape, needed)))
    .map(([row, collectionGroup, needed]) => `row ${row}: ${collectionGroup}(${needed.join(', ')})`);
  assert.deepEqual(missing, [], 'deploy nothing; declare the index, and build it before the switch');
  // Today exactly two composites: row 8's, required, and row 7's several-class one, precautionary.
  const needed = SWITCHED.map(([row, collectionGroup, filters]) => [row, collectionGroup, compositeNeeded(filters)]).filter(([, , n]) => n);
  assert.deepEqual(needed.map(([row, collectionGroup, n]) => `${row} ${collectionGroup}(${n.join(', ')})`), [
    '8 assignments(assignedClassIds:CONTAINS, district:ASCENDING)',
    '7 studentAssignmentOverrides(classId:ASCENDING, district:ASCENDING)',
  ]);
  for (const [, collectionGroup, n] of needed) {
    assert.equal(declared(collectionGroup).filter((shape) => sameShape(shape, n)).length, 1, `${collectionGroup}: declared once`);
  }
});

test('the equality-only queries keep every field\'s automatic index: no field override takes one away', () => {
  const merged = SWITCHED.filter(([, , filters]) => !compositeNeeded(filters));
  assert.deepEqual([...new Set(merged.map(([row]) => row))], [1, 2, 3, 4, 5, 7]);
  for (const [row, collectionGroup, filters] of merged) {
    for (const [field] of filters) {
      const override = fieldOverrides.find((entry) => entry.collectionGroup === collectionGroup && entry.fieldPath === field);
      assert.ok(!override || override.indexes.some((index) => index.order === 'ASCENDING' && index.queryScope === 'COLLECTION'),
        `row ${row}: ${collectionGroup}.${field} has its automatic ascending index taken away`);
    }
  }
});
