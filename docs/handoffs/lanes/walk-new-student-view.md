# Walk of the new student view, as a visitor

Lane of the lanes lead. Branch `claude/lane-walk-new-student-view`. Audit: the student polish audit. Rules: `lane-rules.md` and `brief-2026-12-25.md` on `claude/lanes-lead`.

## Now (25 December 2026, 16:10 UTC): seven fixes cut, with the audit next. NONE IS READY YET

- **Base:** main `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9`. The seven touch different files and apply alone or together, in any order.
- **All seven together:** tree `71b12bdc543caec18accd0e18e6f0ef0119281e2`. The first six, without patch 7: `db10496db15231a6d833a050b212664e12f388db`. Server functions touched: none.
- **Folder:** `slice-patches/student-walk/`.

| Patch | Full sha256 | Tree, alone | Owner |
| --- | --- | --- | --- |
| `1-PHONE-ROW-SAYS-WHEN-DUE` | `09fecf1f5c236291ab8f00a47899cc3214640f844e0b799539844e01f327c73b` | `0f8b76ab9db9` | switch off: nothing changes today |
| `2-CRUMB-SAYS-THIS-ASSIGNMENT` | `1d3ac150d3b2944ab21f85cad7f90ee885e23f9153c7ce6c95bf5c78ea5220ce` | `676e44251c82` | switch off: nothing changes today |
| `3-TEST-NOT-TAKEN-IS-NOT-UNGRADEABLE` | `9d010bfc5630b59c94556cdc3b3ff604fabd5f9f4b1fca0bdbddad21851dc9bb` | `bf5400ce000a` | **OWNER-GATED**, question 1 |
| `4-TEST-REVIEW-GO-ON-ONE-LINE` | `8cfdbe3d084f304b7ba23df796076c7bffc2985d32070a671eecdd42c20a384c` | `624563c88ee1` | **OWNER-GATED**, question 2 |
| `5-LIVE-ROUND-NO-POINTS-NO-PLACE` | `fae6647e4a5741b7beeb40906dbc401cfbea2a35bbd3972bdb7046b5be32803a` | `278a50739dc6` | **OWNER-GATED**, question 3 |
| `6-MARKS-STAY-WITH-THE-FORMULA` | `d5bf9cac29eec04f5d1b7654acf87e1261a2c4f503f9f154ac84bfc8a32e6977` | `7338d4f9e069` | **OWNER-GATED**, question 4 |
| `7-SCRATCHPAD-SHOWS-THE-QUESTION` | `c6310cd6e44c609564c194ea9a0039df6bc89f1240aa5dfc7845ce867931f9fd` | `425cf97c1db0` | **OWNER-GATED**, question 5 |

**Pictures, before and after**, in CI's fonts, made-up students only: [1](walk-new-student-view/1-phone-row-due.jpg), [2](walk-new-student-view/2-crumb.jpg), [3](walk-new-student-view/3-test-grade.jpg), [4](walk-new-student-view/4-review-go.jpg), 5 [before](walk-new-student-view/5-live-before.jpg) and [after](walk-new-student-view/5-live-after.jpg), [6](walk-new-student-view/6-marks.jpg), [7](walk-new-student-view/11-scratchpad.jpg). In picture 2 the two sides are two different made-up assignments; in pictures 6 and 7 the "before" is the preview build, where these parts are drawn by the same code as main's.

**Ran:**

- Each patch's own test fails on main's code and passes with the fix.
- The 345 platform test files that read a changed file or scan the source: 3,736 of 3,736, on the first six. Patch 3 was then written shorter, so every platform test that names the Grade Center model or a Test's grades ran again: 683 of 683. For patch 7, every platform test that names the scratchpad or a grader's details: 856 of 856.
- Switch ledger from main over the whole set: exit 0, 22 hunks, none without a box. `switchLedger.test.mjs`: 14 of 14.
- `oxlint`: no error. `npm run build`: passes. First-load budget: within baseline.
- First load by content, against main: sign-in 0; student Home and teacher Home 2 bytes fewer before compression, **5 bytes more after it** (patch 3). This is not zero: whoever lands it should know.

