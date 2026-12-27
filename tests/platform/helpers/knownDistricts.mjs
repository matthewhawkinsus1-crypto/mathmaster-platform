// HOW MANY DISTRICTS ARE KNOWN, stood in (functions/lib/oneKnownDistrict.js): while one is, a class that names no
// district is that district's; once a second is, such a class is refused, and left off a list (the integrator's ruling
// of 2026-12-27).
import { createRequire } from 'node:module';

import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';

export const oneKnownDistrict = createRequire(import.meta.url)('../../../functions/lib/oneKnownDistrict.js');
export const SECOND_DISTRICT = 'a-second-district';

/** `run()` with these district records marked active, beside the program's own list of one. */
export const withActiveRecords = async (active, run) => {
  const restore = oneKnownDistrict.standInActiveRecordIdsForTest(async () => active);
  try { return await run(); } finally { restore(); }
};
/** `run()` with a second district's record active. */
export const withSecondDistrict = (run) => withActiveRecords([CURRENT_DISTRICT_ID, SECOND_DISTRICT], run);
/** The same, as a record in a test's own database (helpers/wrappedFunctionsHarness.mjs reads it there). */
export const SECOND_DISTRICT_ACTIVE = Object.freeze({ [`districts/${SECOND_DISTRICT}`]: Object.freeze({ status: 'active' }) });
/** `run()` with these staff records (address to district) read for a class's teachers, and no other record kept. */
export const withStaffDistricts = async (districts, run) => {
  const { standInRecordAnchorReaderForTest } = createRequire(import.meta.url)('../../../functions/lib/districtRequest.js');
  const restore = standInRecordAnchorReaderForTest(async (place) => {
    const [collection, email] = place.split('/');
    return collection === 'teacherDirectory' && districts[email] ? { district: districts[email] } : null;
  });
  try { return await run(); } finally { restore(); }
};
/** For a test file whose database has no district records: none is active, as before any is written. Returns the undoing. */
export const noDistrictRecords = () => oneKnownDistrict.standInActiveRecordIdsForTest(async () => []);
