// A SECOND DISTRICT WHOSE RECORD SAYS ACTIVE BUT IS NOT VALID STILL COUNTS (audit ten on release R2, 27 December).
// A student in no class is in the one known district only while no other district's record says active
// (functions/lib/districtRequest.js onlyKnownDistrict). The other tests of that rule stand in the whole reader, so
// here the real one (readActiveRecordIds, functions/lib/districtRecords.js) reads made-up records.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_FIELD, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { districtRecordWrites } from '../../scripts/lib/districtRecordWriter.mjs';

const HERE = resolveDistrictProfile().id;
const OTHER = 'district-malformed';
const require = createRequire(import.meta.url);
const place = createRequire(new URL('../../functions/lib/districtRecords.js', import.meta.url)).resolve('firebase-admin/firestore');

// firebase-admin/firestore, as functions/ loads it, answered here from `records`.
let records = {};
const snapshot = (path) => ({ id: path.split('/').pop(), exists: path in records, data: () => records[path] });
const db = {
  doc: (path) => ({ get: async () => snapshot(path) }),
  collection: (name) => ({
    where: (field, op, value) => ({
      get: async () => {
        assert.equal(op, '==');
        return { docs: Object.keys(records).filter((path) => path.startsWith(`${name}/`) && path.split('/').length === 2 && records[path][field] === value).map(snapshot) };
      },
    }),
  }),
};
const kept = require.cache[place];
require.cache[place] = { id: place, filename: place, loaded: true, exports: { getFirestore: () => db } };
test.after(() => { if (kept) require.cache[place] = kept; else delete require.cache[place]; });
const { STUDENT_IN_NO_CLASS, studentRecordFromClass } = require('../../functions/lib/districtRequest.js');
const { clearDistrictRecordCache, listActiveDistrictIds, listDistrictRecordProblems } = require('../../functions/lib/districtRecords.js');

const ownRecord = Object.fromEntries(districtRecordWrites(resolveDistrictProfile(), {}).map(({ path, data }) => [path, data]));
const inNoClass = async (stored) => {
  records = { ...ownRecord, ...stored };
  clearDistrictRecordCache();
  return studentRecordFromClass({ classId: null });
};

test('a student in no class: served beside no second record or one not active; refused beside one that says active and is not valid', async () => {
  const restore = standInDistrictTenancyForTest({ issueDistrictClaim: true, requestDistrictFromAccount: true });
  try {
    assert.equal((await inNoClass({}))[DISTRICT_FIELD], HERE, 'one district');
    assert.equal((await inNoClass({ [`districts/${OTHER}`]: { status: 'setup' } }))[DISTRICT_FIELD], HERE, 'a second being set up');
    await assert.rejects(inNoClass({ [`districts/${OTHER}`]: { status: 'active' } }), { code: 'permission-denied', message: STUDENT_IN_NO_CLASS });
    // The record is of the kind meant: left out of the active list, and named among the problems.
    assert.deepEqual(await listActiveDistrictIds(), [HERE]);
    assert.deepEqual((await listDistrictRecordProblems()).map(({ id }) => id), [OTHER]);
  } finally {
    restore();
  }
});
