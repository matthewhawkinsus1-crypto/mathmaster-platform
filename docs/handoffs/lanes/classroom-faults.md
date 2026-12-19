STATE: finished

# Handoff (2026-12-19, late): classroom faults lane

Branch `claude/lane-classroom-faults`. Everything is pushed there; no other branch was written. Nothing of the lane is left only in a local worktree.

## #841: grader fuzz nightly, padding finding (blocks a release)

- Patch file: `slice-patches/FZ841-trailing-backslash.patch`, cut on base main 51c80e80, commit (head) 06b08b6a, tree e4b44ca9, sha256 a4e3cd39944547cc42233b4cf359282c76deff660f8521870198b5abe3ecf4c8.
- Audit verdict: audit two TAKE, nothing owed, recorded in their row ab67bc41 and in this file below.
- What ran on 06b08b6a:
  - The pinned test `typedEntryGuard.test.mjs` "#841" is red without the fix and green with it.
  - The fuzz replay of the issue's repro gives 0 findings.
  - Fuzz on seed 2026-12-19 at 30,000 cases per target gives 1 finding on unfixed 51c80e80 and 0 with the fix; the 53 reported differences are identical.
  - 235 targeted grader tests pass, `audit:answer-acceptance` passes, and the ledger exits 0 (1 hunk, box d).
  - The full `test:platform` run: 21,510 tests, 0 fail.
- Does it apply on main fb879ab89? The code commit does; the ledger commit did not, because `docs/plans/switch-ledger/notes/classroom-faults.md` had grown since (both sides append at the end). Re-cut done: `slice-patches/FZ841-trailing-backslash-on-fb879ab8.patch`, base fb879ab89, head ae1cea46, tree ca8526bd, sha256 0345ccc82b7c3b63d588309c120894bb631e7e0b5809d8c86cd31b04996cc46e. The only change from the audited patch is that notes conflict, resolved by keeping both sections; the code and the test are byte for byte the audited ones. On that tree: ledger exit 0, typedEntryGuard + switchLedger tests 28/28, fuzz replay 0 findings. The full suite and audit two were NOT rerun on the re-cut.
- Left before a pull request: rerun the full suite on the fb879ab89 re-cut (or apply the audited patch and resolve the notes file the same way), audit two's look at the re-cut delta (the notes file only), then the integrator opens it on the owner's yes.

## Every other item: finished, on main

- CF1 (typing shortcuts): #822. CF2 (start-up stages): on main (88bb7b54, efb155e2). CF3 (week topics): #829. CF4 (look-alike fold, off): #831. CF5 (fold limits): #837.
- check-typeset-frames and check-typeset-inview: #834, including f0113d30.
- ITA, the secure Test item analysis behind `recommendations` (off): #842, merged (e27bcdda), audited TAKE twice.
- Nothing is open apart from #841. The leftover worktrees wt-a53a3ab0, wt-blank, wt-de17c86d and wt-cf3b hold only old probes and a superseded CF3 cut, so nothing in them is needed.

---

# Lane: five classroom faults

Branch `claude/lane-classroom-faults`, from `main` at 33782fbd. The lead is
the district-platform lead session. The findings are in
`docs/plans/2026-12-18-five-classroom-faults.md`, with the reproductions
beside them in `docs/plans/2026-12-18-five-classroom-faults/`.

## Status

**Part 1 (investigate) is done; Part 2 (build) is done for faults 3, 4 and 5.**
The owner accepted every "Owner decides" suggestion except re-grading and
listing past attempts, which are dropped. Faults 1 and 2 (the second Late
Pass and "I'm done") went to the restroom lane; the start-up deadline and
repair wait for CF2's measurements.

| Slice | What | Head | Audit two |
| --- | --- | --- | --- |
| CF1 | `xx` and `+-` stay as typed | dc09a71e, merged as #822 | TAKE |
| CF2 | each start logs its stages, on the device only (+48 / +95 / +88 gzip bytes; the owner accepted up to 0.1 KB) | 12418e41, merged as #823 | TAKE |
| CF3 | "Week of Nov 16 – 20" topics, district time zone, no duplicate of an old-form week; teacher Home 1.2 KB smaller | e240b99b | TAKE |
| CF4 | look-alike fold in the shared grader, behind `FOLD_LOOK_ALIKE_CHARACTERS` (ships off) | c808aed9 | TAKE |
| CF5 | the fold's two known limits: nested font groups, order with asEditorSpelling (switch still off) | b0caf335 (re-cut on 6371bbbf) | TAKE |

