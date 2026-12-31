# Auditor for track 1: a second district from nothing, on the emulators

**Branch:** `claude/lane-audit-t01`. **Audits:** `claude/lane-t01-second-district`, and nothing else. **Reports to:** the lanes lead.

## Two more records-only files: TAKE on both

31 December 2026, at `de2dedefdbc9`. Neither holds any code.

- **`ROW-114-LEDGER-RECORDS-FOR-ONE-LANDING-FROM-THE-LINES-END-61`** (`e12399c4935f`): **TAKE,** for the landing its table names. Line for line it undoes 04b and 05b, so the single records come back. I did not run the ledger from `d2941fbe7e47`, which I do not have.
- **`GRADEBOOK-b-LEDGER-JOINED-RECORD-FROM-THE-CHAINS-START`** (`099c71c93eb9`): **TAKE.** Rebuilt from the bare base: `9eaa8bb79d67`, then `081105f051af`. It joins two switched-off records into one, both still in box b, with the words of each. **Ledger, run here:** 0 in one step from `9c9f13f819e7`; 1 from `ad2e1ba374aa`, as the lane says. So it goes in only when the pass mark lands with that chain.

## 04 to 06 on the line's posted end: the lane's READY read

31 December 2026, at `5006572211d7`. 04 (`aa7ceb8b8a88`), 05 (`e5c37e2039e8`) and 06 (`609f3a672eb0`) are the files I passed, unchanged. **Three small files are new, and I read each whole:** 04b `63479540918d`, 05b `8459572dba63`, 06b `06b9a038a4dd`. Each changes one ledger record and no code, where two switched-off changes became neighbors. The verdicts stand. By the lane's word, not seen by me: CI's 17 teacher-side browser jobs pass on `a990b1c1b33a`; the other 57 were not run, and its page names them. I did not rebuild the trees from `d2941fbe7e47`, which I do not have. 06 still waits for the integrator.

## The pass mark cut again, and 06 (30 December 2026), on the lane's commit `ea2a74f980db`

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| GRADEBOOK-COUNTS-BELOW-BY-THE-DISTRICTS-PASS-MARK, second cut | `9cb2722ba1b4` | `9eaa8bb79d67`, on the bare base | **TAKE,** switched off |
| 06 ON-THE-TRIAL-NO-FIRST-DAY-STEP-FOR-AN-ADMINISTRATOR-WITH-NO-CLASS | `609f3a672eb0` | `3e9074241c25`, on the trial's 33b | **TAKE,** switched off. Not to be applied before the integrator's word on the file |

The first cut of the pass mark, `06d8686b6a75` in the section below, is withdrawn by the lane. **The whole unit suite on the pass mark's tree** is the lane's own run, by its word at 22:30 UTC and not seen by me: `tests/platform` 25,568 of 25,570 passed, 0 failed, 2 skipped; `tests/tools` 2,165 of 2,165. Nothing is owed on it but CI's browser jobs. **05 and 06, the whole unit suite** on 04, 05 and 06 together over 33b, tree `1f9523bdba33`, which I rebuilt from the files: the lane's own run, by its word at 23:57 UTC and not seen by me. `tests/platform` 25,705 of 25,707 passed, 0 failed, 2 skipped; `tests/tools` 2,165 of 2,165. **Both now wait only for the integrator's word** and CI's browser jobs.

- **The pass mark on the trial:** its code applies there; one ledger record, `gradebookTabView.jsx.json`, does not and has to be joined by whoever lands it. The lane's README says so.
- **06 goes with 05,** or after it: by itself it takes the first-day card away and leaves the new view's old one.
- **The assertion changed in `teacherFirstDay.test.mjs`** is as strict: it holds the whole line still, with the new exception written out. It goes red when the line's check for a connection is dropped.

**Seen on the sealed rig,** "proved" first, with 02 to 06 and the pass mark together and four switches on, the first day's among them:
- In a district that passes at 60, students at 55, 65 and 75: "Below 60%", one student; 65% is green in the table; the class grid marks only 55 low. In the current district: "Below 70%", two; the grid marks 55 and 65 low, as before.
- An administrator with no class: "You teach no class", in both views, with the way to Administration and no first-day card. An administrator who teaches one class, a teacher with a class and a teacher of the current district: "Your next step: give your class its first lesson". A teacher with no class: the first-day card, as before. Nothing was refused.

**Also run, for each:** trees and sums right; switch off, 830 and 744 built files, none differs; ledger 0; lint 0; breaks by my hand 10, five each, all red; near tests 39 files, 463 of 463 for the pass mark, and 124 files, 1397 of 1397 for 06.

