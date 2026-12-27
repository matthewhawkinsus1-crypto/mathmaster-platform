# R5: the district claim is required (`claimRequired` on)

Cut by the last-three-switches lane on the owner's "Start lanes on the rules promotion and last three switches" (2026-12-20). Cutting is not a yes to merge or to release. One switch changes value: `DISTRICT_TENANCY.claimRequired`, `false` to `true`. It assumes releases R1 to R4 are on: `stampNewWrites`, `dualWriteDistrictSettings`, `issueDistrictClaim`, `requestDistrictFromAccount`, `BROWSER_CARRIES_DISTRICT`, `QUERIES_ASK_BY_DISTRICT`. It also needs this lane's fixes beneath it, R5-PRE and R5-PRE2 (below), R5-PRE3 and R5-PRE4 (all on `main`). It is cut after R6 (`scopeJobWalks`), as the owner's calendar releases it: R6 first, then the rules promotion and its flag, then R5. It must not be merged without R1 to R4, the four fixes and R6, and it is not released before the rules promotion is live and the rules' flag reads enforced (the lead's ruling).

- **a:** `functions/shared/districtTenancy.mjs`, `claimRequired: true`, with its comment, and the ruling that goes with it (the integrator's, 2026-12-27): **while exactly one district is known, whoever can sign in and work today still can; a caller or a record with no label, or an empty one, counts as that district's; it is refused once a second district is known.** "One district known" is asked of release R2's own helper (`functions/lib/oneKnownDistrict.js` `onlyKnownDistrict`: the program's list has one district and no other district's record is active). The request wrapper asks it once per request, with the switch on only, and hands the answer to `districtTenancy.mjs` (`setOnlyKnownDistrict`); the district records are read for it and kept a minute. If they cannot be read the caller who needs the answer is told to try again ("unavailable"), never taken as the one district's; a caller who carries a label is served as before. A label naming a district the platform does not have is refused, one district or many.
- **a:** `functions/lib/districtStamp.js`: a sign-in that carries no label never stamps a staff record that names none (the district would be a guess); it is written as given, as with the switch off. A labelled sign-in stamps it.
- **a:** `scripts/lib/recordReadersRewrite.mjs` (the operator's rewrite of stored lists) asks the same helper, over its own database, before it queues a job for a roster row that names no district: one district known, the job is its; a second known, the run stops and nothing is queued. `onlyKnownDistrict` takes that reader as an optional third argument; the server leaves it out.
- **c:** one comment, the shipped switches' summary line.

## What a person in the current district sees change

Nothing, while one district is known, whatever the backfill has or has not reached. Measured:

- `tests/platform/noLabelIsTheOneDistrict.test.mjs`: at the wrapper and at the two decisions, one district known serves a caller with no label or an empty one; a second known refuses; unreadable records answer "try again"; the switch off reads nothing.
- Release R2's sweep, `tests/platform/studentsServedAsBeforeR2.test.mjs`, runs with this switch on.
- Every case of every wrapped server function is run once more with the switch on (`tests/platform/helpers/wrappedFunctionsProof.mjs`, "RELEASE R5", THE RULE; `besideClaimRequired`). With one district known nothing differs but what each file names: the read of the district records, and, with the database down, one more log line from that read (same answer, nothing written).
- In the emulators, with real accounts: the root administrator and a district administrator, with a staff record and without one, are served with one district known exactly as with the switch off, the one difference being that a labelled sign-in stamps a staff record that names none (`tests/integration/callableBoundaries/claimRequiredAdministrators.test.mjs`, `claimRequiredStaffRecord.test.mjs`).
- Every test that proved a refusal still proves it, with a second district's record active; beside each, the one-district case is asserted to be served.

One cost: with the switch on each server instance reads the active district records (one query, kept a minute) before a request, a trigger or a job decides anything.

## What must be true before a SECOND district becomes active (not before R5)

R5 itself waits on no readiness line: with one district known nobody is refused. The release tool all the same refuses the release that turns `claimRequired` on unless it is handed a readiness report made within a day that reads READY with lines 21, 23 and 24 in order (`scripts/lib/releaseReadinessGate.mjs`; kept as built, the integrator, 27 December), so on the day of R5 the operator has those lines in order too. The lines below are the condition for marking a second district's record active, because from that moment a caller or a record with no label is refused. Run the readiness report with `--expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect claimRequired=true`:

- Line 1, the district's record: it exists, is valid and is active.
- Line 3, backfill completeness: every record carries its district (staff records, `classes`, `classJoinCodes`, `grades` are the ones that lock a person out). `authThrottle` is counted apart and never blocks (R5-PRE2).
- Line 6, accounts: every sign-in account carries its label.
- Line 12 and line 19: R2's lines, still READY.
- Line 13, first links: every class and class code carries its district.
- Line 21, `claimRequired` only with `requestDistrictFromAccount`.
- Line 23, the root administrator's staff record exists and carries this district.
- Line 24, every staff account's own staff record carries this district.

Measured in the emulators with a second district's record active (`claimRequiredAdministrators.test.mjs`): the root administrator whose staff record is missing or names no district is refused, "This account is not assigned to a district.", whatever labels the account carries, and nothing is written. So lines 23 and 24 read READY before a second district is made active.

**A hand check no readiness line can make (line 24 says so itself).** A teacher named only by `INITIAL_TEACHER_EMAILS`, an environment variable of the deployed functions, with no staff record, is refused at sign-in the same way (measured in the same test). Before a second district is made active, the operator reads the deployed value and confirms each address has a staff record carrying the district, or the switch does not go on.

**Found, not changed here.** `listSignInAccess` and `listAdminAuditLog` answer an account that already carries its role labels even while that account's sign-in is refused for having no district: those two callables ask for no district. The app signs a refused sign-in out, so the Administration screen is not reached that way. No change is made in R5; the lead carries it to the owner as a question for later.

## What was measured about staff records

With one district known, a staff record with no district does not refuse its teacher: an unlabelled sign-in is served and leaves the record as it is; a labelled sign-in is served and stamps it. With a second district active both are refused and nothing is written (`tests/integration/callableBoundaries/claimRequiredStaffRecord.test.mjs`, in the emulators, with real accounts). The same holds for the root administrator.

## The way back

A release with `claimRequired` off: a caller and a record with no district are the current district's again. It must come before any release that turns R2's switches off: with `requestDistrictFromAccount` off and `claimRequired` on, a scheduled job has no district to be asked for and fails.

## The two fixes beneath this patch

- **R5-PRE.** With the switch on, `studentSignIn` (`functions/accountsFunctions.js`) answered a student whose ID is not on the roster with "This account is not assigned to a district." in place of the first-time prompt. R5-PRE takes that refusal out of the way of the two not-on-the-roster answers (`tests/platform/studentSignInIdNotOnRoster.test.mjs`).
- **R5-PRE2.** `ingestStudentSubmissions`, `updateTestCycleAudience` and `combineStudentAccounts` now refuse a caller with no district before they write anything (`tests/platform/callerWithoutDistrictWritesNothing.test.mjs`).

Both are behind this switch: with it off they change nothing.

**A failed read, and many requests at once (audit four, 27 December).** Each request keeps its own answer to "which is the one known district" with the request, so it never decides on one a later request handed in. When the district records cannot be read, a caller with no label whose own record names none is told "MathMaster could not check your district just now. Try again.", never "not assigned to a district"; a handler that asks for no district (a crash report) still runs; a caller who carries a label is served. Held by `tests/platform/noLabelIsTheOneDistrict.test.mjs`, which also holds, through the real reader of the district records, that a record marked active but not valid counts as a second district.
