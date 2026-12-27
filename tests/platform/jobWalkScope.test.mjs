// functions/lib/jobWalkScope.js: which district a scheduled job's walk is scoped to
// (docs/plans/2026-12-11-jobs-walk-their-own-district.md). Off (as shipped) nothing is scoped;
// on, a pass of withEachDistrict walks its own district, and a walk outside a pass is refused, as
// is a pass whose writes would be stamped with another district (requestDistrictFromAccount off).

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_TENANCY, requestDistrict, standInDistrictProfilesForTest, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { noDistrictRecords, withSecondDistrict } from './helpers/knownDistricts.mjs';

const require = createRequire(import.meta.url);
const { jobWalkDistrict, withDistrictField } = require('../../functions/lib/jobWalkScope.js');
const { currentDistrictRequest, standInDistrictRecordProblemsForTest, standInDistrictRecordProfilesForTest, withEachDistrict } = require('../../functions/lib/districtRequest.js');
// No district record is kept here, so one district is known to the wrapper (claimRequired is on as shipped).
test.after(noDistrictRecords());
// The made-up second district: a pass runs only for a district the server knows.
standInDistrictProfilesForTest({ 'north-district': { name: 'North District', shortName: 'North', state: 'TX' } });

// Scoped walks are ready only with the request's district from the account and stamping on.
const SCOPED = Object.freeze({ requestDistrictFromAccount: true, stampNewWrites: true, scopeJobWalks: true });
const scoped = async (run, switches = SCOPED) => {
  const restore = standInDistrictTenancyForTest(switches);
  try {
    return await run();
  } finally {
    restore();
  }
};

test('off (release R6\'s undo, stood in): no walk is scoped, and a selection is left as it is', async () => {
  // Release R2 turned requestDistrictFromAccount on as shipped: with the walks unscoped, that changes nothing here.
  assert.equal(DISTRICT_TENANCY.requestDistrictFromAccount, true);
  const seen = [];
  await scoped(async () => {
    assert.equal(await jobWalkDistrict(), null);
    await withEachDistrict('aJob', async () => ['north-district', 'tx-desoto'], async () => { seen.push(await jobWalkDistrict()); })();
  }, { scopeJobWalks: false });
  assert.deepEqual(seen, [null, null]);
  const fields = ['assignmentId'];
  assert.equal(withDistrictField(fields, null), fields);
});

test('as shipped (releases R6 and R7, no switch stood in): each pass walks its own district, and a walk outside a pass is refused', async (t) => {
  assert.equal(DISTRICT_TENANCY.scopeJobWalks, true);
  assert.equal(DISTRICT_TENANCY.knownDistrictsFromRecords, true);
  const seen = [];
  await withEachDistrict('aJob', async () => ['north-district', 'tx-desoto'], async () => { seen.push(await jobWalkDistrict()); })();
  assert.deepEqual(seen, ['north-district', 'tx-desoto']);
  // The list every job is given as shipped since release R7: the districts whose records are active and valid.
  // Here the one current district's record is (what R7's release requires first), so its one pass runs, as before.
  const restoreProfiles = standInDistrictRecordProfilesForTest(async () => ({ 'tx-desoto': {} }));
  const restoreProblems = standInDistrictRecordProblemsForTest(async () => []);
  t.after(() => { restoreProblems(); restoreProfiles(); });
  const current = [];
  await withEachDistrict('aJob', undefined, async () => { current.push(await jobWalkDistrict()); })();
  assert.deepEqual(current, ['tx-desoto']);
  await assert.rejects(jobWalkDistrict(), /needs the pass's district/);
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

test('on, with requestDistrictFromAccount off: another district\'s pass is refused, its writes would be stamped as the current district\'s', async (t) => {
  // With knownDistrictsFromRecords on (release R7, as shipped) a job told no list, below, reads its districts from the
  // district records: here the current district's is active and valid, as in the "as shipped" case above.
  const restoreProfiles = standInDistrictRecordProfilesForTest(async () => ({ 'tx-desoto': {} }));
  const restoreProblems = standInDistrictRecordProblemsForTest(async () => []);
  t.after(() => { restoreProblems(); restoreProfiles(); });
  const passes = await scoped(async () => {
    const answers = {};
    await withEachDistrict('aJob', async () => ['north-district', 'tx-desoto'], async () => {
      const district = currentDistrictRequest().district;
      try {
        answers[district] = await jobWalkDistrict();
      } catch (refusal) {
        answers[district] = refusal.message;
      }
    })();
    return answers;
  }, { stampNewWrites: true, requestDistrictFromAccount: false, scopeJobWalks: true, claimRequired: false });
  // (requestDistrictFromAccount is stood in as off above: it is on as shipped since release R2. claimRequired, on
  // as shipped since release R5, is stood in as off with it: R5's undo comes before R2's.)
  // (Read with claimRequired off as well: release R5's undo comes before R2's. As shipped since R5, outside any
  // request there is no district to read once a second district is known; while one is, it is that one.)
  assert.equal(await scoped(() => requestDistrict(), { requestDistrictFromAccount: false, claimRequired: false }), 'tx-desoto', 'with the switch off a job\'s writes are stamped as the current district\'s');
  // What the wrapper hands in is what is read after it: nothing once a second district is known.
  await withSecondDistrict(() => withEachDistrict('aJob', undefined, async () => {})());
  assert.throws(() => requestDistrict(), /This account is not assigned to a district\./, 'as shipped (R5), outside any request, a second district known');
  await withEachDistrict('aJob', undefined, async () => {})();
  assert.equal(requestDistrict(), 'tx-desoto', 'as shipped (R5), outside any request, one district known');
  assert.deepEqual(passes, {
    'north-district': 'A scoped job walk for north-district would stamp its writes as tx-desoto\'s: scopeJobWalks needs requestDistrictFromAccount on.',
    'tx-desoto': 'tx-desoto',
  });
});
