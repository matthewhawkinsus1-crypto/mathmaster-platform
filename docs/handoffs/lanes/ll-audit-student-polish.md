# Audit of claude/lane-polish-student-screens

The audit lane for the student polish patches. It builds nothing and fixes nothing. Newest verdict on top.

## Verdicts

### INTERVAL-KEEPS-BOTH-ENDS, read 2026-12-23: TAKE WITH CHANGE, once the owner says yes

- sha256 read: `42d5776bb0750c4d1e775e1ccb8b0d794fae217f0e78ee3b7bc3184da89a3228`, at `claude/lane-polish-student-screens` @ `56a99ea26`. Main `e9327740ce0d`. Tree rebuilt: `01ea5eedf103f21079608359af04fec643775d72`, as stated.
- First load by content: 0 on sign-in, the student Home and the teacher Home. Ledger 0, lint 0. No grade, stored answer or spoken word changes.

**Why a change is needed.** An interval with two different ends, inside another pair of round brackets, is worse with the patch than on main:

| Written | On main | With the patch | With the change below |
| --- | --- | --- | --- |
| (domain: [0, ∞)) | (domain: 0, ∞)) | **nothing at all** | (domain: [0, ∞)) |
| ([0, 3) ∪ (5, 8]) | (0, 3) ∪ (5, 8]) | **nothing at all** | ([0, 3) ∪ (5, 8]) |
| (x ∈ (0, 5]) | (x ∈ (0, 5])) | (x ∈ ”(”0, 5”]”)) | (x ∈ (0, 5]) |

Seen in a browser at 1366 and 390. MathLive counts brackets even when they are quoted, so its reader loses its place, and in the first two it never finishes. No lesson stored in the repository has this shape today; a teacher's own question could.

**The exact change**, in `intervalEndsToMathMarkup`, `src/mathDisplayFormat.js`. Replace the line `if (matched ? … : !start.comma) return;` with:

```js
      if (!start.holdsMended && (matched ? !/^\[\s*[A-Za-z]/.test(text.slice(start.index)) : !start.comma)) return;
      // The reader counts brackets, quoted or not: a pair round a mended mixed pair is written the same way.
      if (open.length && (!matched || start.holdsMended)) open[open.length - 1].holdsMended = true;
```

and add the three values in the table to the first test in `intervalEndsDisplay.test.mjs`. With this change the patch's own 5 tests and its browser check pass, and all three draw rightly. [Main at the left, the patch with the change at the right](ll-audit-student-polish-pictures/interval-main-and-with-the-change.png). The patch then has a new hash and tree, and I need to read it again.

**The question to put to the owner:** when a question shows an interval such as [0, ∞), may it be drawn with both its brackets, as it is written? The mended brackets look slightly heavier than the usual ones.

**What the lane asked**

- *Brackets that are not an interval.* I ran all 1,498 strings with a square bracket in the repository's lesson, bank and test files through MathLive before and after. 261 change. 233 of them go from wrong to right, and none goes from right to wrong. The other 28 are sentences and blanks such as [[width]], which are wrong either way as plain math. Forms such as 6[x²(x + 5) − 4(x + 5)] and [A]⁻¹ are mended too.
- *A value that holds a quotation mark* is left alone, as said, and a test holds it.
- *Does it look right?* Yes at reading size. The mended brackets are a little bolder, and a little space follows one that comes after a word or a sign.

**Tests.** The lane's browser check is red on main and green with the patch, at both sizes. 47 platform test files that touch this drawing: 519 of 519. **Faults planted: 8, of which 6 went red.** One of the two that stayed green changes nothing that is drawn. The other shows a gap: no test holds that a pair such as (a + b], with no comma, is left as written.

**Not run:** the whole platform suite, the rules suite, build:firebase, Firefox, Safari, dark mode.

### Batch 1 of the student screens lane, read 2026-12-23: five patches, all TAKE once the owner says yes

Read at `claude/lane-polish-student-screens` @ `2dd596ca9955d6eb369fe527f07505c109e3fa2a`. Rebuilt on main `e9327740ce0d4e8ab2805dd6f0a304740c2a7eb0`. Main has since moved to `2e9ff54b9` (one server grading fix and its tests, none of these files); all five still apply there in order, and I ran nothing on it. I came to every number below myself.