CF3 and CF4 are stacked on main a53a3ab0 (CF2, tree 6a702bff), each on the one
before. Patches, trees and gates: `slice-patches/README.md`. Still open from
fault 5: Classroom's topic order is unconfirmed (the hint at
`ClassroomManagerV2.jsx:929` is unchanged), and plan step 4, the
repair/republish fallback, was not built.

The investigation's table, for reference:

| # | Fault | Reproduced | Smallest fix touches | Switch |
| --- | --- | --- | --- | --- |
| 1 | Second Late Pass on the same assignment | Yes (store, in-memory) | Server rule + store replay + browser list | Yes (class policy or flag) |
| 2 | Finish a Late Pass early | Yes (store, in-memory) | New student callable, override change kind, browser button. Classroom passback timing needs work. | Yes |
| 3 | Chromebook power-off, app will not load | No (inferred: a hung IndexedDB read after first render, with no deadline) | Browser only: measure the start-up stages, then a deadline and a one-time repair | Yes, for the repair |
| 4a | Look-alike answers marked wrong | Yes (real field + shared grader) | Shared grader (browser and server together) | Yes |
| 4b/c | `xx` → ×, `+-` → ±, Backspace removes both | Yes (real browser) | Browser only: `inlineShortcuts` | Ledger box |
| 5 | Classroom topics by week | Read only | Browser label and time zone, `ensureTopic` matching | Optional |

## Audit three

Audit three read 4c45ce74 and said "take with changes", with four changes.
All four are made on the page (its section "Corrected after audit three"):

1. Fault 2: the attendance-extension precedent for shortening.
2. Fault 4b: the `-+` item removed.
3. Fault 4a: NFKC replaced by a two-block fold, with must-stay tests.
4. Fault 1: the weekly count must read `previousUses`.

The page also gained an "Owner decides" list per fault and a suggested build
order with sizes.

## Things the next lane must not miss

- **Fault 1.** "One per assignment" is a written plan rule
  (`docs/plans/2026-12-04-late-pass.md:96, 284`). The owner never decided it
  as a question. Changing it reverses the plan. A second use overwrites the
  one use document, so the weekly limit and the gradebook's class line must
  read `previousUses`.
- **Fault 2.** The attendance extension already writes a shorter cutoff, but
  its stub is what the return check-in reads as an absence
  (`returnCheckIn.js:125-126`), so "I'm done" cannot borrow the stub. The
  production value of `sharedRetired` was not read.
- **Fault 3.** The repair must never delete the student action outbox: it can
  hold unsent answers.
- **Fault 4.** Never NFKC the whole answer. Fold only U+1D400–1D7FF and
  U+FF01–FF5E, plus the single folds listed. Sweep the authored keys before
  changing the grader.
- **Fault 5.** Google's topic order, and whether `courseWork.patch` accepts
  `topicId`, are unconfirmed. Ask the owner to check the order in one class
  before anything is built.

## Owner decisions waiting

They are listed per fault at the end of each section of the plan page.

