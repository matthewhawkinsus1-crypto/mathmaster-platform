# R5-PRE: a student ID that is not on the roster is told what it is told today

**Status: GATED GREEN on this exact tree (2026-12-20, 22:53 to 23:45 UTC), with one suite that failed under load and passed alone, set out under "The gate". Delivered to audit four for an adversarial read.**

One commit on bare `main` `e281c2f33`. It turns no switch on. With every switch as shipped it changes no call, no answer and no write. It goes before R5, and stands alone: it needs none of R1 to R4.

Made on the integrator's ruling of 2026-12-20 (Question 2, answer (b)), after this lane's R5 work found the fault ([`../r5-fault/`](../r5-fault/)).

## What it is

| | |
|---|---|
| Base | `main` `e281c2f33` |
| Patch | [`R5-PRE.patch`](R5-PRE.patch), 11 files |
| sha256 of the patch | `b567fa9847b4fc3e336e00cfd4ca1678efec15c6af2cb1d588826892ecc83f28` |
| Tree after it | `dea0160e2d636d2121b34d654033525c05e51b33` |
| Commit, as this lane built it | `697340f966edc7c8007465796b135e941dde5ecc` (the id depends on who applies it; the tree is the check) |

To rebuild:

```bash
git checkout --detach e281c2f33
git am --committer-date-is-author-date slice-patches/r5-pre/R5-PRE.patch
git rev-parse HEAD^{tree}    # dea0160e2d636d2121b34d654033525c05e51b33
```

Outside tests and documents it touches three files: `functions/accountsFunctions.js` (seven lines changed or added, plus comments), `functions/lib/districtStamp.js` and `functions/shared/districtTenancy.mjs` (one new export, three lines). Nothing under `src/`, no rule, no index.

## The fault

With `claimRequired` on (release R5), a stamp refuses a request that has no district.

1. **The PIN sign-in of an ID that is not on the roster.** `studentSignIn` decides the request's district from the typed ID's roster record. An ID with no roster record leaves the request with no district. The sign-in asks for its stamp before its own refusals (`functions/accountsFunctions.js:483` on `main`), and counts wrong guesses through a second stamp (`functions/lib/auth.js:176`). So a mistyped ID, or a student not yet added, was told "This account is not assigned to a district." in place of every answer it gets today, and the first-time fields of the sign-in screen never opened.
2. **Six root-administrator callables that write before their first stamp.** An administrator whose sign-in carries no district label and whose own record names none was refused part-way, with what was already written left behind:

| Callable | Written before the refusal (lines on `main`) | Left behind |
|---|---|---|
| `setStudentAccountStatus` | linked accounts disabled `:2135`, `:2149`; sessions ended `:2159`, `:2176`; first stamp `:2183` | accounts disabled and sessions ended; roster row still active; no audit line |
| `resetPreproductionTestData` | sign-in accounts and records deleted `:2496` to `:2530`; first stamp in the audit line `:2534` | everything deleted; no audit line |
| `permanentlyDeleteStudent` | roster row marked `:2890`, records deleted from `:2901`; first stamp `:2815` | a deletion begun and refused; a rerun stops at the same place |
| `setClassStatus`, deleting | the class deleted `:1250`; first stamp in the audit line `:1251` | the class gone; no audit line |
| `setTeacherAccess` | the teacher's account disabled or enabled and its claims changed `:2220` to `:2228`; first stamp `:2231` | the account changed; staff record unchanged; no audit line |
| `setAssignmentRepairerAccess` | claims changed `:2262`, sessions ended `:2263`; first stamp `:2265` | the claim changed; staff record unchanged; no audit line |

R5's hard precondition is that every staff record, the root administrator's included, carries its district, so the second fault needs a precondition to have been missed. The first needs nothing but a mistyped ID.

## The change

