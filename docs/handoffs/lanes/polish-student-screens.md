# Polish: student screens

Lane of the lanes lead. Branch `claude/lane-polish-student-screens`. Rules: `docs/handoffs/lanes/lane-rules.md` on `claude/lanes-lead`. Every patch here changes what a student sees, so every one is HELD for the owner's yes.

## The owner's yes of 24 December (Q347), read against the 26 (01:00 UTC)

Read: `owner-polish-eight-groups.md` and the long list it links to, on `claude/lane-polish-walk` at `dd806fbbd`; the yes itself on `claude/district-platform-phase2`, `owner-decisions.md`. It is a yes to merge once checks are clean and an audit's TAKE stands. **Nothing lands before the last list ends and the lanes lead writes the ready row.**

**Covered: 9 of the 26.** Three show something the page does not say; those words need the owner's yes.

| Row | Patch | Same as the page? | Old, new, not on the page |
| --- | --- | --- | --- |
| 23 | ROW-23-ONE-CONTINUE | **No: one more sentence** | A section with one question: "You completed all 1 Warm-Up question." becomes "You finished the Warm-Up question." |
| 24 | ROW-24-YOUR-ANSWER | **Almost** | Where the question names no letter, the box's "type your answer" becomes "Type your answer" |
| 55 | ROW-55-DUE-TODAY-ONCE | Yes | |
| 168 | ROW-168-ASSIGNMENTS-OPENS-ON-WORK | Yes | |
| 235 | ROW-235-PATH-COULD-NOT | **No: its first sentence, and one ending** | "The secure My Math Path service could not (do that)." becomes "My Math Path could not (do that)." With no number to give, it ends "If it keeps happening, tell your teacher." |
| 246 | ROW-246-RADICAL-FACTORS | Yes | To stay on one line, the boxes may be a little narrower on a phone |
| 368 | ROW-368-PATH-SAYS-NOT-CORRECT | Yes | With no try left, it says "Not correct" or "Partly right" and no count |
| 416, part | PATH-MENU-AT-THE-LEFT | Yes | |
| 435 | INTERVAL-KEEPS-BOTH-ENDS | Yes | Teachers see it too: one shared maths display |

**Answered, Q356 item 3 (24 December, about 01:06 UTC): yes** to "You finished the Warm-Up question.", to "Type your answer", and to "My Math Path could not…". Read on `owner-polish-follow-up-2026-12-24.md`. Rows 23 and 24 have all their words. **Row 235 has one ending that page does not show:** with no number to give, "If it keeps happening, tell your teacher." The lanes lead does not rule that the yes covers it and has put it to the owner. **Row 235 is held.** If no answer comes in time, set one lands without it, as eight: tree `d33be8746756` on `32f8985554d1`.

**Not covered: 17 of the 26.**

| Patches | Why |
| --- | --- |
| ROW-180-WAITING-BUTTONS, ROW-109-LIVE-NOT-CORRECT, ROW-210-ROUND-NOT-DRAWN, ROW-212-PRACTICE-SPELLING, ROW-266-TEST-NOT-TAKEN, FOCUS-ON-ONE-BOX (297), WORDS-START-AT-THE-LEFT (215), PHONE-TASK-FRACTION (259), HISTORY-NO-ANSWERS-YET (479) | On the long list, still to answer |
| GRADES-BOXES-APART, F57-TAB-WHILE-LOADING, BLANK-POWER-RAISED, HINT-LINES-AT-THE-LEFT, REWARDS-WAITING-BUTTON | I found no line for them on either page |
| LABEL-BY-ITS-BOX (414) | **Withdrawn** by the lead's pick of 23 December, 10:32 UTC: LABEL-BESIDE-ITS-BOX `7cef6ad5f5bb` lands. This lane read it only now |
| TIED-MEDAL (36), SHARES-ADD-TO-100 (339) | The owner has said yes to the top twenty lane's `c691bf14dc09` and `b64f3f00d937` for the same two rows. This lane asks to withdraw its own |

**The lanes lead's ruling, 24 December:** the landing set is what the owner approved, tested as it would land. LABEL-BY-ITS-BOX (both forms), TIED-MEDAL and SHARES-ADD-TO-100 are **WITHDRAWN**, and with them `ALL-26-STACKED.patch`: do not land it. The browser list that is running stays as evidence for the 26 together. Rows 23, 24 and 235 are held until the owner answers on the words above.

| Set | Holds | On | Tree | File, sha256 |
| --- | --- | --- | --- | --- |
| ONE, approved | ROW-24 (cut again, `9a4e192bd1707b2cddf15d32f082cd85c78e382d1ad407f0467c5c23fa7be2e9`), then 23, 168, 55, 246, 435, 368, 235, 416 part, hashes unchanged | main `5083a3cd6aac` with the polish fixes lane's LABEL-BESIDE-ITS-BOX `7cef6ad5f5bb` (tree `3dc89c87d9ea`) | `e345ffc49009` | `set-one/SET-ONE-STACKED.patch` `9b70bcdca0aa5ab726359758d3579dbe522ff45bb07f71a589e213cf16938b05` |
| TWO, still to answer, HELD | the other fourteen, hashes unchanged | set one | `04a4efbc7815` | `set-two/SET-TWO-STACKED.patch` `3dce95a250c72e4d3189928a1c3eea85c02c724c8f9827d9cea919085fee181b` |

- Set one applies with no clash, not even in ledger records. Set two joins six ledger records and no code. Ledger 0 on each, measured from LABEL-BESIDE-ITS-BOX.
- ROW-24's cut: the same words and tests. Only the line it changes now stands inside the new box, so one ledger key is new.
- **Set one needs `7cef6ad5f5bb` first.** Without it, ROW-24 does not apply.
- **The ledger, two ways to land** (the row 167 lane saw this). Label patch merged first, then set one: ledger 0 as it is. Both in one pull request: the ledger exits 1 against main, because the two change one line; put `set-one/LEDGER-IF-ONE-PULL-REQUEST.patch` (`d79205c16b12229e1204b466a7d3e3c24129bea869bf6f9fe2d7c23490894fb6`, one ledger record, no code) on last and it exits 0. Do not use it in the first case.
- Set one and set two together differ from the 26 in four product files only: `LiteralGrader.jsx`, `grandPrixTheme.js`, `GradeSectionBreakdown.jsx` and `wholeShares.js`: the three withdrawn patches.
- **Run on set one so far:** five platform test files, 76 of 76. **Not run yet, and nothing is READY:** ROW-24's own browser check on the new cut, the platform suite, the plain checks, the bytes, `build:firebase`, the 38 emulator suites, and the browser jobs an import comparison names. They start when the running list ends.

