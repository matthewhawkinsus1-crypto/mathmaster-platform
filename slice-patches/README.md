# Release patches R5, R6 and R7 (the last three switches)

Branch `claude/lane-last-three-switches`, cut from `main` `e281c2f33`. Nothing here is merged, deployed, or run against any Firebase project. Emulators only. No pull request.

## Where this stands

> **Update, late 2026-12-20.** The integrator ruled that this lane fixes the fault itself, as its own patch on bare `main`, ahead of R5. That patch is **R5-PRE**, in [`r5-pre/`](r5-pre/README.md), with its own record. It was re-cut on 2026-12-21 after audit four's read and that re-cut is gated green (2026-12-21, 01:43 UTC). R5-PRE2, in [`r5-pre2/`](r5-pre2/README.md), follows it and is gated green too (02:44 UTC). The three candidates below are as they were when the base was the re-cut of 19:10: NOT YET GATED, and to be restacked once on R5-PRE and on the readiness lane's next re-cut. Found on that base alone, with nothing of this lane's: `test:challenge-finish` fails 348 of 661 and `test:secure-exam-auto-finalize` 11 of 11, so those two rows of the gate table are the base's own. With R5 on, `test:my-path-journey:emulator` failed 1 of 12, a missing stand-in in this lane's R5 patch, fixed locally for the restack.

**Three candidate patches are built, each one commit turning on exactly one switch. None is delivered for release.**

- **R5 (`claimRequired`) is STOPPED on a fault in code already on `main`.** With the switch on, a student who types an ID that is not on the roster is answered "This account is not assigned to a district." instead of the first-time prompt. The failing test is in `r5-fault/`. The lane's brief says to stop and not widen the patch, so the fix is not made here. The lead has been asked who fixes it.
- **R6 (`scopeJobWalks`) and R7 (`knownDistrictsFromRecords`) are stacked on R5**, as the brief orders, so they wait with it. Nothing was found against either.
- `refuseInactiveDistrict` is not turned on anywhere. What it would add is question 3 at the end.

The candidates are in `candidates/` so the work can be read and rebuilt. When the fault is fixed on `main`, each is to be re-cut on the new `main` and gated again.

## What is in this folder

| Folder | What it is |
| --- | --- |
| `candidates/` | `R5.patch`, `R6.patch`, `R7.patch`: one commit each, in order, on the base below. |
| `r5-measurement/` | The emulator measurement that settled R5's open question. |
| `r5-fault/` | The failing test for the fault, and its red runs on `main` and on the re-cut base. |
| `r5-pre/` | R5-PRE: the fix for the fault, one commit on bare `main`, with its record, proofs and the sweep. |
| `r5-pre2/` | R5-PRE2: three more callables refuse a caller with no district before they write. One commit on R5-PRE, with its record and proofs. |
| `SHA256SUMS` | sha256 of every file here. |

The earlier folders (`local-test-base/`, `r5-wip/`, `r6-wip/`, `r7-wip/`) are removed. They were built on a base this lane made for itself before the re-cut R1 to R4 existed; the branch history keeps them.

## The base

Each patch assumes the earlier switches are on:

| Patch | Assumes on |
| --- | --- |
| R5 | R1 `stampNewWrites`, `dualWriteDistrictSettings`; R2 `issueDistrictClaim`, `requestDistrictFromAccount`; R3 `BROWSER_CARRIES_DISTRICT`; R4 `QUERIES_ASK_BY_DISTRICT` |
| R6 | all of those, and R5 `claimRequired` |
| R7 | all of those, and R6 `scopeJobWalks` |

So the base is `main` `e281c2f33` with the re-cut R1 to R4 applied, exactly as the first-release lane published them (`origin/claude/lane-first-release-readiness`, `slice-patches/recut-e281c2f33/R1.patch` to `R4.patch`). This lane changed nothing in them. Rebuilt here, the four sha256 and all four trees match that lane's; the tree after R4 is `c397e955ada673d3ce7b0274efd676d5119dcef8`.