Audit two's notes on CF5, for the slice that turns the fold on: (1) pin that
\mathrm and \text stay as written (unwrapping them breaks no test today);
(2) the walk stops after 64 groups, which fails safe (later groups stay
wrapped, so they don't match), but no test names that limit yet.

## ITA: secure test item analysis (owner's yes 2026-12-19; plan, before code)

Source: docs/plans/2026-12-17-recommendations-from-student-data.md (spine), 8.1 item 7 and section 10. Cut on main 94ba51c2b, worktree /home/user/wt-ita (branch `ita`).

**Lead's rulings on audit two's notes (2026-12-19), in progress:** (1) Kept as built: the minimum of 8 means "too few to read", not privacy, because the teacher already sees each of their own students' results. (2) Fixed: sessions are read a class at a time in pages of 500; a class past 2,000 sessions of the Test is named "too many to count" and not counted, never cut short. Re-cut on main 51c80e80 in /home/user/wt-ita2 (branch ita2): the five ITA commits cherry-picked (one notes conflict, both sections kept) plus the single follow-up 9c973328. Full gate on 9c973328 green: platform 21,528 tests with 0 failures, all 21 CI tool commands 0, ledger 0; first load identical apart from the stamp. Patch: tree e3b0e12c, sha256 1c0da271…ea4da. **Audit two: TAKE on 9c973328 / e3b0e12c, nothing owed.** The five carried commits are patch-id-identical to the five they took, their 3 paging mutations were all red, and the whole suite was 21,528 with 0 failed. Done; with the lead to open.

**Audit two: TAKE, nothing owed (2026-12-19).** Their 10 mutations were all red, the whole suite 21,458 with 0 failed, callable isolation 5/0, and the first load hash noise only. Two notes for the lead to decide; neither is changed:
(1) Below 8 students the answered and correct counts are still returned, so the share can be worked out. The plan followed the page: under the minimum, counts and "too few to read". If the minimum is meant for privacy, the counts need the same rule.
(2) `.limit(1000)` per query of 30 classes would cut counts short silently.

**Status (2026-12-19): done. Head 231f9d0c, tree 85ab32ce, patch sha256 5b2877bf…4c5f11. Second full gate green: platform 21,458 tests with 0 failures, all 21 CI tool commands 0, ledger exit 0 on the committed head. First load is identical to main apart from the build stamp. The first gate on 4ecfcb67 was red; the fixes are below.**

First gate's failures and fixes:
- Five tests assumed every district switch is on: districtConnectors, districtWithoutTeamsWalkthrough, gradebookContract, districtRecord (newest feature) and newTeacherViewDistrict (later-only list). They now pin `recommendations` off and keep every other switch asserted on; newTeacherViewDistrict lists it as later-only, like aiAssist.
- singleClassGuard: testItemAnalysis.mjs named classPeriod. Classes are now labelled by their class record's `name` (the callable passes classNames).
- teacherTableRegionNames: both tables' scroll wrappers are now named, focusable regions.
- audit:theme-colors: the alert uses `var(--mm-error-text)`.

The lead accepted the plan. Rulings:
1. The root administrator is refused in this slice.
2. Zero first-load bytes: the switch arrives with TestCycleControls' existing server data (listTeacherTestCycleRecords' `itemAnalysis`); districtLaterScreens.js gets no second importer.
3. The most common wrong answer goes in only if the page names it. It does not: the page names only "the most common mistake per TEKS where tagged" (section 1.3, line 52), which needs misconception tags that are not captured, and section 10 (line 250) is "just the facts by item and by TEKS"; line 34 names a wrong answer only for the assignment card. So counts only, and `sharedWrong` below is dropped.

Where the build departs from the plan below:
- The screen is a local `lazy()` in TestCycleControls, not in src/app/lazyScreens.js (which is on the first load). Its call is in the screen itself, not in services/testCycleService.js: that file is on teacherHome's first load and the export added 68 bytes. It imports nothing TestCycleControls shares: importing testCycleCallErrors split that file into a chunk and added a preload entry to studentScreenPrefetch, 6 bytes.
- The sessions query is `courseTest.assignmentId ==` plus `classId in` (equality only, no new index), not `examType`.
- An answer not yet marked is `ungraded`, apart from blank and wrong. Items are keyed by slot, never by bank question id.
- The TEKS minimum is 8 distinct students, not 8 responses.
- Off-by-default switch: districtFeatureGate.test.mjs's "gets past with the district's own switches" checks now first assert that such a callable is refused with the district's own switches, then run with that one switch on. This makes the test stronger, not looser.
- The callable isolation case is `notYetDriven`, like finishLatePass: it is off for every district, so no owner can be the control. The table was regenerated in the emulators: 1 difference (that row), touched-before-refusing 0 worse / 0 better. The rules matrix is unchanged (no rules change). The data map --check is up to date.

Bytes (plain `npm run build`, gzip, chunk hashes replaced, against a 94ba51c2b build in /home/user/wt-itabase): signIn 135323 = 135323 apart from the build time stamp; studentHome and teacherHome the same, with the only differing files buildInfo, mathLiveCompat, questionDraftStorage and executionMode, each carrying the build time. check:first-load: within baseline.

Mutations: 20 server/pure + 4 screen guards, each red alone (scratchpad ita/mutate.py). Two survivors were found and fixed: an in-memory class district filter that only repeated the query (removed), and countedSession's stage check (a direct test was added).

---- the plan as sent (kept for the record) ----

**One new server function, `getTestItemAnalysis`** (testCycleFunctions.js, `withCallerDistrict`). Reads only; no write, no AI, no suggestion, no new capture, no rules change.

**Input:** `{ assignmentId, stage: 'test' | 'retest', classId? }`. With no classId: all of the caller's classes that sat it.

