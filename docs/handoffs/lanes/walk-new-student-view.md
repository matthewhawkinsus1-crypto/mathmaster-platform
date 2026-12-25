# Walk of the new student view, as a visitor

Lane of the lanes lead. Branch `claude/lane-walk-new-student-view`. Audit: the student polish audit. Rules: `lane-rules.md` and `brief-2026-12-25.md` on `claude/lanes-lead`.

## Now (25 December 2026, 18:30 UTC): seven fixes, cut again on the head of #1013. NOT READY YET

- **Base:** the head of pull request #1013, `3ddc815015ae15e78e2d525cc786ba8148faa0cb`, tree `5093e2820604`, by the lanes lead's order of 18:26. Not main's tip.
- **#1013's head has moved since, to `6a770f227557`** (seen 19:31 UTC). One line of one file differs, a made-up address in `tests/integration/myPathJourney/secureTestQuestions.test.mjs`. None of these patches changes that file. All ten apply there as they are: the seven give tree `85a7bce2aa5d`, with 10, 11 and 12 `9b62f1bc5abe`.
- **All seven together:** tree `299b4841e9ba842141c50a2a6da47164f73e1011`. They touch different files and apply in any order, but for one: patch 9 needs patch 6 first. Server functions touched: none.
- **Folder:** `slice-patches/student-walk/`.

| Patch | Full sha256 | Tree, alone | Owner |
| --- | --- | --- | --- |
| `1-PHONE-ROW-SAYS-WHEN-DUE` | `09fecf1f5c236291ab8f00a47899cc3214640f844e0b799539844e01f327c73b` | `c9430d2545fd` | switch off: nothing changes today |
| `2-CRUMB-SAYS-THIS-ASSIGNMENT` | `1d3ac150d3b2944ab21f85cad7f90ee885e23f9153c7ce6c95bf5c78ea5220ce` | `f6e6e3e33cbd` | switch off: nothing changes today |
| `4-TEST-REVIEW-GO-ON-ONE-LINE` | `8cfdbe3d084f304b7ba23df796076c7bffc2985d32070a671eecdd42c20a384c` | `dd45612e19c7` | yes, S12 |
| `5-LIVE-ROUND-NO-POINTS-NO-PLACE` | `cacc4c27eff6203ddf3c0dd6701d37590fb84da792eb9d95634924656825cea6` | `b06355100997` | yes, S13; does less than the line |
| `6-MARKS-STAY-WITH-THE-FORMULA` | `cc13d114968f675d9dd64f1a08d4fa8091ce4009f5d9730729828447a57b7745` | `3baf79266348` | yes, S14; does less than the line |
| `7-SCRATCHPAD-SHOWS-THE-QUESTION` | `ab80a1260384e0b913eab4ee88fe91ac8f36cbacb1f0087c8725a4f19caec246` | `c00b29236712` | yes, S15; does less than the line |
| `9-MARKS-STAY-IN-THE-QUESTION-ON-6` | `c18077c2cdea4aa0c5365436d0680dacae167bc287f5547b6cf1905940133932` | `3d7e563bdc46`, on 6 | yes, S14, with 6 |

The owner's yes is to group 14, 16:23 UTC. **Where a patch does less than its line** (ruled inside the yes by the lanes lead, 16:26): 5 still says the place in Grand Prix and the rush games, where the place is the score; 6 and 9 do not reach printed worksheets; 7 leaves what ends another way ("Points:" on a graph, for one).

**Only patch 5's hash is new:** its ledger record joins #1005's for the same file. No line of its code or tests changed. The other six are byte for byte what the audit took.

## Three more, from the second part of the walk. Each waits for the owner's yes

| Patch | Full sha256 | Tree, alone on the same base |
| --- | --- | --- |
| `10-EXIT-TICKET-NOT-ALL-1` | `ec9cc858a5540576a2ef8843fe5b965c4ba81f5ebc241af5dcfe25c0227523fe` | `4885dc0c79f8` |
| `11-ENDPOINT-EXAMPLE-FITS` | `ea26427f58e07a8b3d628536a1e2770d330def65a8e190b8130b366d63a5fce2` | `00e155d64a6b` |
| `12-KEYPAD-LABELS-WHOLE` | `3a795f7d8e92d61c2b7f43266d8dca56eba00dd23f790ddffae83e205500e642` | `78293b55f8bf` |

