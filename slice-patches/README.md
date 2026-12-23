# Question screen polish: seven patches, audited

**Audit three: TAKE for all seven, each once the owner says yes to how it looks.** `COMBINED-SEVEN` is the one to land.

**Every patch here changes what people see today, so each needs the owner's own yes** (box (a) in the switch ledger). Each is cut on main `870b3d78159bfaa05668ed6b359b1c62bd8dcd85` (tree `64b45191617c`) and stands alone there. Apply with `git am`, or `git am -3` where another patch here is already in.

| Patch | What a person sees change | Who sees it |
| --- | --- | --- |
| `QUESTION-GRAPH-SEEN-WHOLE` | On a Chromebook with its bars showing, a question's graph can be seen whole; before, at most 71% to 85% of it. | Students, laptop |
| `NO-EMPTY-FORMULA-BOX` | A question to solve with no formula of its own no longer shows an empty pale square. | Students, every width |
| `COMPLEX-PLANE-NOTATION` | Complex Plane reads "Multiply by i" and "3 + i", with axes Re and Im; before, "Multiply by i^1", "3 + 1i", x and y. | Students, every width |
| `FUNCTION-OPERATIONS-BOXES` | The answer boxes show their whole sample, "In terms of x", and four cards sit two by two; before, "Enter an express". | Students, every width. **On an 820 px tablet the four cards go from two by two to one column** |
| `SEQUENCE-COMPARISON-IN-VIEW` | In Compare the Sequences, Submit stays beside the graph while the student plots. | Students, windows 1000 px wide or more |
| `MODELING-LAB-SUBMIT-IN-WORK-VIEW` | Work View's side list has the Modeling Lab's Submit. | Students, every width |
| `MODELING-LAB-NO-TEKS-LINE` | A student's Modeling Lab no longer says "No TEKS alignment". A teacher's preview still does. | Students, every width |

| Patch | sha256 | Tree it gives on `870b3d781` |
| --- | --- | --- |
| `QUESTION-GRAPH-SEEN-WHOLE` | `513a362ce19e84194d8727ee178da6539477912b9c16e6ddfdb0a5bc756dbc47` | `0e7ceb541b17ac53713bb3d1ea6ba75cb2348797` |
| `NO-EMPTY-FORMULA-BOX` | `75d9b64776e815689d51ec6ee00b912887e5ee20d26b8464ed8c94f67b0b7b5d` | `3d08f6bafdfd17c8a6493d5edd1c5592706c67eb` |
| `COMPLEX-PLANE-NOTATION` | `016993dfe0917d1cb21fc3ae0ea252b0043c4c9804f8bf5bcd73f0a90982b4d4` | `5ba0aeede0c76e9034009299cbeca7641091245d` |
| `FUNCTION-OPERATIONS-BOXES` | `7276988ab5af49953189e3030ceb18f8e6baa578af058cbc9f68d06c202427ad` | `6d2ba153fb7d09c1d825cc01070097c60832c1f3` |
| `SEQUENCE-COMPARISON-IN-VIEW` | `94915780c15e70bed0d92ed0d3d9c91af7a68b91bb0f10b53af5321cb3de4221` | `1d23d09932046416f9360d1b6f487b09abd4bc2f` |
| `MODELING-LAB-SUBMIT-IN-WORK-VIEW` | `4542473dfec0835587181011a61c8c5ef2ab2346af5d0ab207ed2a1e9c801c7d` | `49aa023f736253da825fd7034848a1b51d13bc76` |
| `MODELING-LAB-NO-TEKS-LINE` | `1489c5f26dbb0ef75f910a08f5f3154859fb762a86dd34f903ffde40f2139019` | `367707e7838a36694b0293be401f4abf55908e1c` |
| `COMBINED-SEVEN` | `77bd7081931bb051f584b3feb3d6fc419cd74e9e454d875c07677b6f915e695f` | `414a60f53a6cb2812a3267ee3fe9d191de834852` |

`COMBINED-SEVEN` is all seven. The two Modeling Lab patches add to the same ledger record, so together they conflict there; the combined patch keeps both entries.

**First load: 0 bytes for each of the seven**, by content with file names held still, for sign-in, student home and teacher home. No file's content changed.

**No server function, rule, index or stored value changes.** No deploy of functions is needed.

## The checks