**Who may call, in order:**
1. A signed-in teacher (`requireTeacher`).
2. `recommendations` on for the caller's district (`requireDistrictFeature`, after the sign-in check, so an outsider learns nothing).
3. The caller is teacher of record of the class(es) (`classes.teacherOfRecord == email`, with `where district ==` from `listingDistrictFor`). A classId not theirs is refused.
4. The root administrator is refused in this slice: no view above the teacher (question 1).

**Reads:**
- `examSessions` of the caller's own classes: `classId in` (chunks of 30) + `examType == course test`, the shape and index listProctorExamSessions already uses, plus `where district ==` when tenancy is on. Each record is also checked with `inAnotherDistrictFor`.
- Kept: `courseTest.assignmentId` and `cycleStage` match, terminal status, **and `feedbackReleased === true`**. Unreleased sessions count nowhere. With none released, the answer is `{ released: false }` with no numbers.

**Answer (no student id, no name, no per-student row):**
- `{ released: true, title, stage, classes: [{ classId, period }], students, notYetReleased }`
- `items: [{ item, teks: [...], answered, correct, unanswered, percentCorrect | null, sharedWrong: { answer, students } | null }]`
- `teks: [{ teks, items, answered, correct, percentCorrect | null }]`

**Minimums (the page's, section 6):**
- A rate is shown only when ≥ 8 students answered; under that, counts and "too few to read".
- A wrong answer is shown only when ≥ 3 students gave the same one (the minimum group size), compared after the grader's own normalisation.
- Free text is the teacher's own class only (the page allows that).
- Above the teacher, the pilot-report rule would apply, but this slice offers no such view.

**Switch:**
- `DISTRICT_FEATURES.recommendations` (requires none), in no district's profile, so OFF everywhere.
- `DISTRICT_FEATURE_FUNCTIONS.recommendations = ['getTestItemAnalysis']`.
- Browser: `LATER_DISTRICT_SCREENS['teacher.testItemAnalysis'] = 'recommendations'`, `LATER_DISTRICT_SWITCHES.recommendations = false`.

**Screen:**
- Lazy `TestItemAnalysis.jsx` (src/app/lazyScreens.js).
- Entry: an "Item analysis" button on a stage with released results in TestCycleControls, drawn only when `laterScreenOn` is true. With it off the DOM is unchanged.
- Bytes: reported per signIn / studentHome / teacherHome with exact gzip. Risk: a second importer of districtLaterScreens.js may become a chunk of its own and add a file name to first loads. If it does, I tell you and use (question 2).

**Tests (targeted while building; one full gate on the final head):**
- Pure computation (functions/shared/testItemAnalysis.mjs): released-only, stage-only, unanswered, by item and by TEKS, both minimums.
- Callable: off gives failed-precondition after the sign-in check; non-teacher refused; another teacher's class neither counted nor callable; another district's sessions not counted; root administrator refused; nothing written (source scan + emulator).
- Each guard has a mutation that turns a test red.
- districtFeatureGate, districtRequestCoverage, tenancyInventory pins, and the isolation/boundary emulator tables regenerated.
- Screen: off draws nothing; on draws the tables.

**Questions:**
1. Root administrator: refuse in this slice (my pick), or show with the pilot-report rule (round to 5, nothing under 10)?
2. If the entry gate costs first-load bytes: accept it, or have the button's switch ride TestCycleControls' own data from the server (no new import)?
3. `sharedWrong` (the most common wrong answer, ≥ 3 students): in this slice, or counts only?

## #841: grader fuzz nightly, padding finding (lead 2026-12-19)

Cut on main 51c80e80, worktree /home/user/wt-fz (branch fuzz841). Head 06b08b6a: 59fddec0 is the fix and its test, 06b08b6a is the ledger box (d) and notes.
- (a) Old: it reproduces on live 33782fbd, so it does not come from today's merges.
- (b) The cause: the typed-entry guard dropped `\ ` (backslash and space) as bookkeeping but read a bare backslash at the end as content. So `\frac72+\` was "finished" and, padded, unfinished. A backslash with nothing after it is now dropped too, and the entry is refused either way.
- Evidence: the test is red without the fix. The fuzz replay is clean. On seed 2026-12-19, at 30,000 cases per target, unfixed main 51c80e80 gives 1 finding and the fix gives 0, with the same 53 reports. 235 targeted grader tests pass, the answer-acceptance audit passes and the ledger exits 0.
- Status: full suite on 06b08b6a passed (21,510 tests, 0 fail). Patch slice-patches/FZ841-trailing-backslash.patch, tree e4b44ca9, sha256 a4e3cd39…f4c8. **Audit two: TAKE, nothing owed (row ab67bc41).** With the lead.
