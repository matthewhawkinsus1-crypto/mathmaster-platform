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

Source: docs/plans/2026-12-17-recommendations-from-student-data.md (spine), 8.1 item 7 and section 10. Cut on main 94ba51c2b, worktree /home/user/wt-ita (branch `ita`). Status: **plan sent to the lead, waiting**.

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
