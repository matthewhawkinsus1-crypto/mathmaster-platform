// functions/lib/jobWalkScope.js: which district a scheduled job's walk is scoped to
// (docs/plans/2026-12-11-jobs-walk-their-own-district.md). Off (as shipped) nothing is scoped;
// on, a pass of withEachDistrict walks its own district, and a walk outside a pass is refused.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_TENANCY, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';

const require = createRequire(import.meta.url);
const { jobWalkDistrict, withDistrictField } = require('../../functions/lib/jobWalkScope.js');
const { withEachDistrict } = require('../../functions/lib/districtRequest.js');

const scoped = async (run) => {
  const restore = standInDistrictTenancyForTest({ scopeJobWalks: true });
  try {
    return await run();
  } finally {
    restore();
  }
};

test('off, as shipped: no walk is scoped, and a selection is left as it is', async () => {
  assert.equal(DISTRICT_TENANCY.scopeJobWalks, false);
  assert.equal(await jobWalkDistrict(), null);
  const seen = [];
  await withEachDistrict('aJob', async () => ['north-district', 'tx-desoto'], async () => { seen.push(await jobWalkDistrict()); })();
  assert.deepEqual(seen, [null, null]);
  const fields = ['assignmentId'];
  assert.equal(withDistrictField(fields, null), fields);
});

test('on: each pass walks its own district; a selection names the district too', async () => {
  const seen = await scoped(async () => {
    const districts = [];
    await withEachDistrict('aJob', async () => ['north-district', 'tx-desoto'], async () => { districts.push(await jobWalkDistrict()); })();
    return districts;
  });
  assert.deepEqual(seen, ['north-district', 'tx-desoto']);
  assert.deepEqual(withDistrictField(['assignmentId'], 'north-district'), ['assignmentId', 'district']);
  assert.deepEqual(withDistrictField([], 'north-district'), ['district']);
});

test('on: a walk outside a district\'s pass is refused, never a walk of every district', async () => {
  await scoped(async () => {
    await assert.rejects(jobWalkDistrict(), /needs the pass's district/);
  });
});
