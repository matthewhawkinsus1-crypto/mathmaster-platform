STATE (2026-12-22, 12:10 UTC). **R6 is GATED GREEN on the new claims tip `630dbeb6`, cut before R5**: `slice-patches/r6-on-630dbeb6/R6.patch`, sha256 `8f05990b7914b2e99f8af89dd46d7e58a444a166dd8819a6d2e6e6f7f092d4cd`, tree `4277120e9a69885a79aabafcb649415ab9f37834`. Platform and tools 24,138 of 24,142 pass, 0 fail, 4 skipped; lint 700 as the base; build byte-identical (783 files); 277 functions identical; ledger against its parent exit 0; all 38 emulator suites exit 0, 1,564 of 1,564 (the run was stopped at the machine's two-hour limit with 34 done and the last four were then run; none failed). Four mutations red. It must not be merged without R1 to R4. Sent to audit four as a delta and to the lead. The old-order R7 gate also finished green (1,569 of 1,569), so R7 was sound there. **R6-T's gate is running; R5 and R7 follow, one at a time, NOT YET GATED.**

STATE (2026-12-22, 09:30 UTC). **The lead's word is given: the new claims tip is `630dbeb6e4e1ddaf59cb32d6a12ba9ff9cbc18e7` (tree `8a1d95f57ca5…`, on `main` `d9b7ad8b57e4`; R5-PRE3 and R5-PRE4 are inside it).** The four are re-cut on it locally in the calendar's order, **NONE YET GATED, none pushed as a patch**: R6 (tree `4277120e…`, 23 files, one shipped file), R6-T (tree `e979f806…`, tests only), R5 (tree `5f6488ae…`, 166 files, one shipped file), R7 (tree `e36528a2…`, 48 files, one shipped file). Each one's ledger against its parent exits 0, and the unit files of each one's subject pass. What changed in the re-cut is tests and notes only: R6's test stand-ins no longer lean on R5's helper; R5 then brings them to what they were. Gates run one at a time, R6 first, as soon as the old R7 gate frees the emulators; each patch is delivered after its own gate.

STATE (2026-12-22, 09:20 UTC). **The lead's ruling on order: the calendar's.** On the lead's word for the new claims tip (`630dbeb6e4e1`, not yet given; nothing is started on it before): R6 re-cut on the R4-and-claims tip without R5, then R6-T, then R5 re-cut on R6-T, then R7; one full gate per patch; each record says what it must not be merged without (R5: also the rules promotion live and the flag). Audit four agrees and reads R6 and R5 as deltas; on R6 it has closed the index check and the line 11 step (rows `96a8d5804`, `8cff231c1`), and only R6-T is owed. First school day with students: "Wednesday 6 January by the app's calendar" until the owner answers the lead. R7's gate on the old order is still finishing.

STATE (2026-12-22, 09:25 UTC). **The lead's ruling on sequencing: no more full gates on the old claims tip.** R7's present gate finishes (it says R7 is sound). On the lead's next claims tip (not started until the lead's word), once: R5, R6, R6-T (its own tests-only commit), R7, one full gate per tip, R6-T and R7 to audit four as deltas. Until then: R6-T's focused checks and mutations only, and R6's and R7's operator steps written as final. R6's index check now names the seven indexes exactly as `firestore.indexes.json` declares them, with the job each serves; which release first deployed them is not known from the repo (they came into the file in `7a5d4732`, #778).

STATE (2026-12-22, 09:15 UTC). **Audit four on R6: TAKE WITH CHANGES (row `72586b2b7`); the switch is right, three items owed, none changes what ships.** (1) The operator's steps now carry the index check (seven composite indexes read as Enabled before the release; FAILED_PRECONDITION read in the jobs' logs after; the Classroom link walk confirmed on the real project): done in `slice-patches/README.md`. (2) and (3) are tests: **R6-T**, one tests-only commit on R6 (`tests/platform/jobWalkIndexes.test.mjs`, `tests/platform/answerHistoryReductionScoped.test.mjs`, one more case in the reduction's emulator file), six mutations red on the unit files, **NOT YET GATED**. The record now says 14 of the 16 scheduled jobs are in the district-jobs suite. R7's gate on R6 (tree `b07ea99f…`) is finishing; R7 is then re-parented on R6-T and gated there. Order of gates: R6-T on R6, then R7 on R6-T.

STATE (2026-12-22, 07:50 UTC). **R6 is GATED GREEN on R5 and delivered to audit four and the lead**: base tree `23cc8ecc…` (the lead's tip `7d8dd99b` + R5-PRE3 + R5-PRE4 + R5), patch sha256 `491adfd0…c1c0`, tree `7d350a40…`. Platform 24,078 of 24,082 pass, 0 fail, 4 skipped; lint 699 = parent; builds byte-identical; 277 functions identical; ledger against the parent exit 0; 38 emulator suites 1,566 of 1,566; four mutations red. Its Sunday 10 January step is written as the owner's Q145 option a. Record: `slice-patches/README.md`, "R6 on the claims tip". R5: audit four TAKE, nothing owed (row `4a5ee194e`); with R6's gate green it can go to the owner (the lead's ruling). **R7 is next: NOT YET GATED** (restacked on R6; its gate starts now). The lead's next tip is still to come; the three cuts are re-applied on it once.

STATE (2026-12-22, 05:10 UTC). **R5 is GATED GREEN on the lead's tip** and delivered to audit four and the lead: `claude/pr-district-claims` `7d8dd99b` + R5-PRE3 + R5-PRE4 (base tree `bcae2adf…`), patch sha256 `dc29750d…f50f`, tree `23cc8ecc…`. Platform 24,076 of 24,080 pass, 0 fail, 4 skipped; lint 699 = parent; builds byte-identical; 277 functions identical; ledger against the parent exit 0; 38 emulator suites 1,564 of 1,564; five mutations red. Record: `slice-patches/README.md`, "R5 on the claims tip". **R6 is next: NOT YET GATED** (its gate starts now, on this R5). R7 after it. R5 goes to the owner only after R6's gate. `main` is `d9b7ad8b`; the lead's next tip is still to come, and the three cuts are re-applied on it once.

STATE (2026-12-22, 03:35 UTC). **R5, R6, R7 are restacked on the lead's tip, NOT YET GATED.** The stack: `claude/pr-district-claims` `7d8dd99b` (R1 to R4 beneath) + R5-PRE3 + R5-PRE4 (sha256 `7f6e4a59…`), tree `bcae2adf…`, then R5, R6, R7. R5's first gate there: 38 emulator suites 1,564 of 1,564, builds byte-identical to the parent, ledger against the parent exit 0, **platform 29 failing**: three test files that came to `main` after R5 was cut, callers with no district label (`slice-patches/r5-on-claims-tip/first-gate-29-failures.txt`; none a product fault). Re-pinned by tests only; the full gate is running again (the container restarted mid-run at 03:28 and it was started over). R5-PRE3 and R5-PRE4 are both on `main` (#876, #882). The weekly Path job's second run is measured (`slice-patches/r6-q107-measurement/`); the owner approved the by-hand run on Sunday 10 January with the measured exception known (Q136), to be written into R6's operator step as final. Another round onto `main` is coming from the lead; the cuts are re-applied on it once.

STATE (2026-12-22, 01:40 UTC). **R5-PRE4: audit four TAKE, nothing owed (row `4674e8525`), on tree `7b095c9f…` (`fadc4f06`) and `a5f9f74e…` (`68a1347a`).** It is with the lead for the owner. R5, R6, R7 wait for the lead's final claims tip.

STATE (2026-12-22, 01:35 UTC). **R5-PRE4, re-cut with the one test audit four asked for (its row `2a8c64466`, TAKE WITH CHANGES), is GATED GREEN on `main` `fadc4f06` and sent back to audit four and the lead**: sha256 `7f6e4a59…03fa`, tree `7b095c9f…`; platform and tools 23,999 with 0 failing, lint as `main`, builds byte-identical, manifest identical, ledger exit 0, 38 emulator suites 1,528 of 1,528, eleven mutations red. On `main` `68a1347a` (moved during the gate): applies unchanged, tree `a5f9f74e…`, ledger exit 0. R5, R6, R7 wait for the lead's final claims tip.

STATE (2026-12-22, 00:25 UTC). **R5-PRE3 is ON `main`** (#876; `main` is `fadc4f06`). R5-PRE4 applies unchanged there, tree `33acaf3b…`: ledger exit 0, messaging 17/17, deletion 47/47, purge 29/29, bonus 3/3 (the two patches together; full gate not repeated). It waits for audit four's verdict. R5, R6, R7 wait for the lead's final claims tip.

STATE (2026-12-21, 23:10 UTC). **R5-PRE4 (re-cut) is GATED GREEN on `main` `8edb9854` and delivered to audit four and the lead** (`slice-patches/r5-pre4/`, sha256 `88de7535…128b`, tree `e4e34714…`): platform and tools 23,990 with 0 failing, lint 699 warnings as `main`, builds byte-identical, manifest 277 identical, ledger exit 0, 38 emulator suites 1,527 of 1,527, ten mutations red. R5, R6, R7 wait for the lead's final claims tip.

STATE (2026-12-21, 22:15 UTC). **R5-PRE4's first cut FAILED its full gate and is withdrawn; a re-cut is NOT YET GATED, its full gate running on `main` `8edb9854`** (`slice-patches/r5-pre4/`, sha256 `88de7535…128b`, tree `e4e34714…`). The first cut built the bonus's stamp inside `functions/shared/latePassBonus.mjs`, which two cases of `tests/platform/districtStamping.test.mjs` forbid; I had not run that file. The re-cut leaves the stamp line as `main` has it: the script starts the run inside the district's pass (as the messaging tool does) and the library refuses a run that names a district it is not running as. Ten mutations red; ledger exit 0. The gate's other 19 failures were this machine's (`pdfjs-dist`, new with #862, was not installed where the gate ran; installed now from `main`'s lock file). **R5-PRE3: audit four TAKE, nothing owed (row `eb1bc0c7f`); the integrator opened it as #876.** Owner's answer Q107, to write into R6's operator steps: the weekly Path grades job is run once by hand against the made-up class on Sunday 10 January 2027, then Monday 11 January's scheduled run is read before school. R5, R6, R7 wait for the lead's final claims tip.

STATE (2026-12-21, 21:00 UTC). **`main` is `09b0271d` (#862 merged); the lead named it the main for R5-PRE3 and R5-PRE4.** Both apply unchanged: PRE3 tree `9ad569fd…` (ledger exit 0, deletion 47/47, purge 29/29), PRE4 tree `86fdd8a4…` (ledger exit 0, messaging 17/17, bonus 3/3). **PRE4's full gate is running on `09b0271d`; PRE4 is NOT YET GATED.** R7 on the old staging tip, locally: the two unit cases and the rehearsal's readiness case are re-pinned and green (rehearsal 28/28), warmup-reopen green, three of the four challenge-finish files green. One left is not this lane's: `tests/integration/solverRaceStoredPlan.test.mjs` (new on `main`) fails under R2 itself (its class carries no district), told to the lead. R7-PRE measured: with `refuseInactiveDistrict` off and R1 to R7 on, the demo way-back rehearsal is 18 of 18 and the ended district's teacher is refused "This account is not assigned to a district." once the server's one-minute record cache has turned over.

STATE (2026-12-21, 20:20 UTC). **R5-PRE4 is cut on `main` `ce4c0e42`, NOT YET GATED (its full gate is running)**: `slice-patches/r5-pre4/`, sha256 `1ed054d4…b39f`, tree `77773266…`. Both tools measured on the emulators (refused before any database write with `claimRequired` on), fixed, seven mutations red. The lead on R5-PRE3: no repeat of the gate now; when #862 lands, re-apply it on that `main`, give the tree, run the ledger and the deletion and purge suites there. The lead on R7 and the forged row: no second district's record is made active, the demo district's included, until the rules' flag reads enforced and readiness line 20 holds; a hard precondition in R7's record and operator step.

STATE (2026-12-21, 20:10 UTC). **R5-PRE3 is GATED GREEN on `main` `f95d1ea51` and delivered to audit four and the lead** (`slice-patches/r5-pre3/`, sha256 `32b9a680…aa66`, tree `bdedd328…`): platform and tools 23,808 with 0 failing, lint, builds byte-identical to `main`, manifest, ledger exit 0, 36 emulator suites 1,510 of 1,510. `main` moved to `ce4c0e42` during the run; the patch applies unchanged (tree `34d6284c…`), ledger exit 0 there; the full gate was not repeated there. Next: R5-PRE4's emulator tests and gate, then R7-PRE's last measurement and R7's emulator cases.

STATE (2026-12-21, 19:15 UTC). **R5-PRE3's full gate is still running** (on `main` `f95d1ea51`); it is NOT YET GATED and not delivered. The lead ruled on its report: (a) **R5-PRE4**, a separate small patch before R5 is released: the two operator tools found by the sweep (`pay-late-pass-bonus.mjs`, `set-district-messaging-switches.mjs` for the current district) start their writes for the district they name. Written on `main`, unit tests and five mutations green and red as they should be, emulator tests written but NOT RUN: `slice-patches/r5-pre4/` (**work in progress**). (b) **R7-PRE**: does the demo district's way back survive R7? First reading, told to the lead: yes. The way back's four tools act on the district's record directly and do not go through the district helper; it is rehearsed by `tests/integration/demoPeopleWriter/` (18 of 18 on the R7 stack's discovery run). The tool my note was about, `purge-students.mjs`, refuses a district known only from its record at its own first check. Still to measure: with `refuseInactiveDistrict` off, how soon an ended district's teacher is refused. (c) R7's failures from the discovery run: the two unit cases are re-pinned and green locally; one of them is audit four's forged roster row, which R7 makes reachable once a second district's record is active (closed then only by "no second active district until the rules enforce"; to go in R7's record and to the lead). The emulator cases wait for the emulators.

STATE (2026-12-21, about 18:50 UTC; first written as 20:15, which was wrong). **New, before anything of R5 goes to the owner: R5-PRE3** (the lead's order, from the lanes lead's audit): with `claimRequired` on, the purge's batch rule started for no district failed after the deletion mark. Reproduced on `main` `f95d1ea51`, fixed in one call, proposed to the lead: `slice-patches/r5-pre3/` (**NOT YET GATED**, its full gate is running). `main` keeps moving (`f95d1ea51` now); R5, R6, R7 are restacked on the first-release lane's merged tip `63acf18e03` and wait for the lead's word on the final tip. A discovery run on the R7 tip there: platform 23,872 with 2 failing, emulators 11 failing in 3 suites, all R7's own to re-pin or fix; not yet worked. **R5, R6, R7 are NOT YET GATED on the final base.**

STATE (2026-12-21, 16:45 UTC). **The base moved again; nothing of R5, R6 or R7 is delivered on the base that will ship.** The owner merged the two fixes (#864), so `main` is `c451f27e`. The lead ruled one base for all three: `main` + R1 to R4 + C1 to C3 + LINE23B (the first-release lane's held drafts #869 to #873, being merged with `main`). The R5 recorded in `slice-patches/README.md` ("R5 on the new main", tree `e3ac270b…`) was gated green on `f3156b0b3` + R1 to R4 + the fixes and is now **superseded**: over LINE23B its rehearsal pin for a second district comes out and the readiness test is merged; tests only, no code. R6 was gated on that same superseded stack: sound (platform 23,827 with 0 failing; 35 of 36 emulator suites), one fixture fixed (the scheduled reduction job's record carries the current district; `test:challenge-finish` then 673 of 673). **Waiting for the first-release lane's merged tip; then R5, R6, R7 are restacked on it and gated one at a time. All three are NOT YET GATED on that base.**

STATE (2026-12-21, 15:20 UTC). **R5 is RE-CUT on the new `main` `f3156b0b3` + R1 to R4 + the two fixes and GATED GREEN** (`slice-patches/r5/R5.patch`, tree `e3ac270b…`, sha256 `777d80ed…7015`): platform and tools 23,825 with 0 failing; lint; builds byte-identical to its parent; manifest; ledger against its parent exit 0; all 36 emulator suites, 1,543 of 1,543; five mutations red. No code changed from the cut audit four took; the note cites lines 23 and 24; four emulator test files were fixed after the first gate on this stack showed them red. Delivered to audit four and the lead. **R6's gate on the new stack is running (NOT YET GATED). R7 is restacked above C1 to C3 (the lead's ruling) and NOT YET GATED.** The fixes are pull request #864 (the lead's), with the owner.

STATE (2026-12-21, 13:10 UTC). **`main` moved to `f3156b0b3`.** R5-PRE and R5-PRE2 apply on it unchanged (same sha256) and the tip is **GATED GREEN**: platform and tools 23,737 with 0 failing, lint, builds byte-identical to `main`, manifest, ledger against `main` exit 0, 36 emulator suites 1,508 of 1,508, fifteen mutations red (`slice-patches/fixes-on-f3156b0b3/`). The first-release lane's R1 to R4 on the new `main` arrived (R4 tree `baadf9c0…`); R5, R6, R7 are re-cut locally on it (base tree `17d59afe…`). **R5's gate on the new stack is running; R5 there is NOT YET GATED.** R6 and R7 follow. Open for the lead: whether R7 sits on the design (C) patches C1 to C3. The older STATE lines below are the old base's history.

STATE (2026-12-21, 08:45 UTC). **R5 is RE-CUT and GATED, with the base's one known test failure; audit four: TAKE (row `463b11b4a`)** (`slice-patches/r5/R5.patch`, tree `c98e085f…`, sha256 `417549d9…`): the lead asked whether administrators can still sign in after R5. Measured: **the root administrator is refused at sign-in when their staff record is missing or names no district, even with a labelled account.** The re-cut adds that test and corrects the ledger note; no code changed. On the re-cut tree: platform and tools 23,724 with 0 failing, lint, builds, manifest, ledger against its parent, and its own emulator suite 89 of 89; the other 34 suites ran two files back (the note and the new test). Audit four read the earlier cut: TAKE WITH CHANGES; the lead ruled the ledger check for a stacked patch is the run against its parent. The first-release lane has added a readiness line for it (its line 23); a teacher named only by INITIAL_TEACHER_EMAILS with no staff record is refused the same way, and is a hand check in the operator's steps. The earlier R5 (tree `92003085…`) was gated with the base's one known failure (`test:challenge-finish` 504, R1′'s to fix by the lead's ruling) and is superseded. **R5-PRE** and **R5-PRE2**: gated green, both taken by audit four. **R6**, then **R7**: restacked, NOT YET GATED; R6's gate is running. **Open for the owner, through the lead:** question 3 (`refuseInactiveDistrict`: not now) and question 4 (R7 held while any assignment is in no class; the lead agrees and takes it to the owner). The final base is `main` `e281c2f33` + the first-release lane's R1′ to R4 (`9b10d8032a`, R4 tree `7be9430d…`) + R5-PRE + R5-PRE2, tree `08608304…`.

# Lane: the last three switches (R5, R6, R7)

Branch `claude/lane-last-three-switches`, cut from `main` `e281c2f33`. The owner, 20 December 2026: "Start lanes on the rules promotion and last three switches". This lane cuts three release patches, one switch each, and the two fixes R5 needed beneath it. Nothing here is merged, deployed or run against any Firebase project. Emulators only. No pull request.

## What to read

- `slice-patches/README.md`: where each patch stands; for R5 the base, tree, sha256, how to rebuild, what a person sees change, the gate with numbers, what is NOT RUN, the mutations and the operator's steps; the questions.
- `slice-patches/r5/`: the R5 patch and its proofs.
- `slice-patches/r5-pre/`, `slice-patches/r5-pre2/`: the two fixes, each with its record.
- `slice-patches/rebuild/`: the script that builds the base and R5 on it.
- `slice-patches/r5-fault/`, `slice-patches/r5-measurement/`: the fault's failing test; the measurement that settled R5's open question.

Everything below "What happened, in order" is the lane's history as it was written at the time. Where it speaks of R5 as stopped, or of the candidates, it describes the state before R5-PRE; the STATE line and `slice-patches/README.md` are current.

## What happened, in order

1. **R5's open question was measured first** (below): a staff record is not stamped under `claimRequired`; its teacher is refused.
2. **The R1 to R4 patches did not apply to `e281c2f33`,** so this lane built a base of its own to test on, and said so. That base is retired: the first-release lane has since published its re-cut R1 to R4, and everything here now sits on those, unchanged.
3. **Re-pinning the PIN sign-in's tests for R5 showed the fault** (below). R5 stopped there. The lead was told, with the failing test.
4. **R6 and R7 were built on top of R5's work** so they are ready when R5 can move. The R6 guard is already on `main`; it was not re-cut.
5. **All three were restacked on the re-cut base and gated again.**

## What changed when the base changed

The re-cut R2 decides a student's district from their class. Two things follow for R5:

- R5 refuses no student on the roster of a class that carries its district, even where the roster record itself names none.
- One earlier observation is gone: a labelled caller linking a roster row that names no district used to have the link written and then be refused. The class decides now, and the case is the same with R5 on or off.

The fault did not change.

## R5 is stopped: `claimRequired` changes what a student sees when their ID is not on the roster

**Found while re-pinning the PIN sign-in's tests for R5. It is a fault in code already on main, so by the lane's brief R5 stops here and the patch is not widened.**

**What a student sees today**, typing a student ID that is not on the roster (a mistyped ID, or a student their teacher has not added yet):

- with no class code: the sign-in screen opens its first-time fields and says "First time here? Enter your class code and choose a PIN." (`src/LoginScreen.jsx:100-108` opens the fields on the server's `needs-setup` answer);
- with a class code: "That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before first sign-in."

**What they would see with `claimRequired` on** (R1 and R2 on, as R5 assumes): both become "This account is not assigned to a district.", and the first-time fields never open.

**Why.** `studentSignIn` (`functions/accountsFunctions.js:465-469`) decides the request's district from the typed ID's roster record. For an ID with no roster record it decides nothing; the comment says "the sign-in refuses such an ID itself, further on". But line 483, `const stamp = await districtStampFor(request.auth)`, runs before those refusals. With `claimRequired` on, it refuses a request that has no district. The sign-in never reaches its own refusals.

**Who it touches.** Every student in the current district who mistypes their ID, and every new student not yet on the roster. A student on the roster signs in exactly as before (measured: same calls, same answers). The Google link (`linkGoogleAccount`) still answers an ID not on the roster in today's words; only the PIN door changes.

**The failing test** is `slice-patches/r5-fault/studentIdNotOnRosterUnderClaimRequired.test.mjs`. It stands the switches in by name, so it runs, and fails, on main `e281c2f33` with every switch off as shipped. The red run is `slice-patches/r5-fault/result-on-main.txt`. It is not part of any patch.

**What a fix would be (not made here; it is not this lane's to widen):** take the stamp after the two not-on-the-roster refusals, or only where something is written. Either is a change to `functions/accountsFunctions.js` that needs its own patch, its own ledger record and its own "nothing changes with the switches off" proof.

**Still there on the re-cut base.** The same test fails on `e281c2f33` with the re-cut R1 to R4 applied: `slice-patches/r5-fault/result-on-recut-base.txt`.

**No longer true, and corrected here:** an earlier version of this page said a student whose roster record names no district cannot sign in by PIN under R5. On the re-cut base a student's district is their class's (R2), so that student signs in as before when their class carries its district. A class that names none already refuses its students under R2, with R5 on or off.


## What `claimRequired` changes, swept across every wrapped server function

Every case of the wrapped modules' proofs (12 files; each callable for nine kinds of caller, plus the triggers and jobs) is run once more with `claimRequired` on and compared with the same case with it off. The rule and its exceptions are in `tests/platform/helpers/wrappedFunctionsProof.mjs`.

**What does not change:** a caller whose sign-in carries this district's label; a caller with no sign-in; triggers and scheduled jobs.

**What does change, all of it an account or record that names no district:**

1. A teacher signs in over a staff record that names no district: refused, nothing written.
2. The root administrator with no staff record, or one that names no district: refused.
3. A signed-in caller with no district label whose own record names none either: refused wherever the function asks for its district.
4. The claims tool (`scripts/backfill-district-claims.mjs`), run from a checkout that has R5, labels an account only from a record that names its district.

**Observations for the lead and the audit. None is a visible change for the current district when the readiness lines read READY. None is changed here.**

- **(O1) The refusal is at the district read, not at the door.** A caller with no label and no stamped record still gets an answer from a callable that never asks for its district, and some of those write.
- **(O2) Three administrator callables write part of their work, then refuse.** `setStudentAccountStatus`, `resetPreproductionTestData` and `permanentlyDeleteStudent`, called by an administrator with no label and no stamped staff record, write before they first ask for their district. They are then refused, and the part is left written.
- **(O3) Gone on the re-cut base** (the Google link over a roster row the backfill missed; see above).
- **(O4) A Classroom connection whose state names no district** (begun before R1 stamped states; a state lives for minutes) is no longer completed.
- **(O5) With `refuseInactiveDistrict` also on**, a sign-in over a record that names no district is asked about the current district first, and gets that switch's refusal if the district is not active.
- **(O6) The way back has an order.** R5 off comes before R2 off.
- **(O7) New on the re-cut base.** With R5 on, a student linking a Google account whose roster record names this district, in a class that names none, is told they are not on the roster; before R5 they were told their class is not assigned to a district. Refused either way; readiness line 13 rules the case out.

## What the other two switches showed

- **R6.** A walked record that names no district is found by no scheduled job. That is the design; the guard and readiness lines 9 and 11 are what stand in front of it. Two emulator test files and the two-district rehearsal write such records themselves and name the switch off.
- **R7.** Every scheduled job fails, every run, if the current district's own record is not active and valid. A call refused for who the caller is now comes after one read of the district records on an instance that has not read them in the last minute. The demo-people tool no longer refuses on this checkout's switches. All three are written up in the README with where each is measured.

## R5's open question, settled by measurement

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