| Patch | sha256 read | Tree rebuilt | First load by content, student Home | Verdict |
| --- | --- | --- | --- | --- |
| ROW-24-YOUR-ANSWER | `991b99dde6f4d6a53c572c4e5e63ce334ac4543578288a68dad30aeb57660c65` | `ae6a04882a3ce9f9eb02078dd6524a5cb372469f`, as stated | 0 | **TAKE**, once the owner says yes |
| ROW-23-ONE-CONTINUE | `9f99aad585e3046a82a2f0f445c8f2f857ad3efcc810cf36b34c85db97901941` | `461f0fa760e446688e39a9fe2db538333adb4d9a`, as stated | 72 fewer | **TAKE**, once the owner says yes |
| ROW-168-ASSIGNMENTS-OPENS-ON-WORK | `cec584528d7d975cce5c2447cb9599c13f8b213e1fdda3e8ac2c8f2430c75066` | `4ab5fdf170a34cc1e7644b8b801a189ce2e4cdf2`, as stated | 0 | **TAKE**, once the owner says yes |
| ROW-55-DUE-TODAY-ONCE | `0f4c65723bd78aa424f22364c29083472f484450488b7f3765ebe8c71a028153` | `c468a3930b97b59d3aabe8b072d7415737761453`, as stated | 9 fewer | **TAKE**, once the owner says yes |
| ROW-246-RADICAL-FACTORS | `ba2384362427c8f5989421b3aabe8722be8587c9c49d1f15d1add1dc4a3d73de` | `6dcc1b0e15d63397bcc70e85893a7d2dee10eedb`, as stated | 0 | **TAKE**, once the owner says yes |

All five stacked: tree `8d5596bf3d965e5cbfd322b6b8a9f5eeafbe9563`, as stated, and 81 bytes fewer on the student Home and the teacher Home. Sign-in is 0. The first-load budget is within baseline for each. The switch ledger exits 0 for each and for the five. Lint 0. No server function, rule, grade or teacher screen is changed by any of them.

**The question to put to the owner, one for each patch**

1. Row 24: over the box where a student types an equation, may the heading say "Your answer" instead of "Literal Equations", and the empty box say "Type your answer" instead of "type expression for y"?
2. Row 23: when a student finishes a section, may the gold card say "Next: Classwork" in words, leaving one blue Continue button in the bar instead of two? A section of one question would say "You finished the Warm-Up question."
3. Row 168: when a student has new work and nothing started, may Assignments open on Upcoming, where the work is, instead of on an empty Active list?
4. Row 55: when one lesson is due today, may Home say so twice instead of four times, with "DO THIS NEXT" over the big card and without the extra "1 Due today" button?
5. Row 246: on a phone, may Radical Workshop keep its two answer boxes side by side, with the boxes a little narrower on very small phones?

**What the lane asked me to look at hardest**

- **Row 23, a screen with the gold card and no Continue in the bar: I found none.** The bar puts Submit and Continue in the same place, from the same rule that draws the card's words. The one layout that hides the bar (a "solver workspace" mode) is never switched on anywhere in `src`. Driven: laptop, upright phone, and phones held sideways at 844 by 390 and 667 by 375, finishing on a right answer in the demo school, and with three tall tools on the Work View test page. When a section had just been finished, Continue could be seen and pressed every time. Opening a section finished earlier on a sideways phone, Continue is a short scroll down the left column; the card's own button was off the screen there on main too. [Picture](ll-audit-student-polish-pictures/row-23-phone-sideways-after.png)
- **Row 23, the changed test is not weaker.** The old line only checked that the button's words were in the file. The new ones check the bar's rule, its label and where it goes. I sent the button elsewhere, took it out of the bar, and made it do nothing: red each time.
- **Row 168, the marking period and Back.** With no tab chosen, a closed marking period with nothing active or upcoming shows Active, as today. "All marking periods" shows Upcoming when Active is empty. Back from a lesson keeps the student on Upcoming. A tab the student pressed is still there after Back, empty or not. Checked at 1366; the phone went through the lane's own journey only.
- **Row 55, the hidden count is always the card's own lesson.** Every lesson the card can call "due today" is counted as due today, so a count of one can only be that lesson. With two, the button is there and opens both.

**Faults I planted: 16, and 16 went red.** Row 24: 2. Row 23: 5. Row 168: 4. Row 55: 5. Row 246 has no automatic test, only its browser check: that is red on main (5 questions) and green with the patch.

**The lane's browser checks, run by me, with the same check on main and on the five**

| Check | On main | With the five |
| --- | --- | --- |
| `submitAndFinishJourneys` | 8 red, all of them rows 23 and 24 | all pass (59) |
| `findWorkJourneys`, `newWork` | 2 red | all pass (6); the whole file passes too (72) |
| `studentHomeToday` | 4 red | passes |
| `radicalWorkshop`, `phone` | 5 red | all pass (46) |

Also green with the five: `studentScreenChange`, `staarModeJourneys` (light only), `workViewTerminalTransition`, `workBarPrimaryLabel`.

**Automatic tests on the five together:** 1,028 of the 2,414 platform test files, 10,574 tests: 10,572 passed, 1 skipped, 1 failed. They are every file the repository's own tool and my search tie to the changed code. The one failure, `testsAffected`, fails the same way on plain main here: it needs more history than this container's copy has.

**Worth knowing, not a reason to hold**

