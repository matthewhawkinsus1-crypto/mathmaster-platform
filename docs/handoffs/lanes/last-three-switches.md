STATE: R5 STOPPED on a fault in code on main that claimRequired shows (a student ID not on the roster gets a different sign-in answer; failing test in `slice-patches/r5-fault/`); the lead has been told (two questions open, no answer yet) and R5 is not cut. R5's tests are otherwise adapted on a local base; its emulator suites are running. R6 (`scopeJobWalks`) is re-pinned on top of R5's work and its full test run is going; not cut. R7 not started. 2026-12-20.

# Lane: the last three switches (R5, R6, R7)

Branch `claude/lane-last-three-switches`, cut from `main` `e281c2f33`. The owner, 20 December 2026: "Start lanes on the rules promotion and last three switches". This lane cuts three release patches, one switch each:

- **R5:** `claimRequired`.
- **R6:** `scopeJobWalks`, with its guard.
- **R7:** `knownDistrictsFromRecords`.

Nothing here is merged, deployed or run against any Firebase project. Emulators only. No pull request.

## Where the lane stands

### R5 is stopped: `claimRequired` changes what a student sees when their ID is not on the roster (2026-12-20)

**Found while re-pinning the PIN sign-in's tests for R5. It is a fault in code already on main, so by the lane's brief R5 stops here and the patch is not widened.**

**What a student sees today**, typing a student ID that is not on the roster (a mistyped ID, or a student their teacher has not added yet):

- with no class code: the sign-in screen opens its first-time fields and says "First time here? Enter your class code and choose a PIN." (`src/LoginScreen.jsx:100-108` opens the fields on the server's `needs-setup` answer);
- with a class code: "That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before first sign-in."

**What they would see with `claimRequired` on** (R1 and R2 on, as R5 assumes): both become "This account is not assigned to a district.", and the first-time fields never open.

**Why.** `studentSignIn` (`functions/accountsFunctions.js:465-469`) decides the request's district from the typed ID's roster record. For an ID with no roster record it decides nothing; the comment says "the sign-in refuses such an ID itself, further on". But line 483, `const stamp = await districtStampFor(request.auth)`, runs before those refusals. With `claimRequired` on, it refuses a request that has no district. The sign-in never reaches its own refusals.

**Who it touches.** Every student in the current district who mistypes their ID, and every new student not yet on the roster. A student whose roster record is stamped signs in exactly as before (measured: same calls, same answers). The Google link (`linkGoogleAccount`) still answers an ID not on the roster in today's words; only the PIN door changes.

**The failing test** is `slice-patches/r5-fault/studentIdNotOnRosterUnderClaimRequired.test.mjs`. It stands the switches in by name, so it runs, and fails, on main `e281c2f33` with every switch off as shipped. The red run is `slice-patches/r5-fault/result-on-main.txt`. It is not part of any patch.

**What a fix would be (not made here; it is not this lane's to widen):** take the stamp after the two not-on-the-roster refusals, or only where something is written. Either is a change to `functions/accountsFunctions.js` that needs its own patch, its own ledger record and its own "nothing changes with the switches off" proof.

**Also measured while here, and to be said to the operator:** with `claimRequired` on, a student whose roster record names no district cannot sign in with their PIN (refused before anything is written). So the roster backfill (readiness line 3) must be complete for `grades` before R5, as the staff records must be.

### What `claimRequired` changes, swept across every wrapped server function (2026-12-20)

Every case of the wrapped modules' proofs (12 files; each callable for nine kinds of caller, plus the triggers and jobs) was run once more with `claimRequired` on and compared with the same case with it off. The databases those proofs start from are as before any backfill: no record names a district. The rule the sweep holds, and its exceptions, are in `tests/platform/helpers/wrappedFunctionsProof.mjs` in R5's work so far.

**What does not change:**

- **A caller whose sign-in carries this district's label: nothing differs** in any callable, except three sign-in doors over a record that names no district (below).
- **Triggers and scheduled jobs: nothing differs.** A trigger on a record that names no district still runs as the current district's. A job's pass is its district's. `claimRequired` is about callers only.

**What does change, all of it a record or an account that names no district:**

1. A teacher signs in over a staff record that names no district: refused, nothing written. (The first measurement, below.)
2. A student signs in by PIN over a roster record that names no district: refused before anything is written.
3. The root administrator with no staff record, or one that names no district: refused.
4. A signed-in caller with no district label whose own record names none either: refused wherever the function asks for its district.
5. The claims tool (`scripts/backfill-district-claims.mjs`), run from a checkout that has R5, labels an account only from a record that names its district. Over records that name none it labels nobody and counts each as "could not be claimed".

**So before R5, every staff record and roster record must name its district, and every account must carry its label.** That is readiness line 3 (per collection), line 6 (accounts) and line 13 (classes and class codes).

**Observations for the lead and the audit. None is a visible change for the current district when those lines read READY. None is changed here.**

- **(O1) The refusal is at the district read, not at the door.** A caller with no label and no stamped record still gets an answer from a callable that never asks for its district, and some of those write. The wrapper marks the request "unknown district" and lets the handler run.
- **(O2) Three administrator callables write part of their work, then refuse.** `setStudentAccountStatus`, `resetPreproductionTestData` and `permanentlyDeleteStudent`, called by an administrator with no label and no stamped staff record, write before they first ask for their district. They are then refused, and the part is left written.
- **(O3) The Google link writes, then refuses, over a roster row the backfill missed.** A caller who already carries the label links a roster row that names no district: the link is written (stamped with the caller's district), then the claim, read from the row, is refused.
- **(O4) A Classroom connection whose state names no district** (begun before R1 stamped states; a state lives for minutes) is no longer completed.
- **(O5) With `refuseInactiveDistrict` also on**, a sign-in over a record that names no district is asked about the current district first, and gets that switch's refusal if the district is not active; the claim's refusal comes after.
- **(O6) The way back has an order.** With R5 on, turning R2's switches off without turning `claimRequired` off first refuses every caller with no label, and every job and trigger that asks for its district. R5 off comes before R2 off.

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
