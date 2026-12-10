"use strict";

/**
 * THE CLAIMS A SIGN-IN PATH WRITES, FOR THE BACKEND
 * (functions/shared/districtTenancy.mjs signInClaims).
 *
 *   await getAuth().setCustomUserClaims(uid, await signInClaimsFor(claims, record));
 *
 * `record` is the account's own staff or roster record (its data), or
 * nothing. With the switch `issueDistrictClaim` off (as shipped) this answers
 * the very claims it was given. On, it answers a copy with the account's
 * district; claims being cleared (an empty object) stay empty. Only
 * functionsCommon.js assignClaims and mintSignInToken reach the sign-in
 * service's claims, and both ask here
 * (tests/platform/districtSignInClaims.test.mjs).
 */
const { HttpsError } = require("firebase-functions/v2/https");

let tenancy = null;

async function signInClaimsFor(claims, record = null) {
  if (!tenancy) tenancy = await import("../shared/districtTenancy.mjs");
  try {
    return tenancy.signInClaims(claims, record);
  } catch (error) {
    // An account whose record names no district the platform has: refused as a callable refuses.
    if (error instanceof tenancy.DistrictTenancyError) throw new HttpsError(error.code, error.message);
    throw error;
  }
}

module.exports = { signInClaimsFor };
