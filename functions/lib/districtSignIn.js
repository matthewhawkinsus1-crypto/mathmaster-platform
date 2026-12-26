"use strict";

/**
 * THE PIN SIGN-IN'S DISTRICT, decided from the student's own roster record
 * before the sign-in writes anything (docs/plans/2026-12-11-callers-district-design.md,
 * piece 3, rule 3), behind the switch requestDistrictFromAccount (on since R2).
 *
 * Kept apart from the request wrapper's own require in accountsFunctions.js:
 * the backend is read as text with the wrapper taken out
 * (tests/platform/helpers/functionsBackendSource.mjs), and this is not the
 * wrapper. The two functions live with the wrapper, which keeps the request.
 *
 *   requestDistrictFromAccountOn()            whether to decide at all (off: read nothing)
 *   settleRequestDistrictFromRecord(record)   decide from the roster record, refusing an unknown district
 *   settleFirstSignInFromRecord(record)       KG14: a first sign-in awaiting its district, decided from the
 *                                             caller's staff record or roster row; a record naming another
 *                                             district than the request's is refused
 *   recordOfAnotherDistrict(record)           SI2: whether a record names another district than the request's
 *   refuseInactiveSignIn(claims, record)      gap 12, behind refuseInactiveDistrict (off): a sign-in to a
 *                                             district whose record says it is not active is refused
 *   currentDistrictRequest()                  the request now running, { district, name, unknownDistrict }, or
 *                                             null (setStudentAccountStatus: an account found by its address
 *                                             must be of the same district, slice DEACT 4(b))

 *   studentRecordFromClass(record)            a student's roster row with the district its class gives,
 *                                             refused when the class has none or the row names another, and
 *                                             "unavailable" when the class's teacher is not the row's
 *   studentDistrictFromClassOn()              whether it decides (either R2 switch on): a roster read asks
 *                                             first, so that off it reads exactly what it did
 */
const {
  requestDistrictFromAccountOn, settleRequestDistrictFromRecord, settleFirstSignInFromRecord, recordOfAnotherDistrict, refuseInactiveSignIn,
  currentDistrictRequest, studentRecordFromClass, studentDistrictFromClassOn,
} = require("./districtRequest");

module.exports = {
  requestDistrictFromAccountOn, settleRequestDistrictFromRecord, settleFirstSignInFromRecord, recordOfAnotherDistrict, refuseInactiveSignIn,
  currentDistrictRequest,
  studentRecordFromClass, studentDistrictFromClassOn,
};
