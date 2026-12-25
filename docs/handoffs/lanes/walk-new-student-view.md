# Walk of the new student view, as a visitor

Lane of the lanes lead. Branch `claude/lane-walk-new-student-view`. Audit: the student polish audit. Rules: `lane-rules.md` and `brief-2026-12-25.md` on `claude/lanes-lead`.

## Now (25 December 2026, 16:34 UTC): eight fixes cut, with the audit next. NONE IS READY YET

**Patch 3 is WITHDRAWN.** The student screens lane's ROW-266 (`claude/lane-polish-student-screens`, `slice-patches/student-screens/on-bbd2fce5/05-ROW-266-TEST-NOT-TAKEN.patch`, sha256 `74e09b6e5537…`) is the same change to the same line, audited, and adds nothing to the first load. This lane found the fault again and missed that it was held. The others keep their numbers and hashes. Patches 1, 2, 4, 5, 6 and 7 were each seen to apply on top of ROW-266; 8 touches none of its files.

- **Base:** main `ec2d0ec5700ad47fd8972fba3ffc81d9eded20b2` (moved at 16:26; the walk and the pictures are from `bbd2fce5a`, and #1006 changes no file of these). They touch different files and apply alone or together, in any order, but for one: patch 9 needs patch 6 first.
- **All eight together:** tree `0cf5fe98b98c388c35e8593c82526e3775a76409`. With the student screens lane's ROW-109 (`713566990a65`) first, as the lanes lead orders: `0be3629ca74d54629613cb2b90c240a9d45ea51b`. ROW-109 and patch 5 share no file, so patch 5 needed no new cut. Without patch 8: `84e1650806028ab7d6e30934acf316209add9645`. Server functions touched: none.
- **Folder:** `slice-patches/student-walk/`.

| Patch | Full sha256 | Tree, alone | Owner |
| --- | --- | --- | --- |
| `1-PHONE-ROW-SAYS-WHEN-DUE` | `09fecf1f5c236291ab8f00a47899cc3214640f844e0b799539844e01f327c73b` | `022157c521f8` | switch off: nothing changes today |
| `2-CRUMB-SAYS-THIS-ASSIGNMENT` | `1d3ac150d3b2944ab21f85cad7f90ee885e23f9153c7ce6c95bf5c78ea5220ce` | `66fd675e9478` | switch off: nothing changes today |
| `4-TEST-REVIEW-GO-ON-ONE-LINE` | `8cfdbe3d084f304b7ba23df796076c7bffc2985d32070a671eecdd42c20a384c` | `b98b24bb93b8` | owner's yes, 16:23 UTC, group 14, S12: the patch is exactly the line |
| `5-LIVE-ROUND-NO-POINTS-NO-PLACE` | `fae6647e4a5741b7beeb40906dbc401cfbea2a35bbd3972bdb7046b5be32803a` | `5c27a9aaa103` | owner's yes, 16:23 UTC, group 14, S13; does less than the line (below), ruled inside the yes by the lanes lead, 16:26 |
| `6-MARKS-STAY-WITH-THE-FORMULA` | `cc13d114968f675d9dd64f1a08d4fa8091ce4009f5d9730729828447a57b7745` | `8c8235494cc3` | owner's yes, 16:23 UTC, group 14, S14; does less than the line (below), ruled inside the yes by the lanes lead, 16:26 |
| `7-SCRATCHPAD-SHOWS-THE-QUESTION` | `ab80a1260384e0b913eab4ee88fe91ac8f36cbacb1f0087c8725a4f19caec246` | `8c626dc5b538` | owner's yes, 16:23 UTC, group 14, S15; does less than the line (below), ruled inside the yes by the lanes lead, 16:26 |
| `8-SIDE-MENU-AT-LARGER-TEXT` | `d53a713f7e4e2615f51f48a2cf75fa87c86a8e31993342c47fe47343b7328db1` | `2649b8697294` | switch off: nothing changes today |
| `9-MARKS-STAY-IN-THE-QUESTION-ON-6` | `c18077c2cdea4aa0c5365436d0680dacae167bc287f5547b6cf1905940133932` | `cef528616039`, on 6 | goes with 6, S14 |

**Where a patch does less than the line the owner said yes to:**

- **S13, patch 5.** "No points this round." and no place, but not in Grand Prix and the rush games, where the place is the score and is still said.
- **S14, patches 6 and 9.** "On every screen": with 9, sentences and the question's own text have it. Printed worksheets are drawn by other code and do not.
- **S15, patch 7.** "Response:", "Responses:" and "Matches:" come off the card. A few tools end another way ("Points:" on a graph, for one) and still show it, as today.

**The audit's word (student polish audit, its page at `c12f303bb`): TAKE for 1 and 2; TAKE for 4, 5, 6 and 7 once the owner says yes.** **TAKE for 8 and for 7's new hash; TAKE WITH CHANGE for 9's first cut** (its page at `0c16593aa`). The change it asked for is in the new cut `c18077c2cdea`, which it has not read yet. Patch 6's note was corrected too, so its hash is new; its code is not. Patch 7's note was corrected afterwards, as the audit asked, so its hash is new: no line of code or test changed. It takes "Response:", "Responses:" and "Matches:" off the Scratchpad's card; a tool whose details end another way ("Points:", for one) still shows them, as today.

**Pictures, before and after**, in CI's fonts, made-up students only: [1](walk-new-student-view/1-phone-row-due.jpg), [2](walk-new-student-view/2-crumb.jpg), [4](walk-new-student-view/4-review-go.jpg), 5 [before](walk-new-student-view/5-live-before.jpg) and [after](walk-new-student-view/5-live-after.jpg), [6](walk-new-student-view/6-marks.jpg), [7](walk-new-student-view/11-scratchpad.jpg), [8](walk-new-student-view/12-side-menu-larger-text.jpg). In picture 2 the two sides are two different made-up assignments; in pictures 6 and 7 the "before" is the preview build, where these parts are drawn by the same code as main's.

**Ran:**

- Each patch's own test fails on main's code and passes with the fix.
- The 345 platform test files that read a changed file or scan the source: 3,736 of 3,736, on patches 1 to 6 with the withdrawn 3. For patch 7, every platform test that names the scratchpad or a grader's details: 856 of 856. For patch 8, every platform test that names the new view's components: 50 of 50, and its browser check: with the change all sizes pass; without it, red at the laptop's three sizes for a student with larger text and nowhere else.
- For patch 9's new cut, on all eight and main `ec2d0ec5700a`: the 76 platform test files that name `QuestionPrompt`, `MathText` or the ledger notes, 830 of 830.
- Switch ledger from main over the whole set: exit 0, 24 hunks, none without a box. `switchLedger.test.mjs`: 14 of 14.
- `oxlint`: no error. `npm run build`: passes. First-load budget: within baseline.
- First load by content, against main: sign-in 0, student Home 7 bytes fewer, teacher Home 7 bytes fewer (on all eight).

**A red, found and cured before anything rested on it:** the first cut of patch 9 (`ee4eebf09b50`) turned one of main's own platform tests red (`promptLineBreaks.test.mjs`, 804 of 805): it had rewritten the line of source that test looks for. The new cut keeps that line; the test passes unedited.

**Not finished, so nothing is ready:** CI's `polish-screens` (running on all eight, on the new main), 16 CI jobs that open the changed screens (queued on all eight), and the audit's word on patch 9's new cut and on 6's new hash. The full platform suite is not run, by the brief.

**One expectation of main's own check is changed, in patch 5.** `tests/browser/liveChallengeShellQa.mjs`, the line that works out the sentence each results card must say. Old: the model's place sentence. New: the model's sentence, told whether the round earned nothing. It still asks for that exact sentence. Main's own copy against the patched app is queued. It must be red at that one place.

**A check of main's is widened, in patch 8:** `tests/browser/newStudentViewBarText.mjs` measured the phone's bottom bar and now measures the laptop's side menu too. Nothing it asked before is dropped.

**May meet another patch:** patch 1 and the blank-submit lane's `LATE-ANSWERS-ON-LISTS` both change `nextChipFor` in `studentNextWork.js`. Theirs goes first; this lane cuts again.

## Questions for the owner (answered 25 December, 16:23 UTC: yes to all four, as S12 to S15 of group 14)

1. **In a Test's answer review on a phone, "Go →" breaks over two lines.** May it stay on one? Recommended: yes. No word changes.
2. **In a Live Challenge, a player whose answer was wrong can read "You placed 1st of 1" beside "+0 points".** May it say "No points this round." and show no place? Recommended: yes. Points and standings stay as they are.
3. **A full stop or colon after a formula can stand alone at the start of the next line.** May the two stay together, on every screen? Recommended: yes. No word changes.
4. **The Scratchpad shows the question as "… y-intercept. Responses: Slope=, y-intercept=".** May it show the question alone, and may its card stay on the paper on a phone? Recommended: yes. Polish walk row 247.

## How it was walked

- **Two builds, side by side, both sealed in the shared rig** (`308fa23a5`, proved before any page opened): main's tip, and the unmerged preview (`728cd6e16`). Main has only part of the new view: its Home, Grades and question frame are in student view groups 2 to 9, not landed. A fault those groups already cure is written down and left.
- **Main's demo school is main's app with the preview's test stand-ins laid over it.** Two players in one browser did not see each other there, so Live Challenge was played one player at a time.
- **The Test** was walked on main's own secure-exam sandbox, start to hand-in, at both sizes.
- **Walked:** Home, Assignments, an assignment's page, the Warm-Up from a wrong answer to "complete", eleven Classwork questions opened and four answered, a Quiz taken start to finish, a three-question assignment from first answer to its results page, a course Test start to hand-in, My Math Path's first page, a Live Challenge from lobby to final screen.
- **Opened in the preview:** Notes, References, the graphing calculator and the Scratchpad; Work View on a laptop only.
- **As a student with supports turned on** (Kai Price, all six supports): Assignments on both sizes, a question on both, Hint and More on a laptop.
- **Not walked yet:** a My Math Path session (the stand-ins hold no practice questions), Hint and Work View on a phone, the exit ticket, drawing on the Scratchpad, a Test and a Live Challenge with supports on.

## Polish notes

| Where: screen and how to reach it | What a visitor sees | Embarrassing in a demo | Who sees it | File and line if known | Made-up data used |
| --- | --- | --- | --- | --- | --- |
| New student view, Assignments, phone, any started work or a Test | No due date: "In progress", or "Review · 0 of 1" for a Test due tonight. [Picture](walk-new-student-view/1-phone-row-due.jpg). **Fixed, patch 1** | yes | student | `studentNextWork.js`, `nextChipFor` | Theo Standin, Unit 4 Test |
| New student view, an assignment not started, laptop | The trail at the top ends "This result". [Picture](walk-new-student-view/2-crumb.jpg). **Fixed, patch 2** | no | student | `studentFramePlaces.js`, `studentFrameCrumbs` | Devon Hale, Everything in One Lesson |
| An assignment's page or Grades, a Test not taken yet | "Not counted — this assignment has no gradeable questions." [Picture](walk-new-student-view/3-test-grade.jpg). **Held:** the student screens lane's ROW-266, audited | yes | student | `studentGradeCenterModel.js`, `buildStudentGradeCenter` | Unit 4 Test |
| A Test, Review and submit, phone | "Go" with its arrow on the line below. [Picture](walk-new-student-view/4-review-go.jpg). **Fixed, patch 4** | no | student | `SecureExamSubmitReview.jsx:50` | Unit 4 Test |
| Live Challenge, between rounds, after a wrong answer | "You placed 1st of 1", "+0 points this round", a big "1st". [Picture](walk-new-student-view/5-live-before.jpg). **Fixed, patch 5** | yes | student | `ChallengeStudentShell.jsx`, `StudentRoundResultsCard` | Devon Hale as Prime Ranger 18 |
| A drop-down question, or a worked example, phone | A full stop alone on a line; a line that starts with a colon. [Picture](walk-new-student-view/6-marks.jpg). **Fixed, patch 6** | no | student, teacher | `MathText.jsx` | Everything in One Lesson, Classwork 2 and 6 |
| New student view on main, any page, phone, while a Warm-Up is open | The notice "Warm-Up is active" slides under the name bar: its title and its × cannot be reached. [Picture](walk-new-student-view/7-notice-under-the-bar.jpg), main left, preview right. **Left:** the unlanded groups take that bar away. The notice still covers the first card there | yes | student | | Devon Hale |
| New student view on main, any question, phone | Submit and the tools are below the screen, under the bar of places, until the page is scrolled. [Picture](walk-new-student-view/8-submit-under-the-places.jpg), main left, preview right. **Left:** the unlanded question frame cures it. The switch must not go on before it lands | yes | student | | Devon Hale, Warm-Up |
| Any question, Scratchpad, phone and laptop | The card reads "Responses: Slope=, y-intercept="; on a phone it sticks out past the paper. [Picture](walk-new-student-view/11-scratchpad.jpg). Polish walk row 247. **Fixed, patch 7** | yes | student | `ScratchpadOverlay.jsx` | Classwork 3 |
| New student view on main, the results page after the last question | It opens a little way down, so on a phone the assignment's name is hidden under the bars. **Left:** right in the preview, on a phone | no | student | | One-Step Equations, Quiz: Slope |
| A Quiz whose grade the teacher holds, before the first answer | "Grade so far: Awaiting teacher release", with nothing done yet | no | student | | Yael Castillo, Quiz: Slope |
| Its results page | "Held by your teacher", then two sentences that say it again | no | student | `StudentNextAssignment.jsx:227` | Quiz: Slope |
| Any answer box's keypad, phone | Digits run 7 8 9 4 5 6 / 1 2 3 0; in a Test, 7 8 9 4 / 5 6 1 2. [Picture](walk-new-student-view/9-keypad-order.jpg). Already row 261 of the polish walk, held by nobody. **Waits:** `MathInput.jsx` is in open pull requests #1005 and #970 | yes | student | `MathInput.jsx:47` | any |
| End of a section, phone | "Shortcut: press Enter again to continue." on a screen with no keyboard. **Waits:** the polish fixes lane's `ONE-NEXT-BUTTON` changes the same lines | no | student | `answerEntryUx.js:227` | Warm-Up |
| Warm-Up, last question right, phone | "When time ends, your latest completed answers are turned in" stays under "Question complete" | no | student | `assignmentWorkspaceView.jsx:1643` | Warm-Up |
| Live Challenge, worked solution after a round | Mathematics typed, not set: "x+2 and x-2", "(2)(-2)=-4"; and an answer of three parts gives only the third, "Constant term -4." | yes | student, teacher | the question bank | A.7B |
| My Math Path, first page (NOT this lane's to fix while #1003 and #1006 are open) | All four weekly sessions say "Practice for this skill is being prepared", yet the page says "0 / 100" and "Finish 4 more sessions to earn at least 80." Below, "Pick any of these" stands over tiles that all say "Coming soon". [Picture](walk-new-student-view/10-path-coming-soon.jpg). The stand-ins hold no practice questions, so check it on real ones first | yes | student | | Devon Hale |
| New student view, laptop, a student with larger text | "Assignments" in the side menu is cut at the edge of the window and runs past the menu. [Picture](walk-new-student-view/12-side-menu-larger-text.jpg). **Fixed, patch 8** | yes | student | `studentNext.css`, `.sv-place` | Kai Price |
| Any question, a student with larger text | Sizes do not agree: the hint card and "Start question over" are very large, the task and the answer's label stay small. **Left:** open pull request #1005 changes how larger text is sized | yes | student | | Kai Price, Solving for a Variable |
| Question tools, More | It opens to one button, "Start question over", laid over the other tools | no | student | | Classwork 3 |