- **The sign-in's stamp.** `studentSignIn` asks on the same line as before, now with `{ beforeSignIn: true }`. For a request that nothing has given a district, the refusal waits until the stamp is used. It never is: the sign-in's own refusals come first, and a sign-in that reaches the PIN write has had its district settled from its roster record.
- **The guess counter.** Such a request's wrong guesses are counted unstamped, as a first sign-in awaiting its district already has them counted. Without this, fixing the first part would have let class codes be tried against an unknown ID with no lockout.
- **The six callables.** Each asks `refuseUnissuedDistrict(request.auth, { onlyWhenClaimRequired: true })` after its own refusals and before its first write. The refusal and its words are the ones the stamp gave.

"A request that nothing has given a district" is one the wrapper began with no sign-in and no record has settled since. A sign-in naming a district the platform does not have is not one, and neither is code outside any request: both are refused exactly where they were.

Every new branch runs only with `claimRequired` on.

### Why the stamp was not moved

The integrator offered two smaller changes: take the stamp after the not-on-the-roster refusals, or only where the PIN is written. Both change something with every switch off. A caller already signed in whose label names a district the platform does not have is refused by `studentSignIn` today before anything is read, and `tests/platform/districtWrappedAccounts.test.mjs` pins it (the row "again, with the PIN"). Moved, the stamp refuses them later, or not at all. Mutation PRE-M9 is that change, and it is red there.

### Why the six callables ask only once `claimRequired` is on

Asked whenever R2 is on, the readiness lane's R2 expectations would move (an administrator whose label names an unknown district would be refused earlier). Asked only under `claimRequired`, nothing changes until R5. Checked: with R5-PRE applied over the re-cut R1 to R4 and this lane's R5, the readiness lane's test "accountsFunctions as shipped (R2 on)" is green.

## What a person in the current single district sees change

Nothing. `claimRequired` is off on `main`, and every new branch is behind it.

## Proof that nothing changes with the switches as shipped

**The same calls on `main` and on R5-PRE, everything compared.** [`signInRuns.mjs`](signInRuns.mjs) runs 84 calls under three sets of switches in whichever checkout it is run from, and writes for each the answer, the database after, the reads and writes counted, the log, the request's identity and every sign-in-account call. [`compare.py`](compare.py) compares two such files. The result is in [`compare.txt`](compare.txt):

| Switches | Runs | Differ in anything |
|---|---|---|
| every switch off | 84 | 0 |
| R1 and R2 on, `claimRequired` off | 84 | 0 |
| `claimRequired` on | 84 | 24, each one intended |

The 84 calls: the PIN sign-in 17 ways (an ID not on the roster with no code, a wrong code, the class's code; an ID with a PIN and no roster record; an ID on the roster, first time and again, right and wrong; by callers already signed in, one with an unknown district label), the Google link 3 ways, and the six administrator callables in 16 calls, each by four callers (the root administrator with no label, with this district's label, with a label naming an unknown district, and a teacher).

To run it again:

```bash
git checkout --detach e281c2f33 && node slice-patches/r5-pre/signInRuns.mjs /tmp/runs-main.json
git am --committer-date-is-author-date slice-patches/r5-pre/R5-PRE.patch && node slice-patches/r5-pre/signInRuns.mjs /tmp/runs-r5pre.json
python3 slice-patches/r5-pre/compare.py /tmp/runs-main.json /tmp/runs-r5pre.json
```

