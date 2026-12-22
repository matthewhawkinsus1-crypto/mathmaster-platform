# Together tester: every cut of the day on one tree

Branch `claude/lane-together-tester`. Base for everything here: `main` `4d3a1e29f206e00da8dab731974c29b3e0c84c76` (tree `b76714ae1d8f`). Newest first. No product patch is cut here, and nothing under `src/` or `functions/` is on this branch. "Rig" is the Chromebook lane's emulator rig (`docs/handoffs/lanes/review-student-chromebook-day/rig` on its branch): the real build, the real rules and functions, made-up people.

## Step 3: the walk (first pass, on the rig, real rules and functions)

Drivers: `tests/browser/togetherTester/` on this branch. They import the rig by its path, so they run in a tree that has both. Pictures are taken as the page opens; the scripts scroll nothing, except where said.

| Walk | Switches | Result |
|---|---|---|
| 1. A teacher signs in, opens Algebra I Period 1, presses "Assign to class" in the Library on a real repository lesson, ticks the class, Save Dates, Create & Assign | as shipped | Works to the end. A new assignment for that class; the Library copy unchanged. The student sees it on Home and opens Classwork 2 and Practice 1, with the graphing calculator offered. The harness's own Library lesson cannot be used: it has no V5 source (so on `main`) |
| 2. Graphing calculator in the STAAR view, opened, closed, reopened, the colour choice changed while shut and while open, then a refresh | as shipped | Drawn every time, 10 of 10 states, exit 0. Curve 3.25:1 or better, axes 6.05:1 or better, in Default, White on Black, Yellow on Blue, Light Magenta, White on Red |
| Path question refreshed 100 ms after typing, left and reopened, after a miss, after another student | as shipped | 7 of 7, exit 0 (the Chromebook lane's `pathKeeps.mjs`) |
| Secure Test, Next pressed 400 ms after the last key in a 600 ms stall | as shipped | 8 of 8 kept what was on screen, first and changed answers |
| 3. A student sets a goal; the teacher reads it on the Goals page and prints a copy | goals, stamping and the district claim on, in a throwaway copy | Works, exit 0. One goal stored, with its district. A class of six: the copy without students says "Too few students to show numbers without names."; with Names it names the student and keeps its numbers |
| 4. The solver switch in Pre-Flight; the Administration words as an ordinary teacher | solver support on, in the same copy | The switch shows, is off at first, and is stored with the assignment only. Student page and Home give no Administration button. T3 found here. The box was scrolled into view by the script for its picture |

In walk 3 the first run found no skill to offer: the page was opened before the scoring trigger had read the five answers. The driver now waits for that; second run as above.

## Third pass, on `main` `32a5b9bb41f4` (tree `11bdb4bc84fe`): 37 cuts in one tree, `f20df9aad03e` (done)

The lanes lead sent the new base and newer cuts. This tree holds everything still offered: the calculator cut is on `main`, and the retired forms are replaced. 34 apply as they are; three do not, resolved here by keeping both sides.

**NUMBER-BOX-ACCEPTS-OWN-UNIT `6bca9446…` does not grow a first load.** Built just before and just after it: `answerUtils` 52 bytes gzip smaller (733 raw), no other first-load file differs in content. The old form `6b4ce12f…` added 493 (finding T6, closed by the re-cut).

**Whole tree against `main`, by content:** sign-in 0 files; student Home `answerUtils` −52 and `App` +3 (10 raw bytes fewer); teacher Home's own `TeacherWorkspace` +3, `needsAttention` −23.

Exit 0: lint, build, first-load budget, build:firebase, writing standard, Path release check. Functions manifest exit 1: only `getGoalEvidenceReport` added. Ledger exit 1: the same three stack files as the first pass, none new.

**Runs on this tree, each command's own exit code:**

| Command | Exit | Counts |
|---|---|---|
| platform shard 1 | 0 | 5,524 of 5,526, 2 skipped |
| platform shard 2 | 0 | 5,585 of 5,585 |
| platform shard 3 | 0 | 5,442 of 5,442, 0 skipped |
| platform shard 4 | **1** | 5,802 of 5,804, **2 failed**: T2 and T7 |
| `test:rules`; `test:challenge-finish` | 0; 0 | 439; 693 |
| callable isolation; boundaries | 0; 0 | 5; 101 |
| secure navigation; auto-finalize; test-cycle | 0; 0; 0 | 26; 11; 41 |
| Path journey; Live Challenge launch; Warm-Up reopen | 0; 0; 0 | 12; 11; 1 |
| record district; readiness; records; guard | 0; 0; 0; 0 | 13; 9; 6; 11 |
| teacher journeys | 0 | 30 of 30, journey N (FOCUS) among them |
| the other 12 browser tests of the cuts, and the number-box check | 0 each | STAAR complete 22,960 pairs, 0 failing |

**Platform: 22,353 of 22,357 passed, 2 failed, 2 skipped.** No suite was re-run.

**Walked on this tree, on the rig:**
- Assign to class, start to finish; the student sees the lesson on Home, opens Classwork 2 (five parts), answers it and submits: "Correct! This question is complete.", and the server holds it as correct on the first try: exit 0. (On the first-pass tree the student opened the lesson and did not submit.) The keyboard is now in "Regular due" when the form opens.
- STAAR calculator reopened in the colour choices: exit 0. Path answer kept: 7 of 7, exit 0. Secure Test, Next in a 600 ms stall: 6 of 6 kept.
- **BOX-OPTIONS-SHUFFLED with PATH-KEEPS (`walkPathOptions.mjs`), exit 0:** three students, a question with two boxes of options. The order shown and both picks are the same after a refresh; picks made before a refresh are graded right after it; the next question opens with nothing picked; the right option stood in four different places in six questions. The question was written for this test. In the seeds, 157 Algebra I and II questions have boxes with options of their own.

First runs of two of my drivers failed for faults in the drivers, not the product, and were corrected and run again: a tick mark read as part of an option, a second try expected where a choice question has one, a variable not defined, and a click under the worked example that opens by itself.

**One small measure asked for, each patch alone on `32a5b9bb41f4`, by content:** PATH-KEEPS-TYPED-ANSWER `a916fb11…`: no first-load file differs. NUMBER-BOX-ACCEPTS-OWN-UNIT, newest cut `cc0cc4d5…` (not in this tree, which holds `6bca9446…`): `answerUtils` −11 bytes gzip, no growth.

| Cut | sha256 | Tree after | Applies |
|---|---|---|---|
| 02-staar1 | `075318aec14c128a` | `fcd20cd1c440` | as is |
| 03-staar2 | `ccd2459f595cd3ee` | `b7c1f975bf19` | as is |
| 04-staar3 | `8470733a236a89c0` | `11cfe70bdd35` | as is |
| 05-staar4 | `25fc9a6186ad7f24` | `36a149d5fa75` | as is |
| 06-sectest | `4caab40f3de7ff33` | `7f1980d30bf5` | as is |
| 07-pathkeeps | `a916fb11e5f84ccf` | `baf2e07c04f7` | as is |
| 08-goalfix | `0c185f6663881371` | `68eff91bfc16` | as is |
| 09-goalnote | `f8644b0a90287fb2` | `ea782f90c617` | as is |
| 10-E1 | `da745444f5660515` | `bfba6d2d67a8` | as is |
| 11-E2 | `c5c827cf46a64e6a` | `d28b8eeb7cbd` | plans page; kept both sides |
| 12-E3 | `26e404fc23b7f231` | `0c4fe3a96ce3` | plans page; kept both sides |
| 13-E3small | `291ee72946ba43f5` | `11f7c5aaf118` | as is |
| 14-E2newview | `cededca52e119462` | `eaf212d4bd76` | as is |
| 15-E3fake | `161172293d790d48` | `8355ea86ea25` | as is |
| 16-assign | `3d6f623687d81e81` | `77b5f08e9b80` | as is |
| 17-formF | `68965c9adcaf3044` | `feaab2c11d95` | as is |
| 18-keys | `a2b9b75db663df9f` | `0ad2f860ecc9` | as is |
| 19-keysnote | `8a576c715a365f30` | `7841f39d2e9c` | as is |
| 20-factored | `ddd5346921327046` | `858945b4b88a` | as is |
| 21-solver-0-DISTRICT-SWITCH | `b4df75ad7f0d8410` | `b5505511d327` | plans page, `districtFeatureGate.mjs`, its record; kept both sides |
| 22-solver-1-RESOLVER | `79315f30dea50606` | `e75d712a092e` | as is |
| 23-solver-2-SETUP-CHECK | `97dbc976c4fb7bf8` | `03038c53d14b` | as is |
| 24-solver-3A-RECORD | `ba9a8ba81cf27ede` | `99617c66e6ef` | as is |
| 25-solver-3B-CALLER | `f9c97b2a5e2c9fab` | `2f232812c257` | as is |
| 26-solver-4-PREFLIGHT-SETTING | `7ab09a53346089de` | `329d4453a97e` | as is |
| 27-solver-1B-V5-QUESTIONS | `913fbaf16a385b17` | `6bbdaa34756d` | as is |
| 30-memo | `c2f7a5282e6542c3` | `bc97ef38098d` | as is |
| 32-factorbox | `8a5b8b377173b5b7` | `5b4e3a07d383` | as is |
| 40-bell | `4285d0cb36c3f24d` | `92cef8bbff8f` | as is |
| 41-warmup | `3c5b3854ccbcb703` | `4dca6c8c147b` | as is |
| 42-focus | `75645374940db900` | `97ba2e60e41f` | as is |
| 43-unit | `6bca9446406de12d` | `6dcec4b2faf9` | as is |
| 44-domrange | `43b5fd7489543097` | `8f49675225bf` | as is |
| 45-live | `e17ba838fa421927` | `b9c0ca8bd856` | as is |
| 46-similar | `11dff8c75780bd90` | `3297b44592c2` | as is |
| 47b-regrkeys | `2b15011eee235979` | `20416824f1bf` | as is |
| 48-shuffle | `9d24ef47651fd1f1` | `f20df9aad03e` | as is |

## Second pass, on the old base: stopped part-way

Tree `fda122b89e13`, with the old unit cut. Lint, both builds, budget, writing standard and Path release check exit 0; `dolCloseCopy.mjs` exit 0. **Its platform and emulator suites were stopped by me and count as no result**, because the third pass holds all of it. The only failure by then was T2.

On a screen, in the harness, a box labelled "Length (cm)", answer 5: "5 cm" right, "5" right, "5 m" "Not quite". Labelled "Length", "5 cm" is "Not quite" though the question is in centimetres: as the cut is designed, which reads the label only.

## `main` has moved to `32a5b9bb4` (#899, #900): what still applies there

Not re-based; tried in a throwaway tree, apply only, no suite.
- **E2 and solver cut 0 no longer apply, each on one plans page only.** `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`: #899 added a row (`LIVE_CHALLENGE_HOST_EFFECTS`) where both add theirs. With that page left out, the goal stack and the solver stack each apply whole.
- The calculator cut is on `main` (#900). The STAAR set applies on it as it is. Every other cut of both passes applies, each stack alone.

## Step 2: the gates on the combined first-pass tree `912a9aecbb20`: two failures in all, neither a product fault

| Command | Exit | Counts |
|---|---|---|
| lint; build; first-load budget; build:firebase; writing-standard test | 0 each | |
| functions manifest against the base | 1 | 280 to 281: `getGoalEvidenceReport` added (E1), no other definition differs |
| platform shard 1 | **1** | 5,766 of 5,770, **2 failed**, 2 skipped |
| platform shard 2 | 0 | 5,407 of 5,407 |
| platform shard 3 | 0 | 5,495 of 5,495 |
| platform shard 4 | 0 | 5,636 of 5,637, 1 skipped |
| `test:rules` | 0 | 439 of 439 (its first script runs before these and must pass too) |
| `test:challenge-finish` | 0 | 685 of 685 |
| callable isolation; callable boundaries | 0; 0 | 5; 101 |
| secure exam navigation; auto-finalize; test-cycle certification | 0; 0; 0 | 26; 11; 41 |
| My Math Path journey; record district | 0; 0 | 12; 13 |
| district readiness; district records; district guard | 0; 0; 0 | 9; 6; 11 |
| `goalJourney.mjs` on the Firestore emulator | 0 | |
| teacher journeys, fresh run | 0 | 28 of 28, 1440 and 1024 wide |
| `assignmentGraphingCalculator`, the four STAAR tests, `secureTestSavesWhatIsShown`, `submitWhatIsShown` | 0 each | STAAR complete: 22,960 pairs, 0 failing, 31 listed |
| `studentGoalPanel`, `goalEvidencePage`, `studentGoalNewView`, `goalEvidenceNewTeacherView` | 0 each | |

**Platform: 22,304 of 22,309 passed, 2 failed, 3 skipped.** No suite was re-run whole. The two:
1. `districtLaterScreens.test.mjs`: finding T2. `main` with the goal cuts to E1 passes it; the whole first pass before solver cut 0 passes it; with both it fails.
2. `testsAffected.test.mjs`, "over past pull requests…", "a real sample was checked (0)": this machine, not a cut. The clone held only part of the history. It failed on plain `main` too; with the full history fetched the file passes, 5 of 5, on the combined tree.

**A run of mine that counts for nothing:** the first run of the teacher journeys (exit 1). I stopped the harness server it was using.

**Not run:** the other emulator suites of `ci.yml` (purges, exports, backfills, lesson import, storage rules, account merge and the like), the accessibility, theme, keyboard and capability browser workflows, `tests/tools`, the answer-acceptance audit.

**First load by content** (both built with the same fixed stamp, file names' hashes held still): sign-in and student Home, 0 files differ. Teacher Home, 2 files: `TeacherWorkspace` +13 bytes gzip, `needsAttention` −20; 7 fewer in all. Both are form F.

## Findings

| # | Rate | Seen | What |
|---|---|---|---|
| T1 | SERIOUS, for the merge order only | In a run | **Solver cut 0 does not apply after goal cut E1.** `functions/shared/districtFeatureGate.mjs` (the `studentGoals` and `solverSupport` lines) and its record `districtFeatureGate.mjs.json`. Code, not only a record. Whichever merges second must be cut again. Resolved here by keeping both: E1's four names, then cut 0's empty list; both rows |
| T2 | SERIOUS, for the merge order only | In a run | **A test cut 0 changes goes red once E1 is there.** `districtLaterScreens.test.mjs`, "solverSupport guards no function, and student goals keep their three callables beside it": it pins three names and E1 makes four. Behaviour intact; the pin needs `getGoalEvidenceReport` |
| T3 | SERIOUS | On a screen, both switches on (it does not depend on them) | **Home tells an ordinary teacher with no classes two opposite things.** The first line of the page: "No classes yet. Create a class in Administration so rosters, pacing and grades have somewhere to live." Further down, form F's line: "Only an administrator can create one." That teacher has no Administration. The first is `ClassContextBar.jsx:108`, on `main` before any cut; form F made the second line right and left the first. The board lists line 108 among "words that still say in Administration" but the re-cut of form F is asked only for line 226. Take both. Reached: rig, teacher signed in by email, the classes deleted, page reloaded; nothing scrolled |
| T4 | MINOR | By reading, and the run | **A STAAR cut's test works round the fault the calculator cut fixes, and says it is still there.** `staarColourChoicesComplete.mjs`, near line 343: "Opened a second time, the calculator keeps the equation but does not draw its line until the row is edited". Untrue with both in. It types a digit and takes it back, so it would not notice the fault coming back; `assignmentGraphingCalculator.mjs` would. The test passes: 22,960 pairs, 0 failing, 31 listed |
| T7 | SERIOUS, for the merge only | In a run | **REGRESSION-TOLERANCE (stacked) turns SIMILAR-PROBLEM's own test red.** `similarProblemAvoidsAnswerFraction.test.mjs` pins `withheld: 40`; with the tolerances in, 20. Red in the lane's own order too (keys, labels, similar, regression) on `32a5b9bb41f4`; green up to and including SIMILAR-PROBLEM. **Behaviour intact:** the check before it passes, so no worked example matches the answer's fraction, and 20 more questions get an example. The regression cut should carry the new number |
| T6 | SERIOUS, closed | In a build | The old NUMBER-BOX-ACCEPTS-OWN-UNIT `6b4ce12f…` added 493 bytes gzip to the student's first load (`answerUtils` pulled `fieldUnits.mjs` in). The re-cut `6bca9446…` does not |
| T5 | MINOR | On a screen | In a STAAR colour choice the calculator says "Tap a gray point on line 1 to see its coordinates." The points are yellow in Yellow on Blue. Not checked on `main` |

## Polish notes

Raise only, fix nothing. Newest at the top. Lines are on the third-pass tree `f20df9aad03e`.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| Home, a teacher with no classes; sign in | The first line says "Create a class in Administration so rosters, pacing and grades have somewhere to live." With form F in, a line further down says "Only an administrator can create one." This teacher has no Administration (finding T3) | yes | teacher | `src/components/teacher/ClassContextBar.jsx:108` | Yes: the test rig's made-up school, classes and people, on a local build; its classes deleted |
| STAAR question, a colour choice such as Yellow on Blue, calculator, select a line | "Tap a gray point on line 1 to see its coordinates." The points are yellow (finding T5; not checked on `main`) | no | student | `src/components/assessment/GraphingCalculatorPanel.jsx`, line not found | Yes: the test rig's made-up school, classes and people, on a local build |
| Classic teacher view, every page, top | "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports" under "Instructor Dashboard". A fixed sentence: this school has four classes | yes | teacher | `src/app/teacher/TeacherWorkspace.jsx:1042` | Yes: the test rig's made-up school, classes and people, on a local build |
| Library, Assign to class, tick a class, Save Dates | The review is headed "Solving Linear Equations (M3 T1 L1) · Library · Solving Linear Equations (M3 T1 L1)": the title twice | yes | teacher | not known | Yes: the test rig's made-up school, classes and people, on a local build; the lesson is a real one from the repository |
| Library, Assign to class, right after Create & Assign | Three notices at once, oldest on top: "Review before assigning", still there after assigning; "Classroom needs a mapping"; then, lowest, "Published". The good news is last, under a warning about a service the teacher may not use | yes | teacher | `src/app/teacher/workspaceAssignmentActions.js:1423` and `:642` | Yes: the test rig's made-up school, classes and people, on a local build |
| Library, Assign to class, the date and class boxes, 1366 by 768 | The notice "Choose the class and dates" lies over the bottom right of the form until it is closed | yes | teacher | `src/app/teacher/TeacherWorkspace.jsx:517` | Yes: the test rig's made-up school, classes and people, on a local build |
| My Math Path, My Progress, a student with no scored work, press "Set a goal" (goals switched on) | "There is no skill to suggest yet…" with the "Set a goal" button still under it; pressing it again changes nothing | no | student | `src/components/student/goals/MyGoalPanel.jsx:136` | Yes: the test rig's made-up school, classes and people, on a local build |
| My Math Path, My Progress | "SKILLS PRACTISED": British spelling; the rest of the product says "practice" | yes | student | `src/platform/mastery/progressPresentation.js:76` and `:110` | Yes: the test rig's made-up school, classes and people, on a local build |
| My Math Path, a two-box choice question, one box wrong on the first try | "That is the last attempt for this question." and the general method; not which box was wrong, nor that it was wrong | yes | student | `functions/shared/pathSolutionSupport.mjs:213` | Yes: the test rig's made-up school, classes and people, on a local build; the question is made up too |
| Goals page, class bar on "All classes" (goals switched on) | The bar says "Showing mastery across all classes"; the page is one class, Algebra I, Period 1. The goal lane found the same in the new view | yes | teacher | `src/components/teacher/ClassContextBar.jsx:219` | Yes: the test rig's made-up school, classes and people, on a local build |
| New teacher view, Home, a teacher with no classes | "Needs you (1): 1 student to check on" and no word that a class is missing. Known: first-hour lane row 37; still so with form F in | yes | teacher | `src/platform/teacher/nextView/homeModel.js:207` | Yes: the test rig's made-up school, classes and people, on a local build; its classes deleted |

## Step 1: what applies

**First pass: 27 of 28 apply as they are, in the order given; solver cut 0 does not (T1).** Every file was checked by sha256 first. Those the board gives in full or shortened match. It gives none for STAAR patches 1, 2 and 4; on `d542afea7b2f` after the calculator they make the board's four trees `a0cb7d55b0a8`, `8523ed2d7348`, `55f251f08ad7`, `1131bebc72d6`, so they are the audited ones. Each `git apply --index` exit 0 unless said.

| Cut | sha256 | Tree after |
|---|---|---|
| GRAPH-CALCULATOR-REDRAWS-ON-REOPEN | `bc2c7d326ea0692d` | `05904f180c0e` |
| STAAR 1, INPUT-CONTRAST | `075318aec14c128a` | `a71817ed8900` |
| STAAR 2, LABELS-AND-DIALOGS | `ccd2459f595cd3ee` | `4a5fed59cfd1` |
| STAAR 3, COMPLETE-AFTER-CALCULATOR | `9ef056f20aab76a4` | `b27a48300d17` |
| STAAR 4, REFERENCES-WINDOW-FITS | `25fc9a6186ad7f24` | `26968fe52f8a` |
| SECURE-TEST-NEXT-SAVES-WHAT-IS-SHOWN | `4caab40f3de7ff33` | `4a39c2b3be2e` |
| PATH-KEEPS-TYPED-ANSWER | `a916fb11e5f84ccf` | `4e6cf3010ef1` |
| S1-GOAL-NEEDS-EVIDENCE | `0c185f6663881371` | `0eb6bf604852` |
| S1-GOAL-NOTE-CORRECTION | `f8644b0a90287fb2` | `ab75273d146b` |
| E1 | `da745444f5660515` | `16df9ab9f85b` |
| E2 | `c5c827cf46a64e6a` | `8603bd56b10f` |
| E3 | `26e404fc23b7f231` | `64e75d1e5e77` |
| E3-SMALL-NUMBERS | `291ee72946ba43f5` | `a10733a635ed` |
| E2-NEW-VIEW-CHECK | `cededca52e119462` | `212c06189572` |
| E3-HARNESS-FAKE | `161172293d790d48` | `93791d939930` |
| assign-to-class-dead-end, third | `3d6f623687d81e81` | `33f2b992752f` |
| open-administration, form F | `68965c9adcaf3044` | `eb3c8a149a80` |
| PATH-BANK-KEYS-WRONG-EVERY-VERSION | `a2b9b75db663df9f` | `926ef16be117` |
| PATH-BANK-KEYS-RELEASE-NOTE-SENTENCE | `8a576c715a365f30` | `b9ae842c2bac` |
| SECURE-TEST-FACTORED-FORM-ACCEPTED | `ddd5346921327046` | `518701438255` |
| Solver 0 DISTRICT-SWITCH (conflict, resolved here) | `b4df75ad7f0d8410` | `d5789399c48e` |
| Solver 1 RESOLVER | `79315f30dea50606` | `6f0b0f46f5a9` |
| Solver 2 SETUP-CHECK | `97dbc976c4fb7bf8` | `553b60fbfeb4` |
| Solver 3A RECORD | `ba9a8ba81cf27ede` | `17afdd6f9d3a` |
| Solver 3B CALLER | `f9c97b2a5e2c9fab` | `c8adfa45b193` |
| Solver 4 PREFLIGHT-SETTING | `7ab09a53346089de` | `e92ce67179eb` |
| Solver 1B V5-QUESTIONS | `913fbaf16a385b17` | `ed27d0218d66` |
| SIMPLIFY-MEMO | `c2f7a5282e6542c3` | `912a9aecbb20` |

**Files two lanes change:** `GraphingCalculatorPanel.jsx` and its record (calculator, STAAR 3); `districtFeatureGate.mjs` and its record (E1, solver 0); the plan `2026-12-11-what-changes-with-every-switch-off.md` (E2, E3, solver 0). All the others changed twice are changed twice by one lane.

**Ledger, whole tree against `main`: exit 1.** 173 hunks, 3 with no box, 15 recorded hunks gone.
- `solverSupportPolicy.js` (cuts 1 and 1B) and `goalEvidenceModel.js` (E3 and E3-SMALL-NUMBERS): stack reasons, a file one cut creates and the next edits. Against its own parent, 1B exit 0 and E3-SMALL-NUMBERS exit 0.
- `districtFeatureGate.mjs`: the two neighbouring hunks become one. Resolved cut 0 against its parent: exit 0. In one pull request with E1, that hunk needs one new box.

**Second pass (not audited): seven apply as they are, on the first pass; ASSIGN-TO-CLASS-FOCUS is stopped.** Its branch holds only the old cut `5504019479fe…`, which its lane marks DO NOT USE; the board's `75645374…` is not pushed. Ledger on the whole: exit 1 for the same three files, none new.

| Cut | sha256 | Tree after | Against the board |
|---|---|---|---|
| BELL-OFFLINE-ANSWER-WORDS | `dc8be651002d96db` | `e13e4eff683e` | matches |
| WARMUP-CLOSED-WORDS | `3c5b3854ccbcb703` | `627d7f1b7ed7` | matches, shortened |
| NUMBER-BOX-ACCEPTS-OWN-UNIT | `6b4ce12fb2fd633a` | `bc98b213d06b` | current: confirmed by the lanes lead (the board lagged) |
| PATH-BANK-DOMAIN-RANGE-LABELS-NAME-THE-LETTER | `43b5fd7489543097` | `0518f5843383` | current: confirmed by the lanes lead |
| LIVE-CHALLENGE-LEVEL-NOT-ASKED | `53d3fc3fde02b89f` | `78c685280b4e` | matches |
| SIMILAR-PROBLEM-AVOIDS-ANSWER-FRACTION | `11dff8c75780bd90` | `b64cf7c1ebe8` | matches, shortened |
| PATH-BANK-REGRESSION-TOLERANCE, stacked-on-keys | `2b15011eee235979` | `fda122b89e13` | current: confirmed by the lanes lead (the board lagged) |