## The candidates

| Patch | Switch | sha256 of the patch file | Tree after it |
| --- | --- | --- | --- |
| `candidates/R5.patch` | `claimRequired` | `5a668b6221e4fe5829fc9b8e718a7d525d58a3828ccd799687172f38730fea5e` | `ebf442a0453e270edc4227590632fed996fae6f3` |
| `candidates/R6.patch` | `scopeJobWalks` | `32e1151e83fd0554beef7b831cc8c688371174f81711e31b4ecd1d095a886f85` | `2b4fc5cfcfa3a5809aaf34eef17de5a963e4ea4d` |
| `candidates/R7.patch` | `knownDistrictsFromRecords` | `f8b800e6fa7f331c4464197e0483f99b45ec791f1701064c819f11d89015fc11` | `697c66ec9ef4f25a1ddba09fc3f1b8bba8b05ee6` |

**To rebuild:**

```
git fetch origin claude/lane-first-release-readiness claude/lane-last-three-switches
git checkout -b rebuild e281c2f33
git show origin/claude/lane-first-release-readiness:slice-patches/recut-e281c2f33/R1.patch | git am --committer-date-is-author-date
# the same for R2.patch, R3.patch and R4.patch; then: git rev-parse HEAD^{tree}  ->  c397e955ada673d3ce7b0274efd676d5119dcef8
git show origin/claude/lane-last-three-switches:slice-patches/candidates/R5.patch | git am --committer-date-is-author-date
# the same for R6.patch and R7.patch; after each: git rev-parse HEAD^{tree}
```