| Check, on the seven together | Result |
| --- | --- |
| Full platform suite, on the final tree `414a60f53a6c` | 22,109 run: **22,107 pass, 0 fail, 2 skipped**, exit 0. No browser ran beside it; a few single test files did |
| Switch ledger, for each patch and for the seven | Exit 0 |
| Lint; build; first-load budget | Clean; built; within the baseline |
| `assignmentChromeJourneys.mjs`, all but `lobbyInvite` | Pass. `lobbyInvite` needs a second server and was not run |
| `staarModeJourneys.mjs` | Pass |
| `workViewOpenerCover.mjs` | Pass at 1366 by 768. At phone sizes only its first six readings finished, and they pass |
| `toolOpenAudit.mjs`: laptop, phone, phone sideways | The same findings as main: Matrix Lab on a laptop, Radical Workshop on a phone |

**An earlier run had one failure, now fixed.** `workViewOpenerCover.test.mjs` reads the lab's heading row for the words "No TEKS alignment", and `MODELING-LAB-NO-TEKS-LINE` had moved them out of that row. The words are back in the row and the test is untouched. The count above is from the full run after that fix.

Each browser check is a case in `tests/browser/teacherWorkflow/assignmentChromeJourneys.mjs`, which CI already runs. It opens the real app on a made-up school, signed in as a made-up student, with one question in Classwork, at 1366 by 768 and at an inner height of 633.

| Patch | Case | On main | With the patch |
| --- | --- | --- | --- |
| `QUESTION-GRAPH-SEEN-WHOLE` | `graphFits` | 4 of 9 fail | 9 pass |
| `NO-EMPTY-FORMULA-BOX` | `noEmptyFormula` | 2 of 6 fail | 6 pass |
| `COMPLEX-PLANE-NOTATION` | `complexWords` | 18 of 18 fail | 18 pass |
| `FUNCTION-OPERATIONS-BOXES` | `operationBoxes` | 6 of 8 fail | 8 pass |
| `SEQUENCE-COMPARISON-IN-VIEW` | `comparisonInView` | 4 of 7 fail | 7 pass |
| `MODELING-LAB-SUBMIT-IN-WORK-VIEW` | `labSubmitRail` | 5 of 5 fail | 5 pass |
| `MODELING-LAB-NO-TEKS-LINE` | `labTeksLine` | 2 of 4 fail | 4 pass |

## Two more, ready for audit

| Patch | Base | sha256 | Tree it gives |
| --- | --- | --- | --- |
| `ANSWER-BOX-EMPTY-UNDER-EXAMPLE` | main `870b3d781` | `0887c1caa53e8befecc1a4e39fff39cf8fa36bc98bd2d8bf9cbd8c9c681ffd65` | `cae02a5eca5334cc34f7ab801d5757eb1e3e0db2` |
| `MODELING-LAB-TEACHER-LINE-CHECK` (a test only) | `COMBINED-SEVEN`'s tree, `414a60f53a6c` | `c1906d45a819c504185a068a03794bd67a1ce31f0b818ac145cc5dbac0de1b5b` | `b5bb5ed5949062280f975fde56e84d056c34092f` |

### `ANSWER-BOX-EMPTY-UNDER-EXAMPLE` (polish walk row 13)

**Waits for the owner's yes: it reverses an earlier choice.** Where the line above an answer box says "For example -7", the box is empty. Before, it held -7 as well, in the size of an answer. An author's own words in a box stay, and a box with no example above it still says "Type your answer".

**Cut again on 23 December, as the lead ordered after audit three.** A screen reader used to be offered the example inside a plain text box, and lost it when the box was emptied. The line above is now tied to each box it empties, with `aria-describedby`. An id cannot reach the element focus lands on inside a math box, so an empty math box is also given the line's words; once it holds an answer it says the answer, as before. After marking, the mark is said first.

It is not part of `COMBINED-SEVEN`; it applies on top of it with `git am -3`.

| Check, on its own tree | Result |
| --- | --- |
| Full platform suite, run alone, before the test page was mended | 22,110 run: 22,108 pass, 0 fail, 2 skipped, exit 0 |
| Browser case `emptyAnswerBox`, at 768 and 633, with what Chromium's accessibility tree says of each box | 8 pass |
| `studentAccessibleNames`, laptop and phone | 118 pass, as on main |
| Forced colours, laptop | 192 pass. One scene, `math-box-placeholder`, could not be reached: it audits the sample in a box this patch empties. That test question now has words of its own. **Being run again; not for audit until this line has its result** |
| Each of four parts of the new tie taken out by hand | A test fails each time |
| First load, by content | 0 bytes; no file's content changed |
| Switch ledger; lint | Exit 0; clean |
| Server functions | None change |

