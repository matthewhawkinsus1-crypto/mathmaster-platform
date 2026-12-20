STATE: R5 in progress (measurement done, patch not cut); R6 and R7 not started. Nothing pushed but this file and the measurement. 2026-12-20.

# Lane: the last three switches (R5, R6, R7)

Branch `claude/lane-last-three-switches`, cut from `main` `e281c2f33`. The owner, 20 December 2026: "Start lanes on the rules promotion and last three switches". This lane cuts three release patches, one switch each:

- **R5:** `claimRequired`.
- **R6:** `scopeJobWalks`, with its guard.
- **R7:** `knownDistrictsFromRecords`.

Nothing here is merged, deployed or run against any Firebase project. Emulators only. No pull request.

## Where the lane stands

### R5's open question, settled by measurement (2026-12-20)

**The question:** where `claimRequired` is on, is a staff record stamped with its district? Two pages disagreed. The January order says a teacher whose staff record names no district cannot sign in. The stamp rule in `functions/lib/districtStamp.js` says a staff record is stamped when "claimRequired is on".

**The answer: it is not stamped. The teacher is refused, and nothing is written.**

Measured in the Firestore and Auth emulators. Real accounts called the real `resolveSignedInRole` over the callable protocol. The switches of R1 and R2 were stood in as on, with `claimRequired` on. The staff record was read back each time. The measurement is `slice-patches/r5-measurement/claimRequiredStaffRecord.test.mjs`.

| The staff record | The account | What happened | The staff record afterwards |
| --- | --- | --- | --- |
| names no district | a first sign-in, no labels | refused: "This account is not assigned to a district." | unchanged, no district |
| names no district | has its role, no district label | refused, same words | unchanged, no district |
| names no district | has its role and the district label | refused, same words | unchanged, no district |
| names its district | any of the three | signed in; an unlabelled account gets the label | keeps its district |
| created now by the administrator (`setTeacherAccess`) | a first sign-in | signed in | created with its district |
| the root administrator: no staff record, or one with no district | a first sign-in | refused, same words | none created; unchanged |

With `claimRequired` off and the same earlier switches, all three sign-ins over a record with no district are served. The record stays without a district, and the account gets the label.

**Why both pages looked right.** With `issueDistrictClaim` on (R2, which comes before R5), the sign-in asks the staff record for the account's district before it writes anything. A record that names none is refused there. So the stamp rule's "claimRequired is on" branch is never reached at a sign-in. It stamps only with `claimRequired` on and `issueDistrictClaim` off. That was measured too, and no release order has it.

**What it means for the release.** Before R5, every staff record must already carry its district, and the root administrator must have a staff record that carries it. A staff record without one is a teacher who cannot sign in after R5. Giving the account its label with the claims tool does not help.

### The test base

Each patch is one commit on `main` `e281c2f33`. Each assumes the earlier switches are on. The readiness lane's R1 to R4 patches are cut on `0b74d2ebec` and do not all apply to `e281c2f33`; that lane is re-cutting them. Until its re-cut exists, this lane's test base is built locally and is not anyone's patch:

`e281c2f33`, then from `claude/lane-first-release-readiness` at `caf86980`: R1's first commit, R2's first and third commits (one import line merged by hand in `tests/platform/helpers/serverCallableHarness.mjs`), R3's first commit, R4's first and fourth commits. The ledger commits are left out. R2's fourth and seventh commits (a student's district from their class) are left out: they conflict with `main` in `functions/`.

So the base has all six earlier switches on: `stampNewWrites`, `dualWriteDistrictSettings`, `issueDistrictClaim`, `requestDistrictFromAccount`, `BROWSER_CARRIES_DISTRICT`, `QUERIES_ASK_BY_DISTRICT`.