## Two more patches (30 December 2026), on the lane's commit `e7a7b5199973`

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| GRADEBOOK-COUNTS-BELOW-BY-THE-DISTRICTS-PASS-MARK | `06d8686b6a75` | `10307e3b5d22`, on the bare base | **TAKE WITH CHANGES,** below |
| 05 ON-THE-TRIAL-NEW-VIEW-HOME-FOR-AN-ADMINISTRATOR-WITH-NO-CLASS | `e5c37e2039e8` | `c9ea0f0767e2`, on the trial's 33b | **TAKE,** switched off. Not to be applied before the integrator's word on the file |

The whole unit suite was owed by the lane for both; it has run since (first section).

**The change to the pass mark patch.** The count follows the district's mark, and the colours beside it do not. Seen in a district that passes at 60, with students at 55, 65 and 75:
- **The gradebook's own table,** under the count: 75% is green and 65% is not, though the line above says one student is below 60%. `src/app/teacher/gradebookTabView.jsx:243` holds its own `score >= 70`. Both views draw this table. Before the patch the count and the colour agreed; after it they do not. It has to follow the same mark, with a test. The list's row 18 names the colour as part of the fault and the patch as its cure.
- **The Class grid,** the next tab in the new view: 65 is marked low, in red (`src/platform/teacher/nextView/gradebookGridModel.js:20`). The lane has named this one. I would put it in the same patch, since a teacher goes from one tab to the other; if it is left out, row 18 should say so.

**The lane's claim that nothing but the screen follows the mark: right.** The constant is read by the gradebook's bar, the assignment page and `isBelowThreshold`, and that only makes the list of who is below, which counts and filters rows. The support evidence report takes the student's progress from the same file, which does not read the mark.