(The script is on this lane's branch, not in the patch; copy it somewhere outside the checkout first.)

**The builds.** `npm run build` exit 0, on `main` and on this patch with the same build stamp: 781 files in `dist/` each, and every file's sha256 the same. The off build is byte-identical; the patch touches nothing the browser loads. First load (`npm run check:first-load`) exit 0, "within baseline", the same on both: sign-in 133.7 KB gzip in 19 files, student home 690.5 KB in 193, teacher home 801.6 KB in 232. `npm run build:firebase` exit 0.

**The functions manifest.** `node scripts/functions-manifest.mjs --compare e281c2f33` exit 0: "272 function(s) at e281c2f33, 272 in this checkout. Every function's definition is identical."

**The switch ledger** (`npm run ledger:switches`, the patch against `main`): exit 0. 15 hunks in 3 files: (b) behind a switch that is off, 12; (c) no behaviour change, 3; none unexplained, none without a box. The record and the note are in the patch (`docs/plans/switch-ledger/notes/r5-pre-sign-in-id-not-on-roster.md`).

## Proof that it works with `claimRequired` on

- `tests/platform/studentSignInIdNotOnRoster.test.mjs` (4 tests): five tries with an ID that is not on the roster, under each set of switches: the same five answers as today, the same database after but for the counter's district; a first sign-in on the roster still stamps its PIN record; the lockout comes after eight wrong class codes as today; and all three stamps per kind of request and per set of switches (one row of fifteen changes).
- `tests/platform/adminWithoutDistrictWritesNothing.test.mjs` (25 tests): per callable, refused with nothing written; the work still done with the switch off, and with it on for an administrator of this district; the callable's own refusals first, in their own words; the case left as it is; the dry runs.
- **On this lane's stack, switches as shipped there** (`main` + the re-cut R1 to R4 + R5, tree `ebf442a0`, with R5-PRE applied over it; nothing stood in): [`as-shipped-on-stack.txt`](as-shipped-on-stack.txt). An unknown ID with no class code: "First time here? Enter your class code and choose a PIN." With a wrong code: "That class code is not valid. Ask your teacher for the current one." With the class's code: "That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before first sign-in." A student on the roster signs in.
- The fault test this lane wrote first ([`../r5-fault/`](../r5-fault/)) fails on `main` and passes on R5-PRE.

## Mutations

Each was made in the final tree, the named tests run, and the file restored. Full output: [`mutations.txt`](mutations.txt).

| Mutation | Red |
|---|---|
| M1 the sign-in asks as any writer | `studentSignInIdNotOnRoster` (2) |
| M2 the counter refused again | `studentSignInIdNotOnRoster` (3) |
| M3 an unknown district treated as none | `studentSignInIdNotOnRoster` (1), `districtWrappedAccounts` (2) |
| M4 code outside a request treated as none | `studentSignInIdNotOnRoster` (1), `districtWrappedAccounts` (2) |
| M5 the waiting refusal never comes | `studentSignInIdNotOnRoster` (1) |
| M6 the sign-in's stamp waits for every request | `studentSignInIdNotOnRoster` (1), `districtWrappedAccounts` (1) |
| M7 the PIN record not stamped | `studentSignInIdNotOnRoster` (1) |
| M8 the counter never stamped | `studentSignInIdNotOnRoster` (2) |
| M9 the stamp taken only where the PIN is written (the other fix) | `districtWrappedAccounts` (1) |
| M10 each of the six callables not asking first (six mutations) | `adminWithoutDistrictWritesNothing` (2 or 3, that callable's cases), `unissuedDistrictRefusedFirst` (1) |
| M11 asked with `claimRequired` off too | `adminWithoutDistrictWritesNothing` (6) |
| M12 the option stops every refusal | `adminWithoutDistrictWritesNothing` (13) |
| M13 asked before the callable's own refusals | `adminWithoutDistrictWritesNothing` (1), `unissuedDistrictRefusedFirst` (1) |

## The gate

All on tree `dea0160e2d636d2121b34d654033525c05e51b33`; the checkout was clean at the start and at the end of the run.

| Check | Result |
|---|---|
| `npm run lint` | exit 0; 0 errors, 696 warnings. Bare `main`: exit 0, 0 errors, 696 warnings. |
| `npm run build` | exit 0; 781 files, byte-identical to `main`'s |
| `npm run check:first-load` | exit 0, within baseline, same bytes as `main` |
| `npm run build:firebase` | exit 0 |
| functions manifest against `e281c2f33` | exit 0; 272 of 272 identical |
| `npm run ledger:switches` | exit 0; 15 hunks, none unboxed |
| platform and tools tests (`node --test tests/platform/*.test.mjs tests/tools/*.test.mjs`: the files `npm run test:platform` runs, plus `tests/tools/`, run directly and not through that script's failure explainer) | exit 0; 23,621 tests, 23,617 pass, 0 fail, 4 skipped |
| the 35 emulator suites, first run | 34 exit 0; 1,488 tests, 1,485 pass, 3 fail, all 3 in one suite |
| `test:live-challenge-launch:emulator`, run again alone | exit 0; 10 of 10 |

The four skipped platform tests skip themselves on `main` too: two need git history this clone does not have (they say so), and two run only when an emulator is up (`tests/platform/retroactiveAccommodationEmulator.test.mjs:20`).

**The one suite that failed, and why it is called green.** In the first run `test:live-challenge-launch:emulator` failed 3 of 10: two with "Finish or cancel your current Live Challenge before creating another one." and the certification report that counts them. That run had the 23,621 platform tests running beside it on the same machine; the suite is a timed one (64 students, an endurance run with jitter). Run again alone on this same tree it passed 10 of 10 (240 seconds); bare `main` alone, 10 of 10 (237 seconds). Every branch the patch adds runs only with `claimRequired` on, and it is off in that suite. It was not run under the same load on `main`, so that the failure is load and not this patch is an inference from the clean reruns, not a measurement.

The emulator suites, first run:

| Suite | Exit | Tests | Pass | Fail |
|---|---|---|---|---|
| `test:live-challenge-launch:emulator` (under load; see below) | 1 | 10 | 7 | 3 |
| `test:challenge-finish` | 0 | 664 | 664 | 0 |
| `test:demo-people-writer:emulator` | 0 | 18 | 18 | 0 |
| `test:rules` | 0 | 411 | 411 | 0 |
| `test:path-release:emulator` | 0 | 4 | 4 | 0 |
| `test:identity-repair:emulator` | 0 | 4 | 4 | 0 |
| `test:account-merge:emulator` | 0 | 7 | 7 | 0 |
| `test:district-export-purge:emulator` | 0 | 6 | 6 | 0 |
| `test:district-messaging-switches:emulator` | 0 | 14 | 14 | 0 |
| `test:district-backfill:emulator` | 0 | 11 | 11 | 0 |
| `test:district-settings-copy:emulator` | 0 | 9 | 9 | 0 |
| `test:district-backfill-undo:emulator` | 0 | 3 | 3 | 0 |
| `test:district-settings-read:emulator` | 0 | 8 | 8 | 0 |
| `test:district-readiness:emulator` | 0 | 8 | 8 | 0 |
| `test:unverified-teacher-sign-ins:emulator` | 0 | 4 | 4 | 0 |
| `test:callable-isolation:emulator` | 0 | 5 | 5 | 0 |
| `test:student-purge:emulator` | 0 | 29 | 29 | 0 |
| `test:two-district-rehearsal:emulator` | 0 | 28 | 28 | 0 |
| `test:district-jobs:emulator` | 0 | 15 | 15 | 0 |
| `test:record-district:emulator` | 0 | 13 | 13 | 0 |
| `test:district-records:emulator` | 0 | 6 | 6 | 0 |
| `test:outside-ids:emulator` | 0 | 11 | 11 | 0 |
| `test:schools:emulator` | 0 | 6 | 6 | 0 |
| `test:teacher-tokens:emulator` | 0 | 4 | 4 | 0 |
| `test:district-end-mark:emulator` | 0 | 7 | 7 | 0 |
| `test:my-path-journey:emulator` | 0 | 12 | 12 | 0 |
| `test:district-guard:emulator` | 0 | 11 | 11 | 0 |
| `test:student-deletion:emulator` | 0 | 46 | 46 | 0 |
| `test:classroom-push-drain:emulator` | 0 | 6 | 6 | 0 |
| `test:path-choice-report:emulator` | 0 | 5 | 5 | 0 |
| `test:classroom-regrade-report:emulator` | 0 | 7 | 7 | 0 |
| `test:line-graph-launch:emulator` | 0 | 4 | 4 | 0 |
| `test:warmup-reopen:emulator` | 0 | 1 | 1 | 0 |
| `test:secure-exam-auto-finalize` | 0 | 11 | 11 | 0 |
| `test:callable-boundaries:emulator` | 0 | 80 | 80 | 0 |

### NOT RUN

- The browser journeys (`npm run test:browser` and the other Playwright suites): not run. The patch changes nothing under `src/` and the built site is byte-identical.
- The CI workflow itself, and its tools job as CI runs it: not run here; the commands above are the same ones, run by hand.
- `test:live-challenge-launch:emulator` on bare `main` under the same load as the failing run: not run.
- Anything against a real Firebase project: nothing was, by rule. Emulators only.
- The patch on top of the readiness lane's newest re-cut (R4 ending `82d074fd68`, not yet gated by that lane): not run. On the re-cut of 19:10 the code applied cleanly under and over it (see below).

## Order with the re-cut R1 to R4

The code applies cleanly both under and over the readiness lane's R1 to R4 (as pushed at `8bed7d60`). Neither order is clean for `git am`, for one reason: both sides add the same switch-ledger record files (`docs/plans/switch-ledger/functions/accountsFunctions.js.json`, `functions/lib/districtStamp.js.json`, `functions/shared/districtTenancy.mjs.json`). Whichever lands second keeps both sides' entries in those three files. This lane has not edited the readiness lane's patches.

When R5-PRE is under this lane's R5, R5's own list of cases that are refused part-way (`tests/platform/districtWrappedAccounts.test.mjs`, "with claimRequired on") loses three entries, the three callables fixed here. That is a change to this lane's R5 patch at its restack.

## What is left as it is

1. **An ID with a working PIN, no roster record and no sign-in alias** is still told about its district with `claimRequired` on (`resolveCanonicalStudentId`, `functions/accountsFunctions.js:320`, writes the alias through its own stamp before the roster refusal). No writer of the platform leaves that state: a PIN is set only by a sign-in that then writes the alias; `resetStudentPasscode` needs a roster record; the student deletion removes PIN and alias together (`:3034`, `:3035`).
2. **With `claimRequired` off, an administrator whose label names a district the platform does not have** is still refused only at the stamp, part-way, in the six callables. No sign-in the platform issues carries such a label. Pinned as it is in `adminWithoutDistrictWritesNothing`.
3. **`permanentlyDeleteStudent` for a student who does not exist**, called with `claimRequired` on by an administrator with no district: "This account is not assigned to a district." where `main` says "That student account is not present in MathMaster." The not-found answer comes from inside the deletion, after its writes begin for a student who does exist, so the refusal has to come before it.
4. **`combineStudentAccounts` finishing a merge already committed** disables the retired account's sign-in again before its stamp (`:3799` to `:3814`, stamp `:3848`). It repeats what the committed merge already did. Not changed.
5. **Refusals that are caught and reported as something else**, for a caller with no district under `claimRequired`. Found by reading, not by test; not changed:
   - `ingestStudentSubmissions` (`functions/gradingFunctions.js:1117` writes progress; the refusal from `:1147` is caught at `:1148` and answered as a retryable receipt);
   - `updateTestCycleAudience` (`functions/testCycleFunctions.js:5045` adds the classes; the refusal from `:5056` is caught at `:5073` and reported per student as a server error);
   - `oauthCallback` (`functions/classroomFunctions.js:483` spends the single-use state; a refusal at `:496` is answered 403, one at `:513` as `classroomError=token_exchange_failed`). This is finding O4 of the lane file.
6. **The wider sweep.** [`sweep-static.md`](sweep-static.md) lists every handler under `functions/` that reaches a district call, with what comes before and after it. It was made by reading and by script. Its sections 0, B, C and D were read by hand; its per-file tables are script output and say UNVERIFIED where a row was not read. In that file "R1" and "R2" name two sets of switches (`requestDistrictFromAccount` on, and off), not releases. For a signed-in caller with no district under `claimRequired`, a stamp or a feature gate that sits above a callable's own validation refusals answers first. That is what R5 is for: such a caller is refused everywhere. It is listed, not changed.

## Question 4, ruled: the wrong guess is counted in a record with no district

Once `claimRequired` is on, a wrong guess against a student ID that is not on the roster is counted in a record with no district (`authThrottle/student_<ID>`), because nothing says which district a mistyped ID belongs to. The integrator ruled on 2026-12-20: count it unstamped, as written here. It is the integrator's ruling, not the owner's: nothing a person sees changes, and the lockout is kept. Three conditions came with it.

**(i) The record holds what it holds today, and expires and resets as a stamped one does.** It is written by one function whether stamped or not (`recordFailedAttempt`, `functions/lib/auth.js:174`), and holds four fields: `failures`, `windowStart`, `lockedUntil`, `updatedAt` (`:185` to `:190`). The typed ID is the document's name and nothing else of the request is kept. The stamp adds the district field to a stamped record and nothing to this one. All of the following read or remove the record by its name and never look at its district:

- the count starts again when the last window began 15 minutes ago or more (`ATTEMPT_WINDOW_MS`, `functions/lib/auth.js:36`, used at `:181`);
- eight wrong guesses lock the ID for 10 minutes (`MAX_FAILED_ATTEMPTS` `:34`, `LOCKOUT_MS` `:35`, written at `:188`, read by `checkThrottle` at `:164`);
- a sign-in that succeeds removes it (`functions/accountsFunctions.js:549`);
- a teacher's PIN reset removes it (`functions/accountsFunctions.js:650`);
- deleting the student removes it (`functions/accountsFunctions.js:3046`).

Nothing removes an old counter on a timer, stamped or not: it stays until one of the last three, and an expired one counts for nothing.

**(ii) A counted unstamped guess never becomes a district refusal for a real student of that ID.** Shown by test, in R5-PRE2 (`tests/platform/studentSignInIdNotOnRoster.test.mjs`, "a student added to the roster after guesses were counted against their ID is never refused for the unstamped counter"). Guesses are counted against an ID with `claimRequired` on; the student is then added to the roster in a class of the district; their sign-in is answered, counted, locked out and let in exactly as with every switch off. The next counted guess puts the district's stamp on the same record; a sign-in that succeeds removes it. Three mutations turn it red (R5-PRE2's M12, M13, M14). The test is in R5-PRE2 and not here because it was asked for after this patch's gate had started; it changes no code of this patch.

**(iii) A finding for the two-district stage, not fixed now.** The counter's name is the typed student ID alone (`student_<ID>`, `functions/accountsFunctions.js:470`). With two districts, guesses typed in one district against an ID could lock a student who has that ID in the other for 10 minutes. This is so today for stamped records as well; it is how the counter is keyed, and the unstamped record neither adds to it nor removes it. Student IDs would have to be told apart by district before the sign-in reads the counter.

The readiness report will count these records as `authThrottle` records without a district on its line 3. The integrator is telling the readiness lane to mark them as expected; that tool is not touched here.

## The operator's steps

R5-PRE turns nothing on, so nothing has to read READY first. It is an ordinary release of Cloud Functions. Nobody has run these.

1. **Before.** None of the district readiness lines is a precondition. The ordinary rule holds: the release is of a commit on `main` that has passed its checks.
2. **The release.**

   ```bash
   node scripts/release-firebase.mjs            # the plan; deploys nothing
   node scripts/release-firebase.mjs --execute  # the release, in AGENTS order, Hosting last
   ```

   (`AGENTS.md:246-247`; the same commands at `scripts/release-firebase.mjs:14-15`.) The plan should name Cloud Functions only.
3. **The check afterwards.**

   ```bash
   node scripts/release-firebase.mjs --whats-live
   ```

   (`AGENTS.md:313`, `scripts/release-firebase.mjs:16`.) The Functions report the released commit. Then one student PIN sign-in by a person who agrees to try it, and one mistyped ID: it is told "First time here? Enter your class code and choose a PIN.", as before.
4. **The way back.** Release the commit before it, with the same two commands from a checkout of that commit. Nothing R5-PRE writes has a new shape: with the switches as shipped it writes exactly what `main` writes.
