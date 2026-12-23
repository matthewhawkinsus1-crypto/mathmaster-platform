# Polish: student screens

Lane of the lanes lead. Branch `claude/lane-polish-student-screens`. Rules: `docs/handoffs/lanes/lane-rules.md` on `claude/lanes-lead`. Every patch here changes what a student sees, so every one is HELD for the owner's yes.

## Ready for audit, 23 December: INTERVAL-KEEPS-BOTH-ENDS, HELD for the owner's yes

A student is shown wrong mathematics on main today. `slice-patches/student-screens/interval/INTERVAL-KEEPS-BOTH-ENDS.patch`, base main `e9327740ce0d`, sha256 `42d5776bb0750c4d1e775e1ccb8b0d794fae217f0e78ee3b7bc3184da89a3228`, tree after `01ea5eedf103f21079608359af04fec643775d72`. (`679fe284…7f67`, pushed at `0685f30e8`, was the first cut: withdrawn). Found by the worksheet audit.

| Written in the lesson | Drawn on main | With the patch |
| --- | --- | --- |
| [0, ∞) | 0, ∞) | [0, ∞) |
| (−∞, 1] | (−∞, 1]) | (−∞, 1] |
| [2, ∞) ∪ (−∞, 1] | mangled | as written |
| [a, b] | an unknown command, in part | [a, b] |

Pictures, the real third Warm-Up question of Inverse Linear Functions: laptop [before](polish-student-screens/interval/interval-laptop-before.jpg), [after](polish-student-screens/interval/interval-laptop-after.jpg); phone [before](polish-student-screens/interval/interval-phone-before.jpg), [after](polish-student-screens/interval/interval-phone-after.jpg). The mended brackets are slightly heavier than the ones beside them.

**The cause and the cure.** MathLive's plain-text reader wants brackets in matching pairs. One new function in `src/mathDisplayFormat.js` writes the broken ends as quoted text; one line in `src/MathDisplay.jsx` calls it last. Every choice, label, card and equation that MathDisplay draws goes through that line. A formula drawn as LaTeX never had the fault. Read aloud and the screen reader's words were already right, and are now tested. No stored answer and no marking changes. The paper side can call the same function; the worksheet lane has been asked.

**What ran.** The unit test reads what MathLive itself makes of 32 intervals in 5 settings each, and of every interval in the built-in lesson files; two mutations turn it red. `mathSpeech.mjs` behind the proved rig, at 1366 and 390: red on main, green with the patch. Six neighbouring test files: 71 of 71. A wider run of 1,050 nearby tests was made on the first cut, where three tests that hold the text of one line failed; the final cut puts the call outside that line's other steps, so those tests pass unchanged. Lint 0, ledger 0. First load by content: 0, 0 and 0. No server function.

**Not run:** the full platform suite on this patch (it goes into batch 2's run), the rules suite, build:firebase.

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

## Drafted, not delivered

Rows 368 and 287, 180 and 82, 109, 235, 212, 266, 210, gather P38 (tied medal), gather (shares add to 100), gather ("Focus on: w."). None has had its browser check yet.

**Changed since the claims.** Row 388 is held by the lanes lead's ruling. Item 11's second half (two names for the exit ticket) is dropped: the first mention is spelled out on purpose, and tests hold it. Row 176 is not cut: the sentence was written on purpose, so it is a question for the owner: should a class not linked to TEAMS show no TEAMS box at all?

**Row 388, a note for whoever lands `StaarShell.css` first:** not worked out yet.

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

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Any equation question on a laptop | "y =" stands far to the left of its answer box, with a wide gap between | yes | student, visitor | `src/LiteralGrader.jsx:52` | demo school |
| Any question that is not the section's last, after it closes | A big blue "Next Question" card, and "Next question →" in the bar just under it | yes | student | `src/QuestionEngine.jsx:3825`; read in the code | none |
| My Math Path, a skill's name | "Recognising linear data": British spelling | no | student | `functions/shared/pathSkillLabels.mjs:90` | none; read in the code |