**The expectations that moved,** each with its reason beside it in the test and in the ledger note `empty-answer-box.md`: eight that held the example inside the box (three in `answerPlaceholderFits.test.mjs`, one in `inequalityExample.test.mjs`, one in `algebra1Module3InequalityLessons.test.mjs` that runs on four lessons), and what a math box says of itself in `mathFieldDescription.test.mjs` and `studentAccessibleNames.mjs`.

Not covered: the graph questions' own boxes, and "(x, y)" in Ordered Pair and Systems, which are other files.

![Before, -7 sits in the box; after, the box is empty](pictures/answer-box-empty-under-example.jpg)

### `MODELING-LAB-TEACHER-LINE-CHECK`

The check audit three asked for. It draws the Modeling Lab as a teacher's preview and as a student sees it, in the browser: the teacher's says "No TEKS alignment", the student's does not. With the teacher's line taken out of the product, it fails. It mounts the lab itself, not the whole review window a teacher opens. No product file changes. The full suite was not run on it. The five platform test files that read the browser drivers were: 66 pass. Lint is clean and the switch ledger exits 0.

### `COMPLEX-PLANE-POWERS-NOTATION`

**A follow-on, to land after `COMBINED-SEVEN`. Waits for the owner's yes, with `COMPLEX-PLANE-NOTATION`.** The Powers panel of Complex Plane says "Compute z²"; before, "Compute z^2". The point for the answer, which only a teacher sees, in the Math Tools Lab, is labelled the same way. Marking and saved answers do not change.

| | |
| --- | --- |
| Base | `COMBINED-SEVEN`'s tree, `414a60f53a6cb2812a3267ee3fe9d191de834852` |
| sha256 | `b3d016ffc4988b2c1aebc71e64e7a154cb5c7c322527f1ded857489eed55465f` |
| Tree | `9965d21271374863066c195ec3684ab9c83c32db` |
| Full platform suite, on its own tree | 22,109 run: 22,107 pass, 0 fail, 2 skipped, exit 0. A few small test files and one browser run ran beside it |
| Browser case `complexWords` | 24 pass; without the change 6 fail |
| First load, by content | 0 bytes; no file's content changed |
| Server functions, rules, stored values | None change |
| Switch ledger, against `COMBINED-SEVEN`; lint | Exit 0; clean |

**For whoever merges it: the switch ledger.** After `COMBINED-SEVEN` is on main the check passes. If the two go in one pull request it fails against main, with 6 records gone and 3 without a box, because this patch rewrites lines that `COMBINED-SEVEN` adds. Then write the records again with `--write-pending --prune` and box them.

![Before, Compute z^2; after, Compute z²](pictures/complex-plane-powers-notation.jpg)

### `STUDENT-PAGES-FILL-THE-WINDOW` (polish walk row 33, student half)

**Not for audit yet: here so the lane that fixes the squeezed secure Test can try its patch against it.** The first-load count, more browser checks and the full suite are still to come.

A student's pages are as wide as the window, with no blank strip down either side. It goes on top of the teacher view lane's `POLISH-33-PAGE-WIDTH` and adds one name to that patch's own rule, so the two halves cannot differ. It does not touch how a secure Test makes room for its tools.

| | |
| --- | --- |
| Base | main `870b3d781` with `POLISH-33-PAGE-WIDTH` (`claude/lane-teacher-view-standard` at `40ad1f491`, sha256 `7611b7ad67c4`), tree `8dd00e704f43426523e222ebed97ee832a61eafc` |
| sha256 | `17ef8ebfccd15d02c482959c34577d6cf11ba8dbfee0762c5055e61fb6ccaa83` |
| Tree | `f20a68c8a13e7180489ca3429fb8eb25c1a659df` |
| Browser case `pageFillsWindow`, 1366 by 768, 633 high, and 1920 by 1080 | 4 pass; on main 4 fail |

## Raised by the audit, not fixed in these patches

