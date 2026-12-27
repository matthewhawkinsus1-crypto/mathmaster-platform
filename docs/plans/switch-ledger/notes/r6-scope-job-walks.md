# R6: each scheduled job's pass walks only its own district (`scopeJobWalks` on)

Cut by the last-three-switches lane on the owner's "Start lanes on the rules promotion and last three switches" (2026-12-20). Cutting is not a yes to merge or to release. One switch changes value: `DISTRICT_TENANCY.scopeJobWalks`, `false` to `true`. It assumes releases R1 to R4 are on, and is cut before R5 (`claimRequired`): the owner's calendar releases R6 first. Its guard (`jobWalksReadiness`, already on `main`) needs `stampNewWrites`, `issueDistrictClaim`, `requestDistrictFromAccount` and the browser's `BROWSER_CARRIES_DISTRICT`, and a count of zero records without a district in every walked collection. Neither the switch nor its guard needs `claimRequired`.

- **a:** `functions/shared/districtTenancy.mjs`, `scopeJobWalks: true`. Each walk of a scheduled job adds a where on the pass's district, and a walk outside a district's pass is refused (`functions/lib/jobWalkScope.js`).
- **c:** three comments on the switch and the shipped switches' summary line.

## What a person in the current district sees change

Nothing, once the readiness lines below read READY. Measured:

- Every case of every wrapped server function (callables, triggers and jobs) is run twice more over its own database with every record stamped, the walks not scoped and scoped (`tests/platform/helpers/wrappedFunctionsProof.mjs`, "RELEASE R6"). Nothing differs in any case: answer, database, log, outside calls, sign-in accounts, requests, touches. No file names a finding.
- In the emulators, over one district with every record stamped, every scheduled job's one pass changes exactly the records it changes with the walks not scoped, makes the same outside calls, and asks the same queries with its own district added (`tests/integration/districtJobs/districtJobs.test.mjs`, "as shipped (R6)").

## What it costs if a record has no district

A walked record that names no district is found by no job: it is not finalized, archived or expired. That is why the readiness report's jobs line (line 9) must read READY first, and line 11 (records stamped in time) must show no record overdue, before and after the release.

## The way back

A release with `scopeJobWalks` off: every walk is the unscoped one again. `tests/platform/jobWalkScope.test.mjs` ("off") and `tests/platform/districtJobWalksSwitch.test.mjs` ("with the switch off") hold it, and every scheduler test that measures a walk as it was before R6 stands the switch in as off by name (`tests/platform/helpers/jobWalksNotScoped.mjs`).
