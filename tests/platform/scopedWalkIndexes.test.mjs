// The seven indexes the scoped walks ask by (scripts/lib/scopedWalkIndexes.mjs), as readiness line 25 judges
// the project's own list: the seven are the ones firestore.indexes.json declares and the ones the walks' test
// names; a list with all seven built is in order; one missing, one still building, one with its fields in
// another order, and a file that is no list, each is said.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { SCOPED_WALK_INDEXES, judgeScopedWalkIndexes } from '../../scripts/lib/scopedWalkIndexes.mjs';

const declared = JSON.parse(readFileSync('firestore.indexes.json', 'utf8')).indexes;
// The project's list as Google prints it: a name, the scope, the fields with __name__ added last, and a state.
const listedAs = ({ collectionGroup, fields }, { state = 'READY', id = 'CICAgOjXh4EK' } = {}) => ({
  name: `projects/demo-indexes/databases/(default)/collectionGroups/${collectionGroup}/indexes/${id}`,
  queryScope: 'COLLECTION',
  fields: [...fields.map((fieldPath) => ({ fieldPath, order: 'ASCENDING' })), { fieldPath: '__name__', order: 'ASCENDING' }],
  state,
});
const ALL = () => SCOPED_WALK_INDEXES.map((index) => listedAs(index));

test('the seven are declared in firestore.indexes.json, each district first, and are the walks the walks\' own test names', () => {
  assert.equal(SCOPED_WALK_INDEXES.length, 7);
  assert.equal(new Set(SCOPED_WALK_INDEXES.map(({ collectionGroup }) => collectionGroup)).size, 7);
  for (const { collectionGroup, fields, job } of SCOPED_WALK_INDEXES) {
    assert.equal(fields[0], 'district', collectionGroup);
    assert.match(job, /^[a-z][A-Za-z]+$/);
    const same = declared.filter((index) => index.collectionGroup === collectionGroup && index.queryScope === 'COLLECTION'
      && JSON.stringify(index.fields.map((field) => [field.fieldPath, field.order])) === JSON.stringify(fields.map((fieldPath) => [fieldPath, 'ASCENDING'])));
    assert.equal(same.length, 1, `${collectionGroup}: declared once, in this order`);
  }
  // tests/platform/jobWalkIndexes.test.mjs holds each walk's source to its row; this list names the same collections.
  const walksTest = readFileSync('tests/platform/jobWalkIndexes.test.mjs', 'utf8');
  const named = [...walksTest.slice(walksTest.indexOf('const WALKS = ['), walksTest.indexOf('];', walksTest.indexOf('const WALKS = ['))).matchAll(/^\s+\['([A-Za-z]+)',/gm)].map((match) => match[1]);
  assert.deepEqual([...named].sort(), SCOPED_WALK_INDEXES.map(({ collectionGroup }) => collectionGroup).sort());
});

test('all seven in the project\'s list and built: nothing missing, nothing building', () => {
  assert.deepEqual(judgeScopedWalkIndexes(ALL()), { readable: true, missing: [], building: [] });
  // Other indexes in the list change nothing.
  const more = [...ALL(), listedAs({ collectionGroup: 'assignments', fields: ['district', 'dueAt'] }), listedAs({ collectionGroup: 'presence', fields: ['classId', 'updatedAt'] }, { state: 'CREATING' })];
  assert.deepEqual(judgeScopedWalkIndexes(more), { readable: true, missing: [], building: [] });
});

test('one missing is named; one not built yet is named with its state', () => {
  for (const [at, wanted] of SCOPED_WALK_INDEXES.entries()) {
    const without = ALL().filter((_, index) => index !== at);
    assert.deepEqual(judgeScopedWalkIndexes(without), { readable: true, missing: [wanted.collectionGroup], building: [] });
    const creating = ALL().map((entry, index) => (index === at ? { ...entry, state: 'CREATING' } : entry));
    assert.deepEqual(judgeScopedWalkIndexes(creating), { readable: true, missing: [], building: [{ collectionGroup: wanted.collectionGroup, state: 'CREATING' }] });
  }
  assert.deepEqual(judgeScopedWalkIndexes([]), { readable: true, missing: SCOPED_WALK_INDEXES.map(({ collectionGroup }) => collectionGroup), building: [] });
  const stateless = ALL().map((entry, index) => (index === 0 ? { ...entry, state: undefined } : entry));
  assert.deepEqual(judgeScopedWalkIndexes(stateless).building, [{ collectionGroup: SCOPED_WALK_INDEXES[0].collectionGroup, state: 'not said' }]);
});

test('an index that is not the walk\'s is not counted for it', () => {
  const presence = SCOPED_WALK_INDEXES.find(({ collectionGroup }) => collectionGroup === 'presence');
  const others = ALL().filter((entry) => !entry.name.includes('/presence/'));
  const cases = {
    'the date before the district': listedAs({ collectionGroup: 'presence', fields: [...presence.fields].reverse() }),
    'a field more': listedAs({ collectionGroup: 'presence', fields: [...presence.fields, 'classId'] }),
    'the district alone': listedAs({ collectionGroup: 'presence', fields: ['district'] }),
    'a collection group index': { ...listedAs(presence), queryScope: 'COLLECTION_GROUP' },
    'the date descending': { ...listedAs(presence), fields: [{ fieldPath: 'district', order: 'ASCENDING' }, { fieldPath: 'updatedAt', order: 'DESCENDING' }, { fieldPath: '__name__', order: 'DESCENDING' }] },
    'an array field': { ...listedAs(presence), fields: [{ fieldPath: 'district', arrayConfig: 'CONTAINS' }, { fieldPath: 'updatedAt', order: 'ASCENDING' }] },
  };
  for (const [name, entry] of Object.entries(cases)) {
    assert.deepEqual(judgeScopedWalkIndexes([...others, entry]), { readable: true, missing: ['presence'], building: [] }, name);
  }
  // Two of the same, one built: built.
  assert.deepEqual(judgeScopedWalkIndexes([...others, listedAs(presence, { state: 'CREATING', id: 'A' }), listedAs(presence, { id: 'B' })]), { readable: true, missing: [], building: [] });
});

test('what is not the project\'s list is said to be unreadable, never read as "all missing" or "all there"', () => {
  for (const notAList of [null, undefined, 'text', 7, {}, { indexes: [] }, [null], ['x'], [{}], [{ name: 'projects/p/databases/(default)' }], [...ALL(), { collectionGroup: 'presence' }]]) {
    assert.deepEqual(judgeScopedWalkIndexes(notAList), { readable: false, missing: [], building: [] }, JSON.stringify(notAList));
  }
});
