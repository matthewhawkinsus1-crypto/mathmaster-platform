# R5-PRE3, the batch deletion started for no district: why each box

## What was found (the lanes lead's audit, 2026-12-21; reproduced by this lane the same day)

`permanentlyDeleteStudents` (`functions/lib/studentDeletionBatch.js`), the rule the fresh-start purge runs, stamps what it writes with no caller. Its district is the one its run was started for: its contract says "run it inside the request wrapper's helper for the district named in the plan", and the operator's tool does (`scripts/purge-students.mjs`, `runInDistrict`).

Started for no district, with `claimRequired` on, its first stamp is refused, "This account is not assigned to a district.". That stamp comes after the deletion mark. Measured in the emulators on `main` `f95d1ea51`, with `stampNewWrites`, `issueDistrictClaim`, `requestDistrictFromAccount` and `claimRequired` stood in on: the student's result is "failed"; the roster row is still there and carries the mark (`permanentDeletionReceipt`, `permanentDeletionStartedAt`, `permanentDeletionLiveChallengeTargets`); twelve documents have changed (the row, the Live Challenge records and the class-points records of the first stages); both sign-in accounts, the PIN one and the Google one, are alive.

Started for its district, as the tool starts it, the same run finishes with `claimRequired` on (the same test; and the purge tool's own suite, `npm run test:student-purge:emulator`, 29 of 29 over release R5).

Today only a test starts the rule with no district. The fix makes the half-done state impossible for any caller that does.

## The fix, and the boxes

One call, before anything is read or written: `refuseUnissuedDistrict(null, { onlyWhenClaimRequired: true })`, the helper R5-PRE added and R5-PRE2 uses. It refuses a run that nothing has given a district, in a dry run and a real one, with the refusal's own words and code.

- **b** (`+188`): the call. `onlyWhenClaimRequired` returns before anything is decided while `claimRequired` is off (`functions/lib/districtStamp.js`), and it is off on `main`. So with every switch as shipped, and with releases R1 to R4 on, every run is as before. The test's last part holds that with `claimRequired` off and R2's switches on.
- **c** (`+104`): the import of the name.
- **c** (`+45`): three comment lines in the contract.

## What it does not change

A run started for a district the platform knows: nothing is refused. A run started for one it does not know never reaches the rule (`withEachDistrict` refuses it first, as before). The single deletion, `permanentlyDeleteStudent`, is a callable inside a request and was fixed by R5-PRE.