**05, for whoever turns `DISTRICT_SETUP_SCREENS` on:** with today's server the sentence in 04 and 05 is followed by a screen that contradicts it. The button opens Administration, which says "Your district has no classes yet", because the server does not yet admit a district's administrator (the list's row 1). The set-up design already puts that switch after the server's gates; this is one more reason to keep that order.

**What I ran:**
- Trees and sums right. 04 also applies after 05, and the pass mark patch after both.
- Switch off: 830 and 744 built files, none differs from the base's, so first load is the same.
- Breaks by my hand: 9 (five on the pass mark, four on 05), all red. Ledger 0 and lint 0 for each.
- Near tests: 37 files for the pass mark, 435 of 435; 14 files for 05, 157 of 157.
- The sealed rig, "proved" first, with 02 to 05 and the pass mark patch together and three switches on. Pass mark: "Below 60%", one student, in the new district; "Below 70%", two students, in the current one; both views. 05: the new words at a laptop's and a phone's size, and the button opens Administration. A district with no class was not driven again; its test holds it.

## The pair 02 and 03 without 01, confirmed (30 December 2026)

The lanes lead asked for the pair to go alone; 01 is held for the integrator's word. The two files are the ones read below. On `ad2e1ba374aa` (tree `e0e6a530627c`): 02 gives `901943a04068`, 03 gives `2f9f1541bc78`. **TAKE, both, switched off,** on those trees.

Run on `2f9f1541bc78`: switch off, 830 built files, none differs; first load 138,273 / 663,035 / 789,202, no change; ledger 0 in one step; lint 0; 68 near test files, 938 of 938. The whole unit suite on that tree is the lane's own run, by its word at 19:06 UTC and not seen by me: `tests/platform` 25,567 of 25,569 passed, 0 failed, 2 skipped; `tests/tools` 2,165 of 2,165. **Nothing is owed on the pair but CI's browser jobs, left by the lanes lead's word.**

**04 since then:** the lane's list now says it mends the usual view only, and gives the new view a row of its own (16). That is the other way out named in change 3, so nothing is owed on its lines. **TAKE,** for the usual view, switched off, with nothing owed but CI's browser jobs. Its whole unit suite is in my run on all four together, below.

## The whole unit suite, my run on 01 to 04 together (tree `6880ccfff0de`)

`tests/platform`: 25,711 tests, 25,686 passed, 2 skipped, 23 red in three files. None is the patches' doing: seven (`practiceHistorySolution`, `workHistorySpeaksEquations`) are 60-second load timeouts from when I had overloaded this machine; sixteen are one file (`studentScreensInTeacherPages`) that hung and that I stopped by hand after 47 minutes. Each file run again alone on the same tree passes: 7 of 7 and 16 of 16. `tests/tools`: 2,165 of 2,165.

## Verdicts (30 December 2026), on the lane's commit `d3d103523`

| Patch | sha256 | Verdict |
| --- | --- | --- |
| 01 OPERATOR-TOLD-WHAT-THE-RECORD-DOES | `00ccb65ca997` | **TAKE WITH CHANGES** (1 and 2 below) |
| 02 ACTION-CENTER-KINDS-FOLLOW-THE-DISTRICT | `d9b1be506ae8` | **TAKE**, switched off |
| 03 NO-GRADEBOOK-QUESTION-WHERE-THERE-IS-NONE | `ba1c93cb80c6` | **TAKE**, switched off |
| 04 ON-THE-TRIAL-NEW-DISTRICT-SAYS-WHAT-IS-TRUE | `aa7ceb8b8a88` | First **TAKE WITH CHANGES** (3 below); since then **TAKE** for the usual view, see above |

02 and 03 do not need 01's changes: each stands on its own.

### The changes

1. **01, a test is missing.** The readiness report's line 8 chooses its reason by `fromRecords`, which `gatherReadiness` hands over (`scripts/lib/districtReadiness.mjs:325`). I took that hand-over out: `newDistrictOperatorWords`, `districtReadiness`, the readiness suite (14 of 14) and the rehearsal (28 of 28) all stayed green, and the report would give the old, wrong reason again. One test is needed that gathers the facts of a district with no record, with the switch on, and reads line 8.
2. **01, two comments** still say what the cut was withdrawn for: "as soon as its record is written" (`scripts/lib/districtProfileFile.mjs:39`) and "once its record is written" (`scripts/write-district-record.mjs:25`). It is within a minute.
3. **04 mends the usual view only.** In the new teacher view the same administrator, in a district with a class, still reads "No classes yet. Rosters, pacing, grades and weekly goals all belong to a class. Only an administrator can create one." (`src/components/teacher/next/NewTeacherHome.jsx:229`, seen on the rig). Mend it there too, with a test. If that file is not given to the lane, `LIST.md` row 9 says "usual view only" and the new view gets a row of its own.

### Named, not asked of this cut

- The draft runbook for adding a district (`docs/plans/2026-12-11-district-go-ahead-runbooks-DRAFT.md`, runbook G, steps 2 and 3) still calls the record inert and the switch off.
- **03:** when a student's question about their district's tools gets no answer in 5 seconds, every connected tool is already hidden (`studentScreens.js`). With 03 the gradebook average is then not asked for either, until a reload. It can only touch another district that has a gradebook. From the code; not driven.

## The four changed tests

None is loosened. `districtProfileFile`: the words it no longer reads are held whole by `newDistrictOperatorWords`, and "no note for a listed district" can fail again (I broke it). `myTeamsGradesClient` holds one line more than before. The rehearsal asks for the note itself. `districtRecords` changes a comment only.

## What I ran

- **Trees rebuilt from the files,** all equal to the lane's: `13770d3a1276`, `d2c783723b10`, `eb959001d565`; the trial's 02 to 33b `613edd3ebc52`, then 04 `0b0138ce10a4`. All four together: `6880ccfff0de`. 01 to 03 also apply on the launch line's newer tip, `3c48a26ae7e4`.
- **Switch off, byte for byte the base's:** 830 files for 01 to 03, 744 for 04, none differs. First load the same before and after: 138,273 / 663,035 / 789,202, and 133,820 / 628,908 / 758,421 on the trial. The budget check passes.
- **My own breaks:** 22. 21 went red; the one that did not is change 1.
- **Emulator suites on `eb959001d565`:** rehearsal 28 of 28, district records 7 of 7, readiness 14 of 14.
- **Lint 0. Ledger 0** in one step from each base; `switchLedger` passes on all four together. Six named audits and 11 of the workflow's other plain checks pass on all four together.
- **The sealed rig, "proved" before each walk** (Chromium; text drawn in Inter, so no layout is judged).

## My own walk, by another path

Two made-up districts, Harrowby Vale (every tool off) and Linden Cross (the Discipline Tracker on), beside the current one. The lane set the rules' flag and people's districts by hand; I used the real tools in order: record, backfill, count, rules' flag, then each new record. I walked it twice, without the patches and with them, with the three switches on both times.

| Stumble | Without | With |
| --- | --- | --- |
| The record's tool | says INERT | says within a minute |
| Action types, every tool off | nine | six |
| Action types, tracker on; current district | nine | nine |
| A new district's student at a phone's and a laptop's size | asks for the gradebook average, refused | does not ask, nothing refused |
| A current district's student, and one signing in after a new district's on the same device | asks | asks |
| Administrator who teaches nothing, usual Home | "No classes yet." | gone |
| The same, new view's Home | "No classes yet" | **still there: change 3** |
| The new student form: district administrator; today's administrator | sentence; sentence | gone; sentence |

Also seen as the list says: the first administrator is refused a teacher, a class and a student (row 1); the current district's calendar in Curriculum Pacing (6); "Marking period" where the district says "trimester" (8); "0 classes today" (14). The minute (15) I read in the code and did not time.

**Names:** the current district's name, short name, id and gradebook, and "Google Classroom", were on none of the 35 teacher and coordinator screens I opened. In the lane's files the only names are made up.

## Not run

- CI's browser jobs. The lane ran `district-id` and `real-rules-browser` on an earlier tree; the rest were left by the lanes lead's word.
- 01 to 03 were driven with 04 and the trial beneath them, not on the bare base.
- Firefox, Safari's engine, Google sign-in, the rules suite.
