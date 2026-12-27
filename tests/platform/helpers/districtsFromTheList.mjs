// RELEASE R7 TURNED knownDistrictsFromRecords ON (functions/shared/districtTenancy.mjs).
//
// As shipped, the server learns which districts exist from their records: before each wrapped request it reads
// the active district records (kept a minute per server instance), and a scheduled job told no list runs once
// for every district whose record is active and valid. A job fails, before any pass, when a district of the
// program's own list has no such record, or when the records cannot be read.
//
// Many proofs run a job or a request over a database that holds no district record at all, or with no database
// behind the records reader. Such a proof measures something else (a deadline, a form, a grade push), not which
// districts are known. It stands knownDistrictsFromRecords in as OFF, by name, through this helper, and every
// assertion in it stays exactly as it was. That is also the proof that the undo, a release with
// knownDistrictsFromRecords off, behaves as before R7: the districts are the program's own list, nothing is read.
//
// What R7 ships is measured where the known districts are the subject:
//   tests/platform/districtStamping.test.mjs (the shipped switches),
//   tests/platform/districtKnownFromRecords.test.mjs (the wrappers and the reader, as shipped and off),
//   tests/platform/districtRequest.test.mjs (withEachDistrict told no list, as shipped),
//   tests/platform/districtRequestDistrict.test.mjs ("AS SHIPPED (release R5)": a job with and without the record),
//   tests/platform/districtJobWalksSwitch.test.mjs (the readiness rule with the switch as shipped),
//   tests/platform/studentSignInDistrict.test.mjs ("AS SHIPPED (release R7": the PIN sign-in, call by call),
//   tests/platform/districtFeatureGate.test.mjs (a scheduled job behind a feature switch),
//   tests/platform/districtInactiveRefusal.test.mjs and sharedSettingsStep3.test.mjs (the wrapper's own read),
//   the last two runs of every case of the wrapped modules' proofs (helpers/wrappedFunctionsProof.mjs, RELEASE
//   R7: one district, its record active, the districts from the list and then from the records), and
//   tests/integration/districtJobs/districtJobs.test.mjs (the emulators: every job, the districts listed from
//   their records, one district and two).

import { standInOver } from './claimNotRequired.mjs';

/** knownDistrictsFromRecords off, by name: what every release before R7 shipped. */
export const DISTRICTS_FROM_THE_LIST = Object.freeze({ knownDistrictsFromRecords: false });

/**
 * Stand knownDistrictsFromRecords in as off over whatever is in force now (other switches stood in stay), until
 * the returned function is called. A file whose cases hold no district record calls it once, before its first
 * test:
 *   test.after(standInDistrictsFromTheList());
 */
export const standInDistrictsFromTheList = () => standInOver(DISTRICTS_FROM_THE_LIST);
