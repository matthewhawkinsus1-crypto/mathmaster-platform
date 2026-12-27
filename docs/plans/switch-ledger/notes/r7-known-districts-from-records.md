# R7: the server knows a district from its record (`knownDistrictsFromRecords` on)

Cut by the last-three-switches lane on the owner's "Start lanes on the rules promotion and last three switches" (2026-12-20). Cutting is not a yes to merge or to release. One switch changes value: `DISTRICT_TENANCY.knownDistrictsFromRecords`, `false` to `true`. It assumes releases R1 to R6 are on. `refuseInactiveDistrict` stays off: it is a separate question for the owner.

- **a:** `functions/shared/districtTenancy.mjs`, `knownDistrictsFromRecords: true`.
- **c:** two comments, on the switch and on the shipped switches' summary line.

## What the switch does

1. Before each wrapped request, the server reads the district records marked active (`functions/lib/districtRecords.js`), and keeps the answer one minute per server instance. A district whose record is active and valid is known, with the profile built from its record. A district in the program's own list keeps the list's profile, whatever its record says.
2. A scheduled job that is told no list of districts runs once for every district whose record is active and valid. **If a district of the program's own list has no such record, or the records cannot be read, the job's run fails and no pass runs.**

## What a person in the current district sees change

Nothing, once three lines of the readiness report read READY: the current district's own record is active and valid (line 1), the scheduled jobs have a district to run for (line 9), and every assignment in no class carries its district while the rules' flag reads enforced (line 22). Measured:

- Every case of every wrapped server function (callables, triggers and jobs) is run twice more over its own database, every record stamped and the district's record active: the districts known from the list only, then from the records too (`tests/platform/helpers/wrappedFunctionsProof.mjs`, "RELEASE R7"). The answer, the database after, the outside calls, the sign-in accounts and the writes are the same in every case. The only difference allowed is the switch's own reading of the records, made before the request begins: at most three reads (the query, the district's record, its settings).
- The PIN sign-in, call by call: the same calls and answers as R5 shipped, after that reading (`tests/platform/studentSignInDistrict.test.mjs`, "AS SHIPPED (release R7").
- A job told no list makes its one pass for the current district, as before (`tests/platform/districtRequest.test.mjs`, `tests/platform/jobWalkScope.test.mjs`).
- In the emulators, over one district with its record active and every record stamped, every scheduled job asks the district records for the active ones once, before its pass, and its one pass asks the same queries, changes the same records and makes the same outside calls as R6 shipped (`tests/integration/districtJobs/districtJobs.test.mjs`, "as shipped (R7)").

## What is different, and is not seen by a person

- **Cost.** Each server instance reads the district records once a minute while it serves requests: one query and, for each active record, two documents.
- **A call refused for who the caller is** (signed out, or the wrong role) used to touch nothing. On a server instance that has not read the district records in the last minute, that reading now comes before the refusal: one query of the district records, the same whatever the request names, and the answer is the same refusal (`tests/integration/callableBoundaries/refusedBeforeReading.test.mjs`, "as shipped (R7)", in the emulators).
- **A scheduled job behind a feature switch that is off** still asks the records which districts to run for before it checks its own switch (`tests/platform/districtFeatureGate.test.mjs`). It then does nothing, as before.
- **With the database down** a scheduled job fails at that first read, with the same error as before, and logs "the list of districts could not be read; nothing was done". A callable or trigger is not stopped: the read fails, is logged as a warning, and the request goes on with the districts known before. The proofs name each such case (`expectFromRecordsFindings` in six files).

## What it costs if the current district's record is missing

Every scheduled job fails, every run, until the record is active and valid: "No active, valid district record for <id>, of the program's own list; no district's pass was run." Requests are still served (the current district is known from the list). That is why readiness line 1 and line 9 must read READY first.

## One known district still holds (the integrator's ruling of 2026-12-27)

With this switch on a district is known from the program's own list or from an active record. While those come to exactly one district, everything release R2 and release R5 take as "the one known district's" is still taken so: a caller or a record with no label, a student in no class, a class that names no district, an assignment in no class (`functions/lib/oneKnownDistrict.js` `onlyKnownDistrict` no longer answers "not one" because this switch is on). If the district records cannot be read the answer is "try again", never "one". Held by `tests/platform/noLabelIsTheOneDistrict.test.mjs`, `oneKnownDistrict.test.mjs`, `districtRequest.test.mjs`, `studentDistrictFromClass.test.mjs`, and release R2's sweep `studentsServedAsBeforeR2.test.mjs`, whose baseline is taken with R2's, R5's and this switch off.

## What changes for an assignment in no class once a SECOND district is known

An assignment in no class (a library item, the server's own content release, one whose classes were all removed) has no class to say whose it is. With one district known it is that district's, as above. Once a second is known it runs as its own district only when it carries one AND the rules' flag reads enforced (`functions/lib/districtRequest.js`, `assignmentAnchorsDistrict`; the owner's choice (C), Q93). Otherwise every trigger on it is refused and logged: its stale per-student fields are not absorbed into private storage, it is never stamped, its answer-key shadow is not written, and a release of one whose classes were all removed queues no Classroom passback.

Readiness line 22 counts them (`scripts/lib/districtReadiness.mjs`, run with `--expect knownDistrictsFromRecords=true`). It is a condition before a second district's record is made active, not before this release.

The readiness report follows the same rule from this release (`scripts/lib/districtReadiness.mjs`): this switch being on or expected no longer counts as "a second district is known or being made" for lines 12 and 19, and line 22 reads NOT READY only once a second district is known or being made (another district's record that is not suspended or ended, or a second district in the program's list); before that it is noted with its count. Emulator tests that run a scheduled job seed the current district's record first (`tests/integration/support/currentDistrictRecord.mjs`), since a job told no list of districts fails without it.

## What it turns on for another district

A record written for another district is inert until this switch is on (`scripts/write-district-record.mjs`). With R7 on, an active, valid record for another district makes that district live: its labelled sign-ins are accepted and every job runs a pass for it. Readiness line 2 ("no other district has a record") must be read before the release.

## The way back

A release with `knownDistrictsFromRecords` off: the server knows a district only from the program's own list again, reads no record, and every job runs for the current district alone. `tests/platform/districtKnownFromRecords.test.mjs` ("OFF (R7's undo)"), `tests/platform/districtRequest.test.mjs` and `tests/platform/districtFeatureGate.test.mjs` hold it, and every test that runs a job or a request with no district record stands the switch in as off by name (`tests/platform/helpers/districtsFromTheList.mjs`). The switch writes nothing, so there is nothing to undo in the data.
