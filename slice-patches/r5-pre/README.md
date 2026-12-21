# R5-PRE: a student ID that is not on the roster is told what it is told today

**Status: RE-CUT on 2026-12-21 after audit four's read, and GATED GREEN on the new tree (`2beccb705a80e4b2237d5fb43316962082a0c9ce`, sha256 `babf5879…2fd9`); audit four read it by delta: TAKE, nothing owed (its row `ee30a89ee`). The first cut (tree `dea0160e…`, sha256 `b567fa98…`) was gated green and delivered; audit four returned it TAKE WITH CHANGES; the integrator ruled the change, set out under "The re-cut".**

One commit on bare `main` `e281c2f33`. It turns no switch on. With every switch as shipped it changes no call, no answer and no write. It goes before R5, and stands alone: it needs none of R1 to R4.

Made on the integrator's ruling of 2026-12-20 (Question 2, answer (b)), after this lane's R5 work found the fault ([`../r5-fault/`](../r5-fault/)).

## What it is

| | |
|---|---|
| Base | `main` `e281c2f33` |
| Patch | [`R5-PRE.patch`](R5-PRE.patch), 11 files |
| sha256 of the patch | `babf587968f2fd4beb2dbd7fbfcbcfe09c26bcad56da2bfef1983e6e965c2fd9` |
| Tree after it | `2beccb705a80e4b2237d5fb43316962082a0c9ce` |
| Commit, as this lane built it | `0cec88bcb23e1493a63121b43e0d4db330c63101` (the id depends on who applies it; the tree is the check) |

To rebuild:

```bash
git checkout --detach e281c2f33
git am --committer-date-is-author-date slice-patches/r5-pre/R5-PRE.patch
git rev-parse HEAD^{tree}    # 2beccb705a80e4b2237d5fb43316962082a0c9ce
```

Outside tests and documents it touches three files: `functions/accountsFunctions.js` (seven lines changed or added, plus comments), `functions/lib/districtStamp.js` and `functions/shared/districtTenancy.mjs` (one new export, three lines). Nothing under `src/`, no rule, no index.

## The re-cut (2026-12-21)

Audit four found a pair of switch settings the first cut's proof did not cover: `claimRequired` on with `requestDistrictFromAccount` off. A PIN sign-in has no sign-in behind it, and with `requestDistrictFromAccount` off nothing settles its district from the roster record. So the first cut's "refuse only when the stamp is used" reached every PIN sign-in there, not only an ID with no roster record: a student on the roster with a PIN was signed in, and a wrong PIN was answered and counted, where `main` refuses both with "This account is not assigned to a district." Reproduced here ([`pairProbe.mjs`](pairProbe.mjs)): 12 of 84 calls differed from `main` in each of two such settings.

The integrator ruled: narrow it. The waiting refusal and the unstamped counter now apply only when `requestDistrictFromAccount` is on as well (one condition, `functions/lib/districtStamp.js`, `requestHasNoDistrictYet`). In the pair, this patch is `main` exactly: 0 of 84 differ in each setting. A fifth test pins it, and the first cut's code turns that test red (M14).

The pair is an operator's fault and not a release: `claimRequired` is never on while `requestDistrictFromAccount` is off. R5 goes on after R2, and comes off before R2 on the way back; R5's operator steps say so, and its readiness command names `requestDistrictFromAccount=true` as expected so that the report's line 5 judges it. **A gap, named and not patched here:** the readiness report on `main` has no line of its own that reads NOT READY for "`claimRequired` on while `requestDistrictFromAccount` is off". Its line 9 (`jobWalksReadiness`, `functions/shared/districtTenancy.mjs:155`) judges `scopeJobWalks` against `requestDistrictFromAccount`, not `claimRequired`. The integrator has been told; the tool is the readiness lane's.

Audit four's second point (the commit message's last line) was withdrawn by the integrator: this lane's commits end with only their session link.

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

**The same calls on `main` and on R5-PRE, everything compared.** [`signInRuns.mjs`](signInRuns.mjs) runs 84 calls under five sets of switches in whichever checkout it is run from, and writes for each the answer, the database after, the reads and writes counted, the log, the request's identity and every sign-in-account call. [`compare.py`](compare.py) compares two such files. The result is in [`compare.txt`](compare.txt):

| Switches | Runs | Differ in anything |
|---|---|---|
| every switch off | 84 | 0 |
| R1 and R2 on, `claimRequired` off | 84 | 0 |
| `claimRequired` on, with R1 and R2 on | 84 | 24, each one intended |
| `claimRequired` on alone (a pair no release reaches) | 84 | 0 |
| `claimRequired` on with R1 on and `requestDistrictFromAccount` off (the same pair) | 84 | 0 |

420 runs in all, 396 identical in everything.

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

