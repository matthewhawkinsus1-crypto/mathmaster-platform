// RELEASE R6 TURNED scopeJobWalks ON (functions/shared/districtTenancy.mjs).
//
// As shipped, each pass of a scheduled job walks only the records of the
// district it runs for: every walk adds a where on the district, and a walk
// outside a district's pass is refused (functions/lib/jobWalkScope.js).
//
// Many proofs measure a job's walk as it was before: the exact queries it
// makes, the fields it reads, how it pages, over records that name no
// district, and often by calling the job's own body outside any pass. Such a
// proof measures something else (a deadline, a page size, a grade push), not
// the scope. It stands scopeJobWalks in as OFF, by name, through this helper,
// and every assertion in it stays exactly as it was. That is also the proof
// that the undo, a release with scopeJobWalks off, behaves as before R6.
//
// What R6 ships is measured where the scope is the subject:
//   tests/platform/districtStamping.test.mjs (the shipped switches),
//   tests/platform/jobWalkScope.test.mjs ("as shipped (release R6, no stand-in)"),
//   tests/platform/districtJobWalksSwitch.test.mjs (the switch and its readiness rule, as shipped),
//   the scoped run of every case of the wrapped modules' proofs (helpers/wrappedFunctionsProof.mjs, RELEASE R6:
//   one district, every record stamped, the walks scoped and not scoped, nothing differs), and
//   tests/integration/districtJobs/districtJobs.test.mjs (the emulators: every job, scoped, two districts).

import { DISTRICT_TENANCY, districtTenancy, standInDistrictTenancyForTest } from '../../../functions/shared/districtTenancy.mjs';

/**
 * Stand `switches` in over whatever is in force now (other switches stood in stay), until the returned function
 * is called, which puts back exactly what was in force before. standInDistrictTenancyForTest alone replaces the
 * whole set and, undone, leaves none.
 */
export const standInOver = (switches) => {
  const previous = districtTenancy();
  standInDistrictTenancyForTest({ ...previous, ...switches });
  return () => { standInDistrictTenancyForTest(previous === DISTRICT_TENANCY ? null : previous); };
};

/** scopeJobWalks off, by name: what every release before R6 shipped. */
export const JOB_WALKS_NOT_SCOPED = Object.freeze({ scopeJobWalks: false });

/**
 * Stand scopeJobWalks in as off over whatever is in force now, until the returned function is called.
 * A file whose cases measure a job's walk as it was before R6 calls it once, before its first test:
 *   test.after(standInJobWalksNotScoped());
 */
export const standInJobWalksNotScoped = () => standInOver(JOB_WALKS_NOT_SCOPED);