With the seven: tree `6b44dbf71bdf`. Ledger exit 0 for each.

**The student polish audit, 25 December, 19:40 UTC: TAKE for 10 and 11 once the owner says yes,** with the seven at `ec9db60f166d`, 1,051 of 1,051 nearby tests. It asked for one line in 11's note: the example is whole on phones 390 and 360 pixels wide, and about 11 pixels are still cut at 320. The line is in, so 11's hash is new; its code and tests are byte for byte what the audit took. **Patch 12 is not audited yet.**

**Patch 12 meets the student screens lane's row 261** (`14-ROW-261-PHONE-DIGIT-PAD`, `fc69cdbfaf5e`, waiting for the owner): the same style block of `MathInput.jsx`. The lines join as they are; only the ledger file does not. So there are two cuts, and one of them is used:

- without row 261: `12-KEYPAD-LABELS-WHOLE`, above;
- after row 261: `12-KEYPAD-LABELS-WHOLE-ON-ROW-261`, sha256 `0a1fcdd020c5947b7b8e6a3f85f27bce6dfdeebd354c41af6590be47eae4c549`, tree `d519db0030d1` on #1013's head with row 261. The product and test lines are the same. Ledger exit 0; both patches' own tests and every keypad test, 111 of 111. Not opened in a browser together.

Patch 12: its own test, `switchLedger.test.mjs` and every keypad test, 108 of 108; first load unchanged. The other nearby platform tests of the three are still running. First load by content with patch 10: sign-in 0, student Home and teacher Home 2 bytes fewer. Patch 11's file is not in the first load. **Patch 11 changes one expectation of main's:** `tests/platform/intervalNumberLineAdaptiveV6.test.mjs` asked for "Exact endpoint, e.g. -13/8" and asks for "Endpoint, e.g. -13/8". Main's own copy, run on the patch, is red at that one test and passes the other seven. Pictures, before and after: [10](walk-new-student-view/13-exit-ticket-one.jpg), [11](walk-new-student-view/14-endpoint-example.jpg), [12](walk-new-student-view/15-keypad-labels.jpg) (before above, after below, larger text on).

**WITHDRAWN: 3 and 8.**

- **3** is the student screens lane's ROW-266.
- **8, the side menu at larger text.** #1005, in this base, enlarges the whole page for that student, and the new view's own rules enlarge it again. Measured on this base: "Assignments" is still cut at all three sizes; with the one doubled rule taken out it fits at all three. The student view frame lane's `SV-2e-larger-text-once` takes out that rule, so it is the cure. **Until SV-2e lands, the menu is cut for that student once the switch is on.** Offered to that lane: this lane's laptop measurement for `newStudentViewBarText.mjs`, in this branch's history at `539f67659`.

**Pictures, before and after**, from `bbd2fce5a`, in CI's fonts, made-up students only: [1](walk-new-student-view/1-phone-row-due.jpg), [2](walk-new-student-view/2-crumb.jpg), [4](walk-new-student-view/4-review-go.jpg), 5 [before](walk-new-student-view/5-live-before.jpg) and [after](walk-new-student-view/5-live-after.jpg), [6](walk-new-student-view/6-marks.jpg), [7](walk-new-student-view/11-scratchpad.jpg). In picture 2 the two sides are two different made-up assignments. In pictures 6 and 7 the "before" is the preview build, where these parts are drawn by the same code as main's.

**Ran on this base, all seven together:** ledger exit 0 in one step, 23 hunks, none without a box; `switchLedger.test.mjs` and the patches' own platform tests, 76 of 76; `oxlint` 0; first load by content: sign-in 0, student Home 9 bytes fewer, teacher Home 9 bytes fewer.

**`polish-screens` on this tree: PASS (read at 19:00 UTC), 58 of 58 commands exit 0.**