**Not finished, so nothing is ready:** CI's `polish-screens` (running on the first six, queued on all seven), the CI jobs that open the changed screens (queued on all seven), and the audit's word. The full platform suite is not run, by the brief.

**One expectation of main's own check is changed, in patch 5.** `tests/browser/liveChallengeShellQa.mjs`, the line that works out the sentence each results card must say. Old: the model's place sentence. New: the model's sentence, told whether the round earned nothing. It still asks for that exact sentence. Main's own copy against the patched app is queued. It must be red at that one place.

**May meet another patch:** patch 1 and the blank-submit lane's `LATE-ANSWERS-ON-LISTS` both change `nextChipFor` in `studentNextWork.js`. Theirs goes first; this lane cuts again.

## Questions for the owner

1. **A Test nobody has taken yet says "Not counted — this assignment has no gradeable questions."** May it say "Not counted yet — nothing has been recorded for this assignment.", as all other work not begun does? Recommended: yes. The old sentence is untrue.
2. **In a Test's answer review on a phone, "Go →" breaks over two lines.** May it stay on one? Recommended: yes. No word changes.
3. **In a Live Challenge, a player whose answer was wrong can read "You placed 1st of 1" beside "+0 points".** May it say "No points this round." and show no place? Recommended: yes. Points and standings stay as they are.
4. **A full stop or colon after a formula can stand alone at the start of the next line.** May the two stay together, on every screen? Recommended: yes. No word changes.
5. **The Scratchpad shows the question as "… y-intercept. Responses: Slope=, y-intercept=".** May it show the question alone, and may its card stay on the paper on a phone? Recommended: yes. Polish walk row 247.

## How it was walked

- **Two builds, side by side, both sealed in the shared rig** (`308fa23a5`, proved before any page opened): main's tip, and the unmerged preview (`728cd6e16`). Main has only part of the new view: its Home, Grades and question frame are in student view groups 2 to 9, not landed. A fault those groups already cure is written down and left.
- **Main's demo school is main's app with the preview's test stand-ins laid over it.** Two players in one browser did not see each other there, so Live Challenge was played one player at a time.
- **The Test** was walked on main's own secure-exam sandbox, start to hand-in, at both sizes.
- **Walked:** Home, Assignments, an assignment's page, the Warm-Up from a wrong answer to "complete", eleven Classwork questions opened and four answered, a Quiz taken start to finish, a three-question assignment from first answer to its results page, a course Test start to hand-in, My Math Path's first page, a Live Challenge from lobby to final screen.
- **Opened in the preview:** Notes, References, the graphing calculator and the Scratchpad; Work View on a laptop only.
- **Not walked yet:** a My Math Path session (the stand-ins hold no practice questions), Hint, Work View on a phone, the exit ticket, drawing on the Scratchpad.

## Polish notes

| Where: screen and how to reach it | What a visitor sees | Embarrassing in a demo | Who sees it | File and line if known | Made-up data used |
| --- | --- | --- | --- | --- | --- |
| New student view, Assignments, phone, any started work or a Test | No due date: "In progress", or "Review · 0 of 1" for a Test due tonight. [Picture](walk-new-student-view/1-phone-row-due.jpg). **Fixed, patch 1** | yes | student | `studentNextWork.js`, `nextChipFor` | Theo Standin, Unit 4 Test |
| New student view, an assignment not started, laptop | The trail at the top ends "This result". [Picture](walk-new-student-view/2-crumb.jpg). **Fixed, patch 2** | no | student | `studentFramePlaces.js`, `studentFrameCrumbs` | Devon Hale, Everything in One Lesson |
| An assignment's page or Grades, a Test not taken yet | "Not counted — this assignment has no gradeable questions." [Picture](walk-new-student-view/3-test-grade.jpg). **Fixed, patch 3** | yes | student | `studentGradeCenterModel.js`, `buildStudentGradeCenter` | Unit 4 Test |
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