- Row 246, at double text size on a phone: the boxes narrow to 133 pixels, and a long factor such as 36x^4y^2 no longer shows whole while typing. On main it does. At normal size it fits down to 320 wide. Pictures, main at the left: [320 wide](ll-audit-student-polish-pictures/row-246-at-320-wide.png), [double text](ll-audit-student-polish-pictures/row-246-at-double-text.png)
- Row 246's test page lets the tool grow wider than a narrow phone, because of the page's own wrapper. I first took that for a fault in the patch. In the real lesson screen the width is held and the boxes shrink.

**Not run**

- The whole platform suite: my first run was lost when the container restarted, so I ran the affected files instead. The lane reports one full run.
- The rules suite, build:firebase, Firefox and Safari, dark mode for these changes, and the other browser workflows that CI would run for these files.
- Finishing a whole section on the STAAR screen: its journeys pass, and its Continue comes from the same bar, but I did not finish one.
- The pairs the lane names as untried (with NO-EMPTY-FORMULA-BOX and with NO-STAMP-OVER-ANSWER).

## Status, 2026-12-23

- The rig is running and proved: 13 of 13 checks, Chromium 159, on main `e9327740ce0d4e8ab2805dd6f0a304740c2a7eb0`. The demo school is served on it too. Nothing outside answered.
- Read on that main as a student: Home, a lesson (Classwork 1), Practice, My Math Path, Grades, Assignments, My Rewards, Tests & Exams, at 1366 by 768 and 390 by 844. No screen scrolled sideways and no page threw an error.
- The demo school has no stand-in for some server functions. The red "teacher harness" text on Tests & Exams, and failures to send answers, come from that and are not rows below.
- Not looked at: the new student view (its build switch is off), an open Test, answering and submitting, dark mode, large text, Firefox and Safari.

## Polish notes

Seen on main `e9327740c`, in the demo school (`fullClass=1&demo=1&questions=real`), as the made-up student Oakley Garza. That is the rig's build of the demo school, not the preview's own. Every row but the skill cards one is about the app's own words and layout, so it does not depend on the build; the skill cards row was opened again on the preview's own build.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Lesson on a phone, Home, Continue, Classwork 1 | The bottom of the fraction 6/8 in the task touches the Vocabulary button, and its foot is cut. [Picture](ll-audit-student-polish-pictures/phone-fraction-touches-vocabulary.png) | yes | student, visitor | the task panel: `src/components/student/MobileViewportContainer.jsx:533` (the rule that does it was not traced) | Systems of Equations, Lesson 3 |
| Lesson on a laptop, any typed answer | The blue glow round the answer box is missing on the left and top, because the box around it cuts it off | no | student | `src/MathInput.jsx:881` (that box has overflow hidden) | the same |
| My Math Path, laptop | In the "This week" box and the session cards, titles and sentences are centred while the labels above them are at the left; "Your path" below is all at the left | yes | student, visitor | `src/components/student/WeeklyPathGoalPanel.jsx`; centring comes from `src/index.css:82`. The new student view has a like row | the same school |
| My Math Path, phone | The page title sits hard against the blue bar, the buttons are pushed to the right in two rows, and the five tabs take two more rows, so the week starts half way down | yes | student, visitor | not looked up | the same school |
| My Math Path, "This week" | "0 of 4 done", "Finish 4 more sessions" and "0 of 4 weekly sessions done — 4 to go" say one thing three times; "Practising" is the British spelling | no | student | `src/components/student/WeeklyPathGoalPanel.jsx:438` | the same school |
| My Math Path, the skill cards | "Transformations of exponential and logarithmic graphs" says Start in session 1 and COMING SOON, "Practice for this skill is being prepared", lower on the same page. **Seen again on the preview's own build** (`claude/preview-new-student-view` @ `19a69d6a`, phone width, both views): seven COMING SOON cards beside four Start buttons, so a visitor does see it. Whether it happens with a filled question bank is still not checked | yes | visitor; student not known | `src/platform/path/pathMap.js:200` | Devon Hale and Yael Castillo, the preview's students |
| Grades | "What changed" and "Ways to raise your grade" are two boxes that touch, one title bold and one not. Already noted for the new student view; today's view has it too | yes | student, visitor | `src/components/student/WhatChangedList.jsx:65`, `src/components/student/StudentGradeCenter.jsx:226` | the same school |
| Grades, foot of the page | "Past Marking Periods" is centred while every other heading is at the left | no | student | `src/components/student/StudentGradeCenter.jsx:664` | the same school |
| Tests & Exams | The page title is at the left; "My Course Tests" and "College & Career Practice Tests" under it are centred, and the row of buttons starts further left than the title | yes | student, visitor | `src/components/assessment/StudentSecureExamDashboard.jsx:145` | the same school, no tests given |
| My Rewards, phone | The page has a different header from Grades and Assignments: the title is in a card above the buttons, and the student's name is said twice | no | student | not looked up | the same school |