**The platform tests that read a changed file, on this tree, with #1013's new server package installed: 3,501 of 3,501.** The first run, without that package, had six reds, all in the built-in AI's tests. All six pass with it.

**One red, 19:22 UTC: `pass3-live-challenge-shell`, scenario `phone-round` only.** "No slow-connection line while offline" for two players, then "End Round Now" was not found within 8 seconds. The run's other scenarios passed. Patch 5 changes this screen's results card, not the connection line. This lane was running two builds on the same machine at that minute (load 37, memory full). That is suspected as the cause and not proved: the whole job runs again with nothing beside it, and both results are kept here.

**Not finished here, so nothing is ready:** the CI jobs that open the changed screens: asked 17; at 19:29 UTC finished 4, passed 3, failed 1.

**The audit's word on this base (student polish audit, 25 December, 18:37 UTC, by message): its TAKE stands for all seven,** patch 5 as `cacc4c27eff6` among them. It gets the same tree, ledger 0, and 1,344 of 1,344 platform tests that name a changed file.

**Ran on main `ec2d0ec5700a`, all eight with patch 8 (`0cf5fe98b98c`). Evidence for that base only:**

- The student polish audit (`ddffd8474`): TAKE for all eight, and 1,344 of 1,344 platform tests.
- `polish-screens`: PASS, 54 of 54 commands.
- Of the 16 other jobs, 6 finished and passed; the rest were stopped when the base changed.
- Patch 5 with ROW-109 first: `pass3-live-challenge-shell` PASS. With main's own unedited `liveChallengeShellQa.mjs`: red at one place and nowhere else, "the results do not say 'You placed 4th of 4'".

**One expectation of main's own check is changed, in patch 5.** `tests/browser/liveChallengeShellQa.mjs`, the line that works out the sentence each results card must say. Old: the model's place sentence. New: the model's sentence, told whether the round earned nothing. It still asks for that exact sentence.

**May meet another patch:** patch 1 and the blank-submit lane's `LATE-ANSWERS-ON-LISTS` both change `nextChipFor` in `studentNextWork.js`. Theirs goes first; this lane cuts again.

## The shared rig on #1013's head

`slice-patches/rig-on-1013/RIG-MADE-UP-ADMINISTRATOR.patch`, sha256 `18a5faafce7ce7c3be8efdbc1692760182f3819dfab46a8e6c6e4d03286e957d`, on the rig at `308fa23a5`. Why, how to apply it and what ran: [README](../../../slice-patches/rig-on-1013/README.md). **The student polish audit: TAKE,** 25 December, 18:41 UTC. #1013 also adds a server package: run `npm ci` in `functions/` again.

## Questions for the owner (answered 25 December, 16:23 UTC: yes to all four, as S12 to S15 of group 14)

1. **In a Test's answer review on a phone, "Go →" breaks over two lines.** May it stay on one? Recommended: yes. No word changes.
2. **In a Live Challenge, a player whose answer was wrong can read "You placed 1st of 1" beside "+0 points".** May it say "No points this round." and show no place? Recommended: yes. Points and standings stay as they are.
3. **A full stop or colon after a formula can stand alone at the start of the next line.** May the two stay together, on every screen? Recommended: yes. No word changes.
4. **The Scratchpad shows the question as "… y-intercept. Responses: Slope=, y-intercept=".** May it show the question alone, and may its card stay on the paper on a phone? Recommended: yes. Polish walk row 247.

**New, 25 December, not answered yet:**

5. **On a phone, the panel for an open exit ticket of one question says "Finish all 1 question before time runs out."** May it leave out the word "all"? Recommended: yes. (Patch 10)
6. **On a phone, the number line's endpoint box shows its example cut to "Exact endpoint, e.g. -13".** May it read "Endpoint, e.g. -13/8", which fits? Recommended: yes. (Patch 11)
7. **On an answer box's keypad, "f⁻¹(x)" is cut for every student, and "logₐ" and "move out →" for a student with larger text.** May the keys be laid out so that every label shows whole? No key, order or action changes. Recommended: yes. (Patch 12)