Commit ids depend on who runs `git am` (the committer's name is part of a commit), so they are not given as the check. **The trees are the check**, and the sha256 of each file. All three were rebuilt this way here and matched. With this lane's own committer the commits are R5 `3ecd68d23b5e89d4d423ce49452b7b4265e97b98`, R6 `a9613de0ad2648d4df818438046ab37820beddbc`, R7 `4a92ab8cfafcb8986a617f2e1e83df4c6156089a`.

**Each patch changes one switch and nothing else in what ships.** Outside `tests/` and `docs/`, each touches one file, `functions/shared/districtTenancy.mjs`: the switch's value and comments.

| Patch | The one line | Files in all | Of them tests |
| --- | --- | --- | --- |
| R5 | `claimRequired: false` to `true` | 176 | 65 platform, 107 emulator |
| R6 | `scopeJobWalks: false` to `true` | 20 | 10 platform, 6 emulator |
| R7 | `knownDistrictsFromRecords: false` to `true` | 42 | 25 platform, 13 emulator |

Most test files change the same way: a test that measures something else, with callers or records the switch would refuse, now names the switch off (the release's own undo) and keeps every assertion as it was. No test is skipped, loosened or deleted, and no baseline file is changed.

## The gate, with numbers

Run on this lane's machine, 2026-12-20. "Base" is `e281c2f33` with the re-cut R1 to R4. **This table is not complete yet: the cells marked RUNNING are being run now, and this page is pushed again when they end.**

| Check | Base | R5 | R6 | R7 |
| --- | --- | --- | --- | --- |
| Platform and tools tests | NOT RUN by this lane (the first-release lane reports 23,658 tests, 0 fail) | 23,665 tests, 23,661 pass, 0 fail, 4 skipped, on the tree before three last small edits (the ledger entries, one sentence of the note, two lines of one test file); the run on the final tree is RUNNING | 23,667 tests, 23,663 pass, 0 fail, 4 skipped, with the same caveat; final tree RUNNING | RUNNING |
| Lint (`npm run lint`) | exit 0, 696 warnings | final tree: exit 0, the same 696 warnings | final tree: the same | final tree: the same |
| `npm run build` (same build stamp) | exit 0, 781 files | exit 0; all 781 files byte-identical to the base's | the same | RUNNING |
| First load (`npm run check:first-load`) | sign-in 133.7 KB, student home 691.3 KB, teacher home 802.4 KB gzip; within baseline | identical | identical | RUNNING |
| `npm run build:firebase` | exit 0 | exit 0 | exit 0 | RUNNING |
| Functions manifest (`node scripts/functions-manifest.mjs --compare`) | 272 functions | 272, every definition identical to the base's | the same | RUNNING |
| Switch ledger, the patch against the commit beneath it | not run | exit 0: 2 hunks, a 1, c 1 | exit 0: 4 hunks, a 1, c 3 | exit 0: 3 hunks, a 1, c 2 |
| `npm run test:rules` and the emulator suites, one at a time (35) | RUNNING for the suites that fail under R5 | RUNNING. So far `test:challenge-finish` fails 348 of 661, most with the re-cut R2's own refusal ("This student's class is not assigned to a district yet."); the base is being run to see whether these are the base's own | RUNNING | RUNNING |

The 4 skipped platform tests are skipped by this machine, not by a patch: two need a full git history (this clone is shallow) and two need `FIRESTORE_EMULATOR_HOST`.

**NOT RUN, for any patch:**

- The platform and tools tests on the base itself (only the patches were run).
- The path-admin functions manifest (its packages are not installed here).
- The CI tools job's other steps and the browser journeys (Playwright).
- The emulator suites: RUNNING, see the table.
- Any command of the operator's steps. Nothing was run against a Firebase project.
- The emulator measurement test under mutation on this base.

## R5: `claimRequired`

### The open question, settled by measurement

**Is a staff record stamped with its district where `claimRequired` is on? No.** In the emulators, with real sign-in accounts: a teacher whose staff record names no district is refused at sign-in, whether or not their sign-in already carries the district's label, and nothing is written. The record is not stamped. The same holds for the root administrator. A staff record that names its district is served, and an account without the label is given it from the record. The measurement is `r5-measurement/` (test and result), and the same test is part of the R5 patch (`tests/integration/callableBoundaries/claimRequiredStaffRecord.test.mjs`).

The status files contradicted each other because the stamp rule does have a branch that stamps under `claimRequired`. It is reached only with `issueDistrictClaim` off, which no release order has (the sixth case of that test).

**So every staff record must carry its district before R5, by the backfill, not by R5.**

### What a person in the current district sees change

**One thing, which is the fault, and it is why R5 is stopped.** A student who types an ID that is not on the roster:

- today, with no class code: the first-time fields open, "First time here? Enter your class code and choose a PIN.";
- today, with a class code: "That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before first sign-in.";
- with R5: both become "This account is not assigned to a district.", and the first-time fields never open.

`studentSignIn` (`functions/accountsFunctions.js`) asks for the request's stamp before it reaches its own two refusals for an ID with no roster record, and with `claimRequired` on that refuses a request with no district. The failing test is `r5-fault/studentIdNotOnRosterUnderClaimRequired.test.mjs`; it fails on `main` (`r5-fault/result-on-main.txt`) and on the re-cut base (`r5-fault/result-on-recut-base.txt`). The R5 patch pins nothing about this case as if it were meant.

**Apart from that, nothing**, once the readiness lines in the operator's steps read READY. Measured:

- Every case of every wrapped server function (12 proof files: each callable for nine kinds of caller, the triggers, the jobs) is run once more with the switch on and compared with the same case with it off. A caller whose sign-in carries this district's label, a caller with no sign-in, a trigger and a job: nothing differs. Each exception is named in its file, and every one is an account or record that names no district.
- A student on the roster signs in by PIN with the same calls and the same answers. On the re-cut base a student's district is their class's (R2), so this holds even for a roster record that names no district, as long as the class carries one.
- In the emulators every scheduled job, over one district with every record stamped, does what it does with every switch off.

**Also measured, for the operator, not a change for a district that is ready:**

- A teacher or administrator whose staff record names no district is refused (above).
- With R5 on, a student linking a Google account whose roster record names this district, in a class that names none, is told they are not on the roster, where before R5 they were told their class is not assigned to a district. Refused either way. Readiness line 13 (every class carries its district) rules the case out.
- The way back has an order: R5 comes off before any release that turns R2's switches off.

### Tests

- New: `tests/integration/callableBoundaries/claimRequiredStaffRecord.test.mjs` (6 cases, emulators), a fourth run of every case in the wrapped-functions proof with its rule, and "as shipped (release R5)" cases in `districtRequestDistrict`, `signInUnderClaimRequired`, `studentSignInDistrict`, `districtStamping` and others listed at the top of `tests/platform/helpers/claimNotRequired.mjs`.
- Re-pinned by name: tests that call the server as a caller with no label, over records that name no district, stand `claimRequired` in as off through that helper.

**Mutations, each run on the final tree and restored:**

| Mutation | Tests that turn red |
| --- | --- |
| The switch back off | `districtStamping` (2), `districtRequestDistrict` (2), `districtSignInClaims` (1), `signInUnderClaimRequired` (1), `studentSignInDistrict` (1), `districtClaimsBackfill` (1), `districtInactiveRefusal` (2), `sharedSettingsStep3` (2), `studentDistrictFromClass` (1), `switchLedger` (1) |
| A caller with no label is not refused | `districtStamping` (1), `districtRequestDistrict` (4), `districtFeatureGate` (1), `sharedSettingsStep3` (2) |
| A record naming no district is not refused | `districtStamping` (1), `districtRequestDistrict` (5), `districtSignInClaims` (2), `signInUnderClaimRequired` (6), `districtClaimsBackfill` (1), `districtInactiveRefusal` (2), `studentDistrictFromClass` (1), `districtWrappedAccounts` (1), `districtWrappedGrading` (1) |
| The proof's rule records nothing | `districtWrappedAccounts` (1), `districtWrappedGrading` (1) |
| A labelled caller's difference is let through | `districtWrappedAccounts` (1) |

The emulator test was not mutated on this base (it was on the earlier one: with the record refusal removed its first case fails).

### The operator's steps for R5. Nobody has run these.

Every command is quoted from `main` `e281c2f33` with its file and line. `<project-id>` and `<id>` are typed by the operator; this lane has run none of it against any Firebase project.

**Before the release: what must read READY.** From a checkout of the R5 commit:

```
node scripts/district-readiness.mjs --district <id> --project <project-id> --expect issueDistrictClaim=true --expect claimRequired=true
```

(`scripts/district-readiness.mjs:5` for the command, `:9` for `--expect`, repeatable; "Exit code 0 only when no line is NOT READY", `:16`; it writes nothing, `:19`.)

These lines must read READY, and the command must exit 0:

- **Line 1, the district's record** (`scripts/lib/districtReadiness.mjs:8`, printed at `:241`): "the record exists, is valid and is active".
- **Line 3, backfill completeness** (`scripts/lib/districtReadiness.mjs:10`), for every collection. The ones that lock a person out if left behind: `teacherDirectory` and the other staff records (a teacher whose staff record names no district is refused at sign-in, and the sign-in does not stamp it: measured, `slice-patches/r5-measurement/`), `classes` and `classJoinCodes` (a student's district is their class's since R2, so a class with none already refuses its students), and `grades`.
- **Line 6, accounts, staff and students** (`scripts/lib/districtReadiness.mjs:21`), judged because of `--expect issueDistrictClaim=true`: every sign-in account carries the district's label. Without the `--expect` this line is only NOTED and proves nothing.
- **Line 12, grades in no class** (`scripts/lib/districtReadiness.mjs:46`).
- **Line 19, roster rows not naming their class's teacher.** This line is not on `main` `e281c2f33`; the re-cut R2 adds it (in a checkout of the R5 commit: `scripts/lib/districtReadiness.mjs`, the header's entry 19). It is R2's line, and must still read READY.
- **Line 13, first links: classes and class codes** (`scripts/lib/districtReadiness.mjs:51`, printed at `:404`): "every class and class code (classes, classJoinCodes) carries a district".
- **The two judged switch lines** the `--expect`s add (`scripts/lib/districtReadiness.mjs:59`).

If any is NOT READY, stop. Accounts are labelled by the claims tool, dry run first (`scripts/backfill-district-claims.mjs:7` dry run, `:11-13` the write); it labels an account only from a record that already carries the district, so line 3 comes before line 6.

**The release.**

```
node scripts/release-firebase.mjs            # the plan; deploys nothing
node scripts/release-firebase.mjs --execute  # the release, in AGENTS order, Hosting last
```

(`AGENTS.md:246-247`; the same commands at `scripts/release-firebase.mjs:14-15`.) The plan should name Cloud Functions only: R5 changes one file the functions load (`functions/shared/districtTenancy.mjs`), nothing under `src/`, no rule and no index.

**The check afterwards.**

```
node scripts/release-firebase.mjs --whats-live
```

(`AGENTS.md:313`, `scripts/release-firebase.mjs:16`.) Then the readiness report again, the same command: every line above still READY. Then one real sign-in of each kind by a person who agrees to try it: a teacher with Google, a student with a PIN, a student with Google. A refusal reads "This account is not assigned to a district."; if anyone sees it, take the way back first and look afterwards.

**The way back.** A release of the commit before R5 (`claimRequired: false`), by the same two release commands. A caller and a record with no district are the current district's again; R5 writes nothing, so there is nothing to undo in the data. Order matters: R5 comes off BEFORE any release that turns R2's switches off. With `requestDistrictFromAccount` off and `claimRequired` on, a scheduled job has no district to be asked for, and fails (measured in `tests/integration/districtJobs/`, whose "before R2" runs name `claimRequired` off for that reason).

## R6: `scopeJobWalks`

### The guard

The R6 guard is already on `main` `e281c2f33` (`jobWalksReadiness`, `functions/shared/districtTenancy.mjs`; the readiness report's line 9), so it is not re-cut. It refuses the switch unless `stampNewWrites`, `issueDistrictClaim`, `requestDistrictFromAccount` and the browser's `BROWSER_CARRIES_DISTRICT` are on and every walked collection counts zero records without a district. It does not ask for `claimRequired`. `tests/platform/districtJobWalksSwitch.test.mjs` holds each of those, and the emulator test `tests/integration/districtJobs/districtJobs.test.mjs` holds it against the switches as shipped.

### What a person in the current district sees change

**Nothing**, once the readiness lines in the operator's steps read READY. Measured:

- Every case of every wrapped server function is run twice more over its own database with every record stamped: the walks not scoped, then scoped. Nothing differs in any case (answer, database, log, outside calls, sign-in accounts, requests, reads and writes). No file names an exception.
- In the emulators, over one district with every record stamped, every scheduled job's one pass changes exactly the records it changes with the walks not scoped, makes the same outside calls, and asks the same queries with its own district added.

**What it costs if a record has no district:** a walked record that names no district is found by no job. It is not finalized, archived or expired. That is what the guard and readiness lines 9 and 11 are for. Three emulator test files write such records themselves; they name the switch off, as the undo.

### Tests

- New: two more runs of every case in the wrapped-functions proof; "as shipped (R6)" cases in `districtJobWalksSwitch`, `districtStamping`, `jobWalkScope` and the emulator jobs test.

**Mutations, each run on the final tree and restored:**

| Mutation | Tests that turn red |
| --- | --- |
| The switch back off | `districtStamping` (1), `jobWalkScope` (1), `districtJobWalksSwitch` (1), `switchLedger` (1) |
| The proof's database is not stamped | `districtWrappedEntry` (1), `districtWrappedDiscipline` (1): a scoped job finds nothing |
| The scope is never applied | `jobWalkScope` (4). The wrapped proof stays green: it compares scoped with unscoped, so it cannot see this. The emulator jobs test asserts that a where on the district was really asked. |
| A walked collection dropped from the guard's list | `districtJobWalksSwitch` (4) |

### The operator's steps for R6. Nobody has run these.

Every command is quoted from `main` `e281c2f33` with its file and line. `<project-id>` and `<id>` are typed by the operator; this lane has run none of it against any Firebase project.

**Before the release: what must read READY.** From a checkout of the R6 commit, so the report judges R6's own switches:

```
node scripts/district-readiness.mjs --district <id> --project <project-id> --expect scopeJobWalks=true
```

(`scripts/district-readiness.mjs:5` for the command, `:9` for `--expect`; "Exit code 0 only when no line is NOT READY", `:16`. It writes nothing, `:19`.)

These lines must read READY, and the command must exit 0:

- **Line 3, backfill completeness** (`scripts/lib/districtReadiness.mjs:10`): every record carries its district. A scoped walk asks for its district's records by a where, so a walked record with no district is found by no job.
- **Line 9, the scheduled jobs** (`scripts/lib/districtReadiness.mjs:30`, printed at `:352`): "the switches' rule for the scheduled jobs holds". This is the R6 guard. It refuses the switch unless `stampNewWrites`, `issueDistrictClaim`, `requestDistrictFromAccount` and the browser's `BROWSER_CARRIES_DISTRICT` are on and every walked collection counts zero records without a district.
- **Line 10, records no pass walks** (`scripts/lib/districtReadiness.mjs:37`): no walked record is stamped with an unknown district or one in another letter case.
- **Line 11, records stamped in time** (`scripts/lib/districtReadiness.mjs:43`, printed at `:377`): "no record in a walked collection has gone without a known district past its job's period".
- **The judged switch line** that `--expect scopeJobWalks=true` adds (`scripts/lib/districtReadiness.mjs:59`): the checkout really has the switch on.

If any of these is NOT READY, stop. Do not release.

**The release.**

```
node scripts/release-firebase.mjs            # the plan; deploys nothing
node scripts/release-firebase.mjs --execute  # the release, in AGENTS order, Hosting last
```

(`AGENTS.md:246-247`; the same two commands at `scripts/release-firebase.mjs:14-15`.) The plan should name Cloud Functions only: R6 changes one file the functions load (`functions/shared/districtTenancy.mjs`) and nothing under `src/`, no rule and no index.

**The check afterwards.**

```
node scripts/release-firebase.mjs --whats-live
```

(`AGENTS.md:313`, `scripts/release-firebase.mjs:16`: which commit Hosting and the Functions run.) Then the readiness report again, the same command as above: lines 9 and 11 must still read READY. Line 11 is the one that moves after the release: it counts a walked record that has gone longer than its job's period without a district, which under R6 is a record no job will act on. Run it again after one school day.

**The way back.** A release of the commit before R6 (R6 reverted: `scopeJobWalks: false`), by the same two release commands. With the switch off every walk is the unscoped one again; R6 writes nothing that has to be undone (it changes which records a job reads, not what it writes). The release tool's own report lists its rollback steps (`AGENTS.md:294-297`).

## R7: `knownDistrictsFromRecords`

### What the switch does

1. Before each wrapped request the server reads the district records marked active, and keeps the answer one minute per server instance: one query, and for the current district's active record two more documents. A district whose record is active and valid is known. A district in the program's own list keeps the list's profile whatever its record says.
2. A scheduled job that is told no list runs once for every district whose record is active and valid. **If the current district has no such record, or the records cannot be read, the job's run fails and no pass runs.**

### What a person in the current district sees change

**Nothing**, once the current district's own record is active and valid (readiness line 1). Measured:

- Every case of every wrapped server function is run twice more, the district's record active: the districts from the list, then from the records. The answer, the database after, the outside calls, the sign-in accounts and the writes are the same in every case. The only difference allowed is the switch's own reading of the records before the request begins: at most three reads.
- The PIN sign-in, call by call: the same calls and answers as R5 shipped, after that reading.
- In the emulators, over one district with its record active, every scheduled job asks the records once, before its pass, and its one pass asks and changes exactly what it did as R6 shipped.

**What is different and is not seen by a person:**

- **Cost.** Each server instance reads the district records once a minute while it serves requests.
- **A call refused for who the caller is** (signed out, wrong role) used to touch nothing. On an instance that has not read the records in the last minute, that one query now comes before the refusal. It is the same whatever the request names, and the answer is the same refusal.
- **A scheduled job behind a feature switch that is off** asks the records before it checks its own switch. It then does nothing, as before.
- **With the database down**, a scheduled job fails at that first read with the same error as before, and logs "the list of districts could not be read; nothing was done". A callable or trigger is not stopped: the read fails, is logged as a warning, and the request goes on.
- **The demo-people tool** (`scripts/write-demo-people.mjs`) refused on this checkout's switches until now. With R5, R6 and R7 on it no longer refuses for a switch; its dry run still writes nothing.

**What it costs if the current district's record is missing:** every scheduled job fails, every run, with "No active, valid district record for <id>, of the program's own list; no district's pass was run." Requests are still served.

**What it turns on for another district:** a record written for another district is inert until this switch is on. With R7, an active, valid record for another district makes that district live: its sign-ins are accepted and every job runs a pass for it. Readiness line 2 must be read before the release.

### What `refuseInactiveDistrict` would add (not turned on; question 3)

With it on, a district whose record says it is not active (being set up, suspended, ended) is refused: at sign-in, before any label is set, and at every request, with "Your district cannot use MathMaster right now. Please contact your school." A district with no record, or a record that is not valid, is not refused by it. R7 lets a record switch a district on; this switch lets a record switch a district off. It is the only switch of the set that could lock out the current district by a change to one document.

### Tests

- New: two more runs of every case in the wrapped-functions proof with their rule; "as shipped (release R7)" cases in `districtKnownFromRecords`, `districtRequest`, `districtRequestDistrict`, `studentSignInDistrict`, `districtFeatureGate`, `districtInactiveRefusal`, `districtJobWalksSwitch`, `districtStamping`; in the emulators, "as shipped (R7)" in the jobs test and in `refusedBeforeReading`.
- Re-pinned by name: tests that run a job or a request with no district record stand the switch in as off (`tests/platform/helpers/districtsFromTheList.mjs`).

**Mutations, each run on the final tree and restored:**

| Mutation | Tests that turn red |
| --- | --- |
| The switch back off | `districtStamping` (1), `districtKnownFromRecords` (3), `districtRequest` (1), `districtRequestDistrict` (2), `districtJobWalksSwitch` (1), `jobWalkScope` (1), `switchLedger` (1), `studentSignInDistrict` (1), `sharedSettingsStep3` (1), `districtInactiveRefusal` (1), `districtFeatureGate` (1) |
| The wrapper never reads the records | `districtKnownFromRecords` (4), `studentSignInDistrict` (1), `sharedSettingsStep3` (1), `districtInactiveRefusal` (1) |
| A missing record does not fail the job | `districtRequest` (3), `districtRequestDistrict` (1) |
| A job keeps to the current district | `districtRequest` (5), `districtRequestDistrict` (1), `districtWrappedGrading` (1), `districtWrappedClassroom` (1) |
| The proof's rule records nothing | `districtWrappedGrading` (1), `districtWrappedClassroom` (1) |
| A record's profile replaces the list's | `districtKnownFromRecords` (1), `districtFeatureGate` (2) |

### The operator's steps for R7. Nobody has run these.

Every command is quoted from `main` `e281c2f33` with its file and line. `<project-id>` and `<id>` are typed by the operator; this lane has run none of it against any Firebase project.

**What the switch does on the day it goes on.** Two things, for the district that is live today:

1. Every scheduled job asks the database which districts are active before it runs. If the current district's own record is missing, or not marked active, or not valid, EVERY scheduled job fails, every run, until that is put right (`functions/lib/districtRequest.js`, `currentDistrictOnly`).
2. A second district's record, if one has been written, stops being inert. The record tool says so itself: "A record written from a file is INERT until DISTRICT_TENANCY.knownDistrictsFromRecords is on" (`scripts/write-district-record.mjs:25`). With R7 on, an active, valid record for another district means its sign-ins are accepted and every job runs a pass for it.

**Before the release: what must read READY.** From a checkout of the R7 commit:

```
node scripts/district-readiness.mjs --district <id> --project <project-id> --expect knownDistrictsFromRecords=true
```

(`scripts/district-readiness.mjs:5`, `:9`; exit 0 only when no line is NOT READY, `:16`; it writes nothing, `:19`.)

- **Line 1, the district's record** (`scripts/lib/districtReadiness.mjs:8`, printed at `:241`): "the record exists, is valid and is active". This is the line that keeps the jobs running.
- **Line 2, other districts' records** (`scripts/lib/districtReadiness.mjs:9`, printed at `:244`): "no other district has a record". If it lists another record, stop and take it to the owner: R7 makes that district live.
- **Line 8, known to the server** (`scripts/lib/districtReadiness.mjs:24`, printed at `:335`): "a sign-in labelled with this district is accepted by the server (this checkout's code)".
- **Line 9, the scheduled jobs** (`scripts/lib/districtReadiness.mjs:30`, printed at `:352`). With this switch on, a district of the program's own list without an active, valid record makes it NOT READY: "every scheduled job's run would fail" (`:33-36`).
- **Lines 3, 10 and 11** as for R6.
- **The judged switch line** that `--expect knownDistrictsFromRecords=true` adds (`scripts/lib/districtReadiness.mjs:59`).

**The release, and the check afterwards.** The same commands as R5 and R6 (`AGENTS.md:246-247`, `:313`). The plan should name Cloud Functions only. Afterwards: the readiness report again; and the next run of any scheduled job in the Functions log. A failed run says "No active, valid district record for <id>, of the program's own list; no district's pass was run."; if that appears, take the way back first.

**The way back.** A release of the commit before R7 (`knownDistrictsFromRecords: false`): the server knows a district only from the program's own list again, reads no record, and every job runs for the current district alone. R7 writes nothing.

## Questions

**For the lead**

2. **Who fixes `studentSignIn`?** R5 cannot ship while an ID that is not on the roster gets the wrong answer. The fix is small (take the stamp after the two not-on-the-roster refusals, or only where something is written), but it is a change to `functions/accountsFunctions.js` on `main`, with its own ledger record and its own proof that nothing changes with the switches off. **Recommendation:** its own small patch on `main`, before R5, by whichever lane owns the sign-in; then this lane re-cuts R5, R6 and R7 on it. This lane will not touch that file unless told to.

**For the owner**

3. **Should a district's record be able to switch that district off (`refuseInactiveDistrict`)?** Today nothing reads a district's status to refuse anyone. With this switch, marking a district's record "suspended" or "ended" locks out every teacher and student of that district at their next request. That is the tool for ending a district's use. It is also a way to lock out the current district by mistake, with one edit to one document. **Recommendation:** not now. Leave it off through R7. Turn it on in its own release, after R7 has run for a while, in the same release that checks the current district's record reads active, and only when there is a second district that might need to be ended.
