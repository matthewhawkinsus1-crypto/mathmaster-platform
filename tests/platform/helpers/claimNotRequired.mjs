// RELEASE R5 TURNED claimRequired ON (functions/shared/districtTenancy.mjs).
//
// As shipped, the server refuses a caller with nothing that says their
// district: no label on the sign-in, and no district on their own record.
// Many proofs call the server as a caller with no label, over a database that
// holds no record of that caller, or call a store outside any request. Before
// R5 the server read every one of these as the current district's.
//
// Such a proof measures something else (a grade push, a Late Pass, an outbox),
// not the claim. It stands claimRequired in as OFF, by name, through this
// helper, and every assertion in it stays exactly as it was. That is also the
// proof that the undo, a release with claimRequired off, behaves as before R5.
//
// What R5 ships is measured where the claim is the subject, each with no switch stood in:
//   tests/platform/districtStamping.test.mjs (the shipped switches; a caller's district),
//   tests/platform/districtRequestDistrict.test.mjs ("AS SHIPPED (release R5)": every kind of caller, a trigger, a job),
//   tests/platform/districtSignInClaims.test.mjs (the claims a sign-in is given),
//   tests/platform/signInUnderClaimRequired.test.mjs ("AS SHIPPED (release R5)": the sign-in callables),
//   tests/platform/studentSignInDistrict.test.mjs (the PIN sign-in, call by call),
//   tests/platform/districtClaimsBackfill.test.mjs (the tool that labels existing accounts),
//   tests/platform/districtInactiveRefusal.test.mjs, districtFeatureGate.test.mjs, sharedSettingsStep3.test.mjs,
//   the fourth run of every case of the wrapped modules' proofs (helpers/wrappedFunctionsProof.mjs, THE RULE), and
//   tests/integration/callableBoundaries/claimRequiredStaffRecord.test.mjs (the emulators: real accounts).

import { DISTRICT_TENANCY, districtTenancy, standInDistrictTenancyForTest } from '../../../functions/shared/districtTenancy.mjs';

/** claimRequired off, by name: what every release before R5 shipped. */
export const CLAIM_NOT_REQUIRED = Object.freeze({ claimRequired: false });

/**
 * Stand `switches` in over whatever is in force now (other switches stood in stay), until the returned function
 * is called, which puts back exactly what was in force before. standInDistrictTenancyForTest alone replaces the
 * whole set and, undone, leaves none: a case that stands switches in inside a file that stands claimRequired in
 * as off for all its cases uses this instead, so the file's own stand-in is still there afterwards.
 */
export const standInOver = (switches) => {
  const previous = districtTenancy();
  standInDistrictTenancyForTest({ ...previous, ...switches });
  return () => { standInDistrictTenancyForTest(previous === DISTRICT_TENANCY ? null : previous); };
};

/**
 * Stand claimRequired in as off over whatever is in force now, until the returned function is called.
 *
 * A file whose every case has a caller with no label calls it once, before its first test:
 *   test.after(standInClaimNotRequired());
 * A case that stands other switches in by standInDistrictTenancyForTest (which replaces the whole set) names
 * CLAIM_NOT_REQUIRED beside them instead.
 */
export const standInClaimNotRequired = () => standInOver(CLAIM_NOT_REQUIRED);