## How it was walked

- **Two builds, side by side, both sealed in the shared rig** (`308fa23a5`, proved before any page opened): main's tip, and the unmerged preview (`728cd6e16`). Main has only part of the new view: its Home, Grades and question frame are in student view groups 2 to 9, not landed. A fault those groups already cure is written down and left.
- **Main's demo school is main's app with the preview's test stand-ins laid over it.** Two players in one browser did not see each other there, so Live Challenge was played one player at a time.
- **The Test** was walked on main's own secure-exam sandbox, start to hand-in, at both sizes.
- **Walked:** Home, Assignments, an assignment's page, the Warm-Up from a wrong answer to "complete", eleven Classwork questions opened and four answered, a Quiz taken start to finish, a three-question assignment from first answer to its results page, a course Test start to hand-in, My Math Path's first page, a Live Challenge from lobby to final screen.
- **Opened in the preview:** Notes, References, the graphing calculator and the Scratchpad; Work View on a laptop only.
- **As a student with supports turned on** (Kai Price, all six supports): Assignments on both sizes, a question on both, Hint and More on a laptop.
- **Second part, on #1013's head with the seven on top, the same stand-ins:** the exit ticket start to finish at both sizes, Hint and "Try a similar one" on a phone, drawing on the Scratchpad and saving, and a Test with supports on (extra time, read aloud, translation, vocabulary, every part at once) at both sizes. A phone has no Work View button in the exit ticket or in Classwork question 3, the two looked at.
- **A Live Challenge with supports on** (Kai Price: extra time, read aloud, larger text), lobby to the first round's locked answer, both sizes.
- **Not walked yet:** a My Math Path session: the stand-ins hold no practice questions.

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
| New student view, laptop, a student with larger text | "Assignments" in the side menu is cut at the edge of the window and runs past the menu. [Picture](walk-new-student-view/12-side-menu-larger-text.jpg). **Held:** SV-2e, student view frame lane (patch 8 withdrawn) | yes | student | `studentNext.css`, `.sv-place` | Kai Price |
| Any question, a student with larger text | Sizes do not agree: the hint card and "Start question over" are very large, the task and the answer's label stay small. **Left:** open pull request #1005 changes how larger text is sized | yes | student | | Kai Price, Solving for a Variable |
| The exit ticket is open, phone: press "Exit ticket (DOL) open" | "Finish all 1 question before time runs out." [Picture](walk-new-student-view/13-exit-ticket-one.jpg). **Fixed, patch 10** | yes | student | `assignmentWorkspaceView.jsx:671` | Everything in One Lesson |
| The gold card after it | "You completed all 1 Exit ticket (DOL) question." **Held:** the student screens lane's ROW-23, approved | yes | student | `QuestionEngine.jsx:3876` | same |
| The same panel, under it | "Grade so far: 0%" before anything is answered, and "This question counts 1.5 times a standard-weight question" over a page of notes | no | student | `assignmentWorkspaceView.jsx:768` | same |
| A question that graphs an interval, phone | The box's example is cut: "Exact endpoint, e.g. -13", where it says "-13/8". [Picture](walk-new-student-view/14-endpoint-example.jpg). **Fixed, patch 11** | yes | student | `IntervalNumberLine.jsx:670` | Unit 4 Test, question 2 |
| A Test, any typed or multiple-choice question | The Calculator button touches the bottom edge of the question's card | no | student | `CalculatorPanel.jsx:522` | Unit 4 Test |
| A Test, the last question | "Review answers →" and "Review and submit" stand together | no | student | | Unit 4 Test |
| Any answer box with the full keypad (a Live Challenge round, Algebra II) | "f⁻¹(x)" is cut for every student; "logₐ" and "move out →" too with larger text on. [Picture](walk-new-student-view/15-keypad-labels.jpg). **Fixed, patch 12** | yes | student | `MathInput.jsx:1059`, `MathToolMobileLayout.css:265` | Kai Price |
| Question tools, More | It opens to one button, "Start question over", laid over the other tools | no | student | | Classwork 3 |