**SET ONE on the newest main, `498674247c56`** (#964, #925 and #926 merged). The table above is for the main before; **this is the set that lands and is tested.**

| | |
| --- | --- |
| Now on main through #925 | none of the 23 |
| Set one, unchanged | ROW-24 `9a4e192bd170`, ROW-168, ROW-55, ROW-246, INTERVAL, ROW-368, ROW-235 |
| Set one, cut again, a ledger record only, the same code and test lines | ROW-23 `de313d828628d7c3783839715508c1e4af102dc29d2273574529deee2d0c4e99`; PATH-MENU-AT-THE-LEFT `3517b32ef5301ae4a066c93f61f1618342c27490b200d090f25563a63c216f5e` |
| Set two, cut again when the owner answers | ROW-212 (its sentence in `WeeklyPathGoalPanel.jsx` moved); FOCUS-ON-ONE-BOX and WORDS-START-AT-THE-LEFT (a ledger record). The other eleven apply as they are |
| LABEL-BESIDE-ITS-BOX `7cef6ad5f5bb`, not this lane's | **does not apply.** Two lists each gained a line where #925 added one: `student-teacher-journeys.yml` and `pass3BrowserDriversInCi.test.mjs`. Its code is untouched. For testing only, this lane kept both sides: tree `32f8985554d1`. Its own lane has to cut it again |
| Set one, tree | `344495a4528bb6db884d7d000265f2d7d9367ef0` on `32f8985554d1`, ledger 0. `SET-ONE-STACKED.patch` `5e4c7c4c687090ff8485e4825acd52ad678a1b5d49a9755db388c1a3488c45ca` |

**Results on set one, tree `344495a4528b`, main `498674247c56`, all PROVISIONAL until the label patch's own cut gives the same base:**

- 02:01 UTC: `submit-and-finish` and `app-urls`, 2 of 2 PASS in CI's fonts, all 7 commands exit 0. They hold ROW-24's and ROW-23's own check (`submitAndFinishJourneys.mjs`: "Your answer" over the box and "Type your answer" in it, laptop and phone), ROW-168's (`findWorkJourneys.mjs`) and the label patch's (`labelBesideItsBoxJourneys.mjs`: beside its box on two laptops and a tablet, over it on a phone).
- 02:04 UTC: CI's plain checks, 19 of 19 exit 0, `tests/tools` 2,031 of 2,031.
- **02:31 UTC, the audit: TAKE on all four files** (ROW-24 `9a4e192b`, ROW-23 `de313d82`, PATH-MENU `3517b32e`, and the ledger file `d79205c1` for one joint pull request only). It confirms both trees, `344495a4528b` and `d33be8746756`, and ran every one of the nine's own browser checks there itself: all exit 0. Still owed before READY: the full suite, the emulator suites, first load on this main, both teacher views.
- 02:38 UTC, **the full platform suite: 22,562 run, 22,559 pass, 1 FAIL, 2 skipped.** The failure was this lane's own litter, no patch: `deploymentVouches.test.mjs` asks that a checkout holds no unexpected ignored file, and a Firestore emulator log from the day before lay in it. With the log gone that file passes, 13 of 13, on the same tree. The quarter that holds it was then run again whole, on the same tree: **5,671 of 5,671.** So every test of the suite has passed on set one.
- **First load by content, against `498674247c56`:** the label patch 0, 0, 0. With set one: sign-in 0, student Home **-100**, teacher Home **-100** bytes. Nothing is added. `build:firebase` exit 0.

**Main moved to `60a4f37aa616`** (02:39 UTC; #966 deletion leftovers, #965 the calculator's Escape). No file of set one changed. All nine patches keep their sha256. The label patch clashes in the same two lists as before. Label patch with both sides kept: tree `854f8e30ed30`; set one: tree **`4d09c8b56c4c31890f8bf4edb7dfab70e98d538a`**, ledger 0 from there. By the lanes lead's rule of 02:38 UTC, what finished on `498674247c56` stands: that main is green (its own run, 102 of 102), and no file of set one moved. So the plain checks, the platform suite, the bytes and the build are not repeated. **What had not finished runs on `4d09c8b56c4c`:** the 38 emulator suites (they had only begun), the 19 browser jobs (student question screens draw the calculator that #965 changed), and both teacher views.

- 03:28 UTC, on `4d09c8b56c4c`: **the 38 emulator suites, 38 of 38 exit 0, 1735 tests pass, none skipped** ([by name](polish-student-screens/set-one-emulator-suites.md)). `switchLedger.test.mjs` 14 of 14 after each of the nine and after the one-pull-request file.
- **05:42 UTC, the 19 browser jobs on `4d09c8b56c4c`: 19 of 19 PASS**, none left out, in CI's fonts. PROVISIONAL, like everything here, on row 414's label patch as this lane joined it.
- **About 06:05 UTC, both teacher views seen in a browser**, on the same tree: the table below. No difference between the two views in anything these patches draw.

**Main moved to `df50a21a8c9c`** (05:54 UTC; nine pull requests, 539 files). Tried there, not run there:

- The label patch still does not apply as it was sent: the same two lists (`.github/workflows/student-teacher-journeys.yml`, `tests/platform/pass3BrowserDriversInCi.test.mjs`). This lane's join of it carries over with no clash: tree `c4b25173d4aa`.
- All nine apply on top with no clash, and keep their sha256: tree **`f5ed22fc5e45a71263fd36938f99e7815e5ad555`**, ledger 0 from the label commit, `switchLedger.test.mjs` 14 of 14. The nine's own platform tests: 95 of 95.
- One file is changed by both main and set one, `tests/platform/submitAndFinish.test.mjs`, in different places. No file under `src/` is changed by both.
- That main's own checks had not finished at about 06:05 UTC. The long checks above are on `60a4f37aa616`, not on this main.
- **Set one as eight, without ROW-235**, so either can go: tree **`53be7f5f27c006f509a7d08699626074bda17142`**, ledger 0 from the label commit, `switchLedger.test.mjs` 14 of 14 after each of the eight, the eight's own platform tests 75 of 75. The nine: 14 of 14 after each of the nine too. `LEDGER-IF-ONE-PULL-REQUEST.patch` still applies to the nine.
- **Running from 06:22 UTC on `f5ed22fc5e45`, by the lanes lead's ruling of 06:10:** one platform suite, then ten browser jobs for the question screens the nine merges touched: `submit-and-finish`, `student-teaching`, `every-question-renders`, `pass3-student-journeys`, `student-runtime` 1 to 4, `question-family-cases`, keyboard and names. Everything else is CI's on the pull request.
- **06:56 UTC, the platform suite on `f5ed22fc5e45`: clean.** 22,910 run, 22,908 pass, 0 fail, 2 skipped, all four quarters exit 0.
- **08:16 UTC, the ten browser jobs on `f5ed22fc5e45`: 10 of 10 PASS**, all 91 commands exit 0, in CI's fonts, on the old rig (the one before the new alarm; the jobs began before it could be taken). With the platform suite, that is all the lanes lead asked for on this main. That main is green by its own run 51521541943, as the lanes lead read it at 08:12 UTC. Still PROVISIONAL on row 414's real cut.
- **Set two on `df50a21a8c9c`:** twelve of the fourteen apply as they are. Two are cut again, each ledger 0 and 14 of 14 there: ROW-109 `713566990a65` (its records joined with main's, code and tests unchanged) and ROW-212 `4f3ae57e3adf` (the same words; one sentence had moved in `WeeklyPathGoalPanel.jsx`, and its platform tests pass). Files: `slice-patches/student-screens/set-two/`, names ending `-df50a21a`. **Their own browser checks pass (24 December, 08:26 UTC), each patch alone on that main, rig `ea9fbd901`, no alarm:** ROW-109 `liveChallengeChoiceKeyboard`; ROW-212 `pathTopicBrowser`, `afterLastMiss`, `pathSessionEnd`, `myMathPathProgress` and `testCycleLifecycleQa` (as CI's own job). Both are with the audit. Not run on them: the full suite. ROW-109 changes only the student's Live Challenge screen; ROW-212 in the teacher views is under row 416 below. The fourteen on top of the nine: tree `629e87a2c6f7`, ledger 0. All still wait for the owner's answer.
- **The owner's pictures of set one are taken again**, in CI's fonts with the mathematics fonts, main `df50a21a8c9c` against that main with the nine: the table below. For ROW-235 and ROW-55 the "before" borrows this lane's test page, because main's has no such scene; the app's own code and words are main's.
- Left: row 414's real cut; the owner's answer on row 235, or set one goes as eight (not on `owner-decisions.md` as of its commit `3721b7f24`, which runs to Q466). The eight have not had the suite or the browser jobs as eight: only the nine have.

| Patch | Laptop | Phone |
| --- | --- | --- |
| ROW-24-YOUR-ANSWER, with row 414's label | [before](polish-student-screens/set-one-pictures/24-laptop-before.jpg), [after](polish-student-screens/set-one-pictures/24-laptop-after.jpg) | [before](polish-student-screens/set-one-pictures/24-phone-before.jpg), [after](polish-student-screens/set-one-pictures/24-phone-after.jpg) |
| ROW-23-ONE-CONTINUE | [before](polish-student-screens/set-one-pictures/23-laptop-before.jpg), [after](polish-student-screens/set-one-pictures/23-laptop-after.jpg) | [before](polish-student-screens/set-one-pictures/23-phone-before.jpg), [after](polish-student-screens/set-one-pictures/23-phone-after.jpg) |
| ROW-168-ASSIGNMENTS-OPENS-ON-WORK | [before](polish-student-screens/set-one-pictures/168-laptop-before.jpg), [after](polish-student-screens/set-one-pictures/168-laptop-after.jpg) | [before](polish-student-screens/set-one-pictures/168-phone-before.jpg), [after](polish-student-screens/set-one-pictures/168-phone-after.jpg) |
| ROW-55-DUE-TODAY-ONCE | [before](polish-student-screens/set-one-pictures/55-laptop-before.jpg), [after](polish-student-screens/set-one-pictures/55-laptop-after.jpg) | [before](polish-student-screens/set-one-pictures/55-phone-before.jpg), [after](polish-student-screens/set-one-pictures/55-phone-after.jpg) |
| ROW-246-RADICAL-FACTORS | no change on a laptop | [before](polish-student-screens/set-one-pictures/246-phone-before.jpg), [after](polish-student-screens/set-one-pictures/246-phone-after.jpg) |
| INTERVAL-KEEPS-BOTH-ENDS, in the teacher's preview | [before](polish-student-screens/set-one-pictures/interval-laptop-before.jpg), [after](polish-student-screens/set-one-pictures/interval-laptop-after.jpg) | [before](polish-student-screens/set-one-pictures/interval-phone-before.jpg), [after](polish-student-screens/set-one-pictures/interval-phone-after.jpg) |
| ROW-368-PATH-SAYS-NOT-CORRECT, in the demo | [before](polish-student-screens/set-one-pictures/368-laptop-before.jpg), [after](polish-student-screens/set-one-pictures/368-laptop-after.jpg) | [before](polish-student-screens/set-one-pictures/368-phone-before.jpg), [after](polish-student-screens/set-one-pictures/368-phone-after.jpg) |
| ROW-235-PATH-COULD-NOT | [before](polish-student-screens/set-one-pictures/235-laptop-before.jpg), [after](polish-student-screens/set-one-pictures/235-laptop-after.jpg) | [before](polish-student-screens/set-one-pictures/235-phone-before.jpg), [after](polish-student-screens/set-one-pictures/235-phone-after.jpg) |
| PATH-MENU-AT-THE-LEFT | no change on a laptop | [before](polish-student-screens/set-one-pictures/menu-phone-before.jpg), [after](polish-student-screens/set-one-pictures/menu-phone-after.jpg) |

**For the integrator: LABEL-BESIDE-ITS-BOX on `498674247c56`, both sides kept.** Tree `32f8985554d1`. These are its only two places that clashed, as they stand on this main; its other four files go on as they are in `7cef6ad5f5bb`. **Every result on `344495a4528b` is PROVISIONAL** until the integrator's own cut gives this tree. If it gives another, only what the difference reaches runs again.

```diff
diff --git a/.github/workflows/student-teacher-journeys.yml b/.github/workflows/student-teacher-journeys.yml
index fa08d480a..70b621ecf 100644
--- a/.github/workflows/student-teacher-journeys.yml
+++ b/.github/workflows/student-teacher-journeys.yml
@@ -835,6 +835,11 @@ jobs:
         env:
           PLAYWRIGHT_MODULE: playwright
         run: node tests/browser/teacherWorkflow/classroomStepsJourneys.mjs
+      - name: An answer label stands beside its box
+        if: ${{ !cancelled() }}
+        env:
+          PLAYWRIGHT_MODULE: playwright
+        run: node tests/browser/teacherWorkflow/labelBesideItsBoxJourneys.mjs
       # Finding the work: Home's counts (late or missing, due today, second
       # chances) each open Assignments on exactly the rows counted; a row
       # says what it can still earn and until when ("Reopened: earn up to 50
diff --git a/tests/platform/pass3BrowserDriversInCi.test.mjs b/tests/platform/pass3BrowserDriversInCi.test.mjs
index fe0a20b55..44d853c8e 100644
--- a/tests/platform/pass3BrowserDriversInCi.test.mjs
+++ b/tests/platform/pass3BrowserDriversInCi.test.mjs
@@ -92,6 +92,8 @@ const DRIVERS = [
   ['student-teacher-journeys.yml', 'teacher-case-review', 'teacher', ['teacherWorkflow/createAndAssignWordsJourneys']],
   // The Google Classroom page counts its steps in order.
   ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/classroomStepsJourneys']],
+  // 238 pixels stood between "y =" and its answer box.
+  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/labelBesideItsBoxJourneys']],
   // NV14: Back and a reload inside Recovery, Corrections and a Test review.
   ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/innerScreenBackJourneys']],
   // The calculator's number keys, read where they are on the screen, in every mode.
```

**With the row 167 lane** (its report, 24 December): it rebuilt both trees and gets the same. Its A, B and Bell Schedule go on top of set one, tree `d627fc2d9c7c`, ledger 0. Set one first, then its `69da9a6ad96c`. If its own lands first (`2f34fc6f6ddb`), it expects ROW-23 to clash in the ledger record `QuestionEngine.jsx.json` only; nobody has tried that order.

**What a TEACHER sees, classic view and new view** (the lanes lead's rule of 01:16 UTC). Seen in a browser on tree `4d09c8b56c4c` (main `60a4f37aa616`), sealed rig, CI's fonts, the made-up teacher harness, at 1366 and at 390 wide. **Both views show the same thing for every patch.** The new view's own style sheet, `teacherNext.css`, has no rule for anything these patches draw.

| Patch | Where a teacher meets it | Classic | New |
| --- | --- | --- | --- |
| INTERVAL-KEEPS-BOTH-ENDS | the review before assigning, the student preview, Inverse Linear Functions, Warm-Up question 3 | 1366: `[0, ∞)` and `[2, ∞)` keep both ends, and `(0, ∞)`, `(−∞, ∞)` are as before | 1366: the same |
| ROW-24-YOUR-ANSWER | Assignments, View as Student | 1366 and 390: "Your answer" over the box, "Type your answer" in it | the same |
| ROW-23-ONE-CONTINUE | View as Student, after a right answer | 1366: "You finished the Warm-Up question.", "Next: Classwork" on the gold card, one "Continue to Classwork →" in the bar. 390: the same words, and one "Continue →" in the bar | the same at both widths |
| ROW-246-RADICAL-FACTORS | Math Tools, Radical Workshop | 390 and 1366: both boxes on one line in steps 1 and 2 | the same |
| PATH-MENU-AT-THE-LEFT | Students, a student, My Math Path | 1366 and 390: the title in line, nothing cut off or overlapping. The menu itself is not drawn for a teacher | the same; at 1366 the tabs sit beside the title, because the new view is wider |
| ROW-368-PATH-SAYS-NOT-CORRECT | Demo, Student Paths, a live path, after a wrong answer | 1366 and 390: "Not correct · 2 tries left" | the same |
| ROW-55-DUE-TODAY-ONCE | only the Path Simulator's "Assignments" view | the screen opens at both widths, but the made-up student has no work due there, so the changed line was not on it | the same |
| ROW-168-ASSIGNMENTS-OPENS-ON-WORK | nowhere: only the student's own app opens that screen | not shown | not shown |
| ROW-235-PATH-COULD-NOT | nowhere: the simulator and the demo do not use that service | not shown | not shown |
| Set two | as its files are met | when the owner answers | the same |

At 390 wide the floating "Teacher review" button lies over nearly all of Submit. No patch here touches it, and it is in the notes below.

**The browser jobs on set one: a short list of 19, by the lanes lead's ruling.** An import comparison names nearly every job, because nearly every one draws `QuestionEngine.jsx`. Run here: `submit-and-finish`, `app-urls`, `student-teaching`, `every-question-renders`, `student-runtime` 1 to 4, `radical-workshop`, `pass3-student-screens` 1 and 2, `question-family-cases`, student large text 1 to 3, contrast and targets, keyboard and names, focus not obscured, and `pass3-student-journeys`, for main's new `calculatorKeypadJourneys.mjs`, which opens the Path player and a lesson. The 19 hold every browser check of the nine patches, and the label patch's. Main's own CI on `498674247c56` had not finished at 00:59 UTC. **The risk: a red in a job left out shows first on the pull request, not here.** CI's own run there is the last word.

**Row 416, the rest: ROW-416-PATH-TABS-ONE-ROW, HELD for the owner's own yes** (24 December, 08:38 UTC; the lanes lead's O59). `slice-patches/student-screens/row-416/ROW-416-PATH-TABS-ONE-ROW.patch`, sha256 `01e38a1fd35836fe6f9b4d46cb41d97a6efeee156aed9ba4c1ba5f35dbfa7309`. It goes on after set one, as nine (tree `9a08c198aa48`) or as eight; not on main alone, because PATH-MENU-AT-THE-LEFT changes the line beside it.

- **What a student sees on a phone:** the five tabs are one row, and there is less empty space under the title. The week starts 66px higher. New words, on a phone only: **Path, Mastery, Progress, CCMR, History**. Today they read Path, Mastery Overview, My Progress, CCMR, Practice History, and a laptop keeps those. A screen reader hears the whole names on both.
- **What stays:** the two rows of buttons. The place the student is on is never folded away (NAV-13), and five buttons do not fit one row. So row 416 is mended but for that.
- Pictures, CI's fonts, set one's nine without it and with it. Phone: [before](polish-student-screens/row-416/tabs-phone-before.jpg), [after](polish-student-screens/row-416/tabs-phone-after.jpg). Laptop, no change: [before](polish-student-screens/row-416/tabs-laptop-before.jpg), [after](polish-student-screens/row-416/tabs-laptop-after.jpg).
- **Ran** (rig `ea9fbd901`, no alarm): its own check `myMathPathLandmarks`, at 1366, 390 and 360 wide, and `myMathPathProgress`, both exit 0. The new checks go red on four breaks: no phone style, the names cut short for a screen reader, the wide gap kept, the tabs pushed right. Ledger 0, `switchLedger` 14 of 14, 1,205 platform tests near it pass. First load by content: 0 on sign-in, student Home and teacher Home.
- **Both teacher views, seen at 390 and 1366:** a teacher reading a student's My Math Path on a phone gets the same short names. The box there is narrower, so History still goes to a second row. Where the tabs stand under the title, as on a laptop in the classic view, there is 14px less space between them.
- **09:01 UTC, the audit: TAKE once the owner says yes**, for this patch and for set two's two new cuts, ROW-109 `713566990a65` and ROW-212 `4f3ae57e3adf`; all three trees confirmed. It found the five whole names in Chromium's accessibility tree at 390; at 200% text the tabs are one row at 390 and two at 320, nothing cut. ROW-212 is +1 byte on each Home on this main, ROW-109 is 0. Still owed: the full suite on set two, once the owner has answered.
- **ROW-212 in both teacher views, seen** (rig `ea9fbd901`, no alarm; tree `7de8dbd44521` against main; 1366 and 390 wide): a teacher reading a student's Learning Profile and all five tabs of My Math Path. Three lines there change ("can be practiced now", "open to practice now", "What the colors mean"), the same in classic and new. No British spelling is left on those screens, and nothing scrolls sideways.
- **Main's own, found by the audit, not changed here:** the tabs' words do not grow with larger text, and no tab tells a screen reader that it is the open one.
- **09:14 UTC, the full platform suite on tree `9a08c198aa48`: clean.** 22,910 run, 22,908 pass, 0 fail, 2 skipped, all four quarters exit 0.
- **Not run:** CI's other browser jobs. The simulator's My Math Path was not looked at in the two views (`myMathPathProgress` opens the simulator's Path). Q459 changes a teacher's view of the same file, so whichever lands second may need a join.

## Batch 4, 23 December: five patches from a second walk of the student's day, each HELD for the owner's yes

Base main `2e9ff54b9927`. `slice-patches/student-screens/batch-4/`. Each stands alone on that main.

| Patch | sha256 | Tree after | Bytes on each Home |
| --- | --- | --- | --- |
| HISTORY-NO-ANSWERS-YET (second cut, on `c9734b4b6bbe`; the first, `602bc31db373`, is withdrawn) | `72c1f0e9cbb2595ee66c664462c781e74dd090fcc9c6fc81dc9896bc22924df7` | `5ecaf62c0366` | 0, measured by the audit on this product file |
| PATH-MENU-AT-THE-LEFT | `8574f87aa588abd4b19bbaa32080f09688e0c860efa0835469868a3be2c0c5ce` | `59f7d87ee793` | 0 |
| HINT-LINES-AT-THE-LEFT | `af0b8277cd9b0d7954814ea4c60d83007d6ed2e9ccd95434fc213e849ede84dc` | `d95dbddce014` | +3 |
| REWARDS-WAITING-BUTTON | `ac2ffb1cb4962296aa8fcccbf83926985035a0d5c36b755e192e06186dd3ecba` | `a24ddd3cc148` | +4 |
| LABEL-BY-ITS-BOX | `4b7d4b60fa9f1fcd38a526f5f024113b7e9e88bb97ae64d261af153d77213f26` | `468834ddebc0` | 0 |

None adds to sign-in. The +3 and the +4 could not be brought to 0 (seven other forms tried): the owner's yes to each is the yes to its bytes.

| Patch | What a student sees change | Browser check, red on main and green on the cut | Pictures |
| --- | --- | --- | --- |
| HISTORY-NO-ANSWERS-YET | My Math Path, Practice History, before any answer: "Correct —" and "No answers yet. Each answer you check appears here." It said "0%" and "No answers match this view yet. New answers appear here automatically." With a skill chosen that has none of the loaded answers: "No answers for this skill in this list." ([before](polish-student-screens/batch-4/history-skill-phone-before.jpg), [after](polish-student-screens/batch-4/history-skill-phone-after.jpg)). When the history could not be loaded, only the red message, with no sentence about answers ([before](polish-student-screens/batch-4/history-not-loaded-phone-before.jpg), [after](polish-student-screens/batch-4/history-not-loaded-phone-after.jpg)). | `myMathPathProgress.mjs` | laptop: [before](polish-student-screens/batch-4/history-laptop-before.jpg), [after](polish-student-screens/batch-4/history-laptop-after.jpg) phone: [before](polish-student-screens/batch-4/history-phone-before.jpg), [after](polish-student-screens/batch-4/history-phone-after.jpg) |
| PATH-MENU-AT-THE-LEFT | My Math Path on a phone: the menu starts at the left, as on every other screen, and the title has room above it | `myMathPathLandmarks.mjs` | phone: [before](polish-student-screens/batch-4/path-phone-before.jpg), [after](polish-student-screens/batch-4/path-phone-after.jpg) |
| HINT-LINES-AT-THE-LEFT | Home, under "Past due", and Assignments, under the tabs: one line was centred on a page where all else starts at the left | `findWorkJourneys.mjs`, `ONLY=glance` | laptop: [before](polish-student-screens/batch-4/assignments-laptop-before.jpg), [after](polish-student-screens/batch-4/assignments-laptop-after.jpg) phone: [before](polish-student-screens/batch-4/assignments-phone-before.jpg), [after](polish-student-screens/batch-4/assignments-phone-after.jpg) |
| REWARDS-WAITING-BUTTON | My Rewards: "Trade 100 points for a pass" can be read while it waits. Contrast 3.09 before; 5.44 light, 7.77 dark after. **A teacher's rewards screens use the same buttons** | `findWorkJourneys.mjs`, `ONLY=waitingReward` | laptop: [before](polish-student-screens/batch-4/rewards-laptop-before.jpg), [after](polish-student-screens/batch-4/rewards-laptop-after.jpg) phone: [before](polish-student-screens/batch-4/rewards-phone-before.jpg), [after](polish-student-screens/batch-4/rewards-phone-after.jpg) |
| LABEL-BY-ITS-BOX | A "solve for y" question on a laptop: "y =" is 15px from its box; it was 249px away | `literalAnswerRow.mjs` (new) | laptop: [before](polish-student-screens/batch-4/label-laptop-before.jpg), [after](polish-student-screens/batch-4/label-laptop-after.jpg) |

**One clash in product code.** LABEL-BY-ITS-BOX and batch 1's ROW-24 change the same line of `src/LiteralGrader.jsx`. If ROW-24 lands first, use `LABEL-BY-ITS-BOX-AFTER-ROW-24.patch`, sha256 `a3ddbd3c2ab67972a55de33e1ae9dd7b2069cc0067a3d74cac63bf03cec6d6ec`, the same change on top of it.

**With the question screen lane's `COMBINED-NINETEEN`** (`39db6ce5…8d85`), which changes that file too: all twenty-six of mine and its nineteen, in both orders. The product code comes out the same either way, clashes are in ledger records only (join both sides, then `--write-pending --prune`), 961 of 961 tests that name the two files pass, and "y =" is 15px from its box.

**All twenty-six together** (batches 1 to 4 and the interval) make tree `8e56c3db8e55` on this main (with the after-ROW-24 form). One more clash in ledger records: `StudentAssignmentsCenter`. Ledger 0. No server function.

**Not run yet:** the full platform suite on the twenty-six; it is under way. **Batch 4 is not READY until its result is here.** Not run: mutations beyond red on main, the rules suite, build:firebase, the other browser workflows.

**Given to the question screen lane, whose file it is** (lanes lead's ruling): on a laptop, words that scroll under the fixed task card show faintly through the band beside it. [Before](polish-student-screens/batch-4/band-laptop-before.jpg), [with a solid band](polish-student-screens/batch-4/band-laptop-after.jpg).

**Seen on this walk, not cut** (both seen in Inter only; not yet confirmed in CI's fonts):

| Where | What a visitor sees | Embarrassing | Who sees it | File |
| --- | --- | --- | --- | --- |
| My Math Path, CCMR, the search box | its example words are cut off: "…TSIA2 Algebraic Reasoning, or ASVAB M" on a laptop, "Try ACT F 502, recursive sequence, S" on a phone | yes | students | `src/components/student/CCMRHub.jsx` |
| My Math Path, the tabs, "Go to this week's Path", "View and continue this week's Path" | the buttons are in Arial, the words round them in Inter | a little | students | `MyMathPathApp.jsx` and the screens it draws; mine next |

**Not walked:** the Live Challenge join screen and a finished lesson's result page.

## Batch 3, 23 December: five patches, each HELD for the owner's yes

Base main `2e9ff54b9927`. `slice-patches/student-screens/batch-3/`. Each stands alone on that main. No patch changes a word on a screen.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| PHONE-TASK-FRACTION | `da50cbf9746b895ba650793d5199868a3e164e6c557e67eed1b290e898b28c7b` | `ce5d2269ec97` |
| GRADES-BOXES-APART | `74da28d671f46539bfd01cef34a3fa27b624be936126502bf3e8e6e574583134` | `8d75dd459d5f` |
| GRADES-BOXES-APART-AFTER-CAUGHT-UP (second form, only where the new-teacher lane's grades-caught-up `6882617213ae` lands first; use one form, never both) | `eae5fe26e54a3a2ee7a300c7df303f2a10d2deb2b7bc41c6f875e1e02e933215` | `67f5e70230b6` (on their tree `6fa8cc1ab264`) |
| WORDS-START-AT-THE-LEFT | `283dccb7ef4f3b9dd150cd6b8f34ffb9d2796791bdca4a2b8e355af668e28181` | `3381a001027a` |
| F57-TAB-WHILE-LOADING | `48d8d8abd227bf430bdd74655a9df2f97301ac818f4859db41aa063fb6da19bf` | `c29154341f65` |
| BLANK-POWER-RAISED | `1b405074d6461c59aae9deaba35924dfc965d153f8f8f82ce345d9bad99e1228` | `3a9c62d86ee8` |

| Patch | What a student sees change | Browser check, red on main and green on the cut | Pictures |
| --- | --- | --- | --- |
| PHONE-TASK-FRACTION | A lesson on a phone: the fraction in the task is whole. The 8 of 6/8 went behind the button under it | `keyboardPhoneJourneys.mjs` | phone: [before](polish-student-screens/batch-3/fraction-phone-before.png), [after](polish-student-screens/batch-3/fraction-phone-after.png) |
| GRADES-BOXES-APART | Grades: 18px between "What changed" and "Ways to raise your grade", which touched | `studentGradesRaise.mjs` | laptop: [before](polish-student-screens/batch-3/grades-laptop-before.jpg), [after](polish-student-screens/batch-3/grades-laptop-after.jpg) phone: [before](polish-student-screens/batch-3/grades-phone-before.jpg), [after](polish-student-screens/batch-3/grades-phone-after.jpg) |
| WORDS-START-AT-THE-LEFT | My Math Path and Tests & Exams: headings and lines start at the left; some were centred. On Tests & Exams, 18px above "My Course Tests" | `innerScreenBackJourneys.mjs`, `ONLY=sides` | Path laptop: [before](polish-student-screens/batch-3/path-laptop-before.jpg), [after](polish-student-screens/batch-3/path-laptop-after.jpg) phone: [before](polish-student-screens/batch-3/path-phone-before.jpg), [after](polish-student-screens/batch-3/path-phone-after.jpg) Tests laptop: [before](polish-student-screens/batch-3/tests-laptop-before.jpg), [after](polish-student-screens/batch-3/tests-laptop-after.jpg) phone: [before](polish-student-screens/batch-3/tests-phone-before.jpg), [after](polish-student-screens/batch-3/tests-phone-after.jpg) |
| F57-TAB-WHILE-LOADING | Nothing looks different. A student who tabs onto a button while it says "Loading this question…" stays there; the cursor was pulled into the answer box (F57) | `restoredDraftFocusRaceJourneys.mjs`, `ONLY=loading` | none: nothing to see |
| BLANK-POWER-RAISED | Rational Exponents: the label "x^5 · x^3 = x^?" raises its question mark; two of the three labels drew it on the line | `mathSpeech.mjs`; red when the fix is taken out | laptop: [before](polish-student-screens/batch-3/power-laptop-before.jpg), [after](polish-student-screens/batch-3/power-laptop-after.jpg) phone: [before](polish-student-screens/batch-3/power-phone-before.jpg), [after](polish-student-screens/batch-3/power-phone-after.jpg) |

**All twenty-one together** (batch 1, the interval's fourth cut, batch 2, batch 3) make tree `22f1f8e79345` on this main. New clashes, in ledger records only: `WeeklyPathGoalPanel` and `mathDisplayFormat`. Ledger 0.

**What ran.** Every browser check above, behind the proved rig, at 1366 and 390, except the fraction (390 only) and F57 (1366 only: touch screens do not take the cursor). For F57, also every other scene of its driver but `repeat`. The platform test files that name what each patch touches: all pass. Mutations: F57 three, the raised question mark one, all red. Ledger 0 on each. No server function.

**First load by content:** each of the five is 0 on sign-in and on each Home.

**Full platform suite, clean:** all twenty-one together on main `2e9ff54b9927`, tree `22f1f8e79345`, alone, 07:28 UTC: 22,184 run, 22,182 passed, 0 failed, 2 skipped (the two `real callable` tests, which need an emulator). **Batch 3 is READY for the audit.** Not run: the rules suite, build:firebase, the other browser workflows.

## Batch 2, 23 December: ten patches, each HELD for the owner's yes

Base main `2e9ff54b9927`. `slice-patches/student-screens/batch-2/`. Each stands alone on that main.

| Patch | sha256 | Tree after | Bytes on each Home |
| --- | --- | --- | --- |
| ROW-368-PATH-SAYS-NOT-CORRECT | `2087411386d3e77570fa544b304d1f96a95ce6d018c8b0a8e6bc38cf07fb1061` | `84358801cea7` | 0 |
| ROW-180-WAITING-BUTTONS | `02b3becdcab530cb8a8945811968eaee772cc7d2d685c25091b6c83837783125` | `4117dfa9b9ad` | 0 |
| ROW-109-LIVE-NOT-CORRECT | `f2e191f93847b2e551b34924b72c9c494e3743c7c9e928033b2b8bac9e074613` | `020298e3e3b2` | 0 |
| ROW-235-PATH-COULD-NOT | `81375b6e167264355a9d02ff436737208889a9011870782e0508c03ec930d8c8` | `10cb477370ea` | 0 |
| ROW-266-TEST-NOT-TAKEN | `74e09b6e55379baf9a13f1319fed645abd9fe7ef720276ec929a16373bf104b9` | `14f660d69fc9` | -1 |
| SHARES-ADD-TO-100 | `375459e62e779c8be40f5dcf0012c1c2f5d997340f5a7376b7fd6928d065b0ef` | `f120e5d201aa` | 0 |
| ROW-210-ROUND-NOT-DRAWN | `8890af027824796622d55b1d62c636ce32439083201cc78746a9a987429ee237` | `15590653f8b2` | 0 |
| TIED-MEDAL | `ce8e84edb26c28c8b27f7f1074990d98daa0080d87150e05f0ea2af342b95b23` | `4783ad112800` | 0 |
| FOCUS-ON-ONE-BOX | `f89449ad5af4d4f0f029ff377e8c006c97760513c9c649253e63c53508ada5ee` | `8f2f731aee3e` | 0 |
| ROW-212-PRACTICE-SPELLING | `268dedcbdffa1896a6d9945814bcf18a7166009bf05b6488f2bf6be9aca3f8f2` | `913b4fa98c3c` | +1 |

First load, each patch by itself, by content: none adds to sign-in. ROW-212 adds **1 byte** on each Home, because three first-load files hold its words; four other ways of writing it cost the same or more, so its yes is the yes to that byte. ROW-266 and SHARES no longer add any (they were +18 and +9). Landing fact, not a condition: the twenty-one together are 81 bytes fewer on each Home.

| Patch | What a student sees change | Browser check | Pictures |
| --- | --- | --- | --- |
| ROW-368-PATH-SAYS-NOT-CORRECT | My Math Path, a wrong answer: "Not correct · 2 tries left" comes first. Part right: "Partly right · 1 try left" (rows 368 and 287) | `showTheStep.mjs` | laptop: [before](polish-student-screens/batch-2/368-laptop-before.jpg), [after](polish-student-screens/batch-2/368-laptop-after.jpg) phone: [before](polish-student-screens/batch-2/368-phone-before.jpg), [after](polish-student-screens/batch-2/368-phone-after.jpg) |
| ROW-180-WAITING-BUTTONS | "Check my answer" and "Lock In Answer" can be read while they wait. Contrast 1.37 before; 4.70 light, 4.76 dark after (rows 180 and 82) | `showTheStep.mjs`, `liveChallengeChoiceKeyboard.mjs` | laptop: [before](polish-student-screens/batch-2/180-laptop-before.jpg), [after](polish-student-screens/batch-2/180-laptop-after.jpg) phone: [before](polish-student-screens/batch-2/180-phone-before.jpg), [after](polish-student-screens/batch-2/180-phone-after.jpg) |
| ROW-109-LIVE-NOT-CORRECT | Live Challenge: "0% credit" becomes "Not correct" | `liveChallengeChoiceKeyboard.mjs` | laptop: [before](polish-student-screens/batch-2/109-laptop-before.jpg), [after](polish-student-screens/batch-2/109-laptop-after.jpg) phone: [before](polish-student-screens/batch-2/109-phone-before.jpg), [after](polish-student-screens/batch-2/109-phone-after.jpg) |
| ROW-235-PATH-COULD-NOT | My Math Path, the server fails: "…Try again in a moment. If it keeps happening, tell your teacher this number: path-4821." Nothing about an administrator | `pathSessionEnd.mjs`, green on the cut; its scene cannot load on main, so red is shown by the unit test | words in its note |
| ROW-266-TEST-NOT-TAKEN | Grades, a Test not taken: "Not counted yet — nothing has been recorded for this assignment." | no permanent one; seen in the demo school | laptop: [before](polish-student-screens/batch-2/266-laptop-before.jpg), [after](polish-student-screens/batch-2/266-laptop-after.jpg) phone: [before](polish-student-screens/batch-2/266-phone-before.jpg), [after](polish-student-screens/batch-2/266-phone-after.jpg) |
| SHARES-ADD-TO-100 | Grades: the section shares add to 100 (9, 9, 73 and 9, not 74) | none; unit test | numbers only |
| ROW-210-ROUND-NOT-DRAWN | Live Challenge, a round it cannot draw: "This question can’t be answered here. Tell your teacher." | none: not reached on a screen; source test | words in its note |
| TIED-MEDAL | Live Challenge: "T-1st" on one line inside its medal | no permanent one; the medal alone was measured, 2 lines on main and 1 after | laptop: [before](polish-student-screens/batch-2/medal-laptop-before.jpg), [after](polish-student-screens/batch-2/medal-laptop-after.jpg) |
| FOCUS-ON-ONE-BOX | A question with one box no longer says "Focus on: Expression for y." | `submitAndFinishJourneys.mjs` | laptop: [before](polish-student-screens/batch-2/focus-laptop-before.jpg), [after](polish-student-screens/batch-2/focus-laptop-after.jpg) phone: [before](polish-student-screens/batch-2/focus-phone-before.jpg), [after](polish-student-screens/batch-2/focus-phone-after.jpg) |
| ROW-212-PRACTICE-SPELLING | "practice", not "practise"; "colors", not "colours" | `myMathPathProgress`, `pathTopicBrowser`, `pathSessionEnd`, `afterLastMiss`; red on main seen for the first | words in its note |

**Re-cut after the audit's reading** (its page: `claude/lane-ll-audit-student-polish` at `f1dfd17bb`). SHARES: the rule now sits where the number is printed, and changes a row only when its shares do not already add to 100; the earlier cut changed some right ones. ROW-210: the sentence ends at "Tell your teacher.", because the round may be the last. ROW-266: a check that an excused Test keeps its own sentence. ROW-212: its note names the one line a teacher also reads. Withdrawn: `60fafa5a`, `7df5655e` (266); `009faa3a`, `16ab9380` (shares); `306dc5aa` (210); `38f7ae2a` (212, note only). The audit's other verdicts on batch 2: TAKE, once the owner says yes.

**All sixteen together** (batch 1, the interval, batch 2, in the order they are listed) make tree `da796ee7a1ba` on this main (`3b8f57b296b8` with the interval's second cut, which is what the stopped run below held). They clash in ledger records only: `PathSessionPlayer`, `studentGradeCenterModel`, `LiveChallengeFieldQuestion` and `QuestionEngine`, each under `docs/plans/switch-ledger/src/`. Joining both sides' entries, in key order, is enough.

**Full platform suite.** On all sixteen, on the older main `e9327740ce0d`, alone: 22,173 run, 22,169 passed, 2 failed, 2 skipped. The test rebound in batch 1 passed. The two failures were this lane's, and neither was product code: row 109's driver took a screenshot without the touch helper (mended in the patch), and the script that stacks the patches wrote ledger entries out of order (not in any patch). **Full platform suite, clean:** all twenty-one together on main `2e9ff54b9927`, tree `22f1f8e79345`, alone, 07:28 UTC: 22,184 run, 22,182 passed, 0 failed, 2 skipped (the two `real callable` tests, which need an emulator). **Batches 1 and 2 and the interval patch have the audit's TAKE and are READY for the owner's yes.** (A run before it was stopped and does not count: this lane's own browser servers had used up the machine's file watchers.)

**Not run:** the rules suite, build:firebase, the other browser workflows. **No server function changes.** Row 109 shares no line with the Live Challenge lane's `LC-SHARED-DEVICE` as that patch stood at 04:05 UTC; the two were not tried together.

**Two pairs, tried together in both orders** (asked by the lanes lead): row 24 with NO-EMPTY-FORMULA-BOX, and row 23 with NO-STAMP-OVER-ANSWER. Product code merges, their nearby tests pass (57 and 58), ledger 0. Records to re-cut: `LiteralGrader.jsx.json` and `QuestionEngine.jsx.json`.

## Ready for audit, 23 December: INTERVAL-KEEPS-BOTH-ENDS, HELD for the owner's yes

A student is shown wrong mathematics on main today. `slice-patches/student-screens/interval/INTERVAL-KEEPS-BOTH-ENDS.patch`, **fourth cut**, base main `2e9ff54b9927`, sha256 `b56985893d5c43bf123b2d8369c8b93cef7dfecbeba01506d906805ad3f026f4`, tree after `a423dbafa830ff260cab42742139526a7b6d96f1`. Withdrawn: `d7e5a7de…67aa` (the same product code; the audit's test values were added after it), `42d5776b…3228` (its mended brackets were a little heavier than the others, so the half-open choice, often the right answer, stood out; the worksheet lane saw it) and `679fe284…7f67`. Found by the worksheet audit.

| Written in the lesson | Drawn on main | With the patch |
| --- | --- | --- |
| [0, ∞) | 0, ∞) | [0, ∞) |
| (−∞, 1] | (−∞, 1]) | (−∞, 1] |
| [2, ∞) ∪ (−∞, 1] | mangled | as written |
| [a, b] | an unknown command, in part | [a, b] |

Pictures, the real third Warm-Up question of Inverse Linear Functions: laptop [before](polish-student-screens/interval/interval-laptop-before.jpg), [after](polish-student-screens/interval/interval-laptop-after.jpg); phone [before](polish-student-screens/interval/interval-phone-before.jpg), [after](polish-student-screens/interval/interval-phone-after.jpg). Every form [side by side](polish-student-screens/interval/all-forms-after.png): the brackets are one face and one weight, so no choice stands out.

**The cause and the cure.** MathLive's plain-text reader wants brackets in matching pairs. One new function in `src/mathDisplayFormat.js` writes the broken ends as MathLive's own bracket commands; one line in `src/MathDisplay.jsx` calls it last. Every choice, label, card and equation that MathDisplay draws goes through that line. A formula drawn as LaTeX never had the fault. Read aloud and the screen reader's words were already right, and are now tested. No stored answer and no marking changes. The paper side can call the same function; the worksheet lane has been asked.

**An interval inside round brackets.** The audit found that the second cut drew "(domain: [0, ∞))" and "([0, 3) ∪ (5, 8])" as nothing, because MathLive counts quoted brackets. It does not count the bracket commands, so this cut draws them, and "(x ∈ (0, 5])", rightly with no further change. All three are in the unit test, and so is "(a + b]", left as written.

**What ran on this cut.** The unit test reads what MathLive itself makes of 32 intervals in 5 settings each, and of every interval in the built-in lesson files; four mutations turn it red, one of them the old quoted brackets. `mathSpeech.mjs` behind the proved rig, at 1366 and 390: red on main, green with the patch. All 50 platform test files that name the maths display, on the sixteen together: 523 of 523. Lint 0, ledger 0. First load by content 0, 0 and 0. No server function.

**Not run on this cut:** the rules suite, build:firebase.

**On the newest main `2e9ff54b9927`:** batch 1's five patches and the interval patch apply as they are. Trees there: ROW-24-YOUR-ANSWER `521fee2c9912`, ROW-23-ONE-CONTINUE `00e1582bf4e9`, ROW-168-ASSIGNMENTS-OPENS-ON-WORK `3731af7c3e84`, ROW-55-DUE-TODAY-ONCE `bb97ba3cee8b`, ROW-246-RADICAL-FACTORS `c3d5801f7092`, INTERVAL-KEEPS-BOTH-ENDS `a423dbafa830` (fourth cut).

## Batch 1, 04:58 UTC on 2026-12-23: five patches, ready for audit, each HELD for the owner's yes

Base main `e9327740ce0d`. Patches in `slice-patches/student-screens/batch-1/`. Each stands alone on main. In the order below they stack to tree `8d5596bf3d965e5cbfd322b6b8a9f5eeafbe9563`, and the ledger exits 0 for each and for the five as one.

| Patch | sha256 | Tree on main | Home first load, bytes by content |
| --- | --- | --- | --- |
| ROW-24-YOUR-ANSWER | `991b99dde6f4d6a53c572c4e5e63ce334ac4543578288a68dad30aeb57660c65` | `ae6a04882a3ce9f9eb02078dd6524a5cb372469f` | 0 |
| ROW-23-ONE-CONTINUE | `9f99aad585e3046a82a2f0f445c8f2f857ad3efcc810cf36b34c85db97901941` | `461f0fa760e446688e39a9fe2db538333adb4d9a` | -72 |
| ROW-168-ASSIGNMENTS-OPENS-ON-WORK | `cec584528d7d975cce5c2447cb9599c13f8b213e1fdda3e8ac2c8f2430c75066` | `4ab5fdf170a34cc1e7644b8b801a189ce2e4cdf2` | 0 |
| ROW-55-DUE-TODAY-ONCE | `0f4c65723bd78aa424f22364c29083472f484450488b7f3765ebe8c71a028153` | `c468a3930b97b59d3aabe8b072d7415737761453` | -9 |
| ROW-246-RADICAL-FACTORS | `ba2384362427c8f5989421b3aabe8722be8587c9c49d1f15d1add1dc4a3d73de` | `6dcc1b0e15d63397bcc70e85893a7d2dee10eedb` | 0 |

Sign-in is 0 for all. The five together: 81 bytes fewer on the student Home and on the teacher Home.

| Patch | What a student sees change | Browser check, red on main and green with it | Pictures |
| --- | --- | --- | --- |
| ROW-24-YOUR-ANSWER | The equation box: "Literal Equations" becomes "Your answer"; "type expression for y" becomes "Type your answer" | `submitAndFinishJourneys` | laptop: [before](polish-student-screens/batch-1/24-laptop-before.jpg), [after](polish-student-screens/batch-1/24-laptop-after.jpg) phone: [before](polish-student-screens/batch-1/24-phone-before.jpg), [after](polish-student-screens/batch-1/24-phone-after.jpg) |
| ROW-23-ONE-CONTINUE | A finished section has one Continue button, in the bar. The gold card says "Next: Classwork". "You completed all 1 Warm-Up question." becomes "You finished the Warm-Up question." | `submitAndFinishJourneys` | laptop: [before](polish-student-screens/batch-1/23-laptop-before.jpg), [after](polish-student-screens/batch-1/23-laptop-after.jpg) phone: [before](polish-student-screens/batch-1/23-phone-before.jpg), [after](polish-student-screens/batch-1/23-phone-after.jpg) |
| ROW-168-ASSIGNMENTS-OPENS-ON-WORK | Assignments opens on Upcoming when Active is empty and Upcoming is not. No words change | `findWorkJourneys (newWork)` | laptop: [before](polish-student-screens/batch-1/168-laptop-before.jpg), [after](polish-student-screens/batch-1/168-laptop-after.jpg) phone: [before](polish-student-screens/batch-1/168-phone-before.jpg), [after](polish-student-screens/batch-1/168-phone-after.jpg) |
| ROW-55-DUE-TODAY-ONCE | One lesson due today: "Due today" twice on Home, not four times. The small heading "DUE TODAY" becomes "DO THIS NEXT" | `studentHomeToday` | laptop: [before](polish-student-screens/batch-1/55-laptop-before.jpg), [after](polish-student-screens/batch-1/55-laptop-after.jpg) phone: [before](polish-student-screens/batch-1/55-phone-before.jpg), [after](polish-student-screens/batch-1/55-phone-after.jpg) |
| ROW-246-RADICAL-FACTORS | Radical Workshop on a phone: two factors stay on one line. No words change | `radicalWorkshop (phone)` | phone: [before](polish-student-screens/batch-1/246-phone-before.jpg), [after](polish-student-screens/batch-1/246-phone-after.jpg) |

**What ran.** Browser checks behind the shared rig, proved first, at 1366 by 768 and 390 by 844. A mutation for each: the fix taken out turns its test or driver red. Lint 0. Build 0. First-load budget within baseline. No server function is touched.

**Full platform suite on the five, alone: 22,162 run, 22,158 passed, 2 failed, 2 skipped.** Both failures were looked into, and there has been no second full run:

1. `sectionCompletionAchievement.test.mjs` held the source text of the button that row 23 takes off the card. What it protects still holds: the bar's button names the next section and opens it. The test now checks that button, and goes red when the button is sent elsewhere or left out. This is a test-only change made after the run; the product code is what the suite ran on.
2. `testsAffected.test.mjs` fails on plain main in this container too: it reads past pull requests and the clone was shallow. With the history fetched it passes on the five.

Both files, and `submitAndFinish.test.mjs`, then passed: 31 of 31. Batch 2's full run will be on top of these five.

**Not run:** the rules suite, build:firebase, the other browser workflows.

**Said plainly:** row 246's other half, the task written as code on a phone, did not reproduce on this main. The Matrix Lab half is left alone: two wide matrices still go one under the other on a phone, and that reads correctly. Row 24's empty pale square is NO-EMPTY-FORMULA-BOX, another lane's; both patches change `LiteralGrader.jsx`, on neighbouring lines. Row 23 and NO-STAMP-OVER-ANSWER both change `QuestionEngine.jsx`. I have not tried either pair together.

## Notes on the claims

**Changed since the claims.** Row 388 is held by the lanes lead's ruling. Item 11's second half (two names for the exit ticket) is dropped: the first mention is spelled out on purpose, and tests hold it. Row 176 is not cut: the sentence was written on purpose, so it is a question for the owner: should a class not linked to TEAMS show no TEAMS box at all?

**Row 388, a note for whoever lands `StaarShell.css` first.** Read from the code, not tried. References opens at the right (`.staar-floating`, line 546) at the real test's size, 604 by 604, whatever the screen. At 1024 wide that is more than half of it, and the calculator takes most of the rest. I would make the first size smaller between 701 and 1100 wide, and leave 604 above that:

```css
@media (min-width: 701px) and (max-width: 1100px) {
  .staar-floating:not(.is-sheet) { width: min(440px, 45vw); height: min(420px, calc(100dvh - 134px)); }
}
```

It can still be dragged by its title and made larger from its corner, and its contents already scroll. To check: the sheet's formulas at 440 wide, and 200% text, where a smaller window scrolls more. The question for the owner: may the window open smaller than the real test's on a small screen?

## Claims, 04:10 UTC on 2026-12-23 (as sent)

Checked against main `e9327740ce0d`, the rows' HELD BY words, and 1,083 patch files on the 75 most recently changed branches (searched by on-screen words and by file). Numbers are the polish walk's; "gather" means a row on the lanes lead's collecting page. Rows are read in the code so far, not yet reproduced on a screen.

| Order | Row | What | File |
| --- | --- | --- | --- |
| 1 | 24, the rest | "Literal Equations" as the title, "type expression for y" in the box | `src/LiteralGrader.jsx` |
| 2 | 23, the rest; 256, the card's half | Two "Continue to…" buttons after a finished section; "You completed all 1 … question" | `src/QuestionEngine.jsx` |
| 3 | 168 | Assignments opens on "Active · 0" and "Nothing in this group" | `src/components/student/StudentAssignmentsCenter.jsx` |
| 4 | 55 | "Due today" four times on Home for one test | `src/components/student/StudentDashboardView.jsx` |
| 5 | 109, gather P37 | Live Challenge, a wrong answer: "0% credit +0 points" | `src/components/liveChallenge/LiveChallengeStudent.jsx` |
| 6 | 246 | Radical Workshop's task as code on a phone; roots and product boxes broken over two lines | `src/tools/radicalWorkshop/RadicalWorkshop.jsx`, `src/tools/matrixLab/` |
| 7 | 368, 287 | My Math Path: nothing says the answer was wrong | `src/components/student/PathSessionPlayer.jsx` (not the shared server file) |
| 8 | 235 | My Math Path: "an administrator can use the diagnostic ID" | `src/services/pathSessionService.js` |
| 9 | 180 and 82, the button | "Check my answer" and "Lock In Answer" white on pale grey | `src/components/student/PathSessionPlayer.jsx`, `src/components/liveChallenge/LiveChallengeStudent.jsx` |
| 10 | 266 | Grades: "no gradeable questions" beside Start on a Test | `src/platform/student/studentGradeCenterModel.js` |
| 11 | gather (rubric guides) | Grades: section shares add to 101%; two names for the exit ticket | `src/platform/student/studentGradeCenterModel.js`, `src/components/student/StudentGradeCenter.jsx` |
| 12 | 212, gather | British spelling: "practised", "practise" | `src/platform/mastery/progressPresentation.js`, `src/components/student/`, `src/platform/path/` |
| 13 | 176, gather | Grades: "Your class is not connected to TEAMS yet." | `src/components/student/StudentGradeCenter.jsx` |
| 14 | gather P38 | Live Challenge: "T-1st" spills out of its medal | `src/components/liveChallenge/ChallengeShellParts.jsx` |
| 15 | 210, gather | Live Challenge: "Replace this round before students play", shown to a student | `src/components/liveChallenge/LiveChallengeFieldQuestion.jsx` |
| 16 | 388 | STAAR at 1024 wide: two windows hide the question | `src/components/staar/StaarShell.css` (the accessibility lane has colour patches in this file) |
| 17 | gather (solver design) | "Focus on: w." alone after a miss | `src/platform/student/submitCost.js` |

**Looked at and not taken:** 231, 232, 233, 318, 322, 324, 325 and the open halves of 166 and 256 are drawn from `src/app/student` or `src/App.jsx` (the integrator's). 236 is in `SecureExamContainer.jsx`, where three lanes already are. 237 and 238 are Recovery. 387 is held: `LC-SHARED-DEVICE.patch`, `claude/lane-live-challenge-game-design`. The white letters A to D on My Math Path are held: `A11Y-K`. 343 is question content.

## Main moved to `5083a3cd6aac` (19:45 UTC, 23 December)

#901, a teacher sees their own classes: 40 files, teacher screens, `functions/shared/classModel.mjs` and the teacher test school. **None is mine; all 26 apply unchanged, same sha256.** Stacked: tree `31a7c19c3bce`, `npm run ledger:switches` exit 0. The platform tests #901 changed, with `switchLedger`: 29 of 29.

**How the last full pass is ordered now,** so that each job not yet started runs once:

- **On `7ce89961f5ce`, tree `cc74c092faba`, 28 jobs** that load no file #901 changed (followed through the imports of each driver and page): the keyboard sweeps, interactive capabilities, path tools, question families, `pass3-student-screens`, the radical jobs, `response-formats`, `accommodation-review`, `student-replays`, `every-question-renders`, `student-representations`, the Work View matrix and stage 4.
- **On the newest main at that time, the other 54:** they load the changed test school, a changed teacher screen or `classModel.mjs`. A few had already finished on `7ce89961f5ce` and run again there.
- **21:14 UTC: the 28 on `7ce89961f5ce`, tree `cc74c092faba`: 28 of 28 exit 0, 0 fail, 0 not run.** They ran in CI's fonts.
- **21:14 UTC: the other 54 started** on `5083a3cd6aac`, still the newest main then, tree `31a7c19c3bce`, ledger 0. The runner with no filter names 82 jobs there too. **Not finished; nothing here is READY.** Behind them, on the newest main: the platform suite, the plain checks, `tests/tools`, `build:firebase` and the 38 emulator suites.
- **22:37 UTC: `student-teacher-journeys` on `5083a3cd6aac`, tree `31a7c19c3bce`, CI's fonts: 16 of 17 jobs PASS,** `colleagueClassJourneys.mjs` among their commands, exit 0. PASS: `teacher`, `teacher-case-review`, `question-editor`, `teacher-drafts`, `district-id`, `radical-server-grading`, `honors-ccmr`, `submit-and-finish`, `restored-draft-focus`, `step-algebra-operand`, `private-controls`, `app-urls`, `student`, `student-grade-journeys`, `student-teaching`, `pass3-student-journeys`. **`teams-family-emails` exit 1,** the same known local row as below (two drivers, exit 9). 37 jobs are left. The audit has confirmed this tree, and that the 28 load nothing #901 changed.
- **00:08 UTC, 24 December: the remaining 18 `accessibility-certification` jobs on `5083a3cd6aac`, tree `31a7c19c3bce`: 18 of 18 PASS** (ratchet, contrast light and dark, keyboard and names, large text 1 to 3, teacher large text 1 to 3, teacher sweep 1 to 3, focus not obscured, the maths tools lab three times, the new teacher view). So far 62 of 82 pass, 1 is the known local red, 19 are left.
- **01:26 UTC, 24 December, the last group:** 14 more PASS (Test Cycle tools and lifecycle, the Live Challenge jobs, `student-runtime` 1 to 4, `pass3-student-screens-2`, `pass3-secure-screens`, readability). `theme-certification/forced-colours/desktop` exit 1: **the runner's known local row**, one planted case (`math-fixed-colour`, light) that this container's newer Chromium does not show; red on main alone. The certification itself, 194 readings of 97 scenes, passes. The other three forced-colours jobs hold the same case. CI vouches for that line.
- **01:49 UTC, 24 December: DONE. 82 of 82 ran: 77 exit 0, 5 exit 1, all five known local rows.** [Every job with its exit code, main and tree](polish-student-screens/last-full-pass.md). This is evidence for the 26 together, not for set one.
- **Earlier results on `7ce89961f5ce`** (19:45 UTC; `teacher-drafts` and `district-id` PASS after that): `accommodation-review`, `response-formats`, `teacher`, `teacher-case-review`, `question-editor` PASS. **`teams-family-emails` exit 1 here:** exactly the row in the runner's `KNOWN-LOCAL-RESULTS.md` (`teamsEmailPage.mjs` and `teamsReportCardPage.mjs`, exit 9, every check in both passed; the drivers answer the outside address themselves and the rig cannot tell). No patch of mine touches Teams or email. CI has to vouch for that job.

## Main moved to `7ce89961f5ce` (19:18 UTC, 23 December)

#951, step credit is for progress toward the answer. It changes the step solver, multi-relation algebra, linear intercepts and the server's marking of a step. **None of its files is mine; all 26 apply unchanged, same sha256.** Stacked: tree `cc74c092faba`, `npm run ledger:switches` exit 0.

- **THE LAST FULL PASS, by the lanes lead's ruling of 19:30 UTC:** all 82 browser jobs run once here, on `7ce89961f5ce`, tree `cc74c092faba`, the ones not started first. The audit has confirmed that tree. With no filter the runner names 82 jobs for it, the same 82 as before. The run on `716113f5d045` ends with the two jobs it has running; its finished jobs, 11 of 11 pass, stay as evidence for that main.
- **Behind them, on whatever main is newest:** the full platform suite, the plain checks, `tests/tools`, `build:firebase`, all 38 emulator suites.
- **If main moves again:** only those suites, and the browser jobs a build comparison truly names. CI's own run on the pull request, all jobs on the exact tree, is the final word before a merge.

## Main moved to `716113f5d045` (18:18 UTC, 23 December)

#949, odd root powers in Step Algebra: six files, none mine. **All 26 apply unchanged, same sha256.** Stacked: tree `f46272cc1fdf`, `npm run ledger:switches` exit 0. Its new test and `switchLedger.test.mjs` on the stack: 22 of 22.

- **Which browser jobs run where, by the lanes lead's ruling of 18:25 UTC** (two built files differ from `6cfea1a5890e`: the Step Algebra verdict and the editor's Pre-Flight worker). It takes the place of the split in the sections below.
  - **76 of the 82 run here, on `716113f5d045`, tree `f46272cc1fdf`:** the 63 that had not started, the two that were running, and 11 finished ones whose checks name Step Algebra, a radical step, the systems workspace, the Representation Bridge or a worked example: `student-runtime`, `-2`, `-3`, `-4`, `pass3-student-screens`, `-2`, `radical-step-algebra/solves`, `path-tool-browser-contract`, `question-family-cases-browser`, `pass3-test-cycle-rich-tools`; and `pass3-secure-screens`, added at 18:25, because `secureExamNavigation.mjs` makes moves in Step Algebra inside a secure Test (lines 1320 to 1401). It runs last.
  - **The other six run again too, last:** `live-challenge-option-b`, `pass3-test-cycle-lifecycle`, `pass3-live-challenge-shell`, `pass3-graph-feature-rush`, `pass3-systems-rush-screens`, `pass3-graph-the-line`. They all passed on `6cfea1a5890e`, tree `2e756e409ab7`, and their drivers name no Step Algebra. But I have not read which questions their rounds and Tests hold, and the lanes lead's word is to run such a job again and not to guess. **So no result from an older main is relied on: all 82 rest on `716113f5d045` or later.**
  - On `6cfea1a5890e` in all: 14 finished, 14 pass, 0 red.
- **After them, on whatever main is newest:** the full platform suite, the plain checks, `tests/tools`, `build:firebase`, all 38 emulator suites.

## The browser jobs run on `6cfea1a5890e` (17:12 UTC, 23 December)

Main moved once more before the switch: #952, six files, `functions/authoringFunctions.js` the only product file. None of them mine.

- **All 26 apply unchanged, same sha256.** Stacked, by `ALL-26-STACKED.patch` or one by one: tree `2e756e409ab7`, `npm run ledger:switches` exit 0. The audit is asked to confirm the tree.
- **"The newest main" in the section below is this one.** 79 jobs run here, on the rig at `8893149f8`. The three that keep their result on `dc8f618d28a3` all pass.
- **On `dc8f618d28a3`, in all: 13 jobs finished, 13 pass, 0 red.** Main's own CI run on that commit is green (the runner lane's list), so it is the main-alone leg for them and for the full platform suite there.
- **Is the browser list complete?** Yes: with no filter the runner names 82 jobs for this stack on this main, the same 82 as mine (79 here, three on `dc8f618d28a3`).
- **Is the node side complete? No.** `full-platform-suite.yml` runs 38 emulator suites. Until now I had run three: `test:rules`, `test:challenge-finish`, `test:secure-exam-auto-finalize`, all clean on `480698680928`. No patch of mine touches `functions/` or the rules. All 38 are queued behind the browser jobs, with `build:firebase`, which I have not run either.
- **Not run here yet:** the plain checks, `tests/tools`, the platform tests. They run when the browser jobs end, on whatever main is newest then.

## Main moved to `c31cb695c453` (16:37 UTC, 23 December)

Two merges: #941 (lesson content and its marking) and #948 (a reopened Warm-Up). 157 files, none of them mine; under `src/` only `pathReleaseManifest.generated.js`.

- **All 26 apply unchanged, same sha256.** Stacked with `ALL-26-STACKED.patch`: tree `b404ade08991`, ledger exit 0. Nothing else has run on this base.
- **Which browser jobs run where,** by the lanes lead's rulings of 16:40, 16:52 and 16:55 UTC. One built file differs between the two mains, the Administration screen "Path coverage"; the marking code on the server, the Path bank and some lessons differ too. **79 of the 82 run on the newest main, three keep their result on `dc8f618d28a3`:** `path-tool-browser-contract`, `student-runtime-2`, `student-runtime-3`. Why the 79:
  - **the changed marking code:** all 21 of `student-teacher-journeys` and `pass3-student-screens-2` (through `fakeServer.js`); `live-challenge-option-b` and the six pass-3 emulator jobs (the real server functions);
  - **Path coverage:** `accessibility-certification` and `work-view-opener-cover`, through `accessibilityTeacherScreens.mjs` line 449;
  - **a changed lesson or bank file, by name:** `student-runtime`, `student-runtime-4`, the three `radical-step-algebra` jobs, `theme-certification`; and `question-family-cases-browser`, which reads questions;
  - **the other jobs** need neither main more than the other, had not started, and run there so that the list rests on as few trees as possible.
  - Ten of the 79 already passed on `dc8f618d28a3` and run a second time, because what they read has changed.
  - From the switch on, the rig is at `5b720c821` or later (each job gets build caches of its own). No red was made on the older rig.
- **First group on `dc8f618d28a3`: 8 of 8 pass** (Live Challenge, the pass-3 emulator jobs, keyboard and names, which has ROW-109's and ROW-180's own check).

## On `dc8f618d28a3` (15:25 UTC, 23 December)

- **24 of the 26 apply unchanged, same sha256. Two are re-cut**, because main (#936, Live Challenge on a shared device) changed lines beside theirs. git merged the code with no clash; the added and removed code and test lines are the same as before, but for one line of ROW-109's own scene. **My first re-cut of ROW-109, `ab6d088c9d0a`, is withdrawn: the audit found its browser scene red.** Main now keeps a round's saved result under a key with the student in it, and my scene still used the old key. The product code was right. One line of the check changed.

| Patch | sha256 | Tree after, alone | Why |
| --- | --- | --- | --- |
| ROW-180-WAITING-BUTTONS | `c8644e357d89411885d84fa547077ce9240d5cc8c5bc49c6f18fa26acfc1a223` | `2d6e5740837d` | lines beside its change in `liveChallengeChoiceKeyboard.mjs` moved |
| ROW-109-LIVE-NOT-CORRECT | `afe9c8e4297bd1587e4191b041f2d63b48168b4f36504076af86b96d66967e56` | `6b9e7c5f31da` | an import beside its own in `LiveChallengeStudent.jsx`, that file's ledger record, and one line of its own browser scene (below) |

- Both: ledger exit 0, `switchLedger.test.mjs` 14 of 14.
- **#936's own four platform test files** (`liveChallengeSharedDevice` among them), unedited, with each re-cut alone: 47 of 47, as on main.
- **My edits to #936's browser check**, `tests/browser/liveChallengeChoiceKeyboard.mjs`, lines on this main: ROW-180 adds a contrast measure (after line 85) and one check that a waiting button can be read (after 112); ROW-109 adds an import (after 26) and one scene for a wrong answer (after 169). **Neither removes or changes a line of main's.** **That check on the new stack: exit 0. On main with the stack's copy: exit 1**, at the waiting button (contrast 1.37) and at the wrong answer ("0% credit"), both sizes.
- **All 26 stacked:** tree `a9f7a54f7263`, `npm run ledger:switches` exit 0, lint exit 0. The same six record joins as before.
- **`ALL-26-STACKED.patch` is cut again:** sha256 `65a9933c70c3262115e5cdcb3ca8c2efca5e75a02c1663b84e247060a29194a6`, exactly that tree. **Join CONFIRMED by the audit** (15:31 UTC), and its TAKE carries over to both re-cuts. (`a44690d43dc5`, which it had confirmed, held the red scene.)
- **CI's browser jobs:** the run on `0d0883f236ff` in CI's fonts was stopped at 12 of 82, all 12 pass. By the lanes lead's rule for lists under a quarter done it starts again here.
- **Ran on the stack, tree `a9f7a54f7263`, alone (16:09 UTC): the full platform suite, 22,343 run, 22,341 pass, 0 fail, 2 skipped;** CI's 19 plain checks, all exit 0, `tests/tools` 2,031 of 2,031 among them.
- **First load by content, all 26 together:** sign-in 0, student Home −74, teacher Home −74 bytes compressed.
- **Not run on this base:** the rules and emulator suites (last clean on `480698680928`).
- **Running:** all 82 browser jobs, started 16:09 UTC on the rig at `0464cf0ad`, Live Challenge first.

## NOT COUNTED: every browser result and picture drawn in Inter (14:15 UTC, 23 December)

These containers drew text in Inter. CI draws it in DejaVu Sans, which is wider, so a layout that fits here could clip or wrap on CI. **Every browser result and every picture of mine below was drawn in Inter.** By the lanes lead's ruling a check that measures layout is then neither a pass nor a fail.

- **Run again in CI's fonts, first:** my patches' own 16 browser checks, on the stack and on main. Those that measure layout: GRADES-BOXES-APART, LABEL-BY-ITS-BOX, PHONE-TASK-FRACTION, ROW-246-RADICAL-FACTORS, WORDS-START-AT-THE-LEFT, HINT-LINES-AT-THE-LEFT, PATH-MENU-AT-THE-LEFT, BLANK-POWER-RAISED, INTERVAL-KEEPS-BOTH-ENDS. Pixels quoted for them below may change.
- **Then all 82 of CI's browser jobs**, on tree `835fc339357f`, from the start.
- **Then the pictures** meant for the owner.
- **Keep their result, "drawn in Inter":** `pass3-test-cycle-lifecycle`, `pass3-test-cycle-rich-tools`, `path-tool-browser-contract`.
- **Withdrawn:** calling the Graph Feature Rush red a "known local row". It was the font.
- **Not affected,** because they draw nothing: the platform suite, `tests/tools`, the plain checks, the rules and emulator suites, first-load bytes.

### My patches' own checks in CI's fonts (14:28 UTC)

On `0d0883f236ff`: the stack of 26 (tree `835fc339357f`), and main's own `src` with the stack's checks. **All 16 are exit 0 on the stack and exit 1 on main**, red at the faults the patches cure: `submitAndFinishJourneys`, `findWorkJourneys`, `innerScreenBackJourneys`, `keyboardPhoneJourneys`, `studentHomeToday`, `studentGradesRaise`, `radicalWorkshop`, `mathSpeech`, `showTheStep`, `liveChallengeChoiceKeyboard`, `pathSessionEnd`, `afterLastMiss`, `myMathPathProgress`, `myMathPathLandmarks`, `pathTopicBrowser`, `literalAnswerRow`. CI does not run `keyboardPhoneJourneys` or `literalAnswerRow`.

- **Measured on main in CI's fonts:** the two Grades boxes 0px apart; "y =" 249px from its box at 1366 and 227px at 1024; the My Math Path menu 98px in on a phone; the task's fraction 3px under the button; a waiting button's words at contrast 1.37. These take the place of the pixels quoted further down.
- `afterLastMiss` first timed out on both trees, opening its first page on a cold server (8 s limit). On a warm one: exit 0 on the stack, exit 1 on main at the old spelling.
- Checked on the stack as a whole, not patch by patch. F57's own check reads focus, not layout, and was not run again here; CI's `restored-draft-focus` job has it.
- **All 82 of CI's browser jobs started again at 14:30 UTC**, in CI's fonts, from the start.
- **The lead's correction of 14:36 UTC:** text in "Segoe UI" is narrower on CI than in Inter, so a layout red seen in Inter may be false too. **No layout patch of mine rests on such a red any more:** each is red on main in CI's fonts, above.
- **Still seen in Inter only, so neither confirmed nor refuted:** the two findings under "Seen on this walk, not cut" (the CCMR search box and the Arial buttons). To be looked at again in CI's fonts before anyone acts on them.

### The second font fault: maths fonts in a tree with linked packages (15:00 UTC)

Asked of the teacher-workflow dev server here: a tree with a real copy of `node_modules` serves the KaTeX fonts (200); a tree with a link refuses them (403).

- **Not affected:** the 16 checks in CI's fonts above (both trees hold a real copy) and the 82 jobs now running (the runner binds the packages into the checkout).
- **Affected, and already not counted because they were drawn in Inter:** the checks and pictures I made while cutting each patch, in small trees with linked packages. The owner's pictures are retaken with both kinds of font right.
- **Still to run again:** GRADES-BOXES-APART-AFTER-CAUGHT-UP, the second form, whose browser check ran once, in a linked tree and in Inter. Its screen has no formula, but its result waits.

## Main moved a fourth and fifth time: `474dd9eef5ed`, then `0d0883f236ff` (13:22 UTC, 23 December)

- **All 26 apply unchanged on `0d0883f236ff`**, no new hash. Stacked: tree `835fc339357f`, `npm run ledger:switches` exit 0. `ALL-26-STACKED.patch` gives the same tree.
- **None of the 81 files that moved since `480698680928` is a file of mine.** No patch of mine touches `src/App.jsx`, `src/app/lazyScreens.js` or `vite.config.js`.
- **CI's browser jobs move here.** As the lanes lead ruled, the run on `5e709c6d28ac` stops between jobs, because that commit will never have a CI result. Its results stay below, labelled by their base. Then, one at a time: CI's plain checks with `tests/tools`, the platform tests near the patches, first-load bytes by content, and all 82 browser jobs, the Test jobs for ROW-212 and ROW-266 first.

**Ran on the stack of 26 here (tree `835fc339357f`), all exit 0 (13:33 UTC):** CI's 19 plain checks with `tests/tools`; the platform tests my patches or the merges since `5e709c6d28ac` changed, 493 of 493. **First load by content, all 26 together:** sign-in 0, student Home −74, teacher Home −74 bytes compressed. **Not run on this base:** the full platform suite, the rules and emulator suites. **Running:** CI's 82 browser jobs.

### Do my rows have a twin in the new student view?

Read, not opened in a browser: `src/components/student/next`, `src/platform/student/nextView`, `src/app/student/next` at `0d0883f236ff`. It has Assignments, one assignment's page, and the frame.

- **One twin: SHARES-ADD-TO-100.** `src/platform/student/nextView/studentNextWork.js:332` prints `share.sharePercent` for the "Counts" column (`StudentNextAssignment.jsx:256` and `:303`), so shares can still add to 99 or 101 there. The patch does not reach it. `wholeShares(entry.sectionShares)[section.role]` would give the same numbers as today's screen. Those files are the integrator's; nothing cut.
- **Reached by the patch, because the new view reads the same file:** ROW-266 (`studentGradeCenterModel.js`), and the score breakdown on the assignment page (`GradeSectionBreakdown.jsx`), so SHARES holds there.
- **No twin:** ROW-168 (work that can be done now is always in the first tab), ROW-212 (no British spelling in those folders), HINT-LINES-AT-THE-LEFT (the page sets its text to the left).
- The other rows are on screens the new view does not have yet.

## Main moved a third time: `480698680928` (12:55 UTC, 23 December)

21 files differ from `5e709c6d28ac`, all server functions, rules, their records and tests. **None is a file of mine, and no patch of mine touches `functions/` or the rules.** Two patches do change words or scores on Test screens (ROW-212, ROW-266), so the emulator-backed checks run again here.

- **All 26 apply unchanged**, no new hash. Stacked: tree `e7522e1be077`, `npm run ledger:switches` exit 0. `ALL-26-STACKED.patch` applies too and gives the same tree.
- **Ran here on the stack, all exit 0:** CI's 19 plain checks with `tests/tools`; the 30 platform test files my patches or the merges changed (374 of 374); `test:rules` (481 of 481); `test:challenge-finish`, which is all of `tests/integration`'s top level (708 of 708); `test:secure-exam-auto-finalize` (11 of 11).
- **The emulator-backed browser jobs** moved to the newest main, above.
- **CI's 82 browser jobs** finish on `5e709c6d28ac` and are labelled so. That commit will never have a CI run of its own.
- **Main alone:** CI run 51305968648 on `c9734b4b6bbe` is green (101 passed, 0 failed, 3 skipped, reported by the lanes lead). It is the main-alone leg for the full platform suite below.

## On `5e709c6d28ac` (11:36 UTC, 23 December)

Main moved again, by four files (`functionOperationsMath.mjs`, its ledger record, one note, one tools test). No patch of mine touches any of them.

- **All 26 apply unchanged**, as do LABEL-BY-ITS-BOX alone and GRADES-BOXES-APART-AFTER-CAUGHT-UP on `6882617213ae`. No new cut, no new hash.
- **All 26 stacked:** tree `69a88669b16e`, ledger exit 0.
- **The whole stack as one pull request:** `npm run ledger:switches`, as CI runs it, exit 0.
- **`ALL-26-STACKED.patch`: join CONFIRMED by the audit** (12:12 UTC): it differs from the 26 patches in ledger record files only.
- **Landing them one after another needs six records joined by hand.** ROW-180, ROW-210, FOCUS-ON-ONE-BOX, WORDS-START-AT-THE-LEFT, BLANK-POWER-RAISED and HINT-LINES-AT-THE-LEFT each write to a ledger record an earlier patch also writes. No code clashes. [`ALL-26-STACKED.patch`](../../../slice-patches/student-screens/ALL-26-STACKED.patch) has them joined: sha256 `e388b4fbfbe05c51c6ef8f280ab71fca6d89a8663128a6a185c7f4ab79f5026f`, one patch on `5e709c6d28ac`, giving exactly tree `69a88669b16e`. It is all or nothing: if the owner says no to any of the 26, do not use it.
- **Ran here on the stack, all exit 0:** CI's 19 plain checks with `tests/tools`; `switchLedger`, `texasLogicGuard` and `algebra2RichReviewTools` (25 of 25); `npm run build`; `check-first-load-budget.mjs` (sign-in 133.7, student Home 686.0, teacher Home 797.5 KB).
- **CI's browser jobs here**, nearest the patches first: stopped at 13:27 UTC, 19 done, 17 pass, two red:
  - `pass3-graph-feature-rush`: exactly the row in the runner's `KNOWN-LOCAL-RESULTS.md` (scenario `inequality-phones` only).
  - `student-runtime-3`: `unansweredChoiceGates.mjs`, its first page only, `page.goto: Timeout 8000ms exceeded`; the job's other checks pass. Run again twice on the stack: red once on a cold server, then green in full. That page's first cold load, timed three times each at the same load: main 5.5, 5.6, 4.8 s; the stack 4.9, 4.9, 4.9 s. So the patches do not slow it; the machine was busy with my other checks. Not a pass here; the job runs again on the newest main.
- **The full platform suite** ran on `c9734b4b6bbe` (stack `ba1a359a8459`), 0 fail. It has not run on this base.
- Main's own CI run on neither commit is green yet, so neither is cited.

### The six record joins, for landing the patches singly

For patches applied in this order: ROW-24-YOUR-ANSWER, ROW-23-ONE-CONTINUE, ROW-168-ASSIGNMENTS-OPENS-ON-WORK, ROW-55-DUE-TODAY-ONCE, ROW-246-RADICAL-FACTORS, INTERVAL-KEEPS-BOTH-ENDS, ROW-368-PATH-SAYS-NOT-CORRECT, ROW-180-WAITING-BUTTONS, ROW-109-LIVE-NOT-CORRECT, ROW-235-PATH-COULD-NOT, ROW-266-TEST-NOT-TAKEN, SHARES-ADD-TO-100, ROW-210-ROUND-NOT-DRAWN, TIED-MEDAL, FOCUS-ON-ONE-BOX, ROW-212-PRACTICE-SPELLING, PHONE-TASK-FRACTION, GRADES-BOXES-APART, WORDS-START-AT-THE-LEFT, F57-TAB-WHILE-LOADING, BLANK-POWER-RAISED, HISTORY-NO-ANSWERS-YET, PATH-MENU-AT-THE-LEFT, HINT-LINES-AT-THE-LEFT, REWARDS-WAITING-BUTTON, LABEL-BY-ITS-BOX-AFTER-ROW-24.

The join is the same each time: keep every row already in the file, add the patch's own rows, and sort by key. In these six joins no row is dropped or changed. (Outside them, LABEL-BY-ITS-BOX-AFTER-ROW-24 itself takes out ROW-24's row `800ae670c6fbdf69` and writes its own, because it changes the same line of code. It applies with no join.) Then the rows are what the tested stack holds.

| Patch | Record file | Clashes with rows of | Rows it adds | Rows before + added |
| --- | --- | --- | --- | --- |
| ROW-180-WAITING-BUTTONS | `docs/plans/switch-ledger/src/components/student/PathSessionPlayer.jsx.json` | ROW-368-PATH-SAYS-NOT-CORRECT | `ec9853ebbd533ea0` | 2 + 1 = 3 |
| ROW-210-ROUND-NOT-DRAWN | `docs/plans/switch-ledger/src/components/liveChallenge/LiveChallengeFieldQuestion.jsx.json` | ROW-180-WAITING-BUTTONS | `043bd719703e65e1` `061173575658a5b2` | 1 + 2 = 3 |
| FOCUS-ON-ONE-BOX | `docs/plans/switch-ledger/src/QuestionEngine.jsx.json` | ROW-23-ONE-CONTINUE | `0977152ac8a1f848` | 9 + 1 = 10 |
| WORDS-START-AT-THE-LEFT | `docs/plans/switch-ledger/src/components/student/WeeklyPathGoalPanel.jsx.json` | ROW-212-PRACTICE-SPELLING | `0dcdc925449d86a3` `822101d788dccdd8` | 2 + 2 = 4 |
| BLANK-POWER-RAISED | `docs/plans/switch-ledger/src/mathDisplayFormat.js.json` | INTERVAL-KEEPS-BOTH-ENDS | `17a0a79ab50a326f` | 1 + 1 = 2 |
| HINT-LINES-AT-THE-LEFT | `docs/plans/switch-ledger/src/components/student/StudentAssignmentsCenter.jsx.json` | ROW-168-ASSIGNMENTS-OPENS-ON-WORK | `787bd6ae1be04b41` | 1 + 1 = 2 |

How it was checked: a script compared each patch with its commit in the stack, file by file. In all 26 the changed lines in product, test and note files are the same as in the patch.

## On the new main, `c9734b4b6bbe` (10:20 UTC, 23 December)

Everything lower on this page that names a tree or a test result was measured on `2e9ff54b9927` and is evidence for that base only.

- **24 of the 26 apply unchanged**, same file and same sha256.
- **Two are re-cut**, because main moved the ledger record of `src/QuestionEngine.jsx`. Their code and test lines are the same as before:
  - ROW-23-ONE-CONTINUE: sha256 `a28a9fdc66881fa13b80888d13768dac54948a5d9ac63082fbd3459b71c37705`, tree `01cbfbb1d39c`, ledger exit 0
  - FOCUS-ON-ONE-BOX: sha256 `361e576e52fbab4834197f21687feca9c7a93c4f0fd28c4694a0e589e2103a1d`, tree `d096ac80140a`, ledger exit 0
- **Of the files the patches touch, two moved:** `src/QuestionEngine.jsx` and its ledger record.
- **All 26 stacked, first time:** tree `1d9a9f03f292`, ledger exit 0, lint exit 0, and the same changed lines in `src` and `tests` as the old stack.
- **CI's plain checks, on the stack:** 19 of 19 exit 0, `tests/tools` 2,029 of 2,029 among them. Run from `full-platform-suite.yml`; the build, its first-load check and that workflow's emulator suites are not in this count.
- **Not yet run on this base:** the platform suite, CI's browser jobs, the build, first-load bytes, the emulator suites. No patch is READY here until they have.

### The first full suite here, and the second cut of HISTORY-NO-ANSWERS-YET

**Platform suite on the 26, tree `1d9a9f03f292`, alone:** 22,236 run, 22,233 pass, **1 fail**, 2 skipped. The failure is `texasLogicGuard.test.mjs`, "the table is a ratchet", from the first cut of HISTORY-NO-ANSWERS-YET. The audit found it first, with two sentences that could be untrue: "No answers yet" under the message that the history could not be loaded, and "No answers for this skill yet" when only the newest 300 answers are loaded. That cut is withdrawn.

**Second cut:** `texasLogicGuard` 4 of 4, `switchLedger` 14 of 14, ledger exit 0. `myMathPathProgress.mjs`: exit 0 with the patch, exit 1 on main (the three new or changed scenes, both sizes), and exit 0 for main's own copy against the patch. Five mutations, each red in the scene that holds it: the sentence back under the red message, the skill sentence lost, the "yet" sentence lost, the "%" lost, "0%" for no answers.

**Left as it is on main:** when the history could not be loaded, the boxes above still read "Answers 0" and "Independent 0".

**`switchLedger.test.mjs`** (rows in key order): 14 of 14 for each re-cut alone, for GRADES-BOXES-APART-AFTER-CAUGHT-UP, and for the stack.

**New stack of 26:** tree `ba1a359a8459`, ledger exit 0, lint exit 0. **Full platform suite on it, alone, on `c9734b4b6bbe`: 22,236 run, 22,234 pass, 0 fail, 2 skipped** (11:45 UTC).

### CI's browser checks on the old main `2e9ff54b9927`, all 26 stacked (evidence for that base only)

160 of the 210 I had gathered ran; 154 exit 0. The run was then stopped between checks, as agreed with the lanes lead, because main moved. The main-alone leg is main's own CI run 51261092933. No red was traced to a patch. The six that were not exit 0:

- `warmupReopenDraft.mjs` and `--family`: exit 1, from the rig's old Chicago clock. The plain run gave the same log on main here. On UTC both are exit 0, on main and on the stack.
- `warmupReopenJourneys.mjs --slow`, four parts: stopped by my own 20-minute limit. **Not passes, and not run again on the stack.** They are nightly jobs.

## Checks my patches edit

Every existing test or CI check that any of the 26 patches edits, with old and new expectation and the exit code of main's own copy: [edited-checks.md](polish-student-screens/edited-checks.md).

## Set two, so that a yes to some of the fourteen can land (24 December, 09:28 UTC)

All on main `df50a21a8c9c`. **Each of the fourteen applies alone on main, and none needs another.** Alone, each gives ledger 0 and `switchLedger` 14 of 14. Files: `slice-patches/student-screens/set-two/alone-on-df50a21a/`.

| Patch | sha256 begins | Tree, alone on main | Its own platform tests |
| --- | --- | --- | --- |
| ROW-180-WAITING-BUTTONS | `c8644e357d894118` | `277ee0639aaf` | browser check only |
| ROW-109-LIVE-NOT-CORRECT | `713566990a650a3c` | `402c4a37735e` | 8 pass, 0 fail |
| ROW-266-TEST-NOT-TAKEN | `74e09b6e55379baf` | `9730d5a40a11` | 14 pass, 0 fail |
| ROW-210-ROUND-NOT-DRAWN | `8890af0278247966` | `32d84ec8f6e3` | 10 pass, 0 fail |
| FOCUS-ON-ONE-BOX | `982cec5afca5b4f1` | `77477cff0c5b` | 19 pass, 0 fail |
| ROW-212-PRACTICE-SPELLING | `4f3ae57e3adf6025` | `7de8dbd44521` | 114 pass, 0 fail |
| PHONE-TASK-FRACTION | `da50cbf9746b895b` | `a22bbd703c44` | 4 pass, 0 fail |
| GRADES-BOXES-APART | `74da28d671f46539` | `7fbf523d284b` | 19 pass, 0 fail |
| WORDS-START-AT-THE-LEFT | `e58bafc98762f189` | `6929dd79b9f5` | browser check only |
| F57-TAB-WHILE-LOADING | `48d8d8abd227bf43` | `815ac54bfbaf` | 16 pass, 0 fail |
| BLANK-POWER-RAISED | `1b405074d6461c59` | `95f411eca67d` | 13 pass, 0 fail |
| HISTORY-NO-ANSWERS-YET | `72c1f0e9cbb2595e` | `77cca1ec4c93` | browser check only |
| HINT-LINES-AT-THE-LEFT | `af0b8277cd9b0d79` | `dfbc01d78d6c` | browser check only |
| REWARDS-WAITING-BUTTON | `ac2ffb1cb4962296` | `4513d43c85df` | browser check only |

**Any mix of them goes on in the order above. Only ledger records ever clash, never code.** Where one does, use the joined file in place of the plain one (`set-two/joins-df50a21a/`); each has the same code and test lines, ledger 0, 14 of 14.

| Joined file | sha256 begins |
| --- | --- |
| BLANK-POWER-RAISED-AFTER-SET-ONE | `9cbee11dfac8ffd4` |
| FOCUS-ON-ONE-BOX-AFTER-SET-ONE | `4d1ed57e35f4374a` |
| HINT-LINES-AT-THE-LEFT-AFTER-SET-ONE | `843ce8bcd24bb4b0` |
| ROW-180-WAITING-BUTTONS-AFTER-SET-ONE | `a3e5a2450d3bc7d7` |
| ROW-210-ROUND-NOT-DRAWN-AFTER-ROW-180-WAITING-BUTTONS | `3cd342ec77f8b3d6` |
| WORDS-START-AT-THE-LEFT-AFTER-ROW-212-PRACTICE-SPELLING | `4516768c5d5d755b` |

- **On main, without set one:** use ROW-210's joined file if ROW-180 goes too, and WORDS-START's if ROW-212 goes too. Tried: all 91 pairs, and all fourteen in order (tree `4d75c8db33a8`).
- **After set one, as nine or as eight:** use the four AFTER-SET-ONE files, and the same two joins. Tried: each alone and all fourteen in order, on both (trees `629e87a2c6f7` and `d2eab570c561`). The four AFTER-SET-ONE files have ledger 0 and 14 of 14 on the nine; on the eight they were only applied.
- **10:03 UTC, the full platform suite on `629e87a2c6f7`** (the fourteen on set one's nine, main `df50a21a8c9c`)**: clean.** 22,915 run, 22,913 pass, 0 fail, 2 skipped, all four quarters exit 0.

### Main moved to `96734c77e0d3` (#928, 09:38 UTC): every patch still applies, same sha256

No new cut. No file is changed by both #928 and a patch of this lane, and none of them touches `LessonPreflightModal.jsx`, `gradebookTabView.jsx` or the teacher accessibility files. That main's own CI run was not finished at 10:03 UTC.

| On `96734c77e0d3` | Tree | Ledger, `switchLedger` | Own platform tests |
| --- | --- | --- | --- |
| Row 414's label patch, as this lane joined it | `343eb741ad68` | 0, 14 of 14 | |
| Set one, nine | `a84d2fe533e8d93054c9aaf0c20068137076275b` | 0, 14 of 14 after each | 95 of 95 |
| Set one, eight without ROW-235 | `3e7f52055f041bb213e0341fae43a9bb7de59ae6` | 0, 14 of 14 after each | 75 of 75 |
| Set two, each of the fourteen alone on main | one each | 0, 14 of 14 | all pass |
| Set two, the fourteen on the nine | `1537431e1635c4f4089e2264f00449686348642c` | 0, 14 of 14 | |
| Set two, the fourteen on the eight | `3b9ac058d59d9b7e5c7b8043775658daa2ca3625` | 0, 14 of 14 | |
| ROW-416-PATH-TABS-ONE-ROW on the nine | `7f8680f724c8f0180e21ef71228a444716b02df2` | 0, 14 of 14 | |

- **10:08 UTC, the audit: all six joined files are TAKE**, each only in its own place and once the owner says yes to that patch. It confirmed the trees above, ran the fourteen's own platform tests (364 of 364), and tried every other pair: no further join is needed, and ROW-416 goes with any of them. **Two orders are fixed: ROW-180 before ROW-210, and ROW-212 before WORDS-START.**
- **Stacked files, put right.** `set-two/SET-TWO-STACKED.patch` was an old cut; it is now the fourteen on set one's nine, sha256 `778300aafc6fcdaa8361c5202087f6582066e0c72582767ac5ed2fa34a04b981`, and gives tree `1537431e1635`. `set-one/SET-ONE-STACKED.patch` still applies on the label step. `ALL-26-STACKED.patch`, withdrawn earlier, is removed so nobody lands it. Its old hashes further down are history.
- `LEDGER-IF-ONE-PULL-REQUEST.patch` still applies on the nine, and the ledger is 0 against main with it. ROW-416 also applies after the fourteen.
- **Running from 10:04 UTC on `1537431e1635`, main `96734c77e0d3`, rig `ea9fbd901`:** twenty browser jobs whose drivers open set two's screens, and `keyboardPhoneJourneys`, which no workflow runs. Not chosen: the sweeps (large text, contrast, keyboard, forced colours, the teacher and work-view matrices), which are CI's on the pull request.

### Main moved to `45f9341d7e24` (#954, 11:15 UTC): four patches cut again, records only

#954 changes four source files that patches here change too: `App.css` and `QuestionEngine.jsx` (ROW-23), `QuestionEngine.jsx` (FOCUS-ON-ONE-BOX), `StudentDashboardView.jsx` (ROW-55), `StudentGradeCenter.jsx` (GRADES-BOXES-APART). No code clashes; only their ledger records did. **In each new cut every code and test line is the one the audit took.** Every other patch keeps its sha256. Files: `slice-patches/student-screens/on-45f9341d/`.

| New cut | sha256 | Its own browser check |
| --- | --- | --- |
| ROW-23-ONE-CONTINUE | `a56d6a4004e5651e6086f6c140638e6cfeab5db6a8885ef8b5fa779e3c204ab0` | `submitAndFinishJourneys`: exit 0 |
| ROW-55-DUE-TODAY-ONCE | `e4c29963408f18086756181d16ecf315a340b99699f8b3ec9a4f29e93c9dda77` | `studentHomeToday`: exit 0 |
| FOCUS-ON-ONE-BOX, on main alone | `0cb36922a47c634e2a47893daa6672e0c99398904f4578d4ff357191bf0f22b9` | `submitAndFinishJourneys`: exit 0 |
| FOCUS-ON-ONE-BOX-AFTER-SET-ONE, in place of `4d1ed57e35f4` | `99ffe364ad78d52325facec90dea4b089f59ee1b320139e54eb165dd6a27e7c7` | the same |
| GRADES-BOXES-APART | `2f63877cdf7b9d64c374bc60174cf56c207b2159ae35d8a057dfbf096fe2832a` | `studentGradesRaise`: exit 0 |

| On `45f9341d7e24` | Tree | Ledger, `switchLedger` | Own platform tests |
| --- | --- | --- | --- |
| Row 414's label patch, as this lane joined it | `94578a671e6b` | 0, 14 of 14 | |
| Set one, nine | `48c3763432273c62a99adddbde5225ff24bd203f` | 0, 14 of 14 after each | 95 of 95 |
| Set one, eight without ROW-235 | `4c6b5ed644be2502bc0e73bf794e286b6b27fed8` | 0, 14 of 14 after each | 75 of 75 |
| Set two, each of the fourteen alone on main | one each | 0, 14 of 14 | all pass |
| The fourteen on main, on the nine, on the eight | `dbc5496b6dab`, `15469b1d4837`, `f543f42b3be3` | 0, 14 of 14 | 217 of 217 on each |
| ROW-416-PATH-TABS-ONE-ROW on the nine | `7d7db34f0304` | 0, 14 of 14 | |

- `SET-ONE-STACKED.patch` (`6c4fb6feaf5bbf54`) and `SET-TWO-STACKED.patch` (`909b16d39bfc0f01`) are made again for this main and give these trees. `LEDGER-IF-ONE-PULL-REQUEST.patch` still applies.
- **The new cuts' own browser checks: all exit 0** (12:20 UTC, tree `15469b1d4837`, the fourteen on the nine on this main, rig `ea9fbd901`, no alarm), with `gradeCenterMobile` and `findWorkJourneys` too.
- **One red in set two's browser jobs, explained: main's own fault, not a patch of this lane** (tree `1537431e1635`, main `96734c77e0d3`, rig `ea9fbd901`): `pass3-secure-screens`, `secureExamNavigation.mjs`, the step journey, "the record keeps the points beside the answers". The journey ran ten times more on each, two at once: **on this lane's tree one red in ten, on main `96734c77e0d3` alone one red in ten**, the same line with the same values. When a step is complete the answer box opens and takes the cursor, so what is typed next goes there and the step keeps its old number. The review-teacher-first-hour lane traced it first, on main alone, one in 43; pull request #961 (row 522) cures it and is still open. No check was changed. F57 is not the cause.
- **Set two's twenty browser jobs: the queue was stopped at 12:03 UTC by this lane's own two-hour limit**, with 16 passed, that one red and three not finished: `student-teaching`, `pass3-student-journeys`, `work-view-opener-cover`. Those three run again now, and `pass3-secure-screens` once more.

### Main moved to `8397800f19fe` (#988, 13:08 UTC): every patch applies, same sha256

No new cut. #988 changes no file that a patch here changes. That main's own CI had only started.

| On `8397800f19fe` | Tree | Ledger, `switchLedger` | Own platform tests |
| --- | --- | --- | --- |
| Row 414's label patch, as this lane joined it | `8e40ce5139f4` | | |
| Set one, nine | `fccefaa7016672b2d6f51b235d9ff4c1a3caca13` | 0, 14 of 14 after each | 95 of 95 |
| Set one, eight without ROW-235 | `9c7a6f0e9a2d0882782e2cd507fdd534ea5c951e` | 0, 14 of 14 after each | 75 of 75 |
| Set two, each of the fourteen alone on main | one each | 0, 14 of 14 | all pass |
| The fourteen on main, on the nine, on the eight | `979c82c93984`, `82445941d9da`, `827c500780ad` | 0, 14 of 14 | 217 of 217 on each |
| ROW-416-PATH-TABS-ONE-ROW on the nine | `7fbe327a8a46` | 0, 14 of 14 | |

- **The audit, 12:45 UTC: its TAKE carries over to all the new cuts made on `45f9341d7e24`** (they are the ones to use here too): ROW-23 `a56d6a4004e5`, ROW-55 `e4c29963408f`, FOCUS `0cb36922a47c` and after set one `99ffe364ad78`, GRADES-BOXES-APART `2f63877cdf7b`; the last three once the owner says yes.
- **This container restarted twice** (12:25 to 12:45 and before 13:11 UTC) and cut off the last browser jobs each time. `student-teaching` had passed first, so set two's jobs on `1537431e1635` stand at 17 passed, one red explained above, and two not finished: `pass3-student-journeys`, `work-view-opener-cover`.
- **Running on `82445941d9da`, this main, rig `ea9fbd901`:** those two and `pass3-secure-screens` again, a look at the closed question and Grades, then one full platform suite.

### Main moved to `0949942742b6` (#990 to #993): every patch applies, same sha256. STOPPED here (24 December)

By the owner's direction of 24 December (`docs/handoffs/priority-list.md` on `claude/district-platform-phase2`), nothing is running and no new cut or run starts until the lanes lead posts a claim. The next cut, if any is needed, is for the firm base (main after polish set A, tree `62ee00308b54`). Main's change touches no file that a patch here changes; its own CI had not finished.

| On `0949942742b6` | Tree | Ledger, `switchLedger` | Own platform tests |
| --- | --- | --- | --- |
| Set one, nine | `b544057decb317074fb777f570ed3a8becdee5a4` | 0, 14 of 14 | 95 of 95 |
| Set one, eight without ROW-235 | `922c39093ce3215994a558389d62f9189e9511ee` | 0, 14 of 14 | 75 of 75 |
| The fourteen on main, on the nine, on the eight | `00a8533445e9`, `676d71468b8a`, `58b55896f54f` | 0, 14 of 14 | 217 of 217 on each |
| ROW-416-PATH-TABS-ONE-ROW on the nine | `e9534b0875c3` | 0, 14 of 14 | |

**Finished on `82445941d9da` (the fourteen on the nine, main `8397800f19fe`, rig `ea9fbd901`, no alarm):**

- Three browser jobs asked for, three ran, three passed, 20 commands: `pass3-secure-screens`, `pass3-student-journeys`, `work-view-opener-cover`. The known chance red in `secureExamNavigation.mjs` did not appear in this one run; that does not mean it is gone. `keyboardPhoneJourneys.mjs` exit 0.
- Full platform suite: 23,053 run, 23,051 passed, 0 failed, 2 skipped.
- Set two's twenty browser jobs have therefore all passed at least once, across two trees: 17 on `1537431e1635`, 3 here. They have not all been run on one tree.
- The teacher's preview, both teacher views, 1366 and 390: seen, reads well.
- The look at a closed question and Grades stopped early here: the local script typed the right answer, 5, as its first miss. Put right and run once on `676d71468b8a`: today's and the new student view, laptop and phone, no page error, nothing wider than the screen.

**Old view, new view, or both.** Read in the source of `0949942742b6`: the new student view has its own Assignments list and assignment result only (`src/app/lazyScreens.js`, `withNextScreen`). Every other student screen is today's, drawn inside the new frame. "Later" is read from the unmerged student view branches.

| Patch | View | Later | How known |
| --- | --- | --- | --- |
| ROW-23, ROW-24 | both | both | seen in both |
| FOCUS-ON-ONE-BOX | both | both | seen in both |
| INTERVAL-KEEPS-BOTH-ENDS, BLANK-POWER-RAISED, ROW-246, PHONE-TASK-FRACTION, F57-TAB-WHILE-LOADING | both | both | source |
| ROW-368, ROW-235, PATH-MENU, ROW-416-PATH-TABS, HISTORY-NO-ANSWERS-YET | both | both: no new My Math Path found | source |
| ROW-180, ROW-109, ROW-210 | both | both: no new Live Challenge found | source |
| ROW-212, WORDS-START-AT-THE-LEFT, REWARDS-WAITING-BUTTON | both | both | source |
| ROW-266 | both | both: the new Grades reads the same model | source |
| GRADES-BOXES-APART | both | **old**, once the new Grades lands | Grades seen in both |
| ROW-55 | both | **old**, once the new Home lands | source |
| HINT-LINES-AT-THE-LEFT | both on Home, old on Assignments | **old**, once the new Home lands | source |
| ROW-168 | **old** | old | source |

None of them is wrong marking, lost work or a privacy fault. The nearest is INTERVAL-KEEPS-BOTH-ENDS: a student reads "0, ∞)" where the lesson says "[0, ∞)". The marking is right; the maths shown is not.

### The firm base, `0ebb7031917e` (tree `62ee00308b54`): the one cheap check (15:08 UTC, 24 December)

Main `0949942742b6` with polish set A on top. Applied alone, one at a time; nothing cut, no suite, no browser. **Row 414 is in it** (LABEL-BESIDE-ITS-BOX, the same change this lane joined, with its note and its browser check), so set one no longer waits for it. Set A also cures two faults in the notes below: the empty box where a lesson gives no formula, and the big "Next Question" card.

| | Patches |
| --- | --- |
| Same sha256, ledger 0, order test 14 of 14, own platform tests pass where it has any | ROW-246, INTERVAL, ROW-235, ROW-109, ROW-266, ROW-210, PHONE-TASK-FRACTION, F57, BLANK-POWER, HISTORY; and of the four left: ROW-168, ROW-55, HINT-LINES |
| Needs a new cut, only for ledger records: code, note and tests still apply | ROW-368, PATH-MENU, ROW-180, FOCUS, WORDS-START, REWARDS; and of the four left: GRADES-BOXES-APART |
| Needs a new cut, code or test lines moved | ROW-24 (`src/LiteralGrader.jsx`), ROW-23 (`src/platform/interaction/closedQuestionEnter.js` and two test files), ROW-212 (`src/platform/path/weeklyPathChoice.js`, one line) |
| Lands on PATH-MENU, so it is cut after it | ROW-416-PATH-TABS-ONE-ROW: code applies on top; ledger records need joining |

None of these changes is already in the firm base.

### Cut on main `bbd2fce5a9fd` (25 December, 15:45 UTC), by the work order of 15:35 UTC. superseded by the READY section below

Files: `slice-patches/student-screens/on-bbd2fce5/`, applied in number order. Three are new cuts: 01, 08 and 09. In each, the code, note and test lines are those of the cut before; only ledger records and the lines round them moved.

| File | sha256 | Tree after it | Owner's yes |
| --- | --- | --- | --- |
| 01 ROW-24-YOUR-ANSWER | `8f0e85e6a60a` | `cd56f9eca670` | Q347, Q356 item 3 |
| 02 ROW-246-RADICAL-FACTORS | `ba2384362427` | `fc8ef4b641fe` | Q347 |
| 03 INTERVAL-KEEPS-BOTH-ENDS | `b56985893d5c` | `018b28b2705a` | Q347 (row 435) |
| 04 ROW-235-PATH-COULD-NOT | `81375b6e1672` | `ee19d3dfd140` | O22, group 4: yes, 25 December 16:00 UTC, in the lanes lead's chat |
| 05 ROW-266-TEST-NOT-TAKEN | `74e09b6e5537` | `9a5983a075be` | OWNER-GATED: a Test not taken yet says "Not counted yet — nothing has been recorded for this assignment."? |
| 06 ROW-210-ROUND-NOT-DRAWN | `8890af027824` | `232050eabcfb` | OWNER-GATED: "This question can’t be answered here. Tell your teacher."? |
| 07 F57-TAB-WHILE-LOADING | `48d8d8abd227` | `45082c2d549e` | OWNER-GATED: a student who tabs while a question loads stays where they are? |
| 08 BLANK-POWER-RAISED-AFTER-INTERVAL | `b198799a048a` | `4db14d859921` | OWNER-GATED: a power asked for as "?" is drawn raised? |
| 09 REWARDS-WAITING-BUTTON | `714d5f27a9a7` | `f7863db3efda` | OWNER-GATED: a button that waits is dark grey on pale grey, so it can be read? |

Ledger from main over the whole stack 0 after each; `switchLedger.test.mjs` 14 of 14 after each; own platform tests all pass (ROW-246 and REWARDS have none).

**The owner's yes of 25 December, 16:00 UTC (group 4 of the digest):** O22 for ROW-235, O59 for ROW-416-PATH-TABS. The approved set is therefore 01 to 04, end tree `ee19d3dfd140`. My other owner-gated patches have no line in the digest; eleven yes-or-no questions went to the lanes lead at 16:12 UTC.

**The audit, page commit `f38e1e6af`:** TAKE on 01 to 03, TAKE on 04 to 09 once the owner says yes; `polish-screens` must pass on each end tree. `polish-screens` on `018b28b2705a`: 1 asked, 1 ran, 1 passed.

**Waiting for the open pull requests that hold the same files.** After #1005: ROW-23, ROW-368, FOCUS, ROW-180, PHONE-TASK-FRACTION, ROW-109. After #1003 and #1006: PATH-MENU, ROW-416-PATH-TABS, HISTORY, WORDS-START, ROW-212. **Left** by the new-views rule: ROW-168, ROW-55, HINT-LINES, GRADES-BOXES-APART.

### READY: eight approved patches on main `ec2d0ec5700a` (25 December, 17:07 UTC)

Folder `slice-patches/student-screens/ready-ec2d0ec5/` at branch commit `5ea85dd23295`, applied in number order. Base `ec2d0ec5700ad47fd8972fba3ffc81d9eded20b2`. **End tree `7102028dccbe84c91ab7270f5af7be5e2ec32c44`.** The audit's word: TAKE on each file with this sha256 (its page commit `f38e1e6af`, on `bbd2fce5a9fd`). The yes to merge is the integrator's to ask.

| File | sha256 | The owner's yes |
| --- | --- | --- |
| 01 ROW-24-YOUR-ANSWER | `8f0e85e6a60ae542dcf0029dd3c47a33854784e16da39ba6c0710d1b0404f7bc` | Q347, Q356 item 3 |
| 02 ROW-246-RADICAL-FACTORS | `ba2384362427c8f5989421b3aabe8722be8587c9c49d1f15d1add1dc4a3d73de` | Q347 |
| 03 INTERVAL-KEEPS-BOTH-ENDS | `b56985893d5c43bf123b2d8369c8b93cef7dfecbeba01506d906805ad3f026f4` | Q347 |
| 04 ROW-235-PATH-COULD-NOT | `81375b6e167264355a9d02ff436737208889a9011870782e0508c03ec930d8c8` | Q347, Q356 item 3, O22 |
| 05 ROW-266-TEST-NOT-TAKEN | `74e09b6e55379baf9a13f1319fed645abd9fe7ef720276ec929a16373bf104b9` | group 14, S3 |
| 07 F57-TAB-WHILE-LOADING | `48d8d8abd227bf430bdd74655a9df2f97301ac818f4859db41aa063fb6da19bf` | group 14, S10 |
| 08 BLANK-POWER-RAISED-AFTER-INTERVAL | `b198799a048aef88329176090a9a0d8af5ed221d01605f65ab4a6e004d5d01b4` | group 14, S11 |
| 09 REWARDS-WAITING-BUTTON | `714d5f27a9a7caf69f0bdbff8a4ab53d5c697d30a2ca4d644d4ff04398a39063` | group 14, S1 |

| Check | Tree | Result |
| --- | --- | --- |
| Switch ledger from main over the whole set, one step | end tree | 0 |
| `switchLedger.test.mjs` | after each patch | 14 of 14 |
| Own platform tests | end tree | 72 of 72 |
| `polish-screens` | end tree | 1 asked, 1 ran, 1 passed; 54 commands |
| Jobs that open the changed screens: `browser-accessibility-keyboard-and-names`, `pass3-student-screens-2`, `radical-workshop`, `submit-and-finish`, `restored-draft-focus`, and `polish-screens` | `f7863db3efda` (these eight and ROW-210, on `bbd2fce5a9fd`) | 6 asked, 6 ran, 6 passed; 102 commands (one more is nightly only) |
| The 184 platform test files that name a changed source file | `f7863db3efda` | 2,432 of 2,432 |

Rig `308fa23a5`, no alarm. No full platform suite on this tree: the product lines are those of earlier cuts, each in a full suite that passed. Between the two mains only #1006 landed (`MyMathPathApp.jsx`, one browser check, one new test), which no file here touches.

**ROW-210 is out** until the owner answers for its one difference: it also takes away the red label "Invalid for Live Challenge". Everything else of this lane waits for #1005 or #1003.

### REHEARSED, NOT FOR USE: the other eleven on top of #1005 and #1003 as they stood at 17:35 UTC, 25 December

Folder `slice-patches/student-screens/rehearsed/`. Each is cut again on main's tip once its pull request lands, then goes to the audit. They are kept so that a lost container costs nothing; `polish-student-screens-tools/tip.py` makes them.

| On | Patches, in order | Result |
| --- | --- | --- |
| main `ec2d0ec5700a` + #1005 (`1cea3328f2d0`) + the eight READY | FOCUS, ROW-180, PHONE-TASK-FRACTION, ROW-109, ROW-368, ROW-23 | ledger 0, order test 14 of 14, own tests pass; tree `9e2a861996a5`; browser 3 asked, 3 ran, 3 passed (33 commands), `keyboardPhoneJourneys.mjs` exit 0. Joined by hand: ROW-109 (the words are now also what a screen reader is told), ROW-368 (test only), ROW-23 (one line, one test line) |
| main `ec2d0ec5700a` + #1003 (`4aef67535806`) + the eight READY | PATH-MENU, ROW-416-PATH-TABS, HISTORY, WORDS-START, ROW-212 | ledger 0, order test 14 of 14, own tests pass; tree `2779d0b18907`; no browser yet. Joined by hand: ROW-212, which also spells #1003's own three new sentences the American way |

- **#1003 and #1005 clash with each other** in `StudentLearningPath.jsx` and `WeeklyPathGoalPanel.jsx`: whichever lands second needs a join.
- One "practise" is left for the Recovery lane: the sentence "this assignment's own Practice questions practise other skills".

### Set three, claimed 17:43 UTC, 25 December: on main `ec2d0ec5700a`. 01 AND 02 READY (18:29 UTC); 03 waits for the owner

The audit: TAKE on 01 and 02; TAKE on 03 once the owner says yes. `polish-screens` on `3d1769bced0a` (01 and 02): 1 asked, 1 ran, 1 passed, 54 commands. On main `6542e086487e` (#1007) all three apply with the same sha256 (trees `accf038aafad`, `90cd77fec2af`, `2217088669fe`, ledger 0), and so do the eight READY patches (end tree `30cb710b501f`); no browser job was run again there.

Folder `slice-patches/student-screens/set-three-ec2d0ec5/`, applied in number order.

| File | sha256 | Tree after it | Owner |
| --- | --- | --- | --- |
| 01 S6-PRACTICE-IN-RECOVERY | `49955366a1a4a367b3df58e86e1ce0231bdedcf4df2e2ce7970026a488de8fca` | `2cd08ba66f47` | group 14, S6 |
| 02 N96-SECTION-NAMES-WHOLE | `e4e4fb2c4c4a4574abc5bba15b647601cc4c36863e5a23852faf08b23ee7b919` | `3d1769bced0a` | new student view, switch off: no question |
| 03 ROW-286-NO-GRAPH-PRAISED | `20400fba0d105b988325651f0e1214b10374053a077ef54436063ec70b98a09e` | `f088a5145a9c` | OWNER-GATED: the words in its note |

- Ledger from main over the set 0; order test 14 of 14; 1,317 of 1,317 platform and tools tests that name a changed file.
- `newStudentViewScreens.mjs`: exit 0 with the patches; with main's product lines red at "small laptop" (all four names on two lines) and "laptop, 200% text" (Classwork, Exit ticket). It gains one size, 1024 by 768, and one measure; nothing in it is loosened. CI does not run this driver.
- `feedbackTeaches.mjs`: exit 0 with the patches; with main's product lines red at the four new checks (laptop and phone, a miss and a right answer) and nowhere else.
- **Tests edited (01):** four expected sentences, "practise other skills" to "practice other skills": `sectionRecoveryDoor.test.mjs` line 183; `studentRecoveryDiscovery.test.mjs` lines 267, 484, 495.
- **Left, with the reason:** rows 256 (exit ticket part) and 531 share files with #1005; row 325 is in code every page loads first.

### On #1013's head, `3ddc815015ae` (25 December, 18:50 UTC): all that was left of this lane is cut. APPROVED 01 TO 10: READY (19:50 UTC)

**#1013's head moved to `6a770f227557` (one line of one integration test).** All twenty-four apply there with the same sha256, ledger 0 in one step. Trees on it: after the first eight `67497a5844ab`, after approved 10 `4919f94b5196`, then 11 `4311d0052dd0`, 12 `8c850c266fa1`, 13 `57357d4e0506`, 14 `0259d51a73b3`. The trees in the table are on `3ddc815015ae`.

**The audit (19:40 UTC):** TAKE on approved 01 to 10; TAKE on 11, 12 and 13 once the owner has said yes to what each waits for; 14 goes back to it, because it was cut again. **07 and 08 land together:** one ledger record serves both, so 08's step alone fails the ledger and the whole set passes.

**`polish-screens` and the jobs that open the changed screens, on `b87ba8ea9715`** (01 to 10 on the ten READY; since then one test file and one note changed, no product line): 6 asked, 6 ran, 6 passed, 112 commands: `polish-screens` 58, `browser-accessibility-keyboard-and-names` 25, `pass3-student-screens-2` 20, `student-teaching` 7, `submit-and-finish` 1, `pass3-test-cycle-lifecycle` 1. The rig was `308fa23a5` with the audited `RIG-MADE-UP-ADMINISTRATOR.patch`; no alarm.

Base by the lanes lead's note of 18:40 UTC: pull request #1013, commit `3ddc815015ae15e78e2d525cc786ba8148faa0cb`, tree `5093e2820604`. It holds #1003 and #1005. **Order: the eight READY (`ready-ec2d0ec5/`), 01 and 02 of `set-three-ec2d0ec5/` (all ten with the same sha256; trees `8a5539e23fd2`, `e5b00751a1b6`), then `on-1013/approved/`, then `on-1013/waits-for-the-owner/`.** Ledger from the base over the ten and the ten approved, in one step: 0; over all twenty-four: 0; order test 14 of 14 after each.

| File | sha256 | Tree after it | The owner |
| --- | --- | --- | --- |
| 01-FOCUS-ON-ONE-BOX | `d11c0a62840b07f4a453cd874da6069dc6008d7b5ce72c4d0925894f07691fc6` | `5a86cf1de796` | group 14, S5 |
| 02-ROW-180-WAITING-BUTTONS | `e0b99c894ab872add592b83b45ef5d540fe7a18ec9d13439b7222c9ee3953e32` | `2c1749503e2a` | group 14, S1 |
| 03-PHONE-TASK-FRACTION | `43249d140afb2d30b00b8288d809162c8e82e14015b278e01b0ae60e870a84e2` | `412b4b30dd04` | group 14, S7 |
| 04-ROW-109-LIVE-NOT-CORRECT | `83ce39787d514496d63b29448239f4897fd0f9cb83d1dfb6cb69a470428671b9` | `ebb3713ef1d2` | group 14, S2 |
| 05-ROW-368-PATH-SAYS-NOT-CORRECT | `4cb1b6e0fec8e8a4c2ef1b4f521e9b1390c8d51beed3b68c14ecd2040f68fbd2` | `c94f3b007a4b` | Q347 |
| 06-ROW-23-ONE-CONTINUE | `62f63f0b4d80c418068a95637a448e09a94fb9b608189c6773c156f43f33314d` | `1566bdb24a28` | Q347, Q356 item 3 |
| 07-PATH-MENU-AT-THE-LEFT | `82a77afdff0e793caae3d42fe5a29430d760bff706935f18ad2911c7fa015aa1` | `2436740e301a` | Q347 |
| 08-ROW-416-PATH-TABS-ONE-ROW | `1bcb14168a33dacc2b24c161f09a0aaef032755675cc32d1a6ab66ff3ce154f8` | `30d03eafd05d` | group 4, O59 |
| 09-HISTORY-NO-ANSWERS-YET | `4850dd54b8a3dea85547b0154b9241d9ee46cf943919905168bcab84dee13406` | `d30569b2c024` | group 14, S9 |
| 10-ROW-212-PRACTICE-SPELLING | `a9a1d0946517901aa1971ef6ec8ccd8c346c9baed01aa3f39e8580984c169804` | `008adc131e30` | group 14, S6 |
| 11-WORDS-START-AT-THE-LEFT | `4d723cd3c82748f06bf84d5081cf78b6988d3c45cdd4ee66f503d66e704c8c69` | `063e2a9adc84` | group 14, S8, but for 18px of space |
| 12-ROW-210-ROUND-NOT-DRAWN | `c687f43bd5c39967aacb82b7ade691bc8699bb48b3e915beaa008f2a65429eab` | `dfefdf70079d` | group 14, S4, but for the red label |
| 13-ROW-286-NO-GRAPH-PRAISED | `20400fba0d105b988325651f0e1214b10374053a077ef54436063ec70b98a09e` | `9423ffa6b9ff` | OWNER-GATED |
| 14-ROW-261-PHONE-DIGIT-PAD | `8317c03542f311722ca6be4b60b84163fd8fb6c1a094be19004fb81695da42d8` | `da33c2e79d29` | OWNER-GATED |

- **Joined by hand:** 04 (the words are also what a screen reader is told now), 05 (its browser check only), 06 (one line of the Enter list, one test line), 10 (#1003's own sentences spelled the American way too). In 08 two ledger records became one. The rest: ledger records only.
- **11, 12:** the owner said yes to S8 and S4; the lanes lead asks him about the one thing each does beyond its line. **13:** asked at 17:56 UTC.
- **14, new, row 261, cut again at 19:50 UTC:** on a phone held upright the keypad's digits run "7 8 9 4 5 6" on one row and "1 2 3 0" on the next. They become 7 8 9 over 4 5 6 over 1 2 3, with 0, the point and the comma at the ends of those rows. The first cut put 0 under them; a picture at 360 by 740 showed it below the edge of the keypad, which scrolls there. Now 0 is in sight, and the keypad is as tall as today under all eight kinds of answer box at 390, 360 and 320 wide. One thing less good than today: ( and ) no longer always stand side by side. `mathKeypadToolbar.mjs` and `keyboardPhoneJourneys.mjs` exit 0. Pictures: `slice-patches/student-screens/on-1013/pictures/`. Question: "On a phone, may the number keys under an answer box stand as on a calculator: 7 8 9 over 4 5 6 over 1 2 3, with 0 beside the 3? Yes or no."
- **10 was cut a second time (19:10 UTC), and 11 to 14 now stand on it.** The first cut turned `teacherReadsTheStudentsPath.test.mjs`, which came with #1003, red in two places. It quotes three sentences with "practise". **Test edited:** lines 125, 180 and 182, that word only, to "practice". Nothing else moved but this patch's own note: the product lines are those of `b87ba8ea9715`.
- 428 platform and tools test files that name a changed file, on the first cut of all twenty-four (`7dbaf65239a8`): 4,633 run, 4,631 passed, those 2 failed. On the second cut the file passes, 7 of 7; the other 427 were not run again.
- Running: `polish-screens` and four jobs on all twenty-four, on the new head, `0259d51a73b3`.

### On the second joined set, `92c7fee40ce2` (25 December, 20:11 UTC): all twenty-four apply, seven cut again for ledger records only

Base by the lanes lead's note of 20:00 UTC: `claude/pr-second-set-25-december`, commit `92c7fee40ce24baabbc5dcf44386c213a37c425c`, tree `4332f4695177`. #1013 has merged (main `c87620a6588f`). **Folder `slice-patches/student-screens/on-second-set/`, one numbering for the whole lane: `approved/` 01 to 20, then `waits-for-the-owner/` 21 to 24.** It takes the place of the older folders. 17 and 18 land together. In the seven cut again, code, note and test lines are the same as before.

| File | sha256 | | Tree after it |
| --- | --- | --- | --- |
| 01-ROW-24-YOUR-ANSWER.patch | `8f0e85e6a60ae542dcf0029dd3c47a33854784e16da39ba6c0710d1b0404f7bc` | unchanged | `3f3c2601c485` |
| 02-ROW-246-RADICAL-FACTORS.patch | `fa65b270749c2e68115bafd0c9d5ad127116d8f35417e90191daf6d14cf2302e` | cut again, ledger records | `d19a34baec37` |
| 03-INTERVAL-KEEPS-BOTH-ENDS.patch | `b56985893d5c43bf123b2d8369c8b93cef7dfecbeba01506d906805ad3f026f4` | unchanged | `10f36936ec25` |
| 04-ROW-235-PATH-COULD-NOT.patch | `81375b6e167264355a9d02ff436737208889a9011870782e0508c03ec930d8c8` | unchanged | `fd8f574a9548` |
| 05-ROW-266-TEST-NOT-TAKEN.patch | `74e09b6e55379baf9a13f1319fed645abd9fe7ef720276ec929a16373bf104b9` | unchanged | `e2a48cc14b84` |
| 06-F57-TAB-WHILE-LOADING.patch | `48d8d8abd227bf430bdd74655a9df2f97301ac818f4859db41aa063fb6da19bf` | unchanged | `b2a423fa7963` |
| 07-BLANK-POWER-RAISED-AFTER-INTERVAL.patch | `b198799a048aef88329176090a9a0d8af5ed221d01605f65ab4a6e004d5d01b4` | unchanged | `c086fa7308eb` |
| 08-REWARDS-WAITING-BUTTON.patch | `714d5f27a9a7caf69f0bdbff8a4ab53d5c697d30a2ca4d644d4ff04398a39063` | unchanged | `7617444a83ea` |
| 09-S6-PRACTICE-IN-RECOVERY.patch | `873af2e4cda873804802df2849088217ed0363f63092ce44cc5670fba8d58591` | cut again, ledger records | `0c26e768b413` |
| 10-N96-SECTION-NAMES-WHOLE.patch | `e4e4fb2c4c4a4574abc5bba15b647601cc4c36863e5a23852faf08b23ee7b919` | unchanged | `7236ccb8da98` |
| 11-FOCUS-ON-ONE-BOX.patch | `d11c0a62840b07f4a453cd874da6069dc6008d7b5ce72c4d0925894f07691fc6` | unchanged | `b7a775e2bb0b` |
| 12-ROW-180-WAITING-BUTTONS.patch | `2a580fbca947dbdf6494e942f9bdf74071e6dbe664d376190fa13dd0b84a2e87` | cut again, ledger records | `cfe602f99d17` |
| 13-PHONE-TASK-FRACTION.patch | `43249d140afb2d30b00b8288d809162c8e82e14015b278e01b0ae60e870a84e2` | unchanged | `71fe32342be2` |
| 14-ROW-109-LIVE-NOT-CORRECT.patch | `83ce39787d514496d63b29448239f4897fd0f9cb83d1dfb6cb69a470428671b9` | unchanged | `5b521d00c35e` |
| 15-ROW-368-PATH-SAYS-NOT-CORRECT.patch | `dc7f2fab4fe42389e45b649c0422881a1a6e7918bccb88109fd98607ba94e554` | cut again, ledger records | `1261c6495ff1` |
| 16-ROW-23-ONE-CONTINUE.patch | `599d5331648810ba0ff07f9ece5ac16c4e8f266a436e4b14d33334a7d9b655fb` | cut again, ledger records | `7e514c9cab14` |
| 17-PATH-MENU-AT-THE-LEFT.patch | `82a77afdff0e793caae3d42fe5a29430d760bff706935f18ad2911c7fa015aa1` | unchanged | `f71938408ae1` |
| 18-ROW-416-PATH-TABS-ONE-ROW.patch | `1bcb14168a33dacc2b24c161f09a0aaef032755675cc32d1a6ab66ff3ce154f8` | unchanged | `48c3a3ca09e1` |
| 19-HISTORY-NO-ANSWERS-YET.patch | `4850dd54b8a3dea85547b0154b9241d9ee46cf943919905168bcab84dee13406` | unchanged | `d65a4727ed1b` |
| 20-ROW-212-PRACTICE-SPELLING.patch | `d31bccc86c18f684defcc4ace5fb525ed913de1aa77c5c8a81dfab68e66e6ae3` | cut again, ledger records | `3d74af3249b2` |
| 21-WORDS-START-AT-THE-LEFT.patch | `4d723cd3c82748f06bf84d5081cf78b6988d3c45cdd4ee66f503d66e704c8c69` | unchanged | `ba8449c63488` |
| 22-ROW-210-ROUND-NOT-DRAWN.patch | `c687f43bd5c39967aacb82b7ade691bc8699bb48b3e915beaa008f2a65429eab` | unchanged | `3fe57dcc7df3` |
| 23-ROW-286-NO-GRAPH-PRAISED.patch | `417cd606735000fb3bae350b04df4563d40236a5fef4b3555e346104a3847a7f` | cut again, ledger records | `f097baa2f1a5` |
| 24-ROW-261-PHONE-DIGIT-PAD.patch | `8317c03542f311722ca6be4b60b84163fd8fb6c1a094be19004fb81695da42d8` | unchanged | `c761c81f606c` |

Ledger from the base in one step: 0 after 20, 0 after 24; order test 14 of 14 at both. The trees after 21 to 24 above are without 20b; with it they are `67a3da4bd1b4`, `87f7232bf27b`, `d9d930052ce9`, `574c438468d1`.

**20b, new (S6): `20b-S6-NO-PRACTISE-LEFT.patch`, `dab5e2eb5452e9da8e217c921962f1e11244117afb13772a9fb9b572fb3b80a8`, tree after it `096e52c8b9ee`.** Audit three saw "practise" on My Math Path, the test card and the practice after a last miss, on a base without 20: 20 puts all of those right. One line was left, "Every session is done. Anything else you practise this week is extra.", in `functions/shared/weeklyPathGrade.mjs`. It is a sentence only. Only the student's page asks for it and the website's own bundle carries it, so it shows with a website release alone, and nobody reads two spellings. The lanes lead allows the cut (21:07 UTC) as a patch of its own; the audit reads that no grade line changes and runs the weekly grade's tests and emulator suite before and after. A new test reads every sentence the student's screens and models hold and fails on "practise" or "colour". Test edited: `weeklyGoalSlotCount.test.mjs`, that word.

- **On #1014's newest head, `692792e8d1e6`** (tests only since `92c7fee40ce2`): all apply, same sha256; approved with 20b `ea20effda395`, all twenty-five `3bb6fd5443cb`, ledger 0 in one step.
- **Platform and tools tests that name a changed file or quote its words,** 517 files on `c761c81f606c`: 5,521 run, 5,520 passed, 1 failed: `worksheetPrintsCards.test.mjs`, which is red on `92c7fee40ce2` alone too, 2 of 2, and is mended on `692792e8d1e6`. For 20b: 372 of 372.
- **First load, against `92c7fee40ce2`,** names held still, gzip: sign-in 0, student Home 77 bytes smaller, teacher Home 77 smaller; the same with the approved twenty-one and with all twenty-five.
- **Browser, on `0259d51a73b3`** (all twenty-four on #1013's head): 5 asked, 5 ran, 5 passed, 118 commands, `polish-screens` among them; no alarm. On `f200398b0e99` (approved with 20b on `692792e8d1e6`; `ea20effda395` is the same but for 20b's note): 2 asked, 2 ran, 2 passed, 60 commands: `polish-screens` 59, `submit-and-finish` 1; no alarm.
- **The audit (20:02 UTC): TAKE on 24 (row 261) as `8317c03542f3`, once the owner says yes.**

### 25, new, rows 514 and 481: Submit with nothing changed asks before it uses a try. OWNER-GATED

`on-second-set/waits-for-the-owner/25-ROW-514-UNCHANGED-ANSWER-ASKS-AFTER-HELD-ENTER.patch`, sha256 `06061aa2afd00194e790678201b56f8075c9b34a5d719ac1d896b03dea9674ff`. **It goes on after the accessibility lane's HELD-ENTER-ONE-SUBMIT** (its `fc8fde116306`, `claude/lane-review-accessibility` at `858425cd6eea`), as the lanes lead ruled at 21:30 UTC. Base: #1014's head `a76f6c2ec6d0`, approved 01 to 20 and 20b (tree `1e3f948e26a1`), that patch (tree `ef9dc685c7cf`), then this one (tree `6cb25757c04f`). Ledger 0 over the whole in one step.

- **The two in `src/QuestionEngine.jsx`:** no line is shared. That patch puts one line inside the settle branch of `handleSubmit`; this one changes the condition after it, the same-answer line, and the window's words. That patch and my approved 11 and 16 meet in one ledger record only, so on top of them it needs its record joined (done here for the trial: `9805d2f4eadd`, code lines the same).
- **Today,** on a question with one answer box: a second press of Submit with nothing changed uses another try, and nothing asks. "This is the same answer as your last try" stands there from the moment a miss is marked.
- **Proposed:** the small window that questions with several answers already have: "Your answer has not changed. This is the same answer as your last try. Submitting it again uses another try. Submit anyway?", with "Go Back" and "Submit the same answer". The line shows only once an answer was changed and the old one typed back.
- **Not covered:** a tool with its own Submit button. Two separate presses there still use two tries; the accessibility lane's patch stops only a held Enter.
- `submitAndFinishJourneys.mjs` exit 0, laptop and phone; with the old product lines it is red at the new checks. `unchangedConfirmWorkView.mjs` exit 0. Ledger 0. **Test edited:** the last line of `submitNotQueued.test.mjs`, which held that only a question with several answers asks.
- Running: every student-screen browser gate, because a driver that submits one wrong answer twice would now meet the question.
- Pictures: `on-second-set/pictures/row-514-today-second-press-used-a-try.jpg` (a laptop, after the second press) and `row-514-proposed-it-asks.jpg` (a phone).

### On the third set, `1d0c8fcc1c88` (25 December, 22:52 UTC): all twenty-six apply, nine cut again for ledger records only

Base by the lanes lead's note of 22:38 UTC: `claude/pr-third-set-25-december` (#1015), commit `1d0c8fcc1c88495a7b2b5031a8b34150ae78fa4a`, tree `8ef06aa10ad9`. **Folder `slice-patches/student-screens/on-third-set/`; it takes the place of `on-second-set/`.** 17 and 18 land together. In the nine cut again, code, note and test lines are the same as before.

| File | sha256 | | Tree after it |
| --- | --- | --- | --- |
| 01-ROW-24-YOUR-ANSWER | `8f0e85e6a60ae542dcf0029dd3c47a33854784e16da39ba6c0710d1b0404f7bc` | unchanged | `e96f8b664b78` |
| 02-ROW-246-RADICAL-FACTORS | `fa65b270749c2e68115bafd0c9d5ad127116d8f35417e90191daf6d14cf2302e` | unchanged | `36ebb7829751` |
| 03-INTERVAL-KEEPS-BOTH-ENDS | `b56985893d5c43bf123b2d8369c8b93cef7dfecbeba01506d906805ad3f026f4` | unchanged | `0d53791f04cc` |
| 04-ROW-235-PATH-COULD-NOT | `81375b6e167264355a9d02ff436737208889a9011870782e0508c03ec930d8c8` | unchanged | `69fda69a96ea` |
| 05-ROW-266-TEST-NOT-TAKEN | `74e09b6e55379baf9a13f1319fed645abd9fe7ef720276ec929a16373bf104b9` | unchanged | `adf274f37246` |
| 06-F57-TAB-WHILE-LOADING | `48d8d8abd227bf430bdd74655a9df2f97301ac818f4859db41aa063fb6da19bf` | unchanged | `734c6e3bd123` |
| 07-BLANK-POWER-RAISED-AFTER-INTERVAL | `b198799a048aef88329176090a9a0d8af5ed221d01605f65ab4a6e004d5d01b4` | unchanged | `c21683baa91e` |
| 08-REWARDS-WAITING-BUTTON | `714d5f27a9a7caf69f0bdbff8a4ab53d5c697d30a2ca4d644d4ff04398a39063` | unchanged | `990e90e7c096` |
| 09-S6-PRACTICE-IN-RECOVERY | `873af2e4cda873804802df2849088217ed0363f63092ce44cc5670fba8d58591` | unchanged | `df74023a38ba` |
| 10-N96-SECTION-NAMES-WHOLE | `e4e4fb2c4c4a4574abc5bba15b647601cc4c36863e5a23852faf08b23ee7b919` | unchanged | `190892049e7e` |
| 11-FOCUS-ON-ONE-BOX | `88f536f0345bcfbdc6f333646f9ce85bfd29cfe7aa2e26fb120df7b283e3bd6b` | cut again, ledger records | `f82e80aa766f` |
| 12-ROW-180-WAITING-BUTTONS | `c60c4e57986ecdb5198e9c4ec8df772e1332c779483e6d9021d42945f59d3eb0` | cut again, ledger records | `2603dcffe494` |
| 13-PHONE-TASK-FRACTION | `43249d140afb2d30b00b8288d809162c8e82e14015b278e01b0ae60e870a84e2` | unchanged | `fbb9082c056b` |
| 14-ROW-109-LIVE-NOT-CORRECT | `f900fea51e0d5c548afd524222743138dfe3ca7365b522d6647be21bea4b9a3d` | cut again, ledger records | `361794677796` |
| 15-ROW-368-PATH-SAYS-NOT-CORRECT | `dc7f2fab4fe42389e45b649c0422881a1a6e7918bccb88109fd98607ba94e554` | unchanged | `9e9f90974563` |
| 16-ROW-23-ONE-CONTINUE | `e6202e9eb9692f1aa65efc5009e22183b4d066e6a5c968344ab39d1b5eeb6394` | cut again, ledger records | `29aecd859fe4` |
| 17-PATH-MENU-AT-THE-LEFT | `7c99d11da0199f72a6f90c23ba4500a95c98b21c674fed8dbd188a025ddc63ce` | cut again, ledger records | `7505304e644d` |
| 18-ROW-416-PATH-TABS-ONE-ROW | `65e27c52e1cd87f66123bfe032c4d45adbdb8d6634ff20339af5351c93eab97e` | cut again, ledger records | `d784e91938fd` |
| 19-HISTORY-NO-ANSWERS-YET | `4850dd54b8a3dea85547b0154b9241d9ee46cf943919905168bcab84dee13406` | unchanged | `35c7f1233b96` |
| 20-ROW-212-PRACTICE-SPELLING | `1cefc7bcc2e6c8fa86c428bdbc5cccc4aee8fbda10002d9d0fde6f7c39571ee2` | cut again, ledger records | `ca0747b13ee9` |
| 20b-S6-NO-PRACTISE-LEFT | `dab5e2eb5452e9da8e217c921962f1e11244117afb13772a9fb9b572fb3b80a8` | unchanged | `1c0363866915` |
| 21-WORDS-START-AT-THE-LEFT | `4d723cd3c82748f06bf84d5081cf78b6988d3c45cdd4ee66f503d66e704c8c69` | unchanged | `2f5624536c14` |
| 22-ROW-210-ROUND-NOT-DRAWN | `59badf4c630d3b2f0540553cba2ae897b33da7ffb7eca6f54fab179e6f53e18a` | cut again, ledger records | `f57e924c8833` |
| 23-ROW-286-NO-GRAPH-PRAISED | `417cd606735000fb3bae350b04df4563d40236a5fef4b3555e346104a3847a7f` | unchanged | `d07545c20cb3` |
| 24-ROW-261-PHONE-DIGIT-PAD | `8317c03542f311722ca6be4b60b84163fd8fb6c1a094be19004fb81695da42d8` | unchanged | `1fe68353be1f` |
| 25-ROW-514-UNCHANGED-ANSWER-ASKS-AFTER-HELD-ENTER | `a4ce25c32c18050c1590f9cbd7e0a61c09d3c783119887e03f9881f5692e5baf` | cut again, ledger records | on the fourth set, below |

25 does not stand on 21 to 24: it goes on after approved 20b and the accessibility lane's held-Enter patch (its third cut, `917bf5edc868` for this base; still being audited, so 25 may be cut again). Ledger from the base in one step: 0 after 20b, after 24, and after 25; order test 14 of 14 after each. **Nearby platform tests on `1fe68353be1f`: 539 files, 5,722 run, 5,722 passed.**

**AFTER THE FOURTH SET** (`claude/lane-polish-fixes-assignments-library` at `487e4253f`, end tree `1b5c06bf98b3`, built again here from its 82 files; it holds this lane's 01 to 10): **11 to 20 and 20b apply as they are, same sha256**, end tree of 11 to 20 `48400328780f`, with 20b `1cc39cffe1f9`; then 21 to 24 `2d34f5ea05df`. Ledger 0 in one step from the fourth set and from `1d0c8fcc1c88`. After 20b, the held-Enter patch (its record joined: `97c24793d697`) and 25: `9a20441ade07`.

**What was joined in 18, in full:** no line of `MyMathPathApp.jsx` and no line of `myMathPathLandmarks.mjs`; both are the same as before. 18 stands on 17: without 17 the code does not fit, which is what the audit saw when 17's record failed. Only rows of `MyMathPathApp.jsx.json` were joined with the third set's.

### On main `f92c3c2183ee` (26 December): all approved patches apply, one cut again

Base: main `f92c3c2183ee`, tree `ad62c9cc72ec`. **None of this lane's patches is on main yet. Folder `slice-patches/student-screens/on-main-f92c3c2183ee/`; it takes the place of `on-third-set/`.**

- **Approved, 01 to 20 and 20b:** twenty files apply unchanged, same sha256 as in the table above. **10 is cut again:** `12a035401d5e58740a23361c83e6e85117d7e4a6414f8607134086fb52163449`; its added and removed lines are identical, only the lines around them moved. End tree `d6e911842471`. Ledger from main in one step 0; order test 14 of 14 after each.
- **Waiting for the owner, 21 to 24:** unchanged, same sha256, tree after 24 `a8152fdb1f3f`.
- **26-ROW-531-ONE-WAY-BACK** `16b8e6abf25d6325c1715ad3c9f6d219c30565d05881a64ff4ff28c2e7fb72c8`, tree `14ced1875e6b`. OWNER-GATED. One button goes back to a skipped question, in the bar; the card only says which question is next. `submitAndFinishJourneys.mjs` exit 0 with it; on the old lines exit 1, at the four checks that name it.
- **27-ROW-209-SLOW-LINE-TIME-UP** `f1d56427b1070664552cd81d82df653578666bea3ece9948ee9e8aa00aebaafd`, tree `803341a32665`. OWNER-GATED. When time is up on a slow connection, "You can still answer, your time is taken when your answer arrives" goes away; "Your connection is slow right now." stays. `liveChallengeGame.mjs` exit 0 with it; on the old line exit 1, at that check only. Picture in `pictures/`. It shares no file with the student walk lane's 5 and 13 and applies on them unchanged.
- **26b-RECORDS-JOIN** `51bc6dbf5f5b29173ea550c854e68abf0348c248c9e5744f5f8204f3998bb8ed`: ledger records only, needed only if 16 and 26 land in one step (ledger 1 without it, 0 with it). Not audited.
- The browser runs of 26 and 27 were on `5ef115b0ef92` (`07714767a9ef`, the fourth set, 11 to 20, these two), not on this main.
- **The three jobs on `1cc39cffe1f9`** (the fourth set and 11 to 20b): 3 asked, 3 ran, 3 passed, 85 commands: `polish-screens` 59, `browser-accessibility-keyboard-and-names` 25, `submit-and-finish` 1. A first run of the first two was thrown away: another run of this lane changed the files under it. Both were run again alone.

**01 CUT AGAIN, a browser check only (26 December, asked by the assignments lane):** `92c28f7d57e45fe3e42c12e1612717ca0240c5bc07839aafd063b988257b7ea6` takes the place of `8f0e85e6a60a`. This lane's own miss: `assignmentChromeJourneys.mjs`, part `noEmptyFormula` (line 308), finds the box by its heading "Literal Equations", which 01 changes, so the check stopped; this lane had not run that job on 01. The one line now looks for "Your answer", with the reason above it; everything it then asks is the same. No line of the app, the note or the ledger moved. `ONLY=noEmptyFormula`: exit 0 with the new line, exit 1 with main's. With the line put back, the set's end tree is `25d7b23ae8eb` again, so nothing else differs.

**AFTER THE FOURTH SET ON MAIN** (`fourth-set-on-main/` at `cb83a9a5b6`, with the new 01 at 42: tree there `f95113d59ffa`, end tree `a03ea60b50c3`, ledger 0; the set holds 01 to 10): **11 to 20 and 20b apply unchanged, same sha256.** End tree of 11 to 20 `290cea9a0e84`, with 20b `3f66a1305426`. Then 21 to 24 `7a927ae03fc3`, 26 `3421a7a4de97`, 27 `951d916d7726`, 26b `80ff2c933d8e`. Ledger 0 from main in one step after 26b.

**11 TO 20 AND 20b ARE READY, after the fourth set (26 December, 16:09 UTC). Everything ran once, on `3f66a1305426`:**

- **Browser: 11 jobs asked, 11 ran, 11 passed, 136 commands; no alarm.** `polish-screens` 28, `polish-screens-2` 31, `pass3-student-journeys` 8, `pass3-student-journeys-2` 11, `browser-accessibility-keyboard-and-names` 25, `pass3-student-screens-2` 22, `student-teaching` 7, and one each: `submit-and-finish`, `radical-workshop`, `restored-draft-focus`, `pass3-test-cycle-lifecycle`.
- `pass3-student-screens-2` took 44 minutes here, with unit tests running beside it; its limit in CI is 35 and it took about 25 before. Not a failure here, but CI's own time is worth a look.
- **Nearby platform tests, with 21 to 24, 26, 27 and 26b on as well (`80ff2c933d8e`):** 766 files, 7,744 run, 7,744 passed.
- **First load by content, against the fourth set (`a03ea60b50c3`):** sign-in 0, student Home 78 bytes less, teacher Home 78 bytes less; the same with the six that wait.
- **The audit (14:52 UTC):** TAKE on 01 to 20b, the new 01 and 10 and 20b among them; TAKE on 21 to 24, 26 and 27 with 26b once the owner says yes.
- **26 and 27 on `80ff2c933d8e`:** `submitAndFinishJourneys.mjs` exit 0, `liveChallengeGame.mjs` exit 0, 10 of 10 steps. With today's lines `submitAndFinishJourneys.mjs` is red at 26's four checks.
- **Pictures of row 531,** today at the left, proposed at the right: `pictures/row-531-laptop-today-and-proposed.jpg`, `pictures/row-531-phone-today-and-proposed.jpg`.
- The first runs begun on `d6e911842471` were stopped at their start and count for nothing.

**25 (rows 514 and 481) FITS, file unchanged** (`a4ce25c32c18`), in this order: the fourth set, 11 to 20b (`3f66a1305426`), the accessibility lane's HELD-ENTER-ONE-SUBMIT (`917bf5edc868`, row 50), `25a-RECORDS-JOIN-FOR-HELD-ENTER-AFTER-20b` `10554cc9b7cfa9dd8033dd3266bf3a4394e1ccbda1b474b10a448eadcd3b9205`, then 25. An earlier line here said the held-Enter patch does not apply on this main: wrong. It applies on main; it stops only after 11 to 20b, in one ledger record. So there it goes on with `git apply --index --exclude=docs/plans/switch-ledger/src/QuestionEngine.jsx.json`, and 25a (ledger records only) puts its six rows in. Trees: after 25a `f927da47358f`, after 25 `9ce6b7956f1f`; ledger from main in one step 0 after each; order test 14 of 14. The audit (16:38 UTC): TAKE on 25 and 25a once the owner says yes (N54), after the held-Enter patch has its own audit's word; it ran `submitAndFinishJourneys.mjs` on this tree, all checks, and 2,846 near tests, all green. Not tried together with 21 to 24, 26 and 27.

### Row 257: WITHDRAWN, 26 December. Do not land

The secure Test squeeze lane had claimed it first (`claude/lane-secure-test-squeeze`, 16:13 UTC, `QUESTION-NOT-DRAWN-OFFERS-NOTHING`). This lane had searched only the branches it had already fetched. Its cut is left for that lane to read, `slice-patches/student-screens/withdrawn/28-ROW-257-NOT-DRAWN-OFFERS-NOTHING.patch` (`a10ae9b2c045`); its CI jobs and nearby tests were stopped before they ended, so they count for nothing.

### 28, new, row 528: a question opened from Overview by keyboard takes the keyboard with it. OWNER-GATED (26 December)

`on-main-f92c3c2183ee/waits-for-the-owner/28-ROW-528-OVERVIEW-BY-KEYBOARD.patch`, sha256 `70990ed0158d353da2c6ca6242c26c03831369144736da95d893e1d434c4a732` (replaces `07894ae427b8`, below). On the fourth set, 11 to 20 and 20b (`3f66a1305426`), tree `2f5eefff1b91`; ledger 0 from there and from main. It applies after 21 to 27 too.

- **Today,** on a laptop, Enter on a question in "Overview" leaves the keyboard on the page itself, unless the question has one answer box to take it. **Proposed:** the question area takes it, and the next Tab is inside the question. A person who uses the keyboard sees an outline around the question area until then. With a mouse nothing changes; phones have no Overview.
- Files: `src/platform/interaction/overviewArrival.js` (new) and one line, with its import, in `src/QuestionEngine.jsx`. No line that saves or grades is touched.
- **The first cut, `07894ae427b8`, is withdrawn:** it passed its checks but added 256 bytes to each Home's first load. The question listens now, not the Overview.
- **Tests:** `overviewArrival.test.mjs`, 6 of 6, red without the wait for the new question. `assignmentChromeJourneys.mjs`, new part `overviewKeyboard`: exit 0; on the old lines exit 1, at the one check. No check is edited; the part is added, in CI's job `pass3-student-journeys`.
- Picture, today at the left: `pictures/row-528-laptop-today-and-proposed.jpg`.
- **On this cut:** jobs `pass3-student-journeys`, `student` and `submit-and-finish`, 3 asked, 3 ran, 3 passed; nearby tests 7,433 of 7,433 (679 files); first load of sign-in and each Home unchanged, 0 bytes. **Audit: TAKE once the owner says yes** (26 December, 19:47 UTC). On a very slow load it can give up and leave the keyboard on the page, as today. The question for the owner is with the lanes lead.

### Rows 132 and 126, given back (26 December, 19:15 UTC)

- **132, no change.** "Start question over" is alone behind "More" by the owner's decision of 2 December (#666). The lanes lead marked it "decided, stays".
- **126, parked, not claimed.** The lanes lead answered "not now", because `src/QuestionEngine.jsx` is held for a repair. The draft does not touch that file: the new student view's own stylesheet paints a drawn picture over the emoji of Notes, References, Hint, Read, Vocabulary and "Help me say it". Words, names and presses are as they were.
  - `drafts/ROW-126-DRAWN-TOOL-PICTURES.patch`, `7a8bb7694b85`, on `3f66a1305426`, tree `e58f332bda43`; ledger 0. Pictures: `drafts/row-126-laptop-today-and-proposed.jpg` and `-phone-` (taken before the pictures were made slightly smaller and the References triangle was redrawn).
  - **Checked:** `studentQuestionFrame.test.mjs` 17 of 17, red when the forced-colours rule is taken away.
  - **NOT FINISHED:** its browser part last ran on the version before, 20 of 22 (the 2 expected Notes on a question that has none; the check was corrected, not run again). Its CI job was stopped. Nearby tests, the build comparison and an audit have not been done.

### Everything waiting, read again on the new main (26 December, 23:25 UTC)

Main is `7205e19b49f0` (District R1). The fourth set on it ends at `88e52fb3442d` (`slice-patches/fourth-set-on-main-7205e19b/` on `claude/lane-polish-fixes-assignments-library`). **No file of mine changed**: the patches in `on-main-f92c3c2183ee/` apply as they are. The trees named further up are on the old main and no longer count.

| After | Tree | Ledger from main, one step |
| --- | --- | --- |
| 11 to 20 | `cd4a42620ce1` | |
| 20b | `cda6c86e3b76` | 0 |
| then 21, 22, 23, 24, 26, 27, 26b | `9231ce8a617e` | |
| then 28 | `d2e684dc8217` | 0 |
| 20b, then held-Enter (`917bf5edc868`, without its ledger file), 25a, 25 | `dc07f93ceb21` | 0 |

Unit tests, mine and the near ones: 4,405 of 4,405 on `d2e684dc8217`, 3,295 of 3,295 on `dc07f93ceb21`. **No browser job has run on the new main**; the lanes lead names the row first. Nothing here adds a callable, a trigger, a server write or a role-wide list.

### THE FORMS TO TAKE: cut for the lanes lead's final order (27 December, 10:25 UTC)

Folder `slice-patches/student-screens/on-main-7205e19b/`. Base: main `7205e19b49f0`, `721e2925d01f`, `a228a77881dc`, the fourth set (82), the eleven `116dc19acbfa`: tree `c925e7689171`. This replaces `on-main-f92c3c2183ee/` and the table just above.

| Order | sha256 | Moved |
| --- | --- | --- |
| 11 | `445e2e4dbb4d` | one ledger record |
| 12, 13, 14, 15 | `c60c4e57986e`, `43249d140afb`, `f900fea51e0d`, `dc7f2fab4fe4` | nothing |
| 16 | `124b960aba30` | one ledger record |
| 17, 18, 19 | `7c99d11da019`, `65e27c52e1cd`, `4850dd54b8a3` | nothing |
| 20 | `ef731e504018` | a check edited, below |
| 20b | `dab5e2eb5452` | nothing. **Tree `75540ee679c3`, ledger 0** |
| 21, 22, 23 (owner) | `4d723cd3c827`, `59badf4c630d`, `417cd6067350` | nothing |
| 24 (owner) | `9eb885c0dbb5` | one ledger record |
| 26, 27, 26b (owner) | `16b8e6abf25d`, `f1d56427b107`, `51bc6dbf5f5b` | nothing |
| 28 (owner) | `df2c88b2d3e0` | one ledger record. **Tree `10136be85c7a`, ledger 0** |
| after 20b: held-Enter `917bf5edc868` without its `QuestionEngine.jsx.json`, 25a, 25 (owner) | 25a `742353390b57`, 25 `a4ce25c32c18` | 25a one ledger record. **Tree `c85384a0f26f`, ledger 0** |

**The check edited, in 20:** `tests/platform/assignmentAverageSecureAtMost.test.mjs`, `const MAIN`, from `d05b4b69c197a0703b23ff8a48295ed07112d2ee0d7f392bce0750d4a7d08ad8` to `8ea8843ed5194a060074dcade6b6077b0deb51583952e67419d4f0d9fdc0972a`. It is a fingerprint of what 600 made-up students are told. Both outputs compared in full: three sentences differ, by practise/practice alone. Green with it, red for one wrong letter. The old patch 20 (`1cefc7bcc2e6`) turned it red and this lane's nearby tests of 26 December did not include it; the student-polish audit found it.

**Unit tests:** the whole suite on `75540ee679c3`, 27,143 of 27,145, 0 fail, 2 skipped; every test that reaches a changed file on `10136be85c7a`, 15,171 of 15,171; near tests on `c85384a0f26f`, 3,313 of 3,313. Browser jobs: ten, on row 60's tree, which contains the approved patches; see below. None on the trees with the waiting patches.

**Audit, 27 December, 09:24 UTC:** 11, 16 and 20 TAKE; 24, 25a and 28 records only, its words stand (25a's tree not built by it). If row 60 lands first, 16 stops on that same record, and `git am -3` joins it.

## Browser jobs for rows 39, 30 and 60, and the Gate Rider red (27 December, 13:25 UTC)

Ten jobs, named by the lanes lead, once each on row 60's tree `dca25390fcb3` (shared sealed rig, "proved", nothing got out). Asked 10, ran 10: **9 green, 1 red**. The other 77 are CI's.

| Job | Steps | Minutes | Result |
|---|---|---|---|
| polish-screens | 28 | 12 | green |
| polish-screens-2 | 31 | 14 | green |
| pass3-student-journeys | 8 | 23 | green |
| pass3-student-journeys-2 | 11 | 17 | green |
| pass3-student-screens | 7 | 27 | green |
| pass3-student-screens-2 | 22 | 41 | **RED at one step**, `gateRider.mjs` |
| student-runtime | 15 | 18 | green |
| student-runtime-2 | 8 | 26 | green |
| teacher-new-view | 4 | 12 | green |
| app-urls | 19 | 26 | green |

**The red is not chance. It starts at row 60's patch B** (`88a72d299186`, the verdict kept in sight on a phone). `gateRiderApp.mjs`, `ONLY=RIDING SIZE=844x390`, three rounds, turn about:

| Tree | Green | Red |
|---|---|---|
| `c925e7689171` (after the eleven) | 3 | 0 |
| `75540ee679c3` (row 30's end) | 3 | 0 |
| `79b900449b2e` (row 60's A) | 3 | 0 |
| `07d5a90a79cb` (row 60's B) | 0 | 3 |

Every red is the same two checks, a last miss on a phone held sideways: the picture 25% in view during the ride, and picture and result 25 and 100% when it stops. At the top of the work area is the verdict line ("Almost"), just under the "This question is closed" banner, where before B it was the ride's picture. Pictures: `slice-patches/student-screens/pictures-gate-rider-row-60/`. Gate Rider is behind its switch. The cure is the row 167 lane's; nothing is changed here.

## On main e621c17f0d0d (28 December, 02:08 UTC): THE FORMS TO TAKE

Folder `slice-patches/student-screens/on-main-e621c17f/`; its README has the base and the order (row 47 first, then the set, the eleven, row 30). It replaces `on-main-7205e19b/`.

- **Row 30, 11 to 20b: the same bytes, end tree `75bb687a218d`, ledger 0.** The audit: TAKE.
- Waiting for the owner: 21 to 28 end at `800f1c43f499`, 25's path at `cfa5262901af`, ledger 0 on both. 25, 25a and 28 have one ledger record cut again, no code, test or note line. **26b only if row 30 and 26 land in one pull request.** Applied and ledger only: no test has run on these two trees.
- **Unit tests on `75bb687a218d`: every test file that names a file row 30 changes (407 files), 4,284 of 4,284**, with `gradeExportReasonWords`, `assignmentAverageSecureAtMost` and the ledger's own test.
- The whole suite, on the tree before row 47 came in (`5f04b5f8527c`): 27,361 tests, 27,358 pass, 2 skipped, **1 fail**: `gradeExportReasonWords.test.mjs`, the fourth set's, since mended by the finisher; it passes on the tree above.
- Browser jobs on this main: ten, on row 60's end tree; see the next section.
- Row 60's five, tried on `75bb687a218d` and not cut: A, B and Bell apply; L (`ee89545d6816`) stops at its record in `QuestionEngine.jsx.json`, beside row 47's. For its lane.

## Browser jobs for rows 39, 30 and 60 on main e621c17f0d0d (28 December, 04:33 UTC): ALL GREEN

Ten jobs, named by the lanes lead, once each on row 60's end tree `41c9f09ae224` (main `e621c17f0d0d`, row 47, the set's 82 files, the eleven, row 30, row 60's five). Shared sealed rig, "proved", nothing got out. Asked 10, ran 10: **10 green, 0 red, 153 steps**. The other browser jobs are CI's.

| Job | Steps | Minutes |
|---|---|---|
| polish-screens | 28 | 13 |
| polish-screens-2 | 31 | 13 |
| pass3-student-journeys | 8 | 22 |
| pass3-student-journeys-2 | 11 | 16 |
| pass3-student-screens | 7 | 25 |
| pass3-student-screens-2 | 22 | 39 |
| student-runtime | 15 | 17 |
| student-runtime-2 | 8 | 23 |
| teacher-new-view | 4 | 10 |
| app-urls | 19 | 23 |

The riding check (`ONLY=RIDING SIZE=844x390`), alone, three times: **3 of 3 green** with the new patch B `00cce05e09a5`. The Gate Rider red of 27 December is cured.

## Track 3, a sleek look (Q691): row 30 on the new base (29 December, 20:50 UTC)

Trial on bare `c7d76ab2144f`: all eleven apply, end tree `3df37aa325fb`, ledger 0, student Home 80 bytes smaller. Seven are the same bytes; 16, 17, 18 and 20 have records cut again. Row 59 must go first. Table: `slice-patches/student-screens/on-track-c7d76ab2/README.md`.

**THE CUT TO LAND, on track 3's line end `e54ed1843f92` (21:40 UTC):** end tree `ed68036daa38`, ledger 0, near tests 4,153 of 4,153, student Home 81 bytes smaller. Files, hashes and trees: `slice-patches/student-screens/on-track-3-line/README.md`.

**Three new ones, the owner's yes to each, SP1, SP2 and SP3 (29 December, 23:27 UTC); the finisher places them after 0097 and row 583** (same page; pictures in `slice-patches/student-screens/pictures-grades-path/`): 31 the Grades boxes alike (rows 135 and Grades), 32 a closed skill offers nothing to start (row 513), 33 My Math Path's answer in sight (row 268). End tree `8164d0c1268c`; near tests 1,104 of 1,104; each browser check red without its patch.

**The integrator's landing set (new student view, groups 5 to 9), re-based as a trial, pending its word:** `slice-patches/student-screens/integrators-landing-set-rebased-PENDING-ITS-WORD/README.md`.

## Four browser jobs on track 3's full end tree (29 December, 22:54 UTC): ALL GREEN

Tree `fb27995c347f`, rig `8590bdb9345e`, "proved", nothing got out. Asked 4, ran 4, once each, two at a time: 52 steps, 0 bad.

| Job | Steps | Minutes |
|---|---|---|
| pass3-student-screens | 7 | 32 |
| pass3-student-screens-2 | 22 | **44; CI's limit is 35** |
| student-runtime | 15 | 19 |
| student-runtime-2 | 8 | 26 |

The longest steps of `pass3-student-screens-2`: `gateRider` 601 s, `stepAlgebraFirstOperand` 594 s, `afterLastMiss` 274 s. This machine may be slower than CI's.

**Patches 31 and 33, the looks that were owed** (after row 60, tree `54123633fa30`, 33 as cut again at 23:12 UTC): dark, larger text at 1366, 390 and 360 wide, and a phone sideways. The Grades boxes stand 18px apart each time, My Math Path's notice is whole and under the name bar, nothing runs sideways.

## Eight browser jobs on track 3's full end with 31, 32 and 33 on it (30 December, 03:02 UTC): ALL GREEN

Tree `fc3d062eb302b0cbc1c8e1c9bc259bdb23a15222`, rebuilt here and exact. The owner said yes to SP1, SP2 and SP3; the finisher put patches 31, 32 and 33 on the line as 0100, 0101 and 0102. Sealed rig, "proved" before each batch, each job once, two at a time. **Asked 8, ran 8, 92 steps, 0 failed.**

| Job | Steps | Minutes here |
| --- | --- | --- |
| pass3-student-screens | 7 | 26 |
| pass3-student-screens-2 | 22 | **43**: over CI's 35-minute limit, so it needs row 63 |
| student-runtime | 15 | 18 |
| student-runtime-2 | 8 | 25 |
| browser-accessibility-keyboard-and-names | 25 | 26 |
| browser-accessibility-ratchet | 5 | 29 |
| honors-ccmr | 2 | 6 |
| student-grade-journeys | 8 | 14 |

**The calculator (0103) came on after these.** At the finisher's ask, `student-runtime-2` ran once more on the last full end `dfe325c7aaabf5d6fb39eb26e2d657da9f8cbb2e` (30 December, 03:30 UTC, built here and exact, rig proved): 1 asked, 1 ran, 8 steps, 0 failed, 23 minutes; `assignmentGraphingCalculator.mjs`, which opens the four-function calculator, passes. The other seven ran only on the tree above.

## Patches 21 to 28: what the owner has answered and what is still open (30 December, 03:05 UTC)

Read for this: the answers in `lanes-lead.md` and `owner-decisions.md`. **He said yes to the main part of 21 and 22 on 25 December (S8 and S4, group 14);** each does one thing his line did not say. I found no answer to the other six. None has a switch: a yes changes what students see once it lands and is released. The audit's word on all eight: TAKE once the owner says yes. Files: `slice-patches/student-screens/on-main-e621c17f/waits-for-the-owner/`. Pictures: under `slice-patches/student-screens/`, and 21's under `docs/handoffs/lanes/polish-student-screens/`.

| Patch | sha256 begins | The question | Picture |
| --- | --- | --- | --- |
| 21 | `4d723cd3c827` | S8 is answered. Left: on Tests & Exams, may there also be a small space (18 pixels) above "My Course Tests", which today touches the sentence above it? | `batch-3/tests-laptop-before.jpg`, `-after.jpg` |
| 22 | `59badf4c630d` | S4 is answered. Left: in that same box, may the red label "Invalid for Live Challenge", meant for teachers, go too? | none: never reached on a screen |
| 23 | `417cd6067350` | On a Number Line question that asks only for notation or an inequality, may a wrong answer stop saying "The graph is right but…" and say "The interval notation is not right yet." or "The inequality is not right yet. Check each endpoint, and whether it is included."? A right one says "Correct — your interval notation is right.", "Correct — your inequality is right." or "Correct — the interval notation and the inequality agree." | none |
| 24 | `9eb885c0dbb5` | On a phone, may the number keys under an answer box stand 7 8 9 over 4 5 6 over 1 2 3, with 0 beside the 3? (The two brackets then no longer always stand side by side.) | `on-1013/pictures/row-261-before-after-390.jpg` |
| 25 | `3ccd8c0ddadd` | When a student presses Submit again on a one-box question with nothing changed, may MathMaster first ask "Your answer has not changed" ("Go Back" or "Submit the same answer") instead of using another try at once? | `on-second-set/pictures/row-514-proposed-it-asks.jpg` |
| 26 | `16b8e6abf25d` | When a question is closed and an earlier one was skipped, may there be one "Go back to…" button, not two, with the card above only saying which question is next? | `on-main-f92c3c2183ee/pictures/row-531-laptop-today-and-proposed.jpg` |
| 27 | `f1d56427b107` | In Live Challenge on a slow connection, once time is up, may "You can still answer — your time is taken when your answer arrives." go away, leaving "Your connection is slow right now."? | `on-main-f92c3c2183ee/pictures/row-209-today-and-proposed-time-up-on-a-slow-line.jpg` |
| 28 | `b431a81a1111` | On a laptop, when a student opens a question from Overview with the keyboard, may the keyboard go to that question, with an outline around it until the next Tab? | `on-main-f92c3c2183ee/pictures/row-528-laptop-today-and-proposed.jpg` |

- **25 goes after the held-Enter patch** (board row 50, the owner's N54), with 25a.
- **On track 3's full end `fc3d062eb302` (checked by `git apply --check`, one at a time, nothing run):** 21, 22, 23 and 26 apply as they are. 24, 25, 27 and 28 stop on one ledger record each and need a new cut of that record; no code, test or note line stops.

## Fit on the launch line's tip (30 December, 06:50 UTC). READ ONLY, NOTHING CUT

**The owner said yes to 21 to 28 and to N54** (Q710, about 06:40 UTC, `owner-decisions.md` on `claude/district-platform-phase2`): words, behaviour and building; no merge, release or switch. Tables above that say they wait are out of date.

Tip: `claude/lane-after-release-set` `7e54fc738c6c4fc6cf15fce44d57395a3db03af1`, tree `6ccfa2fb7f2f`. Checked with `git apply` only; no test, build or browser. "Alone" is on the bare tip. "In order" is 11 to 19, 31 to 33, 21 to 24, 26 to 28, held-Enter, 25, with ledger records left out: **there every code and test hunk applies.**

| Patch | Alone on the tip | What stops |
| --- | --- | --- |
| 23, 31 (SP1) | applies as it is | |
| 21, 22, 24, 25 (and 25a), 27, 28, 32 (SP2), 33 (SP3), held-Enter | stops | one ledger record each |
| 26 | stops | one ledger record, and code and one test that 16 writes first; after 16 they apply |
| Row 30's 11, 12, 13, 14, 16, 19 | applies as it is | |
| 15, 17 | stops | one ledger record each |
| 18 | stops | one ledger record, and code and one check that 17 writes first; after 17 they apply |
| **20, 20b** | **stops, code and tests** | **the "Practice" spelling already did nearly all of it: not to be taken as they are** |

**What is left of 20 and 20b:** one sentence, My Math Path's "What the colours mean" to "What the colors mean" (the owner's S6), with the tests that name it, and 20b's new test `studentWordsAmericanSpelling.test.mjs`. Run on the tip, that test finds this one sentence and nothing else. 20's expected value is already the tip's (`aa0321fe07a1`) or is made again after row 59. The spelling also meets 21 (`WeeklyPathGoalPanel.jsx`), 32 (`CCMRHub.jsx`) and 19 (`myMathPathProgress.mjs`): same files, no line shared.

**The integrator's landing set, tried on the tip after 11 to 19, ledger left out:** 16 of the 22 apply. 52, 61, 71, 72, 81 and 91 stop, at `.github/workflows/student-runtime-browser-gates.yml`, `scripts/lib/ciAreas.mjs`, the switches-off page, `vite.config.js`, and in one app file, `StudentNextAssignment.jsx` (91).

**Cut on the lead's word, what is left of 20 and 20b:** `slice-patches/student-screens/on-launch-line-tip-7e54fc73/20c-WHAT-THE-COLORS-MEAN.patch`, sha256 `f799722c7a25dc2ee7a18599cc9f32853ddd80baf84a1d6e0149f3eb2ff56d2c`, end tree `f096d4bca822`. Results in its README. Audit: TAKE (07:58 UTC).

## 20c, 21 to 28 and row 50, cut again on track 3's step 2 end (30 December, 12:38 UTC): READY

**The forms to take: `slice-patches/student-screens/on-launch-line-recut/`** (its README has each sha256, tree and result). Base: step 2's end `fcd18f39c50e`. End: `076285297981b0dc3ae723d4e925c2061051aea2`. SP1 to SP3 are in the line already, as 0100 to 0102.

- **Whole unit suite on the end tree:** 28,148 run, 0 failed, 2 skipped.
- **Browser jobs on the end tree, sealed rig, "proved" first:** 13 asked, 13 ran, 137 steps, 0 failed. The Live Challenge check by hand passes.
- **First load:** 0 / 0 / 0. **Ledger:** 0 in one step from `9c9f13f819e7`.
- **Student-polish audit, 10:49 UTC:** TAKE on every one.
- **On track 3's line as it stands now (`38315be272`, 13:47 UTC):** all eleven apply as they are, end `f4dbd1373478`, full end `4c26ac285d80`. Whole suite there: 28,262 run; six failed only because that checkout had no `@anthropic-ai/sdk`, and pass with it (30 of 30). First load 0 / 0 / 0. No browser job run there.
- **On the newer tip `82562bd0f8bb`, first step of its trial list:** all apply as they are; no test run there. Second step: 22 and 27 need one ledger record each joined.
- **Not run:** the emulator suites. Nothing is merged or released; each is the owner's own yes.

## 21 to 28 and row 50 on the launch list's fifth step (31 December, 01:39 UTC): READY

**The forms to take: `slice-patches/student-screens/on-fifth-step-88ea35479521/`.** Base: track 3's end `88ea35479521`. End: `93ba2fa1faeb7da79677b1023c7c5f3d78c6d322`. Ledger from main `23f5bdcca`: 0. Only ledger records moved. **The base has since moved by one test line: same files, end `f8e9426c878802090237b5e2963dc7db8f3e38d5` on `48cb80b8d047`, built site byte for byte the same.** Whole unit suite: no red but the base's own 15, which that line cures. Audit: TAKE stands (20:14 UTC). Browser jobs: 13 asked, 13 ran, 140 steps, all green, one job on its second run (the README says which). The folder named in the section above is superseded.

## A CI split, and a fault found by it and mended (31 December, 03:14 UTC): both ready from this side

- **WORKFLOW-06, `slice-patches/student-screens/workflow-OWNER-GATED-question-job/`:** `pass3-student-screens` becomes two jobs, about 16 to 20 and 18 minutes here for 36. Two files, audit TAKE on both, both jobs green. Not applied; the owner's yes by number.
- **The closed screen (switched off) could come a minute late: mended,** `slice-patches/student-screens/finding-closed-screen-a-minute-late/`, `7eb60732cdd7`, audit TAKE. The lead gave this lane the one file for it. It goes before the split or with it. Whole suite with everything on, tree `b01c69d72b7c`: 28,695 run, 0 fail, 2 skipped. The emulator suites on the same tree (31 December, 03:14 to 04:39 UTC): 40 asked, 40 ran, 2,310 tests, 0 fail, with no network; and `real-rules-browser`, 8 of 8 steps, sealed rig, no alarm.
- **On the owner's yes for the mend (the lead, 03:14 UTC):** none is on record. The lead has recommended to the integrator that it is taken with the piece it mends, under that piece's own yes by number, named in the question. The integrator and the owner decide. On the lead's board: the mend is row 117, row 30's result is on row 112; WORKFLOW-06 may be asked after the mend or with it.
- **Row 30's ten on track 3's newest end `aba2c5f81edc`: END `c255582ebd75`,** unchanged files, audit TAKE there.

## The ledger in one step, both ways (31 December, 08:43 UTC)

Each tree as ONE commit on its base. (a) `--base` the commit of the end under it; (b) `--base 23f5bdcca`, the end in the same landing.

| Tree | (a) from the end | (b) from main |
| --- | --- | --- |
| the ten, `c255582ebd75` | red from `aba2c5f81edc`, 1 no box, 1 gone | 0 |
| the ten without file 29, `114ac5bc9675` | **0** | red, 1 and 2 |
| the mend alone, on `d2941fbe7e47`, `aba2c5f81edc`, `c255582ebd75` | red each, 6 and 1 | 0 each |
| the mend and its records-only file, on the same three | **0 each** | red |
| everything, `b01c69d72b7c` | red from `aba2c5f81edc`, 7 and 2 | 0 |
| everything for the way (a), `780dfb5019fa` | **0** | red, 2 and 9 |

So every piece passes each way with the right files. File 29 is for (b) only; `MEND-RECORDS-ONLY-FOR-A-LANDING-OF-ITS-OWN` is for (a) only.

**If the launch list lands first (08:45 UTC),** track 3's end carries its own records file (`08f79dc49efa`, tree `33cb8bf4282a`), and these go on it unchanged:

| Landing, with the launch list on main | Tree | One step |
| --- | --- | --- |
| track 3 with its records file, and all ten, together | `c9cfd21a4017` | 0 from `d2941fbe7e47` |
| the same, and the mend with its records file | `1f29575cc7a2` | 0 from `d2941fbe7e47` |
| the nine (no 29) after track 3 | `96bd015c5d1a` | 0 from `33cb8bf4282a` |
| the same, with the CI files and the mend with its records file | `86c120cca575` | 0 from `33cb8bf4282a` |

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| View as Student on a phone (390 wide), any question | The teacher's floating "Teacher review" button lies over nearly all of Submit: about 6px at its left edge is left to press. The owner's Q441 covers it, so it is not this lane's | yes | teacher | `src/components/teacher/TeacherQuestionReviewPanel.jsx:844` | teacher harness |
| An equation question whose lesson gives no formula | A small empty grey box above "y =", where the formula would be | yes | student, teacher | `src/LiteralGrader.jsx:48`, on main | teacher harness |
| Any equation question on a laptop | "y =" stands far to the left of its answer box, with a wide gap between | yes | student, visitor | `src/LiteralGrader.jsx:52` | demo school |
| Any question that is not the section's last, after it closes | A big blue "Next Question" card, and "Next question →" in the bar just under it | yes | student | `src/QuestionEngine.jsx:3825`; read in the code | none |
| My Math Path, a skill's name | "Recognising linear data": British spelling | no | student | `functions/shared/pathSkillLabels.mjs:90` | none; read in the code |
| My Math Path, an answer the server marks wrong, with several boxes | It does not say which box was wrong: the server does not send that to this screen (row 287, what is left) | no | student | `functions/mathPathFunctions.js`, the reply to an answer | none; read in the code |