| Patch | What |
| --- | --- |
| `FUNCTION-OPERATIONS-BOXES` | On an 820 px tablet the four cards stack in one column; today they sit two by two there. I had said only the laptop changes, which was wrong. The page gets longer, and the sample words are whole |
| `FUNCTION-OPERATIONS-BOXES` | The words in the box change, from "Enter an expression in x" to "In terms of x". Part of the owner's question |
| `COMPLEX-PLANE-NOTATION` | The Powers panel still writes z^2. `COMPLEX-PLANE-POWERS-NOTATION` changes it |
| `MODELING-LAB-NO-TEKS-LINE` | No check that a teacher's preview still shows the line on the screen. `MODELING-LAB-TEACHER-LINE-CHECK` adds one |

## For the auditor

### The graph (`GraphDisplay.jsx`)

- **Why the inline style was there:** it came with the first import, on 2026-08-08. The app's own height limit came on 2026-09-05 (`d1acd6f95`). The inline style was not aimed at that limit; it switched it off by accident. The phone styles have a comment about the same slip in another rule.
- **Why the fourth graph only reached 82%:** the app's limit leaves a flat 240px. Interpret a Point has a second line in its task card, so the pinned bars take more. The patch uses the measured bars instead, and that graph is now whole too.
- **Why not simply remove the style:** on a phone held sideways the graph would have gone from 403px tall to 150px, too small to read. The patch changes laptops only, and the check holds the phone's size.
- **At 768** three of the four graphs are unchanged; Interpret a Point is 447px, from 454px.

| Where a graph is drawn | Measured before and after, at 768 and 633 |
| --- | --- |
| A lesson | Changed at 633 only |
| Work View, and an enlarged graph | Same |
| Phone upright, phone sideways, tablet | Same |
| My Math Path question and recap | Same |
| Secure Test question | Same |
| STAAR mode | At 633, 454px to 373px: 74% of it could be seen, now 79%. Not whole, because STAAR mode pins more. At 768 the same |
| A question with no lesson around it, as Live Challenge draws one | At 633, 454px to 392px; whole before and after. At 768 the same |
| The teacher's inspector, a real Live Challenge round | Not opened |

### The Modeling Lab's Submit

I withdraw part of my finding. Submit comes straight after the last box the student fills in, so being below the window when the lab opens is ordinary. The real gap was Work View, and that is what the patch fixes. Moving Submit into the page's bottom bar would be a change in `QuestionEngine.jsx`, which is held.

### Complex Plane: the owner's to choose

| Was | Now |
| --- | --- |
| Multiply by i^1, i^2, i^3 | Multiply by i, i², i³ |
| 3 + 1i, 2 − 1i | 3 + i, 2 − i |
| axes x and y | axes Re and Im |

The other choice for the axes is the full words, Real and Imaginary. They need more room than the plane leaves beside its edge.

Still as before: what a screen reader says about the points on this plane still calls them x and y. Those words are in the shared plane, `CoordinatePlane.jsx`, which is not mine.

## The pictures, before (left) and after (right)

**QUESTION-GRAPH-SEEN-WHOLE**

![Graphing Lines at an inner height of 633: the whole graph is on the screen](pictures/question-graph-seen-whole.jpg)

**QUESTION-GRAPH-SEEN-WHOLE, a two-line task**

![Interpret a Point at 633: the whole graph is on the screen](pictures/question-graph-seen-whole-two-line-task.jpg)

**NO-EMPTY-FORMULA-BOX**

![The empty square is gone](pictures/no-empty-formula-box.jpg)

**COMPLEX-PLANE-NOTATION**

![Multiply by i, 3 + i, axes Re and Im](pictures/complex-plane-notation.jpg)

**FUNCTION-OPERATIONS-BOXES**

![Whole sample words, four cards two by two](pictures/function-operations-boxes.jpg)

**SEQUENCE-COMPARISON-IN-VIEW**

![At the foot of the plotting, the comparison and Submit are beside the graph](pictures/sequence-comparison-in-view.jpg)

**MODELING-LAB-SUBMIT-IN-WORK-VIEW**

![Work View has Submit Modeling Lab in its side list](pictures/modeling-lab-submit-in-work-view.jpg)

**MODELING-LAB-NO-TEKS-LINE**

![No TEKS alignment is gone](pictures/modeling-lab-no-teks-line.jpg)