- `tests/platform/studentSignInIdNotOnRoster.test.mjs` (5 tests; the fifth holds the pair `claimRequired` on with `requestDistrictFromAccount` off: six PIN sign-ins, each refused when it asks for its stamp, nothing written, no guess counted, no account touched): five tries with an ID that is not on the roster, under each set of switches: the same five answers as today, the same database after but for the counter's district; a first sign-in on the roster still stamps its PIN record; the lockout comes after eight wrong class codes as today; and all three stamps per kind of request and per set of switches (one row of fifteen changes).
- `tests/platform/adminWithoutDistrictWritesNothing.test.mjs` (25 tests): per callable, refused with nothing written; the work still done with the switch off, and with it on for an administrator of this district; the callable's own refusals first, in their own words; the case left as it is; the dry runs.
- **On this lane's stack, switches as shipped there** (`main` + the re-cut R1 to R4 + R5, tree `ebf442a0`, with R5-PRE applied over it; nothing stood in): [`as-shipped-on-stack.txt`](as-shipped-on-stack.txt). An unknown ID with no class code: "First time here? Enter your class code and choose a PIN." With a wrong code: "That class code is not valid. Ask your teacher for the current one." With the class's code: "That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before first sign-in." A student on the roster signs in.
- The fault test this lane wrote first ([`../r5-fault/`](../r5-fault/)) fails on `main` and passes on R5-PRE (run again on the re-cut's code: passes).
- The on-stack run above was made with the first cut. The re-cut differs from it only where `requestDistrictFromAccount` is off, and it is on in that stack; it will be run again when R5 is restacked.

## Mutations

Each was made in the tree, the named tests run, and the file restored. Full output: [`mutations.txt`](mutations.txt). M1 to M13 (eighteen mutations) were run on the first cut. The re-cut differs from it in one condition of one line, so the two that mutate that line (M3, M4) were run again on the re-cut and are red in `studentSignInIdNotOnRoster`, and M14 is new. M3 on the re-cut is no longer red in `districtWrappedAccounts` (it was, twice, on the first cut); the likely reason, not checked case by case, is that those cases run with `requestDistrictFromAccount` off, where the narrowed code never waits. The other sixteen were not run again.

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
| M14 the narrowing removed: the refusal waits with `requestDistrictFromAccount` off too (the first cut) | `studentSignInIdNotOnRoster` (1) |

## The gate

Run on the re-cut's tree `2beccb705a80e4b2237d5fb43316962082a0c9ce`, 2026-12-21, 00:37 to 01:43 UTC, one thing at a time (the platform and tools tests, lint, both builds, the manifest, then the emulator suites with nothing else running). The worktree's head and tree were the same at the end as at the start, with nothing uncommitted.

| Check | Result |
|---|---|
| Platform and tools tests (`node --test tests/platform/*.test.mjs tests/tools/*.test.mjs`; `npm run test:platform` runs the same platform files through `scripts/explain-test-failures.mjs`) | 23,622 tests: 23,618 pass, 0 fail, 4 skipped (two need the emulators, two need git history) |
| Lint (`npm run lint`) | exit 0, 0 errors, 696 warnings; bare `main`: the same |
| `npm run build` | exit 0; 781 files in `dist`, every sha256 the same as `main`'s built with the same build stamp (0 lines differ) |
| First load (`npm run check:first-load`) | exit 0, within baseline: sign-in 133.7 KB in 19 files, student home 690.5 KB in 193, teacher home 801.6 KB in 232; the same as `main` |
| `npm run build:firebase` | exit 0 |
| Functions manifest against `e281c2f33` | 272 functions on both, every definition identical |
| Switch ledger (`npm run ledger:switches`) | exit 0: 15 hunks, (b) 12, (c) 3, none unexplained, none without a box |
| The 35 emulator suites of `.github/workflows/full-platform-suite.yml`, one at a time | 35 of 35 exit 0; 1,488 tests, 1,488 pass, 0 fail. Among them `test:rules` 411 of 411, `test:challenge-finish` 664 of 664, `test:callable-boundaries:emulator` 80 of 80, `test:callable-isolation:emulator` 5 of 5, `test:live-challenge-launch:emulator` 10 of 10 |
| The 420-run comparison with `main` | as under "The re-cut" |
| Mutations | 3 run on this tree, all red (the narrowing removed, and the two the narrowing could have affected). The other 16 were run on the first cut and not again; the code they mutate is the same in both cuts |

The first cut's gate, for the record (tree `dea0160e…`): platform and tools tests 23,621 with 0 failing and 4 skipped; lint 0 errors, 696 warnings, as `main`; the build's 781 files byte-identical to `main`'s; first load unchanged; the manifest 272 of 272 identical; 35 emulator suites, of which `test:live-challenge-launch:emulator` failed 3 of 10 beside the platform tests and passed 10 of 10 alone, on that tree and on bare `main`. Audit four ran it alone as well: 10 of 10. On the re-cut, run with nothing beside it, it passed 10 of 10 the first time.

### NOT RUN

- Sixteen of the nineteen mutations on the re-cut's tree (run on the first cut only).
- The browser journeys.
- The CI workflow itself.
- Anything against a real Firebase project (emulators only, by rule).
- The whole gate with this patch over the readiness lane's R1 to R4. That lane's R2 is changing again (its message of 2026-12-21); the combination is gated at this lane's restack of R5, on that lane's final heads.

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
